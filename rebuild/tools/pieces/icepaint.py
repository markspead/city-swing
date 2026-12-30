"""Ice caves: the big blocks keep their shape and get what ice has: layers that settled one over the other, cracks that catch the light, bubbles, frost on every cut edge."""
import numpy as np
from graft import Mesh, V, hx, noise
from pattern import mix, step, dots, net
def ice(P, N, C, tag):
    side = 1 - step(np.abs(N[..., 1]), .5, .8); y = P[..., 1] + 2.6 * noise(P, 11, 2) + .25 * P[..., 0]
    c = mix(C, C * .80, step(noise(P * np.array([1, .22, 1]), 6., 3), .50, .72) * side * .8); c = mix(c, np.clip(C * 1.12 + .05, 0, 1), step(noise(P * np.array([1, .22, 1]) + 50, 5., 3), .54, .74) * side * .7) # brush strokes down
    for s, w, k in ((9.7, .10, .62), (4.3, .13, .22)): f = np.abs((y / s) % 1 - .5) * 2; c = mix(c, hx('#dff1fb'), (1 - step(f, w, w * 1.9)) * k * side * step(noise(P + 90, 8, 2), .34, .5)); c = mix(c, C * .70, (1 - step(np.abs(f - w * 3.1), w * .8, w * 2)) * k * .8 * side)
    crack = net(P + 3. * np.stack([noise(P + 7, 6), noise(P + 27, 6), noise(P + 47, 6)], -1), 15., .045) * step(noise(P + 20, 17, 2), .46, .56); c = mix(c, hx('#f4fbff'), crack * .9)
    return mix(c, hx('#e6f5fd'), dots(P, 2.3, .16, 3) * step(noise(P + 60, 9, 2), .52, .62) * .75)
def thin(m): # every second of the hair-thin icicles goes: there are 70 of these pieces in sight at once, and nobody counts icicles
    P, F = np.array(m.P), np.array(m.F); _, w = np.unique(P.round(2), axis=0, return_inverse=True); w = w.ravel(); up = list(range(w.max() + 1))
    def top(a):
        while up[a] != a: a = up[a]
        return a
    for f in w[F]: up[top(f[0])] = top(f[1]); up[top(f[1])] = top(f[2])
    g = np.array([top(f[0]) for f in w[F]]); k = 0; keep = np.ones(len(F), bool)
    for c in np.unique(g):
        q = P[F[g == c]].reshape(-1, 3); s = np.ptp(q, 0)
        if max(s[0], s[2]) < 2.6 and s[1] < 14: k += 1; keep[g == c] = k % 2 == 1
    m.F = [f for f, z in zip(m.F, keep) if z]; print(m.name, k, 'icicles,', len(F), 'triangles, now', len(m.F)); return m
ROOM = 3072
def pieces():
    L = [thin(Mesh.again('icet', n, ice)) for n in ('ic_tower_foot', 'ic_tower_mid_a', 'ic_tower_mid_b', 'ic_tower_top', 'ic_slabs')]
    for m in L: m.edge = (.93, .97, 1.)
    return L
