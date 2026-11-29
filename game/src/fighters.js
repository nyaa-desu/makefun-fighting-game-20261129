// CRANE & IRON — fighters.js
// One fighter: position, facing, health, meter, and the state machine
// (idle / walk / jump / crouch / attack / block / hitstun / ko).
// Each fighter owns its six moves, its hit counts, and its round wins.

import { ARENA, FIGHTERS, MOVES } from './config.js';

export function createFighter(id, side) {
  const def = FIGHTERS[id];
  const startX = side === 'p1' ? ARENA.leftWall + 120 : ARENA.rightWall - 120;
  return {
    id,
    def,
    side,
    x: startX,
    y: ARENA.floorY,
    vx: 0,
    vy: 0,
    facing: side === 'p1' ? 1 : -1,
    hp: 100,
    meter: 0,
    state: 'idle',
    stateFrame: 0,
    move: null,          // active move key, while attacking
    moveHasHit: false,
    blocking: false,
    crouching: false,
    airborne: false,
    roundsWon: 0,
    // Per-move landed counts, shown on the side panels and the KO screen.
    hits: { jab: 0, heavy: 0, kick: 0, sweep: 0, upper: 0, craneSpecial: 0, oxSpecial: 0 },
    blocked: 0,
    walkCycle: 0,
  };
}

export function fighterMoveData(f, key) {
  // 'low' maps to each fighter's own fourth move; 'special' to their special.
  if (key === 'low') return MOVES[f.id === 'crane' ? 'sweep' : 'upper'];
  if (key === 'special') return MOVES[f.def.special];
  return MOVES[key];
}

export function fighterMoveKey(f, action) {
  if (action === 'low') return f.id === 'crane' ? 'sweep' : 'upper';
  if (action === 'special') return f.def.special;
  return action;
}

export function startAttack(f, action) {
  const data = fighterMoveData(f, action);
  if (!data) return false;
  if (action === 'special' && f.meter < 100) return false;
  if (action === 'special') f.meter = 0;
  f.move = fighterMoveKey(f, action);
  f.state = 'attack';
  f.stateFrame = 0;
  f.moveHasHit = false;
  f.vx = 0;
  return true;
}

export function takeHit(f, damage, knock, attacker) {
  if (f.state === 'ko') return;
  f.hp = Math.max(0, f.hp - damage);
  f.vx = (f.x < attacker.x ? -1 : 1) * knock;
  if (f.hp <= 0) {
    f.state = 'ko';
    f.stateFrame = 0;
    f.vx = (f.x < attacker.x ? -1 : 1) * 6;
  } else {
    f.state = 'hitstun';
    f.stateFrame = 0;
  }
}

export function takeBlockedHit(f, damage, knock, attacker) {
  f.hp = Math.max(0, f.hp - Math.max(1, Math.round(damage * 0.15)));
  f.blocked++;
  f.vx = (f.x < attacker.x ? -1 : 1) * knock * 0.5;
  f.state = 'blockstun';
  f.stateFrame = 0;
}

// Advance one fighter one frame: movement, gravity, attack timing, recovery.
export function stepFighter(f, other, input, frozen) {
  f.stateFrame++;
  if (f.state === 'ko') {
    f.x += f.vx;
    f.vx *= 0.86;
    f.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, f.x));
    return;
  }
  if (frozen) return;

  const data = f.move ? MOVES[f.move] : null;
  if (f.state === 'attack' && data) {
    const total = data.startup + data.active + data.recovery;
    if (f.stateFrame >= total) {
      f.state = 'idle';
      f.stateFrame = 0;
      f.move = null;
    }
    // Specials carry the fighter forward during their active frames.
    if (f.move === 'oxSpecial' && f.stateFrame > data.startup && f.stateFrame <= data.startup + data.active) {
      f.x += f.facing * 7;
    }
    if (f.move === 'craneSpecial' && f.stateFrame > data.startup && f.stateFrame <= data.startup + data.active) {
      f.x += f.facing * 2.5;
    }
  } else if (f.state === 'hitstun' && f.stateFrame >= 12) {
    f.state = 'idle'; f.stateFrame = 0;
  } else if (f.state === 'blockstun' && f.stateFrame >= 8) {
    f.state = 'idle'; f.stateFrame = 0;
  }

  if (f.state === 'idle' || f.state === 'walk' || f.state === 'crouch' || f.state === 'block') {
    f.facing = other.x >= f.x ? 1 : -1;
    const left = input.held(f.side, 'left');
    const right = input.held(f.side, 'right');
    const jump = input.held(f.side, 'jump') || input.takeBuffered(f.side, ['jump']);
    const crouch = input.held(f.side, 'crouch');
    f.blocking = input.held(f.side, 'block') && !f.airborne;
    f.crouching = crouch && !f.airborne && !f.blocking;

    if (!f.blocking && !f.crouching) {
      if (left && !right) { f.x -= f.def.speed; f.state = 'walk'; f.walkCycle += 0.25; }
      else if (right && !left) { f.x += f.def.speed; f.state = 'walk'; f.walkCycle += 0.25; }
      else f.state = 'idle';
    } else if (f.blocking) {
      f.state = 'block';
    } else if (f.crouching) {
      f.state = 'crouch';
    }

    if (jump && !f.airborne) {
      f.vy = f.def.jumpV;
      f.airborne = true;
      f.state = 'jump';
    }

    // Buffered attack input comes out the moment the fighter is free.
    // A press made on the same frame as a jump is not eaten: it stays
    // buffered for the air attack below.
    const canAttack = f.state === 'idle' || f.state === 'walk' || f.state === 'crouch';
    const attack = canAttack ? input.takeBuffered(f.side) : null;
    if (attack) {
      startAttack(f, attack);
    }
  }

  // Air attack: an attack pressed mid-jump comes out in the air.
  if (f.airborne && f.state === 'jump') {
    const airAttack = input.takeBuffered(f.side);
    if (airAttack) startAttack(f, airAttack);
  }

  // Gravity and floor.
  if (f.airborne) {
    f.vy += 0.7;
    f.y += f.vy;
    if (f.y >= ARENA.floorY) {
      f.y = ARENA.floorY;
      f.vy = 0;
      f.airborne = false;
      if (f.state === 'jump') { f.state = 'idle'; f.stateFrame = 0; }
    }
  }

  // Knockback slide.
  f.x += f.vx;
  f.vx *= 0.8;
  if (Math.abs(f.vx) < 0.1) f.vx = 0;

  // Walls and body separation.
  f.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, f.x));
  const minGap = (f.def.width + other.def.width) / 2 + 8;
  if (!f.airborne && !other.airborne && Math.abs(f.x - other.x) < minGap) {
    const push = (minGap - Math.abs(f.x - other.x)) / 2;
    const dir = f.x < other.x ? -1 : 1;
    f.x += dir * push;
    f.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, f.x));
  }
}
