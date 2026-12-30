// Momentum. While he chains, the air takes almost nothing; stop chaining and it takes it back. A long dive is the comeback. And the speed power-up.
import { clamp, lerp } from './math.mjs'; import { SPD, DIVE, RUSH, ROLL, POW, WIDE, CLEAN, RAIL } from './settings.mjs';
const MOVES = { CLEAN: 'swing', WIND: 'wind', 'PERFECT KICK': 'wall', KICK: 'wall', 'OFF THE EDGE': 'roof', ROLL: 'roll', DASH: 'dash', 'MID-AIR JUMP': 'jump', SLINGSHOT: 'sling', 'SIDE DASH': 'side', SMASH: 'smash', 'SKI LANDING': 'ski', 'RAIL KICK': 'rail', PHASE: 'phase', 'SUPER JUMP': 'leap', SLAM: 'slam', BOUNCE: 'bounce', 'SLOW TIME': 'slow' };
export const deepOf = drop => { const q = clamp((drop - DIVE.from) / (DIVE.full - DIVE.from), 0, 1); return q * q * (3 - 2 * q); };
export function speed(m) {
  const { P, W, CH, SK, BO, RUS, ROL, GR, WR, CW, AR } = m;
  // the faster he is, the less each thing adds: all of it up to 50, half at 75, next to nothing at 98. A chain of ten moves that up to 128
  m.room = sp => { const top = SPD.hard + SPD.more * CH.v; return lerp(Math.max(BO.dive > 0 ? 0.45 : 0, clamp((top - sp) / (top - SPD.easy), SPD.least, 1)), clamp((RUSH.cap - sp) / RUSH.span, 0.08, 1), RUS.w); };
  // and moves can only add so much in a while. Below 60 it's never asked
  m.paid = dv => { const sp = P.v.len(), free = clamp(60 - sp, 0, dv), k = Math.min(dv - free, BO.bank); BO.bank -= k * (1 - RUS.w); return lerp(free + k, dv, RUS.w); };
  m.boost = dv => { dv = m.paid(dv); if (!(dv > 0.05)) return; BO.left += dv; BO.rate = BO.left / SPD.ease; };
  m.power = () => lerp(clamp((POW.none - P.v.len()) / (POW.none - POW.all), POW.least, 1), 1, RUS.w); // a power adds all it has up to 50, half at 78, a nudge at 100
  m.powerMove = why => { if (CH.v > 0 && BO.last !== MOVES[why]) m.link(why); else { BO.last = MOVES[why]; m.say('power', why); } };
  m.reachK = () => clamp(P.v.len() / SPD.reach, 1, 1.45);
  m.airDrag = sp => { // how much of his speed the air takes in a second
    if (m.SN.on) return m.skiDrag(sp); if (m.RL.on) return (m.inp.jy > 0.35 ? RAIL.tuck : m.inp.jy < -0.35 ? RAIL.brake : RAIL.glide) * sp;
    if (!P.rope && AR.on && m.inp.jy < -0.35) return SPD.thick * sp;
    const k = clamp((SPD.grace + SPD.fade - BO.t) / SPD.fade, 0, 1) * (P.v.y < -20 || BO.dive > 0 ? 1 : clamp(CH.v / lerp(SPD.full, RUSH.full, RUS.w), 0, 1)), o = Math.max(0, sp - lerp(lerp(SPD.soft, DIVE.soft, BO.dive > 0 ? BO.deep : P.v.y < -20 ? deepOf(BO.drop) : 0), RUSH.soft, RUS.w)) / 30; return lerp(SPD.thick, SPD.thin, k) * sp + o * o * 0.5;
  };
  // what a clean move is worth: more the longer the chain, more for something new, less for the same thing again, nothing for hopping on the spot
  m.kickFor = why => {
    const k = MOVES[why] || 'other', far = P.p.z - BO.z > 18, same = k === BO.last, mix = same ? (k === 'swing' ? 0.75 : k === 'wall' ? 1 : 0.35) : k === BO.prev ? 1.15 : 1.4;
    BO.prev = same ? BO.prev : BO.last; BO.last = k; BO.t = 0; if (!far) return 0; BO.z = P.p.z; return (3 + CH.v * 0.9 + (k === 'wall' ? Math.min(BO.row, 6) * 1.5 : 0)) * mix * m.room(P.v.len());
  };
  // the window for a clean release opens on both sides the quicker he swings round, by the quickest moment of this swing
  const q = () => Math.max(0.5 * clamp((CW.v - WIDE.from) / (WIDE.full - WIDE.from), 0, 1), clamp((CW.w - WIDE.slow) / (WIDE.quick - WIDE.slow), 0, 1));
  m.swingAngle = () => Math.atan2(P.v.y, P.v.z) * 57.3;
  m.inWindow = () => !!P.rope && P.swingT > 0.2 && P.v.z > 0 && m.swingAngle() >= lerp(CLEAN[0], WIDE.low, q()) && m.swingAngle() <= lerp(CLEAN[1], WIDE.high, q());
  m.speedStep = (dt, air) => { // before everything else in a step
    const v = P.v; if (W.rush || RUS.w > 0) rushStep(dt); SK.through = Math.max(0, SK.through - dt);
    if (P.rope) { CW.v = Math.max(CW.v, v.len()); CW.w = Math.max(CW.w, v.len() / Math.max(8, P.ropeL)); } else CW.v = CW.w = 0;
    BO.bank = Math.min(SPD.bank, BO.bank + SPD.refill * (1 + CH.v * SPD.flow) * dt);
    { const y = P.p.y + W.roadY(P.p.z), wy = air ? v.y : v.y + m.hillV(); if (P.rope || GR.on || WR.side || wy > 0) BO.top = y; BO.top = Math.max(BO.top, y); BO.drop = BO.top - y; }
    BO.rowT += dt; BO.dive -= dt; BO.fall = -(air ? v.y : v.y + m.hillV()); if (BO.fall < 20 || P.rope || GR.on) BO.t += dt; // a long dive isn't stalling
    if (BO.t > SPD.keep && CH.v > 0) { BO.t -= SPD.step; CH.v--; SK.n = Math.min(SK.n, CH.v); if (!CH.v) BO.last = BO.prev = ''; } // no move for a while: the chain runs down one by one
    if (ROL.t > 0 && !GR.on && GR.air > 0.05) ROL.t = 0;
    if (BO.left <= 0) return; const dv = Math.min(BO.left, BO.rate * dt), sp = v.len(); BO.left -= dv; if (BO.left < 0.01) BO.left = 0;
    if (P.rope || WR.side) { if (sp > 1) v.scale(1 + dv / sp); } else { const x = v.x * 0.2, y = Math.max(0, v.y) * 0.2, z = Math.max(v.z, 5), l = Math.hypot(x, y, z); v.x += x / l * dv; v.y += y / l * dv; v.z += z / l * dv; }
  };
  // a dive onto a roof becomes a roll, and a third of the fall becomes speed along it
  m.landRoll = fall => {
    if (fall < (m.inp.jy > 0.35 ? ROLL.dive : ROLL.fall)) return; ROL.t = ROLL.time; ROL.n++; const g = Math.min(ROLL.max, fall * ROLL.keep) * m.room(P.v.len()); m.boost(g); BO.t = 0; m.say('roll');
    if (P.p.z - ROL.z > 30 || !ROL.z) { ROL.z = P.p.z; m.link('ROLL'); }
  };
  function rushStep(dt) { // measured against the whole line since the last step, so no speed can skip it
    const p = P.p, a = RUS.a, k = W.rush; if (k !== RUS.of) { RUS.of = k; RUS.taken = false; } if (k && !RUS.taken && P.alive) {
      const dx = p.x - a.x, dy = p.y - a.y, dz = p.z - a.z, L2 = dx * dx + dy * dy + dz * dz, t = !L2 || L2 > 900 ? 1 : clamp(((k.x - a.x) * dx + (k.y - a.y) * dy + (k.z - a.z) * dz) / L2, 0, 1);
      if (Math.hypot(k.x - a.x - dx * t, k.y - a.y - dy * t, k.z - a.z - dz * t) < RUSH.reach) { RUS.taken = true; RUS.t = RUSH.time; RUS.n++; BO.left += RUSH.kick; BO.rate = BO.left / 0.35; BO.t = 0; P.meter = 100; m.say('rush'); } }
    a.copy(p); if (RUS.t > 0) { RUS.t -= dt; RUS.w = Math.min(1, RUS.w + dt / RUSH.in); if (RUS.t <= 0) { RUS.t = 0; m.say('rushOff'); } } else if (RUS.w > 0) RUS.w = Math.max(0, RUS.w - dt / RUSH.out);
  }
}
