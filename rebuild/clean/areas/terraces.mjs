// Buried city 2, laid by hand: the other way round. Buried city 1 goes down into the hole; this one starts at the bottom of it, is out of it in five seconds, and then runs down a whole city built in steps, 450 m lower at its foot than at its top.
//   0 to 60       a ledge at the bottom of the hole
//   60 to 380     up the hole on the wind, 250 m, past two bridges
//   380 to 540    the square at the top, between two stone kings, an obelisk in the middle
//   540 to 700    65 m down: two rows of arches right across, through one of them or over it
//   700 to 808    65 m down: the bazaar, 44 m between the houses, round to the left, red cloths low over it and a house right across, 64 m up
//   808 to 1040    60 m down: under a row of houses that stands right across, with one tower in the gap and one right behind it
//   1040 to 1240   70 m down: a skull as big as a house. Between its teeth, where the speed-up is, or over it
//   1240 to 1440  70 m down: the wood of obelisks, round to the right, and out under a house
//   1440 to 1670  the last edge, 120 m down: under a great arch to the gate
// x is to the left, z ahead. Heights are from the floor of the hole; those of pieces and pins from the guide under them.
import { wire, pole, ease } from './laying.mjs';
const IN = 60, LEDGE = 45, RIM = 380, STEPS = [[0, LEDGE], [IN, 0], [RIM, 250], [540, 185], [700, 120], [808, 60], [1040, -10], [1240, -80], [1440, -200]], END = 1670, LONG = 2330, HOLE = 58;
const floor = z => { let y = 0; for (const [a, h] of STEPS) if (z >= a) y = h; return y; }, guide = z => z < IN ? LEDGE : z < RIM ? 250 * ease((z - 100) / (RIM - 104)) : STEPS.slice(3).reduce((y, [a, h], i) => y - (STEPS[i + 2][1] - h) * ease((z - a) / (h < -100 ? 150 : 104)), 250), H = Array.from({ length: LONG + 1 }, (_, z) => guide(z)); // the guide climbs with the wind and goes down gently behind every edge: a step in it would brake him
const down = z => floor(z) - guide(z); // the streets are flat, so pieces and pins, which stand on the guide, are moved by this
const half = z => z < RIM ? HOLE : z < 540 ? 66 : z < 700 ? 60 : z < 808 ? 23 : z < 1040 ? 48 : z < 1240 ? 54 : z < 1440 ? 44 : 62; // how far it is from the middle to the houses
const shape = (x, z) => { const a = Math.abs(x); if (z < RIM) return a > HOLE + 40 ? 250 : floor(z); return floor(z) + Math.max(0, a - half(z) - 40) * 0.5; };
const SIDE = i => i % 2 ? 'bd_side_a' : 'bd_side_b', walls = [];
for (let z = 92, i = 0; z < RIM; z += 64, i++) for (const s of [1, -1]) for (let y = 0; y < 3; y++) walls.push([SIDE(i + y + (s > 0 ? 0 : 1)), s * (HOLE + 26), 0.01 + y * 96 - guide(z), z, s > 0 ? 1 : 3, 2]);
for (let z = RIM + 20, i = 0; z < 1580; z += 32, i++) for (const s of [1, -1]) for (let y = 0; y < (z < 540 ? 1 : 2 + (i * 7 + (s > 0 ? 1 : 0)) % 3 % 2); y++) walls.push([SIDE(i + y + (s > 0 ? 0 : 1)), s * (half(z) + 13 + y * 15), 0.01 + down(z) + y * 48.6, z, s > 0 ? 1 : 3, 1]); // every storey stands back on the roof of the one below
function dress(ground) { const P = []; for (const [z, y] of STEPS.slice(1)) for (const x of [-96, -48, 0, 48, 96]) P.push(['bd_rim', x, floor(z - 2) - ground(x, z + 9), z + 9, 1.5, Math.PI]); // the broken edges
  for (const x of [-55, 0, 55]) for (let y = 0; y < 3; y++) P.push([SIDE(y + (x ? 0 : 1)), x, y * 83 - ground(x, RIM + 1), RIM + 1, 1.71, 0]); // the houses on the wall of the hole that he climbs
  for (const [z, up] of ROOFS) for (const x of [-55, 0, 55]) P.push([SIDE(x ? 1 : 0), x, floor(z) + up - ground(x, z), z, 1.71, 0]); // and those right across the way
  return P; }
const tower = (x, z, n) => Array.from({ length: n + 2 }, (_, i) => [i === 0 ? 'bd_tower_foot' : i === n + 1 ? 'bd_tower_top' : i % 2 ? 'bd_tower_mid_a' : 'bd_tower_mid_b', x, i * 60 + 0.01, z, (i >> 1) % 2 * 2, 1, i ? 2 : 0]);
const bridge = (y, z) => ({ x: 0, y, z, hx: HOLE + 6, hy: 1.8, hz: 7, kind: 'bridge', tone: 2 }), over = (x, y, z) => { const w = half(z) + 6; return wire(x, y, z, [w, y + 14], [-w, y + 14]); };
// a house right across the way with y metres of room under it. One flat box is what he meets, so that nobody ends up on a ledge of it
const ROOFS = [[826, 124], [974, 42], [1396, 42]], hung = ([z, y]) => ({ x: 0, y: floor(z) + y + 41.5, z, hx: 90, hy: 41.5, hz: 23, kind: 'rock', open: 0, own: 1 });
const ob = (x, z, k, t = 0) => ['bd_obelisk', x, 0, z, t, k];
const laid = L => L.map(([n, x, y, z, ...r]) => [n, x, y + down(z) + 0.01, z, ...r]), pinned = L => L.map(p => { const d = down(p.z); return { ...p, y: p.y + d, up: p.up + d, foot: p.foot === undefined ? undefined : p.foot + d, wire: p.wire && p.wire.map(([x, y]) => [x, y + d]) }; });
export const TERRACES = {
  area: 'dunes', like: 'sunken', past: 'sinkhole', name: 'The Long Way Down', long: LONG, wide: 128, exact: 1, sets: ['duneswalls', 'dunet'], bends: [[720, 860, 34], [1250, 1420, -40]], height: H, exit: -200, land: { shape, floor: -220 }, dress, start: [0, 87, 34], goal: [0, END], skill: 'glide',
  rush: [0, 22 + down(1146), 1146],
  pieces: [
    // two that reach over the middle, one from each side: whoever only holds Grab and never steers doesn't get past them
    { kit: 'put', at: [...[[26, 500, 1.6], [-26, 600, 2.2]].map(([x, z, k]) => ({ x, y: floor(z) + 24 * k, z: z + 10.5, hx: 31, hy: 23.5 * k, hz: 2, kind: 'bridge', tone: 1 }))] }, // their backs
    { kit: 'set', fit: 1, at: [['bd_side_a', 26, down(500) + 0.01, 500, 0, [2, 1.6, 1]], ['bd_side_b', -26, down(600) + 0.01, 600, 0, [2, 2.2, 1]]] },
    { kit: 'set', fit: 1, at: walls.concat(laid([
      ['bd_king', 34, 0, 452, 0, 1.8], ['bd_king', -34, 0, 452, 0, 1.8], ob(4, 504, 0.9),
      ['bd_aqua', 0, 0, 592, 0, 1], ['bd_aqua', 23, 0, 664, 0, [1, 1.7, 1]],
      ['bd_awning', 0, 14, 744, 0, 1],
      ...tower(20, 984, 0), ...tower(-22, 1050, 0),
      ['bd_skull', 0, 0, 1146, 0, 1.75], ['bd_jar', 35, 0, 1077, 0, 1], ['bd_jar', -26, 0, 1090, 0, 1.1],
      ob(17, 1284, 1.1), ob(-20, 1300, 1.2, 2), ob(0, 1326, 1.4), ob(-26, 1352, 1.1, 2), ob(30, 1350, 1.1), ob(7, 1586, 1.4),
      ['bd_arch', 0, 0, 1490, 0, 1.9]])) },
    { kit: 'put', at: [{ x: 0, y: 125.5, z: RIM + 20, hx: 128, hy: 125.5, hz: 40, roof: 1, cliff: 1, open: 0, kind: 'rock', own: 1 }, bridge(148, 176), bridge(208, 254), ...ROOFS.map(hung), ...ROOFS.map(([z, y]) => ({ x: 0, y: floor(z) + y + 1.4, z, hx: 82, hy: 1.6, hz: 22.8, kind: 'bridge', tone: 2 })), ...ROOFS.map(([z, y]) => ({ x: 0, y: floor(z) + y + 41, z: z + 19, hx: 82, hy: 40.5, hz: 3.5, kind: 'bridge', tone: 1 }))] },
    { kit: 'wind', kept: 1, at: 100, to: 410, path: [[84, 0, 70], [120, 0, 84], [170, 8, 120], [230, -8, 178], [285, 6, 238], [330, 0, 280], [370, 0, 302], [420, 0, 308]], ringsAt: [104, 144, 188, 230, 280], low: [[0, 44, 104], [0, 18, 108], [0, 104, 108], [0, 130, 112], [27, 76, 108], [-27, 76, 108], [26, 106, 112], [-26, 106, 112], [0, 60, 160]] },
    { kit: 'pins', at: pinned([pole(-7, 24, 388), over(0, 48, 436), over(-14, 44, 488), over(12, 40, 530), over(-10, 60, 592), over(10, 52, 640), over(-8, 44, 690), over(8, 40, 742), over(-6, 44, 780), over(4, 106, 822), over(-4, 88, 868), over(0, 54, 916), over(-8, 46, 966), over(6, 44, 1006), over(16, 112, 1058), over(0, 54, 1090), over(-10, 104, 1132), over(0, 46, 1198), over(0, 112, 1258), over(-3, 48, 1286), over(10, 46, 1318), over(-12, 46, 1360), over(0, 42, 1400), over(0, 164, 1464), over(-12, 56, 1512), over(-18, 52, 1590), pole(-10, 46, END - 24)]) },
    { kit: 'spools', at: [[0, 50, 380], [0, 20, 592], [0, 20, 744], [0, 24, 918], [0, 24, 1140], [4, 24, 1350], [0, 60, 1490]].map(([x, y, z]) => [x, y + down(z), z]) },
  ],
};
