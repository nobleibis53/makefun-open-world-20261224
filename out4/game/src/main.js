// main.js — bootstraps the world, runs the game loop, and wires every system together.
import { WORLD, CAMERA } from './config.js';
import { World, landmarkSpot } from './world.js';
import { Player } from './player.js';
import { Boat, Ostrich } from './vehicles.js';
import { Quests } from './quests.js';
import { Particles } from './particles.js';
import { Sky } from './sky.js';
import { Camera, drawWorld, drawRoute } from './render.js';
import { drawHud } from './hud.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import { drawWreck, drawLighthouse, drawWindmill, drawVolcano, drawObservatory } from './landmarks.js';
import { isShotMode, stageShot, shotDone, shotName } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = 1280;
canvas.height = 720;
const ctx = canvas.getContext('2d');

// --- systems ---
const world = new World();
const startIsl = world.islands[0];
const player = new Player(world, startIsl.x - 60, startIsl.y + 40);
const boat = new Boat(world, world.docks[0]);
const ostrich = new Ostrich(world, world.islands[2].x + 100, world.islands[2].y + 60);
const quests = new Quests(world);
const particles = new Particles();
const sky = new Sky();
const camera = new Camera(canvas);
camera.targetZoom = CAMERA.zoom;
const input = new Input();
const audio = new Audio();

const state = {
  canvas, ctx, world, player, boat, ostrich, quests, particles, sky, camera,
  toasts: [], promptText: '', overviewRoute: false, frozenT: null,
  bannerIsland: null, bannerT: -10,
};

// Deterministic landmark draw list for the painter's algorithm.
state.landmarkList = () => world.islands.map((isl) => {
  const spot = landmarkSpot(world, isl);
  const draw = {
    wreck: () => drawWreck(ctx, spot.x, spot.y, t),
    lighthouse: () => drawLighthouse(ctx, spot.x, spot.y, t),
    windmill: () => drawWindmill(ctx, spot.x, spot.y, t),
    volcano: () => drawVolcano(ctx, spot.x, spot.y, t),
    observatory: () => drawObservatory(ctx, spot.x, spot.y, t),
  }[isl.landmark];
  return { x: spot.x, y: spot.y, draw };
});

// Bridges with precomputed endpoints/length for drawing.
state.bridgesForDraw = () => world.constructorBridges ?? buildBridges(world);

function buildBridges(w) {
  if (w._bridges) return w._bridges;
  const raw = [
    [0, 1], [1, 2], [2, 3], [1, 4],
  ];
  w._bridges = raw.map(([a, b]) => {
    const A = w.islands[a], B = w.islands[b];
    const dx = B.x - A.x, dy = B.y - A.y;
    const len = Math.hypot(dx, dy);
    // Keep only the water span: find where the chord leaves coast A and re-lands at coast B.
    const steps = 80;
    let t0 = 0, t1 = 1;
    let inWater = false;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = A.x + dx * t, y = A.y + dy * t;
      if (!w.isLand(x, y) && !inWater) { t0 = Math.max(0, t - 0.012); inWater = true; }
      if (w.isLand(x, y) && inWater) { t1 = Math.min(1, t + 0.012); break; }
    }
    if (!inWater) { t0 = 0.3; t1 = 0.7; } // islands touch: draw a short causeway
    return { ax: A.x + dx * t0, ay: A.y + dy * t0, bx: A.x + dx * t1, by: A.y + dy * t1, nx: -dy / len, ny: dx / len, len: Math.hypot(dx * (t1 - t0), dy * (t1 - t0)), width: 40 };
  });
  return w._bridges;
}

// --- interactions ---
function toast(text) {
  state.toasts.push({ text, age: 0, life: 2.6 });
  if (state.toasts.length > 3) state.toasts.shift();
}

input.onInteract = () => {
  audio.start();
  const before = state.promptText;
  quests.tryInteract(player, boat, ostrich, particles, toast);
  if (quests.minigame) audio.arrowOk();
  return before;
};

// Repair minigame listens to arrows directly.
window.addEventListener('keydown', (e) => {
  if (quests.minigame && e.key.startsWith('Arrow')) {
    const target = quests.minigame.beacon;
    const ok = quests.minigameKey(e.key);
    if (ok) {
      audio.beaconLit();
      toast(`${target.name} lit!`);
    } else {
      audio.arrowOk();
    }
  }
  if ((e.key === 'e' || e.key === 'E')) audio.start();
});

// --- world ambient effects ---
function ambientEffects(dt, t) {
  // Volcano smokes, lit beacons ember, water sparkles near the player's shore.
  const volc = world.islands.find((i) => i.landmark === 'volcano');
  const spot = landmarkSpot(world, volc);
  if (Math.random() < dt * 3) particles.smoke(spot.x + (Math.random() - 0.5) * 14, spot.y - 52);
  for (const b of quests.beacons) {
    if (b.lit && Math.random() < dt * 5) particles.ember(b.x + (Math.random() - 0.5) * 16, b.y - 54, b.color);
  }
  const isl = world.islandAt(player.x, player.y);
  audio.setBiome(isl);
}

// --- main loop ---
let last = performance.now();
let t = 0; // world clock (seconds); frozen in shot mode
let frames = 0;

function frame(now) {
  const rawDt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const shot = isShotMode();

  if (shot) {
    // Staged photos: one frozen instant, drawn identically every run.
    t = state.frozenT ?? t;
    stageShotOnce();
    update(0);
    draw();
    frames++;
    if (frames >= 3) shotDone();
    requestAnimationFrame(frame);
    return;
  }

  t += rawDt;
  update(rawDt);
  draw();
  requestAnimationFrame(frame);
}

let staged = false;
function stageShotOnce() {
  if (staged) return;
  staged = true;
  stageShot(state, t);
}

function update(dt) {
  sky.update(dt);
  const frozen = state.frozenT !== null;
  if (!frozen) {
    player.update(dt, input, { world });
    boat.update(dt, input, player, particles.pool);
    ostrich.update(dt, input, player);
    quests.update(dt, player, particles);
    particles.update(dt);
    ambientEffects(dt, t);
    for (const toast of state.toasts) toast.age += dt;
    state.toasts = state.toasts.filter((toast) => toast.age < toast.life);
  }

  // Island banner: reset when the player crosses onto a new island, age with dt.
  const onIsland = world.islandAt(player.x, player.y);
  if (onIsland !== state.bannerIsland) {
    state.bannerIsland = onIsland;
    state.bannerT = onIsland >= 0 ? 0 : -10;
  }
  if (state.bannerT < 6) state.bannerT += dt;

  // Camera: follow the actor in play, or the aerial frame in shot mode.
  const actor = player.onBoat ? boat : player;
  if (!isShotMode() || shotName() !== 'overview') {
    camera.follow(actor.x, actor.y, dt, CAMERA.followLerp);
  }

  // Nearest-interaction prompt
  state.promptText = computePrompt();
}

function computePrompt() {
  if (quests.minigame) return '';
  if (player.onBoat) return 'E — step ashore';
  if (player.onOstrich) return 'E — dismount';
  if (Math.hypot(player.x - boat.x, player.y - boat.y) < 42 && !world.isLand(boat.x, boat.y)) return 'E — board the skiff';
  if (Math.hypot(player.x - ostrich.x, player.y - ostrich.y) < 40) return 'E — ride the ostrich';
  for (const p of quests.parts) {
    if (!p.taken && Math.hypot(player.x - p.x, player.y - p.y) < 34) return 'E — take the radio part';
  }
  for (const b of quests.beacons) {
    if (!b.lit && Math.hypot(player.x - b.x, player.y - b.y) < 44) {
      return player.carriedPart === b.id ? 'E — repair the beacon' : 'Beacon: bring this island\'s part';
    }
  }
  return '';
}

function draw() {
  const tDraw = state.frozenT ?? t;
  // World layer
  camera.begin(ctx);
  drawWorld(ctx, state, tDraw);
  if (state.overviewRoute) drawRoute(ctx, quests);
  particles.draw(ctx);
  camera.end(ctx);

  // Day/night ambient wash
  const ov = sky.overlay();
  if (ov) {
    ctx.fillStyle = ov.color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // HUD layer
  drawHud(ctx, state, tDraw);

  // Controls footer (hidden in aerial so the map breathes)
  if (!state.overviewRoute) {
    ctx.save();
    ctx.fillStyle = 'rgba(10,20,30,0.5)';
    ctx.beginPath();
    ctx.roundRect(canvas.width / 2 - 250, canvas.height - 26, 500, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#d8e4ee';
    ctx.font = '11px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('WASD move · Shift run · Space hop · E interact · swim to board the skiff', canvas.width / 2, canvas.height - 11);
    ctx.restore();
  }
}

requestAnimationFrame(frame);
