// hud.js — everything the player reads: minimap with fog, quest log, beacon progress,
// interaction prompts, repair minigame, toasts, victory screen.
import { WORLD, ISLANDS } from './config.js';

const MM = { w: 200, h: 150, pad: 10 };

export function drawHud(ctx, state, t) {
  drawBeaconProgress(ctx, state);
  drawMinimap(ctx, state);
  drawQuestLog(ctx, state);
  drawPrompt(ctx, state);
  if (state.quests.minigame) drawMinigame(ctx, state);
  drawToasts(ctx, state);
  if (state.quests.victory) drawVictory(ctx, state, t);
  drawClock(ctx, state);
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

// Left panel: objective + event log.
function drawQuestLog(ctx, state) {
  const lines = [state.quests.objective()];
  ctx.save();
  ctx.font = '12px system-ui';
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 28;
  const h = 52 + state.quests.log.length * 15;
  ctx.fillStyle = 'rgba(10,20,30,0.62)';
  ctx.beginPath();
  ctx.roundRect(12, 12, Math.max(w, 230), h, 10);
  ctx.fill();
  ctx.fillStyle = '#8fd4ff';
  ctx.font = 'bold 12px system-ui';
  ctx.textAlign = 'left';
  ctx.fillText('QUEST', 24, 30);
  ctx.fillStyle = '#f2f6fa';
  ctx.font = '12px system-ui';
  let y = 48;
  for (const l of lines) { ctx.fillText(l, 24, y); y += 16; }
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
  ctx.save();
  ctx.globalAlpha = a * 0.85;
  ctx.fillStyle = 'rgba(8,14,22,0.7)';
  ctx.fillRect(0, 0, state.canvas.width, state.canvas.height);
  ctx.globalAlpha = a;
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 42px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('SIGNAL RECEIVED!', state.canvas.width / 2, state.canvas.height / 2 - 30);
  ctx.fillStyle = '#e8eef4';
  ctx.font = '16px system-ui';
  ctx.fillText('All five beacons burn. The rescue plane is on its way.', state.canvas.width / 2, state.canvas.height / 2 + 6);
  // Little plane crossing the screen
  const px = ((t * 220) % (state.canvas.width + 300)) - 150;
  const py = state.canvas.height / 2 - 90 + Math.sin(t * 2) * 8;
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

// Day/night clock, top-right.
function drawClock(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,20,30,0.55)';
  ctx.beginPath();
  ctx.roundRect(state.canvas.width - 118, 12, 106, 26, 13);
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
  ctx.restore();
}
