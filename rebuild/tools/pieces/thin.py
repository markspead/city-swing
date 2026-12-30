"""Takes away some of the smallest loose bits of a piece that stands there by the hundred. Only the list of triangles gets shorter, the picture stays.
   python3 rebuild/tools/pieces/thin.py seawalls 7 at_side_a at_side_b      every 7th bit that is under 8 m across goes"""
import sys, os, re, json, base64
import numpy as np
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), f'../../art/cardboard/finish-{sys.argv[1]}.js'); t = open(f).read(); a = t.index('json: ') + 6; j, n_ = json.JSONDecoder().raw_decode(t[a:]); b = bytearray(base64.b64decode(re.search(r"bin: ?['\"]([^'\"]+)", t).group(1))); nth = int(sys.argv[2])
for n in sys.argv[3:]:
    e = j['pieces'][n]; P = np.frombuffer(bytes(b), np.uint8, e['nv'] * 20, e['v']).reshape(-1, 20)[:, :6].copy().view('<i2').astype(float) * e['ps'] / 32767; F = np.frombuffer(bytes(b), '<u2', e['i'][1], e['i'][0]).reshape(-1, 3).copy(); _, w = np.unique(P.round(2), axis=0, return_inverse=True); w = w.ravel(); up = list(range(w.max() + 1))
    def top(x):
        while up[x] != x: x = up[x]
        return x
    for q in w[F]: up[top(q[0])] = top(q[1]); up[top(q[1])] = top(q[2])
    g = np.array([top(q[0]) for q in w[F]]); keep = np.ones(len(F), bool); k = 0
    for c in np.unique(g):
        if np.ptp(P[F[g == c]].reshape(-1, 3), 0).max() < 8: k += 1; keep[g == c] = k % nth != 0
    G = F[keep].astype('<u2').tobytes(); b[e['i'][0]:e['i'][0] + len(G)] = G; e['i'][1] = int(keep.sum() * 3); print(n, k, 'small bits,', len(F), 'triangles, now', keep.sum())
t = t[:a] + json.dumps(j, separators=(',', ':')) + t[a + n_:]; t = re.sub(r"bin: ?'[^']+'", lambda m: "bin: '" + base64.b64encode(bytes(b)).decode() + "'", t); open(f, 'w').write(t)
