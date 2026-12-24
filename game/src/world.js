// world.js — the archipelago itself: island shapes, water test, bridges, docks, landmarks,
// and the prerendered terrain the renderer blits each frame.
import { ISLANDS, BRIDGES, WORLD, SEED } from './config.js';
import { makeRng } from './random.js';

// Per island: a ring of angular radii (deterministic bumps) so coasts look hand-drawn, not circles.
const SEGMENTS = 48;

function islandRadii(island, rng) {
  const radii = [];
  for (let i = 0; i < SEGMENTS; i++) {
    radii.push(island.r * (0.78 + rng() * 0.42));
  }
  // Smooth once so the coast has no spikes.
  const smooth = radii.map((r, i) => (r + radii[(i + 1) % SEGMENTS] + radii[(i + SEGMENTS - 1) % SEGMENTS]) / 3);
  return smooth;
}

export class World {
  constructor() {
    this.rng = makeRng(SEED);
    this.islands = ISLANDS.map((isl) => ({
      ...isl,
      radii: islandRadii(isl, this.rng),
      trees: [],
      rocks: [],
    }));
    this.decorate();
    this.docks = this.islands.map((isl, i) => this.dockFor(i));
    this.explored = new Set(); // minimap fog cells
  }

  // Scatter trees and rocks per biome with the island's own rng stream.
  decorate() {
    for (const isl of this.islands) {
      const count = Math.floor(isl.bumps * 3.2);
      for (let i = 0; i < count; i++) {
        const a = this.rng() * Math.PI * 2;
        const d = (0.15 + this.rng() * 0.7) * isl.r;
        const x = isl.x + Math.cos(a) * d;
        const y = isl.y + Math.sin(a) * d;
        if (!this.isLand(x, y)) continue;
        const roll = this.rng();
        if (roll < 0.72) isl.trees.push({ x, y, s: 0.8 + this.rng() * 0.6, kind: isl.biome });
        else isl.rocks.push({ x, y, s: 0.7 + this.rng() * 0.7 });
      }
    }
  }

  // Angular radius of an island at heading t (interpolated over its bump ring).
  islandRadiusAt(isl, t) {
    const a = ((t % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const f = (a / (Math.PI * 2)) * SEGMENTS;
    const i0 = Math.floor(f) % SEGMENTS;
    const i1 = (i0 + 1) % SEGMENTS;
    const k = f - Math.floor(f);
    return isl.radii[i0] * (1 - k) + isl.radii[i1] * k;
  }

  // Signed land test: positive = dry land, negative = water depth (deeper further out).
  landDepth(x, y) {
    let best = -Infinity;
    for (const isl of this.islands) {
      const dx = x - isl.x;
      const dy = y - isl.y;
      const dist = Math.hypot(dx, dy);
      const r = this.islandRadiusAt(isl, Math.atan2(dy, dx));
      best = Math.max(best, r - dist);
    }
    for (const br of BRIDGES) {
      const A = this.islands[br.a];
      const B = this.islands[br.b];
      const d = pointSegmentDistance(x, y, A.x, A.y, B.x, B.y);
      best = Math.max(best, br.width / 2 - d + 6);
    }
    return best;
  }

  isLand(x, y) {
    return this.landDepth(x, y) > 0;
  }

  // Dock: the island's shore point facing its next hop (last bridge target, or east).
  dockFor(i) {
    const target = BRIDGES.find((b) => b.a === i) ?? { b: (i + 1) % ISLANDS.length };
    const other = this.islands[target.b];
    const isl = this.islands[i];
    const ang = Math.atan2(other.y - isl.y, other.x - isl.x);
    const r = this.islandRadiusAt(isl, ang);
    return {
      x: isl.x + Math.cos(ang) * (r + 14),
      y: isl.y + Math.sin(ang) * (r + 14),
      ang,
    };
  }

  // Which island (if any) owns this point; -1 = open water.
  islandAt(x, y) {
    for (const isl of this.islands) {
      const dx = x - isl.x;
      const dy = y - isl.y;
      if (Math.hypot(dx, dy) < this.islandRadiusAt(isl, Math.atan2(dy, dx)) + 8) return isl.id;
    }
    return -1;
  }

  // Minimap fog: mark a cell explored when anyone stands in it.
  explore(x, y) {
    const cell = ((x / 100) | 0) * 1000 + ((y / 100) | 0);
    this.explored.add(cell);
  }

  isExplored(x, y) {
    return this.explored.has(((x / 100) | 0) * 1000 + ((y / 100) | 0));
  }
}

function pointSegmentDistance(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby)));
  return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
}

// Landmark anchor points: where each island's big structure stands.
export function landmarkSpot(world, isl) {
  const spots = {
    wreck: { x: isl.x + isl.r * 0.25, y: isl.y + isl.r * 0.2 },
    lighthouse: { x: isl.x, y: isl.y - isl.r * 0.35 },
    windmill: { x: isl.x + isl.r * 0.3, y: isl.y - isl.r * 0.2 },
    volcano: { x: isl.x, y: isl.y - isl.r * 0.15 },
    observatory: { x: isl.x - isl.r * 0.25, y: isl.y - isl.r * 0.25 },
  };
  return spots[isl.landmark] ?? { x: isl.x, y: isl.y };
}
