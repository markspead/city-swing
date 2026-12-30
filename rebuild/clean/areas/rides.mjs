// The levels that were laid by hand, as endless mode goes through them: without the first rope and without the gate, open at both ends. And two pieces cut out of them that lie between two areas: a climb up the inside of a mountain, 200 m, and a fall of 180 m down a waterfall.
import { HORN, EDGE } from './horn.mjs'; import { NARROWS } from './narrows.mjs'; import { FREEZER_LOW } from './freezer.mjs'; import { IDOL } from './idol.mjs'; import { SINKHOLE } from './sinkhole.mjs'; import { CASTOFF } from './castoff.mjs'; import { DAYLIGHT } from './daylight.mjs'; import { CLOCKWORK, CLOCKRIDE } from './clockwork.mjs'; import { TIMBER } from './timber.mjs'; import { RAZORBACK } from './razorback.mjs'; import { HIGHSTREET } from './highstreet.mjs'; import { VIADUCT } from './viaduct.mjs'; import { MAELSTROM } from './maelstrom.mjs'; import { TERRACES } from './terraces.mjs'; import { BIGLIFT } from './biglift.mjs'; import { GLACIER, GLACIER_WIDE } from './glacier.mjs'; import { CANOPY } from './canopy.mjs'; import { STATION } from './station.mjs';
// (heights are counted from the guide line of the piece, foot too)
const pole = (x, y, z, foot = 0) => ({ on: 'pole', x, y: y + foot, z, foot, up: y + foot + 2 });
const MOVE = { // where a kit keeps its places along the way, and how one of them is moved
  set: (q, a) => [q[0], q[1], q[2], q[3] - a, ...q.slice(4)], put: (q, a) => ({ ...q, z: q.z - a }), pins: (q, a) => ({ ...q, z: q.z - a }), hang: (q, a) => ({ ...q, z: q.z - a }), spools: (q, a) => [q[0], q[1], q[2] - a], teeth: (q, a) => [q[0], q[1], q[2] - a] }, zOf = q => Array.isArray(q) ? typeof q[0] === 'string' ? q[3] : q[2] : q.z;
// the part from a to b. Whole kits that run along the way (walls, a ceiling, the wind) come along only if all of them lies in it
function part(s, a, b, more = {}) {
  const pieces = []; for (const k of s.pieces) { if (MOVE[k.kit]) { const at = k.at.filter(q => q.hz ? q.z + q.hz > a && q.z - q.hz < b : zOf(q) > a && zOf(q) < b).map(q => MOVE[k.kit](q, a)); if (at.length) pieces.push({ ...k, at }); } else if (k.kit === 'wind') { if (k.at > a && k.to <= b) pieces.push({ ...k, at: k.at - a, to: k.to - a, path: k.path.map(([z, x, y]) => [z - a, x, y]), ringsAt: k.ringsAt.map(z => z - a), low: (k.low || []).map(([x, y, z]) => [x, y, z - a]) }); } else if (!a) pieces.push(k); }
  const land = s.land.shape ? { ...s.land, far: 0, shape: (x, z) => s.land.shape(x, z + a) } : s.land, H = s.height.slice(a, b + 1);
  return { ...s, level: undefined, goal: null, start: null, ride: true, long: b - a, height: H, exit: H[H.length - 1], land, bends: (s.bends || []).filter(q => q[1] > a && q[0] < b).map(([p, q, d]) => [p - a, q - a, d]), rush: s.rush && s.rush[2] > a && s.rush[2] < b ? [s.rush[0], s.rush[1], s.rush[2] - a] : null, dress: s.dress ? (g, r) => s.dress((x, z) => g(x, z - a), r).filter(q => q[3] > a && q[3] <= b).map(q => [q[0], q[1], q[2], q[3] - a, ...q.slice(4)]) : null, ...more, pieces: pieces.concat(more.pieces || []) };
}
// the falling towers can be held on to here: he may come with any power, not only the glide
const pins = (...at) => ({ pieces: [{ kit: 'pins', at }] }), END = HORN.exit;
export const RIDES = {
  'horn-ride': { ...part(HORN, 0, EDGE + 330, pins(pole(-14, 48, 34), pole(-16, 48, EDGE + 262, -60), pole(14, 50, EDGE + 308, -60))), exit: END },
  'narrows-ride': part(NARROWS, 0, 1448, pins(pole(-10, 46, 4), pole(12, 48, 40), pole(-6, 48, 64), pole(10, 50, 1424))),
  'freezer-ride': part(FREEZER_LOW, 0, 1520, pins(pole(12, 46, 2), pole(-10, 48, 34), pole(10, 48, 76), pole(-12, 48, 1494))),
  'idol-ride': part(IDOL, 0, IDOL.goal[1] + 44, pins(pole(12, 46, 2), pole(-8, 48, 36), pole(10, 48, 60), pole(-10, 48, IDOL.goal[1] + 14))),
  'sinkhole-ride': part({ ...SINKHOLE, pieces: SINKHOLE.pieces.map(k => k.kit === 'topple' ? { ...k, hold: 1 } : k.kit === 'set' ? { ...k, at: k.at.filter(b => b[0] !== 'bd_arch' && b[3] !== 600) } : k) }, 0, SINKHOLE.goal[1] + 44, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-6, 46, 250), pole(4, 44, 372), pole(-8, 96, 1580), pole(-10, 48, SINKHOLE.goal[1] + 14))),
  'castoff-ride': part(CASTOFF, 0, CASTOFF.goal[1] + 44, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-10, 48, CASTOFF.goal[1] + 14))),
  'daylight-ride': part(DAYLIGHT, 0, DAYLIGHT.goal[1] + 44, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-10, 48, DAYLIGHT.goal[1] + 14))),
  'timber-ride': part({ ...TIMBER, pieces: TIMBER.pieces.map(k => k.kit === 'topple' ? { ...k, solo: 99 } : k) }, 0, TIMBER.goal[1] + 60, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-10, 48, TIMBER.goal[1] + 24))),
  'clockwork-ride': part(CLOCKRIDE, 0, CLOCKWORK.goal[1] + 44, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-10, 48, CLOCKWORK.goal[1] + 14))),
  'razorback-ride': part(RAZORBACK, 0, RAZORBACK.goal[1] + 44, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-10, 48, RAZORBACK.goal[1] + 14))),
  'station-ride': part(STATION, 0, STATION.goal[1] + 44, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-10, 48, STATION.goal[1] + 14))),
  'canopy-ride': part(CANOPY, 0, CANOPY.goal[1] + 44, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-10, 48, CANOPY.goal[1] + 14))),
  'glacier-ride': part(GLACIER_WIDE, 0, GLACIER.goal[1] + 44, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-10, 48, GLACIER.goal[1] + 14))),
  'biglift-ride': part(BIGLIFT, 0, BIGLIFT.goal[1] + 44, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-10, 48, BIGLIFT.goal[1] + 14))),
  'terraces-ride': part(TERRACES, 0, TERRACES.goal[1] + 44, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-10, 48, TERRACES.goal[1] + 14))),
  'maelstrom-ride': part(MAELSTROM, 0, MAELSTROM.goal[1] + 44, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-10, 48, MAELSTROM.goal[1] + 14))),
  // in endless he comes into the climb slower: one wheel less
  'viaduct-ride': part({ ...VIADUCT, pieces: VIADUCT.pieces.map(k => k.kit === 'gears' ? { ...k, at: k.at.filter(g => g.z !== 966) } : k) }, 0, VIADUCT.goal[1] + 44, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-10, 48, VIADUCT.goal[1] + 14))),
  'highstreet-ride': part(HIGHSTREET, 0, HIGHSTREET.goal[1] + 44, pins(pole(12, 46, 2), pole(-10, 48, 36), pole(-10, 48, HIGHSTREET.goal[1] + 14))),
  'horn-climb': { ...part(HORN, 322, 1016, { ski: null, chase: null, show: [], name: 'The climb' }), exit: HORN.height[1015] },
  'narrows-fall': part(NARROWS, 850, 1448, { name: 'The falls', ...pins(pole(-14, 48, 868), pole(10, 50, 1424)) }),
};
for (const k in RIDES) { const s = RIDES[k]; if (k === 'narrows-fall') s.pieces[s.pieces.length - 1].at.forEach(q => { q.z -= 850; }); }
