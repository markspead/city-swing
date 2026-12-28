// Mountains 1, laid by hand around how he flies. Everything that stands here has a job on the way; the list of moments comes first and the pieces follow it.
// One peak, the Horn, stands 330 m over him from the first second. He goes up its side, along a crest with nothing left or right of it, and dives off the end.
//   0 to 130     the shelf: under the icicles of an arch, the Horn behind it
//   130 to 330   the gap: nothing under him but cloud. A tower stands in the middle: left of it, right of it, or along the long wall. All ways meet in a slit 22 m wide, with a red beam across it. Low and through the slit, or high over it
//   330 to 490   the chimney: a cleft between the Horn and its shoulder. A rib from the right, then a slab from the left: over it or under it. Or over the shoulder, high up, with the wind
//   490 to 690   the climb: from arm to arm between the Horn and a tower, round a rib that stands out of the wall
//   690 to 890   the crest: 38 m wide, 300 m of air on both sides. A ring stands on it: through it, or round it over nothing. At its end a red wave of snow
//   890 to 1160  the dive: 230 m down, left of one tower, right of the next
//   1160 to 1260 the arch at the bottom: the deeper he goes through it, the faster he comes out. The pin behind it throws him up again
//   1260 to 1350 the lower shelf: between two needles that lean over the way, and the gate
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
  [-32, 256, 588, 660, 56, 1],       // the climb: three steps right across, each higher than the last
  [-32, 256, 660, 720, 104, 1],
  [-256, 256, 720, 752, 150, 1],
  [-32, 8, 540, 548, 172, 1],        // a rib he has to swing round
  [-8, 16, 760, 928, 190, 1],        // the crest
  [-56, 64, 1220, 1236, -50, 1],     // the foot of the arch
  [-256, 256, 1304, 1500, -45, 1],   // the lower shelf
];
const OUT = 6.8, FACES = ['mt_face_a', 'mt_face_b', 'mt_face_a', 'mt_face_c', 'mt_face_b'], LIPS = ['mt_lip_a', 'mt_lip_b', 'mt_lip_a'];
const shape = (x, z) => { let y = FLOOR; for (const [a, b, c, d, t] of ROCK) if (x >= a && x <= b && z >= c && z <= d && t > y) y = t; return y; };
// low steps are climbed when he runs into them, high walls are walls
const solid = ([a, b, c, d, t, s]) => { const o = OUT * s; return { x: (a + b) / 2, z: (c + d) / 2, y: (t + FLOOR - 20) / 2, hx: (b - a) / 2 + o, hz: (d - c) / 2 + o, hy: (t - FLOOR + 20) / 2, open: 1, roof: 1, cliff: CLIMB.has(t) ? 1 : 0, kind: 'rock', own: 1 }; };
const CLIMB = new Set([0, 56, 104, 150, 190, -20, -45]);
// the pieces of paper rock along every edge, only where one can see them
function dress(ground, r) {
  const P = [], put = (n, x, y, z, k, t) => P.push([n, x, y - ground(x, z), z, k, t]), inside = (x, y, z, me) => ROCK.some(q => q !== me && x > q[0] - 3 && x < q[1] + 3 && z > q[2] - 3 && z < q[3] + 3 && q[4] > y);
  for (const q of ROCK) { const [a, b, c, d, t, s] = q, far = b - a > 300 ? 130 : 1e9; for (const [ax, az, bx, bz, ox, oz] of [[a, c, b, c, 0, -1], [b, c, b, d, 1, 0], [b, d, a, d, 0, 1], [a, d, a, c, -1, 0]]) {
    if (far < 1e9 && ox) continue; const l = Math.hypot(bx - ax, bz - az) + 9 * s, L = Math.min(l, 2 * far), n = Math.max(1, Math.ceil((L - 1) / (23.5 * s))), turn = Math.atan2(-ox, -oz), mx = (ax + bx) / 2, mz = (az + bz) / 2, ux = Math.abs(oz), uz = Math.abs(ox);
    for (let i = 0; i < n; i++) { const u = L * ((i + 0.5) / n - 0.5), x = mx + ux * u, z = mz + uz * u, at = (name, off, y) => { const X = x + ox * off * s, Z = z + oz * off * s; if (!inside(X, y + 4 * s, Z, q)) put(name, X, y, Z, s, turn); }; at(LIPS[Math.floor(r() * 3)], 3.6, t + 0.25 - 4.95 * s); for (let y = t - 34.9 * s, j = 0; y > FLOOR - 29 * s; y -= 30 * s, j++) at(FACES[Math.floor(r() * 5)], 4.4 + j * 0.05, y); } } }
  const green = [['mt_grass', 5, 4], ['mt_scrub', 3, 5], ['mt_rocks', 2, 6], ['mt_flower', 4, 3], ['mt_grass', 6, 4], ['mt_dwarf', 2, 7]];
  for (const [a, b, c, d, t, s] of ROCK) { if (s > 1) continue; const A = Math.max(a, -90) - 3, B = Math.min(b, 90) + 3, n = Math.min(26, Math.ceil((B - A) * (d - c) / 420)); for (let k = 0; k < n; k++) { const x = A + r() * (B - A), z = c - 3 + r() * (d - c + 6), [name, m, w] = green[Math.floor(r() * green.length)]; for (let i = 0; i < m; i++) { const X = x + (r() - 0.5) * 2 * w, Z = z + (r() - 0.5) * 2 * w; if (X > A && X < B && Z > c - 3 && Z < d + 3 && Math.abs(shape(X, Z) - t) < 1) P.push([name, X, -0.1, Z, 0.8 + r() * 0.5, r() * 6.28]); } } }
  return P.concat(SHOW.map(([n, x, y, z, k, t]) => [n, x, y - ground(x, z), z, k, t || 0]));
}
const SHOW = [['mt_summit', -84, 330, 470, 3, 0.3], ['mt_summit', -84, 330, 540, 2.2, 1.4]];
const wire = (x, y, z, l, r) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[l[0], l[1]], [x, y + 1], [r[0], r[1]]] }), arm = (x, y, z, o) => ({ on: 'arm', x, y, z, owner: o });
// a tower from the clouds up: 60 m a story, every second one turned round so its ledges and arms change sides
const tower = (x, z, n, first = 0) => Array.from({ length: n + 2 }, (_, i) => [i === 0 ? 'mt_tower_foot' : i === n + 1 ? 'mt_tower_top' : i % 2 ? 'mt_tower_mid_a' : 'mt_tower_mid_b', x, FLOOR + i * 60, z, (first + (i >> 1)) % 2 * 2, 1]);
export const ALPS = {
  area: 'mountains', art: 'alps', name: 'The Horn', long: 1500, half: 128, heights: [[0, 0], [1500, 0]], exit: -45, land: { shape, sunk: 2.5, floor: FLOOR }, dress, start: [0, 42, 34], goal: [0, 1392], skill: 'dash',
  pieces: [
    { kit: 'put', at: ROCK.map(solid) },
    { kit: 'set', at: [
      ['mt_arch', 2, 0, 104, 0, 1], ['mt_curtain', 2, 23, 104, 0, 1],
      ...tower(-2, 206, 2),
      ['mt_fin', 15, -20, 292, 0, 1], ['mt_fin', -7, -20, 292, 2, 1], ['mt_beam', 4, 22, 290, 0, 0.6],
      ['mt_overhang', 17, 58, 452, 0, 0.75], ['mt_mast', 62, 72, 346, 0, 1.3],
      ...tower(66, 530, 4), ['mt_mast', 40, 56, 610, 0, 1.9], ['mt_mast', -6, 104, 672, 0, 1.6], ['mt_mast', 34, 150, 726, 0, 1.4],
      ['mt_mast', -10, 190, 766, 0, 1.3], ['mt_eye', 4, 190, 832, 0, 1], ['mt_cornice', 4, 190, 924, 0, 1.2],
      ...tower(82, 836, 4, 1), ...tower(-78, 896, 4),
      ...tower(26, 1030, 3, 1), ...tower(-20, 1124, 2),
      ['mt_arch', 4, -50, 1228, 0, 1.15], ['mt_curtain', 4, -22, 1228, 0, 1.1],
      ['mt_needle_a', -34, -45, 1346, 0, 1], ['mt_needle_a', 34, -45, 1362, 2, 1] ] },
    { kit: 'pins', at: [
      wire(3, 66, 346, [22, 72], [-12, 80]), wire(4, 98, 424, [24, 104], [-12, 106]), arm(6, 122, 494, [-76, 512]), arm(24, 150, 552, [-12, 544]), arm(6, 160, 612, [-76, 512]),
      { on: 'pole', x: 4, y: 12, z: 1326, foot: -45, up: 14 } ] },
    { kit: 'wind', at: 250, to: 470, x: 66, up: 66, climb: 0.36, sway: 8, level: 0, gap: 110 },
    { kit: 'spools', at: [[-20, 26, 150], [4, 10, 292], [9, 60, 400], [4, 230, 832], [4, -34, 1228]] },
  ],
};
