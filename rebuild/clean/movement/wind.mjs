// Wind rings: fly through one and you glide for three seconds; inside the current your speed is pulled toward the wind's.
import { clamp, lerp } from './math.mjs'; import { GRAVITY, WIND } from './settings.mjs';
export function wind(m) {
  const { P, W, WD, WR, GR } = m, a = {};
  function take(r) { const v = P.v; W.wind.at(P.p.z, a); const s = Math.min(WIND.cap, Math.max(v.len(), WIND.min) + WIND.push); r.hit = true; WD.n++; WD.run = WD.t > 0 ? WD.run + 1 : 1; WD.t = WIND.time; WD.held = true; WD.lock = 0.35; if (P.rope) m.release(false); WR.side = 0; WR.tired = 0; P.jumps = 2; v.x = lerp(v.x, a.tx * s, 0.75); v.y = lerp(v.y, a.ty * s, 0.75); v.z = Math.max(v.z, a.tz * s); m.say('ring', WD.run); m.link('WIND'); }
  m.windStep = dt => {
    const p = P.p, v = P.v, inp = m.inp; for (const r of W.rings) if (!r.hit && WD.pz < r.z && p.z >= r.z && Math.hypot(p.x - r.x, p.y - r.y) < WIND.ring + 2) take(r); WD.pz = p.z;
    if (!P.rope && !WR.side && !GR.on) for (const r of W.rings) { const T = (r.z - p.z) / Math.max(v.z, 20); if (r.hit || T < 0.05 || T > 0.9) continue; const ex = r.x - p.x - v.x * T, ey = r.y - p.y - v.y * T + (WD.t > 0 ? 0 : GRAVITY.up / 2 * T * T); if (Math.hypot(ex, ey) > 28) continue; v.x += clamp(ex * 3, -34, 34) * dt; v.y += clamp(ey * 3, -34, 34) * dt; } // close enough and it draws you in a little
    if (WD.t <= 0) return; if (P.rope || WR.side || GR.on) { WD.t = 0; P.glide = false; return; } // grab something and you're back to swinging
    WD.t -= dt; if (WD.held) { WD.lock -= dt; if (inp.grab || WD.lock > 0) P.grabLock = 0.05; else WD.held = false; } // a grab you were already making doesn't throw the ring away
    if (WD.t <= 0) { WD.t = 0; P.glide = false; m.say('windOut'); return; }
    P.glide = true; P.meter = Math.min(100, P.meter + 20 * dt); v.y -= inp.jy * 30 * dt; v.x -= inp.jx * 8 * dt;
    if (p.z < W.wind.from || p.z > W.wind.to) return; W.wind.at(p.z, a); const d = Math.hypot(p.x - a.x, p.y - a.y); if (d > WIND.tube) return;
    const mid = 1 - d / WIND.tube, w = WIND.base + WIND.mid * mid + Math.min(5, WD.run) * WIND.run, f = 1 - Math.exp(-WIND.pull * Math.min(1, mid * 3) * dt); v.x += (a.tx * w - v.x) * f; v.y += (a.ty * w - v.y) * f; v.z += (a.tz * w - v.z) * f; // the middle is fastest
  };
}
