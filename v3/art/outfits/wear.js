/* City Swing outfits. One mesh and one draw call per outfit (two with the paper edge), moved by the game's own joints.
   const wardrobe = CitySwingOutfits(THREE, { J, UB, BGL, base: '/outfits/' });
   await wardrobe.wear('cowboy');                 // or wear('cowboy', { hat: '#c9341f' }) ; wear(null) gives the old body back
   wardrobe.frame(dt, { v: P.v, rope: !!P.rope, charge: 0..10, ready: bool });   // every frame, after the pose is set
   scene.add(wardrobe.root) once. */
(function (g) {
  const JN = ['hips', 'torso', 'head', 'armL', 'elbowL', 'armR', 'elbowR', 'legL', 'kneeL', 'legR', 'kneeR'], LIT = ['kneeL', 'kneeR', 'legL', 'legR', 'hips', 'torso', 'armL', 'elbowL', 'armR', 'elbowR', 'head'], NB = 20;
  const VS = `
uniform mat4 uB[${NB}]; uniform vec3 uCol[12]; uniform vec3 uCol2[12]; uniform vec4 uFx; uniform vec4 uFy; uniform float uT; uniform float uGl[12]; uniform float uLit[${NB}]; uniform float uEdge;
attribute vec2 aB; attribute float aW; attribute vec2 aS; attribute vec4 aF; attribute vec2 aUv;
varying vec2 vU; varying vec3 vN; varying vec3 vW; varying vec3 vC; varying vec3 vC2; varying float vG; varying float vL; varying float vS;
void main(){
  vec3 p = position, n = normal; int a = int(aB.x + .5), b = int(aB.y + .5), s = int(aS.x + .5); float ph = aF.w * 6.2832;
  // the lantern coat: opens like a parachute, closes like an umbrella, and lags behind him
  if (aF.y > 0.) { float w = aF.y, r = 1. + uFx.y * w; p.xz *= r; p.y += (uFx.y > 0. ? .30 : .16) * uFx.y * w; p.xz += uFy.xy * w * w; n.y -= uFx.y * w * .5; }
  mat4 M = uB[a] * (1. - aW) + uB[b] * aW; vec4 q = M * vec4(p, 1.); vec3 N = normalize(mat3(M) * n);
  // sticky notes and paper hair: only the top edge holds
  if (aF.x > 0.) { float k = uFx.x * (.35 + .65 * abs(sin(uT * (9. + 5. * aF.w) + ph))) * (.55 + .45 * sin(ph * 3.)); q.xyz += (N * k * .085 + vec3(uFy.z, 0., uFy.w) * uFx.x * .10) * aF.x; N = normalize(N + vec3(0., k * .7, 0.) * aF.x); }
  // hat brim
  if (aF.z > 0.) { vec3 up = normalize(mat3(uB[2]) * vec3(0., 1., 0.)); q.xyz += up * (uFx.z + .012 * sin(uT * 11. + position.x * 7.) * uFx.x) * aF.z * aF.z; }
  vec4 w = vec4(q.xyz, 1.); 
  #ifndef NOBEND
  w.xyz = bendP(w.xyz); N = vec3(bT.y*N.x + bT.x*N.z, N.y, -bT.x*N.x + bT.y*N.z);
  #endif
  #ifdef EDGE
  float d = distance(w.xyz, cameraPosition); w.xyz += N * clamp(d * uEdge, .004, .07) * (1. - .75 * aS.y);
  #endif
  vU = aUv; vN = N; vW = w.xyz; vC = uCol[s]; vC2 = uCol2[s]; vG = s == 9 ? 1. : s == 10 ? 2. : (s == 4 && aF.y > 0.) ? 1.5 - .8 * aF.y : 0.; vL = uLit[a]; vS = uGl[s]; gl_Position = projectionMatrix * viewMatrix * w;
  #ifdef EDGE
  if (aS.y > 1.5) gl_Position = vec4(2., 2., 2., 1.);
  #endif
}`;
  const FS = `
uniform sampler2D uMap; uniform vec3 uSunD; uniform vec3 uSunC; uniform vec3 uSkyC; uniform vec3 uGndC; uniform float uExp; uniform float uGlow; uniform float uSh; uniform float uPh;
varying vec2 vU; varying vec3 vN; varying vec3 vW; varying vec3 vC; varying vec3 vC2; varying float vG; varying float vL; varying float vS;
vec3 film(vec3 x){ x*=uExp; vec3 v=vec3(dot(x,vec3(.59719,.35458,.04823)),dot(x,vec3(.076,.90834,.01566)),dot(x,vec3(.0284,.13383,.83777))); v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081);
  x=clamp(vec3(dot(v,vec3(1.60475,-.53108,-.07367)),dot(v,vec3(-.10208,1.10813,-.00605)),dot(v,vec3(-.00327,-.07276,1.07602))),0.,1.); return mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x)); }
void main(){ if (uPh > 0. && fract((gl_FragCoord.x + gl_FragCoord.y) / uPh) > .42) discard;
  float sh = texture2D(uMap, vec2(vU.x, 1. - vU.y * .5)).r, mk = texture2D(uMap, vec2(vU.x, .5 - vU.y * .5)).r; sh = pow(sh, 2.2) * 2.; mk = pow(mk, 1.6);
  vec3 E = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, E) < 0.) N = -N;
  vec3 alb = mix(vC, vC2, clamp(mk * 1.15, 0., 1.)); float nl = max(0., dot(N, uSunD)), wrap = max(0., dot(N, uSunD) * .7 + .3), fr = 1. - max(0., dot(N, E));
  vec3 c = alb * sh * (uSunC * mix(wrap, nl, .6) * uSh + mix(uGndC, uSkyC, N.y * .5 + .5)); c += alb * uSunC * .16 * fr * fr * fr;
  if (vS > 0.) { vec3 Hh = normalize(E + uSunD); float hp = max(0., dot(N, Hh)); c += (mix(vec3(1.), alb * 1.6, .35) * uSunC * uSh * (pow(hp, 60.) * .55 + pow(hp, 12.) * .10) + uSkyC * fr * fr * .22) * vS; }
  if (vG > .2) { float k = vG > 1.6 ? 3. : vG; c = c * .7 + mix(vC, vec3(1., .70, .34), .45) * vec3(1.7, 1.25, .8) * uGlow * k * (.35 + .65 * sh) * (.65 + .35 * (1. - fr)); }
  c += vec3(1., .48, .04) * vL * (.10 + .9 * pow(fr, 1.6)) * 1.6;
  gl_FragColor = vec4(film(c), 1.);
}`;
  g.CitySwingOutfits = function (THREE, G) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z), root = new THREE.Group(), cache = {}, set0 = {}, lin = h => { const c = new THREE.Color(h); return V(...c.toArray().map(x => x * x * (x * .305306 + .682171) + x * .012523)); };
    const U = { ...(G.UB || {}), uB: { value: Array.from({ length: NB }, () => new THREE.Matrix4()) }, uCol: { value: Array.from({ length: 12 }, () => V(1, 1, 1)) }, uCol2: { value: Array.from({ length: 12 }, () => V(1, 1, 1)) }, uFx: { value: new THREE.Vector4() }, uFy: { value: new THREE.Vector4() }, uT: { value: 0 }, uLit: { value: new Array(NB).fill(0) }, uGl: { value: new Array(12).fill(0) }, uEdge: { value: .0022 }, uPh: { value: 0 }, uMap: { value: null }, uGlow: { value: 1 }, uSh: { value: 1 }, uExp: { value: 1.05 },
      uSunD: { value: V(-.55, .74, -.30).normalize() }, uSunC: { value: V(2.5, 2.05, 1.55) }, uSkyC: { value: V(.62, .74, .86) }, uGndC: { value: V(.46, .36, .28) } };
    const BGL = G.BGL || '', D = BGL ? {} : { NOBEND: 1 };
    const mat = new THREE.ShaderMaterial({ uniforms: U, defines: { ...D }, vertexShader: BGL + VS, fragmentShader: FS, side: THREE.DoubleSide });
    const edge = new THREE.ShaderMaterial({ uniforms: U, defines: { ...D, EDGE: 1 }, vertexShader: BGL + VS, fragmentShader: 'void main(){ gl_FragColor=vec4(1.,.965,.88,1.); }', side: THREE.BackSide });
    const m = new THREE.Mesh(new THREE.BufferGeometry(), mat), e = new THREE.Mesh(m.geometry, edge); m.frustumCulled = e.frustumCulled = false; root.add(e, m); root.visible = false;
    let on = null, token = 0; const inv = {}, M = new THREE.Matrix4(), a = V(), b = V(), c = V(), q = new THREE.Quaternion(), DN = V(0, -1, 0), wv = V(), lv = V(), pv = V(), X1 = V(), X2 = V(), X3 = V(), X4 = V(), X5 = V(), M2 = new THREE.Matrix4(), M3 = new THREE.Matrix4(), q2 = new THREE.Quaternion();
    // small springs, all in the torso's own frame
    const S = { open: [0, 0], x: [0, 0], z: [0, 0], brim: [0, 0], glow: 1, flap: 0 }, spr = (s, to, k, d, h) => { s[1] += ((to - s[0]) * k - s[1] * d) * h; s[0] += s[1] * h; };
    const tail = Array.from({ length: 5 }, () => ({ p: V(), o: V() })); let rs = [], tailOn = false, wasRope = false, acc = 0;
    async function load(id) { if (cache[id]) return cache[id]; const f = await G.get(id), base = '';
      const info = f ? f.info : await (await fetch(base + id + '.json')).json(), buf = f ? f.bin : await (await fetch(base + id + '.bin')).arrayBuffer(); const geo = new THREE.BufferGeometry(), st = info.stride, n = info.nv, ib = (A, c, o, nrm) => new THREE.InterleavedBufferAttribute(A, c, o, nrm);
      const i16 = new THREE.InterleavedBuffer(new Int16Array(buf, 0, n * st / 2), st / 2), u8 = new THREE.InterleavedBuffer(new Uint8Array(buf, 0, n * st), st), i8 = new THREE.InterleavedBuffer(new Int8Array(buf, 0, n * st), st), u16 = new THREE.InterleavedBuffer(new Uint16Array(buf, 0, n * st / 2), st / 2);
      const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = i16.array[i * st / 2 + k] / 32767 * info.ps; geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aB', ib(u8, 2, 6, false)); geo.setAttribute('aW', ib(u8, 1, 8, true)); geo.setAttribute('aS', ib(u8, 2, 9, false)); geo.setAttribute('aF', ib(u8, 4, 12, true)); geo.setAttribute('normal', ib(i8, 3, 16, true)); geo.setAttribute('aUv', ib(u16, 2, 10, true)); geo.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(n * st, n * st + info.ni * 2)), 1));
      const t = f.tex || await new Promise((r, x) => new THREE.TextureLoader().load(f ? f.map : base + id + '.webp', r, undefined, x)); t.flipY = !f.tex; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return cache[id] = { info, geo, map: t }; }
    const api = { root, uniforms: U, list: () => [...Object.keys(WEAR), ...MORE], WEAR,
      async wear(id, colors) { const my = ++token; if (!id) { if (on) api.off(); return null; } const o = await load(id); if (my !== token) return null; if (on && on.info.id !== id) api.off();
        if (!on) { // his own build: joint distances come from the outfit, turning stays the game's
          for (const n of JN) set0[n] = G.J[n].position.clone(); const p = n => a.set(...o.info.bind[n].slice(12, 15)).clone(), len = o.info.len, d = (n, base) => { const x = p(n).sub(p(base)); G.J[n].position.copy(x); }; d('torso', 'hips'); d('head', 'torso'); d('armL', 'torso'); d('armR', 'torso'); d('legL', 'hips'); d('legR', 'hips'); G.J.elbowL.position.set(0, -len.ua, 0); G.J.elbowR.position.set(0, -len.ua, 0); G.J.kneeL.position.set(0, -len.th, 0); G.J.kneeR.position.set(0, -len.th, 0); }
        on = o; m.geometry = e.geometry = o.geo; U.uMap.value = o.map; JN.forEach(n => { inv[n] = new THREE.Matrix4().fromArray(o.info.bind[n]).invert(); }); tailOn = false; rs = (o.info.rig || []).map(() => ({ a: [0, 0], b: [0, 0], p: V(), first: true })); api.paint(colors); root.visible = true; return o.info; },
      paint(colors) { if (!on) return; const w = WEAR[on.info.id] || on.info.wear || {}, col = { ...(on.info.wear ? 0 : on.info.colors), wood: '#f3d6a2', flame: '#ffc06a', metal: '#d8a441', edge: '#fffaf0', lamp: '#ffd9a0', ...(on.info.wear ? on.info.colors : 0), ...w.colors, ...colors }; on.info.slots.forEach((s, i) => { U.uCol.value[i].copy(lin(col[s] || '#c9a06a')); U.uCol2.value[i].copy(lin(col[s + '2'] || (w.thread || {})[s] || col.thread || '#f6e8c8')); U.uGl.value[i] = (w.gloss || {})[s] || 0; }); },
      off() { if (!on) return; for (const n of JN) G.J[n].position.copy(set0[n]); on = null; root.visible = false; }, get on() { return on && on.info.id; },
      frame(dt, s) { if (!on) return; const h = Math.min(dt, 1 / 30), v = s.v, sp = v.length(); G.J.hips.updateWorldMatrix(true, true); JN.forEach((n, i) => { U.uB.value[i].multiplyMatrices(G.J[n].matrixWorld, inv[n]); }); U.uT.value += dt;
        LIT.forEach((n, i) => { U.uLit.value[JN.indexOf(n)] = s.ready ? .7 + .2 * Math.sin(U.uT.value * 9) : i < (s.charge || 0) ? .45 : 0; });
        const T = U.uB.value[1]; q.setFromRotationMatrix(M.extractRotation(T)).invert(); lv.copy(v).applyQuaternion(q); const grabbed = s.rope && !wasRope, let_ = !s.rope && wasRope; wasRope = !!s.rope;
        S.flap += (Math.min(1, .12 + sp / 42) - S.flap) * Math.min(1, dt * 6);
        // coat: air from below opens it, air from above shuts it; a grab snaps it shut, letting go blows it open
        if (grabbed) S.open[1] -= 7; if (let_) S.open[1] += 6; const fall = Math.max(-1, Math.min(1, -lv.y / 22)); spr(S.open, fall > 0 ? fall * .62 : fall * .34, 95, 9, h); S.open[0] = Math.max(-.42, Math.min(.85, S.open[0]));
        const cl = x => Math.max(-.30, Math.min(.30, x)); spr(S.x, cl(-lv.x * .011), 80, 8, h); spr(S.z, cl(-lv.z * .008), 80, 8, h); if (grabbed) S.brim[1] -= 2.2; if (let_) S.brim[1] += 1.4; spr(S.brim, Math.max(-.09, Math.min(.11, -v.y * .0042)), 130, 9, h);
        U.uFx.value.set(S.flap, S.open[0], S.brim[0], 0); wv.copy(v).multiplyScalar(-1 / Math.max(12, sp)); U.uFy.value.set(S.x[0], S.z[0], wv.x, wv.z); U.uGlow.value = 1 + .45 * Math.max(0, S.open[0]) + .05 * Math.sin(U.uT.value * 13) + .04 * Math.sin(U.uT.value * 7.3);
        // flippers, tent and reel: each hangs off one joint and turns about its own hinge
        (on.info.rig || []).forEach((r, i) => { const st = rs[i], P = U.uB.value[r.parent], ax = X1.set(...r.axis), p0 = X2.set(...r.pivots[0]);
          const turn = (out, par, p, an) => { M.makeRotationAxis(ax, an); M2.makeTranslation(p[0], p[1], p[2]).multiply(M).multiply(M3.makeTranslation(-p[0], -p[1], -p[2])); out.multiplyMatrices(par, M2); };
          if (r.type === 'fin') { // water-stiff blades: the air bends them back, the leg whips them, and he kicks when nothing holds him
            X3.copy(p0).applyMatrix4(P); if (st.first) { st.p.copy(X3); st.first = false; } X4.copy(X3).sub(st.p).divideScalar(Math.max(h, 1e-3)); st.p.copy(X3); if (X4.length() > 90) X4.copy(v); X4.lerp(v, .35);
            q2.setFromRotationMatrix(M.extractRotation(P)).invert(); X4.applyQuaternion(q2); X5.set(...r.pivots[1]).sub(p0).normalize(); X3.crossVectors(ax, X5); X4.multiplyScalar(-.012); X2.set(0, -1, 0).applyQuaternion(q2).add(X4); const push = Math.max(-1.15, Math.min(1.15, Math.atan2(X2.dot(X3), X2.dot(X5)))) * .8, K = r.k || {}, kick = Math.sin(U.uT.value * (K.w || 11) + r.ph) * (s.rope ? .5 : 1) * (K.kick || .46);
            spr(st.a, push + kick, 170, 13, h); spr(st.b, st.a[0] * .9 + push * .12 + st.a[1] * -.035, 90, 9, h); turn(U.uB.value[r.bones[0]], P, r.pivots[0], st.a[0]); turn(U.uB.value[r.bones[1]], U.uB.value[r.bones[0]], r.pivots[1], Math.max(-1, Math.min(1, st.b[0]))); }
          else if (r.type === 'wing') { // folded on the rope, sprung open in a fall: tent, box lid, skis
            const K = r.k || {}; if (st.first) { st.a[0] = .3; st.first = false; } if (grabbed) st.a[1] -= 5; if (let_) st.a[1] += 6; spr(st.a, s.rope ? .10 : Math.max(.30, Math.min(1, .62 - v.y / 26)), 85, 8.5, h); st.a[0] = Math.max(0, Math.min(1.12, st.a[0])); turn(U.uB.value[r.bones[0]], P, r.pivots[0], -(1 - st.a[0]) * (K.amt || 1.32) * r.sign + (K.off || 0) * r.sign + Math.sin(U.uT.value * 17 + r.sign) * .035 * S.flap); }
          else if (r.type === 'swing') { // hangs from one point and rocks: a grab throws it one way, letting go the other
            const K = r.k || {}; if (grabbed) st.a[1] += (K.kick || 7); if (let_) st.a[1] -= (K.kick || 7); const dx = v.x - (st.vx || 0); st.vx = v.x; st.a[1] += Math.max(-1.5, Math.min(1.5, dx * .5)); spr(st.a, Math.max(-.7, Math.min(.7, v.x * .03)), K.k || 34, K.d || 2.6, h); turn(U.uB.value[r.bones[0]], P, r.pivots[0], st.a[0] + (K.off || 0)); }
          else if (r.type === 'flap') { // slow wide wings, the tips follow late
            const K = r.k || {}, w = U.uT.value * (K.w || 5.2) * (s.rope ? .6 : 1), up = Math.max(-.35, Math.min(.75, -v.y * .022)); spr(st.a, up + Math.sin(w) * (s.rope ? .16 : .34), 90, 10, h); spr(st.b, up * .8 + Math.sin(w - 1.1) * (s.rope ? .2 : .42), 70, 9, h); turn(U.uB.value[r.bones[0]], P, r.pivots[0], st.a[0] * r.sign); turn(U.uB.value[r.bones[1]], U.uB.value[r.bones[0]], r.pivots[1], st.b[0] * r.sign); }
          else if (r.type === 'fan') { const K = r.k; if (st.first) { st.a[0] = .4; st.first = false; } if (grabbed) st.a[1] -= 6; if (let_) st.a[1] += 7; spr(st.a, s.rope ? .16 : Math.max(.45, Math.min(1, .7 - v.y / 30)), 95, 9, h); st.a[0] = Math.max(.04, Math.min(1.1, st.a[0])); r.bones.forEach((b, j) => turn(U.uB.value[b], P, r.pivots[0], K.m[j] * st.a[0])); }
          else if (r.type === 'float') { // tied on, light, always wants up
            const K = r.k, sc = Math.hypot(P.elements[0], P.elements[1], P.elements[2]); X3.copy(p0).applyMatrix4(P); if (st.first) { st.p.set(0, K.h, 0); st.v = V(); st.w = v.clone(); st.first = false; } X4.copy(v).sub(st.w); st.w.copy(v); st.p.addScaledVector(X4, -.02); X4.set(Math.sin(U.uT.value * 2.1) * .06, K.h, 0).addScaledVector(v, -Math.min(.016, .5 / Math.max(1, sp))); X4.sub(st.p).multiplyScalar(46); st.v.addScaledVector(X4, h).multiplyScalar(Math.max(0, 1 - 5 * h)); st.p.addScaledVector(st.v, h); const l = st.p.length(), mx = K.h * 1.12; if (l > mx) st.p.multiplyScalar(mx / l);
            X4.copy(st.p).multiplyScalar(sc).add(X3); q2.setFromAxisAngle(X5.set(0, 0, 1), Math.max(-.5, Math.min(.5, -st.v.x * .12))); U.uB.value[r.bones[0]].compose(X4, q2, X5.set(sc, sc, sc)).multiply(M3.makeTranslation(-r.pivots[1][0], -r.pivots[1][1], -r.pivots[1][2])); }
          else if (r.type === 'drift') { // nothing holds the stones together but habit: they spread in a fall and clack shut on a grab
            if (grabbed) st.a[1] -= 6; if (let_) st.a[1] += 3; spr(st.a, s.rope ? .02 : Math.max(.08, Math.min(.42, .16 - v.y * .012)), 90, 8, h); st.a[0] = Math.max(0, Math.min(.5, st.a[0])); X3.set(...r.pivots[1]).applyMatrix4(U.uB.value[1]); r.bones.forEach((b, j) => { if (b === 1) return; if (b > 10) U.uB.value[b].copy(U.uB.value[1]); X4.set(...r.pivots[j]).applyMatrix4(U.uB.value[b]).sub(X3).multiplyScalar(st.a[0]); const e = U.uB.value[b].elements; e[12] += X4.x; e[13] += X4.y; e[14] += X4.z; }); }
          else { const K = r.k || {}; if (let_) st.a[1] += 9; st.a[1] += (Math.min(K.max || 13, (K.base ?? 2) + sp * (K.rate || .22)) - st.a[1]) * Math.min(1, dt * 3); st.a[0] = (st.a[0] + st.a[1] * dt) % 6.2832; turn(U.uB.value[r.bones[0]], P, r.pivots[0], st.a[0]); } });
        // bandana or loose thread: four links behind the knot
        const TL = on.info.tail || {}, k = on.info.knot, LK = on.info.link || .135, big = LK / .135; if (k) { a.set(...k).applyMatrix4(T); if (!tailOn || a.distanceTo(tail[0].p) > 6 * big) { tail.forEach((t, i) => { t.p.copy(a); t.p.z -= i * LK; t.o.copy(t.p); }); tailOn = true; pv.copy(a); }
          const sc = a.set(1, 0, 0).transformDirection(T) && Math.hypot(T.elements[0], T.elements[1], T.elements[2]), L = LK * sc; a.set(...k).applyMatrix4(T); const mv = b.copy(a).sub(tail[0].p).clone(); tail[0].p.copy(a);
          for (let i = 1; i < 5; i++) { const t = tail[i]; t.p.add(mv); t.o.add(mv); c.copy(t.p).sub(t.o).multiplyScalar(.86); t.o.copy(t.p); const fl = Math.sin(U.uT.value * 15 - i * 1.5) * .9 * Math.min(1, sp / 25); t.p.add(c); t.p.addScaledVector(v, -h * h * 9 * (sp > 1 ? 1 : 0) * (TL.d || (big > 1.5 ? .9 : 1))); t.p.y += h * h * (big > 1.5 ? (TL.g || -330) + fl * (TL.fy || 240) : -14 + fl * 91); t.p.x += h * h * Math.cos(U.uT.value * (big > 1.5 ? 7 : 12) - i * 1.3) * (TL.fx || (big > 1.5 ? 300 : 60)) * Math.min(1, sp / 25); }
          for (let r = 0; r < 3; r++) for (let i = 1; i < 5; i++) { c.copy(tail[i].p).sub(tail[i - 1].p); const l = c.length() || 1e-4; tail[i].p.copy(tail[i - 1].p).addScaledVector(c, L / l); }
          for (let i = 0; i < 4; i++) { c.copy(tail[i + 1].p).sub(tail[i].p).normalize(); const R = U.uB.value[11 + i], up = b.set(0, 1, 0); up.addScaledVector(c, -up.dot(c)).normalize(); const sd = a.crossVectors(up, c.clone().negate()).clone(); // cloth lies along -c in the bind pose +Z is ahead, so it streams to -Z
            R.makeBasis(sd.multiplyScalar(sc), up.clone().multiplyScalar(sc), c.clone().multiplyScalar(-sc)); R.setPosition(tail[i].p); M.makeTranslation(-k[0], -k[1], -(k[2] - i * LK)); R.multiply(M); } } } };
    return api; };
  const MORE = ['runner', 'worker', 'golem', 'astro', 'courier', 'skater', 'skier', 'ranger', 'welder', 'wanderer', 'guardian', 'pilot', 'ocean', 'knight', 'dev', 'neon']; // their names and colours sit in their own json
  // default colours. Every slot can be changed: hat, top, bottoms, shoes, move
  const WEAR = g.CitySwingOutfits.WEAR = {
    original: { name: 'Original', colors: { hat: '#23243a', top: '#c6f21a', bottoms: '#ff3d8f', shoes: '#ff7a1f', move: '#c6f21a' } },
    cowboy: { name: 'Cowboy', colors: { hat: '#fff4dc', top: '#1f6f86', bottoms: '#33507c', shoes: '#33231c', move: '#ffc62e' }, thread: { hat: '#1f6f86', bottoms: '#e09a45' } },
    lamplighter: { name: 'Lamplighter', colors: { hat: '#23222b', top: '#2b3f9c', bottoms: '#e0bd86', shoes: '#e0a32c', move: '#ffb347' } },
    diver: { name: 'Diver', colors: { hat: '#e8b23a', top: '#1b6a8c', bottoms: '#17405c', shoes: '#f4ecd8', move: '#ff8a1f', edge: '#f7efe0' }, thread: { edge: '#ff8a1f' }, gloss: { hat: 1, top: .7, bottoms: .7, edge: .15 } },
    climber: { name: 'Mountain climber', colors: { hat: '#f08a24', top: '#2456a6', bottoms: '#6a4a30', shoes: '#3b2a22', move: '#ffd21f', edge: '#fff8ea' }, thread: { move: '#ff7a1a', edge: '#fffaf0' } },
    caver: { name: 'Cave explorer', colors: { hat: '#b9783e', top: '#e0a03a', bottoms: '#3c4358', shoes: '#d3a468', move: '#12d6c4', edge: '#fff6df', metal: '#5b3a24' }, thread: { move: '#fff6df', wood: '#5b3a24' }, gloss: { hat: .25 } } };
})(typeof window !== 'undefined' ? window : globalThis);
