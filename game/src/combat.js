// CRANE & IRON — combat.js
// Hit resolution, hitstop, meter, rounds and the timer. A hit lands when the
// attacker's active frames overlap the defender's body at the move's reach;
// a held block turns it into chip damage and a readable BLOCKED flash.

import { ARENA, MOVES } from './config.js';
import { takeHit, takeBlockedHit } from './fighters.js';

export function createMatch() {
  return {
    phase: 'title',        // title | intro | fight | roundEnd | matchEnd
    phaseFrame: 0,
    round: 1,
    timer: ARENA.roundTime * 60,
    timerSeconds: ARENA.roundTime,
    hitstop: 0,
    shake: 0,
    slowmo: 0,
    winner: null,
    loser: null,
    roundWinner: null,
    roundWinners: [],    // winner side per round: 'p1' | 'p2' | 'draw'
    log: [],               // event log, newest first, max 4
    floats: [],            // floating feedback: {x, y, text, color, life}
    sparks: [],            // hit sparks: {x, y, vx, vy, life, color}
    stats: { hits: 0, blocks: 0, counters: 0, specials: 0 },
  };
}

export function addLog(match, text) {
  match.log.unshift(text);
  if (match.log.length > 4) match.log.pop();
}

export function addFloat(match, x, y, text, color) {
  match.floats.push({ x, y, text, color, life: 50 });
  if (match.floats.length > 12) match.floats.shift();
}

export function addSparks(match, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 2 + Math.random() * 6;
    match.sparks.push({
      x: x + (Math.random() - 0.5) * 28,
      y: y + (Math.random() - 0.5) * 28,
      vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1,
      life: 14 + Math.random() * 10, color,
    });
  }
}

function inRange(attacker, defender, data) {
  const front = attacker.x + attacker.facing * attacker.def.width / 2;
  const dFront = defender.x + defender.facing * defender.def.width / 2;
  const gap = Math.abs(dFront - front);
  const vertical = Math.abs(attacker.y - defender.y) < 90;
  return gap <= data.reach && vertical;
}

function resolveHit(match, attacker, defender) {
  const data = MOVES[attacker.move];
  if (!data || attacker.moveHasHit) return;
  if (attacker.stateFrame < data.startup || attacker.stateFrame > data.startup + data.active) return;
  if (!inRange(attacker, defender, data)) return;
  attacker.moveHasHit = true;

  const isCounter = defender.state === 'attack';
  const hitX = defender.x - defender.facing * defender.def.width / 2;
  const hitY = defender.y - defender.def.height * 0.55;

  if (defender.blocking && !defender.airborne && defender.state !== 'hitstun') {
    takeBlockedHit(defender, data.damage, data.knock, attacker);
    addSparks(match, hitX, hitY, '#9fb4ff', 8);
    addFloat(match, hitX, hitY - 30, 'BLOCKED', '#9fb4ff');
    addLog(match, `${defender.def.name} blocks ${attacker.def.moveNames[attacker.move]} (chip)`);
    match.stats.blocks++;
    match.hitstop = 3;
    match.shake = Math.max(match.shake, 1);
    return;
  }

  const dmg = isCounter ? Math.round(data.damage * 1.25) : data.damage;
  takeHit(defender, dmg, data.knock, attacker);
  attacker.hits[attacker.move]++;
  attacker.meter = Math.max(0, Math.min(100, attacker.meter + data.meter));
  defender.meter = Math.min(100, defender.meter + 3);
  addSparks(match, hitX, hitY, '#ffe066', data.hitstop + 8);
  addFloat(match, hitX, hitY - 30, `-${dmg}`, '#ffe066');
  if (isCounter) {
    addFloat(match, hitX, hitY - 58, 'COUNTER!', '#ff5d8f');
    addLog(match, `COUNTER! ${attacker.def.name} lands ${attacker.def.moveNames[attacker.move]} +${dmg}`);
    match.stats.counters++;
  } else {
    addLog(match, `${attacker.def.name} lands ${attacker.def.moveNames[attacker.move]} +${dmg}`);
  }
  if (attacker.move === attacker.def.special) {
    addFloat(match, hitX, hitY - 86, attacker.def.specialLine, '#ffd166');
    addLog(match, `${attacker.def.name} unleashes ${attacker.def.moveNames[attacker.move]}!`);
    match.stats.specials++;
  }
  match.stats.hits++;
  match.hitstop = data.hitstop;
  match.shake = Math.max(match.shake, data.shake);
}

// One combat frame: resolve both fighters' hits, tick particles, timer, rounds.
export function stepCombat(match, p1, p2) {
  if (match.hitstop > 0) { match.hitstop--; return; }
  if (match.shake > 0) match.shake *= 0.85;
  if (match.slowmo > 0) match.slowmo--;

  for (const s of match.sparks) { s.x += s.vx; s.y += s.vy; s.vy += 0.25; s.life--; }
  match.sparks = match.sparks.filter((s) => s.life > 0);
  for (const f of match.floats) { f.y -= 0.8; f.life--; }
  match.floats = match.floats.filter((f) => f.life > 0);

  if (match.phase !== 'fight') return;

  resolveHit(match, p1, p2);
  resolveHit(match, p2, p1);

  // Timer.
  match.timer--;
  match.timerSeconds = Math.max(0, Math.ceil(match.timer / 60));
  if (match.timer <= 0) {
    endRound(match, p1, p2, p1.hp === p2.hp ? null : (p1.hp > p2.hp ? p1 : p2), 'time');
    return;
  }
  if (p1.hp <= 0 || p2.hp <= 0) {
    endRound(match, p1, p2, p1.hp > 0 ? p1 : p2, 'ko');
  }
}

export function endRound(match, p1, p2, winner, how) {
  if (match.phase !== 'fight') return;
  match.phase = 'roundEnd';
  match.phaseFrame = 0;
  match.roundWinner = winner;
  match.roundWinners.push(winner ? winner.side : 'draw');
  match.slowmo = 40;
  if (winner) {
    winner.roundsWon++;
    if (how === 'ko') {
      addFloat(match, winner.x, winner.y - 170, 'K.O.!', '#ff5d8f');
      addLog(match, `K.O.! ${winner.def.name} takes round ${match.round}`);
    } else {
      addLog(match, `Time! ${winner.def.name} takes round ${match.round} on health`);
    }
  } else {
    addLog(match, `Round ${match.round} is a draw — the river keeps both`);
  }
  if (winner && winner.roundsWon >= ARENA.roundsToWin) {
    match.phase = 'matchEnd';
    match.winner = winner;
    match.loser = winner === p1 ? p2 : p1;
    addLog(match, `${winner.def.name} ${winner.def.epithet} wins the match ${winner.roundsWon}–${match.loser.roundsWon}!`);
  }
}

export function startRound(match, p1, p2) {
  match.phase = 'intro';
  match.phaseFrame = 0;
  match.timer = ARENA.roundTime * 60;
  match.timerSeconds = ARENA.roundTime;
  match.hitstop = 0;
  match.shake = 0;
  match.slowmo = 0;
  for (const f of [p1, p2]) {
    f.hp = 100;
    f.meter = 0;
    f.state = 'idle';
    f.stateFrame = 0;
    f.move = null;
    f.vx = 0;
    f.vy = 0;
    f.airborne = false;
    f.x = f.side === 'p1' ? ARENA.leftWall + 120 : ARENA.rightWall - 120;
    f.y = ARENA.floorY;
  }
}
