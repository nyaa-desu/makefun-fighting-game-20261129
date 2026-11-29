// CRANE & IRON — input.js
// Keyboard state for two players on one keyboard, with a small input buffer
// so an attack pressed a few frames early still comes out when the fighter
// recovers (inputs that come out when you mean them).

// Key codes per player: [left, right, jump, crouch, jab, heavy, kick, low, block, special]
const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', crouch: 'KeyS',
  jab: 'KeyF', heavy: 'KeyG', kick: 'KeyH', low: 'KeyJ',
  block: 'KeyK', special: 'KeyL',
};
const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', crouch: 'ArrowDown',
  jab: 'Comma', heavy: 'Period', kick: 'Slash', low: 'KeyM',
  block: 'KeyN', special: 'Enter',
};

export function createInput() {
  const down = new Set();
  // Buffered presses: { action, player, at } kept for 8 frames.
  const buffer = [];
  let frame = 0;

  function onKeyDown(e) {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Slash'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    down.add(e.code);
    const p = playerAction(e.code);
    if (p) buffer.push({ ...p, at: frame });
  }
  function onKeyUp(e) { down.delete(e.code); }

  function playerAction(code) {
    for (const [name, map] of [['p1', P1_KEYS], ['p2', P2_KEYS]]) {
      for (const [action, key] of Object.entries(map)) {
        if (key === code) return { player: name, action };
      }
    }
    return null;
  }

  function held(player, action) {
    const map = player === 'p1' ? P1_KEYS : P2_KEYS;
    return down.has(map[action]);
  }

  // Pull the oldest buffered action for this player, if any is still fresh.
  // Attacks buffer for 8 frames so a press just before recovery still comes
  // out; jump buffers the same way so a quick tap is never lost between frames.
  function takeBuffered(player, actions) {
    const wanted = actions || ['jab', 'heavy', 'kick', 'low', 'special'];
    for (let i = 0; i < buffer.length; i++) {
      const b = buffer[i];
      if (b.player === player && wanted.includes(b.action)) {
        buffer.splice(i, 1);
        return b.action;
      }
    }
    return null;
  }

  function tick() {
    frame++;
    while (buffer.length && frame - buffer[0].at > 8) buffer.shift();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return { held, takeBuffered, tick, get frame() { return frame; } };
}

