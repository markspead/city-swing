// The test map for riding rails, in Settings. A straight street between tall houses that comes again and again.
//   58 to 306     one rail right under the start, to learn it: it ends in a ramp
//   450 to 1020   two rails side by side, 15 m apart: each has gaps, and blocks stand on them. Jump, or hop over to the other one
//   1100 to 1300  up onto a terrace 100 m high: a rail on the left, the same way in the wind on the right
//   1370 to 2110  down again on one long fast rail that swings from side to side, with a second one beside parts of it, and things in the way: lean, hop or jump
import { stories, wire, pole } from './laying.mjs';
const STEP = 1300, END = 1450, HIGH = 100, LONG = 2320, H = Array.from({ length: LONG + 1 }, (_, z) => z >= STEP && z < END ? HIGH : 0), up = (y, z) => y - H[Math.round(z)] || 0.01;
// a rail: [z, x, y] with the height counted from the street
const LEARN = [[58, 0, 62], [120, 0, 46], [200, 0, 16], [262, 0, 12], [306, 0, 27]];
const LEFT = [[[450, 7.5, 26], [530, 7.5, 20], [610, 7.5, 15], [680, 7.5, 18]], [[740, 7.5, 18], [820, 7.5, 13], [880, 7.5, 18]], [[936, 7.5, 18], [1020, 7.5, 27]]], RIGHT = [[[500, -7.5, 22], [600, -7.5, 15], [770, -7.5, 18]], [[826, -7.5, 18], [910, -7.5, 14], [990, -7.5, 26]]];
const CLIMB = [[1086, 14, 20], [1150, 14, 34], [1220, 14, 76], [1286, 14, 111], [1326, 14, 120]];
const FAST = [[1372, 2, 118], [1440, 0, 114], [1500, 5, 99], [1560, 14, 70], [1630, -16, 44], [1720, -16, 34], [1810, 16, 32], [1900, 16, 26], [1990, 0, 24], [2110, 0, 30]], SIDE = [[[1600, 2, 58], [1660, 0, 42], [1740, 2, 36]], [[1826, 0, 34], [1900, 0, 28], [1960, -14, 26]]];
const RAILS = [LEARN, ...LEFT, ...RIGHT, CLIMB, FAST, ...SIDE];
// drawn as a thick yellow straw with a red end where one jumps, on thin posts
const at = (L, z) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < z) i++; const a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(L.length - 1, i + 2)], l = c[0] - b[0], t = (z - b[0]) / l; return [1, 2].map(k => { const m = (c[k] - a[k]) / Math.max(1, c[0] - a[0]) * l, n = (d[k] - b[k]) / Math.max(1, d[0] - b[0]) * l; return (2 * t ** 3 - 3 * t * t + 1) * b[k] + (t ** 3 - 2 * t * t + t) * m + (3 * t * t - 2 * t ** 3) * c[k] + (t ** 3 - t * t) * n; }); };
export const drawn = (rails, h) => rails.flatMap(L => { const out = [], from = L[0][0], to = L[L.length - 1][0], red = to - 24, n = Math.ceil((red - from) / 13), cuts = Array.from({ length: n + 1 }, (_, i) => from + (red - from) * i / n).concat(to); for (let i = 0; i + 1 < cuts.length; i++) { const [z, w] = [cuts[i], cuts[i + 1]], g = h[Math.round((z + w) / 2)], a = at(L, z), b = at(L, w); out.push({ a: [a[0], a[1] - g - 0.42, z], b: [b[0], b[1] - g - 0.42, w], r: 0.42, col: i === cuts.length - 2 ? '#d8362a' : '#f4b62c' }); }
  for (let z = from + 8; z < to; z += 52) { const [x, y] = at(L, z), g = h[Math.round(z)]; if (y - g > 4) out.push({ a: [x, -0.5, z], b: [x, y - g - 0.6, z + 0.02], r: 0.34, col: '#8a5a34' }); } return out; });
const block = (L, z, dx = 0) => { const [x, y] = at(L, z); return { x: x + dx, y: up(y + 2.6, z), z, hx: 1.9, hy: 2.4, hz: 1.5, open: 0, kind: 'block', tone: 2 }; };
const houses = [...Array(18)].flatMap((_, i) => { const z = 60 + i * 124, tall = [2, 3, 1, 3][i % 4]; return z > LONG - 40 ? [] : [...stories('ct', 78, z, tall, { crest: 1, hold: 2 }), ...stories('ct', -78, z + 40, [3, 1, 2, 2][i % 4], { crest: 1, hold: 2, flip: 1 })]; }).filter(q => Math.abs(q[3] - STEP) > 30 && Math.abs(q[3] - END) > 30);
export const RAILMAP = {
  area: 'city', like: 'plunge', name: 'Rails', long: LONG, wide: 128, sets: ['ctall'], height: H, exit: 0, land: { shape: (x, z) => z >= STEP && z < END ? HIGH : 0, floor: -20 }, start: [0, 84, 40], skill: 'dash', goal: null, rails: RAILS, ropes: drawn(RAILS, H),
  pieces: [
    { kit: 'put', at: [ block(LEFT[0], 545), block(RIGHT[0], 620), block(LEFT[1], 806, -1.9), block(RIGHT[1], 900, 1.9), block(FAST, 1570, 1.9), block(FAST, 1680), block(FAST, 1760, -1.9), block(FAST, 1865), block(FAST, 1950, -1.9), block(FAST, 2025, 1.9), block(SIDE[0], 1710, 1.9),
      { x: 0, y: 51, z: STEP + 24, hx: 128, hy: 50, hz: 41, roof: 1, cliff: 1, open: 0, kind: 'rock', own: 1 } ] },
    { kit: 'set', at: houses },
    { kit: 'wind', kept: 1, at: 1112, to: 1316, path: [[1098, -22, 26], [1130, -22, 34], [1180, -22, 60], [1240, -22, 92], [1285, -20, 110], [1316, -16, 113]], ringsAt: [1112, 1156, 1200, 1244] },
    { kit: 'pins', at: [ ...[[-10, 66, 372], [6, 72, 416], [-10, 62, 1040], [14, 60, 1066]].map(([x, y, z]) => pole(x, y, z)), ...[[-12, 64, 640], [14, 66, 720], [-14, 66, 812], [12, 66, 910], [-4, 64, 990], [-4, 60, 1150], [14, 150, 1350], [-20, 96, 1510], [24, 74, 1630], [-24, 70, 1760], [26, 64, 1860], [-20, 62, 1970], [12, 62, 2160], [-12, 60, 2210], [10, 60, 2270]].map(([x, y, z]) => wire(x, up(y, z), z, [64, up(y + 8, z)], [-64, up(y + 8, z)])) ] },
    { kit: 'spools', at: [[0, 32, 240], [7.5, 34, 712], [-7.5, 33, 800], [14, 72, 1200], [0, 30, 2025]] } ],
};
