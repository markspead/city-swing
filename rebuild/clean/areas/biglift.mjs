// Shipyard 2, laid by hand, and clearly harder than Shipyard 1: a dry dock as deep as a skyscraper is high, the wall that keeps the sea out, and the giant crane on top of it.
//   0 to 70       the edge of the yard, 230 m over the floor of the dock
//   70 to 440     down into it, between two towers of drawers. At their foot a whole storey hangs on a crane: under it on the left, or up over it
//   440 to 760    the slot: a wall down the middle. Left of it 30 m and beams across it, with the speed-up at its end; right of it 60 m with loads that swing. One gap in the wall to change over
//   760 to 1010   the sea wall ahead, 280 m high: up on the wind, and a tower stands in it
//   1010 to 1240  over the wall, under a gantry crane and out along its arm, 170 m over the sea
//   1240 to 1400  off the end of it: a whole three-master hangs there on ropes between two houses. Between its masts, or under its keel
//   1400 to 1680  the sea: two boats, the slingshot over the long gap, past the last house to the raft with the gate
// x is to the left, z ahead. Heights are from the edge of the yard, also those of what is `put`; those of pieces and pins are turned into heights from the guide under them by up().
import { stories } from './laying.mjs';
const FLOOR = -230, TOP = 50, SEA = -120, BED = -134, IN = 70, D = 1010, P = 1110, E = 1240, END = 1680, LONG = 2300, W = 62;
const guide = z => z < IN ? 0 : z < D ? FLOOR : z < E ? TOP : SEA, H = Array.from({ length: LONG + 1 }, (_, z) => guide(z)), up = (y, z) => y - guide(Math.round(z)) || 0.01;
const bank = z => Math.min(1, Math.max(0, (z - END + 90) / 60)) * Math.min(1, Math.max(0, (END + 150 - z) / 60));
const shape = (x, z) => { const a = Math.abs(x); if (z < IN) return 0; if (z < D) return a > W + 10 ? 0 : FLOOR; if (z < P) return TOP; return BED + (SEA + 4 - BED) * bank(z) * Math.min(1, Math.max(0, (90 - a) / 40)); };
const side = [], T = (x, z, n, o) => stories('sy', x, z, n, { hold: 9, ...o }).map((q, i) => i % 2 ? q : [...q.slice(0, 6), 1]);
const across = (x, y, z, w = W + 4) => ({ x, y: up(y, z), z, on: 'wire', wire: [[-w, up(y + 12, z)], [x, up(y + 1, z)], [w, up(y + 12, z)]], up: up(y + 1, z) });
const load = (x, z, ph, y, l = 60) => ({ x, z, y, hx: 11, hy: 5.5, hz: 6, kind: 'stack', tone: 1, mover: { kind: 'swing', x, top: y + l, l, ph } });
const box = (x, y0, y1, z, hx, hz, o) => ({ x, y: (y0 + y1) / 2, z, hx, hy: (y1 - y0) / 2, hz, open: 1, kind: 'stack', tone: 1, ...o });
// the sides of the dock: houses of drawers against the wall, 100 m apart, now two storeys, now four
const sides = Array.from({ length: 11 }, (_, i) => [1, -1].flatMap(s => stories('sy', s * 66, 114 + i * 84, [[3, 2, 4, 3, 2, 3, 2, 2, 3, 4, 3], [2, 4, 3, 2, 3, 2, 3, 4, 2, 3, 4]][(s + 1) / 2][i], { bare: 1, hold: 0, flip: i + s + 1 }))).flat();
const hook = (x, y, z, top) => ({ x, y: up(y, z), z, on: 'wire', wire: [[x, up(top, z)], [x, up(y + 1, z)]], up: up(y + 1, z) });
const slot = [460, 544, 676].flatMap(z => stories('sy', 1, z, 2, { thick: 0.34, bare: 1, hold: 0, flip: z % 3 }).filter((_, i) => i < 2));
export const BIGLIFT = {
  area: 'shipyard', art: 'dock', then: [[D - 2, 'quay']], past: 'castoff', name: 'The Big Lift', long: LONG, wide: 128, exact: 1, sets: ['shipwalls', 'shipt', 'waves'], height: H, exit: SEA, land: { shape, floor: BED, out: 768, side: 24 }, start: [0, 42, 34], goal: [0, END], skill: 'sling',
  sea: { from: P + 20, to: END - 40, y: SEA, high: [5, 9], calm: [END - 150, END + 170, 60] },
  rush: [32, 40, 742],
  ropes: [...[-18, 8].map(x => ({ a: [-1, 324, 1200], b: [x, 226, 1212], r: 0.4, col: '#23324f' })), ...[-36, 36].map(x => ({ a: [4, 366, 372], b: [x, 164, 372], r: 0.5, col: '#23324f' })), ...[[-40, 8], [40, 8], [-46, 30], [46, 30]].map(([d, y], i) => ({ a: [8, 262, 1330 + (i % 2 ? 6 : -6)], b: [6, y + 102, 1330 + d], r: 0.5, col: '#23324f' }))],
  pieces: [
    // two houses across the way to the raft, one from each side and both over the middle: whoever only holds Grab and never steers doesn't get past them
    { kit: 'set', fit: 1, at: [...Array.from({ length: 3 }, (_, i) => ['sy_tower_' + (i ? 'mid_' + 'ab'[i % 2] : 'foot'), 28, i * 60 + 0.01, 1491, 1, [0.35, 1, 1], 3]), ...Array.from({ length: 3 }, (_, i) => ['sy_tower_' + (i ? 'mid_' + 'ab'[i % 2] : 'foot'), -24, i * 60 + 0.01, 1570, 1, [0.35, 1, 1], 3])] },
    { kit: 'put', at: [{ x: 0, y: (FLOOR + TOP) / 2 + 1, z: D + 6, hx: 128, hy: (TOP - FLOOR) / 2, hz: 14, roof: 1, cliff: 1, open: 0, kind: 'rock', own: 1 },
      load(-30, 512, 0.4, -170), load(-28, 650, 2, -176), 
      load(16, 1142, 0.2, 74, 84), box(-5, 56, 92, 1212, 15, 7),
      { x: 0, z: END + 24, y: SEA - 5, hx: 46, hy: 9.5, hz: 34, kind: 'stack', roof: 1 }] },
    { kit: 'set', fit: 1, at: [
      ...T(30, 176, 3), ...T(-30, 268, 3, { flip: 1 }),
      ...stories('sy', -37, 359, 1, { bare: 1, hold: 0 }), ['sy_tower_mid_a', 0, up(-126, 372), 372, 1, 1, 3],
      ...slot, ...stories('sy', 0, 926, 4, { bare: 2, hold: 9, thick: 0.5, long: 0.3 }), ['sy_beam', 32, up(-196, 500), 500, 0, [0.56, 1, 1]], ['sy_beam', 32, up(-168, 580), 580, 0, [0.56, 1, 1]], ['sy_beam', 32, up(-200, 650), 650, 0, [0.56, 1, 1]],
      ['sy_tower_top', -100, up(0, 372), 372, 2, 2, 1], ['sy_boxes2', 17, 0.01, 624, 0, 1], ['sy_boxes2', -9, 0.01, 706, 0, [1.1, 1.6, 1], 3], ['sy_beam', -27, up(-178, 592), 592, 0, [0.72, 1, 1]], ['sy_tower_top', -66, 0.01, 1492, 2, 1, 1], ['sy_tower_top', 66, 0.01, 1590, 0, 1, 1], ...stories('sy', -22, 1600, 1, { bare: 2, hold: 9, tall: 1.2, long: 0.6 }),
      ['sy_gantry', 0, 0.01, 1052, 0, 1], ['sy_tower', 0, 0.01, 1092, 3, 2.2, 1], ...[-34, 34].flatMap(x => [0, 1, 2, 3].map(j => ['sy_tower_mid_' + 'ab'[(j + (x > 0)) % 2], x, j * 69 + 0.01, D - 3, 1, [0.24, 1.15, 0.8], j ? 0 : 1])), ...sides, ...[[104, 130, 0], [104, 520, 0], [-104, 740, 2], [104, 930, 0]].map(([x, z, q]) => ['sy_tower_top', x, up(0, z), z, q, 1, 1]),
      ['sy_bigship', 6, up(-32, 1330), 1330, 0, 1], ...stories('sy', 60, 1330, 3, { bare: 2, hold: 9 }), ['sy_tower_top', 60, 180, 1330, 0, 1, 1], ...stories('sy', -41, 1352, 3, { bare: 2, hold: 9, flip: 1 }), ['sy_tower_top', -41, 180, 1352, 2, 1, 1]] },
    { kit: 'fleet', fit: 1, tops: { sy_boat_a: [[0, 38, 0]], sy_boat_b: [[0, 54, 0]], sy_buoy: [[0, 15, 0]] }, at: [['sy_boat_b', 40, 1440, 0, 1.2], ['sy_boat_a', -40, 1410, 0, 1.3], ['sy_buoy', -14, 1462, 0, 3.2], ['sy_buoy', 34, 1530, 0, 3.2]] },
    { kit: 'wind', kept: 1, at: 786, to: 1000, path: [[764, 0, -202], [800, 0, -194], [842, 4, -158], [892, 0, -80], [940, 0, 0], [978, 0, 62], [1004, 0, 84], [1040, 0, 90]], ringsAt: [786, 822, 860, 962], low: [[28, -192, 790], [-28, -192, 790], [0, -164, 794], [0, -140, 806], [26, -160, 806], [-26, -160, 806], [0, -112, 816], [0, -190, 842], [28, -176, 846], [-24, -176, 846]] },
    { kit: 'pins', at: [across(-10, 36, 84), across(8, -60, 144), across(-8, -120, 214), across(8, -140, 300), across(0, -98, 344), across(-34, -150, 420), across(34, -150, 440), across(-32, -160, 478), across(32, -150, 540), across(-30, -160, 566), across(-2, -150, 612), across(30, -156, 640), across(-32, -158, 700), across(8, -160, 752),
      hook(0, 100, 1134, 190), hook(0, 98, 1176, 190), hook(6, 96, 1236, 130), hook(-15, -84, 1492, -54), hook(15, -84, 1590, -54), { x: 0, y: 40, z: END - 26, on: 'pole' }] },
    { kit: 'spools', at: [[0, -70 - FLOOR, 372], [32, 40, 610], [0, 130, 880], [0, 40, 1190], [6, 60, 1330], [0, 40, 1540]] },
  ],
};
