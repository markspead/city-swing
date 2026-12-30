"""Finds the flat faces on the finished pieces that a sign can be put on: upright, nothing in front, big enough. For every piece a few places, each with its middle, the way to the right, the way up and how much room there is.
   python3 rebuild/tools/signs/spots.py > rebuild/tools/signs/spots.json      (metres of the piece itself)"""
import re, json, base64, struct, sys, os
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); art = os.path.join(here, '../../art/cardboard')
WANT = {'shipt': 'sy_tower_foot sy_tower_mid_a sy_tower_mid_b sy_tower_top sy_beam sy_hull', 'shipwalls': 'sy_side_a sy_side_b', 'peak': 'mt_tower_foot mt_tower_mid_a mt_tower_mid_b mt_vault mt_fin mt_needle_a mt_needle_b mt_overhang', 'ground': 'mt_face_a mt_face_b mt_face_c mt_wall',
  'mesa': 'cy_tower_foot cy_tower_mid_a cy_tower_mid_b cy_tower_top cy_blade cy_bigarch cy_hoodoo_a cy_hoodoo_b', 'canyonwalls': 'cy_side_a cy_side_b cy_side_c cy_side_low cy_nose', 'jungt': 'ju_tree_foot ju_tree_mid_a ju_tree_mid_b ju_hollow ju_root ju_bigtemple ju_hall ju_shard', 'junglewalls': 'ju_side_a ju_side_b',
  'icet': 'ic_tower_foot ic_tower_mid_a ic_tower_mid_b ic_tower_top ic_cubes ic_slabs ic_lump_a ic_lump_b', 'ice': 'ic_pillar ic_column ic_tall ic_twin', 'dunet': 'bd_tower_foot bd_tower_mid_a bd_tower_mid_b bd_tower_top bd_obelisk bd_arch bd_jar', 'duneswalls': 'bd_side_a bd_side_b',
  'seat': 'at_tower_foot at_tower_mid_a at_tower_mid_b at_tower_top at_lean at_lighthouse', 'seawalls': 'at_side_a at_side_b', 'atlantis': 'at_pillar at_house at_temple at_ruin at_wreck', 'steamt': 'sp_tower_foot sp_tower_mid_a sp_tower_mid_b sp_tower_top sp_bay sp_boiler', 'steamwalls': 'sp_side_a sp_side_b'}
CELL, SIZES, out = 0.4, (30, 24, 19, 15, 12, 9.5, 7.5, 6, 4.8, 3.8, 3), {}
def points(T): # the surface as points no further apart than a cell
    P = []
    for a, b, c in T:
        k = max(1, int(np.ceil(max(np.linalg.norm(b - a), np.linalg.norm(c - a), np.linalg.norm(c - b)) / (CELL * 0.9)))); i, j = np.meshgrid(np.arange(k + 1), np.arange(k + 1)); o = i + j <= k; P.append(a + (b - a) * (i[o] / k)[:, None] + (c - a) * (j[o] / k)[:, None])
    return np.concatenate(P)
for area, names in WANT.items():
    s = open(os.path.join(art, f'finish-{area}.js')).read(); j = json.JSONDecoder().raw_decode(s[s.index('json: ') + 6:])[0]; b = base64.b64decode(re.search(r"bin: ?['\"]([^'\"]+)", s).group(1))
    for n in names.split():
        e = j['pieces'][n]; N = e['nv']; raw = np.frombuffer(b, np.uint8, N * 20, e['v']).reshape(N, 20); P = raw[:, :6].copy().view('<i2').astype(float) * e['ps'] / 32767; I = np.frombuffer(b, '<u2', e['i'][1], e['i'][0]).reshape(-1, 3)
        T = P[I]; c = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); A = np.linalg.norm(c, axis=1) / 2; ok = A > 1e-4; T, c, A = T[ok], c[ok], A[ok]; nn = c / (2 * A[:, None])
        S = points(T); done, L = np.zeros(len(T), bool), []
        for k in np.argsort(-A):
            if done[k] or A[k] < 6: continue
            m = nn[k]
            if abs(m[1]) > 0.42: done[k] = True; continue
            d = T[k, 0] @ m; near = (nn @ m > 0.992) & (np.abs((T @ m) - d).max(1) < 0.22) & ~done; done |= near
            if A[near].sum() < 30: continue
            r = np.cross([0, 1, 0], m); r /= np.linalg.norm(r); u = np.cross(m, r); q = T[near]; X, Y = q @ r, q @ u; x0, y0 = X.min(), Y.min(); w, h = int((X.max() - x0) / CELL) + 3, int((Y.max() - y0) / CELL) + 3
            gx, gy = np.meshgrid(np.arange(w) * CELL + x0 - CELL / 2, np.arange(h) * CELL + y0 - CELL / 2)
            def fill(X, Y):
                M = np.zeros((h, w), bool)
                for x, y in zip(X, Y):
                    D = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])
                    if abs(D) < 1e-6: continue
                    a = ((gx - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (gy - y[0])) / D; bb = ((x[1] - x[0]) * (gy - y[0]) - (gx - x[0]) * (y[1] - y[0])) / D; M |= (a >= -.01) & (bb >= -.01) & (a + bb <= 1.01)
                return M
            M = fill(X, Y); H = (T @ m) - d; front = (H.max(1) > 0.25) & (H.min(1) < 9) & ~near
            if front.any(): M &= ~fill(T[front] @ r, T[front] @ u)
            h1 = S @ m - d; sx, sy = np.round((S @ r - gx[0, 0]) / CELL).astype(int), np.round((S @ u - gy[0, 0]) / CELL).astype(int); box = (sx >= 0) & (sy >= 0) & (sx < w) & (sy < h); Z = np.zeros((h, w)); f = box & (h1 > 0.22) & (h1 < 14); M[sy[f], sx[f]] = False; f = box & (np.abs(h1) <= 0.22); np.maximum.at(Z, (sy[f], sx[f]), h1[f])
            for _ in range(2): # the widest free places first, and free means the whole of it
                Q = np.pad(np.cumsum(np.cumsum(M, 0), 1), ((1, 0), (1, 0))); best = None
                for hh in SIZES:
                    for k2 in (0.55, 1, 1.6, 2.4):
                        ch, cw = int(hh / CELL), int(hh * k2 / CELL); area2 = hh * hh * k2
                        if cw < 4 or cw > 44 / CELL or ch >= h or cw >= w or (best and area2 <= best[0]): continue
                        F = Q[ch:, cw:] - Q[:-ch, cw:] - Q[ch:, :-cw] + Q[:-ch, :-cw] == ch * cw
                        if F.any():
                            yy, xx = np.nonzero(F); o = np.argmin(np.abs(xx - w / 2 + cw / 2) + 0.3 * yy); best = (area2, yy[o], xx[o], ch, cw)
                if not best or best[0] < 9: break
                _, y, x, ch, cw = best; mz = Z[y:y + ch, x:x + cw].max(); cx, cy = gx[0, x] + (cw - 1) * CELL / 2, gy[y, 0] + (ch - 1) * CELL / 2; p = r * cx + u * cy + m * (d + mz)
                L.append([*(round(float(t), 2) for t in p), *(round(float(t), 3) for t in r), *(round(float(t), 3) for t in u), round(cw * CELL / 2, 1), round(ch * CELL / 2, 1)]); M &= np.hypot((gx - cx) * 0.6, gy - cy) > ch * CELL * 0.75 + 5
        L.sort(key=lambda q: -q[9] * q[10]); out[n] = L[:10]; print(n, len(L), [(q[9], q[10]) for q in L[:6]], file=sys.stderr)
print(json.dumps(out, separators=(',', ':')))
