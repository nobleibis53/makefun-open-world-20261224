// vehicles.js — the skiff (water) and the ostrich (land): board, steer, dismount, trail effects.
import { BOAT, OSTRICH } from './config.js';

// A skiff is moored at every dock; boarding swaps player control to the boat.
export class Boat {
  constructor(world, dock) {
    this.world = world;
    this.x = dock.x;
    this.y = dock.y;
    this.ang = dock.ang;
    this.vx = 0;
    this.vy = 0;
    this.s = 1.22; // visual scale: the skiff reads as the protagonist, not a speck
    this.manned = false;
    this.wake = [];
    this.mooredAt = dock;
  }

  update(dt, input, player, particles) {
    if (!this.manned) return;
    if (input.left) this.ang -= BOAT.turnRate * dt;
    if (input.right) this.ang += BOAT.turnRate * dt;
    const thrust = (input.up ? 1 : 0) - (input.down ? 0.5 : 0);
    this.vx += Math.cos(this.ang) * thrust * BOAT.speed * dt * 2.2;
    this.vy += Math.sin(this.ang) * thrust * BOAT.speed * dt * 2.2;
    // Water drag
    this.vx *= Math.pow(0.25, dt);
    this.vy *= Math.pow(0.25, dt);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.x = Math.max(30, Math.min(this.world.width - 30, this.x));
    this.y = Math.max(30, Math.min(this.world.height - 30, this.y));

    player.x = this.x;
    player.y = this.y;

    // Wake foam when moving
    if (Math.hypot(this.vx, this.vy) > 40) {
      particles.push({
        x: this.x - Math.cos(this.ang) * 20,
        y: this.y - Math.sin(this.ang) * 20,
        vx: -this.vx * 0.15, vy: -this.vy * 0.15,
        life: 0.9, age: 0, kind: 'foam',
      });
    }
  }

  speed() {
    return Math.hypot(this.vx, this.vy);
  }
}

// One ostrich lives on Starwatch Point: mount it for a fast land ride.
export class Ostrich {
  constructor(world, x, y) {
    this.world = world;
    this.homeX = x;
    this.homeY = y;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.manned = false;
    this.peck = 0;
    this.wander = 0;
  }

  update(dt, input, player) {
    if (!this.manned) {
      // Idle pecking near home
      this.wander -= dt;
      if (this.wander <= 0) { this.wander = 2 + Math.random() * 3; this.vx = (Math.random() - 0.5) * 30; this.vy = (Math.random() - 0.5) * 30; }
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (!this.world.isLand(this.x, this.y)) { this.x = this.homeX; this.y = this.homeY; this.vx = this.vy = 0; }
      this.peck += dt;
      return;
    }
    let ax = 0, ay = 0;
    if (input.left) ax -= 1;
    if (input.right) ax += 1;
    if (input.up) ay -= 1;
    if (input.down) ay += 1;
    const len = Math.hypot(ax, ay) || 1;
    this.vx += ((ax / len) * OSTRICH.speed - this.vx) * Math.min(1, dt * 4);
    this.vy += ((ay / len) * OSTRICH.speed - this.vy) * Math.min(1, dt * 4);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (!this.world.isLand(this.x, this.y)) {
      this.x -= this.vx * dt; this.y -= this.vy * dt;
      this.vx *= 0.2; this.vy *= 0.2;
    }
    player.x = this.x;
    player.y = this.y;
    this.peck += dt * 8;
    player.facing = Math.atan2(this.vy, this.vx);
    this.dustTrail(dt, player);
  }

  dustTrail(dt, player) {
    // Dust puffs handled by caller's particle pool via world callback below.
    if (Math.hypot(this.vx, this.vy) > 120 && Math.random() < dt * 14) {
      this._dust = this._dust || [];
      this._dust.push({ x: this.x, y: this.y, age: 0, life: 0.6 });
    }
  }

  takeDust() {
    const out = this._dust ?? [];
    this._dust = [];
    return out;
  }
}
