// Buried city 1, laid by hand, and all of it goes down: down a dune on a board, through the ribs of something huge, off the desert into a street that sank under it, one storey deeper, and over the edge of the hole that swallowed the rest. The towers in it go over like dominoes, and he has to be through before the last one is down.
//   0 to 70       the crest of a dune, 74 m over the desert
//   70 to 236     down its face on the board, between two leaning obelisks and a jar, to a lip of sand that throws him
//   262 to 480    two rib cages, one behind the other and a little apart, 46 m wide inside: nothing to hold on to in there, so he glides, with the speed-up in the second. Or over their backs, from pin to pin
//   500 to 650    the desert breaks off, and 44 m down is the street: 54 m between mud houses, round to the left. An awning across it, a jar in the short way, and an arch right at the next edge
//   650 to 800    another 48 m down, round to the right: awnings high and low
//   800 to 1590   the hole, 113 m deeper. Four towers, two slabs as big as houses and a last tower stand in it, and the first one leans over as he falls past: they go down one after the other in front of him, left, middle, left, right, left: he goes round them, under them or over what already lies, and the last one falls beside the gate
// x is to the left, z ahead, heights are from the desert, and those of the pieces and pins from the floor under them.
const TOP = 74, STREET = 500, STEP = 650, EDGE = 800, S1 = -44, S2 = -92, DOWN = -205, END = 1590, LONG = 2020, W = 27, HOLE = 74;
const ease = t => t * t * (3 - 2 * t), clampT = t => Math.min(1, Math.max(0, t));
const face = z => z < 66 ? TOP : TOP * (1 - ease(clampT((z - 66) / 166))); // the dune, down to the desert
const LAST = END + 130, wide = z => z < LAST ? HOLE : HOLE + (z - LAST) * 0.7; // the hole opens at its far end
const floor = z => z < STREET + 3 ? face(z) : z < STEP + 3 ? S1 : z < EDGE + 3 ? S2 : DOWN;
const shape = (x, z) => { const a = Math.abs(x); if (z < STREET + 3) { const far = Math.max(0, a - 70); return face(z) + (z < 66 ? -far * 0.3 : Math.min(40, far * 0.42) * clampT((z - 90) / 100) * clampT((STREET - z) / 60)) + Math.sin(x * 0.05 + z * 0.021) * 1.2 * clampT((a - 50) / 30); } return a > (z < EDGE + 3 ? W + 24 : wide(z) + 14) ? 0 : floor(z); };
const H = Array.from({ length: LONG + 1 }, (_, z) => Math.round(floor(z) * 100) / 100);
const SIDE = i => i % 2 ? 'bd_side_a' : 'bd_side_b', walls = []; for (let z = STREET + 17, i = 0; z < EDGE; z += 32, i++) for (const s of [1, -1]) for (let y = 0; y < (z < STEP ? 1 : 2); y++) walls.push([SIDE(i + y + (s > 0 ? 0 : 1)), s * (W + 13), 0.01 + y * 49, z, s > 0 ? 1 : 3, 1]);
// the hole: three houses on top of each other
const FALLS = [1, 4, 7, 9, 13, 16]; for (let z = EDGE + 20, i = 0; z < LAST - 10; z += 32, i++) for (const s of [1, -1]) { for (let y = 0; y < 3; y++) if (!FALLS.includes(i + (s > 0 ? 0 : 1))) walls.push([SIDE(i + y), s * (HOLE + 13), 0.01 + y * 54, z, s > 0 ? 1 : 3, 1]); }
const curtain = []; for (let z = EDGE + 20, i = 0; z < LAST - 10; z += 32, i++) for (const s of [1, -1]) if (FALLS.includes(i + (s > 0 ? 0 : 1))) curtain.push({ x: s * (HOLE + 21), z, y: (DOWN - 44) / 2, hx: 18, hy: (-44 - DOWN) / 2, hz: 16, kind: 'rock', own: 1 });
function dress(ground, r) {
  const P = [], put = (n, x, y, z, k = 1, t = 0) => P.push([n, x, y - ground(x, z), z, k, t]), PI = Math.PI;
  for (const c of curtain) { const s = Math.sign(c.x), x = s * (HOLE + 1), t = s * PI / 2; for (let y = 0; y < 4; y++) put('sand_sheet', x, -240 + 60 * y, c.z, 1, t); put('sand_lip', x, 0, c.z, 1, t); }
  for (let z = EDGE + 20; z < LAST - 10; z += 32) for (const s of [1, -1]) put('bd_rim', s * (HOLE + 7), 0, z, 1, s * PI / 2); // the broken edge of the desert
  for (const x of [-32, 0, 32]) { put('bd_rim', x, 0, STREET + 6, 1, PI); put('bd_rim', x, S1, STEP + 6, 1, PI); put('bd_rim', x, S2, EDGE + 6, 1, PI); }
  return P;
}
const wire = (x, y, z, l, r) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[l[0], l[1]], [x, y + 1], [r[0], r[1]]] }), pole = (x, y, z) => ({ on: 'pole', x, y, z, foot: 0, up: y + 2 });
const tower = (x, z, n) => Array.from({ length: n + 2 }, (_, i) => [i === 0 ? 'bd_tower_foot' : i === n + 1 ? 'bd_tower_top' : i % 2 ? 'bd_tower_mid_a' : 'bd_tower_mid_b', x, i * 60 + 0.01, z, (i >> 1) % 2 * 2, 1, 2]);
const slab = (x, z, k = 2) => ({ what: 'slab', x, y: DOWN, z, k, half: 22 * k, tall: 88 * k, thick: 13 * k }), whole = (x, z, n) => ({ what: 'tower', x, y: DOWN, z, k: 1, n, half: 17, tall: n * 60 + 60, thick: 56 });
export const SINKHOLE = {
  area: 'dunes', like: 'sunken', past: 'sinkhole', name: 'The Sinkhole', long: LONG, wide: 128, sets: ['duneswalls', 'dunet', 'waterfall'], bends: [[510, 650, 40], [656, 796, -44]], height: H, exit: DOWN, land: { shape, floor: DOWN - 30 }, dress, start: [0, 42, 34], goal: [0, END], skill: 'glide',
  ski: { sand: 1, mid: Array(13).fill(0), soft: 40, runs: [{ from: 66.5, to: 246, half: 46 }], ramps: [[[0, 0.1, 0.35, 0.95, 1.7, 2.6, 3.75, 5.1, 6.7, 8.5, 9.9], 0, 230, 60, 32, 0.8]] },
  rush: [4, 22, 420],
  pieces: [
    { kit: 'set', at: walls.concat([
      ['bd_obelisk', 26, 0, 128, 0, 0.8], ['bd_obelisk', -22, 0, 172, 2, 0.8], ['bd_jar', 6, 0, 178, 0, 0.7],
      ['bd_ribs', -4, 0, 314, 0, 1], ['bd_ribs', 6, 0, 426, 0, 1],
      ...tower(42, 530, 0), ...tower(-42, 530, 0), ['bd_awning', 0, 26, 560, 0, 1.2], ['bd_jar', -13, 0, 600, 0, 1], ['bd_arch', 0, 0, 640, 0, 1], ['bd_awning', 0, 40, 688, 0, 1.2], ['bd_awning', 0, 14, 726, 0, 1.2], ['bd_awning', 0, 40, 766, 0, 1.2], ...tower(50, 846, 2), ...tower(-52, 846, 2), ['bd_obelisk', 34, 0, 1530, 0, 1.2], ...tower(-48, 1505, 1) ]) },
    { kit: 'topple', push: EDGE - 60, ahead: [200, 160], at: [whole(-24, 880, 3), whole(4, 1010, 3), whole(-24, 1140, 3), slab(42, 1262), slab(-42, 1358), whole(36, 1470, 3)] },
    { kit: 'put', at: curtain.concat([1, -1].map(s => ({ x: s * (HOLE + 22), z: (EDGE + LAST) / 2 + 2, y: DOWN / 2, hx: 14, hy: -DOWN / 2, hz: (LAST - EDGE) / 2 - 10, kind: 'rock', own: 1 }))) },
    { kit: 'pins', at: [ pole(-20, 48, 74), pole(-30, 62, 286), pole(34, 62, 342), pole(-28, 62, 396), pole(36, 48, 446), pole(-6, 36, 494),
      wire(10, 60, 536, [40, 62], [-40, 62]), wire(-10, 60, 584, [40, 62], [-40, 62]), wire(8, 58, 630, [40, 62], [-40, 62]), wire(-8, 84, 672, [40, 90], [-40, 90]), wire(9, 66, 712, [40, 78], [-40, 78]), wire(-9, 66, 750, [40, 78], [-40, 78]), wire(0, 60, 790, [40, 78], [-40, 78]),
...[[20, 878, 156], [44, 940, 150], [40, 1000, 136], [-44, 1070, 122], [-40, 1130, 108], [44, 1190, 98], [40, 1246, 88], [-44, 1300, 78], [-40, 1350, 70], [40, 1410, 62], [-34, 1454, 60], [16, 1504, 50], [-12, 1556, 48]].map(([x, z, y]) => pole(x, y, z)) ] },
    { kit: 'spools', at: [[0, 8, 112], [-4, 30, 300], [6, 24, 380], [3, 18, 640], [10, 110, 860], [18, 100, 1100], [-10, 80, 1250], [6, 50, 1330]] },
  ],
};
