// One step of 1/120 s, in the order the frozen game runs it, and what happens when he touches something.
import { clamp, lerp } from './math.mjs'; import { GRAVITY, BODY, SPD, RUSH, SLIDE } from './settings.mjs';
const G = GRAVITY.base;
export function body(m) {
  const { P, W, SK, WR, GR, SL, RP, AR, SD, RUS } = m, S = W.solids;
  function trainHit(s, y, top) { if (!s.train || y > top - 0.6) return false; if (P.alive) { P.hits++; m.end('HIT BY THE TRAIN'); } return true; } // its front or side ends the run. Its roof is a roof
  function move(dt) {
    const v = P.v, p = P.p, inp = m.inp, free = !P.rope && !P.sling, diving = free && !P.glide && inp.jy > 0.35, spreading = free && !P.glide && inp.jy < -0.35; let g = G;
    if (P.glide) g *= 0.2; else if (diving) g *= 1 + 0.9 * inp.jy; else if (spreading) g *= 0.5; if (P.sling) g *= 0.15;
    if (AR.on) m.toWorld(); v.y -= g * dt; if (!P.rope) m.airSteer(dt); else v.x *= Math.exp(-(inp.jx ? 0.6 : 1.5) * dt);
    if (diving) v.z += 6 * inp.jy * dt; if (spreading) { const sf = m.slowFall(dt); if (v.y < -sf) v.y = lerp(v.y, -sf, 1 - Math.exp(-5 * dt)); v.z -= 2 * dt; }
    if (P.glide) { if (v.y < -3) v.y = lerp(v.y, -3, 1 - Math.exp(-7 * dt)); if (v.z < 36) v.z += 12 * dt; P.meter -= 20 * dt; if (P.meter <= 0) { P.meter = 0; P.glide = false; } }
    m.steerClear(dt); const sp = v.len(); v.scale(Math.exp(-m.airDrag(sp) * dt)); if (P.rope) m.swingStep(dt); else if (AR.on) m.airMove(dt); else p.add(v, dt);
    const s2 = v.len(), vmax = lerp(SPD.cap, RUSH.cap, RUS.w); if (s2 > vmax && !(P.leap > 0)) v.scale(vmax / s2); const r = BODY.r; P.kickT -= dt;
    for (let i = W.lo; i < W.hi; i++) { const s = S[i], turned = W.bent && W.enter(s, p, v); const over = touch(s, dt, r); if (turned) W.leave(s, p, v); if (over) return; }
    leanOn(); ropeHolds();
    { const low = W.ground(p.x, p.z) + (P.rope || SL.off < 0.4 && v.y > 0 ? SLIDE.foot - 0.1 : BODY.stand); if (p.y < low && !(W.ski && !P.rope && m.onSnow(p.x, p.z))) { p.y = low; if (!m.thrown(-v.y)) m.die('FELL'); } }
  }
  function touch(s, dt, r) { // one box. On a bend the world hands him over as the box sees him, so a turned box is met exactly
    const v = P.v, p = P.p; { if (Math.abs(p.z - s.z) > s.hz + r || Math.abs(p.x - s.x) > s.hx + r) return; const sy = s.y + W.lift(s, p.z); if (Math.abs(p.y - sy) > s.hy + r) return;
      let nx = p.x - clamp(p.x, s.x - s.hx, s.x + s.hx), ny = p.y - clamp(p.y, sy - s.hy, sy + s.hy), nz = p.z - clamp(p.z, s.z - s.hz, s.z + s.hz); const dd = Math.hypot(nx, ny, nz); if (dd >= r) return;
      if (dd < 1e-4) { const ox = s.hx - Math.abs(p.x - s.x), oy = s.hy - Math.abs(p.y - sy), oz = s.hz - Math.abs(p.z - s.z); nx = ny = nz = 0; if (ox <= oy && ox <= oz) { nx = Math.sign(p.x - s.x) || 1; p.x = s.x + nx * (s.hx + r); } else if (oy <= oz) { ny = Math.sign(p.y - sy) || 1; p.y = sy + ny * (s.hy + r); } else { nz = Math.sign(p.z - s.z) || -1; p.z = s.z + nz * (s.hz + r); } }
      else { nx /= dd; ny /= dd; nz /= dd; const pen = r - dd; p.x += nx * pen; p.y += ny * pen; p.z += nz * pen; }
      const vn = v.x * nx + v.y * ny + v.z * nz, thin = s.side === 0 && s.hy < 1.6;
      if (vn < 0 && thin && Math.abs(nz) > 0.6) { if (p.y > sy) { p.y = sy + s.hy + r; v.y = Math.max(v.y, 5); } else { p.y = sy - s.hy - r; v.y = Math.min(v.y, 0); } p.z = Math.max(p.z, s.z - s.hz + 0.05); return; } // beams and bridges: he glances over or under and keeps his speed
      if (trainHit(s, p.y, sy + s.hy)) return true; if (s.boing) { if (vn < 0) { v.x += nx * -vn; v.y += ny * -vn; v.z += nz * -vn; } m.bounce(s, nx, ny); return; } if (vn >= 0) return; if (P.bounce > 0 && (-vn > 6 || ny > 0.6) && Math.abs(nx) < 0.7 && m.thrown(ny > 0.6 ? -v.y : 0)) return;
      const headOn = nz < -0.6 && !thin, ex = Math.min(Math.abs(p.x - (s.x - s.hx)), Math.abs(p.x - (s.x + s.hx))), ey = sy + s.hy - p.y;
      if (headOn && ex < 1.1 && Math.abs(p.x - s.x) > s.hx - 1.1) { const sg = p.x < s.x ? -1 : 1; p.x = s.x + sg * (s.hx + r + 0.05); v.x = sg * Math.max(Math.abs(v.x), 5); return; } // the very edge of a face slides him round it
      if (headOn && ey < 1.2) { p.y = sy + s.hy + r + 0.05; v.y = Math.max(v.y, 5); return; } if (headOn && s.cliff && -vn > 6) { m.scramble(s); return; }
      if (headOn && -vn > 15 && (P.inv <= 0 || m.breaks(s))) { SK.lastS = s; v.x -= vn * nx * 1.2; v.y -= vn * ny * 1.2; v.z -= vn * nz * 1.2; m.hit(nx, ny, nz, false); }
      else { v.x -= vn * nx; v.y -= vn * ny; v.z -= vn * nz; if (Math.abs(nx) > 0.6) { v.x += nx * 2.5; if (v.z > 0) v.z += 1.2; if (-vn > 7 && P.kickT <= 0) { P.kickT = 1.2; m.say('clank'); } } if (ny > 0.7) v.y = Math.max(v.y, 7); }
    }
  }
  m.leanTouch = () => W.leaning.some(f => (f.state === 1 || f.state === 3) && Math.abs(f.z - P.p.z) <= 20 && !!leanHit(f));
  function leanOn() { if (P.phase > 0) return;
    const v = P.v, p = P.p; for (const f of W.leaning) { if ((f.state !== 1 && f.state !== 3) || Math.abs(f.z - p.z) > 20) continue; const n = leanHit(f); if (n) { if (P.inv <= 0) m.hit(n.x, n.y, n.z, true); p.add(n, 1); const vn = v.x * n.x + v.y * n.y + v.z * n.z; if (vn < 0) v.add(n, -vn * 1.3); } }
  }
  function ropeHolds() {
    const v = P.v, p = P.p; if (P.rope && P.taut) { // a wall can nudge him; the rope stays its length
      const q = P.rope; let nx = p.x - q.px, ny = p.y - q.py, nz = p.z - q.pz; const d = Math.hypot(nx, ny, nz) || 1;
      if (d > P.ropeL) { nx /= d; ny /= d; nz /= d; p.set(q.px + nx * P.ropeL, q.py + ny * P.ropeL, q.pz + nz * P.ropeL); const out = v.x * nx + v.y * ny + v.z * nz; if (out > 0) { v.x -= nx * out; v.y -= ny * out; v.z -= nz * out; } } }
  }
  const finish = () => { if (W.goal && P.p.z >= W.goal.z && m.mode === 'play') { m.mode = 'clearing'; m.release(false); m.say('finish', P.time); } };
  m.step = dt => {
    if (m.RL.on) { SK.lastS = null; SK.preZ = P.v.z; m.sideStep(dt); m.railRide(dt, move); m.leapStep(dt); m.slamStep(); finish(); return; }
    const v = P.v, p = P.p, air = !P.rope && !WR.side && !GR.on && !P.sling; if (air) m.toWorld(); else AR.t = 0;
    m.speedStep(dt, air); m.sideStep(dt); SK.lastS = null; SK.preZ = v.z; if (P.inv <= 0 && !P.rope) { const top = m.topSpeed(); if (v.z < top) v.z += Math.min(30, (top - v.z) * 1.8) * dt; }
    m.arcStep(dt); if (!WR.side && !GR.on && (P.glide || P.sling)) v.y += G * GRAVITY.light * (P.glide ? 0.2 : 1) * dt;
    for (const f of W.fast) if (p.z > f.z0 && p.z < f.z1 && p.x > f.x0 && p.x < f.x1 && p.y > f.y0) { const q = m.topSpeed() + 15; if (v.z < q && P.inv <= 0) v.z += Math.min(40, (q - v.z) * 2.4) * dt; break; }
    if (W.hill) m.hillPull(dt); m.roofPress(dt); if (!P.rope) { if (SL.on && SL.roof) RP.coy = 0; SL.on = false; SL.off += dt; if (SL.off > 0.25) SL.t = 0; }
    if (W.wind) m.windStep(dt); if (air) m.toRoad(); m.edgeEase(dt); m.wallRun(dt); m.keepIn();
    GR.on = false; AR.on = air && !WR.side && !P.rope; move(dt); AR.on = false; m.roofStep(dt); if (W.ski && P.alive) m.skiStep(dt); m.sinkStep(dt); m.leapStep(dt); m.slamStep(); if (W.rails && P.alive) m.railCatch(dt); finish();
    GR.t = GR.on ? GR.t + dt : 0; GR.air = GR.on ? 0 : (GR.air || 0) + dt;
  };
  // chimneys that fall across the way
  const pose = f => { const th = f.side > 0 ? f.ang : -f.ang, px = f.x - f.side * f.w / 2, ox = f.side * f.w / 2, oy = f.h / 2, c = Math.cos(th), s = Math.sin(th); return { th, cx: px + ox * c - oy * s, cy: ox * s + oy * c + (f.y0 || 0) }; };
  m.leanPose = pose;
  m.leanStep = (dt, z) => { for (const f of W.leaning) { if (f.state > 1) continue; if (!f.state) { if (z > f.z - Math.max(200, P.v.z * 5) && z < f.z + 30) { f.state = 1; f.angV = 0.05; m.say('lean', f); } } else { f.angV += (1.3 * Math.sin(f.ang + 0.06) + 0.15) * dt; f.ang += f.angV * dt; if (f.ang >= Math.PI / 2 - 0.08) { f.state = 2; m.say('fallen', f); } } } };
  function leanHit(f) {
    const q = pose(f), c = Math.cos(-q.th), s = Math.sin(-q.th), rx = P.p.x - q.cx, ry = P.p.y - q.cy, rz = P.p.z - f.z, lx = rx * c - ry * s, ly = rx * s + ry * c, hx = f.w / 2, hy = f.h / 2, hz = f.d / 2, r = 0.8; let nx = lx - clamp(lx, -hx, hx), ny = ly - clamp(ly, -hy, hy), nz = rz - clamp(rz, -hz, hz); const dd = Math.hypot(nx, ny, nz); if (dd > r) return null;
    if (dd < 1e-4) { nx = -f.side; ny = 0; nz = 0; } else { nx /= dd; ny /= dd; nz /= dd; } const c2 = Math.cos(q.th), s2 = Math.sin(q.th); return { x: nx * c2 - ny * s2, y: nx * s2 + ny * c2, z: nz };
  }
}
