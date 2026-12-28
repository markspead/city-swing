// The clean game, flown by the test players of the frozen one. They count heights from the land under a place, so that is how it is shown to them.
import { createRequire } from 'node:module'; import { createWorld } from '../clean/world/world.mjs'; import { createMovement } from '../clean/movement/index.mjs'; import { hands } from './hands.mjs'; import { SECTIONS } from '../clean/areas/index.mjs';
const need = createRequire(import.meta.url), pilot = need('./pilot.cjs'), climber = need('./climber.cjs');
export const chain = (ids, loop) => i => SECTIONS[loop ? ids[i % ids.length] : ids[i]] || null;
export function game(next, o = {}) {
  const W = createWorld({ next, seed: o.seed || 1, endless: o.endless, listen: o.world }), log = [], end = { t: 0 }, G = createMovement(W, { skill: o.skill || 'dash', hard: o.hard, listen: (w, ...a) => { if (w === 'finish') end.t = a[0]; if (w === 'hit') log.push(['hit', Math.round(m.P.p.z), Math.round(m.P.p.x), m.SK.lastHit]); if (o.say) o.say(w, ...a); } }), m = G.m, P = m.P;
  const H = hands(W, m, pilot, climber, o);
  return { W, G, m, P, log, I: H.I, end, step(dt) { G.frame(dt, H.step(dt)); W.step(m.dt || 0, P.p.z, P.v.z); } };
}
export function run(ids, o = {}) { const g = game(typeof ids === 'function' ? ids : chain(ids, o.loop), o), dt = 1 / 60; let t = 0, stuck = 0, far = 0, sum = 0, n = 0; while (t < (o.time || 90)) { g.step(dt); t += dt; const m = g.m; if (m.mode === 'play') { sum += m.P.v.len(); n++; if (m.P.p.z > far + 1) { far = m.P.p.z; stuck = 0; } else if ((stuck += dt) > 6) break; } if (o.until && o.until(g)) break; if (m.mode === 'dying' || m.mode === 'clearing') break; } const m = g.m; return { done: m.mode === 'clearing' || !!(o.until && o.until(g)), time: g.end.t || m.P.time, z: Math.round(m.P.p.z), x: Math.round(m.P.p.x), why: m.mode === 'dying' ? m.why : m.mode === 'clearing' ? '' : 'STUCK', hits: m.P.hits, speed: sum / Math.max(1, n), log: g.log, g }; }
