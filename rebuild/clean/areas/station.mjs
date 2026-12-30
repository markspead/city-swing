// Mountains 2, laid by hand, and clearly harder than Mountains 1: not up the side of one mountain on the wind but straight up a stair of three steps, each 100 m high, along the line of the cable cars, through the station at the top, and down the other side in one go, 370 m.
//   0 to 66       the edge above the village
//   66 to 370     the village: between the houses and the pines, under the gate of rock, a leaning needle, a rock that hangs low from the left
//   370 to 510    the first step: a row of clouds in front of it throws him up, a super jump does the same, and the line of cable cars climbs over it for whoever has neither
//   510 to 730    the first landing: a tower in the middle, left a needle leans in, right a log lies across. Then the second step
//   730 to 950    the second landing, among the pylons: logs at two heights, a slit. Then the third step
//   950 to 1210   the top, over the clouds: through the station, low through it lies the speed-up, and between two ridges of rock to the edge, from wall to wall or through the gap in them
//   1210 to 1520  the way down: 370 m between towers, past three rocks that hang into it, one from the left, one from the right, one from the left, and through the ice at the bottom
//   1650          the gate, in the valley behind
// x is to the left, z ahead, heights of pieces are from the ground under them
import { stories, wire, pole, profile } from './laying.mjs';
const LONG = 2300, END = 1650, LOW = -70, STEPS = [[510, 100], [730, 200], [950, 300]], EDGE = 1210, FLOOR = LOW - 30;
const H = profile([[0, 44], [66, 0], ...STEPS, [EDGE, LOW]], LONG), h = z => H[Math.min(LONG, Math.max(0, Math.round(z)))];
const shape = (x, z) => h(z);
const FACES = ['mt_face_a', 'mt_face_b', 'mt_face_c', 'mt_face_b'], LIPS = ['mt_lip_a', 'mt_lip_b', 'mt_lip_a'], tower = (x, z, n, o) => stories('mt', x, z, n, o);
const step = ([z, t]) => ({ x: 0, z: z - 6.8 + 20, y: t - 60, hx: 262, hy: 60, hz: 20, open: 1, roof: 1, cliff: 1, kind: 'rock', own: 1 });
const CLOUDS = STEPS.flatMap(([z, t]) => [-46, 0, 46].map((x, i) => [x, t - 100, z - 142 + (i % 2) * 6, 80]).concat([-46, 0, 46].map(x => [x, t - 100, z - 21, 80]), [-46, 46].map(x => [x, t, z + 30, 44]))).concat([-50, 0, 50].map((x, i) => [x, LOW, 1606 + (i % 2) * 6, 34]), [-26, 26].map(x => [x, LOW, 1638, 34])); // before every step and at the foot of it, and to land in at the bottom
function dress(ground, r) {
  const P = [], put = (n, x, y, z, k = 1, t = 0, far) => P.push([n, x, y - ground(x, z), z, k, t, far]), on = (n, x, z, k = 1, t = 0, far) => P.push([n, x, -0.1, z, k, t, far]);
  for (const [z, t] of STEPS) { for (let i = -5; i <= 5; i++) { put(LIPS[(i + 6) % 3], i * 23.5, t - 4.7, z - 3.6, 1, 0, 460); } for (let i = -3; i <= 3; i++) for (let j = 0; j < 2; j++) put(FACES[(i + j + 8) % 4], i * 47, t - 64 - 60 * j, z - 6, 2, 0, 460); }
  for (const [x, y, z] of CLOUDS) put('mt_cloud', x, y - 1, z, 1.65, 0, 400);
  // the mountains on both sides: near the foot they tower over him, at the top he stands over them
  for (let i = 0; i < 24; i++) { const s = i % 2 ? 1 : -1, z = -30 + i * 84 + r() * 30, k = 2.1 + (i % 3) * 0.45, x = s * (132 + 20 * k + (i % 4 > 1 ? 60 : 0) + r() * 18), y0 = z < EDGE ? Math.max(0, h(z) - 200) : LOW, n = z < EDGE ? 1 : 2; for (let j = 0; j <= n; j++) put(j === n ? 'mt_tower_top' : j ? 'mt_tower_mid_a' : 'mt_tower_foot', x, y0 + j * 60 * k, z, k, (j % 2) * Math.PI + (i % 3), 900); }
  for (const [x, z, k] of [[-300, 260, 2.8], [310, 420, 3], [-290, 700, 3.2], [300, 900, 2.6], [-280, 1420, 2.6], [300, 1560, 3], [-160, LONG - 40, 2.6], [150, LONG - 20, 3], [0, LONG, 2.8]]) put('mt_peaks', x, z < EDGE ? Math.max(0, h(z) - 120) : LOW - 10, z, k, x ? Math.sign(x) * 1.57 : 0, 900);
  // over the clouds
  for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, z = 940 + i * 14; put('mt_cloud', s * (92 + r() * 120), 215 + r() * 30, z + 60, 3 + r() * 2.4, r() * 6, 700); }
  // the village, and the one behind the mountain
  for (const [z0, z1, n] of [[74, 400, 26], [1500, 1700, 18]]) for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, z = z0 + (z1 - z0) * i / n; on('mt_hut', s * (62 + r() * 42), z, 1.7 + r() * 0.9, s * 1.57 + (r() - 0.5)); }
  for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1, z = 76 + i * 9.4 + r() * 6; if (STEPS.some(q => Math.abs(z - q[0]) < 12)) continue; on(i % 3 ? 'mt_pine' : 'mt_pine_s', s * (56 + r() * 60), z, 0.9 + r() * 0.7, r() * 6); }
  for (let i = 0; i < 24; i++) on(['mt_pine', 'mt_pine_s'][i % 2], (i % 4 > 1 ? 1 : -1) * (58 + r() * 60), 1490 + i * 11, 0.9 + r() * 0.6, r() * 6);
  for (let i = 0; i < 80; i++) { const z = 80 + r() * 1540; if (STEPS.some(q => Math.abs(z - q[0]) < 10) || Math.abs(z - EDGE) < 12) continue; on(['mt_rocks', 'mt_scrub', 'mt_dwarf'][i % 3], (r() - 0.5) * 150, z, 0.9 + r() * 0.8, r() * 6); }
  put('mt_cuckoo', 0, LOW, END + 130, 4, 0, 900);
  return P;
}
// the line of cable cars, over the steps: every car can be held on to from below
const CARS = [[-18, 48, 392], [14, 74, 432], [-14, 98, 474], [12, 52, 560], [-16, 58, 616], [16, 78, 656], [-12, 104, 698], [14, 54, 780], [-16, 60, 836], [14, 82, 878], [-12, 106, 918]].map(([x, y, z]) => ['mt_gondola', x, y + 12, z, 0, 1.3]);
export const STATION = {
  area: 'mountains', art: 'slope', past: 'slope', name: 'Top Station', long: LONG, wide: 128, sets: ['ground', 'peak'], bends: [[120, 420, 40], [1540, 1760, -40]], height: H, exit: LOW, land: { shape, floor: FLOOR, far: 900 }, dress, start: [0, 42, 34], goal: [0, END], skill: 'leap',
  rush: [0, 14, 1030],
  pieces: [
    // two that reach over the middle, one from each side: whoever only holds Grab and never steers doesn't get past them
    { kit: 'set', fit: 1, at: [...[0, 1, 2].flatMap(i => [['mt_fin', -14, 120 + i * 100, 1230, 0, [1.6, 1.4, 1.2], 3], ['mt_fin', 14, 60 + i * 100, 1330, 2, [1.6, 1.4, 1.2], 3]])] },
    { kit: 'put', at: STEPS.map(step).concat(CLOUDS.map(([x, y, z, v]) => ({ x, y: y + 6, z, hx: 25, hy: 4, hz: 15, roof: 1, boing: v, kind: 'bouncy', own: 1 }))) },
    { kit: 'set', fit: 1, at: CARS.concat([
      // the village
      ['mt_vault', 0, 0, 178, 0, 1.5], ['mt_curtain', 38, 20, 178, 0, 1.4], ['mt_needle_a', -20, 0, 226, 0, 1], ['mt_overhang', 50, 16, 274, 0, 1.1], ['mt_beam', -20, 24, 300, 0, 1.3], ...tower(78, 276, 2, { thick: 0.8 }), ...tower(-74, 236, 2, { thick: 0.8, flip: 1 }), ...tower(-70, 330, 1, { crest: 1, thick: 0.7 }), ['mt_needle_b', 28, 0, 338, 0, 1.2], ['mt_beam', 24, 40, 236, 0, 1.4], ['mt_beam', -30, 52, 440, 0, 1.4],
      // the first landing
      ...tower(0, 640, 1, { crest: 1, thick: 0.9 }), ['mt_needle_a', 54, 0, 626, 2, 1], ['mt_beam', -42, 20, 640, 0, 1.4], ['mt_overhang', -66, 44, 660, 2, 0.8], ...tower(47, 562, 1, { thick: 1.3, crest: 1 }), ...tower(-86, 590, 2, { thick: 0.7, flip: 1 }),
      // the second
      ['mt_beam', 0, 14, 798, 0, 1.1], ['mt_beam', -26, 40, 816, 0, 1.4], ['mt_fin', -4, 0, 892, 2, 1.5], ['mt_needle_a', -48, 0, 868, 0, 1.2], ...tower(42, 830, 2, { crest: 1, long: 1.3 }), ...tower(-46, 778, 1, { thick: 1.3, crest: 1, flip: 1 }),
      // the top
      ['mt_station', 0, 0, 1024, 0, 2], ...tower(24, 1118, 3, { thick: 0.5, long: 1.5 }), ...tower(-24, 1150, 3, { thick: 0.5, long: 1.5, flip: 1 }), ['mt_beam', 0, 60, 1156, 0, 1.1], ['mt_needle_a', -22, 0, 1080, 0, 0.9],
      // the way down
      ...tower(40, 1268, 7, { hold: 0, long: 1.4 }), ...tower(-41, 1296, 7, { hold: 0, long: 1.5, flip: 1 }), ...tower(41, 1378, 6, { hold: 0, long: 1.5, crest: 1 }), ...tower(-40, 1408, 5, { hold: 0, long: 1.5, crest: 1, flip: 1 }), ...tower(43, 1486, 3, { hold: 1, long: 1.3, crest: 1 }), ...tower(-44, 1506, 3, { hold: 1, long: 1.2, flip: 1 }),
      ['mt_overhang', 25, 330, 1262, 0, 0.9], ['mt_overhang', -26, 262, 1300, 2, 0.95], ['mt_overhang', 25, 196, 1346, 0, 0.95], ['mt_beam', 0, 140, 1380, 0, 1.35], ['mt_overhang', -25, 92, 1420, 2, 0.95], ['mt_overhang', 27, 40, 1462, 0, 0.8],
      ['mt_curtain', 10, 0, 1484, 0, 1.2],
      ...tower(60, 1556, 1, { thick: 0.8, crest: 1 }), ...tower(-60, 1592, 1, { thick: 0.8, crest: 1 }), ['mt_needle_b', -16, 0, 1562, 2, 1.2] ]) },
    { kit: 'pins', at: [ pole(-12, 46, 72), wire(6, 52, 116, [60, 66], [-60, 66]), wire(-6, 54, 184, [62, 68], [-60, 66]), wire(8, 52, 244, [64, 66], [-60, 68]), wire(-4, 52, 316, [64, 68], [-58, 66]), wire(4, 50, 356, [60, 66], [-60, 66]),
      wire(-6, 52, 520, [60, 66], [-60, 66]), wire(8, 50, 742, [60, 66], [-60, 66]), wire(-6, 52, 806, [66, 66], [-66, 66]), wire(0, 50, 966, [60, 66], [-60, 66]), wire(0, 46, 1066, [40, 60], [-40, 60]), wire(0, 50, 1112, [15, 62], [-15, 62]), wire(0, 50, 1172, [30, 62], [-15, 62]),
      wire(0, 54, 1440, [34, 70], [-36, 70]), wire(4, 72, 1500, [60, 84], [-60, 84]), wire(-4, 56, 1546, [47, 70], [-60, 70]), wire(4, 54, 1590, [60, 70], [-47, 70]), wire(0, 50, 1622, [60, 68], [-60, 68]) ] },
    { kit: 'spools', at: [[10, 22, 180], [-10, 26, 340], [20, 24, 548], [-20, 20, 690], [0, 26, 852], [0, 30, 1112], [0, 210, 1290], [0, 60, 1420]] },
  ],
};
