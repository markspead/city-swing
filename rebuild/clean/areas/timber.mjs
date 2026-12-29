// City 2, laid by hand, and clearly harder than City 1: from a roof 110 m up, down a street that keeps dropping, between stacks of boxes three times as high as anything in City 1. All the way down he sees one tower of wooden blocks over the roofs, and at the end he runs away from under it.
//   0 to 60       the roof
//   60 to 330     the drop into the street: a tower right in the middle, so left or right at once. Left through a slit between two bookends, right under a pile of books that hangs over. A second tower on the right makes the ones who went right cross over
//   330 to 620    the shop street, 60 m lower: a roll of tape to fly through or a house of cards with two gates, then three pegs that lean into the way, and a red parcel wall with the speed-up behind it
//   620 to 860    the last hill down to the square: rulers across at two heights, under or over, a box tower on each side
//   860 to 1330   the block tower, 420 m high. He goes round its foot, and it comes down after him, forward, right over his head: he has to be out from under it before it's down, and blocks fall out of it into his way
//                 On both sides of the square a cloth is pulled so tight that it throws him up beside the falling tower, 130 m high: there the way goes on between the tops of six high towers, and down in one long dive to the gate
//   1360          the gate, just out of its reach
// x is to the left, z ahead, heights count from the road at the start, and those of set pieces and pins from the road under them.
const SLING = 84, TOP = 110, SHOPS = -60, SQUARE = -120, FOOT = 880, TALL = 420, END = 1372, LONG = 1900;
const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const road = z => z < 62 ? TOP : SHOPS * ease((z - 40) / 300) + (SQUARE - SHOPS) * ease((z - 600) / 220);
const H = Array.from({ length: LONG + 1 }, (_, z) => Math.round(road(z) * 100) / 100);
// a stack of boxes: where its middle is, how wide and deep, and how high each box is. Every box is its own building of the kit
const stack = (x, z, w, d, hs, tone = 0) => { let y = road(z - d / 2) - 14; return hs.map((h, i) => { const a = i ? h : h + 14, q = { x: x + (i % 2 ? 2 : 0) * Math.sign(x || 1), z, hx: w / 2 - (i % 2), hz: d / 2 - (i % 2), y: y + a / 2, hy: a / 2, roof: 1, open: 1, tone: tone + i * 3 }; y += a; return q; }); };
const flat = (x, y, z, hx, hz = 4.5) => ({ x, y: road(z) + y, z, hx, hy: 1.1, hz, kind: 'bridge', tone: 2 }), cloth = (x, z, hx = 8.5, hz = 21.5) => ({ x, y: road(z) + 6, z, hx, hy: 1.61, hz, boing: 31, kind: 'bouncy', tone: 2 });
const TOWERS = [
  // the drop: something in the middle at once
  [0, 158, 34, 40, [64, 22, 64]], [76, 110, 44, 46, [64, 34, 64]], [-78, 116, 44, 58, [34, 22, 64]], [84, 190, 44, 62, [64, 34]], [-86, 214, 44, 66, [34, 64, 22, 34]],
  [34, 262, 40, 40, [34, 64, 22, 34]], [92, 286, 42, 62, [22, 64]], [-88, 302, 42, 66, [64, 34]],
  // the shops
  [-26, 344, 38, 34, [34, 34]], [88, 364, 44, 66, [22, 64, 34, 34]], [-92, 384, 44, 66, [34, 64]], [90, 440, 44, 58, [64, 22]], [-90, 462, 44, 62, [64, 22, 64]], [84, 520, 40, 66, [22, 34, 48]], [-86, 540, 40, 66, [22, 64]], [86, 596, 44, 60, [34, 64, 64]], [-88, 612, 44, 56, [64, 34]],
  // the last hill
  [40, 662, 36, 40, [34, 64, 34]], [-44, 722, 36, 40, [64, 34, 48]], [-92, 684, 42, 58, [22, 64]], [92, 736, 42, 66, [34, 64]], [-92, 800, 42, 66, [64, 34]], [92, 812, 42, 60, [64, 22]],
  // the square and the street he runs away along
  ...[0, 1, 2, 3].flatMap(i => [[96 + (i % 3) * 5, 890 + i * 68, 44, 60, [[34, 22], [64, 22], [22, 34], [64, 34]][i]], [-98 - (i % 2) * 6, 900 + i * 68, 44, 60, [[64, 22], [34], [22, 64], [34, 64, 22]][i]]]),
  // the last stretch: high towers close on both sides, and the way over it runs between their tops
  [80, 1162, 46, 58, [64, 34, 64]], [-80, 1176, 46, 58, [34, 64, 64, 22]], [76, 1232, 44, 56, [64, 64, 48, 34]], [-78, 1250, 46, 60, [64, 48, 64]], [80, 1302, 46, 56, [34, 64, 64]], [-76, 1322, 44, 54, [64, 64, 22]], [92, 1372, 44, 56, [64, 34]], [-92, 1392, 44, 56, [34, 48]] ];
// a cloth pulled so tight that it throws him up between the towers
const sling = (x, z, v = SLING) => ({ ...cloth(x, z, 14, 16), boing: v });
const block = (x, z, top, turn = 0, k = 1.9, ahead = Math.sqrt(top / 20) * 88 + 65) => ({ x, z, y: 4000, hx: (turn ? 18 : 6) * k, hy: 3.7 * k, hz: (turn ? 6 : 18) * k, kind: 'drop', own: 1, mover: { kind: 'drop', art: 'ct_block', top: SQUARE + top, rest: SQUARE + 3.7 * k, ahead, turn, k } });
const pole = (x, y, z) => ({ on: 'pole', x, y, z, foot: 0, up: y + 2 }), wire = (x, y, z, w = 66, h = 12) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[w, y + h], [x, y + 1], [-w, y + h]] });
export const TIMBER = {
  area: 'city', like: 'plunge', name: 'Timber!', long: LONG, wide: 128, exact: 1, sets: ['ctall'], bends: [[90, 300, 34], [340, 600, -46], [620, 820, 30]], height: H, exit: SQUARE, land: {}, start: [0, 44, 30], goal: [0, END], skill: 'dash',
  rush: [0, 26, 566],
  pieces: [
    { kit: 'put', at: [...TOWERS.flatMap(([x, z, w, d, h], i) => stack(x, z, w, d, h, i)), cloth(-34, 268), cloth(34, 412), cloth(-22, 640), cloth(8, 572, 19.5, 9.5), cloth(-26, 838, 19.5), cloth(54, 884, 19.5), cloth(-54, 880, 19.5), sling(47, 934), sling(-47, 938), cloth(-6, 966, 19.5), cloth(8, 1040, 19.5, 9.5), cloth(44, 1066, 14, 9.5), cloth(-46, 1098, 14), cloth(0, 1150, 19.5, 9.5), cloth(-40, 1200, 14), cloth(34, 1262, 14), cloth(40, 1312, 14, 9.5), cloth(-6, 1352, 19.5, 14), flat(0, 24, 690, 56), flat(0, 46, 764, 60), flat(0, 18, 818, 60),
      block(26, 1016, 130, 0), block(-20, 1056, 150, 1), block(30, 1100, 170, 1), block(-34, 1140, 180, 0), block(4, 1190, 190, 1), block(-26, 1250, 200, 1), block(-44, 1284, 210, 0)] },
    { kit: 'set', kind: 'wood', at: [['ct_bookend', -30, 0.01, 158, 0, 1], ['ct_books', 48, 0.01, 226, 0, 1.1], ['ct_tape', 46, 0.01, 404, 0, 1.5], ['ct_cards', -56, 0.01, 450, 0, 1], ['ct_peg', 26, 0.01, 482, 0, 1.2], ['ct_peg', -34, 0.01, 508, 0, 1.2], ['ct_peg', 4, 0.01, 536, 0, 1.2], ['ct_parcel', 0, 0, 584, 0, 1.4], ['ct_popcorn', -40, 0, 584, 0, 1.3]] },
    { kit: 'topple', push: FOOT - 170, to: END + 14, solo: 0.4, ahead: [0, 0], at: [{ what: 'blocks', x: 0, y: SQUARE, z: FOOT, k: 1.75, n: 3, half: 31.5, tall: TALL, thick: 63, slow: 1.7 }] },
    { kit: 'pins', at: [ pole(-22, 48, 70), wire(12, 58, 112), pole(-40, 60, 176), pole(30, 58, 204), wire(-16, 56, 244), wire(-14, 54, 302), wire(16, 54, 340), wire(0, 58, 384), wire(-6, 56, 440), wire(6, 56, 494), wire(-8, 54, 548), wire(8, 52, 612), wire(-10, 58, 660), wire(12, 60, 716), wire(-6, 56, 772), wire(0, 56, 828), pole(-52, 60, 868), pole(52, 60, 880),
      wire(30, 56, 926, 74), wire(-30, 56, 964, 74), wire(18, 54, 1004, 74), wire(-14, 54, 1044, 74), wire(24, 54, 1084, 74), wire(-22, 54, 1124, 74), wire(10, 52, 1164, 74), wire(-24, 52, 1204, 74), wire(22, 52, 1244, 74), wire(-10, 50, 1284, 74), wire(16, 50, 1320, 74), pole(-34, 46, 1352),
      // between the tops of the towers
      wire(-16, 128, 1150, 57, 20), wire(18, 134, 1206, 56, 20), wire(-14, 122, 1262, 56, 20), wire(12, 98, 1312, 57, 20) ] },
    { kit: 'beyond', from: -10, to: LONG, h: [60, 170], w: [26, 44], d: [24, 40], gap: 44, near: 126 },
    { kit: 'spools', at: [[-14, 40, 214], [26, 50, 404], [0, 20, 560], [0, 34, 727], [44, 34, 905], [10, 30, 1060], [-6, 26, 1190], [2, 112, 1236], [4, 64, 1316]] },
  ],
};
