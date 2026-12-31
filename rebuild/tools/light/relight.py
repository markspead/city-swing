"""Bakes the light of finished art again in full quality, from the game's own files: shapes, colours and patches stay, only the light picture is new. Needs Blender 5.3 and nothing else, made for a graphics card.
   blender -b --python-exit-code 1 --python rebuild/tools/light/relight.py -- all              every area but the city
   blender -b --python-exit-code 1 --python rebuild/tools/light/relight.py -- jungle ice       these areas        (or one set: jungt)
   add  --try   for a quick look first: small and with few rays, pictures only, no file of the game is changed
Safe to stop: every finished piece is kept in rebuild/tools/light/work, the same command goes on from there. The city's own set is left out on purpose, City 1 stays as it is."""
import bpy, os, sys, io, re, json, math, time, base64, hashlib
import numpy as np
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); ART = os.path.join(HERE, '..', '..', 'art', 'cardboard'); WORK = os.path.join(HERE, 'work'); pi = math.pi
AREAS = dict(mountains=['mountains', 'peak', 'ground'], canyon=['desert', 'mesa', 'canyonwalls'], ice=['ice', 'icet'], jungle=['jungle', 'jungt', 'junglewalls'], shipyard=['shipyard', 'shipt', 'shipwalls'], buried=['dunes', 'dunet', 'duneswalls'], atlantis=['atlantis', 'seat', 'seawalls'], steam=['steam', 'steamt', 'steamwalls'], city2=['ctall'])
MATS = ['card', 'flute', 'tape', 'cloth', 'pages', 'wood', 'dark', 'glow', 'mask', 'string', 'foil', 'felt', 'wax', 'sand', 'paper', 'tinp', 'metal', 'pulp', 'thread'] # the numbers the finished art gives its materials
OWN = {(.215, .765, .6): 'bd_page1 bd_page2 bd_skin bd_reels bd_lamp bd_sandfall bd_throne bd_steps ju_tpage ju_tskin ju_torch', (-.25, .7, .66): 'sp_case sp_dial sp_spring sp_pendulum sp_weights sp_bell', (.57, .63, -.51): 'cy_arch'} # pieces whose lamp stands elsewhere than their set's, walls mostly, so that the side one flies past is lit
SKY = 512 # rays for every dot from the sky, an eighth of that from the sun. --rays 256 takes half as long
B = lambda q: (float(q[0]), -float(q[2]), float(q[1])) # the game's axes to Blender's
def read(set_):
    t = open(os.path.join(ART, f'finish-{set_}.js'), encoding='utf-8').read(); j = json.JSONDecoder().raw_decode(t[t.index('json: ') + 6:])[0]; raw = base64.b64decode(re.search(r"bin: ?'([^']+)", t).group(1)); return t, j, raw, {k: base64.b64decode(re.search(k + r": ?'data:image/webp;base64,([^']+)'", t).group(1)) for k in ('color', 'light')}
def picture(name, data): # rows from the bottom up, as Blender and the patches count them
    f = os.path.join(WORK, name + '.webp'); open(f, 'wb').write(data); I = bpy.data.images.load(f); I.colorspace_settings.name = 'Non-Color'; w, h = I.size; a = np.empty(w * h * 4, np.float32); I.pixels.foreach_get(a); return I, a.reshape(h, w, 4)
def device():
    p = bpy.context.preferences.addons['cycles'].preferences
    for t in ('HIP', 'OPTIX', 'CUDA', 'METAL', 'ONEAPI'):
        try: p.compute_device_type = t; p.refresh_devices(); G = [d for d in p.devices if d.type == t]
        except Exception: continue
        if G:
            G = [d for d in G if ' RX ' in d.name] or G # a card, not the small graphics inside the processor
            for d in p.devices: d.use = d in G
            bpy.context.scene.cycles.device = 'GPU'; return t + ', ' + G[0].name
    bpy.context.scene.cycles.device = 'CPU'; return 'the processor, no graphics card found'
def material(mat, colour, target): # the small relief of paper, cloth and wood is the one the colour was made with: it hangs only on where a dot lies
    m = bpy.data.materials.new(mat); m.use_nodes = True; T = m.node_tree; N = T.nodes; N.clear(); ln = T.links.new; tex = N.new('ShaderNodeTexCoord').outputs['Object']
    def ma(op, a, b=None, c=None, clamp=False):
        q = N.new('ShaderNodeMath'); q.operation = op; q.use_clamp = clamp
        for i, x in enumerate((a, b, c)):
            if x is None: continue
            if isinstance(x, (int, float)): q.inputs[i].default_value = x
            else: ln(x, q.inputs[i])
        return q.outputs[0]
    step = lambda x, a, b: ma('MULTIPLY_ADD', x, 1 / (b - a), -a / (b - a), clamp=True)
    def noise(scale, detail=4., rough=.55, stretch=None, dist=0.):
        v = tex
        if stretch: mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; ln(tex, mp.inputs[0]); v = mp.outputs[0]
        q = N.new('ShaderNodeTexNoise')
        for k, x in (('Scale', scale), ('Detail', detail), ('Roughness', rough), ('Distortion', dist)): q.inputs[k].default_value = x
        ln(v, q.inputs['Vector']); return q.outputs[0]
    uv = N.new('ShaderNodeUVMap'); uv.uv_map = 'm'; sp = N.new('ShaderNodeSeparateXYZ'); ln(uv.outputs[0], sp.inputs[0]); U, V_ = sp.outputs[0], sp.outputs[1]
    if mat == 'flute': R = [(ma('SINE', ma('MULTIPLY', U, 2 * pi / 1.05)), .12)]
    elif mat == 'tape': R = [(noise(.6, 4., .6, stretch=(.5, 2.5, .5)), .35)]
    elif mat == 'mask': R = [(noise(1.4, 3., .6, stretch=(3., .6, .6)), .20)]
    elif mat == 'pages': R = [(ma('SINE', ma('MULTIPLY_ADD', V_, 2 * pi / .42, ma('MULTIPLY', noise(.3, 2.), 2.4))), .05), (noise(.2, 2.), .5)]
    elif mat in ('cloth', 'felt'): R = [(ma('MULTIPLY', ma('SINE', ma('MULTIPLY', U, 2 * pi / .5)), ma('SINE', ma('MULTIPLY', V_, 2 * pi / .5))), .06), (noise(.10, 3.), .9)]
    elif mat == 'wood': R = [(noise(.5, 5., .6, stretch=(.12, 1.4, 1.4), dist=.6), .12), (noise(.12, 2.), .5)]
    elif mat == 'string': R = [(ma('SINE', ma('MULTIPLY_ADD', V_, 2 * pi / .9, ma('MULTIPLY', U, 4.))), .08)]
    elif mat == 'metal': R = [(noise(.10, 2., .5), .7), (step(noise(1.1, 6., .8), .60, .66), -.05)]
    elif mat == 'tinp': R = [(noise(.085, 2., .5), .9), (step(noise(1.3, 6., .8), .60, .64), -.05)]
    elif mat == 'pulp': R = [(noise(.55, 6., .75), .55), (noise(2.2, 4., .7), .16)]
    elif mat == 'wax': R = [(noise(.16, 3., .5), .55), (noise(1.2, 2.), .04)]
    elif mat == 'foil': q = N.new('ShaderNodeTexVoronoi'); q.feature = 'F1'; q.inputs['Scale'].default_value = .9; ln(tex, q.inputs['Vector']); R = [(q.outputs[0], .55), (noise(.4, 4.), .4)]
    elif mat == 'sand': R = [(noise(3.4, 5., .8), .10), (noise(.12, 3.), .8)]
    elif mat == 'thread': R = [(ma('SINE', ma('MULTIPLY_ADD', V_, 2 * pi / .62, ma('MULTIPLY', noise(.4, 2.), 3.))), .10)]
    elif mat in ('dark', 'glow', 'skirt'): R = []
    else: # card and paper: a slow wave, a fine grain, and long creases that go nowhere
        R = [(noise(.085, 2., .5), 1.5), (noise(.55, 3., .5), .22), (noise(2.6, 3., .7), .03)]; q = N.new('ShaderNodeTexVoronoi'); q.feature = 'DISTANCE_TO_EDGE'; q.inputs['Scale'].default_value = .055; n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = .12; ln(tex, n2.inputs['Vector']); s2 = N.new('ShaderNodeVectorMath'); s2.operation = 'SCALE'; s2.inputs[3].default_value = 1.6; ln(n2.outputs[1], s2.inputs[0]); a2 = N.new('ShaderNodeVectorMath'); a2.operation = 'ADD'; ln(tex, a2.inputs[0]); ln(s2.outputs[0], a2.inputs[1]); ln(a2.outputs[0], q.inputs['Vector'])
        R.append((ma('MULTIPLY', ma('SUBTRACT', 1., step(q.outputs[0], .0, .045)), step(noise(.05, 1.), .56, .66)), -.34))
    df, out, tx = N.new('ShaderNodeBsdfDiffuse'), N.new('ShaderNodeOutputMaterial'), N.new('ShaderNodeTexImage'); ln(df.outputs[0], out.inputs[0]); tx.image = target; h = None
    if colour is None: df.inputs[0].default_value = (.25, .15, .07, 1)
    else: ci, cu, g = N.new('ShaderNodeTexImage'), N.new('ShaderNodeUVMap'), N.new('ShaderNodeGamma'); ci.image = colour; cu.uv_map = 'atlas'; ln(cu.outputs[0], ci.inputs[0]); g.inputs[1].default_value = 2.2; ln(ci.outputs[0], g.inputs[0]); ln(g.outputs[0], df.inputs[0])
    if mat != 'skirt':
        bv = N.new('ShaderNodeBevel'); bv.samples = 6; bv.inputs['Radius'].default_value = .32; nr = bv.outputs[0]
        for f, k in R: q = ma('MULTIPLY', f, float(k)); h = q if h is None else ma('ADD', h, q)
        if h is not None: bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 1.; bp.inputs['Distance'].default_value = 1.; ln(h, bp.inputs['Height']); ln(nr, bp.inputs['Normal']); nr = bp.outputs[0]
        ln(nr, df.inputs['Normal'])
    tx.select = True; N.active = tx; return m
def near(a, m): # an empty dot takes what lies next to it, so nothing dark creeps in from far away
    if min(m.shape) <= 4 or m.shape[0] % 2 or m.shape[1] % 2: return np.where(m[..., None], a, a[m].mean(0) if m.any() else 0)
    q = lambda v: v.reshape(v.shape[0] // 2, 2, v.shape[1] // 2, 2, *v.shape[2:]).sum((1, 3)); n = q(m.astype(np.float32)); lo = near(q(a * m[..., None]) / np.maximum(n, 1)[..., None], n > 0); return np.where(m[..., None], a, lo.repeat(2, 0).repeat(2, 1))
def bake(set_, quick, rays):
    t0 = time.time(); os.makedirs(WORK, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; dev = device(); t, j, raw, pics = read(set_); colour, ca = picture(set_ + '_color', pics['color']); H, W = ca.shape[:2]; q = max(1, W // 512) if quick else 1; H //= q; W //= q; _, la = picture(set_ + '_light', pics['light']); lh, lw = la.shape[0], la.shape[1] // 3; old = np.stack([la[:, lw * k:lw * (k + 1), 0] for k in range(3)], 2)
    print(f'{set_}: {len(j["pieces"])} pieces, {W} x {H}, on {dev}', flush=True); S = (4, 16) if quick else (max(4, rays // 8), rays); mark = hashlib.md5(raw + pics['color'] + json.dumps([j['sun'], S, H, 3]).encode()).hexdigest()[:12]; keep = lambda n: os.path.join(WORK, f'{set_}-{mark}-{n}.npz')
    im = bpy.data.images.new('b', W, H, alpha=True, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; cy = sc.cycles; cy.max_bounces = 3; cy.diffuse_bounces = 2; cy.use_denoising = False; cy.use_adaptive_sampling = False; bk = sc.render.bake; bk.margin = 3; bk.margin_type = 'EXTEND'; bk.use_clear = False; bk.use_selected_to_active = False
    lt = bpy.data.lights.new('sun', 'SUN'); lt.energy = pi; lt.angle = math.radians(3.); lo = bpy.data.objects.new('sun', lt); sc.collection.objects.link(lo); w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; T = w.node_tree; T.nodes.clear(); bg = T.nodes.new('ShaderNodeBackground'); T.links.new(bg.outputs[0], T.nodes.new('ShaderNodeOutputWorld').inputs[0]); bg.inputs[0].default_value = (1, 1, 1, 1)
    gp = bpy.data.meshes.new('table'); gp.from_pydata([(-600, -600, -.02), (600, -600, -.02), (600, 600, -.02), (-600, 600, -.02)], [], [(0, 1, 2, 3)]); go = bpy.data.objects.new('table', gp); sc.collection.objects.link(go); gp.materials.append(material('dark', None, None)) # the table everything stands on throws light back and stops the sky from below
    mats = {}; li = np.zeros((H, W, 3), np.float32); used = np.zeros((H, W), bool)
    for i, (n, e) in enumerate(j['pieces'].items()):
        f = keep(n)
        if not os.path.exists(f):
            t1 = time.time(); a = np.frombuffer(raw, np.uint8, e['nv'] * 20, e['v']).reshape(-1, 20); P = a[:, :6].copy().view('<i2') * (e['ps'] / 32767); D = a[:, 8:11].copy().view('i1') / 127.; A = a[:, 12:16].copy().view('<u2') / 65535.; M = a[:, 16:20].copy().view('<i2') / 256.; tri = lambda k: np.frombuffer(raw, '<u2', e[k][1], e[k][0]).reshape(-1, 3).astype(int) if e.get(k, [0, 0])[1] else np.zeros((0, 3), int); F, K = tri('i'), tri('skirt'); FM = [MATS[min(int(v), 18)] for v in a[F[:, 0], 6]] + ['skirt'] * len(K); F = np.concatenate([F, K])
            me = bpy.data.meshes.new(n); me.from_pydata([B(v) for v in P], [], [tuple(int(v) for v in q) for q in F]); lv = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv)
            for nm, q in (('atlas', A), ('m', M)): me.uv_layers.new(name=nm).data.foreach_set('uv', q[lv].astype(np.float32).ravel())
            me.uv_layers.active = me.uv_layers['atlas']; me.uv_layers['atlas'].active_render = True; slot = {}
            for q in FM:
                if q in slot: continue
                if q not in mats: mats[q] = material(q, None if q == 'skirt' else colour, im)
                slot[q] = len(slot); me.materials.append(mats[q])
            me.polygons.foreach_set('material_index', [slot[q] for q in FM]); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); l = np.linalg.norm(D, axis=1, keepdims=True); me.normals_split_custom_set_from_vertices([B(v) for v in D / np.maximum(l, 1e-6)]); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); R = []
            for q in bpy.context.selected_objects: q.select_set(False)
            o.select_set(True); bpy.context.view_layer.objects.active = o; s = next((q for q, l in OWN.items() if n in l.split()), j['sun'])
            for sg in (1, -1, 0): # the sun, the sun when the piece is turned round, the sky with what the surroundings throw back
                im.pixels.foreach_set(np.zeros(W * H * 4, np.float32)); bg.inputs[1].default_value = 0. if sg else 1.; lo.hide_render = not sg; cy.samples = S[0] if sg else S[1]
                if sg: lo.rotation_euler = Vector(B((s[0] * sg, s[1], s[2] * sg))).to_track_quat('Z', 'Y').to_euler()
                bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT'} if sg else {'DIRECT', 'INDIRECT'}); q = np.empty(W * H * 4, np.float32); im.pixels.foreach_get(q); R.append(q.reshape(H, W, 4))
            m = R[2][..., 3] > 0; y, x = np.where(m); at = np.array([y.min(), y.max() + 1, x.min(), x.max() + 1]); c = np.s_[at[0]:at[1], at[2]:at[3]]; np.savez_compressed(f + '.tmp.npz', at=at, m=m[c], v=np.stack([q[c][..., :3] @ np.array([.3, .6, .1], np.float32) for q in R], 2).astype(np.float16)); os.replace(f + '.tmp.npz', f); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); print(f'  {i + 1} of {len(j["pieces"])}  {n}  {time.time() - t1:.0f} s', flush=True)
        z = np.load(f); at, m = z['at'], z['m']; c = np.s_[at[0]:at[1], at[2]:at[3]]; v = np.clip(z['v'].astype(np.float32), 0, 1)
        # is it the same light, only cleaner? A piece where it comes out unlike the old keeps what it has
        q = np.pad(m, 1); q = q[1:-1, 1:-1] & q[2:, 1:-1] & q[:-2, 1:-1] & q[1:-1, 2:] & q[1:-1, :-2]; q = q if q.any() else m; s_ = np.argwhere(q)[::max(1, int(q.sum()) // 20000)]; o_ = old[((s_[:, 0] + at[0] + .5) * lh / H).astype(int), ((s_[:, 1] + at[2] + .5) * lw / W).astype(int)] ** 2.2; n_ = v[s_[:, 0], s_[:, 1]]; q = o_.max(1) > .002; o_, n_ = o_[q], n_[q]; same = [float(np.corrcoef(o_[:, k], n_[:, k])[0, 1]) if o_[:, k].std() > .01 and n_[:, k].std() > .01 else 1. for k in range(3)]; r = n_[:, 2].mean() / max(o_[:, 2].mean(), .01); ok = same[0] > .45 and same[2] > .1 and .66 < r < 1.5
        if not ok or quick: print(f'  {n}: like the old light {same[0]:.2f} {same[1]:.2f} {same[2]:.2f}, brightness {o_.mean(0).round(2)} now {n_.mean(0).round(2)}' + ('' if ok else ', KEEPS THE OLD LIGHT'), flush=True)
        if not ok: yy, xx = np.meshgrid(np.arange(at[0], at[1]) * lh // H, np.arange(at[2], at[3]) * lw // W, indexing='ij'); v = old[yy, xx] ** 2.2
        li[c][m] = v[m]; used[c] |= m
    li = near(li, used); k = 1 if W <= 1024 and H <= 2048 else 2; li = li.reshape(H // k, k, W // k, k, 3).mean((1, 3)) ** (1 / 2.2); h, w = li.shape[:2] # the tall pieces have few dots to a metre: they get a light picture as fine as the colour
    def save(name, a, **o): q = np.ones(a.shape[:2] + (4,), np.float32); q[..., :3] = a if a.ndim == 3 else a[..., None]; I = bpy.data.images.new(name, a.shape[1], a.shape[0]); I.colorspace_settings.name = 'Non-Color'; I.pixels.foreach_set(q.ravel()); f = os.path.join(WORK, name); I.filepath_raw = f; I.file_format = 'WEBP' if f.endswith('webp') else 'PNG'; I.save(**o); return f
    save(set_ + '_now.png', li); save(set_ + '_before.png', old); f = save(set_ + '_new.webp', np.concatenate([li[..., q] for q in range(3)], 1), quality=88)
    if quick: print(f'{set_}: only looked, {time.time() - t0:.0f} s. Pictures: {set_}_before.png and {set_}_now.png in {WORK}', flush=True); return
    n = "light: 'data:image/webp;base64," + base64.b64encode(open(f, 'rb').read()).decode() + "'"; a = t.index("light: 'data:"); t = t[:a] + n + t[t.index("'", a + 8) + 1:]; open(os.path.join(ART, f'finish-{set_}.js'), 'w', encoding='utf-8', newline='\n').write(t); print(f'{set_}: done in {time.time() - t0:.0f} s, light picture {w} x {h}, {len(n) // 1024} KB', flush=True)
def main():
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []; quick = '--try' in a; rays = SKY
    if '--rays' in a: k = a.index('--rays'); rays = int(a[k + 1]); del a[k:k + 2]
    a = [x for x in a if x[0] != '-'] or ['all']; L = [s for x in a for s in (sum(AREAS.values(), []) if x == 'all' else AREAS.get(x, [x]))]
    if 'city' in L: print('The city stays as it is.'); L.remove('city')
    for s in L: bake(s, quick, rays)
main()
