// shots.js — staged "press-photo" scenarios: each ?shot= preset freezes the world clock,
// sets player/quest state to its most legible moment, and seeds deterministic particles.
// Screenshots must be byte-identical across runs, so no Math.random here — a seeded rng only.
import { makeRng } from './random.js';
import { drawRoute } from './render.js';
import { CAMERA } from './config.js';

const FROZEN_T = 37.42; // one bright-morning instant, same in every shot

export function isShotMode() {
  return new URLSearchParams(location.search).has('shot');
}

export function shotName() {
  return new URLSearchParams(location.search).get('shot') ?? '';
}

// Stage the world to the shot's story, then mark done after the renderer has drawn twice.
export function stageShot(state, t) {
  const shot = shotName();
  const rng = makeRng(777);
  state.frozenT = FROZEN_T;
  state.sky.t = 106; // bright morning in every photo (sun high on the day arc)

  if (shot === 'overview') {
    // Aerial of the whole archipelago: 2 beacons already lit, route dashed in.
    state.quests.beacons[0].lit = true;
    state.quests.beacons[1].lit = true;
    state.quests.parts.forEach((p) => { p.taken = false; });
    for (let i = 0; i < 400; i++) {
      const x = rng() * 4000, y = rng() * 3000;
      if (Math.hypot(x - 1000, y - 1500) < 1400) state.world.explore(x, y);
    }
    state.camera.targetZoom = CAMERA.aerialZoom;
    state.camera.x = 2000;
    state.camera.y = 1500;
    state.camera.snap(2000, 1500);
    state.overviewRoute = true;
    // The aerial map breathes: no island banner over the chart.
    state.bannerIsland = -1;
    state.bannerT = -10;
    drawRoute(state.ctx, state.quests);
  } else if (shot === 'task') {
    // Wreck on Crash Cove: part sparkling, prompt up, quest log telling the story,
    // the island banner freshly landed, gulls wheeling overhead.
    const p = state.quests.parts[0];
    p.taken = false;
    state.player.x = p.x - 30;
    state.player.y = p.y - 6;
    state.player.facing = 0.5;
    state.player.lastHeading = 0.35; // compass reads a walk toward the wreck
    state.promptText = 'Take the radio part';
    for (let i = 0; i < 14; i++) {
      state.particles.push({
        x: p.x + (rng() - 0.5) * 26, y: p.y + (rng() - 0.5) * 22,
        vx: 0, vy: -14 - rng() * 22, life: 2.2, age: rng() * 1.6, kind: 'sparkle', color: '#ffe98a',
      });
    }
    state.world.explore(state.player.x, state.player.y);
    state.quests.pushLog('Radio part #1 spotted at the wreck');
    state.quests.pushLog('Woke up on the beach. Radio is dead.');
    state.bannerIsland = 0;   // "CRASH COVE" banner held mid-fade
    state.bannerT = 1.2;
    state.camera.snap(state.player.x, state.player.y);
  } else if (shot === 'crossing') {
    // The cover: a golden-hour run home. The skiff beats across the strait toward
    // Lantern Isle, dolphin leaping off the bow, the tramp steamer crossing astern,
    // the keeper waiting on the dock path, the signal web closing overhead.
    state.sky.t = 172.4; // sun low and warm: Dusk on the clock, golden() at full strength
    state.quests.beacons[0].lit = true;   // Crash Cove's beacon already answers
    state.quests.parts[1].taken = true;  // carrying Lantern Isle's radio part home
    state.player.carriedPart = 1;
    const boat = state.boat;
    boat.x = 2010; boat.y = 1560; boat.ang = 3.16;
    boat.vx = Math.cos(boat.ang) * 320; boat.vy = Math.sin(boat.ang) * 320;
    boat.manned = true;
    state.player.onBoat = true;
    state.player.x = boat.x; state.player.y = boat.y;
    state.player.lastHeading = 3.16;
    for (let i = 0; i < 26; i++) {
      const back = 20 + rng() * 70;
      state.particles.push({
        x: boat.x - Math.cos(boat.ang) * back + (rng() - 0.5) * 20,
        y: boat.y - Math.sin(boat.ang) * back + (rng() - 0.5) * 20,
        vx: 0, vy: 6, life: 1.2, age: rng() * 0.9, kind: 'foam',
      });
    }
    for (let i = 0; i < 90; i++) {
      const x = 1200 + rng() * 1500, y = 1050 + rng() * 1200;
      state.world.explore(x, y);
    }
    state.bannerIsland = 1;   // "LANTERN ISLE" banner mid-fade, the keeper visible on its path
    state.bannerT = 1.2;
    state.camera.targetZoom = 1.0;
    state.camera.snap(boat.x, boat.y);
  } else if (shot === 'victory') {
    // The finale: all five beacons burning at golden hour, the repairman and his ostrich
    // on Lantern Isle watching the rescue plane come in, SIGNAL RECEIVED over the strait.
    state.sky.t = 172.4; // the same golden hour as the cover, now celebrating
    for (const b of state.quests.beacons) b.lit = true;
    for (const p of state.quests.parts) p.taken = true;
    state.player.carriedPart = null;
    state.quests.victory = true;
    state.quests.victoryT = 1.8; // celebration band fully faded in
    state.player.x = 1600; state.player.y = 1500;
    state.player.facing = -2.2;  // watching the sky to the northwest
    state.player.lastHeading = -2.2;
    state.ostrich.x = state.player.x + 56;
    state.ostrich.y = state.player.y + 26;
    state.ostrich.manned = false;
    for (let i = 0; i < 380; i++) {
      const x = 300 + rng() * 2600, y = 400 + rng() * 2200;
      if (rng() < 0.8) state.world.explore(x, y);
    }
    state.quests.pushLog('All five beacons lit — rescue plane inbound!');
    state.quests.pushLog('Starwatch Point Beacon is LIT');
    state.quests.pushLog('Ember Rise Beacon is LIT');
    state.camera.snap(state.player.x, state.player.y);
    // Every beacon throws embers; a few firework bursts crackle over the celebration
    for (const b of state.quests.beacons) {
      for (let i = 0; i < 8; i++) {
        state.particles.push({
          x: b.x + (rng() - 0.5) * 20, y: b.y - 52 - rng() * 30,
          vx: (rng() - 0.5) * 20, vy: -40 - rng() * 30, life: 1.4, age: rng() * 1.1,
          kind: 'ember', color: b.color,
        });
      }
    }
    for (let i = 0; i < 26; i++) {
      const a = rng() * Math.PI * 2, r = 40 + rng() * 130;
      state.particles.push({
        x: 1600 + Math.cos(a) * r, y: 1350 + Math.sin(a) * r * 0.6,
        vx: (rng() - 0.5) * 26, vy: -30 - rng() * 36, life: 1.6, age: rng() * 1.2,
        kind: 'sparkle', color: ['#ffd75e', '#4cb8e2', '#e2574c'][i % 3],
      });
    }
  }

  // Toast so the HUD reads alive in every photo.
  state.toasts.push({ text: 'Signal Islands — salvage, repair, signal home', age: 0.4, life: 4 });
}

export function shotDone() {
  window.__shotDone = true;
}
