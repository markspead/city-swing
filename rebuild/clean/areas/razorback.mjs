// Canyon 2, laid by hand, and clearly harder than Canyon 1: not down in a river canyon but out among the fins, thin walls of rock up to 300 m high that stand in rows like the plates on the back of a lizard. Here the walls are the way: walls that face each other to kick between, walls with holes and gaps, and one wide wall that runs round a whole bend.
//   0 to 66       the table: a flat top 150 m up, the fins below him
//   66 to 190     the plunge between the first two, 150 m down, over or under a rope bridge
//   190 to 510    the teeth: four walls, left, right, left, right, 26 m from each other, a stone mushroom beside each of them. From wall to wall is the quick way. Round the outside there is more room and more in the way
//   540 to 570    the gate wall right across, 170 m high, with two holes: one low in the middle with red mine beams in it and the speed-up behind them, one high on the right
//   600 to 880    the wide bend: the wall on the outside runs round all of it, 180 m high, with one gap where he has to jump. Inside stands a tower with bridges out to the wall
//   890 to 1130   the dust devil: up between the fins, 200 m in three seconds
//   1130 to 1262  along the crests, over and between them. Below, the slots between their feet are the low way
//   1262 to 1420  the ground ends, 80 m deeper: down the last slot, 290 m from the crest to the floor, past three bridges
//   1500          the gate, under the great arch where the slot opens
// x is to the left, z ahead along the winding way, heights of pieces are from the ground under them
const RIM = 150, BOWL = -50, PIT = -130, STEP = 1262, LONG = 2300, END = 1640, ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const road = z => z < 66 ? RIM : z < STEP ? BOWL * ease((z - 610) / 260) : PIT, H = Array.from({ length: LONG + 1 }, (_, z) => Math.round(road(z) * 100) / 100);
const BENDS = [[600, 880, 98], [1700, 1960, -40]], WALL = 40; // how far the foot of the wide wall stands from the middle
const shape = (x, z) => road(z);
// a thin wall of rock that stands along the way: where its middle is, how many stories of 60 m, how long and how thick (1 = 59 m and 34 m). from: the lowest story, for holes. across: it stands right across the way. hold: up to which story there are pins on it; one more he can hold on to by the wall, and nothing above that, so nobody goes along the tops
const fin = (x, z, n, { long = 1.5, thick = 0.5, crest = 0, from = 0, y = 0, across = 0, bare = 0, hold = 1, flip = 0 } = {}) => Array.from({ length: n + crest - from }, (_, j) => { const i = j + from; return [i === 0 && !y ? 'cy_tower_foot' : i === n ? 'cy_tower_top' : (i + flip) % 2 ? 'cy_tower_mid_a' : 'cy_tower_mid_b', x, y + i * 60 + 0.01, z, across ? 1 : ((i + flip) >> 1) % 2 * 2, [thick, 1, long], i > hold ? 3 : Math.max(bare, i === hold ? 1 : 0)]; });
// the wide wall, one stretch after the other, each where the one before still overlaps it: on the outside of a bend the way is longer than in the middle
const soft = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }, bend = z => BENDS[0][2] * Math.PI / 180 * (soft((z + 0.5 - BENDS[0][0]) / (BENDS[0][1] - BENDS[0][0])) - soft((z - 0.5 - BENDS[0][0]) / (BENDS[0][1] - BENDS[0][0])));
const wide = []; for (let z = 612, i = 0; z < 900; i++) { if (!(z > 716 && z < 748)) wide.push(...fin(-(WALL + 10), z, i % 4 === 2 ? 2 : 3, { long: 0.62, thick: 0.6, flip: i, bare: 1, hold: 2 })); let far = 0; while (far < 32) { far += 1 + (WALL + 10) * bend(z); z++; } }
const wire = (x, y, z, l, r) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[l[0], l[1]], [x, y + 1], [r[0], r[1]]] }), pole = (x, y, z) => ({ on: 'pole', x, y, z, foot: 0, up: y + 2 });
function dress(ground, r) {
  const P = [], put = (n, x, y, z, k = 1, t = 0, far) => P.push([n, x, y, z, k, t, far]);
  // more fins, row behind row, out to the haze
  for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, z = -10 + i * 88 + r() * 40, k = 1.7 + (i % 3) * 0.5, x = s * (128 + 17 * k + (i % 3) * 46 + r() * 20), n = 1 + (i % 4 === 3 ? 1 : 0); for (let y = 0; y <= n; y++) put(y === n && i % 4 !== 1 ? 'cy_tower_top' : y ? 'cy_tower_mid_a' : 'cy_tower_foot', x, y * 60 * k, z, [0.55 * k, k, 1.3 * k], (y >> 1) % 2 * Math.PI, 900); }
  for (let i = 0; i < 90; i++) { const z = 80 + r() * 1400, s = i % 2 ? 1 : -1; put(['cx_cactus_a', 'cx_cactus_b', 'cx_shrub'][i % 3], s * (34 + r() * 60), 0, z, 0.8 + r() * 0.8, r() * 6.28); }
  return P;
}
export const RAZORBACK = {
  area: 'desert', art: 'arches', past: 'arches', name: 'Razorback', long: LONG, wide: 128, sets: ['canyonwalls', 'mesa'], bends: BENDS, height: H, exit: PIT, land: { shape, floor: PIT - 30, far: 900 }, dress, start: [0, 42, 34], goal: [0, END], skill: 'slam',
  rush: [4, 20, 588],
  pieces: [
    // a blade of rock that reaches over the middle from the left: whoever only holds Grab and never steers doesn't get past it
    { kit: 'set', fit: 1, at: [['cy_blade', -20, 0, 600, 0, [1.5, 1.4, 1]]] },
    { kit: 'set', fit: 1, at: [
      // the plunge
      ...fin(38, 122, 4, { hold: 0 }), ...fin(-40, 130, 4, { hold: 0, flip: 1 }), ['cy_ropebridge', 0, 96, 118, 0, 0.95], ['cy_ropebridge', 0, 34, 172, 0, 1],
      // the teeth
      ...fin(22, 218, 3, { hold: 0, crest: 1 }), ...fin(-22, 300, 4, { hold: 0, flip: 1 }), ...fin(22, 382, 3, { hold: 0, crest: 1, flip: 1 }), ...fin(-22, 464, 4, { hold: 0 }),
      ['cy_hoodoo_a', -19, 0, 226, 0, 0.9], ['cy_hoodoo_b', 19, 0, 306, 0, 1.5], ['cy_hoodoo_a', -17, 0, 390, 2, 0.9], ['cy_hoodoo_b', 17, 0, 466, 2, 1.5],
      ['cy_truss', 0, 36, 259, 0, 0.62], ['cy_truss', 0, 12, 341, 0, 0.62], ['cy_truss', 0, 40, 423, 0, 0.62],
      ...fin(-74, 236, 3, { hold: 0, flip: 1 }), ...fin(72, 292, 3, { hold: 0 }), ...fin(-76, 380, 2, { hold: 0, crest: 1 }), ...fin(74, 452, 3, { hold: 0, flip: 1 }),
      // the wall right across
      ...fin(50, 556, 1, { across: 1, long: 0.7, hold: 1 }), ...fin(84, 556, 3, { across: 1, long: 1, crest: 1 }), ...fin(15, 556, 2, { y: 102, across: 1, long: 1.36 }), ...fin(-46, 556, 1, { across: 1, long: 0.8 }), ...fin(-46, 556, 2, { y: 136, across: 1, long: 0.8 }), ...fin(-96, 556, 3, { across: 1, long: 1, flip: 1 }), ['cy_truss', 4, 12, 550, 0, 0.95],
      // the wide bend
      ...wide, ...fin(74, 742, 4, { long: 0.9, thick: 1 }), ['cy_ropebridge', 6, 122, 700, 0, 1.3], ...fin(3, 822, 4, { long: 0.9, hold: 0 }), ['cy_hoodoo_a', 24, 0, 664, 0, 1], ['cy_hoodoo_b', 14, 0, 752, 0, 1.6], ['cy_hoodoo_a', 42, 0, 850, 2, 1],
      // round the dust devil, and the crests
      ...fin(52, 940, 2), ...fin(-52, 1000, 3), ...fin(50, 1060, 3, { crest: 1 }),
      ['cy_hoodoo_b', 26, 0, 972, 2, 1.8], ['cy_hoodoo_a', -13, 0, 1056, 2, 1.3], ...fin(-40, 1130, 4), ...fin(38, 1170, 4, { flip: 1 }), ...fin(-19, 1214, 3, { thick: 0.5, long: 1.2 }), ['cy_hoodoo_b', 6, 0, 1130, 0, 1.4],
      // the last slot
      ...fin(29, 1322, 5, { long: 1.9 }), ...fin(-29, 1338, 5, { long: 1.9, flip: 1 }), ...fin(27, 1440, 4, { long: 1.9, crest: 1 }), ...fin(-30, 1458, 4, { long: 1.9, flip: 1 }), ['cy_ropebridge', 0, 236, 1326, 0, 0.62], ['cy_ropebridge', 0, 160, 1370, 0, 0.62], ['cy_ropebridge', 0, 84, 1426, 0, 0.62],
      ...fin(-74, 1424, 2, { across: 1, long: 1.25 }), ...fin(72, 1400, 2, { across: 1, long: 1.25, flip: 1 }),
      ...fin(62, 1560, 3, { long: 1.2 }), ...fin(-64, 1580, 2, { long: 1.2, crest: 1 }), ['cy_hoodoo_a', 46, 0, 1520, 2, 1.1], ['cy_hoodoo_b', -31, 0, 1590, 0, 1.6], ['cy_bigarch', 0, 0, END + 120, 0, 2.6] ] },
    { kit: 'pins', at: [ pole(-10, 46, 70), wire(4, 56, 196, [30, 70], [-34, 70]), wire(2, 60, 262, [14, 70], [-14, 72]), wire(-2, 60, 342, [14, 72], [-14, 70]), wire(2, 60, 424, [14, 70], [-14, 72]), wire(0, 56, 512, [66, 70], [-68, 70]),
      wire(0, 56, 600, [60, 70], [-40, 70]), wire(6, 58, 650, [56, 70], [-40, 70]), wire(0, 58, 716, [56, 70], [-56, 74]), wire(6, 58, 770, [58, 72], [-40, 70]), wire(-20, 56, 828, [-5, 66], [-40, 68]), wire(28, 56, 824, [58, 72], [12, 68]), wire(0, 54, 884, [52, 66], [-40, 66]),
      wire(0, 218, 1130, [38, 232], [-32, 232]), wire(6, 222, 1176, [30, 234], [-32, 236]), wire(0, 214, 1228, [30, 232], [-32, 230]), wire(0, 56, 1090, [42, 70], [-32, 70]), wire(8, 56, 1186, [30, 70], [-10, 66]), wire(0, 58, 1246, [38, 70], [-40, 70]),
      wire(0, 58, 1470, [20, 70], [-22, 70]), wire(4, 58, 1530, [54, 74], [-56, 74]), wire(-4, 56, 1590, [54, 72], [-56, 72]) ] },
    { kit: 'wind', kept: 1, at: 884, to: 1090, path: [[862, 0, -36], [884, 0, -34], [916, 10, -10], [952, -10, 28], [988, 8, 72], [1022, -4, 114], [1052, 0, 142], [1090, 0, 150]], ringsAt: [884, 916, 952, 988, 1022] },
    { kit: 'spools', at: [[-10, 30, 150], [10, 26, 262], [-10, 26, 344], [10, 26, 424], [-34, 30, 690], [-20, 30, 820], [0, 206, 1200], [0, 190, 1300], [0, 60, 1450], [0, 22, 1550]] },
  ],
};
