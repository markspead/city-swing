import { SECTIONS } from '../clean/areas/index.mjs'; import { run } from './player.mjs'; import fixes from '../clean/areas/district-fixes.mjs';
const [, , off, level, a, b] = process.argv; const P = SECTIONS.district.pieces[0].at; const orig = JSON.parse(process.env.ORIG || '{}');
if (off !== 'all') for (const [i] of fixes) if (off === 'none' || off.split(',').includes(String(i))) Object.assign(P[i], orig[i]);
let ok = 0, T = [], st = []; for (let k = +a; k <= +b; k++) { const r = run(['district'], { level, k }); if (r.done) { ok++; T.push(r.time); } else st.push(r.z); } T.sort((x, y) => x - y); console.log(off.padEnd(6), level, ok + '/' + (b - a + 1), (T[T.length >> 1] || 0).toFixed(2), st.sort((x, y) => x - y).join(' '));
