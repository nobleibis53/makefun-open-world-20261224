// sky.js — day/night cycle: sun arc, ambient tint, star field at night.
import { DAYNIGHT } from './config.js';

export class Sky {
  constructor() {
    this.t = DAYNIGHT.cycleSeconds * 0.18; // start mid-morning
    this.frozen = false;
  }

  update(dt) {
    if (!this.frozen) this.t = (this.t + dt) % DAYNIGHT.cycleSeconds;
  }

  // 0 = bright noon, 1 = deep night
  darkness() {
    const phase = Math.sin((this.t / DAYNIGHT.cycleSeconds) * Math.PI * 2 - Math.PI / 2);
    return Math.max(0, Math.min(1, (0.55 - phase) / 1.1));
  }

  sunPos(width, height) {
    const phase = (this.t / DAYNIGHT.cycleSeconds) * Math.PI * 2 - Math.PI / 2;
    return { x: width / 2 + Math.cos(phase) * width * 0.42, y: height * 0.75 + Math.sin(phase) * height * 0.9 };
  }

  // Ambient overlay color and alpha.
  overlay() {
    const d = this.darkness();
    if (d <= 0.001) return null;
    const blue = [20, 34, 84];
    return { color: `rgba(${blue[0]},${blue[1]},${blue[2]},${(d * 0.52).toFixed(3)})`, d };
  }

  label() {
    const d = this.darkness();
    if (d > 0.75) return 'Night';
    if (d > 0.3) return 'Dusk';
    return 'Day';
  }
}
