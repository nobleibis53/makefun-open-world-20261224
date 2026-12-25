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

  // Golden hour: how strongly the low sun warms the world. Rises as the sun sinks toward
  // the horizon (darkness 0.06..0.12), holds through 0.12..0.32, then fades into night.
  golden() {
    const d = this.darkness();
    if (d <= 0.06 || d >= 0.50) return 0;
    if (d < 0.12) return (d - 0.06) / 0.06;
    if (d <= 0.32) return 1;
    return 1 - (d - 0.32) / 0.18;
  }

  // Ambient overlay color and alpha: a warm amber wash at golden hour, blue at night,
  // blended through the dusk hand-off so one fill carries the whole mood.
  overlay() {
    const d = this.darkness();
    const g = this.golden();
    if (d <= 0.001 && g <= 0) return null;
    const warm = [255, 145, 60];
    const blue = [20, 34, 84];
    const mix = (a, b, k) => Math.round(a * k + b * (1 - k));
    const color = [mix(warm[0], blue[0], g), mix(warm[1], blue[1], g), mix(warm[2], blue[2], g)];
    const alpha = Math.min(0.6, 0.24 * g + 0.52 * d * (1 - g));
    return { color: `rgba(${color[0]},${color[1]},${color[2]},${alpha.toFixed(3)})`, d };
  }

  label() {
    const d = this.darkness();
    if (d > 0.75) return 'Night';
    if (d > 0.3) return 'Dusk';
    return 'Day';
  }
}
