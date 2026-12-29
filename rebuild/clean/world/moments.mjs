// What makes endless harder the further he gets: things that ask for an answer, set into any section. How often they come and how tight they are is `hard`, from 0 (none) to 1 and a bit.
// Every one stands right across the middle, tall enough to be seen from far off, and leaves a way through that lies beside it. Where the section's own pieces fill that way, it moves or stays out.
import { clamp } from './guide.mjs';
const lerp = (a, b, t) => a + (b - a) * t;
export function* moments(c, S, A, spec, long) {
  const k = spec.hard, r = c.r, open = !spec.wide && spec.half > 88, spread = A.map(a => Math.abs(a.x)).sort((a, b) => a - b), H = spec.wide || (open ? clamp((spread[Math.floor(spread.length * 0.9)] || 88) + 12, 88, 132) : 88), q = Math.min(1, k), road = !!spec.road, flat = z => road ? 0 : c.base(clamp(z, 0, long)), own = [], ways = [], wind = c.wind;
  const count = {}; for (const s of S) if (!s.side && !s.mover && !s.set && !s.smash && s.hy > 8 && !/cave|tooth|break|bouncy|goal/.test(s.kind)) count[s.kind] = (count[s.kind] || 0) + 1; const kind = Object.keys(count).sort((a, b) => count[b] - count[a])[0] || (spec.area === 'city' ? 'block' : 'rock');
  const lid = z => { let y = 1e9; for (const s of S) if (s.kind === 'caveroof' && Math.abs(s.z - z) < s.hz + 30) y = Math.min(y, s.y - s.hy - flat(z)); return y; };
  const free = (x, z0, z1, w, lo, hi) => !S.some(s => { const y = flat(s.z); return !own.includes(s) && !s.loose && s.kind !== 'caveroof' && s.z + s.hz > z0 && s.z - s.hz < z1 && Math.abs(s.x - x) < s.hx + w && s.y - s.hy < y + hi && s.y + s.hy > y + lo; });
  // a wall is a row of tall pieces side by side, none lower than 80 m, so it reads as something that stands there and not as a board
  const slab = (x0, x1, z, d, top) => { const w = x1 - x0; if (w < 6) return; const n = Math.max(1, Math.round(w / 46)), y = road ? 0 : flat(z); let a = x0; for (let i = 0; i < n; i++) { const b = i === n - 1 ? x1 : x0 + w * (i + 1) / n + (r() - 0.5) * 8, D = d + r() * 9; own.push(c.box({ x: (a + b) / 2, z: z + (D - d) / 2, w: b - a, d: D, h: Math.max(Math.min(top, 80), top * (0.78 + 0.34 * r())) + 40, y0: -40, level: y, open: 1, roof: 1, tall: 1, kind, tone: Math.floor(r() * 4) })); a = b; } };
  // each says how much room it needs along the way, and builds itself when the way through is free. g: how wide the way through is, x: where its middle lies
  let was = 0, room = 999, out = 0; const at = (g, side) => { const least = g / 2 + 7, x = clamp(side * Math.min(94, least + r() * (H - g - 18)), was - room, was + room); return Math.abs(x) < least ? side * least : x; }, E = H + (open ? 90 : 8), KINDS = {
    // two walls and one way between them, off the middle
    slit: (z, top, g, sd) => { const x = at(g, sd); if (!free(x, z - 45, z + 40, g / 2, 8, 78)) return 0; slab(-E, x - g / 2, z, 12, top); slab(x + g / 2, E, z, 12, top); return x; },
    // pillars side by side, a way between each two, and one of them in the middle
    row: (z, top, g) => { const w = lerp(16, 24, q), step = w + g, n = Math.floor(H / step), X = r() * 6 - 3; let open = 0; for (const s of [-1, 1]) if (free(X + s * step / 2, z - 40, z + 34, g / 2 - 2, 8, 78)) open += s; if (!open && !free(X + step / 2, z - 40, z + 34, g / 2 - 2, 8, 78)) return 0; for (let i = -n; i <= n; i++) slab(X + i * step - w / 2, X + i * step + w / 2, z + (i % 2) * 7, w * 0.8, top * (0.8 + 0.3 * r())); return X + step / 2; },
    // a wall from one side, then one from the other
    bend: (z, top, g, sd) => { const over = lerp(3, 12, q), far = lerp(95, 68, q), w = lerp(40, 28, q), x = sd * (over + w / 2); if (z + far > long - 50 || !free(x, z - 45, z + 30, w / 2, 8, 78) || !free(-x, z + far - 40, z + far + 40, w / 2, 8, 78)) return 0; const a = sd > 0 ? [-E, over] : [-over, E], b = sd > 0 ? [-over, E] : [-E, over]; slab(...a, z, 12, top); slab(...b, z + far, 12, top); out = -x; return x; },
    // a wall with a doorway: under the beam, not over it
    door: (z, top, g, sd) => { const w = g * 1.2, x = at(w, sd), y = 46; if (!free(x, z - 45, z + 40, w / 2, 4, y)) return 0; slab(-E, x - w / 2, z, 12, top); slab(x + w / 2, E, z, 12, top); own.push(c.box({ x, z, w: w + 0.5, d: 12, h: top - y, y0: y, level: road ? 0 : flat(z), kind, tone: 1, open: 1 })); return x; },
    // straight on is shut with a red wall: whoever has his smash saves the way round
    red: (z, top, g, sd) => { const x = clamp(sd * Math.min(94, H - g / 2 - 2), was - room, was + room), w = 40; if (Math.abs(x) < g / 2 + w / 2 + 6) return 0; if (!free(x, z - 45, z + 40, g / 2 - 2, 8, 78) || !free(0, z - 30, z + 60, 18, 8, 60)) return 0; const L = sd > 0 ? [[-E, -w / 2], [w / 2, x - g / 2]] : [[x + g / 2, -w / 2], [w / 2, E]]; for (const [a, b] of L) slab(a, b, z, 12, top); own.push(c.box({ x: 0, z, w, d: 7, h: 78, y0: -14, level: road ? 0 : flat(z), open: 1, smash: 1, kind: 'break', tone: 0 })); own.push(c.box({ x: 0, z, w: w + 0.5, d: 12, h: Math.max(8, top - 64), y0: 64, level: road ? 0 : flat(z), kind, tone: 2, open: 1 })); return x; },
    // a block that goes from side to side in front of a wide way
    slide: (z, top, g, sd) => { const w = g * 2.2, x = at(w, sd * 0.4), b = 14; if (!free(x, z - 45, z + 44, w / 2, 8, 78)) return 0; slab(-E, x - w / 2, z, 12, top); slab(x + w / 2, E, z, 12, top); const y = flat(z), s = c.box({ x, z: z + 16, w: b, d: 10, h: 70, y0: 2, level: road ? 0 : y, open: 1, kind, tone: 3, mover: { kind: 'slide', x, by: w / 2 - b / 2 - 1, rate: lerp(0.9, 1.7, q), ph: r() * 6 } }); own.push(s); return x; },
  };
  const NAMES = k < 0.35 ? ['slit', 'row', 'bend'] : k < 0.65 ? ['slit', 'row', 'bend', 'door', 'red'] : ['slit', 'bend', 'door', 'red', 'slide', 'row']; let last = '', side = r() < 0.5 ? 1 : -1, placed = 0, prev = -200;
  for (let z = 105 + r() * 50; z < long - 85;) {
    if (wind && z > wind.from - 60 && z < wind.to + 60 ){ z += 40; continue; }
    const roof = lid(z), top = Math.min(roof + 6, lerp(96, 132, r())), g = lerp(50, 25, q); let x = 0, name = ''; room = 12 + (z - prev) * 0.42; for (let t = 0; t < 7 && !x; t++) { name = NAMES[Math.floor(r() * NAMES.length)]; if (name === last && t < 4 || name === 'door' && roof < 70 || name === 'red' && roof < 74) continue; side = -side; out = 0; x = KINDS[name](z, top, g, side) || 0; if (!x) name = ''; } yield;
    if (!x) { z += 22; continue; }
    ways.push([x, z]); if (out) ways.push([out, z + lerp(95, 68, q)]); last = name; placed++; was = out || x; prev = z; const lead = z - 34; if (!road && free(x, lead - 3, lead + 3, 3, 40, 56)) c.point({ x: clamp(x * 0.94, -90, 90), z: lead, y: 46 + r() * 6, on: roof < 1e8 ? 'tooth' : 'pole', lead: 1 }); // one pin that points at the way through
    z += (name === 'bend' ? lerp(95, 68, q) : 0) + lerp(300, 128, Math.min(1, k)) * lerp(1, 0.82, clamp(k - 1, 0, 1)) * (0.85 + r() * 0.3);
  }
  // what would hang inside them goes, and further on there are fewer pins, never more than 50 m without one
  for (let i = A.length - 1; i >= 0; i--) { const a = A[i]; if (own.some(s => Math.abs(a.x - s.x) < s.hx + 2.5 && Math.abs(a.z - s.z) < s.hz + 2.5 && Math.abs(a.y - s.y) < s.hy + 2.5)) { if (a.start) continue; A.splice(i, 1); } }
  const L = A.filter(a => !a.start).sort((a, b) => a.z - b.z), gone = new Set(); let kept = 0; for (let i = 0; i < L.length; i++) { const next = L[i + 1]; if (next && next.z - kept < 46 && r() < 0.42 * q) gone.add(L[i]); else kept = L[i].z; } for (let i = A.length - 1; i >= 0; i--) if (gone.has(A[i])) A.splice(i, 1);
  // whoever comes through finds a pin within reach on the far side, on the way back to the middle
  if (!road) for (const [x, z] of ways) { if (A.some(a => a.z > z + 14 && a.z < z + 62 && Math.abs(a.x - x) < 48)) continue; for (const [f, d] of [[0.72, 40], [0.5, 46], [0.9, 34], [0.6, 56]]) { const X = clamp(x * f, -76, 76); if (z + d < long - 20 && free(X, z + d - 4, z + d + 4, 4, 38, 60) && !own.some(s => Math.abs(X - s.x) < s.hx + 4 && Math.abs(z + d - s.z) < s.hz + 4)) { c.point({ x: X, z: z + d, y: 44 + r() * 8, on: lid(z + d) < 1e8 ? 'tooth' : 'pole', lead: 1 }); break; } } }
  spec.count = placed;
}
