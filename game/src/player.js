// player.js — the little repairman: walk, run, jump, swim, with a bobbing shadow and squash.
import { PLAYER } from './config.js';

export class Player {
  constructor(world, x, y) {
    this.world = world;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 0;      // radians, for drawing
    this.lastHeading = 0; // last walked heading, for the compass tape
    this.anim = 0;        // gait clock
    this.jumping = 0;     // seconds left in a hop
    this.swimming = false;
    this.onBoat = false;
    this.onOstrich = false;
    this.color = '#e2574c'; // cap color
    this.carriedPart = null; // island id whose part is in hand
  }

  update(dt, input, ctx) {
    if (this.onBoat || this.onOstrich) return; // vehicle handles movement
    let ax = 0;
    let ay = 0;
    if (input.left) ax -= 1;
    if (input.right) ax += 1;
    if (input.up) ay -= 1;
    if (input.down) ay += 1;
    const len = Math.hypot(ax, ay) || 1;
    ax /= len; ay /= len;

    this.swimming = !this.world.isLand(this.x, this.y);
    const speed = this.swimming ? PLAYER.swimSpeed
      : (input.run ? PLAYER.runSpeed : PLAYER.walkSpeed);

    if (!this.swimming) {
      this.jumping = Math.max(0, this.jumping - dt);
      if (input.jump && this.jumping <= 0) this.jumping = PLAYER.jumpTime;
    }

    this.vx += (ax * speed - this.vx) * Math.min(1, dt * 10);
    this.vy += (ay * speed - this.vy) * Math.min(1, dt * 10);
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Keep inside the world; let the character wade onto bridges (bridges are land already).
    this.x = Math.max(20, Math.min(ctx.world.width - 20, this.x));
    this.y = Math.max(20, Math.min(ctx.world.height - 20, this.y));

    if (Math.hypot(this.vx, this.vy) > 8) {
      this.facing = Math.atan2(this.vy, this.vx);
      this.lastHeading = this.facing; // compass tape follows where the player last walked
      this.anim += dt * (this.swimming ? 6 : Math.hypot(this.vx, this.vy) / 22);
    }
    this.world.explore(this.x, this.y);
  }

  // Height above ground for the hop arc.
  hopHeight() {
    if (this.jumping <= 0) return 0;
    const t = 1 - this.jumping / PLAYER.jumpTime;
    return Math.sin(t * Math.PI) * 14;
  }

  speedNow() {
    return Math.hypot(this.vx, this.vy);
  }
}
