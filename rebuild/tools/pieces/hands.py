"""The hands seen in first person: a right one, closed round the rope and open. python3 hands.py -> art/outfits/hands.js
A hand is a set of round bars that melt into each other. In the elbow's own frame: the arm runs down -y, the wrist is at 0, +z is the back of the hand, +x the thumb. The left one is the same seen in a mirror."""
import bpy, base64, json, math, sys, os
import numpy as np
from skimage.measure import marching_cubes
S, C = lambda d: math.sin(math.radians(d)), lambda d: math.cos(math.radians(d))
X = [.0290, .0100, -.0090, -.0275]; LEN = [.95, 1.06, 1.0, .80]
def hand(curl, fan, thumb, wrist, turn, up):
    """curl: how far the three parts of a finger are bent. fan: how far the fingers stand apart. turn: how far the hand is turned in the wrist"""
    B = []  # bars: from, to, thickness at both ends, how softly it melts into the rest
    for i, x in enumerate(X):
        k = [x, -.088 - .004 * (i in (1, 2)), .003 - .003 * (i == 3)]; B.append(([x * .62, -.012, 0], k, .0165, .0135, .012)); a = fan * (1.4 - i)
        p = np.array(k); r = .0112 - .0012 * (i == 3)
        for j, (l, c) in enumerate(zip([.041, .026, .019], curl)):
            c += [0, 0, 3, 7][i] * (fan > 0); d = np.array([S(a) * C(c), -C(a) * C(c), -S(c)]); q = p + d * l * LEN[i]; B.append((p, q, r, r * .93, .0035)); p, r = q, r * .93
    for a, b, r, s in thumb: B.append((a, b, r, s, .007))
    t = np.array([[C(turn), -S(turn), 0], [S(turn), C(turn), 0], [0, 0, 1]]); piv = np.array([0, -.012, 0])
    B = [(t @ (np.array(a, float) - piv) + piv, t @ (np.array(b, float) - piv) + piv, r, s, m) for a, b, r, s, m in B]
    lo, hi, n = np.array([-.13, -.21, -.085]), np.array([.13, .07, .05]), .0021
    ax = [np.arange(lo[i], hi[i], n) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    def far(P):
        # the wrist: an oval bar that goes up into the sleeve
        yy = np.clip(P[..., 1], -.02, up); w = np.sqrt((P[..., 0] / 1.12) ** 2 + (P[..., 2] / .86) ** 2 + (P[..., 1] - yy) ** 2) - (wrist + .0035 * np.clip(yy / .04, 0, 1)); D = w
        for a, b, r, s, m in B:
            v = b - a; h = np.clip(((P - a) @ v) / (v @ v), 0, 1); e = np.linalg.norm(P - a - h[..., None] * v, axis=-1) - (r + (s - r) * h); k = np.clip(.5 + .5 * (D - e) / m, 0, 1); D = D * (1 - k) + e * k - m * k * (1 - k)
        return D
    D = far(G); v, f, _, _ = marching_cubes(D, 0, spacing=(n,) * 3); v = v + lo; f = f[:, ::-1]
    me = bpy.data.meshes.new('h'); me.from_pydata(v.tolist(), [], f.tolist()); o = bpy.data.objects.new('h', me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, TRIS / len(f)); dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg).to_mesh(); e.calc_loop_triangles()
    v = np.array([p.co[:] for p in e.vertices]); f = np.array([t.vertices[:] for t in e.loop_triangles]); bpy.data.objects.remove(o)
    h = 1e-3; N = np.stack([far(v + np.eye(3)[i] * h) - far(v - np.eye(3)[i] * h) for i in range(3)], -1); N /= np.linalg.norm(N, axis=1)[:, None]
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); 
    if (np.sum(fn * N[f[:, 0]], 1) < 0).mean() > .5: f = f[:, ::-1]
    # how much light reaches the folds: the nearer the next surface out along the way it faces, the darker
    s = sum(np.clip(far(v + N * d) / d, 0, 1) for d in (.004, .008, .014, .024)) / 4; print(len(v), len(f), 'light', s.min().round(2), s.mean().round(2)); return v, N, s, f
TRIS = 1300; out = {}
OPEN = dict(curl=(10, 26, 38), fan=4.5, turn=-4, thumb=[([.024, -.018, -.004], [.046, -.046, -.012], .0165, .0135), ([.046, -.046, -.012], [.057, -.076, -.017], .0130, .0115), ([.057, -.076, -.017], [.060, -.098, -.022], .0115, .0098)])
GRIP = dict(curl=(72, 158, 222), fan=0, turn=-52, thumb=[([.024, -.020, -.006], [.042, -.050, -.022], .0170, .0140), ([.042, -.050, -.022], [.036, -.080, -.044], .0135, .0118), ([.036, -.080, -.044], [.016, -.094, -.057], .0118, .0100)])
for name, h in (('open', OPEN), ('grip', GRIP)):
    v, N, s, f = hand(wrist=.0305, up=.05, **h)
    out[name] = {'nv': len(v), 'v': base64.b64encode(np.concatenate([np.round(v / .25 * 32767), np.round(N * 32767), np.round(s * 32767)[:, None]], 1).astype('<i2').tobytes()).decode(), 'i': base64.b64encode(f.astype('<u2').tobytes()).decode()}
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../art/outfits/hands.js'); open(p, 'w').write("(window.WhiplineArt ||= {})['outfits/hands'] = " + json.dumps(out) + ';\n'); print(os.path.getsize(p))
# the color each outfit's own hands have, read off their picture: [slot, light, how much of the second color]
import re, io, glob
from PIL import Image
tint = {}; D = os.path.dirname(os.path.abspath(p))
for q in sorted(glob.glob(D + '/*.js')):
    n = os.path.basename(q)[:-3]
    if n in ('wear', 'hands', 'golem'): continue  # the golem keeps his own two stones
    t = open(q).read(); info, _ = json.JSONDecoder().raw_decode(t[t.index('info: ') + 6:]); b = base64.b64decode(re.search(r'bin:\s*[\'"`]([^\'"`]+)', t)[1]); im = np.asarray(Image.open(io.BytesIO(base64.b64decode(re.search(r'base64,([^\'"`]+)', t[t.index('map:'):])[1]))).convert('L')) / 255
    st, nv = info['stride'], info['nv']; r = np.frombuffer(b[:nv * st], np.uint8).reshape(nv, st); h = np.frombuffer(b[:nv * st], '<i2').reshape(nv, -1); uv = np.frombuffer(b[:nv * st], '<u2').reshape(nv, -1)[:, 10:12] / 65535
    M = np.linalg.inv(np.array(info['bind']['elbowL']).reshape(4, 4).T); y = -(M @ np.c_[h[:, :3] / 32767 * info['ps'], np.ones(nv)].T)[1]; k = (r[:, 6] == 4) & (y > info['len']['fa'] + .03); s = int(np.bincount(r[k, 9]).argmax()); k &= r[:, 9] == s; H, W = im.shape
    at = lambda o: im[((o + uv[k, 1] * .5) * H).astype(int).clip(0, H - 1), (uv[k, 0] * W).astype(int).clip(0, W - 1)]; tint[n] = [s, round(float(np.median(at(0))), 3), round(float(np.median(at(.5))), 3)]; print(n, info['slots'][s], tint[n], at(0).std().round(2))
out['tint'] = tint; open(p, 'w').write("(window.WhiplineArt ||= {})['outfits/hands'] = " + json.dumps(out) + ';\n')
