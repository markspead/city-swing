// Atlantis 2, laid by hand, and nothing like Atlantis 1: no trench, no stair, no reef. A city stood at the edge of a whirlpool, and it is being pulled in. The way is what is left of its ring road: three quarters of the way round the whirlpool and 290 m down into it, all of it downhill and fast. On his right the side of it goes up 200 m, on his left it goes down into the middle, and far ahead he sees what comes next hanging on the other side.
//   0 to 64       a ledge, 110 m over the city
//   64 to 330     the plunge between two towers grown over with coral, over a coral arch or under it
//   340           two temples on top of each other at the edge: between the columns of one or the other, or over the roof
//   380 to 700    the ring road: a house from the left, one from the right, each over the middle, a ship that ran aground, two columns that lean across
//   700 to 820    the road is gone: 120 m of nothing, with a whale in it and two columns that still stand. Two air jumps
//   820 to 960    the colonnade: low between its columns lies the speed-up
//   960 to 1130   the road is gone again, and the current of the whirlpool flows over the hole
//   1130 to 1290  tall houses again, one from the left, one from the right
//   1290 to 1670  the bottom: the biggest temple of all, then two walls grown over with coral, one from the left, one from the right, and the gate behind them
// x is to the left, z ahead. Heights are from the road.
import { stories, pole, ease } from './laying.mjs';
const IN = 64, RIM = 330, END = 1670, LONG = 2300, EYE = 1290, TOP = -110, BOTTOM = -400, R = 200;
const guide = z => z < IN ? 0 : z < RIM ? TOP * ease((z - IN) / (RIM - IN - 40)) : z < EYE ? TOP + (BOTTOM - TOP) * (z - RIM) / (EYE - RIM) : BOTTOM;
const H = Array.from({ length: LONG + 1 }, (_, z) => Math.round(guide(z) * 100) / 100);
const inside = z => ease((z - RIM + 40) / 120) * ease((EYE + 60 - z) / 160); // how much of the whirlpool there is at z
const heading = Array.from({ length: LONG + 1 }); { let h = 0; for (let z = 0; z <= LONG; z++) { h += inside(z) / R; heading[z] = h; } }
const GAPS = [[700, 820], [960, 1130]];
const ring = (d, k) => k * 24 * Math.min(8, Math.floor(d / 24) + ease((d % 24) / 8)); // the city stood on rings, one over the other
const shape = (x, z) => { const a = Math.abs(x), w = inside(z), y = z < IN ? 0 : z < RIM ? TOP : guide(z); // to the left it goes down into the whirlpool, to the right up the side of it
  const flat = y + Math.max(0, a - 70) * 0.5, l = x > 44 ? -ring(x - 44, 1.7) : 0, r = x < -48 ? ring(-x - 48, 1.5) : 0;
  if (GAPS.some(([a, b]) => z > a && z < b)) return y - 90 - Math.max(0, x - 44) * 1.4 + r;
  return flat * (1 - w) + (y + l + r) * w; };
const T = (x, z, n, o) => stories('at', x, z, n, o), wire = (x, y, z, l = 46, r = 56) => ({ on: 'wire', x, y, z, up: y + 1, wire: [[l, y + 14], [x, y + 1], [-r, y + 18]] });
const JELLIES = [[-30, 742], [0, 736], [30, 742], [-20, 786], [18, 790], [-28, 1098], [4, 1094], [34, 1100], [14, 1176], [46, 1176], [-28, 1590], [0, 1584], [28, 1590], [-28, 1650], [0, 1644], [28, 1650]];
// the rest of the city, on the side of the whirlpool and on its way down
function dress(ground, r) { const P = [], N = ['at_house', 'at_ruin', 'at_arch', 'at_pillar', 'at_pillar', 'at_temple', 'at_lean', 'at_stack', 'at_mast', 'at_ruin'];
  for (let z = 372, i = 0; z < 1330; z += 19, i++) { const s = i % 5 < 3 ? -1 : 1, k = Math.floor(r() * 3), x = s < 0 ? -(48 + 24 * k + 15) : 44 + 24 * k + 15, n = N[Math.floor(r() * N.length)]; if (s < 0 && GAPS.some(([a, b]) => z > a - 30 && z < b + 30)) continue; P.push([n, x, -0.5, z, (n === 'at_temple' ? 0.6 : 0.8) + r() * 0.6, s * -1.57 + (r() - 0.5) * 0.5, 700]); }
  for (let z = 350, i = 0; z < 1300; z += 22, i++) P.push([['at_stag', 'at_tubes', 'at_brain', 'at_table', 'at_bigfan'][i % 5], -(54 + (i * 7) % 18), -1, z, 0.7 + (i % 3) * 0.3, i, 330]);
  for (const [x, z] of JELLIES) P.push(['at_jelly', x, -2, z, 1.7, 0]);
  return P; }
// what stands along the road: houses against the side on his right, columns along the edge on his left, so there is always something to hold on to and to run along
const ROW = []; for (let z = 390, i = 0; z < 1300; z += 58, i++) { if (GAPS.some(([a, b]) => z > a - 26 && z < b + 26) || z > 820 && z < 960) continue; ROW.push(['at_house', -62, 0.01, z, 1, [1.1, 2 + (i * 7 % 3) * 0.5, 0.9]], ['at_pillar', z < 400 ? 57 : 50, 0.01, z + (z < 400 ? 30 : 24), 0, [1, 1.8 + (i % 2) * 0.5, 1]]); }
export const MAELSTROM = {
  area: 'atlantis', art: 'reef', past: 'daylight', name: 'The Maelstrom', long: LONG, wide: 128, exact: 1, sets: ['seawalls', 'seat'], heading, height: H, exit: BOTTOM, land: { shape, floor: BOTTOM - 160, far: 700 }, dress, start: [0, 42, 34], goal: [0, END], skill: 'jump',
  rush: [19, 20, 890],
  pieces: [
    { kit: 'put', at: JELLIES.map(([x, z]) => ({ x, y: guide(z) + (GAPS.some(([a, b]) => z > a && z < b) ? -84 : 6), z, hx: 17, hy: 8, hz: 17, roof: 1, boing: GAPS.some(([a, b]) => z > a && z < b) ? 92 : 50, kind: 'bouncy', own: 1 })) },
    { kit: 'set', fit: 1, at: [
      ...T(44, 130, 3), ...T(-44, 180, 3), ['at_coralarch', 0, 0, 262, 0, 1.3], ['at_temple', 0, 0, 340, 0, 1.4], ['at_temple', 0, 88, 340, 0, 1.4],
      ['at_house', 32, 0, 420, 0, [2, 3, 1.4]], ['at_pillar', -37, 0, 412, 0, [1.4, 2, 1.4]], ['at_house', -28, 0, 510, 2, [2, 2.8, 1.4]], ['at_pillar', 39, 0, 527, 0, [1.4, 2, 1.4]], ['at_wreck', 16, 0, 590, 0, 1.9], ['at_pillar', -34, 0, 590, 0, [1.4, 2.2, 1.4]], ['at_lean', 24, 0, 660, 2, 1.7], ['at_lean', -24, 0, 690, 0, 1.7],
      ['at_whale', 14, -30, 760, 0, 2], ['at_mast', -26, -70, 770, 0, 1.6], ['at_pillar', 26, -90, 742, 0, [1.3, 4, 1.3]], ['at_pillar', -18, -90, 796, 0, [1.3, 4.4, 1.3]],
      ...[840, 880, 920].flatMap(z => [-38, 0, 38].map(x => ['at_pillar', x, 0, z, 0, [0.95, 2.1 + (z / 40 + (x + 38) / 38) % 3 * 0.45, 0.95]])),
      ['at_mast', 30, -80, 1010, 0, 2], ['at_stack', -30, -80, 1060, 0, 1.8],
      ['at_house', 42, 0, 1206, 0, [2, 3.4, 1.4]], ['at_house', -34, 0, 1280, 2, [2, 3.4, 1.4]],
      ['at_temple', 0, 0, 1350, 0, [2.3, 3.2, 2.3]], ...T(28, 1430, 2, { across: 1, bare: 3, thick: 0.35, tall: 1.8 }), ['at_pillar', 58, 0, 1490, 0, [1.6, 2.4, 1.6]], ...T(-28, 1515, 2, { across: 1, bare: 3, thick: 0.35, tall: 1.8 })] },
    { kit: 'set', fit: 1, at: ROW },
    { kit: 'wind', kept: 1, at: 966, to: 1130, path: [[940, -10, guide(940) + 44], [1000, -16, guide(1000) + 60], [1060, 0, guide(1060) + 76], [1110, 12, guide(1110) + 84], [1160, 6, guide(1160) + 84]], ringsAt: [980, 1030, 1080, 1120], low: [] },
    { kit: 'pins', at: [ wire(-8, 52, 112, 60, 60), wire(8, 54, 168, 60, 60), wire(-6, 52, 226, 60, 60), wire(10, 56, 290, 60, 60), wire(-14, 60, 372), wire(-22, 50, 420), wire(-6, 56, 462), wire(20, 50, 510), wire(0, 54, 548), wire(-22, 52, 592), wire(2, 56, 634), wire(0, 58, 676), wire(-12, 54, 716), wire(8, 50, 752), wire(-8, 52, 790), wire(18, 56, 828), wire(-18, 60, 862), wire(18, 58, 902), wire(-16, 56, 946), wire(-14, 50, 996), wire(8, 52, 1040), wire(-4, 66, 1084), wire(-20, 74, 1130), wire(-28, 54, 1172), wire(-22, 52, 1210), wire(4, 54, 1246), wire(22, 50, 1284), wire(-4, 58, 1322), wire(4, 50, 1382, 60, 60), wire(-8, 52, 1432, 40, 60), wire(8, 52, 1490, 60, 40), wire(-10, 50, 1556, 50, 50), wire(8, 52, 1606, 50, 50), pole(-10, 46, END - 24)] },
    { kit: 'spools', at: [[0, 30, 262], [-20, 26, 450], [20, 26, 520], [0, 40, 700], [0, 20, 850], [0, 70, 1060], [20, 26, 1190], [0, 30, 1420]] },
  ],
};
