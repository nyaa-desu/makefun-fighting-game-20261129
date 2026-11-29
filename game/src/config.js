// CRANE & IRON — config.js
// Tuning, palette, named content: the arena, the two fighters, their six
// moves each, the announcer's lines, and the HUD copy. One art direction:
// dusk on Lantern Bridge, warm paper-lantern glow over cool river blue.

export const VIEW = { W: 1280, H: 720 };
export const ARENA = {
  name: 'Lantern Bridge',
  place: 'over the Koi River, at dusk',
  floorY: 560,
  leftWall: 250,
  rightWall: 1030,
  roundTime: 60,
  roundsToWin: 2,
};

export const PALETTE = {
  skyTop: '#2b1a3d',
  skyMid: '#7a3b52',
  skyLow: '#e0784a',
  river: '#274b63',
  riverDeep: '#16303f',
  bridgeStone: '#6b5560',
  bridgeDark: '#4a3844',
  bridgeEdge: '#8a6f7a',
  lanternGlow: '#ffb347',
  lanternRed: '#d94f3d',
  lanternPaper: '#ffd9a0',
  craneTeal: '#3fd2c0',
  craneWhite: '#eef7f2',
  craneDark: '#1d6f66',
  oxRed: '#e4572e',
  oxRust: '#a03a1e',
  oxGold: '#f2a541',
  hudInk: '#241626',
  hudPanel: '#2e1f33',
  hudPanelEdge: '#57406b',
  hudGold: '#ffd166',
  hudCream: '#fff3d6',
  spark: '#ffe066',
};

// The announcer: Old Master Fen, who has refereed on this bridge for 40 years.
export const ANNOUNCER = {
  name: 'Old Master Fen',
  intro: 'Forty years I have kept this bridge. Tonight, crane meets ox.',
  round1: 'Round 1 — FIGHT!',
  round2: 'Round 2 — FIGHT!',
  round3: 'Final round — FIGHT!',
  ko: 'K.O.! The bridge remembers this one.',
  timeUp: 'Time! The river decides.',
  craneWins: 'The crane takes the bridge!',
  oxWins: 'The ox takes the bridge!',
  rematch: 'Again! The lanterns are still lit.',
  counter: 'COUNTER!',
  blocked: 'BLOCKED',
  chip: 'chip',
};

// Six moves per fighter. Startup / active / recovery are frames at 60fps.
// reach is px from the fighter's front edge; damage is HP out of 100.
export const MOVES = {
  jab:    { name: 'Jab',        startup: 5,  active: 3, recovery: 8,  reach: 52,  damage: 4,  meter: 6,  hitstop: 3,  shake: 0, knock: 2  },
  heavy:  { name: 'Heavy Palm', startup: 11, active: 4, recovery: 16, reach: 62,  damage: 9,  meter: 10, hitstop: 5,  shake: 3, knock: 6  },
  kick:   { name: 'Kick',       startup: 8,  active: 4, recovery: 13, reach: 84,  damage: 7,  meter: 8,  hitstop: 4,  shake: 2, knock: 4  },
  sweep:  { name: 'Sweep',      startup: 13, active: 5, recovery: 20, reach: 78,  damage: 8,  meter: 10, hitstop: 5,  shake: 3, knock: 8  },
  upper:  { name: 'Uppercut',   startup: 12, active: 4, recovery: 19, reach: 58,  damage: 11, meter: 12, hitstop: 6,  shake: 4, knock: 9  },
  craneSpecial: { name: 'Crane Cyclone', startup: 14, active: 12, recovery: 24, reach: 96, damage: 18, meter: -100, hitstop: 8, shake: 6, knock: 14 },
  oxSpecial:    { name: 'Ox Rush',       startup: 16, active: 18, recovery: 26, reach: 130, damage: 20, meter: -100, hitstop: 8, shake: 7, knock: 18 },
};

export const FIGHTERS = {
  crane: {
    id: 'crane',
    name: 'LIN',
    epithet: 'the White Crane',
    hook: ['Never throws the same', 'feather twice.'],
    color: PALETTE.craneTeal,
    trim: PALETTE.craneWhite,
    dark: PALETTE.craneDark,
    speed: 3.4,
    jumpV: -13.5,
    height: 118,
    width: 46,
    moves: ['jab', 'heavy', 'kick', 'sweep', 'craneSpecial'],
    moveNames: { jab: 'Crane Jab', heavy: 'Palm Strike', kick: 'Crane Kick', sweep: 'Low Sweep', craneSpecial: 'Crane Cyclone' },
    special: 'craneSpecial',
    specialLine: 'The wind answers the crane!',
  },
  ox: {
    id: 'ox',
    name: 'BORO',
    epithet: 'the Iron Ox',
    hook: ['Learned to fight by', 'pushing river barges.'],
    color: PALETTE.oxRed,
    trim: PALETTE.oxGold,
    dark: PALETTE.oxRust,
    speed: 2.4,
    jumpV: -11.5,
    height: 128,
    width: 58,
    moves: ['jab', 'heavy', 'kick', 'upper', 'oxSpecial'],
    moveNames: { jab: 'Ox Jab', heavy: 'Iron Fist', kick: 'Ox Kick', upper: 'Horn Uppercut', oxSpecial: 'Ox Rush' },
    special: 'oxSpecial',
    specialLine: 'The ox does not stop!',
  },
};

// The move list shown on the side panels, with the keys that throw each one.
export const MOVE_LIST = [
  { key: 'jab', label: 'Jab', note: 'fast · short' },
  { key: 'heavy', label: 'Heavy', note: 'slow · hard' },
  { key: 'kick', label: 'Kick', note: 'long reach' },
  { key: 'sweep', label: 'Sweep / Uppercut', note: 'knockdown' },
  { key: 'special', label: 'SPECIAL', note: 'needs full meter' },
  { key: 'block', label: 'Block (hold)', note: 'chip only' },
];

export const CONTROLS = {
  p1: [
    { keys: 'A / D', action: 'move' },
    { keys: 'W', action: 'jump' },
    { keys: 'S', action: 'crouch' },
    { keys: 'F', action: 'jab' },
    { keys: 'G', action: 'heavy' },
    { keys: 'H', action: 'kick' },
    { keys: 'J', action: 'sweep' },
    { keys: 'K hold', action: 'block' },
    { keys: 'L', action: 'special' },
  ],
  p2: [
    { keys: '← / →', action: 'move' },
    { keys: '↑', action: 'jump' },
    { keys: '↓', action: 'crouch' },
    { keys: ',', action: 'jab' },
    { keys: '.', action: 'heavy' },
    { keys: '/', action: 'kick' },
    { keys: 'M', action: 'uppercut' },
    { keys: 'N hold', action: 'block' },
    { keys: 'Enter', action: 'special' },
  ],
};
