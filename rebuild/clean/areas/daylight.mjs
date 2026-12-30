// Atlantis 1, laid by hand: down into the dark, and then all the way up to the light. The trench is 170 m deep, the reef climbs out of it in six steps, and from the top a current throws him up over the crest of the reef, 230 m higher, and dives down the other side with him.
//   0 to 70       the last lit ledge, 60 m over the floor of the trench
//   70 to 460     along the floor, 56 m between walls of sponge, round to the left: two marble columns that lean over the way, a giant shell to fly through with the speed-up in it, a sea fan with four holes, a red chest that shuts the short side
//   460 to 960    the steps: 28 m up each time. A pin hangs before and behind every edge, high enough to swing right over it, and at the foot of each step lie jellyfish that throw up whoever comes in low. On the steps something to thread: antler coral, an arch, plates to land on
//   960 to 1150   the reef, in full light: a fan as big as a house, with four holes
//   1150 to 1440  the current: 230 m up between two towers grown over with coral, and a sea fan 160 m high stands right in it: which of its four holes?
//   1440 to 1500  the crest, right under the surface
//   1500 to 1830  the current bends and dives, between towers of coral that get lower and through another fan, down to the bay
//   1890          the gate, with the temple behind it
// x is to the left, z ahead, heights are from the floor of the trench, and those of the pieces and pins from the floor under them.
const TOP = 60, RISE = 28, STEP = [460, 540, 620, 700, 780, 860], RIM = RISE * 6, CUR = 1150, LIP = 1440, UP = RIM + 230, DROP = 1500, BAY = UP - 100, END = 1890, LONG = 2300, W = 28, STOREY = 42, BACK = 17; // every storey of the trench's walls stands back from the one below, so nobody hangs under its edge. The steps climb between them: the higher he is, the wider it gets
const LAST = STEP[STEP.length - 1], floor = z => { if (z < 66) return TOP; if (z >= LIP) return z < DROP ? UP : BAY; let y = 0; for (const s of STEP) if (z >= s) y += RISE; return y; };
const shape = (x, z) => { const a = Math.abs(x), y = floor(z); if (z > LAST + 30) return y + Math.max(0, a - 70) * (z < LIP ? 0.25 : 0.1) * Math.min(1, (z - LAST - 30) / 80); const up = Math.floor((a - W - 25) / BACK) + 1; return a > W + 25 ? Math.max(y, Math.min(RIM, up * STOREY)) : y; };
const wide = y => W + BACK * Math.floor((y + 14) / STOREY); // from the middle to the wall, at this height
const H = Array.from({ length: LONG + 1 }, (_, z) => floor(z));
const SIDE = i => i % 2 ? 'at_side_a' : 'at_side_b', walls = [];
for (let z = 84, i = 0; z < LAST + 40; z += 32, i++) for (const s of [1, -1]) for (let y = 0; y < RIM / STOREY; y++) if ((y + 1) * STOREY > floor(z + 16)) walls.push([SIDE(i + y + (s > 0 ? 0 : 1)), s * (W + 13 + y * BACK), y * STOREY - 16.5 - floor(z) || 0.01, z, s > 0 ? 1 : 3, 1, 2]);
// the faces of the steps: the same sponge, turned toward him. Only to look at: what he runs into is the step itself, and there he scrambles up. It costs him his speed; two air jumps over the edge keep it
const dress = ground => { const P = []; for (const [k, z] of STEP.entries()) for (let x = -32 * Math.ceil(wide(RISE * k) / 32), i = 0; x <= wide(RISE * k) + 16; x += 32, i++) P.push([SIDE(k + i), x, RISE * (k + 1) - 59 - ground(x, z - 8), z - 8, 1, 0]);
  for (let y = 0; y < 5; y++) for (let x = -112; x <= 112; x += 32) P.push([SIDE(y + (x + 112) / 32), x, UP - 59 - y * 50 - ground(x, LIP - 7 - y * 4), LIP - 7 - y * 4, 1, 0]); // and the last wall, up to the surface
  for (const x of [-272, -208, -144, 144, 208, 272]) for (let y = 0; y < 3; y++) P.push([SIDE(y + (x + 272) / 64), x, UP - 118 - y * 100 - ground(x, LIP - 12), LIP - 12, 2, 0]);
  for (const [x, y, z] of JELLIES) P.push(['at_jelly', x, 7, z, 1.5, 0]);
  for (const [x, y, z] of FLINGS) P.push(['at_jelly', x, 9, z, 2, 0]);
  for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, z = 90 + i * 43 + 20, x = s * (158 + 34 * Math.sin(i * 2.1)); P.push([['at_stag', 'at_tubes', 'at_table', 'at_brain', 'at_bigfan'][(i * 3) % 5], x, 0, z, 2.6 + 0.6 * Math.sin(i * 1.3), i % 5 ? i : 0, 330]); } // a forest of coral on the ground on both sides of the trench, for whoever flies above its edge
  return P; };
// a jellyfish left and right at the foot of every step: whoever comes in low lands on it and is thrown over the edge with all his speed. It takes steering, the middle is open
const JELLIES = STEP.flatMap((z, k) => (k < 3 ? [-17, 19] : [-52, -17, 19, 54]).map((x, i) => [x, RISE * k, z - 44 - (i + k) % 2 * 9]));
// three big ones under the current: whoever falls out of it is flung back up along the last wall
const FLINGS = [-44, 0, 44].map(x => [x, RIM, LIP - 31]);
const step = (z, y, to, h = RISE) => ({ x: 0, z: (z - 7 + to) / 2, y: y - h / 2, hx: 128, hy: h / 2, hz: (to - z + 7) / 2, open: 1, roof: 1, cliff: 1, kind: 'rock', own: 1 });
const tower = (x, z, n, t = 0) => Array.from({ length: n + 2 }, (_, i) => ['at_tower_' + (i === 0 ? 'foot' : i === n + 1 ? 'top' : i % 2 ? 'mid_a' : 'mid_b'), x, i * 60 + 0.01, z, (t + (i >> 1) % 2 * 2) % 4, 1, 2]);
const wire = (x, y, z, w = 42, h = 0) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[w, y + 8 + h], [x, y + 1], [-w, y + 8 + h]] }), pole = (x, y, z) => ({ on: 'pole', x, y, z, foot: 0, up: y + 2 });
// where the current goes after the crest: it bends down slowly, or he would fly out of it
const DIVE = Array.from({ length: 10 }, (_, i) => { const u = i * 40; return [1470 + u, Math.round(7 * Math.sin(u / 70)), UP + 34 - (u < 180 ? u * u / 1000 : 32.4 + (u - 180) * 0.36)]; });
export const DAYLIGHT = {
  area: 'atlantis', art: 'trench', then: [[820, 'reef']], past: 'daylight', name: 'Daylight', long: LONG, wide: 128, sets: ['seawalls', 'seat'], bends: [[110, 300, 46], [310, 450, -30]], height: H, exit: BAY, land: { shape, sunk: 2.5, floor: -30 }, dress, start: [0, 42, 34], goal: [0, END], skill: 'jump',
  rush: [0, 52, 262],
  pieces: [
    { kit: 'set', fit: 1, kind: 'coral', at: walls.concat([
      ['at_lean', 4, 0, 136, 0, 1.4], ['at_lean', -6, 0, 192, 2, 1.4], ['at_tubes', 0, -21, 250, 0, 1.2], ['at_shell', 0, 18, 250, 0, 1.3], ['at_bigfan', 21, 0, 354, 0, 1.25], ['at_chest', 21, 0, 412, 0, 1], ['at_tubes', -16, 0, 408, 0, 1],
      ['at_stag', 6, 0, 500, 0, 0.9], ['at_coralarch', 0, 0, 650, 0, 1.15], ['at_table', 30, 0, 812, 0, 1], ['at_brain', -30, 0, 915, 0, 1.2],
      ['at_bigfan', 1, 0, 1023, 0, 1.7], ['at_stag', 50, 0, 960, 0, 1.6], ['at_tubes', -86, 0, 960, 0, 1.6], ['at_brain', 72, 0, 1040, 0, 1.8], ['at_table', -70, 0, 1050, 0, 1.9], ['at_stag', 92, 0, 1100, 0, 1.9], ['at_coralarch', -84, 0, 1130, 1, 1.3], ['at_tubes', 70, 0, 1150, 0, 1.3], ...tower(100, 1000, 1), ...tower(-104, 1090, 1, 2),
      ['at_stag', -44, 0, 1172, 0, 1.8], ['at_tubes', 46, 0, 1196, 0, 2], ...tower(62, 1262, 3), ...tower(-62, 1262, 3, 2), ...tower(0, CUR + 246, 1).slice(0, 2), ['at_tower_mid_b', 0, 120, CUR + 246, 0, 1, 2], ['at_bigfan', 0, 178, CUR + 246, 0, 2], ['at_tubes', 44, 0, 1462, 0, 1.4], ['at_stag', -46, 0, 1470, 0, 1.5],
      ...[[1565, 2], [1650, 1], [1735, 1], [1820, 0]].flatMap(([z, n], i) => [...tower(60, z, n, i % 2 * 2), ...tower(-60, z, n, 2 - i % 2 * 2)]), ['at_bigfan', 0, 26, 1692, 0, 2] ]) },
    { kit: 'put', at: [...JELLIES.map(([x, y, z]) => ({ x, y: y + 11, z, hx: 15, hy: 7, hz: 15, roof: 1, boing: 48, kind: 'bouncy', own: 1 })), ...FLINGS.map(([x, y, z]) => ({ x, y: y + 14, z, hx: 22, hy: 9, hz: 24, roof: 1, boing: 112, kind: 'bouncy', own: 1 })), ...STEP.map((z, k) => step(z, RISE * (k + 1), (STEP[k + 1] || LIP) - 7)), step(LIP, UP, DROP, UP - RIM)] },
    { kit: 'wind', kept: 1, at: CUR, to: 1830, path: [[CUR, 0, RIM + 34], [CUR + 70, 0, RIM + 72], [CUR + 150, 0, RIM + 150], [CUR + 240, 0, RIM + 236], [LIP, 0, UP + 34], ...DIVE], ringsAt: [CUR, CUR + 70, CUR + 140, CUR + 200, LIP - 16, 1478, 1512, 1546, 1580, 1614, 1648, 1682, 1720, 1760, 1800], low: [] },
    { kit: 'pins', at: [ wire(-10, 54, 104), wire(14, 54, 160), wire(-12, 54, 214), wire(0, 60, 300), wire(-6, 50, 372), wire(4, 72, 438),
      ...STEP.flatMap((z, k) => [wire(k % 2 ? 8 : -8, 54, z + 22, wide(RISE * k + 98) + 14), ...(k < 5 ? [wire(k % 2 ? -4 : 4, 72, z + 58, wide(RISE * k + 112) + 14)] : [])]),
      pole(-14, 50, 930), pole(24, 52, 978), pole(-20, 50, 1068), pole(12, 48, 1116), pole(10, 46, LIP + 40), wire(0, 90, 1580, 44), wire(8, 72, 1650, 44), wire(-8, 64, 1735, 44), wire(0, 56, 1820, 44) ] },
    { kit: 'spools', at: [[0, 40, 92], [0, 30, 250], [0, 20, 440], [0, 60, 460], [0, 60, 590], [0, 60, 720], [0, 60, 850], [0, 40, 1020]] },
  ],
};
