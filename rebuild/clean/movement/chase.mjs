// What comes down the mountain behind him. Only where a section says so. It follows him at a distance it likes: whoever keeps his speed stays ahead, whoever gets slow or hits something has it on his heels.
// And the look back: once, when it breaks loose, everything slows down for a moment and the camera turns round to it. Nothing stands in his way there.
import { clamp } from './math.mjs'; import { CHASE } from './settings.mjs';
export function chase(m, start) {
  const { P, W } = m, AV = m.AV = { on: false, z: 0, v: 0, t: 0, sec: null, lead: 1e9 }, LB = m.LB = { t: 0, z: 0, of: CHASE.look }, done = new Set();
  m.lookBack = (z, up = 13) => { if (start.look === false) return; LB.up = up; LB.t = CHASE.look; LB.z = z; m.say('lookBack'); };
  m.lookedBack = rdt => { LB.t -= rdt; if (LB.t <= 0) { LB.t = 0; return 1; } const a = clamp((CHASE.look - LB.t) / 0.18, 0, 1), b = clamp(LB.t / 0.3, 0, 1); return 1 - (1 - CHASE.slow) * Math.min(a, b); };
  m.chaseStep = dt => {
    const s = AV.on ? AV.sec : W.at ? W.at(P.p.z) : null, c = s && s.chase, T = s && s.topples && s.topples[0]; if (T && T.solo && T.on && !T.seen && T.tilt[0] > T.solo) { T.seen = true; m.lookBack(s.z0 + T.at[0].z, 15); } if (!c) return; const p = P.p;
    if (!AV.on) { if (done.has(s.id) || p.z < s.z0 + c.from || p.z > s.z0 + c.to - 200) return; done.add(s.id); AV.on = true; AV.sec = s; AV.z = s.z0 + c.front; AV.v = CHASE.v; AV.t = 0; m.say('avalanche'); if (done.size === 1) m.lookBack(AV.z); }
    AV.t += dt; const gap = p.z - AV.z, want = clamp(CHASE.v + (gap - CHASE.lead) * CHASE.k, CHASE.least, CHASE.most); AV.v += (want - AV.v) * (1 - Math.exp(-2.5 * dt)); AV.z += AV.v * dt; AV.lead = p.z - AV.z;
    if (AV.lead < CHASE.deadly && AV.z < s.z0 + c.to && p.y < s.y0 + c.line(p.z - s.z0) + CHASE.high) { m.die('BURIED'); return; }
    if (AV.z > s.z0 + c.to) { AV.on = false; AV.lead = 1e9; m.say('avalancheGone'); } // it goes over the edge
  };
}
