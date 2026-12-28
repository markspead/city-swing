// Mountains 1, laid by hand around how he flies. Everything that stands here has a job on the way; the list of moments comes first and the pieces follow it.
// One peak, the Horn, stands 330 m over him from the first second. He goes up its side, along a crest with nothing left or right of it, and dives off the end.
//   0 to 130     the shelf: under the icicles of an arch, the Horn behind it
//   130 to 330   the gap: nothing under him but cloud. A tower stands in the middle: left of it, right of it, or along the long wall. All ways meet in a slit 22 m wide, with a red beam across it. Low and through the slit, or high over it
//   330 to 490   the chimney: a cleft between the Horn and its shoulder. A rib from the right, then a slab from the left: over it or under it. Or up on the shoulder and along its top
//   490 to 690   the climb: three rings of rising wind, squeezed between the Horn's rib and a tower. Whoever misses them goes from arm to arm, over three steps in the rock
//   690 to 890   the crest: 38 m wide, 300 m of air on both sides. A ring stands on it: through it, or round it over nothing. At its end a red wave of snow
//   890 to 1160  the dive: 230 m down, left of one tower, right of the next
//   1160 to 1290 the split: a second mountain, split from top to bottom, 35 m wide, boulders jammed in it one above the other. Whoever dives to the bottom is the fastest: past two slabs and a red beam. Higher up it's boulder over boulder, with icicles to smash
//   1290 to 1390 the lower shelf: out into the light, between two needles that lean over the way, and the gate
// x is to the left, z ahead, heights are from the shelf he starts on.
const FLOOR = -110;
// rock with a flat top: [x from, x to, z from, z to, top, size of its faces]. These are the edges of the snow; the rock you can touch stands 6.8 m (times the size) further out
export const ROCK = [
  [-256, 256, -40, 120, 0, 1],       // the shelf
  [-96, -64, 156, 296, 66, 1],       // the long wall
  [-40, 48, 284, 300, -20, 1],       // the foot of the slit
  [24, 96, 340, 480, 72, 1],         // the shoulder
  [-128, -24, 344, 680, 250, 2],     // the Horn
  [-112, -56, 400, 600, 330, 2],     // and its head
  [-32, -8, 396, 404, 88, 1],        // the chimney: a rib from the right wall
  [-32, 256, 588, 660, 56, 2],       // the climb: three steps right across, each higher than the last
  [-32, 256, 660, 720, 104, 2],
  [-256, 256, 720, 752, 150, 2],
  [-32, -8, 552, 560, 176, 1],        // a rib he has to swing round
  [0, 8, 760, 924, 190, 2],        // the crest
  [-120, -31, 1190, 1282, 250, 2],   // the second mountain, split from top to bottom
  [31, 96, 1190, 1282, 250, 2],
  [-256, -120, 1206, 1282, 120, 2],  // its shoulders
  [96, 176, 1200, 1282, 160, 2],
  [176, 256, 1214, 1282, 60, 2],
  [-256, 256, 1304, 1500, -45, 2],   // the lower shelf
];
const OUT = 6.8, FACES = ['mt_face_a', 'mt_face_b', 'mt_face_a', 'mt_face_c', 'mt_face_b'], LIPS = ['mt_lip_a', 'mt_lip_b', 'mt_lip_a'];
const shape = (x, z) => { let y = FLOOR; for (const [a, b, c, d, t] of ROCK) if (x >= a && x <= b && z >= c && z <= d && t > y) y = t; return y; };
// low steps are climbed when he runs into them, high walls are walls
const solid = ([a, b, c, d, t, s]) => { const o = OUT * s; return { x: (a + b) / 2, z: (c + d) / 2, y: (t + FLOOR - 20) / 2, hx: (b - a) / 2 + o, hz: (d - c) / 2 + o, hy: (t - FLOOR + 20) / 2, open: 1, roof: 1, cliff: CLIMB.has(t) ? 1 : 0, kind: 'rock', own: 1 }; };
const CLIMB = new Set([0, 56, 104, 150, 190, -20, -45]);
// the pieces of paper rock along every edge, only where one can see them
function dress(ground, r) {
  const mid = q => (q[0] + q[1]) / 2 + (q[1] - q[0]) / 2 * Math.sign(q[0] + q[1]), P = [], put = (n, x, y, z, k, t) => P.push([n, x, y - ground(x, z), z, k, t]), inside = (x, y, z, me) => ROCK.some(q => q !== me && x > q[0] - 3 && x < q[1] + 3 && z > q[2] - 3 && z < q[3] + 3 && q[4] > y);
  for (const q of ROCK) { const [a, b, c, d, t, s] = q, far = b - a > 300 ? 130 : 1e9; for (const [ax, az, bx, bz, ox, oz] of [[a, c, b, c, 0, -1], [b, c, b, d, 1, 0], [a, d, a, c, -1, 0]]) { // (the back of a rock is never seen: he only ever flies away from it)
    if (far < 1e9 && ox || ox * mid(q) > 100) continue; const l = Math.hypot(bx - ax, bz - az) + 9 * s, L = Math.min(l, 2 * far) , turn = Math.atan2(-ox, -oz), mx = (ax + bx) / 2, mz = (az + bz) / 2, ux = Math.abs(oz), uz = Math.abs(ox);
    // near the edge the pieces are small and close, further down, where he only looks past, twice the size with their fronts in the same plane
    const row = (k, y, h, off, names) => { const n = Math.max(1, Math.ceil((L - 1) / (23.5 * k))); for (let i = 0; i < n; i++) { const u = L * ((i + 0.5) / n - 0.5), X = mx + ux * u + ox * off, Z = mz + uz * u + oz * off; if (!inside(X, y + h - 1, Z, q)) put(names[Math.floor(r() * names.length)], X, y, Z, k, turn); } };
    row(s, t + 0.25 - 4.95 * s, 5 * s, 3.6 * s, LIPS); let y = t - 34.9 * s; for (let j = 0; j < (s > 1 ? 99 : 2) && y > FLOOR - 29 * s; j++, y -= 30 * s) row(s, y, 30 * s, 4.4 * s, FACES); if (s === 1) for (y -= 30; y > FLOOR - 58; y -= 60) row(2, y, 60, 1.8, FACES); } }
  const green = [['mt_grass', 5, 4], ['mt_scrub', 3, 5], ['mt_rocks', 2, 6], ['mt_flower', 4, 3], ['mt_grass', 6, 4], ['mt_dwarf', 2, 7]];
  for (const [a, b, c, d, t, s] of ROCK) { if (s > 1) continue; const A = Math.max(a, -90) - 3, B = Math.min(b, 90) + 3, n = Math.min(26, Math.ceil((B - A) * (d - c) / 420)); for (let k = 0; k < n; k++) { const x = A + r() * (B - A), z = c - 3 + r() * (d - c + 6), [name, m, w] = green[Math.floor(r() * green.length)]; for (let i = 0; i < m; i++) { const X = x + (r() - 0.5) * 2 * w, Z = z + (r() - 0.5) * 2 * w; if (X > A && X < B && Z > c - 3 && Z < d + 3 && Math.abs(shape(X, Z) - t) < 1) P.push([name, X, -0.1, Z, 0.8 + r() * 0.5, r() * 6.28]); } } }
  return P.concat(SHOW.map(([n, x, y, z, k, t]) => [n, x, y - ground(x, z), z, k, t || 0]));
}
const SHOW = [...Array.from({ length: 24 }, (_, i) => ['mt_peaks', (i % 2 ? -1 : 1) * (246 + 14 * Math.sin(i * 2.3)), FLOOR - 4, 40 + (i >> 1) * 128, 1.9 + 0.5 * Math.sin(i * 1.7), (i % 2 ? -1 : 1) * 1.57]), ['mt_summit', -84, 330, 470, 3, 0.3], ['mt_summit', -84, 330, 540, 2.2, 1.4], ['mt_summit', -78, 248, 1240, 2, 0.8], ['mt_summit', 64, 248, 1240, 1.5, 2.1], ['mt_summit', -190, 118, 1246, 2.2, 0.2], ['mt_summit', 136, 158, 1244, 1.6, 1.1]];
const wire = (x, y, z, l, r) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[l[0], l[1]], [x, y + 1], [r[0], r[1]]] }), arm = (x, y, z, o) => ({ on: 'arm', x, y, z, owner: o });
// a tower from the clouds up: 60 m a story, every second one turned round so its ledges and arms change sides
const tower = (x, z, n, first = 0) => Array.from({ length: n + 2 }, (_, i) => [i === 0 ? 'mt_tower_foot' : i === n + 1 ? 'mt_tower_top' : i % 2 ? 'mt_tower_mid_a' : 'mt_tower_mid_b', x, FLOOR + i * 60, z, (first + (i >> 1)) % 2 * 2, 1]);
export const ALPS = {
  area: 'mountains', art: 'alps', name: 'The Horn', long: 1500, wide: 128, sets: ['ground', 'peak'], ways: [0, 1, 2].map(() => Array.from({ length: 39 }, (_, i) => Math.round(9 * Math.sin(i * 1.3)))), heights: [[0, 0], [1500, 0]], exit: -45, land: { shape, sunk: 2.5, floor: FLOOR }, dress, start: [0, 42, 34], goal: [0, 1392], climb: [[330, 20], [480, 62], [560, 92], [640, 122], [700, 165], [745, 165], [880, 200]], skill: 'dash', medals: [18.5, 22, 32],
  pieces: [
    { kit: 'put', at: ROCK.map(solid) },
    { kit: 'set', at: [
      ['mt_vault', 2, 0, 104, 0, 1], ['mt_curtain', 2, 23, 104, 0, 1],
      ...tower(-2, 206, 2),
      ['mt_fin', 15, -20, 292, 0, 1], ['mt_fin', -7, -20, 292, 2, 1], ['mt_beam', 4, 22, 290, 0, 0.6],
      ['mt_overhang', 17, 58, 452, 0, 0.75], ['mt_mast', 62, 72, 346, 0, 1.3],
      ...tower(70, 536, 4), ['mt_mast', 40, 56, 610, 0, 1.9], ['mt_mast', -6, 104, 672, 0, 1.6], ['mt_mast', 34, 150, 726, 0, 1.4],
      ['mt_mast', -10, 190, 766, 0, 1.3], ['mt_eye', 4, 190, 832, 0, 1], ['mt_cornice', 4, 190, 924, 0, 1.2],
      ...tower(66, 846, 4, 1), ...tower(-58, 886, 4),
      ...tower(14, 1030, 3, 1), ...tower(-12, 1128, 2),
      ['mt_overhang', 18, 4, 1206, 0, 0.46], ['mt_beam', 0, -18, 1224, 0, 0.84], ['mt_overhang', -18, -34, 1262, 2, 0.46], 
      ['mt_overhang', 20, 44, 1246, 0, 1], ['mt_curtain', 0, 62, 1244, 0, 1.4], ['mt_overhang', -20, 106, 1212, 2, 1], ['mt_overhang', 20, 152, 1250, 0, 1], ['mt_beam', 0, 176, 1230, 0, 0.84], ['mt_overhang', -20, 198, 1214, 2, 1], // boulders jammed in the split, one above the other with 30 m between them
      ['mt_needle_a', -34, -45, 1346, 0, 1], ['mt_needle_a', 34, -45, 1362, 2, 1] ] },
    { kit: 'pins', at: [
      wire(3, 66, 346, [22, 72], [-12, 80]), wire(4, 98, 424, [24, 104], [-12, 106]), arm(6, 122, 494, [-76, 512]), arm(12, 150, 564, [-20, 556]), arm(6, 160, 612, [-76, 512]),
      { on: 'pole', x: 4, y: 12, z: 1326, foot: -45, up: 14 } ] },
    { kit: 'wind', at: 506, to: 726, x: 14, shift: 12, up: 68, climb: 0.55, sway: 3, level: 0, gap: 108 },
    { kit: 'spools', at: [[-20, 26, 150], [4, 10, 292], [9, 60, 400], [4, 230, 832], [0, 26, 1200]] },
  ],
};
