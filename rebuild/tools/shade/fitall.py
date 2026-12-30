# Every piece that levels are laid with: how well do its boxes follow what is drawn, and better ones where they don't.
#   python3 tools/shade/fitall.py <sets.json: {S: SETS, use}> <folder with the scene folders> <out.json> <part>/<parts> [piece ...]
import sys, json, glob, os, numpy as np
sys.argv, args = [sys.argv[0], None], sys.argv[1:]; HERE = os.path.dirname(os.path.abspath(__file__)); code = open(HERE + '/boxes.py').read().split('for w in sys.argv[2:]')[0].split('def fit('); IMPORTS = "import numpy as np\nfrom scipy import ndimage as nd\n"
from scipy.spatial import cKDTree
J = json.load(open(args[0])); part, parts = map(int, args[3].split('/')); only = args[4:]; names = only or sorted(J['use']); shapes = {}
for d in glob.glob(args[1] + '/*/scene.json'):
    S = json.load(open(d))
    for s in S['shapes']:
        if s['n'] in names and (s['n'] not in shapes or s['i'][1] > shapes[s['n']][0]['i'][1]): shapes[s['n']] = (s, os.path.dirname(d))
def mesh(n): s, d = shapes[n]; B = open(d + '/scene.bin', 'rb').read(); P = np.frombuffer(B, np.float32, s['p'][1], s['p'][0]).reshape(-1, 3).astype(float); return P, np.frombuffer(B, np.uint32, s['i'][1], s['i'][0]).reshape(-1, 3)
rng = np.random.default_rng(2)
def rate(t, L, tol=1.5, low=False):
    a = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1); k = rng.choice(len(t), 9000, p=a / a.sum()); r = rng.random((9000, 2)); r[r.sum(1) > 1] = 1 - r[r.sum(1) > 1]; q = t[k, 0] + (t[k, 1] - t[k, 0]) * r[:, :1] + (t[k, 2] - t[k, 0]) * r[:, 1:]; q = q[(q[:, 1] > .5) | low]; C = np.array([[b[0], b[1] + b[4] / 2, b[2]] for b in L]); H = np.array([[b[3] / 2, b[4] / 2, b[5] / 2] for b in L]); d = np.full(len(q), 1e9)
    for c, h in zip(C, H): d = np.minimum(d, np.linalg.norm(np.maximum(np.abs(q - c) - h, 0), axis=1))
    if not len(q): return 0, 0, 0
    tree = cKDTree(q); em = ar = 0
    for i, (c, h) in enumerate(zip(C, H)):
        for ax in range(3):
            for sg in (1, -1):
                if ax == 1 and sg < 0 and c[1] - h[1] < 1 and not low: continue
                o = [x for x in range(3) if x != ax]; A = 4 * h[o[0]] * h[o[1]]; N = 120; w = np.zeros((N, 3)); w[:, ax] = sg * h[ax]
                for x in o: w[:, x] = (rng.random(N) * 2 - 1) * h[x] * .98
                w += c; out_ = w.copy(); out_[:, ax] += sg * .3; free = np.ones(N, bool)
                for j in range(len(L)):
                    if j != i: free &= ~(np.abs(out_ - C[j]) < H[j] + .35).all(1)
                em += A * (free & (tree.query(w)[0] > tol + .3)).mean(); ar += A * free.mean()
    return (d > tol).mean(), float(np.percentile(d, 98)), em / max(ar, 1e-6)
ns = {}; exec(IMPORTS + 'def fit(' + code[1].replace("    s = max((s for s in S['shapes'] if s['n'] == n), key=lambda s: s['i'][1]); P = f32(s['p']).reshape(-1, 3).astype(float); t = P[u32(s['i']).reshape(-1, 3)];", "    t = n;"), ns); out = {}
for z, n in enumerate(names):
    if z % parts != part or n not in shapes: 
        if z % parts == part: print(n, 'NOT SEEN')
        continue
    P, I = mesh(n); t = P[I]; L = J['S'][n]['boxes']; size = t.reshape(-1, 3).max(0) - t.reshape(-1, 3).min(0)
    if not L or J['S'][n].get('boing'): print(n, 'no boxes' if not L else 'soft', size.round()); continue
    low = min(b[1] for b in L) < -.9; o, far, e = rate(t, L, low=low); n_ = max(J['use'][n].values()) if n in J['use'] else 4; most = int(np.clip(900 / n_, 14, 40)); most = int(os.environ.get('MOST', most)); bad = o > .04 or e > .2; line = '%-16s %3d boxes: %4.1f%% sticks out (%.1f m), %4.1f%% empty' % (n, len(L), 100 * o, far, 100 * e)
    if bad:
        best = None
        for c in (max(.9, size.max() / 60), max(1.3, size.max() / 40), max(1.8, size.max() / 28), max(2.4, size.max() / 20), 3.2, 4):
            R, miss = ns['fit'](t, c, 160, most, low)
            if not R: continue
            o2, f2, e2 = rate(t, R, low=low); s = o2 * 2 + e2 + .25 * len(R) / most
            if best is None or s < best[0]: best = (s, R, o2, f2, e2)
        if best and (os.environ.get('FORCE') or best[0] < o * 2 + e + .25 * len(L) / most - .05): out[n] = best[1]; line += '  ->  %d boxes: %.1f%% (%.1f m), %.1f%%' % (len(best[1]), 100 * best[2], best[3], 100 * best[4])
        else: line += '  -> stays' + (', best was %d boxes: %.1f%% (%.1f m), %.1f%%' % (len(best[1]), 100 * best[2], best[3], 100 * best[4]) if best else '')
    print(line, flush=True)
json.dump(out, open(args[2] + '.%d' % part, 'w'))
