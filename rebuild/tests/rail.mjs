// Riding rails, on the test map: caught from above at any speed, never from the side or from below, quicker downhill, carried uphill without getting speed from nothing, jumps, hops, and what stands in the way.
import { SECTIONS } from '../clean/areas/index.mjs'; import { createWorld } from '../clean/world/world.mjs'; import { createMovement } from '../clean/movement/index.mjs';
const none = { x: 0, y: 0, grab: false, skill: false, side: 0 }; let bad = 0; const say = (ok, text) => { if (!ok) bad++; console.log((ok ? 'good ' : 'BAD  ') + text); };
export function ride(at, speed, think = () => none, max = 8, skill = 'dash') {
  const S = SECTIONS.rails, W = createWorld({ next: i => i ? null : S, seed: 1, listen() {} }), ev = [], G = createMovement(W, { at, speed, power: 100, skill, wait: 0, listen: (w, d) => ev.push(typeof d === 'string' ? w + ':' + d : w) }), m = G.m, P = m.P, log = []; let t = 0;
  while (t < max && m.mode === 'play') { G.frame(1 / 60, { ...none, ...think(m, t, W) }); W.step(m.dt || 0, P.p.z, P.v.z); t += 1 / 60; log.push({ t, x: P.p.x, y: P.p.y, z: P.p.z, v: P.v.len(), vy: P.v.y, vz: P.v.z, on: !!m.RL.on, hits: P.hits }); if (m.RL.n && !m.RL.on && m.RL.off > 0.9) break; }
  return { log, ev, m, W, first: log.find(q => q.on), last: log.filter(q => q.on).pop() };
}
if (process.argv[1] && process.argv[1].endsWith('rail.mjs')) {
  // 1: from above, at every speed, a little to the side, level and steep
  { let n = 0, miss = []; for (const v of [40, 70, 100, 122]) for (const dx of [-3.5, 0, 3.5]) for (const d of [0, 0.5, 1]) { const vz = v * Math.cos(d), vy = -v * Math.sin(d), r = ride([dx, 38, 160], [0, vy, vz]); n++; if (!r.first || r.first.z > 330) miss.push([v, dx, d].join('/')); } say(!miss.length, `caught from above: ${n - miss.length} of ${n}` + (miss.length ? ' missed ' + miss.join(' ') : '')); }
  // 2: from the side at rail height, and from below on the way up
  { let n = 0; for (const [at, v] of [[[-14, 25, 170], [40, 2, 70]], [[14, 24, 190], [-40, 4, 90]], [[0, 9, 150], [0, 26, 70]], [[0, 12, 170], [0, 30, 100]]]) { const r = ride(at, v, () => none, 0.4); if (r.first) n++; } say(!n, `not caught from the side or from below: ${n} of 4 were`); }
  // 3: downhill quicker, uphill slower but carried
  { const r = ride([5.4, 102, 1360], [0, -40, 70]), a = r.first, b = r.log.filter(q => q.on && q.z < 1512).pop(); say(a && b && b.v > a.v + 6, `downhill: ${a && a.v.toFixed(0)} to ${b && b.v.toFixed(0)} m/s`); }
  for (const v of [60, 80, 100, 120]) { const r = ride([24, 24, 985], [0, -4, v]), a = r.first, b = r.last; say(a && b && b.z > 1200 && b.v < a.v + (v < 50 ? 10 : 0.5) && b.v > a.v * 0.6, `uphill, 105 m: comes with ${a && a.v.toFixed(0)}, is on top at z ${b && b.z.toFixed(0)} with ${b && b.v.toFixed(0)} m/s`); }
  // 4: off the end with no hands is an arc; the jump right at the end is worth something
  { const r = ride([0, 26, 200], [0, -4, 80]), k = ride([0, 26, 200], [0, -4, 80], m => ({ grab: m.RL.on && m.RL.on.to - m.P.p.z < 14 })), e = ride([0, 26, 200], [0, -4, 80], m => ({ grab: m.RL.on && m.P.p.z > 230 })), at = (q, s) => q.log.find(o => o.t > q.last.t + s); say(at(r, 0.4) && at(r, 0.4).z > 355, `off the end: ${at(r, 0.4) && at(r, 0.4).v.toFixed(0)} m/s`); say(k.ev.includes('link:RAIL KICK'), `jump at the end counts, ${at(k, 0.3).v.toFixed(0)} against ${at(r, 0.3).v.toFixed(0)} m/s`); say(!e.ev.includes('link:RAIL KICK') && e.ev.includes('jump'), 'a jump in the middle is only a jump'); }
  // 5: over to the rail beside it, by leaning over and by the side dash; and nothing beside it: only a lean
  for (const [what, act] of [['push', m => ({ x: m.RL.t > 0.1 && m.RL.t < 0.3 ? 1 : 0 })], ['side dash', m => ({ side: m.RL.t > 0.1 && m.RL.t < 0.12 ? 1 : 0 })]]) { const r = ride([7.5, 25, 490], [0, -9, 70], act, 1.6), q = r.log.find(o => o.t > 1.1); say(r.ev.includes('railHop') && q && q.on && Math.abs(q.x + 7.5) < 2.5, `hop by ${what}: x ${q && q.x.toFixed(1)}`); }
  { const r = ride([0, 28, 180], [0, -6, 70], m => ({ x: m.RL.on ? 1 : 0 }), 1.2); say(r.last && r.last.on && Math.abs(r.last.x) > 1.6 && !r.ev.includes('railHop'), `nothing beside it: leans to x ${r.last && r.last.x.toFixed(1)}`); }
  // 6: a block straight in the way hits, a lean gets past the ones that stand to one side
  { const hit = ride([7.5, 21.5, 510], [0, -6, 80], () => none, 1.2), side = ride([13.4, 84, 1400], [0, -28, 70], m => ({ x: m.RL.t > 0.05 ? 1 : 0 }), 1.2), none_ = ride([13.4, 84, 1400], [0, -28, 70], () => none, 1.2); say(hit.m.P.hits > 0, 'a block straight in the way hits'); say(side.log.some(q => q.on && q.z > 1470) && !side.m.P.hits, `a lean gets past a block on the left: hits ${side.m.P.hits}`); say(!none_.log.some(q => q.on && q.z > 1450 && q.t < 0.9) && none_.log.pop().z > 1460, 'with no lean it takes him off the rail, and he flies on'); }
  // 7: powers still work on it
  for (const s of ['dash', 'jump', 'leap', 'slam']) { const r = ride([0, 28.5, 172], [0, -6, 60], (m, t) => ({ press: t > 0.5 && t < 0.52, skill: t > 0.5 && t < 0.6 }), 1.2, s), b = r.log.find(q => q.t > 0.48), c = r.log.find(q => q.t > 0.8); say(r.ev.includes('skill:' + s) && (s === 'dash' ? r.log.some(q => q.on && q.t > 0.8) && c.v > b.v + 8 : !c.on), `${s}: ${b.v.toFixed(0)} to ${c.v.toFixed(0)} m/s, ${c.on ? 'still on' : 'off it'}`); }
  console.log(bad ? 'BAD, ' + bad : 'good'); process.exit(bad ? 1 : 0);
}
