// A small section in the form that width.mjs and late.mjs read: a road that bends and drops, a few buildings, and with ?hall two long walls that make it a hallway.
// It is only here to show the form and to prove the checks work on a bend. Both should pass:  node rebuild/tests/width.mjs rebuild/tests/example-section.mjs
const line = s => { const a = s / 500, r = 500; return [r - r * Math.cos(a), 200 - s * 0.12, r * Math.sin(a)]; }; // a left bend of 500 m radius
const put = (s, x, hx, hy, hz, name) => { const p = line(s), a = s / 500; return { x: p[0] + Math.cos(a) * x, y: p[1] + hy, z: p[2] - Math.sin(a) * x, hx, hy, hz, yaw: a, name }; };
const boxes = [put(260, 30, 20, 26, 10, 'corner shop'), put(420, -45, 14, 26, 12, 'depot'), put(560, 60, 10, 18, 14, 'bakery')];
if (process.env.HALL) for (let s = 100; s < 500; s += 20) boxes.push(put(s, 45, 2, 40, 11, 'left wall'), put(s, -45, 2, 40, 11, 'right wall')); // HALL=1 must fail the width check
if (process.env.BLIND) boxes.push(put(290, 25, 34, 26, 6, 'hidden behind the corner shop')); // BLIND=1 must fail the late check
export default { name: 'example', length: 700, line, boxes, ground: (x, z) => 200 - Math.atan2(z, 500 - x) * 500 * 0.12 };
