// The hands of a test player on the clean game, in Node or inside the page. The players come from the frozen game: they count heights from the land under a place, so that is how it is shown to them.
const GRAVITY = { up: 36, down: 48 };
export function hands(W, m, pilot, climber, o = {}) {
  const P = m.P, seen = new Map();
  const see = (k, y, z, src) => { let r = seen.get(src); if (!r) { r = Object.create(src); Object.defineProperty(r, 'y', { get: () => src.y - W.base(src.lz ?? src.z) }); seen.set(src, r); } return r; };
  const p = { get x() { return P.p.x; }, get y() { return P.p.y - W.base(P.p.z); }, get z() { return P.p.z; } }, v = { get x() { return P.v.x; }, get y() { return P.v.y - (W.roads ? 0 : W.fall(P.p.z) * P.v.z); }, get z() { return P.v.z; } };
  const Pv = new Proxy(P, { get: (t, k) => k === 'p' ? p : k === 'v' ? v : t[k], set: (t, k, x) => { t[k] = x; return true; } });
  const near = (L, a, b) => { const r = []; for (const s of L) { if (s.z - (s.hz || 0) > P.p.z + b) break; if (s.z + (s.hz || 0) > P.p.z - a) r.push(see(0, 0, 0, s)); } return r; };
  let stamp = -1, S = [], A = [], frames = 0; const I = { jx: 0, jy: 0, grab: false, skill: false, skillPress: false, skillRelease: false, side: 0 };
  const fresh = () => { if (stamp !== frames) { stamp = frames; S = near(W.solids, 40, 420); A = near(W.anchors, 10, 420); } };
  const abs = W.wind || o.climb, c = { get P() { return o.climb ? P : Pv; }, inp: I, get solids() { fresh(); return o.climb ? W.solids : S; }, get anchors() { fresh(); return o.climb ? W.anchors : A; }, chunks: [{ hw: 88 }], get fallers() { return W.leaning.map(f => ({ ...f, y0: f.y0 - W.base(f.z) })); }, SK: m.SK, get DST() { return W.goal && { zGoal: W.goal.z, xGoal: W.goal.x }; }, GV: { up: GRAVITY.up, down: GRAVITY.down }, WR: m.WR, GR: m.GR, get WD() { return { t: m.WD.t, rings: W.rings }; }, get mode() { return m.mode; }, windAt: (z, q) => W.wind ? W.wind.at(z, q) : Object.assign(q, { x: P.p.x, y: P.p.y }) };
  const mind = (o.climb ? climber : pilot)(c, o.level || 'good', o.climb ? o.k || 1 : o.like || '', o.k || 1);
  // in a section with wind in it the climber takes over, everywhere else the pilot does
  const other = o.climb ? null : climber({ ...c, get P() { return P; }, get solids() { return W.solids; }, get anchors() { return W.anchors; }, get mode() { return m.mode; }, get WD() { return { t: m.WD.t, rings: W.rings }; }, WR: m.WR, GR: m.GR, inp: I }, o.level || 'good', o.k || 1);
  return { I, step(dt) { frames++; if (other && W.wind && P.p.z > W.wind.from - 60 && P.p.z < W.wind.to - 40) other.step(dt); else mind.step(dt); if (o.watch) o.watch(I); const press = I.skillPress, r = { x: I.jx, y: I.jy, grab: I.grab, skill: I.skill || press, press, let: I.skillRelease, side: I.side }; I.skillPress = I.skillRelease = false; I.side = 0; return r; } };
}
