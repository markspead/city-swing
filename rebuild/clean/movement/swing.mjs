// Choosing a point, taking hold, the swing, the street slide, letting go.
import { clamp, lerp } from './math.mjs'; import { ASSIST, GRAB, GRAVITY, LINE, SLIDE, SPD, DIVE } from './settings.mjs'; import { deepOf } from './speed.mjs';
const SOLID = { solid: 1, edge: 1, below: 1 };
export function swing(m) {
  const { P, W, CH, SL, BO, RUS } = m, S = W.solids, best = Array.from({ length: 6 }, () => ({ x: 0, y: 0, z: 0, src: null, kind: '', cost: 1e9 })), aim = {}, HZ = { x: 0, t: 9, s: null }, LN = { l: 0, r: 0 };
  // the open room to his left and right, between the walls at his height
  m.lane = (z0, z1) => { const x = P.p.x; let l = -W.half, r = W.half; for (let i = W.lo; i < W.hi; i++) { const s = S[i]; if (s.z - s.hz > z1) break; if (s.z + s.hz < z0 || (s.side === 0 && !s.open)) continue; const sd = s.open ? (s.x - s.hx > x ? 1 : s.x + s.hx < x ? -1 : 0) : s.side; if (!sd) continue; if (s.open) { const sy = s.y + W.lift(s, clamp(P.p.z, s.z - s.hz, s.z + s.hz)); if (P.p.y > sy + s.hy || P.p.y < sy - s.hy) continue; } const e = s.x - sd * s.hx; if (sd > 0) { if (e > x - 1) r = Math.min(r, e); } else if (e < x + 1) l = Math.max(l, e); } LN.l = l; LN.r = r; return LN; };
  function blocked(ax, ay, az, bx, by, bz, skip) { const A = { x: ax, y: 0, z: az }, B = { x: bx, y: 0, z: bz }; // does the line pass through a building other than the one it ends on?
    ay += W.roadY(az); by += W.roadY(bz); const z0 = Math.min(az, bz), z1 = Math.max(az, bz), d = [bx - ax, by - ay, bz - az], o = [ax, ay, az];
    for (let i = W.lo; i < W.hi; i++) { const s = S[i]; if (s.z - s.hz > z1) break; if (s === skip || s.z + s.hz < z0) continue; if (W.bent) { W.enter(s, A); W.enter(s, B); d[0] = B.x - A.x; d[2] = B.z - A.z; o[0] = A.x; o[2] = A.z; A.x = ax; A.z = az; B.x = bx; B.z = bz; }
      let t0 = 0, t1 = 1, hit = true; for (let k = 0; k < 3; k++) { const c = k === 0 ? s.x : k === 1 ? s.y + W.roadY(s.z) : s.z, h = (k === 0 ? s.hx : k === 1 ? s.hy : s.hz) - 0.05;
        if (Math.abs(d[k]) < 1e-6) { if (Math.abs(o[k] - c) > h) { hit = false; break; } continue; } let ta = (c - h - o[k]) / d[k], tb = (c + h - o[k]) / d[k]; if (ta > tb) { const q = ta; ta = tb; tb = q; } t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) { hit = false; break; } }
      if (hit && t1 > 0.02 && t0 < 0.97) return true; }
    return false;
  }
  // A place without pins: the buildings themselves. Every face he can see and the edges of a tower he flies straight at, at the height that swings best, or the top edge where the building ends below that
  const me = { x: 0, z: 0 };
  const stands = s => { if (s.stands === undefined) { s.stands = false; for (const q of S) if (q !== s && !q.mover && Math.abs(q.x - s.x) < q.hx + s.hx && Math.abs(q.z - s.z) < q.hz + s.hz && Math.abs(q.y + q.hy - s.y + s.hy) < 3) { s.stands = true; break; } } return s.stands; }; // a box on top of another box has no underside to hold on to
  function solid(iy, ahead, lean, reach, consider) {
    const p = P.p; for (let i = W.lo; i < W.hi; i++) { const s = S[i]; if (s.z - s.hz > p.z + reach) break; if (s.gone || s.boing || s.mover || s.smash || s.hy < 1) continue; me.x = p.x; me.z = p.z; if (W.bent) W.enter(s, me); if (s.z + s.hz < me.z + 3) continue;
      const y0 = s.y + W.lift(s, s.z), low = y0 - s.hy, top = y0 + s.hy, wide = Math.max(0, Math.abs(me.x - s.x) - s.hx), z = clamp(me.z + Math.max(ahead, wide * GRAB.seen), s.z - s.hz + 0.6, s.z + s.hz - 0.6), side = me.x < s.x - s.hx ? -1 : me.x > s.x + s.hx ? 1 : 0;
      if (low > p.y + 4) { const x = clamp(me.x + lean, s.x - s.hx + 0.4, s.x + s.hx - 0.4); if (!stands(s)) consider(x, low, z, s, 'below'); } if (top < low + 3 || top < p.y + GRAB.over) continue; const y = clamp(iy, Math.min(low + 1.5, top), top - 0.4);
      if (side) consider(s.x + side * s.hx, y, z, s, 'solid'); else if (me.z < s.z - s.hz) for (const e of [-1, 1]) if (Math.abs(s.x + e * s.hx - me.x) < GRAB.edge) consider(s.x + e * s.hx, y, s.z - s.hz + 0.4, s, 'edge'); } // round the corner of a tower: only when the corner is near enough to swing past it
  }
  m.plan = () => { // the real thing nearest an ideal point above and ahead, weighted toward where the stick leans
    const p = P.p, v = P.v, hs = Math.hypot(v.x, v.z), want = -m.inp.jx, reach = GRAB.reach * m.reachK(); const g = W.base(p.z); let iy; if (W.wind) { const f = W.floorUnder(p); iy = clamp(p.y + 17 + hs * 0.18 + Math.max(0, 14 - p.y + f) * 0.6, f + 24, f + 84); } else iy = clamp(p.y + 15 + hs * 0.18 + Math.max(0, 14 - (p.y - g)) * 0.6, g + GRAB.low, g + GRAB.high);
    const iz = p.z + clamp(9 + hs * 0.4, 10, 26), ix = p.x + want * 11, floor = Math.max(g + GRAB.clear, p.y - (GRAB.dip + hs * GRAB.dipK));
    const spot = { x: 0, z: 0 }, consider = (x, y, z, src, kind) => {
      if (W.bent && kind !== 'anchor' && kind !== 'mast') { W.out(src, spot, x, z); x = spot.x; z = spot.z; }
      if (z < p.z + 3 || y < p.y + GRAB.minUp || y < floor + 3) return; const dx = x - p.x, dy = y - p.y, dz = z - p.z, dist = Math.hypot(dx, dy, dz); if (dist > (SOLID[kind] ? reach / GRAB.reach * GRAB.far : reach)) return; const near = v.sq() > LINE.near * dist; if (near && p.y - g > GRAB.nearY) return; // so close that he is past it before the line could turn him
      let c = Math.abs(y - iy) + (z > iz && SOLID[kind] ? (z - iz) * 0.2 : Math.abs(z - iz) * 0.7) + Math.abs(x - ix) * 0.3; c += Math.max(0, dist - (y - floor)) * 0.5; if (want && Math.abs(dx) > 3 && Math.sign(dx) !== Math.sign(want)) c += 6;
      if (kind === 'wall') c += GRAB.wall; if (kind === 'under') c += GRAB.under; if (near) c += 40; if (kind === 'mast') { if (Math.abs(dx) > 24) return; c += 18 + Math.abs(dx) * 0.7; } // a mast is for when there's nothing better
      if (c >= best[5].cost) return; let i = 5; while (i > 0 && best[i - 1].cost > c) { Object.assign(best[i], best[i - 1]); i--; } const e = best[i]; e.cost = c; e.x = x; e.y = y; e.z = z; e.src = src; e.kind = kind;
    };
    for (const e of best) { e.cost = 1e9; e.src = null; } const bare = W.bare && W.bare(p.z); if (bare) { iy = Math.max(iy, p.y + 15 + hs * 0.12); solid(iy, iz - p.z, want * 11, reach / GRAB.reach * GRAB.far, consider); } const A = W.anchors; while (W.aLo < A.length && A[W.aLo].z < p.z - 40) W.aLo++;
    for (let i = W.aLo; i < A.length; i++) { const a = A[i]; if (a.z > p.z + reach) break; if (!a.gone) consider(a.x, a.y, a.z, a, a.mast ? 'mast' : 'anchor'); }
    if (!bare) for (let i = W.lo; i < W.hi; i++) { const s = S[i]; if (s.z - s.hz > p.z + reach) break; if (s.z + s.hz < p.z + 3) continue; const zc = clamp(iz, s.z - s.hz + 0.4, s.z + s.hz - 0.4), sy = s.y + W.lift(s, zc), sd = s.open ? Math.sign(s.x - p.x) || 1 : s.side;
      if (sd) { const fx = s.x - sd * s.hx; if (Math.abs(fx - p.x) > GRAB.side || Math.sign(fx - p.x) !== sd) continue; consider(fx, clamp(iy, sy - s.hy + 1.5, sy + s.hy - 1.2), zc, s, 'wall'); }
      if (sy - s.hy > p.y + 4 && s.hx > 1 && !s.sheer) consider(clamp(ix, s.x - s.hx + 0.4, s.x + s.hx - 0.4), sy - s.hy, zc, s, 'under'); }
    let c = null; for (const e of best) { if (!e.src) break; if (blocked(p.x, p.y + 0.8, p.z, e.x, e.y, e.z, e.kind === 'anchor' ? e.src.owner : e.src)) continue; c = e; break; } if (!c) return null; // the best one he can actually see
    const k = lerp(GRAB.pivot[0], GRAB.pivot[1], ASSIST), o = aim; o.x = c.x; o.y = c.y; o.z = c.z; o.src = c.src; o.kind = c.kind; o.px = c.x + (p.x - c.x) * k; if (c.kind === 'edge' || c.kind === 'solid' && Math.abs(o.px - c.x) < GRAB.round) o.px = c.x + Math.sign(c.x - c.src.x) * GRAB.round; o.py = c.y; o.pz = SOLID[c.kind] ? Math.min(c.z, iz) : c.z; o.L = Math.hypot(p.x - o.px, p.y - o.py, p.z - o.pz); o.Lz = Math.min(o.L, o.py - floor); return o.Lz < 3 ? null : o;
  };
  m.attach = t => {
    if (P.v.y + m.hillV() < -26) { BO.deep = deepOf(BO.drop); BO.dive = SPD.dive + DIVE.air * BO.deep; BO.bank = SPD.bank; if (BO.deep > 0.02) { const dv = DIVE.add * BO.deep; BO.left += dv; BO.rate = BO.left / 0.5; if (BO.deep > 0.5) m.say('longDive'); } } // the comeback
    const s = P.rope = { ...t }; P.ropeL = s.L; const v = P.v, nx = (P.p.x - s.px) / s.L, ny = (P.p.y - s.py) / s.L, nz = (P.p.z - s.pz) / s.L;
    if (v.len() < GRAB.minSpeed) { let fx = -nx * nz, fy = -ny * nz, fz = 1 - nz * nz; const l = Math.hypot(fx, fy, fz) || 1; fx /= l; fy /= l; fz /= l; const add = GRAB.minSpeed - v.len(); v.x += fx * add; v.y += fy * add; v.z += fz * add; }
    P.jumps = 2; P.swingT = 0; P.pinT = 0; P.pinX = P.p.x; P.pinY = P.p.y; P.pinZ = P.p.z; m.say('grab', s); BO.t = Math.min(BO.t, 1);
  };
  m.drop = () => { P.rope = null; m.say('letGo'); };
  function letGo(fling) {
    const a = P.rope, v = P.v; if (!a) return; m.drop(); if (!fling) return; const sp = v.len();
    if (P.p.z > a.pz - 1.5 && v.y > 2 && sp > 22) { v.scale(1.1); v.y += 3.5; v.z += 4; P.meter = Math.min(100, P.meter + 6); P.perfect++; if (sp > 33 && m.chance() < 0.7) m.flip(); m.say('fling', true); }
    else if (v.y > -4) { v.scale(1.03); v.y += 2; v.z += 2.5; m.say('fling', false); }
    const h = P.p.y - W.base(P.p.z); if (v.y > 0 && h < 18) v.y += (18 - h) * 0.45; // a low release throws you back up toward the swing height
  }
  function letGoWell(fling, good) {
    if (P.rope && SL.on) { const roof = SL.roof; letGo(false); SL.on = false; if (!roof && P.alive) m.end('LET GO TOO EARLY'); return; }
    if (!P.rope) return; const v = P.v, a = m.swingAngle(), t = P.swingT, up = v.y, hv = m.hillV(); letGo(fling);
    if (fling && v.y > up && up > 0) { const h = P.p.y - W.base(P.p.z), low = h < 18 ? (18 - h) * 0.45 : 0, x = Math.max(0, v.y - up - low); v.y -= x; v.z += x * 0.5; v.y += hv - m.hillV(); } // the throw goes into forward speed, his climb is exactly what it was on the rope
    if (fling) { if (good) m.link('CLEAN'); else if (t > 0.12 && (v.z < 0 || a > 82 || a < -8)) m.sloppy(a < 0 ? 'TOO EARLY' : 'TOO LATE'); }
  }
  m.release = fling => {
    const sp = P.v.len(), had = P.rope, good = m.inWindow(); letGoWell(fling, good); if (!had || !fling || !P.alive) return; const now = P.v.len(), deep = BO.dive > 0 ? BO.deep : 0;
    if (now > sp) P.v.scale((sp + (deep ? (now - sp) * deep * clamp((132 - sp) / 45, 0.1, 1) * (good ? 1 : SPD.sloppy) : 0) + m.paid((now - sp) * (1 - deep) * m.room(sp) * (good ? 1 : SPD.sloppy))) / now);
  };
  // the nearest block face straight ahead
  m.hazard = T => {
    const p = P.p, v = P.v; HZ.s = null; HZ.t = 9; if (v.z < 2) return HZ; m.lane(p.z - 6, p.z + 1); const cl = LN.l, cr = LN.r;
    for (let i = W.lo; i < W.hi; i++) { const s = S[i]; if (s.z - s.hz > p.z + v.z * T + 2) break; if (s.z - s.hz < p.z || (s.side === 0 && s.hy < 1.6) || m.breaks(s)) continue;
      if (s.side) { const inner = s.x - s.side * s.hx; if ((s.side > 0 && inner >= cr - 0.6) || (s.side < 0 && inner <= cl + 0.6)) continue; } // just more of the same wall
      const sy = s.y + W.lift(s, P.rope ? s.z - s.hz : p.z); if (p.y > sy + s.hy + 0.5 || p.y < sy - s.hy - 1) continue; const t = (s.z - s.hz - p.z) / v.z, xp = p.x + v.x * Math.min(t, T) * 0.8, now = p.x > s.x - s.hx - 2.2 && p.x < s.x + s.hx + 2.2, then = xp > s.x - s.hx - 2.2 && xp < s.x + s.hx + 2.2;
      if (!now && !then && Math.sign(p.x - s.x) === Math.sign(xp - s.x)) continue;
      if (t < HZ.t) { m.lane(s.z - s.hz - 2, s.z + s.hz); const l = s.x - s.hx - 2.4, r = s.x + s.hx + 2.4, lOk = l > LN.l + 1.2, rOk = r < LN.r - 1.2, px = now ? p.x + v.x * 0.15 : p.x; HZ.x = lOk && rOk ? (Math.abs(px - l) < Math.abs(px - r) ? l : r) : lOk ? l : rOk ? r : (p.x < s.x ? l : r); HZ.t = t; HZ.s = s; } }
    return HZ;
  };
  function underArc(p, reach) { let y = Math.max(W.ground(p.x, p.z), W.ground(p.x, Math.min(p.z + reach, Math.max(p.z, P.rope.pz)))); for (let i = W.lo; i < W.hi; i++) { const s = S[i]; if (s.z - s.hz > p.z + reach) break; if (s.z + s.hz < p.z - 1 || Math.abs(p.x - s.x) > s.hx + 1 || s.side && !s.open || s.boing) continue; const t = s.y + s.hy + Math.max(W.lift(s, Math.max(p.z, s.z - s.hz)), W.lift(s, Math.min(p.z + reach, s.z + s.hz))); if (t < p.y - 1.5) y = Math.max(y, t); } return y; }
  function footing(p, z) { let y = W.ground(p.x, z), roof = false; for (let i = W.lo; i < W.hi; i++) { const s = S[i]; if (s.z - s.hz > z) break; if (s.z + s.hz < z || s.boing || s.hy < 1 || Math.abs(p.x - s.x) > s.hx) continue; const t = s.y + s.hy + W.lift(s, z); if (t < p.y + 0.6 && t > y) { y = t; roof = true; } } SL.roof = roof; return y + SLIDE.foot; }
  function slideStep(dt) { // after the rope has had its say, before he moves: feet along the street or a roof
    const p = P.p, v = P.v, z = p.z + v.z * dt, stand = footing(p, z), need = (stand - p.y) / dt; if (v.y >= need) { SL.on = false; if ((SL.off += dt) > 0.25) { SL.t = 0; SL.warned = false; } return; }
    const along = Math.hypot(v.x, v.z), drop = need - v.y, sp0 = v.len(), first = !SL.on && SL.off > 0.25; v.y = Math.min(need, 12 + Math.max(0, -m.hillV(), W.rise(z) * v.z)); { const now = v.len(); if (now > 1 && now < sp0) v.scale(lerp(now, sp0, 0.9) / now); } SL.on = true; SL.off = 0; SL.t += dt; const sp = Math.hypot(v.x, v.z);
    if (first) m.say('slide', drop, SL.roof);
    if (!SL.roof) { if ((first ? along : sp) < SLIDE.min) { m.end('TOO SLOW'); return; } if (sp < SLIDE.warn && !SL.warned) { SL.warned = true; m.say('slowing'); } }
    const k = Math.exp(-(SLIDE.drag + SLIDE.bite * Math.max(0, SL.t - SLIDE.free)) * dt / Math.max(sp, 10)); v.x *= k; v.z *= k;
  }
  function bend(nx, ny, nz, dv) { const v = P.v, sp = v.len(); v.x += nx * dv; v.y += ny * dv; v.z += nz * dv; const now = v.len(); if (now > 1 && now < sp) v.scale(lerp(now, sp, 0.94) / now); } // turned, hardly slowed
  m.swingStep = dt => {
    const s = P.rope, p = P.p, v = P.v, inp = m.inp, on = Math.min(1, (P.swingT += dt) / LINE.ease), soft = on * on * (3 - 2 * on);
    s.px = clamp(s.px - inp.jx * 10 * dt, Math.min(s.x, p.x) - 6, Math.max(s.x, p.x) + 6); v.x += m.ropeSteer(dt);
    { const hz = m.hazard(1.0); if (hz.s && !(inp.jx && Math.sign(-inp.jx) !== Math.sign(hz.x - p.x))) v.x += clamp(hz.x - p.x, -1, 1) * (10 + 40 * (1 - hz.t)) * ASSIST * dt; } v.x *= Math.exp(-0.9 * dt);
    let nx = s.px - p.x, ny = s.py - p.y, nz = s.pz - p.z; const d = Math.hypot(nx, ny, nz) || 1; nx /= d; ny /= d; nz /= d; // from him to the point
    const floor = underArc(p, clamp(v.z * 0.6, 12, 40)) + LINE.clear, need = Math.max(LINE.min, s.py - floor); P.ropeL = Math.max(Math.min(P.ropeL, d), Math.min(need, s.L, P.ropeL)); // slack comes in by itself, down to what the ground allows
    const hug = SL.on && p.z < s.pz + 1; if (hug) { P.ropeL = Math.max(P.ropeL, d + 0.2); s.reel = 0; } // feet down and the point still ahead: the line just comes along
    s.reel = lerp(s.reel || 0, hug ? 0 : P.ropeL > need + 0.5 ? LINE.reel * clamp((P.ropeL - need) / 6, 0, 1) : v.y > 0 && p.z > s.pz && P.ropeL > s.L * 0.4 ? LINE.pump : 0, 1 - Math.exp(-7 * dt));
    const out = -(v.x * nx + v.y * ny + v.z * nz); P.taut = d >= P.ropeL - 0.05;
    if (P.taut) { const want = out + s.reel; if (want > 0) bend(nx, ny, nz, Math.min(want, LINE.pull * soft * dt)); }
    { const h = p.y - floor + LINE.clear * 0.5; if (v.y < 0 && h < 30) { const a = v.y * v.y / (2 * Math.max(0.6, h)); if (a > 18) bend(0, 1, 0, Math.min(a * 1.1 + GRAVITY.up, LINE.lift) * Math.min(1, P.swingT / 0.06) * dt); } }
    const sp = v.len(); if (P.taut && !SL.on && v.z > 0 && sp > 1 && P.inv <= 0) { const top = m.topSpeed(), k = (8 * clamp(1 - (sp - top) / 40, 0.15, 1) + (sp < top ? Math.min(30, (top - sp) * 1.8) : 0)) * dt / sp; v.scale(1 + k); } // the streak pushes along the swing, never against the line
    slideStep(dt); if (!P.alive) return; p.add(v, dt); if (SL.on) v.y = SL.roof ? -m.hillV() : W.rise(p.z) * v.z; const e = Math.hypot(p.x - s.px, p.y - s.py, p.z - s.pz); if (e > P.ropeL && P.taut) P.ropeL = e; else if (P.taut) P.ropeL = Math.max(e, LINE.min);
    if (p.y - W.base(p.z) > 16 && P.ropeL > s.L * 1.35 && P.ropeL > 20 && p.z > s.pz + 10 && out > 0.6 * v.len()) { m.release(false); return; } // only trailing behind him: it lets go by itself
    if ((P.pinT = P.pinT + dt) > 0.3) { const q = Math.hypot(p.x - P.pinX, p.y - P.pinY, p.z - P.pinZ); P.pinT = 0; P.pinX = p.x; P.pinY = p.y; P.pinZ = p.z; if (P.swingT > 0.35 && q < 0.4 && v.sq() > 9) m.release(false); }
  };
}
