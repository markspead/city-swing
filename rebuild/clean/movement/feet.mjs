// Feet on things: walls, roofs, edges, awnings, hills.
import { clamp, lerp } from './math.mjs'; import { GRAVITY, JUMP, BODY, WALLS, RJ, EDGE } from './settings.mjs';
const G = GRAVITY.base;
export function feet(m) {
  const { P, W, WR, GR, RP, CH, BO, SD, ROL, SL } = m, S = W.solids, found = { s: null };
  function face(side, z, y) { for (let i = W.lo; i < W.hi; i++) { const s = S[i]; if (s.z - s.hz > z + 0.5) break; if ((s.side !== side && !s.open) || s.z + s.hz < z) continue; const sy = s.y + W.lift(s, z); if (y > sy + s.hy - 0.8 || y < sy - s.hy) continue; const f = s.x - side * s.hx; if (Math.abs(P.p.x - f) < 3.2) { found.s = s; return f; } } return null; } // the wall he could run on here
  m.sweet = () => WR.t >= WALLS.sweet[0] && WR.t < WALLS.sweet[1] && WR.tired < WALLS.slip;
  // fresh, he holds his height; tired, his feet slip; spent, he drops off. GRAB kicks off, best right before that
  m.wallRun = dt => {
    const p = P.p, v = P.v, inp = m.inp; WR.cool -= dt; if (P.rope) WR.tired = Math.max(0, WR.tired - dt / 0.8); else if (GR.on) WR.tired = Math.max(0, WR.tired - dt / 2.2);
    if (!WR.side) {
      if (WR.cool > 0 || P.sling || P.inv > 0.5) return; const want = -inp.jx;
      for (const sd of [1, -1]) { const f = face(sd, p.z + 0.6, p.y); if (f === null || v.x * sd < -3) continue; const fresh = found.s !== WR.on; if (!fresh && WR.tired > WALLS.slip - 0.04) continue; const gap = (f - p.x) * sd - 0.5;
        if (gap < 0.45 + Math.max(0, v.x * sd) * 0.03 || (gap < 2 && want * sd > 0.45)) { if (P.rope) m.drop(); WR.side = sd; WR.t = 0; WR.n++; if (fresh) { WR.tired *= WALLS.back; BO.row = BO.rowT < WALLS.row ? BO.row + 1 : 0; m.boost((SD.cd > 0.5 ? 3 : Math.min(14, Math.max(0, v.x * sd - 6) * WALLS.turn)) * m.room(v.len())); } WR.on = found.s; WR.top = clamp(v.z + WALLS.gain, m.topSpeed() + 9, 112); WR.held = inp.grab; v.y = clamp(v.y * 0.5 + 4, -4, 13); v.x = 0; P.glide = false; P.jumps = 2; m.say('wall', sd); return; } }
      return;
    }
    WR.t += dt; WR.tired += dt / WALLS.legs; BO.rowT = 0; const sd = WR.side, f = face(sd, p.z + v.z * dt + 0.3, p.y), k = WR.tired, slip = clamp((k - WALLS.slip) / (1 - WALLS.slip), 0, 1); if (!inp.grab) WR.held = false;
    const off = (hop, up) => { WR.side = 0; WR.cool = 0.28; v.x = -sd * hop; v.y = Math.max(v.y, up * JUMP); P.dashT = 0; };
    if (inp.grab && !WR.held && WR.t > 0.16) {
      const best = m.sweet(); WR.tired += 0.06; if (slip) { off(9, 7); P.grabLock = 0.2; m.say('jump'); m.sloppy('LATE KICK'); return; } // his legs are gone: a weak push
      off(13, best ? 17 : 13); P.grabLock = 0.16; m.boost((best ? 9 : 4) * m.room(v.len())); P.perfect++; P.meter = Math.min(100, P.meter + 8); m.flip(); m.say('jump'); if (best) m.link('PERFECT KICK'); return;
    }
    if (k >= 1) { WR.side = 0; WR.cool = 0.5; v.x = -sd * 4; v.y = Math.min(v.y, -9); v.z *= 0.86; m.say('slipped'); m.sloppy('SLIPPED'); return; }
    if (f === null) { if (face(sd, p.z + 1.6, p.y) !== null) { v.y += G * dt; return; } WR.side = 0; WR.cool = 0.1; v.x = 0; P.dashT = 0; m.say('wallEnd'); return; } // the wall is over: he falls. The only jump is the one he presses before that
    if (inp.jx * sd > 0.5 && WR.t > 0.12) { off(9, slip ? 2 : 9); return; }
    p.x = f - sd * 0.52; v.x = 0; v.y += G * dt; v.y += ((slip ? -5 - slip * 20 : 2.5 - k * 3 + inp.jy * 8) - v.y) * Math.min(1, 4 * dt); if (!slip && v.z < WR.top) v.z += 22 * dt; else if (slip) v.z *= Math.exp(-0.5 * dt);
  };
  m.keepIn = () => { const p = P.p, q = W.half - 0.5; if (Math.abs(p.x) > q) { const sd = Math.sign(p.x); p.x = sd * q; if (P.v.x * sd > 0) P.v.x = 0; } };
  // on a roof GRAB always jumps. It also still counts a moment after running off the edge, or a moment before landing
  m.roofPress = dt => { const g = m.inp.grab; RP.age = g && !RP.was ? 0 : RP.age + dt; RP.was = g; if (!g || (RP.since += dt) > RJ.hold) RP.lock = false; if (P.rope || P.sling) { RP.age = 9; RP.coy = 0; } if (WR.side) RP.coy = 0; if ((RP.coy -= dt) > 0 && RP.age < 0.02) roofJump(0); };
  function roofJump(level) { const v = P.v, end = GR.on && GR.edge - P.p.z < 0.2 * Math.max(v.z, 30) || !GR.on; v.y = Math.max(v.y, level) + RJ.up * JUMP; RP.coy = 0; RP.age = 9; RP.lock = true; RP.since = 0; RP.n++; GR.on = false; m.flip(); m.say('jump'); if (end) m.link('OFF THE EDGE'); }
  m.roofStep = dt => {
    const p = P.p, v = P.v, level = -m.hillV(); if (P.rope || v.y - level > 7.5) return; // on a level roof over a falling road, level flight is up from the road
    for (let i = W.lo; i < W.hi; i++) { const s = S[i]; if (s.z - s.hz > p.z) break; if (!s.roof || s.z + s.hz < p.z || Math.abs(p.x - s.x) > s.hx + 0.3) continue; const t = s.y + s.hy + 0.5 + W.lift(s, p.z); if (p.y > t + 0.12 || p.y < t - 1.5) continue; if (s.sink && !s.t) { s.t = 0.001; m.say('creak', s); } if (GR.t === 0) { m.say('land', -v.y); if (GR.air > 0.15) m.landRoll(BO.fall); }
      p.y = t - 0.03; v.y = level; GR.on = true; if (ROL.t > 0) ROL.t -= dt; GR.edge = s.z + s.hz; P.jumps = 2; { const q = m.topSpeed() + 4; if (v.z < q && P.inv <= 0) v.z += Math.min(30, (q - v.z) * 3) * dt; } RP.coy = RJ.late; if (RP.age < RJ.early) roofJump(level); return; }
  };
  // only the last metre or so of an edge lets him through: he's eased over the top, under the bottom, or round the corner. Anything squarer is a hit
  m.edgeEase = dt => {
    if (!P.alive || WR.side || GR.on) return; const p = P.p, v = P.v, r = BODY.r; if (v.z < 15) return;
    for (let i = W.lo; i < W.hi; i++) { const s = S[i], f = s.z - s.hz - r, t = (f - p.z) / v.z; if (s.z - s.hz > p.z + v.z * EDGE.ahead + 2) break; if (t < 0 || t > EDGE.ahead || s.boing || s.cliff || m.breaks(s) || s.side === 0 && s.hy < 1.6 || Math.abs(p.x + v.x * t - s.x) > s.hx + r) continue;
      const y = p.y + v.y * t, sy = s.y + W.lift(s, f), top = sy + s.hy, bot = sy - s.hy, up = top + r + 0.12 - y, dn = y - (bot - r - 0.12); let go = 0; if (up > 0 && up < EDGE.over + r) go = up; else if (dn > 0 && dn < EDGE.over + r && bot > W.ground(p.x, f) + 4) go = -dn;
      if (!go) { if (up <= 0 || dn <= 0) continue; const xp = p.x + v.x * t, R = s.x + s.hx + r + 0.15 - xp, L = xp - (s.x - s.hx - r - 0.15), q = Math.min(R, L), sg = R < L ? 1 : -1, tx = xp + sg * q; if (q <= 0 || q > EDGE.side + r) continue;
        let shut = false; for (let j = W.lo; j < W.hi && !shut; j++) { const o = S[j]; if (o.z - o.hz > f + 6) break; if (o === s || o.z + o.hz < f - 1 || o.side === 0 && o.hy < 1.6) continue; const oy = o.y + W.lift(o, f); shut = Math.abs(tx - o.x) < o.hx + r - 0.05 && Math.abs(y - oy) < o.hy + r; } if (shut) continue; // the other side is walled off
        const k = Math.min(1, dt / Math.max(t, dt)); p.x += clamp(sg * q * k, -EDGE.fast * dt, EDGE.fast * dt); if (v.x * sg < 0) v.x -= v.x * k; return; }
      const k = Math.min(1, dt / Math.max(t, dt)), lev = -m.hillV(); p.y += clamp(go * k, -EDGE.max * dt, EDGE.max * dt); if ((v.y - lev) * go < 0) v.y += (lev - v.y) * k; return; }
  };
  m.bounce = (s, nx, ny) => { const v = P.v; if (P.rope) return; const up = s.boing * JUMP; if (v.y < up) v.y = up; v.z = Math.max(v.z, 30) + 5; v.x += nx * 8; if (Math.abs(ny) < 0.5) P.p.y += 1.2; P.jumps = 2; m.flip(); P.glide = false; if (P.kickT > 0) return; P.kickT = 0.4; m.say('bounce', s); };
  // into a cliff face-first: he scrambles up it. It costs his speed, it never stops the run
  m.scramble = s => { const v = P.v, up = s.y + s.hy + W.lift(s, P.p.z) + 2 - P.p.y; if (P.rope) m.release(false); m.WD.t = 0; P.glide = false; v.z = 3; v.x *= 0.4; v.y = Math.max(v.y, Math.sqrt(2 * GRAVITY.up * Math.max(1, up)) + 1); P.inv = 0.3; P.jumps = 2; m.say('scramble'); m.loseStreak(); };
  m.hillPull = dt => { const p = P.p, v = P.v, sl = (W.fall(p.z - 3) + W.fall(p.z + 3)) / 2; const own = W.true && P.rope ? 36 * v.z / Math.max(1, v.len()) : 0; if (sl < 0) v.z += -sl * ((v.z < 80 ? 44 : 0) - own) * dt; else v.z -= sl * (8 - own) * dt; if (v.z < 34 && P.inv <= 0) v.z += 16 * dt; }; // downhill turns into speed. On the rope a real slope already does part of it (own), so only the rest is added
  m.sinkStep = dt => { for (let i = W.lo; i < W.hi; i++) { const s = S[i]; if (!s.sink || !s.t) continue; s.t += dt; if (s.t < 0.35) continue; const k = s.t - 0.35, v = 6 + k * 34; s.y -= Math.min(v * dt, s.y + s.hy + 1); } }; // roofs that give way: they shake, then go
}
