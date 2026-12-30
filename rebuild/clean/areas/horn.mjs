// Mountains 1, laid by hand as one ride: in low between the rocks, up the side of the Horn on the wind, along its crest, down the other side on skis with the avalanche behind him, and off the ridge.
// What City 1 does all the time, and what every stretch here is measured by (tests/moments.mjs): something to take hold of in most moments he is in the air, a floor that rushes by close under him, never half a second with nothing around him.
//   0 to 160      the shelf: off the first rope and under an arch, icicles in its left half
//   160 to 316    the drop: the floor falls away 40 m, which makes him fast. A tower stands in the middle, a lane 42 m wide on each side of it: the left one has a needle that leans in, the right one a rock that hangs low
//   316 to 470    the cleft: two halves 54 m wide, the second 28 m further right, so there's one bend to throw himself round. In the first a rock hangs from the left wall, over it or under it. In the second one too, and under that one lies a red log with the speed-up right behind it: break through, or hop over the rock
//   470 to 900    the climb: the wind takes hold of him where the cleft lets him out, low, where the quick ones come. Between any two rings something stands in the current: a rock from the left (lean right), one from the right (lean left), a needle in the middle (left is wide, right is tight and has a sweet), a red log across (duck under it, lift over it, or break it). Whoever drifts hits. A rock stair of 28 m steps close under him the whole way, with a row of clouds before every step: whoever falls out of the wind is thrown up from step to step, faster every time, or takes one of the rings by the wall back into the wind
//   900 to 1010   the crest: 130 m of air on both sides, and the ring in the rock: the wind levels out, carries him right through it and out over the snow
//   1016 to 1500  the wind lets go of him over the snow: a needle, the slope drops away, a log beside a needle, and then the avalanche breaks loose behind him, a gate of rock, a needle more and a gap to jump
//   1564 to 1896  the chase: a tower in the middle, left is open, right is short and shut with ice; two logs with a gap between them; a slit
//   1896 to 2166  off the big jump, 270 m through the air to the gate on the next peak
// x is to the left, z ahead, heights are from the shelf he starts on. On the snow they're from the snow.
const SNOW = 1016, TOP = 198; // where the ski run begins, and how high: 6 m under the crest, so nobody who comes off it low runs into its edge
const knots = [[0, -0.02], [120, -0.06], [215, -0.42], [240, -0.44], [410, -0.44], [446, -0.02], [488, -0.02], [489, -0.29], [547, -0.29], [548, -0.18], [564, -0.35], [610, -0.44], [774, -0.44], [816, -0.02], [2000, 0]];
export const LONG = 2380, EDGE = SNOW + 880, HALF = 46, CRACK = [SNOW + 488, SNOW + 548];
const JUMPS = [['mt_kicker', SNOW + 471, 0], ['mt_bigjump', EDGE - 40, 0]], WAVES = [[SNOW + 230, SNOW + 400], [SNOW + 580, SNOW + 780]];
const H = []; for (let z = 0; z <= LONG; z++) { if (z <= SNOW) { H.push(z < 1010 ? 0 : TOP); continue; } let k = 0; const u = z - SNOW; while (knots[k + 1][0] < u) k++; const [a, s] = knots[k], [b, e] = knots[k + 1]; H.push(H[z - 1] + s + (e - s) * (u - a) / (b - a) + (WAVES.some(([a, b]) => z > a && z < b) ? 0.09 * Math.sin(z / 19) : 0)); }
const MID = Array.from({ length: Math.ceil(LONG / 40) + 1 }, (_, i) => i * 40 < SNOW + 60 ? 0 : Math.round(25 * Math.sin((i - 27) * 0.42) * Math.min(1, Math.max(0, (EDGE - 60 - i * 40) / 160))));
const mid = z => { const u = Math.min(Math.max(z / 40, 0), MID.length - 1.001), i = Math.floor(u), f = u - i; return MID[i] + (MID[i + 1] - MID[i]) * f * f * (3 - 2 * f); }, h = z => H[Math.min(LONG, Math.max(0, Math.round(z)))];
const RIDGE = h(EDGE), FLOOR = RIDGE - 150, NEXT = RIDGE - 60;
// rock with a flat top: [x from, x to, z from, z to, top, size of its faces, can be climbed]. These are the edges of the snow; the rock he can touch stands 6.8 m (times the size) further out
const OUT = 6.8, STEP = 28, stair = k => [-52, 60, 500 + k * 46, 558 + k * 46, -30 + k * STEP, 1, 1];
export const ROCK = [
  [-256, 256, -40, 150, 0, 1, 1],      // the shelf
  [-256, 256, 150, 562, -40, 1, 1],    // the floor of the drop and the cleft
  [73, 256, 189, 322, 78, 2, 0], [-256, -73, 189, 322, 90, 2, 0], // the walls of the drop
  [55, 256, 329, 392, 96, 2, 0], [-256, -34, 329, 385, 104, 2, 0], // the cleft, first half
  [27, 256, 399, 455, 96, 2, 0], [-256, -55, 385, 463, 104, 2, 0], // second half
  [-200, -55, 487, 869, 330, 2.5, 0],    // the Horn
  [-160, -73, 543, 777, 420, 2.5, 0],    // and its head
  [61, 256, 487, 657, 118, 2.5, 0], [61, 256, 663, 865, 236, 2.5, 0], // the shoulder on the left
  ...[0, 1, 2, 3, 4, 5, 6, 7].map(stair),
  [-52, 60, 868, 912, 192, 1, 1], [-22, 22, 912, 1009.5, TOP + 6, 1, 1],     // the crest
  [-84, -22, 985, 1009.5, TOP + 4, 1, 1], [22, 84, 985, 1009.5, TOP + 4, 1, 1], // and its shoulders, for whoever has left it to the side
  [-256, 256, EDGE + 250, LONG + 60, NEXT, 2, 0], // the next peak
];
// a row of clouds before every step of the stair: whoever has fallen out of the wind is thrown up to the next one, faster every time
const CLOUDS = [0, 1, 2, 3, 4, 5, 6, 7].flatMap(k => [-23, 33].map((x, i) => [x, -30 + k * STEP, 526 + k * 46 + (i % 2) * 5]));
const FACES = ['mt_face_a', 'mt_face_b', 'mt_face_a', 'mt_face_c', 'mt_face_b'], LIPS = ['mt_lip_a', 'mt_lip_b', 'mt_lip_a'];
const rock = (x, z) => { let y = z > 900 && z < 1012 ? 64 : FLOOR; for (const [a, b, c, d, t] of ROCK) if (x >= a && x <= b && z >= c && z <= d && t > y) y = t; return y; };
const shape = (x, z) => { if (z < SNOW - 6 || z > EDGE) return rock(x, z); const d = Math.abs(x - mid(z)); if (z > CRACK[0] && z < CRACK[1]) return h(z) - 95; const e = Math.max(0, d - HALF), up = Math.min(1, Math.max(0, (z - SNOW - 20) / 280)); return h(Math.max(z, SNOW)) - (1 - up) * Math.min(40, e * 0.5) + up * Math.min(64, e * e * 0.021 + e * 0.35) + (d > 96 ? 9 * Math.sin(x * 0.05 + z * 0.021) : 0); };
const solid = ([a, b, c, d, t, s, up]) => { const o = OUT * s, y0 = Math.max(FLOOR, t - 420) - 20; return { x: (a + b) / 2, z: (c + d) / 2, y: (t + y0) / 2, hx: (b - a) / 2 + o, hz: (d - c) / 2 + o, hy: (t - y0) / 2, open: 1, roof: 1, cliff: up ? 1 : 0, kind: 'rock', own: 1 }; };
// the pieces of paper rock along every edge, only where one can see them
function dress(ground, r) {
  const side = q => (q[0] + q[1]) / 2 + (q[1] - q[0]) / 2 * Math.sign(q[0] + q[1]), P = [], put = (n, x, y, z, k, t, far) => P.push([n, x, y - ground(x, z), z, k, t, far]), inside = (x, y, z, me) => ROCK.some(q => q !== me && x > q[0] - 3 && x < q[1] + 3 && z > q[2] - 3 && z < q[3] + 3 && q[4] > y);
  for (const q of ROCK) { const [a, b, c, d, t, s] = q, deep = Math.max(FLOOR - 29 * s, t - (t > 200 ? 420 : 175)); for (const [ax, az, bx, bz, ox, oz] of [[a, c, b, c, 0, -1], [b, c, b, d, 1, 0], [a, d, a, c, -1, 0]]) { // (the back of a rock is never seen: he only ever flies away from it)
    if (ox && Math.abs(ax) > 200 || ox * side(q) > 100) continue; const l = Math.hypot(bx - ax, bz - az) + 9 * s, wide = ox === 0 && l > 180, L = wide ? 200 : l, turn = Math.atan2(-ox, -oz), mx = wide ? Math.sign(ax + bx) * (Math.min(Math.abs(ax), Math.abs(bx)) + 96) * (ax + bx ? 1 : 0) : (ax + bx) / 2, mz = (az + bz) / 2, ux = Math.abs(oz), uz = Math.abs(ox);
    // near the edge the pieces are small and close, further down, where he only looks past, twice the size with their fronts in the same plane
    const row = (k, y, hh, off, names) => { const n = Math.max(1, Math.ceil((L - 1) / (23.5 * k))); for (let i = 0; i < n; i++) { const u = L * ((i + 0.5) / n - 0.5), X = mx + ux * u + ox * off, Z = mz + uz * u + oz * off; if (!inside(X, y + hh - 1, Z, q)) put(names[Math.floor(r() * names.length)], X, y, Z, k, turn, names === LIPS && s === 1 && c > 500 && c < 860 ? 240 : c > 860 && names === FACES ? 400 : undefined); /* the sides of the crest are behind the stair until he is nearly up */ } };
    row(s, t + 0.25 - 4.95 * s, 5 * s, 3.6 * s, LIPS); let y = t - 34.9 * s; for (let j = 0; j < (s > 1 ? 99 : 2) && y > deep; j++, y -= 30 * s) row(s, y, 30 * s, 4.4 * s, FACES); if (s === 1) for (y -= 30; y > deep; y -= 60) row(2, y, 60, 1.8, FACES); } }
  const green = [['mt_grass', 5, 4], ['mt_scrub', 3, 5], ['mt_rocks', 2, 6], ['mt_flower', 4, 3], ['mt_grass', 6, 4], ['mt_dwarf', 2, 7], ['mt_rocks', 3, 5]];
  for (const [a, b, c, d, t, s] of ROCK) { if (s > 1 || t > 200) continue; const A = Math.max(a, -90) - 3, B = Math.min(b, 90) + 3, n = Math.min(34, Math.ceil((B - A) * (d - c) / 420)); if (B - A < 10) continue; for (let k = 0; k < n; k++) { const x = A + r() * (B - A), z = c - 3 + r() * (d - c + 6), [name, m, w] = green[Math.floor(r() * green.length)]; for (let i = 0; i < m; i++) { const X = x + (r() - 0.5) * 2 * w, Z = z + (r() - 0.5) * 2 * w; if (X > A && X < B && Z > c - 3 && Z < d + 3 && Math.abs(rock(X, Z) - t) < 1) P.push([name, X, -0.1, Z, 0.8 + r() * 0.5, r() * 6.28]); } } }
  for (const [x, y, z] of CLOUDS) put('mt_cloud', x, y - 4, z, 1.65, 0, 240);
  // the ski run: the wall he flies off, poles along the way, trees and tops beside it
  const lay = (n, x, z, k = 1, t = 0, y = 0) => P.push([n, x, y, z, k, t]);
  for (const [z, x0, y, far] of [[SNOW - 2, 0, TOP, 1], [CRACK[1] + 4, mid(CRACK[1]), h(CRACK[1] + 4), 0]]) { for (let i = -2; i <= 2; i++) put(LIPS[(i + 6) % 3], x0 + i * 23.5, y - 4.7, z - 3.6, 1, 0); if (!far) for (let i = -4; i <= 4; i++) for (let j = 0; j < 3; j++) put(FACES[(i + j + 9) % 3], x0 + i * 23.5, y - 34.7 - 30 * j, z - 4.4, 1, 0, 400); else for (let i = -4; i <= 4; i++) for (let j = 0; j < 4; j++) put(FACES[(i + j + 9) % 3], x0 + i * 47, y - 64 - 60 * j - Math.min(40, Math.max(0, Math.abs(i) * 47 - 70) * 0.5), z - 6, 2, 0, 400); }
  const crack = z => z > CRACK[0] - 30 && z < CRACK[1] + 20;
  for (let z = SNOW + 30; z < EDGE - 90; z += 46) if (!crack(z)) for (const s of [-1, 1]) lay(s > 0 ? 'mt_poles' : 'mt_poles_b', mid(z) + s * (HALF + 3), z, 1.3, s > 0 ? 0 : Math.PI);
  for (let z = SNOW + 40, i = 0; z < EDGE - 20; z += 31, i++) { if (crack(z)) continue; const s = i % 2 ? 1 : -1, x = mid(z) + s * (HALF + 22 + r() * 26); lay(i % 3 ? 'mt_deadtree' : 'mt_summit', x, z, i % 3 ? 1 + r() * 0.7 : 0.8 + r() * 0.5, r() * 6.28, -0.5); for (let k = 0; k < 3; k++) lay(['mt_rocks', 'mt_dwarf', 'mt_rocks'][k], mid(z) - s * (HALF + 8 + r() * 30), z + r() * 22, 0.9 + r() * 0.6, r() * 6.28, -0.1); }
  for (let i = 0; i < 34; i++) { const s = i % 2 ? -1 : 1, z = 40 + (i >> 1) * 130, y = z < 480 ? -110 : z < SNOW ? -60 : Math.max(FLOOR, h(z) - 40); put('mt_peaks', s * (244 + 12 * Math.sin(i * 2.3)), y, z, 1.9 + 0.6 * Math.sin(i * 1.7), s * 1.57); }
  for (const [x, y, z, k, t] of [[-112, 418, 610, 3, 0.3], [-108, 418, 700, 2.4, 1.4], [-90, 328, 830, 1.8, 2.2], [-100, 328, 520, 1.6, 0.9], [96, 76, 250, 1.5, 0.8], [-110, 88, 270, 1.7, 2.1], [-86, 102, 360, 1.4, 0.2], [92, 94, 420, 1.6, 1.1], [80, NEXT - 2, EDGE + 420, 2.4, 0.5], [-90, NEXT - 2, EDGE + 440, 3, 1.9]]) put('mt_summit', x, y, z, k, t);
  for (const [x, back, k] of [[-300, 60, 2.6], [-205, 20, 3], [-125, 0, 2.2], [130, 0, 2.4], [215, 25, 3.1], [310, 60, 2.7]]) put('mt_peaks', x, NEXT - 20, LONG - back, k, 0); // more tops behind the last one, so it isn't the edge of the world
  return P;
}
const arm = (x, y, z, o) => ({ on: 'arm', x, y, z, owner: o }), wire = (x, y, z, l, r) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[l[0], l[1]], [x, y + 1], [r[0], r[1]]] });
// a tower: 60 m a story, every second one turned round so its ledges and arms change sides
const tower = (x, z, n, y0, first = 0) => Array.from({ length: n + 2 }, (_, i) => [i === 0 ? 'mt_tower_foot' : i === n + 1 ? 'mt_tower_top' : i % 2 ? 'mt_tower_mid_a' : 'mt_tower_mid_b', x, y0 + i * 60, z, (first + (i >> 1)) % 2 * 2, 1]);
const at = (n, dx, y, z, t = 0, s = 1) => [n, Math.round(mid(z) + dx), y, z, t, s], slit = (dx, z, gap, s = 1) => [at('mt_fin', dx + gap / 2, -6 * s, z, 0, s), at('mt_fin', dx - gap / 2, -6 * s, z, 2, s)];
export const HORN = {
  area: 'mountains', art: 'alps', name: 'The Horn', long: LONG, wide: 128, sets: ['ground', 'peak', 'avalanche'], ways: [0, 1, 2].map(() => MID), height: H, exit: NEXT, land: { shape, sunk: 2.5, floor: FLOOR, far: 800 }, dress, start: [0, 42, 34], goal: [0, EDGE + 270], skill: 'dash',
  climb: [[482, -14], [850, 190], [900, 200], [1000, 206]],
  ski: { mid: MID, soft: 60, runs: [{ from: SNOW + 0.5, to: CRACK[0], half: HALF }, { from: CRACK[1], to: EDGE, half: HALF }], ramps: JUMPS.map(([n, z, dx]) => [n === 'mt_kicker' ? [0, 0.1, 0.35, 0.95, 1.7, 2.6, 3.75, 5.1, 6.7, 8.5, 9.9] : [1.7, 1.7, 1.7, 1.7, 1.9, 2.8, 4, 5.4, 7, 8.8, 10.8, 13, 15.5, 18.2, 21.2, 24.4, 26], Math.round(mid(z) + dx), z, n === 'mt_kicker' ? 24 : 30, n === 'mt_kicker' ? 34 : 80, n === 'mt_kicker' ? 0.62 : 0.9]) },
  chase: { from: SNOW + 300, front: SNOW + 226, to: EDGE + 40, mid: MID, half: 66, line: h, edge: EDGE },
  show: JUMPS.map(([n, z, dx]) => [n, Math.round(mid(z) + dx), -0.3, z, 1, 0]), rush: [-14, -22, 452],
  pieces: [
    // a needle in the right lane of the drop: whoever only holds Grab and never steers flies into it
    { kit: 'set', fit: 1, at: [['mt_needle_a', -24, -40, 250, 0, 1.1]] },
    { kit: 'put', at: ROCK.map(solid).concat(CLOUDS.map(([x, y, z]) => ({ x, y: y + 4, z, hx: 29, hy: 4, hz: 13, roof: 1, boing: 44, kind: 'bouncy', own: 1 }))) },
    { kit: 'set', fit: 1, at: [
      ['mt_vault', 2, 0.01, 104, 0, 1], ['mt_curtain', 25, 16, 104, 0, 1],
      ...tower(0, 246, 1, -40), ['mt_needle_a', 58, -40, 286, 2, 0.8], ['mt_overhang', -59, -8, 262, 2, 0.75],
      ['mt_overhang', 41, -10, 352, 0, 0.8], ['mt_overhang', 13, -8, 432, 0, 0.9], ['mt_beam', -14, -36, 430, 0, 1.2],
      ['mt_overhang', 50, 64, 624, 0, 1], ['mt_overhang', -48, 100, 672, 2, 1], ['mt_needle_a', -12, 82, 716, 0, 1], ['mt_overhang', -48, 215, 770, 2, 1.1], ['mt_overhang', 50, 181, 808, 0, 0.7], ['mt_overhang', -48, 181, 808, 2, 0.7], ['mt_beam', 1, 187.5, 808, 0, 1],
      ['mt_eye', 0, 188, 940, 0, 1],
      at('mt_needle_a', -14, 0, SNOW + 92), ...slit(12, SNOW + 182, 42, 0.55), at('mt_beam', 24, -1, SNOW + 262), at('mt_needle_b', -25, 0, SNOW + 255, 2),
      at('mt_needle_a', 22, 0, SNOW + 432, 2), at('mt_fin', 26, -3.3, SNOW + 330, 0, 0.55), at('mt_fin', -31, -3.3, SNOW + 337, 2, 0.55),
      at('mt_tower_foot', 0, -12, SNOW + 620), at('mt_tower_mid_a', 0, 48, SNOW + 620), at('mt_tower_top', 0, 108, SNOW + 620, 2), at('mt_curtain', -39, -3, SNOW + 608),
      at('mt_beam', 28, -1, SNOW + 696), at('mt_beam', -30, -1, SNOW + 697), ...slit(6, SNOW + 770, 36),
      ...tower(-36, EDGE + 104, 2, FLOOR - RIDGE), ...tower(38, EDGE + 180, 1, FLOOR - RIDGE) ] },
    { kit: 'pins', at: [ wire(0, 6, 176, [59, 20], [-59, 26]), wire(16, 2, 326, [41, 14], [-13, 20]), wire(4, 6, 392, [13, 18], [-13, 20]), wire(-14, 8, 470, [13, 20], [-41, 24]), wire(4, 52, 536, [44, 60], [-38, 66]), wire(-4, 82, 592, [44, 90], [-38, 96]), wire(4, 114, 650, [44, 116], [-38, 128]), wire(-4, 146, 708, [44, 156], [-38, 160]), wire(4, 178, 764, [44, 190], [-38, 194]), wire(0, 212, 822, [44, 224], [-38, 226]), wire(6, 240, 878, [44, 234], [-38, 254]),
      ...[[-30, CRACK[0] + 8], [30, CRACK[0] + 36]].map(([dx, z]) => ({ on: 'pole', x: Math.round(mid(z) + dx), y: 34, z, foot: -60, up: 36 })) ] },
    { kit: 'wind', kept: 1, at: 488, to: 1000, path: [[488, -14, -8], [578, -3, 47], [669, 7, 107], [760, -5, 166], [850, -2, 215], [900, 0, 228], [945, 0, 229], [1000, 0, 226]], ringsAt: [488, 533, 578, 624, 669, 740, 780, 850, 895, 940], low: [[-34, 97, 682], [32, 153, 774], [-32, 181, 820], [26, 208, 876]] },
    { kit: 'spools', at: [[-38, -16, 300], [18, -20, 352], [-15, 133, 722], [0, 180, 814], [0, 226, 986], [mid(SNOW + 200) + 14, 5, SNOW + 200], [mid(SNOW + 620) - 38, 5, SNOW + 620], [0, 5, EDGE - 70], [0, 40, EDGE + 80]] },
  ],
};
