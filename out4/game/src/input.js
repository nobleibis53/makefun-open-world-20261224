// input.js — keyboard and mouse: WASD/arrows move, Shift runs, Space hops, E interacts.
export class Input {
  constructor() {
    this.keys = new Set();
    this.onInteract = null;
    window.addEventListener('keydown', (e) => {
      if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault();
      this.keys.add(e.key);
      if ((e.key === 'e' || e.key === 'E') && this.onInteract) this.onInteract();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key));
    window.addEventListener('blur', () => this.keys.clear());
  }

  get left() { return this.keys.has('a') || this.keys.has('A') || this.keys.has('ArrowLeft'); }
  get right() { return this.keys.has('d') || this.keys.has('D') || this.keys.has('ArrowRight'); }
  get up() { return this.keys.has('w') || this.keys.has('W') || this.keys.has('ArrowUp'); }
  get down() { return this.keys.has('s') || this.keys.has('S') || this.keys.has('ArrowDown'); }
  get run() { return this.keys.has('Shift'); }
  get jump() { return this.keys.has(' '); }
}
