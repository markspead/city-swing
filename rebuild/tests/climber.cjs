/* A test player for the wind cliff: ropes and walls to reach a ring, then steers to stay inside the current. good or beginner, with human delay and noise. */
module.exports = function (c, level = 'good', k = 0) {
  const P = c.P, I = c.inp, W = c.WD, K = { good: { d: .16, n: .12, ang: 5, kick: .05 }, beginner: { d: .3, n: .3, ang: 14, kick: .15 } }[level], cl = (v, a, b) => Math.max(a, Math.min(b, v));
  let s = k * 7919 + 17; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73, a = {}, q = [];
  let f = 0, was = null, aim = 45, jx = 0, jy = 0, nx = 0, ny = 0, kickAt = .54, wasW = 0;
  return { step() { // once a picture, at 60 a second
    I.skill = I.skillPress = false; let wx = 0, wy = 0, gr = false;
    if (c.mode === 'play') {
      if (f % 9 === 0) { nx = g() * K.n; ny = g() * K.n; }
      if (W.t > 0) { const la = .42, t = c.windAt(P.p.z + P.v.z * la, a); wx = -((t.x - P.p.x) / la - P.v.x) / 11; wy = -((t.y - P.p.y) / la - P.v.y) / 11; }
      else if (P.rope) { if (P.rope !== was) { was = P.rope; aim = 43 + g() * K.ang; } gr = true; const an = Math.atan2(P.v.y, P.v.z) * 57.3; if (P.v.y > 0 && (an > aim || P.p.z > P.rope.pz + P.ropeL * .62) || P.p.z > P.rope.pz + 4 && P.v.y < 0 || P.swingT > 2.6) gr = false; }
      else if (c.WR.side) { if (!wasW) kickAt = .54 + g() * K.kick; wasW = 1; wy = 1; gr = c.WR.tired > kickAt; }
      else { was = null; wasW = 0; const r = W.rings.find(r => !r.hit && r.z > P.p.z + 4 && r.z < P.p.z + 95 && Math.abs(r.y - P.p.y - P.v.y * .5) < 45), A = c.anchors.find(q => q.z > P.p.z + 14 && q.y > P.p.y + 5 && q.z < P.p.z + 110) || { x: 5 }; wx = -(((r && r.z - P.p.z < 70 ? r.x : A.x) - P.p.x) / .7 - P.v.x) / 12; gr = c.GR.on ? f % 20 < 3 || !!P.target : !!P.target && (P.v.y < 4 || r && r.y > P.p.y + 10);
        if (r) { const T = (r.z - P.p.z) / Math.max(P.v.z, 10), yy = P.p.y + P.v.y * T - 20 * T * T; if (T < 1.3 && Math.abs(yy - r.y) < 11 && Math.abs(r.x - P.p.x - P.v.x * T) < 16) gr = false; } }
      if (Math.abs(wx) < .12) wx = 0; if (Math.abs(wy) < .12) wy = 0;
    }
    q.push([cl(wx + (wx ? nx : 0), -1, 1), cl(wy + (wy ? ny : 0), -1, 1), gr]); const d = q.length > K.d * 60 ? q.shift() : [0, 0, false]; jx += (d[0] - jx) * .35; jy += (d[1] - jy) * .35; I.jx = Math.abs(jx) < .1 ? 0 : jx; I.jy = Math.abs(jy) < .1 ? 0 : jy; I.grab = P.rope || c.WR.side ? gr : d[2]; f++;
  } };
};
