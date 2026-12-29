// The first tune, written out: "Cut Along the Line". Instruments one could build from what lies about in the game's world: a box ukulele, a rubber band, a carton to kick, a paper to slap, rice in a tube, a glockenspiel, a thumb piano.
// Data and a few sums, no sound yet: what() says which notes start on a step, make() gives every instrument as numbers. music.mjs plays it, tests/music.mjs reads it.
// It stands in C major, the key the clean moves already sing in, so the notes a player makes fall into the tune.
export const BPM = 148, STEP = 60 / BPM / 4, BARS = 64; // a step is a sixteenth
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = s => N[s[0]] + 12 * (+s[1] + 1);
export const hz = n => 440 * 2 ** ((n - 69) / 12);
// the ukulele's four strings for each chord, and the bass under it
const CH = { Am: [[69, 60, 64, 69], 45], F: [[69, 60, 65, 69], 41], C: [[67, 60, 64, 72], 48], G: [[67, 62, 67, 71], 43], Em: [[67, 64, 67, 71], 40], Dm: [[69, 62, 65, 69], 50] };
const A = ['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'G'], B = ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'], C = ['Dm', 'Am', 'F', 'G', 'Dm', 'Am', 'F', 'G'];
const FORM = [A, A, B, A, C, A, B, B], PART = ['a', 'a', 'b', 'a', 'c', 'a', 'b', 'e']; // eight times eight bars
// step:note:how many steps it rings, a bar to a line
const read = t => t.trim().split('\n').map(l => l.trim() === '-' ? [] : l.trim().split(/\s+/).map(q => { const [s, n, d] = q.split(':'); return [+s, midi(n), +d || 3]; }));
const HOOK = read(`0:E5 3:G5 6:A5:4 10:G5:2 12:E5:4
  0:C5 3:D5 6:E5:6 12:D5:2 14:C5:2
  0:E5 3:G5 6:C6:4 10:A5:2 12:G5:4
  0:D5:6 6:E5:2 8:D5:8
  0:E5 3:G5 6:A5:4 10:G5:2 12:E5:4
  0:A5 3:G5 6:E5:4 10:D5:2 12:C5:4
  0:E5 3:E5 6:G5:2 8:E5 11:D5 14:C5:2
  0:D5:4 4:G4:4 8:D5:4 12:G5:4`);
const LIFT = read(`0:A5:6 6:G5:2 8:A5:4 12:C6:4
  0:B5:6 6:A5:2 8:G5:8
  0:G5:6 6:E5:2 8:G5:4 12:B5:4
  0:A5:12 12:G5:2 14:A5:2
  0:A5 3:C6 6:A5:2 8:G5:4 12:C5:4
  0:D5 3:E5 6:G5:6 12:D5:4
  0:C6:6 6:G5:2 8:E5:4 12:G5:4
  0:C6:12`);
const STRUM = [[0, 1, 1], [3, 0.6, -1], [6, 0.8, 1], [8, 0.95, 1], [11, 0.6, -1], [14, 0.7, -1]], SOFT = [[0, 0.9, 1], [6, 0.7, 1], [11, 0.55, -1]], BASS = [[0, 0, 3], [3, 0, 2], [6, 12, 2], [8, 0, 2], [10, 7, 2], [12, 0, 2], [14, 12, 2]], PICK = [0, 2, 3, 1, 2, 3, 0, 1, 2, 3, 1, 2, 3, 2, 1, 2];
const wob = (a, b) => { const q = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return q - Math.floor(q) - 0.5; }; // always the same, never quite even
export const LAYERS = ['strings', 'bass', 'beat', 'shaker', 'lead', 'sparkle']; // from the menu to full speed, one after another
// what starts on this step: { on: layer, play: instrument, n: pitch, v: how loud, at: seconds after the step, len: seconds }
export function what(step) {
  const s = step % 16, bar = Math.floor(step / 16) % BARS, sec = bar >> 3, b = bar & 7, chord = FORM[sec][b], [str, root] = CH[chord], part = PART[sec], out = [], late = b === 7, put = (on, play, n, v, at = 0, len = 1) => out.push({ on, play, n, v: v * (1 + 0.16 * wob(step, n || 1)), at: Math.max(0, at + 0.005 * wob(step + 3, n || 2) + 0.0025), len });
  for (const [q, v, way] of part === 'c' ? SOFT : STRUM) if (q === s) str.forEach((n, i) => put('strings', 'uke', n, v * (i === 0 ? 0.75 : 1), 0.013 * (way > 0 ? i : 3 - i), 0.9));
  for (const [q, up, d] of BASS) if (q === s && !(part === 'c' && b < 4 && q % 8)) put('bass', 'band', root + (up === 12 && root > 47 ? 0 : up), q ? 0.8 : 1, 0, d * STEP);
  const quiet = part === 'c' && b < 6; if (!quiet && s % 4 === 0 || quiet && s === 0) put('beat', 'box', 0, s % 8 ? 0.82 : 1); if (!quiet && s === 14 && b % 2) put('beat', 'box', 0, 0.5); if (s === 4 || s === 12) put('beat', 'slap', 0, quiet ? 0.45 : 0.95);
  if (late && s >= 8 && s !== 12) put('beat', s % 2 ? 'slap' : 'tom', s < 12 ? 55 : 50, 0.35 + s * 0.03); // the run into the next eight bars
  put('shaker', 'rice', 0, s % 4 === 2 ? 1 : s % 2 ? 0.35 : 0.6);
  const L = part === 'a' ? HOOK : part === 'b' || part === 'e' ? LIFT : null; if (L) for (const [q, n, d] of L[b]) if (q === s) put('lead', part === 'a' ? 'thumb' : 'glock', n, 1, 0, d * STEP + 0.3); if (part === 'c' && s % 2 === 0) put('lead', 'thumb', str[PICK[s]] + (s % 8 ? 0 : 12), 0.62, 0, 0.6);
  if (part !== 'c' ? s % 2 === 0 || s % 8 === 7 : s % 4 === 0) put('sparkle', 'glock', str[PICK[(s + b * 3) % 16]] + 12, 0.5, 0, 0.5); if (s === 0 && b === 0) put('sparkle', 'rip', 0, 0.8);
  return out;
}
// the instruments. Each is one short piece of sound at one pitch; other pitches are the same piece played quicker or slower
const lp = (f, sr) => { let y = 0; const k = 1 - Math.exp(-6.2832 * f / sr); return x => y += (x - y) * k; }, noise = seed => () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1, TAU = Math.PI * 2;
function string(sr, f, sec, bright, damp, body, dull = 0.5) { // a plucked string: a burst of noise that goes round and round and wears off
  const n = Math.round(sec * sr), o = new Float32Array(n), P = sr / f - dull, len = Math.floor(P), fr = P - len, d = new Float32Array(len + 1), N = noise(97), a = lp(bright, sr), pick = Math.max(2, Math.floor(len * 0.18)), raw = Array.from({ length: len + 1 }, () => a(N())); for (let i = 0; i <= len; i++) d[i] = raw[i] - raw[(i + pick) % (len + 1)] * 0.9; let w = 0, last = 0, m1 = 0, m2 = 0; const r = 0.985, c = 2 * r * Math.cos(TAU * body / sr);
  for (let i = 0; i < n; i++) { const x0 = d[w], x1 = d[(w + 1) % (len + 1)], x = x0 * fr + x1 * (1 - fr), y = (x * (1 - dull) + last * dull) * damp; last = x; d[w] = y; w = (w + 1) % (len + 1); const q = x + c * m1 - r * r * m2; m2 = m1; m1 = q; o[i] = x * 0.8 + q * 0.05; } return o;
}
const even = (o, sr, top = 0.9) => { let m = 0; for (const v of o) m = Math.max(m, Math.abs(v)); const e = Math.min(o.length, Math.round(sr * 0.02)); for (let i = 0; i < o.length; i++) { o[i] *= top / (m || 1); if (i > o.length - e) o[i] *= (o.length - i) / e; } return o; };
const render = (sr, sec, fn) => { const o = new Float32Array(Math.round(sec * sr)); for (let i = 0; i < o.length; i++) o[i] = fn(i / sr); return even(o, sr); };
const bars = (list, d) => t => list.reduce((s, [h, v], i) => s + Math.sin(TAU * h * t) * v * Math.exp(-t / (d / (1 + i * 1.4))), 0) * Math.min(1, t / 0.0015);
export const TOOLS = { // name: [pitch it is made at, how to make it]
  uke: [66, sr => even(string(sr, hz(66), 1.1, 9000, 0.991, 420, 0.13), sr)], band: [45, sr => { const o = even(string(sr, hz(45), 0.9, 1500, 0.988, 190), sr), f = lp(1700, sr); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / sr; p += hz(45) * (1 + 0.05 * Math.exp(-t * 30)) / sr; o[i] = Math.tanh((f(o[i]) * 1.1 + Math.sin(p * TAU) * 0.55 * Math.exp(-t / 0.3)) * 1.5); } return even(o, sr); }],
  box: [0, sr => { const N = noise(5), f = lp(1300, sr); let p = 0; return render(sr, 0.3, t => { p += (62 + 105 * Math.exp(-t * 42)) / sr; return Math.sin(p * TAU) * Math.exp(-t / 0.085) + f(N()) * 1.6 * Math.exp(-t / 0.011) + Math.sin(TAU * 196 * t) * 0.22 * Math.exp(-t / 0.04); }); }],
  slap: [0, sr => { const N = noise(23), a = lp(6200, sr), b = lp(700, sr); return render(sr, 0.22, t => { const n = a(N()); return (n - b(n)) * (Math.exp(-t / 0.035) + (t > 0.011 ? Math.exp(-(t - 0.011) / 0.05) : 0)) + Math.sin(TAU * 215 * t) * 0.18 * Math.exp(-t / 0.03); }); }],
  tom: [52, sr => { let p = 0; return render(sr, 0.35, t => { p += hz(52) * (1 + 0.5 * Math.exp(-t * 28)) / sr; return Math.sin(p * TAU) * Math.exp(-t / 0.1); }); }],
  rice: [0, sr => { const N = noise(71), b = lp(5200, sr); return render(sr, 0.09, t => { const n = N(); return (n - b(n)) * Math.min(1, t / 0.012) * Math.exp(-t / 0.022); }); }],
  thumb: [74, sr => render(sr, 0.9, bars([[hz(74), 1], [hz(74) * 2.01, 0.12], [hz(74) * 5.6, 0.3], [hz(74) * 9.8, 0.14]], 0.42))], glock: [84, sr => render(sr, 1.2, bars([[hz(84), 1], [hz(84) * 2.76, 0.4], [hz(84) * 5.4, 0.18]], 0.6))],
  rip: [0, sr => { const N = noise(41), a = lp(7000, sr), b = lp(1200, sr); let c = 0, s = 1; return render(sr, 0.5, t => { if (--c <= 0) { c = Math.round(sr / (70 + 260 * t)); s = 0.3 + 0.7 * Math.abs(N()); } const n = N(); return (a(n) - b(n)) * s * Math.min(1, t / 0.03) * Math.exp(-t / 0.2); }); }]
};
export const LOUD = { uke: 0.085, band: 0.17, box: 0.3, slap: 0.26, tom: 0.2, rice: 0.13, thumb: 0.17, glock: 0.09, rip: 0.09 };
