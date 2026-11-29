// CRANE & IRON — shots.js
// Deterministic staged scenes for the four screenshots (?shot=cover|title|
// block|ko). Each sets the match to a fixed, readable state — no randomness
// in the staging itself — so the screenshots are reproducible renders of
// the game running in a desktop browser.

import { ARENA } from './config.js';
import { createFighter } from './fighters.js';
import { createMatch, addLog, addFloat, addSparks, startRound } from './combat.js';

function baseFighters() {
  const p1 = createFighter('crane', 'p1');
  const p2 = createFighter('ox', 'p2');
  return { p1, p2 };
}

function midFight(p1, p2) {
  p1.x = 560; p1.y = ARENA.floorY; p1.facing = 1;
  p2.x = 700; p2.y = ARENA.floorY; p2.facing = -1;
}

export function stageShot(name) {
  const { p1, p2 } = baseFighters();
  const match = createMatch();
  match.phase = 'fight';
  match.phaseFrame = 90;
  match.round = 1;
  match.timer = 42 * 60;
  match.timerSeconds = 42;

  if (name === 'title') {
    match.phase = 'title';
    match.log = ['“Forty years I have kept this bridge. Tonight, crane meets ox.” — Old Master Fen'];
    return { p1, p2, match, t: 600 };
  }

  if (name === 'cover') {
    // CLIMACTIC: final round, Lin low on health, Boro's Ox Rush landing
    // with sparks, hitstop flash and a COUNTER! callout.
    match.round = 3;
    match.timer = 7 * 60;
    match.timerSeconds = 7;
    p1.roundsWon = 1;
    p2.roundsWon = 1;
    p1.hp = 18;
    p2.hp = 55;
    p1.meter = 62;
    p2.meter = 100;
    midFight(p1, p2);
    p1.hits = { jab: 9, heavy: 4, kick: 6, sweep: 3, upper: 0, craneSpecial: 1, oxSpecial: 0 };
    p2.hits = { jab: 7, heavy: 5, kick: 4, sweep: 0, upper: 3, craneSpecial: 0, oxSpecial: 1 };
    p1.blocked = 4; p2.blocked = 6;
    p2.move = 'oxSpecial';
    p2.state = 'attack';
    p2.stateFrame = 20;
    p1.state = 'hitstun';
    p1.stateFrame = 3;
    match.stats = { hits: 34, blocks: 10, counters: 5, specials: 2 };
    match.hitstop = 6;
    match.shake = 5;
    addSparks(match, 640, 440, '#ffe066', 26);
    addSparks(match, 640, 440, '#ff5d8f', 10);
    addFloat(match, 640, 400, '-20', '#ffe066');
    addFloat(match, 640, 372, 'COUNTER!', '#ff5d8f');
    addFloat(match, 640, 344, 'The ox does not stop!', '#ffd166');
    match.log = [
      'COUNTER! BORO lands Ox Rush +20',
      'LIN lands Crane Cyclone +18',
      'BORO blocks Crane Kick (chip)',
      'LIN lands Crane Kick +7',
    ];
    return { p1, p2, match, t: 900 };
  }

  if (name === 'block') {
    // A different gameplay state: Lin's Crane Cyclone meets Boro's held
    // block — the block reads, chip damage only.
    match.round = 2;
    match.timer = 31 * 60;
    match.timerSeconds = 31;
    p1.roundsWon = 1;
    p2.roundsWon = 0;
    p1.hp = 74;
    p2.hp = 81;
    p1.meter = 0;
    p2.meter = 48;
    midFight(p1, p2);
    p1.move = 'craneSpecial';
    p1.state = 'attack';
    p1.stateFrame = 18;
    p2.state = 'block';
    p2.blocking = true;
    p2.blocked = 3;
    p1.hits = { jab: 6, heavy: 2, kick: 5, sweep: 1, upper: 0, craneSpecial: 0, oxSpecial: 0 };
    p2.hits = { jab: 5, heavy: 3, kick: 3, sweep: 0, upper: 2, craneSpecial: 0, oxSpecial: 0 };
    match.stats = { hits: 19, blocks: 7, counters: 2, specials: 1 };
    addSparks(match, 668, 448, '#9fb4ff', 14);
    addFloat(match, 668, 408, 'BLOCKED', '#9fb4ff');
    addFloat(match, 668, 436, 'chip -3', '#9fb4ff');
    match.log = [
      'BORO blocks Crane Cyclone (chip)',
      'LIN unleashes Crane Cyclone!',
      'BORO lands Horn Uppercut +11',
      'LIN lands Crane Jab +4',
    ];
    return { p1, p2, match, t: 400 };
  }

  if (name === 'ko') {
    // Match end: Lin wins 2–1, round breakdown and rematch on screen.
    match.phase = 'matchEnd';
    match.round = 3;
    match.roundWinners = ['p2', 'p1', 'p1'];
    p1.roundsWon = 2;
    p2.roundsWon = 1;
    p1.hp = 34;
    p2.hp = 0;
    p2.state = 'ko';
    p1.meter = 41;
    p2.meter = 12;
    p1.hits = { jab: 11, heavy: 5, kick: 8, sweep: 4, upper: 0, craneSpecial: 2, oxSpecial: 0 };
    p2.hits = { jab: 8, heavy: 6, kick: 5, sweep: 0, upper: 4, craneSpecial: 0, oxSpecial: 1 };
    p1.blocked = 5; p2.blocked = 7;
    match.winner = p1;
    match.loser = p2;
    match.stats = { hits: 52, blocks: 12, counters: 7, specials: 3 };
    match.log = [
      'LIN the White Crane wins the match 2–1!',
      'K.O.! LIN takes round 3',
      'BORO lands Ox Rush +20',
      'LIN lands Crane Cyclone +18',
    ];
    return { p1, p2, match, t: 1200 };
  }

  // Default: plain mid-fight, round 1.
  midFight(p1, p2);
  match.log = ['Round 1 — FIGHT!', '“Read them. Then strike.” — Old Master Fen'];
  return { p1, p2, match, t: 300 };
}

export function applyShotToLiveGame(name, game) {
  const staged = stageShot(name);
  game.p1 = staged.p1;
  game.p2 = staged.p2;
  game.match = staged.match;
  game.t = staged.t;
  game.staged = true;
}
