// The test cave, laid by hand: the ceiling comes down in front of him, at one of three spots, and the way on is up through the hole. It comes again and again.
//   0 to 136      open air, two rows of pins down to the mouth
//   136 to 1104   the hall: 176 m wide, 118 m high. A crack to thread at 236, a paper flake with six ways through at 318, teeth left and right at 470, a crack at 610, teeth at 740
//   hole          6 rows of tiles, 264 m long, from 400, 488 or 576. Arms on the walls climb to 110 m everywhere, so where it opens there is always a way up
//   above         strings from edge to edge every 44 m. The roof breaks away behind him, and the camera shows it once
//   1104 to 1480  the roof ends: 127 m down into the open, and on to the next mouth
const FROM = 136, ROWS = 22, TO = FROM + ROWS * 44, TOP = 118, LONG = 1480, SPOTS = [6, 8, 10], HOLE = 6;
const shape = (x, z) => z > FROM - 2 && z < TO + 2 && Math.abs(x) > 100 ? TOP + 9 : z > TO + 2 || z < FROM - 2 ? Math.max(0, Math.abs(x) - 150) * 0.5 : 0;
const arms = [], teeth = [], strings = [], open = [];
for (let z = FROM + 14, i = 0; z < TO - 10; z += 29, i++) { const s = i % 2 ? 1 : -1; arms.push({ x: s * 66, y: [54, 80, 106][i % 3], z, on: 'arm' }); if (i % 2) arms.push({ x: -s * 66, y: [106, 54, 80][i % 3], z: z + 9, on: 'arm' }); }
for (let z = FROM + 24, i = 0; z < TO - 20; z += 41, i++) for (const x of i % 2 ? [-24, 40] : [22, -42]) teeth.push([x, 50 + (i * 7 + (x > 0 ? 5 : 0)) % 13, z]);
for (let z = FROM + 7 * 44, i = 0; z <= TO + 20; z += 40, i++) for (const x of i % 2 ? [-26] : [26, -58]) strings.push({ x, y: TOP + 9 + 34 + (i % 3) * 6, z, on: 'wire', wire: [[-98, TOP + 9 + 46 + (i % 3) * 6], [x, TOP + 9 + 34 + (i % 3) * 6], [98, TOP + 9 + 46 + (i % 3) * 6]], up: TOP + 9 + 34 + (i % 3) * 6 });
for (const z of [70, 106]) for (const x of [-46, 0, 46]) open.push({ x: x + (z > 80 ? 14 : 0), y: 48, z, on: 'pole' });
for (let z = TO + 56, i = 0; z < LONG - 10; z += 38, i++) for (const x of i % 2 ? [-52, 6, 58] : [-22, 30]) open.push({ x, y: Math.max(48, 112 - i * 13), z, on: 'pole' });
export const CAVEIN = {
  area: 'ice', like: 'halls', name: 'Test cave', long: LONG, sets: ['icet'], heights: [[0, 0], [LONG, 0]], land: { shape, floor: 0 }, start: [0, 42, 34], goal: null, skill: 'dash',
  cavein: { from: FROM, to: TO, top: TOP + 9, spots: SPOTS, hole: HOLE },
  pieces: [
    { kit: 'walls', from: FROM, to: TO, h: TOP + 9.5, thick: 12, kind: 'cave', tall: 1, piece: 44 }, { kit: 'ceiling', from: FROM, rows: ROWS, h: TOP, spots: SPOTS, hole: HOLE },
    { kit: 'set', kind: 'ice', at: [['ic_slabs', -24, 0, 236, 0, 1], ['ic_jaw_up', 48, 0, 244, 0, 1], ['ic_flake', 12, 0, 318, 0, 1], ['ic_jaw_up', -34, 0, 470, 0, 1.2], ['ic_jaw_up', 36, 0, 470, 2, 1.2], ['ic_slabs', 26, 0, 610, 0, 1], ['ic_jaw_up', -44, 0, 618, 0, 1], ['ic_jaw_up', 0, 0, 740, 0, 1.3], ['ic_jaw_up', -62, 0, 752, 2, 1], ['ic_slabs', 30, 0, 900, 0, 1], ['ic_jaw_up', -40, 0, 990, 0, 1.2]] },
    { kit: 'teeth', from: FROM, h: TOP, at: teeth }, { kit: 'hang', at: [...arms, ...strings, ...open] }, { kit: 'spools', at: [[0, 40, 100], [0, 44, 360], [0, TOP + 40, 1000], [6, 60, 1260]] } ],
};
