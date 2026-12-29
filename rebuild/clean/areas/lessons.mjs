// Learning the moves, one at a time. Every lesson is a stretch of street of its own that comes again and again until the move was made; then the next one begins.
// Data only: what stands there, what is said, what counts as done. shell/lessons.mjs runs them.
//   pc, phone: the words. The first line says what to press, the second what it's good for
//   show: which thumb control is ringed on a phone
//   done: { say, n } that many times this was heard; need(z of a wall): done once he is past it and has used it
import { DESCENT } from './descent.mjs';
const LONG = 640, post = (x, z, y = 48) => ({ x, y, z, on: 'pole' }), house = (x, z, w, d, h, tone = 0, more) => ({ x, z, w, d, h: h + 14, y0: -14, open: 1, roof: 1, kind: 'block', tone, ...more });
const rows = (from = 74, to = LONG - 10, skip = () => false, y = 48) => { const L = []; for (let z = from, i = 0; z < to; z += 40, i++) for (const x of [-58, -20, 20, 58]) if (!skip(z, x)) L.push(post(x + (i % 2 ? 7 : -7), z, y + (i * 7 + x + 58) % 7)); return L; };
const street = (pieces, more) => ({ area: 'city', long: LONG, heights: [[0, 0], [LONG, 0]], start: [0, 42, 34], goal: null, skill: 'dash', ...more, pieces: [...pieces, { kit: 'beyond', from: 0, to: LONG, h: [24, 90], w: [20, 42], gap: 24 }] });
const put = (...at) => ({ kit: 'put', at }), pins = at => ({ kit: 'pins', at }), sweets = (...at) => ({ kit: 'spools', at }), red = (x, z, w, h) => ({ x, z, w, d: 7, h: h + 14, y0: -14, open: 1, smash: 1, kind: 'break', tone: 0 });
const near = (list, d) => z => list.some(q => Math.abs(z - q) < d);
// a wall from one side of the street to the other
const shut = (z, h, d = 14, tone = 1) => house(0, z, 190, d, h, tone);
export const LESSONS = [
  { id: 'swing', part: 0, name: 'Swing', pc: ['Hold left click to grab, let go as you swing up', 'Three good ones and you have it'], phone: ['Hold grab, let go as you swing up', 'Three good ones and you have it'], show: 'grab', done: { say: 'fling', n: 3 },
    place: street([pins(rows())]) },
  { id: 'dive', part: 0, name: 'Dive', pc: ['Pull the mouse back to dive, push it to float', 'A dive makes you fast. Go under the beam'], pcTurned: ['Push the mouse to dive, pull it back to float', 'A dive makes you fast. Go under the beam'], keys: ['W dives, S floats', 'A dive makes you fast. Go under the beam'], phone: ['Stick forward to dive, back to float', 'A dive makes you fast. Go under the beam'], show: 'stick', done: { dive: 0.5, past: [290] },
    place: street([put(house(0, 290, 190, 12, 26, 2, { y0: 46, h: 30 }), house(-91, 290, 10, 14, 76, 2), house(91, 290, 10, 14, 76, 2)), pins(rows(74, LONG - 10, near([290], 26)))]) },
  { id: 'side', part: 0, name: 'Dodge', pc: ['A dashes left, D dashes right', 'Once each way. On the rope too'], keys: ['J dashes left, L dashes right', 'Once each way. On the rope too'], phone: ['Tap either half of the yellow bar', 'Once left, once right. On the rope too'], show: 'side', done: { left: 1, right: 1 },
    place: street([put(house(-4, 170, 26, 18, 84, 0), house(40, 170, 24, 18, 60, 2), house(18, 290, 26, 18, 84, 1), house(-44, 290, 24, 18, 60, 3), house(-14, 410, 26, 18, 84, 2), house(42, 410, 24, 18, 60, 0), house(10, 530, 26, 18, 84, 3)), pins(rows(74, LONG - 10, near([170, 290, 410, 530], 16)))]) },
  { id: 'wall', part: 0, name: 'Wall run', pc: ['Steer into a wall to run along it', 'Left click kicks off. Do it before your feet slip'], phone: ['Steer into a wall to run along it', 'Grab kicks off. Do it before your feet slip'], show: 'grab', done: { say: 'wallKick', n: 2 },
    place: street([put(house(34, 200, 16, 130, 92, 1), house(-34, 200, 16, 130, 92, 3), house(34, 460, 16, 130, 92, 2), house(-34, 460, 16, 130, 92, 0)), pins([...rows(74, 120), post(0, 128), ...rows(290, 380), post(0, 386), ...rows(546, LONG - 10)])]) },
  { id: 'roof', part: 0, name: 'Roofs', pc: ['Land on a roof and you keep running', 'Left click jumps, best right at the edge'], phone: ['Land on a roof and you keep running', 'Grab jumps, best right at the edge'], show: 'grab', done: { say: 'roofJump', n: 2 },
    place: street([put(house(0, 170, 74, 110, 20, 1), house(0, 320, 74, 110, 20, 0), house(0, 470, 74, 110, 20, 2)), pins([post(-20, 76), post(20, 76), post(0, 108), ...rows(560, LONG - 10)])]) },
  { id: 'wind', part: 0, name: 'Wind', pc: ['Fly through a ring and the wind carries you', 'Three rings. A grab ends it'], phone: ['Fly through a ring and the wind carries you', 'Three rings. A grab ends it'], done: { say: 'ring', n: 3 },
    place: street([{ kit: 'wind', at: 130, to: 520, x: 0, up: 38, sway: 16, gap: 120 }, pins([post(-20, 74), post(20, 74), post(0, 106), ...rows(560, LONG - 10)])]) },
  { id: 'rush', part: 0, name: 'Pick-ups', pc: ['Take the kite: five seconds of full speed', 'The gold sweets fill your power bar'], phone: ['Take the kite: five seconds of full speed', 'The gold sweets fill your power bar'], done: { say: 'rush', n: 1 },
    place: street([sweets([0, 32, 110], [0, 32, 150], [0, 34, 190], [20, 34, 400], [-20, 34, 480]), pins(rows())], { rush: [0, 32, 250] }) },
  { id: 'smash', part: 0, name: 'Smash', pc: ['Fly straight through the red', 'Ten clean moves charge a smash. This one is a gift'], phone: ['Fly straight through the red', 'Ten clean moves charge a smash. This one is a gift'], charged: true, done: { say: 'smash', n: 1 },
    place: street([put(red(0, 230, 62, 80), house(-61, 232, 60, 16, 104, 1), house(61, 232, 60, 16, 88, 3), red(0, 480, 62, 80), house(-61, 482, 60, 16, 88, 2), house(61, 482, 60, 16, 104, 0)), pins(rows(74, LONG - 10, near([230, 480], 14)))]) },
  { id: 'dash', part: 0, name: 'Air dash', pc: ['Right click flings you ahead', 'Your first power. Cross the long gap with it'], phone: ['The power button flings you ahead', 'Your first power. Cross the long gap with it'], show: 'power', done: { say: 'skill', n: 2 },
    place: street([pins(rows(74, LONG - 10, z => z > 180 && z < 300 || z > 420 && z < 540)), sweets([0, 34, 240], [0, 34, 480])]) },
  { id: 'jump', part: 1, name: 'Two air jumps', skill: 'jump', pc: ['Right click jumps in mid air, twice per grab', 'Over the house with it'], phone: ['Power jumps in mid air, twice per grab', 'Over the house with it'], show: 'power', done: { say: 'skill', n: 2, past: [250, 500] },
    place: street([put(shut(250, 62, 20), shut(500, 62, 20, 2)), pins(rows(74, LONG - 10, near([250, 500], 18)))]) },
  { id: 'glide', part: 1, name: 'Glide', skill: 'glide', pc: ['Hold right click to stay up', 'Nothing to grab for a while. Glide across'], phone: ['Hold power to stay up', 'Nothing to grab for a while. Glide across'], show: 'power', done: { glide: 1, past: [330] },
    place: street([pins(rows(74, LONG - 10, z => z > 150 && z < 330)), sweets([0, 36, 200], [0, 32, 250], [0, 28, 300])]) },
  { id: 'sling', part: 1, name: 'Slingshot', skill: 'sling', pc: ['Hold right click, aim, let go', 'Time slows while you pull. It throws you far'], phone: ['Hold power, aim with the stick, let go', 'Time slows while you pull. It throws you far'], show: 'power', done: { say: 'skill', n: 2 },
    place: street([pins(rows(74, LONG - 10, z => z > 180 && z < 310 || z > 420 && z < 550))]) },
  { id: 'phase', part: 1, name: 'Phase', skill: 'phase', pc: ['Right click takes you through anything', 'One second long. Press it just before the wall'], phone: ['Power takes you through anything', 'One second long. Press it just before the wall'], show: 'power', done: { say: 'phase', n: 1, past: [260, 520] },
    place: street([put(shut(260, 130), shut(520, 130, 14, 3)), pins(rows(74, LONG - 10, near([260, 520], 16)))]) },
  { id: 'leap', part: 1, name: 'Super jump', skill: 'leap', pc: ['Right click jumps higher than a tower', 'Press it well before the wall, and you go over'], phone: ['Power jumps higher than a tower', 'Press it well before the wall, and you go over'], show: 'power', done: { say: 'leap', n: 1, past: [280, 560] },
    place: street([put(shut(280, 112, 20, 2)), pins(rows(74, LONG - 10, near([280], 20)))]) },
  { id: 'slam', part: 1, name: 'Slam', skill: 'slam', pc: ['Right click drops you like a stone', 'All that height turns into speed ahead'], phone: ['Power drops you like a stone', 'All that height turns into speed ahead'], show: 'power', done: { deep: 40 },
    place: street([put(house(-30, 90, 24, 24, 90, 1), house(30, 90, 24, 24, 90, 2)), pins([...[74, 114, 154].flatMap(z => [post(-20, z, 132), post(20, z, 132)]), ...rows(300, LONG - 10)])], { start: [0, 126, 34] }) },
  { id: 'bounce', part: 1, name: 'Bounce', skill: 'bounce', pc: ['Right click, then hit something on purpose', 'It throws you up instead of hurting you'], phone: ['Press power, then hit something on purpose', 'It throws you up instead of hurting you'], show: 'power', done: { say: 'thrown', n: 1, past: [260, 520] },
    place: street([put(shut(260, 74, 16, 0), shut(520, 74, 16, 1)), pins(rows(74, LONG - 10, near([260, 520], 16)))]) },
  { id: 'slow', part: 1, name: 'Slow time', skill: 'slow', pc: ['Right click slows everything but the clock', 'Time enough for the three narrow gaps'], phone: ['Power slows everything but the clock', 'Time enough for the three narrow gaps'], show: 'power', done: { say: 'slow', n: 1, past: [360] },
    place: street([put(...[[210, 14], [285, -14], [360, 14]].flatMap(([z, c], i) => [house((c - 8 - 95) / 2, z, c - 8 + 95, 10, 90, i), house((c + 8 + 95) / 2, z, 95 - c - 8, 10, 90, i + 1)])), pins(rows(74, LONG - 10, near([210, 285, 360], 9)))]) },
  { id: 'ski', part: 1, name: 'Skis', pc: ['On snow you ski. Steer to carve, dive to go faster', 'Left click jumps. Jump twice'], phone: ['On snow you ski. Steer to carve, forward to go faster', 'Grab jumps. Jump twice'], show: 'grab', done: { say: 'skiJump', n: 2 }, place: { ...DESCENT, chase: null } },
];
export const PARTS = [{ name: 'the moves', found: 'moves' }, { name: 'the powers', found: 'powers' }];
export const ROOMS = Object.fromEntries(LESSONS.map(l => ['learn-' + l.id, { ...l.place, name: l.name, skill: l.skill || 'dash' }]));
