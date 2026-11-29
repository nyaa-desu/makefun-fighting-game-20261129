// CRANE & IRON — audio.js
// Synthesized sounds only (WebAudio, no audio files): hits, blocks, whooshes,
// the special, the KO bell and a low lantern-drone under the fight.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let drone = null;

  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function blip(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.15, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur + 0.02);
  }

  function noise(dur, vol, low) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = low || 1200;
    const g = c.createGain();
    g.gain.value = vol || 0.2;
    src.connect(f).connect(g).connect(c.destination);
    src.start();
  }

  return {
    unlock() { ensure(); },
    hit(hard) { noise(0.08, hard ? 0.35 : 0.2, hard ? 900 : 1600); blip(hard ? 90 : 140, 0.09, 'square', 0.12, 55); },
    block() { noise(0.05, 0.14, 2600); blip(320, 0.06, 'triangle', 0.08, 240); },
    whiff() { noise(0.09, 0.08, 700); },
    jump() { blip(220, 0.12, 'sine', 0.06, 420); },
    special() { blip(180, 0.5, 'sawtooth', 0.14, 720); noise(0.4, 0.2, 2400); },
    bell() { blip(660, 0.9, 'sine', 0.2); blip(990, 0.7, 'sine', 0.12); },
    ko() { blip(70, 0.7, 'sawtooth', 0.25, 40); noise(0.5, 0.3, 500); },
    toggleMute() { muted = !muted; return muted; },
    startDrone() {
      const c = ensure();
      if (!c || drone) return;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      o.frequency.value = 55;
      g.gain.value = 0.035;
      const o2 = c.createOscillator();
      const g2 = c.createGain();
      o2.type = 'sine';
      o2.frequency.value = 110.3;
      g2.gain.value = 0.02;
      o.connect(g).connect(c.destination);
      o2.connect(g2).connect(c.destination);
      o.start(); o2.start();
      drone = { o, o2 };
    },
  };
}
