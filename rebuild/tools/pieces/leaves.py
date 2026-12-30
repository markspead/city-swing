"""Jungle: hills, giant trees, round bushes and saplings laid from big paper leaves, each folded along its middle, in rings that lie over each other like shingles. They stand where the stacks of green blocks stood and are as big as those."""
import math, random
import numpy as np
from graft import Mesh, V, hx, noise
from pattern import mix, step, dots
pi, cos, sin = math.pi, math.cos, math.sin; G = ['#1f6b3f', '#2f8549', '#4a9c4b', '#74b552', '#a2cd64']
class Leaves(Mesh):
    def __init__(s, name, **k): super().__init__(name, s.draw, **k); s.L = []
    def leaf(s, b, a, l, w, lift, drop, col, back=False): # from b outward in direction a (round), l long, w wide; its middle lies `lift` higher than its foot, its tip `drop` lower than the middle
        o, x = V(cos(a), 0, sin(a)), V(-sin(a), 0, cos(a)); y = V(0, 1, 0); t = len(s.L) + 1; s.L.append((b, o, x, l, w)); c0, c1, tip = b + y * w * .10, b + o * l * .52 + y * (lift + w * .13), b + o * l + y * (lift - drop); f = b + o * l * .5 - y * 60
        for sg in (1, -1):
            e0, e1 = b + x * sg * w * .30, b + o * l * .50 + x * sg * w * .5 + y * (lift - w * .05)
            for q in ([c0, e0, e1, c1], [c1, e1, tip]):
                s.face(q, col, out=f, tag=t)
        if back: q = [b - y * .15, b + o * l * .5 + x * w * .5 + y * (lift - w * .05 - .12), tip - y * .1, b + o * l * .5 - x * w * .5 + y * (lift - w * .05 - .12)]; [s.face([q[0], q[i], q[i + 1]], col, out=f + y * 120, tag=-t) for i in (1, 2)] # the side seen from below, simpler
    def draw(s, P, N, C, tag):
        if tag == 0: return C
        b, o, x, l, w = s.L[abs(tag) - 1]; u, v = (P - b) @ o / l, (P - b) @ x / w; av = np.abs(v); c = mix(C * .62, C, step(u, .05, .55)); c = mix(c, np.clip(C * 1.16 + .05, 0, 1), step(u, .6, 1.)); rib = 1 - step(np.abs((u * 7 - av * 5.2) % 1 - .5), .05, .12); c = mix(c, c * .80, rib * step(av, .03, .07)); mid = 1 - step(av, .014, .034); c = mix(c, hx('#d9e39a'), mid * .8); c = mix(c, c * .72, step(noise(P, 5.), .60, .72) * .5)
        return c * .66 if tag < 0 else c
    def ring(s, y, r0, r1, n, w, lift, drop, cols, R, ph=0., k=(1., 1.), c=(0, 0), back=False):
        for i in range(n): a = 2 * pi * (i + ph + R.uniform(-.13, .13)) / n; e = R.uniform(.90, 1.08); b = V(c[0] + r0 * cos(a) * k[0], y + R.uniform(-.02, .02) * r1, c[1] + r0 * sin(a) * k[1]); s.leaf(b, a, (r1 - r0) * e, w * R.uniform(.92, 1.08), lift, drop * R.uniform(.8, 1.2), hx(cols[i % len(cols)]) * R.uniform(.92, 1.06), back)
    def lid(s, y, r, n, col, c=(0, 0), down=False): P = [V(c[0] + r * cos(2 * pi * i / n), y, c[1] + r * sin(2 * pi * i / n)) for i in range(n)]; s.face(P, col, out=V(c[0], y + (30 if down else -30), c[1]))
    def skirt(s, y0, y1, r0, r1, n, col, c=(0, 0)):
        g = lambda i, r, y: V(c[0] + r * cos(2 * pi * i / n), y, c[1] + r * sin(2 * pi * i / n)); [s.face([g(i, r0, y0), g(i + 1, r0, y0), g(i + 1, r1, y1), g(i, r1, y1)], col, out=V(c[0], (y0 + y1) / 2, c[1])) for i in range(n)]
def bark(s, pts, r, n=7, foot=0, R=None):
    s.tube([V(*p) for p in pts], r, '#8a5a34', n)
    for i in range(foot): a = 2 * pi * (i + .3) / foot; o, x = V(cos(a), 0, sin(a)), V(-sin(a), 0, cos(a)) * r[0] * .22; h, l = r[0] * 2.6, r[0] * 2.2; [s.face([o * r[0] * .6 + V(0, h, 0), o * l + V(0, -.8, 0), sg * x + o * r[0] * .7 + V(0, -.8, 0)], '#7a4d2b', out=o * r[0] - sg * x * 9 + V(0, h * .3, 0)) for sg in (1, -1)]
def mound():
    m = Leaves('ju_mound', dens=1.); R = random.Random(4)
    m.skirt(-4, 13, 50, 41, 14, G[0]); m.ring(12, 30, 60, 15, 19, 3., 14, G[0:3], R)
    m.skirt(10, 24, 38, 27, 12, G[0]); m.ring(22, 17, 44, 12, 18, 3., 11, G[1:4], R, .5)
    m.skirt(21, 33, 24, 15, 9, G[1]); m.ring(31, 6, 29, 9, 15, 3., 9, G[2:5], R); m.ring(37.5, 0, 15, 6, 10, 2.6, 6, G[3:5], R, .4)
    for x, z, y in ((-36, 16, 13),): m.ring(y + 9, 1, 20, 7, 14, 3., 8, G[1:4], R, .2, c=(x, z)); m.ring(y + 13, 0, 11, 5, 8, 2., 4, G[3:5], R, .6, c=(x, z))
    return m
def giant():
    m = Leaves('ju_giant', dens=1.5); R = random.Random(7); bark(m, [(0, -1, 0), (.5, 20, .3), (-.4, 42, -.2), (0, 60, 0)], [3.1, 2.7, 2.4, 2.2], 7, 5)
    m.lid(56.2, 8.5, 9, G[0], down=True); m.ring(57.6, 2, 15.6, 10, 9.4, 1.6, 3.6, G[0:3], R, back=True); m.ring(61, 1.6, 12.2, 8, 8., 1.6, 3., G[1:4], R, .5); m.ring(64.6, 1, 9.4, 7, 6.8, 1.4, 2.6, G[2:5], R); m.ring(68, 0, 6.6, 5, 5.2, 1.3, 2.2, G[3:5], R, .4)
    for a, l in ((.4, 12), (2.2, 15), (4.1, 10), (5.3, 13)): x, z = 10.4 * cos(a), 10.4 * sin(a); m.tube([V(x, 57, z), V(x + .5, 57 - l * .5, z + .3), V(x, 57 - l, z)], [.22, .2, .14], '#3f7a3c', 3); [m.leaf(V(x, 57 - l * q, z), a + q * 9, 2.4, 1.5, .1, 1.1, hx(G[2]), True) for q in (.45, .95)]
    return m
def bush():
    m = Leaves('ju_round', dens=1.7); R = random.Random(9); bark(m, [(0, -1, 0), (.3, 8, .2), (0, 18, 0)], [1.9, 1.6, 1.5], 6, 4)
    m.lid(15, 6.5, 8, G[0], down=True); m.ring(16.3, 1.6, 12.4, 9, 7.6, 1.2, 2.8, G[0:3], R, back=True); m.ring(19, 1.2, 9.6, 8, 6.3, 1.2, 2.3, G[1:4], R, .5); m.ring(21.8, .8, 7.4, 6, 5.4, 1.1, 1.9, G[2:5], R); m.ring(24.2, 0, 5.2, 5, 4., 1., 1.5, G[3:5], R, .4); return m
def sapling():
    m = Leaves('ju_young', dens=2.); R = random.Random(12); bark(m, [(0, -1, 0), (.4, 5, .2), (0, 11.5, 0)], [.9, .75, .6], 5)
    m.ring(9, .4, 7., 7, 4.4, 1., 2., G[1:4], R, back=True); m.ring(11, .3, 5.4, 6, 3.6, 1., 1.6, G[2:5], R, .5); m.ring(12.8, 0, 3.6, 5, 2.8, .9, 1.2, G[3:5], R); return m
def treetop(): # the giant tree's crown keeps its decks and gets leaves round every rim
    m = Leaves('ju_tree_top', dens=.9); m.onto = 'ju_tree_top'; R = random.Random(21)
    for (x, z, y, rx, rz), n, l, w, cols in (((0, 0, 33, 60, 55), 11, 21, 25, G[0:3]), ((-20, 8, 51, 27, 24.5), 8, 18, 20, G[1:4]), ((16, -6, 63, 22.5, 20), 7, 16, 18, G[1:4]), ((0, 2, 77, 15, 13.5), 5, 13, 16, G[2:5])): m.ring(y - 2.2, .62 * rx, .62 * rx + l, n, w, 1.0, l * .55, cols, R, R.random(), k=(1., rz / rx), c=(x, z))
    return m
ROOM = 1024
def pieces(): return [mound(), giant(), bush(), sapling(), treetop()]
