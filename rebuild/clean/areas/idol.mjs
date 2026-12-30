// Jungle 1, laid by hand. He falls into the jungle, is thrown back up out of it by mushrooms, and falls again, twice as far, down a cliff with a temple at its foot: in through the door, through the halls where stone faces slam, and out the other side.
//   0 to 66       the edge: off the first rope, the river falls away under him
//   66 to 210     the drop, 80 m, between two giant trees with a curtain of vines hung between them: over the bar, or down through the gaps
//   210 to 460    a giant leaf across the river with holes in it, a root arching over it, then a hollow log on the left with the speed-up inside. On the right a red pot shuts the way: over it, or through it
//   450 to 530    three rows of mushrooms right across the way, at the foot of a fall 28 m high: the mushrooms are the way up
//   530 to 760    along the river between two giant trees, from rope to rope, to the second fall with its own mushrooms
//   760 to 940    along the top, in the crowns: a red fence between two trees, over it or through it
//   940 to 1236   the edge again: 166 m down between trees as high as the cliff: through the vines that hang between their crowns or over them, then through a giant leaf or past it, and behind it the temple, cut into a wall of rock
//   1236 to 1600  in through the door and eleven halls. Stones with faces slam from the left, from the right and from above, all on one clock: slow to open, quick to shut, and there is always a side that stays open
//   1600 to 1700  out into the light and through the gate
// x is to the left, z ahead, heights are from the river at the foot of the first drop.
const RIM = 80, STAIR = [[530, 28], [735, 42], [780, 56]], FIRST = STAIR[0][0], EDGE = 940, DOWN = -110, DOOR = 1236, HALLS = 11, HALL0 = DOOR + 30, OUT = HALL0 + HALLS * 32 - 16, LONG = 1800, CLIFF = DOWN + 300;
const floor = z => z < 66 ? RIM : z < FIRST ? 0 : z < STAIR[1][0] ? STAIR[0][1] : z < STAIR[2][0] ? STAIR[1][1] : z < EDGE ? STAIR[2][1] : DOWN;
const H = Array.from({ length: LONG + 1 }, (_, z) => floor(z));
// the banks rise to both sides: the way is a valley, and at the edges of what he sees stands forest
const shape = (x, z) => { const a = Math.abs(x), y = floor(z), w = z < 66 ? 90 : z > DOOR - 8 && z < OUT ? 38 : 62; const e = Math.max(0, a - w); return y + Math.min(z > EDGE ? 120 : 46, e * 0.45 + e * e * 0.006) + (a > w + 6 ? 3 * Math.sin(x * 0.09 + z * 0.05) : 0); };
const trunk = (x, z, n, y0, first = 0, bare = 0) => Array.from({ length: n + 2 }, (_, i) => [i === 0 ? 'ju_tree_foot' : i === n + 1 ? 'ju_tree_top' : i % 2 ? 'ju_tree_mid_a' : 'ju_tree_mid_b', x, y0 + i * 60 + 0.01, z, (first + (i >> 1)) % 2 * 2, 1, ...(bare ? [bare] : [])]);
const SIDES = ['ju_side_a', 'ju_side_b'], shroom = (x, z, k) => ['ju_shroom', x, 0.01, z, 0, k];
const press = (z, x0, x1, y0, y1, shift, k = 1.25) => ({ z, hx: 9 * k, hy: 11 * k, hz: 5 * k, x: x0, y: y0, kind: 'press', own: 1, mover: { kind: 'press', x: [x0, x1], y: [y0, y1], period: 2.6, shift, k } });
const hall = i => HALL0 + i * 32, wire = (x, y, z, w = 58) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[w, y + 9], [x, y + 1], [-w, y + 9]] });
// two rows of mushrooms right across the way, close together: whoever comes down here lands on one
const field = z => [-46, -23, 0, 23, 46].map((x, i) => shroom(x, z + (i % 2) * 7, 0.5)).concat([-34, -11, 12, 35].map((x, i) => shroom(x, z + 25 + (i % 2) * 6, 0.62)));
const FEET = [[52, 128], [-52, 128], [64, 286], [-62, 270], [70, 640], [-72, 580], [52, 866], [-52, 872], [66, 1010], [-68, 1040], [64, OUT + 44], [-64, OUT + 66]]; // where the giant trees stand
function dress(ground, r) {
  const P = [], put = (n, x, y, z, k = 1, t = 0, far) => P.push([n, x, y - ground(x, z), z, k, t, far]);
  // the river falls over every step of the stair
  for (const [z, y] of STAIR) { for (const x of [-17, 17]) { put('fall_sheet', x, y - 60, z - 8, 1, 0); put('fall_lip', x, y, z - 8, 1, 0); } for (const x of [-114, -82, -50, 50, 82, 114]) put(SIDES[(z + x) / 2 % 2 ? 0 : 1], x, y - 58, z - 6, 1, 0); } // as wide as the river, and rock on both sides of it
  // the wall the temple is cut into, high over its top
  // big faces of rock, no two alike beside each other, that step back as they rise, with forest on the ledges and a fall to each side of it
  { const W = [0, 1, 2, 1], top = [1.7, 2.1, 1.85, 2.3, 1.6, 2]; for (let j = 0; j < 4; j++) for (let i = 0; i < 6 + j % 2; i++) { const k = top[(i * 5 + j * 3) % 6], x = (i - 2.5 - (j % 2) / 2) * 60 + 7 * Math.sin(i * 3.7 + j * 2.1); if (!j && Math.abs(x) < 78) continue; put(SIDES[(i + W[j]) % 2], x, DOWN + j * 62 - 8 + 9 * Math.sin(i * 2.3 + j), DOOR + 42 + j * 15 + 5 * Math.sin(i * 1.9 + j * 4), k, 0); }
    for (let i = 0; i < 15; i++) { const j = 1 + i % 3, x = -170 + i * 24.6 + 6 * Math.sin(i * 5); put(i % 4 === 1 ? 'ju_giant' : i % 2 ? 'ju_young' : 'ju_fern', x, DOWN + j * 62 + 26 + 9 * Math.sin(i), DOOR + 30 + j * 13, i % 2 ? 1.7 : 3, i * 1.3); }
    for (const s of [1, -1]) for (let j = 0; j < 4; j++) put('fall_sheet', s * (104 - j * 2), DOWN + j * 60 - 4, DOOR + 27 + j * 14, 1, 0); }
  // green
  const green = [['ju_fern', 5, 6], ['ju_young', 2, 9], ['ju_fern', 4, 5], ['ju_stump', 1, 1], ['ju_fern', 6, 7]];
  for (let i = 0; i < 74; i++) { const z = 10 + r() * (LONG - 200), s = i % 2 ? 1 : -1; if (z > DOOR - 20 && z < OUT + 10) continue; const x = s * (30 + r() * 60), [n, m, w] = green[Math.floor(r() * green.length)]; for (let k = 0; k < m; k++) { const X = x + (r() - 0.5) * 2 * w, Z = z + (r() - 0.5) * 2 * w; if (Math.abs(floor(Z - 5) - floor(Z + 5)) > 1) continue; put(n, X, ground(X, Z) - 0.1, Z, 0.8 + r() * 0.6, r() * 6.28); } }
  for (const [x, z] of FEET) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + 0.3 + r() * 0.3, X = x + 33 * Math.sin(a), Z = z + 45 * Math.cos(a); if (Math.abs(X) > (i % 3 ? 36 : 50)) put(i % 3 ? 'ju_fern' : 'ju_round', X, ground(X, Z) - 0.3, Z, i % 3 ? 2.6 + r() : 1.2, r() * 6.28); } // ferns between the roots of the giant trees
  for (let i = 0; i < 44; i++) { const z = 20 + i * 38, s = i % 2 ? 1 : -1; if (z > DOOR - 40 && z < OUT) continue; const x = s * (104 + r() * 70); put(i % 3 ? 'ju_giant' : 'ju_young', x, ground(x, z) - 1, z, 1.1 + r() * 0.8, r() * 6.28); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? -1 : 1, z = 60 + (i >> 1) * 140; put('ju_mound', s * (236 + 14 * Math.sin(i * 2.1)), ground(s * 236, Math.min(LONG, z)) - 12, z, 1.5, s * 1.57); }
  return P;
}
export const IDOL = {
  area: 'jungle', art: 'falls', like: 'river', past: 'river', name: 'The Idol', long: LONG, wide: 128, sets: ['jungt', 'junglewalls', 'waterfall'], height: H, exit: DOWN, land: { shape, sunk: 2.5, floor: DOWN - 30 }, dress, start: [0, 42, 34], goal: [0, OUT + 100], skill: 'dash',
  rush: [24, 21, 420],
  pieces: [
    // a tree in the middle of the river, left or right of it: whoever only holds Grab and never steers doesn't get past
    { kit: 'set', fit: 1, at: [['ju_tree_foot', 10, 0.01, 640, 0, [1.2, 1, 0.7], 3], ['ju_tree_top', 10, 60.01, 640, 0, [1.2, 1, 0.7], 3]] },
    { kit: 'put', at: STAIR.map(([z, y]) => ({ x: 0, z: (z - 7 + EDGE) / 2, y: y - 30, hx: 128, hy: 30, hz: (EDGE - z + 7) / 2, open: 1, roof: 1, cliff: 1, kind: 'rock', own: 1 })) }, // the steps
    { kit: 'put', at: [ // the rock over and beside the temple: nobody flies over it or round it
      { x: 0, z: (DOOR + 26 + OUT) / 2, y: (DOWN + 64 + CLIFF) / 2, hx: 128, hy: (CLIFF - DOWN - 64) / 2, hz: (OUT - DOOR - 26) / 2, open: 0, kind: 'rock', own: 1 }, ...[-1, 1].map(s => ({ x: s * 84, z: (DOOR + 26 + OUT) / 2, y: DOWN + 40, hx: 44, hy: 60, hz: (OUT - DOOR - 26) / 2, kind: 'rock', own: 1 })),
      press(hall(2), 34, 8, DOWN + 24, DOWN + 24, 0), press(hall(4), 2, 2, DOWN + 66, DOWN + 17, 0.35), press(hall(6), -34, -8, DOWN + 26, DOWN + 26, 0.1), press(hall(8), 34, 9, DOWN + 20, DOWN + 20, 0.6), press(hall(9), -34, -9, DOWN + 34, DOWN + 34, 0.1)] },
    { kit: 'set', fit: 1, at: [
      ...trunk(52, 128, 2, 0, 0, 1), ...trunk(-52, 128, 2, 0, 1, 1), ['ju_curtain', 0, 34, 118, 0, 1],
      ['ju_leaf', 2, 0.01, 212, 0, 1], ['ju_curtain', 0, 52, 278, 0, 1.2], ['ju_root', -6, 0.01, 330, 0, 1], shroom(1, 392, 0.5), shroom(1, 418, 0.5), ['ju_hollow', 24, 5, 412, 0, 1], ['ju_pot', -22, 0.01, 410, 0, 1.1],
      ...field(486), ...field(432), ...field(690),
      ...trunk(64, 286, 2, 0, 1, 1), ...trunk(-62, 270, 2, 0, 0, 1), ...trunk(70, 640, 3, 0), ...trunk(-72, 580, 3, 0, 1),
      ...trunk(52, 866, 0, 0), ...trunk(-52, 872, 0, 0, 1), ['ju_bamboo', 0, 0.01, 868, 0, 1.1],
      ...trunk(66, 1010, 1, 0, 0, 1), ...trunk(-68, 1040, 1, 0, 1, 1), ['ju_curtain', 10, 106, 1030, 0, 1.4], ['ju_leaf', 20, 0.01, 1130, 2, 1.3],
      ['ju_bigtemple', 0, 0.01, DOOR, 0, 1], ...Array.from({ length: HALLS }, (_, i) => ['ju_hall', 0, 0.01, hall(i), 0, 1]),
      ['ju_bamboo', -12, 0.01, hall(5), 0, 0.58], ['ju_pot', -7, 0.01, hall(7) + 6, 0, 0.7], ['ju_break', 8, 0.01, hall(10), 0, 0.8], ...trunk(64, OUT + 44, 2, 0, 0, 1), ...trunk(-64, OUT + 66, 2, 0, 1, 1)] },
    { kit: 'pins', at: [ wire(0, 52, 176), wire(14, 50, 212), wire(-10, 52, 268), wire(8, 62, 308), wire(-4, 56, 350), wire(-14, 54, 392), wire(4, 60, 430), wire(-6, 84, 506), wire(8, 52, 574), wire(-8, 52, 622), wire(4, 60, 664), wire(-4, 76, 722), wire(-2, 54, 806), wire(-6, 52, 852), wire(6, 48, 906), wire(20, 46, 1108), wire(-22, 46, 1150), wire(12, 46, 1184), wire(0, 44, 1216), ...[[-14, 48, OUT + 34], [12, 48, OUT + 76]].map(([x, y, z]) => ({ x, y, z, on: 'pole', foot: 0, up: y + 2 })) ] },
    { kit: 'spools', at: [[-15, 41, 236], [24, 21, 396], [0, 46, 560], [0, 18, 868], [0, 60, 1034], [0, 18, hall(3)], [-12, 20, hall(8)]] },
  ],
};
