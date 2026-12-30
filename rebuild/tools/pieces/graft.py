"""Makes pieces and puts them into an area's finished art: shape, colour and baked light. A piece that is there already under that name is replaced, the others stay as they are; the picture grows upward to make room.
   python3 rebuild/tools/pieces/graft.py coral seat [--fast]        reads coral.py beside this file; needs pip install bpy==5.3.1 numpy scipy pillow
A piece is a Mesh: flat faces in the game's axes (x left, y up, z the way he flies, metres), each with a colour, and a paint function that may change the colour of every dot by where it lies on the piece."""
import sys, os, io, re, json, math, base64, importlib
import numpy as np, bpy
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here); V = lambda *a: np.array(a, float)
hx = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
_G = np.random.default_rng(5).random((64, 64, 64))
def noise(P, size=1., oct=3): # 0 to 1, soft, in space
    o, a, t = 0, 1., 0
    for k in range(oct): o = o + a * map_coordinates(_G, (np.asarray(P).reshape(-1, 3) / size * 2 ** k + 17 * k).T, order=1, mode='grid-wrap'); t += a; a *= .5
    return (o / t).reshape(np.asarray(P).shape[:-1])
class Mesh:
    def __init__(s, name, paint=None, dens=1., sun=None): s.onto = None; s.old = None; s.edge = (.93, .85, .70); s.name, s.paint, s.dens, s.sun, s.P, s.C, s.M, s.F, s.N = name, paint, dens, sun, [], [], [], [], []; s.boxes = []
    @classmethod
    def again(cls, area, name, paint, **k): # a piece as it stands, to be painted anew over the colours it has
        t = open(os.path.join(here, f'../../art/cardboard/finish-{area}.js')).read(); j = json.JSONDecoder().raw_decode(t[t.index('json: ') + 6:])[0]; raw = base64.b64decode(re.search(r"bin: ?['\"]([^'\"]+)", t).group(1)); e = j['pieces'][name]; a = np.frombuffer(raw, np.uint8, e['nv'] * 20, e['v']).reshape(-1, 20); m = cls(name, paint, **k); m.P = list(a[:, :6].copy().view('<i2').astype(float) * e['ps'] / 32767); m.N = list(a[:, 8:11].copy().view('i1').astype(float) / 127); m.M = [(int(v), 0) for v in a[:, 6]]; m.C = [V(1, 1, 1)] * e['nv']; m.F = [tuple(int(v) for v in f) for f in np.frombuffer(raw, '<u2', e['i'][1], e['i'][0]).reshape(-1, 3)]; m.boxes = e['boxes']
        pic = np.asarray(Image.open(io.BytesIO(base64.b64decode(re.search(r"color: ?'data:image/webp;base64,([^']+)'", t).group(1)))).convert('RGB'))[::-1] / 255.; uv = a[:, 12:16].copy().view('<u2').astype(float) / 65535 * [pic.shape[1], pic.shape[0]] - .5; m.old = (np.array(uv), pic); return m
    def face(s, P, col, out=None, mat=0, ns=None, tag=0): # P any flat outline; out: a point it looks away from
        P = [np.asarray(p, float) for p in P]; n = sum((np.cross(P[i], P[(i + 1) % len(P)]) for i in range(len(P))), V(0, 0, 0)); l = np.linalg.norm(n)
        if l < 1e-6: return
        n = n / l; c = sum(P) / len(P)
        if out is not None and n @ (c - out) < 0: P, n, ns = P[::-1], -n, ns[::-1] if ns else None
        b = len(s.P); s.P += P; s.N += [np.asarray(v, float) for v in ns] if ns else [n] * len(P); s.C += [col if isinstance(col, np.ndarray) else hx(col)] * len(P); s.M += [(mat, tag)] * len(P); s.F += [(b, b + i, b + i + 1) for i in range(1, len(P) - 1)]
    def fan(s, P, col, **k): # an outline that is not convex: cut into triangles by Blender's own cutter
        from mathutils.geometry import tessellate_polygon; from mathutils import Vector
        for t in tessellate_polygon([[Vector(p) for p in P]]): s.face([P[i] for i in t], col, **k)
    def tube(s, pts, r, col, n=6, tip=None, mat=0, tag=0, smooth=True): # a limb along points, round, with its own thickness at each
        P = [np.asarray(p, float) for p in pts]; K = len(P); r = [r(i / (K - 1)) for i in range(K)] if callable(r) else r; up = V(0, 1, 0) if abs((P[1] - P[0])[1]) < .8 * np.linalg.norm(P[1] - P[0]) else V(1, 0, 0); G, O = [], []
        for i in range(K):
            t = P[min(i + 1, K - 1)] - P[max(i - 1, 0)]; t = t / np.linalg.norm(t); x = np.cross(up, t); x /= np.linalg.norm(x); y = np.cross(t, x); up = y; D = [x * math.cos(2 * math.pi * j / n) + y * math.sin(2 * math.pi * j / n) for j in range(n)]; O.append(D); G.append([P[i] + d * r[i] for d in D])
        for i in range(K - 1):
            for j in range(n): q = (j + 1) % n; s.face([G[i][j], G[i][q], G[i + 1][q], G[i + 1][j]], col, out=(P[i] + P[i + 1]) / 2, mat=mat, tag=tag, ns=[O[i][j], O[i][q], O[i + 1][q], O[i + 1][j]] if smooth else None)
        if tip: t = P[-1] - P[-2]; e = P[-1] + t / np.linalg.norm(t) * r[-1] * tip; [s.face([G[-1][j], G[-1][(j + 1) % n], e], col, out=P[-2], mat=mat, tag=tag, ns=[O[-1][j], O[-1][(j + 1) % n], t / np.linalg.norm(t)]) for j in range(n)]
        return G
def charts(m): # faces that lie nearly in one plane and hang together become one patch of the picture
    P, F, N = np.array(m.P), np.array(m.F), np.array(m.N); T = P[F]; fn = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); ar = np.linalg.norm(fn, axis=1); ok = ar > 1e-6; F, T, fn, ar = F[ok], T[ok], (fn[ok].T / ar[ok]).T, ar[ok]; tg = np.array(m.M)[F[:, 0]]
    _, w = np.unique(np.round(P, 2), axis=0, return_inverse=True); w = w.ravel()[F]; E = {}
    for i, f in enumerate(w):
        for a, b in ((0, 1), (1, 2), (2, 0)): E.setdefault((min(f[a], f[b]), max(f[a], f[b])), []).append(i)
    nb = [[] for _ in F]
    for q in E.values():
        for i in q: nb[i] += [j for j in q if j != i]
    ch = -np.ones(len(F), int); out = []
    for s0 in np.argsort(-ar):
        if ch[s0] >= 0: continue
        ch[s0] = len(out); st, L = [s0], [s0]
        while st:
            for j in nb[st.pop()]:
                if ch[j] < 0 and (tg[j] == tg[s0]).all() and fn[j] @ fn[s0] > .72: ch[j] = ch[s0]; st.append(j); L.append(j)
        n = (fn[L].T * ar[L]).T.sum(0); n /= np.linalg.norm(n); e = T[s0][[1, 2, 0]] - T[s0]; e = e[np.argmax((e ** 2).sum(1))]; e = e - n * (e @ n); e /= np.linalg.norm(e); vi, iv = np.unique(F[L], return_inverse=True); p = P[vi]; uv = np.stack([p @ e, p @ np.cross(n, e)], 1); lo = uv.min(0); out.append(dict(m=m, vi=vi, iv=iv.reshape(-1, 3), uv=uv - lo, wh=np.maximum(uv.max(0) - lo, .05), low=n[1] < -.6))
    return out
def pack(L, size, high, pad=3): # all at one scale, as large as fits
    def fit(d):
        y = 0; sh = []
        for c in sorted(L, key=lambda c: -min(c['wh']) * c['m'].dens * (.5 if c['low'] else 1)):
            k = d * c['m'].dens * (.5 if c['low'] else 1); a, b = [max(3, math.ceil(v * k)) + 2 * pad for v in c['wh']]; rot = b > a; a, b = max(a, b), min(a, b)
            if a > size: return False
            for q in sh:
                if q[1] + a <= size and b <= q[2]: c['at'] = (q[1] + pad, q[0] + pad, a - 2 * pad, b - 2 * pad, rot); q[1] += a; break
            else:
                if y + b > high: return False
                sh.append([y, a, b]); c['at'] = (pad, y + pad, a - 2 * pad, b - 2 * pad, rot); y += b
        return True
    lo, hi = .01, 100.
    for _ in range(24): d = (lo + hi) / 2; lo, hi = (d, hi) if fit(d) else (lo, d)
    fit(lo); return lo
def place(c, size, high): x, y, w, h, rot = c['at']; q = c['uv'] / c['wh']; q = q[:, ::-1] if rot else q; return np.stack([x + .5 + q[:, 0] * (w - 1), y + .5 + q[:, 1] * (h - 1)], 1)
def colour(L, size, high): # every dot knows where on the piece it lies
    A = np.zeros((high, size, 3)); U = np.zeros((high, size), bool)
    for c in L:
        m = c['m']; x, y, w, h, _ = c['at']; xy = place(c, size, high); gx, gy = np.meshgrid(np.arange(x - 2, x + w + 2) + .5, np.arange(y - 2, y + h + 2) + .5); best = np.full(gx.shape, -9e9); D = np.zeros(gx.shape + (3,)); C = np.zeros_like(D); N = np.zeros_like(D); P_, C_, N_ = (np.array(q)[c['vi']] for q in (m.P, m.C, m.N))
        for t in c['iv']:
            a, b, d = xy[t]; K = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1])
            if abs(K) < 1e-9: continue
            u = ((gx - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (gy - a[1])) / K; v = ((b[0] - a[0]) * (gy - a[1]) - (gx - a[0]) * (b[1] - a[1])) / K; W = np.stack([1 - u - v, u, v], -1); q = W.min(-1); f = q > best; best[f] = q[f]; W = np.clip(W, 0, 1); W /= W.sum(-1, keepdims=True); D[f] = (W @ P_[t])[f]; C[f] = (W @ C_[t])[f] if m.old is None else np.stack([map_coordinates(m.old[1][..., k], (W @ m.old[0][c['vi']][t])[f][:, ::-1].T, order=1, mode='nearest') for k in range(3)], -1); N[f] = (W @ N_[t])[f]
        mat, tag = m.M[c['vi'][0]]; o = m.paint(D, N, C, tag) if m.paint else C; g = noise(D, 1.1, 3); o = o * (1 + (g - .5) * .16)[..., None] * (1 + (noise(D, 9., 2) - .5) * .16)[..., None]
        dn = c['at'][2] / max(c['wh']); inn = best > -.02
        edge = np.minimum(1, gaussian_filter(inn.astype(float), 1.2) * 2 - 1).clip(0, 1); worn = (1 - edge) * (noise(D, 1.7, 3) > .46) * (.5 if mat == 0 else 0); o = o + (np.array(m.edge) - o) * worn[..., None]
        s_ = (slice(max(0, y - 2), min(high, y + h + 2)), slice(max(0, x - 2), min(size, x + w + 2))); k = (slice(s_[0].start - y + 2, s_[0].stop - y + 2), slice(s_[1].start - x + 2, s_[1].stop - x + 2)); A[s_] = o[k]; U[s_] = True
    return np.clip(A, 0, 1), U
def light(L, size, high, sun, fast): # sun from where it stands, sun when the piece is turned round, and the sky, by Blender's own light
    import bpy; from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; B = lambda q: (float(q[0]), -float(q[2]), float(q[1])); cy = sc.cycles; cy.max_bounces = 3; cy.diffuse_bounces = 2; cy.use_denoising = False; cy.use_adaptive_sampling = False; bk = sc.render.bake; bk.margin = 3; bk.margin_type = 'EXTEND'; bk.use_clear = False
    w, h = size // 2, high // 2; im = bpy.data.images.new('b', w, h, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
    mt = bpy.data.materials.new('m'); mt.use_nodes = True; T = mt.node_tree; T.nodes.clear(); df, o_, tx = T.nodes.new('ShaderNodeBsdfDiffuse'), T.nodes.new('ShaderNodeOutputMaterial'), T.nodes.new('ShaderNodeTexImage'); df.inputs[0].default_value = (.7, .7, .7, 1); T.links.new(df.outputs[0], o_.inputs[0]); tx.image = im; T.nodes.active = tx
    ob = {}
    for m in {id(c['m']): c['m'] for c in L}.values():
        Q = [c for c in L if c['m'] is m]; P, N, U, F = [], [], [], []; b = 0
        for c in Q: P += [B(m.P[i]) for i in c['vi']]; N += [B(m.N[i]) for i in c['vi']]; U.append(place(c, size, high) / [size, high]); F += [tuple(int(v) + b for v in t) for t in c['iv']]; b += len(c['vi'])
        U = np.concatenate(U); me = bpy.data.meshes.new(m.name); me.from_pydata(P, [], F); lv = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv); l = me.uv_layers.new(name='a'); l.data.foreach_set('uv', U[lv].astype(np.float32).ravel()); me.materials.append(mt); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.normals_split_custom_set_from_vertices(N); o = bpy.data.objects.new(m.name, me); sc.collection.objects.link(o); o.hide_render = True; ob[m.name] = (o, m)
    la = bpy.data.lights.new('s', 'SUN'); la.energy = math.pi; la.angle = .05; lo = bpy.data.objects.new('s', la); sc.collection.objects.link(lo); W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes.get('Background') or W.node_tree.nodes.new('ShaderNodeBackground'); W.node_tree.links.new(bg.outputs[0], (W.node_tree.nodes.get('World Output') or W.node_tree.nodes.new('ShaderNodeOutputWorld')).inputs[0]); bg.inputs[0].default_value = (1, 1, 1, 1)
    gp = bpy.data.meshes.new('t'); gp.from_pydata([(-600, -600, -.02), (600, -600, -.02), (600, 600, -.02), (-600, 600, -.02)], [], [(0, 1, 2, 3)]); go = bpy.data.objects.new('t', gp); sc.collection.objects.link(go); gm = mt.copy(); gm.node_tree.nodes.remove(gm.node_tree.nodes['Image Texture']); gp.materials.append(gm); R = []
    for ch, sg in (('sun', 1), ('back', -1), ('sky', 0)):
        im.pixels.foreach_set(np.zeros(w * h * 4, np.float32)); bg.inputs[1].default_value = 0. if sg else 1.; lo.hide_render = not sg; cy.samples = (4 if fast else 24) if sg else (12 if fast else 128)
        for o, m in ob.values():
            s_ = m.sun if m.sun is not None else sun
            if sg: lo.rotation_euler = Vector(B((s_[0] * sg, s_[1], s_[2] * sg))).to_track_quat('Z', 'Y').to_euler()
            for q in bpy.context.selected_objects: q.select_set(False)
            o.hide_render = False; o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT'} if sg else {'DIRECT', 'INDIRECT'}); o.hide_render = True
        a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); R.append(np.clip(a.reshape(h, w, 4)[..., :3].mean(-1), 0, 1))
    R[2] = np.minimum(R[2] * 1.02, 1); return R
def fill(a, m): # an empty dot takes the colour of what lies next to it
    if min(m.shape) <= 4 or m.shape[0] % 2 or m.shape[1] % 2: return np.where(m[..., None], a, a[m].mean(0) if m.any() else 0)
    q = lambda v: v.reshape(v.shape[0] // 2, 2, v.shape[1] // 2, 2, *v.shape[2:]).sum((1, 3)); n = q(m.astype(float)); lo = q(a * m[..., None]) / np.maximum(n, 1)[..., None]; lo = fill(lo, n > 0); return np.where(m[..., None], a, lo.repeat(2, 0).repeat(2, 1))
def main():
    what, area = sys.argv[1:3]; fast = '--fast' in sys.argv; file = os.path.join(here, f'../../art/cardboard/finish-{area}.js'); t = open(file).read(); j = json.JSONDecoder().raw_decode(t[t.index('json: ') + 6:])[0]; raw = base64.b64decode(re.search(r"bin: ?['\"]([^'\"]+)", t).group(1)); pic = {k: Image.open(io.BytesIO(base64.b64decode(re.search(k + r": ?'data:image/webp;base64,([^']+)'", t).group(1)))) for k in ('color', 'light')}
    mod = importlib.import_module(what); M = mod.pieces(); L = [c for m in M for c in charts(m)]; W, H = pic['color'].size; new = getattr(mod, 'ROOM', H); old = j.get('graft', {}).get(what)
    if old: H = old['from'] # made again: what it added last time goes first
    H2 = H + new; print('from', H, 'to', H2, 'dots, scale', round(pack(L, W, new), 2)); col, U = colour(L, W, new); sun = j['sun']; li = light(L, W, new, sun, fast)
    col = fill(col, U); Lh = np.stack(li, -1); mk = U.reshape(new // 2, 2, W // 2, 2).any((1, 3)) & (Lh.sum(-1) > 0); Lh = fill(Lh, mk)
    flip = lambda a: Image.fromarray((np.clip(a, 0, 1)[::-1] * 255).round().astype(np.uint8)); C2 = Image.new('RGB', (W, H2)); c0 = pic['color'].convert('RGB'); C2.paste(c0.crop((0, c0.size[1] - H, W, c0.size[1])), (0, H2 - H)); C2.paste(flip(col), (0, 0))
    lw, l0 = W // 2, pic['light'].convert('L'); G2 = Image.new('L', (lw * 3, H2 // 2)); G2.paste(l0.crop((0, l0.size[1] - H // 2, lw * 3, l0.size[1])), (0, H2 // 2 - H // 2)); [G2.paste(flip(Lh[..., k] ** (1 / 2.2)), (lw * k, 0)) for k in range(3)]
    blob = bytearray(); P2 = {}; was = c0.size[1]
    def add(b):
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(b); return o
    for n, e in j['pieces'].items():
        if any(m.name == n and not m.onto for m in M): continue
        a = np.frombuffer(raw, np.uint8, e['nv'] * 20, e['v']).reshape(-1, 20).copy(); v = a[:, 14:16].copy().view('<u2').astype(float); a[:, 14:16] = np.round(v * was / H2).astype('<u2').view(np.uint8).reshape(-1, 2) if v.ndim == 1 else np.round(v * was / H2).astype('<u2').view(np.uint8).reshape(-1, 2); q = dict(e, v=add(a.tobytes()))
        for k in ('i', 'far', 'skirt'): q[k] = [add(raw[e[k][0]:e[k][0] + e[k][1] * 2]), e[k][1]]
        P2[n] = q
    for m in M:
        Q = [c for c in L if c['m'] is m]; P = np.array(m.P); ps = float(np.abs(P).max()); rows, F, b = [], [], 0
        for c in Q:
            nv = len(c['vi']); A = np.zeros(nv, dtype=[('p', '<i2', 3), ('m', 'u1'), ('x', 'u1'), ('n', 'i1', 3), ('y', 'i1'), ('a', '<u2', 2), ('u', '<i2', 2)]); p, n = P[c['vi']], np.array(m.N)[c['vi']]; A['p'] = np.round(p / ps * 32767); A['m'] = [m.M[i][0] for i in c['vi']]; A['n'] = np.round(n / np.linalg.norm(n, axis=1, keepdims=True) * 127); uv = place(c, W, new); A['a'] = np.round(np.stack([uv[:, 0] / W, (uv[:, 1] + H) / H2], 1) * 65535); A['u'] = np.round(np.clip(np.stack([np.where(np.abs(n[:, 0]) > .6, p[:, 2], p[:, 0]), np.where(np.abs(n[:, 1]) > .75, p[:, 2], p[:, 1])], 1), -127, 127) * 256); rows.append(A.tobytes()); F.append(c['iv'] + b); b += nv
        if m.onto: # these faces join a piece that is there already
            e = P2[m.onto]; o = np.frombuffer(bytes(blob), np.uint8, e['nv'] * 20, e['v']).reshape(-1, 20).copy(); p0 = o[:, :6].copy().view('<i2').astype(float) * e['ps'] / 32767; ps2 = max(ps, e['ps']); o[:, :6] = np.round(p0 / ps2 * 32767).astype('<i2').view(np.uint8).reshape(-1, 6); mine = np.frombuffer(b''.join(rows), np.uint8).reshape(-1, 20).copy(); q0 = mine[:, :6].copy().view('<i2').astype(float) * ps / 32767; mine[:, :6] = np.round(q0 / ps2 * 32767).astype('<i2').view(np.uint8).reshape(-1, 6); ps = ps2; F = [np.frombuffer(bytes(blob), '<u2', e['i'][1], e['i'][0]).reshape(-1, 3).astype(int)] + [f + e['nv'] for f in F]; rows = [o.tobytes(), mine.tobytes()]; b += e['nv']; m.boxes = e['boxes']
        F = np.concatenate(F).astype('<u2'); assert b < 65536; P2[m.name] = dict(v=add(b''.join(rows)), nv=b, ps=ps, boxes=m.boxes, i=[add(F.tobytes()), int(F.size)], far=[0, 0], skirt=[0, 0]); print(m.name, len(F), 'triangles', len(Q), 'patches')
    j['pieces'] = P2; j['pages'] = H2 / W; j.setdefault('graft', {})[what] = {'from': H}
    def webp(im, **k): b = io.BytesIO(); im.save(b, 'WEBP', method=6, **k); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    out = "(window.WhiplineArt ||= {})['cardboard/finish-" + area + "'] = { id: '" + area + "', json: " + json.dumps(j, separators=(',', ':')) + ", bin: '" + base64.b64encode(bytes(blob)).decode() + "', color: '" + webp(C2, quality=88) + "', light: '" + webp(G2, quality=88) + "', size: " + json.dumps(C2.size) + " };\n"; open(file, 'w').write(out); print('written', round(len(out) / 1024), 'KB'); C2.save('/tmp/graft-color.png'); G2.save('/tmp/graft-light.png')
if __name__ == '__main__': main()
