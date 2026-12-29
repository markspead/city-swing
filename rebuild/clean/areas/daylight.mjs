// Atlantis 1, laid by hand: down into the dark, and then all the way up to the light. The trench is 170 m deep, the reef climbs out of it in four steps, each as high as a house, and from the top a current throws him up to the surface.
//   0 to 70       the last lit ledge, 60 m over the floor of the trench
//   70 to 460     along the floor, 56 m between walls of sponge, round to the left: two marble columns that lean over the way, a giant shell to fly through with the speed-up in it, a sea fan with four holes, a red chest that shuts the short side
//   460 to 960    the steps: 42 m up each time. A swing and two air jumps, or from ledge to ledge up the coral. On each step something to thread: antler coral, an arch, plates to land on
//   960 to 1150   the reef, in full light: a fan as big as a house, with four holes
//   1150 to 1380  the current: 150 m up between two towers grown over with coral, and a sea fan 160 m high stands right in it: which of its four holes?
//   1380 to 1540  the shallows under the surface, and the gate, with the temple behind it
// x is to the left, z ahead, heights are from the floor of the trench, and those of the pieces and pins from the floor under them.
const TOP = 60, RISE = 42, STEP = [460, 590, 720, 850], RIM = RISE * 4, CUR = 1150, LIP = 1376, UP = RIM + 150, END = 1510, LONG = 1920, W = 28, BACK = 17; // every storey of the trench's walls stands back from the one below, so nobody hangs under its edge
const LAST = STEP[3], floor = z => { if (z < 66) return TOP; if (z >= LIP) return UP; let y = 0; for (const s of STEP) if (z >= s) y += RISE; return y; };
const shape = (x, z) => { const a = Math.abs(x), y = floor(z); if (z > LAST + 30) return y + Math.max(0, a - 70) * (z < LIP ? 0.25 : 0.1) * Math.min(1, (z - LAST - 30) / 80); const up = Math.floor((a - W - 25) / BACK) + 1; return a > W + 25 ? Math.min(RIM, y + up * RISE) : y; };
const H = Array.from({ length: LONG + 1 }, (_, z) => floor(z));
const SIDE = i => i % 2 ? 'at_side_a' : 'at_side_b', walls = [];
for (let z = 84, i = 0; z < LAST + 40; z += 32, i++) for (const s of [1, -1]) for (let y = 0; y < Math.round((RIM - floor(z)) / RISE); y++) walls.push([SIDE(i + y + (s > 0 ? 0 : 1)), s * (W + 13 + y * BACK), y * RISE - 16.5, z, s > 0 ? 1 : 3, 1, ...(y ? [2] : [])]);
// the faces of the steps: the same sponge, turned toward him. Only to look at: what he runs into is the step itself, and there he scrambles up. It costs him his speed; two air jumps over the edge keep it
const dress = ground => { const P = []; for (const [k, z] of STEP.entries()) for (const x of [-32, 0, 32]) P.push([SIDE(k + Math.abs(x) / 32), x, RISE * (k + 1) - 59 - ground(x, z - 8), z - 8, 1, 0]);
  for (let y = 0; y < 3; y++) for (let x = -112; x <= 112; x += 32) P.push([SIDE(y + (x + 112) / 32), x, UP - 59 - y * 50 - ground(x, LIP - 7 - y * 4), LIP - 7 - y * 4, 1, 0]); // and the last wall, up to the surface
  return P; };
const step = (z, y, to, h = RISE) => ({ x: 0, z: (z - 7 + to) / 2, y: y - h / 2, hx: 128, hy: h / 2, hz: (to - z + 7) / 2, open: 1, roof: 1, cliff: 1, kind: 'rock', own: 1 });
const tower = (x, z, n, t = 0) => Array.from({ length: n + 2 }, (_, i) => ['at_tower_' + (i === 0 ? 'foot' : i === n + 1 ? 'top' : i % 2 ? 'mid_a' : 'mid_b'), x, i * 60 + 0.01, z, (t + (i >> 1) % 2 * 2) % 4, 1, 2]);
const wire = (x, y, z, w = 42, h = 0) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[w, y + 8 + h], [x, y + 1], [-w, y + 8 + h]] }), pole = (x, y, z) => ({ on: 'pole', x, y, z, foot: 0, up: y + 2 });
export const DAYLIGHT = {
  area: 'atlantis', art: 'trench', then: [[820, 'reef']], past: 'daylight', name: 'Daylight', long: LONG, wide: 128, sets: ['seawalls', 'seat'], bends: [[110, 300, 46], [310, 450, -30]], height: H, exit: UP, land: { shape, sunk: 2.5, floor: -30 }, dress, start: [0, 42, 34], goal: [0, END], skill: 'jump',
  rush: [0, 52, 262],
  pieces: [
    { kit: 'set', kind: 'coral', at: walls.concat([
      ['at_lean', 4, 0, 136, 0, 1.4], ['at_lean', -6, 0, 192, 2, 1.4], ['at_tubes', 0, -21, 250, 0, 1.2], ['at_shell', 0, 18, 250, 0, 1.3], ['at_bigfan', 0, 0, 342, 0, 1.25], ['at_chest', 14, 0, 402, 0, 1], ['at_tubes', -16, 0, 408, 0, 1],
      ['at_stag', 6, 0, 530, 0, 0.9], ['at_coralarch', 0, 0, 660, 0, 0.8], ['at_table', 14, 0, 790, 0, 1], ['at_brain', -30, 0, 910, 0, 1.2],
      ['at_bigfan', 0, 0, 1020, 0, 1.7], ['at_stag', 50, 0, 960, 0, 1.6], ['at_tubes', -56, 0, 950, 0, 1.6], ['at_brain', 72, 0, 1040, 0, 1.8], ['at_table', -70, 0, 1050, 0, 1.9], ['at_brain', -96, 0, 990, 0, 1.4], ['at_stag', 92, 0, 1100, 0, 1.9], ['at_coralarch', -84, 0, 1130, 1, 1.3], ['at_tubes', 70, 0, 1150, 0, 1.3], ...tower(100, 1000, 1), ...tower(-104, 1090, 1, 2),
      ...tower(62, 1250, 2), ...tower(-62, 1250, 2, 2), ...tower(0, CUR + 196, 0).slice(0, 1), ['at_tower_mid_a', 0, 60, CUR + 196, 0, 1, 2], ['at_bigfan', 0, 118, CUR + 196, 0, 2], ['at_tubes', 40, 0, 1430, 0, 1.4], ['at_stag', -46, 0, 1450, 0, 1.5] ]) },
    { kit: 'put', at: [...STEP.map((z, k) => step(z, RISE * (k + 1), (STEP[k + 1] || LIP) - 7)), step(LIP, UP, LONG, UP - RIM)] },
    { kit: 'wind', kept: 1, at: CUR, to: LIP + 20, path: [[CUR, 0, RIM + 34], [CUR + 60, 0, RIM + 60], [CUR + 130, 0, RIM + 120], [CUR + 190, 0, RIM + 176], [LIP, 0, UP + 34], [LIP + 20, 0, UP + 34]], ringsAt: [CUR, CUR + 70, CUR + 140, LIP - 20], low: [] },
    { kit: 'pins', at: [ wire(-10, 54, 104), wire(14, 54, 160), wire(-12, 54, 214), wire(0, 60, 300), wire(-6, 50, 372), wire(4, 56, 436),
      wire(0, 46, 488), wire(-8, 54, 526), wire(4, 58, 568), wire(0, 46, 618), wire(8, 54, 658), wire(-4, 58, 698), wire(0, 46, 748), wire(-8, 54, 788), wire(4, 58, 828), wire(0, 46, 878),
      pole(-14, 50, 930), pole(24, 52, 978), pole(-20, 50, 1068), pole(12, 48, 1116), pole(10, 46, LIP + 44), pole(-10, 48, LIP + 88) ] },
    { kit: 'spools', at: [[0, 40, 92], [0, 30, 250], [0, 20, 440], [0, 60, 460], [0, 60, 590], [0, 60, 720], [0, 60, 850], [0, 40, 1020]] },
  ],
};
