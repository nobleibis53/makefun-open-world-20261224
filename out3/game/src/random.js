// random.js — seeded deterministic RNG (mulberry32) so every run of the world is identical.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One shared stream for world generation; call substream(name) for independent streams.
export function makeRng(seed) {
  return mulberry32(seed);
}

export function range(rng, min, max) {
  return min + rng() * (max - min);
}
