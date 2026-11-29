// CRANE & IRON — main.js
// Boot, fixed-step loop, phase transitions, screenshot staging.
// Title -> intro -> fight -> round end -> next round / match end -> rematch.
// ?shot=cover|title|block|ko stages a fixed scene and freezes it for the
// screenshot; window.__shotReady tells the screenshot script it is drawn.

import { VIEW } from './config.js';
import { createInput } from './input.js';
import { createFighter, stepFighter } from './fighters.js';
import { createMatch, stepCombat, startRound } from './combat.js';
import { drawGame } from './render.js';
import { createAudio } from './audio.js';
import { applyShotToLiveGame } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW.W * dpr;
  canvas.height = VIEW.H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const input = createInput();
const audio = createAudio();

const game = {
  p1: createFighter('crane', 'p1'),
  p2: createFighter('ox', 'p2'),
  match: createMatch(),
  t: 0,
  staged: false,
};

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
// Exposed for play-testing and debugging (read-only handle to live state).
window.__game = game;
if (shotName) {
  applyShotToLiveGame(shotName, game);
  // Freeze the staged scene: draw it once, then signal readiness.
  drawGame(ctx, game);
  window.__shotReady = true;
} else {
  requestAnimationFrame(loop);
}

let last = 0;
let acc = 0;
const STEP = 1000 / 60;

function loop(now) {
  requestAnimationFrame(loop);
  if (!last) last = now;
  acc += Math.min(100, now - last);
  last = now;
  while (acc >= STEP) {
    acc -= STEP;
    step();
  }
  drawGame(ctx, game);
}

function step() {
  game.t++;
  input.tick();
  const m = game.match;
  m.phaseFrame++;

  if (m.phase === 'title') {
    if (pressed('Enter')) {
      audio.unlock();
      audio.startDrone();
      audio.bell();
      startRound(m, game.p1, game.p2);
      m.round = 1;
      m.roundWinners = [];
      game.p1.roundsWon = 0;
      game.p2.roundsWon = 0;
      setStatus('Round 1. Lin the White Crane versus Boro the Iron Ox.');
    }
    pressedKeys.clear();
    return;
  }

  if (m.phase === 'intro' && m.phaseFrame > 90) {
    m.phase = 'fight';
    m.phaseFrame = 0;
    pressedKeys.clear();
    return;
  }

  if (m.phase === 'roundEnd' && m.phaseFrame > 150) {
    if (m.winner) { pressedKeys.clear(); return; } // matchEnd is handled by its own phase
    m.round++;
    startRound(m, game.p1, game.p2);
    pressedKeys.clear();
    return;
  }

  if (m.phase === 'matchEnd') {
    if (pressed('KeyR')) {
      audio.bell();
      game.p1 = createFighter('crane', 'p1');
      game.p2 = createFighter('ox', 'p2');
      game.match = createMatch();
      game.match.round = 1;
      startRound(game.match, game.p1, game.p2);
      setStatus('Rematch. Round 1.');
    }
    pressedKeys.clear();
    return;
  }

  if (m.phase !== 'fight') { pressedKeys.clear(); return; }

  // Sound hooks on state changes.
  const before1 = game.p1.state;
  const before2 = game.p2.state;
  stepFighter(game.p1, game.p2, input, m.hitstop > 0);
  stepFighter(game.p2, game.p1, input, m.hitstop > 0);
  if ((before1 !== 'attack' && game.p1.state === 'attack') || (before2 !== 'attack' && game.p2.state === 'attack')) {
    audio.whiff();
  }
  stepCombat(m, game.p1, game.p2);
  if (m.phase === 'roundEnd') {
    if (m.roundWinner) audio.ko();
    else audio.bell();
  }
  if (pressed('KeyM')) {
    const muted = audio.toggleMute();
    setStatus(muted ? 'Sound muted.' : 'Sound on.');
  }
  // A menu key pressed in another phase must not fire later: presses live
  // for this step only.
  pressedKeys.clear();
}

// Track single presses (edge-triggered) for Enter / R / M.
const pressedKeys = new Set();
window.addEventListener('keydown', (e) => {
  if (!e.repeat) pressedKeys.add(e.code);
});
function pressed(code) {
  if (pressedKeys.has(code)) {
    pressedKeys.delete(code);
    return true;
  }
  return false;
}

function setStatus(s) {
  status.textContent = s;
}
