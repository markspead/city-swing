"""Patterns that are printed or painted on the pieces. All of them work on points in space, so a pattern runs on over an edge."""
import numpy as np
from graft import noise, hx
mix = lambda a, b, k: a + (b - a) * np.clip(np.asarray(k), 0, 1)[..., None]
step = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
def cells(P, size, seed=1): # for every point: how far the middle of the nearest cell is and the next one, in cells
    Q = np.asarray(P).reshape(-1, 3) / size; I = np.floor(Q).astype(int); a = np.full(len(Q), 9.); b = np.full(len(Q), 9.); R = np.random.default_rng(seed).random((16, 16, 16, 3))
    for x in (-1, 0, 1):
        for y in (-1, 0, 1):
            for z in (-1, 0, 1): J = I + (x, y, z); d = np.linalg.norm(J + R[J[:, 0] % 16, J[:, 1] % 16, J[:, 2] % 16] - Q, axis=1); n = d < a; b = np.where(n, a, np.minimum(b, d)); a = np.where(n, d, a)
    s = np.asarray(P).shape[:-1]; return a.reshape(s), b.reshape(s)
def dots(P, size, r, seed=1): return 1 - step(cells(P, size, seed)[0], r * .75, r)
def net(P, size, w, seed=1): a, b = cells(P, size, seed); return 1 - step(b - a, w * .5, w) # lines between the cells, like lace
def maze(P, size, n=7., w=.42): v = noise(P, size, 2) * n; return step(np.abs(v % 1 - .5) * 2, w, w + .25) # winding ridges
