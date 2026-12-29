// Canyon 1, laid by hand after the very first cardboard picture: tight walls of layered card that wind left and right, a river at the bottom, pins stuck in the rock. Walled in, wide open, walled in again, and at the end the river falls off the edge of the world and he falls with it.
//   0 to 70       the rim: off the first rope over the desert, the canyon opens in front of him
//   70 to 340     the plunge and the first narrows: 72 m down, past a rope bridge from rim to rim, then 50 to 60 m between the walls, round to the left. A shelf hangs from the right wall, one from the left: under the first, over the second, or the other way round. A rope bridge across, low
//   340 to 560    the basin: 115 m wide and round to the right. A tower in the middle, 190 m high, with a stone mushroom before the left lane and one behind the right lane
//   560 to 830    the second narrows: 46 m wide, round to the left, in the shadow. A crack 24 m wide with red mine beams across its lower half, the speed-up behind them. Then two shelves, one from each side
//   830 to 930    the walls end. The river runs out over a flat table with two mushrooms on it, and then there is nothing more ahead
//   930 to 1380   the waterfall: 180 m down between two curtains of water, with nothing up there to hold on to (the thin falls are only there to dodge), past two shelves and a rope bridge to a giant window in the rock: through it, over its shoulders or over the top. Behind it the gorge opens, and it goes from rope to rope over the pool, between two mushrooms to the gate
// x is to the left, z ahead along the winding way, heights are from the river
const F = 932, RIM = 72, DOWN = -180, FEET = -240, LONG = 1780;
const curve = (L, z) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < z) i++; const [a, p] = L[i], [b, q] = L[i + 1], t = Math.min(1, Math.max(0, (z - a) / (b - a))); return p + (q - p) * t * t * (3 - 2 * t); };
// how far the foot of the wall stands from the middle, left and right
const LEFT = [[0, 34], [90, 34], [150, 26], [215, 32], [280, 24], [346, 30], [350, 57], [440, 60], [546, 54], [548, 40], [606, 25], [640, 22], [700, 28], [770, 21], [830, 28], [843, 28], [847, 66]], RIGHT = [[0, 34], [90, 30], [150, 32], [215, 22], [280, 30], [346, 27], [350, 54], [460, 60], [546, 56], [548, 40], [606, 25], [640, 24], [700, 20], [770, 27], [830, 30], [843, 30], [847, 66]];
const GORGE = [[F, 50], [F + 100, 50], [F + 256, 58], [F + 286, 96], [F + 482, 100], [LONG, 120]], END = 846; // where the walls of the canyon stop
const shape = (x, z) => { const a = Math.abs(x); if (z < 68) return RIM; if (z > F + 3) return a > curve(GORGE, z) + 25 ? 0 : DOWN; const L = x > 0 ? LEFT : RIGHT, w = Math.max(curve(L, z), curve(L, z - 25)), top = z > END + 30 ? 0 : z > END ? RIM - 4 - (z - END) * 2.2 : RIM - 3; return a > w + 25 ? top : a > w + 19 && z < END ? 8 : 0; };
const H = Array.from({ length: LONG + 1 }, (_, z) => z < 67 ? RIM : z <= F + 3 ? 0 : DOWN);
const SIDES = ['cy_side_a', 'cy_side_b', 'cy_side_c'], walls = [], noise = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
for (let z = 84, i = 0; z < END; z += 27, i++) for (const s of [1, -1]) walls.push([SIDES[(i * 2 + (s > 0 ? 0 : 1)) % 3], s * (curve(s > 0 ? LEFT : RIGHT, z) + 13), 0.01, z, s > 0 ? 1 : 3, 1]);
for (const s of [1, -1]) walls.push(['cy_side_b', s * 56, 0.01, 561, 0, 1], ['cy_side_a', s * 88, 0.01, 561, 0, 1]); // where the basin closes again, the rock faces him
// below the falls: rock and water take turns along both walls
const WATER = i => [0, 1, 2, 3].includes(i), low = [];
for (let i = 0; i < 23; i++) { const z = F + 22 + i * 30; for (const s of [1, -1]) if (!WATER(i) && !(i === 6 && s > 0) && !(i === 5 && s < 0)) for (let y = 0; y < 4; y++) low.push([SIDES[(i + y * 2 + (s > 0 ? 0 : 1)) % 3], s * (curve(GORGE, z) + 13), 0.01 - 40 + y * 70 + FEET - DOWN, z, s > 0 ? 1 : 3, 1]); }
const curtain = []; for (let i = 0; i < 8; i++) { const z = F + 22 + i * 30, hz = 16; for (const s of [1, -1]) if (WATER(i) || i === 6 && s > 0 || i === 5 && s < 0) { const w = curve(GORGE, z) + 1; curtain.push({ x: s * (w + 30), z, y: DOWN / 2, hx: 30, hy: -DOWN / 2, hz, kind: 'rock', own: 1 }); } }
const SPOUTS = [[1, F + 88], [-25, F + 142], [23, F + 158], [26, F + 236]];
function dress(ground, r) {
  const P = [], put = (n, x, y, z, k = 1, t = 0) => P.push([n, x, y - ground(x, z), z, k, t]), PI = Math.PI;
  for (const x of [-80, -48, -16, 16, 48, 80]) { for (let y = 0; y < 4; y++) if (Math.abs(x) < 60) put('fall_sheet', x, FEET + 60 * y, F + 9, 1, PI); put('fall_lip', x, 0, F + 9, 1, PI); if (Math.abs(x) < 60) put('fall_foam', x, DOWN, F + 17, 1.1, PI); }
  for (const c of curtain) { const s = Math.sign(c.x), x = s * (Math.abs(c.x) - 30), t = s * PI / 2; for (let y = 0; y < 4; y++) put('fall_sheet', x, FEET + 60 * y, c.z, 1, t); put('fall_lip', x, 0, c.z, 1, t); put('fall_foam', x - s * 7, DOWN, c.z, 1, t); put('fall_foam', x - s * 13, DOWN - 5, c.z + 14, 1, t); }
  for (const [x, z] of SPOUTS) for (let y = 0; y < 4; y++) put('fall_spout', x, FEET + 60 * y, z);
  // cactus and scrub on the ledges, the rim and along the river
  for (let i = 0; i < 90; i++) { const z = 20 + r() * (END - 40), s = i % 2 ? 1 : -1, w = z < 68 ? 24 : curve(s > 0 ? LEFT : RIGHT, z), up = z < 68 ? RIM : [13.3, 24.7, 37.3, 48][Math.floor(r() * 4)], x = s * (w + (z < 68 ? r() * 50 : 3 + up * 0.29)); put(['cx_cactus_a', 'cx_cactus_b', 'cx_shrub'][i % 3], x, up, z, 0.8 + r() * 0.7, r() * 6.28); }
  for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, z = 880 + r() * 46; put(['cx_cactus_a', 'cx_shrub', 'cx_cactus_b'][i % 3], s * (40 + r() * 80), 0, z, 0.9 + r() * 0.8, r() * 6.28); }
  return P;
}

const wire = (x, y, z, l, r) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[l[0], l[1]], [x, y + 1], [r[0], r[1]]] });
const tower = (x, z, n, y0) => Array.from({ length: n + 2 }, (_, i) => [i === 0 ? 'cy_tower_foot' : i === n + 1 ? 'cy_tower_top' : i % 2 ? 'cy_tower_mid_a' : 'cy_tower_mid_b', x, y0 + i * 60 + 0.01, z, (i >> 1) % 2 * 2, 1]);
// a nose of rock on the wall with a pin in it: [side, height, z]
const nose = (s, y, z) => { const w = curve(s > 0 ? LEFT : RIGHT, z); return ['cy_pinrock', s * (w + y * 0.27 - 1), y, z, s > 0 ? 1 : 3, 1]; };
export const NARROWS = {
  area: 'desert', art: 'gorge', past: 'gorge', name: 'The Narrows', long: LONG, wide: 128, sets: ['canyonwalls', 'mesa', 'avalanche', 'waterfall'], bends: [[110, 330, 50], [380, 580, -62], [600, 800, 46]], height: H, exit: DOWN, land: { shape, floor: DOWN - 30 }, dress, start: [0, 42, 34], goal: [0, F + 460], skill: 'dash',
  rush: [0, 19, 668],
  pieces: [
    { kit: 'set', at: walls.concat(low, [
      ['cy_ropebridge', 0, 80, 132, 0, 1.5], ['cy_overhang', -24, 12, 176, 2, 0.9], ['cy_overhang', 30, 20, 238, 0, 0.9], ['cy_ropebridge', 0, 25, 304, 0, 1],
      ...tower(0, 430, 1, 0).map((q, i) => i ? [...q, 1] : q), /* only its foot has pins, so nobody climbs out over the canyon */ ['cy_hoodoo_b', 34, 0, 384, 0, 1.2], ['cy_hoodoo_a', -42, 0, 474, 0, 0.9],
      ['cy_blade', 12, 0, 640, 0, 1], ['cy_blade', -12, 0, 640, 2, 1], ['cy_truss', 0, 12, 640, 0, 0.62],
      ['cy_ropebridge', 0, 74, 684, 0, 1.4], ['cy_overhang', 25, 14, 724, 0, 0.85], ['cy_overhang', -21, 24, 786, 2, 0.85],
      ['cy_hoodoo_a', 30, 0, 880, 2, 0.8], ['cy_hoodoo_b', -13, 0, 896, 2, 1.4],
      ...tower(-50, F + 402, 0, 0).map(q => [...q, 1]), ['cy_overhang', 30, 155, F + 78, 0, 1], ['cy_overhang', -30, 105, F + 118, 2, 1], ['cy_eye', 0, 0, F + 262, 0, 2.4], ['cy_ropebridge', 0, 68, F + 128, 0, 1.75], ['cy_hoodoo_a', 30, 0, F + 318, 2, 1], ['cy_hoodoo_b', -30, 0, F + 366, 0, 1.3] ],
      [nose(1, 48, 112), nose(-1, 50, 150), nose(1, 47, 192), nose(-1, 52, 232), nose(1, 48, 272), nose(-1, 49, 314), nose(1, 50, 352), nose(-1, 46, 396), nose(1, 48, 420), nose(-1, 50, 500), nose(1, 46, 504), nose(-1, 48, 544), nose(-1, 46, 612), nose(1, 50, 676), nose(-1, 48, 706), nose(1, 47, 748), nose(-1, 50, 790), nose(1, 48, 828), nose(-1, 24, 196), nose(1, 24, 300), nose(-1, 24, 600), nose(1, 24, 760)]) },
    { kit: 'put', at: curtain.concat(SPOUTS.map(([x, z]) => ({ x, z, y: DOWN / 2, hx: 3.4, hy: -DOWN / 2, hz: 3.4, kind: 'rock', own: 1 }))) },
    { kit: 'pins', at: [ wire(0, 52, 84, [38, 62], [-38, 60]), wire(-2, 52, 292, [40, 58], [-44, 58]), wire(0, 48, 574, [40, 56], [-40, 56]), wire(0, 50, 652, [38, 56], [-38, 56]), wire(0, 50, 850, [50, 56], [-52, 56]), { on: 'pole', x: 12, y: 46, z: 916, foot: 0, up: 48 }, wire(-8, 52, F + 306, [90, 64], [-90, 66]), wire(8, 50, F + 344, [94, 62], [-94, 64]), wire(-6, 50, F + 392, [96, 64], [-96, 64]) ] },
    { kit: 'spools', at: [[20, 18, 236], [-36, 24, 470], [0, 20, 700], [18, 22, 866], [-13, 214, F + 88], [14, 110, F + 142], [-30, 60, F + 200]] },
  ],
};
