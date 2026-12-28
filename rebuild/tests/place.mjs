// Walks a section and checks three things. Fails when one isn't right.
//   width    free width from wall to wall at flying height is 160 m or more everywhere, joins included
//   through  flown at 140 m/s at every wall, roof and moving piece, nothing lets him through
//   late     a player who only knows what the camera has shown him, plus 0.3 s, at 100 m/s (at 140 where the power-up may be on), can go round everything
//   node rebuild/tests/place.mjs district [cliff ...]   [only=width|through|late]  [then=<section that follows>]
import { createWorld } from '../clean/world/world.mjs'; import { SECTIONS } from '../clean/areas/index.mjs'; import { width, through, late, tell } from './checks.mjs';
const A = process.argv.slice(2), opt = k => (A.find(a => a.startsWith(k + '=')) || '').slice(k.length + 1), only = opt('only'); let ids = A.filter(a => !a.includes('=')); if (!ids.length) ids = Object.keys(SECTIONS); let failed = 0;
for (const id of ids) {
  const W = createWorld({ next: i => i === 0 ? SECTIONS[id] : i === 1 ? SECTIONS[opt('then') || id] : null, seed: 1 }), sec = W.secs[0], out = [];
  if (!only || only === 'width') { const w = width(W); if (w.bad) failed++; out.push('width ' + (w.bad ? 'NOT GOOD' : 'good') + ', least ' + w.least.toFixed(0) + ' m at ' + w.where); }
  if (!only || only === 'late') { const R = late(W, sec.long, 100), Q = sec.rush ? late(W, sec.long, 140, sec.rush.z) : []; if (R.length + Q.length) failed++; out.push('late ' + (R.length + Q.length ? 'NOT GOOD: ' + tell(R) + (Q.length ? '; at 140: ' + tell(Q) : '') : 'good')); }
  if (!only || only === 'through') { const t = through(W); if (t.through) failed++; out.push('through ' + (t.through ? 'NOT GOOD: ' + t.through + ' of ' + t.shots + ', first ' + t.first : 'good, ' + t.shots + ' shots')); }
  console.log(id.padEnd(16), out.join('   '));
}
process.exit(failed ? 1 : 0);
