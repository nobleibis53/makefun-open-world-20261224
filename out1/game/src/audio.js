// audio.js — WebAudio-synthesized ambience and effects, no audio files: layered wind,
// wave noise, a per-island tone pad, and pickup/repair/success stings.
export class Audio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.biome = -1;
  }

  // Browsers require a user gesture before audio may start.
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
      this.startAmbience();
      this.enabled = true;
    } catch {
      this.enabled = false;
    }
  }

  // Looping filtered noise: waves (low) + wind (high).
  startAmbience() {
    const c = this.ctx;
    const len = c.sampleRate * 2;
    const buffer = c.createBuffer(1, len, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const low = c.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 420;
    const waveGain = c.createGain();
    waveGain.gain.value = 0.22;
    src.connect(low).connect(waveGain).connect(this.master);
    src.start();
    this.waveGain = waveGain;

    const wind = c.createBufferSource();
    wind.buffer = buffer;
    wind.loop = true;
    const band = c.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 900;
    band.Q.value = 0.6;
    const windGain = c.createGain();
    windGain.gain.value = 0.05;
    wind.connect(band).connect(windGain).connect(this.master);
    wind.start();
  }

  // Tone pad: two detuned oscillators whose pitch follows the current island's biome.
  setBiome(id) {
    if (!this.enabled || this.biome === id) return;
    this.biome = id;
    const base = [196, 220, 174.6, 146.8, 246.9][Math.max(0, id)] ?? 196;
    if (this.pad) {
      this.pad.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.8);
      setTimeout(() => this.pad.osc.forEach((o) => o.stop()), 1500);
    }
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.master);
    const osc = [base, base * 1.5].map((f, i) => {
      const o = this.ctx.createOscillator();
      o.type = i ? 'sine' : 'triangle';
      o.frequency.value = f;
      o.connect(gain);
      o.start();
      return o;
    });
    gain.gain.setTargetAtTime(0.045, this.ctx.currentTime, 1.2);
    this.pad = { gain, osc };
  }

  blip(freq = 660, dur = 0.12, type = 'square', vol = 0.16) {
    if (!this.enabled) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    o.connect(g).connect(this.master);
    o.start();
    o.stop(this.ctx.currentTime + dur);
  }

  pickup() { this.blip(880, 0.1); this.blip(1175, 0.14, 'square', 0.12); }
  wrong() { this.blip(180, 0.16, 'sawtooth', 0.12); }
  arrowOk() { this.blip(740, 0.06, 'triangle', 0.12); }
  beaconLit() {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.blip(f, 0.22, 'triangle', 0.14), i * 110));
  }
  splash() { this.blip(300, 0.1, 'sine', 0.1); }
}
