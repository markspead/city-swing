// Plays the tune, a little ahead of time, and lets it grow with the run: strings and rice in the menu, the band and the box when he starts, the melody when he is fast, everything at full speed.
// It never starts over when a run does, so ten quick tries are one tune.
import { what, TOOLS, LOUD, LAYERS, STEP, BARS } from './tune.mjs';
const MIX = { menu: [0.8, 0, 0, 0.5, 0, 0], low: [1, 1, 0.9, 0.8, 0, 0], mid: [1, 1, 1, 1, 1, 0], high: [1, 1, 1, 1, 1, 1], rest: [0.7, 0.5, 0, 0.3, 0, 0] };
export function createMusic(sound) {
  let A = null, out = null, veil = null, gains = null, bufs = null, step = 0, next = 0, mood = '', loud = 0.5, still = 0; const M = { on: true, get mood() { return mood; }, get playing() { return !!A && still < 0.5; } }, todo = Object.keys(TOOLS);
  function begin() { // one instrument a picture, so that nothing stutters while they are made
    if (!A) { A = sound.context(); if (!A) return false; out = A.createGain(); out.gain.value = 0; veil = A.createBiquadFilter(); veil.type = 'lowpass'; veil.frequency.value = 18000; out.connect(veil); veil.connect(A.destination); gains = LAYERS.map(() => { const g = A.createGain(); g.gain.value = 0; g.connect(out); return g; }); bufs = {}; }
    if (todo.length) { const k = todo.shift(), d = TOOLS[k][1](A.sampleRate), b = A.createBuffer(1, d.length, A.sampleRate); b.getChannelData(0).set(d); bufs[k] = b; return false; } return true;
  }
  function note(q, t) { const b = bufs[q.play], s = A.createBufferSource(), g = A.createGain(), base = TOOLS[q.play][0], rate = base ? 2 ** ((q.n - base) / 12) : 1, end = Math.min(b.duration / rate, Math.max(0.08, q.len)); s.buffer = b; s.playbackRate.value = rate; const v = q.v * LOUD[q.play]; g.gain.setValueAtTime(v, t); if (q.len < b.duration / rate) { g.gain.setValueAtTime(v, t + end * 0.75); g.gain.linearRampToValueAtTime(0.0001, t + end); } s.connect(g); g.connect(gains[LAYERS.indexOf(q.on)]); s.start(t); s.stop(t + end + 0.02); }
  // once a picture. want: menu, low, mid, high or rest; dull: heard through a wall (paused, slow motion, after a fall)
  M.step = (want, dull) => {
    if (!M.on || !sound.awake()) return; if (!begin()) return; const now = A.currentTime;
    if (want !== mood) { const m = MIX[want], quick = want === 'rest' || want === 'menu' ? 0.35 : 0.12; gains.forEach((g, i) => g.gain.setTargetAtTime(m[i], now, quick)); mood = want; } if (dull !== M.dull) { M.dull = dull; veil.frequency.setTargetAtTime(dull ? 620 : 18000, now, dull ? 0.05 : 0.12); out.gain.setTargetAtTime(loud * (dull ? 0.6 : 1), now, 0.1); }
    if (next < now - 0.02) { next = now + 0.06; if (step % 16) step += 16 - step % 16; } // after a stop it comes in again on the next bar
    while (next < now + 0.22) { for (const q of what(step)) if (MIX[mood][LAYERS.indexOf(q.on)] > 0) note(q, next + q.at); step = (step + 1) % (BARS * 16); next += STEP; }
  };
  M.volume = v => { M.on = v > 0; loud = v * v * 0.95; if (out) out.gain.setTargetAtTime(M.on ? loud * (M.dull ? 0.6 : 1) : 0, A.currentTime, 0.05); else if (M.on) M.dull = undefined; };
  return M;
}
