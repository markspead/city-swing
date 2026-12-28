/* The test player. It sees the game like a person does: a little late, it looks a few seconds down the road, picks a line it can actually reach, and then has to pull it off
   with thumbs that aren't perfect. Two settings: good, and beginner. A liking for high, low, left or right can be added, which is how a level is tested for more than one way through. */
const LV = { good: { delay: 0.17, look: 190, ang: 5, kick: 0.05, stick: 0.3, jit: 0.05, replan: 0.18, press: 0.05, dash: 1 }, beginner: { delay: 0.32, look: 85, ang: 15, kick: 0.16, stick: 0.14, jit: 0.22, replan: 0.5, press: 0.16, dash: 0.25 } };
module.exports = function (c, level = 'good', like = '', seed = 1) {
  const K = LV[level], P = c.P, I = c.inp; let sd = seed * 7919 + 17; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const DZ = 16, DX = 7, NX = 25, X = i => (i - 12) * DX, BY = [15, 34, 54]; let t = 0, plan = null, planT = 0, aim = 38, kickAt = 0.54, grabAt = 0, jx = 0, tx = 0, band = 1, hold = 0, was = null, wasW = 0, onR = 0; const st = { rel: 0, dash: 0, bounce: 0 };
  function look() {
    const N = Math.ceil(K.look / DZ), z0 = P.p.z, S = c.solids.filter(s => !s.gone && s.z + s.hz > z0 - 2 && s.z - s.hz < z0 + K.look + 20 && s.y > -100), A = c.anchors.filter(a => !a.gone && a.z > z0 && a.z < z0 + K.look + 50), half = c.chunks[0] ? c.chunks[0].hw - 3 : 80, F = c.fallers.filter(f => f.z > z0 && f.state < 2);
    // what each place is like: 9 = can't go there
    const cell = (i, k, b) => { const x = X(i), za = z0 + k * DZ, y = BY[b]; if (Math.abs(x) > half) return 99; let v = 1.6, wall = 0; for (const s of S) { if (s.z + s.hz < za - DZ / 2 - 1 || s.z - s.hz > za + DZ / 2 + 1) continue; const ox = Math.abs(x - s.x) - s.hx, top = s.y + s.hy, bot = s.y - s.hy; if (ox < 2.6 && y < top + 0.8 && y > bot - 2) { if (s.boing) { v = Math.min(v, 0.4); continue; } if (s.smash && c.SK.ready) { v = Math.min(v, -4); continue; } if (s.hy < 1.6) continue; return 99; } if (ox < 1 && y >= top && y - top < 14 && s.roof) v = Math.min(v, 0.2); if (ox < 1 && s.boing && y > top) v = Math.min(v, 0.3); if (ox > 0 && ox < 9 && y < top - 3 && y > bot) wall = 1; }
      for (const f of F) if (Math.abs(f.z - za) < 14 && y < f.y0 + 10 && (x - f.x) * -f.side > -2 && (x - f.x) * -f.side < f.h + 4) v += f.state ? 3 : 0;
      for (const a of A) { const dz = a.z - za, dy = a.y - y, dx = Math.abs(a.x - x); if (dz > 4 && dz < 38 && dy > 6 && dy < 40 && dx < 18) { v = Math.min(v, 0.2 + dx * 0.03); break; } } if (wall) v = Math.min(v, 0.8) - 0.1;
      if (like === 'high') v += (2 - b) * 0.8; if (like === 'low') v += b * 0.8; if (like === 'left') v += cl((50 - x) / 40, 0, 1.6); if (like === 'right') v += cl((50 + x) / 40, 0, 1.6); return v; };
    const goal = c.DST && c.DST.zGoal, i0 = cl(Math.round(P.p.x / DX) + 12, 0, NX - 1), b0 = P.p.y < 24 ? 0 : P.p.y < 45 ? 1 : 2; let cur = new Float32Array(NX * 3).fill(1e6), back = []; const drift = P.v.x * 0.29 / DX; cur[i0 * 3 + b0] = 0;
    for (let k = 1; k <= N; k++) { const nx = new Float32Array(NX * 3).fill(1e6), bk = new Int16Array(NX * 3); for (let i = 0; i < NX; i++) for (let b = 0; b < 3; b++) { let best = 1e6, from = 0; for (let di = -2; di <= 2; di++) { const j = i + di; if (j < 0 || j >= NX) continue; for (let e = 0; e < 3; e++) { if (Math.abs(e - b) > 1) continue; const q = cur[j * 3 + e]; if (q > 9e5) continue; let m = q + (di * di) * 0.45 + (b > e ? 1.1 : b < e ? 0.25 : 0) + (Math.abs(di) > 1 ? 1 : 0); if (k === 1) m += Math.abs(-di - drift) * 0.25; if (m < best) { best = m; from = j * 3 + e; } } } if (best > 9e5) continue; const v = cell(i, k, b); nx[i * 3 + b] = best + (v > 50 ? 30 : v); bk[i * 3 + b] = from; } back.push(bk); cur = nx; }
    let bi = 0; for (let q = 1; q < cur.length; q++) if (cur[q] < cur[bi]) bi = q; const path = []; for (let k = N; k > 0; k--) { path.unshift({ z: z0 + k * DZ, x: X((bi / 3) | 0), b: bi % 3 }); bi = back[k - 1][bi]; } return path;
  }
  const GG = () => c.GV ? (P.v.y > 6 ? c.GV.up : c.GV.down) / 2.08 : 13; const crash = T => { const vz = Math.max(P.v.z, 5); for (const s of c.solids) { const d = s.z - s.hz - P.p.z; if (d > vz * T) break; if (d < 0 || s.gone || s.boing || s.hy < 1.6 && s.side === 0 || s.smash && c.SK.ready) continue; const q = d / vz, y = P.p.y + P.v.y * q - GG() * q * q, x = P.p.x + P.v.x * q; if (Math.abs(x - s.x) < s.hx + 1 && y < s.y + s.hy - 4 && y > s.y - s.hy - 1) return s; } return null; };
  return { st, get plan() { return plan; }, step(dt) {
    t += dt; if (c.mode !== 'play' || !P.alive) { I.grab = false; I.jx = 0; plan = null; planT = 0; was = null; return; }
    if (!plan || t > planT) { const p = look(); planT = t + K.replan * (0.7 + rnd() * 0.6); plan = p; plan.at = t + K.delay; }
    const use = plan.at <= t || !plan.old ? plan : plan.old, ahead = P.p.z + Math.max(P.v.z, 20) * 0.55; let n = use.find(q => q.z > ahead) || use[use.length - 1], n2 = use.find(q => q.z > ahead + 30) || n; band = Math.round((n.b + n2.b) / 2); tx = n.x * 0.7 + n2.x * 0.3;
    // the thumb on the stick
    let want = cl(((tx - P.p.x) / 0.6 - P.v.x) / 11, -1, 1); if (Math.abs(tx - P.p.x) < 2 && Math.abs(P.v.x) < 4) want = 0; jx += (-want + g() * K.jit - jx) * K.stick; I.jx = Math.abs(jx) < 0.12 ? 0 : cl(jx, -1, 1); I.jy = 0;
    const W = c.WR, G = c.GR;
    if (W.side) { if (!wasW) kickAt = 0.54 + g() * K.kick; wasW = 1; I.jx *= 0.2; const s = crash(0.45); I.grab = W.tired > kickAt || !!s && W.tired > 0.25 && W.t > 0.2; was = null; return; } if (wasW) { wasW = 0; I.grab = false; hold = t + K.press; }
    if (P.rope) {
      if (P.rope !== was) { was = P.rope; aim = [27, 36, 45][band] + g() * K.ang; if (crash(1.4)) aim += 6; } I.grab = true; const a = Math.atan2(P.v.y, P.v.z) * 57.3; if (P.v.y > 0 && a > cl(aim, 5, 80) || P.p.z > P.rope.pz + P.ropeL * 0.88 || P.swingT > 2.6) { I.grab = false; st.rel++; hold = t + 0.12 + K.press; was = null; } return;
    }
    was = null; if (onR && !G.on) { onR = 0; I.grab = false; hold = Math.max(hold, t + 0.12); return; } onR = G.on ? 1 : 0; if (G.on) { const e = (G.edge - P.p.z) / Math.max(P.v.z, 10), s = crash(0.8); I.grab = e < 0.1 + Math.abs(g()) * K.press || !!s && s.hz > 1 && (s.z - s.hz - P.p.z) / P.v.z < 0.5; return; }
    const y = P.p.y, by = BY[band], low = y + P.v.y * 0.35 - (c.GV ? Math.max(0, c.GV.down - 27) * 0.061 : 0); if (t < hold) { I.grab = false; return; }
    if (I.grab && !P.target) { I.grab = false; hold = t + 0.08; return; }
    const over = c.solids.some(s => (s.roof || s.boing) && Math.abs(P.p.x - s.x) < s.hx && P.p.z > s.z - s.hz - P.v.z * 0.4 && P.p.z < s.z + s.hz - 8 && y > s.y + s.hy && y - s.y - s.hy < 24 && P.v.y < 4); // about to land on something good
    if (P.target && !over && (P.v.y < (c.GV && c.GV.down > 30 ? -8 : -5) && low < by + 8 || low < by - 4) || P.target && y < 9) { if (!grabAt) grabAt = t + Math.abs(g()) * K.press; if (t >= grabAt) { I.grab = true; grabAt = 0; } return; } grabAt = 0;
    if (P.meter >= 40 && !over && P.v.y < -14 && y < 17 && !P.target && rnd() < K.dash) { I.skillPress = true; st.dash++; hold = t + 0.3; }
  } };
};
