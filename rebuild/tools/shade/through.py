# What test players flew right through although it is drawn, and where they were stopped with nothing drawn near them.   python3 tools/shade/through.py <folder>
import sys, json, collections, numpy as np
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
SRC = sys.argv[1]; S = json.load(open(SRC + '/scene.json')); B = open(SRC + '/scene.bin', 'rb').read(); f32 = lambda a: np.frombuffer(B, np.float32, a[1], a[0]); u32 = lambda a: np.frombuffer(B, np.uint32, a[1], a[0])
def world(p):
    m = np.array(p['m']).reshape(4, 4).T; s = S['shapes'][p['s']]; P = f32(s['p']).reshape(-1, 3).astype(float); sc = np.linalg.norm(m[:3, :3], axis=0); sc[sc == 0] = 1e-6; P = P * sc
    if s['o']: P = P + f32(s['o']).reshape(-1, 3)
    return P @ (m[:3, :3] / sc).T + m[:3, 3], u32(s['i']).reshape(-1, 3)
G = [(p, *world(p)) for p in S['pieces'] if p['n'] not in ('wire', 'knot', 'cable', 'stick')]; tri = np.concatenate([v[i] for p, v, i in G]).astype(np.float32); who = np.concatenate([np.full(len(i), k) for k, (p, v, i) in enumerate(G)]); A = rtcs.EmbreeScene(); TriangleMesh(A, tri)
R = json.load(open(SRC + '/paths.json')); C = collections.defaultdict(lambda: [set(), 0, None]); n = 400; a = np.arange(n) * 2.39996; y = 1 - 2 * (np.arange(n) + .5) / n; r = np.sqrt(1 - y * y); D = np.stack([np.cos(a) * r, y, np.sin(a) * r], 1).astype(np.float32); air = collections.defaultdict(list)
for k, q in enumerate(R):
    P = np.array(q['p']) + [0, .5, 0]; d = np.diff(P, axis=0); l = np.linalg.norm(d, axis=1); ok = l > .02; o, d, l = P[:-1][ok], d[ok] / l[ok][:, None], l[ok]; h = A.run(o.astype(np.float32), d.astype(np.float32), output=1); t = (h['geomID'] >= 0) & (h['tfar'] <= l)
    for j in np.where(t)[0]:
        e = np.cross(d[j], [0, 1, 0] if abs(d[j][1]) < .9 else [1, 0, 0]); e /= np.linalg.norm(e); g = np.cross(d[j], e); b = np.array([o[j] - 4 * d[j] + 1.5 * (np.cos(q_) * e + np.sin(q_) * g) for q_ in np.arange(8) * np.pi / 4], np.float32) # a graze of an edge or a bump doesn't count: 1.5 m further to every side it has to be there too
        z = A.run(b, np.broadcast_to(d[j].astype(np.float32), b.shape).copy(), output=1)
        if ((z['geomID'] >= 0) & (z['tfar'] < 9)).sum() < 7: continue
        c = C[(G[who[h['primID'][j]]][0]['n'], who[h['primID'][j]])]; c[0].add(k); c[1] += 1; c[2] = o[j]
    for w, j in q['hits']:
        if w not in ('hit', 'wall'): continue
        p = P[min(j, len(P) - 1)]; h = A.run(np.broadcast_to(p.astype(np.float32), D.shape).copy(), D, output=1); m = np.where(h['geomID'] >= 0, h['tfar'], 999).min()
        if m > 2.5: air[w].append((round(float(m), 1), [round(x) for x in p]))
by = collections.defaultdict(lambda: [0, set(), 0, None])
for (nm, i), c in C.items(): b = by[nm]; b[0] += 1; b[1] |= c[0]; b[2] += c[1]; b[3] = [round(x) for x in c[2]]
print(len(R), 'flights'); print('FLOWN THROUGH, THOUGH DRAWN:'); [print('  %-16s %2d pieces, %2d of the flights, last at %s' % (k, v[0], len(v[1]), v[3])) for k, v in sorted(by.items(), key=lambda q: -len(q[1][1]))]
print('STOPPED BY NOTHING DRAWN:', {w: (len(v), sorted(v, key=lambda q: -q[0])[:6]) for w, v in air.items()})
