// The finished cardboard look. Made from the art's own files by rebuild/tools/take-look.mjs: change it there.
(window.WhiplineArt ||= {})['cardboard'] = (() => {
'use strict';
// Reads a style's packed pieces. kit.json lists the meshes, kit.bin holds them. See README.md for the layout.
function unpackKit(THREE, meta, bin) {
  const dv = new DataView(bin), st = meta.stride, out = {};
  for (const name in meta.meshes) {
    const m = meta.meshes[name], n = m.nv, p = new Float32Array(n * 3), o = new Float32Array(n * 3), nr = new Float32Array(n * 3), c = new Uint8Array(n * 4), k = new Uint8Array(n * 2), ps = m.ps / 32767, os = m.os / 32767;
    for (let i = 0; i < n; i++) {
      const b = m.v + i * st;
      for (let j = 0; j < 3; j++) { p[i * 3 + j] = dv.getInt16(b + j * 2, true) * ps; o[i * 3 + j] = dv.getInt16(b + 8 + j * 2, true) * os; nr[i * 3 + j] = dv.getInt8(b + 16 + j) / 127; }
      k[i * 2] = dv.getUint8(b + 6); k[i * 2 + 1] = dv.getUint8(b + 7); for (let j = 0; j < 4; j++) c[i * 4 + j] = dv.getUint8(b + 20 + j);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aOff', new THREE.BufferAttribute(o, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nr, 3));
    g.setAttribute('aCol', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('aMat', new THREE.BufferAttribute(k, 2)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin.slice(m.i, m.i + m.ni * 2)), 1));
    g.tris = m.ni / 3; out[name] = g;
  }
  return out;
}
// Cardboard: the city is folded out of boxes, the player is a wooden drawing doll, red push pins are the grab points.

const FR = `uniform mat4 uShM; uniform vec4 uBk; attribute vec3 aLt; // aLt: where this piece reads its baked shadow, and 1. 2: it has none and stands in the light. 0: him and his rope, uSelf
vec4 shv(vec3 w){ vec4 s=uShM*vec4(w,1.); if(uBk.x>.5) s=vec4((s.xy+aLt.xy)*uBk.yz,aLt.z,1.); return s; }
#ifdef USE_INSTANCING
attribute vec3 aFr;
#define FRY aFr.x
#define FRX aFr.y
#define FRZ aFr.z
#else
uniform float uGy;
#define FRY uGy
#define FRX 0.
#define FRZ 0.
#endif
`;
const V = FR + `
uniform vec3 uSunD; uniform float uTime; uniform float uPull;
attribute vec3 aOff; attribute vec4 aCol; attribute vec2 aMat;
varying vec3 vLP; varying vec3 vLN; varying vec3 vN; varying vec3 vW; varying vec4 vC; varying vec4 vSh; varying float vM; varying float vS; varying float vY; varying float vSeed; varying float vTop; varying float vK;
vec3 lin(vec3 c){ return c*c*(c*.305306+.682171)+c*.012523; }
void main(){
  #ifdef USE_INSTANCING
  mat4 m = modelMatrix * instanceMatrix;
  #else
  mat4 m = modelMatrix;
  #endif
  vec3 sc = vec3(length(m[0].xyz), length(m[1].xyz), length(m[2].xyz)); mat3 R = mat3(m[0].xyz/sc.x, m[1].xyz/sc.y, m[2].xyz/sc.z);
  #ifdef PINS
  float pinD = distance(bendP(m[3].xyz), cameraPosition); sc *= mix(clamp(pinD / 30., 1.35, 3.4), 1., smoothstep(120., 200., pinD));
  #endif
  #ifdef KEEPSIZE
  vec3 off = aOff * sc;
  #else
  vec3 off = aOff;
  #endif
  vK = 0.;
  #ifdef SHEET
  vK = mod(floor((m[3].y - FRY) / 2.4 + .5), 7.) == 4. ? 1. : 0.;
  // torn edge: only ever cut back from the face you hit, never past it
  float sz = FRZ + position.z * sc.z, sk = floor((m[3].y - FRY) / 2.4 + .5), cut = .75 + .75 * (fract(sin(sk * 12.7) * 43.7) - .5) + .30 * sin(sz * .13 + sk * .55) + .22 * sin(sz * .31 + sk * 1.9) + .28 * sin(sz * .055 - sk * .8) + .12 * sin(sz * .83 + sk * 3.1); if (position.x > -.5 && aOff.x > -1.) off.x -= clamp(cut, .04, 1.8);
  #endif
  #ifdef SPIN
  float sa=uTime*SPIN*(mod(floor(FRZ/7.),2.)<1.?1.:-1.)+FRX, sq=sin(sa), cq=cos(sa); mat3 SR=SPINY>0.?mat3(cq,0.,-sq,0.,1.,0.,sq,0.,cq):mat3(cq,sq,0.,-sq,cq,0.,0.,0.,1.); vec3 w=m[3].xyz+R*(SR*position*sc), n=R*(SR*normal);
  #else
  vec3 w = m[3].xyz + R * (position * sc + off), n = R * normal;
  #endif
  #ifdef SHEET
  if (abs(normal.x) > .5) { float dc = .039 * cos(sz * .13 + sk * .55) + .068 * cos(sz * .31 + sk * 1.9) + .0154 * cos(sz * .055 - sk * .8) + .1 * cos(sz * .83 + sk * 3.1); n = normalize(vec3(n.x, 0., dc * 1.6)); }
  #endif
  vLP = position * sc + off; vTop = sc.y * .5 - vLP.y; vLN = normal; vM = aMat.x; vS = aMat.y / 255.; vC = vec4(lin(aCol.rgb), aCol.a);
  #ifdef USE_INSTANCING_COLOR
  if (aMat.x > .5 || aCol.a > .5) vC.rgb *= lin(instanceColor);
  #endif
  vSeed = fract(sin(dot(vec2(FRX, FRZ), vec2(12.9898, 4.1414))) * 4375.85);
  #ifdef LINE
  vSeed = instanceColor.r;
  #endif
  #ifdef SWAY
  { float a=aCol.a, ph=uTime*SWAYS-a*6.+FRZ*.7+atan(position.y,position.x)*3.; w+=R*(vec3(sin(ph),cos(ph*.83)-a*.5,0.)*a*SWAY*sc); }
  #endif
  #ifdef BAND
  w+=R*(vec3(0.,-.42*abs(uPull),uPull)*aCol.a*sc);
  #endif
  vY = w.y - FRY;
  #ifndef NOBEND
  #ifdef USE_INSTANCING
  w.y += uLevel * (bendY(m[3].z) - bendY(w.z));
  #endif
  w = bendP(w); n = vec3(bT.y*n.x + bT.x*n.z, n.y, -bT.x*n.x + bT.y*n.z);
  #endif
  vN = n; vW = w; vSh = shv(w + n * .12);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}`;
const COMMON = `
uniform sampler2D uTex; uniform highp sampler2D uShT; uniform vec3 uSunD; uniform vec3 uSunC; uniform vec3 uSkyC; uniform vec3 uBounce; uniform vec3 uFogA; uniform vec3 uFogB; uniform vec4 uFogP; uniform float uExp; uniform float uShR; uniform float uTime; uniform vec2 uCany; uniform vec3 uLand; uniform float uOpen; uniform vec3 uLand2; uniform vec3 uThru; uniform float uDesk; uniform float uGy; uniform float uSea; float net(vec2 p){ float t=uTime*.9; vec2 q=p*.085+vec2(sin(p.y*.05+t*.5),cos(p.x*.05-t*.4))*.7; float a=sin(q.x*2.1+t)+sin(q.y*2.3-t*.8)+sin((q.x+q.y)*1.5+t*.6), b=sin(q.x*1.7-t*.7+2.)+sin(q.y*1.9+t*.9)+sin((q.x-q.y)*1.6-t*.5); return pow(1.-min(1.,abs(a)*.55),3.)+pow(1.-min(1.,abs(b)*.55),3.); } uniform vec3 uTint; uniform vec3 uWays[20]; uniform float uWz;
vec3 ways(float z){ float u=clamp((z-uWz)/40.,0.,18.999), i=floor(u), f=u-i; f=f*f*(3.-2.*f); int k=int(i); return mix(uWays[k],uWays[k+1],f); }
float lnp(float d,float w,float p){ p=max(p,1e-4); return max(0.,min(w,d+.5*p)-max(-w,d-.5*p))/p; }
float dash(float v,float a,float p){ p=max(p,1e-4); vec2 q=vec2(v-.5*p,v+.5*p), i=floor(q)*a+min(fract(q),vec2(a)); return (i.y-i.x)/p; }
vec3 lin(vec3 c){ return c*c*(c*.305306+.682171)+c*.012523; }
vec3 film(vec3 x){ x*=uExp; vec3 v=vec3(dot(x,vec3(.59719,.35458,.04823)),dot(x,vec3(.076,.90834,.01566)),dot(x,vec3(.0284,.13383,.83777))); v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081);
  x=clamp(vec3(dot(v,vec3(1.60475,-.53108,-.07367)),dot(v,vec3(-.10208,1.10813,-.00605)),dot(v,vec3(-.00327,-.07276,1.07602))),0.,1.); return mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x)); }
vec3 haze(vec3 c, vec3 w){ vec3 d=w-cameraPosition; float l=length(d); d/=l; float s=max(0.,dot(d,normalize(vec3(uSunD.x,.25,uSunD.z)))); float f=(1.-exp(-max(0.,l-uFogP.x)*uFogP.y))*uFogP.z; return mix(c, mix(uFogA,uFogB,clamp(.35+.65*s*s*s+.25*smoothstep(10.,90.,w.y-uGy),0.,1.)), f); }
// Shadows that were worked out beforehand (shade/<level>.js): every piece brings its own piece of the picture, the ground has one of its own, and what moves is worked out here, box by box, from the sun's side
uniform vec4 uBk; uniform sampler2D uShB; uniform sampler2D uShG; uniform float uSelf; uniform int uMn; uniform vec4 uMv[30]; float gSky=1.;
float falls(vec3 w){ float r=1.; for(int i=0;i<10;i++){ if(i>=uMn) break; vec4 a=uMv[i*3], h=uMv[i*3+2]; vec3 o=w-a.xyz, d=uSunD; float l=dot(o,d); if(l>0.||dot(o,o)-l*l>h.w) continue; vec4 b=uMv[i*3+1]; vec3 v=cross(b.xyz,o), e=cross(b.xyz,d); o+=2.*(b.w*v+cross(b.xyz,v)); d+=2.*(b.w*e+cross(b.xyz,e)); vec3 k=1./(d+vec3(1e-5)), n=-o*k, f=abs(k)*h.xyz, p=n-f, q=n+f; float t0=max(max(p.x,p.y),p.z), t1=min(min(q.x,q.y),q.z); if(t1>.5) r=min(r,1.-a.w*smoothstep(0.,min(8.,.5*min(h.x,min(h.y,h.z)))+max(t0,0.)*.06,t1-max(t0,0.))); } return r; }
float shadow(vec4 s, vec3 w, float y){ if(uBk.x>.5){ float r=1.; if(s.z>2.5){ if(abs(s.x-.5)<.5&&abs(s.y-.5)<.5){ vec3 g=texture2D(uShG,s.xy).rgb; r=g.r; gSky=.45+.55*g.g; } } else if(s.z>1.5) return 1.; else r=s.z>.5?texture2D(uShB,s.xy).r:uSelf; return r*falls(w); }
  vec3 p=s.xyz*.5+.5; vec2 e=abs(s.xy); float far=mix(smoothstep(30.,62.,y),.9,uOpen); if(max(e.x,e.y)>.985||p.z>1.) return far;
  vec2 q=p.xy*uShR-.5, f=fract(q); q=(floor(q)+.5)/uShR; float t=1./uShR, r=0.; float z=p.z-.0009; vec4 a,b,c;
  #define S(X,Y) step(z,texture2D(uShT,q+vec2(X,Y)*t).r)
  // soft 3 x 3: nine looks weighted so the edge has no steps
  float r0=mix(S(-1.,-1.),S(2.,-1.),f.x)+S(0.,-1.)+S(1.,-1.); float r1=mix(S(-1.,0.),S(2.,0.),f.x)+S(0.,0.)+S(1.,0.); float r2=mix(S(-1.,1.),S(2.,1.),f.x)+S(0.,1.)+S(1.,1.); float r3=mix(S(-1.,2.),S(2.,2.),f.x)+S(0.,2.)+S(1.,2.);
  r=(mix(r0,r3,f.y)+r1+r2)/9.; return mix(r,far,smoothstep(.9,.985,max(e.x,e.y))); }
`;
const F = COMMON + `
uniform float uReady; uniform float uGold; uniform float uLit;
varying vec3 vLP; varying vec3 vLN; varying vec3 vN; varying vec3 vW; varying vec4 vC; varying vec4 vSh; varying float vM; varying float vS; varying float vY; varying float vSeed; varying float vTop; varying float vK;
void main(){
  vec3 ln=normalize(vLN), a=abs(ln), N=normalize(vN), E=normalize(cameraPosition-vW), alb=vC.rgb; int m=int(vM+.5);
  vec2 uv = a.x>.6 ? vec2(vLP.z,vLP.y) : a.y>.75 ? vec2(vLP.x,vLP.z) : vec2(vLP.x,vLP.y); float al = a.x>a.z ? vLP.z : vLP.x; if(a.y>.95) al=vLP.x;
  float fw = max(fwidth(uv.x),fwidth(uv.y)); vec3 g=texture2D(uTex, uv*.21+vSeed).rgb, b=texture2D(uTex, uv*.027+vSeed*3.).rgb; float spec=0., gl=8., fr=0., emit=0.;
  #ifdef EDGE
  if(a.y<.5) m=8;
  #endif
  #ifdef BEAM
  { float d=distance(vW,cameraPosition), f=1.-pow(1.-abs(dot(N,E)),2.); gl_FragColor=vec4(vC.rgb*uTint, pow(vC.a,1.4)*.30*f*smoothstep(6.,40.,d)*(.8+.4*b.g)); return; }
  #endif
  #ifdef POOLLIGHT
  gl_FragColor=vec4(film(haze(vC.rgb*1.5*(.8+.35*g.r),vW)),1.); return;
  #endif
  if(m==0){ // printed card: speckle, blotches, faint ribs of the corrugation behind the paper
    #ifdef PLAIN
    float band=1.-smoothstep(1.5,1.7,vTop); alb*=1.-.22*band+.10*(vSeed-.5);
    #endif
    alb*=.80+.40*g.r; alb*=.88+.24*b.g; alb*=1.+(g.b-.5)*.8*(1.-smoothstep(.02,.12,fw)); alb*=1.-.022*cos(al*6.2832/.36)*(1.-smoothstep(.05,.13,fw))*step(a.y,.9);
    #ifdef HAZARD
    float y=vTop-1.2, yb=mod(y,9.); if(yb<1.5 && a.y<.5){ float s=smoothstep(-.04,.04,sin((al+vLP.y)*3.1416/.9)); alb=mix(lin(vec3(.96,.93,.86)),lin(vec3(.62,.06,.04)),s)*(.85+.3*g.r); spec=.15; } else if(abs(yb-5.2)<.06 && fract(al/.7)<.55) alb*=.35; emit=uReady*(.45+.35*sin(uTime*7.));
    #endif
    #ifdef SHEET
    float hk=vLP.y/2.4; if(a.x>.5){ float b1=smoothstep(.93,.96,hk)+1.-smoothstep(.03,.06,hk); alb=mix(alb,lin(vec3(.86,.68,.45)),b1*.8); if(vK>.5){ float y=.5+.34*sin(vLP.z*6.2832/1.9), d=abs(hk-y), k=max(1.-smoothstep(.09,.13+fw*.3,d),max(step(hk,.10),step(.90,hk))); float fr_=smoothstep(.3,.8,fw); alb=mix(lin(vec3(.86,.66,.43))*mix(.13,1.,k),lin(vec3(.86,.66,.43))*.5,fr_)*(.8+.4*g.r); } alb*=.86+.14*smoothstep(0.,.35,hk); } else alb*=1.06;
    #endif
  } else if(m==1){ // raw edge: a wave of paper between two liners
    float P=.62, v=vC.a, y=.5+.34*sin(al*6.2832/P), d=abs(v-y), k=1.-smoothstep(.10,.16+fw*.5,d); k=max(k,max(step(v,.09),step(.91,v))); float far=smoothstep(.10,.28,fw); vec3 edge=lin(vec3(.80,.62,.41)); alb=mix(edge*mix(.16,.95,k),edge*.52,far)*(.8+.4*g.r)*mix(vec3(1.),alb,.35);
  } else if(m==8){ alb=lin(vec3(.78,.60,.39))*mix(.46+.5*abs(sin(vLP.z*3.1416/.5)),.78,smoothstep(.10,.30,fwidth(vLP.z)))*(.8+.4*g.r); }
  else if(m==2){ spec=1.1; gl=70.; fr=.55; }
  else if(m==3){ spec=.9; gl=40.; fr=.5; alb*=.6; }
  else if(m==4){ vec3 q=texture2D(uTex, vec2(vLP.x+vLP.z, vLP.y)*vec2(2.6,.35)+vSeed).rgb;
    #ifdef STICK
    q=texture2D(uTex, vec2(vLP.x*.12, vLP.z*1.3)+vSeed).rgb;
    #endif
    alb*=.70+.6*q.r; spec=.22; gl=24.; }
  else if(m==5){ alb*=.7+.6*g.r; if(vC.r>.1) alb*=mix(1.,.45,smoothstep(-.5,.5,vLP.y/max(.5,vTop+vLP.y)*.5)); }
  else if(m==6){ alb=lin(vec3(.83,.72,.48))*(.9+.2*g.r); spec=.35; gl=30.; }
  else if(m==7){ float lz=vLP.z;
    #ifdef LINE
    lz+=vSeed;
    #endif
    float t=fract(atan(ln.y,ln.x)/6.2832+lz/uTw); float s=smoothstep(.0,.03,t)*(1.-smoothstep(.42,.45,t)); float st=abs(fract(t*4.)-.5); alb=mix(uRa,uRb,s)*(.72+.56*(.5-st)*2.*.5+.1); alb*=.85+.3*g.r;
    #ifdef CABLE
    alb=vC.rgb*(.8+.4*g.r);
    #endif
    if(uGold>0.&&uTw>0.){
    #ifdef ROPE
    alb=mix(alb,mix(lin(vec3(1.,.86,.42)),lin(vec3(.95,.62,.12)),s),uGold); emit=uGold*.5;
    #endif
    } }
  else if(m==9){ alb*=.62+.55*g.r+.28*b.g; alb*=1.+(g.b-.5)*1.1*(1.-smoothstep(.02,.16,fw)); } // egg box pulp
  else if(m==10){ alb*=.90+.20*g.r; alb*=.90+.2*b.g; spec=.30; gl=26.; fr=.18; } // baking paper
  else if(m==11){ alb*=.55+.5*g.r; spec=1.2; gl=22.; fr=.9; } // kitchen foil
  else if(m==12){ gl_FragColor=vec4(film(haze(alb*(1.25+.3*g.r),vW)),1.); return; } // lit from inside
  else if(m==13){ vec2 t=uv*7.; float w=.5+.25*sin(t.x*6.283)*sin(t.y*6.283); alb*=mix(.72+.5*w,.95,smoothstep(.05,.25,fw))*(.84+.3*g.r); } // cloth
  else if(m==14){ alb*=.70+.62*g.r; alb*=.86+.26*b.g; } // sandpaper
  else if(m==16){ float t=vLP.y*3.1; alb*=mix(.62+.5*abs(sin(t+.5*sin(al*.9))),.92,smoothstep(.10,.45,fwidth(t)))*(.86+.28*g.r); } // thread wound on a reel
  else if(m==15){ alb*=.92+.16*g.r; spec=.9; gl=60.; fr=.45; } // cellophane
  #ifdef LAMP
  gl_FragColor=vec4(film(haze(lin(vec3(1.,.80,.50))*(1.7+.5*g.r),vW)),1.); return;
  #endif
  float sh=shadow(vSh,vW,vY)*(1.+uSea*(net(vW.xz+vY*.4)-.35)*max(0.,N.y*.7+.3)), nl=max(0.,dot(N,uSunD)), up=N.y*.5+.5;
  float can=mix(.52,1.,smoothstep(-8.,62.,vY)), ao=vS*can;
  #ifdef SOLO
  ao=vS*mix(.8,1.,can); sh=max(sh,.35);
  #endif
  vec3 amb=mix(uBounce,uSkyC,smoothstep(.38,1.,up))*uTint*ao; // light off the far wall is warm, light from the sky is cool
  vec3 c=alb*(uSunC*nl*sh+amb); if(m!=1&&m!=5&&uThru.x>0.) c+=alb*uThru*max(0.,dot(-N,uSunD)*.8+.2)*vS*(m==10?1.6:1.);
  #ifdef SOLO
  c+=alb*uSunC*.10*pow(1.-max(0.,dot(N,E)),2.);
  #endif
  if(spec>0.){ vec3 H=normalize(E+uSunD); float f=pow(1.-max(0.,dot(N,E)),5.); c+=uSunC*spec*pow(max(0.,dot(N,H)),gl)*max(sh,.35)*(gl/60.); vec3 R=reflect(-E,N); c+=mix(uBounce*.6,uSkyC*1.3,smoothstep(-.3,.6,R.y))*(fr*(.10+.9*f))*mix(.5,1.,ao); }
  #ifdef HERO
  c+=lin(vec3(1.,.72,.22))*uLit*(.10+.9*pow(1.-max(0.,dot(N,E)),1.6))*1.6;
  #endif
  c+=alb*emit*2.;
  #ifdef PINS
  c+=alb*.55; // stays red in the shade
  gl_FragColor=vec4(film(mix(haze(c,vW),c,.6*(1.-smoothstep(110.,190.,distance(vW,cameraPosition))))),1.); return;
  #endif
  #ifdef GOAL
  gl_FragColor=vec4(film(mix(haze(c,vW),c,.45)),1.); return;
  #endif
  gl_FragColor=vec4(film(haze(c,vW)),1.);
}`;
// ---- final finish: colour and light come from two pictures. Light: red = lamp with the piece's own shadows, green = the same for a piece turned round, blue = room light and bounce
const BV = FR + `
attribute vec2 aA; attribute vec2 aU; attribute float aK;
varying vec2 vA; varying vec2 vU; varying float vK; varying vec3 vN; varying vec3 vW; varying vec4 vSh; varying float vY; varying vec3 vT; varying float vBk;
#ifdef SKIRT
attribute vec4 aR; attribute vec2 aQ; varying vec2 vQ;
#endif
uniform float uTime;
void main(){ mat4 m=modelMatrix*instanceMatrix; vec3 sc=vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz)), P0=position, N0=normal;
  #ifdef SPIN
  float sa=uTime*SPIN*(mod(floor(FRZ/7.),2.)<1.?1.:-1.)+FRX, sq=sin(sa), cq=cos(sa); mat3 SR=SPINY>0.?mat3(cq,0.,-sq,0.,1.,0.,sq,0.,cq):mat3(cq,sq,0.,-sq,cq,0.,0.,0.,1.); P0=SR*P0; N0=SR*N0;
  #endif
  vec3 w=(m*vec4(P0,1.)).xyz, n=normalize(mat3(m[0].xyz/sc.x,m[1].xyz/sc.y,m[2].xyz/sc.z)*(N0/sc));
  #ifdef SKIRT
  vA=aR.xy+aR.zw*(aQ.x>.5?uv.yx:uv); vQ=uv;
  #else
  vA=aA;
  #endif
  vU=aU; vK=aK; vBk=instanceColor.r<0.?1.:0.; vT=abs(instanceColor); vY=w.y-FRY; w.y+=uLevel*(bendY(m[3].z)-bendY(w.z)); w=bendP(w); n=vec3(bT.y*n.x+bT.x*n.z,n.y,-bT.x*n.x+bT.y*n.z); vN=n; vW=w; vSh=shv(w+n*.22); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
const BF = COMMON + `uniform float uLow; uniform sampler2D uAC; uniform sampler2D uAL; varying vec2 vA; varying vec2 vU; varying float vK; varying vec3 vN; varying vec3 vW; varying vec4 vSh; varying float vY; varying vec3 vT; varying float vBk;
#ifdef SKIRT
varying vec2 vQ;
#endif
void main(){ vec3 L=texture2D(uAL,vA).rgb; L=pow(L,vec3(2.2));
  #ifdef SKIRT
  vec2 e=smoothstep(vec2(0.),vec2(.16),vQ)*smoothstep(vec2(0.),vec2(.16),1.-vQ); float d=distance(vW,cameraPosition), k=mix(1.,.22+.78*min(1.,L.b*1.08),e.x*e.y*exp(-max(0.,d-uFogP.x)*uFogP.y)); gl_FragColor=vec4(vec3(k),1.); return;
  #endif
  vec3 alb=pow(texture2D(uAC,vA).rgb,vec3(2.2))*vT, N=normalize(vN), E=normalize(cameraPosition-vW); int m=int(vK+.5); float fw=max(fwidth(vU.x),fwidth(vU.y)); vec3 g=texture2D(uTex,vU*.21).rgb; float sun=vBk>.5?L.g:L.r;
  // close up the picture runs out, so the grain and the flutes are drawn live
  float near=1.-smoothstep(.03,.14,fw); if(m==0||m==14||m==8) alb*=mix(1.,.82+.36*g.r,near)*(1.+(g.b-.5)*.7*near*near); else if(m==1){ float y=.5+.34*sin(vU.x*6.2832/1.05), v=fract(vU.y/ .5*.999), k=1.-smoothstep(.10,.18+fw,abs(v-y)); k=max(k,max(step(v,.1),step(.9,v))); alb=mix(alb,lin(vec3(.80,.62,.41))*mix(.16,1.,k),near); } else if(m==18){ alb*=mix(1.,.72+.42*abs(sin(vU.y*3.1)),near); } else if(m==13||m==17){ alb*=mix(1.,.72+.56*g.r,near); } else if(m==3||m==11){ float q=.5+.5*sin(vU.x*12.566)*sin(vU.y*12.566); alb*=mix(1.,.78+.42*q,near); } else if(m==4) alb*=mix(1.,.8+.4*step(.5,fract(vU.y*4.)),near*.7);
  #ifdef LANDB
  L.b=mix(uLow,1.,L.b);
  #endif
  #ifdef SPIN
  sun=max(0.,dot(N,uSunD))*smoothstep(.15,.6,L.b);
  #endif
  float sh=shadow(vSh,vW,vY)*(1.+uSea*(net(vW.xz+vY*.4)-.35)*max(0.,N.y*.7+.3)), up=N.y*.5+.5; vec3 amb=mix(uBounce,uSkyC,smoothstep(.30,.95,up))*uTint*L.b*mix(.62,1.,smoothstep(-6.,46.,vY)); vec3 c=alb*(uSunC*sun*sh+amb);
  c=max(c,alb*.85*smoothstep(.03,.22,alb.r)*(1.-smoothstep(.15,.25,max(alb.g,alb.b)/max(alb.r,.001)))); { float hi=max(alb.r,max(alb.g,alb.b)), lo=min(alb.r,min(alb.g,alb.b)); c=max(c,alb*.62*uSea*smoothstep(.35,.75,(hi-lo)/max(hi,.001))*smoothstep(.25,.6,hi)); }
  if(uThru.x>0.&&m!=1&&m!=6) c+=alb*uThru*max(0.,dot(-N,uSunD)*.8+.2)*L.b*(m==12?1.6:1.);
  if(m==15||m==16||m==10){ vec3 H=normalize(E+uSunD), R=reflect(-E,N); float f=pow(1.-max(0.,dot(N,E)),4.); c+=alb*uSunC*1.3*pow(max(0.,dot(N,H)),22.)*sun*sh+alb*mix(uBounce,uSkyC*1.3,smoothstep(-.3,.6,R.y))*(m==15?.12:.34)*(.35+f)*L.b; }
  #ifdef LANDB
  if(m==7){ gl_FragColor=vec4(film(haze(alb*(1.35+.3*g.r),vW)),1.); return; }
  #endif
  if(m==7) c=max(c,alb*(2.6+.5*g.r)); if(m==2){ vec3 H=normalize(E+uSunD); c+=uSunC*.35*pow(max(0.,dot(N,H)),30.)*sh+uSkyC*.10*pow(1.-max(0.,dot(N,E)),3.); }
  gl_FragColor=vec4(film(haze(c,vW)),1.); }`;
const GV = `uniform mat4 uShM; uniform vec4 uBk; uniform vec4 uBg; uniform float uZ0; varying vec3 vL; varying vec3 vW; varying vec4 vSh; varying vec3 vNg; void main(){ vNg=normal; vL=vec3(uv.x,0.,uv.y+uZ0); vW=(modelMatrix*vec4(position,1.)).xyz; vSh=uBk.x>.5?vec4(vec2(vL.x,vL.z)*uBg.xy+uBg.zw,3.,1.):uShM*vec4(vW+vec3(0.,.1,0.),1.); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const LANDG = `
float ssf(float a,float b,float x){ float w=.5*fwidth(x)*(b<a?-1.:1.); return smoothstep(a-w,b+w,x); }
float rip(vec2 p,float t){ return sin(p.y*.21-t*1.2+p.x*.05)*.5+sin(p.y*.09+t*.5+p.x*.11)*.6; }
// flat torn sheets laid over each other: where one ends the next shows, with a soft dark line under the lip
vec3 sheets(vec2 p,vec3 a,vec3 b,vec3 c,vec3 ln,float s,float n){ float q=(texture2D(uTex,p*.0021*s,3.5).g+.3*texture2D(uTex,p.yx*.0047*s+.3,3.5).g)*n, k=floor(q+.5), d=q-k, fq=max(fwidth(q),1e-4), on=clamp(d/fq+.5,0.,1.), v=mod(k,3.), u=mod(k-1.,3.), l=on*(1.-smoothstep(0.,.10+fq,d))*min(1.,.10/fq); return mix(mix(u<.5?a:u<1.5?b:c,v<.5?a:v<1.5?b:c,on),ln,l*.7); }
// a band of water cut from layers of cellophane: a is the distance from its middle, hw half its width
float und(float a,float b){ float d=b-a; return clamp(d/max(fwidth(d),1e-4)+.5,0.,1.); }
vec3 water(vec3 al,float a,float hw,vec2 p,vec3 rim,vec3 w1,vec3 w2,vec3 w3){ float t=uTime,r1=rip(p,t),r2=rip(p*1.3+7.,t*1.4); al=mix(al,rim,und(a,hw+1.6+r1)); al=mix(al,w1,und(a,hw+r1)); al=mix(al,w2,und(a,hw*.70+r2)); al=mix(al,w3,und(a,hw*.36+r1)); float gy=p.y*.045+.4*sin(p.x*.13+floor(p.y*.045)*2.4)-t*.10, g=abs(fract(gy)-.5), fg=fwidth(p.y)*.05; al=mix(al,rim,.75*step(a,hw*.9)*(1.-smoothstep(.030-.5*fg,.030+.5*fg,g))*min(1.,.03/max(fg,1e-4))*step(fract(sin(floor(p.y*.045)*91.7)*43.),.6)*step(abs(fract(p.x*.04+floor(p.y*.045)*.37)-.5),.22)); return al; }
// ---- the ground of the mountains. v: x across, z along the way. n: which way the land faces. sg: how the light falls on the little steps of the snow
uniform float uFloor; float gUp=0.; uniform sampler2D uGT; uniform vec3 uSki; uniform float uFast; // uFast: 0 standing, 1 from 80 m/s up
vec3 groundM(vec3 v, float h, vec3 n, float d, out float sg){
  // he runs along z at up to 140 m/s, more than 2 m from one picture to the next. So everything on the ground is drawn out along the way: long shapes glide, short ones blink.
  // What passes right under the camera at speed loses its fine edges, the way a photo would
  float nr=(1.-smoothstep(9.,46.,d))*uFast, bi=nr*4.2; vec2 p=(n.y<.72?vec2(v.x+v.z,h):v.xz*vec2(1.,.24))/24., p2=p*vec2(.31,.42)+.37; vec4 a=texture2D(uGT,p,bi), w=texture2D(uGT,p2,bi*.8); vec2 sd=normalize(uSunD.xz)*vec2(.022,.007); float hi=a.g*.75+w.g*.5, lo=texture2D(uGT,p-sd,bi).g*.75+texture2D(uGT,p2-sd*.4,bi*.8).g*.5; sg=1.+clamp((hi-lo)*1.5,-.34,.26)*(1.-.4*nr);
  float up=clamp(n.y,0.,1.), big=texture2D(uTex,v.xz*.0023+.13,3.).g, gr=1.+(a.r-.5)*mix(.20,.05,uFast);
  // snow: loose and high is warm white, packed and low is blue
  vec3 c=mix(lin(vec3(.70,.78,.93)),lin(vec3(.985,.975,.95)),smoothstep(.32,.74,hi*.80))*gr;
  // rock where it is steep, and where the wind has blown a patch of the flat bare. The snow ends in a torn edge: white lip, dark line under it
  float bare=(1.-up)*3.0+smoothstep(.54,.70,big)*.62+(a.g-.5)*-.55+(w.g-.5)*-.5, e=max(fwidth(bare),.012)+.16*nr, rk=smoothstep(.62-e,.62+e,bare);
  vec3 r=mix(lin(vec3(.30,.33,.52)),lin(vec3(.62,.66,.82)),mix(a.b,w.b,.45*uFast+.2))*gr; r=mix(r,lin(vec3(.72,.56,.40)),smoothstep(.62,.9,w.b)*.5);
  c=mix(c,vec3(1.02),(1.-smoothstep(0.,.10,abs(bare-.55)))*(.8-.6*nr)); r*=1.-(.45-.33*nr)*(1.-smoothstep(0.,.13+.2*nr,bare-.62)); c=mix(c,r,rk); sg=mix(sg,1.,rk*.8);
  // the trodden path: snow worn down to the brown board, with its flutes, boot marks in it, and a torn bank of snow on both sides
  float x=v.x-ways(v.z).y, wob=(w.g-.5)*2.6+(a.g-.5)*1.1, q=abs(x)-(3.7+wob), f=max(fwidth(q),.02), on=1.-smoothstep(-f,f,q);
  float fw=fwidth(x), fl=.5+.5*sin(x*5.2), far=smoothstep(.22,.75,fw); vec3 k=mix(lin(vec3(.62,.49,.37)),lin(vec3(.79,.655,.50)),mix(fl,.5,far)*.6+.4*w.g)*gr;
  float rt=abs(abs(x-.6*sin(v.z*.05))-1.15); k*=1.-.34*(1.-smoothstep(.20,.42+fw,rt)); k=mix(k,lin(vec3(.90,.92,.97)),smoothstep(.58-.1*nr,.74+.1*nr,w.g)*.7);
  c=mix(c,vec3(1.03,1.02,1.0),(1.-smoothstep(.5,1.7,q))*(1.-on)); k*=1.-.42*(1.-smoothstep(0.,.55,-q)); c=mix(c,k,on*(1.-rk*.6)*smoothstep(.72,.84,up)); sg=mix(sg,1.,on);
  // the ski run: snow rolled flat, fine ribs along it, soft blue banks and the tracks of whoever was here before
  if(uSki.z>0.&&v.z>uSki.x-14.&&v.z<uSki.y){ float half_=uSki.z*smoothstep(uSki.x-14.,uSki.x+26.,v.z), sx=v.x-ways(v.z).y, sq=abs(sx)-half_-(w.g-.5)*2.2, sn=1.-smoothstep(-1.1,.9,sq); float rf=fwidth(sx), rb=.5+.5*sin(sx*7.4), rk2=smoothstep(.12,.55,rf); vec3 s0=mix(lin(vec3(.80,.86,.97)),lin(vec3(.97,.98,1.)),mix(rb,.5,rk2)*.55+.45*smoothstep(.3,.8,w.g)); s0*=.95+.10*a.r;
    for(int i=0;i<3;i++){ float fi=float(i), cx=sin(v.z*(.050+.013*fi)+fi*2.2)*half_*.52+(fi-1.)*2.2, tk=abs(abs(sx-cx)-.62); s0=mix(s0,lin(vec3(.50,.60,.86)),(1.-smoothstep(.13,.26+rf,tk))*.75); }
    float bank=(1.-smoothstep(0.,2.6,abs(sq+.4))); s0=mix(s0,lin(vec3(.66,.74,.92)),(1.-smoothstep(-2.4,-.2,-sq-2.4))*0.+smoothstep(-2.6,-.3,sq)*.65); c=mix(c,s0,sn); c=mix(c,vec3(1.03,1.02,1.),bank*(1.-sn)*.9); on=max(on,sn); sg=mix(sg,1.,sn*.85); }
  // grass where the snow is thin, close to the path and round the bare patches
  float gz=(1.-smoothstep(2.,13.,abs(q-3.)))*.9+smoothstep(.3,.6,bare)*.7, g=smoothstep(.45,.6,(a.a-.25)*1.33)*step(.35,gz)*(1.-on)*smoothstep(.8,.9,up)*(1.-smoothstep(90.,170.,d)); c=mix(c,mix(lin(vec3(.52,.44,.30)),lin(vec3(.78,.68,.46)),a.r),g*.8);
  return c; }
vec3 landG(float id,vec3 v,vec3 g,vec3 b,out float sg){ vec3 al; vec2 p=v.xz; float gg=(.80+.40*g.r)*(1.+(g.b-.5)*.45); vec3 wy=ways(v.z); sg=1.;
  if(id<3.5){ // 2 ice floor, 3 ice with a stream down the middle
    al=sheets(p,lin(vec3(.80,.89,.93)),lin(vec3(.88,.94,.95)),lin(vec3(.95,.97,.96)),lin(vec3(.60,.76,.85)),.55,5.);
    if(id>2.5){ float c0=sin(v.z*.017)*16.+sin(v.z*.041+1.)*5.; al=water(al,abs(v.x-c0),30.,p,lin(vec3(.98,.98,.94)),lin(vec3(.45,.72,.80)),lin(vec3(.27,.57,.70)),lin(vec3(.16,.42,.58))); }
    else { vec2 e=p+vec2(9.*sin(p.y*.05),7.*sin(p.x*.06)); float q=min(abs(fract(e.x*.017+.3*sin(e.y*.021))-.5),abs(fract(e.y*.013+.22*sin(e.x*.03+2.))-.5)); al=mix(al,lin(vec3(.45,.68,.82)),1.-ssf(.004,.007+fwidth(e.x)*.03,q)); } }
  else if(id<5.5&&!(id>5.1&&gUp<40.)){ // 4 the yard is a cutting mat, 5 the same with lanes for the containers
    al=lin(vec3(.27,.52,.47)); al*=.92+.16*b.g; float fw2=max(fwidth(p.x),fwidth(p.y)); vec2 q=abs(fract(p/11.+.5)-.5)*11., Q=abs(fract(p/88.+.5)-.5)*88.; float l1=1.-ssf(.10,.18+fw2,min(q.x,q.y)), l2=1.-ssf(.34,.46+fw2,min(Q.x,Q.y)); vec3 li=lin(vec3(.80,.90,.80)); al=mix(al,li,max(l1*.38*(1.-ssf(.3,1.6,fw2)),l2*.75));
    float dg=abs(fract((p.x+p.y)/176.)-.5)*176.; al=mix(al,li,(1.-ssf(.2,.34+fw2,dg))*.45); vec2 k=p*.045; float ct=abs(fract(k.x*.7+k.y*.31+.4*sin(k.y*1.3+floor(k.x)))-.5); al*=1.-.22*(1.-ssf(.0,.006+fw2*.02,ct))*step(.55,b.r);
    if(id>4.5&&id<5.1){ for(int i=0;i<3;i++){ float a=abs(v.x-(i==0?wy.x:i==1?wy.y:wy.z)); if(a<8.6) al=mix(al,lin(vec3(.36,.60,.54)),.8); if(abs(a-8.2)<.45) al=lin(vec3(.94,.78,.36)); } } }
  else if(id<6.5){ // 6 the harbor: torn blue sheets, each a little darker, that slide past each other
    float t=uTime, y=p.y+5.*sin(p.x*.031+t*.25)+2.6*sin(p.x*.083-t*.3), q=y/19., f=fract(q+.12*sin(p.x*.05+floor(q)*2.)), n=mod(floor(q),4.); al=n<.5?lin(vec3(.40,.66,.69)):n<1.5?lin(vec3(.33,.59,.64)):n<2.5?lin(vec3(.45,.71,.72)):lin(vec3(.28,.53,.60)); al=mix(al,al*.62,(1.-ssf(.0,.10,f))*.8); float cr=1.-ssf(.03,.045+fwidth(q),abs(f-.97)); al=mix(al,lin(vec3(.86,.93,.88)),cr*step(.45,fract(sin(floor(p.x/13.+n)*7.3+floor(q)*3.1)*43.))); al*=.95; }
  else if(id<8.5){ // 7 dunes: sandpaper with wind lines pressed into it, 8 the same with the old street showing through
    float n1=texture2D(uTex,p*.0024,3.5).g; al=mix(lin(vec3(.86,.66,.46)),lin(vec3(.94,.78,.56)),ssf(.35,.65,n1)); al*=.80+.40*g.r; float w=p.y*.34+1.6*sin(p.x*.06+n1*7.)+.7*sin(p.x*.19), fw2=fwidth(w); al*=1.-.16*(1.-ssf(.10,.30+fw2,abs(fract(w)-.5)))*(1.-ssf(.3,.8,fw2));
    if(id>7.5){ float cx=min(abs(v.x-wy.y),min(abs(v.x-wy.x),abs(v.x-wy.z))), show=ssf(.40,.56,texture2D(uTex,p*.0061+.2,3.).b)*step(cx,11.5); vec2 t=p/5.5; t.x+=.5*mod(floor(t.y),2.); vec2 e=abs(fract(t)-.5); float gp=ssf(.44,.47,max(e.x,e.y)), k=fract(sin(dot(floor(t),vec2(12.99,78.2)))*43758.); vec3 bl=k<.33?lin(vec3(.88,.76,.60)):k<.66?lin(vec3(.86,.68,.56)):lin(vec3(.78,.74,.62)); al=mix(al,mix(bl,lin(vec3(.66,.48,.38)),gp*(1.-ssf(.05,.3,fwidth(t.x)))),step(.5,show)); } }
  else if(id<9.5){ // 9 the temple floor is a chessboard with sand blown over it
    vec2 t=p/16.; float k=mod(floor(t.x)+floor(t.y),2.); al=k<.5?lin(vec3(.90,.78,.60)):lin(vec3(.36,.25,.34)); vec2 e=abs(fract(t)-.5); al*=1.-.4*ssf(.485,.495,max(e.x,e.y)); float n1=texture2D(uTex,p*.0040+.4,3.).g; al=mix(al,lin(vec3(.88,.69,.48))*(.8+.4*g.r),ssf(.53,.545,n1)); }
  else if(id<11.5){ // 10 reef sand with light nets sliding over it, 11 the floor of the trench
    float n1=texture2D(uTex,p*.0026+.1,3.5).g, t=uTime; al=id<10.5?mix(lin(vec3(.80,.78,.64)),lin(vec3(.90,.86,.70)),ssf(.4,.6,n1)):mix(lin(vec3(.13,.25,.38)),lin(vec3(.18,.33,.46)),ssf(.4,.6,n1)); float w=p.y*.22+1.8*sin(p.x*.05+n1*8.), fw2=fwidth(w); al*=1.-.18*(1.-ssf(.06,.2+fw2,abs(fract(w)-.5)))*(1.-ssf(.3,.8,fw2));
    if(id<10.5){ float k=ssf(.62,.64,texture2D(uTex,p*.0043+.6,3.).b); al=mix(al,lin(vec3(.44,.66,.58)),k); } }
  else if(id<12.5){ // 12 the watchmaker's bench: green baize in squares, stitched together
    vec2 q=p/44.; vec2 e=abs(fract(q)-.5); al=mix(lin(vec3(.33,.45,.38)),lin(vec3(.38,.50,.42)),mod(floor(q.x)+floor(q.y),2.)); float m=max(e.x,e.y), a=e.x>e.y?p.y:p.x; al*=1.-.35*ssf(.490,.496,m); float st=lnp(m-.478,.004,fwidth(m))*dash(a/2.6,.6,max(fwidth(p.x),fwidth(p.y))/2.6); al=mix(al,lin(vec3(.90,.80,.55)),st); al*=.86+.28*b.g; }
  else if(id<13.5){ // 13 tin plates, screwed down
    vec2 q=p/30.; q.x+=.5*mod(floor(q.y),2.); vec2 e=abs(fract(q)-.5); float k=fract(sin(dot(floor(q),vec2(12.99,78.2)))*43758.); al=k<.4?lin(vec3(.62,.63,.60)):k<.75?lin(vec3(.56,.60,.58)):lin(vec3(.70,.58,.42)); float m=max(e.x,e.y); al*=1.-.5*ssf(.488,.494,m); vec2 r=(e-vec2(.44))*30.; float d=length(r); al=mix(al,al*.55,ssf(.95,.75,d)); al=mix(al,lin(vec3(.86,.72,.42)),ssf(.72,.6,d)); al*=.84+.3*b.g; }
  else if(id<14.5){ // 14 the floor of the clock case: walnut in a herringbone
    vec2 q=vec2(p.x+p.y,p.x-p.y)*.7071/9.; float k=mod(floor(q.x)+floor(q.y/3.),2.); vec2 e=abs(fract(k<.5?vec2(q.x,q.y/3.):vec2(q.x/3.,q.y))-.5); al=mix(lin(vec3(.40,.26,.19)),lin(vec3(.56,.38,.27)),fract(sin(dot(floor(q),vec2(3.1,7.7)))*437.)); al*=1.-.45*ssf(.46,.49,max(e.x,e.y)); al*=.8+.4*texture2D(uTex,p*vec2(.02,.15)).g; }
  else if(id<16.5){ // 15 canyon floor from torn sheets, 16 the same with a river cut through it
    al=sheets(p,lin(vec3(.87,.62,.42)),lin(vec3(.92,.72,.50)),lin(vec3(.83,.56,.38)),lin(vec3(.60,.35,.24)),.6,5.);
    if(id>15.5&&gUp<300.){ float c0=sin(v.z*.0135)*14.+sin(v.z*.033+2.)*5.; al=water(al,abs(v.x-c0),38.,p,lin(vec3(.95,.92,.80)),lin(vec3(.40,.70,.68)),lin(vec3(.25,.57,.60)),lin(vec3(.16,.44,.52))); } }
  else if(id<17.5){ // 17 the top of the clouds: cotton wool in long rolls that creep along
    float t=uTime*.012, n1=texture2D(uTex,p*.0030+vec2(t,t*.4),2.5).g, n2=texture2D(uTex,p*.0085-vec2(t*.7,0.),2.5).b, q=n1*.75+n2*.35, f=ssf(.34,.72,q); al=mix(lin(vec3(.66,.76,.90)),lin(vec3(.99,.98,.96)),f); al*=.95+.10*ssf(.45,.5,fract(q*7.)); return al*(.90+.2*b.g); }
  else if(id<19.5){ // 18 pressed snow with ski tracks, 19 the valley: felt meadow with snow left lying
    if(id<18.5){ al=sheets(p,lin(vec3(.90,.92,.96)),lin(vec3(.96,.96,.96)),lin(vec3(.86,.89,.96)),lin(vec3(.66,.70,.86)),.45,4.); float fw2=fwidth(p.x); for(int i=0;i<3;i++){ float k=float(i), xx=(i==0?wy.x:i==1?wy.y:wy.z)+9.*sin(p.y*.047+k*2.1), d=abs(abs(v.x-xx)-1.5); al=mix(al,lin(vec3(.62,.68,.86)),(1.-ssf(.34,.5+fw2,d))*.8); } }
    else { al=sheets(p,lin(vec3(.56,.70,.44)),lin(vec3(.63,.75,.48)),lin(vec3(.50,.65,.42)),lin(vec3(.36,.50,.32)),.5,4.); float k=texture2D(uTex,p*.0013+.3,4.).g+.12*texture2D(uTex,p*.009,3.).g, e=ssf(.625,.632,k); al=mix(al,lin(vec3(.50,.62,.62)),ssf(.612,.622,k)); al=mix(al,lin(vec3(.96,.96,.95)),e); } }
  else if(id<20.5){ // 20 looking down on the treetops: round leaf heads, layer over layer
    al=lin(vec3(.16,.30,.20)); for(int i=0;i<2;i++){ float s=i==0?1./34.:1./25.; vec2 q=p*s+float(i)*.37, c=floor(q); vec2 o=fract(sin(vec2(dot(c,vec2(12.9,78.2)),dot(c,vec2(39.3,11.1))))*43758.); vec2 dd=fract(q)-.5-(o-.5)*.3; float a=atan(dd.y,dd.x), rr=length(dd)*(1.+.10*sin(a*7.+o.x*9.)); vec3 cc=o.x<.4?lin(vec3(.36,.56,.32)):o.x<.75?lin(vec3(.44,.64,.36)):lin(vec3(.54,.70,.38)); float fw3=fwidth(rr)*.7; al*=1.-.35*(1.-ssf(.40,.50,length(dd-vec2(.05,-.07)))); al=mix(al,cc*.80,1.-ssf(.40-fw3,.40+fw3,rr)); al=mix(al,cc,1.-ssf(.29-fw3,.29+fw3,rr)); al=mix(al,cc*1.18,1.-ssf(.15-fw3,.15+fw3,rr)); } }
  else if(id<21.5){ // 21 moss banks and a wide jungle river
    al=sheets(p,lin(vec3(.46,.60,.34)),lin(vec3(.54,.67,.38)),lin(vec3(.40,.54,.32)),lin(vec3(.27,.38,.22)),.7,5.); float c0=sin(v.z*.0155)*17.+sin(v.z*.039+.6)*4.; al=water(al,abs(v.x-c0),36.,p,lin(vec3(.93,.95,.82)),lin(vec3(.46,.74,.64)),lin(vec3(.28,.60,.55)),lin(vec3(.17,.45,.46))); }
  else if(id<22.5){ // 22 the temple floor: worn slabs, moss in the joints
    vec2 q=p/vec2(22.,15.); q.x+=.5*mod(floor(q.y),2.); vec2 e=abs(fract(q)-.5); float k=fract(sin(dot(floor(q),vec2(12.99,78.2)))*43758.); al=k<.35?lin(vec3(.72,.68,.55)):k<.7?lin(vec3(.65,.62,.50)):lin(vec3(.77,.73,.60)); vec2 u=(.5-e)*vec2(22.,15.); float m=min(u.x,u.y), n1=texture2D(uTex,p*.012,2.).g; al=mix(al,lin(vec3(.42,.55,.30)),1.-ssf(.5,.62,m-n1*2.6+.6)); al=mix(al,lin(vec3(.22,.24,.17)),1.-ssf(.12,.3+fwidth(p.x),m)); }
  else al=vec3(1.,0.,1.);
  return al*gg; }
`;
const GF = COMMON + LANDG + `varying vec3 vL; varying vec3 vW; varying vec4 vSh; varying vec3 vNg;
void main(){ float SL=max(0.,dot(normalize(vNg),uSunD));
  #ifdef DRAIN
  { // the drain: a bent sheet of bare corrugated card with cut-paper water down the middle
    vec3 g=texture2D(uTex,vL.xz*.21).rgb; float a=abs(vL.x), t=uTime, st=clamp((a-4.)/13.,0.,1.); vec3 al=lin(vec3(.80,.62,.41))*mix(.50+.5*abs(sin(vL.z*3.1416/.7)),.80,smoothstep(.12,.36,fwidth(vL.z)))*(.8+.4*g.r);
    al=mix(al,lin(vec3(.80,.62,.41))*.42,step(fract(vL.z/14.),.02)); float w1=sin(vL.z*.21-t*1.4)*.5+sin(vL.z*.09+t*.6)*.5, w2=sin(vL.z*.27-t*2.1+1.)*.45; float ed=0.;
    if(a<3.7+w1*.6){ al=lin(vec3(.93,.90,.80)); ed=1.; } if(a<3.2+w1*.6){ al=lin(vec3(.44,.66,.66)); } if(a<2.2+w2){ al=lin(vec3(.30,.54,.58)); } if(a<1.0+w1*.5){ al=lin(vec3(.22,.44,.50)); } if(a<3.7+w1*.6) al*=.8+.4*g.r;
    float sh=shadow(vSh,vW,vL.y), nx=vL.x>0.?1.:-1.; float nl=max(.05,uSunD.y*(1.-.45*st)-nx*uSunD.x*st*.8); vec3 c=al*(uSunC*nl*sh+mix(uSkyC,uBounce,.4+.3*st)*.62); gl_FragColor=vec4(film(haze(c,vW)),1.); return; }
  #endif
 if(uDesk>.5&&vL.z<uLand.x-4.&&!(vL.z>uCany.x&&vL.z<uCany.y)){ vec2 p=vL.xz; vec3 g=texture2D(uTex,p*.21).rgb; float bw=31., bi=floor(p.x/bw+.5), bx=abs(fract(p.x/bw+.5)-.5)*bw, off=bi*37.3; vec2 q=vec2(p.x*.022+bi*.31,(p.y+off)*.0019); float w1=texture2D(uTex,q,-.5).g, w2=texture2D(uTex,q*vec2(3.1,2.2)+.4).b, w3=texture2D(uTex,vec2(p.x*.16,(p.y+off)*.008)).r; vec3 al=mix(lin(vec3(.80,.63,.45)),lin(vec3(.86,.70,.52)),smoothstep(.34,.66,w1)); al*=.84+.18*w2+.14*w3; al*=1.-.34*smoothstep(bw*.5-.55,bw*.5-.12,bx);
    float eg=.5*sin(p.y*.23)+.35*sin(p.y*.61+1.)+.3*(g.r-.5)*4.*.3, eh=.5*sin(p.x*.23)+.35*sin(p.x*.61+2.), a=abs(p.x), cz=abs(mod(p.y,60.)-30.); vec3 tp=lin(vec3(.90,.87,.79))*(.78+.44*g.r)*(.9+.2*w2), ln=lin(vec3(.62,.60,.60))*(.82+.36*g.r); vec2 fp=fwidth(p); float cs=smoothstep(8.6+eh*.35+fp.y*.6,8.4+eh*.35-fp.y*.6,cz), mn=smoothstep(8.6+eg*.35+fp.x*.6,8.4+eg*.35-fp.x*.6,a), sd=max(smoothstep(10.2,8.4,cz),smoothstep(10.2,8.4,a)); al*=1.-.20*sd; al=mix(al,tp*.96,cs); al=mix(al,al*.80,smoothstep(10.,8.5,a)*(1.-mn)*cs); al=mix(al,tp,mn);
    float dl=lnp(p.x,.42,fp.x)*dash(p.y/11.,.55,fp.y/11.)*step(10.,cz), dh=lnp(cz,.42,fp.y)*dash(p.x/11.,.55,fp.x/11.)*step(10.,a), zb=lnp(cz-11.6,2.2,fp.y)*lnp(p.x,7.6,fp.x)*dash(p.x/2.7+.25,.56,fp.x/2.7), zv=lnp(a-11.6,2.2,fp.x)*lnp(cz,7.6,fp.y)*dash(p.y/2.7+.25,.56,fp.y/2.7); al=mix(al,ln,max(max(dl,dh),max(zb,zv)));
    float sh=shadow(vSh,vW,0.); vec3 c=al*(uSunC*SL*sh+uSkyC*uTint*.60); gl_FragColor=vec4(film(haze(c,vW)),1.); return; }
 vec3 g=texture2D(uTex,vL.xz*.16).rgb, b=texture2D(uTex,vL.xz*.021).rgb; vec3 alb=lin(vec3(.52,.555,.56))*(.72+.56*g.r)*(.8+.4*b.g); alb*=1.+(g.b-.5)*.5;
  float cs=smoothstep(uCany.x,uCany.x+3.,vL.z)*(1.-smoothstep(uCany.y-3.,uCany.y,vL.z)); if(cs>.5){ float t=uTime, c0=sin(vL.z*.021)*3.+sin(vL.z*.05+1.)*1.4, a=abs(vL.x-c0), w1=sin(vL.z*.21-t*1.2)*.5+sin(vL.z*.09+t*.5)*.6, w2=sin(vL.z*.27-t*1.8+1.)*.5; vec3 sd=lin(vec3(.90,.70,.47)); float gg=(.76+.48*g.r)*(.84+.32*b.g); alb=sd; float band=abs(vL.x-c0*.6)-7.-sin(vL.z*.11)*1.6; if(band>0.) alb=lin(vec3(.86,.60,.40)); if(band>5.+sin(vL.z*.07)*1.5) alb=lin(vec3(.80,.50,.34)); if(a<4.6+w1) alb=lin(vec3(.95,.90,.78)); if(a<4.0+w1) alb=lin(vec3(.50,.70,.69)); if(a<2.8+w2) alb=lin(vec3(.34,.58,.61)); if(a<1.3+w1*.6) alb=lin(vec3(.25,.48,.53)); alb*=gg*(1.+(g.b-.5)*.4); float sh2=shadow(vSh,vW,0.); vec3 c2=alb*(uSunC*SL*sh2+uSkyC*.52); gl_FragColor=vec4(film(haze(c2,vW)),1.); return; }
  float ld=smoothstep(uLand.x-4.,uLand.x+8.,vL.z+3.*sin(vL.x*.11))*(1.-smoothstep(uLand.y-8.,uLand.y+4.,vL.z+3.*sin(vL.x*.13)));
  if(ld>.5&&uLand.z<1.5){ // open country, laid from big torn sheets. Contours run where one sheet ends on the next
    float gg=(.80+.40*g.r)*(1.+(g.b-.5)*.45), n1=texture2D(uTex,vL.xz*.0021,3.5).g+.3*texture2D(uTex,vL.zx*.0047+.3,3.5).g, q=n1*11., f=fract(q), fq=fwidth(q), ln=1.-smoothstep(0.,.10+fq,f), lv=mod(floor(q),3.); vec3 al, wy=ways(vL.z);
    if(uLand.z<.5){ // snow: pale sheets, and smooth ski runs that show the ways down
      al=mix(lin(vec3(.93,.94,.95)),lin(vec3(.985,.97,.93)),lv*.5); al=mix(al,lin(vec3(.70,.77,.87)),ln*.75);
      for(int i=0;i<3;i++){ float fi=float(i), cx=(i==0?wy.x:i==1?wy.y:wy.z)+sin(vL.z*.045+fi*2.)*2.5, a=abs(vL.x-cx), hw=9.+2.*sin(vL.z*.05+fi*3.); if(a<hw+1.1){ al=lin(vec3(.70,.78,.88)); } if(a<hw){ al=lin(vec3(1.,.985,.95)); float rb=abs(fract(a*.55)-.5); al*=1.-.10*smoothstep(.30,.42,rb)*(1.-smoothstep(.1,.4,fwidth(a))); float tr=min(abs(a-2.2-.6*sin(vL.z*.12+fi)),abs(a-3.3-.6*sin(vL.z*.12+fi))); al=mix(al,lin(vec3(.55,.68,.84)),1.-smoothstep(.10,.22+fwidth(a),tr)); } }
    } else { // jungle floor: layered greens, sandy paths through them, one river
      al=lv<.5?lin(vec3(.47,.66,.40)):lv<1.5?lin(vec3(.55,.73,.45)):lin(vec3(.64,.79,.50)); al=mix(al,lin(vec3(.28,.46,.29)),ln*.7);
      for(int i=0;i<2;i++){ float fi=float(i), cx=(i==0?wy.x:wy.z)+sin(vL.z*.05+fi*2.)*2., a=abs(vL.x-cx)+1.2*sin(vL.z*.31+vL.x*.2); if(a<9.6) al=lin(vec3(.40,.56,.33)); if(a<8.6) al=lin(vec3(.94,.85,.64)); if(a<4.6) al=lin(vec3(.98,.91,.74)); }
      float rx=vL.x-wy.y-sin(vL.z*.031)*4., a=abs(rx), t=uTime, w1=sin(vL.z*.17-t*.9)*.8+sin(vL.z*.07+t*.4)*.8, w2=sin(vL.z*.23-t*1.3+1.)*.8; if(a<13.+w1) al=lin(vec3(.96,.93,.80)); if(a<11.6+w1) al=lin(vec3(.52,.77,.74)); if(a<8.+w2) al=lin(vec3(.37,.66,.68)); if(a<4.+w1) al=lin(vec3(.28,.56,.62)); }
    al*=gg; float sh3=shadow(vSh,vW,0.); vec3 c3=al*(uSunC*SL*sh3+uSkyC*uTint*.62*gSky); gl_FragColor=vec4(film(haze(c3,vW)),1.); return; }
  { float id=-1.; if(vL.z>uLand2.x&&vL.z<uLand2.y) id=uLand2.z; if(vL.z>=uLand.x-6.&&vL.z<=uLand.y) id=uLand.z;
    if(id>22.5){ float sg=1., dd=distance(vW,cameraPosition), up=vW.y-uFloor; vec3 N=normalize(vNg), F=normalize(cross(dFdx(vW),dFdy(vW))), al; F*=F.y<0.?-1.:1.; if(F.y<.5) N=F; float cl=1.-smoothstep(3.,9.,up+4.*sin(vL.x*.05)*sin(vL.z*.043)); if(cl<1.) al=groundM(vL,vW.y,N,dd,sg); if(cl>0.){ float s2; vec3 c2=landG(17.,vL,g,b,s2)*1.06; al=mix(al,c2,cl); N=mix(N,vec3(0.,1.,0.),cl); sg=mix(sg,1.,cl); } float sh=shadow(vSh,vW,0.); sh=mix(sh,.55+.45*sh,cl); vec3 c=al*(uSunC*SL*sh*sg+uSkyC*uTint*mix(.46,.62,N.y)*mix(1.,sg,.35)); gl_FragColor=vec4(film(haze(c,vW)),1.); return; }
    if(id>1.5){ float sg=1.; gUp=uFloor<-9e5?0.:vW.y-uFloor; vec3 al=landG(id,vL,g,b,sg); float sh=shadow(vSh,vW,0.)*(1.+uSea*(net(vL.xz)-.35)*(1.-smoothstep(120.,260.,distance(vW,cameraPosition)))); vec3 c=al*(uSunC*SL*sh+uSkyC*uTint*.62*gSky)+al*uThru*.25; if(sg>1.) c+=uSunC*pow(max(0.,reflect(normalize(vW-cameraPosition),vec3(0.,1.,0.)).z*uSunD.z+.2),3.)*.0; gl_FragColor=vec4(film(haze(c,vW)),1.); return; } }
  float w=0.; w=max(w,step(abs(vL.x),.34)*step(fract(vL.z/11.),.5)); float cz=abs(mod(vL.z,60.)-30.); w=max(w,step(cz,2.6)*step(fract(vL.x/2.4+.25),.5)*step(abs(vL.x),40.)); w*=1.-step(cz,5.)*step(2.6,cz); alb=mix(alb,lin(vec3(.93,.90,.82))*(.8+.4*g.r),w);
  float sh=shadow(vSh,vW,0.); vec3 c=alb*(uSunC*SL*sh+uSkyC*.44*gSky); gl_FragColor=vec4(film(haze(c,vW)),1.); }`;
const SKF = COMMON + `uniform vec3 uDisc; uniform vec3 uSk[4]; uniform vec3 uSunK; varying vec3 vD; void main(){ vec3 d=normalize(vD); vec2 q=vec2(atan(d.x,d.z)*3.,d.y*3.4); vec3 g=texture2D(uTex,q*2.2).rgb,b=texture2D(uTex,q*vec2(.25,.6)).rgb; float z=d.y+(b.g-.5)*.12;
  vec3 c=mix(uSk[0],uSk[1],smoothstep(0.,.10,z)); c=mix(c,uSk[2],smoothstep(.06,.30,z)); c=mix(c,uSk[3],smoothstep(.30,.85,z)); c*=1.35; c*=.86+.28*g.r; c*=1.+(g.b-.5)*.3;
  float s=acos(clamp(dot(d,normalize(uDisc)),-1.,1.)); c*=1.-.28*smoothstep(.155,.125,length(vec2(s))+.012)*step(.120,s); vec3 o=uSunK*1.45*(.85+.3*g.r); c=mix(c,o*1.15,1.-smoothstep(.1185,.1205,s)); c=mix(c,o*.86,(1.-smoothstep(.1185,.1205,s))*smoothstep(.1125,.1135,s));
  c*=uTint; gl_FragColor=vec4(film(mix(c*1.05,uFogB,1.-smoothstep(-.02,.10,d.y))),1.); }`;
// one main colour per stretch of street, one quiet partner, a rare third. Never red.
const SCHEME = [['#eca283', '#f1e4c8', '#e0bf92'], ['#7fb3ad', '#f1e6cc', '#e6c594'], ['#8aaedb', '#f5ecd8', '#efd09c'], ['#f0bf66', '#f3e7cd', '#eca283']], FAC = ['win', 'none', 'slot', 'bare', 'win', 'none', 'tape', 'slot'];
const ORDER = ['kneeL', 'kneeR', 'legL', 'legR', 'hips', 'torso', 'armL', 'elbowL', 'armR', 'elbowR', 'head'];
const hash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };

function create(THREE, G) {
  const pack = G.pack, base = '', root = new THREE.Group(), U = { ...G.UB }, meshes = {}, all = [], C = h => new THREE.Color(h);
  const lin = h => { const c = C(h); return new THREE.Vector3(...[c.r, c.g, c.b].map(v => v * v * (v * .305306 + .682171) + v * .012523)); };
  const SH = G.small ? 1024 : 2048, HALF = 118, sunD = new THREE.Vector3(-.55, .74, -.30).normalize(); let kit, shRT, shCam, shKey = null, dirty = true, lastZ = -1e9, V0 = null, joints = {}, twine, sky, clouds, ground, drain, tris = 0;
  Object.assign(U, { uGT: { value: null }, uFast: { value: 0 }, uSki: { value: new THREE.Vector3() }, uGy: { value: 0 }, uTex: { value: null }, uShT: { value: null }, uShM: { value: new THREE.Matrix4() }, uBk: { value: new THREE.Vector4() }, uBg: { value: new THREE.Vector4() }, uShB: { value: null }, uShG: { value: null }, uSelf: { value: 1 }, uMn: { value: 0 }, uMv: { value: Array.from({ length: 30 }, () => new THREE.Vector4()) }, uShR: { value: SH }, uSunD: { value: sunD }, uSunC: { value: lin('#ffe6c4').multiplyScalar(2.95) }, uSkyC: { value: lin('#e6e6e0').multiplyScalar(1.08) }, uBounce: { value: lin('#ffe6c6').multiplyScalar(1.18) }, uFogA: { value: lin('#b4cbc6').multiplyScalar(.98) }, uFogB: { value: lin('#f6e4c2').multiplyScalar(1.12) }, uFogP: { value: new THREE.Vector4(55, .0060, .95, 0) }, uExp: { value: 1.0 }, uTime: { value: 0 }, uReady: { value: 0 }, uTw: { value: 1.1 }, uGold: { value: 0 }, uCany: { value: new THREE.Vector2(1e6, 1e6) }, uLand: { value: new THREE.Vector3(1e6, 1e6, 0) }, uLand2: { value: new THREE.Vector3(1e6, 1e6, 0) }, uOpen: { value: 0 }, uLow: { value: .25 }, uPull: { value: -6 }, uRa: { value: lin('#f1e6cb') }, uRb: { value: lin('#cdb58a') }, uThru: { value: new THREE.Vector3() }, uDesk: { value: 0 }, uAC: { value: null }, uAL: { value: null }, uSea: { value: 0 }, uSk: { value: ['#f2cc9e', '#f5d6a8', '#9eccc4', '#66a6b0'].map(lin) }, uSunK: { value: lin('#f6b545') }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uWays: { value: Array.from({ length: 20 }, () => new THREE.Vector3(48, 0, -48)) }, uWz: { value: 0 }, uLit: { value: 0 }, uDisc: { value: new THREE.Vector3(.10, .27, 1).normalize() } });
  const mat = (defines = {}, extra = {}) => new THREE.ShaderMaterial({ uniforms: U, defines, vertexShader: G.BGL + V, fragmentShader: 'uniform float uTw; uniform vec3 uRa; uniform vec3 uRb;\n' + F, extensions: { derivatives: true }, ...extra });
  const depthM = new THREE.ShaderMaterial({ uniforms: U, vertexShader: G.BGL + V, fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }', side: THREE.DoubleSide, colorWrite: false });
  const DS = {}, depthS = o => DS[o.uuid] ||= (() => { const m = depthB.clone(); m.uniforms = U; m.defines = { ...o.material.defines }; return m; })(), depthB = new THREE.ShaderMaterial({ uniforms: U, vertexShader: G.BGL + FR + 'uniform float uTime; void main(){ mat4 m=modelMatrix*instanceMatrix; vec3 P0=position;\n#ifdef SPIN\nfloat sa=uTime*SPIN*(mod(floor(FRZ/7.),2.)<1.?1.:-1.)+FRX, sq=sin(sa), cq=cos(sa); P0=(SPINY>0.?mat3(cq,0.,-sq,0.,1.,0.,sq,0.,cq):mat3(cq,sq,0.,-sq,cq,0.,0.,0.,1.))*P0;\n#endif\n vec3 w=(m*vec4(P0,1.)).xyz; w.y+=uLevel*(bendY(m[3].z)-bendY(w.z)); w=bendP(w); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }', side: THREE.DoubleSide, colorWrite: false });
  let M;
  const framed = (m, n) => { m.fr = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); m.geometry.setAttribute('aFr', m.fr); m.lt = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).map((v, i) => i % 3 === 2 ? 2 : 0), 3); m.geometry.setAttribute('aLt', m.lt); m.base = m.sent = 0; m.full = true; for (const a of [m.instanceMatrix, m.instanceColor, m.fr, m.lt]) if (a) a.setUsage(THREE.DynamicDrawUsage); return m; };
  function pool(name, geo, n, material, cast = true) { const g = kit[geo].clone(); g.tris = kit[geo].tris; const m = new THREE.InstancedMesh(g, material, n); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); framed(m, n); m.count = 0; m.cap = n; m.cast = cast; m.frustumCulled = false; meshes[name] = m; all.push(m); root.add(m); return m; }
  const FM = new THREE.Matrix4(), FS = new THREE.Matrix4(); let FY = 0, FH = 0; // where the box stands that is being dressed: o has its middle counted along the way (x, z), the same in real space (X, Z), its heading, the height of the land (Y) and how that slopes (gx, gz)
  function at(o) { const c = Math.cos(o.head), n = Math.sin(o.head), X = o.X - G.zero.X, Z = o.Z - G.zero.Z, a = o.gx || 0, b = o.gz || 0; FY = o.Y; FH = o.head; if (o.place) PAL = PALS[PLACES[o.place]] || STRATA; const tx = X - o.x * c - o.z * n, tz = Z + o.x * n - o.z * c; FM.set(c, 0, n, tx, 0, 1, 0, o.Y, -n, 0, c, tz, 0, 0, 0, 1); FS.set(c, 0, n, tx, a, 1, b, o.Y - a * o.x - b * o.z, -n, 0, c, tz, 0, 0, 0, 1); }
  const turned = ry => Math.cos(FH + ry - G.sun) < -1e-4; // which of the two baked lights: the lamp stands behind this piece
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s3 = new THREE.Vector3(), WH = C('#ffffff');
  const SEEN = { n: 0, miss: {}, none: new Set() };
  // baked shadows: what each standing piece reads its shadow from. The key is where it stands, as it was asked for
  let SB = null; const NH = {}, keyOf = (n, x, y, z) => { let h = NH[n]; if (h === undefined) { h = 2166136261; for (let i = 0; i < n.length; i++) h = Math.imul(h ^ n.charCodeAt(i), 16777619); NH[n] = h; } for (const v of [x, y, z]) { h = Math.imul(h ^ Math.round(v * 32), 16777619); h ^= h >>> 13; } return h >>> 0; };
  function lit(m, n, x, y, z) { if (G.trace) G.trace(n, m, m.count, x, y, z); if (!SB) return; const i = SB.at.get(keyOf(n, x, y, z)); if (i === undefined) m.lt.setXYZ(m.count, 0, 0, 2); else m.lt.setXYZ(m.count, SB.uv[i * 2], SB.uv[i * 2 + 1], 1); }
  function put(name, x, y, z, sx, sy, sz, col = WH, ry = 0, rz = 0, rx = 0) { if (LB[name]) { lput(LB[name], x, y, z, sx, ry, sy, sz); return; } const m = meshes[name]; if (!m || m.count >= m.cap) { SEEN.miss[name] = m ? 'full' : 'not there'; return; } SEEN.n++; q.setFromEuler(e.set(rx, ry, rz, 'YXZ')); m4.compose(p.set(x, y, z), q, s3.set(sx, sy, sz)).premultiply(FM); m.setMatrixAt(m.count, m4); m.instanceColor.setXYZ(m.count, col.r, col.g, col.b); m.fr.setXYZ(m.count, FY, x, z); lit(m, name, x, y, z); m.count++; }
  const cols = SCHEME.map(a => a.map(C)), FAR = C('#dcc6a2'), WHITE = C('#f3ead6'), BREAK = C('#d92c1f'), PAPER = C('#ffffff'), KRAFT = C('#c99a63'), BIRCH = C('#e8cfa2'), STRATA = ['#94512f', '#ad6238', '#c67343', '#d57f52', '#dd9563', '#e6ad78', '#edc391', '#f3d8ac'].map(C), CREAM = C('#f3e7cd'), PAVE = C('#efdcb8'), TUBE = C('#c39a66'), LIGHT = C('#ffffff'), LEAF = ['#5f8f72', '#8aa262', '#d8a24a'].map(C), CARC = ['#d9b27a', '#c8663c', '#f0e4c8', '#5b8a86'].map(C), GREY = C('#e9dfc8'), tmp = new THREE.Color();
  // ---- one building: the box itself, the raw edge round its rim, lid flaps, and one idea per facade
  let secs = [], first = true; const FA0 = U.uFogA.value.clone(), FB0 = U.uFogB.value.clone(), FA1 = lin('#e2b991').multiplyScalar(1.0), FB1 = lin('#fbdfae').multiplyScalar(1.15);
  // air and shade of each land: far haze, haze toward the sun, tint of the shadow side
  const AIR = { street: [FA0, FB0, [1, 1, 1], .0060], canyon: [FA1, FB1, [1, 1, 1], .0060], mountain: [lin('#bdd2e6').multiplyScalar(1.05), lin('#fdf0da').multiplyScalar(1.15), [.93, 1.0, 1.16], .0040], jungle: [lin('#bcd8b8').multiplyScalar(1.0), lin('#fbf0c0').multiplyScalar(1.12), [.98, 1.04, .90], .0040] }, AT = new THREE.Vector3();
  // the newer lands carry their own light too: sun colour and strength, where it stands, sky light, bounce, how much shines through paper, the four sky colours
  const LG = { ice: 2, icecave: 2, icestream: 3, iceshaft: 2, dock: 4, yard: 5, harbor: 6, dunes: 7, sunken: 8, temple: 9, reef: 10, wrecks: 10, trench: 11, docks: 12, gears: 13, clock: 14, opencanyon: 15, gorge: 16, arches: 15, ridge: 17, slope: 18, valley: 19, treetops: 20, falls: 21, inside: 22, alps: 23, quay: 5.25 };
  const L0 = { sun: U.uSunC.value.clone(), dir: sunD.clone(), sky: U.uSkyC.value.clone(), bo: U.uBounce.value.clone(), thru: new THREE.Vector3(), sk: U.uSk.value.map(v => v.clone()), disc: U.uSunK.value.clone() };
  const air = (o) => ({ ...L0, ...o }), v3 = (h, k = 1) => lin(h).multiplyScalar(k);
  const ICE = { low: .52, fog: [v3('#86c8e2', 1.0), v3('#e4f6f3', 1.45)], tint: [.80, 1.0, 1.22], d: .0052, sun: v3('#fff1d2', 1.7), dir: new THREE.Vector3(.18, .62, .76).normalize(), sky: v3('#a9cfe4', .80), bo: v3('#7fb2d2', .62), thru: v3('#bfeaf6', 1.15), sk: ['#fdf3da', '#e4f1ee', '#a9d5e2', '#5f9dbd'].map(h => lin(h)), disc: lin('#fff4d8') };
  const LIT = { ice: air(ICE), icestream: air({ ...ICE, d: .0056 }), // under a closed roof: no sun at all, so nothing far away is lit through the ice. The cold light comes from the ice itself, and the distance goes blue and not white
    icecave: air({ ...ICE, low: .60, fog: [v3('#2f86bd', .80), v3('#8fd0ea', 1.0)], tint: [.84, 1.0, 1.18], d: .0034, sun: v3('#000000', 0), sky: v3('#cfeaf6', 1.35), bo: v3('#6fb0dc', .80), thru: v3('#8fd8f2', .5) }), iceshaft: air({ ...ICE, d: .0040, dir: new THREE.Vector3(.10, .86, .50).normalize(), sun: v3('#fff3dc', 2.3) }) };
  // the yard: early morning by the window, low cool sun, pink going to grey blue
  const YARD = { fog: [v3('#b9cfd6', 1.05), v3('#f7d9c8', 1.25)], tint: [.94, 1.0, 1.10], d: .0040, sun: v3('#ffe0c2', 2.9), dir: new THREE.Vector3(.62, .52, -.34).normalize(), sky: v3('#d5dfe8', 1.02), bo: v3('#f0d4c4', 1.0), thru: v3('#ffe6cc', .25), sk: ['#f6d3c2', '#f4dccb', '#c5d6dc', '#86aebf'].map(h => lin(h)), disc: lin('#fbf0dc') };
  Object.assign(LIT, { dock: air(YARD), yard: air(YARD), harbor: air({ ...YARD, sun: v3('#ffe0c2', 2.7) }) });
  // the desert: last hour of the day, sun low on the left, long violet shadows. Under it: dust lit by tea lights
  const DES = { fog: [v3('#d9a48c', 1.0), v3('#fbd39a', 1.25)], tint: [1.0, .93, 1.10], d: .0040, sun: v3('#ffcf96', 3.2), dir: new THREE.Vector3(.80, .44, -.30).normalize(), sky: v3('#b9a6c4', .95), bo: v3('#f0b58c', .95), thru: v3('#ffcf96', .2), sk: ['#fbd09a', '#f6bd94', '#c79bb0', '#7f7fae'].map(h => lin(h)), disc: lin('#fff0c8') };
  Object.assign(LIT, { dunes: air(DES), sunken: air(DES), temple: air({ ...DES, low: .45, fog: [v3('#a8644e', .85), v3('#ffca84', 1.25)], tint: [1.12, .96, .86], d: .0056, sun: v3('#ffd59a', 2.1), dir: new THREE.Vector3(.22, .74, .58).normalize(), sky: v3('#b98a86', .72), bo: v3('#e09a62', .85), thru: v3('#ffb35e', .5), sk: ['#ffcf90', '#f2b27c', '#a8707a', '#5a4468'].map(h => lin(h)) }) });
  // under water: light from straight above through cellophane, nets of it over everything, blue closing in
  const SEA = { fog: [v3('#5fb6bd', .95), v3('#a9e6dc', 1.15)], tint: [.95, 1.03, 1.08], d: .0050, sun: v3('#f0fbe6', 2.8), dir: new THREE.Vector3(-.18, .93, .32).normalize(), sky: v3('#bfe6e2', .98), bo: v3('#a9ccbd', .92), thru: v3('#bdf5e6', .55), sk: ['#a5e2d9', '#8ed6d3', '#6fc4cb', '#dff8ec'].map(h => lin(h)), disc: lin('#f6fff4'), sea: 1 };
  Object.assign(LIT, { reef: air(SEA), wrecks: air({ ...SEA, fog: [v3('#3f8fa3', .92), v3('#8fd2cf', 1.05)], sky: v3('#86c4cf', .85), sun: v3('#d6f7ee', 2.4), sk: ['#8dd0cf', '#76c0c6', '#56a5b5', '#c5efe6'].map(h => lin(h)) }), trench: air({ ...SEA, low: .8, fog: [v3('#17405f', .80), v3('#4f9fb0', .95)], d: .0062, sun: v3('#bfeaf0', 1.5), sky: v3('#6ba6c6', 1.15), bo: v3('#3a6b8c', .70), thru: v3('#7fd0de', .5), sk: ['#4e9cae', '#3a83a0', '#296a8d', '#a5e4e4'].map(h => lin(h)), sea: .45 }) });
  // the workshop: a skylight in pale fog, warm brass against verdigris. Inside the clock it's lamplight through the dial
  const STM = { fog: [v3('#b7bfae', 1.0), v3('#f2e3bd', 1.2)], tint: [1.0, 1.02, .98], d: .0044, sun: v3('#fff0cc', 2.9), dir: new THREE.Vector3(.44, .80, -.40).normalize(), sky: v3('#d8dccd', 1.0), bo: v3('#e2c69a', 1.0), thru: v3('#ffe6b0', .2), sk: ['#f3e4bf', '#e6dfc4', '#b9c8b8', '#8aa69c'].map(h => lin(h)), disc: lin('#fff8e0') };
  Object.assign(LIT, { docks: air(STM), gears: air({ ...STM, d: .0050 }), clock: air({ ...STM, low: .45, fog: [v3('#b0763e', .85), v3('#ffd998', 1.25)], tint: [1.03, 1.0, .95], d: .0056, sun: v3('#ffe9bd', 2.8), dir: new THREE.Vector3(-.25, .70, .66).normalize(), sky: v3('#dcc6a4', 1.05), bo: v3('#dcb083', 1.1), thru: v3('#ffc877', .5), sk: ['#ffdf9f', '#eebc7c', '#b07a52', '#6a4632'].map(h => lin(h)) }) });
  // canyon at full width: clear morning, low sun raking along the walls
  const CAN = { fog: [v3('#d9a886', 1.0), v3('#ffe3b4', 1.25)], tint: [1.0, .97, 1.03], d: .0036, sun: v3('#ffdca6', 3.1), dir: new THREE.Vector3(-.60, .62, -.38).normalize(), sky: v3('#c8c9d2', 1.0), bo: v3('#eaa878', 1.0), sk: ['#fbe0b0', '#f6d3a4', '#a9cdc6', '#5f9fae'].map(h => lin(h)), disc: lin('#fff3cc') };
  Object.assign(LIT, { opencanyon: air(CAN), arches: air({ ...CAN, dir: new THREE.Vector3(.58, .60, -.50).normalize(), fog: [v3('#d89a80', 1.0), v3('#ffd6a0', 1.25)] }), gorge: air({ ...CAN, fog: [v3('#c99b86', .95), v3('#f6dcb4', 1.15)], sun: v3('#ffe2b4', 2.7) }) });
  // mountains: thin cold air, sun high in front for the ridge, pink last light on the slope, clear noon in the valley
  const MTN = { fog: [v3('#b7cfe8', 1.05), v3('#fff0d8', 1.2)], tint: [.95, 1.0, 1.12], d: .0032, sun: v3('#fff0d4', 2.9), dir: new THREE.Vector3(.46, .60, .50).normalize(), sky: v3('#c3d6ee', 1.0), bo: v3('#dfe6f0', .95), sk: ['#fdeccd', '#dfe9ee', '#9cc3dd', '#4f8bb8'].map(h => lin(h)), disc: lin('#fffbe6') };
  Object.assign(LIT, { ridge: air({ ...MTN, dir: new THREE.Vector3(.60, .62, -.42).normalize() }), slope: air({ ...MTN, fog: [v3('#c3b9dc', 1.0), v3('#ffd3b4', 1.2)], sun: v3('#ffc89a', 3.0), dir: new THREE.Vector3(-.66, .44, -.30).normalize(), sky: v3('#bdbfdc', 1.28), bo: v3('#e6cfe0', 1.15), sk: ['#ffd9b0', '#f7c3b4', '#b3a9d6', '#6a78b8'].map(h => lin(h)), disc: lin('#fff0c8') }), valley: air({ ...MTN, dir: new THREE.Vector3(.50, .74, -.36).normalize() }) });
  // jungle: green light through leaves up in the treetops, mist over the river, oil lamps inside the temple
  const JUN = { fog: [v3('#a9cfa4', 1.0), v3('#fbf3c0', 1.2)], tint: [.98, 1.04, .92], d: .0040, sun: v3('#fff0b4', 2.9), dir: new THREE.Vector3(.44, .76, -.36).normalize(), sky: v3('#c4dcbc', .95), bo: v3('#cfd69a', .9), thru: v3('#dff08a', .35), sk: ['#f9f0bd', '#dfeab9', '#a5cfae', '#5f9f94'].map(h => lin(h)), disc: lin('#fffbe0') };
  Object.assign(LIT, { treetops: air({ ...JUN, d: .0029 }), falls: air({ ...JUN, fog: [v3('#a2cfc6', 1.0), v3('#eef7dc', 1.2)], d: .0050, sky: v3('#bfdcd4', 1.0) }), inside: air({ ...JUN, low: .45, fog: [v3('#5f7a5c', .85), v3('#f0d58c', 1.15)], tint: [1.0, 1.02, .94], d: .0056, sun: v3('#ffeaa8', 2.2), dir: new THREE.Vector3(.20, .74, .58).normalize(), sky: v3('#93a88c', .85), bo: v3('#c9a866', .85), thru: v3('#cfe07a', .4), sk: ['#f4dc98', '#cfcf92', '#7f9a72', '#3f5a4c'].map(h => lin(h)) }) });
  const DESK = air({ fog: [v3('#8a93b4', .80), v3('#efb79c', 1.05)], tint: [.92, .98, 1.16], d: .0040, sun: v3('#ffdba6', 3.5), dir: new THREE.Vector3(-.52, .72, -.46).normalize(), sky: v3('#b9c4e2', 1.22), bo: v3('#efbb8c', 1.18), sk: ['#f6bf92', '#e8a890', '#8f8fb8', '#465a8e'].map(h => lin(h)), disc: lin('#ffd27a') });
  LG.drain = 16; const UNDER = { low: .5, fog: [v3('#7d5f4c', .9), v3('#f0bd84', 1.1)], tint: [1.0, .98, 1.02], d: .0050, sun: v3('#ffd9a0', 2.2), dir: new THREE.Vector3(-.28, .80, .52).normalize(), sky: v3('#c9b49c', .80), bo: v3('#d39a66', .80), thru: v3('#ffc987', .3), sk: ['#ffdfa8', '#eebf88', '#b48a70', '#6f5a5c'].map(h => lin(h)) };
  Object.assign(LIT, { tube: air(UNDER), drain: air({ ...UNDER, fog: [v3('#5f7472', .9), v3('#d8d3a8', 1.1)], tint: [.96, 1.02, 1.04], sky: v3('#a9bdb4', .80), bo: v3('#b79a74', .75) }) });
  LIT.alps = LIT.ridge; LIT.quay = LIT.harbor;
  for (const k in LIT) AIR[k] = [LIT[k].fog[0], LIT[k].fog[1], LIT[k].tint, LIT[k].d];
  let litN = null;
  const secAt = z => { for (const c of secs) if (z >= c.z0 && z < c.z1) return c; return null; };
  const paint = (z, h) => { const c = secAt(z), i = Math.floor((c ? c.z0 : z) / 170 + 40) % 4; return cols[i][h < .66 ? 0 : h < .92 ? 1 : 2]; };
  // set pieces the level names. The landmark itself is one mesh; its other boxes are only there to be hit
  function setPiece(s) {
    if (s.role === 'part') return true; if (s.piece) { const q = Array.isArray(s.ps) ? s.ps : [s.ps || 1, s.ps || 1, s.ps || 1]; put(s.piece, s.x - (s.ox || 0), s.py, s.z - (s.oz || 0), q[0], q[1], q[2], WH, s.turn || 0); return true; } if (s.lm) { put('lm_' + s.lm, s.x - (s.ox || 0), s.y - s.hy, s.z - (s.oz || 0), s.lk || 1, s.lk || 1, s.lk || 1, WH, s.flip ? Math.PI : 0); return true; }
    const y1 = s.y + s.hy, y0 = s.y - s.hy, w = 2 * s.hx, d = 2 * s.hz;
    if (s.role === 'overpass') { // a road folded from card, cars on it, bare edge underneath
      put('box', s.x, s.y, s.z, w, 2 * s.hy, d, CREAM); put('rim', s.x, y0 + .8, s.z, w, 1, d); for (const k of [1, -1]) put('box', s.x, y1 + .45, s.z + k * (s.hz - .3), w, .9, .6, CREAM); for (let x = s.x - s.hx + 8; x < s.x + s.hx - 4; x += 13) { const h = hash(x, s.z); if (h > .4) put('car', x, y1, s.z + (h > .7 ? 1 : -1) * d * .22, 1, 1, 1, CARC[Math.floor(h * 991) % 4], (h > .7 ? 1 : -1) * Math.PI / 2); } return true; }
    if (s.role === 'pillar') { put('box', s.x, s.y, s.z, w, 2 * s.hy, d, cols[0][2]); for (const k of [1, -1]) put('bare', s.x + k * s.hx, s.y, s.z, 1, 2 * s.hy - 1, d * .7, WH, k > 0 ? 0 : Math.PI); return true; }
    if (s.role === 'skybridge') { put('box', s.x, s.y, s.z, w, 2 * s.hy, d, paint(s.z, 0)); put('rim', s.x, y1 + .02, s.z, w, 1, d); for (const k of [1, -1]) put('glow', s.x, s.y, s.z + k * s.hz, 1, 2 * s.hy * .34, w * .86, LIGHT, k * -Math.PI / 2); return true; }
    if (s.role === 'fork') { const y = Math.min(y1 - 8, Math.max(y0 + 14, 30)); put('sign_fork', s.x, y, s.z - s.hz - .02, Math.min(1.4, w / 27), Math.min(1.4, w / 27), 1); return false; }
    return false;
  }
  // a canyon wall box: a stack of torn sheets, dark at the river and pale at the rim, with a bare fluted sheet now and then
  const PALS = Object.fromEntries(Object.entries({ ice: '#1f5f94 #2b74a8 #3f8dbd #5ca6cf #7fbedd #a3d3e6 #c8e6ef #e8f4f4', yard: '#33516a #40627c #5b7c8c #7d9698 #a3aea2 #c6bfa4 #dcd2b4 #ece3c9', dunes: '#a8744c #b98657 #c89866 #d5a975 #dfb985 #e8c897 #f0d6aa #f6e3c0', temple: '#6d4457 #80505c #935f62 #a87268 #bb8871 #cc9f7e #dbb590 #e9cda8', reef: '#37788a #478d98 #62a3a1 #86b8a5 #aac9a8 #cbd6ae #e0ddb8 #efe8ca', trench: '#17364f #1f4862 #2a5b75 #3a7086 #4f8796 #6b9fa5 #8cb7b3 #b3d0c4', steam: '#5a3b2b #6f4933 #86593b #9c6b43 #b0804f #c2965f #d3ae76 #e4c794', mount: '#5a6c86 #6b7f99 #8094ab #98aabd #b2c1cf #ccd7df #e3e9ec #f7f5ee', jungle: '#4b4a33 #5a5b3a #6b6e42 #7e814c #93955a #a8a86c #bdbb82 #d2ce9c' }).map(([k, v]) => [k, v.split(' ').map(C)])), PLACES = { ice: 'ice', icecave: 'ice', icestream: 'ice', iceshaft: 'ice', dock: 'yard', yard: 'yard', harbor: 'yard', dunes: 'dunes', sunken: 'dunes', temple: 'temple', reef: 'reef', wrecks: 'reef', trench: 'trench', docks: 'steam', gears: 'steam', clock: 'steam', ridge: 'mount', slope: 'mount', valley: 'mount', treetops: 'jungle', falls: 'jungle', inside: 'jungle' }; let PAL = STRATA;
  const RED = C('#e2675f'), strata = y => PAL[Math.max(0, Math.min(7, Math.floor(y / 11 + hash(Math.floor(y / 2.4), 7) * 1.6)))];
  function rock(s, fp) { const y0 = s.y - s.hy, y1 = s.y + s.hy, d = 2 * s.hz;
    if (!s.side) { const T0 = (fp > 220 ? 5.2 : fp > 110 ? 2.6 : 1.3) * (s.tall ? 2.6 : 1); for (let y = y0, i = 0; y < y1 - .1; y += T0, i++) { const t = Math.min(T0, y1 - y), k = hash(s.z, i) * .5; put(i % 4 === 2 ? 'boxf' : 'box', s.x, y + t / 2, s.z, 2 * s.hx, t, d - k, strata(y + 6)); } return; }
    const lo = fp > (s.hy > 120 ? 50 : 95), T_ = fp > (s.hy > 120 ? 130 : 210) ? 9.6 : lo ? 4.8 : 2.4, sd = s.side, fx = s.x - sd * s.hx, ry = sd > 0 ? Math.PI : 0; put('box', s.x + sd * 2.1, s.y - .3, s.z, 2 * s.hx - 3.8, 2 * s.hy - .6, d - .5, strata(y1 - 2));
    for (let k = Math.floor(y0 / T_ + .01); k * T_ < y1 - .3; k++) { const a = Math.max(y0, k * T_), b = Math.min(y1, (k + 1) * T_); put(lo ? 'sheetfar' : 'sheet', fx, a, s.z, 1, b - a, d + .3, strata(a + .1), ry); } }
  // ---- the baked city: every building box gets the packaging that fits it best
  // ---- the rope
  const ROPE = { r: .05 }, ROPES = { string: ['#f1e6cb', '#cdb58a', .05] };
  const RN = 84, RS = 7, rc = Array.from({ length: RN + 1 }, () => new THREE.Vector3()), ra = new THREE.Vector3(), rb = new THREE.Vector3(), rt = new THREE.Vector3();
  function ropeTube() { const g = new THREE.BufferGeometry(), n = (RN + 1) * (RS + 1), ix = []; for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * w), w)); for (let i = 0; i < RN; i++) for (let j = 0; j < RS; j++) { const a = i * (RS + 1) + j, b = a + RS + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, extensions: { derivatives: true }, side: THREE.DoubleSide, vertexShader: 'varying vec3 vN; varying vec3 vW; varying vec2 vU; void main(){ vN=normal; vU=uv; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }',
      fragmentShader: COMMON + 'uniform vec3 uRa; uniform vec3 uRb; uniform float uGold; varying vec3 vN; varying vec3 vW; varying vec2 vU; void main(){ vec3 N=normalize(vN), E=normalize(cameraPosition-vW); float e=max(0.,dot(N,E)), t=vU.y/.62+vU.x, w=fwidth(vU.y)/.62+1e-4, f=abs(fract(t)-.5), s=mix(smoothstep(.25-.06,.25+.06,f),.5,smoothstep(.35,1.1,w)), rib=mix(.80+.28*abs(sin(t*6.2832*2.)),.94,smoothstep(.12,.5,w)); vec3 a=mix(uRa,uRb,s)*rib; a=mix(a,mix(lin(vec3(1.,.86,.42)),lin(vec3(.95,.62,.12)),s),uGold); float d=.5+.5*dot(N,uSunD); vec3 c=a*(uSunC*d*d*.8+mix(uBounce,uSkyC,.5+.5*N.y)*.55)*mix(.30,1.06,smoothstep(.08,.72,e)); c+=a*uGold*.8; gl_FragColor=vec4(film(haze(c,vW)),1.); }' })); m.frustumCulled = false; m.name = 'rope'; root.add(m); return m; }
  function ropeSet(p) { const n = p.length - 1, g = ROPE.mesh.geometry, P = g.attributes.position, Q = g.attributes.normal, T = g.attributes.uv, eye = G.camera.position; for (let i = 0; i <= RN; i++) { const u = i / RN * n, k = Math.min(n - 1, Math.floor(u)), t = u - k, a = p[Math.max(0, k - 1)], b = p[k], c = p[k + 1], d = p[Math.min(n, k + 2)]; for (const e of ['x', 'y', 'z']) rc[i][e] = 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t); }
    let len = 0; for (let i = 0; i <= RN; i++) { const c = rc[i]; rt.subVectors(rc[Math.min(RN, i + 1)], rc[Math.max(0, i - 1)]); if (rt.lengthSq() < 1e-10) rt.set(0, 1, 0); rt.normalize(); if (!i) ra.set(0, 0, 1); ra.addScaledVector(rt, -ra.dot(rt)); if (ra.lengthSq() < 1e-4) { ra.set(1, 0, 0); ra.addScaledVector(rt, -ra.dot(rt)); } ra.normalize(); rb.crossVectors(rt, ra); if (i) len += c.distanceTo(rc[i - 1]); const d = c.distanceTo(eye), w = Math.max(Math.min(ROPE.r, .006 + .0052 * d), .0015 * d);
      for (let j = 0; j <= RS; j++) { const h = j / RS * 6.28318530718, x = Math.cos(h), y = Math.sin(h), o = i * (RS + 1) + j, nx = ra.x * x + rb.x * y, ny = ra.y * x + rb.y * y, nz = ra.z * x + rb.z * y; Q.setXYZ(o, nx, ny, nz); P.setXYZ(o, c.x + nx * w, c.y + ny * w, c.z + nz * w); T.setXY(o, j / RS, len); } } P.needsUpdate = Q.needsUpdate = T.needsUpdate = true; ROPE.w = 2 * Math.min(ROPE.r, .006 + .0052 * rc[0].distanceTo(eye)); }
  // rope skins: every one has a core (two colours, half thickness in metres, metres for one twist) and most have things threaded on it: [piece, every so many metres, start, size]
  const BEADS = {}; let RK = null;
  Object.assign(ROPES, {
    thin: ['#ef7f22', '#1d2f55', .034, .5], // thin twine in orange and navy, for beating the dev time
    city: ['#3a2c24', '#241a16', .024, .4, [['rp_city', 1.15, 0, 1.25]]],
    mountains: ['#2f8f96', '#f6ecd2', .055, .5, [['rp_mountains', .48, 0, .8], ['rp_mountains_hook', 3.36, 1.2, 1.5]]],
    desert: ['#b06c3c', '#6b3a20', .055, .5, [['rp_desert', .5, 0, .85]]],
    ice: ['#3f93c4', '#e2f3f6', .036, .8, [['rp_ice', .62, 0, 1.15]]],
    jungle: ['#6f4a30', '#4f8a4a', .050, 1.4, [['rp_jungle', .7, 0, .9]]],
    dunes: ['#efe2c2', '#c9a878', .028, .4, [['rp_dunes', .62, 0, .95]]],
    shipyard: ['#76828d', '#454f58', .028, .5, [['rp_shipyard', .36, 0, 1.15]]],
    atlantis: ['#2f9aa6', '#f7f0ea', .024, .4, [['rp_atlantis', .62, 0, 1.15]]],
    steam: ['#a87a2c', '#6d4a16', .030, .5, [['rp_steam', .3, 0, .85]]] });
  function addRopes(pack) { const k = unpackKit(THREE, pack.meta, pack.bin), m = mat({ NOBEND: 1, SOLO: 1 }); Object.assign(kit, k); for (const n in k) { BEADS[n] = pool(n, n, 110, m, false); const i = all.indexOf(BEADS[n]); if (i >= 0) all.splice(i, 1); BEADS[n].visible = false; } }
  // threads them on the drawn line, only as far as he can make them out (34 m from the camera); beyond that the core goes on alone. They sit still on the rope: counted from the pin, not from his hand
  const bz = new THREE.Vector3(), by = new THREE.Vector3(), bx = new THREE.Vector3(), bp = new THREE.Vector3(), bm = new THREE.Matrix4();
  function beads(pts) { for (const n in BEADS) { BEADS[n].count = 0; BEADS[n].visible = false; } const list = RK && RK[4]; if (!pts || !list || pts.length < 2) return; let total = 0; for (let i = 0; i + 1 < pts.length; i++) total += pts[i].distanceTo(pts[i + 1]);
    list.forEach(([n, step, start, size]) => { const m = BEADS[n]; if (!m) return; let s = (total - start) % step, no = Math.round((total - start - s) / step), run = 0; m.visible = true;
      for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], l = a.distanceTo(pts[i + 1]); if (l < 1e-4) continue; bz.subVectors(pts[i + 1], a).multiplyScalar(1 / l); by.set(0, 1, 0).addScaledVector(bz, -bz.y); if (by.lengthSq() < .02) by.set(0, 0, 1).addScaledVector(bz, -bz.z); by.normalize(); bx.crossVectors(by, bz);
        for (; s < run + l && m.count < m.cap; s += step, no--) { if (s < .25) continue; bp.copy(a).addScaledVector(bz, s - run); const d = bp.distanceTo(G.camera.position); if (d > 34) { i = pts.length; break; } const z = size * Math.max(1, Math.min(1.5, d / 15)) * Math.min(1, (34 - d) / 5); bm.makeBasis(bx, by, bz); if (n === 'rp_shipyard' && no % 2) bm.makeBasis(by, bx.clone().negate(), bz); bm.scale(s3.set(z, z, n === 'rp_mountains' || n === 'rp_desert' || n === 'rp_steam' || n === 'rp_jungle' || n === 'rp_shipyard' ? size : z)); bm.setPosition(bp); m.setMatrixAt(m.count, bm); m.instanceColor.setXYZ(m.count, 1, 1, 1); m.count++; } run += l; }
      m.visible = m.count > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }); }
  function ropeSkin(k) { RK = ROPES[k] || null; }
  const ropeSize = r => { ROPE.r = r || ROPES.string[2]; };
  function ropeKind(k) { const q = ROPES[k] || ROPES.string; U.uRa.value.copy(lin(q[0])); U.uRb.value.copy(lin(q[1])); ROPE.r = q[2]; }
  // ---- wind: hoops with ribbons, strips of tissue paper running up the current, paper wings on his back
  const fx = {}, fxm = (n, cap, m, cast = false) => { const x = new THREE.InstancedMesh(kit[n].clone(), m, cap); x.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); framed(x, cap); x.count = 0; x.cap = cap; x.cast = cast; x.frustumCulled = false; root.add(x); return x; };
  const wz = new THREE.Vector3(0, 0, 1), fq = new THREE.Quaternion(), fv = new THREE.Vector3(), fs = new THREE.Vector3(), fm = new THREE.Matrix4();
  // rings: [{ x, y, z, tx, ty, tz, hit }], at(z, out) gives the middle of the current and its direction, from z0 to z1
  function windSet(o) { if (fx.strips) { root.remove(fx.strips); fx.strips.geometry.dispose(); fx.strips = null; } fx.W = o; if (!o) { if (fx.hoop) fx.hoop.count = fx.ribs.count = 0; return; }
    fx.hoop ||= fxm('fx_hoop', 10, M.card, true); fx.ribs ||= fxm('fx_ribs', 10, mat({ SWAY: '2.6', SWAYS: '11.' }));
    const S = 11, N = Math.ceil((o.z1 - o.z0) / 7), P = [], A = [], ix = [], c = {}; for (let i = 0; i < S; i++) { const inn = i > 7, r0 = inn ? 5.2 : 11.5 + (i % 3) * 1.5, g0 = i * 2.39996, w = inn ? .26 : .55, sp = inn ? 1.45 : .8 + (i % 4) * .12, b = P.length / 3;
      for (let j = 0; j <= N; j++) { const z = o.z0 + (o.z1 - o.z0) * j / N; o.at(z, c); G.way(z, c); const hc = Math.cos(c.head), hn = Math.sin(c.head); const g = g0 + (z - o.z0) * (inn ? .02 : .0135), rr = r0 + .9 * Math.sin(z * .05 + i), ca = Math.cos(g), sa = Math.sin(g); for (const e of [-1, 1]) { const a = ca * rr - sa * e * w; P.push(c.X + hc * a, c.y + sa * rr + ca * e * w, c.Z - hn * a); A.push(z - o.z0, e, sp, i * .37, ca * hc, sa, -ca * hn); } if (j) { const q = b + j * 2; ix.push(q - 2, q - 1, q, q - 1, q + 1, q); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); const ib = new THREE.InterleavedBuffer(new Float32Array(A), 7); g.setAttribute('aS', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('aD', new THREE.InterleavedBufferAttribute(ib, 3, 4)); g.setIndex(ix);
    fx.strips = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: G.BGL + 'uniform float uTime; attribute vec4 aS; attribute vec3 aD; varying vec4 vS4; varying float vD; varying float vF; void main(){ float f=sin(aS.x*.33-uTime*13.*aS.z+aS.w*9.); vec3 w=(modelMatrix*vec4(position+aD*f*.55,1.)).xyz; vS4=aS; vF=f; vD=distance(w,cameraPosition); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
      fragmentShader: 'uniform float uTime; varying vec4 vS4; varying float vD; varying float vF; uniform vec3 uSunC; uniform vec3 uSkyC; vec3 film(vec3 x){ x*=.80; return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2)); } void main(){ float L=vS4.z>1.3?46.:92., u=fract((vS4.x-uTime*82.*vS4.z)/L+vS4.w), k=u/.52; if(k>1.) discard; float w=pow(sin(3.14159*k),.45), e=abs(vS4.y)/max(w,.01); if(e>1.) discard; vec3 c=vS4.y/max(w,.01)>.30&&vS4.z<1.3?vec3(.17,.09,.56):vec3(.96,.94,.90); c*=(uSkyC*.75+uSunC*(.34+.16*vF)); float a=smoothstep(7.,24.,vD)*(1.-smoothstep(230.,360.,vD))*(vS4.z>1.3?.80:.92); gl_FragColor=vec4(film(c),a); }', transparent: true, depthWrite: false, side: THREE.DoubleSide })); fx.strips.frustumCulled = false; fx.strips.cast = false; fx.strips.renderOrder = 4; root.add(fx.strips); }
  // every frame: next (the ring to fly at), z (his), k (1 fresh, 0 spent), left (seconds), back (his back, not bent yet), vel, bank
  function windFrame(dt, o) { const W = fx.W; if (W) { let n = 0; for (const q of W.rings) { if (q.hit || q.z < o.z - 8 || q.z > o.z + 620 || n >= 5) continue; const nx = q === o.next, t = U.uTime.value; fq.setFromUnitVectors(wz, fv.set(q.tx, q.ty, q.tz)); fx.hoop.fr.setXYZ(n, q.Y0, q.x, q.z); fx.ribs.fr.setXYZ(n, q.Y0, q.x, q.z); fm.compose(fv.set(q.X - G.zero.X, q.Y, q.Z - G.zero.Z), fq, fs.setScalar(nx ? 1 + .035 * Math.sin(t * 7) : .94)); fx.hoop.setMatrixAt(n, fm); fx.ribs.setMatrixAt(n, fm); const c = nx ? 1.25 : .9; fx.hoop.setColorAt(n, tmp.setRGB(c, c, c)); fx.ribs.setColorAt(n, tmp); n++; } for (const m of [fx.hoop, fx.ribs]) { m.count = n; m.fr.needsUpdate = m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } if (fx.strips) fx.strips.position.set(-G.zero.X, 0, -G.zero.Z); }
    if (!fx.wings) { const g = fx.wings = new THREE.Group(); fx.wl = new THREE.Mesh(kit.fx_wing, M.wing = mat({ SOLO: 1 })); fx.wr = new THREE.Mesh(kit.fx_wing, M.wing); fx.wr.scale.x = -1; for (const m of [fx.wl, fx.wr]) { m.frustumCulled = false; m.cast = false; g.add(m); } fx.kk = 0; root.add(g); }
    const on = o.left > 0 && o.back; fx.kk += ((on ? 1 : 0) - fx.kk) * Math.min(1, dt * (on ? 14 : 9)); fx.wings.visible = fx.kk > .03 && !!o.back; if (!fx.wings.visible) return; const t = U.uTime.value, last = o.left < 1 && on ? 1 : 0, fold = .16 + (1 - (on ? o.k : 0)) * .75 + last * .20 * Math.sin(t * 34) + .05 * Math.sin(t * 9);
    fx.wings.position.copy(o.back); fv.copy(o.vel).normalize(); fx.wings.up.set(0, 1, 0); fx.wings.lookAt(fs.copy(o.back).add(fv)); fx.wings.rotateZ(-(o.bank || 0)); fx.wings.scale.setScalar(1.02 * fx.kk); fx.wl.rotation.z = fold; fx.wr.rotation.z = -fold; }
  // ---- the speed power up: a catapult to fly through, with a kite over it to find it by
  function rushSet(o) { fx.R = o ? { ...o, t: -1, v: 0, p: -6 } : null; if (o) at(o); if (!o) { for (const n of ['pencils', 'band', 'kite', 'tail']) if (fx[n]) fx[n].count = 0; return; } fx.pencils ||= fxm('fx_pencils', 1, M.card, true); fx.band ||= fxm('fx_band', 1, mat({ BAND: 1 }), false); fx.kite ||= fxm('fx_kite', 1, M.card); fx.tail ||= fxm('fx_tail', 1, mat({ SWAY: '3.4', SWAYS: '3.' })); }
  function rushFrame(dt, z, taken) { const R = fx.R; if (!R) return; at(R); const see = R.z > z - 60 && R.z < z + 800, t = U.uTime.value; if (taken && R.t < 0) { R.t = 0; R.v = 150; } if (R.t >= 0) { R.t += dt; R.v += (-R.p * 420 - R.v * 5) * dt; R.p += R.v * dt; } else R.p = -6 + .25 * Math.sin(t * 5); U.uPull.value = R.p;
    for (const n of ['pencils', 'band', 'kite', 'tail']) fx[n].count = see ? 1 : 0; if (!see) return; const f = Math.max(1, (R.y - (R.floor || 0)) / 15); fm.makeScale(1, f, 1).setPosition(R.x, R.y, R.z); fx.pencils.setMatrixAt(0, fm.premultiply(FM)); fx.pencils.fr.setXYZ(0, FY, R.x, R.z); fm.makeTranslation(R.x, R.y, R.z); fx.band.setMatrixAt(0, fm.premultiply(FM)); fx.band.fr.setXYZ(0, FY, R.x, R.z);
    const up = R.t < 0 ? 0 : R.t * R.t * 60, d = Math.max(0, R.z - z), g = Math.max(1.15, Math.min(4.2, d / 135)), kx = R.x + 5 * Math.sin(t * .8), ky = R.y + 52 + 2.5 * Math.sin(t * 1.3) + up + 16 * (g - 1); fq.setFromEuler(fe.set(.25, 0, .16 * Math.sin(t * 1.1))); fm.compose(fv.set(kx, ky, R.z + 4), fq, fs.setScalar(g)); fx.kite.setMatrixAt(0, fm.premultiply(FM)); fx.kite.fr.setXYZ(0, FY, R.x, R.z); fm.compose(fv.set(kx, ky - 9 * g, R.z + 4), fq, fs.set(g, 1 , g)); fx.tail.setMatrixAt(0, fm.premultiply(FM)); fx.tail.fr.setXYZ(0, FY, R.x, R.z); for (const n of ['pencils', 'band', 'kite', 'tail']) fx[n].instanceMatrix.needsUpdate = fx[n].fr.needsUpdate = true; }
  const fe = new THREE.Euler();
  let BK = null; const LB = {}, BA = [], TOWEL = 7.61;
  // signs of use: what somebody printed on the pieces, stuck on them or wrote on them. All in one picture and one draw. Where there is room for one comes from tools/signs/spots.py; which one hangs there goes by where the piece stands, so two towers of a kind don't look the same
  const SG = { m: null, by: {}, spots: {}, on: [], off: { torn: 'cy ju bd sp sy' } }, sgA = new THREE.Vector3(), sgR = new THREE.Vector3(), sgU = new THREE.Vector3(), sgN = new THREE.Vector3(), sgM = new THREE.Matrix4();
  async function addSigns(o) { const T = await G.picture(o.picture), [W, H] = o.size; T.anisotropy = 4; T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter; T.premultiplyAlpha = false; T.needsUpdate = true;
    for (const n in o.signs) { const [w, h, x, y, pw, ph] = o.signs[n], q = { w, h, r: [x / W, 1 - (y + ph) / H, pw / W, ph / H] }, a = n.split('_')[0]; for (const k of /^torn/.test(n) ? SG.off.torn.split(' ') : [a]) (SG.by[k] ||= []).push(q); } SG.spots = o.spots;
    const g = new THREE.PlaneGeometry(1, 1), cap = 200, R = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); g.tris = 2; g.setAttribute('aR', R);
    const M = new THREE.ShaderMaterial({ uniforms: { ...U, uSg: { value: T } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, extensions: { derivatives: true },
      vertexShader: FR + 'attribute vec4 aR; varying vec2 vA; varying vec3 vN; varying vec3 vW; varying vec4 vSh; varying float vY; void main(){ mat4 m=modelMatrix*instanceMatrix; vec3 w=(m*vec4(position,1.)).xyz; vN=normalize(m[2].xyz); vA=aR.xy+aR.zw*uv; vY=w.y-FRY; vW=w; vSh=shv(w+vN*.4); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
      fragmentShader: COMMON + 'uniform sampler2D uSg; varying vec2 vA; varying vec3 vN; varying vec3 vW; varying vec4 vSh; varying float vY; void main(){ vec4 t=texture2D(uSg,vA); if(t.a<.03) discard; vec3 alb=pow(t.rgb,vec3(2.2)), N=normalize(vN); float sun=max(0.,dot(N,uSunD)), sh=shadow(vSh,vW,vY); vec3 amb=mix(uBounce,uSkyC,smoothstep(.30,.95,N.y*.5+.5))*uTint*.78*mix(.62,1.,smoothstep(-6.,46.,vY)); gl_FragColor=vec4(film(haze(alb*(uSunC*sun*sh+amb),vW)),t.a); }' });
    const m = new THREE.InstancedMesh(g, M, cap); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); framed(m, cap); m.rect = R; m.count = 0; m.cap = cap; m.cast = false; m.frustumCulled = false; m.renderOrder = 2; m.name = 'signs'; all.push(m); root.add(m); SG.m = m; dirty = true; }
  // m4 is where the piece was just put. Up to three on one piece, the big places first
  function signs(n, x, z, host, at) { const m = SG.m, L = SG.spots[n], B = SG.by[n.slice(0, 2)]; if (!m || !L || !B || z < lastZ - 60 - (V0.rear || 0) || z > lastZ + 330) return; let had = 0; const on = SG.on;
    for (let i = 0; i < L.length && had < 3 && m.count < m.cap; i++) { const h = hash(x * 0.37 + i * 3.1, z * 0.61 - i * 1.7); if (h > 0.55) continue; const s = L[i]; sgR.set(s[3], s[4], s[5]).transformDirection(m4); const kr = SGS(s[3], s[4], s[5]), ku = SGS(s[6], s[7], s[8]); let q = null, k = 0;
      for (let j = 0, a = Math.abs(Math.round(z / 23)) * 2 + Math.abs(Math.round(x / 17)) * 3 + had; j < B.length; j++) { const o = B[(a + j) % B.length], f = Math.min(1.5, s[9] * kr * 1.8 / o.w, s[10] * ku * 1.8 / o.h); if (f > 0.62 && !(had && (o === on[0] || o === on[1]))) { q = o; k = f; break; } } if (!q) continue; on[had] = q; if (k > 1) k = 1 + (k - 1) * hash(z, x + i);
      sgU.set(s[6], s[7], s[8]).transformDirection(m4); sgN.crossVectors(sgR, sgU).normalize(); sgU.crossVectors(sgN, sgR); const t = (hash(x + i, z * 1.3) - 0.5) * 0.09, c = Math.cos(t), b = Math.sin(t); sgA.set(s[0], s[1], s[2]).applyMatrix4(m4).addScaledVector(sgN, 0.12); const w = q.w * k, v = q.h * k;
      sgM.set((sgR.x * c + sgU.x * b) * w, (sgU.x * c - sgR.x * b) * v, sgN.x, sgA.x, (sgR.y * c + sgU.y * b) * w, (sgU.y * c - sgR.y * b) * v, sgN.y, sgA.y, (sgR.z * c + sgU.z * b) * w, (sgU.z * c - sgR.z * b) * v, sgN.z, sgA.z, 0, 0, 0, 1); m.setMatrixAt(m.count, sgM); m.rect.setXYZW(m.count, ...q.r); m.fr.setXYZ(m.count, FY, x, z); if (SB) m.lt.setXYZ(m.count, host.getX(at), host.getY(at), host.getZ(at)); m.count++; had++; } }
  const SGS = (a, b, c) => { const e = m4.elements; return Math.hypot(e[0] * a + e[4] * b + e[8] * c, e[1] * a + e[5] * b + e[9] * c, e[2] * a + e[6] * b + e[10] * c); }; // how much the piece is stretched that way
  function lput(q, x, y, z, s, ry, sy = s, sz = s) { const m = q.near; if (m.count >= m.cap) { SEEN.miss[m.name || "baked"] = "full"; return; } SEEN.n++; m4.makeRotationY(ry); m4.scale(s3.set(s, sy, sz)); m4.setPosition(x, y, z); m4.premultiply(FM); m.setMatrixAt(m.count, m4); m.instanceColor.setXYZ(m.count, turned(ry) ? -1 : 1, 1, 1); m.fr.setXYZ(m.count, FY, x, z); lit(m, q.id || 'baked', x, y, z); m.count++; if (q.id) signs(q.id, x, z, m.lt, m.count - 1);
    if (q.skirt && y < 1) { const k = q.sk; if (k.count < k.cap) { const a = q.skirt; m4.makeRotationY(ry); p.set(a[0] * s, 0, a[1] * s).applyMatrix4(m4); const X = p.x + x, Z = p.z + z; m4.scale(s3.set(a[2] * s, 1, a[3] * s)); m4.setPosition(X, .06, Z); m4.premultiply(FS); k.setMatrixAt(k.count, m4); k.rect.setXYZW(k.count, ...a[4]); k.rot.setXY(k.count, a[5], 0); k.count++; } } }
 const BN = [['match', 12], ['cards', 12], ['parcel', 22], ['tin', 22], ['tea', 34], ['bulbs', 34], ['crackers', 48], ['oil', 48], ['pasta', 64], ['tube', 64], ['trio', 84]], BWD = [['shoebox', 12], ['carton', 22], ['books', 22], ['crate', 34], ['cereal', 34, 1], ['toaster', 48], ['stack', 64], ['games', 64, 1]]; // 1: loud print, one to a stretch
  function bput(n, x, y, z, sx, sy, sz, turn, near) { const q = BK.p[n], m = near || !q.far ? q.near : q.far; if (m.count >= m.cap) { SEEN.miss[n] = 'full'; return; } SEEN.n++; const h = hash(x * 1.3, z), k = .93 + .12 * h; m4.makeScale(turn ? -sx : sx, sy, turn ? -sz : sz); m4.setPosition(x, y, z); m4.premultiply(FM); m.setMatrixAt(m.count, m4); m.instanceColor.setXYZ(m.count, k * (1 + .03 * (h - .5)) * (turned(turn ? Math.PI : 0) ? -1 : 1), k, k * (1 - .05 * (h - .5))); m.fr.setXYZ(m.count, FY, x, z); lit(m, n, x, y, z); m.count++;
    if (q.skirt && y < 1 && near) { const k = BK.sk; if (k.count < k.cap) { const s = q.skirt, t = turn ? -1 : 1; m4.makeScale(s[2] * sx * t, 1, s[3] * sz * t); m4.setPosition(x + s[0] * sx * t, .06, z + s[1] * sz * t); m4.premultiply(FS); k.setMatrixAt(k.count, m4); k.rect.setXYZW(k.count, ...s[4]); k.rot.setXY(k.count, s[5], 0); k.count++; } } }
  function bakedBuilding(s, fp) {
    const w = 2 * s.hx, h = 2 * s.hy, d = 2 * s.hz, y0 = s.y - s.hy, near = fp < 140; if (s.smash) return false;
    if (s.air !== undefined && s.boing) { bput('lantern', s.x, y0 - 2.5, s.z, w / 15, 1, d / 15, 0, near); return true; } if (s.market) { bput('towel', s.x, s.y + s.hy - TOWEL, s.z, w / 39, 1, d / 20, 0, near); return true; }
    if (h < 4) { if (y0 < 2 || w < 10) return false; bput('ruler', s.x, y0, s.z, w / 44, h / 2.6, d / 20, hash(s.x, s.z) > .5, near); return true; } if (w < 10 || h < 9) return false;
    if (y0 > 3) { put('box', s.x, y0 + .4, s.z, w - .6, .8, d - .6, KRAFT); }
    const wide = w > 30, L = wide ? BWD : BN, nz = Math.max(1, Math.round(d / 22)), dz = d / nz; if (wide && h > 74) { for (const k of [1, -1]) for (let i = 0; i < nz; i++) bput('trio', s.x + k * w / 4, y0, s.z - d / 2 + dz * (i + .5), w / 2 / 19.4, h / 84, dz / 20.7, (i + (k > 0)) % 2, near); return true; }
    let last = ''; for (let i = 0; i < nz; i++) { const z = s.z - d / 2 + dz * (i + .5); let best = null, bv = 9; for (const [n, H, loud] of L) { const v = Math.abs(Math.log(h / H)) + .30 * hash(z * .7 + H, s.x * .3 + n.charCodeAt(1) * 1.7) + (loud && hash(Math.floor(z / 90), 3) > .45 ? .4 : 0) + (n === last ? .25 : 0); if (v < bv) { bv = v; best = [n, H]; } } last = best[0]; bput(best[0], s.x, y0, z, w / (wide ? 41.3 : 19.4), h / best[1], dz / 20.8, hash(z, s.x) > .5, near); } return true; }
  async function loadBaked(b) { const { json: j, bin } = b, dv = new DataView(bin), [tc, tl] = await Promise.all([G.picture(b.color), G.picture(b.light, G.small ? 0.5 : 1)]); for (const t of [tc, tl]) { t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; } const land = Object.keys(j.pieces).some(n => /^(ic|sy|bd|at|sp|cx|cy|ct|mt|ju|t[ab])_/.test(n)), UU = land ? { ...U, uAC: { value: tc }, uAL: { value: tl } } : U; if (!land) { U.uAC.value = tc; U.uAL.value = tl; }
    const mk = (def = {}, ex = {}) => new THREE.ShaderMaterial({ uniforms: UU, defines: def, vertexShader: G.BGL + BV, fragmentShader: BF, extensions: { derivatives: true }, ...ex }), M1 = mk(land ? { LANDB: 1 } : {}), B = { p: {}, all: [] };
    for (const n in j.pieces) { const e = j.pieces[n], N = e.nv, P = new Float32Array(N * 3), O = new Float32Array(N * 3), A = new Float32Array(N * 2), Q = new Float32Array(N * 2), K = new Float32Array(N), ps = e.ps / 32767;
      for (let i = 0; i < N; i++) { const o = e.v + i * 20; for (let a = 0; a < 3; a++) { P[i * 3 + a] = dv.getInt16(o + a * 2, true) * ps; O[i * 3 + a] = dv.getInt8(o + 8 + a) / 127; } K[i] = dv.getUint8(o + 6); for (let a = 0; a < 2; a++) { A[i * 2 + a] = dv.getUint16(o + 12 + a * 2, true) / 65535; Q[i * 2 + a] = dv.getInt16(o + 16 + a * 2, true) / 256; } }
      const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.BufferAttribute(P, 3)); g0.setAttribute('normal', new THREE.BufferAttribute(O, 3)); g0.setAttribute('aA', new THREE.BufferAttribute(A, 2)); g0.setAttribute('aU', new THREE.BufferAttribute(Q, 2)); g0.setAttribute('aK', new THREE.BufferAttribute(K, 1));
      const pl = (k, cap) => { const g = g0.clone(), [o, c] = e[k]; g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin.slice(o, o + c * 2)), 1)); g.tris = c / 3; const m = new THREE.InstancedMesh(g, /spin$/.test(n) ? mk({ LANDB: 1, SPIN: /cog2/.test(n) ? '.58' : '.32', SPINY: /_yspin/.test(n) ? '1.' : '0.' }) : M1, cap); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); framed(m, cap); m.count = 0; m.cap = cap; m.cast = true; m.frustumCulled = false; m.name = n; all.push(m); B.all.push(m); root.add(m); return m; };
      const q = B.p[n] = { near: pl('i', /grass|scrub|flower|rocks|dwarf/.test(n) ? 280 : /face|lip/.test(n) ? 150 : 110), far: null }; if (land) q.near.cast = meshes[n] ? meshes[n].cast : true; else if (e.i[1] / 3 > 500) { q.far = pl('far', 90); q.far.cast = false; q.far.lod = true; } const [so, sc] = e.skirt; if (sc) { const ix = new Set(new Uint16Array(bin.slice(so, so + sc * 2))), v = [...ix].sort((a, b) => a - b), X = v.map(i => [P[i * 3], P[i * 3 + 2], A[i * 2], A[i * 2 + 1]]); // corner order: near left, near right, far left, far right
        const [a, b_, c, d] = X, rot = Math.abs(b_[2] - a[2]) < Math.abs(b_[3] - a[3]) ? 1 : 0; q.skirt = [(a[0] + b_[0]) / 2, (a[1] + c[1]) / 2, Math.abs(b_[0] - a[0]), Math.abs(c[1] - a[1]), [a[2], a[3], d[2] - a[2], d[3] - a[3]], rot]; } }
    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([.5, 0, -.5, -.5, 0, -.5, .5, 0, .5, -.5, 0, .5]), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2)); g.setIndex([0, 1, 3, 0, 3, 2]); g.tris = 2; const cap = 90, R = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4), Q = new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2); g.setAttribute('aR', R); g.setAttribute('aQ', Q);
      const m = new THREE.InstancedMesh(g, mk({ SKIRT: 1 }, { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.MultiplyBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), cap); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); framed(m, cap); m.rect = R; m.rot = Q; m.count = 0; m.cap = cap; m.cast = false; m.frustumCulled = false; m.renderOrder = 1; all.push(m); B.all.push(m); root.add(m); B.sk = m; }
    B.id = b.id; B.tex = [tc, tl]; if (land) { for (const n in B.p) LB[n] = { ...B.p[n], sk: B.sk, id: n }; BA.push(B); } else BK = B; dirty = true; }
  const KA = {}; let GM = null;
  // finished pieces that move freely: freely(null) or freely({ at, list }), called every frame. list: [name, x, y, z, turn, tilt, roll, size], x and z in metres on the stretch as for the show list, y from the land at (0, o.z), so a piece does not jump when it crosses an edge.
  // turn round y first, then tilt (positive: the top goes the way he flies), then roll. Up to 130 of one piece; one draw for each kind of piece in the list
  const LO = {};
  function freely(o) { for (const n in LO) if (LO[n]) { LO[n].count = 0; LO[n].visible = false; } U.uMn.value = 0; if (!o) return; const Y0 = o.at(0, o.z || 0).Y;
    for (const [n, x, y, z, a = 0, b = 0, c = 0, k = 1, bright = 1] of o.list) { const src = LB[n] ? LB[n].near : BK && BK.p[n] ? BK.p[n].near : meshes[n]; let m = LO[n]; if (m && src && m.src !== src) { const i = all.indexOf(m); if (i >= 0) all.splice(i, 1); root.remove(m); m.geometry.dispose(); m.dispose(); m = LO[n] = null; } if (!m) { if (!src) { SEEN.miss[n] = 'not there'; continue; } m = LO[n] = new THREE.InstancedMesh(src.geometry.clone(), src.material, 130); m.src = src; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(390).fill(1), 3); framed(m, 130); m.cap = 130; m.count = 0; m.cast = true; m.frustumCulled = false; m.own = true; root.add(m); all.push(m); }
      if (m.count >= 130) continue; const s = o.at(x, z); q.setFromEuler(e.set(b, s.head + a, c, 'YXZ')); m4.compose(p.set(s.X - G.zero.X, Y0 + y, s.Z - G.zero.Z), q, s3.set(k, k, k)); m.setMatrixAt(m.count, m4); m.fr.setXYZ(m.count, Y0, x, z); m.instanceColor.setXYZ(m.count, bright, bright, bright); m.count++; m.visible = true; casts(m.geometry, m4); }
    for (const n in LO) if (LO[n] && LO[n].count) LO[n].instanceMatrix.needsUpdate = LO[n].fr.needsUpdate = LO[n].instanceColor.needsUpdate = true; }
  // the avalanche: crumpled paper that rolls. One call a frame: slide({ at, z, x, half, t }) or slide(null)
  const AV = ['av_front_a', 'av_front_b', 'av_back_a', 'av_back_b', 'av_tail', 'av_ball', 'av_scrap'];
  function slideMat(roll) { return new THREE.ShaderMaterial({ uniforms: U, vertexShader: G.BGL + 'attribute vec4 aCol; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vD; uniform float uTime; void main(){ mat4 m=modelMatrix*instanceMatrix; vec3 p=position; vD=' + (roll ? 'mix(.60,1.,smoothstep(-2.,30.,p.y))' : '1.') + '; ' + (roll ? 'vec3 q=(m*vec4(p,1.)).xyz; float e=1.-smoothstep(19.,22.,abs(p.x)); float a=uTime*4.2-p.y*.11-p.z*.09+q.x*.07, k=(1.2+2.6*clamp(p.y/58.,0.,1.))*(.35+.65*e)*step(.5,p.y); p.z+=cos(a)*k*1.25; p.y+=sin(a)*k; ' : '') + 'vC=aCol.rgb; vN=normalize(mat3(m)*normal); vW=(m*vec4(p,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }',
    fragmentShader: COMMON + 'varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vD; void main(){ vec3 N=normalize(vN), a=lin(vC)*mix(vec3(.62,.70,1.),vec3(1.),vD)*(.35+.65*vD); if(!gl_FrontFacing) N=-N; float l=max(0.,dot(N,uSunD)); vec3 c=a*(uSunC*(.20+.52*l)+uSkyC*(.42+.16*N.y)); gl_FragColor=vec4(film(mix(haze(c,vW),c,.45)),1.); }' }); }
  function addSlide(pack) { const k = unpackKit(THREE, pack.meta, pack.bin), r = slideMat(true), s = slideMat(false); Object.assign(kit, k); for (const n of AV) { const m = pool(n, n, n === 'av_ball' ? 14 : n === 'av_scrap' ? 18 : 6, /ball|scrap/.test(n) ? s : r, /back/.test(n)); all.splice(all.indexOf(m), 1); } }
  function slide(o) { for (const n of AV) { meshes[n].count = 0; meshes[n].visible = !!o; } if (!o) return; const t = o.t, n = Math.max(1, Math.round((o.half || 66) / 22)), X0 = o.x || 0, big = o.s || 1, set = (name, x, z, y, sx, sy, sz, rx, ry, rz) => { const m = meshes[name], g = o.at(x, z); if (m.count >= m.cap) return; q.setFromEuler(e.set(rx, g.head + ry, rz, 'YXZ')); m4.compose(p.set(g.X - G.zero.X, g.Y + y, g.Z - G.zero.Z), q, s3.set(sx, sy, sz)); m.setMatrixAt(m.count++, m4); };
    for (let i = 0; i < n; i++) { const x = X0 + (i - (n - 1) / 2) * 44, b = (i * 7 + 3) % 2, h = big * (1 + .08 * Math.sin(t * .9 + i * 2.1)); set(b ? 'av_front_a' : 'av_front_b', x, o.z + 2 * Math.sin(t * 1.3 + i * 1.7), 0, 1, h, 1, 0, 0, 0); set(b ? 'av_back_b' : 'av_back_a', x, o.z - 9, 0, 1.04, h, 1, 0, 0, 0); set('av_tail', x, o.z - 9, 0, 1, h, 1, 0, 0, 0); }
    for (let i = 0; i < 14; i++) { const u = (t * (.42 + .03 * (i % 5)) + i * .381) % 1, w = X0 + ((i * 47) % 100 / 50 - 1) * n * 20, r = .35 + (i * 31 % 10) * .07; set('av_ball', w, o.z + 14 + 34 * u, r * 5 + 13 * Math.abs(Math.sin(u * 6.28 + i)) * (1 - u) - r * 9 * Math.max(0, u - .8) * 5, r, r, r, t * 6 + i, i, 0); }
    for (let i = 0; i < 18; i++) { const u = (t * (.5 + .04 * (i % 4)) + i * .27) % 1, w = X0 + ((i * 61) % 100 / 50 - 1) * n * 21; set('av_scrap', w, o.z + 4 + 26 * u, 24 + 34 * Math.sin(u * 3.14) + (i % 3) * 7, 1.1, 1.1, 1.1, t * 5 + i, t * 3 + i * 2, t * 2); }
    for (const n of AV) meshes[n].instanceMatrix.needsUpdate = true; }
  // the giant waterfall: torn paper strips that run down. Kit colour is code: red which strip, blue across it
  function fallMat(sand) { return new THREE.ShaderMaterial({ defines: sand ? { SAND: 1 } : {}, uniforms: U, side: THREE.DoubleSide, vertexShader: G.BGL + 'attribute vec4 aCol; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying vec3 vP; uniform float uTime; void main(){ mat4 m=modelMatrix*instanceMatrix; vec3 p=position; vP=p; vec3 n=normalize(mat3(m)*normal); vec3 w=(m*vec4(p,1.)).xyz; w+=n*sin(w.y*.13+uTime*5.+aCol.r*20.)*1.1; vC=aCol.rgb; vN=n; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
    fragmentShader: COMMON + 'varying vec3 vC; varying vec3 vN; varying vec3 vW; varying vec3 vP; float h1(float n){ return fract(sin(n)*43758.5453); } void main(){ float s=floor(vC.r*97.+.5)+step(.5,vC.b)*37.; float L=26.+h1(s)*22.; float run=vN.y>.5?vP.z*1.2:0.; float y=(vW.y+run+uTime*62.)/L+h1(s+4.)*9.; float tear=(abs(fract(vP.x*.21+s)-.5)+.35*abs(fract(vP.x*.83)-.5))*.16; float c=floor(y+tear), f=fract(y+tear); float k=h1(c*7.1+s); vec3 a=k<.34?vec3(.36,.66,.71):k<.60?vec3(.50,.76,.79):k<.78?vec3(.72,.87,.87):k<.88?vec3(.99,.985,.955):vec3(.22,.50,.58); \n#ifdef SAND\n a=k<.34?vec3(.83,.63,.40):k<.60?vec3(.89,.72,.49):k<.78?vec3(.95,.82,.62):k<.88?vec3(.99,.93,.78):vec3(.72,.51,.31);\n#endif\n a=mix(a,vec3(1.,.995,.96),smoothstep(.055,.045,f)*.85); a*=mix(.86,1.,smoothstep(1.,.90,f)); vec3 N=gl_FrontFacing?vN:-vN; vec3 q=lin(a)*(uSunC*(.24+.46*max(0.,dot(N,uSunD)))+uSkyC*.52); gl_FragColor=vec4(film(mix(haze(q,vW),q,.30)),1.); }' }); }
  function addFall(pack) { const k = unpackKit(THREE, pack.meta, pack.bin), w = fallMat(), r = slideMat(true), d = fallMat(true); Object.assign(kit, k); for (const n of ['sheet', 'lip', 'spout']) pool('sand_' + n, 'fall_' + n, n === 'sheet' ? 60 : 16, d, false); for (const n in k) pool(n, n, /sheet/.test(n) ? 90 : 24, /foam/.test(n) ? r : w, false); dirty = true; }
  function addKit(id, pack) { const more = pack ? unpackKit(THREE, pack.meta, pack.bin) : kit, L = KA[id] = []; if (pack) Object.assign(kit, more); GM ||= { beam: mat({ BEAM: 1 }, { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), light: mat({ POOLLIGHT: 1 }) };
    for (const n in more) { if (/^(ic|sy|bd|at|sp|cx|cy|t[ab]?)_/.test(n)) { const l = /_light$/.test(n), pt = /_patch$/.test(n); pool(n, n, /_s$|^t_/.test(n) ? 160 : /^t/.test(n) ? 170 : 60, l ? GM.beam : pt ? GM.light : /spin$/.test(n) ? mat({ SPIN: /cog2/.test(n) ? '.58' : '.32', SPINY: /_yspin/.test(n) ? '1.' : '0.' }) : M.card, !(l || pt || /skin|_far|page|_tall/.test(n))); if (l) meshes[n].renderOrder = 5; } else if (/^(mt|ju)_/.test(n)) pool(n, n, /_s$|fern|flag|pine|kapok/.test(n) ? 90 : /peaks|hills/.test(n) ? 40 : 24, /cuckoo|temple/.test(n) ? M.goal : M.card, !/peaks|hills/.test(n)); else continue; L.push(n); } dirty = true; }
  const forget = m => { root.remove(m); const i = all.indexOf(m); if (i >= 0) all.splice(i, 1); m.geometry.dispose(); m.dispose(); };
  function dropArea(id) { for (const n of KA[id] || []) { forget(meshes[n]); delete meshes[n]; delete kit[n]; } delete KA[id]; const i = BA.findIndex(b => b.id === id), B = i >= 0 ? BA.splice(i, 1)[0] : BK && BK.id === id ? BK : null; if (B) { for (const n in B.p) delete LB[n]; for (const m of B.all) forget(m); for (const t of B.tex) t.dispose(); if (B === BK) BK = null; } dirty = true; }
  function building(s, top, near, fp) {
    if (BK && !s.rock && !s.role && !s.lm && !s.piece && !s.hide) { const kd = (secAt(s.z) || {}).kind; if ((!kd || kd === 'street' || kd === 'plaza') && bakedBuilding(s, fp)) return; }
    if (s.lid) { put('lid', s.x, s.y, s.z, 2 * s.hx, 2 * s.hy, 2 * s.hz, s.tint || (s.place && PLACES[s.place] ? strata(44) : TUBE)); return; } if (s.rock) { rock(s, fp); return; }
    if ((s.role || s.lm || s.piece) && setPiece(s)) return;
    if (s.place && PLACES[s.place] || s.place && /canyon|gorge|arches/.test(s.place)) { const w = 2 * s.hx, d = 2 * s.hz, h = 2 * s.hy, y0 = s.y - s.hy, L = s.cols || PAL; if (s.smash) { put('haz', s.x, s.y, s.z, w, h, d, BREAK); put('rim', s.x, s.y + s.hy, s.z, w, 1, d); return; } if (s.kind === 'stack') { for (let y = y0, i = 0; y < s.y + s.hy - .1; y += 10, i++) { const t = Math.min(10, s.y + s.hy - y); put(i % 2 ? 'boxf' : 'box', s.x, y + t / 2, s.z, w, t, d, L[(s.tone + i) % L.length]); put('rim', s.x, y + t, s.z, w, 1, d); } return; }
      put('box', s.x, s.y, s.z, w, h, d, s.boing ? RED : L[s.tone % L.length]); put('rim', s.x, s.y + s.hy, s.z, w, 1, d); if (near && w > 8 && h > 8) { put('tape', s.x, s.y, s.z - s.hz, 1, h - .6, Math.min(3, w * .2), WH, Math.PI / 2); } return; }
    const r = hash(s.x * .37, s.z), r0 = hash(Math.round(s.z * 10), s.side || 0), ci = Math.floor(hash(s.z, 3 + (s.side || 0)) * 8), sec = secAt(s.z), kd = sec && sec.kind, col = kd === 'tube' ? TUBE : s.hide ? cols[Math.floor((sec ? sec.z0 : 0) / 170 + 40) % 4][1] : paint(s.z, hash(s.z * 1.7, 5 + (s.side || 0))), y1 = s.y + s.hy;
    if (s.smash) { put('haz', s.x, s.y, s.z, 2 * s.hx, 2 * s.hy, 2 * s.hz, BREAK); put('rim', s.x, y1, s.z, 2 * s.hx, 1, 2 * s.hz); for (let y = s.y - s.hy + 13.2; y < y1 - 6; y += 18) put('glass', s.x, y, s.z - s.hz, 1, 2.6, 2.6, PAPER, Math.PI / 2); return; }
    put('box', s.x, s.y, s.z, 2 * s.hx, 2 * s.hy, 2 * s.hz, s.side ? col : kd === 'tube' ? TUBE : KRAFT); if (s.hide || fp > 330) return; put('rim', s.x, y1 + .02, s.z, 2 * s.hx, 1, 2 * s.hz);
    if (!s.side) return; if (kd === 'tube' && (y1 < 45 || s.wall)) { if (fp < 330) tube(s, near); return; } const sd = s.side, dep = 2 * s.hz, h = 2 * s.hy;
    if (top) { // lid left open. The street side only leans out where nobody flies
      const lo = y1 < 70, a = lo ? 1.75 : .35 + r * .75, w = Math.min(s.hx, 9) * .95; put('flap', s.x - sd * (s.hx - .1), y1 + .05, s.z, w, 1, dep * .985, col, sd > 0 ? Math.PI : 0, a); put('flap', s.x + sd * (s.hx - .1), y1 + .05, s.z, w, 1, dep * .985, col, sd > 0 ? 0 : Math.PI, .5 + r0 * .8);
      for (const k of [1, -1]) if (ends[k > 0 ? 0 : 1]) put('flap', s.x, y1 + .05, s.z + k * (s.hz - .1), dep * .36, 1, s.hx * 1.97, col, -k * Math.PI / 2, .75 + .5 * hash(r, k)); }
    if (!near || h < 14 || s.hide) return;
    const fx = s.x - sd * s.hx, ry = sd > 0 ? Math.PI : 0, kind = FAC[(ci + Math.floor(r0 * 8)) % 8], y0 = s.y - s.hy, F_ = (n, y, z, sy, sz, c) => put(n, fx, y, z, 1, sy, sz, c, ry), full = y0 < 2;
    if (kind === 'slot') { for (let y = y0 + 11 + r * 4; y < y1 - 5; y += 17) F_('slot', y, s.z, 1.7, dep * .84, tmp.copy(col)); }
    else if (kind === 'win') { let k = 0; for (let y = y0 + 12 + r * 5; y < y1 - 6; y += 15) { const zc = s.z + (k++ % 2 ? .22 : -.22) * dep; F_('win', y, zc, 4.4, Math.min(5., dep * .24), col); } }
    else if (kind === 'tape') { F_('tape', s.y, s.z + dep * .12, h - 1.2, 2.2); F_('tape', y1 - h * .16, s.z, 2.2, dep - .5); }
    else if (kind === 'bare') F_('bare', y0 + h * .52, s.z, h * .72, dep * .58);
    if (full && kind !== 'slot' && r0 > .5) { const k = Math.min(3.6, dep * .18); put(r0 > .72 ? 'glass' : 'arrows', fx - sd * .02, y0 + (kind === 'win' ? 7 : 13 + r * 26), kind === 'tape' ? s.z - dep * .24 : s.z, 1, k, k, WH, ry); }
  }
  const stat = { shadow: 0, range: 0 };
  function tube(s, near) { const sd = s.side, fx = s.x - sd * s.hx, ry = sd > 0 ? Math.PI : 0; put('bare', fx, 16, s.z, 1, 30, 2 * s.hz - 1.2, WH, ry); put('glow', fx - sd * .05, 13, s.z, 1, 2.2, 2 * s.hz * .62, LIGHT, ry); put('glow', fx - sd * .05, 27, s.z, 1, .9, 2 * s.hz * .8, LIGHT, ry); }
  const ends = [true, true];
  function range(view) {
    V0 = view; secs = view.secs; { const zw = Math.floor((view.z - 60 - (view.rear || 0)) / 40) * 40; U.uWz.value = zw; for (let i = 0; i < 20; i++) { const c = secAt(zw + i * 40), w = c && c.ways, v = U.uWays.value[i]; if (!w) { v.set(48, 0, -48); continue; } const k = Math.max(0, Math.min(w[0].length - 1, Math.round((zw + i * 40 - c.z0) / 40))); v.set(w[0][k], w[1][k], w[2][k]); } } const z = view.z, back = view.rear || 0, fore = view.fore || 1e9; if (!dirty && Math.abs(z - lastZ) < 8) return false; if (dirty) shKey = null; dirty = false; lastZ = z; stat.range++; for (const m of all) if (m !== meshes.line) m.count = 0; // the rope is set by itself, once a picture
    const S = view.solids; for (let i = 0; i < S.length; i++) { const s = S[i], d = Math.abs(s.z - z); if (s.z + s.hz < z - 30 - back) continue; let top = true; ends[0] = ends[1] = true; if (s.side) for (let j = Math.max(0, i - 3); j < Math.min(S.length, i + 4); j++) { const o = S[j]; if (o !== s && o.side === s.side && Math.abs(o.x - s.x) < o.hx + s.hx && o.y + o.hy > s.y + s.hy + .5) { if (Math.abs(o.z - s.z) < o.hz) top = false; else if (Math.abs(o.z - s.z) < o.hz + s.hz + 6) ends[o.z > s.z ? 0 : 1] = false; } } { const n = SEEN.n; at(s); building(s, top, d < 260, d); if (SEEN.n === n && s.role !== "part" && !s.hide && d < 300) SEEN.none.add(s); } }
    for (const o of view.back) if (at(o), BK && !['canyon', 'tube', 'drain'].includes((secAt(o.z) || {}).kind)) { if (o.sy > 8 && o.y - o.sy / 2 < 3) bakedBuilding({ x: o.x, y: o.y, z: o.z, hx: o.sx / 2, hy: o.sy / 2, hz: o.sz / 2 }, 400); } else if (o.cols) { const y0 = o.y - o.sy / 2, n = o.kind === 'stack' ? Math.max(1, Math.round(o.sy / 10)) : 1, t = o.sy / n; for (let i = 0; i < n; i++) put('plain', o.x, y0 + t * (i + .5), o.z, o.sx, t - (n > 1 ? .5 : 0), o.sz, o.cols[(o.tone + i * 3) % o.cols.length]); } else put('plain', o.x, o.y, o.z, o.sx, o.sy, o.sz, (secAt(o.z) || {}).kind === 'canyon' ? strata(o.sy * .7) : FAR);
    for (const a of view.anchors) { if (a.gone || a.z < z - 25 - back) continue; at(a); const side = Math.sign(a.x) || 1, tl = a.kind === 'wire' ? 0 : side * .30;
      if (!a.bare) put('pin', a.x, a.y, a.z, 1, 1, 1, WH, 0, a.rock ? 0 : tl, a.rock ? Math.PI + .5 : -.42);
      if (!a.kind && !a.rock && a.y < 34 && (secAt(a.z) || {}).kind === 'tube') put('wire', a.x, a.y + .7, a.z, .13, .13, 36 - a.y - .7, WH, 0, 0, -Math.PI / 2);
      if (a.foot !== undefined) put('stick', a.x, a.foot, a.z + .55, a.top - a.foot, 1.25, 3, BIRCH, 0, Math.PI / 2); const from = a.from ?? a.arm; if (from !== undefined) { const L = Math.abs(from - a.x), sd = from > a.x ? 1 : -1; put('stick', a.x + sd * (L + .3), a.y - .72, a.z, L + .3, 1, 1, BIRCH, sd > 0 ? Math.PI : 0); }
      else if (a.kind === 'arm') { const L = a.hw - Math.abs(a.x); put('stick', a.x + side * (L + .4), a.y - .72, a.z, L + .4, 1, 1, BIRCH, side > 0 ? Math.PI : 0); }
      else if (a.wire) { const W = a.wire; let i = 0; for (let j = 0; j + 1 < W.length; j++) { const A = W[j], B = W[j + 1], dx = B[0] - A[0], dy = B[1] - A[1]; put(a.col ? 'cable' : 'wire', A[0], A[1] - .7, a.z, a.col ? .2 : .11, a.col ? .2 : .11, Math.hypot(dx, dy), a.col || WH, dx > 0 ? Math.PI / 2 : -Math.PI / 2, 0, -Math.atan2(dy, Math.abs(dx))); } put('knot', a.x, a.y - .7, a.z, .7, .7, .7); }
      else if (a.kind === 'wire') for (const s of [1, -1]) { const x1 = s * (a.hw + .3), y1 = a.y + 2.4, dx = x1 - a.x, dy = y1 - (a.y - .7), l = Math.hypot(dx, dy); put('wire', a.x, a.y - .7, a.z, .13, .13, l, WH, s * Math.PI / 2, 0, -Math.atan2(dy, Math.abs(dx))); put('knot', a.x, a.y - .7, a.z, .7, .7, .7); }
    }
    for (const o of view.pickups) if (!o.taken && o.z > z - 5 && o.z < z + 260 && (at(o), 1)) put('fx_sweet', o.x, o.y, o.z, 1.15, 1.15, 1.15, WH, hash(o.z, 1) * 1.2 - .6, .35, .2);
    for (const o of view.props || []) if (o.z > z - 60 - back && o.z < z + Math.min(o.far || 460, fore)) { at(o); if (o.kind === 'rope') { p.set(o.b[0] - o.a[0], o.b[1] - o.a[1], o.b[2] - o.a[2]); const l = p.length(); put(o.col ? 'cable' : 'wire', o.a[0], o.a[1], o.a[2], o.r || .11, o.r || .11, l, o.col ? C(o.col) : WH, Math.atan2(p.x, p.z), 0, -Math.asin(p.y / l)); } else if (o.kind === 'bunting') put('bunting', o.x, o.y, o.z, o.w, o.sag || 3, 1, WH, o.ry || 0); else put(o.kind, o.x, o.y || 0, o.z, (o.s && o.s[0]) || o.s || 1, (o.s && o.s[1]) || o.s || 1, (o.s && o.s[2]) || o.s || 1, o.kind === 'car' ? CARC[Math.floor(hash(o.x, o.z) * 4)] : o.kind === 'tree' ? LEAF[Math.floor(hash(o.x, o.z) * 3)] : WH, o.ry || 0); }
    // street level, for scale: kerbs, parked cars, paper trees, matchstick lamps
    for (const c of view.secs) for (let u = Math.max(c.z0, Math.floor((z - 30 - back) / 12) * 12); u < Math.min(c.z1, z + Math.min(420, fore)); u += 12) { if (c.kind === 'plaza') { put('box', 0, .02, u + 6, 2 * c.hw, .10, 12.2, PAVE); continue; } if (c.kind === 'canyon') { for (const s of [1, -1]) { const h = hash(u, s); if (h > .55) put('cactus', s * (c.hw - 1.6 - h), 0, u + h * 7, .75 + h * .5, .75 + h * .5, .75 + h * .5, WH, h * 9); } continue; } if (c.kind && c.kind !== 'street') continue; const n = Math.round(u / 12), cz = Math.abs(((u % 60) + 60) % 60 - 30), open = cz < 9; for (const s of [1, -1]) { const h = hash(n, s); at(G.along(s * (c.hw - 1.4), u)); if (!open) { put('box', s * (c.hw - 1.4), .15, u, 3.2, .34, 12.1, GREY); if (u < z + 260) { if (n % 3 === (s > 0 ? 0 : 1)) put('match', s * (c.hw - 2.5), .3, u + 3, 1, 1, 1); else if (h > .45) put('tree', s * (c.hw - 1.7), .3, u - 2, .8, .75 + h * .35, .8, LEAF[Math.floor(h * 97) % 3], h * 6); } } if (h > .62 && !open && u < z + 300) BK || put('car', s * (c.hw - 4.5), 0, u + 2, 1, 1, 1, CARC[Math.floor(h * 991) % 4], s > 0 ? 0 : Math.PI); } }
    for (const m of all) { m.base = m.count; m.full = true; }
  }
  // what moves by itself comes behind everything else, in every picture
  function moving(list, z) { for (const m of all) if (m !== meshes.line) m.count = m.base; ends[0] = ends[1] = false; for (const s of list) { at(s); building(s, false, true, s.z - z); } }
  // a slim tower that leans and falls: o stands where it stood, side and ang say how far it is over. Lying down it is as thick as what you can stand on
  function tower(o) { at(o); const px = o.x - o.side * o.w / 2, w = o.lies || o.w; FM.multiply(m4.makeRotationZ(o.side * o.ang).setPosition(px, o.y, o.z)); if (BK) bput('straws', o.side * w / 2, 0, 0, w / 9, o.h / 44, o.d / 9, 0, true); else { put('box', o.side * w / 2, o.h / 2, 0, w, o.h, o.d, cols[1][0]); put('rim', o.side * w / 2, o.h + .02, 0, w, 1, o.d); } }
  function string(o, x0, y0, x1, y1) { at(o); const dx = x1 - x0, dy = y1 - y0; put('wire', x0, y0, o.z, .13, .13, Math.hypot(dx, dy), WH, dx >= 0 ? Math.PI / 2 : -Math.PI / 2, 0, -Math.atan2(dy, Math.abs(dx))); }
  function send() { tris = 0; for (const m of all) { if (m === meshes.line || m === meshes.loose) continue; const from = m.full ? 0 : m.base, n = m.count - from; if (n > 0) for (const [a, k] of [[m.instanceMatrix, 16], [m.instanceColor, 3], [m.fr, 3], [m.lt, 3], [m.rect, 4], [m.rot, 2]]) if (a) { a.updateRange.offset = from * k; a.updateRange.count = n * k; a.needsUpdate = true; } m.full = false; tris += m.count * m.geometry.tris; m.visible = m.count > 0; } }
  // b: { json: { sun, texel, atlas: [w, h], ground: [x0, z0, w, h, texel] }, at: Map, uv, pieces, ground } or null
  const sU = new THREE.Vector3(), sV = new THREE.Vector3(); let FAR_ = 1;
  function shade(b) { if (SB && SB !== b) { for (const t of [U.uShB, U.uShG]) if (t.value) { t.value.dispose(); t.value = null; } } SB = b; dirty = true; shKey = null; U.uMn.value = 0; if (!b) { U.uBk.value.set(0, 0, 0, 0); return; } const j = b.json, [x0, z0, w, h, t] = j.ground; U.uShB.value = b.pieces; U.uShG.value = b.ground; U.uBk.value.set(1, 1 / (j.texel * j.atlas[0]), 1 / (j.texel * j.atlas[1]), 0); U.uBg.value.set(1 / (w * t), 1 / (h * t), -x0 / (w * t), -z0 / (h * t)); }
  function sunside() { sU.set(sunD.z, 0, -sunD.x).normalize(); sV.crossVectors(sunD, sU); U.uShM.value.set(sU.x, sU.y, sU.z, sU.x * G.zero.X + sU.z * G.zero.Z, sV.x, sV.y, sV.z, sV.x * G.zero.X + sV.z * G.zero.Z, 0, 0, 0, 0, 0, 0, 0, 1); }
  function casts(geo, m) { const n = U.uMn.value; if (!SB || n >= 10) return; { const X = m.elements[12], Y = m.elements[13], Z = m.elements[14], c = G.camera.position, u = Math.min(1, Math.max(0, ((X - c.x) * sunD.x + (Y - c.y) * sunD.y + (Z - c.z) * sunD.z) / 500)) * 500, d = Math.hypot(X - sunD.x * u - c.x, Y - sunD.y * u - c.y, Z - sunD.z * u - c.z); FAR_ = Math.min(1, Math.max(0, (430 - d) / 120)); if (FAR_ <= 0) return; } if (!geo.boundingBox) geo.computeBoundingBox(); const b = geo.boundingBox, v = U.uMv.value, a = v[n * 3], c = v[n * 3 + 1], h = v[n * 3 + 2]; m.decompose(p, q, s3); q.invert(); c.set(q.x, q.y, q.z, q.w); b.getCenter(sU).applyMatrix4(m); a.set(sU.x, sU.y, sU.z, FAR_); b.getSize(sU).multiply(s3).multiplyScalar(.5); h.set(sU.x, sU.y, sU.z, sU.lengthSq()); U.uMn.value = n + 1; }
  const D3 = new THREE.Vector3(), dir = T => D3.copy(T.dir).applyAxisAngle(UPV, G.sun), UPV = new THREE.Vector3(0, 1, 0); // the lamp turns with the way, section by section
  const f3 = new THREE.Vector3(), t3 = new THREE.Vector3();
  function shadowPass(z) {
    if (SB) { sunside(); return; }
    const zs = Math.round((z + 78) / 16) * 16, k = zs; if (k === shKey) return; shKey = k; stat.shadow++; G.bend(f3.set(0, 30, zs));
    shCam.position.copy(f3).addScaledVector(sunD, 200); shCam.up.set(0, 1, 0); shCam.lookAt(f3); shCam.updateMatrixWorld(); const t = 2 * HALF / SH; t3.copy(f3).applyMatrix4(shCam.matrixWorldInverse); f3.set(Math.round(t3.x / t) * t - t3.x, Math.round(t3.y / t) * t - t3.y, 0).applyQuaternion(shCam.quaternion); shCam.position.add(f3); shCam.updateMatrixWorld();
    U.uShM.value.multiplyMatrices(shCam.projectionMatrix, shCam.matrixWorldInverse);
    const keep = [], hid = []; root.traverse(o => { if (o === root || !o.isMesh) return; if (o.cast) { keep.push([o, o.material]); o.material = o.geometry.attributes.aA ? (o.material.defines && o.material.defines.SPIN ? depthS(o) : depthB) : depthM; } else if (o.visible) { hid.push(o); o.visible = false; } }); const T = G.renderer.getRenderTarget(), par = root.parent; U.uShT.value = null; par.remove(root); G.renderer.setRenderTarget(shRT); G.renderer.clear(); G.renderer.render(root, shCam); G.renderer.setRenderTarget(T); par.add(root); U.uShT.value = shRT.depthTexture;
    for (const [o, m] of keep) o.material = m; for (const o of hid) o.visible = true;
  }
  return {
    id: 'cardboard', name: 'Cardboard', css: pack ? null : base + 'hud.css', cssText: pack ? pack.css : null, bodyClass: 'sty-cardboard', seen: SEEN, root, get stats() { return { tris, calls: all.filter(m => m.count).length + 14, ...stat }; }, U,
    async load() {
      kit = pack ? unpackKit(THREE, pack.meta, pack.bin) : await loadKit(THREE, base); const T = await G.picture(pack.paper); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.anisotropy = 4; T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter; U.uTex.value = T;
      shRT = new THREE.WebGLRenderTarget(SH, SH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); shRT.depthTexture = new THREE.DepthTexture(SH, SH, THREE.UnsignedIntType); shRT.depthTexture.minFilter = shRT.depthTexture.magFilter = THREE.NearestFilter; shCam = new THREE.OrthographicCamera(-HALF, HALF, HALF, -HALF, 1, 460);
      M = { card: mat(), goal: mat({ GOAL: 1 }), plain: mat({ PLAIN: 1 }), haz: mat({ HAZARD: 1 }), stick: mat({ STICK: 1 }), solo: mat({ SOLO: 1 }), free: mat({ NOBEND: 1, SOLO: 1, ROPE: 1 }), cloud: mat({ NOBEND: 1, SOLO: 1 }) };
      pool('box', 'box', 1000, M.card); pool('haz', 'box', 40, M.haz); pool('lid', 'box', 120, M.card, false); pool('plain', 'plain', 500, M.plain); pool('rim', 'rim', 240, M.card); pool('flap', 'flap', 360, M.card); pool('slot', 'slot', 260, M.card); pool('win', 'win', 260, M.card); pool('bare', 'bare', 60, M.card, false); pool('tape', 'tape', 120, M.card, false); pool('arrows', 'arrows', 60, M.card, false); pool('glass', 'glass', 40, M.card, false);
      for (const n in kit) if (n.startsWith('lm_')) pool(n, n, 6, M.card); if (kit.fx_sweet) pool('fx_sweet', 'fx_sweet', 60, mat({ SPIN: '1.5', SPINY: '1.' }), false); addKit('cx', null);pool('sign_fork', 'sign_fork', 12, M.card, false); pool('fountain', 'fountain', 6, M.card); pool('bunting', 'bunting', 24, M.card); M.sheet = mat({ SHEET: 1 }); pool('sheet', 'sheet', 1980, M.sheet); pool('cactus', 'cactus', 60, M.card); pool('boxf', 'box', 420, mat({ EDGE: 1 })); pool('sheetfar', 'sheetfar', 1620, M.sheet); pool('glow', 'bare', 162, mat({ LAMP: 1 }), false); pool('line', 'twine', 40, mat({ NOBEND: 1, SOLO: 1, ROPE: 1, LINE: 1 }), false); pool('loose', 'plain', 220, mat({}), false); pool('pin', 'pin', 260, mat({ PINS: 1 })); pool('stick', 'stick', 64, M.stick); pool('wire', 'twine', 160, M.card, false); pool('cable', 'twine', 160, mat({ CABLE: 1 })); pool('knot', 'knot', 48, M.card); pool('button', 'button', 24, mat({ KEEPSIZE: 1 }), false); pool('car', 'car', 80, M.card); pool('tree', 'tree', 90, M.card); pool('match', 'match', 60, M.card, false);
      
      
      sky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.); gl_Position.z=gl_Position.w*.99999; }', fragmentShader: SKF, side: THREE.BackSide, depthWrite: false })); sky.frustumCulled = false; sky.renderOrder = -10; root.add(sky);
      clouds = new THREE.Group(); [[-.30, .30, 34], [.42, .40, 46], [-1.3, .34, 40], [1.6, .28, 36], [2.7, .36, 44]].forEach(([a, h, w]) => { const g = new THREE.Group(); g.position.set(Math.sin(a) * 300, h * 300, Math.cos(a) * 300); g.rotation.y = a; const c = new THREE.Mesh(kit.cloud, M.cloud); c.scale.set(w, w, 1); g.add(c); clouds.add(g); }); clouds.traverse(o => { o.frustumCulled = false; }); root.add(clouds);
      twine = new THREE.Mesh(kit.twine, M.free); twine.frustumCulled = false; root.add(twine);
      const edge = new THREE.ShaderMaterial({ uniforms: U, vertexShader: G.BGL + 'void main(){ vec4 w=modelMatrix*vec4(position,1.); w.xyz=bendP(w.xyz); vec3 n=normalize(mat3(modelMatrix)*normal); n=vec3(bT.y*n.x+bT.x*n.z,n.y,-bT.x*n.x+bT.y*n.z); float d=distance(w.xyz,cameraPosition); w.xyz+=n*clamp(d*.0034,.012,.09); gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.,.965,.88,1.); }', side: THREE.BackSide });
      for (const n in kit) if (n.startsWith('j_')) { const m = new THREE.Mesh(kit[n], (() => { const x = mat({ SOLO: 1, HERO: 1 }); x.uniforms = { ...U, uLit: { value: 0 } }; return x; })()); m.frustumCulled = false; m.cast = false; const o = new THREE.Mesh(kit[n], edge); o.frustumCulled = false; o.cast = false; m.add(o); joints[n.slice(2)] = m; }
    },
    loadBaked, shade, get shaded() { return !!SB; }, keyOf, addSigns, ropeKind, ropeSize, ropeSkin, addRopes, windSet, windFrame, rushSet, rushFrame, joints: () => joints, show() { root.visible = true; dirty = true; }, hide() { root.visible = false; }, refresh() { dirty = true; }, shadows() { shKey = null; }, snap() { first = true; }, range, moving, tower, string, groundPicture: async src => { if (U.uGT.value) return; const t = await G.picture(src); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.premultiplyAlpha = false; t.needsUpdate = true; U.uGT.value = t; }, land: (z0, floor) => new THREE.ShaderMaterial({ uniforms: { ...U, uZ0: { value: z0 }, uFloor: { value: floor ?? -1e6 } }, vertexShader: G.BGL + GV, fragmentShader: GF, extensions: { derivatives: true } }), gate: tex => new THREE.ShaderMaterial({ uniforms: { ...U, uMap: { value: tex } }, vertexShader: G.BGL + 'varying vec2 vU; varying vec3 vW; void main(){ vU=uv; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }', fragmentShader: COMMON + 'varying vec2 vU; varying vec3 vW; uniform sampler2D uMap; void main(){ vec3 c=mix(vec3(.03),vec3(1.6),texture2D(uMap,vU).r); gl_FragColor=vec4(film(haze(c,vW)),1.); }', extensions: { derivatives: true } }), addKit, freely, addSlide, slide, addFall, dropArea, has: n => !!meshes[n] || !!LB[n], get baked() { return !!BK; },
    // parts light in this order as the smash charges, 0 to 10
    charge(n, ready) { ORDER.forEach((k, i) => { if (joints[k]) joints[k].material.uniforms.uLit.value = ready ? .8 + .2 * Math.sin(U.uTime.value * 9) : i < n ? .55 : 0; }); },
    // the game's own rope points, already bent
    ropeLine(pts, gold) { U.uGold.value = gold ? 1 : 0; twine.visible = false; ROPE.mesh ||= ropeTube(); ROPE.mesh.visible = !!pts; if (pts) ropeSet(pts); beads(pts ? rc : null); },
    rope(a, b, on, gold) { twine.visible = on; U.uGold.value = gold ? 1 : 0; if (!on) return; const l = a.distanceTo(b); twine.position.copy(a); twine.lookAt(b); twine.scale.set(ROPE.r, ROPE.r, Math.max(.01, l)); },
    // a card box on its own, for things the game moves itself (falling towers, thrown boxes). Origin in the middle; move and turn the group
    mover(w, h, d, breaks, lm) { const g = new THREE.Group(); if (BK && !breaks && !lm && h / w > 3) { const s = BK.p.straws.near, x = new THREE.InstancedMesh(s.geometry, s.material, 1); x.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3).fill(1), 3); x.setMatrixAt(0, m4.makeScale(w / 9, h / 44, d / 9).setPosition(0, -h / 2, 0)); x.frustumCulled = false; g.add(x); return g; } if (lm && kit['lm_' + lm]) { const x = new THREE.InstancedMesh(kit['lm_' + lm], M.card, 1); x.setMatrixAt(0, m4.makeTranslation(0, -h / 2, 0)); x.frustumCulled = false; g.add(x); return g; } const add = (geo, m, c, y) => { const x = new THREE.InstancedMesh(kit[geo], m, 1); x.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3), 3); x.setMatrixAt(0, m4.compose(p.set(0, y, 0), q.identity(), s3.set(w, geo === 'rim' ? 1 : h, d))); x.setColorAt(0, c); x.frustumCulled = false; g.add(x); }; add('box', breaks ? M.haz : M.card, breaks ? BREAK : cols[0][0], 0); add('rim', M.card, WH, h / 2 + .02); return g; },
    loose(list) { const m = meshes.loose; m.count = 0; for (const d of list) { if (d.live === false || m.count >= m.cap) continue; m4.compose(d.p, d.q, d.s); m.setMatrixAt(m.count, m4); m.fr.setXYZ(m.count, U.uGy.value, m.count * 1.7, 0); m.setColorAt(m.count, d.red ? BREAK : KRAFT); m.count++; } m.visible = m.count > 0; m.fr.needsUpdate = m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; },
    frame(dt, st) { U.uTime.value += dt; U.uReady.value = st.ready ? 1 : 0; { let a = 1e6, b = -1e6; for (const c of secs) if (c.kind === 'canyon') { a = Math.min(a, c.z0); b = Math.max(b, c.z1); } U.uCany.value.set(a, b); const c = secAt(st.z + 30), A = AIR[c && c.kind] || AIR.street, k = first ? 1 : Math.min(1, dt * 1.5); first = false; U.uFogA.value.lerp(A[0], k); U.uFogB.value.lerp(A[1], k); U.uTint.value.lerp(AT.fromArray(A[2]), k); U.uFogP.value.y += (A[3] - U.uFogP.value.y) * k; { const T = LIT[c && c.kind] || (BK && (!c || !c.kind || c.kind === 'street' || c.kind === 'plaza') ? DESK : L0); U.uDesk.value = BK ? 1 : 0; if (T === DESK) { U.uFogA.value.lerp(DESK.fog[0], 1); U.uFogB.value.lerp(DESK.fog[1], 1); U.uTint.value.fromArray(DESK.tint); U.uFogP.value.y = DESK.d; } U.uSunC.value.lerp(T.sun, k); U.uSkyC.value.lerp(T.sky, k); U.uBounce.value.lerp(T.bo, k); U.uThru.value.lerp(T.thru, k); U.uSunK.value.lerp(T.disc, k); U.uOpen.value = T === L0 && !/mountain|jungle/.test(c && c.kind || '') ? 0 : 1; U.uSea.value += ((T.sea || 0) - U.uSea.value) * k; U.uLow.value += ((T.low ?? .25) - U.uLow.value) * k; clouds.visible = !T.sea && !/ice|temple|clock|inside|tube|drain/.test(c && c.kind || ''); for (let i = 0; i < 4; i++) U.uSk.value[i].lerp(T.sk[i], k); if (sunD.distanceToSquared(dir(T)) > 1e-6) { sunD.lerp(dir(T), k).normalize(); if (sunD.distanceToSquared(dir(T)) < 1e-5) sunD.copy(dir(T)); shKey = null; } } let la = 1e6, lb = -1e6, lk = 0, ln = null; for (const q of secs) if ((q.kind === 'mountain' || q.kind === 'jungle') && !LG[c && c.kind]) { if (ln && ln !== q.kind) break; ln = q.kind; la = Math.min(la, q.z0); lb = Math.max(lb, q.z1); lk = q.kind === 'jungle' ? 1 : 0; } U.uLand.value.set(la, lb, lk); U.uLand2.value.set(1e6, 1e6, 0);
        { let run = null, R = []; for (const q of secs) { const id = LG[q.kind]; if (id === undefined || q.z1 < st.z - 80) { run = null; continue; } if (run && run[2] === id && Math.abs(run[1] - q.z0) < 1) run[1] = q.z1; else R.push(run = [q.z0, q.z1, id]); } if (R.length && la > 1e5) { U.uLand.value.set(...R[0]); R.shift(); } if (R.length) U.uLand2.value.set(...R[0]); } }
      clouds.position.copy(G.camera.position); clouds.position.y *= .8; send(); shadowPass(st.z); },
    dispose() { for (const m of all) m.geometry.dispose(); shRT.dispose(); U.uTex.value.dispose(); }
  };
}

return create;
})();
