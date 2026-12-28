// The finish: one gate for every area and every style, black and white checks on two tall posts and a banner, right on the line he has to cross. Nothing else in the game looks like it.
// It stands in the world like any other thing: what is in front of it hides it, the air takes it as far off as everything else, and it is the same size from anywhere.
export const GATE = { wide: 78, high: 58, post: 6, banner: 15, check: 5 };
export function createGate(THREE) {
  const root = new THREE.Group(), D = new Uint8Array(16), G = GATE; for (let i = 0; i < 4; i++) { const v = (i % 2) ^ (i >> 1) ? 255 : 14; D.set([v, v, v, 255], i * 4); } const tex = new THREE.DataTexture(D, 2, 2); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true;
  const box = (w, h, d, x, y) => { const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, k = 0.5 / G.check; for (let i = 0; i < u.count; i++) { const a = Math.abs(n.getX(i)) > 0.5 ? p.getZ(i) : p.getX(i), b = Math.abs(n.getY(i)) > 0.5 ? p.getZ(i) : p.getY(i); u.setXY(i, (a + w / 2) * k, (b + h / 2) * k); } g.translate(x, y, 0); return g; };
  const parts = [box(G.post, G.high + 6, G.post, -G.wide / 2, G.high / 2 - 3), box(G.post, G.high + 6, G.post, G.wide / 2, G.high / 2 - 3), box(G.wide + G.post, G.banner, 3, 0, G.high - G.banner / 2)], plain = new THREE.MeshBasicMaterial({ map: tex });
  const g = parts[0].index ? parts.map(q => q.toNonIndexed()) : parts, one = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['uv', 2]]) { const A = g.map(q => q.attributes[k].array), all = new Float32Array(A.reduce((a, b) => a + b.length, 0)); let at = 0; for (const a of A) { all.set(a, at); at += a.length; } one.setAttribute(k, new THREE.BufferAttribute(all, n)); }
  const mesh = new THREE.Mesh(one, plain); mesh.frustumCulled = false; root.add(mesh); root.visible = false; let of = null;
  // look: the finished art, once it is here, gives it the light and the haze of the place
  return { root, set(x, y, z, turn, look) { root.position.set(x, y, z); root.rotation.y = turn; const L = look && look.gate ? look : null; if (L !== of) { of = L; mesh.material = L ? L.gate(tex) : plain; } } };
}
