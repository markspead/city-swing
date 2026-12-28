// The levels as the game asks for them, by the interface's areas: fifteen in each, three rows of five.
import { SECTIONS } from './index.mjs'; import { ROWS } from './level-data.mjs'; import { MEDALS } from './medals.mjs';
export const OURS = Object.keys(ROWS);
export const TABLE = {}; for (const id of OURS) TABLE[id] = ROWS[id].map(l => { const s = typeof l === 'string' ? l : l[0] + '-' + l[1]; return { id: s, list: [s], skill: SECTIONS[s].skill || 'dash' }; });
export const level = (area, i) => (TABLE[area] || [])[i] || null;
export const medals = (area, i) => { const l = level(area, i); return l && MEDALS[l.id] || [15, 20, 25]; };
// from this one on, the next one that is built
export function nextBuilt(area, i) { let a = area, l = i; for (let n = 0; n < 135; n++) { if (level(OURS[a], l)) return { area: a, level: l }; if (++l > 14) { l = 0; a = (a + 1) % OURS.length; } } return { area: 0, level: 0 }; }
