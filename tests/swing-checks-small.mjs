// City Swing pre-release test suite. Thresholds are fixed up front; exit code 1 if any fails.
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';
import fs from 'fs';
const FILE = process.argv[2] || '/home/user/cityswing/index.html';
const EXE = await chromium.executablePath();
const launch = () => pw.launch({ executablePath: EXE, args: [...chromium.args, '--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'], headless: true });
const errs = new Map();
let b;
async function fresh() {
  if (b) await b.close().catch(() => {}); b = await launch();
  const p = await (await b.newContext({ viewport: { width: 640, height: 300 } })).newPage();
  p.setDefaultTimeout(0);
  p.on('pageerror', e => errs.set(e.message, (errs.get(e.message)||0)+1));
  p.on('console', m => { if (m.type()==='error') { const k = 'console: '+m.text().slice(0,120); errs.set(k, (errs.get(k)||0)+1); } });
  p.on('crash', () => errs.set('PAGE CRASH', (errs.get('PAGE CRASH')||0)+1));
  await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync('/home/user/cityswing/three.min.js'), contentType: 'application/javascript' }));
  await p.route('https://fonts.**', r => r.abort());
  await p.goto('file://' + FILE); await p.waitForTimeout(1200);
  await p.evaluate(() => { window.__cs.simHold = true; window.__cs.noRender = true; });
  return p;
}
let p;

// ---------- A + B: swing sweep, every level and endless ----------
const sweepFn = (lvOnly) => {
  const c = window.__cs, P = c.P, inp = c.inp, STEP = c.STEP;
  const R = { swings: 0, ground: 0, dead: 0, wall: 0, lenErr: 0, lenDrift: 0, clearFail: 0, steerOk: 0, steerN: 0, slabSwings: 0, slabDead: 0, slabMovingAttach: 0, minClear: 99, worst: [] };
  const H = [2, 4, 7, 11, 17, 26, 40], SP = [8, 20, 35, 55], VY = [-28, -10, 0, 10], X = [-0.9, 0, 0.9], ST = [-1, 0, 1];
  function one(z, x, y, vz, vy, vx, st, slab) {
    if (c.mode !== 'play') c.setMode('play');
    P.alive = true; P.rope = null; P.lastHit = null; P.inv = 0; P.glide = false; P.sling = false; P.grabLock = 0;
    P.p.set(x, y, z); P.v.set(vx, vy, vz); inp.jx = st; inp.jy = 0;
    if (slab) { // a falling slab and a beam right where the swing would go
      const t0 = c.planSwing(); if (!t0) return { none: true };
      c.spawnBig(t0.px + 1, t0.py + 6, t0.pz, 0, -12, 0, 'slab'); c.spawnBig(t0.px - 2, t0.py - 1, t0.pz + 3, 0, -9, 0, 'beam'); c.updateDynA();
    }
    const doomed = c.hazard(0.45).s; // a block face is already less than half a second away: the crash is decided before the grab
    const t = c.planSwing();
    if (!t) return { none: true };
    { // the rope must end on something real: an anchor, a wall face, an underside, or a resting piece
      const s = t.src; let ok = false;
      if (t.kind === 'anchor' || t.kind === 'rest') ok = Math.abs(t.x - s.x) < 0.01 && Math.abs(t.y - s.y) < 0.01 && Math.abs(t.z - s.z) < 0.01;
      else if (t.kind === 'wall') ok = Math.abs(t.x - (s.x - s.side * s.hx)) < 0.01 && t.y >= s.y - s.hy - 0.01 && t.y <= s.y + s.hy + 0.01 && Math.abs(t.z - s.z) <= s.hz + 0.01;
      else if (t.kind === 'under') ok = Math.abs(t.y - (s.y - s.hy)) < 0.01 && Math.abs(t.x - s.x) <= s.hx + 0.01 && Math.abs(t.z - s.z) <= s.hz + 0.01;
      if (!ok) R.airAttach = (R.airAttach || 0) + 1;
      R.kinds = R.kinds || {}; R.kinds[t.kind] = (R.kinds[t.kind] || 0) + 1;
    }
    c.attach(t);
    let Lprev = P.ropeL; const L0 = P.ropeL, y0 = P.p.y, hits0 = P.hits;
    let rose = false, hitsAtRelease = -1, released = false, peak = y0, x08 = null, t1 = 0, minY = y0, dead = true, maxVy = -99, ground = false, lenErr = 0, ffDrop = -(vy * 0.6 - 15 * 0.36);
    while (t1 < 2.6) {
      c.stepPlayer(STEP); t1 += STEP;
      if (!P.alive || c.mode !== 'play') { ground = P.p.y < 1.2; break; }
      if (!P.rope) break;
      if (P.ropeL - Lprev > R.lenDrift) R.lenDrift = P.ropeL - Lprev; Lprev = P.ropeL;
      if (P.taut) { const s = P.rope, d = Math.hypot(P.p.x - s.px, P.p.y - s.py, P.p.z - s.pz); lenErr = Math.max(lenErr, d - P.ropeL); }
      minY = Math.min(minY, P.p.y);
      if (Math.abs(t1 - 0.8) < STEP / 2) x08 = P.p.x;
      if (t1 < 2.0 && P.v.y > -3.5) dead = false;
      if (P.v.y > maxVy) maxVy = P.v.y;
      if ((P.p.z > P.rope.pz + P.rope.L0 * 0.45 && P.v.y > 0) || (P.p.z > P.rope.pz && rose && P.v.y < 1.5 && P.v.y > -3)) {
        c.release(true); released = true; hitsAtRelease = P.hits; // follow the throw to its peak
        for (let k = 0; k < 180 && P.v.y > 0 && P.alive && c.mode === 'play'; k++) { c.stepPlayer(STEP); peak = Math.max(peak, P.p.y); }
        break;
      }
      peak = Math.max(peak, P.p.y); if (P.v.y > 3) rose = true;
    }
    if (t1 < 0.25 && !ground) dead = false; // released or knocked off almost at once: not a swing to judge
    if (ground) dead = true;
    if ((hitsAtRelease >= 0 ? hitsAtRelease : P.hits) > hits0) dead = false; // knocked off by a crash: that is counted under the crash lines, not as a rope that failed
    const res = { maxVy: +maxVy.toFixed(1), rel: released, t1: +t1.toFixed(2), gain: peak - y0, pl: [+t.px.toFixed(1), +t.py.toFixed(1), +(t.pz - z).toFixed(1), +t.L.toFixed(1)], hitAt: P.hits > hits0 ? P.lastHit : 0, ground, dead, wall: (hitsAtRelease >= 0 ? hitsAtRelease : P.hits) > hits0 && !doomed, doomed: doomed && (hitsAtRelease >= 0 ? hitsAtRelease : P.hits) > hits0, doomedStart: doomed, minY, y0, lenErr, endX: x08, moving: slab && t.dyn ? t.dyn.v.length() : 0 };
    if (P.rope) c.release(false);
    return res;
  }
  for (const lv of [lvOnly]) {
    if (lv < 0) c.startEndless('dash'); else c.startLevel(lv);
    c.setMode('play');
    for (let z = 40; z < (lv < 0 ? 2900 : Math.min(2000, c.world.finish - 30)); z += lv < 0 ? 318 : 222) {
      c.refreshRange(z);
      const ln = c.laneLim(z - 2, z + 40), hw = (ln.r - ln.l) / 2, mid = (ln.r + ln.l) / 2;
      let k = 0;
      for (const y of H) for (const sp of SP) for (const vy of VY) { k++; if ((k + z) % 3) continue;
        for (const xf of X) {
          const x = mid + xf * (hw - 1.5);
          const ends = [];
          P.p.set(x, y, z); P.v.set(0, 0, Math.max(sp, 20)); const blocked = c.hazard(1.4).s;
          if (c.inside(x, y, z)) { R.skipInside = (R.skipInside || 0) + 1; continue; }
          for (const st of ST) {
            const r = one(z, x, y, sp, vy, (k % 3 - 1) * 6, st, false);
            if (r.none) { R.noTarget = (R.noTarget || 0) + 1; ends.push({ endX: null }); continue; }
            if (y <= 11 && !r.ground && !r.wall && !r.doomedStart) { R.lowN = (R.lowN || 0) + 1; if (r.gain > 2) R.lowUp = (R.lowUp || 0) + 1; else if ((R.lowFail = R.lowFail || []).length < 3000) R.lowFail.push([y, sp, vy, st, +r.gain.toFixed(1), z, +x.toFixed(1), r.rel, r.t1]); }
            R.swings++; if (r.doomedStart) R.doomedN = (R.doomedN || 0) + 1; if (r.doomed) R.doomedCrash = (R.doomedCrash || 0) + 1; if (r.ground) R.ground++; if (r.dead) R.dead++; if (r.wall) R.wall++; if (st === 0) { R.n0 = (R.n0 || 0) + 1; if (r.wall) R.wall0 = (R.wall0 || 0) + 1; }
            if ((r.ground || r.dead || r.wall) && (R.fails = R.fails || []).length < 4000) R.fails.push({ z, x: +x.toFixed(1), y, sp, vy, st, g: r.ground, d: r.dead, w: r.wall, minY: +r.minY.toFixed(1), pl: r.pl, hit: r.hitAt, hw: +hw.toFixed(1), maxVy: r.maxVy, t1: r.t1, vx: (k % 3 - 1) * 6 });
            R.lenErr = Math.max(R.lenErr, r.lenErr);
            const need = Math.min(r.y0, 4.5) - 0.3;
            if (!r.ground) R.minClear = Math.min(R.minClear, r.minY);
            if (r.minY < need && !r.wall) { R.clearFail++; if (R.worst.length < 6) R.worst.push({ lv, z, x: +x.toFixed(1), y, sp, vy, st, minY: +r.minY.toFixed(2) }); }
            ends.push(r);
          }
          if (Math.abs(x - mid) < hw - 4 && !ends.some(e => e.ground || e.wall || e.endX === null)) { R.steerRawN = (R.steerRawN || 0) + 2; if (ends[0].endX > ends[1].endX + 1.5) R.steerRawOk = (R.steerRawOk || 0) + 1; if (ends[2].endX < ends[1].endX - 1.5) R.steerRawOk = (R.steerRawOk || 0) + 1; }
          if (Math.abs(x - mid) < hw - 4 && !blocked && !ends.some(e => e.ground || e.wall || e.endX === null)) { R.steerN += 2; if (ends[0].endX > ends[1].endX + 1.5) R.steerOk++; else (R.steerFail = R.steerFail || []).push([z, +x.toFixed(1), +mid.toFixed(1), +hw.toFixed(1), y, sp, vy, 'L', +(ends[0].endX - ends[1].endX).toFixed(2)]); if (ends[2].endX < ends[1].endX - 1.5) R.steerOk++; else (R.steerFail = R.steerFail || []).push([z, +x.toFixed(1), +mid.toFixed(1), +hw.toFixed(1), y, sp, vy, 'R', +(ends[1].endX - ends[2].endX).toFixed(2)]); }
        }
      }
      if (z % 3 === 0 || true) { // slab scenarios
        for (const y of [6, 14, 24]) { const ln2 = c.laneLim(z - 2, z + 40); const r = one(z, (ln2.l + ln2.r) / 2, y, 30, -6, 0, 0, true); if (r.none) continue; R.slabSwings++; if (r.dead || r.ground) R.slabDead++; if (r.moving > 3) R.slabMovingAttach++; }
      }
    }
  }
  return R;
};
const sweep = { n0: 0, wall0: 0, kinds: {}, airAttach: 0, noTarget: 0, lowN: 0, lowUp: 0, steerRawN: 0, steerRawOk: 0, skipInside: 0, doomedN: 0, doomedCrash: 0, swings: 0, ground: 0, dead: 0, wall: 0, lenErr: 0, lenDrift: 0, clearFail: 0, steerOk: 0, steerN: 0, slabSwings: 0, slabDead: 0, slabMovingAttach: 0, minClear: 99, worst: [] };
for (const lv of [-1, 3, 7, 11]) {
  p = await fresh(); const r = await p.evaluate(sweepFn, lv);
  for (const k of Object.keys(sweep)) { if (k === 'worst') sweep.worst.push(...r.worst.slice(0, 2)); else if (k === 'lenErr' || k === 'lenDrift') sweep[k] = Math.max(sweep[k], r[k]); else if (k === 'minClear') sweep[k] = Math.min(sweep[k], r[k]); else if (k === 'kinds') { for (const q in (r.kinds || {})) sweep.kinds[q] = (sweep.kinds[q] || 0) + r.kinds[q]; } else sweep[k] += (r[k] || 0); }
  if (r.steerFail) fs.writeFileSync('steer_' + lv + '.json', JSON.stringify(r.steerFail));
  if (r.lowFail) fs.writeFileSync('low_' + lv + '.json', JSON.stringify(r.lowFail));
  if (r.fails) fs.writeFileSync("fails_" + lv + ".json", JSON.stringify(r.fails));
  console.log('level', lv, r.swings, 'swings', 'ground', r.ground, 'dead', r.dead, 'wall', r.wall, 'clearFail', r.clearFail);
}
console.log('SWEEP', JSON.stringify(sweep));

// ---------- C: full runs: a steering bot and a bot that never steers ----------
const runFn = (steer) => {
  const c = window.__cs, P = c.P, inp = c.inp;
  const out = { alt: [], warmMax: 0, over8: 0, runs: 0, deathsHolding: 0, deathsFree: 0, hits: 0, cleared: 0, levelRuns: 0, dist: [], lenErr: 0, logicMax: 0, frames: [], grabs: 0, deadGrabs: 0, noTargetT: 0, playT: 0, canyonT: 0 };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const plans = [];
  for (let lv = 0; lv < c.LEVELS.length; lv++) for (let s = 0; s < 1; s++) plans.push({ lv });
  for (const sk of ['dash', 'glide', 'jump', 'sling']) for (let s = 0; s < 1; s++) plans.push({ sk });
  for (const pl of plans) {
    if (pl.sk) c.startEndless(pl.sk); else { c.startLevel(pl.lv); out.levelRuns++; }
    c.bot = false; out.runs++;
    let grabRope = null, grabHits = 0, t = 0, noise = 0, holdingAtDeath = false, prevRope = null, grabY = 0, grabT = 0, checked = true;
    while (t < 90) {
      noise += (rnd() - 0.5) * 0.4; noise = Math.max(-1, Math.min(1, noise * 0.98));
      if (steer) { // follow the street ahead and go round blocks, with a slightly shaky thumb
        const ln = c.laneLim(P.p.z + 8, P.p.z + 34); let tx = (ln.l + ln.r) / 2;
        const hz = c.hazard(1.2); if (hz.s) tx = hz.x;
        inp.jx = Math.max(-1, Math.min(1, -(tx - P.p.x) * 0.15 + noise * 0.25));
      } else inp.jx = 0;
      inp.jy = 0;
      if (!P.rope) inp.grab = !!P.target && (P.v.y < 0 || P.p.y < 8);
      else if ((P.p.z > P.rope.pz + P.rope.L0 * 0.45 && P.v.y > 0) || (P.p.z > P.rope.pz && P.rope.rose && P.v.y < 1.5 && P.v.y > -3)) inp.grab = false;
      if (P.rope && P.v.y > 3) P.rope.rose = true;
      const t0 = performance.now(); c.tick(1 / 60); const lt = performance.now() - t0;
      out.frames.push(lt); if (t > 1 && lt > out.logicMax) out.logicMax = lt; if (lt > 8) out.over8 = (out.over8 || 0) + 1; if (t <= 1 && lt > out.warmMax) out.warmMax = lt;
      t += 1 / 60; if (c.mode === 'play') { out.alt.push(P.p.y); out.playT++; if (!P.rope && !P.target) out.noTargetT++; const ch = c.chunks.slice().reverse().find(k => k.z0 <= P.p.z); if (ch && ch.theme === 'canyon') out.canyonT++; }
      if (P.rope && P.rope !== prevRope) { out.grabs++; grabY = P.p.y; grabT = t; checked = false; grabHits = P.hits; grabRope = P.rope; }
      if (!checked) { if (P.rope !== grabRope) { checked = true; if (P.hits > grabHits) out.crashGrabs = (out.crashGrabs || 0) + 1; } else if (P.v.y > -2) checked = true; else if (t - grabT > 2) { checked = true; out.deadGrabs++; } }
      if (P.rope && P.taut) { const s = P.rope; out.lenErr = Math.max(out.lenErr, Math.hypot(P.p.x - s.px, P.p.y - s.py, P.p.z - s.pz) - P.ropeL); }
      prevRope = P.rope;
      if (c.mode === 'play') holdingAtDeath = !!P.rope;
      if (c.mode === 'dying' || c.mode === 'over') { if (holdingAtDeath) out.deathsHolding++; else out.deathsFree++; break; }
      if (c.mode === 'clearing') { if (!pl.sk) out.cleared++; break; }
    }
    out.hits += P.hits; out.dist.push(Math.round(P.maxZ)); out.projHits = (out.projHits || 0) + c.projCount; out.dodges = (out.dodges || 0) + c.dodgeN;
  }
  const f = out.frames.sort((a, b) => a - b); out.p50 = +f[Math.floor(f.length * 0.5)].toFixed(2); out.p99 = +f[Math.floor(f.length * 0.99)].toFixed(2); out.n = f.length; delete out.frames;
  { const a = out.alt.sort((x, y) => x - y); out.altMed = +a[Math.floor(a.length / 2)].toFixed(1); out.altLow = +(a.filter(x => x < 6).length / a.length * 100).toFixed(1); delete out.alt; }
  out.logicMax = +out.logicMax.toFixed(2); out.noTargetPct = +(100 * out.noTargetT / out.playT).toFixed(1); out.canyonPct = +(100 * out.canyonT / out.playT).toFixed(1);
  return out;
};
p = await fresh();
const runs = await p.evaluate(runFn, true);
console.log('RUNS', JSON.stringify(runs));
p = await fresh();
const loose = await p.evaluate(runFn, false);
console.log('NOSTEER', JSON.stringify(loose));

// ---------- thresholds ----------
const T = [
  ['no page errors', [...errs.values()].reduce((a, b) => a + b, 0) === 0, [...errs.entries()].slice(0, 3)],
  ['every swing attaches to something real (0 in open air)', sweep.airAttach === 0, sweep.airAttach + ' of ' + sweep.swings],
  ['info: what swings attached to', true, sweep.kinds],
  ['info: sweep grabs with nothing in reach (no swing)', true, sweep.noTarget],
  ['swing sweep: 0 ground hits while holding', sweep.ground === 0, sweep.ground],
  ['swing sweep: 0 dead falls after GRAB', sweep.dead === 0, sweep.dead],
  ['swing sweep: arc clears min(start, 4.5 m) - 0.3', sweep.clearFail === 0, sweep.clearFail],
  ['swing sweep, stick left alone: wall crashes < 0.5%', sweep.wall0 / sweep.n0 < 0.005, (100 * sweep.wall0 / sweep.n0).toFixed(2) + '% of ' + sweep.n0],
  ['info: wall crashes with the stick held one way the whole swing', true, (100 * sweep.wall / sweep.swings).toFixed(2) + '% of all ' + sweep.swings],
  ['info: starts already < 0.45 s from a wall (crashes / starts)', true, sweep.doomedCrash + ' / ' + sweep.doomedN],
  ['info: start points skipped because they were inside a building', true, sweep.skipInside],
  ['rope never stretches past its length (< 0.001 m)', sweep.lenErr < 1e-3 && runs.lenErr < 1e-3, sweep.lenErr + ' / ' + runs.lenErr],
  ['rope never gets longer during a swing (it only reels in)', sweep.lenDrift === 0, sweep.lenDrift],
  ['stick steers the swing when no block is ahead (>= 90%)', sweep.steerOk / sweep.steerN >= 0.9, (100 * sweep.steerOk / sweep.steerN).toFixed(1) + '%'],
  ['info: stick steering including swings that steer round a block ahead', true, (100 * sweep.steerRawOk / sweep.steerRawN).toFixed(1) + '%'],
  ['slabs: 0 dead falls when slabs are at the swing point', sweep.slabDead === 0, sweep.slabDead + '/' + sweep.slabSwings],
  ['slabs: never hang from a moving piece', sweep.slabMovingAttach === 0, sweep.slabMovingAttach],
  ['low swings (start <= 11 m) throw you at least 2 m higher than you started (>= 85%)', sweep.lowUp / sweep.lowN >= 0.85, (100 * sweep.lowUp / sweep.lowN).toFixed(1) + '% of ' + sweep.lowN],
  ['full runs: median height >= 14 m', runs.altMed >= 14, runs.altMed + ' m'],
  ['full runs: time below 6 m < 10%', runs.altLow < 10, runs.altLow + '%'],
  ['steering bot clears >= 75% of level runs', runs.cleared / runs.levelRuns >= 0.75, runs.cleared + ' of ' + runs.levelRuns],
  ['steering is needed: no-steer bot clears >= 25 points fewer, or crashes 2x as often', (runs.cleared - loose.cleared) / runs.levelRuns >= 0.25 || loose.hits >= 2 * Math.max(1, runs.hits), 'no-steer cleared ' + loose.cleared + ' of ' + loose.levelRuns + ', hits ' + loose.hits + ' vs ' + runs.hits],
  ['info: time with nothing in reach to grab (steering bot)', true, runs.noTargetPct + '%'],
  ['info: share of full-run time in the canyon', true, runs.canyonPct + '%'],
  ['full runs: 0 deaths while holding GRAB', runs.deathsHolding === 0, runs.deathsHolding],
  ['full runs: 0 dead grabs', runs.deadGrabs === 0, runs.deadGrabs + '/' + runs.grabs],
  ['info: projectile hits (steering bot, no dodging) / no-steer bot', true, runs.projHits + ' / ' + loose.projHits],
  ['info: dodges set off by the steering bot (stick moves that count as a flick)', true, runs.dodges],
  ['info: full-run grabs followed by a crash within 0.6 s', true, (runs.crashGrabs || 0) + '/' + runs.grabs],
  ['info: steering bot deaths not holding GRAB / wall hits', true, runs.deathsFree + ' deaths, ' + runs.hits + ' hits'],
  ['game logic p99 frame < 4 ms', runs.p99 < 4, runs.p99 + ' ms'],
  ['game logic worst frame after the first second < 16 ms', runs.logicMax < 16, runs.logicMax + ' ms'],
  ['game logic frames over 8 ms < 0.05%', runs.over8 / runs.n < 0.0005, runs.over8 + ' of ' + runs.n],
  ['info: worst frame in the first second of a run', true, (+runs.warmMax.toFixed(1)) + ' ms'],
];
let fail = 0; for (const [n, ok, v] of T) { console.log((ok ? 'PASS ' : 'FAIL ') + n + '  [' + JSON.stringify(v) + ']'); if (!ok) fail++; }
console.log(fail ? fail + ' FAILED' : 'ALL PASS');
await b.close(); process.exit(fail ? 1 : 0);
