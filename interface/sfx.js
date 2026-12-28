/* Whipline: the sounds of the interface. All made here from numbers: no recordings, nothing to license.
   const s = CitySwingSounds(); s.unlock() on the first press; s.play('tab'); s.volume(0..1). Plays nothing before the first press. */
(function (g) {
  'use strict';
  const TAU = Math.PI * 2;
  // the tools: noise that is always the same, a low pass, a bump that dies away
  const noise = seed => () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1, die = (t, a, d) => t < 0 ? 0 : t < a ? t / a : Math.exp(-(t - a) / d);
  function lp(f, sr) { let y = 0; const k = 1 - Math.exp(-TAU * f / sr); return x => y += (x - y) * k; }
  const mk = (len, fn) => sr => { const n = Math.round(len * sr), o = new Float32Array(n), f = fn(sr); for (let i = 0; i < n; i++) o[i] = f(i / sr) * Math.min(1, (n - i) / (.006 * sr)); return o; };
  // thumb into card: a dull bump with a little tear on top
  const thud = (hz, d, tear, seed, at) => sr => { const N = noise(seed), a = lp(tear.f, sr), b = lp(tear.lo || 200, sr); let ph = 0; return t0 => { const t = t0 - (at || 0); if (t < 0) return 0; ph += (hz * (1 + 1.4 * Math.exp(-t * 60))) / sr; const n = N(), w = a(n); return Math.sin(ph * TAU) * die(t, .0015, d) * .8 + (w - b(n)) * die(t, .001, tear.d) * tear.v; }; };
  const add = (...f) => sr => { const q = f.map(k => k(sr)); return t => { let s = 0; for (const k of q) s += k(t); return s; }; };
  const ring = (list, d, v, at) => () => t0 => { const t = t0 - (at || 0); if (t < 0) return 0; let s = 0; list.forEach((h, i) => { s += Math.sin(TAU * h * t) * die(t, .001, d / (1 + i * .55)) / (1 + i * .7); }); return s * v; };
  const wind = (f0, f1, len, v, seed) => sr => { const N = noise(seed); let y = 0, z = 0; return t => { const u = Math.min(1, t / len), f = f0 * Math.pow(f1 / f0, u), k = 1 - Math.exp(-TAU * f / sr); const n = N(); y += (n - y) * k; z += (y - z) * k * .35; return (y - z) * Math.sin(Math.PI * Math.pow(u, .7)) * v; }; };
  const rip = (len, v, seed) => sr => { const N = noise(seed), a = lp(5200, sr), b = lp(900, sr); let s = 1, c = 0; return t => { if (--c <= 0) { c = Math.round(sr / (90 + 160 * t / len)); s = .35 + Math.abs(N()) * .65; } const n = N(); return (a(n) - b(n)) * s * (c > sr / 700 ? 1 : .2) * die(t, .008, len * .55) * v; }; };
  const SOUNDS = {
    cord: mk(.20, add(thud(1500, .006, { f: 7000, lo: 1500, d: .008, v: .8 }, 11), thud(900, .012, { f: 5000, lo: 900, d: .014, v: .9 }, 12, .085), ring([2400, 3900], .03, .12, .085))),
    turn: mk(.30, add(wind(400, 2200, .22, 1.2, 21), thud(96, .05, { f: 1400, d: .02, v: .5 }, 22, .19))),
    slide: mk(.17, wind(900, 2600, .16, 1.1, 31)),
    tab: mk(.13, thud(150, .028, { f: 3200, lo: 400, d: .016, v: .8 }, 41)),
    tick: mk(.05, thud(620, .007, { f: 5200, lo: 1200, d: .004, v: .5 }, 51)),
    dot: mk(.10, thud(340, .024, { f: 2600, lo: 500, d: .006, v: .35 }, 61)),
    deny: mk(.20, add(thud(120, .022, { f: 900, d: .012, v: .5 }, 71), thud(104, .026, { f: 800, d: .014, v: .5 }, 72, .085))),
    go: mk(.34, add(thud(130, .03, { f: 2600, d: .014, v: .6 }, 81), wind(500, 5200, .30, .9, 82))),
    cap: mk(.62, add(ring([1840, 2910, 4370, 6120], .13, .42), ring([1790, 2850, 4310], .06, .22, .11), ring([1870, 2960], .035, .14, .185), ring([1850, 2920], .02, .09, .235), thud(210, .02, { f: 5200, lo: 900, d: .008, v: .6 }, 91))),
    star: mk(.34, add(ring([1568, 3136, 4704], .10, .34), thud(300, .012, { f: 7000, lo: 2500, d: .03, v: .4 }, 101))),
    label: mk(.18, thud(118, .034, { f: 3800, lo: 300, d: .030, v: .9 }, 111)),
    stamp: mk(.30, add(thud(74, .075, { f: 1800, d: .024, v: .9 }, 121), thud(210, .02, { f: 3000, lo: 500, d: .012, v: .4 }, 122))),
    fragile: mk(.34, add(rip(.30, 1.8, 131), thud(130, .03, { f: 1500, d: .02, v: .5 }, 132))),
    unlock: mk(.62, add(rip(.12, .9, 141), ring([1175, 2350], .11, .30, .13), ring([1568, 3136], .16, .32, .25), thud(200, .016, { f: 4000, lo: 700, d: .01, v: .4 }, 142, .13))),
    flap: mk(.22, add(wind(300, 900, .12, .7, 151), thud(88, .055, { f: 1200, d: .022, v: .7 }, 152, .06)))
  };
  const LOUD = { tick: .35, dot: .45, slide: .30, turn: .55, tab: .60, deny: .5, cord: .6, go: .6, cap: .55, star: .5, label: .6, stamp: .85, fragile: .7, unlock: .6, flap: .6 };
  // finished samples, all brought to the same peak, then set by LOUD
  function make(name, sr) { const s = SOUNDS[name](sr); let p = 0; for (const v of s) p = Math.max(p, Math.abs(v)); const k = (LOUD[name] || .5) / (p || 1); for (let i = 0; i < s.length; i++) s[i] *= k; return s; }
  g.CitySwingSounds = function (o) {
    o = o || {}; let ac = o.context || null, out = null, vol = .8; const buf = {}, last = {}; let run = 0;
    const ready = () => { if (!ac) { const A = g.AudioContext || g.webkitAudioContext; if (!A) return false; try { ac = new A(); } catch (e) { return false; } } if (!out) { out = ac.createGain(); out.gain.value = vol; out.connect(o.out || ac.destination); } return true; };
    return { names: Object.keys(SOUNDS),
      unlock() { if (ready() && ac.state !== 'running' && ac.resume) ac.resume().catch(() => { }); },
      volume(v) { vol = Math.max(0, Math.min(1, v)); if (out) out.gain.value = vol * vol; },
      // stars climb a step each; the same sound never plays twice exactly alike
      play(n) { if (!SOUNDS[n] || !ac || ac.state !== 'running' || !vol) return; const now = ac.currentTime; if (now - (last[n] || -1) < .03) return; run = n === 'star' && now - (last.star || -9) < .5 ? run + 1 : 0; last[n] = now; if (!buf[n]) { const d = make(n, ac.sampleRate); buf[n] = ac.createBuffer(1, d.length, ac.sampleRate); buf[n].getChannelData(0).set(d); } const s = ac.createBufferSource(); s.buffer = buf[n]; s.playbackRate.value = n === 'star' ? Math.pow(2, run * 3 / 12) : .97 + Math.random() * .06; s.connect(out); s.start(); } };
  };
  g.CitySwingSounds.make = make; g.CitySwingSounds.NAMES = Object.keys(SOUNDS);
})(typeof window !== 'undefined' ? window : globalThis);
