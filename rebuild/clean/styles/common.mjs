// Small tools the styles share: cut shapes put together into one piece, and the lines every shader uses.
export function tools(THREE) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c), bar = (x, y, z) => new THREE.BoxGeometry(x, y, z), lathe = (p, n = 14) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(q[0], q[1])), n), mx = (p = [0, 0, 0], e = [0, 0, 0], s = [1, 1, 1]) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...e)), V(...s));
  class Cut { constructor() { this.p = []; this.n = []; this.c = []; this.g = []; }
    add(geo, col, m, gloss = 0) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m); const n = g.attributes.normal, p = g.attributes.position; for (let i = 0; i < p.count; i++) { this.p.push(p.getX(i), p.getY(i), p.getZ(i)); this.n.push(n.getX(i), n.getY(i), n.getZ(i)); this.c.push(col.r, col.g, col.b); this.g.push(gloss); } return this; }
    get geo() { const g = new THREE.BufferGeometry(), a = (k, v, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); a('position', this.p, 3); a('normal', this.n, 3); a('color', this.c, 3); a('aG', this.g, 1); return g; } }
  return { THREE, V, C, bar, lathe, mx, Cut };
}
// uniforms every material gets, and what they mean: haze (away from the sun, toward it), where the sun is, and time
export const HEAD = `uniform vec3 uFogA; uniform vec3 uFogB; uniform vec3 uSunW; uniform float uTime; uniform float uDark;
float h21(vec2 p){ p=fract(p*vec2(0.1031,0.11369)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
float ln(float d,float w,float p){ p=max(p,1e-4); return max(0.0,min(w,d+0.5*p)-max(-w,d-0.5*p))/p; } // a line w to each side, seen through a pixel p wide: it fades, it never flickers
float dash(float v,float a,float p){ p=max(p,1e-4); vec2 q=vec2(v-0.5*p,v+0.5*p), i=floor(q)*(1.0-a)+max(vec2(0.0),fract(q)-a); return (i.y-i.x)/p; } // dashes, one for each whole v, the first part a of it empty: the share of the pixel that is painted
vec3 hazed(vec3 c, vec3 w){ vec3 v=w-cameraPosition; float d=length(v), s=pow(max(dot(v/max(d,0.01),normalize(uSunW)),0.0),4.0); return mix(c,mix(uFogA,uFogB,s*(1.0-uDark)),(1.0-exp(-max(0.0,d-45.0)*0.0034))*0.95); }
`;
