// Mountains 1, laid by hand around how he flies. Everything that stands here has a job on the way; the list of moments comes first and the pieces follow it.
// One peak, the Horn, stands 330 m over him from the first second. He goes up its side, along a crest with nothing left or right of it, and dives off the end.
//   0 to 130     the shelf: two pins, the Horn in view, a tree on the left and a needle on the right to pass between
//   130 to 330   the gap: nothing under him but cloud. Round the needle left or right, over or under the ice beam, or along the long wall on the right and through the ice that is wedged behind it
//   330 to 490   the chimney: a cleft as wide as a street between the Horn and its shoulder, with two stones stuck in it. Or over the shoulder, high up, with the wind
//   490 to 690   the climb: from arm to arm up the Horn's side, two cable cars crossing, a tower to swing round
//   690 to 890   the crest: 22 m wide, 300 m of air on both sides, and ice across it. Over it, round it, or straight through
//   890 to 1140  the dive: 200 m down between two spires into a slot, over or under the beam in it. The deeper he goes, the faster he comes out
//   1140 to 1290 the lower shelf: two needles, and the gate
// x is to the left, z ahead, heights are from the shelf he starts on.
const FLOOR = -110;
// rock with a flat top: [x from, x to, z from, z to, top, size of its faces]. These are the edges of the snow; the rock you can touch stands 6.8 m (times the size) further out
export const ROCK = [
  [-256, 256, -40, 120, 0, 1],       // the shelf
  [-96, -64, 156, 296, 66, 1],       // the long wall
  [48, 88, 180, 220, 20, 1],         // a low table under the ice beam
  [24, 96, 340, 480, 72, 1],         // the shoulder
  [-128, -24, 344, 640, 250, 2],     // the Horn
  [-112, -56, 400, 592, 330, 2],     // and its head
  [-32, -8, 396, 404, 88, 1],        // the chimney: a rib from the right wall, he has to go left of it
  [8, 32, 460, 468, 104, 1],         // then one from the left wall, he has to go right of it
  [-32, 8, 540, 548, 156, 1],        // the climb: a rib he has to swing round, between it and the tower
  [40, 72, 516, 564, 128, 1],        // the tower
  [0, 40, 616, 664, 146, 1],         // the last step
  [0, 8, 704, 888, 190, 1],          // the crest
  [56, 64, 756, 772, 214, 1],        // a spire on its left
  [-56, -48, 828, 844, 206, 1],      // and one on its right
  [8, 16, 964, 972, 196, 1],         // the dive: two spires
  [-16, -8, 1048, 1056, 128, 1],
  [24, 88, 1164, 1212, 44, 1],       // the slot
  [-104, -16, 1164, 1212, 44, 1],
  [-104, -48, 1176, 1208, 150, 1],
  [-256, 256, 1264, 1460, -20, 1],   // the lower shelf
];
const OUT = 6.8, FACES = ['mt_face_a', 'mt_face_b', 'mt_face_a', 'mt_face_c', 'mt_face_b'], LIPS = ['mt_lip_a', 'mt_lip_b', 'mt_lip_a'];
const shape = (x, z) => { let y = FLOOR; for (const [a, b, c, d, t] of ROCK) if (x >= a && x <= b && z >= c && z <= d && t > y) y = t; return y; };
// low steps are climbed when he runs into them, high walls are walls
const solid = ([a, b, c, d, t, s]) => { const o = OUT * s; return { x: (a + b) / 2, z: (c + d) / 2, y: (t + FLOOR - 20) / 2, hx: (b - a) / 2 + o, hz: (d - c) / 2 + o, hy: (t - FLOOR + 20) / 2, open: 1, roof: 1, cliff: CLIMB.has(t) ? 1 : 0, kind: 'rock', own: 1 }; };
const CLIMB = new Set([0, 20, 190, 146, -20]);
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
const SHOW = [['mt_summit', -84, 330, 470, 3, 0.3], ['mt_summit', -84, 330, 540, 2.2, 1.4], ['mt_summit', -76, 150, 1192, 1.4, 0]];
const wire = (x, y, z, l, r) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[l[0], l[1]], [x, y + 1], [r[0], r[1]]] }), arm = (x, y, z, o) => ({ on: 'arm', x, y, z, owner: o });
export const ALPS = {
  area: 'mountains', art: 'alps', name: 'The Horn', long: 1460, half: 128, heights: [[0, 0], [1460, 0]], exit: -20, land: { shape, sunk: 2.5, floor: FLOOR }, dress, start: [0, 42, 34], goal: [0, 1352], skill: 'dash',
  pieces: [
    { kit: 'put', at: ROCK.map(solid) },
    { kit: 'set', at: [
      ['mt_deadtree', 30, 0, 80, 0, 1.6], ['mt_needle', -1, 0, 104, 0, 0.95], ['mt_mast', -40, 0, 112, 0, 1.9],
      ['mt_needle', -6, FLOOR, 190, 0, 2.2], ['mt_needle', -30, FLOOR, 268, 0, 2.4], ['mt_needle', 30, FLOOR, 284, 0, 2.3], ['mt_wall', -49.5, 14, 266, 0, 1], ['mt_icebridge', 40, 30, 222, 0, 1.05],
      ['mt_mast', 62, 72, 346, 0, 1.3],
      ['mt_mast', 40, 128, 516, 0, 1.4], ['mt_mast', 10, 146, 622, 0, 1.6],
      ['mt_mast', -6, 190, 710, 0, 1.3], ['mt_wall', 4, 190, 796, 0, 1.4], ['mt_mast', 60, 214, 764, 2, 1], ['mt_mast', -52, 206, 836, 0, 1], ['mt_mast', 12, 190, 874, 2, 1.3],
      ['mt_icebridge', 4, 6, 1188, 0, 0.8],
      ['mt_mast', -22, -20, 1276, 0, 1.6], ['mt_needle', 22, -20, 1308, 0, 0.8], ['mt_needle', -18, -20, 1330, 0, 0.8] ] },
    { kit: 'pins', at: [
      wire(3, 66, 346, [22, 72], [-12, 80]), wire(4, 96, 432, [30, 104], [-12, 106]), arm(6, 128, 504, [-76, 492]), arm(24, 158, 552, [56, 540]), arm(6, 176, 590, [-76, 492]),
      wire(4, 40, 1232, [40, 44], [-32, 44]) ] },
    { kit: 'wind', at: 250, to: 470, x: 66, up: 66, climb: 0.36, sway: 8, level: 0, gap: 110 },
    { kit: 'spools', at: [[-20, 26, 150], [-50, 26, 300], [9, 60, 400], [4, 208, 764], [4, 0, 1190]] },
  ],
};
