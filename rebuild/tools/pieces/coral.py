"""Atlantis: the coral that stands on its own. Branches that bend and fork with pale tips, a lace fan, a maze on the brain coral, tables with rings and rough rims, sponges with ribs and pores. The solids stay the ones they had."""
import math, random
import numpy as np, bpy
from graft import Mesh, V, hx, noise
from pattern import mix, step, dots, net, maze, cells
pi, cos, sin = math.pi, math.cos, math.sin
def staghorn():
    def paint(P, N, C, tag):
        t = tag % 10; tip = hx('#fff0d8'); c = mix(C * .80, C, step(P[..., 1], -2, 22)); c = mix(c, np.clip(C * 1.12 + .06, 0, 1), step(P[..., 1], 20, 50))
        if t: c = mix(c, tip, .25 + .3 * noise(P, 6)) if t == 1 else mix(c, tip, .72)
        return mix(c, np.clip(c * 1.25 + .16, 0, 1), dots(P, 1.7, .34) * .85)
    m = Mesh('at_stag', paint, 1.15); R = random.Random(11)
    for k, (x, z, h, dx, col) in enumerate(((-16, 2, 43, -5, '#ff8e6c'), (-4, -4, 53, 2, '#f9705a'), (9, 3, 47, 5, '#ff9fcb'), (19, -2, 35, 7, '#ff8e6c'))):
        tag = k * 10; b, w = V(x, -3, z), V(R.uniform(-2.2, 2.2), 0, R.uniform(-1.6, 1.6)); at = lambda u: b + V(dx * u, (h + 3) * u, 0) + w * sin(u * pi * 1.9) * (1 if u < .99 else 0); rad = lambda u: 3.7 - 2.1 * u
        m.tube([at(u) for u in (0, .22, .48, .74, 1.)], rad, col, 5, tip=.9, tag=tag)
        for i, u in enumerate((.26, .44, .60, .78)):
            a = i * 2.35 + k * 1.3; o = V(cos(a), 0, sin(a) * .55); o /= np.linalg.norm(o); l = R.uniform(8.5, 12) * (1 - .3 * u); p = at(u); q = p + o * l * .62 + V(0, l * .42, 0); e = q + o * l * .34 + V(0, l * .95, 0); m.tube([p + o * .8, q, e], [1.9 - .4 * u, 1.55 - .3 * u, .95], col, 4, tip=1., tag=tag + 1)
            if i < 3: f = q + V(o[2], 0, -o[0]) * 3.6 * (1 if i % 2 else -1) + o * 3. + V(0, 4.6, 0); m.tube([q, f], [1.15, .7], col, 3, tip=1.1, tag=tag + 2)
    return m
def seafan():
    H = [(17, 48, 12, 10.5, .8), (-18, 47, 11.5, 11, -.8), (0, 66, 9.5, 9, 0), (-1, 30, 8.5, 9, 0), (31, 38, 4, 6, .4), (-32, 36, 4, 6, -.4)]
    def paint(P, N, C, tag):
        if tag: return mix(C, hx('#ffd9f0'), .2 + .5 * step(np.hypot(P[..., 0], P[..., 1] - 10), 20, 70)) * np.ones(3)
        r = np.hypot(P[..., 0], P[..., 1] - 14); c = mix(C * .72, C, step(r, 6, 40)); c = mix(c, hx('#ff9fcb'), step(r + 9 * noise(P, 14), 44, 66) * .85); Q = np.stack([np.arctan2(P[..., 1] + 6, P[..., 0]) * 17, r * .55, P[..., 2] * 0], -1); l = net(Q, 3.3, .17); return mix(mix(c * .62, c, .25), np.clip(c * 1.2 + .1, 0, 1), l)
    m = Mesh('at_bigfan', paint, 1.0); n = 30; o = []
    for i in range(n + 1): a = -.18 + (pi + .36) * i / n; k = 1 + .055 * sin(i * 2.1) + (.045 if i % 2 else -.05); r = 44 * k * (1 - .10 * abs(cos(a))); o.append((r * cos(a), 36 + r * sin(a)))
    out = [(-3.5, 2), (3.5, 2)] + o; hole = [[(x + rx * cos(a) * cos(t) - ry * sin(a) * sin(t), y + rx * cos(a) * sin(t) + ry * sin(a) * cos(t)) for a in [2 * pi * i / 10 for i in range(10)]] for x, y, rx, ry, t in H]
    from mathutils.geometry import tessellate_polygon; from mathutils import Vector
    pts = out + [p for h in hole for p in h]
    for z, d, col in ((-.9, -1, '#9a7bd6'), (.9, 1, '#8467c4')):
        for t in tessellate_polygon([[Vector((*p, 0)) for p in L] for L in [out] + hole]):
            q = [V(*pts[i], z) for i in t]; c = sum(q) / 3; m.face(q, col, out=c - V(0, 0, d))
    for L in [out] + hole:
        mid = np.mean(L, 0)
        for (a, b) in zip(L, L[1:] + L[:1]): c = V(*(np.add(a, b) / 2), 0); m.face([V(*a, -.9), V(*a, .9), V(*b, .9), V(*b, -.9)], '#c9a06a', out=c + (V(mid[0], mid[1], 0) - c) * (1 if L is out else -1), mat=1)
    for pts_, r in (([(0, -3), (0, 9), (.5, 19)], 3.), ([(1, 14), (12, 25), (28, 30), (37, 34)], 1.5), ([(-1, 14), (-12, 25), (-28, 28), (-38, 32)], 1.5), ([(9, 22), (24, 32), (33, 50), (34, 62)], 1.1), ([(-9, 22), (-24, 32), (-34, 50), (-33, 62)], 1.1), ([(.5, 40), (1, 48), (6, 56), (14, 63), (18, 74)], 1.2), ([(.5, 40), (0, 48), (-6, 56), (-14, 62), (-19, 73)], 1.2)): # the thick veins, both sides
        m.tube([V(x, y, 0) for x, y in pts_], lambda u: r * (1.15 - .6 * u) + .25, '#c0a8ee' if r < 2 else '#7558b4', 4, tag=1)
    return m
def brain():
    def paint(P, N, C, tag): v = maze(P + 2.2 * np.stack([noise(P + 40, 5), noise(P + 80, 5), noise(P + 9, 5)], -1), 7., 6., .34); return mix(hx('#c98436'), mix(hx('#ffcf5c'), hx('#ffe9a8'), step(P[..., 1], 4, 21)), v)
    m = Mesh('at_brain', paint, 1.7); n = 14; K = 5; G = []; r = 22.
    for k in range(K + 1): a = pi / 2 * k / K * .92; G.append([V(r * cos(a) * (1 + .035 * sin(i * 2.7 + k)) * cos(2 * pi * i / n), r * sin(a) * .95 - (3 if k == 0 else 0) + (.8 * sin(i * 1.9 + k * 2) if 0 < k < K else 0), r * cos(a) * (1 + .035 * sin(i * 2.7 + k)) * sin(2 * pi * i / n)) for i in range(n)])
    nn = lambda p: (p + V(0, 4, 0)) / np.linalg.norm(p + V(0, 4, 0))
    for k in range(K):
        for i in range(n): q = [G[k][i], G[k][(i + 1) % n], G[k + 1][(i + 1) % n], G[k + 1][i]]; m.face(q, '#ffcf5c', out=V(0, -6, 0), ns=[nn(p) for p in q])
    m.face(G[K], '#ffcf5c', out=V(0, 0, 0)); return m
def table():
    T = ((9, 4, 15, 20, '#4fb2ec', '#9adcff'), (-10, -3, 27, 23, '#ff8e6c', '#ffcdb0'), (3, 2, 39, 27, '#ffcf5c', '#fff0b8'))
    def paint(P, N, C, tag):
        if tag == 9: return mix(C, C * .75, dots(P, 2.2, .4))
        x, z, y, r, a, b = T[tag % 10]; d = np.hypot((P[..., 0] - x), (P[..., 2] - z) / .85) / r; an = np.arctan2(P[..., 2] - z, P[..., 0] - x)
        if tag >= 20: return mix(hx(b), hx(a), .35)
        if tag >= 10: return mix(hx(a) * .70, hx(a) * .84, step(np.sin(an * 34 + 3 * noise(P, 5)), -.2, .5)) # ribs under it
        k = d * 7 + .7 * noise(P, 7); c = mix(hx(a), hx(a) * .84, step(np.abs(k % 1 - .5), .36, .46)); c = mix(c, hx(b), step(d + .10 * noise(P, 4), .82, 1.0)); return mix(c, np.clip(c * 1.18 + .08, 0, 1), dots(P, 1.9, .3))
    m = Mesh('at_table', paint, 1.0); m.tube([V(0, -3, 0), V(1.8, 9, .6), V(.6, 21, -.5), V(-1, 38.6, .4)], [6.2, 4.6, 4.2, 4.9], '#c9b390', 7, tag=9)
    for k, (x, z, y, r, a, b) in enumerate(T):
        n = 18; R = random.Random(k + 3); rr = [r * (1 + (.07 if i % 2 else -.07) + R.uniform(-.045, .045)) for i in range(n)]; p = lambda i, q, h: V(x + rr[i % n] * q * cos(2 * pi * i / n), h, z + .85 * rr[i % n] * q * sin(2 * pi * i / n)); c = V(x, y + 1, z)
        for i in range(n):
            j = i + 1; m.face([p(i, 1, y + 2.6), p(j, 1, y + 2.6), V(x, y + 2.6, z)], a, out=c, tag=k); m.face([p(i, 1, y + 2.6), p(j, 1, y + 2.6), p(j, .97, y + .9), p(i, .97, y + .9)], b, out=c, mat=1, tag=k + 20); m.face([p(i, .97, y + .9), p(j, .97, y + .9), V(x * .35, y - 3.4, z * .35)], a, out=c + V(0, 3, 0), tag=k + 10)
    return m
def sponges():
    def paint(P, N, C, tag):
        t = tag % 3
        if t == 1: return C * .42
        c = mix(C * .72, C, step(P[..., 1], 0, 26)); c = mix(c, C * .86, step(np.sin(np.arctan2(N[..., 2], N[..., 0]) * 11), .1, .7) * .8); c = mix(c, C * .45, dots(P, 3.1, .20)); return mix(c, hx('#ead9ff'), .8) if t == 2 else c
    m = Mesh('at_tubes', paint, 1.0); R = random.Random(2)
    for i in range(6):
        a = 2 * pi * i / 5 + R.uniform(-.25, .25); d = 0 if i == 0 else 10.8 * R.uniform(.82, 1.08); h = 47 if i == 0 else 48 * R.uniform(.44, .84); b = V(d * cos(a), -2, d * sin(a)); o = V(cos(a), 0, sin(a)) * (d and 1); q = 6.2 * R.uniform(.8, 1.05); col = ('#9a7bd6', '#8c6cd0', '#b28fe6')[i % 3]; n = 8
        ax = [b + o * 5.5 * u ** 1.6 + V(0, h * u, 0) + V(sin(a * 2 + 5 * u), 0, cos(a + 5 * u)) * .7 * u for u in (0, .3, .66, .955, 1.)]; k = (.62, 1.04, .88, 1.05, 1.2); rg = [[p + V(cos(2 * pi * j / n), 0, sin(2 * pi * j / n)) * q * w for j in range(n)] for p, w in zip(ax, k)]
        for s in range(4):
            for j in range(n): g = (j + 1) % n; nn = [V(cos(2 * pi * e / n), 0, sin(2 * pi * e / n)) for e in (j, g, g, j)]; m.face([rg[s][j], rg[s][g], rg[s + 1][g], rg[s + 1][j]], col, out=(ax[s] + ax[s + 1]) / 2, tag=i * 3 + (2 if s == 3 else 0), ns=nn)
        I = [ax[4] - V(0, q * 1.1, 0) + V(cos(2 * pi * j / n), 0, sin(2 * pi * j / n)) * q * .72 for j in range(n)]
        for j in range(n): g = (j + 1) % n; f = [rg[4][j], rg[4][g], I[g], I[j]]; m.face(f, col, out=sum(f) / 4 * 2 - (ax[4] + V(0, 6, 0)), tag=i * 3 + 1)
        m.face(I, col, out=ax[3] - V(0, 9, 0), tag=i * 3 + 1)
    return m
ROOM = 1024
def pieces(): return [staghorn(), seafan(), brain(), table(), sponges()]
