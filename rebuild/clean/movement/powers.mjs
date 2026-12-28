// The powers that came after the first four. They sit in the same slot, and without them nothing here ever runs.
import { BODY, SKILL, PHASE, LEAP } from './settings.mjs';
export function powers(m) {
  const { P, W, WR, GR, SL, RP } = m; let hid = -1;
  // PHASE. For a moment nothing he meets is there for him: walls, roofs, falling pieces. The ground still is. He can't take hold of anything either.
  // While it runs the step sees an empty world: hide() before it, show() after it
  m.phased = () => P.phase > 0; m.hide = () => { if (P.phase > 0) { hid = W.hi; W.hi = W.lo; } }; m.show = () => { if (hid >= 0) { W.hi = hid; hid = -1; } };
  m.inside = () => { const p = P.p, r = BODY.r; for (let i = W.lo; i < W.hi; i++) { const s = W.solids[i]; if (s.gone || Math.abs(p.z - s.z) > s.hz + r || Math.abs(p.x - s.x) > s.hx + r || Math.abs(p.y - s.y - W.lift(s, p.z)) > s.hy + r) continue; return true; } return m.leanTouch(); };
  m.phaseGo = () => { P.meter -= SKILL.phase; m.release(false); WR.side = 0; WR.cool = 0.2; GR.on = false; SL.on = false; P.phase = PHASE.time; P.stuck = 0; m.say('skill', 'phase'); m.powerMove('PHASE'); };
  // SUPER JUMP. Straight up, higher than most things stand, and the speed he had ahead stays his the whole way up
  m.leapGo = () => { P.meter -= SKILL.leap; m.release(false); WR.side = 0; WR.cool = 0.3; GR.on = false; SL.on = false; P.glide = false; RP.coy = 0; P.leap = LEAP.keep; P.leapV = Math.max(P.v.z, 0); P.inv = Math.max(P.inv, 0.2); m.flip(); m.say('skill', 'leap'); m.powerMove('SUPER JUMP'); };
  m.leapStep = dt => { // after each step of the way up: the climb, and his speed ahead as it was. Taking hold of something, a wall under his feet or a hit ends it
    if (!(P.leap > 0)) return; const v = P.v; if (P.rope || WR.side || GR.on || v.z < P.leapV - 12) { P.leap = 0; return; } P.leap -= dt; if (P.leap > LEAP.keep - LEAP.hold) { m.toWorld(); v.y = LEAP.v; m.toRoad(); } v.z = Math.max(v.z, P.leapV); };
  // time is up. Outside he is solid again; inside he stays loose for as long as the bar lasts, and with an empty bar that's the end of the run
  m.phaseStep = dt => { if (!(P.phase > 0)) return; P.phase -= dt; if (P.phase > 0) return; if (!m.inside()) { P.phase = P.stuck = 0; m.say('phaseEnd'); return; } P.phase = 1e-6; if (!P.stuck) m.say('stuck'); P.stuck += dt; P.meter -= PHASE.drain * dt; if (P.meter <= 0) { P.meter = 0; m.die('STUCK INSIDE'); } };
}
