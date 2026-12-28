export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
export const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
// Same arithmetic, in the same order, as the vectors of the frozen game, so not even the last digit moves
export class Vec {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  scale(k) { this.x *= k; this.y *= k; this.z *= k; return this; }
  add(v, k) { this.x += v.x * k; this.y += v.y * k; this.z += v.z * k; return this; }
  dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; }
  sq() { return this.x * this.x + this.y * this.y + this.z * this.z; }
  len() { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z); }
  norm() { return this.scale(1 / (this.len() || 1)); }
}
