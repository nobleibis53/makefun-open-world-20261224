// particles.js — the shared particle pool: foam, dust, smoke, sparkles, beacon embers.
export class Particles {
  constructor() {
    this.pool = [];
  }

  push(p) {
    if (this.pool.length < 600) this.pool.push(p);
  }

  sparkle(x, y, color = '#ffe98a') {
    this.push({ x, y, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 30, life: 1.1, age: 0, kind: 'sparkle', color });
  }

  smoke(x, y) {
    this.push({ x, y, vx: (Math.random() - 0.5) * 14, vy: -26 - Math.random() * 18, life: 2.6, age: 0, kind: 'smoke' });
  }

  ember(x, y, color) {
    this.push({ x, y, vx: (Math.random() - 0.5) * 26, vy: -46 - Math.random() * 34, life: 1.4, age: 0, kind: 'ember', color });
  }

  splash(x, y) {
    this.push({ x, y, vx: (Math.random() - 0.5) * 40, vy: -30, life: 0.5, age: 0, kind: 'foam' });
  }

  update(dt) {
    for (const p of this.pool) {
      p.age += dt;
      p.x += (p.vx ?? 0) * dt;
      p.y += (p.vy ?? 0) * dt;
      if (p.kind === 'smoke') p.vy -= dt * 6;
      if (p.kind === 'foam') p.vy += dt * 60;
    }
    this.pool = this.pool.filter((p) => p.age < p.life);
  }

  draw(ctx) {
    for (const p of this.pool) {
      const k = 1 - p.age / p.life;
      ctx.globalAlpha = Math.max(0, k);
      if (p.kind === 'smoke') {
        ctx.fillStyle = '#c8c4bc';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6 + p.age * 10, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'sparkle') {
        ctx.fillStyle = p.color;
        const s = 3 * k;
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      } else if (p.kind === 'ember') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.4 * k, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'foam') {
        ctx.fillStyle = '#e8f2f8';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5 + 3 * (1 - k), 0, Math.PI * 2);
        ctx.fill();
      }
      if (p.kind === 'dust') {
        ctx.fillStyle = '#d8c9a0';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 + p.age * 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
}
