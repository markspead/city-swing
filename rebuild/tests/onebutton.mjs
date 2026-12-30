// Can a place be finished with nothing but Grab? Three thumbs that never steer: let go early, let go late, tap; and twenty more rhythms, since three let ten of fifteen levels through (Dec 30). A redesigned place must stop all three.
//   node rebuild/tests/onebutton.mjs [ids]        without ids: the redesigned places (they fail the check when one gets through) and then how all the others stand
import { SECTIONS } from '../clean/areas/index.mjs'; import { TABLE } from '../clean/areas/levels.mjs'; import { createWorld } from '../clean/world/world.mjs'; import { createMovement } from '../clean/movement/index.mjs';
export const DONE = ['horn', 'narrows', 'freezer', 'idol', 'sinkhole', 'castoff', 'daylight', 'clockwork', 'timber', 'razorback', 'station', 'canopy', 'glacier', 'biglift', 'terraces', 'maelstrom', 'viaduct', 'highstreet']; // the places that were laid by hand and have to pass
// way: early, late, tap, or [how far behind the pin he lets go, how long until he holds again]
export const RHYTHMS = [5, 9, 12, 14, 18].flatMap(at => [0.05, 0.08, 0.15, 0.25].map(wait => [at, wait]));
export function grabOnly(id, way, max = 60) { const [at, wait] = Array.isArray(way) ? way : [way === 'late' ? 14 : 9, way === 'tap' ? 0.25 : 0.08];
  const W = createWorld({ seed: 1, next: i => i ? null : SECTIONS[id], listen() {} }), G = createMovement(W, { skill: SECTIONS[id].skill || 'dash', chance: () => 0.5, listen() {}, wait: 0 }), m = G.m, P = m.P, from = P.p.z; let t = 0, off = 0, far = 0, still = 0;
  while (t < max && m.mode !== 'dying' && m.mode !== 'clearing') { const r = P.rope; let grab = true; if (r) { if (P.p.z > r.pz + at && P.v.y > 0) grab = false; } else if (off < wait) grab = false; off = r ? 0 : off + 1 / 60; G.frame(1 / 60, { x: 0, y: 0, grab, skill: false, side: 0 }); W.step(m.dt || 0, P.p.z, P.v.z); t += 1 / 60; if (P.p.z > far + 1) { far = P.p.z; still = 0; } else if ((still += 1 / 60) > 6) return { done: false, z: Math.round(P.p.z - from), why: 'STUCK' }; }
  return { done: m.mode === 'clearing', z: Math.round(P.p.z - from), time: P.time, hits: P.hits, why: m.why };
}
if (process.argv[1] && process.argv[1].endsWith('onebutton.mjs')) {
  const ask = process.argv.slice(2), all = Object.values(TABLE).flat().filter(Boolean).map(l => l.id), say = id => { const R = ['early', 'late', 'tap'].map(w => grabOnly(id, w)), n = R.filter(r => r.done).length; return [n, id.padEnd(16) + R.map(r => r.done ? 'DONE ' + r.time.toFixed(1) : r.z + ' m ' + r.why).join(' | ')]; };
  let bad = 0; for (const id of ask.length ? ask : DONE) { const [n, line] = say(id), more = RHYTHMS.filter(r => grabOnly(id, r).done); if (n || more.length) bad++; console.log(n || more.length ? 'BAD ' : 'good', line, more.length ? '| and in ' + more.length + ' of ' + RHYTHMS.length + ' other rhythms: ' + more.map(r => r.join(' m, ') + ' s').join('; ') : ''); }
  if (!ask.length) { const L = all.filter(id => !DONE.includes(id)).map(id => [id, say(id)[0]]).filter(q => q[1]); console.log('still to be redesigned, and finished by Grab alone: ' + L.length + ' of ' + (all.length - DONE.length) + '\n  ' + L.map(q => q[0]).join(' ')); }
  console.log(bad ? 'BAD, ' + bad : 'good'); process.exit(bad ? 1 : 0);
}
