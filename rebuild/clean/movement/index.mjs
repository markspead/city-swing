// The movement. It is handed a world and a small record of inputs, and knows nothing of pictures, sound, menus, phones or keyboards.
import { clamp, Vec } from './math.mjs'; import { STEP, MAX_STEPS, SLIDE, SPD, HARD, PICK, SKILL } from './settings.mjs'; import { roadView } from './road-view.mjs';
import { streak } from './streak.mjs'; import { speed } from './speed.mjs'; import { swing } from './swing.mjs'; import { air } from './air.mjs'; import { feet } from './feet.mjs'; import { wind } from './wind.mjs'; import { ski } from './ski.mjs'; import { rail } from './rail.mjs'; import { chase } from './chase.mjs'; import { cavein } from './cavein.mjs'; import { powers } from './powers.mjs'; import { body } from './body.mjs';
export const MODES = ['ready', 'play', 'dying', 'clearing', 'over', 'paused', 'menu'];
export function createMovement(world, start) {
  const W = world.window ? world : roadView(world, start.place), listen = start.listen;
  const P = { p: new Vec(), v: new Vec(), rope: null, ropeL: 0, taut: false, swingT: 0, pinT: 0, pinX: 0, pinY: 0, pinZ: 0, meter: 60, skill: start.skill || 'dash', jumps: 2, inv: 0, grabLock: 0, glide: false, sling: false, slingT: 0, hits: 0, alive: true, time: 0, target: null, dashT: 0, autoHold: true, perfect: 0, kickT: 0, picks: 0, phase: 0, stuck: 0, leap: 0, leapV: 0, leapUp: 0, climbs: false, slam: 0, slamY: 0, slamV: 0, bounce: 0, slowT: 0 };
  const m = { P, W, mode: 'ready', hard: !!start.hard, inp: { jx: 0, jy: 0, grab: false, skill: false, skillPress: false, skillRelease: false, side: 0 }, wait: start.wait ?? 0.35, acc: 0, prev: new Vec(),
    CH: { v: 0, best: 0 }, SK: { n: 0, fill: 0, ready: false, through: 0, slow: 0, smashes: 0, lastS: null, preZ: 0 }, HH: { on: false, left: 0, t: -9, n: 0, saved: 0 }, WD: { t: 0, n: 0, run: 0, held: false, lock: 0, pz: 0 },
    BO: { drop: 0, top: -1e9, deep: 0, bank: SPD.bank, fall: 0, dive: 0, left: 0, rate: 0, t: 0, last: '', prev: '', z: -1e9, row: 0, rowT: 9 }, RUS: { taken: false, t: 0, w: 0, n: 0, a: new Vec() }, ROL: { t: 0, n: 0, z: 0 }, CW: { v: 0, w: 0 },
    WR: { side: 0, t: 0, cool: 0, held: false, n: 0, tired: 0, on: null, top: 0 }, GR: { on: false, t: 0, air: 0, edge: 0 }, SL: { on: false, roof: false, t: 0, off: 9, warned: false }, RP: { since: 9, coy: 0, age: 9, was: false, lock: false, n: 0 }, AR: { on: false, t: 0, spent: false }, ST: { a: 0 }, SD: { t: 9, dir: 0, cd: 0, want: 0, wantT: 0, n: 0 },
    say: listen ? (what, ...a) => listen(what, ...a) : () => {}, flip() { m.say('flip'); }, chance: start.chance || (() => 1), why: '' };
  m.die = why => { if (m.mode !== 'play') return; P.alive = false; m.mode = 'dying'; m.why = why; m.release(false); m.say('dead', why); };
  m.end = why => m.die(why);
  m.give = o => { if (o.power !== undefined) P.meter = o.power; if (o.charged && !SK.ready) { SK.n = Math.max(SK.n, 10); SK.fill = 10; SK.ready = true; m.say('charged', 'GIFT', SK.n); } }; m.costs = k => SKILL[k]; // for the lessons, which lend him what they are about
  for (const part of [streak, speed, swing, air, feet, wind, ski, rail, chase, cavein, powers, body]) part(m, start);
  const { SK, HH, CH, WR, SD, SL, RUS, WD, RP } = m, last = new Vec();
  if (start.at) { m.mode = 'play'; P.autoHold = false; P.p.set(...start.at); P.v.set(...start.speed); if (start.power !== undefined) P.meter = start.power; if (start.charged) { SK.n = 10; SK.fill = 1; SK.ready = true; } if (start.chain) CH.v = start.chain; if (start.shaken) { HH.on = true; HH.left = HARD.need; } last.copy(P.p); }
  else { const a = W.anchors.find(q => q.start) || W.anchors[0]; P.p.set(a.x, a.y - 13, a.z - 11); P.v.set(0, -2, 25); const L = Math.sqrt((P.p.x - a.x) * (P.p.x - a.x) + (P.p.y - a.y) * (P.p.y - a.y) + (P.p.z - a.z) * (P.p.z - a.z)); P.rope = { px: a.x, py: a.y, pz: a.z, x: a.x, y: a.y, z: a.z, src: a, kind: 'anchor', L, Lz: L }; P.ropeL = L; }
  // the way bends: the world gives him new axes along it, and every place he remembers comes along. His speed stays along the way, as it did in the frozen game
  m.turn = to => { const r = P.rope; for (const q of [m.prev, last, RUS.a]) to(q); if (r) { to(r); const q = { x: r.px, z: r.pz }; to(q); r.px = q.x; r.pz = q.z; } const q = { x: P.pinX, z: P.pinZ }; to(q); P.pinX = q.x; P.pinZ = q.z; to(P.p); };
  RUS.a.copy(P.p); m.prev.copy(P.p); last.copy(P.p); W.window(P.p.z, m);
  function picks(dt) { // measured against the whole line he flew since the last picture, and it flies to him once he's close
    const p = P.p, a = last, dx = p.x - a.x, dy = p.y - a.y, dz = p.z - a.z, L2 = dx * dx + dy * dy + dz * dz, far = L2 > 900;
    for (const k of W.pickups) { if (k.taken) continue; if (k.go) { k.go -= dt; if (k.go <= 0) { k.taken = true; continue; } const q = 1 - Math.exp(-dt * 22); k.x += (p.x - k.x) * q + dx * (1 - q); k.y += (p.y - k.y) * q + dy * (1 - q); k.z += (p.z - k.z) * q + dz * (1 - q); continue; }
      if (k.z < Math.min(a.z, p.z) - PICK.reach || k.z > Math.max(a.z, p.z) + PICK.reach) continue; const t = far || !L2 ? 1 : clamp(((k.x - a.x) * dx + (k.y - a.y) * dy + (k.z - a.z) * dz) / L2, 0, 1);
      if (Math.hypot(k.x - a.x - dx * t, k.y - a.y - dy * t, k.z - a.z - dz * t) < PICK.reach) { k.go = PICK.fly; P.picks++; P.meter = Math.min(100, P.meter + PICK.power); m.say('pick', k); } }
    a.copy(p);
  }
  function frame(rdt, i) {
    const inp = m.inp; inp.jx = i.x; inp.jy = i.y; inp.grab = !!i.grab; inp.skill = !!i.skill; inp.skillPress = !!i.press; inp.skillRelease = !!i.let; inp.side = i.side || 0;
    if (m.mode === 'ready') { m.wait -= rdt; W.window(P.p.z, m); if (m.wait <= 0) { m.mode = 'play'; m.say('go'); } return; }
    if (m.mode !== 'play') return;
    let ts = P.sling ? 0.32 : 1; if (SK.slow > 0) { SK.slow -= rdt; ts = SK.slow > 0.12 ? 0.1 : 0.45; } if (P.slowT > 0) ts *= m.slowed(rdt); if (P.bounce > 0) P.bounce -= rdt; if (m.LB.t > 0) ts *= m.lookedBack(rdt); const dt = m.dt = rdt * ts;
    m.powers(); m.hide(); m.sideAsk(rdt); if (P.sling) P.slingT += rdt;
    if (P.phase > 0) P.target = null; else if (!P.rope) { P.target = m.plan(); if (WR.side) P.target = null; if (RP.coy > 0 || RP.lock && inp.grab || m.SN.on || m.RL.on) P.grabLock = Math.max(P.grabLock, 0.001); } // on a wall GRAB means kick off, on a roof it means jump
    if (inp.grab && !P.rope && P.target && P.grabLock <= 0 && !P.sling) m.attach(P.target); if (inp.grab) P.autoHold = false; if (P.autoHold && P.rope && P.p.z > P.rope.pz + 1 && P.v.y > 1) P.autoHold = false; if (!inp.grab && P.rope && !P.autoHold) m.release(true);
    if (!P.glide && !P.sling && !(P.phase > 0)) P.meter = Math.min(100, P.meter + 6.5 * dt);
    m.acc += dt; let n = 0; while (m.acc >= STEP && n < MAX_STEPS) { m.prev.copy(P.p); m.step(STEP); m.acc -= STEP; n++; if (m.mode !== 'play') break; } if (n === MAX_STEPS) m.acc = 0; m.show();
    P.inv = Math.max(0, P.inv - dt); P.grabLock -= dt; P.dashT -= dt; P.time += dt; picks(dt); W.window(P.p.z, m); m.phaseStep(dt); m.chaseStep(dt); m.caveStep(dt); m.leanStep(dt * 0.7, P.p.z);
    if (P.rope && P.rope.src && P.rope.src.gone) { P.rope.src = null; P.rope.x = P.rope.px; P.rope.y = P.rope.py; P.rope.z = P.rope.pz; }
  }
  return { frame, m, // m is for reading: camera, pose, sound and test players look at it, nobody writes to it
    worldChanged(list) { W.changed(list); },
    state() { const r = P.rope; return [P.p.x, P.p.y, P.p.z, P.v.x, P.v.y, P.v.z, r ? r.px : 0, r ? r.py : 0, r ? r.pz : 0, r ? P.ropeL : 0, WR.side, WR.tired, +m.GR.on, +SL.on, CH.v, SK.n, P.meter, P.jumps, +!!P.glide, +!!P.sling, MODES.indexOf(m.mode), P.time, +HH.on, +SK.ready, RUS.w, RUS.t, W.wind ? Math.max(0, WD.t) : 0, m.sideSpeed()]; } };
}
