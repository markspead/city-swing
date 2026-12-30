"""Canyon: where the side falls come from. A brow of torn rock with a dark slot under it that the water runs out of, and a tin pail on two strings that pours the thin falls."""
import math, random
import numpy as np
from graft import Mesh, V, hx, noise
from pattern import mix, step
pi, cos, sin = math.pi, math.cos, math.sin
def spring(name, seed): # 32 wide like a strip of the fall, water comes out behind z -6 and under y 0
    R = random.Random(seed); lay = [(0, 3.2, -6.5, '#a8472a'), (3.2, 6.2, -9., '#d9743c'), (6.2, 7.6, -8., '#c9995a'), (7.6, 12.4, -10.5, '#e08a48'), (12.4, 16., -7.5, '#c4592f')]
    def paint(P, N, C, tag):
        if tag == 5: return C * (.35 + .65 * step(P[..., 1], -14, 0))[..., None]
        k = np.sin(P[..., 1] * 2.1 + 2.5 * noise(P, 6)); c = mix(C * .86, C * 1.08, step(k, -.5, .6)); return mix(c, hx('#5e3a2c'), step(-P[..., 1] + 3.5 * noise(P * np.array([1, .3, 1]), 3), 0., 2.6) * .75) # wet along the slot
    m = Mesh(name, paint, 1.); n = 8; X = [16.4 - 32.8 * i / n for i in range(n + 1)]
    for q, (y0, y1, z, col) in enumerate(lay):
        f = [z + R.uniform(-1.2, 1.2) + (1.4 if i in (0, n) else 0) for i in range(n + 1)]; h = [y1 + (R.uniform(-.7, .7) if q < 4 else R.uniform(-1.4, 1.)) for _ in X]
        for i in range(n):
            a, b = i, i + 1; m.face([V(X[a], y0 - .3, f[a]), V(X[b], y0 - .3, f[b]), V(X[b], h[b], f[b]), V(X[a], h[a], f[a])], col, out=V(0, y0, 40), mat=1 if q == 2 else 0, tag=q); m.face([V(X[a], h[a], f[a]), V(X[b], h[b], f[b]), V(X[b], h[b], 8), V(X[a], h[a], 8)], col, out=V(0, -90, 0), tag=q)
            m.face([V(X[a], y0 - .3, f[a]), V(X[b], y0 - .3, f[b]), V(X[b], y0 - .3, 3), V(X[a], y0 - .3, 3)], '#6b3320', out=V(0, 90, 0), tag=q)
        for i, s in ((0, 1), (n, -1)): m.face([V(X[i], y0 - .3, f[i]), V(X[i], h[i], f[i]), V(X[i], h[i], 8), V(X[i], y0 - .3, 8)], col, out=V(0, y0, 0), tag=q)
    m.face([V(16.4, -16, 2.6), V(-16.4, -16, 2.6), V(-16.4, 0, 2.6), V(16.4, 0, 2.6)], '#4a2618', out=V(0, 0, 40), tag=5); return m
def pail():
    def paint(P, N, C, tag):
        if tag == 1: return C
        a = np.arctan2(P[..., 2], P[..., 0]); y = P[..., 1]; c = mix(hx('#f0e4c8'), hx('#d23a2a'), step(np.sin(a * 7), -.12, .12)); c = mix(c, hx('#b9b4a8'), np.maximum(step(y, 9.2, 9.5), 1 - step(y, 1.5, 1.8))); return mix(c, hx('#8f7a68'), step(noise(P, 2.4), .62, .7) * .6)
    m = Mesh('cy_pail', paint, 2.4); n = 12; g = lambda r, y: [V(r * cos(2 * pi * i / n), y, r * sin(2 * pi * i / n)) for i in range(n)]; A = [g(5.1, 0), g(5.5, 1.7), g(6.5, 9.4), g(7., 11)]; I = [g(5.7, 11), g(4.6, 0)]
    for k in range(3):
        for i in range(n): j = (i + 1) % n; q = [A[k][i], A[k][j], A[k + 1][j], A[k + 1][i]]; m.face(q, '#f0e4c8', out=V(0, 5, 0), mat=16, ns=[V(p[0], 0, p[2]) / math.hypot(p[0], p[2]) for p in q])
    for i in range(n): j = (i + 1) % n; m.face([A[3][i], A[3][j], I[0][j], I[0][i]], '#b9b4a8', out=V(0, 0, 0), mat=16, tag=1); m.face([I[0][i], I[0][j], I[1][j], I[1][i]], '#6a5a4c', out=sum([I[0][i], I[1][i]]) * 2, tag=1)
    for s in (1, -1): m.tube([V(6.6 * s, 10, 0), V(5.6 * s, 60, 0), V(4.4 * s, 170, 0)], [.22, .22, .16], '#efe3c6', 3, mat=9, tag=1); m.tube([V(6.6 * s, 8.6, 0), V(6.9 * s, 10.6, 0)], [.7, .7], '#8f8a80', 5, tip=.4, mat=16, tag=1)
    return m
ROOM = 1024
def pieces(): return [spring('cy_spring_a', 3), spring('cy_spring_b', 8), pail()]
