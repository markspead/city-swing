// The open sea, pure: how high it stands at a place and a moment, and how something that floats lies on it. x, z along the way, t in seconds. In still water the level is 0.
// what: { from, to, high: [at the start, at the end] }: the further out he gets, the higher the waves are
export const rough = (S, z) => { const k = Math.min(1, Math.max(0, (z - S.from) / (S.to - S.from))), e = Math.min(1, Math.max(0, (z - S.from) / 60)) * Math.min(1, Math.max(0, (S.to - z) / 60)); return (S.high[0] + (S.high[1] - S.high[0]) * k) * e; };
export const swell = (S, x, z, t) => z < S.from || z > S.to ? 0 : rough(S, z) * (0.55 * Math.sin(z * 0.034 - t * 1.05) + 0.30 * Math.sin(z * 0.021 + x * 0.028 + t * 0.8) + 0.15 * Math.sin(x * 0.06 - t * 1.4));
// a boat rides on three points under its keel: how high, how far its bow dips and how far it leans
export function afloat(S, q, t) { const f = q.long * q.k * 0.33, a = swell(S, q.x, q.z - f, t), b = swell(S, q.x, q.z + f, t), c = swell(S, q.x - 9, q.z, t), d = swell(S, q.x + 9, q.z, t); return { y: (a + b) / 2, tilt: -Math.atan2(b - a, 2 * f), roll: Math.atan2(d - c, 18) * 0.7 }; }
