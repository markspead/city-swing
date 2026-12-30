# Does what you hit match what you see? From scene.mjs's folder: spots of a drawn piece that stick out of every box (he flies through something he sees), and faces of a box with nothing drawn behind them (he hits something he can't see).
#   python3 tools/shade/fit.py <folder> [metres that count, 1]
import sys, json, numpy as np
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
SRC = sys.argv[1]; TOL = float(sys.argv[2]) if len(sys.argv) > 2 else 1.; S = json.load(open(SRC + '/scene.json')); B = open(SRC + '/scene.bin', 'rb').read(); rng = np.random.default_rng(1)
f32 = lambda a: np.frombuffer(B, np.float32, a[1], a[0]); u32 = lambda a: np.frombuffer(B, np.uint32, a[1], a[0])
def world(p):
    m = np.array(p['m']).reshape(4, 4).T; s = S['shapes'][p['s']]; P = f32(s['p']).reshape(-1, 3).astype(float); sc = np.linalg.norm(m[:3, :3], axis=0); sc[sc == 0] = 1e-6; P = P * sc
    if s['o']: P = P + f32(s['o']).reshape(-1, 3)
    return P @ (m[:3, :3] / sc).T + m[:3, 3], u32(s['i']).reshape(-1, 3)
bx = S['boxes']; C = np.array([[b['X'], b['Y'], b['Z']] for b in bx]); H = np.array([b['h'] for b in bx]); T = np.array([b['turn'] for b in bx]); c, n = np.cos(T), np.sin(T)
def local(q, k): d = q - C[k]; return np.stack([d[:, 0] * c[k] - d[:, 2] * n[k], d[:, 1], d[:, 0] * n[k] + d[:, 2] * c[k]], 1)
G = [(p, *world(p)) for p in S['pieces']]; out = []
for p, v, i in G:
    if p['far'] or p['n'] in ('wire', 'knot', 'cable'): continue
    t = v[i]; a = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1); 
    if a.sum() < 1e-6: continue
    N = int(min(1500, max(150, a.sum() / 4))); k = rng.choice(len(t), N, p=a / a.sum()); r = rng.random((N, 2)); r[r.sum(1) > 1] = 1 - r[r.sum(1) > 1]; q = t[k, 0] + (t[k, 1] - t[k, 0]) * r[:, :1] + (t[k, 2] - t[k, 0]) * r[:, 1:]
    d = np.full(N, 1e9); mid, rad = (v.min(0) + v.max(0)) / 2, np.linalg.norm(v.max(0) - v.min(0)) / 2
    for j in np.where(np.linalg.norm(C - mid, axis=1) < rad + np.linalg.norm(H, axis=1) + 4)[0]: d = np.minimum(d, np.linalg.norm(np.maximum(np.abs(local(q, j)) - H[j], 0), axis=1))
    bad = d > TOL
    if bad.mean() > .01: w = q[bad][np.argmax(np.where(d[bad] > 1e8, 0, d[bad]))]; out.append((p['n'], round(100 * bad.mean()), 'no box' if d.min() > 50 else 'up to %.1f m' % d[bad].max(), p['m'][12:15]))
by = {}
for o in out: by.setdefault(o[0], []).append(o)
print('DRAWN, AND NOTHING TO HIT:'); [print('  %-12s %3d pieces, %d%% of the surface at most, %s, first at %s' % (k, len(L), max(o[1] for o in L), max(L, key=lambda o: o[1])[2], [round(x) for x in L[0][3]])) for k, L in sorted(by.items(), key=lambda q: -len(q[1]))]
tri = np.concatenate([v[i] for p, v, i in G]).astype(np.float32); A = rtcs.EmbreeScene(); TriangleMesh(A, tri); res = []
for j, b in enumerate(bx):
    worst, where = 0, ''
    for ax, sg, nm in ((0, 1, 'left side'), (0, -1, 'right side'), (2, -1, 'front'), (2, 1, 'back'), (1, 1, 'top'), (1, -1, 'underside')):
        o = [k for k in range(3) if k != ax]; N = 300; q = np.zeros((N, 3)); q[:, ax] = sg * (H[j][ax] + .6); 
        for k in o: q[:, k] = (rng.random(N) * 2 - 1) * max(.1, H[j][k] - .5)
        if ax != 1 and H[j][1] < .8: continue
        w = np.stack([q[:, 0] * c[j] + q[:, 2] * n[j], q[:, 1], -q[:, 0] * n[j] + q[:, 2] * c[j]], 1) + C[j]; ok = w[:, 1] > S.get('floor', -1e9)
        other = np.zeros(N, bool)
        for k in np.where(np.linalg.norm(C - C[j], axis=1) < np.linalg.norm(H, axis=1) + np.linalg.norm(H[j]) + 2)[0]:
            if k != j: other |= (np.abs(local(w, k)) < H[k] + .5).all(1)
        d = np.zeros(3); d[ax] = -sg; d = np.array([d[0] * c[j] + d[2] * n[j], d[1], -d[0] * n[j] + d[2] * c[j]]); h = A.run(w.astype(np.float32), np.broadcast_to(d.astype(np.float32), w.shape).copy(), output=1); deep = np.where(h['geomID'] >= 0, h['tfar'] - .6, 99); f = ((deep > TOL + .3) & ~other & ok).mean() / max(.02, (~other & ok).mean())
        if (~other & ok).mean() > .05 and f > worst: worst, where, dd = f, nm, np.median(deep[(deep > TOL + .3) & ~other & ok]) if f > 0 else 0
    if worst > .08: res.append((worst, b, where, dd))
print('HIT, AND NOTHING TO SEE:'); by = {}
for w, b, f, d in res: by.setdefault((b['of'] or b['kind'], f), []).append((w, b, d))
for (k, f), L in sorted(by.items(), key=lambda q: -len(q[1])): m = max(L, key=lambda q: q[0]); print('  %-12s %3d boxes, %s: %d%% of it empty, %.1f m deep, worst at x %d z %d' % (k, len(L), f, 100 * m[0], m[2], m[1]['x'], m[1]['z']))
print(len(bx), 'boxes,', len(G), 'pieces')
