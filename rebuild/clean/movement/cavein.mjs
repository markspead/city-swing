// The ceiling that comes down. Only where a section says so. Nothing gives away beforehand where: one of a few spots, picked for each run. The tiles there shake, then fall well ahead of him,
// ice slides in behind them and shuts the way on, and the only way left is up through the hole. Once he is out, the rest of the roof breaks away behind him.
import { clamp } from './math.mjs'; import { CAVE } from './settings.mjs';
const h = n => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
export function cavein(m, start) {
  const { P, W } = m, CI = m.CI = { on: false, out: false, t: 0, sec: null, front: 0, v: 0, lead: 1e9, hole: 0, wall: 0, n: 0 };
  // a tile lets go: it shakes, it falls, it lies. What hangs from it goes with it
  function tile(q, dt) {
    q.u += dt; const id = q.tile[0] * 4 + q.tile[1], floor = CI.sec.y0 + (CI.sec.cavein.floor || 0); q.moved = true; if (q.lies) return;
    if (q.u < CAVE.shake) { const a = clamp(q.u / CAVE.shake, 0, 1); if (q.u < 0) return; q.y = q.up - 1.2 * a; q.tx = Math.sin(q.u * 71 + id) * 0.5 * a; q.rx = Math.sin(q.u * 63 + id) * 0.02 * a; q.rz = Math.sin(q.u * 57) * 0.02 * a; return; }
    if (!q.fell) { q.fell = true; q.high = CI.out; q.roof = 0; for (const s of CI.sec.solids) if (s.under && s.under[0] === q.tile[0] && s.under[1] === q.tile[1] && !s.gone) { for (const a of s.anc) a.gone = true; s.y = -900; s.gone = true; } }
    const d = q.u - CAVE.shake, low = floor + 7 + 5 * h(id + 3); q.y = q.up - 1.2 - CAVE.G / 2 * d * d; q.rx = q.high ? -(0.45 + 0.5 * h(id + 7)) * Math.min(d, 1.5) : (h(id + 7) - 0.5) * 0.5 * d; /* seen from the front, the broken side comes up */ q.rz = (h(id + 9) - 0.5) * 0.5 * d; if (q.y < low) { q.y = low; q.lies = true; m.say('caveLand', q); }
  }
  // The race: the whole ceiling comes down behind him, from where he comes to where the daylight is. It gives way a little ahead of him, at both sides even sooner: he flies between slabs that come down left and right, and is gone by the time the middle is down.
  // drops: [row, column, how many seconds before he is there]: single tiles further ahead that let go early, so that they are at his height when he comes. Whoever gets slow has it on his head
  function race(s, c, z, dt) {
    const p = P.p, R = c.race; if (!CI.on) { if (s.caved || z < R.from) return; s.caved = true; Object.assign(CI, { on: true, out: true, t: 0, sec: s, front: z + 20, v: P.v.z, lead: 60, n: CI.n + 1, gone: 0 }); CI.tiles = s.solids.filter(q => q.tile); CI.drops = R.drops.map(d => [...d]); for (const q of CI.tiles) q.up = q.y; m.say('caveRace'); }
    CI.t += dt; CI.gone += dt; if (CI.n === 1 && CI.t > 0.5 && !CI.looked && !m.GR.on && !m.SL.on) { CI.looked = true; for (const q of CI.tiles) { const gap = z - 20 - c.from - q.tile[0] * 44 - 44; if (gap > -20) q.u = Math.max(q.u || 0, CAVE.shake + 0.8 + Math.max(0, gap) * 0.03 + 0.5 * h(q.tile[0] * 4 + q.tile[1])); } /* all of it lies behind him, where nobody has looked yet: in the slow motion of the look back it has to be on its way down already */ m.lookBack(s.z0 + z - 60, 6); }
    // the line where it gives way runs ahead of him by so many seconds of his own speed, and it never waits for a slow one
    const go = clamp(P.v.z, R.least, 130), sides = R.sides * go, want = clamp(go + (z + R.ahead * go - CI.front) * 1.5, R.least, 260); CI.v += (want - CI.v) * (1 - Math.exp(-3 * dt)); CI.front = Math.min(c.to + 10, CI.front + CI.v * dt); CI.lead = 200 - (CI.front - z);
    for (const q of CI.tiles) if (q.u === undefined && CI.front + (q.tile[1] % 3 ? 0 : sides) > c.from + q.tile[0] * 44 + 44 * h(q.tile[0] * 4 + q.tile[1] + 5)) q.u = 0;
    for (const d of CI.drops) if (d && !d.done && z > c.from + d[0] * 44 + 22 - Math.max(50, P.v.z) * d[2]) { d.done = true; const q = CI.tiles.find(q => q.tile[0] === d[0] && q.tile[1] === d[1]); if (q && q.u === undefined) q.u = 0; }
    for (const q of CI.tiles) if (q.u !== undefined) { const was = q.y; tile(q, dt); if (q.fell && !q.lies && was - q.hy > p.y && q.y - q.hy <= p.y + 1 && Math.abs(q.x - p.x) < q.hx && Math.abs(q.z - p.z) < q.hz && !(P.phase > 0)) { m.die('THE CEILING CAME DOWN'); return; } }
    if (z > c.to + 100) { CI.on = false; CI.lead = 1e9; m.say('caveGone'); }
  }
  m.caveStep = dt => {
    const s = CI.on ? CI.sec : W.at ? W.at(P.p.z) : null, c = s && s.cavein; if (!c) return; const p = P.p, z = p.z - s.z0;
    if (c.race) { race(s, c, z, dt); return; }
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
