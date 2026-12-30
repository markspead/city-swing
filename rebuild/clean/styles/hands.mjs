// The hands he sees in first person. The outfits' own are made to be seen from 8 m behind; up close they look like mittens. So these take their place, in the outfit's color, in the outfit's own light: closed round the rope, or open.
import { file, bytes } from './load.mjs';
const GRIP = new Set(['swing', 'slide', 'sling', 'rail', 'roll', 'flip', 'run', 'jog']), BONE = { L: 4, R: 6 };
export const createHands = async (THREE, fits) => { // fits: the wardrobe that wears the outfit
  const f = await file('outfits/hands'), root = new THREE.Group(), [edge0, main0] = fits.root.children, uB = Array.from({ length: 20 }, () => new THREE.Matrix4()), down = new THREE.Matrix4(), H = { root };
  // the outfit's shader reads light and pattern off a picture; here the picture is a ramp from dark folds to full light
  const N = 64, px = new Uint8Array(N * 2 * 4), map = new THREE.DataTexture(px, N, 2); map.minFilter = map.magFilter = THREE.LinearFilter;
  const U = { ...fits.uniforms, uB: { value: uB }, uMap: { value: map } }, own = m => { const c = m.clone(); c.uniforms = U; return c; }, main = own(main0.material), edge = own(edge0.material);
  function shape(d, bone, flip) { const v = new Int16Array(bytes(d.v)), i = new Uint16Array(bytes(d.i)), n = d.nv, g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), Q = new Float32Array(n * 3), B = new Float32Array(n * 2), T = new Float32Array(n * 2), S = new Float32Array(n * 2), m = flip ? -1 : 1;
    for (let k = 0; k < n; k++) { const o = k * 7; for (let j = 0; j < 3; j++) { const s = j ? 1 : m; P[k * 3 + j] = v[o + j] / 32767 * 0.25 * s; Q[k * 3 + j] = v[o + 3 + j] / 32767 * s; } B[k * 2] = B[k * 2 + 1] = bone; T[k * 2] = (0.5 + v[o + 6] / 32767 * (N - 1)) / N; T[k * 2 + 1] = 0.5; }
    if (flip) for (let k = 0; k < i.length; k += 3) { const a = i[k]; i[k] = i[k + 1]; i[k + 1] = a; }
    for (const [k, a, w] of [['position', P, 3], ['normal', Q, 3], ['aB', B, 2], ['aUv', T, 2], ['aS', S, 2], ['aW', new Float32Array(n), 1], ['aF', new Float32Array(n * 4), 4]]) g.setAttribute(k, new THREE.BufferAttribute(a, w)); g.setIndex(new THREE.BufferAttribute(i, 1)); return g; }
  const G = {}, M = {}; for (const [k, b] of Object.entries(BONE)) { G[k] = { open: shape(f.open, b, k === 'L'), grip: shape(f.grip, b, k === 'L') }; M[k] = [new THREE.Mesh(G[k].open, edge), new THREE.Mesh(G[k].open, main)]; for (const m of M[k]) { m.frustumCulled = false; root.add(m); } }
  let id = null, tint = null, bare = null; const cut = new Map();
  // the outfit without its own hands: every face of their color past the wrist is left out
  function without(info, geo) { let c = cut.get(info.id); if (c) return c; const full = geo.index, P = geo.attributes.position, B = geo.attributes.aB, S = geo.attributes.aS, V = new THREE.Vector3(), far = new Uint8Array(P.count), inv = {}; for (const [k, b] of [['elbowL', 4], ['elbowR', 6]]) inv[b] = new THREE.Matrix4().fromArray(info.bind[k]).invert(); for (let i = 0; i < P.count; i++) { const m = S.getX(i) === f.tint[info.id][0] && inv[B.getX(i)]; const y = m ? -V.fromBufferAttribute(P, i).applyMatrix4(m).y - info.len.fa : -1; far[i] = y > 0.012 ? 3 : y > -0.022 ? 1 : 0; } const list = []; for (let i = 0; i < full.count; i += 3) { const a = full.getX(i), b = full.getX(i + 1), d = full.getX(i + 2); if (far[a] + far[b] + far[d] < 3) list.push(a, b, d); } cut.set(info.id, c = { full, less: new THREE.BufferAttribute(new Uint16Array(list), 1), geo }); return c; }
  // info: the outfit he wears. arms: null when he is seen from outside
  H.frame = (info, arms, name, rope) => {
    const t = info && f.tint[info.id]; root.visible = !!(arms && t); if (bare && (!root.visible || bare.id !== info.id)) { bare.c.geo.setIndex(bare.c.full); bare = null; } if (!root.visible) return;
    if (!bare) { const c = without(info, main0.geometry); c.geo.setIndex(c.less); bare = { id: info.id, c }; }
    if (id !== info.id) { id = info.id; for (const k of 'LR') for (const s of ['open', 'grip']) { const a = G[k][s].attributes.aS; for (let i = 0; i < a.count; i++) a.setX(i, t[0]); a.needsUpdate = true; } for (let i = 0; i < N; i++) { const l = Math.round(255 * t[1] * (0.5 + 0.55 * i / (N - 1))); for (const [r, v] of [[1, l], [0, Math.round(255 * t[2])]]) { const o = (r * N + i) * 4; px[o] = px[o + 1] = px[o + 2] = v; px[o + 3] = 255; } } map.needsUpdate = true; }
    down.makeTranslation(0, -info.len.fa, 0); for (const k of 'LR') { uB[BONE[k]].multiplyMatrices(arms['e' + k], down); const s = k === 'R' && rope || GRIP.has(name) && (k === 'R' || name !== 'swing' && name !== 'slide') ? 'grip' : 'open'; for (const m of M[k]) m.geometry = G[k][s]; }
  };
  return H;
};
