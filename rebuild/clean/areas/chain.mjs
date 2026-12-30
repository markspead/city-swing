// What can be played, and what follows what in endless mode. A level is a row of sections; the last one holds the goal.
import { AREAS, SECTIONS } from './index.mjs'; import { TABLE } from './levels.mjs';
export const LEVELS = [...AREAS.flatMap(a => a[2]).map(id => [id]), ['proof-cave', 'proof-climb', 'proof-ridge']];
// Endless: an area for two or three sections, then another one, never the same twice in a row. The same seed gives the same way, and the further he gets the harder it is.
const near = (n, s) => { let x = (n * 374761393 + s * 668265263) | 0; x = Math.imul(x ^ x >>> 13, 1274126177); return ((x ^ x >>> 16) >>> 0) / 4294967296; }, ways = new Map();
const PART = { desert: 'canyon', dunes: 'buried' }; // what the levels call an area the endless way calls otherwise
export function CHAIN(i, seed) {
  let w = ways.get(seed); if (!w) { if (ways.size > 4) ways.clear(); ways.set(seed, w = { list: [], at: [0], area: -1, k: 0, high: 0 }); }
  const add = id => { w.list.push(id); w.at.push(w.at[w.at.length - 1] + (SECTIONS[id].long || 1000)); w.high += lift(id); };
  while (w.list.length <= i) { const r = near(++w.k, seed); let a = Math.floor(r * (AREAS.length - (w.area < 0 ? 0 : 1))); if (w.area >= 0 && a >= w.area) a++; if (!w.list.length) a = Math.floor(r * AREAS.length); const from = w.area; w.area = a;
    const far = w.at[w.list.length], k = hardAt(far), all = (TABLE[PART[AREAS[a][0]] || AREAS[a][0]] || []).map(l => l.id).filter(id => !BYHAND.includes(id)), L = k < 0.2 ? [...AREAS[a][2]] : [...new Set([...AREAS[a][2], ...all.slice(0, Math.ceil(3 + 12 * Math.min(1, k)))])], n = 2 + (near(w.k, seed + 7) > 0.5 ? 1 : 0); // first the plain places, later the harder ones of the same area too
    const rides = RIDE[AREAS[a][0]], ride = far > 1000 && (Array.isArray(rides) ? rides[Math.floor(near(w.k, seed + 19) * rides.length)] : rides), whole = ride && near(w.k, seed + 11) < 0.6; // an area that has a hand-laid level is that level more often than not, from end to end
    // between two areas it goes up the inside of a mountain or down a waterfall: back up when he has come far down, down when he is high. Out of the ice always up
    const last = w.list[w.list.length - 1]; if (from >= 0 && far > 1000 && near(w.k, seed + 13) < 0.6) { const up = AREAS[from][0] === 'ice' || w.high < -150 || w.high < 150 && near(w.k, seed + 17) < 0.5, id = up ? 'horn-climb' : 'narrows-fall', like = up ? 'horn-ride' : 'narrows-ride'; if (last !== like && !(whole && ride === like)) add(id); }
    if (whole) { add(ride); continue; }
    for (let j = 0; j < n && L.length; j++) add(L.splice(Math.floor(near(w.k * 10 + j, seed + 3) * L.length), 1)[0]); }
  return w.list[i];
}
const BYHAND = ['horn', 'narrows', 'freezer', 'idol', 'sinkhole', 'castoff', 'daylight', 'clockwork', 'timber', 'razorback', 'station', 'canopy', 'glacier', 'biglift', 'terraces', 'maelstrom', 'viaduct', 'highstreet'], RIDE = { city: ['timber-ride', 'highstreet-ride'], mountains: ['horn-ride', 'station-ride'], desert: ['narrows-ride', 'razorback-ride'], ice: ['freezer-ride', 'glacier-ride'], jungle: ['idol-ride', 'canopy-ride'], dunes: ['sinkhole-ride', 'terraces-ride'], shipyard: ['castoff-ride', 'biglift-ride'], atlantis: ['daylight-ride', 'maelstrom-ride'], steam: ['clockwork-ride', 'viaduct-ride'] }; // laid by hand as one ride from start to gate, and how endless mode calls them (rides.mjs)
const lift = id => { const s = SECTIONS[id], H = s.height, y = s.heights; return H ? (s.exit ?? H[H.length - 1]) - H[0] : y ? y[y.length - 1][1] - y[0][1] : 0; };
// how hard it is after so many metres: nothing on the first 500, all of it at 5 km, and a little more after that
export const hardAt = z => { const u = Math.max(0, z - 500); return u < 4500 ? (u / 4500) ** 0.8 : 1 + 0.35 * (1 - Math.exp(-(u - 4500) / 6000)); };
export function ENDLESS(i, seed) { const id = CHAIN(i, seed), k = hardAt(ways.get(seed).at[i] + (i ? 250 : 0)), s = SECTIONS[id]; return k > 0.02 && !s.ride ? { ...s, id, hard: k } : s; }
// What lies past the goal of a level: the same place once more, only to look at. Nothing there can be grabbed or picked up, so the last metres before the goal fly as they always did.
export const beyond = id => { const s = SECTIONS[id], b = s.past ? SECTIONS[s.past] : s.area === 'city' ? SECTIONS.rooftops : SECTIONS[id.split('-')[0]] || s; return { ...b, goal: null, start: null, rush: null, leaning: [], bare: true }; };
