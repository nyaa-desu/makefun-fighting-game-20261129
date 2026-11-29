// CRANE & IRON — render.js (part 1)
// All canvas drawing: the dusk bridge stage, the two fighters as built vector
// sprites with distinct silhouettes and colours, hit sparks and particles.
// One palette, one light: warm lantern glow over cool river blue.

import { VIEW, ARENA, PALETTE, ANNOUNCER, MOVES } from './config.js';

const W = VIEW.W, H = VIEW.H;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 700} ${size}px ${font || 'Georgia, serif'}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// ---- the stage: dusk sky, mountains, river with koi, the stone bridge, lanterns ----
export function drawStage(ctx, t) {
  // Sky gradient: deep violet dusk down to warm horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 420);

  // Low sun and its glow.
  const sun = ctx.createRadialGradient(640, 330, 8, 640, 330, 180);
  sun.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  sun.addColorStop(0.4, 'rgba(255, 160, 90, 0.5)');
  sun.addColorStop(1, 'rgba(255, 160, 90, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(380, 120, 520, 420);

  // Mountain silhouettes.
  ctx.fillStyle = '#3a2340';
  ctx.beginPath();
  ctx.moveTo(0, 340); ctx.lineTo(180, 210); ctx.lineTo(330, 320); ctx.lineTo(470, 230);
  ctx.lineTo(640, 330); ctx.lineTo(820, 220); ctx.lineTo(980, 320); ctx.lineTo(1120, 240);
  ctx.lineTo(1280, 330); ctx.lineTo(1280, 420); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c1830';
  ctx.beginPath();
  ctx.moveTo(0, 380); ctx.lineTo(240, 300); ctx.lineTo(430, 380); ctx.lineTo(700, 290);
  ctx.lineTo(950, 380); ctx.lineTo(1180, 310); ctx.lineTo(1280, 370); ctx.lineTo(1280, 420);
  ctx.lineTo(0, 420); ctx.closePath(); ctx.fill();
  // The low sun sits above the ridge line, half-set.
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(640, 322, 32, 0, Math.PI * 2); ctx.fill();

  // River with drifting light and koi.
  const river = ctx.createLinearGradient(0, 420, 0, H);
  river.addColorStop(0, PALETTE.river);
  river.addColorStop(1, PALETTE.riverDeep);
  ctx.fillStyle = river;
  ctx.fillRect(0, 420, W, H - 420);
  ctx.strokeStyle = 'rgba(255, 190, 110, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = 445 + i * 34;
    const off = (t * (0.3 + i * 0.07)) % 220;
    ctx.beginPath();
    ctx.moveTo(120 + off, y);
    ctx.lineTo(300 + off, y);
    ctx.moveTo(720 + off, y + 12);
    ctx.lineTo(900 + off, y + 12);
    ctx.stroke();
  }
  // Three koi, slow under the bridge.
  const koi = [['#e4572e', 500], ['#f2a541', 760], ['#eef7f2', 980]];
  for (const [c, base] of koi) {
    const kx = base + Math.sin(t * 0.008 + base) * 26;
    const ky = 640 + Math.sin(t * 0.013 + base) * 8;
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(kx, ky, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(kx - 14, ky); ctx.lineTo(kx - 24, ky - 6); ctx.lineTo(kx - 24, ky + 6); ctx.closePath(); ctx.fill();
  }

  // The stone bridge deck and its arch.
  ctx.fillStyle = PALETTE.bridgeDark;
  ctx.beginPath();
  ctx.moveTo(200, ARENA.floorY + 40); ctx.lineTo(200, ARENA.floorY);
  ctx.quadraticCurveTo(640, ARENA.floorY - 26, 1080, ARENA.floorY);
  ctx.lineTo(1080, ARENA.floorY + 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.bridgeStone;
  ctx.fillRect(200, ARENA.floorY - 4, 880, 10);
  ctx.fillStyle = PALETTE.bridgeEdge;
  for (let x = 210; x < 1080; x += 44) ctx.fillRect(x, ARENA.floorY + 2, 26, 3);
  // A low rope rail along the bridge edge, behind the fighters' feet.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(202, ARENA.floorY - 14); ctx.quadraticCurveTo(640, ARENA.floorY - 30, 1078, ARENA.floorY - 14); ctx.stroke();

  // Paper lanterns strung overhead, swaying, each with a warm glow.
  drawLanternString(ctx, t);
  drawLanternString(ctx, t + 40, 150);
}

function drawLanternString(ctx, t, yOff) {
  const baseY = (yOff || 0) + 118;
  ctx.strokeStyle = 'rgba(60, 30, 44, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(240, baseY - 26); ctx.quadraticCurveTo(640, baseY + 26, 1040, baseY - 26); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const x = 300 + i * 148;
    const sag = Math.sin((x - 240) / 800 * Math.PI) * 22;
    const y = baseY + sag;
    const sway = Math.sin(t * 0.02 + i * 1.3) * 3;
    const glow = ctx.createRadialGradient(x + sway, y, 4, x + sway, y, 46);
    glow.addColorStop(0, 'rgba(255, 179, 71, 0.55)');
    glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x + sway - 46, y - 46, 92, 92);
    ctx.fillStyle = i % 2 ? PALETTE.lanternRed : PALETTE.lanternPaper;
    ctx.beginPath(); ctx.ellipse(x + sway, y + 8, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(60, 20, 20, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(x + sway, y + 8, 15, 19, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + sway - 13, y + 2); ctx.lineTo(x + sway + 13, y + 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + sway - 13, y + 14); ctx.lineTo(x + sway + 13, y + 14); ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(x + sway - 3, y + 26, 6, 8);
  }
}

// ---- fighters: built vector sprites, distinct silhouettes and colours ----
function drawFighter(ctx, f, t) {
  const d = f.def;
  const h = d.height;
  const crouchK = f.state === 'crouch' || f.state === 'block' ? 0.78 : 1;
  const top = f.y - h * crouchK;
  const cx = f.x;
  const dir = f.facing;
  const bob = f.state === 'idle' ? Math.sin(t * 0.05 + (f.side === 'p1' ? 0 : 2)) * 2 : 0;
  const flash = f.state === 'hitstun' && (f.stateFrame % 4 < 2);

  ctx.save();
  ctx.translate(cx, f.y + bob);
  ctx.scale(1.2, 1.2);

  // Ground shadow.
  ctx.fillStyle = 'rgba(20, 8, 16, 0.45)';
  ctx.beginPath(); ctx.ellipse(0, 4, d.width * 0.75, 7, 0, 0, Math.PI * 2); ctx.fill();

  // KO: flat on the bridge, stars circling — the round is over.
  if (f.state === 'ko') {
    ctx.fillStyle = d.dark;
    ctx.beginPath(); ctx.ellipse(-8, -8, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = d.color;
    ctx.beginPath(); ctx.ellipse(6, -10, 26, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b98d';
    ctx.beginPath(); ctx.arc(38, -10, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = d.trim;
    ctx.fillRect(26, -16, 5, 12);
    ctx.strokeStyle = d.dark;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-38, -8); ctx.lineTo(-52, -2); ctx.moveTo(-38, -8); ctx.lineTo(-50, -16); ctx.stroke();
    ctx.fillStyle = PALETTE.hudGold;
    for (let i = 0; i < 3; i++) {
      const a = t * 0.05 + i * 2.1;
      ctx.beginPath(); ctx.arc(38 + Math.cos(a) * 16, -28 + Math.sin(a) * 6, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Legs: crane stands tall and narrow, ox wide and planted.
  const legSpread = f.id === 'crane' ? 9 : 16;
  const legLen = 34 * crouchK;
  ctx.strokeStyle = d.dark;
  ctx.lineWidth = f.id === 'crane' ? 7 : 11;
  ctx.lineCap = 'round';
  const step = f.state === 'walk' ? Math.sin(f.walkCycle) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(-legSpread, -legLen); ctx.lineTo(-legSpread - 4 + step, 0);
  ctx.moveTo(legSpread, -legLen); ctx.lineTo(legSpread + 4 - step, 0);
  ctx.stroke();

  // Torso: crane wears a long white sash and teal robe; ox a rust vest, bare arms.
  const torsoH = 52 * crouchK;
  ctx.fillStyle = flash ? '#ffffff' : d.color;
  ctx.beginPath();
  if (f.id === 'crane') {
    ctx.moveTo(-14, -legLen - torsoH + 6);
    ctx.quadraticCurveTo(0, -legLen - torsoH - 8, 14, -legLen - torsoH + 6);
    ctx.lineTo(11, -legLen + 2); ctx.lineTo(-11, -legLen + 2);
  } else {
    ctx.moveTo(-19, -legLen - torsoH + 4);
    ctx.quadraticCurveTo(0, -legLen - torsoH - 6, 19, -legLen - torsoH + 4);
    ctx.lineTo(16, -legLen + 2); ctx.lineTo(-16, -legLen + 2);
  }
  ctx.closePath(); ctx.fill();
  // Sash / belt.
  ctx.fillStyle = d.trim;
  ctx.fillRect(-15, -legLen - 8, 30, 6);
  if (f.id === 'crane') {
    ctx.fillStyle = PALETTE.craneWhite;
    ctx.beginPath(); ctx.moveTo(10, -legLen - 8); ctx.lineTo(26, -legLen + 18); ctx.lineTo(20, -legLen + 20); ctx.lineTo(6, -legLen - 4); ctx.closePath(); ctx.fill();
  }

  // Head: crane has a tall topknot and pale band; ox has horns and a gold band.
  const headY = -legLen - torsoH - 12;
  ctx.fillStyle = flash ? '#ffffff' : '#e8b98d';
  ctx.beginPath(); ctx.arc(0, headY, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = d.trim;
  ctx.fillRect(-11, headY - 6, 22, 4);
  if (f.id === 'crane') {
    ctx.fillStyle = '#20242a';
    ctx.beginPath(); ctx.arc(0, headY - 12, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = d.color;
    ctx.fillRect(-1.5, headY - 20, 3, 9);
  } else {
    ctx.strokeStyle = '#f2e6c8';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-9, headY - 6); ctx.quadraticCurveTo(-18, headY - 18, -12, headY - 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, headY - 6); ctx.quadraticCurveTo(18, headY - 18, 12, headY - 22); ctx.stroke();
  }
  // Eyes look toward the opponent.
  ctx.fillStyle = '#1c1216';
  ctx.beginPath(); ctx.arc(dir * 4, headY - 1, 1.8, 0, Math.PI * 2); ctx.fill();

  // Arms, posed by state: guard, punch, kick, block, special, KO.
  drawArms(ctx, f, dir, legLen, torsoH, headY, flash);
  ctx.restore();
}

function drawArms(ctx, f, dir, legLen, torsoH, headY, flash) {
  const d = f.def;
  const shoulderY = -legLen - torsoH + 12;
  const armColor = flash ? '#ffffff' : (f.id === 'ox' ? '#e8b98d' : d.color);
  ctx.strokeStyle = armColor;
  ctx.lineCap = 'round';
  const data = f.move ? MOVES[f.move] : null;
  const inAttack = f.state === 'attack' && data;
  const extend = inAttack ? Math.min(1, Math.max(0, (f.stateFrame - data.startup + 2) / 3)) : 0;
  const reach = inAttack ? Math.min(70, (data.reach - 20) * extend) : 0;

  if (f.state === 'block' || f.state === 'blockstun') {
    // Both forearms up in front — the block must read at a glance.
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-4, shoulderY); ctx.lineTo(dir * 16, shoulderY - 16);
    ctx.moveTo(4, shoulderY + 6); ctx.lineTo(dir * 18, shoulderY - 8);
    ctx.stroke();
    ctx.fillStyle = 'rgba(159, 180, 255, 0.5)';
    ctx.beginPath(); ctx.arc(dir * 20, shoulderY - 12, 13, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (f.state === 'ko') {
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-6, shoulderY); ctx.lineTo(-16, shoulderY + 14);
    ctx.moveTo(6, shoulderY); ctx.lineTo(16, shoulderY + 12);
    ctx.stroke();
    return;
  }

  // Front arm: guard fist, or extended for the strike.
  ctx.lineWidth = f.id === 'ox' ? 9 : 7;
  const fistX = dir * (14 + reach);
  const fistY = shoulderY - 4 - (f.move === 'sweep' || f.move === 'upper' ? 10 : 0);
  ctx.beginPath();
  ctx.moveTo(-2, shoulderY);
  if (inAttack && (f.move === 'jab' || f.move === 'heavy' || f.move === 'craneSpecial' || f.move === 'oxSpecial')) {
    ctx.lineTo(fistX, fistY);
  } else {
    ctx.lineTo(dir * 14, shoulderY + 2);
  }
  ctx.stroke();
  // Back arm stays in guard.
  ctx.beginPath();
  ctx.moveTo(2, shoulderY + 4);
  ctx.lineTo(-dir * 10, shoulderY + 10);
  ctx.stroke();

  // Fist.
  ctx.fillStyle = flash ? '#ffffff' : '#e8b98d';
  ctx.beginPath();
  if (inAttack && (f.move === 'jab' || f.move === 'heavy' || f.move === 'craneSpecial' || f.move === 'oxSpecial')) {
    ctx.arc(fistX, fistY, f.id === 'ox' ? 8 : 6.5, 0, Math.PI * 2);
  } else {
    ctx.arc(dir * 14, shoulderY + 2, f.id === 'ox' ? 8 : 6.5, 0, Math.PI * 2);
  }
  ctx.fill();

  // Kick / sweep / uppercut leg.
  if (inAttack && (f.move === 'kick' || f.move === 'sweep')) {
    const low = f.move === 'sweep';
    ctx.strokeStyle = flash ? '#ffffff' : d.dark;
    ctx.lineWidth = f.id === 'crane' ? 8 : 11;
    ctx.beginPath();
    ctx.moveTo(0, -legLen * 0.5);
    ctx.lineTo(dir * (20 + reach * 0.9), low ? -6 : -legLen * 0.55);
    ctx.stroke();
    ctx.fillStyle = d.trim;
    ctx.beginPath(); ctx.arc(dir * (20 + reach * 0.9), low ? -6 : -legLen * 0.55, 6, 0, Math.PI * 2); ctx.fill();
  }
  if (inAttack && f.move === 'upper') {
    ctx.beginPath();
    ctx.moveTo(0, shoulderY);
    ctx.lineTo(dir * 16, shoulderY - 26 - reach * 0.4);
    ctx.stroke();
    ctx.fillStyle = '#e8b98d';
    ctx.beginPath(); ctx.arc(dir * 16, shoulderY - 26 - reach * 0.4, 8, 0, Math.PI * 2); ctx.fill();
  }
  // Special aura.
  if (inAttack && (f.move === 'craneSpecial' || f.move === 'oxSpecial')) {
    ctx.strokeStyle = f.id === 'crane' ? 'rgba(63, 210, 192, 0.8)' : 'rgba(242, 165, 65, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -legLen - 20, 34 + Math.sin(f.stateFrame * 0.5) * 5, 0, Math.PI * 2); ctx.stroke();
  }
}

// ---- HUD: health bars, meters, timer, round pips ----
function drawHealthBar(ctx, x, y, w, f, flip) {
  const d = f.def;
  ctx.fillStyle = 'rgba(10, 5, 12, 0.72)';
  roundRect(ctx, x - 4, y - 4, w + 8, 34, 6); ctx.fill();
  // Name above the bar.
  text(ctx, `${d.name} — ${d.epithet}`, flip ? x + w : x, y - 16, 15, PALETTE.hudCream, flip ? 'right' : 'left');
  // Round pips sit on the name row, clear of the meter label below.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < f.roundsWon ? PALETTE.hudGold : 'rgba(255, 243, 214, 0.25)';
    ctx.beginPath();
    ctx.arc(flip ? x + 12 + i * 22 : x + w - 12 - i * 22, y - 16, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bar frame and fill.
  ctx.fillStyle = '#160d18';
  roundRect(ctx, x, y, w, 18, 4); ctx.fill();
  const frac = Math.max(0, f.hp / 100);
  const fillW = w * frac;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  if (flip) { grad.addColorStop(0, '#ff5d8f'); grad.addColorStop(1, '#ffd166'); }
  else { grad.addColorStop(0, '#ffd166'); grad.addColorStop(1, '#3fd2c0'); }
  ctx.fillStyle = grad;
  if (fillW > 0) {
    roundRect(ctx, flip ? x + w - fillW : x, y, fillW, 18, 4);
    ctx.fill();
  }
  // Low-HP pulse.
  if (f.hp <= 25 && f.hp > 0) {
    ctx.strokeStyle = `rgba(255, 93, 143, ${0.5 + 0.5 * Math.sin(Date.now() / 150)})`;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, 18, 4); ctx.stroke();
  }
  text(ctx, `${f.hp}`, flip ? x - 12 : x + w + 12, y + 9, 20, PALETTE.hudCream, flip ? 'right' : 'left');
  // Special meter under the bar.
  ctx.fillStyle = '#160d18';
  roundRect(ctx, x, y + 22, w, 8, 4); ctx.fill();
  if (f.meter > 0) {
    ctx.fillStyle = f.meter >= 100 ? PALETTE.hudGold : d.color;
    roundRect(ctx, flip ? x + w - w * f.meter / 100 : x, y + 22, w * f.meter / 100, 8, 4);
    ctx.fill();
  }
  if (f.meter >= 100) {
    text(ctx, 'SPECIAL READY — ' + d.moveNames[d.special].toUpperCase(), flip ? x + w : x, y + 44, 12, PALETTE.hudGold, flip ? 'right' : 'left');
  } else {
    text(ctx, `meter ${Math.floor(f.meter)}/100`, flip ? x + w : x, y + 44, 12, 'rgba(255,243,214,0.65)', flip ? 'right' : 'left');
  }
}

function drawHUD(ctx, p1, p2, match, t) {
  // Top band.
  ctx.fillStyle = 'rgba(20, 10, 22, 0.55)';
  ctx.fillRect(0, 0, W, 108);
  drawHealthBar(ctx, 30, 34, 420, p1, false);
  drawHealthBar(ctx, W - 450, 34, 420, p2, true);
  // Timer in the middle.
  ctx.fillStyle = 'rgba(10, 5, 12, 0.72)';
  roundRect(ctx, W / 2 - 52, 22, 104, 52, 8); ctx.fill();
  ctx.strokeStyle = PALETTE.hudGold;
  ctx.lineWidth = 2;
  roundRect(ctx, W / 2 - 52, 22, 104, 52, 8); ctx.stroke();
  text(ctx, `${match.timerSeconds}`, W / 2, 50, 30, match.timerSeconds <= 10 ? '#ff5d8f' : PALETTE.hudCream, 'center');
  text(ctx, `ROUND ${match.round} / 3`, W / 2, 88, 13, PALETTE.hudGold, 'center');
  // Announcer line under the timer.
  text(ctx, `${ANNOUNCER.name}: ${match.phase === 'fight' ? 'Read them. Then strike.' : ''}`, W / 2, 104, 12, 'rgba(255,243,214,0.6)', 'center');
}

// ---- side panels: move lists with landed counts + controls ----
function drawSidePanel(ctx, x, f, side, match) {
  const d = f.def;
  const panelW = 190;
  ctx.fillStyle = 'rgba(36, 22, 38, 0.82)';
  roundRect(ctx, x, 128, panelW, 400, 10); ctx.fill();
  ctx.strokeStyle = PALETTE.hudPanelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, 128, panelW, 400, 10); ctx.stroke();
  text(ctx, d.name, x + 16, 152, 20, d.color, 'left');
  text(ctx, d.epithet, x + 16, 174, 12, PALETTE.hudCream, 'left');
  text(ctx, d.hook[0], x + 16, 194, 11, 'rgba(255,243,214,0.7)', 'left');
  text(ctx, d.hook[1], x + 16, 208, 11, 'rgba(255,243,214,0.7)', 'left');
  ctx.strokeStyle = 'rgba(255,243,214,0.25)';
  ctx.beginPath(); ctx.moveTo(x + 16, 222); ctx.lineTo(x + panelW - 16, 222); ctx.stroke();

  text(ctx, 'MOVES  5 / 5  + block', x + 16, 240, 12, PALETTE.hudGold, 'left');
  const keys = side === 'p1' ? ['F', 'G', 'H', 'J', 'L'] : [',', '.', '/', 'M', 'Enter'];
  const labels = [d.moveNames.jab, d.moveNames.heavy, d.moveNames.kick, d.moveNames[f.id === 'crane' ? 'sweep' : 'upper'], d.moveNames[d.special]];
  const moveKeys = ['jab', 'heavy', 'kick', f.id === 'crane' ? 'sweep' : 'upper', d.special];
  for (let i = 0; i < 5; i++) {
    const y = 264 + i * 26;
    ctx.fillStyle = 'rgba(255,243,214,0.14)';
    roundRect(ctx, x + 14, y - 10, 30, 20, 4); ctx.fill();
    text(ctx, keys[i], x + 29, y, 11, PALETTE.hudCream, 'center');
    text(ctx, labels[i], x + 52, y, 13, PALETTE.hudCream, 'left');
    text(ctx, `×${f.hits[moveKeys[i]]}`, x + panelW - 16, y, 13, PALETTE.hudGold, 'right');
  }
  const blockKey = side === 'p1' ? 'K hold' : 'N hold';
  text(ctx, `${blockKey} — Block · blocked ×${f.blocked}`, x + 16, 404, 12, 'rgba(255,243,214,0.75)', 'left');
  ctx.strokeStyle = 'rgba(255,243,214,0.25)';
  ctx.beginPath(); ctx.moveTo(x + 16, 420); ctx.lineTo(x + panelW - 16, 420); ctx.stroke();
  text(ctx, 'CONTROLS', x + 16, 438, 12, PALETTE.hudGold, 'left');
  const ctrlLines = side === 'p1'
    ? ['A/D move · W jump · S crouch', 'F jab · G heavy · H kick', 'J sweep · K block · L special']
    : ['←→ move · ↑ jump · ↓ crouch', ', jab · . heavy · / kick', 'M uppercut · N block · Enter special'];
  for (let i = 0; i < ctrlLines.length; i++) {
    text(ctx, ctrlLines[i], x + 16, 458 + i * 18, 11, 'rgba(255,243,214,0.8)', 'left');
  }
}

// ---- bottom bar: event log + match stats ----
function drawBottomBar(ctx, match) {
  ctx.fillStyle = 'rgba(20, 10, 22, 0.78)';
  ctx.fillRect(0, H - 84, W, 84);
  ctx.strokeStyle = PALETTE.hudPanelEdge;
  ctx.beginPath(); ctx.moveTo(0, H - 84); ctx.lineTo(W, H - 84); ctx.stroke();
  text(ctx, 'LANTERN BRIDGE — THE DUEL LOG', 30, H - 64, 12, PALETTE.hudGold, 'left');
  for (let i = 0; i < match.log.length; i++) {
    text(ctx, match.log[i], 30, H - 44 + i * 13, 12, i === 0 ? PALETTE.hudCream : 'rgba(255,243,214,0.55)', 'left');
  }
  const s = match.stats;
  text(ctx, `hits ${s.hits} · blocks ${s.blocks} · counters ${s.counters} · specials ${s.specials}`, W - 30, H - 62, 12, PALETTE.hudCream, 'right');
  text(ctx, '2 fighters · 6 moves each · best of 3 rounds · 60s timer · M mute', W - 30, H - 40, 12, 'rgba(255,243,214,0.65)', 'right');
  text(ctx, 'First to 2 rounds takes the bridge.', W - 30, H - 22, 12, 'rgba(255,243,214,0.65)', 'right');
}

// ---- floating feedback, sparks, banners, screens ----
function drawEffects(ctx, match) {
  for (const s of match.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / 20);
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2.5;
    const r = 4 + (1 - s.life / 24) * 5;
    ctx.beginPath();
    ctx.moveTo(s.x - r, s.y); ctx.lineTo(s.x + r, s.y);
    ctx.moveTo(s.x, s.y - r); ctx.lineTo(s.x, s.y + r);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(s.x, s.y, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of match.floats) {
    ctx.globalAlpha = Math.min(1, f.life / 25);
    ctx.font = '800 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(20, 8, 16, 0.85)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, title, sub, color) {
  ctx.fillStyle = 'rgba(16, 7, 18, 0.55)';
  ctx.fillRect(0, 250, W, 130);
  text(ctx, title, W / 2, 300, 64, color, 'center', 900);
  if (sub) text(ctx, sub, W / 2, 348, 20, PALETTE.hudCream, 'center');
}

export function drawTitle(ctx, p1, p2, t) {
  // Both fighters posed on the bridge behind the title card.
  drawStage(ctx, t);
  // Idle poses flanking the card.
  p1.x = 330; p1.y = ARENA.floorY; p1.facing = 1; p1.state = 'idle';
  p2.x = 950; p2.y = ARENA.floorY; p2.facing = -1; p2.state = 'idle';
  drawFighter(ctx, p1, t);
  drawFighter(ctx, p2, t);
  ctx.fillStyle = 'rgba(16, 7, 18, 0.72)';
  roundRect(ctx, 300, 130, 680, 300, 14); ctx.fill();
  ctx.strokeStyle = PALETTE.hudGold;
  ctx.lineWidth = 2;
  roundRect(ctx, 300, 130, 680, 300, 14); ctx.stroke();
  text(ctx, 'CRANE & IRON', 640, 190, 56, PALETTE.hudGold, 'center', 900);
  text(ctx, 'A duel on Lantern Bridge, over the Koi River at dusk', 640, 232, 18, PALETTE.hudCream, 'center');
  text(ctx, 'LIN the White Crane  vs  BORO the Iron Ox', 640, 268, 20, PALETTE.hudCream, 'center', 800);
  text(ctx, '2 fighters · 6 moves each · best of 3 rounds · 60s timer', 640, 300, 15, 'rgba(255,243,214,0.8)', 'center');
  text(ctx, 'P1: WASD move · F jab · G heavy · H kick · J sweep · K block · L special', 640, 336, 14, PALETTE.craneTeal, 'center');
  text(ctx, 'P2: Arrows move · , jab · . heavy · / kick · M uppercut · N block · Enter special', 640, 360, 14, PALETTE.oxRed, 'center');
  const pulse = 0.6 + 0.4 * Math.sin(t * 0.06);
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS ENTER TO FIGHT  —  Old Master Fen is watching', 640, 402, 18, PALETTE.hudGold, 'center', 800);
  ctx.globalAlpha = 1;
  drawBottomBar(ctx, { log: ['“Forty years I have kept this bridge. Tonight, crane meets ox.” — Old Master Fen'], stats: { hits: 0, blocks: 0, counters: 0, specials: 0 } });
}

export function drawMatchEnd(ctx, match, p1, p2, t) {
  const w = match.winner, l = match.loser;
  drawStage(ctx, t);
  // Winner stands victorious right of the card; the loser lies flat left.
  w.x = 1150; w.y = ARENA.floorY; w.facing = -1; w.state = 'idle';
  drawFighter(ctx, w, t);
  l.x = 130; l.y = ARENA.floorY; l.facing = 1; l.state = 'ko';
  drawFighter(ctx, l, t);
  ctx.fillStyle = 'rgba(16, 7, 18, 0.78)';
  roundRect(ctx, 240, 110, 800, 400, 14); ctx.fill();
  ctx.strokeStyle = PALETTE.hudGold;
  ctx.lineWidth = 2;
  roundRect(ctx, 240, 110, 800, 400, 14); ctx.stroke();
  text(ctx, `${w.def.name} WINS THE BRIDGE`, 640, 168, 44, PALETTE.hudGold, 'center', 900);
  text(ctx, w.id === 'crane' ? ANNOUNCER.craneWins : ANNOUNCER.oxWins, 640, 208, 18, PALETTE.hudCream, 'center');
  text(ctx, `Final score — ${w.def.name} ${w.roundsWon} : ${l.roundsWon} ${l.def.name}  ·  rounds ${match.round} played`, 640, 244, 16, PALETTE.hudCream, 'center');
  text(ctx, 'ROUND BREAKDOWN', 640, 282, 14, PALETTE.hudGold, 'center');
  const rounds = ['Round 1', 'Round 2', 'Round 3'];
  for (let i = 0; i < match.roundWinners.length; i++) {
    const rw = match.roundWinners[i] === 'draw' ? null : (match.roundWinners[i] === 'p1' ? p1 : p2);
    text(ctx, rw ? `${rounds[i]} — ${rw.def.name} ${rw.def.epithet}` : `${rounds[i]} — draw`, 640, 310 + i * 24, 15, 'rgba(255,243,214,0.9)', 'center');
  }
  const totalHits = (n) => Object.values(n.hits).reduce((a, b) => a + b, 0);
  text(ctx, `${w.def.name}: ${totalHits(w)} hits landed · ${w.blocked} blocks  —  ${l.def.name}: ${totalHits(l)} hits landed · ${l.blocked} blocks`, 640, 396, 15, PALETTE.hudCream, 'center');
  text(ctx, `Specials unleashed: ${match.stats.specials}  ·  Counters: ${match.stats.counters}`, 640, 422, 15, PALETTE.hudCream, 'center');
  const pulse = 0.6 + 0.4 * Math.sin(t * 0.06);
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS R FOR A REMATCH', 640, 470, 20, PALETTE.hudGold, 'center', 800);
  ctx.globalAlpha = 1;
  drawBottomBar(ctx, match);
}

// ---- master draw ----
export function drawGame(ctx, state) {
  const { p1, p2, match, t } = state;
  ctx.save();
  if (match.shake > 0.5) {
    ctx.translate((Math.random() - 0.5) * match.shake, (Math.random() - 0.5) * match.shake);
  }
  if (match.phase === 'title') {
    drawTitle(ctx, p1, p2, t);
    ctx.restore();
    return;
  }
  if (match.phase === 'matchEnd') {
    drawMatchEnd(ctx, match, p1, p2, t);
    ctx.restore();
    return;
  }
  drawStage(ctx, t);
  drawSidePanel(ctx, 18, p1, 'p1', match);
  drawSidePanel(ctx, W - 208, p2, 'p2', match);
  // Fighters, KO'd one drawn first so the winner stands over.
  if (p1.state === 'ko') drawFighter(ctx, p1, t);
  if (p2.state === 'ko') drawFighter(ctx, p2, t);
  if (p1.state !== 'ko') drawFighter(ctx, p1, t);
  if (p2.state !== 'ko') drawFighter(ctx, p2, t);
  drawEffects(ctx, match);
  drawHUD(ctx, p1, p2, match, t);
  drawBottomBar(ctx, match);

  if (match.phase === 'intro') {
    const label = match.round === 1 ? ANNOUNCER.round1 : match.round === 2 ? ANNOUNCER.round2 : ANNOUNCER.round3;
    drawBanner(ctx, label, `${ANNOUNCER.name}: ${ANNOUNCER.intro}`, PALETTE.hudGold);
  }
  if (match.phase === 'roundEnd' && match.roundWinner) {
    const w = match.roundWinner;
    drawBanner(ctx, 'K.O.!', `${w.def.name} takes round ${match.round} — ${w.roundsWon} / ${ARENA.roundsToWin} rounds`, '#ff5d8f');
  }
  if (match.phase === 'roundEnd' && !match.roundWinner) {
    drawBanner(ctx, 'DRAW', 'The river keeps them both.', PALETTE.hudCream);
  }
  ctx.restore();
}
