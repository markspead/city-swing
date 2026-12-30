# Boxes to hit that follow what is drawn: fills a piece with small cubes and covers them with as few boxes as it can, none of them more than one cube outside of it.
#   python3 tools/shade/boxes.py <folder from scene.mjs> <piece> <piece:cube size> ...    prints entries for clean/areas/sets-fit.mjs
import sys, json, numpy as np
from scipy import ndimage as nd
SRC = sys.argv[1]; S = json.load(open(SRC + '/scene.json')); B = open(SRC + '/scene.bin', 'rb').read(); f32 = lambda a: np.frombuffer(B, np.float32, a[1], a[0]); u32 = lambda a: np.frombuffer(B, np.uint32, a[1], a[0])
def fit(n, C, tries=260, most=60, hangs=False): # hangs: part of it is under its own zero, like a bridge or an icicle; everything else stands on the ground, and what is under it doesn't count
    s = max((s for s in S['shapes'] if s['n'] == n), key=lambda s: s['i'][1]); P = f32(s['p']).reshape(-1, 3).astype(float); t = P[u32(s['i']).reshape(-1, 3)]; rng = np.random.default_rng(3); a = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1)
    k = rng.choice(len(t), int(a.sum() * 40 / C / C), p=a / a.sum()); r = rng.random((len(k), 2)); r[r.sum(1) > 1] = 1 - r[r.sum(1) > 1]; q = t[k, 0] + (t[k, 1] - t[k, 0]) * r[:, :1] + (t[k, 2] - t[k, 0]) * r[:, 1:]
    lo = q.min(0) - 3 * C; lo[1] = (q[:, 1].min() if hangs else max(0, q[:, 1].min())) - 3 * C; dim = np.ceil((q.max(0) - lo) / C).astype(int) + 4; V = np.zeros(dim, bool); g = ((q - lo) / C).astype(int); g = g[(g >= 0).all(1)]; V[tuple(g.T)] = True; V[:, :3] &= hangs
    F = V.copy(); F[:, :3] |= not hangs; out, _ = nd.label(~F); solid = out != out[1, -2, 1]; solid[:, :3] &= hangs # what the air can't reach is inside
    core = nd.binary_erosion(solid) | (V & ~nd.binary_dilation(nd.binary_erosion(solid))); core = core if core.sum() > 20 else solid; bad = ~nd.binary_dilation(solid, iterations=1); bad[:, :3] |= not hangs; I = np.zeros(np.array(dim) + 1, int); I[1:, 1:, 1:] = bad.cumsum(0).cumsum(1).cumsum(2)
    def full(b): x0, y0, z0, x1, y1, z1 = b; return I[x1, y1, z1] - I[x0, y1, z1] - I[x1, y0, z1] - I[x1, y1, z0] + I[x0, y0, z1] + I[x0, y1, z0] + I[x1, y0, z0] - I[x0, y0, z0]
    left = solid.copy(); L = []; total = solid.sum()
    while left.sum() > total * .015 and len(L) < most:
        U = np.argwhere(left); best, bv = None, 0
        for _ in range(tries):
            c = U[rng.integers(len(U))]; b = [*c, *(c + 1)]; go = list(rng.permutation(6))
            while go:
                for d in list(go):
                    e = b.copy(); e[d] += -1 if d < 3 else 1; m = d % 3
                    if e[d] < 0 or e[d] > dim[m] or full(e): go.remove(d)
                    else: b = e
            v = left[b[0]:b[3], b[1]:b[4], b[2]:b[5]].sum() - .15 * (~solid[b[0]:b[3], b[1]:b[4], b[2]:b[5]]).sum()
            if v > bv: best, bv = b, v
        if best is None or bv < 6: break
        b = best # and back in, where a side holds only air
        for d in range(6):
            while True:
                e = b.copy(); e[d] += 1 if d < 3 else -1; s_ = [slice(b[0], b[3]), slice(b[1], b[4]), slice(b[2], b[5])]; m = d % 3
                if e[m + 3] - e[m] < 1: break
                s_[m] = slice(b[d], b[d] + 1) if d < 3 else slice(b[d] - 1, b[d])
                if solid[tuple(s_)].mean() > .35: break
                b = e
        L.append(b); left[b[0]:b[3], b[1]:b[4], b[2]:b[5]] = False
    R = [[(b[0] + b[3]) / 2 * C + lo[0], b[1] * C + lo[1], (b[2] + b[5]) / 2 * C + lo[2], (b[3] - b[0]) * C, (b[4] - b[1]) * C, (b[5] - b[2]) * C] for b in L]; return [[round(v, 1) for v in r] for r in R], left.sum() / total
for w in sys.argv[2:]:
    n, _, c = w.partition(':'); R, miss = fit(n, float(c or .8)); print('  %s: {"boxes":%s,"roof":[],"grabs":[]}, // %d, %.1f%% left out' % (n, json.dumps(R).replace(' ', ''), len(R), 100 * miss))
