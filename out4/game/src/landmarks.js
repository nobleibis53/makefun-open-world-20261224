// landmarks.js — the five big structures that give the horizon its pull:
// plane wreck, striped lighthouse, windmill, smoking volcano, star observatory.

export function drawWreck(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  // Scorch mark under the wreck
  ctx.fillStyle = 'rgba(60,50,40,0.5)';
  ctx.beginPath();
  ctx.ellipse(6, 10, 34, 11, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Fuselage with a tail fin so the wreck reads as a plane at a glance
  ctx.fillStyle = '#b9b3a4';
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 18, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c94b40'; // red tail stripe
  ctx.beginPath();
  ctx.ellipse(-30, -8, 10, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Torn tail fin
  ctx.fillStyle = '#a49e90';
  ctx.beginPath();
  ctx.moveTo(-34, -6);
  ctx.lineTo(-52, -30);
  ctx.lineTo(-38, -22);
  ctx.closePath();
  ctx.fill();
  // Torn wing
  ctx.beginPath();
  ctx.moveTo(10, -8);
  ctx.lineTo(58, -34);
  ctx.lineTo(52, -22);
  ctx.closePath();
  ctx.fill();
  // Cockpit window, dark and empty
  ctx.fillStyle = '#3c3a36';
  ctx.beginPath();
  ctx.ellipse(24, -8, 8, 5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawLighthouse(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e6e2d8';
  ctx.fillRect(-11, -66, 22, 70);
  ctx.fillStyle = '#c94b40';
  for (let i = 0; i < 3; i++) ctx.fillRect(-11, -60 + i * 22, 22, 11);
  ctx.fillStyle = '#3c3a36';
  ctx.fillRect(-15, -78, 30, 14);
  // Lamp room with rotating beam
  const sweep = Math.sin(t * 0.9);
  ctx.save();
  ctx.translate(0, -71);
  ctx.rotate(sweep * 0.9);
  const grad = ctx.createLinearGradient(0, 0, 200, 0);
  grad.addColorStop(0, 'rgba(255,235,150,0.85)');
  grad.addColorStop(1, 'rgba(255,235,150,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(200, -18);
  ctx.lineTo(200, 18);
  ctx.closePath();
  ctx.fill();
  // A wider faint halo cone around the beam
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(200, -34);
  ctx.lineTo(200, 34);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.fillStyle = '#ffdf6e';
  ctx.beginPath();
  ctx.arc(0, -71, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWindmill(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c8b48c';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-10, -58);
  ctx.lineTo(10, -58);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a7a5a';
  ctx.beginPath();
  ctx.moveTo(-10, -20);
  ctx.lineTo(10, -20);
  ctx.lineTo(8, -30);
  ctx.lineTo(-8, -30);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(0, -62);
  ctx.rotate(t * 1.1);
  ctx.strokeStyle = '#5c5244';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(30, 0);
    ctx.stroke();
    ctx.fillStyle = '#e8dfc8';
    ctx.fillRect(8, -5, 20, 9);
  }
  ctx.restore();
  ctx.restore();
}

export function drawVolcano(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  // Warm rim light up the sunward flank so the cone reads against the water
  ctx.fillStyle = '#6d5142';
  ctx.beginPath();
  ctx.moveTo(-64, 6);
  ctx.lineTo(-16, -54);
  ctx.lineTo(16, -54);
  ctx.lineTo(64, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,170,90,0.20)';
  ctx.beginPath();
  ctx.moveTo(16, -54);
  ctx.lineTo(64, 6);
  ctx.lineTo(26, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#43322a';
  ctx.beginPath();
  ctx.moveTo(-16, -54);
  ctx.lineTo(16, -54);
  ctx.lineTo(8, -44);
  ctx.lineTo(-8, -44);
  ctx.closePath();
  ctx.fill();
  // Lava glow in the crater, breathing, with a hot core
  const pulse = 0.6 + Math.sin(t * 2.2) * 0.25;
  const halo = ctx.createRadialGradient(0, -49, 2, 0, -49, 26);
  halo.addColorStop(0, `rgba(255,120,50,${(0.5 * pulse).toFixed(2)})`);
  halo.addColorStop(1, 'rgba(255,120,50,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -49, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255,110,50,${pulse.toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(0, -49, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255,205,90,${(0.85 * pulse).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(0, -49, 6, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawObservatory(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#d8d4c8';
  ctx.beginPath();
  ctx.arc(0, -14, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-26, -14, 52, 16);
  ctx.fillStyle = '#7f8a94';
  ctx.beginPath();
  ctx.arc(0, -14, 26, Math.PI, Math.PI * 1.5);
  ctx.fill();
  // Telescope slit pointing at the sky
  ctx.save();
  ctx.translate(0, -20);
  ctx.rotate(-0.7 + Math.sin(t * 0.4) * 0.08);
  ctx.fillStyle = '#3a4048';
  ctx.fillRect(-4, -34, 8, 38);
  ctx.restore();
  ctx.fillStyle = '#2e343a';
  ctx.fillRect(-26, 0, 52, 4);
  ctx.restore();
}

export function drawBeacon(ctx, b, t) {
  ctx.save();
  ctx.translate(b.x, b.y);
  // Tower base
  ctx.fillStyle = '#6e6a60';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-9, -46);
  ctx.lineTo(9, -46);
  ctx.lineTo(14, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#565349';
  ctx.fillRect(-16, -2, 32, 5);
  // Lamp head
  if (b.lit) {
    const pulse = 0.75 + Math.sin(t * 3 + b.id) * 0.25;
    const glow = ctx.createRadialGradient(0, -52, 2, 0, -52, 60);
    glow.addColorStop(0, b.color);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = 0.55 * pulse;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -52, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = b.color;
  } else {
    ctx.fillStyle = '#4a4844';
  }
  ctx.beginPath();
  ctx.arc(0, -52, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f2d2a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}
