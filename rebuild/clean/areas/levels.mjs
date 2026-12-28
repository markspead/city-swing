// The levels, by the interface's areas: fifteen places in each, three rows of five. An empty place is a level that isn't built yet.
import { AREAS } from './index.mjs'; import { MEDALS } from './medals.mjs';
export const OURS = ['city', 'canyon', 'mountains', 'jungle', 'ice', 'shipyard', 'buried', 'atlantis', 'steam'];
const FROM = { canyon: 'desert', buried: 'dunes' }, row = { city: [0, 1, 5, 6, 10, 11] };
export const TABLE = {}; for (const id of OURS) { const L = TABLE[id] = Array(15).fill(null), a = AREAS.find(q => q[0] === (FROM[id] || id)); a[2].forEach((s, i) => { L[(row[id] || [0, 5, 10])[i]] = { id: s, list: [s], skill: 'dash' }; }); }
export const level = (area, i) => (TABLE[area] || [])[i] || null;
export const medals = (area, i) => { const l = level(area, i); return l && MEDALS[l.id] || [15, 20, 25]; };
// from this place on, the next one that is built
export function nextBuilt(area, i) { let a = area, l = i; for (let n = 0; n < 135; n++) { if (level(OURS[a], l)) return { area: a, level: l }; if (++l > 14) { l = 0; a = (a + 1) % OURS.length; } } return { area: 0, level: 0 }; }
