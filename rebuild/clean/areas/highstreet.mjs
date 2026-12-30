// City 3, laid by hand. City 1 is a wide street, City 2 falls down a hill: this one is a street so deep and narrow that the sky is only a strip. From a roof 230 m up he drops between two rows of towers, rides the walls round one long bend, gets under or over three railways, and at the end a whole house stands across the street.
//   0 to 62       the roof
//   62 to 300     the drop: 230 m down between the two rows, with rulers from house to house on three heights, and a tower in the middle at 240: left or right
//   300 to 640    the bend, 80 degrees, only 78 m from wall to wall, with walls to run along on both sides and a second tower in the middle. From here on blocks are pushed out of the towers and pulled back in
//   640 to 860    three railways across the street on three heights, a train on each just as he comes, a tower before them and one behind
//   860 to 1220   three walls across the street, 138 m high, each with its gap on the other side. Two cloths pulled tight at 886 throw him right over all three
//   1220 to 1420  the house of cards, and the gate
// x is to the left, z ahead. Heights of what is `put` are from the street, which is flat; those of pieces and pins from the guide, which comes down more gently than the roof ends.
import { stories, ease, pole, stepping } from './laying.mjs';
const IN = 62, TOP = 230, END = 1420, LONG = 1960, BENDS = [[300, 640, 80]];
const guide = z => z < IN ? TOP : TOP * (1 - ease((z - IN) / 210)), H = Array.from({ length: LONG + 1 }, (_, z) => Math.round(guide(z) * 100) / 100), up = (y, z) => y - guide(z) || 0.01;
// how far the walls stand from the middle
const half = z => z < 300 ? 52 - 13 * ease((z - 180) / 120) : z < 640 ? 39 : z < 860 ? 39 + 15 * ease((z - 640) / 60) : z < 1180 ? 74 : 54;
const TRAINS = [[668, 62, 1], [744, 112, -1], [820, 40, 1]];
const flat = (x, y, z, hx, hz = 4.5) => ({ x, y, z, hx, hy: 1.1, hz, kind: 'bridge', tone: 2 }), cloth = (x, z, boing = 31, hx = 14, hz = 14) => ({ x, y: 6, z, hx, hy: 1.61, hz, boing, kind: 'bouncy', tone: 2 });
// the two rows: every tower three storeys of 102 m, side by side round the bend. Nobody holds on above the second, so the way goes through the street and not along the tops. Between the railways there is room for one tower each
const ROWS = [], BOXES = [], tower = (s, z, i) => i % 5 === 3 && z > 300 ? [64, 48, 64, 34].reduce((y, h, j) => { BOXES.push({ x: s * (half(z) + 15 + (j % 2) * 2), z, y: y + h / 2, hx: 15, hy: h / 2, hz: 23, roof: 1, open: 1, tone: i + j * 3 }); return y + h; }, 0) : ROWS.push(...stories('ct', s * (half(z) + 33), z, i % 4 === 2 ? 2 : 3, { tall: 1.7, y: up(0, z), flip: i, hold: 1 }));
for (const s of [1, -1]) { let i = s > 0 ? 0 : 1; const row = (a, b) => { for (let z = a; z < b; i++) { tower(s, z + 28, i); z += stepping(BENDS, s * half(z + 28), 56)(z); } }; row(96, 600); for (const z of [706, 782, 858]) tower(s, z, i++); row(890, END + 60); }
// a block that is pushed out of a tower across the street and pulled back in: from which side, how high, how long one beat takes
const bar = (s, z, y, period, shift, k = 2.4) => { const far = half(z) + 34; return { z, hx: 18 * k, hy: 3.7 * k, hz: 6 * k, x: s * far, y, kind: 'press', own: 1, mover: { kind: 'press', art: 'ct_block', x: [s * far, s * 4], y: [y, y], period, shift, k, turn: 1 } }; };
// where they come out: how far along, from the left or from the right, how high
const BARS = [[268, 1, 150], [300, -1, 88], [336, 1, 180], [352, -1, 62], [392, 1, 116], [420, -1, 168], [448, 1, 70], [480, -1, 128], [512, 1, 176], [532, -1, 76], [560, 1, 120], [592, -1, 160], [610, 1, 66], [706, 1, 150], [782, -1, 84], [890, 1, 140], [1180, 1, 60], [1262, 1, 110], [1300, 1, 56], [1330, -1, 90]];
const house = (x, z, n = 2) => stories('ct', x, z, n, { across: 1, tall: 1.15, bare: 3, thick: 0.6 }), wire = (x, y, z, w = half(z)) => ({ on: 'wire', x, y: up(y, z), z, up: up(y + 1, z), wire: [[w, up(y + 12, z)], [x, up(y + 1, z)], [-w, up(y + 12, z)]] });
export const HIGHSTREET = {
  area: 'city', like: 'plunge', name: 'High Street', long: LONG, wide: 128, exact: 1, sets: ['ctall'], bends: BENDS, height: H, exit: 0, land: { shape: (x, z) => z < IN ? TOP : 0, floor: -40 }, start: [0, 44, 30], goal: [0, END], skill: 'dash',
  rush: [-14, 40, 600],
  pieces: [
    { kit: 'put', at: [...BOXES, flat(0, 168, 128, 52), flat(0, 104, 190, 50), flat(0, 50, 250, 46), ...TRAINS.flatMap(([z, y, dir]) => [flat(0, y - 4.4, z, 84, 5), ...Array.from({ length: 5 }, (_, i) => ({ x: 400, y, z, hx: 11.5, hy: 3.2, hz: 2.7, kind: 'train', train: 1, roof: 1, tone: 2, mover: { kind: 'train', i, dir } }))]),
      ...BARS.map(([z, s, y], i) => bar(s, z, y, 4 - i * 0.04, i * 0.37)),
      cloth(40, 886, 118), cloth(-40, 886, 118), cloth(0, 540), cloth(0, 1230), cloth(20, 1330)] },
    { kit: 'set', fit: 1, kind: 'wood', upright: 1, plain: 1, at: [...ROWS, ...[[-4, 240], [2, 480], [2, 700], [-2, 850]].flatMap(([x, z]) => stories('ct', x, z, 3, { tall: 1.7, y: up(0, z), bare: 3 })), ...house(48, 1010), ...house(-44, 1100), ...house(44, 1200)] },
    { kit: 'set', fit: 1, kind: 'wood', at: [['ct_tape', 14, 0.01, 390, 0, 1.3], ['ct_peg', -19, 0.01, 342, 0, 1.2], ['ct_peg', -4, 0.01, 570, 0, 1.2], ['ct_popcorn', 26, 0.01, 960, 0, 1.2], ['ct_books', 34, 0.01, 1155, 0, 1], ['ct_cards', 0, 0.01, 1290, 0, 1]] },
    { kit: 'pins', at: [pole(-10, 48, 58), wire(10, 210, 104), wire(-10, 140, 160), wire(10, 84, 220), wire(0, 62, 280), wire(8, 58, 330), wire(-12, 62, 376), wire(8, 60, 424), wire(-10, 58, 472), wire(8, 60, 520), wire(-8, 58, 574), wire(6, 60, 624), wire(-6, 62, 700), wire(8, 50, 780), wire(0, 60, 860), wire(-20, 56, 916), wire(-22, 58, 966), wire(-24, 52, 1012, 30), wire(4, 58, 1056), wire(24, 52, 1100, 30), wire(4, 58, 1146), wire(-8, 56, 1196), wire(8, 58, 1246), wire(-10, 56, 1300), wire(8, 54, 1350), pole(-8, 46, END - 24)] },
    // the rest of the town, seen through the gaps
    { kit: 'beyond', from: -10, to: LONG, h: [70, 210], w: [30, 44], d: [30, 44], gap: 44, near: 160, far: 290 },
    { kit: 'spools', at: [[0, 40, 140], [-14, 40, 440], [0, 40, 600], [6, 16, 780], [0, 30, 1056], [0, 40, 1246]] },
  ],
};
