// Between grabs: gravity and the arc, steering, slow fall, the side dash, and the four powers.
import { clamp, lerp, smooth, Vec } from './math.mjs'; import { ASSIST, GRAVITY, FALL, JUMP, STEER, SIDE, AIR, SKILL, SLING, SKI } from './settings.mjs';
const G = GRAVITY.base, sideV = t => { const off = smooth((t - SIDE.hold) / SIDE.down); return SIDE.v * smooth(t / SIDE.up) * (1 - off) + SIDE.keep * off; }, dir = new Vec();
export function air(m) {
  const { P, W, AR, ST, SD, WR, GR, BO, RUS } = m, brakeLeft = () => clamp(1 - (AR.t - AIR.hold) / AIR.fade, 0, 1);
  // heights are kept from the road up, so in the air his up-and-down speed is turned into real speed, everything acts on that, and it's turned back
  m.hillV = () => W.slope(P.p.z) * P.v.z; m.toWorld = () => { P.v.y += m.hillV(); }; m.toRoad = () => { P.v.y -= m.hillV(); };
  m.airMove = dt => { const p = P.p, h = W.roadH(p.z); p.add(P.v, dt); p.y -= W.roadH(p.z) - h; m.toRoad(); };
  m.slowFall = dt => { if (!AR.on) return 8; AR.t += dt; const k = 1 - brakeLeft(); return AIR.cap + 60 * k * k; };
  // letting go: the same speed up and forward, and from there one clean curve that bends over the top without a kick
  // the sharper dive and the heavier middle are for flying. Right after a hit, and in a jump on skis, he falls as he always did
  const flying = () => !(P.inv > 0.3) && !(W.ski && m.SN.off < SKI.air);
  m.arcStep = dt => {
    if (WR.side || GR.on || P.glide || P.sling) return; const v = P.v, jy = m.inp.jy; if (P.rope) { v.y -= (GRAVITY.up - G) * dt; return; } if (v.y > 0) v.y *= Math.exp(m.airDrag(v.len()) * dt);
    const own = flying(), f = clamp((6 - v.y) / 16, 0, 1), g = lerp(GRAVITY.up, GRAVITY.down, f * f * (3 - 2 * f));
    if (jy > 0.35) v.y -= (GRAVITY.up - G + (own ? FALL.dive : 0) * clamp((jy - 0.2) * 2, 0, 1) * (1 - smooth((-v.y / FALL.until - 0.5) * 2))) * dt; else if (jy < -0.35) v.y -= (g * (1 - AIR.ease * brakeLeft()) - G * 0.5) * dt;
    else { const k = Math.max(0, 1 - Math.abs(v.y) / GRAVITY.hangAt), g = lerp(GRAVITY.up, own ? FALL.fall : GRAVITY.down, f * f * (3 - 2 * f)); v.y -= (g * (1 - GRAVITY.hang * k * k * (3 - 2 * k)) - G) * dt; }
  };
  // the stick asks for a sideways speed and he heads for it, quicker when he turns round or lets go than when he pushes
  m.airSteer = dt => {
    const jx = m.inp.jx, own = m.sideOn() ? SIDE.onTop && -jx * SD.dir > 0 ? SD.dir * sideV(SD.t) : null : 0; if (own === null) { ST.a = 0; return; } // a side dash the way he steers comes on top; any other dash is just the dash
    const v = P.v, s = -jx, a = Math.abs(s); let want;
    if (!a) want = WR.cool > 0 ? 0 : -v.x * STEER.stop;
    else { const q = STEER.quick, to = s * Math.min(Math.max(STEER.max, v.z * STEER.wide), STEER.base + Math.max(0, v.z) * STEER.k), x = v.x - own, same = to * x > 0; want = (to - x) * (same && Math.abs(x) > Math.abs(to) ? 1.5 : (x * s < 0 ? STEER.back : STEER.push) * q); }
    ST.a += (want - ST.a) * (1 - Math.exp(-STEER.ease * STEER.quick * dt)); v.x += ST.a * dt;
  };
  m.ropeSteer = dt => { const jx = m.inp.jx, q = STEER.quick * clamp(P.v.len() / 72, 1, 1.5); ST.a += (-jx * (jx * P.v.x > 0 ? 50 : 35) * q - ST.a) * (1 - Math.exp(-STEER.ease * STEER.quick * dt)); return ST.a * dt; };
  m.steerClear = dt => { // look a little way ahead and ease him away from walls before he gets there
    const p = P.p, v = P.v, T = 0.55, k0 = dt * (0.15 + 0.85 * ASSIST);
    for (let i = W.lo; i < W.hi; i++) { const s = W.solids[i]; if (s.side === 0 && s.hy < 1.6 || m.breaks(s) || s.cliff) continue; const sy = s.y + W.lift(s, p.z); if (p.y > sy + s.hy + 1 || p.y < sy - s.hy - 1) continue; const zf = p.z + Math.max(v.z, 0) * T; if (zf < s.z - s.hz - 1 || p.z > s.z + s.hz + 1) continue; const out = Math.abs(p.x - s.x) - s.hx;
      if (out > 0) { if (out > 6) continue; const sg = Math.sign(p.x - s.x) || 1, vin = -v.x * sg; if (out < 1.8) v.x += sg * 16 * k0; if (vin > 0) { const t = Math.max(0, out - 0.9) / vin; if (t < T) { const k = 1 - t / T; v.x += sg * k * (42 + vin * 2.4) * k0; } } }
      else if (p.z < s.z - s.hz && v.z > 0) { const t = Math.max(0, s.z - s.hz - p.z - 0.9) / v.z; if (t < T) { const k = 1 - t / T, l = (s.x - s.hx) - p.x, r = (s.x + s.hx) - p.x; v.x += (Math.abs(l) < Math.abs(r) ? -1 : 1) * k * 55 * k0; const over = sy + s.hy - p.y; if (over > 0 && over < 9) v.y += k * 36 * k0; } } }
  };
  // side dash: about 10 m in a third of a second. Added to what he's doing and taken off again, so his way forward is never touched
  m.sideOn = () => SD.t < SIDE.hold + SIDE.down; m.sideSpeed = () => m.sideOn() ? SD.dir * sideV(SD.t) : 0;
  m.sideAsk = dt => {
    const inp = m.inp; SD.cd -= dt; SD.wantT -= dt; if (inp.side) { SD.want = inp.side; SD.wantT = SIDE.buffer; inp.side = 0; } if (!SD.want) return; if (SD.wantT <= 0) { SD.want = 0; m.say('deny'); return; } // pressed a moment too early still counts
    if (SD.cd > 0 || !P.alive || P.sling || P.inv > 0.6) return; let d = SD.want; SD.want = 0;
    if (d === 2) { const hz = m.hazard(1.2); d = Math.abs(inp.jx) > 0.15 ? Math.sign(inp.jx) : hz.s ? -Math.sign(hz.x - P.p.x) || 1 : 1; } // the phone's one button goes the way the stick leans, or round what's ahead
    if (WR.side) { if (-d === WR.side) return; WR.side = 0; WR.cool = 0.3; } SD.t = 0; SD.dir = -d; SD.cd = SIDE.cool; SD.n++; m.say('sideDash', d); m.powerMove('SIDE DASH');
  };
  m.sideStep = dt => { if (!m.sideOn()) return; if (WR.side || !P.alive) { SD.t = 9; return; } const a = sideV(SD.t); SD.t += dt; P.v.x += (sideV(SD.t) - a) * SD.dir; if (P.rope) P.rope.px += SD.dir * sideV(SD.t) * dt * 0.8; };
  const ahead = () => { const vz = Math.max(P.v.z, 8); return dir.set(clamp(P.v.x / vz, -0.5, 0.5) - m.inp.jx * 0.35, 0, 1).norm(); };
  m.powers = () => {
    const inp = m.inp, v = P.v, S = P.skill;
    if (S === 'dash' && inp.skillPress) { if (P.meter >= SKILL.dash) { P.meter -= SKILL.dash; m.release(false); ahead(); m.toWorld(); v.add(dir, 22 * m.power()); if (v.y < 3) v.y = 3; m.toRoad(); P.inv = Math.max(P.inv, 0.25); P.dashT = 0.35; m.say('skill', S); m.powerMove('DASH'); } else m.say('deny'); }
    if (S === 'jump' && inp.skillPress) { if (P.jumps > 0 && P.meter >= SKILL.jump) { P.meter -= SKILL.jump; P.jumps--; m.release(false); m.toWorld(); v.y = Math.max(v.y, 0) + 17 * JUMP; v.z += 3; m.toRoad(); P.dashT = 0.3; m.say('skill', S); m.powerMove('MID-AIR JUMP'); } else m.say('deny'); }
    if (S === 'glide') { if (inp.skillPress && P.meter < 3) m.say('deny'); if (!inp.skill) AR.spent = false; else if (P.glide && P.meter < 0.5) AR.spent = true; P.glide = !!inp.skill && P.meter > 0 && !AR.spent; if (P.glide && P.rope) m.release(true); }
    if (S === 'sling') { if (inp.skillPress && !P.sling) { if (P.meter >= SKILL.sling) { P.sling = true; P.slingT = 0; m.release(false); m.say('pull'); } else m.say('deny'); }
      if (P.sling && (!inp.skill || P.slingT > 1)) { const k = Math.min(P.slingT, SLING.full) / SLING.full; ahead(); m.toWorld(); v.add(dir, (SLING.tap + k * (SLING.add - SLING.tap)) * m.power()); v.y = Math.max(v.y, 4 + k * 10); m.toRoad(); BO.dive = Math.max(BO.dive, 1.5 * k); BO.t = 0; P.meter -= SKILL.sling; P.sling = false; P.dashT = 0.5; P.inv = Math.max(P.inv, 0.3); m.say('skill', S); m.powerMove('SLINGSHOT'); } }
    if (S === 'phase' && inp.skillPress && !(P.phase > 0)) { if (P.meter >= SKILL.phase) m.phaseGo(); else m.say('deny'); }
    if (S === 'leap' && inp.skillPress && !(P.leap > 0)) { if (P.meter >= SKILL.leap) m.leapGo(); else m.say('deny'); }
    if (inp.skillPress && (S === 'slam' && !P.slam || S === 'bounce' && !(P.bounce > 0) || S === 'slow' && !(P.slowT > 0))) { if (P.meter >= SKILL[S]) m[S + 'Go'](); else m.say('deny'); }
    inp.skillPress = false; inp.skillRelease = false;
  };
}
