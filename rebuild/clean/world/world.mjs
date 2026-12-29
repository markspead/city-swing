// The world he is in: two or three sections in one real space, the next one built a little every frame, the one behind taken away.
// The movement counts along the guide line: z metres on, x metres to the left of it, y up. Around him those axes are straight, and they turn with the guide line as he goes, so
// everything he touches, grabs or sees is exactly where it is drawn. Nothing is bent.
// One city is the exception. The open district is frozen to the last digit, because recorded runs are raced through it, so a section marked `road` keeps the frozen game's own way of
// counting: heights from the road, straight axes. What is drawn is the same true place either way. The change from one way to the other happens where two sections join.
import { build } from './section.mjs'; import { between, clamp } from './guide.mjs';
export function createWorld(o) { // o: next(i) gives the data of section i (or null), seed, listen
  const secs = [], S = [], A = [], picks = [], fast = [], lean = [], rings = [], listen = o.listen || (() => {}), AHEAD = 5 * 140, KEEP = 60, F = { z: 0, X: 0, Z: 0, h: 0, c: 1, s: 0 };
  let count = 0, making = null, over = false, t = 0;
  const at = z => { for (let i = secs.length - 1; i > 0; i--) if (secs[i].z0 <= z) return secs[i]; return secs[0]; };
  const line = (z, q) => { const s = at(z), u = z - s.z0, x = between(s.g.x, u), w = between(s.g.z, u), c = Math.cos(s.h), n = Math.sin(s.h), b = u < 0 ? u : u > s.long ? u - s.long : 0; q.h = s.h + between(s.g.h, u); q.X = s.X + x * c + w * n + Math.sin(q.h) * b; q.Z = s.Z - x * n + w * c + Math.cos(q.h) * b; return q; };
  const L0 = {}, L1 = {}, sideways = (q, x) => { q.X += Math.cos(q.h) * x; q.Z -= Math.sin(q.h) * x; return q; };
  const inFrame = (X, Z, q) => { const a = X - F.X, b = Z - F.Z; q.x = a * F.c - b * F.s; q.z = F.z + a * F.s + b * F.c; return q; };
  function join(b) { // set it down where the last one ends: same place, direction and height
    const p = secs[secs.length - 1], s = b; if (p) { const e = line(p.z0 + p.long, L0); s.X = e.X; s.Z = e.Z; s.h = e.h; s.z0 = p.z0 + p.long; s.y0 = p.y0 + p.exit - s.g.y[0]; } else Object.assign(s, { X: 0, Z: 0, h: 0, z0: 0, y0: 0 }); s.id = count++; secs.push(s);
    const up = q => { q.z += s.z0; if (s.road) { q.r = q.y; q.Y = q.y + W.land(q.z); } else { q.y += s.y0; q.Y = q.y; q.r = null; } q.y = W.roads ? s.road ? q.r : q.Y - W.land(q.z) : q.Y; q.sec = s; }; const real = q => { const l = sideways(line(q.z, L0), q.x); q.X = l.X; q.Z = l.Z; q.turn = l.h + (q.yaw || 0); };
    for (const q of s.solids) { up(q); real(q); S.push(q); } for (const q of [...s.deco, ...s.wheels]) { q.z += s.z0; q.y += s.y0; q.Y = q.y; real(q); } for (const q of s.anchors) { const y = q.y; up(q); q.up += q.Y - y; if (q.foot !== null) q.foot += q.Y - y; real(q); q.lx = q.x; q.lz = q.z; if (q.start && s.id) q.start = false; A.push(q); } for (const q of s.pickups) { up(q); real(q); q.lx = q.x; q.lz = q.z; picks.push(q); }
    for (const q of s.rings) { up(q); real(q); rings.push(q); } for (const q of s.leaning) { q.z += s.z0; q.sec = s; if (s.road !== W.roads) q.y0 += s.road ? W.land(q.z) : s.y0 - W.land(q.z); else if (!s.road) q.y0 += s.y0; lean.push(q); } for (const q of s.fast) fast.push({ ...q, z0: q.z0 + s.z0, z1: q.z1 + s.z0, y0: (q.y0 || 0) - 1e4, sec: s }); if (s.rush) up(s.rush);
    s.turned = s.g.bent; listen('section', s);
  }
  function drop() { const s = secs[0]; let n = 0; while (n < S.length && S[n].sec === s) n++; S.splice(0, n); W.lo = Math.max(0, W.lo - n); W.hi = Math.max(0, W.hi - n); n = 0; while (n < A.length && A[n].sec === s) n++; A.splice(0, n); W.aLo = Math.max(0, W.aLo - n); for (const L of [picks, fast, lean, rings]) for (let i = L.length - 1; i >= 0; i--) if (L[i].sec === s) L.splice(i, 1); secs.shift(); listen('gone', s); }
  const now = () => typeof performance === 'undefined' ? 0 : performance.now(), whole = d => { const it = build(d, (o.seed || 1) + count); let r; while (!(r = it.next()).done); return r.value; };
  const W = {
    roads: false, true: true, // heights are real, so on the rope a slope gives and takes speed by itself
    secs, solids: S, anchors: A, pickups: picks, fast, leaning: lean, rings, rush: null, goal: null, half: 88, hill: true, wind: null, lo: 0, hi: 0, aLo: 0, bent: false, frame: F, at, line,
    roadY: () => 0, slope: () => 0, roadH: () => 0, lift: () => 0, // the frozen game's road model, see recount(). Here every height is a real one
    Y: s => W.roads ? s.y + W.land(s.z) : s.y, up: z => W.roads ? W.land(z) : 0, // the true height of a piece, and what to add to a height he counts at a place
    land: z => { const s = at(z); if (!s.road) return s.y0 + s.base(z - s.z0); const y = s.g.y, u = clamp(z - s.z0 + 240, 0, y.length + 239), i = Math.min(y.length + 238, Math.floor(u)), a = i < 240 ? s.spec.lead[i] : y[i - 240], b = i < 239 ? s.spec.lead[i + 1] : y[i - 239]; return s.y0 + (a + (b - a) * (u - i)); }, // (the 240 is where the frozen game's road starts: it keeps the last digit)
    base: z => W.land(z), ski: null, ground: (x, z) => { const s = at(z); return s.y0 + s.ground(x, z - s.z0); }, rise: z => W.ground(0, z + 0.5) - W.ground(0, z - 0.5), fall: z => W.land(z + 0.5) - W.land(z - 0.5),
    floorUnder(p) { let y = W.base(p.z); for (let i = W.lo; i < W.hi; i++) { const s = S[i]; if (s.z - s.hz > p.z) break; if (s.roof && s.z + s.hz > p.z && Math.abs(p.x - s.x) < s.hx && s.y + s.hy < p.y + 1) y = Math.max(y, s.y + s.hy); } return y; },
    window(z, m) {
      const s = at(z); if (s.road !== W.roads) { recount(s.road, m); if (!s.road) { const l = line(z, L0); F.z = z; F.X = l.X; F.Z = l.Z; F.h = l.h; F.c = Math.cos(l.h); F.s = Math.sin(l.h); } } const e = at(z + 130), b = at(z - 40), bent = !s.road && (s.turned || e.turned || b.turned); if (s.road) { F.z = z; W.bent = false; } else if (bent || W.bent) axes(z, m, bent); W.half = s.half; W.hill = !s.wind || !!s.rises; W.rush = s.rush; if (s.free || W.free) { W.free = !!s.free; if (m) W.him = m.P.p; W.base = W.free ? low : REAL.base; W.ski = s.ski ? s.snow ||= (x, z, o) => { if (o.above !== undefined) o.above -= s.y0; const r = s.ski(x, z - s.z0, o); o.above = undefined; if (r) o.y += s.y0; return r; } : null; } W.goal = s.goal && !o.endless ? { x: s.goal.x, z: s.goal.z + s.z0 } : null; const w = s.wind; W.wind = w ? s.windy ||= { from: w.from + s.z0, to: w.to + s.z0, at(z, q) { const u = z - s.z0, a = w.at(u - 0.5), x0 = a.x, y0 = a.y, d = w.at(u + 0.5), dx = d.x - x0, dy = d.y - y0, l = Math.hypot(dx, dy, 1); const v = w.at(u); q.x = v.x; q.y = v.y + s.y0; q.tx = dx / l; q.ty = dy / l; q.tz = 1 / l; return q; } } : null;
      while (W.hi < S.length && S[W.hi].z - S[W.hi].hz < z + (w ? 1350 : 540)) W.hi++; while (W.lo < W.hi && S[W.lo].z + S[W.lo].hz < z - 30) W.lo++;
    },
    // a turned box: he is handed over as the box sees him, and handed back
    enter(s, p, v) { if (v && Math.abs(p.z - s.z) > s.hz + 7) return false; const a = p.x, b = p.z - F.z, X = F.X + a * F.c + b * F.s - s.X, Z = F.Z - a * F.s + b * F.c - s.Z, c = Math.cos(s.turn), n = Math.sin(s.turn); p.x = s.x + X * c - Z * n; p.z = s.z + X * n + Z * c; if (v) spin(v, s.turn - F.h); return true; },
    leave(s, p, v) { const a = p.x - s.x, b = p.z - s.z, c = Math.cos(s.turn), n = Math.sin(s.turn); inFrame(s.X + a * c + b * n, s.Z - a * n + b * c, p); spin(v, F.h - s.turn); },
    out(s, q, x, z) { const a = x - s.x, b = z - s.z, c = Math.cos(s.turn), n = Math.sin(s.turn); return inFrame(s.X + a * c + b * n, s.Z - a * n + b * c, q); },
    real(x, y, z, q) { if (W.roads) return W.along(x, y + W.land(z), z, q); const b = z - F.z; q.x = F.X + x * F.c + b * F.s; q.y = y; q.z = F.Z - x * F.s + b * F.c; return q; }, // from his axes to the space everything is drawn in
    along(x, y, z, q) { const l = sideways(line(z, L1), x); q.x = l.X; q.y = y; q.z = l.Z; q.h = l.h; return q; }, // a place counted along the guide line, wherever it is
    changed() {},
    step(dt, z, speed) { // what the world does by itself, and the building ahead: at most 2 ms of it a frame
      t += dt; for (let i = W.lo; i < W.hi; i++) { const s = S[i]; if (s.mover) move(s, dt, z, speed); } for (const f of lean) if (f.state === 2 && f.bridge && !f.laid) lay(f); for (const s of S) { if (s.z - s.hz > z + 60) break; if (s.sink && s.t) s.moved = true; }
      const e = secs[secs.length - 1]; if (!over && !making && e.z0 + e.long < z + AHEAD + 200) { const d = o.next(count); if (d) making = build(d, (o.seed || 1) + count); else over = true; }
      if (making) { const a = now(); let r; do r = making.next(); while (!r.done && now() - a < 1.4); if (r.done) { making = null; join(r.value); } } else if (secs.length > 1 && secs[0].z0 + secs[0].long < z - KEEP) drop();
    }
  };
  const spin = (v, d) => { const c = Math.cos(d), n = Math.sin(d), x = v.x * c - v.z * n; v.z = v.x * n + v.z * c; v.x = x; };
  function axes(z, m, bent) { // new axes where he is now, along the guide line
    const p = m && m.P.p, old = { ...F }, R = p ? W.real(p.x, 0, p.z, {}) : null; let u = z; if (p) for (let i = 0; i < 6; i++) { const l = line(u, L0), d = (R.x - l.X) * Math.sin(l.h) + (R.z - l.Z) * Math.cos(l.h); u += d * 0.9; if (Math.abs(d) < 1e-9) break; }
    const l = line(u, L0); if (p && m) { const c = Math.cos(l.h), n = Math.sin(l.h), X = l.X, Z = l.Z; m.turn(q => { const b = q.z - old.z, x = old.X + q.x * old.c + b * old.s - X, w = old.Z - q.x * old.s + b * old.c - Z; q.x = x * c - w * n; q.z = u + x * n + w * c; }); } F.z = u; F.X = l.X; F.Z = l.Z; F.h = l.h; F.c = Math.cos(l.h); F.s = Math.sin(l.h);
    for (let i = W.aLo; i < A.length; i++) { const a = A[i]; if (a.lz > u + 260) break; if (bent) inFrame(a.X, a.Z, a); else { a.x = a.lx; a.z = a.lz; } } for (const k of picks) if (!k.go && !k.taken && Math.abs(k.lz - u) < 260) { if (bent) inFrame(k.X, k.Z, k); else { k.x = k.lx; k.z = k.lz; } } W.bent = bent;
  }
  function move(s, dt, z, speed) { const k = s.mover; if (k.kind === 'train') { if (!s.on) { s.x = k.dir * 400; if (z > s.z - Math.max(50, speed) * 4.2) { s.on = true; s.t0 = 0; if (!k.i) listen('train', s); } } else { s.t0 += dt; s.x = k.dir * (150 + k.i * 24.5 - s.t0 * 44); } }
    else if (k.kind === 'swing') { s.t0 = (s.t0 || 0) + dt; const a = Math.sin(s.t0 * 1.25 + (k.ph || 0)) * 0.42; s.x = k.x + Math.sin(a) * k.l; s.y = k.top - Math.cos(a) * k.l + s.sec.y0; } else if (k.kind === 'press') { const u = (((t / k.period + k.shift) % 1) + 1) % 1, f = u < 0.12 ? (u / 0.12) ** 2 : u < 0.3 ? 1 : u < 0.72 ? 1 - (u - 0.3) / 0.42 : 0; s.x = k.x[0] + (k.x[1] - k.x[0]) * f; s.y = k.y[0] + (k.y[1] - k.y[0]) * f + s.sec.y0; } /* a stone that slams: slow to open, quick to shut, all on one clock */ else if (k.kind === 'slide') { s.t0 = (s.t0 || 0) + dt; s.x = k.x + Math.sin(s.t0 * k.rate + (k.ph || 0)) * k.by; } else if (k.kind === 'lift') { s.t0 = (s.t0 || 0) + dt; const y = k.y + s.sec.y0 + Math.sin(s.t0 * k.rate + (k.ph || 0)) * k.by; s.y = y; }
    const l = sideways(line(s.z, L0), s.x); s.X = l.X; s.Z = l.Z; s.moved = true; }
  function lay(f) { f.laid = true; const s = { x: f.x - f.side * (f.w + f.h) / 2, y: f.y0 + 2.5, z: f.z, hx: f.h / 2, hy: 2.5, hz: f.d / 2, side: 0, roof: 1, t: 0, anc: [], kind: 'bridge', tone: 0, sec: f.sec, late: true, moved: true }; const l = sideways(line(s.z, L0), s.x); s.X = l.X; s.Z = l.Z; s.turn = l.h; let i = W.lo; while (i < S.length && S[i].z - S[i].hz < s.z - s.hz) i++; S.splice(i, 0, s); if (i < W.hi) W.hi++; s.sec.solids.push(s); listen('laid', s); }
  // from true heights to heights above the road and back, for everything there is and for him
  const REAL = { roadY: W.roadY, slope: W.slope, roadH: W.roadH, lift: W.lift, base: W.base, ground: W.ground, rise: W.rise, fall: W.fall };
  // on land that was shaped by hand the ground under him can lie far below the guide line, so heights are counted from what is really under him, and from never more than 45 m down
  const low = z => { const p = W.him; return p ? Math.max(W.ground(p.x, z), p.y - 45) : W.land(z); };
  function recount(road, m) {
    const h = W.land, go = road ? -1 : 1; if (m) { const P = m.P, r = P.rope, k = REAL.fall(P.p.z), y = h(P.p.z); P.p.y += go * y; m.prev.y += go * y; m.RUS.a.y += go * y; P.pinY += go * y; if (r) { r.y += go * h(r.z); r.py += go * h(r.pz); } P.v.y += go * k * P.v.z; }
    for (const L of [S, A, picks, rings]) for (const q of L) q.y = road ? q.sec.road ? q.r : q.Y - h(q.z) : q.Y; for (const f of lean) if (!f.laid) f.y0 += go * h(f.z); for (const s of secs) if (s.rush) s.rush.y = road ? s.rush.r ?? s.rush.Y - h(s.rush.z) : s.rush.Y;
    W.roads = road; W.true = !road; if (!road) { Object.assign(W, REAL); W.ground = REAL.ground; return; }
    const seg = z => { const s = at(z), u = z - s.z0, n = s.g.y.length - 1, c = clamp(u + 240, 0, n + 240), i = Math.min(n - 1, Math.floor(c) - 240), a = i < 0 ? s.spec.lead ? s.spec.lead[i + 240] : s.g.y[0] : s.g.y[i], b = i < -1 ? s.spec.lead ? s.spec.lead[i + 241] : s.g.y[0] : s.g.y[i + 1]; return [s, a, b, c - (i + 240)]; }; W.slope = W.fall = z => { const [, a, b] = seg(z); return b - a; }; W.roadH = z => { const [s, a, b, k] = seg(z); return s.y0 + (a + (b - a) * k); }; W.roadY = W.land; W.lift = (s, z) => W.land(s.z) - W.land(z); W.rise = W.base = W.ground = () => 0;
  }
  { const d = o.next(0); join(whole(d)); const n = o.next(1); if (n) join(whole(n)); else over = true; } axes(0, null, secs[0].turned); W.bent = secs[0].turned || !!(secs[1] && secs[1].turned); W.window(0); return W;
}
