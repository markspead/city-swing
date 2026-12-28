// The guide line of one section: which way is on, and how high the land lies along it. One sample a metre, starting at 0, 0, heading 0, height 0.
// It says which way is on, for steering help, camera and restarts. It is not a lane.
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export function rng(seed) { let s = (seed * 7919 + 17) % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }
export function guide(spec) { // spec: long, bends [[from, to, degrees]], heights [[metres, height]]; or heading and height given for every metre
  const n = Math.ceil(spec.long) + 1, h = new Float64Array(n), y = new Float64Array(n), x = new Float64Array(n), z = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    if (spec.heading) h[i] = spec.heading[Math.min(i, spec.heading.length - 1)]; else for (const [a, b, d] of spec.bends || []) h[i] += d * Math.PI / 180 * smooth((i - a) / (b - a));
    if (spec.height) y[i] = spec.height[Math.min(i, spec.height.length - 1)]; else { const q = spec.heights || [[0, 0]]; let k = 0; while (k < q.length - 1 && q[k + 1][0] < i) k++; const a = q[k], b = q[Math.min(k + 1, q.length - 1)]; y[i] = b === a ? a[1] : a[1] + (b[1] - a[1]) * smooth((i - a[0]) / (b[0] - a[0])); }
    if (i) { const m = (h[i] + h[i - 1]) / 2; x[i] = x[i - 1] + Math.sin(m); z[i] = z[i - 1] + Math.cos(m); }
  }
  let bent = false; for (let i = 1; i < n; i++) if (Math.abs(h[i] - h[i - 1]) > 1e-7) bent = true;
  return { n, h, y, x, z, bent };
}
export const between = (a, s) => { const n = a.length - 1, u = s < 0 ? 0 : s > n ? n : s, i = Math.min(n - 1, Math.floor(u)); return a[i] + (a[i + 1] - a[i]) * (u - i); };
