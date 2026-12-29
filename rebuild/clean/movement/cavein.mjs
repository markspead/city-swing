// The ceiling that comes down. Only where a section says so. Nothing gives away beforehand where: one of a few spots, picked for each run. The tiles there shake, then fall well ahead of him,
// ice slides in behind them and shuts the way on, and the only way left is up through the hole. Once he is out, the rest of the roof breaks away behind him.
import { clamp } from './math.mjs'; import { CAVE } from './settings.mjs';
const h = n => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
export function cavein(m, start) {
  const { P, W } = m, CI = m.CI = { on: false, out: false, t: 0, sec: null, front: 0, v: 0, lead: 1e9, hole: 0, wall: 0, n: 0 };
  // a tile lets go: it shakes, it falls, it lies. What hangs from it goes with it
  function tile(q, dt) {
    q.u += dt; const id = q.tile[0] * 4 + q.tile[1], floor = CI.sec.y0; q.moved = true; if (q.lies) return;
    if (q.u < CAVE.shake) { const a = clamp(q.u / CAVE.shake, 0, 1); if (q.u < 0) return; q.y = q.up - 1.2 * a; q.tx = Math.sin(q.u * 71 + id) * 0.5 * a; q.rx = Math.sin(q.u * 63 + id) * 0.02 * a; q.rz = Math.sin(q.u * 57) * 0.02 * a; return; }
    if (!q.fell) { q.fell = true; q.high = CI.out; q.roof = 0; for (const s of CI.sec.solids) if (s.under && s.under[0] === q.tile[0] && s.under[1] === q.tile[1] && !s.gone) { for (const a of s.anc) a.gone = true; s.y = -900; s.gone = true; } }
    const d = q.u - CAVE.shake, low = floor + 7 + 5 * h(id + 3); q.y = q.up - 1.2 - CAVE.G / 2 * d * d; q.rx = q.high ? -(0.45 + 0.5 * h(id + 7)) * Math.min(d, 1.5) : (h(id + 7) - 0.5) * 0.5 * d; /* seen from the front, the broken side comes up */ q.rz = (h(id + 9) - 0.5) * 0.5 * d; if (q.y < low) { q.y = low; q.lies = true; m.say('caveLand', q); }
  }
  m.caveStep = dt => {
    const s = CI.on ? CI.sec : W.at ? W.at(P.p.z) : null, c = s && s.cavein; if (!c) return; const p = P.p, z = p.z - s.z0;
    if (!CI.on) {
      if (s.caved || z < c.from) return; const n = Math.floor(h((start.roll || 0) * 3.3 + s.id * 7.7) * c.spots.length), hole = c.from + c.spots[n] * 44; if (z < hole - Math.max(CAVE.early, P.v.z * CAVE.ahead)) return;
      s.caved = true; Object.assign(CI, { on: true, out: false, t: 0, sec: s, hole, wall: hole + c.hole * 44, lead: 1e9, n: CI.n + 1 }); CI.tiles = s.solids.filter(q => q.tile); CI.shut = s.solids.filter(q => q.shut && q.shut[0] === n); CI.way = s.anchors.filter(a => a.when === n);
      for (const q of CI.tiles) { q.up = q.y; q.u = undefined; const r = q.tile[0] - c.spots[n]; if (r >= 0 && r < c.hole) q.u = -r * 0.1 - 0.2 * h(q.tile[0] * 4 + q.tile[1]); } m.say('caveIn');
    }
    CI.t += dt; if (CI.way && CI.t > 1.5) { for (const a of CI.way) a.gone = false; CI.way = null; } // the strings that held the ceiling hang down into the hole: the way up
    for (const q of CI.tiles) if (q.u !== undefined) tile(q, dt);
    for (const q of CI.shut) { const d = CI.t - 1.1 - q.shut[1] % 2 * 0.25 - q.shut[1] * 0.06; if (d > 0 && !q.lies) { q.moved = true; const low = s.y0 + q.hy - 4; q.y = low + 140 - CAVE.G / 2 * d * d; if (q.y < low) { q.y = low; q.lies = true; m.say('caveLand', q); } } }
    if (!CI.out) { if (z > CI.wall + 26 && p.y > s.y0 + c.top + 1) { CI.out = true; CI.front = CI.wall + 6; CI.v = CAVE.v; CI.gone = 0; for (const q of CI.tiles) if (q.u === undefined && q.tile[0] * 44 + c.from < CI.wall + 10 && q.tile[0] * 44 + c.from > CI.wall - 10) q.u = 0.4; m.say('caveOut'); } else if (z > c.to) CI.on = false; return; }
    CI.gone += dt; if (CI.n === 1 && CI.gone > 0.6 && (z - c.from) % 44 > 30 && !CI.looked && !m.GR.on && !m.SL.on && z < c.to - 60 && p.y > s.y0 + c.top + 3.2) { CI.looked = true; CI.front = Math.max(CI.front, z - 16); for (const q of CI.tiles) { const gap = z - 16 - c.from - q.tile[0] * 44 - 44; if (gap > -30 && (q.u === undefined || q.u < 1.9)) q.u = CAVE.shake + (gap < -8 ? 0.35 : 1 + gap * 0.014) + 0.45 * h(q.tile[0] * 4 + q.tile[1]); } /* nobody sees behind him yet: what is close has just let go, what is further is on its way down */ m.lookBack(s.z0 + CI.front, -5); }
    const want = clamp(CAVE.v + (z - CI.front - CAVE.lead) * CAVE.k, CAVE.least, CAVE.most); CI.v += (want - CI.v) * (1 - Math.exp(-2.5 * dt)); CI.front = Math.min(c.to + 10, CI.front + CI.v * dt); CI.lead = z - CI.front;
    for (const q of CI.tiles) if (q.u === undefined && CI.front > c.from + q.tile[0] * 44 + 44 * h(q.tile[0] * 4 + q.tile[1] + 5)) q.u = 0;
    if (CI.front > c.to && z > c.to + 120) { CI.on = false; CI.lead = 1e9; m.say('caveGone'); }
  };
}
