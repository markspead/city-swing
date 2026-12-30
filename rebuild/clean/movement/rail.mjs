// Rails. Only where the world has some; everywhere else nothing here is ever asked. He comes down on one from above and rides it with the speed he had: downhill it gets quicker, uphill it carries him and takes little.
// It doesn't play itself: rails end, something stands on them, and the next one lies beside it. GRAB jumps, best right at the end. Left and right lean, and a clear push hops over to the rail beside it, as does the side dash.
import { lerp, smooth } from './math.mjs'; import { RAIL, GRAVITY } from './settings.mjs';
export function rail(m) {
  const { P, W, WR, GR, SL, RP, BO, SD } = m, RL = m.RL = { on: null, t: 0, off: 9, s: 0, lean: 0, dx: 0, vy: 0, hop: null, n: 0, dash: 0, armed: false, end: false }, a = {}, b = {};
  const free = () => !(P.rope || WR.side || GR.on || P.glide || P.sling || P.slam || P.leap > 0);
  // from above only, and measured against the whole line since the last step, so no speed is too high for it
  m.railCatch = dt => {
    RL.off += dt; if (RL.end && RL.off < RAIL.late && RP.age < 0.02 && !RP.lock) { jump(true); return; } // a moment after the end still counts
    if (!W.rails || !free() || RL.off < RAIL.again) return; const p = P.p, v = P.v;
    for (const r of W.rails) { if (p.z < r.from || p.z > r.to - RAIL.least) continue; r.at(p.z, a); if (Math.abs(p.x - a.x) > RAIL.wide) continue; const up = v.y - v.z * a.ty / a.tz; if (up > 1) continue; r.at(Math.max(r.from, m.prev.z), b); if (p.y - a.y - RAIL.stand > 0.1 || m.prev.y - b.y - RAIL.stand < -0.3) continue;
      const sp = v.len(), way = Math.max(0, v.x * a.tx + v.y * a.ty + v.z * a.tz); Object.assign(RL, { on: r, t: 0, s: Math.min(RAIL.top, lerp(way, Math.max(way, sp), RAIL.keep)), dx: p.x - a.x, lean: 0, hop: null, dash: SD.n, armed: false, end: false }); RL.n++; P.jumps = 2; m.WD.t = 0; SL.on = false; m.say('railOn', -up); set(a, RL.s); return; }
  };
  const set = (q, s) => { P.v.set(q.tx * s, q.ty * s, q.tz * s); RL.vy = P.v.y; };
  function off(why) { RL.on = null; RL.hop = null; RL.off = 0; RL.end = why === 'end'; WR.cool = 0.12; m.say('railOff', why); }
  function jump(kick) { const v = P.v; if (RL.on) off('jump'); RL.end = false; v.y = Math.max(v.y, v.y * RAIL.fall) + RAIL.jump; if (kick) v.z += RAIL.kick; RP.age = 9; RP.lock = true; RP.since = 0; m.flip(); m.say('jump'); if (kick) m.link('RAIL KICK'); }
  // the rail beside this one, to his left (1) or right (-1), as far as a hop carries him
  function beside(d) { const p = P.p, z = p.z + P.v.z * RAIL.hop; let best = null, near = RAIL.far; for (const r of W.rails || []) { if (r === RL.on || z < r.from || z > r.to - RAIL.least) continue; r.at(z, b); RL.on.at(z, a); const x = (b.x - a.x) * d; if (x > 3 && x < near && Math.abs(b.y - a.y) < RAIL.high) { near = x; best = r; } } return best; }
  function over(r) { RL.hop = { r, t: 0, lean: RL.lean + RL.dx }; RL.lean = RL.dx = 0; m.flip(); m.say('railHop'); }
  // one step on the rail. move: the body's own step, so whatever stands in the way is met as always
  m.railRide = (dt, move) => {
    const p = P.p, v = P.v, inp = m.inp; RL.t += dt; { const top = m.topSpeed(); if (v.z < top && P.inv <= 0) v.z += Math.min(30, (top - v.z) * 1.8) * dt; }
    m.speedStep(dt, true); m.roofPress(dt); BO.top = p.y; BO.drop = 0; BO.t = Math.min(BO.t, RAIL.calm); WR.tired = Math.max(0, WR.tired - dt / 2); WR.cool = 0.12; const x0 = p.x, z0 = p.z; move(dt); if (!P.alive || m.mode !== 'play') return;
    if (!free() || v.z < RAIL.stop || v.y - RL.vy > 7 && !(P.dashT > 0 && P.skill === 'dash') || p.z - z0 < v.z * dt * 0.5 || Math.abs(p.x - x0 - v.x * dt) > 0.05) { off('left'); return; } // a power, a rope, a hit or a thing that shoves him aside takes him off it
    const r = RL.on, h = RL.hop; r.at(Math.min(p.z, r.to), a); let s = v.x * a.tx + v.y * a.ty + v.z * a.tz; if (h) s = v.z / a.tz; s += (a.ty > 0 ? GRAVITY.base * a.ty * RAIL.carry : -a.ty * RAIL.more) * dt; s = RL.s = Math.min(s, Math.max(RAIL.top, m.RUS.w > 0 ? 140 : 0)); P.meter = Math.min(100, P.meter + RAIL.power * dt);
    if (h) { // over to the next one, in one jump that always lands
      h.t += dt; const u = Math.min(1, h.t / RAIL.hop), k = smooth(u); h.r.at(Math.min(Math.max(p.z, h.r.from), h.r.to), b); p.x = lerp(a.x + h.lean, b.x, k); p.y = lerp(a.y, b.y, k) + RAIL.stand + RAIL.arc * 4 * u * (1 - u); v.set((b.x - a.x) / RAIL.hop, RAIL.arc * 4 * (1 - 2 * u) / RAIL.hop, s * a.tz); RL.vy = v.y;
      if (u >= 1) { RL.on = h.r; RL.hop = null; RL.dash = SD.n; if (p.z > h.r.to) { off('end'); return; } h.r.at(p.z, a); set(a, s); m.say('railOn', 12); } return; }
    if (p.z >= r.to) { set(a, s); off('end'); return; }
    const jx = inp.jx; if (Math.abs(jx) < 0.45) RL.armed = true; let d = 0, quick = false; if (SD.n !== RL.dash) { RL.dash = SD.n; quick = true; d = SD.dir; } else if (RL.armed && Math.abs(jx) > 0.7) { RL.armed = false; d = -Math.sign(jx); }
    if (d) { const q = beside(d); if (q) { SD.t = 9; over(q); return; } if (quick) { set(a, s); off('dash'); return; } } // with no rail on that side a side dash is just a side dash
    RL.lean += (-jx * RAIL.lean - RL.lean) * (1 - Math.exp(-RAIL.ease * dt)); RL.dx *= Math.exp(-14 * dt); p.x = a.x + RL.lean + RL.dx; p.y = a.y + RAIL.stand - Math.abs(RL.lean) * 0.25; set(a, s);
    if (RP.age < 0.02 && !RP.lock) jump(r.to - p.z < Math.max(v.z, 30) * RAIL.sweet);
  };
}
