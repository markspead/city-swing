// What the two checks on places read: a section as plain data, in true space (metres, y up), or one place of the frozen game.
//   section = { name, length, line, boxes, ground }
//   line    points [x, y, z] along the guide line, evenly spaced, or a function (metres along) => [x, y, z]
//   boxes   { x, y, z, hx, hy, hz } centre and half sizes, turned by  yaw  (radians round y) or  q  ([x, y, z, w]); goal: true is never a mistake to hit; name is only for the report
//   ground  (x, z) => height, or left out for flat ground at the height of the line
// A file is an .mjs with that as its default export (or a function that returns it), or a .json. Pieces he bounces on or flies through stay out of boxes.
import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
export async function openSection(arg) {
  let d; if (arg.startsWith('built:')) d = (await import('./built.mjs')).built(arg.slice(6)); else if (arg.startsWith('frozen:')) d = await frozen(arg.slice(7)); else if (arg.endsWith('.json')) d = JSON.parse(fs.readFileSync(arg, 'utf8')); else { d = (await import(pathToFileURL(path.resolve(arg)))).default; if (typeof d === 'function') d = await d(); }
  return prepare(d, arg);
}
async function frozen(id) { // one place of the frozen game, laid out straight, with its real heights
  const { loadGame } = await import('./page.mjs'), c = loadGame(path.join(here, '../reference/game.html'), ''), k = c.PROTOS.findIndex(p => p.id === id); if (k < 0) throw Error('places: ' + c.PROTOS.map(p => p.id).join(', '));
  c.setFeel('new'); c.setProto(k, true); c.startStreet(); const Y = z => c.pathAt(z, {}).y, end = c.DST && c.DST.zGoal || c.PROTOS[k].len || Math.max(...c.solids.map(s => s.z));
  return { name: id, length: Math.floor(end), line: s => [0, Y(s), s], ground: (x, z) => Y(z), boxes: c.solids.filter(s => !s.boing).map(s => ({ x: s.x, y: s.y + Y(s.z), z: s.z, hx: s.hx, hy: s.hy, hz: s.hz, goal: !!s.goal })) };
}
export function prepare(d, name = '') {
  const L = Math.floor(d.length), P = new Float64Array((L + 402) * 3), at = typeof d.line === 'function' ? d.line : s => { const p = d.line, k = s / d.length * (p.length - 1), i = Math.max(0, Math.min(p.length - 2, Math.floor(k))), f = k - i; return p[i].map((v, q) => v + (p[i + 1][q] - v) * f); };
  if (!(L > 0) || !d.boxes) throw Error('a section needs length, line and boxes: ' + name);
  for (let s = 0; s < L + 402; s++) { const a = s <= L ? at(s) : null; for (let q = 0; q < 3; q++) P[s * 3 + q] = a ? a[q] : 2 * P[(s - 1) * 3 + q] - P[(s - 2) * 3 + q]; } // past the end it runs on straight
  const S = L + 400, side = new Float64Array((S + 1) * 2); for (let s = 0; s <= S; s++) { const a = Math.max(0, s - 2) * 3, b = Math.min(S, s + 2) * 3, x = P[b] - P[a], z = P[b + 2] - P[a + 2], n = Math.hypot(x, z) || 1; side[s * 2] = z / n; side[s * 2 + 1] = -x / n; }
  // metres along, metres to his left, height -> true place
  const place = (s, x, y, o) => { const c = Math.max(0, Math.min(S - 1, s)), i = Math.floor(c), f = c - i, k = s - c, a = i * 3, b = a + 3, sx = side[i * 2] + (side[i * 2 + 2] - side[i * 2]) * f, sz = side[i * 2 + 1] + (side[i * 2 + 3] - side[i * 2 + 1]) * f; o[0] = P[a] + (P[b] - P[a]) * f + sx * x - sz * k; o[1] = y; o[2] = P[a + 2] + (P[b + 2] - P[a + 2]) * f + sz * x + sx * k; return o; };
  const height = s => { const c = Math.max(0, Math.min(S - 1, s)), i = Math.floor(c); return P[i * 3 + 1] + (P[i * 3 + 4] - P[i * 3 + 1]) * (c - i); }, t = [0, 0, 0], ground = d.ground ? (s, x) => { place(s, x, 0, t); return d.ground(t[0], t[2]); } : s => height(s);
  const along = (x, z) => { let m = 1e18, r = 0; for (let s = 0; s <= S; s += 8) { const q = (P[s * 3] - x) ** 2 + (P[s * 3 + 2] - z) ** 2; if (q < m) { m = q; r = s; } } const a = Math.max(0, r - 8), b = Math.min(S, r + 8); for (let s = a; s <= b; s++) { const q = (P[s * 3] - x) ** 2 + (P[s * 3 + 2] - z) ** 2; if (q < m) { m = q; r = s; } } return [(r + (x - P[r * 3]) * -side[r * 2 + 1] + (z - P[r * 3 + 2]) * side[r * 2]), (x - P[r * 3]) * side[r * 2] + (z - P[r * 3 + 2]) * side[r * 2 + 1]]; };
  const boxes = d.boxes.map((b, i) => { let [x, y, z, w] = b.q || [0, Math.sin((b.yaw || 0) / 2), 0, Math.cos((b.yaw || 0) / 2)]; const R = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]; // the box's own three directions
    const o = { i, c: [b.x, b.y, b.z], h: [b.hx, b.hy, b.hz], R, goal: !!b.goal, name: b.name || '', from: 1e9, to: -1e9, left: -1e9, right: 1e9, top: -1e9, foot: 1e9 }; for (let k = 0; k < 8; k++) { const e = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1], v = [0, 1, 2].map(q => o.c[q] + e[0] * b.hx * R[q] + e[1] * b.hy * R[3 + q] + e[2] * b.hz * R[6 + q]), [s, l] = along(v[0], v[2]); o.from = Math.min(o.from, s); o.to = Math.max(o.to, s); o.left = Math.max(o.left, l); o.right = Math.min(o.right, l); o.top = Math.max(o.top, v[1]); o.foot = Math.min(o.foot, v[1]); } return o; });
  const lists = (step, back, on) => { const B = []; for (let s = 0; s <= S; s += step) B.push(boxes.filter(b => b.to > s - back && b.from < s + step + on).sort((a, b) => a.from - b.from)); return s => B[Math.max(0, Math.min(B.length - 1, Math.floor(s / step)))]; };
  return { name: d.name || name, length: L, boxes, place, height, ground, lists };
}
export function inside(b, p, r) { const x = p[0] - b.c[0], y = p[1] - b.c[1], z = p[2] - b.c[2], R = b.R, h = b.h; return Math.abs(x * R[3] + y * R[4] + z * R[5]) < h[1] + r && Math.abs(x * R[0] + y * R[1] + z * R[2]) < h[0] + r && Math.abs(x * R[6] + y * R[7] + z * R[8]) < h[2] + r; }
export function blocks(b, a, e) { // is the box between a and e
  let t0 = 0, t1 = 1; for (let q = 0; q < 3; q++) { const R = b.R, k = q * 3, o = (a[0] - b.c[0]) * R[k] + (a[1] - b.c[1]) * R[k + 1] + (a[2] - b.c[2]) * R[k + 2], d = (e[0] - a[0]) * R[k] + (e[1] - a[1]) * R[k + 1] + (e[2] - a[2]) * R[k + 2], h = b.h[q]; if (Math.abs(d) < 1e-9) { if (Math.abs(o) > h) return false; continue; } let u = (-h - o) / d, v = (h - o) / d; if (u > v) [u, v] = [v, u]; if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 > t1) return false; } return t0 > 0;
}
