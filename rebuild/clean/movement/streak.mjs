// Clean moves, the chain, the smash they charge, and hard hits.
import { clamp } from './math.mjs'; import { HARD, SMASH } from './settings.mjs';
export function streak(m) {
  const { P, W, CH, SK, HH, BO } = m;
  m.topSpeed = () => 38 + CH.v * 4.2;
  m.breaks = s => s.smash && (SK.ready || SK.through > 0); // one charge goes through everything red that stands right behind, not only the first wall
  m.link = why => {
    CH.v = Math.min(10, CH.v + 1); CH.best = Math.max(CH.best, CH.v); SK.n++; P.meter = Math.min(100, P.meter + 4);
    let charged = false; if (!SK.ready) { SK.fill++; if (SK.fill >= 10) { SK.ready = true; charged = true; } }
    m.say(charged ? 'charged' : 'link', why, SK.n);
    const k = m.kickFor(why); m.boost(k); if (k > 1) m.say('kick', k);
    if (!HH.on) return; HH.left--; if (HH.left <= 0) { HH.on = false; HH.saved++; m.say('steady'); }
  };
  m.sloppy = why => { if (SK.ready || !SK.fill) return; SK.fill = Math.max(0, SK.fill - 3); m.say('sloppy', why); };
  m.loseStreak = () => { const n = SK.n, had = SK.ready; CH.v = 0; SK.n = 0; SK.fill = 0; SK.ready = false; m.say('lost', n, had); };
  m.smash = s => { // straight through it: time catches, it comes apart, and all his speed stays, with 16 more for the first wall of a charge
    const first = SK.ready, vx = P.v.x, vz = Math.max(P.v.z, 40); m.say('smash', s, first, { ...P.p }, P.v.z);
    for (const a of s.anc) a.gone = true; s.y = -900; s.gone = true;
    SK.ready = false; SK.fill = 0; SK.smashes++; SK.slow = 0.34; P.inv = 0.8; P.v.z = vz + 16; P.v.y = Math.max(P.v.y, 4); m.flip();
    P.v.x = vx; BO.t = 0; if (first) { SK.through = SMASH.through; P.time = Math.max(0, P.time - SMASH.off); } else P.v.z -= 16;
  };
  m.hit = (nx, ny, nz, big) => {
    const s = SK.lastS, charged = s && m.breaks(s); knock(nx, ny, nz, big, s); if (!s || charged) return;
    if (P.time - HH.t < HARD.grace) return; /* bouncing between two walls is one mistake */ HH.t = P.time; HH.n++;
    if (m.hard || HH.on) { HH.on = false; m.end(m.hard ? 'ONE HIT, HARD MODE' : 'SECOND HARD HIT'); return; }
    HH.on = true; HH.left = HARD.need; m.say('shaken');
  };
  function knock(nx, ny, nz, big, s) {
    SK.lastS = null; if (!s) { P.inv = 0.4; m.say('graze'); return; } // loose falling pieces only knock you
    if (m.breaks(s)) { P.v.z = Math.max(P.v.z, SK.preZ); m.smash(s); return; }
    const v = P.v, k = big ? 12 : 8; v.scale(big ? 0.45 : 0.6); v.x += nx * k; v.y += ny * k; v.z += nz * k; v.y += 3;
    P.meter = Math.max(0, P.meter - (big ? 35 : 25)); m.release(false); P.inv = 0.9; P.grabLock = 0.8; P.glide = false; P.sling = false; P.hits++; m.say('hit', big);
    P.grabLock = 0.25; v.z = Math.max(v.z, -4); m.loseStreak();
    if (s.side === 0) { const w = s.hx + (Math.abs(s.x) < 1 && s.hx < 6 ? 4.2 : 0) + 2, L = m.lane(P.p.z - 2, P.p.z + 12), a = s.x - w - L.l, b = L.r - s.x - w, go = Math.min(a, b) < 3 ? (a > b ? -1 : 1) : Math.sign(P.p.x - s.x) || 1; v.x = go * 19; } // bounced toward the way round, so you don't hit it twice
  }
}
