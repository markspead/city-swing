// Flies at a moving train at every height, at ordinary speeds and at 140 with the power-up on. He must end on its front, land on its roof, or miss it: never come out the other side.
//   node rebuild/tests/train.mjs [game.html]
import path from 'node:path'; import { openReference } from './reference.mjs';
const { game, ref } = openReference(process.argv[2] && path.resolve(process.argv[2])), P = game.P, box = x => ({ x: x - 24, z: 170, w: 23, d: 6.4, h: 5.4, y0: 23, open: 1, roof: 1, train: 1, drive: 24 }); let bad = 0;
for (const v of [70, 100, 125, 140]) { let front = 0, roof = 0, missed = 0, through = 0; for (let y = 18; y <= 36; y += .5) for (const hz of [60, 120, 180]) for (const back of [0, .7, 1.4]) {
  ref.begin({ seed: 7, at: [0, y, 150 - back], speed: [0, 1, v], chain: 10, scene: { boxes: [-49, -24.5, 0, 24.5, 49].map(box), points: [], fullSpeed: v > 125 ? { x: 0, y, z: 153 } : null } });
  let inside = false, hit = false, on = false; for (let i = 0; i < hz * .6; i++) { ref.frame(1 / hz, { x: 0, y: 0 }); const s = ref.state(); if (s[20] === 2) { hit = true; break; } if (s[12]) on = true; if (s[2] > 168 && s[2] < 172 && s[1] > 23.6 && s[1] < 27.8) inside = true; if (s[2] > 176) break; }
  if (hit) front++; else if (inside) through++; else if (on) roof++; else missed++; }
  bad += through; console.log(String(v).padStart(4), 'm/s  ended on it', front, ' landed on the roof', roof, ' over or under it', missed, ' went through', through); }
console.log(bad ? 'NOT GOOD: ' + bad + ' went through' : 'good'); process.exit(bad ? 1 : 0);
