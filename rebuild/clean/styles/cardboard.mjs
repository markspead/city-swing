// Cardboard. Everything is cut from card: buildings are shipping boxes, red pins are what you grab, the rope is baker's twine, and he is a jointed wooden figure.
import { makeStyle } from './base.mjs'; import { GRAIN, kit } from './cardboard-art.mjs';
export function cardboard(K) {
  const { THREE } = K, tex = new THREE.Texture(), img = new Image(); img.onload = () => { tex.needsUpdate = true; }; img.src = GRAIN; tex.image = img; tex.flipY = false; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4; const KIT = kit(THREE);
  return makeStyle(K, { id: 'cardboard', name: 'Cardboard', uniforms: { uG: { value: tex } }, head: 'uniform sampler2D uG;\n',
    glsl: {
      lit: `vec3 lit(vec3 c, vec3 n, float sun, float ao){ float d=smoothstep(-0.02,0.42,dot(n,normalize(vec3(0.40,0.86,-0.32)))); vec3 a=mix(vec3(0.34,0.27,0.24),vec3(0.42,0.52,0.60),n.y*0.5+0.5)+vec3(0.20,0.11,0.05)*max(0.0,-n.x); a=mix(a,vec3(0.52,0.42,0.33)*(0.9+0.25*n.x-0.2*n.z),uDark); c*=c; vec3 r=c*(a*ao*1.05+vec3(1.62,1.40,1.06)*d*sun*mix(0.75,1.0,ao)); return sqrt(1.0-exp(-r*1.5)); }`,
      box: `float bx(vec2 p, vec2 h){ vec2 d=abs(p)-h; return max(d.x,d.y); }
float holes(vec2 p, vec2 wh, float k, float seed){ if(k<0.5) return 9.0; if(k<1.5){ float y=p.y-5.0; if(y<0.0||y>floor((wh.y-8.0)/9.0)*9.0) return 9.0; return bx(vec2(p.x-wh.x*0.5,mod(y,9.0)-4.5),vec2(wh.x*0.5-2.4,1.15)); }
  if(k<2.5){ vec2 n=vec2(max(2.0,floor(wh.x/6.5)),floor((wh.y-9.0)/8.0)), cs=vec2(wh.x/n.x,8.0), q=vec2(p.x,p.y-6.0); if(q.y<0.0||q.y>n.y*8.0) return 9.0; vec2 id=floor(q/cs); if(h21(id+seed*91.0)>0.66) return 9.0; return bx(mod(q,cs)-cs*0.5,vec2(1.35,1.7)); }
  if(p.y>wh.y-6.0||p.y<4.0) return 9.0; float c=wh.x/3.0; return bx(vec2(mod(p.x,c)-c*0.5,mod(p.y-4.0,24.0)-12.0),vec2(1.0,10.2)); }
vec3 surface(vec3 c0, vec2 uv, vec2 wh, vec3 an, float kind, float seed, float px, vec3 view){
  vec2 su=uv+seed*7.0; float fine=texture2D(uG,su/2.6).r-0.5, blot=texture2D(uG,su/37.0).r-0.5, big=texture2D(uG,su.yx/11.0+0.3).r-0.5, side=1.0-step(0.5,an.y); fine=mix(fine,0.0,clamp(px*2.0,0.0,1.0)); vec3 kraft=vec3(0.74,0.55,0.35), c=c0*(1.0+blot*0.55+big*0.20+fine*0.55);
  if(kind>4.5&&kind<5.5&&side>0.5){ float t=uv.y+sin(uv.x*0.11+seed*30.0)*1.6+sin(uv.x*0.37+seed*9.0)*0.5, b=mod(t,7.0), id=floor(t/7.0); c*=0.86+0.24*h21(vec2(id,seed*13.0)); c=mix(c,vec3(0.93,0.80,0.60)*(1.0+fine),ln(b-0.35,0.22,px)*0.75); c*=1.0-0.30*(1.0-smoothstep(0.0,1.3,b-0.5))*step(0.5,b); float w=abs(fract(uv.x*0.7)-0.5); c*=1.0-0.10*ln(b-0.25,0.35,px)*step(0.25,w); } // torn sheets, one on the other
  float e=min(min(uv.x,wh.x-uv.x),min(uv.y,wh.y-uv.y)); c=mix(c,vec3(0.90,0.76,0.55)*(1.0+fine*0.5),(1.0-smoothstep(0.05,0.13+0.22*clamp(big+fine+0.25,0.0,1.0)+px,e))*0.85);
  if(kind>8.5&&kind<9.5){ float a=abs(uv.x-wh.x*0.5), b=abs(mod(uv.y,17.0)-8.5), s=min(a,b); c*=1.0-0.35*(1.0-smoothstep(0.2,0.6,s)); c=mix(c,vec3(0.97,0.90,0.74),ln(s,0.18,px)); }
  else if(kind>5.5&&kind<7.5||kind>9.5&&kind<10.5){ float t=min(wh.x,wh.y); if(t<3.4&&side>0.5){ vec2 q=wh.x<wh.y?uv.yx:uv; float w=abs(q.y-t*0.5-sin(q.x*6.2832/(t*0.9))*t*0.30); c=mix(kraft*0.42,vec3(0.86,0.68,0.45),max(1.0-smoothstep(t*0.10,t*0.16+px,w),step(t*0.38,abs(q.y-t*0.5)))*(1.0-clamp(px/t*2.0-0.2,0.0,0.6))); } if(kind>9.5&&side<0.5) c=mix(c,vec3(0.98,0.88,0.80),ln(abs(uv.x-wh.x*0.5)-abs(uv.y-wh.y*0.5)*0.7,0.55,px)); }
  else if(kind<4.5||kind>7.5&&kind<8.5){ float t=abs(uv.x-wh.x*0.5)-1.05; if(h21(vec2(seed,3.0))>0.45){ c*=1.0-0.18*(1.0-smoothstep(0.0,0.35,abs(t))); c=mix(c,vec3(0.90,0.80,0.58)*(1.0+blot*0.3),(1.0-smoothstep(-px,px,t))*0.88); }
    float r=h21(vec2(seed*5.0,8.0)), k=wh.y<12.0||wh.x<6.0?0.0:kind>3.5&&kind<4.5?3.0:r<0.36?0.0:r<0.62?1.0:r<0.84?2.0:3.0; if(side>0.5&&k>0.5){ float d=holes(uv,wh,k,seed), m=1.0-smoothstep(-px*0.7,px*0.7,d); if(m>0.0){ vec2 q=uv-view.xy/max(view.z,abs(view.x)*0.3+abs(view.y)*0.3+0.001)*0.62; float in2=1.0-smoothstep(-0.05-px,0.05+px,holes(q,wh,k,seed)); c=mix(c,mix(vec3(0.80,0.60,0.38)*(0.62+0.38*step(0.45,fract((uv.x+uv.y)*1.6))),c0*0.30+0.03,in2),m); } } }
  return c; }`,
      land: `vec3 ground(vec3 c, vec3 line, vec2 g, vec2 px){ float f=texture2D(uG,g/3.1).r-0.5, b=texture2D(uG,g.yx/41.0).r-0.5; vec2 q=abs(fract(g/vec2(22.0,24.0)+0.5)-0.5)*vec2(22.0,24.0); float r=max(ln(q.x,0.22,px.x),ln(q.y,0.22,px.y)), st=mix(step(0.45,fract((g.x+g.y)*0.25)),0.55,clamp(max(px.x,px.y)*0.5,0.0,1.0)); c*=1.0-0.16*max(ln(q.x,0.7,px.x),ln(q.y,0.7,px.y)); c=mix(c,line,r*st*0.7); return c*(1.0+f*0.45*(1.0-clamp(max(px.x,px.y),0.0,1.0))+b*0.4); }`,
      piece: `vec3 cut(vec3 c, vec3 o, vec3 n, float g){ vec2 q=abs(n.y)>0.6?o.xz:abs(n.x)>0.6?o.zy:o.xy; return c*(1.0+(texture2D(uG,q*0.7).r-0.5)*0.45*(1.0-g)); }`,
      sky: `vec3 paper(vec3 c, vec2 g){ return c*(1.0+(texture2D(uG,g*3.0).r-0.5)*0.10+(texture2D(uG,g*0.33).r-0.5)*0.05); }`
    },
    rope: `vec3 strand(vec2 u, float far){ float s=fract(u.x*3.0+u.y*1.5), k=floor(mod(u.x*3.0+u.y*1.5,3.0)), d=abs(s-0.5)*2.0; vec3 c=mix(k<0.5?vec3(0.80,0.13,0.10):vec3(0.97,0.92,0.80),vec3(0.92,0.62,0.55),far); return c*mix(1.0-0.45*smoothstep(0.55,1.0,d),0.86,far); }`,
    fixed: { post: '#e0b983', train: '#c7a13a', load: '#d9962c' },
    shapes: ({ Cut, C, lathe, mx, bar }) => ({
      point: new Cut().add(lathe([[0.001, 0.5], [0.34, 0.5], [0.42, 0.55], [0.42, 0.63], [0.34, 0.7], [0.2, 0.82], [0.185, 1.18], [0.25, 1.38], [0.44, 1.49], [0.52, 1.56], [0.53, 1.66], [0.49, 1.74], [0.3, 1.8], [0.001, 1.82]].map(q => [q[0] * 1.5, (q[1] - 1.2) * 1.5]), 14), C('#e02c20'), mx([0, 0, 0], [-2.2, 0, 0]), 1).geo,
      spool: new Cut().add(lathe([[0.001, 0.05], [0.62, 0.05], [0.68, 0.14], [0.86, 0.15], [0.95, 0.06], [0.95, -0.06], [0.86, -0.15], [0.001, -0.15]].reverse(), 22), C('#e8487f'), mx([0, 0, 0], [Math.PI / 2, 0, 0], [1.6, 1.6, 1.6]), 0.5).geo,
      ring: (() => { const a = new Cut(); for (let i = 0; i < 16; i++) { const w = i / 16 * Math.PI * 2; a.add(bar(4.6, 0.9, 0.5), C(i % 2 ? '#f3e4c4' : '#2f9db0'), mx([Math.cos(w) * 12, Math.sin(w) * 12, 0], [0, 0, w + Math.PI / 2])); } return a.geo; })(),
      goal: KIT.lm_clock
    }),
    hero(J, { THREE: T3, piece, heroM }) { for (const j of ['hips', 'torso', 'head', 'armL', 'armR', 'elbowL', 'elbowR', 'legL', 'legR', 'kneeL', 'kneeR']) { const m = new THREE.Mesh(KIT['j_' + j], piece({ self: true, near: true })); m.frustumCulled = false; J[j].add(m); heroM.push(m); } }
  });
}
