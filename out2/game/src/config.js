// config.js — Signal Islands: every tunable constant and the hand-placed archipelago layout.
// The world is a 2D top-down island chain: 5 islands, 5 dead beacon towers, 1 repairman.
// All numbers here are world units = pixels at zoom 1.

export const WORLD = {
  width: 4000,
  height: 3000,
  waterColor: '#1b4f72',
  deepColor: '#12324a',
  waveCount: 90,
};

// The five islands, hand-placed for a readable crossing (docks face the next hop).
// biome drives palette, landmark and ambience; radii are base size in world units.
export const ISLANDS = [
  {
    id: 0, name: 'Crash Cove', biome: 'start',
    x: 700, y: 2300, r: 300, bumps: 10,
    landmark: 'wreck',          // the plane wreck you fell out of
    palette: { sand: '#e8d8a0', grass: '#7bb661', dark: '#4e7d3a', rock: '#8d8d7e' },
  },
  {
    id: 1, name: 'Lantern Isle', biome: 'lighthouse',
    x: 1500, y: 1450, r: 280, bumps: 9,
    landmark: 'lighthouse',
    palette: { sand: '#e6d49a', grass: '#8fbc6a', dark: '#5d8a42', rock: '#9a9a8c' },
  },
  {
    id: 2, name: 'Wreckwind Shoal', biome: 'windswept',
    x: 2650, y: 1950, r: 320, bumps: 12,
    landmark: 'windmill',
    palette: { sand: '#dcc98e', grass: '#a9b46a', dark: '#77854a', rock: '#a09a86' },
  },
  {
    id: 3, name: 'Ember Rise', biome: 'volcanic',
    x: 3300, y: 900, r: 300, bumps: 11,
    landmark: 'volcano',
    palette: { sand: '#cf9d74', grass: '#8a6a4e', dark: '#5f4632', rock: '#5b4a42' },
  },
  {
    id: 4, name: 'Starwatch Point', biome: 'alpine',
    x: 1000, y: 700, r: 290, bumps: 10,
    landmark: 'observatory',
    palette: { sand: '#d9d3b4', grass: '#6f9f8a', dark: '#48705f', rock: '#7f8a94' },
  },
];

// Stone footbridges between island pairs (shallow crossings you can wade).
export const BRIDGES = [
  { a: 0, b: 1, width: 46 },
  { a: 1, b: 2, width: 46 },
  { a: 2, b: 3, width: 44 },
  { a: 1, b: 4, width: 44 },
];

// Beacon towers: one per island, each must be repaired to win.
export const BEACON_COLORS = ['#e2574c', '#f0a03c', '#e8d55a', '#4cb8e2', '#9a6fe0'];

export const PLAYER = {
  walkSpeed: 130,
  runSpeed: 215,
  swimSpeed: 70,
  jumpTime: 0.32,
  radius: 9,
};

export const BOAT = {
  speed: 320,
  turnRate: 2.6,
  radius: 22,
};

export const OSTRICH = {
  speed: 300,
  radius: 16,
};

export const QUEST = {
  partsNeeded: 5,
  repairSteps: 4,   // arrow presses per repair
  repairWindow: 1.6, // seconds the whole sequence stays valid
};

export const CAMERA = {
  followLerp: 5.5,
  zoom: 1.0,
  aerialZoom: 0.31,   // the ?shot=overview framing: whole archipelago in one frame
};

export const DAYNIGHT = {
  cycleSeconds: 240,  // full day
};

export const SEED = 20261224; // fixed world seed: every run is identical
