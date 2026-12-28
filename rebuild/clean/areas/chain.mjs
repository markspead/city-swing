// What can be played, and what follows what in endless mode. A level is a row of sections; the last one holds the goal.
import { AREAS, SECTIONS } from './index.mjs';
export const LEVELS = [...AREAS.flatMap(a => a[2]).map(id => [id]), ['proof-cave', 'proof-climb', 'proof-ridge']];
// Endless: an area for two or three sections, then another one, never the same twice in a row. The same seed gives the same way.
const near = (n, s) => { let x = (n * 374761393 + s * 668265263) | 0; x = Math.imul(x ^ x >>> 13, 1274126177); return ((x ^ x >>> 16) >>> 0) / 4294967296; }, ways = new Map();
export function CHAIN(i, seed) {
  let w = ways.get(seed); if (!w) { if (ways.size > 4) ways.clear(); ways.set(seed, w = { list: [], area: -1, k: 0 }); }
  while (w.list.length <= i) { const r = near(++w.k, seed); let a = Math.floor(r * (AREAS.length - (w.area < 0 ? 0 : 1))); if (w.area >= 0 && a >= w.area) a++; if (!w.list.length) a = Math.floor(r * AREAS.length); w.area = a; const L = [...AREAS[a][2]], n = 2 + (near(w.k, seed + 7) > 0.5 ? 1 : 0); for (let j = 0; j < n && L.length; j++) w.list.push(L.splice(Math.floor(near(w.k * 10 + j, seed + 3) * L.length), 1)[0]); }
  return w.list[i];
}
// What lies past the goal of a level: the same place once more, only to look at. Nothing there can be grabbed or picked up, so the last metres before the goal fly as they always did.
export const beyond = id => { const s = SECTIONS[id], b = s.area === 'city' ? SECTIONS.rooftops : SECTIONS[id.split('-')[0]] || s; return { ...b, goal: null, start: null, rush: null, leaning: [], bare: true }; };
