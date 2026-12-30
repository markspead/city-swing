# Second half of the baked shadows. For every piece of a level: which part of the sun do the OTHER pieces take away, seen from the sun's side, so one small picture serves all its faces
# (its own shadows are in its light picture already). And for the ground: the same sun, and how much sky is left between the houses.
#   python3 tools/shade/bake.py <folder from scene.mjs> <level> [metres a dot covers, pieces] [the same, ground]
import sys, json, io, base64, struct, time, os
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
SRC, LEVEL = sys.argv[1], sys.argv[2]; T = float(sys.argv[3]) if len(sys.argv) > 3 else .6; GT = float(sys.argv[4]) if len(sys.argv) > 4 else .7
SOFT, RAYS, W = np.tan(np.radians(.8)), 24, 2048
t0 = time.time(); S = json.load(open(SRC + '/scene.json')); B = open(SRC + '/scene.bin', 'rb').read()
f32 = lambda a: np.frombuffer(B, np.float32, a[1], a[0]); u32 = lambda a: np.frombuffer(B, np.uint32, a[1], a[0])
D = np.array(S['sun']); D /= np.linalg.norm(D); U = np.array([D[2], 0, -D[0]]); U /= np.linalg.norm(U); V = np.cross(D, U)
rng = np.random.default_rng(5); a = np.arange(RAYS) * 2.39996; r = np.sqrt((np.arange(RAYS) + .5) / RAYS) * SOFT; CONE = D + np.outer(np.cos(a) * r, U) + np.outer(np.sin(a) * r, V)
def world(p):
    m = np.array(p['m']).reshape(4, 4).T; s = S['shapes'][p['s']]; P = f32(s['p']).reshape(-1, 3).astype(float); sc = np.linalg.norm(m[:3, :3], axis=0); sc[sc == 0] = 1e-6; P = P * sc
    if s['o']: P = P + f32(s['o']).reshape(-1, 3)
    return P @ (m[:3, :3] / sc).T + m[:3, 3], u32(s['i']).reshape(-1, 3)
def scene(tri): s = rtcs.EmbreeScene(); TriangleMesh(s, tri.astype(np.float32)); return s
def many(sc, O, dirs): # how much of these directions is free, for every point
    free = np.zeros(len(O), np.float32); O = O.astype(np.float32)
    for d in dirs: free += sc.run(O, np.broadcast_to(d.astype(np.float32), O.shape).copy(), query='OCCLUDED') != 0
    return free / len(dirs)
P = S['pieces']; G = [world(p) for p in P]; ALL = scene(np.concatenate([v[i] for (v, i), p in zip(G, P) if p['cast'] or p['far']]))
print('pieces', len(P), 'triangles', sum(len(i) for v, i in G), 'read in %.1f s' % (time.time() - t0)); test = many(ALL, np.array([[0, 5000., 0]]), [D]); print('open sky reads', test)
def tile(k):
    v, i = G[k]; u, w, h = v @ U, v @ V, v @ D; x0, x1, y0, y1 = int(np.floor(u.min() / T)) - 1, int(np.ceil(u.max() / T)) + 2, int(np.floor(w.min() / T)) - 1, int(np.ceil(w.max() / T)) + 2; nx, ny = x1 - x0, y1 - y0
    X, Y = np.meshgrid((np.arange(nx) + x0 + .5) * T, (np.arange(ny) + y0 + .5) * T); top = h.max() + 5; O = X[..., None] * U + Y[..., None] * V + D * top; O = O.reshape(-1, 3).astype(np.float32)
    one = scene(v[i]); q = one.run(O, np.broadcast_to((-D).astype(np.float32), O.shape).copy(), output=1); hit = q['geomID'] >= 0; 
    if not hit.any(): return x0, y0, np.ones((ny, nx), np.float32)
    A = np.ones(nx * ny, np.float32); at = O[hit] - D * (q['tfar'][hit][:, None] - .12); A[hit] = many(ALL, at, CONE); A = A.reshape(ny, nx); H = hit.reshape(ny, nx)
    for _ in range(3): # past its edge the picture goes on as it was at the edge
        if H.all(): break
        s = np.zeros_like(A); c = np.zeros_like(A)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1): R = np.roll(np.roll(H, dy, 0), dx, 1); s += np.roll(np.roll(A, dy, 0), dx, 1) * R; c += R
        n = ~H & (c > 0); A[n] = s[n] / c[n]; H = H | n
    A[~H] = A[H].mean(); return x0, y0, A
with ThreadPoolExecutor(4) as ex: L = list(ex.map(tile, range(len(P))))
print('pieces lit in %.1f s, %.2f M dots' % (time.time() - t0, sum(a.size for _, _, a in L) / 1e6))
# those that stand wholly in the light or in the shade share one tile each
wide, tall = max(a.shape[1] for _, _, a in L), max(a.shape[0] for _, _, a in L); order, spot, same = [], {}, {}
for k, (_, _, A) in enumerate(L):
    if A.min() > .97: same[k] = 'w'
    elif A.max() < .03: same[k] = 'b'
    else: order.append(k)
sw, sh = max([L[k][2].shape[1] for k in same] or [1]), max([L[k][2].shape[0] for k in same] or [1]); items = [('w', sw, sh), ('b', sw, sh)] + [(k, L[k][2].shape[1], L[k][2].shape[0]) for k in order]; items.sort(key=lambda q: -q[2]); x = y = row = 0
for k, w, h in items:
    if x + w > W: x, y, row = 0, y + row, 0
    spot[k] = (x, y); x += w; row = max(row, h)
Hh = -(-(y + row) // 4) * 4; atlas = np.ones((Hh, W), np.float32); x, y = spot['b']; atlas[y:y + sh, x:x + sw] = 0
for k in order: x, y = spot[k]; A = L[k][2]; atlas[y:y + A.shape[0], x:x + A.shape[1]] = A
tab = b''.join(struct.pack('<Ihh', p['k'], (spot[same[k]] if k in same else spot[k])[0] - L[k][0], (spot[same[k]] if k in same else spot[k])[1] - L[k][1]) for k, p in enumerate(P))
g = S['ground']; gp = f32(g['p']).reshape(g['nz'], g['nx'], 3).astype(float); gw, gh = int((g['nx'] - 1) * g['step'] / GT), int((g['nz'] - 1) * g['step'] / GT)
def lay(nw, nh):
    a, b = (np.arange(nw) + .5) / nw * (g['nx'] - 1), (np.arange(nh) + .5) / nh * (g['nz'] - 1); i, j = np.minimum(a.astype(int), g['nx'] - 2), np.minimum(b.astype(int), g['nz'] - 2); a, b = (a - i)[None, :, None], (b - j)[:, None, None]
    return ((gp[j][:, i] * (1 - a) + gp[j][:, i + 1] * a) * (1 - b) + (gp[j + 1][:, i] * (1 - a) + gp[j + 1][:, i + 1] * a) * b).reshape(-1, 3) + [0, .15, 0]
def split(O, dirs):
    with ThreadPoolExecutor(4) as ex: return np.concatenate(list(ex.map(lambda o: many(ALL, o, dirs), np.array_split(O, 4))))
sun = split(lay(gw, gh), CONE).reshape(gh, gw); lw, lh = gw // 4, gh // 4; n = np.arange(64); z = np.sqrt((n + .5) / 64); s_ = np.sqrt(1 - z * z); a = n * 2.39996; sky = split(lay(lw, lh), np.stack([np.cos(a) * s_, z, np.sin(a) * s_], 1)).reshape(lh, lw); print('ground lit in %.1f s' % (time.time() - t0), gw, gh)
sky = np.asarray(Image.fromarray((sky * 255).astype(np.uint8)).resize((gw, gh), Image.BICUBIC))
def pic(a, mode, **k): b = io.BytesIO(); Image.fromarray(a[::-1], mode).save(b, 'WEBP', method=6, **k); return b.getvalue()
A8 = (atlas * 255 + .5).astype(np.uint8); S8 = (sun * 255 + .5).astype(np.uint8); Image.fromarray(A8).save(SRC + '/atlas.png'); Image.fromarray(np.stack([S8, sky, np.zeros_like(S8)], 2)).save(SRC + '/ground.png')
pa, pg = pic(A8, 'L', quality=55), pic(np.stack([S8, sky, sky], 2), 'RGB', quality=60)
b64 = lambda b: base64.b64encode(b).decode(); js = "(window.WhiplineArt ||= {})['cardboard/shade/%s'] = " % LEVEL + json.dumps({'json': {'sun': [round(v, 4) for v in D], 'texel': T, 'atlas': [W, Hh], 'ground': [g['x0'], g['z0'], gw, gh, (g['nx'] - 1) * g['step'] / gw]}, 'table': b64(tab), 'pieces': 'data:image/webp;base64,' + b64(pa), 'ground': 'data:image/webp;base64,' + b64(pg)}) + ';\n'
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../art/cardboard/shade'); os.makedirs(out, exist_ok=True); open(out + '/' + LEVEL + '.js', 'w').write(js)
print('atlas %d x %d (%d tiles, %d all light, %d all dark), pieces %d KB, ground %d KB, table %d KB, file %d KB, %.1f s' % (W, Hh, len(order), sum(v == 'w' for v in same.values()), sum(v == 'b' for v in same.values()), len(pa) >> 10, len(pg) >> 10, len(tab) >> 10, len(js) >> 10, time.time() - t0))
