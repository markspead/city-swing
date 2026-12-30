"""Adds fall_apron to the waterfall kit: the shallows where a river spreads out before it goes over the edge. Flat, 128 wide at the edge (z 0), 48 wide 70 m before it. Front like the lip: the water runs toward -z.
   python3 rebuild/tools/pieces/apron.py"""
import os, re, json, base64, struct, random
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../art/cardboard/kit-waterfall.js'); t = open(f).read(); j = json.JSONDecoder().raw_decode(t[t.index('meta: ') + 6:])[0]; b = bytearray(base64.b64decode(re.search(r"bin: '([^']+)'", t).group(1)))
R = random.Random(5); n = 16; v, ix, ps = [], [], 70.
for i in range(n):
    h = ((i * 37 + 3) % 97) / 97; u0, u1 = i / n - .5, (i + 1) / n - .5; back = 70 - R.uniform(0, 26) * abs(i - n / 2 + .5) / n * 2 - R.uniform(0, 8); k = lambda z: 128 - 80 * (z / 70) ** 1.3; up = R.uniform(0, .5)
    for a, c in ((0, back * .5), (back * .5, back)):
        o = len(v); v += [(u0 * k(a), up, a, h, .25), (u1 * k(a), up, a, h, .75), (u1 * k(c), up, c, h, .75), (u0 * k(c), up, c, h, .25)]; ix += [o, o + 2, o + 1, o, o + 3, o + 2]
while len(b) % 4: b.append(0)
if 'fall_apron' in j['meshes']: b = b[:j['meshes']['fall_apron']['v']]
V = len(b)
for x, y, z, h, q in v: b += struct.pack('<3hBB3hh3bb4B', *(round(c / ps * 32767) for c in (x, y, z)), 0, 255, 0, 0, 0, 0, 0, 127, 0, 0, round(h * 255), 0, round(q * 255), 255)
I = len(b); b += struct.pack(f'<{len(ix)}H', *ix); j['meshes']['fall_apron'] = dict(v=V, nv=len(v), i=I, ni=len(ix), ps=ps, os=1e-6)
a = t.index('meta: ') + 6; e = a + json.JSONDecoder().raw_decode(t[a:])[1]; t = t[:a] + json.dumps(j, separators=(',', ':')) + t[e:]
t = re.sub(r"bin: '[^']+'", lambda m: "bin: '" + base64.b64encode(bytes(b)).decode() + "'", t); open(f, 'w').write(t); print('fall_apron', len(ix) // 3, 'triangles')
