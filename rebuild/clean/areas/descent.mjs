// The test slope: skiing, the ski jump and the avalanche, laid by hand. It comes again and again, each time further down the mountain. On skis he makes 80 to 100 m a second, so what asks for an answer stands 90 to 100 m apart.
//   0 to 48      the start: he swings out over an edge and drops onto the snow
//   48 to 400    learning to carve: a needle that leans over the way, a log on the left with a needle on the right, a slit 24 m wide
//   420 to 524   the first jump: a gap of 60 m. The ramp in the middle carries him over, and so does a jump right at the edge
//   640          the avalanche breaks loose behind him, and the camera shows it once
//   640 to 1090  the chase: right, left, a tower in the middle (left is open, right is short and shut with ice), a log across the whole run, a slit
//   1110 to 1212 the second jump, with the ramp on the left
//   1212 to 1600 under two rocks that hang low, two needles, and a slit with a log in it
//   1610 to 1708 the big jump off the ridge. The avalanche goes over the edge behind him, he goes on through the air to the next peak, 270 m away
const knots = [[0, 0], [43, 0], [44, -2], [48, -2], [49, -0.2], [90, -0.32], [130, -0.44], [370, -0.44], [416, -0.02], [464, -0.02], [465, -0.18], [524, -0.18], [540, -0.35], [585, -0.44], [1064, -0.44], [1100, -0.02], [1152, -0.02], [1153, -0.18], [1212, -0.18], [1228, -0.35], [1270, -0.46], [1562, -0.46], [1612, -0.02], [1980, 0]];
export const LONG = 1980, EDGE = 1708, HALF = 46, CRACKS = [[464, 524], [1152, 1212]];
const JUMPS = [['mt_kicker', 447, 0], ['mt_kicker', 1135, 14], ['mt_bigjump', 1668, 0]], WAVES = [[100, 360], [660, 1040], [1290, 1540]];
const H = [0]; for (let z = 1, k = 0; z <= LONG; z++) { while (knots[k + 1][0] < z) k++; const [a, s] = knots[k], [b, e] = knots[k + 1]; H.push(H[z - 1] + s + (e - s) * (z - a) / (b - a) + (WAVES.some(([a, b]) => z > a && z < b) ? 0.09 * Math.sin(z / 19) : 0)); } // and long waves in the snow, so he leaves it now and then
const MID = Array.from({ length: Math.ceil(LONG / 40) + 1 }, (_, i) => i < 2 || i > 38 ? 0 : Math.round(25 * Math.sin((i - 1.6) * 0.42) * (i > 37 ? 0.5 : 1)));
const mid = z => { const u = Math.min(Math.max(z / 40, 0), MID.length - 1.001), i = Math.floor(u), f = u - i; return MID[i] + (MID[i + 1] - MID[i]) * f * f * (3 - 2 * f); }, h = z => H[Math.min(LONG, Math.max(0, Math.round(z)))];
const TOP = h(EDGE), FLOOR = TOP - 190, NEXT = TOP - 60;
const shape = (x, z) => { if (z > EDGE) return FLOOR; const d = Math.abs(x - mid(z)); if (CRACKS.some(([a, b]) => z > a && z < b)) return h(z) - 95; if (z < 3) return FLOOR - NEXT; if (z < 46) return h(z) + Math.max(0, Math.abs(x) - 60) * 0.5; const e = Math.max(0, d - HALF); return h(z) + Math.min(64, e * e * 0.021 + e * 0.35) + (d > 96 ? 9 * Math.sin(x * 0.05 + z * 0.021) : 0); };
const at = (n, dx, y, z, t = 0, s = 1) => [n, Math.round(mid(z) + dx), y, z, t, s];
const slit = (dx, z, gap) => [at('mt_fin', dx + gap / 2, -6, z), at('mt_fin', dx - gap / 2, -6, z, 2)];
const LIPS = ['mt_lip_a', 'mt_lip_b', 'mt_lip_a'], FACES = ['mt_face_a', 'mt_face_b', 'mt_face_c'];
function dress(ground, r) {
  const P = [], put = (n, x, z, k = 1, t = 0, y = 0) => P.push([n, x, y, z, k, t]), abs = (n, x, y, z, k, t) => P.push([n, x, y - ground(x, z), z, k, t]);
  for (const [, z] of [[0, 4], ...CRACKS]) for (let i = -4; i <= 4; i++) { const x = mid(z) + i * 23.5, y = h(z); if (Math.abs(i) < 3) abs(LIPS[(i + 6) % 3], x, y - 4.7, z - 3.6, 1, 0); for (let j = 0; j < 3; j++) abs(FACES[(i + j + 9) % 3], x, y - 34.7 - 30 * j, z - 4.4, 1, 0); } // the wall he flies at
  for (let z = 70; z < EDGE - 100; z += 46) if (!CRACKS.some(([a, b]) => z > a - 30 && z < b + 20)) for (const s of [-1, 1]) put(s > 0 ? 'mt_poles' : 'mt_poles_b', mid(z) + s * (HALF + 3), z, 1.3, s > 0 ? 0 : Math.PI);
  for (let z = 80, i = 0; z < EDGE - 20; z += 31, i++) { if (CRACKS.some(([a, b]) => z > a - 24 && z < b + 14)) continue; const s = i % 2 ? 1 : -1, x = mid(z) + s * (HALF + 22 + r() * 26); put(i % 3 ? 'mt_deadtree' : 'mt_summit', x, z, i % 3 ? 1 + r() * 0.7 : 0.8 + r() * 0.5, r() * 6.28, -0.5); for (let k = 0; k < 3; k++) put(['mt_rocks', 'mt_dwarf', 'mt_rocks'][k], mid(z) - s * (HALF + 8 + r() * 30), z + r() * 22, 0.9 + r() * 0.6, r() * 6.28, -0.1); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? -1 : 1, z = 60 + (i >> 1) * 130; abs('mt_peaks', s * (236 + 16 * Math.sin(i * 2.3)), Math.max(FLOOR, h(z) - 40), z, 1.9 + 0.6 * Math.sin(i * 1.7), s * 1.57); }
  return P;
}
const tower = (x, z, n, y0) => Array.from({ length: n + 2 }, (_, i) => [i === 0 ? 'mt_tower_foot' : i === n + 1 ? 'mt_tower_top' : i % 2 ? 'mt_tower_mid_a' : 'mt_tower_mid_b', x, y0 + i * 60, z, (i >> 1) % 2 * 2, 1]);
export const DESCENT = {
  area: 'mountains', art: 'alps', name: 'Test slope', long: LONG, wide: 128, sets: ['ground', 'peak', 'avalanche'], ways: [0, 1, 2].map(() => MID), height: H, exit: NEXT, land: { shape, floor: FLOOR }, dress, start: [0, 22, 34], goal: null, skill: 'dash',
  ski: { mid: MID, soft: 60, runs: [{ from: 48.5, to: CRACKS[0][0], half: HALF }, { from: CRACKS[0][1], to: CRACKS[1][0], half: HALF }, { from: CRACKS[1][1], to: EDGE, half: HALF }], ramps: JUMPS.map(([n, z, dx]) => [n === 'mt_kicker' ? [0, 0.1, 0.35, 0.95, 1.7, 2.6, 3.75, 5.1, 6.7, 8.5, 9.9] : [1.7, 1.7, 1.7, 1.7, 1.9, 2.8, 4, 5.4, 7, 8.8, 10.8, 13, 15.5, 18.2, 21.2, 24.4, 26], Math.round(mid(z) + dx), z, n === 'mt_kicker' ? 24 : 30, n === 'mt_kicker' ? 34 : 80, n === 'mt_kicker' ? 0.62 : 0.9]) },
  chase: { from: 640, front: 566, to: EDGE + 40, mid: MID, half: 66, line: h, edge: EDGE },
  show: JUMPS.map(([n, z, dx]) => [n, Math.round(mid(z) + dx), -0.3, z, 1, 0]),
  pieces: [
    { kit: 'set', at: [
      at('mt_needle_a', -17, 0, 190), at('mt_beam', 24, -1, 280), at('mt_needle_b', -26, 0, 286, 2), ...slit(8, 366, 24),
      at('mt_needle_a', -13, 0, 740), at('mt_needle_a', 15, 0, 832, 2), at('mt_tower_foot', 0, -12, 930), at('mt_tower_mid_a', 0, 48, 930), at('mt_tower_top', 0, 108, 930, 2), at('mt_curtain', -39, -3, 918),
      at('mt_beam', 21.8, -1, 1008), at('mt_beam', -21.8, -1, 1008), ...slit(6, 1076, 26),
      at('mt_overhang', 46, 14, 1300), at('mt_overhang', -46, 14, 1312, 2), at('mt_needle_a', 17, 0, 1390, 2), at('mt_needle_a', -16, 0, 1480), ...slit(9, 1566, 26), at('mt_beam', 9, -1, 1563, 0, 0.58),
      ...tower(-38, EDGE + 98, 2, FLOOR - TOP), ...tower(44, EDGE + 172, 1, FLOOR - TOP) ] },
    { kit: 'pins', at: [[-30, 472], [30, 500], [-28, 1160], [34, 1184]].map(([dx, z]) => ({ on: 'pole', x: Math.round(mid(z) + dx), y: 34, z, foot: -60, up: 36 })).concat([[36, 1090], [-36, 1520]].map(([dx, z]) => ({ on: 'pole', x: Math.round(mid(z) + dx), y: 34, z, foot: -2, up: 36 }))) },
    { kit: 'spools', at: [[mid(240), 5, 240], [mid(600), 5, 600], [mid(960) + 34, 5, 960], [mid(1250), 5, 1250], [0, 60, EDGE + 72]] },
  ],
};
