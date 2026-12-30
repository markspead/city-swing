// Jungle 2, laid by hand, and clearly harder than Jungle 1: no temple and no stair, but one wood of trees 250 m high. He goes along its roots, is thrown up into its crowns, runs through them, and falls into a hole in the ground with rivers running into it from all sides and the tallest trees of all growing out of it.
//   0 to 66       a branch, 120 m up
//   66 to 220     down between the first two trunks: through a leaf with holes, or round it
//   220 to 480    among the roots: trunks that stand like walls, left, right, left, 28 m from each other, a hollow log with the speed-up in it, a root arching over, a red pot in the way
//   480 to 560    three rows of giant mushrooms, right across: they throw him 120 m up, into the crowns
//   560 to 850    the crowns: from tree to tree, over the leaves or under them, rope bridges between them, vines to slip through
//   850 to 1250   the hole: from the crowns 400 m down to its floor, left and right round the three trees that grow out of it, the tallest 250 m high. At the far side mushrooms again: the way out is a crack in the wall, 64 m over the floor
//   1250 to 1580  the crack: 90 m wide, walls 200 m high that go round to the left, a leaf, a giant that lies across half of it (under it, over it, or by on the left), a root
//   1620          the gate
// x is to the left, z ahead. Heights are from the ground of the wood; those of pieces are turned into heights from the guide line by up().
import { stories, wire, pole, ease, stepping } from './laying.mjs';
const BRANCH = 120, CROWNS = 110, HOLE = -260, CRACK = -196, IN = 850, OUT = 1250, END = 1620, LONG = 2240, FLOOR = HOLE - 30;
const guide = z => z < 66 ? BRANCH : z < 548 ? 0 : z < IN ? CROWNS : z < OUT ? HOLE : CRACK, H = Array.from({ length: LONG + 1 }, (_, z) => guide(z)), up = (y, z) => y - guide(Math.round(z)) || 0.01;
const BENDS = [[90, 330, -34], [560, 860, 30], [1280, 1490, 62]], WIDE = 86, GAP = 46; // how wide the hole is and how wide the crack, from the middle
const gap = z => GAP + Math.max(0, 16 - (z - OUT) * 0.24); // the crack is wider where it begins
const rim = z => WIDE - 26 * Math.max(0, 1 - Math.min(z - IN, OUT - z) / 50); // the hole is round at both ends
const shape = (x, z) => { const a = Math.abs(x); if (z < 66) return BRANCH; if (z < IN) return a > 70 ? Math.min(26, (a - 70) * 0.3) + 2 * Math.sin(x * 0.09 + z * 0.05) : 0; if (z < OUT) return a < rim(z) ? HOLE : 10; return a < gap(z) ? CRACK : a < gap(z) + 14 ? CRACK + 40 : 10; };
const trees = (x, z, n, o) => stories('ju', x, z, n, o).map(q => (q[2] = up(q[2], z), q)), one = (n, x, y, z, ...r) => [n, x, up(y, z), z, ...r];
// mushrooms: [x, the ground they stand on, z, size, how hard they throw]
const rows = (y, z, v) => [-52, -26, 0, 26, 52].map((x, i) => [x, y, z + (i % 2) * 8, 0.62, v]).concat([-39, -13, 13, 39].map((x, i) => [x, y, z + 28 + (i % 2) * 7, 0.72, v]), [-52, -26, 0, 26, 52].map((x, i) => [x, y, z + 58 + (i % 2) * 6, 0.66, v]));
const SHROOMS = [...rows(0, 470, 94), ...rows(HOLE, 1138, 97), ...[-60, -30, 0, 30, 60].map(x => [x, HOLE, 1224, 0.62, 97]), ...[-48, -24, 0, 24, 48].map((x, i) => [x, CRACK, 1263 + (i % 2) * 7, 0.62, 44]), ...[-36, -12, 12, 36].map((x, i) => [x, CRACK, 1293 + (i % 2) * 7, 0.6, 44]), ...[-36, -12, 12, 36].map((x, i) => [x, CRACK, 1326 + (i % 2) * 7, 0.55, 44])];
const SIDES = ['ju_side_a', 'ju_side_b'];
function dress(ground, r) {
  const P = [], put = (n, x, y, z, k = 1, t = 0, far) => P.push([n, x, y - ground(x, z), z, k, t, far]), PI = Math.PI;
  for (const [x, y, z, k] of SHROOMS) put('ju_shroom', x, y, z, k, x + z, 380);
  // the walls of the hole: rock that steps back a little with every storey, and a river over every second stretch of its edge
  for (const s of [1, -1]) for (let i = 0; i < 8; i++) { const z = IN + 28 + i * 50, w = rim(z); for (let j = 0; j < 3; j++) if (i % 2) put(SIDES[(i + j) % 2], s * (w + 4 + j * 3), HOLE + j * 92 - 4, z, 1.62, s * PI / 2, 700); if (!(i % 2)) { for (let j = 0; j < 5; j++) put('fall_sheet', s * (w + 1), HOLE - 14 + j * 60, z, 1.35, s * PI / 2, 700); put('fall_foam', s * (w - 6), HOLE, z, 1.5, s * PI / 2, 700); } }
  for (const s of [1, -1]) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) put(SIDES[(i + j) % 2], s * (GAP + 50 + i * 50), HOLE + j * 92 - 4, OUT + 10 + j * 3, 1.65, 0, 700); // its far wall, left and right of the crack
  for (const x of [-48, -16, 16, 48]) { put('fall_sheet', x, HOLE - 8, OUT - 5, 1.2, 0, 700); put('fall_lip', x, CRACK, OUT - 6, 1, 0, 700); put('fall_foam', x, HOLE, OUT - 14, 1.1, 0, 500); }
  // the crack
  for (const s of [1, -1]) { let i = 0; for (let z = OUT + 26; z < LONG - 40; i++) { for (let j = 0; j < 2; j++) put(SIDES[(i + j) % 2], s * (gap(z) + 15 + j * 5), CRACK - 2 + j * 102, z, 1.8, s * PI / 2, 620); z += stepping(BENDS, s * GAP, 52)(z); } }
  // the wood goes on to both sides, tree behind tree
  for (let i = 0; i < 36; i++) { const s = i % 2 ? 1 : -1, z = 16 + i * 38 + r() * 18, k = 1.15 + (i % 4) * 0.28, x = s * ((z > IN - 40 ? 130 : 112) + 20 * k + (i % 3) * 52 + r() * 20), n = 1 + (i % 3 === 1 ? 1 : 0); for (let j = 0; j <= n + 1; j++) put(j === 0 ? 'ju_tree_foot' : j === n + 1 ? 'ju_tree_top' : 'ju_tree_mid_a', x, j * 60 * k - 4, z, k, (j % 2) * PI + (i % 5), 640); }
  for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1, z = IN + 20 + i * 62, x = s * (WIDE + 44 + (i % 3) * 40 + r() * 20); put(i % 3 ? 'ju_giant' : 'ju_young', x, 8, z, 1.5 + r() * 0.9, r() * 6, 800); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? -1 : 1, z = 60 + (i >> 1) * 170; put('ju_mound', s * (330 + 20 * Math.sin(i * 2.1)), 0, z, 2, s * 1.57, 900); }
  // green on the ground
  const green = [['ju_fern', 5, 6], ['ju_young', 2, 9], ['ju_fern', 4, 5], ['ju_stump', 1, 1], ['ju_round', 1, 2], ['ju_fern', 6, 7]];
  for (let i = 0; i < 80; i++) { const z = 74 + r() * 1700, s = i % 2 ? 1 : -1; if (z > IN - 14 && z < OUT + 14) continue; const x = s * (z > OUT ? 18 + r() * 22 : 26 + r() * 74), [n, m, w] = green[Math.floor(r() * green.length)]; for (let k = 0; k < m; k++) { const X = x + (r() - 0.5) * 2 * w, Z = z + (r() - 0.5) * 2 * w; if (Math.abs(Z - 66) < 8 || Math.abs(Z - IN) < 8 || Math.abs(Z - OUT) < 8 || Z > OUT && Math.abs(X) > GAP - 4) continue; P.push([n, X, -0.1, Z, n === 'ju_fern' ? 1.4 + r() * 1.2 : 0.8 + r() * 0.6, r() * 6.28]); } }
  return P;
}
const rockBox = (x, z, hx, hz, y0, y1, open = 0) => ({ x, z, y: (y0 + y1) / 2, hx, hz, hy: (y1 - y0) / 2, open, kind: 'rock', own: 1 });
const w = (x, y, z, W = 60) => wire(x, up(y, z), z, [W, up(y + 12, z)], [-W, up(y + 12, z)]);
export const CANOPY = {
  area: 'jungle', art: 'treetops', past: 'river', name: 'Canopy', long: LONG, wide: 128, sets: ['jungt', 'junglewalls', 'waterfall'], bends: BENDS, height: H, exit: CRACK, land: { shape, floor: FLOOR }, dress, start: [0, 42, 34], goal: [0, END], skill: 'bounce',
  rush: [21, 21, 380],
  pieces: [
    // a trunk that reaches over the middle of the crack from the left: whoever only holds Grab and never steers doesn't get past it
    { kit: 'set', fit: 1, at: [['ju_tree_foot', 26, 0.01, 1320, 1, [0.35, 1, 1], 3]] },
    { kit: 'put', at: [ // the rock round the hole and of the crack
      ...[1, -1].flatMap(s => [rockBox(s * (WIDE + 40), (IN + OUT) / 2, 38, (OUT - IN) / 2, HOLE - 20, 8, 1), ...Array.from({ length: 24 }, (_, i) => rockBox(s * (gap(OUT + 14 + i * 22) + 1 + 20), OUT + 14 + i * 22, 20, 15, CRACK - 20, 8, 1)), rockBox(s * (GAP + 56), OUT + 14, 40, 16, HOLE, 8)]),
      { ...rockBox(0, OUT + 14, GAP + 16, 20, HOLE - 20, CRACK, 1), roof: 1, cliff: 1 },
      { x: -22, y: CRACK + 61, z: 1444, hx: 33, hy: 20, hz: 18, kind: 'rock', own: 1 }, // the fallen giant is not hollow all the way
      ...SHROOMS.map(([x, y, z, k, v]) => ({ x, y: y + 13 * k, z, hx: 19 * k, hy: 12.7 * k, hz: 19 * k, kind: 'bouncy', boing: v, own: 1 }))] },
    { kit: 'set', fit: 1, at: [
      // down, and among the roots
      ...trees(46, 128, 2, { hold: 0, crest: 1 }), ...trees(-48, 142, 2, { hold: 0, crest: 1, flip: 1 }), one('ju_leaf', 0, 0, 186, 0, 1.15),
      ...trees(28, 268, 2, { hold: 0, crest: 1, thick: 0.8, long: 1.1 }), ...trees(-34, 331, 2, { hold: 0, crest: 1, thick: 0.8, long: 1.1, flip: 1 }), ...trees(60, 424, 2, { hold: 0, crest: 1 }), one('ju_pot', -24, 0, 262, 0, 1.2), one('ju_hollow', 21, 5, 372, 0, 1.05), one('ju_root', -2, 0, 420, 0, 1.55), one('ju_curtain', 0, 26, 312, 0, 0.9), one('ju_bamboo', -42, 0, 442, 0, 1),
      ...trees(-74, 246, 2, { hold: 0, crest: 1 }), ...trees(78, 350, 2, { hold: 0, crest: 1, flip: 1 }), ...trees(-76, 436, 2, { hold: 0, crest: 1 }),
      // the crowns
      ...trees(-42, 604, 2, { crest: 1, hold: 3 }), ...trees(48, 668, 2, { crest: 1, hold: 3, flip: 1 }), ...trees(-10, 742, 2, { crest: 1, hold: 3, flip: 1 }), ...trees(48, 816, 2, { crest: 1, hold: 3 }),
      one('ju_ropebridge', 0, 118, 636, 0, 1.7), one('ju_curtain', 2, 124, 712, 0, 1.1), one('ju_ropebridge', 0, 150, 774, 0, 1.6), one('ju_curtain', -2, 96, 834, 0, 1.2),
      // the hole: a root arches over its mouth
      ['ju_root', 0, 280, 898, 0, [2.4, 2.2, 1.6]], ...trees(-34, 960, 3, { bare: 1, crest: 1, thick: 1.15, long: 1.15 }).map(q => [q[0], q[1], q[2] + HOLE, ...q.slice(3)]), ...trees(34, 1056, 3, { bare: 1, crest: 1, thick: 1.15, long: 1.15, flip: 1 }).map(q => [q[0], q[1], q[2] + HOLE, ...q.slice(3)]), ...trees(-36, 1158, 2, { bare: 1, crest: 1, thick: 0.9, long: 1 }).map(q => [q[0], q[1], q[2] + HOLE, ...q.slice(3)]), one('ju_leaf', 36, HOLE + 60, 980, 0, 1.15), one('ju_curtain', -22, HOLE + 40, 1100, 0, 1.3), one('ju_curtain', 0, CRACK + 6, OUT + 16, 0, 1.3),
      // the crack
      one('ju_leaf', -20, CRACK, 1366, 0, 0.95), one('ju_hollow', -20, CRACK + 38, 1444, 1, [1.3, 1.4, 1.15]), one('ju_root', 0, CRACK, 1500, 0, 1), one('ju_bamboo', 22, CRACK, 1512, 0, 1) ] },
    { kit: 'pins', at: [ pole(-10, 46, 72), w(4, 56, 210), w(-6, 54, 244), w(8, 56, 300), w(18, 50, 348), w(6, 56, 398), w(-6, 54, 440), w(4, 56, 486),
      w(-10, 168, 566), w(12, 164, 622), w(-8, 172, 664), w(8, 160, 716), w(-8, 168, 764), w(10, 160, 806), w(-6, 162, 846),
      w(-24, HOLE + 60, 980, 100), w(40, HOLE + 58, 1060, 100), w(-20, HOLE + 50, 1112, 100), w(12, HOLE + 66, 1170, 100), w(0, HOLE + 122, 1226, 80), w(-8, CRACK + 52, 1286, 48), w(8, CRACK + 50, 1330, 48), w(10, CRACK + 52, 1376, 48), w(24, CRACK + 60, 1414, 48), w(-4, CRACK + 52, 1482, 48), w(6, CRACK + 50, 1536, 48), w(0, CRACK + 48, 1584, 48) ] },
    { kit: 'spools', at: [[-10, 26, 230], [21, 21, 344], [0, 30, 700], [-6, 34, 800], [-40, 100, 1010], [0, 150, 1200], [0, 24, 1400], [14, 26, 1500]] },
  ],
};
