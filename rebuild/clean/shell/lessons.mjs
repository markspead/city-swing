// Watches one lesson: was the move made? It only looks, it never moves him. The words and the streets are in areas/lessons.mjs.
import { LESSONS, PARTS } from '../areas/lessons.mjs';
export const FIRST = PARTS.map((_, i) => LESSONS.findIndex(l => l.part === i)), lessonAt = n => LESSONS[n];
export function createLesson(n) {
  const l = LESSONS[n], d = l.done, mine = LESSONS.filter(q => q.part === l.part), need = d.n || (d.left ? 2 : 1), was = { wall: false, roof: false, snow: false, z: 0 }; let have = 0, used = -9, left = 0, right = 0, dive = 0, glide = 0, t = 0, low = 0;
  const L = { l, n, of: mine.length, i: mine.indexOf(l) + 1, part: PARTS[l.part], done: false, next: LESSONS[n + 1] && LESSONS[n + 1].part === l.part ? n + 1 : -1, get have() { return Math.min(have, need); }, need,
    words: (pc, invert, keys) => !pc ? l.phone : keys ? l.keys || l.pc.map(w => w.replace(/left click/i, 'Space').replace(/right click/i, 'K')) : !invert && l.pcTurned || l.pc, // with keys alone, Space is the click and K the other one
    heard(say, a, m) {
      if (L.done) return; const s = say === 'skill' ? 'skill' : say === 'jump' ? was.wall ? 'wallKick' : was.roof ? 'roofJump' : was.snow ? 'skiJump' : 'jump' : say;
      if (say === 'hit') { used = -9; return; } if (say === 'sideDash') { if (a < 0) left = 1; else right = 1; if (d.left) have = left + right; } if (say === 'slammed' && d.deep && a >= d.deep) have++;
      if (s === d.say || say === 'skill' && a === d.say) { used = t; have = Math.min(have + 1, d.past ? Math.max(1, need) : 99); } },
    step(dt, m, inp) { // after every picture's worth of the run
      const P = m.P, z = P.p.z - m.W.at(P.p.z).z0, past = d.past && d.past.some(q => was.z <= q + 12 && z > q + 12 && z - was.z < 40); t += dt; if (P.rope === null && inp.y > 0.5 && P.v.y < 0) dive += dt; if (P.glide && P.skill === 'glide') glide += dt;
      if (past) { if (d.dive && dive >= d.dive || d.glide && glide >= d.glide) have = need; dive = glide = 0; }
      if (!L.done && have >= need && (!d.past || d.dive || d.glide || past && t - used < 6)) L.done = true; Object.assign(was, { wall: !!m.WR.side, roof: m.GR.on || m.RP.coy > 0 && !m.WR.side, snow: m.SN.on, z });
      if (l.charged && !L.done && !m.SK.ready && !(m.SK.through > 0)) low += dt; else low = 0; if (low > 1) m.give({ charged: true }); // here the smash is always charged again
      const cost = m.costs(P.skill); if (P.meter < cost && t - used > 1 && !P.glide) m.give({ power: 100 }); }, // and the bar is never what stops him
  };
  return L;
}
