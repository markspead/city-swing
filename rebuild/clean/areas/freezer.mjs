// Ice caves 1, laid by hand: no sky from the mouth of the cave to the way out. Down through the icebox of the mountain, and at the end the ceiling comes down behind him while he races for the daylight.
//   0 to 110      a shelf of snow, and the mouth in the ice
//   110 to 420    the front hall: teeth from below and above with 30 m between them, a paper snowflake with six ways through, two slabs that lean on each other. The crack between them is tight; beside it a block of ice cubes shuts the straight way: smash it or go round over the top
//   420 to 700    the deep hall: the floor breaks away, 90 m down. Everything is 175 m high here: a tower of crystals in the middle, frozen falls on the right, and the only way on is at the bottom of the wall ahead. Sweets show the way down
//   700 to 850    the throat: 70 m wide and 60 m high, a tooth from the left, one from the right, and an ice lolly in the short way
//   850 to 1378   the last hall, 128 m high: it shakes. The ceiling gives way behind him and catches up over his head; three pieces come down early, right on the way, and there is always a side that stays open. A flake and a crack stand in between
//   1378 to 1500  out through the hole into the light
// x is to the left, z ahead, heights are from the floor under him.
const DEEP = -90, A = 110, B = 420, C = 700, D = 850, ROWS = 12, E = D + ROWS * 44, LONG = 1640, ROOF = 84, TALL = 136; // how high the last hall is, the level's own and endless's
const HIGH = 128;
const H = Array.from({ length: LONG + 1 }, (_, z) => z < B + 1 ? 0 : DEEP);
const shape = LAST => (x, z) => { const a = Math.abs(x), y = z < B + 2 ? 0 : DEEP; if (z < A - 6) return Math.max(0, a - 60) * 0.55; if (z > E + 16) return y + Math.max(0, a - 70) * 0.5; return a > 98 ? (z < B + 2 ? ROOF + 12 : z < C ? TALL + 12 : z < D ? DEEP + ROOF + 12 : DEEP + LAST + 12) : y; };
// a ceiling that stays where it is: rows a little closer than the tiles are long, every other one higher, so no sky shows between them
const lid = (from, to, y) => { const L = []; for (let z = from + 20, i = 0; z < to + 16; z += 40, i++) for (const x of [-88, -44, 0, 44, 88]) L.push(['ic_roof', x + (i % 2 ? 7 : -7), y + 9 + (i % 2) * 2.2, z, i % 2 * 2, 1]); return L; };
const wall = (x, y0, y1, z, hx, hz) => ({ x, y: (y0 + y1) / 2, z, hx, hy: (y1 - y0) / 2, hz, open: 1, kind: 'cave', tone: 1 });
const tower = (x, z, n, first = 0) => Array.from({ length: n + 2 }, (_, i) => [i === 0 ? 'ic_tower_foot' : i === n + 1 ? 'ic_tower_top' : i % 2 ? 'ic_tower_mid_a' : 'ic_tower_mid_b', x, i * 60 + 0.01, z, (first + (i >> 1)) % 2 * 2, 1]);
const cord = (x, y, z, up) => ({ x, y, z, on: 'wire', wire: [[-96, up + 6], [x, up], [x, y]], up: y });
const teeth = []; for (const [x, y, z] of [[22, 50, 868], [-26, 54, 888], [30, 48, 930], [-14, 52, 958], [-46, 50, 990], [18, 54, 1012], [44, 50, 1046], [-24, 48, 1066], [4, 52, 1100], [-40, 54, 1134], [34, 50, 1150], [-8, 48, 1188], [40, 54, 1222], [-32, 50, 1244], [14, 52, 1278], [-16, 50, 1318], [30, 54, 1340], [0, 50, 1364]]) teeth.push([x, y, z]);
const cave = (LAST, race) => ({
  area: 'ice', like: 'halls', then: [[A, 'icecave'], [E, 'ice']], name: 'The Freezer', long: LONG, sets: ['icet'], height: H, exit: DEEP, land: { shape: shape(LAST), floor: DEEP }, start: [0, 42, 34], goal: [0, E + 110], skill: 'dash',
  cavein: { floor: DEEP, from: D, to: E, top: LAST + 9, spots: [], hole: 0, race: { from: D + 34, least: 36, ...race } },
  rush: [0, 24, 770],
  pieces: [
    { kit: 'walls', from: A, to: B, h: ROOF + 9.5, thick: 12, kind: 'cave', tall: 1, piece: 44 }, { kit: 'walls', from: B, to: C, h: TALL - DEEP + 9.5, thick: 12, kind: 'cave', tall: 1, piece: 40 }, { kit: 'walls', from: C, to: E, h: LAST + 9.5, thick: 12, kind: 'cave', tall: 1, piece: 44 },
    { kit: 'put', at: [wall(66, DEEP - 10, DEEP + 74, C + 75, 31, 76), wall(-66, DEEP - 10, DEEP + 74, C + 75, 31, 76), wall(0, DEEP + 62, TALL + 12, C + 12, 100, 12), wall(0, DEEP + 62, DEEP + LAST + 14, D - 8, 100, 7)] },
    { kit: 'ceiling', from: D, rows: ROWS, h: LAST, spots: [], hole: 0 },
    { kit: 'set', fit: 1, kind: 'ice', at: [...lid(A + 4, B, ROOF), ...lid(B + 4, C, TALL - DEEP), ...lid(C + 4, D - 8, 60),
      ['ic_out', 0, 0.01, A, 0, [1, 1.2, 1]], ['ic_jaw_up', 16, 0.01, 186, 0, 0.9], ['ic_jaw_down', -20, ROOF + 2, 196, 0, 1], ['ic_flake', 0, 0.01, 262, 0, 0.92], ['ic_slabs', 28, 0.01, 350, 0, 0.9], ['ic_cubes', -30, 14, 350, 0, 1.35], ['ic_jaw_down', -52, ROOF + 2, 392, 2, 1],
      ...[-66, -22, 22, 66].flatMap(x => [[x, 28], [x, 74], [x, 120]]).map(([x, y]) => ['ic_falls', x, y, C - 6, 0, 1, 1]),
      ...tower(33, 462, 2, 1).map((q, i) => i ? [...q, 1] : q), ...tower(-50, 500, 2).map((q, i) => i ? [...q, 1] : q), ['ic_jaw_down', 36, ROOF + 2, 400, 0, 0.8],
      ...tower(2, 574, 1).map((q, i) => i ? [...q, 1] : q), ['ic_falls', -62, 74, 530, 0, 1], ['ic_column', 53, 0.01, 468, 0, 1.4], ['ic_jaw_up', -44, 0.01, 610, 0, 1.4], ['ic_jaw_up', 58, 0.01, 655, 2, 1.1],
      ['ic_jaw_up', 29, 0.01, 738, 0, 0.8], ['ic_jaw_down', -18, 62, 800, 0, 0.95], ['ic_lolly', -14, 0.01, 744, 0, 0.8],
      ['ic_flake', -4, 0.01, 1040, 0, 0.92], ['ic_jaw_up', -36, 0.01, 1130, 0, 1], ['ic_slabs', 6, 0.01, 1180, 0, 1], ['ic_out', 0, 0.01, E + 16, 0, [1.9, 1.35, 1.2]]] },
    { kit: 'teeth', from: D, h: LAST, at: teeth },
    { kit: 'hang', at: [cord(-16, 50, 128, ROOF - 2), cord(18, 52, 166, ROOF - 2), cord(-8, 50, 226, ROOF - 2), cord(20, 52, 300, ROOF - 2), cord(-26, 52, 326, ROOF - 2), cord(4, 52, 398, ROOF - 2),
      cord(-30, 62, 536, 220), cord(38, 60, 556, 220), cord(-20, 54, 598, 220), cord(22, 52, 622, 220), cord(-4, 48, 664, 220), cord(-10, 46, 722, 58), cord(8, 46, 768, 58), cord(-6, 46, 826, 58),
      ...[[-16, 46, E + 40], [18, 48, E + 76]].map(([x, y, z]) => ({ x, y, z, on: 'pole' }))] },
    { kit: 'spools', at: [[0, 30, 196], [-30, 34, 372], [0, 106, 462], [0, 78, 496], [-24, 52, 528], [-14, 22, 756], [20, 26, 960], [-20, 26, 1210], [0, 30, E + 30]] },
  ],
});
// The ceiling of the last hall is out of reach unless he flies high: down where it's quick, he goes from tooth to tooth
export const FREEZER = cave(HIGH, { ahead: -0.4, sides: 3.4, drops: [[8, 2, 5], [10, 1, 5]] });
export const FREEZER_LOW = cave(ROOF, { ahead: 0.1, sides: 2.6, drops: [[7, 1, 3.4], [9, 2, 3.4], [11, 1, 3.4]] }); // endless comes in with any speed and height, and is harder anyway
