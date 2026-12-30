// Steampunk 2, laid by hand, and nothing like Steampunk 1: no clock, no walls on both sides, but a railway through the air. A viaduct 110 m high walks across a valley on iron frames. He flies under it, through its legs, beside it or on top of it, up a hill of cogwheels to a second one 220 m higher, and off its end.
//   0 to 66       the platform, 150 m over the valley
//   66 to 200     down through the hall of the station that hangs over the edge
//   200 to 620    the lower viaduct: from frame to frame, now left, now right. Through the frames, under the rails, or on top where the pistons come down
//   620 to 770    it is broken: 140 m without rails, and a boiler hangs in the gap
//   770 to 980    up the hill, 220 m, on the steam that blows out of it, through cogwheels as high as a house
//   980 to 1240   the upper viaduct: on top of it, between signal towers, right, left
//   1240 to 1430  here it has fallen: only its legs still stand, each lower than the one before, and he dives 280 m down along them
//   1430 to 1720  the yard: chimneys, the walls of two engine sheds, one from each side, and the gate
// x is to the left, z ahead. Heights of what is `put` and what up() turns are from the floor of the valley; those of the other pieces and pins from the guide under them.
import { stories, ease, pole } from './laying.mjs';
const IN = 66, TOP = 150, HIGH = 180, YARD = -60, CLIMB = [766, 1010], EDGE = 1240, END = 1850, LONG = 2510, DECK = 104, SKY = 272;
const guide = z => z < IN ? TOP : z < CLIMB[0] ? TOP * (1 - ease((z - IN) / 90)) : z < EDGE ? HIGH * ease((z - CLIMB[0]) / (CLIMB[1] - CLIMB[0])) : HIGH + (YARD - HIGH) * ease((z - EDGE) / 230);
const H = Array.from({ length: LONG + 1 }, (_, z) => Math.round(guide(z) * 100) / 100), h = z => H[Math.max(0, Math.min(LONG, Math.round(z)))], up = (y, z) => y - h(z) || 0.01;
const shape = (x, z) => { const a = Math.abs(x); if (z < IN) return TOP; if (z >= CLIMB[0] && z < EDGE) return z < CLIMB[1] ? h(z - 45) - 10 * ease((z - CLIMB[0]) / 60) : a < 120 ? 90 : 90 + (a - 120) * 0.8; const y = z < CLIMB[0] ? 0 : YARD; return y + Math.max(0, a - 96) * 1.1; };
// where the viaduct stands, left and right
const X = z => Math.round(z < 700 ? 26 * Math.sin((z - 150) / 82) : 16 * Math.sin((z - 960) / 60));
const frames = [], decks = [];
for (let z = 170, i = 0; z < 620; z += 52, i++) { frames.push(['sp_frame', X(z), 0.01, z, 0, [1.2, 1.15, 1.6]]); decks.push([X(z + 26), DECK, z + 26, 27]); }
for (let z = 1022, i = 0; z < EDGE - 20; z += 54, i++) { frames.push(['sp_frame', X(z), up(90, z), z, 0, [1.8, 2.5, 2.2]]); decks.push([X(z + 28), SKY, z + 28, 29]); }
const deck = ([x, y, z, hz]) => ({ x, y, z, hx: 12, hy: 2, hz, kind: 'bridge', tone: 1, roof: 1 });
const piston = (x, z, y0, y1, period, shift, k = 1.3) => ({ z, hx: 12 * k, hy: 7 * k, hz: 12 * k, x, y: y0, kind: 'press', own: 1, mover: { kind: 'press', art: 'sp_piston', x: [x, x], y: [y0, y1], period, shift, k, turn: 0 } });
const shed = (x, z) => ['a', 'b', 'a', 'b'].map((s, i) => ['sp_tower_mid_' + s, x, i * 60 + 0.01, z, 1, [0.35, 1, 1.4], 3]);
const T = (x, z, n, o) => stories('sp', x, z, n, o), wire = (x, y, z, w = 58, d = 10) => ({ on: 'wire', x, y: up(y, z), z, up: up(y + 1, z), wire: [[w, up(y + d, z)], [x, up(y + 1, z)], [-w, up(y + d, z)]] });
// the works on both sides of the valley, on their terraces, and the town behind the yard
function dress(ground, r) { const P = [], N = ['sp_side_a', 'sp_side_b', 'sp_chimney', 'sp_pipes', 'sp_tower_foot', 'sp_side_b', 'sp_kettle', 'sp_chimney'];
  for (let z = 90, i = 0; z < LONG - 60; z += 24, i++) { if (z > CLIMB[0] - 10 && z < EDGE + 20) continue; const s = i % 2 ? 1 : -1, k = i % 3, n = N[Math.floor(r() * N.length)], x = 116 + k * 34 + r() * 10; P.push([n, s * x, -6 - (x - 96) * 0.25, z, (n === 'sp_chimney' || n === 'sp_kettle' ? 1.7 : 1.1) + r() * 0.5, s * 1.57, 900]); }
  for (let z = CLIMB[0], i = 0; z < EDGE; z += 58, i++) for (const s of [1, -1]) P.push([['sp_pipes', 'sp_chimney', 'sp_side_a', 'sp_kettle'][(i + (s > 0 ? 2 : 0)) % 4], s * (76 + (i % 3) * 16), -6, z, 1.2 + r() * 0.6, s * 1.57, 700]);
  for (let i = 0; i < 14; i++) P.push([['sp_tower_foot', 'sp_chimney', 'sp_side_a'][i % 3], (i - 6.5) * 22, -1, END + 170 + (i * 53) % 130, 1.6 + r() * 1.2, 0, 900]);
  return P; }
export const VIADUCT = {
  area: 'steam', art: 'gears', then: [[EDGE + 40, 'docks']], past: 'clockwork', name: 'The Viaduct', long: LONG, wide: 128, exact: 1, sets: ['steamwalls', 'steamt'], height: H, exit: YARD, land: { shape, floor: YARD - 30, far: 800 }, start: [0, 42, 34], goal: [0, END], skill: 'slow', dress,
  rush: [X(420), 40, 430],
  pieces: [
    { kit: 'put', at: decks.map(deck).concat([piston(X(300), 300, 190, DECK + 14, 2.8, 0), piston(X(404), 404, 190, DECK + 14, 2.8, 0.35), piston(X(508), 508, 190, DECK + 14, 2.8, 0.7)]) },
    { kit: 'set', fit: 1, kind: 'brass', at: frames.concat([
      ...T(92, 260, 3), ...T(-78, 330, 2, { crest: 1 }), ...T(80, 430, 2, { crest: 1 }), ...T(-94, 520, 3), ...T(70, 600, 2, { crest: 1 }),
      ['sp_boiler', X(502), DECK, 502, 0, 1.4], ['sp_boiler', 30, up(84, 690), 690, 1, 1.6], ...T(-60, 700, 2, { crest: 1 }),
      ['sp_mast', X(1070) + 20, up(SKY, 1070), 1070, 0, 1], ['sp_mast', X(1140) - 20, up(SKY, 1140), 1140, 0, 1], ['sp_watch', X(1200), up(SKY, 1200), 1200, 0, 1],
      ...[[1256, 42, 332], [1310, -40, 304], [1366, 40, 230], [1424, -38, 160]].flatMap(([z, x, top]) => Array.from({ length: Math.ceil((top + 60) / 220) }, (_, i) => ['sp_frame', x, up(top - 220 * (i + 1), z), z, 0, [1.8, 2.5, 2.2]])),
      ...[[1450, 50, 4], [1500, -52, 3.4], [1600, 48, 2.8]].map(([z, x, k]) => ['sp_chimney', x, 0.01, z, 0, [2, k, 2]]), ...shed(42, 1600), ...shed(-40, 1720)]) },
    { kit: 'gears', at: [[4, 856, 0.5, 1, 38], [2, 912, 0.6, -1, 28], [-2, 966, 0.7, 1, 18]].map(([x, z, rate, dir, y]) => ({ x, y, z, k: 2.6, rate, dir })) },
    { kit: 'wind', kept: 1, at: 766, to: 1010, path: [[744, 0, 40], ...[[780, 0], [824, -8], [884, 10], [944, -2], [984, 0], [1010, 0], [1040, 0]].map(([z, x]) => [z, x, h(z) + 48])], ringsAt: [766, 800, 838, 898, 958], low: [[0, 76, 768], [0, 100, 772], [28, 50, 770], [-28, 50, 770], [28, 80, 774], [-28, 80, 774], [0, 18, 772], [28, 24, 776], [-28, 24, 776], [0, 126, 778], ...[806, 846, 886, 926, 966].flatMap(z => [[30, h(z) + 20, z], [-30, h(z) + 20, z], [58, h(z) + 34, z + 10], [-58, h(z) + 34, z + 10]])] },
    { kit: 'pins', at: [wire(-10, 178, 88), wire(8, 130, 134), wire(-8, 92, 186), ...[222, 274, 326, 378, 430, 482, 534, 586].map((z, i) => wire(X(z) + (i % 2 ? 34 : -34), 74 + (i % 3) * 8, z + 10)), wire(0, 90, 640), wire(-14, 84, 690), wire(8, 78, 740), ...[[-14, 838], [12, 890], [-10, 942], [6, 992]].map(([x, z]) => wire(x, h(z) + 62, z, 70, 16)), ...[1044, 1098, 1152, 1206].map((z, i) => wire(X(z) + (i % 2 ? 36 : -36), HIGH + 52, z)), ...[1056, 1112, 1168, 1224].map((z, i) => wire(X(z) + (i % 2 ? 14 : -14), SKY + 60, z)),  wire(-6, 20, 1452), wire(-10, 130, 1440), wire(-30, 70, 1500), wire(6, -4, 1502), wire(-36, 16, 1550, 40), wire(-28, -4, 1594, 20), wire(0, -4, 1660), wire(26, -4, 1714, 58), wire(4, -4, 1766), wire(-8, -4, 1814), pole(-10, 46, END - 20)] },
    { kit: 'spools', at: [[0, 40, 140], [X(370), 60, 370], [X(530), 60, 530], [0, 50, 700], [0, 30, 1000], [X(1160), 110, 1160], [0, 60, 1360]] },
  ],
};
