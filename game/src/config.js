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
    id: 0, name: 'Crash Cove', biome: 'start', tag: 'where you washed ashore',
    x: 700, y: 2300, r: 300, bumps: 10,
    landmark: 'wreck',          // the plane wreck you fell out of
    palette: { sand: '#e8d8a0', grass: '#7bb661', dark: '#4e7d3a', rock: '#8d8d7e' },
  },
  {
    id: 1, name: 'Lantern Isle', biome: 'lighthouse', tag: 'the keeper still climbs',
    x: 1500, y: 1450, r: 280, bumps: 9,
    landmark: 'lighthouse',
    palette: { sand: '#e6d49a', grass: '#8fbc6a', dark: '#5d8a42', rock: '#9a9a8c' },
  },
  {
    id: 2, name: 'Wreckwind Shoal', biome: 'windswept', tag: 'grinding grain since the wreck',
    x: 2650, y: 1950, r: 320, bumps: 12,
    landmark: 'windmill',
    palette: { sand: '#dcc98e', grass: '#a9b46a', dark: '#77854a', rock: '#a09a86' },
  },
  {
    id: 3, name: 'Ember Rise', biome: 'volcanic', tag: 'the crater still breathes',
    x: 3300, y: 900, r: 300, bumps: 11,
    landmark: 'volcano',
    palette: { sand: '#d8a878', grass: '#9c7a52', dark: '#71503a', rock: '#6d5a50' },
  },
  {
    id: 4, name: 'Starwatch Point', biome: 'alpine', tag: 'the telescope remembers',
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

// The living layer: seabirds circling the islands, a tramp steamer crossing open water,
// dolphins on fixed beats, and buoys marking the main crossing lanes. Positions are picked
// so the staged photos (FROZEN_T 37.42) catch each dolphin mid-leap and the steamer in frame.
export const WILDLIFE = {
  gulls: 12,            // wheeling around whichever island is nearest their orbit anchor
  gullHeight: 46,       // pixels above the ground they shadow
  dolphins: [
    { x: 1830, y: 1560, dir: 1, period: 6.5, phase: 2.23, s: 2.6 }, // steep mid-leap in the skiff's wake, cover photo
    { x: 2250, y: 1150, dir: -1, period: 7.8, phase: 3.98 },  // mid-leap in the aerial
    { x: 1600, y: 1900, dir: 1, period: 8.6, phase: 7.73 },   // south lane, aerial visible
  ],
  tramp: { x: 2560, y: 1260, ang: 0.55, s: 2.2 }, // steaming across the strait astern of the skiff, upper-right of the cover
};

// Channel buoys marking the crossing lanes between islands (phase staggers their lamps).
export const BUOYS = [
  { x: 1120, y: 1920, phase: 0.0 },
  { x: 1980, y: 1620, phase: 1.1 },
  { x: 2400, y: 1180, phase: 2.2 },
  { x: 2980, y: 1450, phase: 3.3 },
  { x: 3620, y: 640, phase: 4.4 },
  { x: 820, y: 1120, phase: 5.5 },
  { x: 1900, y: 700, phase: 0.7 },
  { x: 3320, y: 2560, phase: 1.9 },
];

// Fish schools: dark shapes drifting along their lanes, each school on its own beat.
// Anchors sit on open water between the islands so the shadows never cross land.
export const SCHOOLS = [
  { x: 1750, y: 1750, ang: 0.5, n: 9, span: 90, period: 12, phase: 2.0 },
  { x: 2450, y: 1600, ang: -0.9, n: 11, span: 110, period: 14, phase: 5.5 },
  { x: 1450, y: 1000, ang: 2.7, n: 8, span: 80, period: 16, phase: 8.0 },
  { x: 2350, y: 1700, ang: -0.3, n: 10, span: 95, period: 13, phase: 10.5 },
];

export const SEED = 20261224; // fixed world seed: every run is identical
