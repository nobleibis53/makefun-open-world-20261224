// props.js — the set-dressing layer that fills the horizon: dock huts, campsites, reefs,
// a sunken skiff, channel buoys, a distant tramp steamer and leaping dolphins. Every piece
// is drawn from a deterministic position handed in by world.js's decorate(); the only
// animation input is the world clock t, so screenshots stay byte-identical across runs.

// A wooden dock hut: pitched roof, plank walls, a lantern by the door.
export function drawHut(ctx, hut, t) {
  ctx.save();
  ctx.translate(hut.x, hut.y);
  ctx.scale(hut.flip ? -1 : 1, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(2, 3, 22 * hut.s, 8 * hut.s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Walls
  ctx.fillStyle = '#b08a56';
  ctx.fillRect(-16 * hut.s, -18 * hut.s, 32 * hut.s, 18 * hut.s);
  ctx.strokeStyle = 'rgba(70,50,25,0.35)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-16 * hut.s, -18 * hut.s + i * 4.5 * hut.s);
    ctx.lineTo(16 * hut.s, -18 * hut.s + i * 4.5 * hut.s);
    ctx.stroke();
  }
  // Pitched roof
  ctx.fillStyle = '#8a4a34';
  ctx.beginPath();
  ctx.moveTo(-20 * hut.s, -16 * hut.s);
  ctx.lineTo(0, -32 * hut.s);
  ctx.lineTo(20 * hut.s, -16 * hut.s);
  ctx.closePath();
  ctx.fill();
  // Door + window
  ctx.fillStyle = '#5a3c20';
  ctx.fillRect(-5 * hut.s, -13 * hut.s, 10 * hut.s, 13 * hut.s);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(8 * hut.s, -14 * hut.s, 6 * hut.s, 6 * hut.s);
  // A crate and a net by the door
  ctx.fillStyle = '#a58a5e';
  ctx.fillRect(-26 * hut.s, -8 * hut.s, 8 * hut.s, 8 * hut.s);
  ctx.strokeStyle = 'rgba(230,225,210,0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(24 * hut.s, -3 * hut.s, 5 * hut.s, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

// A survivor's camp: canvas tent, a campfire with a flickering glow, driftwood logs.
export function drawCamp(ctx, camp, t) {
  ctx.save();
  ctx.translate(camp.x, camp.y);
  // Fire glow, breathing
  const flick = 0.55 + Math.sin(t * 7 + camp.x) * 0.2 + Math.sin(t * 13 + camp.y) * 0.1;
  const glow = ctx.createRadialGradient(14 * camp.s, -2, 2, 14 * camp.s, -2, 30 * camp.s);
  glow.addColorStop(0, `rgba(255,170,70,${0.5 * flick})`);
  glow.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(14 * camp.s, -2, 30 * camp.s, 0, Math.PI * 2);
  ctx.fill();
  // Tent
  ctx.fillStyle = '#d8c9a0';
  ctx.beginPath();
  ctx.moveTo(-24 * camp.s, 0);
  ctx.lineTo(-12 * camp.s, -22 * camp.s);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(120,100,60,0.45)';
  ctx.beginPath();
  ctx.moveTo(-12 * camp.s, -22 * camp.s);
  ctx.lineTo(-6 * camp.s, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  // Campfire: stones ring, logs, flame tongues
  ctx.fillStyle = '#8d8d7e';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(14 * camp.s + Math.cos(a) * 9 * camp.s, -1 + Math.sin(a) * 4 * camp.s, 2.6 * camp.s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#5c4024';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(9 * camp.s, 1); ctx.lineTo(19 * camp.s, -4);
  ctx.moveTo(10 * camp.s, -4); ctx.lineTo(18 * camp.s, 1);
  ctx.stroke();
  const flameH = (10 + Math.sin(t * 9 + camp.x) * 3) * camp.s;
  ctx.fillStyle = '#ff9c40';
  ctx.beginPath();
  ctx.moveTo(14 * camp.s, -3);
  ctx.quadraticCurveTo(14 * camp.s - 5, -3 - flameH * 0.6, 14 * camp.s, -3 - flameH);
  ctx.quadraticCurveTo(14 * camp.s + 5, -3 - flameH * 0.6, 14 * camp.s, -3);
  ctx.fill();
  ctx.fillStyle = '#ffd75e';
  ctx.beginPath();
  ctx.arc(14 * camp.s, -4, 2.6 * camp.s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A reef cluster: dark rocks awash with white foam arcs breaking over them.
export function drawReef(ctx, reef, t) {
  ctx.save();
  ctx.translate(reef.x, reef.y);
  // Shallow water halo
  ctx.fillStyle = 'rgba(120,190,210,0.35)';
  ctx.beginPath();
  ctx.arc(0, 0, 22 * reef.s, 0, Math.PI * 2);
  ctx.fill();
  // Rocks
  ctx.fillStyle = '#6a675e';
  ctx.beginPath();
  ctx.ellipse(-6 * reef.s, -2, 10 * reef.s, 7 * reef.s, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7d7a6f';
  ctx.beginPath();
  ctx.ellipse(8 * reef.s, 2, 8 * reef.s, 5.5 * reef.s, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.ellipse(-8 * reef.s, -4, 4 * reef.s, 2.5 * reef.s, 0.4, 0, Math.PI * 2);
  ctx.fill();
  // Foam arcs pulsing around the rocks
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  const ph = Math.sin(t * 2.2 + reef.x * 0.7);
  ctx.globalAlpha = 0.5 + 0.3 * ph;
  ctx.beginPath();
  ctx.arc(0, 0, (17 + ph * 2) * reef.s, -0.4, 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, (20 - ph * 2) * reef.s, 2.6, 4.1);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();
}

// A half-sunken skiff in a bay: tilted hull, broken mast poking from the water.
export function drawSunkenSkiff(ctx, sk, t) {
  ctx.save();
  ctx.translate(sk.x, sk.y);
  ctx.rotate(sk.ang);
  // Bobbing gently
  ctx.translate(0, Math.sin(t * 1.1 + sk.x) * 2);
  // Exposed stern of the hull
  ctx.fillStyle = '#7a5230';
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.quadraticCurveTo(20, -11, -14, -8);
  ctx.lineTo(-14, 4);
  ctx.quadraticCurveTo(14, 10, 26, 0);
  ctx.fill();
  ctx.fillStyle = '#5c3d22';
  ctx.fillRect(-10, -4, 8, 5); // a seat still bolted in
  // Broken mast leaning into the water
  ctx.strokeStyle = '#4a3420';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(2, -6);
  ctx.lineTo(-16, -30);
  ctx.stroke();
  // Torn sail fragment still caught on it
  ctx.fillStyle = 'rgba(232,226,208,0.85)';
  ctx.beginPath();
  ctx.moveTo(-4, -10);
  ctx.lineTo(-16, -30);
  ctx.lineTo(-19, -20);
  ctx.closePath();
  ctx.fill();
  // Rings on the water around the wreck
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1.5;
  const rp = (t * 0.6 + sk.x * 0.01) % 1;
  ctx.globalAlpha = 0.5 * (1 - rp);
  ctx.beginPath();
  ctx.ellipse(0, 2, 20 + rp * 26, 8 + rp * 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();
}

// A channel buoy: red-and-white striped can on a bobbing collar, lamp blinking.
export function drawBuoy(ctx, buoy, t) {
  ctx.save();
  ctx.translate(buoy.x, buoy.y);
  ctx.rotate(Math.sin(t * 1.6 + buoy.phase) * 0.09);
  // Reflection halo on the water
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Waterline collar
  ctx.fillStyle = '#2e3b46';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Striped can body
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#d94f43' : '#f2ede2';
    ctx.fillRect(-6, -6 - i * 7, 12, 7);
  }
  // Top cone + blinking lamp
  ctx.fillStyle = '#d94f43';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-5, -27);
  ctx.lineTo(5, -27);
  ctx.closePath();
  ctx.fill();
  const blink = Math.sin(t * 4 + buoy.phase) > 0.25;
  if (blink) {
    ctx.fillStyle = '#ffe98a';
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(0, -30, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(0, -30, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// A wheeling gull: two-stroke wings, drawn where the caller's orbit math puts it.
export function drawGull(ctx, gull, t) {
  ctx.save();
  ctx.translate(gull.x, gull.y);
  const flap = Math.sin(t * 9 + gull.phase);
  ctx.strokeStyle = 'rgba(245,245,240,0.95)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-9, -flap * 3);
  ctx.quadraticCurveTo(-4, -4 - flap * 5, 0, 0);
  ctx.quadraticCurveTo(4, -4 - flap * 5, 9, -flap * 3);
  ctx.stroke();
  ctx.fillStyle = 'rgba(245,245,240,0.95)';
  ctx.beginPath();
  ctx.arc(1, -1.5, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A distant tramp steamer: rust-red hull, stacked containers, a smear of funnel smoke.
// Drawn at s (default 2.2) so it still reads as a ship in the aerial photo's 0.31 zoom.
export function drawTramp(ctx, tramp, t) {
  const s = tramp.s ?? 2.2;
  ctx.save();
  ctx.translate(tramp.x, tramp.y);
  ctx.rotate(tramp.ang);
  ctx.scale(s, s);
  // Wake astern
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-64, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-34, -5); ctx.lineTo(-58, -8);
  ctx.moveTo(-34, 5); ctx.lineTo(-58, 8);
  ctx.stroke();
  // Hull
  ctx.fillStyle = '#8a3b30';
  ctx.beginPath();
  ctx.moveTo(38, 0);
  ctx.lineTo(30, -8);
  ctx.lineTo(-32, -8);
  ctx.lineTo(-38, 0);
  ctx.lineTo(-32, 7);
  ctx.lineTo(30, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#33231c';
  ctx.fillRect(-30, 2, 62, 2); // waterline stripe
  // Deckhouse
  ctx.fillStyle = '#d8cfc0';
  ctx.fillRect(-14, -18, 18, 10);
  ctx.fillStyle = '#3c3a36';
  ctx.fillRect(-11, -16, 4, 4);
  ctx.fillRect(-3, -16, 4, 4);
  // Container stacks, two colors
  ctx.fillStyle = '#4c7f9e';
  ctx.fillRect(6, -16, 10, 8);
  ctx.fillStyle = '#c9803a';
  ctx.fillRect(18, -14, 9, 6);
  ctx.fillStyle = '#7f9e4c';
  ctx.fillRect(6, -8, 10, 1);
  // Funnel + trailing smoke (sine puffs)
  ctx.fillStyle = '#33231c';
  ctx.fillRect(-10, -26, 6, 8);
  for (let i = 0; i < 4; i++) {
    const drift = (t * 12 + i * 9) % 36;
    ctx.globalAlpha = 0.28 * (1 - drift / 36);
    ctx.fillStyle = '#d8cfc0';
    ctx.beginPath();
    ctx.arc(-7 - drift, -30 - i * 3 + Math.sin(t * 2 + i) * 2, 3 + i * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// A leaping dolphin: drawn mid-arc with a splash of droplets at entry and exit.
export function drawDolphin(ctx, dol, t) {
  const k = ((t + dol.phase) % dol.period) / dol.period; // 0..1 through the jump
  if (k > 0.42) return; // underwater most of the cycle
  const jump = Math.sin((k / 0.42) * Math.PI); // 0..1..0 above the water
  ctx.save();
  ctx.translate(dol.x + dol.dir * k * 60, dol.y - jump * 26);
  ctx.scale(dol.dir, 1);
  ctx.rotate((k / 0.42) * Math.PI * 0.85 - Math.PI * 0.42);
  // Body
  ctx.fillStyle = '#5f7f96';
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.quadraticCurveTo(4, -6, -10, -2);
  ctx.quadraticCurveTo(-15, 0, -16, 4); // tail
  ctx.quadraticCurveTo(0, 5, 16, 0);
  ctx.fill();
  // Belly tint
  ctx.fillStyle = 'rgba(230,235,240,0.8)';
  ctx.beginPath();
  ctx.moveTo(14, 1);
  ctx.quadraticCurveTo(2, 4, -8, 2);
  ctx.quadraticCurveTo(2, 5, 14, 3);
  ctx.fill();
  // Dorsal + flipper
  ctx.fillStyle = '#4a6578';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(-4, -12);
  ctx.lineTo(-8, -4);
  ctx.closePath();
  ctx.fill();
  // Droplets when piercing the surface
  if (jump < 0.35) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 5; i++) {
      const a = i * 1.9 + dol.phase;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 14, 2 + Math.abs(Math.sin(a)) * -12 * (1 - jump / 0.35), 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// The surf ring: a broken white foam collar drawn just off an island's coast.
export function drawSurfRing(ctx, world, isl, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  const SEG = 48;
  for (let s = 0; s < SEG; s++) {
    // Each segment fades in and out on its own phase, like foam sliding along a shore.
    const a0 = (s / SEG) * Math.PI * 2;
    const ph = Math.sin(t * 1.8 + s * 1.37 + isl.id * 2.4);
    if (ph < 0) continue;
    ctx.globalAlpha = 0.18 + 0.4 * ph;
    ctx.beginPath();
    ctx.arc(isl.x, isl.y, world.islandRadiusAt(isl, a0) + 8 + ph * 3, a0 - 0.07, a0 + 0.13);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// A dirt footpath from a dock to its beacon: dotted track that reads at any zoom.
export function drawPath(ctx, ax, ay, bx, by) {
  ctx.save();
  ctx.strokeStyle = 'rgba(120,95,60,0.55)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.setLineDash([16, 11]);
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(80,60,35,0.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 16]);
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}
