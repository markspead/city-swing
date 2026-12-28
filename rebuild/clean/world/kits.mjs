// What the words in the area data mean. Each kit lays pieces along a section: k is what the data says, c is the section being built.
// x is to the left of the guide line, z along it, heights are counted from the land there. Nothing here knows an area by name.
import { clamp } from './guide.mjs';
const pick = (r, v) => Array.isArray(v) ? v[0] + (v[1] - v[0]) * r() : v, any = (r, L) => L[Math.floor(r() * L.length) % L.length];
export const KITS = {
  // walls along both sides (or one): the edge of a cave, a gorge, a street
  *walls(c, k) { const L = k.piece || 16; for (const sd of k.side ? [k.side] : [1, -1]) for (let z = k.from; z < k.to - 1; z += L) { const d = Math.min(L, k.to - z), t = k.thick || 14, h = pick(c.r, k.h); c.box({ x: sd * ((k.at || 88) + t / 2), z: z + d / 2, w: t, d: d + 0.3, h: h + 30, y0: -30, side: sd, kind: k.kind || 'wall', roof: k.roof ? 1 : 0, tone: any(c.r, k.tones || [0, 1, 2]) }); if (c.n++ % 12 === 0) yield; } },
  // a cave: walls both sides, a roof over it, thick teeth of rock under the roof to swing from
  *cave(c, k) {
    yield* KITS.walls(c, { ...k, thick: 12, h: k.h + 4, kind: 'cave' }); const L = 16; for (let z = k.from; z < k.to - 1; z += L) { const d = Math.min(L, k.to - z); c.box({ x: 0, z: z + d / 2, w: 204, d: d + 0.3, h: 10, y0: k.h, kind: 'caveroof', tone: any(c.r, [0, 1, 2]) }); if (c.n++ % 12 === 0) yield; }
    const gap = k.gap || 40, rows = Math.floor((k.to - k.from) / gap); for (let i = 0; i < rows; i++) { const z = k.from + gap * (i + 0.5); for (const x of k.xs || [-58, -20, 20, 58]) { const q = x + (c.r() - 0.5) * 14, y = pick(c.r, k.points || [44, 54]), zz = z + (c.r() - 0.5) * 10; c.box({ x: q, z: zz, w: 5, d: 5, h: k.h - y - 1, y0: y + 1, kind: 'tooth', tone: any(c.r, [0, 1, 2]) }); c.point({ x: q, z: zz, y, on: 'tooth' }); } if (c.n++ % 6 === 0) yield; }
  },
  // rows of points to grab. on: pole (a post with an arm), rope (hung from a line across), air (a balloon, a drone, a lamp on nothing)
  *points(c, k) { const gap = k.gap || 40; let i = 0; for (let z = k.from; z < k.to; z += gap, i++) { const xs = k.xs || [-60, -22, 22, 60]; for (const x of xs) { if (k.skip && c.r() < k.skip) continue; c.point({ x: clamp(x + (c.r() - 0.5) * (k.loose ?? 16), -80, 80), z: z + (c.r() - 0.5) * (k.loose ?? 16) * 0.6 + (i % 2) * (k.shift || 0), y: pick(c.r, k.h || [40, 50]), on: k.on || 'pole', to: k.to_ }); } if (c.n++ % 8 === 0) yield; } },
  // things standing in the open: towers, stacks, rocks, trees. Never so many that a row has no way round: each row leaves a gap at least `room` wide, and the gap wanders
  *blocks(c, k) {
    const gap = k.gap || 60, room = k.room || 44; let way = 0, row = 0; for (let z = k.from; z < k.to; z += gap, row++) {
      way = clamp(way + (c.r() - 0.5) * 70, -50, 50); const n = Math.round(pick(c.r, k.n || [2, 3])), xs = []; for (let i = 0; i < n; i++) for (let t = 0; t < 12; t++) { const w = pick(c.r, k.w || [16, 26]), x = (c.r() - 0.5) * 2 * (86 - w / 2); if (Math.abs(x - way) < room / 2 + w / 2 || xs.some(q => Math.abs(q[0] - x) < (q[1] + w) / 2 + 12)) continue; xs.push([x, w]); break; }
      for (const [x, w] of xs) { const d = pick(c.r, k.d || [16, 28]), h = pick(c.r, k.h || [20, 60]); c.box({ x, z: z + (c.r() - 0.5) * gap * 0.3, w, d, h: h + 14, y0: -14, open: 1, loose: 1, roof: k.roof === 0 ? 0 : 1, kind: k.kind || 'block', tone: any(c.r, k.tones || [0, 1, 2, 3]), sink: k.sink && c.r() < k.sink ? 1 : 0 }); if (k.top && c.r() < k.top) c.point({ x, z, y: h + 26, on: 'pole', foot: h }); }
      if (c.n++ % 4 === 0) yield; } },
  // two legs and a beam over the way, with points under the beam
  *arches(c, k) { const gap = k.gap || 120; for (let z = k.from; z < k.to; z += gap) { const w = pick(c.r, k.w || [90, 130]), x = (c.r() - 0.5) * (160 - w), h = pick(c.r, k.h || [52, 66]), t = k.t || 12; for (const s of [1, -1]) c.box({ x: x + s * (w / 2), z, w: t, d: t, h: h + 14, y0: -14, open: 1, kind: k.kind || 'rock', tone: 1 }); c.box({ x, z, w: w + t, d: t, h: k.beam || 9, y0: h, roof: 1, kind: k.kind || 'rock', tone: 2 }); for (const q of [-0.28, 0, 0.28]) c.point({ x: x + q * w, z: z - t / 2 - 1.2, y: h - 1.5, on: 'under', up: h }); yield; } },
  // thin decks across the way, to run on or duck
  *decks(c, k) { const gap = k.gap || 150; for (let z = k.from; z < k.to; z += gap) { const h = pick(c.r, k.h || [24, 34]), w = pick(c.r, k.w || [60, 110]), x = (c.r() - 0.5) * (170 - w); c.box({ x, z, w, d: pick(c.r, k.d || [8, 14]), h: 2.4, y0: h, roof: 1, kind: k.kind || 'bridge', tone: 0 }); yield; } },
  // red walls: straight through with a charge, round or over them without
  *red(c, k) { for (const [x, z, w, h] of k.at) { c.box({ x, z, w, d: 7, h: h + 14, y0: -14, open: 1, smash: 1, kind: 'break', tone: 0 }); } yield; },
  // roofs that throw you up
  *bouncy(c, k) { for (const [x, z, w, d, h] of k.at) c.box({ x, z, w: w || 18, d: d || 12, h: 3, y0: h || 10, boing: k.up || 30, kind: 'bouncy', tone: 0 }); yield; },
  // pieces given one by one
  *put(c, k) { for (const p of k.at) { c.box(p); if (c.n++ % 24 === 0) yield; } },
  *hang(c, k) { for (const p of k.at) c.point(p); yield; },
  *spools(c, k) { for (const [x, y, z] of k.at) c.pick(x, y, z); yield; },
  // rising wind: rings one after the other along a current. It sways from side to side and climbs by itself (climb), or with the land
  *wind(c, k) { c.wind = { z: k.at, from: k.at - 22, to: k.to, x: k.x || 0, shift: k.shift || 0, sway: k.sway ?? 26, wave: k.wave || 205, up: k.up || 38, more: k.more || 0, climb: k.climb || 0, level: k.level }; for (let z = k.at, i = 0; z <= k.to && i < (k.rings || 99); z += k.gap || 163, i++) { const o = c.windAt(z); c.rings.push({ x: o.x, y: o.y, z, hit: false }); } yield; }
};
