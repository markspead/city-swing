// Shipyard 1, laid by hand: through the dry dock and the containers to the end of the last quay, and then there is only the sea. From ship to ship over waves that grow the further out he is, and between the ships the way is longer than a swing: that is what the slingshot is for.
//   0 to 70       on top of the containers at the back of the yard, 46 m up
//   70 to 262     down into the dry dock: the ribs of a hull, 165 m long and 66 m wide inside, with a load swinging in it, or over it along the cranes
//   262 to 600    the alley: 54 m between containers five high, round to the left and back. Beams across it, two loads that swing on their cables, a red sail that shuts the low way
//   600 to 640    between two towers of drawers, 300 m high, a red ring that hangs over the edge, the speed-up low under it, and the quay ends
//   640 to 1680   the open sea, 30 m lower: a paper boat, a three-master to fly through, and then twice nearly 200 m of nothing but water to the next one: over it with the slingshot, or the long way round by the little boat far out on one side. Every ship rolls, and the waves grow from 5 m to 13 m
//                 in the long gaps corks with a flag and a pin on each: a low swing for whoever can't make it in one go, and who falls short comes down on one and is thrown up again. Both cost speed
//   1690 on       a raft of containers with the gate on it, and the candle that has shown the way
// x is to the left, z ahead, heights are from the floor of the yard, and those of the pieces and pins from the floor under them; the sea lies at -30.
const TOP = 46, QUAY = 640, SEA = -30, BED = -44, END = 1720, LONG = 2120, W = 27, DOCK = 262;
const bank = z => Math.min(1, Math.max(0, (z - END + 90) / 60)) * Math.min(1, Math.max(0, (END + 150 - z) / 60)); // how far the ground has come up under the raft
const floor = z => z < 66 ? TOP : z < QUAY + 3 ? 0 : SEA;
const shape = (x, z) => { const a = Math.abs(x); if (z < QUAY + 3) return a > 130 ? BED : z < 66 ? TOP : 0; const b = bank(z) * Math.min(1, Math.max(0, (90 - a) / 40)); return BED + (SEA + 4 - BED) * b; };
const H = Array.from({ length: LONG + 1 }, (_, z) => floor(z));
const SIDE = i => i % 2 ? 'sy_side_a' : 'sy_side_b', walls = [];
for (let z = 84, i = 0; z < DOCK - 10; z += 32, i++) for (const s of [1, -1]) walls.push([SIDE(i + (s > 0 ? 0 : 1)), s * 63, 0.01, z, s > 0 ? 1 : 3, 1]);
for (let z = DOCK + 14, i = 0; z < 596; z += 32, i++) for (const s of [1, -1]) walls.push([SIDE(i + (s > 0 ? 0 : 1)), s * (W + 13), 0.01, z, s > 0 ? 1 : 3, 1]);
const tower = (x, z, n, t = 0) => Array.from({ length: n + 2 }, (_, i) => ['sy_tower_' + (i === 0 ? 'foot' : i === n + 1 ? 'top' : i % 2 ? 'mid_a' : 'mid_b'), x, i * 60 + 0.01, z, i === n + 1 ? t : (i >> 1) % 2 * 2, 1, 2]);
const crane = (s, z) => ['sy_tower_top', s * 70, 0.01, z, s > 0 ? 0 : 2, 1, 1]; // stands behind the containers, its arm reaches out over the alley
const cable = (s, y, z) => ({ on: 'wire', x: s * 22, y, z, up: y + 1, wire: [[s * 70, 76], [s * 22, 75], [s * 22, y + 1]] }), wire = (x, y, z, w = 40, h = 56) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[w, h], [x, y + 1], [-w, h]] }), pole = (x, y, z) => ({ on: 'pole', x, y, z, foot: 0, up: y + 2 });
const load = (z, ph, y = 26) => ({ x: 0, z, y, hx: 11, hy: 5.5, hz: 6, kind: 'stack', tone: 1, mover: { kind: 'swing', x: 0, top: 76, l: 76 - y, ph } });
export const CASTOFF = {
  area: 'shipyard', art: 'quay', past: 'castoff', name: 'Cast Off', long: LONG, wide: 128, exact: 1, sets: ['shipwalls', 'shipt', 'waves'], bends: [[270, 420, 44], [430, 590, -40]], height: H, exit: SEA, land: { shape, floor: BED, out: 768, side: 24 }, start: [0, 42, 34], goal: [0, END], skill: 'sling',
  sea: { from: QUAY + 4, to: END - 40, y: SEA, high: [5, 13], calm: [END - 40, END + 170, 60] },
  rush: [0, 46, 624],
  pieces: [
    { kit: 'set', fit: 1, at: walls.concat([
      ['sy_hull', 0, 0, 176, 0, 1.5], crane(1, 118), crane(-1, 236), crane(1, 340), crane(-1, 440), crane(1, 540),
      ['sy_beam', 0, 22, 318, 0, 1], ['sy_beam', 0, 44, 366, 0, 1], ['sy_sail', 0, 0, 470, 0, 1.15], ['sy_beam', 0, 30, 520, 0, 1], ['sy_ring', 0, 78, 632, 0, 1],
      ...tower(64, 606, 3, 0), ...tower(-64, 606, 3, 2) ]) },
    { kit: 'put', at: [load(176, 0.8, 34), load(400, 0), load(572, 1.6, 30), { x: 0, z: END + 24, y: -35, hx: 46, hy: 9.5, hz: 34, kind: 'stack', roof: 1}] },
    { kit: 'fleet', fit: 1, tops: { sy_boat_a: [[0, 38, 0]], sy_boat_b: [[0, 54, 0]], sy_buoy: [[0, 15, 0]] }, at: [ ['sy_boat_a', -18, 700, 0, 1.5], ['sy_boat_b', 46, 782, 0, 1.1], ['sy_bigship', 17, 885, 0, 1], ['sy_boat_a', 66, 1010, 0, 1.2], ['sy_bigship', -16, 1150, 0, 1], ['sy_boat_b', 26, 1310, 0, 1.2], ['sy_boat_a', -56, 1430, 0, 1.3], ['sy_bigship', 27, 1560, 0, 1], ['sy_buoy', -22, 964, 0, 3.2], ['sy_buoy', 6, 1000, 0, 3.2], ['sy_buoy', 2, 1238, 0, 3.2], ['sy_buoy', -14, 1070, 0, 3.2], ['sy_buoy', -18, 1366, 0, 3.2], ['sy_buoy', 14, 1400, 0, 3.2], ['sy_buoy', 24, 1444, 0, 3.2], ['sy_buoy', -8, 1470, 0, 3.2] ] },
    { kit: 'pins', at: [ pole(-20, 50, 72), cable(1, 54, 118), cable(-1, 56, 236), wire(0, 52, 290), cable(1, 54, 340), wire(-6, 52, 388), cable(-1, 54, 440), wire(4, 52, 492), cable(1, 54, 540), wire(0, 54, 596, 47, 64), wire(0, 121, 632, 47, 132), pole(-10, 40, END - 26) ] },
    { kit: 'spools', at: [[0, 24, 150], [0, 50, 420], [0, 96, 690], [-14, 40, 850], [60, 40, 990], [6, 70, 1040], [10, 44, 1140], [-60, 40, 1400], [10, 66, 1430]] },
  ],
};
