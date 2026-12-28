// The powers that came after the first four. They sit in the same slot, and without them nothing here ever runs.
import { BODY, SKILL, PHASE, LEAP, SLAM, BOUNCE, SLOW } from './settings.mjs';
export function powers(m) {
  const { P, W, WR, GR, SL, RP } = m; let hid = -1;
  // PHASE. For a moment nothing he meets is there for him: walls, roofs, falling pieces. The ground still is. He can't take hold of anything either.
  // While it runs the step sees an empty world: hide() before it, show() after it
  m.phased = () => P.phase > 0; m.hide = () => { if (P.phase > 0) { hid = W.hi; W.hi = W.lo; } }; m.show = () => { if (hid >= 0) { W.hi = hid; hid = -1; } };
  m.inside = () => { const p = P.p, r = BODY.r; for (let i = W.lo; i < W.hi; i++) { const s = W.solids[i]; if (s.gone || Math.abs(p.z - s.z) > s.hz + r || Math.abs(p.x - s.x) > s.hx + r || Math.abs(p.y - s.y - W.lift(s, p.z)) > s.hy + r) continue; return true; } return m.leanTouch(); };
  m.phaseGo = () => { P.meter -= SKILL.phase; m.release(false); WR.side = 0; WR.cool = 0.2; GR.on = false; SL.on = false; P.phase = PHASE.time; P.stuck = 0; m.say('skill', 'phase'); m.powerMove('PHASE'); };
  // SUPER JUMP. Straight up, higher than most things stand, and the speed he had ahead stays his the whole way up
  m.leapGo = () => { P.meter -= SKILL.leap; m.release(false); WR.side = 0; WR.cool = 0.3; GR.on = false; SL.on = false; P.glide = false; RP.coy = 0; P.leap = LEAP.keep; P.leapUp = LEAP.keep - LEAP.hold; P.climbs = false; P.leapV = Math.max(P.v.z, 0); P.inv = Math.max(P.inv, 0.2); m.flip(); m.say('skill', 'leap'); m.powerMove('SUPER JUMP'); };
  m.leapStep = dt => { // after each step of the way up: the climb, and his speed ahead as it was. Taking hold of something, a wall under his feet or a hit ends it
    if (!(P.leap > 0)) return; const v = P.v; if (P.rope || WR.side || GR.on || !P.climbs && v.z < P.leapV - 12) { P.leap = 0; return; } P.leap -= dt; if (!P.climbs && P.leap > P.leapUp) { m.toWorld(); v.y = LEAP.v; m.toRoad(); } v.z = Math.max(v.z, P.leapV); };
  const loose = () => { m.release(false); WR.side = 0; WR.cool = 0.3; GR.on = false; SL.on = false; P.glide = false; RP.coy = 0; };
  // SLAM. Straight down, and just over whatever is under him all that height turns into speed ahead
  const under = () => { const p = P.p; let y = W.ground(p.x, p.z); for (let i = W.lo; i < W.hi; i++) { const s = W.solids[i]; if (s.z - s.hz > p.z + 1) break; if (s.gone || s.z + s.hz < p.z - 1 || Math.abs(p.x - s.x) > s.hx + 1) continue; const t = s.y + s.hy + W.lift(s, p.z); if (t < p.y + 0.5 && t > y) y = t; } return y; };
  m.slamGo = () => { P.meter -= SKILL.slam; loose(); P.slam = 1; P.slamY = P.p.y; P.slamV = Math.max(P.v.z, 0); m.say('skill', 'slam'); };
  m.slamStep = () => { if (!P.slam) return; const v = P.v; if (P.rope || WR.side || GR.on) { P.slam = 0; return; } const h = P.p.y - under(); if (h > SLAM.near) { m.toWorld(); v.y = -Math.min(SLAM.v, Math.max(30, (h - SLAM.near) * 60)); m.toRoad(); v.z = Math.max(P.slamV * SLAM.ahead, Math.min(v.z, P.slamV * SLAM.ahead)); return; }
    const drop = Math.max(0, P.slamY - P.p.y); P.slam = 0; m.toWorld(); v.y = SLAM.up; m.toRoad(); v.z = Math.max(P.slamV, Math.min(SLAM.top, P.slamV + Math.min(SLAM.most, drop * SLAM.give))); P.inv = Math.max(P.inv, 0.25); P.kickT = 0; m.say('slammed', drop); if (drop > SLAM.link) m.powerMove('SLAM'); };
  // BOUNCE. The next thing he runs into throws him up instead of hurting him, the ground too. Up a wall he keeps the speed he came with and has it again over the top
  m.bounceGo = () => { P.meter -= SKILL.bounce; P.bounce = BOUNCE.armed; m.say('skill', 'bounce'); };
  m.thrown = fall => { if (!(P.bounce > 0)) return false; const vz = Math.max(P.v.z, m.SK.preZ, 20); P.bounce = 0; loose(); m.toWorld(); P.v.y = Math.min(BOUNCE.most, BOUNCE.up + Math.max(0, fall) * BOUNCE.back * 0.5); m.toRoad(); P.leap = BOUNCE.hold; P.leapV = vz; P.leapUp = 0; P.climbs = true; P.inv = Math.max(P.inv, BOUNCE.hold); m.flip(); m.say('thrown'); m.powerMove('BOUNCE'); return true; };
  // SLOW TIME. Everything goes slower but the clock
  m.slowGo = () => { P.meter -= SKILL.slow; P.slowT = SLOW.time; m.say('skill', 'slow'); m.powerMove('SLOW TIME'); };
  m.slowed = rdt => { if (!(P.slowT > 0)) return 1; P.slowT -= rdt; if (P.slowT <= 0) { P.slowT = 0; m.say('slowEnd'); } const k = P.slowT < 0.25 ? 1 - P.slowT / 0.25 * (1 - SLOW.k) : SLOW.k; P.time += rdt * (1 - k); return k; };
  // time is up. Outside he is solid again; inside he stays loose for as long as the bar lasts, and with an empty bar that's the end of the run
  m.phaseStep = dt => { if (!(P.phase > 0)) return; P.phase -= dt; if (P.phase > 0) return; if (!m.inside()) { P.phase = P.stuck = 0; m.say('phaseEnd'); return; } P.phase = 1e-6; if (!P.stuck) m.say('stuck'); P.stuck += dt; P.meter -= PHASE.drain * dt; if (P.meter <= 0) { P.meter = 0; m.die('STUCK INSIDE'); } };
}
