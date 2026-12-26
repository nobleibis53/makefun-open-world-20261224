// render.js — camera and everything drawn in the world layer: water, islands, bridges,
// trees, landmarks, beacons, vehicles, the player, and the aerial route for the overview.
import { WORLD, WILDLIFE, BUOYS, SCHOOLS } from './config.js';
import { drawWreck, drawLighthouse, drawWindmill, drawVolcano, drawObservatory, drawBeacon } from './landmarks.js';
import { drawHut, drawCamp, drawReef, drawSunkenSkiff, drawBuoy, drawGull, drawTramp, drawDolphin, drawSurfRing, drawPath, drawCrate, drawKeeper, drawFishSchool } from './props.js';

export class Camera {
  constructor(canvas) {
    this.canvas = canvas;
    this.x = 0;
    this.y = 0;
    this.zoom = 1;
    this.targetX = 0;
    this.targetY = 0;
    this.targetZoom = 1;
  }

  follow(px, py, dt, lerp) {
    this.targetX = px;
    this.targetY = py;
    const k = Math.min(1, dt * lerp);
    this.x += (this.targetX - this.x) * k;
    this.y += (this.targetY - this.y) * k;
    this.zoom += (this.targetZoom - this.zoom) * Math.min(1, dt * 3);
  }

  snap(px, py) {
    this.x = px; this.y = py; this.zoom = this.targetZoom;
  }

  begin(ctx) {
    ctx.save();
    ctx.translate(this.canvas.width / 2, this.canvas.height / 2);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }

  end(ctx) {
    ctx.restore();
  }
}

export function drawWorld(ctx, state, t) {
  const { world, camera } = state;
  // Open water with depth shading
  ctx.fillStyle = WORLD.waterColor;
  ctx.fillRect(camera.x - 2200, camera.y - 2200, 4400, 4400);

  // Animated wave flecks (deterministic positions from world seed stream)
  const golden = state.sky.golden();
  ctx.strokeStyle = golden > 0.3 ? 'rgba(255,220,160,0.22)' : 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  const viewW = state.canvas.width / camera.zoom;
  const viewH = state.canvas.height / camera.zoom;
  const x0 = camera.x - viewW / 2 - 60, y0 = camera.y - viewH / 2 - 60;
  const x1 = camera.x + viewW / 2 + 60, y1 = camera.y + viewH / 2 + 60;
  for (let i = 0; i < WORLD.waveCount; i++) {
    const wx = (i * 419.7) % WORLD.width;
    const wy = (i * 733.1) % WORLD.height;
    if (wx < x0 || wx > x1 || wy < y0 || wy > y1) continue;
    const ph = Math.sin(t * 1.4 + i * 1.7);
    ctx.globalAlpha = 0.10 + 0.08 * ph;
    ctx.beginPath();
    ctx.arc(wx, wy, 9 + ph * 3, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Cloud shadows glide over the strait, giving the open water depth and weather.
  drawCloudShadows(ctx, t);

  // Islands: shallow rim then grass cap, both from the same bump ring so coasts match.
  for (const isl of world.islands) {
    // The shelving shallows under every coast: a wide translucent band beyond the sand.
    ctx.fillStyle = 'rgba(140,205,220,0.30)';
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const r = Math.max(8, world.islandRadiusAt(isl, a) + 42);
      const x = isl.x + Math.cos(a) * r;
      const y = isl.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    drawIslandShape(ctx, world, isl, 26, isl.palette.sand);
    drawIslandShape(ctx, world, isl, 4, isl.palette.grass);
    // Center tint for volcanic
    if (isl.biome === 'volcanic') {
      ctx.fillStyle = isl.palette.dark;
      ctx.beginPath();
      ctx.arc(isl.x, isl.y, isl.r * 0.24, 0, Math.PI * 2);
      ctx.fill();
    }
    // Grass speckle: short deterministic dashes so meadows are not flat color.
    ctx.strokeStyle = isl.palette.dark;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2;
    for (let g = 0; g < 26; g++) {
      const ga = ((g * 97 + isl.id * 31) % 48) / 48 * Math.PI * 2;
      const gr = world.islandRadiusAt(isl, ga) * (0.3 + ((g * 53) % 40) / 100);
      const gx = isl.x + Math.cos(ga) * gr;
      const gy = isl.y + Math.sin(ga) * gr;
      ctx.beginPath();
      ctx.moveTo(gx - 4, gy);
      ctx.lineTo(gx + 4, gy - 3);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Golden hour warms every coast: a soft amber tint laid over the whole island.
    if (golden > 0.05) {
      drawIslandShape(ctx, world, isl, 12, `rgba(255,150,60,${(0.14 * golden).toFixed(3)})`);
    }
  }

  // Dirt footpaths: from each dock to its beacon, so every island reads as lived-in.
  for (let i = 0; i < world.islands.length; i++) {
    const dock = world.docks[i];
    const beacon = state.quests.beacons[i];
    const a = { x: dock.x - Math.cos(dock.ang) * 26, y: dock.y - Math.sin(dock.ang) * 26 };
    drawPath(ctx, a.x, a.y, beacon.x, beacon.y);
  }

  // Bridges
  ctx.strokeStyle = '#a58a5e';
  for (const br of state.bridgesForDraw()) {
    ctx.lineWidth = br.width;
    ctx.beginPath();
    ctx.moveTo(br.ax, br.ay);
    ctx.lineTo(br.bx, br.by);
    ctx.stroke();
    // Plank lines
    ctx.strokeStyle = 'rgba(60,45,25,0.4)';
    ctx.lineWidth = 2;
    const n = Math.floor(br.len / 18);
    for (let i = 1; i < n; i++) {
      const k = i / n;
      const px = br.ax + (br.bx - br.ax) * k;
      const py = br.ay + (br.by - br.ay) * k;
      ctx.beginPath();
      ctx.moveTo(px - br.nx * br.width / 2, py - br.ny * br.width / 2);
      ctx.lineTo(px + br.nx * br.width / 2, py + br.ny * br.width / 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#a58a5e';
  }

  // Trees & rocks, painter-ordered with entities below.
  const drawables = [];
  for (const isl of world.islands) {
    for (const tr of isl.trees) drawables.push({ y: tr.y, fn: () => drawTree(ctx, tr, t) });
    for (const rk of isl.rocks) drawables.push({ y: rk.y, fn: () => drawRock(ctx, rk) });
    for (const hut of isl.huts) drawables.push({ y: hut.y, fn: () => drawHut(ctx, hut, t) });
    if (isl.camp) drawables.push({ y: isl.camp.y, fn: () => drawCamp(ctx, isl.camp, t) });
    for (const reef of isl.reefs) drawables.push({ y: reef.y, fn: () => drawReef(ctx, reef, t) });
    if (isl.skiff) drawables.push({ y: isl.skiff.y, fn: () => drawSunkenSkiff(ctx, isl.skiff, t) });
    if (isl.crate) drawables.push({ y: isl.crate.y, fn: () => drawCrate(ctx, isl.crate, t) });
    if (isl.keeper) drawables.push({ y: isl.keeper.y, fn: () => drawKeeper(ctx, isl.keeper, t, state.sky.darkness()) });
  }
  // Landmarks & beacons & quest parts
  for (const lm of state.landmarkList()) {
    drawables.push({ y: lm.y, fn: lm.draw });
  }
  for (const b of state.quests.beacons) drawables.push({ y: b.y, fn: () => drawBeacon(ctx, b, t) });
  for (const p of state.quests.parts) {
    if (p.taken) continue;
    drawables.push({ y: p.y, fn: () => drawPart(ctx, p, t) });
  }
  drawables.push({ y: state.ostrich.y, fn: () => drawOstrich(ctx, state.ostrich, t) });
  drawables.push({ y: state.boat.y, fn: () => drawBoat(ctx, state.boat, t) });
  if (!state.player.onBoat) drawables.push({ y: state.player.y, fn: () => drawPlayer(ctx, state.player, t) });

  // The living channel: buoys, the tramp steamer, dolphins, fish schools, all on fixed beats.
  for (const buoy of BUOYS) drawables.push({ y: buoy.y, fn: () => drawBuoy(ctx, buoy, t) });
  drawables.push({ y: WILDLIFE.tramp.y, fn: () => drawTramp(ctx, WILDLIFE.tramp, t) });
  for (const dol of WILDLIFE.dolphins) drawables.push({ y: dol.y, fn: () => drawDolphin(ctx, dol, t) });
  for (const school of SCHOOLS) drawables.push({ y: school.y, fn: () => drawFishSchool(ctx, school, t) });
  // Gulls above it all, each on its wheeling orbit.
  for (const gull of world.gulls) {
    const g = world.gullAt(gull, t);
    drawables.push({ y: g.y + 2000, fn: () => drawGull(ctx, g, t) }); // sky layer: sorted above ground
  }

  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.fn();

  // Surf collars break against every coast, drawn over the props for a wet edge.
  for (const isl of world.islands) drawSurfRing(ctx, world, isl, t);

  // The signal web: light columns on lit beacons, radio pulses chasing the arcs between them.
  drawSignalWeb(ctx, state.quests, t);

  // Beacon name tags when the camera is zoomed out (the aerial photo labels the route).
  // Drawn at a constant screen size: the label scales by 1/zoom so it stays legible
  // even in the aerial photo's 0.31 framing.
  if (camera.zoom < 0.5) {
    ctx.save();
    ctx.font = 'bold 13px system-ui';
    ctx.textAlign = 'center';
    const k = 1 / camera.zoom;
    for (const b of state.quests.beacons) {
      ctx.save();
      ctx.translate(b.x, b.y - 92 * camera.zoom - 6);
      ctx.scale(k, k);
      const w = ctx.measureText(b.name).width + 14;
      ctx.fillStyle = 'rgba(10,20,30,0.65)';
      ctx.beginPath();
      ctx.roundRect(-w / 2, 0, w, 20, 10);
      ctx.fill();
      ctx.fillStyle = b.lit ? b.color : '#e8eef4';
      ctx.fillText(b.name, 0, 15);
      ctx.restore();
    }
    ctx.restore();
  }
}

function drawIslandShape(ctx, world, isl, inset, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r = Math.max(8, world.islandRadiusAt(isl, a) - inset);
    const x = isl.x + Math.cos(a) * r;
    const y = isl.y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

// Slow cloud shadows drifting over the strait: three soft twin-lobe patches gliding
// on their own beat, shading the water (islands paint back over them) for depth.
function drawCloudShadows(ctx, t) {
  const clouds = [
    { x: 1500, y: 1780, rx: 330, ry: 130, ang: 0.3, drift: 30, phase: 1.2 },
    { x: 2650, y: 1500, rx: 390, ry: 150, ang: -0.2, drift: 38, phase: 4.0 },
    { x: 1050, y: 1150, rx: 300, ry: 120, ang: 0.1, drift: 24, phase: 7.1 },
  ];
  ctx.save();
  for (const c of clouds) {
    const sway = Math.sin(t * 0.05 + c.phase);
    const dx = Math.cos(c.ang) * sway * c.drift;
    const dy = Math.sin(c.ang) * sway * c.drift;
    ctx.fillStyle = 'rgba(6,18,30,0.12)';
    ctx.beginPath();
    ctx.ellipse(c.x + dx, c.y + dy, c.rx, c.ry, c.ang, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(c.x + dx + c.rx * 0.45, c.y + dy + 20, c.rx * 0.6, c.ry * 0.7, c.ang, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// The low sun's warm track was moved to screen space (main.js's drawGoldenHour); the
// water now catches its light through that path plus the warmed flecks above.

// The signal web: every lit beacon throws a soft light column, and consecutive lit
// beacons whisper to each other along dashed arcs with three pulses chasing the curve.
function drawSignalWeb(ctx, quests, t) {
  const lit = quests.beacons.filter((b) => b.lit);
  if (lit.length === 0) return;
  ctx.save();
  for (const b of lit) {
    const grad = ctx.createLinearGradient(b.x, b.y - 46, b.x, b.y - 230);
    grad.addColorStop(0, 'rgba(255,240,190,0.55)');
    grad.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(b.x - 9, b.y - 46);
    ctx.lineTo(b.x - 28, b.y - 220);
    ctx.lineTo(b.x + 28, b.y - 220);
    ctx.lineTo(b.x + 9, b.y - 46);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i + 1 < lit.length; i++) {
    const A = lit[i], B = lit[i + 1];
    const mx = (A.x + B.x) / 2;
    const my = Math.min(A.y, B.y) - 150;
    ctx.setLineDash([10, 9]);
    ctx.strokeStyle = 'rgba(255,244,200,0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(A.x, A.y - 40);
    ctx.quadraticCurveTo(mx, my, B.x, B.y - 40);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let j = 0; j < 3; j++) {
      const k = (t * 0.3 + j / 3) % 1;
      const px = (1 - k) * (1 - k) * A.x + 2 * (1 - k) * k * mx + k * k * B.x;
      const py = (1 - k) * (1 - k) * (A.y - 40) + 2 * (1 - k) * k * my + k * k * (B.y - 40);
      ctx.fillStyle = 'rgba(255,233,138,0.95)';
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawTree(ctx, tr, t) {
  const sway = Math.sin(t * 1.3 + tr.x * 0.05) * 2;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(tr.x + 3, tr.y + 4, 9 * tr.s, 4 * tr.s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4f2e';
  ctx.fillRect(tr.x - 2, tr.y - 14 * tr.s, 4, 14 * tr.s);
  ctx.fillStyle = tr.kind === 'volcanic' ? '#6f5a3a' : tr.kind === 'alpine' ? '#3f7a5c' : '#3e6b2e';
  ctx.beginPath();
  ctx.moveTo(tr.x + sway, tr.y - 34 * tr.s);
  ctx.lineTo(tr.x - 12 * tr.s, tr.y - 10 * tr.s);
  ctx.lineTo(tr.x + 12 * tr.s, tr.y - 10 * tr.s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(tr.x + sway, tr.y - 34 * tr.s);
  ctx.lineTo(tr.x - 12 * tr.s, tr.y - 10 * tr.s);
  ctx.lineTo(tr.x + sway, tr.y - 10 * tr.s);
  ctx.closePath();
  ctx.fill();
}

function drawRock(ctx, rk) {
  ctx.fillStyle = '#8d8d7e';
  ctx.beginPath();
  ctx.ellipse(rk.x, rk.y, 9 * rk.s, 6 * rk.s, rk.x % 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath();
  ctx.ellipse(rk.x - 2, rk.y - 2, 5 * rk.s, 3 * rk.s, rk.x % 3, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPart(ctx, p, t) {
  const bob = Math.sin(t * 2.5 + p.bob) * 4;
  ctx.fillStyle = 'rgba(255,220,110,0.28)';
  ctx.beginPath();
  ctx.arc(p.x, p.y + bob - 6, 16 + Math.sin(t * 3) * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd75e';
  ctx.fillRect(p.x - 7, p.y + bob - 12, 14, 9);
  ctx.fillStyle = '#b9873a';
  ctx.fillRect(p.x - 4, p.y + bob - 3, 8, 5);
}

export function drawBoat(ctx, boat, t) {
  ctx.save();
  ctx.translate(boat.x, boat.y);
  ctx.rotate(boat.ang);
  ctx.scale(boat.s ?? 1, boat.s ?? 1);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 5, 24, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9c6b3f';
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.quadraticCurveTo(8, -12, -22, -9);
  ctx.quadraticCurveTo(-26, 0, -22, 9);
  ctx.quadraticCurveTo(8, 12, 26, 0);
  ctx.fill();
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(-6, -3, 12, 6);
  // The repairman at the tiller — drawn oversized so the protagonist reads even
  // when the screenshot is shrunk into the contact sheet.
  ctx.save();
  ctx.translate(-4.5, -4);
  ctx.scale(1.5, 1.5);
  ctx.fillStyle = '#e2574c';
  ctx.beginPath();
  ctx.roundRect(-4.5, -11, 9, 11, 4);
  ctx.fill();
  ctx.fillStyle = '#f2d3ad';
  ctx.beginPath();
  ctx.arc(0, -14, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3a55';
  ctx.beginPath();
  ctx.arc(0, -15, 4.2, Math.PI, 0);
  ctx.fill();
  ctx.restore();
  // Tiny sail mast
  ctx.strokeStyle = '#5c4024';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, -2);
  ctx.lineTo(-2, -18);
  ctx.stroke();
  ctx.fillStyle = '#e8e2d0';
  ctx.beginPath();
  ctx.moveTo(-2, -18);
  ctx.lineTo(10, -8);
  ctx.lineTo(-2, -8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawOstrich(ctx, o, t) {
  ctx.save();
  ctx.translate(o.x, o.y);
  const bob = o.manned ? Math.abs(Math.sin(o.peck)) * 3 : Math.sin(t * 1.5) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs
  ctx.strokeStyle = '#b98a4a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, 0); ctx.lineTo(-6, 10);
  ctx.moveTo(5, 0); ctx.lineTo(7, 10);
  ctx.stroke();
  // Body
  ctx.fillStyle = '#e8e4dc';
  ctx.beginPath();
  ctx.ellipse(0, -12 - bob, 14, 11, 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Neck & head
  ctx.fillStyle = '#f0ece4';
  ctx.beginPath();
  ctx.moveTo(10, -18 - bob);
  ctx.quadraticCurveTo(18, -30 - bob, 16, -38 - bob);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#f0ece4';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(16, -40 - bob, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3d2e';
  ctx.fillRect(18, -43 - bob, 6, 3); // beak
  ctx.restore();
}

export function drawPlayer(ctx, p, t) {
  const hop = p.hopHeight();
  const bob = p.swimming ? Math.sin(t * 6) * 2 : Math.abs(Math.sin(p.anim)) * 2;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, p.swimming ? 2 : 5, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, -hop);
  if (p.swimming) {
    // Just the cap and ripple when swimming
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 10 + Math.sin(t * 5) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, -4, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Body
    ctx.fillStyle = '#3f6fb5';
    ctx.beginPath();
    ctx.roundRect(-6, -16 + bob, 12, 14, 5);
    ctx.fill();
    // Head with cap
    ctx.fillStyle = '#f2d3ad';
    ctx.beginPath();
    ctx.arc(0, -20 + bob, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, -22 + bob, 7, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-7, -23 + bob, 14, 3);
    // Toolbox when carrying a part
    if (p.carriedPart !== null) {
      ctx.fillStyle = '#ffd75e';
      ctx.fillRect(8, -10 + bob, 9, 7);
    }
    // Legs animate with gait
    ctx.strokeStyle = '#2c3a55';
    ctx.lineWidth = 3;
    const swing = Math.sin(p.anim) * 4;
    ctx.beginPath();
    ctx.moveTo(-3, -3 + bob); ctx.lineTo(-3 + swing, 4);
    ctx.moveTo(3, -3 + bob); ctx.lineTo(3 - swing, 4);
    ctx.stroke();
  }
  ctx.restore();
}

// The dashed rescue route drawn over the world in aerial view (?shot=overview).
export function drawRoute(ctx, quests) {
  const lit = quests.beacons.filter((b) => b.lit).length;
  ctx.save();
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  quests.beacons.forEach((b, i) => {
    if (i === 0) ctx.moveTo(b.x, b.y);
    else ctx.lineTo(b.x, b.y);
  });
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}
