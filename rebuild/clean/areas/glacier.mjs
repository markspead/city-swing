// Ice caves 2, laid by hand, and clearly harder than Ice caves 1: the inside of a glacier. Nothing falls down here; the ice itself stands in the way, and with the phase he goes straight through it.
//   0 to 70       a balcony of ice under the roof
//   70 to 480     the great hall, 280 m high: off the balcony and down between five pillars that hold up the roof, two bridges of ice across
//   480 to 780    the curtains: a hall 150 m high with four walls of ice right across it. In each one half is open, left, right, the floor on the left, the middle. With the phase straight on, two at a time
//   780 to 1090   the shaft, 72 m wide: warm air rises, 300 m up and out through the roof into the light. Whoever has the phase left goes through the wall instead, and it has a window 36 m wide half way up and a crack at its foot
//   1100 to 1470  the crevasse: from the top of the glacier 270 m down again between two walls 80 m apart, a broken wall in the middle that he can go along on either side, bridges over it, round to the left
//   1510          the gate, out on the ice
// x is to the left, z ahead. Heights are from the balcony; those of pieces are turned into heights from the floor under them by up().
import { stories, ease, stepping } from './laying.mjs';
const FLOOR = -210, TOP = 60, IN = 70, B = 480, C = 780, D = 1090, E = 1470, END = 1510, LONG = 2150, ROOF = 70, LOW = -60, W1 = 84, W2 = 60, W3 = 40, WS = 36;
const BENDS = [[1180, 1420, 54]], guide = z => z < IN ? 0 : FLOOR, H = Array.from({ length: LONG + 1 }, (_, z) => guide(z)), up = (y, z) => y - guide(Math.round(z)) || 0.01, half = z => z < B ? W1 : z < C ? W2 : z < D + 4 ? WS : W3;
const shape = (x, z) => { const a = Math.abs(x), y = guide(z); if (z > E) return y + Math.max(0, a - 60) * 0.7 + Math.max(0, a - 150) * 0.9; return a > half(z) + 26 ? TOP + 6 * Math.sin(x * 0.03 + z * 0.02) : y; };
const one = (n, x, y, z, ...r) => [n, x, up(y, z), z, ...r];
const lid = (from, to, y, w) => { const L = [], n = Math.ceil((w - 24) / 44); for (let z = from + 20, i = 0; z < to + 16; z += 40, i++) for (let j = -n; j <= n; j++) L.push(one('ic_roof', j * 44 + (i % 2 ? 7 : -7), y + 9 + (i % 2) * 2.2, z, i % 2 * 2, 1)); return L; };
const wall = (x, y0, y1, z, hx, hz) => ({ x, y: (y0 + y1) / 2, z, hx, hy: (y1 - y0) / 2, hz, open: 1, kind: 'cave', tone: 1, tall: 1 });
const pillar = (x, z, n, o) => stories('ic', x, z, n, { hold: 9, crest: 1, thick: 0.85, long: 0.9, ...o }).map((q, i) => i % 2 ? q : [...q.slice(0, 6), 1]); // pins on every other storey
// a curtain: two storeys of 75 m, and in each the left and the right half; what isn't named is open
const curtain = wide => (z, cells) => cells.map(([s, j]) => ['ic_tower_mid_' + 'ab'[(j + (s > 0)) % 2], s * (wide ? 34 : 29.5), j * 75 + 0.01, z, 1, [0.32, 1.27, wide ? 0.78 : 0.93], 1]);
// the walls are crystal too: flat pillars half in the ice, n storeys from the height y up. And a wall across, all of crystal
const rib = ([s, z, y, n, k = 1]) => Array.from({ length: n }, (_, j) => ['ic_tower_mid_' + 'ab'[(j + (z >> 4)) % 2], s * (half(z) + 5), up(y, z) + j * 60, z, j % 2 * 2, [0.6, 1, k], 1]);
const clad = (z, xs, ys, up1 = 1) => xs.flatMap((x, i) => ys.map((y, j) => ['ic_tower_mid_' + 'ab'[(i + j) % 2], x, up(y, z), z, 1, [0.24, up1, 0.62], 1]));
const cord = (x, y, z, roof) => ({ x, y: up(y, z), z, on: 'wire', wire: [[-half(z), up(roof + 4, z)], [x, up(roof - 2, z)], [x, up(y, z)]], up: up(y, z) }), across = (x, y, z) => ({ x, y: up(y, z), z, on: 'wire', wire: [[-W3 - 4, up(y + 12, z)], [x, up(y + 1, z)], [W3 + 4, up(y + 12, z)]], up: up(y + 1, z) });
const glacier = wide => ({
  area: 'ice', like: 'halls', then: [[1, 'icecave'], [D - 40, 'ice']], name: 'The Crevasse', long: LONG, sets: ['icet'], bends: BENDS, height: H, exit: FLOOR, land: { shape, floor: FLOOR - 20 }, start: [0, 42, 34], goal: [0, END], skill: 'phase',
  rush: [-31, 34, 652],
  pieces: [
    { kit: 'walls', from: 0, to: B, h: ROOF - FLOOR + 10, thick: 26, kind: 'cave', tall: 1, piece: 58, at: W1 }, { kit: 'walls', from: B, to: C, h: LOW - FLOOR + 14, thick: 26, kind: 'cave', tall: 1, piece: 44, at: W2 },
    { kit: 'walls', from: C, to: D + 8, h: TOP - FLOOR + 6, thick: 26, kind: 'cave', tall: 1, piece: 40, at: WS }, { kit: 'walls', from: D + 8, to: E, h: TOP - FLOOR + 4, thick: 26, kind: 'cave', tall: 1, piece: 24, at: W3 },
    { kit: 'put', at: [wall(0, LOW, ROOF + 14, B + 4, W1, 8), wall(0, LOW, TOP + 4, C - 4, W2, 8), wall(WS + 20, FLOOR, TOP, C + 2, 20, 8), wall(-WS - 20, FLOOR, TOP, C + 2, 20, 8), wall(0, -106, -64, D + 2, 24, 7), wall(19, -66, -2, D + 2, 7, 7), wall(0, -4, TOP + 4, D + 2, 24, 7), wall(33, FLOOR, TOP + 4, D + 2, 10, 7), wall(-33, FLOOR, TOP + 4, D + 2, 10, 7)] },
    { kit: 'set', fit: 1, kind: 'ice', at: [...lid(-10, B, ROOF, W1), ...lid(B + 6, C - 10, LOW, W2),
      // the great hall
      ...pillar(32, 158, 4), ...pillar(-34, 236, 4, { flip: 1 }), ...pillar(36, 312, 4), ...pillar(-30, 384, 4, { flip: 1 }), one('ic_bridge', 0, -140, 200, 0, 1), one('ic_bridge', 0, -100, 346, 0, 1), ['ic_jaw_up', -10, 0.01, 296, 0, 1.2], ['ic_jaw_up', 34, 0.01, 420, 0, 1.1], ['ic_jaw_up', -52, 0.01, 440, 2, 1],
      ...[[1, 100, -210, 4], [-1, 128, -150, 3], [1, 214, -210, 3, 1.2], [-1, 300, -210, 4, 1.1], [1, 372, -150, 3], [-1, 448, -210, 4], [1, 446, -210, 2]].flatMap(rib), ...clad(B - 1, [-64, -21, 21, 64], [-58, 2]), ['ic_column', 66, 0.01, 262, 0, 1.3], ['ic_column', -66, 0.01, 330, 0, 1.5], ['ic_column', -64, 0.01, 176, 0, 1.2],
      // the curtains
      ...[[-1, 556, -210, 2], [1, 628, -210, 2], [-1, 702, -210, 2]].flatMap(rib),
      ...curtain(wide)(520, [[-1, 0], [-1, 1]]), ...curtain(wide)(592, [[1, 0], [1, 1]]), ...curtain(wide)(664, [[-1, 1], [1, 1], [1, 0]]), ...[-1, 1].flatMap(s => [0, 1].map(j => ['ic_tower_mid_' + 'ab'[j], s * 44, j * 75 + 0.01, 738, 1, [0.32, 1.27, 0.5], 1])),
      // the shaft
      one('ic_bridge', 0, 20, 960, 0, 0.44), one('ic_bridge', 0, -60, 870, 0, 0.44), ['ic_jaw_up', 20, 0.01, 1040, 0, 0.8], ['ic_jaw_up', -22, 0.01, 960, 0, 0.8],
      ...[[1, 836, -210, 3], [-1, 880, -150, 3], [1, 926, -90, 2], [-1, 966, -210, 4], [1, 1010, -210, 3], [-1, 1050, -90, 2]].flatMap(rib), ['ic_tower_mid_a', -6, up(-106, D - 1), D - 1, 1, [0.24, 0.7, 0.5], 1], ['ic_tower_mid_b', 19, up(-106, D - 4), D - 4, 1, [0.24, 1.72, 0.2], 1], ['ic_tower_mid_b', 0, up(-4, D - 4), D - 4, 1, [0.24, 1.12, 0.68], 1], ...[-32, 32].flatMap(x => [0, 1, 2, 3].map(j => ['ic_tower_mid_' + 'ab'[j % 2], x, 0.01 + j * 69, D - 4, 1, [0.24, 1.15, 0.28], 1])),
      // the crevasse
      ...[[1, 1136, -210, 4], [-1, 1172, -150, 3], [1, 1232, -210, 2], [-1, 1262, -210, 4], [1, 1316, -150, 3], [-1, 1360, -210, 2], [1, 1410, -210, 4]].flatMap(rib),
      ...stories('ic', 0, 1178, 3, { thick: 0.3, long: 1, bare: 1, hold: 9 }), ...stories('ic', 0, 1282, 2, { thick: 0.3, long: 0.8, bare: 1, hold: 9 }), one('ic_bridge', 0, 0, 1140, 0, 0.5), one('ic_bridge', 0, -90, 1236, 0, 0.5), one('ic_bridge', 0, -150, 1330, 0, 0.5), ['ic_jaw_up', -14, 0.01, 1386, 0, 1], ['ic_flake', 0, 0.01, 1440, 0, 0.9]] },
    { kit: 'wind', kept: 1, at: 806, to: 1062, path: [[790, 0, -140], [822, 0, -128], [870, 10, -96], [930, -12, -30], [985, 8, 40], [1030, 0, 84], [1062, 0, 96], [1090, 0, 98]], ringsAt: [812, 850, 892, 940, 986], low: [[0, -160, 806], [0, -184, 812], [0, -104, 806], [0, -80, 808], [24, -118, 814], [-24, -118, 814], [24, -150, 814], [-24, -150, 814], [24, -180, 818], [-24, -180, 818], [0, -170, 880], [0, -190, 930]] },
    { kit: 'hang', at: [cord(-12, 40, 78, ROOF), cord(8, -110, 206, ROOF), cord(-6, -140, 262, ROOF), cord(4, -130, 346, ROOF), cord(8, -140, 430, ROOF), cord(-10, -148, 474, ROOF), cord(28, -140, 508, LOW), cord(4, -150, 552, LOW), cord(-30, -142, 584, LOW), cord(-28, -150, 628, LOW), cord(-6, -152, 690, LOW), cord(28, -146, 728, LOW), cord(10, -150, 768, LOW),
      across(18, -40, 1150), across(-18, -100, 1200), across(18, -140, 1248), across(-16, -150, 1296), across(10, -154, 1346), across(-8, -152, 1396), across(8, -156, 1440), { x: 0, y: 56, z: 1484, on: 'pole' }] },
    { kit: 'spools', at: [[0, 60, 270], [30, 50, 520], [-30, 50, 592], [0, 150, 1210], [0, 60, 1360]] },
  ],
});
export const GLACIER = glacier(), GLACIER_WIDE = glacier(1); // the second for endless, where he comes in with any speed: the curtains stand further open
