// Steampunk 1, laid by hand: through the works and in at the door of a giant clock, down its nave while everything in it runs faster and faster, and then it blows apart. What is left to hold on to is outside, and it flies.
//   0 to 66       a shelf of the works, 52 m up
//   66 to 520     the works, 88 m wide: ring gears as high as a house that turn, through the hole or round them, pipes across the way, two hammers that come down on a clock, a red boiler that shuts the low way
//   540           the front of the clock, 210 m high, with its face over the door. The door is 44 m wide
//   560 to 1080   the nave: gears to fly through, left, right, high, low, hammers from the walls that beat faster the further in he is, a pendulum that swings right across. Slow time is for these
//   1000 to 1080  the end wall, and before he gets there it is gone: the clock blows up
//   1080 to 1600  outside, 200 m over the bench: between towers 350 m high, and from there down past airships and lower towers
//   1600          the gate, down on the bench
// x is to the left, z ahead, heights are from the floor of the works, and those of the pieces and pins from the floor under them.
const TOP = 52, DOOR = 540, NAVE = 566, OUT = 1080, DOWN = -200, END = 1610, LONG = 2060, W = 46, IN = 42, BACK = 0;
const floor = z => z < 66 ? TOP : z < OUT + 3 ? 0 : DOWN;
const shape = (x, z) => { const a = Math.abs(x); return z < OUT + 3 ? a > 176 ? DOWN : floor(z) : DOWN + 26 * Math.min(1, Math.max(0, a - 30) / 70) * Math.sin(x * 0.021 + 1) * Math.sin(z * 0.013); };
const H = Array.from({ length: LONG + 1 }, (_, z) => floor(z));
const SIDE = i => i % 2 ? 'sp_side_a' : 'sp_side_b', walls = [];
for (let z = 84, i = 0; z < DOOR - 34; z += 32, i++) for (const s of [1, -1]) walls.push([SIDE(i + (s > 0 ? 0 : 1)), s * (W + 13), 0.01, z, s > 0 ? 1 : 3, 1]);
for (let z = NAVE + 22, i = 0; z < OUT - 20; z += 48, i++) for (const s of [1, -1]) for (let y = 0; y < 2; y++) walls.push([SIDE(i + y + (s > 0 ? 0 : 1)), s * (IN + 19 + y * 25), 0.01 + y * 88, z, s > 0 ? 1 : 3, 1.5, ...(y ? [2] : [])]);
// the front: two towers of three storeys, the door between them, a pipe across it and the face over that
const front = []; for (const s of [1, -1]) front.push(['sp_tower_foot', s * 55, 0.01, DOOR, 0, 1.5], ['sp_tower_mid_a', s * 55, 90, DOOR, 0, 1.5, 2], ['sp_tower_top', s * 55, 180, DOOR, 0, 1.5, 2]);
front.push(['sp_bigpipe', -2, 82, DOOR - 19, 0, 1, 2], ['sp_clockface', 0, 134, DOOR - 30, 0, 1.4, 2]);
const gear = (x, y, z, k, rate, dir = 1) => ({ x, y, z, k, rate, dir });
const GEARS = [gear(-22, 46, 138, 1.35, 0.35), gear(28, 40, 212, 1.4, 0.5, -1), gear(-24, 38, 398, 1.1, 0.6), gear(30, 26, 428, 0.9, 0.7, -1), gear(12, 48, 632, 1.3, 0.7), gear(-16, 56, 748, 1.65, 0.9, -1), gear(16, 44, 862, 1.2, 1.2), gear(-10, 54, 962, 1.45, 1.8, -1)];
// the town under it: towers left and right with a wire between them, each pair lower than the one before. The first six are 350 m high and stand right behind the clock: who takes the wire between their tops has the whole height to dive
const STOREY = ['sp_tower_foot', 'sp_tower_mid_a', 'sp_tower_mid_b'], town = [];
for (const [z, x, n] of [[1165, 0, 3], [1255, 12, 3], [1350, -12, 3], [1445, 10, 2], [1535, 0, 1]]) for (const s of [1, -1]) for (let i = 0; i <= n; i++) town.push([i === n ? 'sp_tower_top' : STOREY[i], x + s * 64, 0.01 + i * 84, z, s > 0 ? 0 : 2, 1.4, 1]);
// a hammer: from where to where, how long one beat takes, and when it comes in
const hammer = (z, x0, x1, y0, y1, period, shift, k = 1.5, turn = 0) => ({ z, hx: 12 * k, hy: 7 * k, hz: 12 * k, x: x0, y: y0, kind: 'press', own: 1, mover: { kind: 'press', art: 'sp_piston', x: [x0, x1], y: [y0, y1], period, shift, k, turn } });
export const HAMMERS = [hammer(282, 20, 20, 92, 20, 3, 0), hammer(322, -20, -20, 92, 20, 3, 0.5), hammer(690, -24, -24, 120, 26, 2.8, 0), hammer(806, 24, 24, 120, 26, 2.5, 0.4), hammer(912, 22, 22, 124, 30, 2.2, 0.2), hammer(1016, -30, -30, 120, 28, 1.9, 0.1), hammer(1016, 30, 30, 120, 28, 1.9, 0.6)];
const wire = (x, y, z, w = W + 6, h = 10) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[w, y + h], [x, y + 1], [-w, y + h]] }), pole = (x, y, z) => ({ on: 'pole', x, y, z, foot: 0, up: y + 2 });
export const CLOCKWORK = {
  area: 'steam', art: 'gears', then: [[DOOR + 20, 'clock'], [OUT, 'docks']], past: 'clockwork', name: 'Wound Up', long: LONG, wide: 128, exact: 1, sets: ['steamwalls', 'steamt'], bends: [[90, 260, 40], [270, 500, -44]], height: H, exit: DOWN, land: { shape, floor: DOWN - 30, far: 800 }, start: [0, 42, 34], goal: [0, END], skill: 'slow',
  blow: { at: 930, x: 0, y: 90, z: 1060, wall: OUT - 4 },
  rush: [0, 40, 600],
  pieces: [
    // two that reach over the middle, one from each side: whoever only holds Grab and never steers doesn't get past them
    { kit: 'set', fit: 1, kind: 'brass', at: [...Array.from({ length: 3 }, (_, i) => ['sp_tower_' + (i ? 'mid_' + 'ab'[i % 2] : 'foot'), 24, i * 100 + 0.01, 1180, 1, [0.35, 1.67, 1], 3]), ...Array.from({ length: 3 }, (_, i) => ['sp_tower_' + (i ? 'mid_' + 'ab'[i % 2] : 'foot'), -24, i * 100 + 0.01, 1270, 1, [0.35, 1.67, 1], 3])] },
    { kit: 'set', fit: 1, kind: 'brass', at: walls.concat(front, town, [ ['sp_bigpipe', 0, 30, 178, 0, 1.35], ['sp_bigpipe', 0, 70, 250, 0, 1.35], ['sp_boiler', 0, 0, 316, 0, 1], ['sp_bandpipe', 34, 0, 362, 0, 1.2], ['sp_bandpipe', -34, 0, 362, 0, 1.2], ['sp_bigpipe', 0, 84, 890, 0, 1.2] ]) },
    { kit: 'gears', at: GEARS },
    { kit: 'put', at: HAMMERS },
    { kit: 'pins', at: [ pole(-18, 48, 74), wire(12, 52, 108), wire(-10, 54, 180), wire(10, 52, 256), wire(0, 50, 306), wire(-6, 50, 340), wire(8, 54, 384), wire(0, 52, 446), wire(0, 54, 500),
      wire(0, 54, 600, IN + 6), wire(8, 54, 662, IN + 6), wire(6, 54, 716, IN + 6), wire(-8, 54, 774, IN + 6), wire(-8, 54, 830, IN + 6), wire(6, 54, 886, IN + 6), wire(-6, 54, 932, IN + 6), wire(-4, 54, 986, IN + 6), wire(0, 54, 1046, IN + 6), wire(0, 240, 1165, 44, 14), wire(12, 214, 1255, 44, 14), wire(-12, 214, 1350, 44, 14), wire(10, 160, 1445, 44, 14), wire(0, 76, 1535, 44, 12) ] },
    { kit: 'fleet', at: [['sp_airship', -16, 1212, 0, 1.3, -180], ['sp_airship', 22, 1306, 0, 1.3, -140], ['sp_airship', -22, 1402, 0, 1.3, -90], ['sp_airship', 22, 1492, 0, 1.3, -48]] },
    { kit: 'spools', at: [[-22, 46, 138], [0, 20, 340], [12, 48, 632], [16, 44, 862], [-10, 54, 962], [0, 150, 1130], [0, 80, 1320]] },
  ],
};
// for endless, where he comes in faster and has the whole ride behind him: one pipe and one hammer less
export const CLOCKRIDE = { ...CLOCKWORK, pieces: CLOCKWORK.pieces.map(q => q.kit === 'set' ? { ...q, at: q.at.filter(b => b[3] !== 178) } : q.kit === 'put' ? { ...q, at: q.at.filter(b => b.z !== 690) } : q) };
