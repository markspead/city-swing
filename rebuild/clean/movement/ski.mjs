// Skis. Only where the world says there is a ski run; everywhere else nothing here is ever asked. He lands on the snow with the speed he fell with, the slope pulls, the stick carves,
// forward makes him small and quick, back brakes. GRAB jumps, and held on it takes the next point, as from a roof. A ramp throws him the way it points.
import { clamp, lerp } from './math.mjs'; import { SKI, GRAVITY } from './settings.mjs';
export function ski(m) {
  const { P, W, WR, GR, RP, BO, CH } = m, SN = m.SN = { on: false, t: 0, off: 9, n: 0, z: -1e9, sound: 0 }, o = { y: 0, inside: 0, sx: 0, sz: 0, to: 0 };
  m.onSnow = (x, z) => W.ski ? (o.above = P.p.y, W.ski(x, z, o)) && o.inside > -SKI.soft : false; // is that spot ski snow, or its soft edge?
  m.skiDrag = sp => (m.inp.jy > 0.35 ? SKI.tuck : m.inp.jy < -0.35 ? SKI.brake : SKI.glide) * sp;
  m.skiStep = dt => {
    const p = P.p, v = P.v; if (P.rope || WR.side || GR.on || !(o.above = p.y, W.ski(p.x, p.z, o)) || o.inside < -SKI.soft) { leave(dt); return; }
    const h = p.y - o.y - SKI.stand, rel = v.y - o.sx * v.x - o.sz * v.z; // how high over the snow, and how fast away from it
    if (h > (SN.on && rel < SKI.stick ? SKI.hug : 0)) { leave(dt); return; }
    const n = 1 / Math.hypot(o.sx, 1, o.sz), nx = -o.sx * n, nz = -o.sz * n, into = v.x * nx + v.y * n + v.z * nz, sp = v.len(); p.y = o.y + SKI.stand; v.x -= into * nx; v.y -= into * n; v.z -= into * nz;
    if (!SN.on) { const now = v.len(), want = Math.min(SKI.top, lerp(now, sp, SKI.keep)); if (now > 1 && want > now) v.scale(want / now); SN.on = true; SN.t = 0; SN.n++; P.jumps = 2; P.glide = false; m.WD.t = 0; m.say('skiLand', -into); if (-into > SKI.hard && p.z - SN.z > 60) { SN.z = p.z; m.link('SKI LANDING'); } }
    SN.t += dt; SN.off = 0; WR.tired = Math.max(0, WR.tired - dt / 2); BO.top = p.y; BO.t = Math.min(BO.t, 1); P.meter = Math.min(100, P.meter + SKI.power * dt);
    if (o.inside < SKI.bank) { const k = (SKI.bank - o.inside) / SKI.bank; v.x += o.to * SKI.push * k * dt; if (v.x * o.to < 0) v.x *= Math.exp(-6 * k * dt); } // the snow is banked up at the edge and turns him back in
    if (RP.age < 0.02 && !RP.lock) { v.y = v.y * SKI.fall + SKI.jump; RP.age = 9; RP.lock = true; RP.since = 0; SN.on = false; SN.off = 0.3; m.flip(); m.say('jump'); }
  };
  function leave(dt) { if (SN.on) { SN.on = false; m.say('skiOff'); } SN.off += dt; }
}
