// The test map: one straight street that comes again and again, with something on it for each new power. Every obstacle can also be passed without one.
const rows = []; for (let z = 70, i = 0; z < 990; z += 40, i++) for (const x of [-58, -20, 20, 58]) rows.push({ x: x + (i % 2 ? 7 : -7), z, y: 46 + (i * 7 + x) % 8, on: 'pole' });
const across = (z, d, h, gap) => gap ? { x: -gap * 12, z, w: 152, d, h: h + 14, y0: -14, open: 1, roof: 1, kind: 'block', tone: 1 } : { x: 0, z, w: 190, d, h: h + 14, y0: -14, open: 1, roof: 1, kind: 'block', tone: 2 };
export const LAB = {
  area: 'city', name: 'Test map', long: 1020, heights: [[0, 0], [1020, 0]], skill: 'phase', goal: null,
  pieces: [
    { kit: 'put', at: [
      across(190, 12, 62, 1),                                                          // one wall over the whole street but for 24 m on the left
      { x: 0, z: 350, w: 64, d: 46, h: 94, y0: -14, open: 1, roof: 1, kind: 'block', tone: 0 }, // a thick house in the middle
      across(500, 10, 56, -1), across(545, 10, 56, 1), across(590, 10, 56, -1),        // three thin ones, open on the right, the left, the right
      { x: 0, z: 790, w: 176, d: 26, h: 134, y0: -14, open: 1, roof: 1, kind: 'block', tone: 3 }, // 120 m high: over it, through it, or through the hole
    ] },
    { kit: 'pins', at: rows.filter(p => Math.abs(p.z - 190) > 12 && Math.abs(p.z - 790) > 20 && !(Math.abs(p.z - 350) < 30 && Math.abs(p.x) < 38) && ![500, 545, 590].some(z => Math.abs(p.z - z) < 9)) },
    { kit: 'spools', at: [[0, 36, 110], [30, 34, 270], [-30, 34, 430], [0, 36, 660], [20, 40, 720], [0, 40, 900], [-24, 36, 960]] },
    { kit: 'beyond', from: 0, to: 1020, h: [24, 90], w: [20, 42], gap: 24 } ],
};
