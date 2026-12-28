// What the four painted styles share: the forms of every kind of thing (layers of rock, bricks, ribs, bark, plates, windows), a noise picture, gears and the runner. A style only says what it is made of.
import { GRAIN, kit } from './cardboard-art.mjs';
let parts = null, tex = null;
export function noise(THREE) { if (tex) return tex; tex = new THREE.Texture(); const i = new Image(); i.onload = () => { tex.needsUpdate = true; }; i.src = GRAIN; tex.image = i; tex.flipY = false; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4; return tex; }
export const runner = (J, { THREE, piece, heroM }) => { parts ||= kit(THREE); for (const j of ['hips', 'torso', 'head', 'armL', 'armR', 'elbowL', 'elbowR', 'legL', 'legR', 'kneeL', 'kneeR']) { const m = new THREE.Mesh(parts['j_' + j], piece({ self: true, near: true })); m.frustumCulled = false; J[j].add(m); heroM.push(m); } };
export function gear(T, rim, hub, n = 12) { const { THREE, Cut, C, bar, mx } = T, a = new Cut(), b = C(rim), d = C(hub), flat = mx([0, 0, 0], [Math.PI / 2, 0, 0]); a.add(new THREE.CylinderGeometry(0.84, 0.84, 0.16, 24), b, flat); a.add(new THREE.CylinderGeometry(0.24, 0.24, 0.26, 12), d, flat); a.add(new THREE.TorusGeometry(0.58, 0.05, 6, 24), d, mx([0, 0, 0.08])); for (let i = 0; i < n; i++) { const w = i / n * Math.PI * 2; a.add(bar(0.2, 0.2, 0.16), b, mx([Math.cos(w) * 0.92, Math.sin(w) * 0.92, 0], [0, 0, w])); } return a.geo; }
export function hoop(T, a, b, n = 16) { const { Cut, C, bar, mx } = T, g = new Cut(); for (let i = 0; i < n; i++) { const w = i / n * Math.PI * 2; g.add(bar(72 / n, 0.9, 0.5), C(i % 2 ? a : b), mx([Math.cos(w) * 12, Math.sin(w) * 12, 0], [0, 0, w + Math.PI / 2])); } return g.geo; }
export const NOISE = `uniform sampler2D uG;
float nz(vec2 p){ return texture2D(uG,p).r-0.5; }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*0.5+vn(p*2.1+7.0)*0.27+vn(p*4.3+3.0)*0.15+vn(p*8.7)*0.08; }
`;
// forms: x how deep a groove is here, y how light or dark this one stone or plate is (-0.5 to 0.5), z what stands out or is inlaid. rooms: x is a window, y how far in you look, z which room it is
export const FORMS = `float bx(vec2 p, vec2 h){ vec2 d=abs(p)-h; return max(d.x,d.y); }
vec3 forms(vec2 uv, vec2 wh, float side, float kind, float seed, float px){ vec3 f=vec3(0.0); float fade=1.0-clamp(px*0.8,0.0,1.0);
  if(kind>4.5&&kind<5.5){ if(side>0.5){ float t=uv.y+sin(uv.x*0.11+seed*30.0)*1.6+sin(uv.x*0.37+seed*9.0)*0.5, b=mod(t,7.0); f=vec3(ln(b-0.4,0.3,px),h21(vec2(floor(t/7.0),seed*13.0))-0.5,ln(b-1.0,0.2,px)); } }
  else if(kind>5.5&&kind<7.5||kind>9.5&&kind<10.5){ float t=min(wh.x,wh.y); if(t<3.4&&side>0.5){ vec2 q=wh.x<wh.y?uv.yx:uv; float w=abs(q.y-t*0.5-sin(q.x*6.2832/(t*0.9))*t*0.30); f.x=(1.0-max(1.0-smoothstep(t*0.10,t*0.16+px,w),step(t*0.38,abs(q.y-t*0.5))))*(1.0-clamp(px/t*2.0-0.2,0.0,0.6)); } }
  else if(kind>11.5&&kind<12.5){ if(side>0.5){ float w=abs(fract(uv.x*0.55)-0.5)*2.0; f.x=max(mix(0.6*smoothstep(0.35,0.65,w),0.3,clamp(px*0.9,0.0,1.0)),ln(mod(uv.y,9.0)-0.15,0.18,px)); f.z=max(ln(uv.x-0.7,0.35,px),ln(wh.x-uv.x-0.7,0.35,px)); } }
  else if(kind>12.5&&kind<13.5){ if(side>0.5){ f.x=ln(mod(uv.y,3.0)-0.1,0.12,px)*0.7; vec2 q=vec2(mod(uv.x,11.0)-5.5,uv.y-wh.y+8.0); f.z=max(ln(uv.y-wh.y+3.2,0.6,px),1.0-smoothstep(-px,px,abs(length(q)-0.95)-0.22)); f.x=max(f.x,1.0-smoothstep(-px,px,length(q)-0.75)); } }
  else if(kind>13.5&&kind<14.5){ float id=floor(uv.y/5.0), x=uv.x+mod(id,2.0)*4.0; if(side>0.5){ f.x=max(ln(mod(uv.y,5.0)-0.15,0.16,px),ln(mod(x,8.0)-0.15,0.16,px)); f.y=h21(vec2(id,floor(x/8.0)+seed*9.0))-0.5; if(wh.x>9.0&&h21(vec2(seed,6.1))>0.4){ vec2 q=vec2(abs(mod(uv.x,16.0)-8.0),mod(uv.y,25.0)-12.5); float d=min(abs(bx(q,vec2(4.2,4.2))+0.5)-0.45,abs(bx(q,vec2(1.6,1.6))+0.3)-0.4); f.z=1.0-smoothstep(-px,px,d); } } }
  else if(kind>14.5&&kind<15.5){ float a=uv.x*0.8+uv.y*0.45+sin(uv.y*0.21+seed*9.0)*3.0, b=uv.x*0.5-uv.y*0.7+seed*20.0; f.z=(ln(mod(a,13.0)-6.5,0.16,px)+ln(mod(b,17.0)-8.0,0.12,px))*0.6; f.y=(h21(floor(vec2(a/13.0,b/17.0)))-0.5)*0.8; }
  else if(kind>15.5&&kind<16.5){ if(side>0.5){ float w=abs(fract(uv.x*0.45+sin(uv.y*0.25+seed*7.0)*0.18)-0.5); f.x=(1.0-smoothstep(0.05,0.18,w))*fade*0.8; } }
  else if(kind>16.5&&kind<17.5){ vec2 q=uv/3.4; float iy=floor(q.y), o=mod(iy,2.0)*0.5; vec2 p=vec2(fract(q.x+o)-0.5,fract(q.y)-0.5); f.x=smoothstep(-0.10,0.02,length(p*vec2(1.0,1.3))-0.46)*fade; f.y=h21(vec2(floor(q.x+o),iy)+seed*50.0)-0.5; }
  else if(kind>17.5&&kind<18.5){ float m=min(min(uv.x,wh.x-uv.x),min(uv.y,wh.y-uv.y)); vec2 q=vec2(mod(uv.x,3.0)-1.5,mod(uv.y,3.0)-1.5); f.x=max(ln(mod(uv.y,15.0)-7.5,0.14,px),ln(mod(uv.x,18.0)-9.0,0.14,px)); f.z=max(ln(m-0.9,0.4,px),(1.0-smoothstep(-px,px,length(q)-0.24))*step(m,2.6)*fade); f.y=(h21(floor(uv/vec2(18.0,15.0)+0.5)+seed*7.0)-0.5)*0.6; }
  else if(kind>18.5&&kind<19.5){ vec2 q=uv/2.6, id=floor(q); float d=length(fract(q)-0.5-0.22*(vec2(h21(id+seed),h21(id+7.0+seed))-0.5))-0.26*h21(id+3.0); f.z=(1.0-smoothstep(-0.08,0.08,d))*fade; f.y=(h21(id*1.3+seed)-0.5)*0.4*fade; }
  else if(kind>19.5&&kind<20.5) f.x=ln(mod(uv.y+sin(uv.x*0.6)*0.6,6.0)-3.0,0.2,px)*0.5;
  return f; }
float gaps(vec2 p, vec2 wh, float k, float seed, out vec2 id){ id=vec2(0.0); if(k<0.5) return 9.0;
  if(k<1.5){ float y=p.y-5.0; if(y<0.0||y>floor((wh.y-8.0)/9.0)*9.0) return 9.0; id=vec2(floor(p.x/6.0),floor(y/9.0)); return bx(vec2(p.x-wh.x*0.5,mod(y,9.0)-4.5),vec2(wh.x*0.5-2.4,1.3)); }
  if(k<2.5){ vec2 n=vec2(max(2.0,floor(wh.x/6.5)),floor((wh.y-9.0)/8.0)), cs=vec2(wh.x/n.x,8.0), q=vec2(p.x,p.y-6.0); if(q.y<0.0||q.y>n.y*8.0) return 9.0; id=floor(q/cs); if(h21(id+seed*91.0)>0.72) return 9.0; return bx(mod(q,cs)-cs*0.5,vec2(1.45,1.8)); }
  if(p.y>wh.y-6.0||p.y<4.0) return 9.0; float c=wh.x/3.0; id=vec2(floor(p.x/c),floor((p.y-4.0)/24.0)); return bx(vec2(mod(p.x,c)-c*0.5,mod(p.y-4.0,24.0)-12.0),vec2(1.1,10.2)); }
vec3 rooms(vec2 uv, vec2 wh, float side, float kind, float seed, float px, vec3 view){ if(side<0.5||!(kind<4.5||kind>7.5&&kind<8.5)||wh.y<12.0||wh.x<6.0) return vec3(0.0); float r=h21(vec2(seed*5.0,8.0)), k=kind>3.5&&kind<4.5?3.0:r<0.28?0.0:r<0.55?1.0:r<0.84?2.0:3.0; vec2 id, i2; float m=1.0-smoothstep(-px*0.7,px*0.7,gaps(uv,wh,k,seed,id)); if(m<=0.0) return vec3(0.0);
  vec2 q=uv-view.xy/max(view.z,abs(view.x)*0.3+abs(view.y)*0.3+0.001)*0.7; return vec3(m,1.0-smoothstep(-0.05-px,0.05+px,gaps(q,wh,k,seed,i2)),h21(id*1.7+seed*37.0)); }
// what breaks and what bounces looks the same in every style: a cross with a pale line through it, and a pale diamond
vec3 marked(vec3 c, vec2 uv, vec2 wh, float side, float kind, float px){ if(kind>8.5&&kind<9.5){ float s=min(abs(uv.x-wh.x*0.5),abs(mod(uv.y,17.0)-8.5)); c*=1.0-0.35*(1.0-smoothstep(0.2,0.7,s)); c=mix(c,vec3(0.97,0.92,0.80),ln(s,0.2,px)); } else if(kind>9.5&&kind<10.5&&side<0.5) c=mix(c,vec3(0.98,0.90,0.86),ln(abs(uv.x-wh.x*0.5)-abs(uv.y-wh.y*0.5)*0.7,0.55,px)); return c; }
float rim(vec2 uv, vec2 wh){ return min(min(uv.x,wh.x-uv.x),min(uv.y,wh.y-uv.y)); }
`;
