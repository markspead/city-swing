// The world as the frozen game had it: heights are counted from a road that rises and falls, and a building stands level while the road falls away along it.
// This is the world behind the check. It answers what the movement asks: what is near, what can be grabbed, how the ground lies, where the wind blows.
import { clamp } from './math.mjs';
export function roadView(data, place) {
  const road = data.road, Y = road.y, from = road.from, wind = place === 'wind', solids = data.solids, anchors = data.anchors, byId = solids.slice(), far = wind ? 1350 : 540;
  for (const s of solids) s.anc = [];
  for (const a of anchors) { a.owner = a.owner === undefined ? null : solids[a.owner]; if (a.owner) a.owner.anc.push(a); }
  const at = z => { const u = clamp(z - from, 0, Y.length - 1.001), i = Math.floor(u); return Y[i] + (Y[i + 1] - Y[i]) * (u - i); };
  const seg = z => { const u = z - from, m = Y.length - 1, c = u < 0 ? 0 : u > m ? m : u; return [Math.min(m - 1, Math.floor(c)), c]; };
  const W = {
    solids, anchors, pickups: data.pickups, fast: data.fast, leaning: data.leaning, rush: data.fullSpeed, rings: data.rings || [], goal: data.goal, half: 88, hill: !wind, wind: wind ? cliffWind : null, lo: 0, hi: 0, aLo: 0,
    ground: () => 0, base: () => 0, rise: () => 0, fall: z => W.slope(z), bent: false, // the questions a real landscape answers differently
    roadY: at, slope: z => { const [i] = seg(z); return Y[i + 1] - Y[i]; }, roadH: z => { const [i, c] = seg(z); return Y[i] + (Y[i + 1] - Y[i]) * (c - i); },
    lift: (s, z) => at(s.z) - at(z), // what a level building gains over the road at a place z along it
    window(z) { while (W.hi < solids.length && solids[W.hi].z - solids[W.hi].hz < z + far) W.hi++; while (W.lo < W.hi && solids[W.lo].z + solids[W.lo].hz < z - 30) W.lo++; },
    floorUnder(p) { let y = 0; for (let i = W.lo; i < W.hi; i++) { const s = solids[i]; if (s.z - s.hz > p.z) break; if (s.roof && s.z + s.hz > p.z && Math.abs(p.x - s.x) < s.hx && s.y + s.hy + W.lift(s, p.z) < p.y + 1) y = Math.max(y, s.y + s.hy + W.lift(s, p.z)); } return y; },
    changed(list) { // [frame, piece, field, value]
      for (const [, id, k, v] of list) {
        if (k === 'new') { const s = { ...v, anc: [] }; byId[id] = s; let i = W.lo; while (i < solids.length && solids[i].z - solids[i].hz < s.z - s.hz) i++; solids.splice(i, 0, s); if (i < W.hi) W.hi++; continue; }
        const s = byId[id]; s[k] = v; if (k === 'roof' && v && s.mov) s.train = true; // a mover that becomes a roof is a train setting off
      }
    }
  };
  return W;
}
// the current along the wind cliff
const Z0 = 222, X = z => { const q = Math.max(0, z - Z0), e = Math.min(1, q / 120); return 4 - 22 * e * e * (3 - 2 * e) + 30 * Math.sin(q * Math.PI / 205) * Math.min(1, q / 90); };
const H = z => { const q = z - Z0; return 38 + 10 * clamp(q / 120, 0, 1) + Math.max(-20, q) * 0.255 + 7 * Math.sin(Math.max(0, q) * Math.PI / 165); };
export const cliffWind = { from: 200, to: 1160, at(z, o) { o.x = X(z); o.y = H(z); const a = X(z + 0.5) - X(z - 0.5), b = H(z + 0.5) - H(z - 0.5), l = Math.hypot(a, b, 1); o.tx = a / l; o.ty = b / l; o.tz = 1 / l; return o; } };
