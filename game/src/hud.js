// hud.js — everything the player reads: minimap with fog, quest log, beacon progress,
// interaction prompts, repair minigame, toasts, victory screen.
import { WORLD, ISLANDS, BEACON_COLORS } from './config.js';

const MM = { w: 200, h: 150, pad: 10 };

export function drawHud(ctx, state, t) {
  drawBeaconProgress(ctx, state);
  drawMinimap(ctx, state);
  drawCompass(ctx, state);
  drawQuestLog(ctx, state, t);
  drawPrompt(ctx, state);
  if (state.quests.minigame) drawMinigame(ctx, state);
  drawToasts(ctx, state);
  if (state.quests.victory) drawVictory(ctx, state, t);
  drawClock(ctx, state);
  drawIslandBanner(ctx, state, t);
}

// The day's clock position: 0..1 through the cycle, so the HUD can draw its arc.
function dayFraction(state) {
  return (state.sky.t % 240) / 240;
}

// Five dots top-center: one per beacon, lit ones filled with their color.
function drawBeaconProgress(ctx, state) {
  const n = state.quests.beacons.length;
  const total = 5 * 22;
  const x0 = state.canvas.width / 2 - total / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(10,20,30,0.55)';
  ctx.beginPath();
  ctx.roundRect(x0 - 14, 10, total + 28, 30, 15);
  ctx.fill();
  state.quests.beacons.forEach((b, i) => {
    const x = x0 + 11 + i * 22;
    ctx.beginPath();
    ctx.arc(x, 25, 8, 0, Math.PI * 2);
    if (b.lit) {
      ctx.fillStyle = b.color;
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  });
  ctx.fillStyle = '#e8eef4';
  ctx.font = 'bold 11px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(`${state.quests.litCount()}/5 BEACONS`, state.canvas.width / 2, 48);
  ctx.restore();
}

// Bottom-left minimap: island blobs, beacon markers, player arrow, fog of exploration.
function drawMinimap(ctx, state) {
  const { world, player, quests } = state;
  const x0 = 12, y0 = state.canvas.height - MM.h - 12;
  const sx = MM.w / WORLD.width;
  const sy = MM.h / WORLD.height;
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,26,0.72)';
  ctx.beginPath();
  ctx.roundRect(x0, y0, MM.w + 4, MM.h + 4, 8);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x0 + 2, y0 + 2, MM.w, MM.h, 6);
  ctx.clip();
  ctx.fillStyle = '#14344c';
  ctx.fillRect(x0, y0, MM.w, MM.h);
  // Explored cells brighten the water
  for (const cell of world.explored) {
    const cx = Math.floor(cell / 1000);
    const cy = cell % 1000;
    ctx.fillStyle = 'rgba(40,90,120,0.5)';
    ctx.fillRect(x0 + cx * 100 * sx, y0 + cy * 100 * sy, 100 * sx, 100 * sy);
  }
  // Islands
  for (const isl of world.islands) {
    ctx.fillStyle = isl.palette.grass;
    ctx.beginPath();
    ctx.arc(x0 + isl.x * sx, y0 + isl.y * sy, isl.r * sx, 0, Math.PI * 2);
    ctx.fill();
  }
  // Beacon markers
  for (const b of quests.beacons) {
    ctx.fillStyle = b.lit ? b.color : '#5c6a78';
    ctx.beginPath();
    ctx.arc(x0 + b.x * sx, y0 + b.y * sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Player
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x0 + player.x * sx, y0 + player.y * sy, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '9px system-ui';
  ctx.textAlign = 'left';
  ctx.fillText('SIGNAL ISLANDS — CHART', x0 + 6, y0 + 12);
  ctx.restore();
}

// Left panel: objective, salvage tally, bearing to the next target, and the event log.
function drawQuestLog(ctx, state, t) {
  const { player, quests, world } = state;
  const lines = [quests.objective()];
  // The salvage tally: parts found out of five, with the carried one flagged.
  const taken = quests.parts.filter((p) => p.taken).length;
  const carried = player.carriedPart !== null;
  // Bearing line: distance and compass point toward the next unlit beacon (or its part).
  let bearing = null;
  if (!quests.victory) {
    const next = quests.beacons.find((b) => !b.lit);
    const part = quests.parts[next.id];
    const tx = part.taken ? next.x : part.x;
    const ty = part.taken ? next.y : part.y;
    const dx = tx - player.x, dy = ty - player.y;
    const dist = Math.hypot(dx, dy);
    const pts = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
    const ang = Math.atan2(dy, dx);
    const oct = pts[Math.round(((ang + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8];
    const where = part.taken ? next.name : `${world.islands[next.id].name} radio part`;
    bearing = `→ ${where} · ${Math.round(dist)} m ${oct}`;
  }
  ctx.save();
  ctx.font = '12px system-ui';
  const allLines = bearing ? [...lines, bearing] : lines;
  const w = Math.max(...allLines.map((l) => ctx.measureText(l).width)) + 28;
  // Height counts every row the panel actually draws: objective, the salvage tally,
  // the bearing line, then the log entries.
  const h = 58 + 18 + (bearing ? 16 : 0) + state.quests.log.length * 15;
  ctx.fillStyle = 'rgba(10,20,30,0.62)';
  ctx.beginPath();
  ctx.roundRect(12, 12, Math.max(w, 250), h, 10);
  ctx.fill();
  ctx.fillStyle = '#8fd4ff';
  ctx.font = 'bold 12px system-ui';
  ctx.textAlign = 'left';
  ctx.fillText('QUEST', 24, 30);
  ctx.fillStyle = '#f2f6fa';
  ctx.font = '12px system-ui';
  let y = 48;
  for (const l of lines) { ctx.fillText(l, 24, y); y += 16; }
  // Salvage tally: five little radio boxes, found ones filled gold, carried one blinking.
  ctx.fillStyle = '#b8c6d4';
  ctx.fillText('SALVAGE', 24, y + 4);
  for (let i = 0; i < 5; i++) {
    const bx = 88 + i * 18;
    const got = quests.parts[i].taken || quests.beacons[i].lit; // a part used for a lit beacon counts
    ctx.fillStyle = got ? '#ffd75e' : 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.roundRect(bx, y - 4, 13, 10, 2);
    ctx.fill();
    if (got) {
      ctx.fillStyle = '#7a5210';
      ctx.fillRect(bx + 3, y - 1, 7, 2);
      ctx.fillRect(bx + 5, y - 3, 3, 6);
    }
  }
  if (carried) {
    const pulse = 0.55 + Math.sin(t * 4) * 0.35;
    ctx.strokeStyle = `rgba(255,215,94,${pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(86 + player.carriedPart * 18, y - 6, 17, 15, 3);
    ctx.stroke();
  }
  const done = quests.parts.filter((p) => p.taken).length;
  ctx.fillStyle = '#e8eef4';
  ctx.font = 'bold 12px system-ui';
  ctx.fillText(`${done}/5`, 186, y + 4);
  y += 18;
  // Bearing line with a subtle arrow glow.
  if (bearing) {
    ctx.fillStyle = '#9fe08f';
    ctx.font = 'bold 12px system-ui';
    ctx.fillText(bearing, 24, y + 4);
    y += 16;
  }
  for (const entry of state.quests.log) {
    ctx.globalAlpha = Math.max(0.3, 1 - entry.t / 20);
    ctx.fillStyle = '#b8c6d4';
    ctx.fillText(`• ${entry.text}`, 24, y);
    y += 15;
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// Floating "press E" prompt near the nearest interactable.
function drawPrompt(ctx, state) {
  const p = state.promptText;
  if (!p) return;
  ctx.save();
  ctx.font = 'bold 13px system-ui';
  const w = ctx.measureText(p).width + 40;
  ctx.fillStyle = 'rgba(15,25,35,0.8)';
  ctx.beginPath();
  ctx.roundRect(state.canvas.width / 2 - w / 2, state.canvas.height - 74, w, 30, 15);
  ctx.fill();
  ctx.fillStyle = '#ffd75e';
  ctx.beginPath();
  ctx.roundRect(state.canvas.width / 2 - w / 2 + 10, state.canvas.height - 68, 18, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#1a1408';
  ctx.textAlign = 'center';
  ctx.fillText('E', state.canvas.width / 2 - w / 2 + 19, state.canvas.height - 55);
  ctx.fillStyle = '#f2f6fa';
  ctx.textAlign = 'left';
  ctx.fillText(p, state.canvas.width / 2 - w / 2 + 36, state.canvas.height - 53);
  ctx.restore();
}

// Repair minigame: the arrow sequence with a shrinking time bar.
function drawMinigame(ctx, state) {
  const m = state.quests.minigame;
  const cx = state.canvas.width / 2;
  const y = state.canvas.height / 2 - 60;
  ctx.save();
  ctx.fillStyle = 'rgba(10,20,30,0.8)';
  ctx.beginPath();
  ctx.roundRect(cx - 190, y - 40, 380, 92, 14);
  ctx.fill();
  ctx.fillStyle = '#8fd4ff';
  ctx.font = 'bold 13px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('REPAIR THE BEACON — PRESS THE ARROWS', cx, y - 18);
  const keyChar = (k) => ({ ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' })[k];
  m.keys.forEach((k, i) => {
    const x = cx - (m.keys.length * 44) / 2 + 22 + i * 44;
    ctx.beginPath();
    ctx.roundRect(x - 17, y, 34, 34, 8);
    if (i < m.idx) {
      ctx.fillStyle = '#5fae6b';
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();
    }
    ctx.fillStyle = i < m.idx ? '#eaf5ee' : '#20303e';
    ctx.font = 'bold 20px system-ui';
    ctx.fillText(keyChar(k), x, y + 24);
  });
  // Time bar
  const frac = 1 - m.t / 1.6;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(cx - 150, y + 42, 300, 6);
  ctx.fillStyle = frac > 0.35 ? '#8fd4ff' : '#e2574c';
  ctx.fillRect(cx - 150, y + 42, 300 * Math.max(0, frac), 6);
  ctx.restore();
}

// Toast messages, rising and fading bottom-center.
function drawToasts(ctx, state) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 14px system-ui';
  state.toasts.forEach((toast, i) => {
    const k = 1 - toast.age / toast.life;
    ctx.globalAlpha = Math.max(0, k);
    ctx.fillStyle = 'rgba(12,22,32,0.75)';
    const w = ctx.measureText(toast.text).width + 24;
    const y = state.canvas.height - 110 - i * 34 - (1 - k) * 10;
    ctx.beginPath();
    ctx.roundRect(state.canvas.width / 2 - w / 2, y, w, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(toast.text, state.canvas.width / 2, y + 18);
  });
  ctx.restore();
}

// Victory screen: plane flying over, all beacons burning.
function drawVictory(ctx, state, t) {
  const a = Math.min(1, state.quests.victoryT / 1.5);
  const W = state.canvas.width;
  ctx.save();
  ctx.globalAlpha = a;
  // Slim celebration band across the top: the world stays bright behind it.
  const bandY = 66;
  ctx.fillStyle = 'rgba(8,14,22,0.72)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 250, bandY, 500, 60, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,94,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 24px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('SIGNAL RECEIVED!', W / 2, bandY + 27);
  ctx.fillStyle = '#e8eef4';
  ctx.font = '12px system-ui';
  ctx.fillText('All five beacons burn — the rescue plane is inbound.', W / 2, bandY + 47);
  // Rescue plane cruising above the band, trailing a fading contrail
  const px = ((t * 220) % (W + 300)) - 150;
  const py = 152 + Math.sin(t * 2) * 8;
  ctx.strokeStyle = 'rgba(232,238,244,0.55)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.moveTo(px - 28, py + 2);
  ctx.lineTo(px - 190, py + 7);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#e8eef4';
  ctx.beginPath();
  ctx.ellipse(px, py, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px - 4, py);
  ctx.lineTo(px - 16, py - 14);
  ctx.lineTo(px - 4, py - 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Day/night clock, top-right, with a mini progress bar of the day's arc.
function drawClock(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,20,30,0.55)';
  ctx.beginPath();
  ctx.roundRect(state.canvas.width - 118, 12, 106, 40, 13);
  ctx.fill();
  const d = state.sky.darkness();
  ctx.fillStyle = d > 0.5 ? '#cdd8ff' : '#ffdf6e';
  ctx.beginPath();
  ctx.arc(state.canvas.width - 100, 25, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8eef4';
  ctx.font = '12px system-ui';
  ctx.textAlign = 'left';
  ctx.fillText(state.sky.label(), state.canvas.width - 84, 30);
  // The day's progress: a thin bar with the sun's position along it.
  const frac = dayFraction(state);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(state.canvas.width - 106, 42, 90, 4);
  const grad = ctx.createLinearGradient(state.canvas.width - 106, 0, state.canvas.width - 16, 0);
  grad.addColorStop(0, '#ffdf6e');
  grad.addColorStop(0.55, '#ffe9a8');
  grad.addColorStop(1, '#8a9cd8');
  ctx.fillStyle = grad;
  ctx.fillRect(state.canvas.width - 106, 42, Math.max(2, 90 * frac), 4);
  ctx.restore();
}

// The compass tape above the minimap: eight points roll as the player faces about,
// with a fixed needle pointing at the next objective.
function drawCompass(ctx, state) {
  const { player, quests } = state;
  if (!player || !quests || quests.victory) return;
  const x0 = 12, y0 = state.canvas.height - MM.h - 60;
  const w = MM.w + 4, mid = x0 + w / 2;
  // Player heading from recent motion.
  const heading = player.lastHeading ?? 0;
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,26,0.72)';
  ctx.beginPath();
  ctx.roundRect(x0, y0, w, 26, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x0 + 2, y0 + 2, w - 4, 22, 6);
  ctx.clip();
  ctx.font = 'bold 11px system-ui';
  ctx.textAlign = 'center';
  const pts = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  for (let i = -4; i <= 4; i++) {
    const a = heading + (i * Math.PI) / 8;
    // Wrap each heading to a named point only at the cardinal steps.
    const step = Math.round(a / (Math.PI / 4)) % 8;
    const label = pts[((step % 8) + 8) % 8];
    const lx = mid + i * (w / 5.2);
    ctx.globalAlpha = 1 - Math.min(1, Math.abs(i) * 0.22);
    ctx.fillStyle = label === 'N' ? '#ff9c6e' : '#c4d3e0';
    ctx.fillText(label, lx, y0 + 17);
    ctx.globalAlpha = 0.25;
    ctx.fillRect(lx - 0.5, y0 + 20, 1, 4);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // The objective needle: a gold caret under the tape at the bearing of the next target.
  const next = quests.beacons.find((b) => !b.lit);
  if (next) {
    const part = quests.parts[next.id];
    const tx = part.taken ? next.x : part.x;
    const ty = part.taken ? next.y : part.y;
    const bearing = Math.atan2(ty - player.y, tx - player.x);
    let rel = bearing - heading;
    rel = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, ((rel + Math.PI * 3) % (Math.PI * 2)) - Math.PI));
    const nx = mid + rel * (w / Math.PI);
    ctx.save();
    ctx.fillStyle = '#ffd75e';
    ctx.beginPath();
    ctx.moveTo(nx, y0 - 7);
    ctx.lineTo(nx - 5, y0 - 1);
    ctx.lineTo(nx + 5, y0 - 1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// Island name banner: entering an island fades its name in big letters, then out.
// The banner state machine lives in main.js's update (dt-driven); this only draws it,
// so a frozen shot-mode frame renders the banner at exactly the staged alpha.
function drawIslandBanner(ctx, state, t) {
  if (state.bannerIsland === null || state.bannerIsland < 0) return;
  const age = state.bannerT;
  if (age > 4.2) return;
  const isl = state.world.islands[state.bannerIsland];
  const a = age < 0.4 ? age / 0.4 : age > 3.4 ? 1 - (age - 3.4) / 0.8 : 1;
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a;
  const cx = state.canvas.width / 2;
  const cy = state.canvas.height * 0.3;
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px system-ui';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(8,16,26,0.65)';
  ctx.lineWidth = 6;
  ctx.strokeText(isl.name.toUpperCase(), cx, cy);
  ctx.fillStyle = '#f4f8fc';
  ctx.fillText(isl.name.toUpperCase(), cx, cy);
  ctx.font = 'bold 13px system-ui';
  ctx.strokeStyle = 'rgba(8,16,26,0.6)';
  ctx.lineWidth = 4;
  ctx.strokeText(isl.tag.toUpperCase(), cx, cy + 24);
  ctx.fillStyle = 'rgba(244,248,252,0.92)';
  ctx.fillText(isl.tag.toUpperCase(), cx, cy + 24);
  ctx.restore();
}
