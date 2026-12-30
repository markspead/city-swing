// A row of tall things that goes over like dominoes: each one leans until it touches the next, that one starts, and in the end they all lie on each other. Pure: give it the row and the time since the first was pushed.
// a row: [{ x, z, tall, thick, half, ... }], one behind the other the way he flies. tall 132 and thick 19.5: a slab of the art at size 1.5. tall 240: a whole mud tower
const END = Math.PI / 2, reach = (a, b) => Math.asin(Math.min(0.99, Math.max(0.05, (b.z - a.z - (a.thick + b.thick) / 2) / a.tall)));
const slow = q => Math.sqrt(q.tall / 88) * (q.slow || 1), lean = d => 0.05 * (Math.cosh(2.6 * d) - 1), when = a => Math.acosh(a / 0.05 + 1) / 2.6;
export const lasts = q => when(END) * slow(q); // how long one takes to come all the way down
export const starts = L => { const T = [0]; for (let i = 0; i < L.length - 1; i++) T.push(T[i] + when(reach(L[i], L[i + 1])) * slow(L[i])); return T; };
export function tilts(L, T, t, out = []) { let b = null; const te = when(END); for (let i = L.length - 1; i >= 0; i--) { const q = L[i], d = (t - T[i]) / slow(q); let a = d <= 0 ? 0 : d >= te ? END - 0.04 * Math.abs(Math.sin((d - te) * 11)) * Math.exp(-(d - te) * 5) : lean(d); if (b !== null) { const n = L[i + 1], g = n.z - q.z; a = Math.min(a, b + Math.asin(Math.min(1, Math.max(0, (g * Math.cos(b) - (q.thick + n.thick) / 2) / q.tall)))); } b = a; out[i] = a; } return out; }
// where a point of one is right now: along = metres the way they fall, from the middle of its foot; up = height
export const spotOf = (tilt, up, thick) => { const x = -thick / 2; return { along: thick / 2 + x * Math.cos(tilt) + up * Math.sin(tilt), up: up * Math.cos(tilt) - x * Math.sin(tilt) }; };
// from, fore, aft: a part that sticks out of it: from what height on, and where along the way it begins and ends, from the middle
// from how low to how high it stands at a place za to zb along the way: what he can hit is cut into slices like that. null: nothing of it is there
export function slice(q, tilt, za, zb) {
  const c = Math.cos(tilt), n = Math.sin(tilt), h = q.thick / 2, u0 = q.from || 0, a0 = q.fore ?? -h, a1 = q.aft ?? h, P = [[a0, u0], [a1, u0], [a1, q.tall], [a0, q.tall]].map(([x, y]) => [h + (x - h) * c + y * n, y * c - (x - h) * n]); let lo = 1e9, hi = -1e9;
  for (let i = 0; i < 4; i++) { const [a, u] = P[i], [b, v] = P[(i + 1) % 4]; if (Math.max(a, b) < za || Math.min(a, b) > zb) continue; for (const e of [za, zb]) if ((a - e) * (b - e) < 0) { const y = u + (v - u) * (e - a) / (b - a); lo = Math.min(lo, y); hi = Math.max(hi, y); } if (a >= za && a <= zb) { lo = Math.min(lo, u); hi = Math.max(hi, u); } if (b >= za && b <= zb) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
  return hi - lo > 1 ? [lo, hi] : null; }
