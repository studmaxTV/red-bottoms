// core.js: loader, PS2 shader, low-res post chain, rigs and procedural animation
"use strict";
const T3 = THREE,
  V3 = (x = 0, y = 0, z = 0) => new T3.Vector3(x, y, z),
  clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  lerp = (a, b, t) => a + (b - a) * t,
  sst = (x) => {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  },
  rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a)),
  pick = (a) => a[(Math.random() * a.length) | 0],
  D2R = Math.PI / 180,
  UP = V3(0, 1, 0);
T3.ColorManagement.enabled = false;
const G = {
  time: 0,
  uni: {
    uFog: { value: new T3.Color(0.13, 0.11, 0.15) },
    uFogD: { value: 0.016 },
    uSky: { value: new T3.Color(0.42, 0.4, 0.52) },
    uGnd: { value: new T3.Color(0.16, 0.13, 0.13) },
    uSun: { value: new T3.Color(0.75, 0.45, 0.3) },
    uSunD: { value: V3(-0.35, 0.45, 0.8).normalize() },
    uPop: { value: new T3.Color(0, 0, 0) },
    uLP: { value: Array.from({ length: 6 }, () => new T3.Vector4(0, -99, 0, 1)) },
    uLC: { value: Array.from({ length: 6 }, () => V3()) },
    uRes: { value: new T3.Vector2(480, 270) },
    uDark: { value: 0 },
    uT: { value: 0 },
  },
};
// the net over skirts, coat tails and long hair (cloth.js). Hair: it moves the point and leans the normal with it. Cloth: the net is a cage, every point of the cloth sits at its own place over it
const _tlV = V3(), _tlQ = new T3.Quaternion(), TL_ARM = [5, 6, 11, 12]; // both upper arms and forearms
const CLVS = `attribute vec3 cl; attribute vec4 clo; attribute vec3 cla,cln; uniform vec3 uC[141]; uniform vec2 uCh; uniform vec4 uLg[7]; uniform vec3 uSl[2];
vec3 cloth(vec3 dn,inout vec3 n){
 float u0=floor(cl.x),v0=floor(cl.y),fu=cl.x-u0,fv=cl.y-v0,o=96.+v0*9.+u0+.5;
 vec3 a=mix(uC[int(o)],uC[int(o+1.)],fu),b=mix(uC[int(o+9.)],uC[int(o+10.)],fu);
 n=normalize(n-dn*dot(b-a,n)/uCh.y); return mix(a,b,fv);}
vec3 cg(float u,float v){return uC[int(clamp(v,0.,5.)*16.+mod(u,16.)+.5)];}
vec3 cgn(float u,float v){return normalize(cross(cg(u,max(v+1.,2.))-cg(u,v-1.),cg(u+1.,v)-cg(u-1.,v))+vec3(0.,1e-7,0.));}
// how far out (along o) a point of cloth at p has to be so that a leg from a to b stays under it. Beside the leg the cloth comes down like a tent. The same sum is clothNeed in cloth.js
float over(vec3 a,vec3 b,float ra,float rb,vec3 o,float pa,float pb){
 float ha=dot(a,o),hb=dot(b,o); vec3 qa=a-o*ha,d=b-o*hb-qa; ha-=pa; hb-=pb; float t=clamp(-dot(qa,d)/max(dot(d,d),1e-5),0.,1.),q=length(qa+d*t),r=mix(ra,rb,t),m=mix(ha,hb,t)+(q<r*.8?sqrt(r*r-q*q):r*1.6667-q*1.3333);
 float qe=length(qa); return max(m,ha+(qe<ra*.8?sqrt(ra*ra-qe*qe):ra*1.6667-qe*1.3333));}
float legs(vec3 p,vec3 o,float g){
 float m=-9.;
 for(int s=0;s<2;s++){ vec3 f=vec3(s==0?1.:-1.,1.,1.); int i=s==0?8:14; mat4 A=bones[i],B=bones[i+1],F=bones[i+2];
  vec3 a=(A*vec4(uLg[0].xyz*f,1.)).xyz-p,b=(A*vec4(uLg[1].xyz*f,1.)).xyz-p,c=(A*vec4(uLg[2].xyz*f,1.)).xyz-p,d=(B*vec4(uLg[3].xyz*f,1.)).xyz-p,e=(B*vec4(uLg[4].xyz*f,1.)).xyz-p,t=(F*vec4(uLg[5].xyz*f,1.)).xyz-p,h=(F*vec4(uLg[6].xyz*f,1.)).xyz-p;
  // a short skirt has nothing to do with her feet: only what is no further from her hip than the cloth is long counts
  float k=clo.w+.12,pb=3.*max(0.,length(b-a)-k),pc=3.*max(0.,length(c-a)-k),pd=3.*max(0.,length(d-a)-k),pe=3.*max(0.,length(e-a)-k),pt=3.*max(0.,length(t-a)-k),ph=3.*max(0.,length(h-a)-k);
  m=max(m,max(max(over(a,b,uLg[0].w+g,uLg[1].w+g,o,0.,pb),over(b,c,uLg[1].w+g,uLg[2].w+g,o,pb,pc)),max(max(over(c,d,uLg[2].w+g,uLg[3].w+g,o,pc,pd),over(d,e,uLg[3].w+g,uLg[4].w+g,o,pd,pe)),max(over(t,e,uLg[5].w+g,uLg[4].w+g,o,pt,pe),over(h,t,uLg[6].w+g,uLg[5].w+g,o,ph,pt)))));}
 return m;}
// a wide sleeve: what is away from the arm hangs straight down from it (uSl: where down is for each arm, with its swing), whatever the arm does
vec3 sleeve(vec3 p,mat4 m,inout vec3 n){
 float r=step(3.5,cl.z); vec3 k=vec3(1.-2.*r,1.,1.),E=vec3(.3247,1.1276,.0423)*k,f0=vec3(.1154,-.1233,.1469)*k,s0=normalize(cross(vec3(0.,-1.,0.),f0)),g=r<.5?uSl[0]:uSl[1];
 mat3 M=mat3(m); vec3 q=(m*vec4(E+f0*cla.x,1.)).xyz,f=normalize(M*f0),S=normalize(cross(g,f)+.3*(M*s0)),u=g-f*dot(g,f)+.12*(M*vec3(0.,-1.,0.)),h=f-g*dot(g,f)+.05*(M*f0);
 float a=length(u); vec3 v=q+g*cla.y+S*cla.z+normalize(h)*clo.y; v+=u/max(a,.01)*max(0.,.052-cla.y*a)*clo.x;
 n=normalize(mix(n,S*cln.z+g*cln.y+normalize(h)*cln.x,clo.x)); return mix(p,v,clo.x);}
vec3 cage(vec3 p,inout vec3 n){
 float u0=floor(cl.x),v0=floor(cl.y),fu=cl.x-u0,fv=cl.y-v0;
 vec3 a=cg(u0,v0),b=cg(u0+1.,v0),c=cg(u0,v0+1.),d=cg(u0+1.,v0+1.),q=mix(mix(a,b,fu),mix(c,d,fu),fv);
 vec3 N=normalize(mix(mix(cgn(u0,v0),cgn(u0+1.,v0),fu),mix(cgn(u0,v0+1.),cgn(u0+1.,v0+1.),fu),fv)+vec3(0.,1e-7,0.)),T=mix(b-a,d-c,fv); T=normalize(T-N*dot(T,N)+vec3(1e-7,0.,0.)); vec3 D=cross(N,T);
 q+=N*cla.x+T*cla.y+D*cla.z; q+=N*clamp(legs(q,N,clo.y)-clo.x,0.,.4);
 n=normalize(mix(n,N*cln.x+T*cln.y+D*cln.z,clo.z));
 // right under the belt the cloth is still half skinned: a thigh that comes up there stays under it too
 if(clo.z<.999){q=mix(p,q,clo.z);return q+N*clamp(legs(q,N,clo.y+.004)-clo.x-.004,0.,.2)*smoothstep(0.,.35,clo.z);}
 return q;}`;
const VS = `
attribute vec4 acol; varying vec2 vUv; varying vec4 vC; varying vec3 vL,vN,vV; varying float vF;
uniform vec3 uLC[6]; uniform vec4 uLP[6]; uniform vec2 uRes; uniform float uFogD,uBaked;
#ifdef SKIN
attribute vec2 bi,bw; uniform mat4 bones[17];
#endif
#ifdef CLOTH
${CLVS}
varying float vCl;
#endif
#ifdef HPRINT
attribute float hp; varying vec4 vHp;
#endif
#ifdef FPAINT
attribute vec4 fp; varying vec4 vFp;
#endif
void main(){
 #ifdef FPAINT
 vFp=fp;
 #endif
 #ifdef HPRINT
 vHp=vec4(position,hp);
 #endif
 vec4 p=vec4(position,1.); vec3 n=normal;
 #ifdef SKIN
 mat4 m=bones[int(bi.x+.5)]*bw.x+bones[int(bi.y+.5)]*bw.y; p=m*p; n=mat3(m)*n;
 #endif
 #ifdef CLOTH
 vCl=cl.z>.5&&cl.z<1.5?clamp(cl.y*.7,0.,1.):cl.z>1.5&&cl.z<2.5?-1.:0.;
 if(cl.z>2.5)p.xyz=sleeve(p.xyz,m,n); else if(cl.z>1.5)p.xyz+=cloth(mat3(m)*vec3(0.,-1.,0.),n); else if(clo.z>0.)p.xyz=cage(p.xyz,n);
 #endif
 vec4 w=modelMatrix*p; vec3 N=normalize(mat3(modelMatrix)*n);
 vec3 l; vC=acol;
 if(uBaked>.5){l=acol.rgb;vC.rgb=vec3(1.);}
 else l=vec3(0.);
 for(int i=0;i<6;i++){vec3 d=uLP[i].xyz-w.xyz;float r=length(d);float a=max(0.,1.-r/uLP[i].w);l+=uLC[i]*a*a*(.35+.65*max(dot(N,d/max(r,.01)),0.));}
 vL=l; vUv=uv; vN=N; vV=cameraPosition-w.xyz; vec4 c=projectionMatrix*viewMatrix*w; vF=1.-exp(-uFogD*max(0.,length(vV)-6.)*(1.+.0*w.y));
 // whole-pixel vertex snapping, the old console wobble
 // cloth is drawn as if it were 2 cm nearer (a coat 4): a knee that only just comes through stays under it
 #ifdef CLOTH
 if(clo.z>0.&&c.w>.3){vec4 z=projectionMatrix*viewMatrix*(w+vec4(vV/length(vV)*(.006+clo.y*1.2)*clo.z*smoothstep(0.,.3,dot(N,vV)/length(vV)),0.));c.z=z.z/z.w*c.w;}
 #endif
 #ifndef SKIN
 if(c.w>0.){vec2 g=uRes;c.xy=floor(c.xy/c.w*g+.5)/g*c.w;}
 #endif
 gl_Position=c;}`;
const FS = `
precision highp float; varying vec2 vUv; varying vec4 vC; varying vec3 vL,vN,vV; varying float vF;
uniform sampler2D map; uniform vec3 uFog,uTint,uRim,uFlash,uSky,uGnd,uSun,uSunD,uPop; uniform float uDis,uShine,uGlow,uAlpha,uT,uBaked,uDark;
#ifdef CLOTH
varying float vCl;
#endif
#ifdef HPRINT
varying vec4 vHp; uniform sampler2D uHp; uniform float uHl;
#endif
#ifdef FPAINT
varying vec4 vFp; uniform sampler2D uFp;
#endif
float bay(vec2 p){p=mod(floor(p),4.);float a=mod(p.x+p.y*2.,4.);float x=p.x,y=p.y;return fract((x*.5+y*.75+mod(x*y,3.)*.25)*1.+.0625);}
void main(){
 vec4 t=texture2D(map,vUv); if(t.a<.42)discard; if(uDis>0.&&bay(gl_FragCoord.xy)<uDis)discard;
 vec3 c=t.rgb*vC.rgb*uTint; vec3 N=normalize(vN),V=normalize(vV); if(!gl_FrontFacing)N=-N;
 float s=vC.a*uShine;
 #ifdef HPRINT
 if(vHp.w>.5){vec4 h=texture2D(uHp,vec2(-(vHp.x+sign(vHp.x)*max(0.,vHp.z+.06))/.7+.5,(1.70-vHp.y)/.9)); c=mix(c,h.rgb*clamp(dot(c,vec3(.3,.59,.11))/uHl,.45,1.5),h.a);}
 #endif
 #ifdef FPAINT
 if(vFp.z>.01){vec4 h=texture2D(uFp,vec2(vFp.x/.23+.5,(1.635-vFp.y)/.23))*min(vFp.z,1.); c=c*(1.-h.a)+h.rgb*vFp.w*uTint;}
 #endif
 #ifdef CLOTH
 // the inside of a skirt is dark, the inside of long hair is hair
 if(!gl_FrontFacing){c*=vCl<-.5?.92:.3;s=0.;}
 float cw=max(vCl,0.); s*=1.-.7*cw; float rk=1.-.85*cw;
 #else
 float rk=1.;
 #endif
 vec3 o;
 if(vC.a>.97)o=c*1.7; else{
  vec3 L=vL; float hx=mod(gl_FragCoord.x+gl_FragCoord.y,4.);
  if(uBaked>.5){float k=max(vL.r,max(vL.g,vL.b))+.0001;float q=floor(k*4.+.55+(hx<1.?.18:0.))/4.;L=vL/k*max(q,.10);}
  else{float d=dot(N,uSunD)+N.y*.18;float lit=smoothstep(.02,.16,d+(hx<1.?.03:0.));float hi=smoothstep(.62,.74,d);L=mix(uSky*.50+uGnd*.40,uSun*1.02+uSky*.60,lit)+uSun*hi*.22;float nv=1.-max(dot(N,V),0.);L+=rk*(uSky*1.6+.25)*smoothstep(.60,.72,nv)*smoothstep(-.15,.25,N.y+dot(N,vec3(-uSunD.x,0.,-uSunD.z))*.8);float pk=max(vL.r,max(vL.g,vL.b));L+=vL*(pk>.55?1.15:pk>.16?.55:.15);}
  o=c*L;
  if(s>.02){vec3 R=reflect(-V,N);float h=R.y+.12*sin(R.x*6.+R.z*4.);
   vec3 e=mix(vec3(.02,.02,.03),vec3(.10,.09,.12),smoothstep(-.6,-.05,h))+vec3(1.0,.72,.5)*smoothstep(-.06,.02,h)*(1.-smoothstep(.06,.34,h))*.75+vec3(.55,.62,.85)*smoothstep(.22,.75,h)*.75;
   e+=vec3(1.5)*pow(max(R.y*.72+R.z*.45+R.x*.3,0.),24.);
   float f=pow(1.-max(dot(N,V),0.),3.); float k=clamp(s*1.27,0.,1.);
   o=mix(o,e*(.35+.9*c)*(.55+.55*L),smoothstep(.55,.8,k)*.85)+e*(k<.62?(.10+.55*f)*k:.25*f);}
 }
 if(vC.a<=.97&&uDark>0.){float rf=pow(1.-max(dot(N,V),0.),uBaked>.5?3.5:1.5);o=mix(o,c*.015+vec3(1.,.03,.07)*rf*(uBaked>.5?.35:1.5)+vL*c*(uBaked>.5?.0:.25),uDark);}
 o+=(1.-uDark*.6)*uRim*pow(1.-max(dot(N,V),0.),2.2); o+=c*uGlow; o=mix(o,uFog,vF*(vC.a>.97?.45:1.));
 #if defined(SKIN)||defined(CLOTH)
 o=o*(1.+.35*uPop.b)+uPop*smoothstep(.42,.9,1.-max(dot(N,V),0.));
 #endif
 o+=uFlash;
 gl_FragColor=vec4(o,uAlpha);}`;
const WHITE = (() => {
  const t = new T3.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  t.needsUpdate = true;
  return t;
})();
function ps2(map, o = {}) {
  const u = {
    map: { value: map || WHITE },
    uTint: { value: new T3.Color(1, 1, 1) },
    uRim: { value: new T3.Color(0, 0, 0) },
    uFlash: { value: new T3.Color(0, 0, 0) },
    uDis: { value: 0 },
    uShine: { value: 1 },
    uGlow: { value: o.glow || 0 },
    uAlpha: { value: o.alpha ?? 1 },
    uBaked: { value: o.baked ? 1 : 0 },
  };
  for (const k in G.uni) u[k] = G.uni[k];
  if (o.skin) u.bones = { value: Array.from({ length: 17 }, () => new T3.Matrix4()) };
  const m = new T3.ShaderMaterial({
    vertexShader: VS,
    fragmentShader: FS,
    uniforms: u,
    defines: o.skin ? { SKIN: 1 } : {},
    side: o.side ?? T3.DoubleSide,
    transparent: !!o.trans,
    depthWrite: !o.trans,
    blending: o.add ? T3.AdditiveBlending : T3.NormalBlending,
  });
  return m;
}
// ---------------------------------------------------------------- loading
const b64 = (s, T) => {
  const b = atob(s),
    u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return new T(u.buffer);
};
function geo(d) {
  const g = new T3.BufferGeometry(),
    p = b64(d.p, Int16Array),
    P = new Float32Array(p.length);
  for (let i = 0; i < p.length; i++) P[i] = p[i] * d.scale;
  g.setAttribute("position", new T3.BufferAttribute(P, 3));
  g.setAttribute("normal", new T3.BufferAttribute(b64(d.nm, Int8Array), 3, true));
  g.setAttribute("acol", new T3.BufferAttribute(b64(d.c, Uint8Array), 4, true));
  g.setAttribute("uv", new T3.BufferAttribute(b64(d.u, Uint16Array), 2, true));
  if (d.bi) {
    g.setAttribute("bi", new T3.BufferAttribute(b64(d.bi, Uint8Array), 2));
    g.setAttribute("bw", new T3.BufferAttribute(b64(d.bw, Uint8Array), 2, true));
  }
  g.setIndex(new T3.BufferAttribute(b64(d.i, d.n < 65536 ? Uint16Array : Uint32Array), 1));
  let lo = 9;
  for (let i = 1; i < P.length; i += 3) if (P[i] < lo) lo = P[i];
  g.lo = lo;
  g.computeBoundingSphere();
  return g;
}
// every file carries the version of the page, so a browser never mixes an old picture with a new shape
const FV_ = ((document.currentScript && document.currentScript.src.split("?")[1]) || "").replace(/^/, "?"),
  fv = (f) => (FV_.length > 1 && !/[?:]/.test(f) ? f + FV_ : f);
// a file that breaks off or goes quiet is asked for again, three times, before the game gives up
const again = async (f) => {
  for (let i = 0; ; i++)
    try {
      return await f(i);
    } catch (e) {
      if (i > 2) throw e;
      await new Promise((r) => setTimeout(r, 600 * (i + 1)));
    }
};
const loadTex1 = (f) =>
  new Promise((ok, no) => {
    const w = setTimeout(() => no(Error(f)), 60000);
    new T3.TextureLoader().load(
      f,
      (t) => {
        clearTimeout(w);
        t.flipY = false;
        t.magFilter = T3.NearestFilter;
        t.minFilter = T3.NearestMipmapLinearFilter;
        t.generateMipmaps = true;
        ok(t);
      },
      undefined,
      () => (clearTimeout(w), no(Error(f))),
    );
  });
const tryUrl = (f, i) => (i ? fv(f) + (fv(f).includes("?") ? "&" : "?") + "r=" + i : fv(f));
const loadTex = (f) => again((i) => loadTex1(tryUrl(f, i)));
const A = {};
const fixG = (d, h) => {
  const u = b64(d.u, Uint16Array);
  if (h < 1) for (let i = 1; i < u.length; i += 2) u[i] = Math.min(65535, u[i] / h);
  const g = geo(d);
  g.setAttribute("uv", new T3.BufferAttribute(u, 2, true));
  return g;
};
const getJ = (f) =>
    again(async (i) => {
      const c = new AbortController();
      let w = setTimeout(() => c.abort(), 25000);
      try {
        const r = await fetch(tryUrl(f, i), { signal: c.signal });
        if (!r.ok) throw Error(f);
        if (!r.body) return await r.json();
        // 25 seconds without a single byte counts as broken, slow does not
        const d = r.body.getReader(),
          t = new TextDecoder();
        let s = "";
        for (;;) {
          const q = await d.read();
          if (q.done) break;
          clearTimeout(w);
          w = setTimeout(() => c.abort(), 25000);
          s += t.decode(q.value, { stream: true });
        }
        return JSON.parse(s + t.decode());
      } catch (e) {
        throw Error("could not load " + f);
      } finally {
        clearTimeout(w);
      }
    }),
  wait_ = {};
// the ready-made girls are one skin with the clothes painted on. Wherever the paint is cloth, lift it off her a little,
// so a corset has an edge and a coat has a thickness
function liftCloth(g, t, by = 0.0085) {
  const im = t.image;
  if (!im || !g.attributes.bi) return;
  const c = document.createElement("canvas"),
    w = (c.width = Math.min(512, im.width)),
    h = (c.height = Math.round((im.height * w) / im.width)),
    x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(im, 0, 0, w, h);
  const D = x.getImageData(0, 0, w, h).data,
    P = g.attributes.position,
    N = g.attributes.normal,
    U = g.attributes.uv,
    b = g.attributes.bi.array,
    ix = g.index.array,
    key = new Map(),
    id = new Int32Array(P.count),
    S = [];
  for (let i = 0; i < P.count; i++) {
    const k = ((P.getX(i) * 2500) | 0) + "," + ((P.getY(i) * 2500) | 0) + "," + ((P.getZ(i) * 2500) | 0);
    let q = key.get(k);
    if (q === undefined) key.set(k, (q = S.length)), S.push({ v: 0, n: 0, x: 0, y: 0, z: 0, a: 0, m: 0 });
    id[i] = q;
    const u = clamp((U.getX(i) * w) | 0, 0, w - 1),
      e = (clamp((U.getY(i) * h) | 0, 0, h - 1) * w + u) * 4,
      R_ = D[e],
      G_ = D[e + 1],
      B_ = D[e + 2],
      mx = Math.max(R_, G_, B_),
      // skin is light and only a little warm
      skin = mx > 135 && R_ >= B_ && (mx - Math.min(R_, G_, B_)) / mx < 0.42,
      n = b[i * 2],
      o = S[q];
    if (n === B.head || n === B.neck || n === B.haL || n === B.haR) o.m = 1;
    o.v += skin ? 0 : 1;
    o.n++;
    o.x += N.getX(i);
    o.y += N.getY(i);
    o.z += N.getZ(i);
  }
  for (const o of S) o.v = o.m ? 0 : o.v / o.n;
  // one round of asking the neighbours, so a freckle of blood does not grow a bump
  const A_ = new Float32Array(S.length),
    C_ = new Uint16Array(S.length);
  for (let i = 0; i < ix.length; i += 3) {
    const p = id[ix[i]],
      q = id[ix[i + 1]],
      r = id[ix[i + 2]],
      m = S[p].v + S[q].v + S[r].v;
    for (const e of [p, q, r]) (A_[e] += m), (C_[e] += 3);
  }
  for (let i = 0; i < P.count; i++) {
    const o = S[id[i]],
      a = o.m ? 0 : sst(clamp(((o.v * 0.5 + (A_[id[i]] / (C_[id[i]] || 1)) * 0.5 - 0.4) / 0.3), 0, 1));
    if (!a) continue;
    const l = Math.hypot(o.x, o.y, o.z) || 1;
    P.setXYZ(i, P.getX(i) + (o.x / l) * by * a, P.getY(i) + (o.y / l) * by * a, P.getZ(i) + (o.z / l) * by * a);
  }
}
const loadBody = (k) =>
  A[k]
    ? Promise.resolve(A[k])
    : k[0] === "~"
      ? loadCustom(k.slice(1))
      : wait_[k] ||
        (typeof CP_BAKED !== "undefined" && CP_BAKED[k] && (wait_[k] = cpBake(k))) ||
        (wait_[k] = Promise.all([getJ(k + ".json"), loadTex(k + ".webp")])
          .then(async ([j, t]) => {
            const g = fixG(j, j.atlasH);
            if (k !== "hollow" && !HANDK && /^(silencer|demon|host|wolf|leech)$/.test(k)) await loadBody("hollow");
            fixHands(g, j.bones, k);
            liftCloth(g, t);
            if (typeof headFix === "function") headFix(k, g, j.bones);
            if (k === "hollow") handStock(g, j.bones);
            if (typeof addLips === "function") addLips(g, LIP_GIRL[k.split("_")[0]], 0, 0, j.bones, /^fang/.test(k) ? 0.0055 : 0);
            // soft baby hairs over the painted edge of her hair. They come with the wardrobe, which is fetched anyway
            if (typeof HD_LINE !== "undefined" && HD_LINE.test(k)) await cpFiles().then((D) => addHairline(g, cpPart(D, "lace0"), /^ash/.test(k) ? [0.8, 0.77, 0.72] : [0.1, 0.09, 0.11])).catch(() => {});
            return (A[k] = { tex: t, g, bones: j.bones });
          })
          .catch((e) => {
            delete wait_[k];
            throw e;
          }));
async function loadAll(prog) {
  A.sky = await loadTex("sky.webp");
  A.sky.wrapS = T3.RepeatWrapping;
  A.outfits = await getJ("outfits.json").catch(() => ({}));
  wardNames();
  const names = [
    "ribs",
    "vesper",
    "mask",
    "riot",
    "knox",
    "spine",
    "fang",
    "ash",
    "hollow",
    "silencer",
    "wolf",
    "demon",
    "host",
    "angel",
    "reaper",
    "props",
    "props2",
    "props3",
    "props4",
    "props5",
  ];
  let n = 0;
  await Promise.all(
    names.map(async (k) => {
      if (k === "props") {
        const [j, t] = await Promise.all([getJ("props.json"), loadTex("props.webp")]);
        A.props = { tex: t, g: {} };
        for (const q in j) if (q !== "_h") A.props.g[q] = fixG(j[q], j._h);
      } else if (/props[2345]/.test(k)) {
        const j = await getJ(k + ".json").catch((e) => {
          if (k === "props4") return {};
          throw e;
        });
        A.p2 = A.p2 || {};
        for (const q in j) if (q !== "_h") A.p2[q] = geo(j[q]);
      } else await loadBody(k);
      prog(++n / names.length);
    }),
  );
}
// the men come in quietly once the game is up
async function loadGuys() {
  await loadBody("encore").catch((e) => console.log("encore", e.message));
  for (const g of GUYS_NEW) await loadBody(g.k).catch(() => {});
}
const prop = (k, o) => {
  const p = A.p2[k];
  const m = new T3.Mesh(p || A.props.g[k], ps2(p ? p.tx || null : A.props.tex, o));
  m.frustumCulled = false;
  return m;
};
// ---------------------------------------------------------------- rigs
const B = {};
["root", "spine", "chest", "neck", "head", "uaL", "laL", "haL", "ulL", "llL", "ftL", "uaR", "laR", "haR", "ulR", "llR", "ftR"].forEach((n, i) => (B[n] = i));
const _q = new T3.Quaternion(),
  _q2 = new T3.Quaternion(),
  _v = V3(),
  _v2 = V3(),
  _m = new T3.Matrix4(),
  _one = V3(1, 1, 1);
const ZT = [0.95, 0.8, 0.72, 0.7, 0.6, 0.66, 0.58, 0.52, 0.92, 0.88, 0.7, 0.66, 0.58, 0.52, 0.92, 0.88, 0.7],
  _tq = new T3.Quaternion(),
  _t1 = V3(),
  _t2 = V3(),
  _t3 = V3(),
  _t4 = V3(),
  _t5 = V3(),
  _t6 = V3(),
  _t7 = V3(),
  _t8 = V3();
const _f1 = V3(),
  _f2 = V3(),
  _f3 = V3(),
  _f4 = V3(),
  _fq = new T3.Quaternion(),
  _fq0 = new T3.Quaternion(),
  _po2 = V3(),
  wrapR = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// where the heel and the ball of each shoe touch the floor, measured from the ankle
function soles(k) {
  const g = A[k].g;
  if (g.sole) return g.sole;
  const p = g.attributes.position.array,
    bi = g.attributes.bi.array,
    bw = g.attributes.bw.array;
  return (g.sole = [10, 16].map((f) => {
    let z0 = 9,
      z1 = -9,
      xh = 0,
      xb = 0,
      db = 9;
    const V = [],
      h = A[k].bones[f].h;
    for (let i = 0; i < p.length / 3; i++)
      if ((bw[i * 2] >= bw[i * 2 + 1] ? bi[i * 2] : bi[i * 2 + 1]) === f && p[i * 3 + 1] < g.lo + 0.03) {
        V.push(i);
        const z = p[i * 3 + 2];
        if (z < z0) {
          z0 = z;
          xh = p[i * 3];
        }
        if (z > z1) z1 = z;
      }
    if (!V.length) return { h: V3(0, g.lo - h[1], -0.05), b: V3(0, g.lo - h[1], 0.12) };
    const zb = z0 + (z1 - z0) * 0.86;
    for (const i of V) {
      const d = Math.abs(p[i * 3 + 2] - zb);
      if (d < db) {
        db = d;
        xb = p[i * 3];
      }
    }
    return { h: V3(0, g.lo - h[1], z0 + 0.012 - h[2]), b: V3(0, g.lo - h[1], zb - h[2]) };
  }));
}
// Half way round and something new begins (a dash, a cut, the floor): she never stops there and never turns back. She goes on round the way she was
// going, pulled in tight, and opens into the new pose. On the floor the same thing is a roll. r.cut: the flight let go of a trick
const _rF = new Float64Array(192),
  _tnQ = new T3.Quaternion(),
  _tnC = new T3.Quaternion(),
  _tnV = V3();
function turnOn(r, dt, sw, ground) {
  const S = r.tn || (r.tn = { on: 0, x: V3(), a: 0, v: 0, t: 0, T: 1, q: [] }),
    cut = r.cut;
  r.cut = 0;
  if (r.stiff || r.fresh === 2) return (S.on = 0), ground;
  if ((sw || cut) && !/^(emo|fid|duel|heel|sit)/.test(r.tag + "|" + (r.tagB || "")) && !/^(emo|fid|duel)/.test(r.tagB || "") && !r.pin) {
    S.on = 0;
    _tnQ.copy(r.q[0]).conjugate().premultiply(r.c[0]);
    if (_tnQ.w < 0) _tnQ.set(-_tnQ.x, -_tnQ.y, -_tnQ.z, -_tnQ.w);
    const L = Math.hypot(_tnQ.x, _tnQ.y, _tnQ.z),
      th = 2 * Math.atan2(L, _tnQ.w);
    // (a turn on her own axis is no flip: that one just goes on into the next thing)
    if (th > 1.2 && Math.abs(_tnQ.y / L) < 0.75) {
      S.x.set(_tnQ.x / L, _tnQ.y / L, _tnQ.z / L);
      const f = r.f0[0],
        v = (r.w[0] + f * r.qd[0]) * S.x.x + (r.w[1] + f * r.qd[1]) * S.x.y + (r.w[2] + f * r.qd[2]) * S.x.z;
      S.a = v > 3 ? th - Math.PI * 2 : th;
      S.v = v > 3 || v < 0 ? v : 0;
      S.T = clamp((Math.abs(S.a) * 1.75) / Math.max(Math.abs(S.v), 8), 0.14, ground ? 0.36 : 0.46);
      S.v = clamp(S.v, (-2.9 * Math.abs(S.a)) / S.T, (2.9 * Math.abs(S.a)) / S.T);
      S.t = 0;
      S.on = 1;
    }
  }
  if (!S.on) return ground;
  S.t += dt;
  const s = clamp(S.t / S.T, 0, 1),
    a = S.a * (1 + s * s * (2 * s - 3)) + S.v * S.T * s * (1 - s) * (1 - s);
  if (s >= 1) return (S.on = 0), ground;
  _tnQ.setFromAxisAngle(S.x, a);
  const tip = Math.acos(clamp(_tnV.set(0, 1, 0).applyQuaternion(_tnQ).y, -1, 1)),
    w = ramp(tip, 0.45, 1.25),
    free = !r.tagA || /^(carry|rest|tote|sheath)/.test(r.tagA),
    hold = /^(aim|rel|block|grab)/.test(r.tagA);
  if (w > 0) {
    if (S.k !== r.k) {
      // the tuck of this body, once
      const Q = r.q, y = r.off.y;
      r.q = Q.map(() => new T3.Quaternion());
      lay(r, sample(TUCK_, 0, _tnO));
      S.q = r.q;
      S.k = r.k;
      r.q = Q;
      r.off.y = y;
    }
    for (let i = 1; i < 17; i++) {
      const ar = (i > 4 && i < 8) || (i > 10 && i < 14);
      if (ar && !free) continue;
      r.q[i].slerp(_tnC.copy(r.q[0]).multiply(S.q[i]), w * (ar ? 0.8 : 0.94));
    }
  }
  for (let i = 0; i < 17; i++) if (!hold || !((i > 4 && i < 8) || (i > 10 && i < 14))) r.q[i].premultiply(_tnQ);
  r.ff = Math.max(r.ff, 0.9);
  if (free) r.fa = Math.max(r.fa, 0.7);
  if (ground && w > 0.04) {
    r.sup = SUP;
    r.pl = r.gait = 0;
  }
  return ground;
}
// the hand that goes to the gun, or lets go of it, travels there. Without this it was on it from one picture to the next.
// What is eased is only the difference between the arm of the pose and the arm that holds the gun, so a hand that is on it stays on it
const AE_ = ["uaL", "laL", "haL", "uaR", "laR", "haR"];
function armEase(r) {
  const X = r.aeX || (r.aeX = AE_.map(() => new T3.Quaternion())),
    ok = !r.stiff && !r.warm && r.ms - (r.aeM ?? -9) < 3;
  r.aeM = r.ms;
  if (!r.fSv) return;
  let on = 0;
  for (let i = 0; i < 6; i++) {
    const c = r.c[B[AE_[i]]],
      x = X[i];
    _tnQ.identity();
    if (r.fOn) _tnQ.copy(r.fSv[i]).conjugate().premultiply(c);
    if (!ok) x.copy(_tnQ);
    else {
      const a = x.angleTo(_tnQ);
      x.rotateTowards(_tnQ, 0.11 + 0.22 * a);
    }
    if (x.w < 0.99999 && x.w > -0.99999) on = 1;
  }
  if (!on || !ok) return;
  if (!r.fOn) {
    for (let i = 0; i < 6; i++) r.fSv[i].copy(r.c[B[AE_[i]]]);
    r.fOn = 1;
  }
  for (let i = 0; i < 6; i++) r.c[B[AE_[i]]].copy(X[i]).multiply(r.fSv[i]).normalize();
}
class Rig {
  constructor(k) {
    const a = A[k];
    this.k = k;
    this.blade = V3(0, 1, 0);
    this.blade2 = V3(0, 1, 0);
    this.mat = ps2(a.tex, { skin: 1 });
    this.mesh = new T3.Mesh(a.g, this.mat);
    this.mesh.frustumCulled = false;
    this.root = new T3.Group();
    this.root.add(this.mesh);
    this.h = a.bones.map((b) => V3(...b.h));
    this.par = a.bones.map((b) => b.p);
    this.rd = a.bones.map((b, i) =>
      V3(...b.t)
        .sub(this.h[i])
        .normalize(),
    );
    this.len = a.bones.map((b, i) => V3(...b.t).distanceTo(this.h[i]));
    this.kids = this.par.map((_, i) => {
      const r = [];
      for (let j = i; j < 17; j++) {
        let q = j;
        while (q >= 0 && q !== i) q = this.par[q];
        if (q === i) r.push(j);
      }
      return r;
    });
    this.q = this.h.map(() => new T3.Quaternion());
    this.c = this.h.map(() => new T3.Quaternion());
    this.p = this.h.map((v) => v.clone());
    this.lo = a.g.lo;
    this.drop = 0;
    this.off = V3();
    this.hid = new Uint8Array(17);
    this.w = new Float32Array(51);
    this.oy = 0;
    this.dx = this.dz = 0;
    this.hook = 0;
    this.pin = null;
    this.sup = null;
    this.sq = 0;
    this.sqv = 0;
    this.tw = 0;
    this.stiff = 0;
    // motion: what the pose is called, how closely the body follows it, and where the feet are nailed down
    this.tag = this.tag0 = this.tagA = this.tagA0 = "";
    this.tsA = 1;
    this.freA = 2;
    this.ff = this.fa = 0;
    this.soft = 0.5;
    this.tsw = 1;
    this.qp = this.h.map(() => new T3.Quaternion());
    this.cq = this.h.map(() => new T3.Quaternion());
    this.qd = new Float32Array(51);
    this.f0 = new Float32Array(17);
    this.fresh = 2;
    this.sole = soles(k);
    this.U = (this.len[8] + this.len[9]) / 0.794;
    this.st = [0, 0];
    this.dr = [{}, {}];
    this.sc_ = [0, 0];
    this.fl = [{ on: 0 }, { on: 0 }];
    this.fv = new Float32Array(6);
    this.at = { x: 0, z: 0, yaw: 0, sc: 1, ok: 0 };
    this.pl = 0;
    this.gait = 0;
    this.gy = 0;
    this.push = -1;
    this.yo = 0;
    this.yv = 0;
    this.py = 0;
    this.dv = 0;
    this.gr = 0;
    this.mn = 0;
    // the game thinks 60 times a second; what is drawn in between is a blend of the last two poses
    this.m0 = new Float32Array(272);
    this.m1 = new Float32Array(272);
    this.ms = 0;
    this.s0 = 1;
    this.y0 = this.y1 = 0;
    const me = this,
      g_ = this.root,
      um = g_.updateMatrixWorld;
    g_.updateMatrixWorld = function (f) {
      me.between();
      if (me.flx) flailShow(me);
      um.call(this, f);
    };
    this.rt = 0;
    this.ox = 0;
    this.oxp = this.oyp = 0;
    if (typeof clothOn === "function") clothOn(this);
    if (typeof hairPrint === "function") hairPrint(this);
    if (typeof facePaint === "function") facePaint(this);
    if (typeof handsOn === "function") handsOn(this);
    if (typeof wingsOn === "function") wingsOn(this);
  }
  hide(b, on = 1) {
    for (const i of this.kids[b]) this.hid[i] = on;
  }
  zero() {
    for (const q of this.q) q.identity();
    this.off.set(0, 0, 0);
    this.flat = 1;
    this.hook = this.tote = this.hgun = 0;
    this.pin = null;
    this.sup = null;
    this.tag = this.tagA = "";
    this.ff = this.fa = 0;
    this.pl = this.gait = 0;
    this.gy = 0;
    this.push = -1;
    this.soft = 0.5;
    this.mn = this.rt = this.abs = 0;
    this.gx = this.rl = this.rf = null;
    this.nofore = 0;
  }
  place(x, z, yaw, sc = 1) {
    const a = this.at;
    if (a.ok && Math.hypot(x - a.x, z - a.z) > 2.5) this.fl[0].on = this.fl[1].on = 0;
    a.x = x;
    a.z = z;
    a.yaw = yaw;
    a.sc = sc;
    a.ok = 1;
  }
  // the body keeps the speed it had: a jump starts with her weight still sinking, a landing goes on falling for a moment
  bump(v) {
    this.yv += v;
  }
  rot(b, x, y, z, deg) {
    _q.setFromAxisAngle(_v.set(x, y, z).normalize(), deg * D2R);
    for (const i of this.kids[b]) this.q[i].premultiply(_q);
  }
  aim(b, x, y, z) {
    _v.set(x, y, z).normalize();
    _v2.copy(this.rd[b]).applyQuaternion(this.q[b]);
    _q.setFromUnitVectors(_v2, _v);
    for (const i of this.kids[b]) this.q[i].premultiply(_q);
  }
  limb(u, l, a, b) {
    if (this.tw && (u === B.uaL || u === B.uaR)) {
      const c = Math.cos(this.tw),
        s = Math.sin(this.tw);
      this.aim(u, a[0] * c + a[2] * s, a[1], a[2] * c - a[0] * s);
      this.aim(l, b[0] * c + b[2] * s, b[1], b[2] * c - b[0] * s);
      return;
    }
    this.aim(u, ...a);
    this.aim(l, ...b);
  }
  foot(b, pitch = 0, yaw = 0) {
    this.q[b].setFromAxisAngle(_v.set(1, 0, 0), pitch * D2R);
    if (yaw) this.q[b].premultiply(_q.setFromAxisAngle(UP, yaw * D2R));
  }
  // Every bone rides its drawn pose and carries what is left over on a spring. When the pose changes to another one (tag), the
  // body keeps the place and the speed it had and settles into the new one, so nothing ever jumps. ff 0: pure spring, loose and late
  // one broken number stays in a body for good and makes her invisible. Found one: clean her out and carry on
  heal() {
    let s = this.oy + this.ox + this.off.x + this.off.y;
    for (let i = 0; i < 17; i++) s += this.q[i].x + this.q[i].w + this.c[i].x + this.c[i].w + this.w[i * 3] + this.w[i * 3 + 1] + this.w[i * 3 + 2];
    if (isFinite(s)) return;
    const f = (v) => {
      if (ArrayBuffer.isView(v)) for (let i = 0; i < v.length; i++) isFinite(v[i]) || (v[i] = 0);
      else if (v && v.isQuaternion) isFinite(v.x + v.y + v.z + v.w) || v.identity();
      else if (v && v.isVector3) isFinite(v.x + v.y + v.z) || v.set(0, 0, 0);
    };
    for (const k in this) {
      const v = this[k];
      if (v !== v) this[k] = 0;
      else if (Array.isArray(v)) v.forEach(f);
      else f(v);
    }
    this.fly = null;
    this.fresh = 2;
  }
  solve(dt, k = 18, ground = true) {
    foreUndo(this);
    railUndo(this);
    if (!(dt > 1e-4)) dt = 1 / 60; // speeds are measured by dividing by this
    this.heal();
    this.keep();
    const B_ = this.mat.uniforms.bones.value,
      W_ = this.w,
      D = this.qd,
      sw = this.tag !== this.tag0,
      sA = sw || this.tagA !== this.tagA0;
    this.tagB = this.tag0;
    this.tag0 = this.tag;
    this.tagA0 = this.tagA;
    this.tsw = sw ? 0 : this.tsw + dt;
    this.tsA = sA ? 0 : this.tsA + dt;
    ground = turnOn(this, dt, sw, ground);
    const oB = k * 1.12 * (this.stiff ? 1 : lerp(this.soft, 1, clamp(this.tsw / 0.11, 0, 1))),
      oA = k * 1.12 * (this.stiff ? 1 : lerp(this.soft, 1, clamp(this.tsA / 0.11, 0, 1))),
      n = Math.max(1, Math.ceil((k * (this.gait ? 1.7 : 1.12) * dt) / 0.45)),
      h = dt / n,
      init = this.fresh === 2,
      lg = this.gait && this.pl === 1;
    for (let i = 0; i < 17; i++) {
      const ar = (i > 4 && i < 8) || (i > 10 && i < 14),
        om = ar ? oA : lg && ((i > 7 && i < 11) || i > 13) ? Math.min(38, oB * 1.75) : oB,
        c = this.c[i],
        q = this.q[i],
        z = this.stiff ? 1 : ZT[i],
        // a limb has weight: however far it has to go, this is how hard it can be thrown. A run has its own beat and is left alone
        cap = (this.stiff || init ? 1e9 : !i ? 4000 : ar ? 1500 : i < 5 ? 1150 : this.gait ? lerp(1500, 6000, clamp(this.tsw / 0.16, 0, 1)) : 1250) * h,
        o3 = i * 3,
        f = this.stiff ? 0 : ar ? this.fa : this.ff,
        f0 = this.f0[i];
      this.cq[i].copy(c);
      if (f !== f0) {
        const d = f0 - f;
        W_[o3] += d * D[o3];
        W_[o3 + 1] += d * D[o3 + 1];
        W_[o3 + 2] += d * D[o3 + 2];
        this.f0[i] = f;
      }
      if ((ar ? sA : sw) || init) {
        if (f)
          for (let j = 0; j < 3; j++) {
            W_[o3 + j] += f * D[o3 + j];
            D[o3 + j] = 0;
          }
        else D[o3] = D[o3 + 1] = D[o3 + 2] = 0;
      } else {
        _q.copy(this.qp[i]).conjugate().premultiply(q);
        if (_q.w < 0) _q.set(-_q.x, -_q.y, -_q.z, -_q.w);
        const L = Math.hypot(_q.x, _q.y, _q.z),
          g = (L > 1e-6 ? (2 * Math.atan2(L, _q.w)) / L : 2) / dt;
        let x = _q.x * g,
          y = _q.y * g,
          v = _q.z * g;
        if (i && !this.gait) {
          // a drawn move may whip a limb from one side to the other in no time. She only follows as fast as a limb goes, the spring does the rest
          const e = 13 / Math.max(13, Math.hypot(x - D[0], y - D[1], v - D[2]));
          x = D[0] + (x - D[0]) * e;
          y = D[1] + (y - D[1]) * e;
          v = D[2] + (v - D[2]) * e;
        }
        const dl = Math.hypot(x - D[o3], y - D[o3 + 1], v - D[o3 + 2]);
        if (ar ? this.freA : this.fresh) {
          if (L * g < 30) {
            W_[o3] -= f * x;
            W_[o3 + 1] -= f * y;
            W_[o3 + 2] -= f * v;
            D[o3] = x;
            D[o3 + 1] = y;
            D[o3 + 2] = v;
          }
        } else if (dl < 11.7 || !f) {
          D[o3] = x;
          D[o3 + 1] = y;
          D[o3 + 2] = v;
        } else if (dl > 40) {
          const e = 0.8;
          D[o3] *= e;
          D[o3 + 1] *= e;
          D[o3 + 2] *= e;
        } else {
          const e = 11.7 / dl;
          D[o3] += (x - D[o3]) * e;
          D[o3 + 1] += (y - D[o3 + 1]) * e;
          D[o3 + 2] += (v - D[o3 + 2]) * e;
        }
        if (f) {
          const e = f * dt * 0.5;
          _q.set(D[o3] * e, D[o3 + 1] * e, D[o3 + 2] * e, 1).normalize();
          c.premultiply(_q);
        }
      }
      this.qp[i].copy(q);
      for (let s = 0; s < n; s++) {
        _q.copy(c).conjugate().premultiply(q);
        if (_q.w < 0) {
          _q.x = -_q.x;
          _q.y = -_q.y;
          _q.z = -_q.z;
          _q.w = -_q.w;
        }
        const L = Math.hypot(_q.x, _q.y, _q.z),
          g = L > 1e-6 ? (2 * Math.atan2(L, _q.w)) / L : 2;
        const kk = om * om * h * g,
          dd = Math.exp(-2 * z * om * h),
          s3 = s * 3;
        // measured against what her hips are pulled with, or a whole body going round would lose its legs
        let bx = i ? _rF[s3] : 0,
          by = i ? _rF[s3 + 1] : 0,
          bz = i ? _rF[s3 + 2] : 0,
          fx = _q.x * kk - bx,
          fy = _q.y * kk - by,
          fz = _q.z * kk - bz;
        const e = Math.min(1, cap / Math.max(1e-6, Math.hypot(fx, fy, fz)));
        fx = bx + fx * e;
        fy = by + fy * e;
        fz = bz + fz * e;
        if (!i) (_rF[s3] = fx), (_rF[s3 + 1] = fy), (_rF[s3 + 2] = fz);
        W_[o3] = (W_[o3] + fx) * dd;
        W_[o3 + 1] = (W_[o3 + 1] + fy) * dd;
        W_[o3 + 2] = (W_[o3 + 2] + fz) * dd;
        _q.set(W_[o3] * h * 0.5, W_[o3 + 1] * h * 0.5, W_[o3 + 2] * h * 0.5, 1).normalize();
        c.premultiply(_q);
      }
      c.normalize();
    }
    if (!this.stiff)
      for (const u of [8, 14]) {
        const l = u + 1;
        _f1.copy(this.rd[u]).applyQuaternion(this.c[u]);
        _f2.copy(this.rd[l]).applyQuaternion(this.c[l]);
        _f3.set(1, 0, 0).applyQuaternion(this.c[u]);
        _f4.crossVectors(_f3, _f1);
        const b = _f2.dot(_f4),
          fo = _f2.dot(_f1);
        if (b < 0 || fo < -0.8) {
          if (fo < -0.8) _v.copy(_f1).multiplyScalar(-0.8).addScaledVector(_f4, 0.6);
          else
            _v.copy(_f2)
              .addScaledVector(_f4, 0.012 - b)
              .normalize();
          _q.setFromUnitVectors(_f2, _v);
          this.c[l].premultiply(_q);
          this.c[l + 1].premultiply(_q);
          for (let j = 0; j < 3; j++) W_[l * 3 + j] = W_[u * 3 + j] + this.f0[u] * D[u * 3 + j] - this.f0[l] * D[l * 3 + j];
        }
      }
    armGuard(this);
    bodyRule(this);
    gripLock(this);
    foreLock(this);
    armEase(this);
    this.fresh = sw || init ? 1 : 0;
    this.freA = sA || init ? 1 : 0;
    const ey = this.off.y - this.oyp,
      ex = this.off.x - this.oxp;
    this.oyp = this.off.y;
    this.oxp = this.off.x;
    if (!sw && this.ff) {
      if (Math.abs(ey) < 0.06) this.oy += ey;
      if (Math.abs(ex) < 0.06) this.ox += ex;
    }
    const ke = 1 - Math.exp(-dt * (this.ff ? 14 : 24));
    this.oy += (this.off.y - this.oy) * ke;
    this.off.y = this.oy;
    this.ox += (this.off.x - this.ox) * ke;
    this.off.x = this.ox;
    this.p[0].copy(this.h[0]).add(this.off);
    for (let i = 1; i < 17; i++) {
      const a = this.par[i];
      this.p[i].copy(this.h[i]).sub(this.h[a]).applyQuaternion(this.c[a]).add(this.p[a]);
      if (i === B.uaL && this.shL) this.p[i].add(this.shL);
    }
    // where does the body rest? On its feet, on whatever is lowest, or hanging from a fixed point
    const fy = (f) => {
      const S = this.sole[f === B.ftL ? 0 : 1],
        q = this.c[f];
      return this.p[f].y + Math.min(_v.copy(S.h).applyQuaternion(q).y, _v.copy(S.b).applyQuaternion(q).y);
    };
    let wx = 0,
      wz = 0,
      want,
      rt = 26;
    if (this.pin) {
      const P_ = this.pin,
        h = this.hand(P_.b, _v, P_.k ?? 0.9);
      wx = P_.v[0] - h.x;
      want = P_.v[1] - h.y;
      wz = P_.v[2] - h.z;
      rt = P_.r || 40;
    } else if (this.sup) {
      let m = 9;
      for (const b of this.sup) {
        const y = b === B.ftL || b === B.ftR ? fy(b) : this.p[b].y - (b === B.head || b === B.chest ? 0.15 : b === B.root ? 0.12 : 0.05);
        if (y < m) m = y;
      }
      want = -m;
      rt = want > this.drop ? 120 : 32;
    } else if (this.pl === 2) want = -Math.min(this.drawn(0).y, this.drawn(1).y);
    else want = ground && !this.gait && !this.abs ? -Math.min(fy(B.ftL), fy(B.ftR)) : -this.lo;
    const kd = 1 - Math.exp(-dt * rt);
    if (this.pin || this.sup || this.stiff || init) {
      const d0 = this.drop;
      this.drop += (want - this.drop) * kd;
      this.dv = clamp((this.drop - d0) / dt, -3, 3);
    } else {
      const w_ = (this.rt || 25) / (1 + 1.0 * Math.max(0, Math.abs(want - this.drop) - 0.05)),
        m = 2,
        hh = dt / m;
      for (let i = 0; i < m; i++) {
        this.dv += ((want - this.drop) * w_ * w_ - 2 * w_ * this.dv) * hh;
        this.drop += this.dv * hh;
      }
    }
    this.dx += (wx - this.dx) * (this.pin ? kd : 1 - Math.exp(-dt * 12));
    this.dz += (wz - this.dz) * (this.pin ? kd : 1 - Math.exp(-dt * 12));
    this.gr = ground;
    // squash and stretch, and the weight that arrives late
    this.sqv += (-this.sq * 420 - this.sqv * 24) * dt;
    this.sq += this.sqv * dt;
    const sy = clamp(1 + this.sq, 0.72, 1.2);
    this.mesh.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
    if (this.stiff) {
      this.yo = this.yv = this.py = 0;
    } else {
      this.yv += (-this.yo * 230 - this.yv * 25) * dt;
      this.yo += this.yv * dt;
      if (this.yo < -0.34) {
        this.yo = -0.34;
        if (this.yv < 0) this.yv = 0;
      }
    }
    const dy = this.drop + (this.pin ? 0 : this.yo * this.U - this.py);
    for (let i = 0; i < 17; i++) {
      const p = this.p[i];
      p.y += dy;
      p.x += this.dx;
      p.z += this.dz;
    }
    if (!this.stiff && !this.pin && (this.pl || ground)) this.plant(dt);
    else {
      this.fl[0].on = this.fl[1].on = 0;
      this.py *= Math.exp(-dt * 18);
    }
    railFeet(this);
    for (let f = 0; f < 2; f++) {
      const p = this.p[f ? 16 : 10],
        L = this.fl[f];
      if (L.px !== undefined) {
        this.fv[f * 3] = (p.x - L.px) / dt;
        this.fv[f * 3 + 1] = (p.y - L.py) / dt;
        this.fv[f * 3 + 2] = (p.z - L.pz) / dt;
      }
      L.px = p.x;
      L.py = p.y;
      L.pz = p.z;
    }
    for (let i = 0; i < 17; i++) {
      const m = B_[i];
      if (this.hid[i]) {
        m.makeScale(0, 0, 0);
        m.setPosition(this.p[i]);
        continue;
      }
      m.compose(this.p[i], this.c[i], _one);
      _m.makeTranslation(-this.h[i].x, -this.h[i].y, -this.h[i].z);
      m.multiply(_m);
    }
    for (let i = 0; i < 17; i++) this.m1.set(B_[i].elements, i * 16);
  }
  // remember the last pose before a new one is made
  keep() {
    this.m0.set(this.m1);
    this.s0 = this.mesh.scale.y;
    this.y0 = this.y1;
    this.y1 = this.at.yaw;
    for (const c of this.root.children)
      if (c !== this.mesh && c !== this.tm) {
        if (c._s === this.ms && c._p1) {
          c._p0.copy(c._p1);
          c._q0.copy(c._q1);
          c._ok = 1;
        } else c._ok = 0;
      }
    const r = this.root;
    if (r._s === this.ms && r._p1) {
      r._p0.copy(r._p1);
      r._ok = 1;
    } else r._ok = 0;
    this.ms++;
  }
  between() {
    if (typeof acc === "undefined" || state === "load" || performance.now() - lt > 70 || this.stiff) return;
    const a = clamp(acc / H, 0, 1),
      B_ = this.mat.uniforms.bones.value,
      A0 = this.m0,
      A1 = this.m1;
    if (!this.ms || A0[15] !== 1) return;
    for (let i = 0; i < 17; i++) {
      const e = B_[i].elements,
        o = i * 16;
      for (let j = 0; j < 16; j++) e[j] = A0[o + j] + (A1[o + j] - A0[o + j]) * a;
    }
    if (this.cl) clothMix(this, a);
    for (const c of this.root.children)
      if (c !== this.mesh && c !== this.tm) {
        if (!c._p1) {
          c._p0 = V3();
          c._p1 = V3();
          c._q0 = new T3.Quaternion();
          c._q1 = new T3.Quaternion();
        }
        if (c._s !== this.ms) {
          c._s = this.ms;
          c._p1.copy(c.position);
          c._q1.copy(c.quaternion);
        }
        if (c._ok) {
          c.position.lerpVectors(c._p0, c._p1, a);
          c.quaternion.slerpQuaternions(c._q0, c._q1, a);
        }
      }
    const r = this.root;
    if (this.at.ok && state === "play") r.rotation.y = this.y0 + wrapR(this.y1 - this.y0) * a;
    if (this !== RG) {
      if (!r._p1) {
        r._p0 = V3();
        r._p1 = V3();
      }
      if (r._s !== this.ms) {
        r._s = this.ms;
        r._p1.copy(r.position);
      }
      if (r._ok && r._p0.distanceToSquared(r._p1) < 4) r.position.lerpVectors(r._p0, r._p1, a);
    }
  }
  // Feet. While one carries weight it stays exactly where it came down and the leg is bent to reach it.
  // pl 1: the gait says which foot is down. 2: she stands, and takes a small step when a foot is left behind. 3: pushing off. 0: only keep them out of the floor
  // where the drawn pose puts this foot: the spot under the ball, which way it points and how high the sole is
  drawn(f) {
    const T = this.dr[f],
      ul = f ? B.ulR : B.ulL,
      ft = ul + 2,
      S = this.sole[f],
      bh = S.b.z - S.h.z,
      qf = this.q[ft];
    _f4.copy(this.h[ul]).sub(this.h[0]).applyQuaternion(this.q[0]).add(this.h[0]).add(this.off);
    _f4.add(
      _f3
        .copy(this.h[ul + 1])
        .sub(this.h[ul])
        .applyQuaternion(this.q[ul]),
    );
    _f4.add(
      _f3
        .copy(this.h[ft])
        .sub(this.h[ul + 1])
        .applyQuaternion(this.q[ul + 1]),
    );
    _f1.copy(S.h).applyQuaternion(qf);
    _f2.copy(S.b).applyQuaternion(qf);
    _f3.set(1, 0, 0).applyQuaternion(qf);
    const y = (T.yw = Math.atan2(-_f3.z, _f3.x));
    if (_f1.y < _f2.y) {
      T.x = _f4.x + _f1.x + Math.sin(y) * bh;
      T.z = _f4.z + _f1.z + Math.cos(y) * bh;
    } else {
      T.x = _f4.x + _f2.x;
      T.z = _f4.z + _f2.z;
    }
    T.y = _f4.y + Math.min(_f1.y, _f2.y);
    return T;
  }
  plant(dt) {
    const X = this.at,
      c = Math.cos(X.yaw),
      s = Math.sin(X.yaw),
      e = X.sc * this.mesh.scale.x,
      gy = this.gy,
      W_ = this.w,
      D = this.qd;
    let need = 0;
    const G_ = this.fl;
    for (let f = 0; f < 2; f++) {
      const L = G_[f],
        ul = f ? B.ulR : B.ulL,
        ft = ul + 2,
        S = this.sole[f],
        A_ = this.p[ft],
        Q = this.c[ft],
        H = this.p[ul],
        bh = S.b.z - S.h.z;
      // where the sole is now, as the spot the ball of the foot covers once it is flat
      _f1.copy(S.h).applyQuaternion(Q);
      _f2.copy(S.b).applyQuaternion(Q);
      _f3.set(1, 0, 0).applyQuaternion(Q);
      let yw = Math.atan2(-_f3.z, _f3.x);
      const heel = _f1.y < _f2.y,
        low = A_.y + Math.min(_f1.y, _f2.y) - gy;
      let Fx, Fz;
      if (heel) {
        Fx = A_.x + _f1.x + Math.sin(yw) * bh;
        Fz = A_.z + _f1.z + Math.cos(yw) * bh;
      } else {
        Fx = A_.x + _f2.x;
        Fz = A_.z + _f2.z;
      }
      const put = () => {
        L.x = X.x + (Fx * c + Fz * s) * e;
        L.z = X.z + (Fz * c - Fx * s) * e;
        L.yw = X.yaw + yw;
        L.y = Math.max(0, low);
        L.on = 1;
        L.su = 0;
      };
      let lift = 0,
        tip = 0;
      if (!X.ok || !this.pl) L.on = 0;
      else if (this.pl === 1) {
        if (this.st[f]) {
          if (!L.on || L.su) put();
        } else L.on = 0;
      } else if (this.pl === 3) {
        if (f !== this.push) L.on = 0;
      } else {
        const sp = this.sp || 0;
        if (!L.on) {
          put();
          if (low > 0.05) {
            L.su = 1e-3;
            L.fx = L.x;
            L.fz = L.z;
            L.fw = L.yw;
            L.fy = L.y;
            L.T = 0.15;
          }
        }
        const T = this.drawn(f),
          iy = T.yw,
          ix = T.x,
          iz = T.z;
        const wx = X.x + (ix * c + iz * s) * e,
          wz = X.z + (iz * c - ix * s) * e,
          ww = X.yaw + iy,
          er = Math.hypot(wx - L.x, wz - L.z) / this.U,
          ea = Math.abs(wrapR(ww - L.yw)),
          O = G_[1 - f];
        if (!L.su && (er > (this.thr || 0.075) + sp * 0.02 || ea > 0.42) && (!O.su || O.su > 0.55)) {
          L.su = 1e-3;
          L.fx = L.x;
          L.fz = L.z;
          L.fw = L.yw;
          L.fy = 0;
          L.T = clamp(0.18 + er * 0.12 - sp * 0.015, 0.14, 0.3);
          L.h = 0.045 + Math.min(0.12, er * 0.14);
        }
        if (L.su && L.tx !== undefined && Math.hypot(wx - L.tx, wz - L.tz) > 0.22 * this.U) {
          L.su = 1e-3;
          L.fx = L.x;
          L.fz = L.z;
          L.fw = L.yw;
          L.fy = L.y;
          L.T = 0.2;
        }
        L.tx = wx;
        L.tz = wz;
        if (L.su) {
          L.su += dt / L.T;
          const u = Math.min(1, L.su),
            k = sst(u * 1.18 - 0.09);
          L.x = lerp(L.fx, wx, k);
          L.z = lerp(L.fz, wz, k);
          L.yw = L.fw + wrapR(ww - L.fw) * k;
          L.y = lerp(L.fy || 0, 0, k) + (L.h || 0.04) * this.U * Math.sin(u * Math.PI) ** 0.55;
          tip = 14 * Math.sin(u * Math.PI);
          if (L.su >= 1) {
            L.su = 0;
            L.y = 0;
          }
        }
      }
      let move = 0;
      _f4.copy(A_);
      _fq.copy(Q);
      if (L.on) {
        if (!L.su) L.y *= Math.exp(-dt * (L.y > 0.06 ? 17 : 30));
        const x = (L.x - X.x) / e,
          z = (L.z - X.z) / e,
          lx = x * c - z * s,
          lz = x * s + z * c;
        let dy = wrapR(L.yw - X.yaw - yw);
        if (Math.abs(dy) > 0.9 && !L.su) {
          dy = 0.9 * Math.sign(dy);
          L.yw = X.yaw + yw + dy;
        }
        if (this.pl === 2) {
          _fq0.copy(this.q[ft]).premultiply(_q.setFromAxisAngle(UP, wrapR(L.yw - X.yaw - this.dr[f].yw)));
          if (tip) _fq0.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), tip * D2R));
          _fq.slerp(_fq0, 1 - Math.exp(-dt * 26));
          _f3.set(1, 0, 0).applyQuaternion(_fq);
          yw = Math.atan2(-_f3.z, _f3.x);
        } else {
          yw += dy;
          _fq.premultiply(_q.setFromAxisAngle(UP, dy));
        }
        _fq0.copy(_fq);
        const mx = (this.len[ul] + this.len[ul + 1]) * 0.9975;
        const at = (p) => {
          _fq.copy(_fq0);
          if (p) _fq.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), p * D2R));
          _f1.copy(S.h).applyQuaternion(_fq);
          _f2.copy(S.b).applyQuaternion(_fq);
          if (_f1.y < _f2.y) _f4.set(lx - Math.sin(yw) * bh - _f1.x, gy + L.y - _f1.y, lz - Math.cos(yw) * bh - _f1.z);
          else _f4.set(lx - _f2.x, gy + L.y - _f2.y, lz - _f2.z);
          return _f4.distanceTo(H) - mx;
        };
        let o = at(0);
        if (o > 0) {
          const h2 = (_f4.x - H.x) ** 2 + (_f4.z - H.z) ** 2,
            vr = Math.sqrt(Math.max(0.05, mx * mx - h2));
          if (this.pl !== 3) need = Math.max(need, Math.min(0.22 * this.U, H.y + this.py - _f4.y - vr));
          const pm = clamp((this.pl === 3 ? 56 : 60) - Math.asin(clamp(-_f3.set(0, 0, 1).applyQuaternion(_fq0).y, -1, 1)) / D2R, 0, 74);
          let a = 0,
            b = 0,
            o1 = o;
          while (b < pm && o1 > 0) {
            a = b;
            b = Math.min(pm, b + 7);
            const q = at(b);
            if (q >= o1 && q > 0) {
              b = a;
              break;
            }
            o1 = q;
          }
          if (o1 > 0) {
            at(b);
            if (this.pl === 3) {
              L.on = 0;
              _f4.copy(A_);
              _fq.copy(Q);
            } else {
              const d = _f4.distanceTo(H);
              _v.subVectors(_f4, H)
                .multiplyScalar(mx / d)
                .add(H)
                .sub(_f4);
              _f4.add(_v);
              const wx = (_v.x * c + _v.z * s) * e,
                wz = (_v.z * c - _v.x * s) * e;
              L.x += wx;
              L.z += wz;
            }
          } else {
            for (let i = 0; i < 5; i++) {
              const m = (a + b) / 2;
              at(m) > 0 ? (a = m) : (b = m);
            }
            at(b);
          }
        }
        move = L.on;
      }
      const mn = this.pl === 1 && !L.on ? clamp((this.drawn(f).y - this.lo) * 0.6, 0, 0.1) : this.mn;
      L.lf =
        L.on || this.sup
          ? 0
          : low >= mn
            ? (L.lf || 0) * Math.exp(-dt * 24)
            : lerp(L.lf || 0, mn - low, 1 - Math.exp(-dt * (low < -0.02 ? 36 : 6 + 30 * clamp(this.tsw / 0.15, 0, 1))));
      if (!L.on && !this.sup && (low < 0 || L.lf > 0.004)) {
        _f4.copy(A_);
        _f4.y += Math.max(L.lf, low < 0 && low > -0.05 ? -low : 0);
        _fq.copy(Q);
        move = 1;
      }
      if (move && (this.pl !== 1 || this.tsw < 0.5)) {
        // the spot is found over a few frames when she comes from somewhere else. Out of the floor always at once
        const y = _f4.y,
          d = _f1.subVectors(_f4, A_).length(),
          m = (this.pl === 1 ? lerp(0.045, 0.4, clamp((this.tsw - 0.14) / 0.36, 0, 1) ** 2) : 0.045) * this.U;
        if (d > m) {
          _f4.copy(A_).addScaledVector(_f1, m / d);
          if (y > _f4.y && low < 0) _f4.y = y;
          _fq0.copy(_fq);
          _fq.copy(Q).slerp(_fq0, m / d);
        }
      }
      if (move) {
        {
          const o = _f1.subVectors(A_, H).normalize(),
            k = _f2.subVectors(this.p[ul + 1], H);
          k.addScaledVector(o, -k.dot(o));
          _po2
            .set(0, 0, 1)
            .applyQuaternion(this.c[ul])
            .multiplyScalar(0.05 * this.U)
            .addScaledVector(k, 1.4);
        }
        legTo(this, this.c, f, H, _f4, _po2);
        this.p[ul + 1].copy(_lk);
        A_.copy(_f4);
        Q.copy(_fq);
        for (let i = ul; i <= ft; i++) {
          _q.copy(this.cq[i]).conjugate().premultiply(this.c[i]);
          if (_q.w < 0) _q.set(-_q.x, -_q.y, -_q.z, -_q.w);
          const L_ = Math.hypot(_q.x, _q.y, _q.z),
            g = Math.min(L_ > 1e-6 ? (2 * Math.atan2(L_, _q.w)) / L_ / dt : 2 / dt, 30 / Math.max(L_, 1e-6)),
            o = i * 3,
            ff = this.f0[i];
          W_[o] = _q.x * g - ff * D[o];
          W_[o + 1] = _q.y * g - ff * D[o + 1];
          W_[o + 2] = _q.z * g - ff * D[o + 2];
        }
      }
    }
    this.py += (need - this.py) * (1 - Math.exp(-dt * (need > this.py ? 34 : 14)));
  }
  // hair, ribbons, sashes: little chains simulated in the world, drawn in the rig's own space
  setTails(T) {
    if (this.tm) {
      this.root.remove(this.tm);
      this.tm.geometry.dispose();
      this.tm.material.dispose();
      this.tm = null;
    }
    this.tl = null;
    if (!T || !T.length) return;
    let nq = 0;
    this.tl = T.map((t) => {
      const n = t.n || 5,
        ro = n * 3, // three smooth steps for each joint
        st = t.fl
          ? [{ u: 0, w: 1, l: 1, c: 1, d: 0 }]
          : [
              { u: 0, w: 0.62, l: 1, c: 0.72, d: -0.4 },
              { u: -0.62, w: 0.36, l: 0.9, c: 0.95, d: 0.1 },
              { u: 0.6, w: 0.38, l: 0.84, c: 0.88, d: 0.12 },
              { u: -0.24, w: 0.3, l: 0.97, c: 1.35, d: 0.35 },
              { u: 0.3, w: 0.26, l: 0.93, c: 1.15, d: 0.4 },
            ];
      nq += ro * st.length;
      return { ...t, n, ro, str: st, w: t.w * (t.fl ? 1 : 0.8), o: V3(...t.o), d: V3(...(t.d || [0, -0.5, -1])).normalize(), s: t.l / n, p: null };
    });
    const g = new T3.BufferGeometry();
    g.setAttribute("position", new T3.BufferAttribute(new Float32Array(nq * 12), 3).setUsage(T3.DynamicDrawUsage));
    g.setAttribute("normal", new T3.BufferAttribute(new Float32Array(nq * 12), 3).setUsage(T3.DynamicDrawUsage));
    const c = new Float32Array(nq * 16);
    let k = 0;
    for (const t of this.tl)
      for (const z of t.str)
        for (let i = 0; i < t.ro; i++)
          for (let v = 0; v < 4; v++) {
            const f = (i + (v > 1 ? 1 : 0)) / t.ro,
              // a band of light near the top, the way the painted hair has it
              m = (t.c[0] > 0.4 ? 0.72 : 1) * z.c * (1.05 - f * 0.35) * (t.fl ? 1 : 1 + 0.7 * Math.exp(-(((f - 0.2) / 0.09) ** 2))),
              q = k * 4;
            c[q] = t.c[0] * m;
            c[q + 1] = t.c[1] * m;
            c[q + 2] = t.c[2] * m;
            c[q + 3] = t.sh || 0.12;
            k++;
          }
    g.setAttribute("acol", new T3.BufferAttribute(c, 4));
    const uv = new Float32Array(nq * 8).fill(0.5), hp = A[this.k] && A[this.k].hp && T[0].b === B.head ? HDYE.strip(A[this.k].hp, T[0].c) : null;
    if (hp) {
      let j = 0;
      this.tl.forEach((t, n) => { for (const z of t.str) for (let i = 0; i < t.ro; i++) for (let v = 0; v < 4; v++) { uv[j++] = 0.5 + (n % 3 - 1) * 0.03 + (z.u * 0.5 + (v === 0 || v === 3 ? -0.5 : 0.5) * z.w) * 0.16; uv[j++] = 0.12 + ((i + (v > 1 ? 1 : 0)) / t.ro) * 0.78; } });
    }
    g.setAttribute("uv", new T3.BufferAttribute(uv, 2));
    const ix = [];
    for (let i = 0; i < nq; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    g.setIndex(ix);
    this.tm = new T3.Mesh(g, ps2(hp));
    this.tm.frustumCulled = false;
    this.root.add(this.tm);
  }
  // how far to her left a point in the world is from the middle of her head
  hdx(v, pos, iq, sc) {
    return _tlV.copy(v).sub(pos).applyQuaternion(iq).multiplyScalar(1 / sc).sub(this.p[B.head]).applyQuaternion(_tlQ.copy(this.c[B.head]).conjugate()).x;
  }
  tails(dt, pos, q, cam) {
    if (this.cl) clothTick(this, dt, pos, q);
    if (!this.tl) return;
    const sc = this.root.scale.x,
      iq = _tq.copy(q).conjugate();
    let k = 0;
    const P_ = this.tm.geometry.attributes.position.array,
      N_ = this.tm.geometry.attributes.normal.array,
      put = (v, n) => {
        _t1
          .copy(v)
          .sub(pos)
          .applyQuaternion(iq)
          .multiplyScalar(1 / sc);
        P_[k] = _t1.x;
        P_[k + 1] = _t1.y;
        P_[k + 2] = _t1.z;
        N_[k] = n.x;
        N_[k + 1] = n.y;
        N_[k + 2] = n.z;
        k += 3;
      };
    const wind = Math.sin(G.time * 1.7 + pos.x) * 0.8;
    for (const t of this.tl) {
      _t2.copy(t.o).applyQuaternion(this.c[t.b]).add(this.p[t.b]).multiplyScalar(sc).applyQuaternion(q).add(pos);
      _t3.copy(t.d).applyQuaternion(this.c[t.b]).applyQuaternion(q);
      const L = t.s * sc;
      if (!t.p || t.p[0].distanceToSquared(_t2) > 9) {
        t.p = Array.from({ length: t.n + 1 }, (_, i) => _t2.clone().addScaledVector(_t3, L * i));
        t.v = t.p.map(() => V3());
      }
      const p = t.p;
      // most of her own movement is simply carried along. Only the rest whips, so a step to the side does not throw it all over
      const mvx = (_t2.x - p[0].x) * 0.87, mvy = (_t2.y - p[0].y) * 0.7, mvz = (_t2.z - p[0].z) * 0.87;
      p[0].copy(_t2);
      for (let i = 1; i <= t.n; i++) {
        const v = t.v[i];
        p[i].x += mvx; p[i].y += mvy; p[i].z += mvz;
        v.multiplyScalar(Math.exp(-dt * (t.dr || 4.6)));
        if (v.y > 0) v.y *= Math.exp(-dt * 9);
        v.y -= (t.g ?? 11) * dt;
        v.x += wind * dt * (i / t.n) * 2;
        v.addScaledVector(_t3, dt * (t.st ?? 26) * (1 - i / (t.n + 1)) ** 2);
        _t4.copy(p[i]);
        p[i].addScaledVector(v, dt);
        for (let r = 0; r < 2; r++) {
          _t1.subVectors(p[i], p[i - 1]);
          const l = _t1.length() || 1;
          p[i].copy(p[i - 1]).addScaledVector(_t1, L / l);
        }
        // tied up hair may fly level with its tie, not stand up over her head and her horns
        if (t.b === B.head) {
          _t1.copy(p[i]).sub(p[0]).applyQuaternion(iq).applyQuaternion(_tlQ.copy(this.c[B.head]).conjugate());
          const up = _t1.y - 0.02 * sc;
          if (up > 0 && _t1.z > -0.3 * sc) p[i].addScaledVector(_t1.set(0, -1, 0).applyQuaternion(this.c[B.head]).applyQuaternion(q), up * 0.7);
          // and it slides off her shoulders and arms
          for (const b of TL_ARM) {
            _t1.copy(this.p[b]).multiplyScalar(sc).applyQuaternion(q).add(pos);
            _tlV.copy(this.p[b + 1]).multiplyScalar(sc).applyQuaternion(q).add(pos).sub(_t1);
            const ll = _tlV.lengthSq() || 1, f = clamp((p[i].x - _t1.x) * _tlV.x / ll + (p[i].y - _t1.y) * _tlV.y / ll + (p[i].z - _t1.z) * _tlV.z / ll, 0, 1);
            _t1.addScaledVector(_tlV, f);
            const d = p[i].distanceTo(_t1), R_ = 0.085 * sc;
            if (d < R_ && d > 1e-4) p[i].lerpVectors(_t1, p[i], R_ / d);
          }
        }
        // stay out of her back
        const hx = p[i].x - pos.x,
          hz = p[i].z - pos.z,
          hy = p[i].y - pos.y,
          hr = 0.13 * sc;
        if (hy < 1.5 * sc && hy > 0.2) {
          const l = Math.hypot(hx, hz);
          if (l < hr) {
            const f = (hr - l) / (l || 1);
            p[i].x += hx * f;
            p[i].z += hz * f;
          }
        }
        // and out of her face and off her throat: what swings to the front goes past the side of her head, never through it
        _t1.copy(p[i]).sub(pos).applyQuaternion(iq).multiplyScalar(1 / sc).sub(this.p[B.head]).applyQuaternion(_tlQ.copy(this.c[B.head]).conjugate());
        const tw = Math.abs(t.o.x) > 0.08, lo = tw ? 0.8 : 0.34;
        if (_t1.z > -0.06 && _t1.y > -lo && _t1.y < 0.34) {
          const w = (tw ? 0.2 : 0.135) * Math.min(1, (_t1.z + 0.06) / 0.07) * Math.min(1, (_t1.y + lo) / (lo * 0.35)), s = Math.abs(t.o.x) > 0.02 ? Math.sign(t.o.x) : Math.sign(_t1.x) || 1;
          if (_t1.x * s < w) p[i].addScaledVector(_t1.set(s, 0, 0).applyQuaternion(this.c[B.head]).applyQuaternion(q), w * sc - this.hdx(p[i], pos, iq, sc) * s * sc);
        }
        v.subVectors(p[i], _t4)
          .multiplyScalar(1 / Math.max(dt, 0.004))
          .clampLength(0, 7);
      }
      // a smooth line through the joints, one side vector per point, so the pieces meet with no notches
      const M = t.ro,
        Q = (t.q = t.q || Array.from({ length: M + 1 }, () => [V3(), V3(), V3()]));
      for (let i = 0; i <= M; i++) {
        const f = (i / M) * t.n,
          j = Math.min(t.n - 1, f | 0),
          u = f - j,
          a = p[Math.max(0, j - 1)],
          b = p[j],
          c = p[j + 1],
          d = p[Math.min(t.n, j + 2)],
          u2 = u * u,
          u3 = u2 * u;
        for (const e of ["x", "y", "z"]) Q[i][0][e] = 0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u3);
      }
      for (let i = 0; i <= M; i++) {
        _t1.subVectors(Q[Math.min(M, i + 1)][0], Q[Math.max(0, i - 1)][0]);
        _t4.subVectors(cam, Q[i][0]);
        const s_ = Q[i][1].crossVectors(_t1, _t4).normalize();
        if (i && s_.dot(Q[i - 1][1]) < 0.2) s_.lerp(Q[i - 1][1], 0.7).normalize();
        Q[i][2].crossVectors(s_, _t1).normalize();
      }
      for (const z of t.str) {
        const wd = (f) => {
            const g_ = Math.min(1, f / z.l);
            return t.fl ? 0.55 + 0.45 * Math.min(1, f * 5) : (0.5 + 0.5 * Math.min(1, f * 6)) * Math.max(0, 1 - g_ ** 3);
          },
          at = (i, sd) => {
            const f = i / M,
              fr = 1 + 0.5 * f,
              ox = t.w * sc * (z.u * fr * Math.min(1, 0.35 + f * 3) + sd * z.w * wd(f) + (t.fl ? 0 : Math.sin(f * 9 + z.u * 5) * 0.07));
            return _t8.copy(Q[Math.min(M, Math.round(Math.min(f, z.l) * M))][0]).addScaledVector(Q[i][1], ox).addScaledVector(Q[i][2], z.d * t.w * sc * 0.25);
          };
        for (let i = 0; i < M; i++) {
          _t7.copy(Q[i][2]).applyQuaternion(iq);
          put(at(i, -1), _t7);
          put(at(i, 1), _t7);
          put(at(i + 1, 1), _t7);
          put(at(i + 1, -1), _t7);
        }
      }
    }
    this.tm.geometry.attributes.position.needsUpdate = true;
    this.tm.geometry.attributes.normal.needsUpdate = true;
  }
  hand(b, o, ext = 1) {
    return o
      .copy(this.rd[b])
      .applyQuaternion(this.c[b])
      .multiplyScalar(this.len[b] * ext)
      .add(this.p[b]);
  }
  dispose() {
    this.mat.dispose();
    if (this.wm) wingsOff(this);
    if (Array.isArray(this.hn)) for (const h of this.hn) h.m?.material.dispose();
    if (this.tm) {
      this.tm.geometry.dispose();
      this.tm.material.dispose();
    }
  }
}
// poses: forward +z, up +y, left arm/leg at +x
const POSE = {
  // a real stride: hips drop and twist, the chest answers, the knee snaps through
  legs(r, ph, mx, mz, amp = 42, knee = 78, lift = 1) {
    const f = Math.sign(mz || 1);
    r.rot(B.root, 0, 1, 0, 9 * Math.cos(ph) * Math.abs(mz) * f);
    r.rot(B.root, 0, 0, 1, 4 * Math.sin(ph) * lift);
    r.rot(B.chest, 0, 1, 0, -17 * Math.cos(ph) * Math.abs(mz) * f);
    for (const [u, l, t, o, s] of [
      [B.ulL, B.llL, B.ftL, 0, 1],
      [B.ulR, B.llR, B.ftR, Math.PI, -1],
    ]) {
      const p = ph + o,
        sw = Math.cos(p),
        th = (amp * Math.sin(p) + (Math.sin(p) > 0 ? amp * 0.28 * Math.sin(p) : 0)) * D2R + 0.14,
        kn = (12 + knee * Math.max(0, Math.sin(p * 1 + 1.15)) ** 1.4 * (sw > -0.35 ? 1 : 0.35)) * D2R,
        a = Math.sin(th),
        b = Math.sin(th - kn),
        c = 0.045 * s;
      r.limb(u, l, [mx * a + c, -Math.cos(th), mz * a], [mx * b + c * 0.5, -Math.cos(th - kn), mz * b]);
      r.foot(t, clamp(-(th - kn) * 62, -18, 70) * f * (Math.abs(mz) > 0.3 ? 1 : 0.2));
    }
  },
  // arms free to pump when she isn't shooting
  pump(r, ph, k = 1, out = 0.22) {
    const s = Math.cos(ph);
    for (const [u, l, q] of [
      [B.uaL, B.laL, 1],
      [B.uaR, B.laR, -1],
    ]) {
      const a = -s * q * k;
      r.limb(
        u,
        l,
        [(out + 0.1 * Math.abs(a)) * q, -1 + 0.28 * Math.abs(a), 0.95 * a - 0.05],
        [(-0.1 + 0.1 * (a < 0 ? 1 : 0)) * q, -0.15 + 0.75 * Math.max(0, a) - 0.25 * Math.max(0, -a), 0.95 + 0.25 * a],
      );
    }
  },
  stand(r, t, w = 1) {
    r.rot(B.root, 0, 0, 1, 3.5);
    r.rot(B.root, 0, 1, 0, -14);
    r.rot(B.spine, 0, 0, 1, -5);
    r.rot(B.chest, 0, 1, 0, 10);
    r.rot(B.spine, 1, 0, 0, 3 + 1.8 * Math.sin(t * 2.1));
    r.rot(B.head, 0, 1, 0, 8);
    r.limb(B.ulL, B.llL, [0.26 * w, -1, 0.24], [0.05, -1, -0.16]);
    r.limb(B.ulR, B.llR, [-0.22 * w, -1, -0.14], [-0.12, -1, -0.3]);
    r.foot(B.ftL, 0, 14);
    r.foot(B.ftR, 0, -30);
    r.off.y = -0.012 * Math.sin(t * 2.1) - 0.02;
  },
  // up: one knee drives, down: legs reach for the floor
  air(r, vy) {
    const u = sst((vy + 7) / 14);
    r.rot(B.root, 1, 0, 0, lerp(10, -6, u));
    r.limb(B.ulL, B.llL, [0.14, -1 + u * 0.35, lerp(0.35, 1.25, u)], [0.05, -1, lerp(0.05, -0.75, u)]);
    r.limb(B.ulR, B.llR, [-0.18, -1, lerp(-0.05, -0.55, u)], [-0.06, -1, lerp(-0.55, -1.1, u)]);
    r.foot(B.ftL, lerp(-8, 30, u));
    r.foot(B.ftR, lerp(10, 58, u));
  },
  arms(r, vy, t) {
    const u = sst((vy + 7) / 14);
    r.limb(B.uaL, B.laL, [0.95, lerp(0.35, -0.25, u), lerp(0.1, 0.45, u)], [0.55, lerp(0.75, 0.25, u), 0.45]);
    r.limb(B.uaR, B.laR, [-0.95, lerp(0.55, -0.15, u), lerp(-0.1, -0.35, u)], [-0.65, lerp(0.8, 0.1, u), lerp(0.3, -0.2, u)]);
  },
  dash(r, mx, mz) {
    r.rot(B.root, mz, 0, -mx, 48);
    r.rot(B.spine, mz, 0, -mx, -10);
    r.limb(B.ulL, B.llL, [0.12 - mx * 0.6, -0.35, 0.95 - mz * 0.1], [-mx * 0.9, -0.9, -0.55 - mz * 0.6]);
    r.limb(B.ulR, B.llR, [-0.15 - mx * 0.9, -0.8, -0.55 - mz * 0.6], [-mx, -0.45, -0.9 - mz * 0.6]);
    r.foot(B.ftL, 45);
    r.foot(B.ftR, 60);
  },
  slide(r, t = 0) {
    const w = Math.sin(t * 17) * 0.8;
    r.off.y = -0.8;
    r.rot(B.root, 1, 0, 0, -34 + w);
    r.rot(B.root, 0, 1, 0, -20);
    r.rot(B.spine, 1, 0, 0, 10);
    r.rot(B.chest, 1, 0, 0, 14);
    r.rot(B.chest, 0, 1, 0, 14);
    r.rot(B.head, 1, 0, 0, 12);
    r.limb(B.ulL, B.llL, [0.12, 0.02, 1], [0.05, -0.16, 1]);
    r.limb(B.ulR, B.llR, [-0.34, 0.5, 0.8], [0.1, -0.86, 0.42]);
    r.foot(B.ftL, -26);
    r.foot(B.ftR, 4);
    // one hand on the ground behind her, the other for balance. A gun or a blade takes them over
    r.limb(B.uaL, B.laL, [0.5, -0.62, -0.62], [0.3, -0.8, -0.5]);
    r.limb(B.uaR, B.laR, [-0.62, -0.2, 0.5], [-0.3, 0.35, 0.9]);
  },
  // sideways on a rail, knees soaking up the bumps
  grind(r, t, b) {
    r.rot(B.root, 0, 1, 0, 72);
    r.off.y = -0.2 - 0.05 * Math.sin(t * 11);
    r.rot(B.root, 1, 0, 0, 12 + 5 * Math.sin(t * 7));
    r.rot(B.root, 0, 0, 1, b);
    r.rot(B.spine, 0, 1, 0, -40);
    r.rot(B.head, 0, 1, 0, -34);
    r.limb(B.ulL, B.llL, [0.55, -0.85, 0.45], [0.4, -1, -0.35]);
    r.limb(B.ulR, B.llR, [-0.55, -0.85, 0.45], [-0.4, -1, -0.35]);
    r.foot(B.ftL, 10, 20);
    r.foot(B.ftR, 10, -20);
  },
  hang(r, t) {
    r.rot(B.root, 1, 0, 0, 14 * Math.sin(t * 3));
    r.limb(B.uaL, B.laL, [0.18, 1, 0.05], [0.05, 1, 0.05]);
    r.limb(B.uaR, B.laR, [-0.18, 1, -0.05], [-0.05, 1, 0.05]);
    r.limb(B.ulL, B.llL, [0.1, -1, 0.35], [0.05, -1, -0.35]);
    r.limb(B.ulR, B.llR, [-0.1, -1, 0.05], [-0.05, -1, -0.7]);
    r.foot(B.ftL, 40);
    r.foot(B.ftR, 50);
  },
  // tricks: u 0..1. She gathers, whips round, opens up before she lands
  trick(r, n, u, mx, mz) {
    const e = u < 0.12 ? -0.05 * sst(u / 0.12) : lerp(-0.05, 1, sst((u - 0.12) / 0.78)),
      tk = Math.sin(clamp(u * 1.15, 0, 1) * Math.PI);
    if (n === 0 || n === 1) {
      r.rot(B.root, n ? -1 : 1, 0, 0, 360 * e);
      r.rot(B.spine, 1, 0, 0, 38 * tk);
      r.limb(B.ulL, B.llL, [0.12, -1 + 1.15 * tk, 0.25 + tk], [0.05, -1, -0.2 - 0.9 * tk]);
      r.limb(B.ulR, B.llR, [-0.12, -1 + 1.05 * tk, 0.05 + tk], [-0.05, -1, -0.4 - 0.8 * tk]);
      r.limb(B.uaL, B.laL, [0.4, -0.5, 0.8], [-0.3, -0.6, 0.5]);
      r.limb(B.uaR, B.laR, [-0.4, -0.5, 0.8], [0.3, -0.6, 0.5]);
    } else if (n === 2) {
      r.rot(B.root, 0, 1, 0, 360 * e);
      r.rot(B.root, 0, 0, 1, -78 * tk * Math.sign(mx || 1));
      r.limb(B.ulL, B.llL, [1, -0.55, 0.1], [1, -0.7, -0.1]);
      r.limb(B.ulR, B.llR, [-1, -0.55, 0.1], [-0.9, -0.8, -0.1]);
      r.limb(B.uaL, B.laL, [1, 0.3, 0], [1, 0.45, 0.1]);
      r.limb(B.uaR, B.laR, [-1, 0.3, 0], [-1, 0.45, 0.1]);
    } else if (n === 3) {
      r.rot(B.root, 0, 0, 1, -360 * e * Math.sign(mx || 1));
      r.limb(B.ulL, B.llL, [0.95, -0.6, 0.15], [0.95, -0.8, 0]);
      r.limb(B.ulR, B.llR, [-0.95, -0.6, -0.15], [-0.95, -0.8, -0.2]);
      r.limb(B.uaL, B.laL, [0.8, 0.7, 0.1], [0.5, 1, 0.1]);
      r.limb(B.uaR, B.laR, [-0.8, 0.7, 0.1], [-0.5, 1, 0.1]);
    } else {
      r.rot(B.root, 0, 1, 0, 720 * e);
      r.rot(B.root, 1, 0, 0, 30 * tk);
      r.limb(B.ulL, B.llL, [0.05, -1, 0.5 * tk], [0.0, -1, -0.7 * tk]);
      r.limb(B.ulR, B.llR, [-0.05, -1, -0.1], [-0.0, -1, -0.2]);
      r.limb(B.uaL, B.laL, [0.3, -0.6, 0.6], [-0.7, 0.1, 0.5]);
      r.limb(B.uaR, B.laR, [-0.3, -0.6, 0.6], [0.7, 0.1, 0.5]);
    }
  },
  roll(r, u) {
    r.off.y = -0.62 * Math.sin(clamp(u * 1.05, 0, 1) * Math.PI) ** 0.6;
    r.rot(B.root, 1, 0, 0, 360 * sst(u));
    r.rot(B.spine, 1, 0, 0, 42);
    r.rot(B.head, 1, 0, 0, 24);
    const k = Math.sin(u * Math.PI);
    r.limb(B.ulL, B.llL, [0.12, -1 + 1.2 * k, 0.3 + k], [0.05, -1, -0.9 * k]);
    r.limb(B.ulR, B.llR, [-0.12, -1 + 1.1 * k, 0.1 + k], [-0.05, -1, -0.8 * k]);
    r.limb(B.uaL, B.laL, [0.4, -0.4, 0.9], [-0.4, -0.7, 0.4]);
    r.limb(B.uaR, B.laR, [-0.4, -0.4, 0.9], [0.4, -0.7, 0.4]);
  },
  gun1(r, y, z, k, run) {
    r.rot(B.chest, 0, 1, 0, 14);
    r.limb(B.uaR, B.laR, [-0.1, y - 0.05 + k * 0.5, z], [0.05, y + k * 0.9, z]);
    r.limb(B.uaL, B.laL, [0.55, -0.8, -0.05 + run * 0.4], [0.35, -0.35, 0.75]);
  },
  // off hand under the grip
  pistol(r, y, z, k) {
    r.rot(B.chest, 0, 1, 0, 10);
    r.limb(B.uaR, B.laR, [-0.16, y - 0.08 + k * 0.6, z], [0.13, y + 0.01 + k * 1.1, z]);
    r.limb(B.uaL, B.laL, [0.24, y - 0.22 + k * 0.5, z], [-0.34, y + 0.05 + k * 0.9, z]);
  },
  gun2h(r, y, z, k) {
    r.rot(B.chest, 0, 1, 0, 26);
    r.limb(B.uaR, B.laR, [-0.2, y - 0.1 + k * 0.5, z], [0.1, y + 0.02 + k * 0.8, z]);
    r.limb(B.uaL, B.laL, [0.1, y - 0.35 + k * 0.4, z], [-0.52, y + 0.18 + k * 0.7, z]);
  },
  dual(r, y, z, k, k2) {
    r.limb(B.uaR, B.laR, [-0.22, y - 0.05 + k * 0.6, z], [0.04, y + k, z]);
    r.limb(B.uaL, B.laL, [0.22, y - 0.05 + k2 * 0.6, z], [-0.04, y + k2, z]);
  },
  rifle(r, y, z, k) {
    r.rot(B.chest, 0, 1, 0, 30);
    r.limb(B.uaR, B.laR, [-0.42, -0.75 + y * 0.5, 0.3 - k * 0.3], [0.3, 0.42 + y * 0.8, z]);
    r.limb(B.uaL, B.laL, [0.1, -0.42 + y * 0.8, 0.9], [-0.55, 0.38 + y, z]);
  },
  block(r) {
    r.rot(B.chest, 0, 1, 0, 20);
    r.limb(B.uaR, B.laR, [-0.35, -0.25, 0.8], [0.75, 0.45, 0.55]);
    r.limb(B.uaL, B.laL, [0.35, -0.35, 0.8], [-0.55, 0.55, 0.55]);
  },
};
// slash n at time u 0..1 -> arm direction + blade direction
function slashPose(r, n, u, pit = 0) {
  const e = u < 0.18 ? -0.25 * sst(u / 0.18) : lerp(-0.25, 1.08, 1 - (1 - clamp((u - 0.18) / 0.42, 0, 1)) ** 3);
  let a, bl;
  const arc = (from, to, h0, h1) => {
    const th = lerp(from, to, e) * D2R,
      h = lerp(h0, h1, e);
    a = [-Math.sin(th), h, Math.cos(th)];
    const t2 = th - 0.55 * (to < from ? 1 : -1);
    bl = [-Math.sin(t2), h * 1.3 + 0.12, Math.cos(t2)];
  };
  if (n === 0) arc(105, -85, 0.55, -0.35);
  else if (n === 1) arc(-95, 95, 0.05, 0.18);
  else if (n === 2) {
    const th = lerp(150, -35, e) * D2R;
    a = [-0.12, Math.sin(th), Math.cos(th)];
    const t2 = th - 0.6;
    bl = [0.02, Math.sin(t2), Math.cos(t2)];
  } else {
    const th = lerp(-85, 115, e) * D2R;
    a = [-0.15, Math.sin(th), Math.cos(th)];
    const t2 = th + 0.5;
    bl = [0, Math.sin(t2), Math.cos(t2)];
  }
  a[1] += pit * 0.6;
  bl[1] += pit * 0.6;
  const tw = n === 0 ? lerp(-38, 38, e) : n === 1 ? lerp(38, -38, e) : n === 2 ? lerp(-14, 10, e) : 0;
  r.rot(B.spine, 0, 1, 0, tw * 0.6);
  r.rot(B.chest, 0, 1, 0, tw * 0.6);
  if (n >= 2) r.rot(B.spine, 1, 0, 0, n === 2 ? lerp(-16, 24, e) : lerp(22, -20, e));
  r.limb(B.uaR, B.laR, a, [a[0] * 0.8 + bl[0] * 0.3, a[1] * 0.8 + bl[1] * 0.3, a[2] * 0.8 + bl[2] * 0.3]);
  r.limb(B.uaL, B.laL, [0.7, -0.35, -0.35], [0.45, -0.15, 0.5]);
  r.blade = r.blade || V3();
  r.blade.set(...bl).normalize();
}
// ---------------------------------------------------------------- post: same treatment as the video
class Post {
  constructor(R) {
    this.R = R;
    const o = { minFilter: T3.NearestFilter, magFilter: T3.NearestFilter, type: T3.HalfFloatType };
    this.a = new T3.WebGLRenderTarget(4, 4, o);
    this.a.depthTexture = new T3.DepthTexture(4, 4, T3.UnsignedIntType);
    this.a.depthTexture.minFilter = this.a.depthTexture.magFilter = T3.NearestFilter;
    const l = { minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, type: T3.HalfFloatType, depthBuffer: false };
    this.b = new T3.WebGLRenderTarget(4, 4, l);
    this.c = new T3.WebGLRenderTarget(4, 4, l);
    this.cam = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.q = new T3.Mesh(new T3.PlaneGeometry(2, 2));
    this.q.frustumCulled = false;
    this.sc = new T3.Scene();
    this.sc.add(this.q);
    const v = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
      mk = (f, n) =>
        new T3.ShaderMaterial({
          vertexShader: v,
          fragmentShader: "precision highp float;varying vec2 u;" + f,
          uniforms: n,
          depthTest: false,
          depthWrite: false,
        });
    this.br = mk(
      "uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 s=min(texture2D(t,u+(vec2(x,y)*2.-1.)*p).rgb,4.);c+=max(s-.82,0.);}gl_FragColor=vec4(c*.25,1.);}",
      { t: { value: null }, p: { value: new T3.Vector2() } },
    );
    this.bl = mk(
      "uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-7;i<8;i++){float k=exp(-abs(float(i))*.34);c+=texture2D(t,u+d*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(c/w*1.7,1.);}",
      { t: { value: null }, d: { value: new T3.Vector2() } },
    );
    this.fi = mk(
      `uniform sampler2D t,b,z;uniform float nr,fr;uniform vec2 r;uniform float s,hurt,ab,rage,gl,ik,low,comic,blind,spd,flip;uniform vec2 mv;uniform vec3 fade;
  float bay(vec2 p){p=mod(floor(p),4.);int i=int(p.x+p.y*4.+.5);float v=0.;if(i==0)v=0.;else if(i==1)v=8.;else if(i==2)v=2.;else if(i==3)v=10.;else if(i==4)v=12.;else if(i==5)v=4.;else if(i==6)v=14.;else if(i==7)v=6.;else if(i==8)v=3.;else if(i==9)v=11.;else if(i==10)v=1.;else if(i==11)v=9.;else if(i==12)v=15.;else if(i==13)v=7.;else if(i==14)v=13.;else v=5.;return v/16.-.47;}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+s*7.13)*43758.5453);}
  float iw(vec2 q){float d=texture2D(z,q).r*2.-1.;return (fr+nr-d*(fr-nr))/(2.*nr*fr);}
  void main(){vec2 px=(floor(u*r)+.5),q=px/r; if(gl>0.){float n=h(floor(px/vec2(40.,10.))+floor(s*20.));if(n<gl*.35)q.x+=(h(floor(px/10.))-.5)*.14;}
   float k=(1.+ab)/r.x;vec3 c=vec3(texture2D(t,q-vec2(k,0.)).r,texture2D(t,q).g,texture2D(t,q+vec2(k,0.)).b);{vec2 dd=q-.5;float rr=length(dd*vec2(1.25,1.));float m1=spd*smoothstep(.34,.80,rr),m2=abs(flip)*smoothstep(.20,.52,rr);if(m1+m2>.01){vec2 dir=dd*m1*.11+vec2(0.,flip*.13)*smoothstep(.20,.52,rr);vec3 a=c;for(int i=1;i<6;i++)a+=texture2D(t,q-dir*float(i)/5.).rgb;c=mix(c,a/6.,clamp(m1+m2,0.,1.));}}{float m0=length(mv);if(m0>.004){vec2 dd=(q-.5)*vec2(1.2,1.);float kk=smoothstep(.10,.42,length(dd));vec3 a=c;for(int i=1;i<6;i++)a+=texture2D(t,q+mv*(float(i)/5.-.5)*kk).rgb;c=mix(c,a/6.,kk*smoothstep(.004,.02,m0));}}float w=iw(q);vec2 e=1./r;float wob=.75+.5*h(floor(px/5.));
   float a=abs(iw(q+vec2(e.x,0.))+iw(q-vec2(e.x,0.))-2.*w),b2=abs(iw(q+vec2(0.,e.y))+iw(q-vec2(0.,e.y))-2.*w),lp=max(a,b2)/max(w,.004);
   if(w>.10){float a3=abs(iw(q+vec2(2.*e.x,0.))+iw(q-vec2(e.x,0.))*2.-3.*w),b3=abs(iw(q+vec2(0.,2.*e.y))+iw(q-vec2(0.,e.y))*2.-3.*w);lp=max(lp,max(a3,b3)/w*.55*step(.55,wob-.1));}
   float ink=smoothstep(.030,.075,lp*wob)*clamp(w*70.,0.,1.)*ik;c=mix(c,vec3(.004,.0,.008),ink*.96);
   c+=texture2D(b,q).rgb*vec3(1.,.9,.95);
   c=1.-exp(-c*1.55);c=pow(c,vec3(.80));vec2 d=q-.5;float vg=clamp(1.12-.95*dot(d,d)*1.5,.25,1.);c*=vg;c=clamp((c-.03)*1.09,0.,1.);c=mix(c,c*c*(3.-2.*c),.55);float g=dot(c,vec3(.333));c=g+(c-g)*(1.1+rage*.25);
   c*=vec3(1.,.97,.95);if(low>0.){float br=h(floor(px/vec2(3.,2.)))*.5+.5*sin(px.x*.05+sin(px.y*.09)*3.)*sin(px.y*.07);float k2=smoothstep(.62,1.05,length(d)*1.45+br*.22*low);c=mix(c,vec3(.45+.4*step(.6,br),.0,.015),k2*low);}c=mix(c,vec3(g*1.4,.0,.02),clamp(hurt*dot(d,d)*3.2,0.,.85));if(blind>.5)c*=smoothstep(.02,.20,q.x+(h(floor(px/3.))-.5)*.03);if(comic>.5){float l3=dot(c,vec3(.35,.4,.25));float rr=step(.18,c.r-max(c.g,c.b));c=mix(vec3(step(.30,l3)*.97),vec3(.9,.03,.10),rr);}c+=(1.-comic)*(h(px)-.5)*(.03+.07*g*(1.-g));c=floor(c*27.+bay(px)+.5)/27.;gl_FragColor=vec4(mix(c,fade,0.)*1.,1.);}`,
      {
        t: { value: null },
        b: { value: null },
        r: { value: new T3.Vector2() },
        s: { value: 0 },
        hurt: { value: 0 },
        ab: { value: 0 },
        rage: { value: 0 },
        gl: { value: 0 },
        fade: { value: V3() },
        z: { value: null },
        nr: { value: 0.06 },
        fr: { value: 260 },
        ik: { value: 1 },
        low: { value: 0 },
        comic: { value: 0 },
        blind: { value: 0 },
        spd: { value: 0 },
        flip: { value: 0 },
        mv: { value: new T3.Vector2() },
      },
    );
  }
  size(w, h) {
    const s = Math.min(w, h),
      k = Math.max(1, s / (G.lowres || 300)),
      W = Math.round(w / k / 2) * 2,
      H = Math.round(h / k / 2) * 2;
    this.a.setSize(W, H);
    this.b.setSize(W >> 2, H >> 2);
    this.c.setSize(W >> 2, H >> 2);
    G.uni.uRes.value.set(W, H);
    this.fi.uniforms.r.value.set(W, H);
    this.br.uniforms.p.value.set(1 / W, 1 / H);
  }
  pass(m, to) {
    this.q.material = m;
    this.R.setRenderTarget(to);
    this.R.render(this.sc, this.cam);
  }
  render(sc, cam) {
    const R = this.R;
    R.setRenderTarget(this.a);
    R.clear();
    R.render(sc, cam);
    this.br.uniforms.t.value = this.a.texture;
    this.pass(this.br, this.b);
    const d = this.bl.uniforms.d.value;
    this.bl.uniforms.t.value = this.b.texture;
    d.set(1.2 / this.b.width, 0);
    this.pass(this.bl, this.c);
    this.bl.uniforms.t.value = this.c.texture;
    d.set(0, 1.0 / this.b.height);
    this.pass(this.bl, this.b);
    const f = this.fi.uniforms;
    f.t.value = this.a.texture;
    f.b.value = this.b.texture;
    f.z.value = this.a.depthTexture;
    f.nr.value = cam.near;
    f.fr.value = cam.far;
    f.s.value = G.time % 97;
    this.pass(this.fi, null);
  }
}

// a limb cut off a character: same mesh, only the triangles that belong to those bones
const _parts = {};
function partGeo(k, bones, pivot) {
  const id = k + bones + pivot;
  if (_parts[id]) return _parts[id];
  const g = A[k].g,
    ix = g.index.array,
    bi = g.attributes.bi.array,
    bw = g.attributes.bw.array,
    S = new Set(bones),
    o = [],
    dom = (v) => (S.has(bw[v * 2] >= bw[v * 2 + 1] ? bi[v * 2] : bi[v * 2 + 1]) ? 1 : 0);
  for (let i = 0; i < ix.length; i += 3) if (dom(ix[i]) + dom(ix[i + 1]) + dom(ix[i + 2]) > 1) o.push(ix[i], ix[i + 1], ix[i + 2]);
  const h = A[k].bones[pivot].h,
    p = g.attributes.position.array.slice();
  for (let i = 0; i < p.length; i += 3) {
    p[i] -= h[0];
    p[i + 1] -= h[1];
    p[i + 2] -= h[2];
  }
  const n = new T3.BufferGeometry();
  n.setAttribute("position", new T3.BufferAttribute(p, 3));
  for (const a of ["normal", "acol", "uv"]) n.setAttribute(a, g.attributes[a]);
  n.setIndex(o);
  return (_parts[id] = n);
}

// ================================================================ motion
// A clip is a few drawn poses with times. Everything in between is a smooth curve through them, and the springs in
// Rig.solve carry one clip into the next, so she never passes through a neutral pose on the way.
// Limbs are drawn in the body's own space and turn with it. up/fwd/left = +y/+z/+x, angles in degrees, rx+ tips forward.
const CK = ["rx", "ry", "rz", "y", "sx", "sy", "sz", "cx", "cy", "cz", "hx", "hy", "fL", "fR"],
  CL = ["lL", "lR", "aL", "aR"];
const BASE = {
  rx: 0,
  ry: 0,
  rz: 0,
  y: 0,
  sx: 0,
  sy: 0,
  sz: 0,
  cx: 0,
  cy: 0,
  cz: 0,
  hx: 0,
  hy: 0,
  fL: 0,
  fR: 0,
  lL: [0.12, -1, 0.1, 0.05, -1, -0.1],
  lR: [-0.12, -1, -0.05, -0.05, -1, -0.25],
  aL: [0.4, -0.9, 0.1, 0.2, -0.7, 0.5],
  aR: [-0.4, -0.9, 0.1, -0.2, -0.7, 0.5],
};
function clip(keys) {
  let q = BASE;
  const T = [],
    V = [];
  for (const [t, ...os] of keys) {
    q = Object.assign({}, q, ...os);
    T.push(t);
    const v = [];
    for (const k of CK) v.push(q[k]);
    for (const k of CL) v.push(...q[k]);
    V.push(v);
  }
  const n = T.length,
    W = CK.length + 24,
    M = V.map((v, i) =>
      v.map((x, j) => {
        if (i === 0 || i === n - 1) return 0;
        const a = (V[i][j] - V[i - 1][j]) / (T[i] - T[i - 1]),
          b = (V[i + 1][j] - V[i][j]) / (T[i + 1] - T[i]);
        // no overshoot past a drawn pose unless it keeps going the same way
        return j < 14 ? (a * b <= 0 ? 0 : (2 * a * b) / (a + b)) : (a + b) / 2;
      }),
    );
  return { T, V, M, W };
}
const _o = new Float64Array(CK.length + 24);
function sample(c, u, o = _o) {
  const T = c.T,
    n = T.length;
  u = clamp(u, T[0], T[n - 1]);
  let i = 0;
  while (i < n - 2 && u > T[i + 1]) i++;
  const h = T[i + 1] - T[i],
    s = (u - T[i]) / h,
    s2 = s * s,
    s3 = s2 * s,
    a = 2 * s3 - 3 * s2 + 1,
    b = (s3 - 2 * s2 + s) * h,
    d = -2 * s3 + 3 * s2,
    e = (s3 - s2) * h,
    A_ = c.V[i],
    B_ = c.V[i + 1],
    MA = c.M[i],
    MB = c.M[i + 1];
  for (let j = 0; j < c.W; j++) o[j] = a * A_[j] + b * MA[j] + d * B_[j] + e * MB[j];
  return o;
}
const _wt = [0, 0, 0],
  _wb = [0, 0, 0];
function lay(r, o, x = {}) {
  const tw = r.tw;
  r.tw = 0;
  const L = (u, l, j) => {
    _wt[0] = o[j];
    _wt[1] = o[j + 1];
    _wt[2] = o[j + 2];
    _wb[0] = o[j + 3];
    _wb[1] = o[j + 4];
    _wb[2] = o[j + 5];
    r.aim(u, ..._wt);
    r.aim(l, ..._wb);
  };
  if (!x.noLegs) {
    L(B.ulL, B.llL, 14);
    L(B.ulR, B.llR, 20);
    r.foot(B.ftL, o[12]);
    r.foot(B.ftR, o[13]);
  }
  if (!x.noArms) {
    L(B.uaL, B.laL, 26);
    L(B.uaR, B.laR, 32);
  }
  if (o[10]) r.rot(B.head, 1, 0, 0, o[10]);
  if (o[11]) r.rot(B.head, 0, 1, 0, o[11]);
  if (o[9]) r.rot(B.chest, 0, 0, 1, o[9]);
  if (o[7]) r.rot(B.chest, 1, 0, 0, o[7]);
  if (o[8]) r.rot(B.chest, 0, 1, 0, o[8]);
  if (o[6]) r.rot(B.spine, 0, 0, 1, o[6]);
  if (o[4]) r.rot(B.spine, 1, 0, 0, o[4]);
  if (o[5]) r.rot(B.spine, 0, 1, 0, o[5]);
  const m = x.mir || 1;
  if (o[2]) r.rot(B.root, 0, 0, 1, o[2] * m);
  if (o[0]) r.rot(B.root, 1, 0, 0, o[0]);
  if (o[1]) r.rot(B.root, 0, 1, 0, o[1] * m);
  r.off.y += o[3];
  r.tw = tw;
}
// drawn poses, reused all over
const PZ = {
  stretch: {
    lL: [0.05, -1, -0.04, 0.03, -1, -0.1],
    lR: [-0.05, -1, -0.1, -0.03, -1, -0.16],
    fL: 58,
    fR: 62,
    aL: [0.3, 1, 0.1, 0.12, 1, 0.05],
    aR: [-0.55, -0.75, -0.3, -0.35, -0.9, -0.1],
    sx: -8,
    cx: -8,
    hx: -14,
  },
  stretch2: {
    lL: [0.06, -1, 0.02, 0.03, -1, -0.06],
    lR: [-0.06, -1, -0.02, -0.03, -1, -0.1],
    fL: 55,
    fR: 55,
    aL: [0.75, 0.55, -0.25, 0.5, 0.9, -0.1],
    aR: [-0.75, 0.55, -0.25, -0.5, 0.9, -0.1],
    sx: -12,
    cx: -10,
    hx: -16,
  },
  tuck: {
    lL: [0.16, 0.42, 0.92, 0.05, -0.86, -0.46],
    lR: [-0.16, 0.34, 0.95, -0.05, -0.9, -0.4],
    fL: 40,
    fR: 46,
    aL: [0.5, -0.35, 0.8, -0.45, -0.8, 0.35],
    aR: [-0.5, -0.35, 0.8, 0.45, -0.8, 0.35],
    sx: 34,
    cx: 20,
    hx: 26,
  },
  pike: {
    lL: [0.1, 0.35, 0.95, 0.05, 0.3, 1],
    lR: [-0.1, 0.3, 0.95, -0.05, 0.25, 1],
    fL: 50,
    fR: 50,
    aL: [0.3, -0.1, 1, 0.1, 0.1, 1],
    aR: [-0.3, -0.1, 1, -0.1, 0.1, 1],
    sx: 30,
    cx: 16,
    hx: 10,
  },
  // bent like a bow: hips pushed out, heels coming up behind her
  layout: {
    lL: [0.12, -0.86, -0.62, 0.05, -0.42, -1],
    lR: [-0.14, -0.94, -0.36, -0.05, -0.62, -0.92],
    fL: 60,
    fR: 60,
    aL: [0.72, 0.72, -0.5, 0.35, 1, -0.45],
    aR: [-0.78, 0.6, -0.55, -0.45, 0.95, -0.5],
    sx: -27,
    cx: -22,
    hx: -30,
  },
  star: {
    lL: [1, -0.72, 0.1, 1, -0.82, -0.02],
    lR: [-1, -0.72, -0.05, -1, -0.82, -0.2],
    fL: 50,
    fR: 50,
    aL: [1, 0.42, 0, 1, 0.62, 0.1],
    aR: [-1, 0.42, 0, -1, 0.62, -0.05],
  },
  split: {
    lL: [0.18, -0.1, 1, 0.08, -0.3, 1],
    lR: [-0.2, -0.14, -1, -0.08, -0.05, -1],
    fL: 40,
    fR: 66,
    aL: [0.9, 0.15, -0.45, 0.85, 0.45, -0.2],
    aR: [-0.75, 0.35, 0.7, -0.5, 0.55, 0.7],
    sx: -4,
    cy: 16,
  },
  kick: {
    lL: [0.1, 0.1, 1, 0.05, 0.02, 1],
    lR: [-0.2, -0.25, 0.55, -0.05, -0.95, -0.55],
    fL: 30,
    fR: 50,
    aL: [0.8, -0.2, -0.5, 0.6, 0.35, 0.1],
    aR: [-0.6, 0.2, 0.6, -0.1, 0.6, 0.6],
    sx: -16,
    cy: -18,
  },
  wrap: {
    lL: [0.04, -0.45, 0.85, -0.12, -0.85, -0.55],
    lR: [-0.05, -1, -0.16, -0.02, -0.86, -0.6],
    fL: 55,
    fR: 55,
    aL: [0.25, -0.35, 0.75, -0.85, 0.1, 0.35],
    aR: [-0.25, -0.35, 0.75, 0.85, -0.05, 0.35],
    sx: 6,
    cx: 6,
    hx: 4,
  },
  dive: {
    lL: [0.12, -0.7, 0.72, 0.06, -0.72, -0.72],
    lR: [-0.14, -0.96, -0.42, -0.06, -0.38, -1],
    fL: 54,
    fR: 62,
    aL: [0.34, 0.95, 0.45, 0.1, 1, 0.3],
    aR: [-0.34, 0.9, 0.5, -0.12, 1, 0.35],
    sx: 16,
    cx: -10,
    hx: -26,
  },
  open: {
    lL: [0.24, -0.8, 0.68, 0.12, -1, 0.02],
    lR: [-0.22, -0.95, -0.1, -0.12, -0.85, -0.55],
    fL: 6,
    fR: 30,
    aL: [0.62, -0.42, 0.6, 0.22, 0.35, 0.9],
    aR: [-0.66, -0.38, -0.55, -0.62, 0.25, -0.2],
    sx: 10,
    cx: 5,
    cy: -8,
    hx: 4,
  },
  coil: {
    lL: [0.2, -0.55, 0.85, 0.08, -1, -0.35],
    lR: [-0.22, -0.62, 0.62, -0.08, -0.95, -0.55],
    fL: -6,
    fR: 10,
    aL: [0.55, -0.75, -0.6, 0.35, -0.9, -0.25],
    aR: [-0.55, -0.75, -0.6, -0.35, -0.9, -0.25],
    sx: 22,
    cx: 14,
    hx: -18,
  },
  grab: {
    lL: [0.16, -0.75, -0.7, 0.05, 0.35, -1],
    lR: [-0.14, -0.95, 0.1, -0.06, -1, -0.35],
    fL: 55,
    fR: 50,
    aL: [0.45, -0.2, -1, 0.15, -0.35, -1],
    aR: [-0.7, 0.95, 0.05, -0.35, 1, 0.2],
    sx: -22,
    cx: -18,
    cy: 18,
    hx: -18,
  },
};
const TRK = [
  /*0 front tuck*/ {
    c: clip([
      [0, PZ.coil, { rx: 0 }],
      [0.13, PZ.stretch2, { rx: 16 }],
      [0.34, PZ.tuck, { rx: 112 }],
      [0.62, PZ.tuck, { rx: 262 }],
      [0.8, PZ.pike, { rx: 326 }],
      [1, PZ.open, { rx: 360 }],
    ]),
  },
  /*1 back layout*/ {
    c: clip([
      [0, PZ.coil, { rx: 0 }],
      [0.16, PZ.stretch2, { rx: -22 }],
      [0.42, PZ.layout, { rx: -138 }],
      [0.68, PZ.layout, { rx: -262 }],
      [0.86, PZ.tuck, { rx: -332, sx: 14 }],
      [1, PZ.open, { rx: -360 }],
    ]),
  },
  /*2 side flip, tucked*/ {
    m: 1,
    c: clip([
      [0, PZ.coil],
      [0.14, PZ.stretch2, { rz: -18 }],
      [0.34, PZ.tuck, { rz: -112, rx: 8 }],
      [0.66, PZ.tuck, { rz: -262, rx: 8 }],
      [0.86, PZ.coil, { rz: -338 }],
      [1, PZ.open, { rz: -360 }],
    ]),
  },
  /*3 over an edge that is not there: a dive that turns into a roll in the air*/ {
    m: 1,
    c: clip([
      [0, PZ.coil],
      [0.2, PZ.dive, { rx: 46, rz: -14 }],
      [0.44, PZ.tuck, { rx: 150, rz: -26 }],
      [0.74, PZ.tuck, { rx: 290, rz: -12 }],
      [1, PZ.open, { rx: 360, rz: 0 }],
    ]),
  },
  /*4 cork*/ {
    c: clip([
      [0, PZ.coil],
      [0.16, PZ.wrap, { ry: 110, rx: -18, rz: -22 }],
      [0.45, PZ.wrap, { ry: 360, rx: -34, rz: -46 }],
      [0.68, PZ.wrap, { ry: 560, rx: -14, rz: -34 }],
      [0.84, PZ.coil, { ry: 678, rx: 0, rz: -10 }],
      [1, PZ.open, { ry: 720, rx: 0, rz: 0 }],
    ]),
  },
  /*5 dive and roll under*/ {
    c: clip([
      [0, PZ.coil],
      [0.18, PZ.dive, { rx: 58 }],
      [0.5, PZ.dive, { rx: 104 }],
      [0.74, PZ.tuck, { rx: 252 }],
      [1, PZ.open, { rx: 360 }],
    ]),
  },
  /*6 tucked turn*/ {
    c: clip([
      [0, PZ.coil],
      [0.18, PZ.tuck, { ry: 60, rx: -8 }],
      [0.6, PZ.tuck, { ry: 236, rx: -14 }],
      [0.84, PZ.coil, { ry: 330, rx: -4 }],
      [1, PZ.open, { ry: 360, rx: 0 }],
    ]),
  },
  /*7 double front*/ {
    c: clip([
      [0, PZ.coil],
      [0.12, PZ.stretch2, { rx: 24 }],
      [0.28, PZ.tuck, { rx: 150 }],
      [0.76, PZ.tuck, { rx: 590 }],
      [0.9, PZ.pike, { rx: 684 }],
      [1, PZ.open, { rx: 720 }],
    ]),
  },
  /*8 heel grab back flip*/ {
    c: clip([
      [0, PZ.coil],
      [0.2, PZ.grab, { rx: -40 }],
      [0.55, PZ.grab, { rx: -190 }],
      [0.8, PZ.layout, { rx: -310 }],
      [1, PZ.open, { rx: -360 }],
    ]),
  },
  /*9 gainer: goes on forwards while she turns backwards*/ {
    c: clip([
      [0, PZ.coil],
      [0.16, PZ.stretch2, { rx: -20 }],
      [0.4, PZ.tuck, { rx: -140 }],
      [0.72, PZ.tuck, { rx: -290 }],
      [1, PZ.open, { rx: -360 }],
    ]),
  },
  // no room to go round: these stay upright and are still a real move
  /*10 knees to her chest*/ {
    c: clip([
      [0, PZ.coil],
      [0.2, PZ.stretch2, { rx: -6 }],
      [0.5, PZ.tuck, { rx: 14, sx: 18, cx: 8, hx: -4 }],
      [0.68, PZ.tuck, { rx: 10, sx: 14, cx: 6, hx: 0 }],
      [1, PZ.open, { rx: 0 }],
    ]),
  },
  /*11 a high kick, the other leg folded under her*/ {
    m: 1,
    c: clip([
      [0, PZ.coil],
      [0.2, PZ.tuck, { rx: -6, ry: 14, sx: 10, cx: 6, hx: 0 }],
      [0.46, PZ.kick, { rx: -20, ry: -26, lL: [0.1, 0.5, 1, 0.05, 0.62, 1], lR: [-0.24, -0.35, 0.5, 0.05, -0.9, -0.7] }],
      [0.62, PZ.kick, { rx: -16, ry: -30, lL: [0.1, 0.3, 1, 0.05, 0.3, 1], lR: [-0.24, -0.4, 0.45, 0.05, -0.9, -0.7] }],
      [1, PZ.open, { rx: 0, ry: 0 }],
    ]),
  },
];
// a dash in the air: laid out along the way she flies, everything pulled in, once round like a bullet. t: seconds since it began
const DRILL_T = 0.4;
POSE.drill = (r, mx, mz, t) => {
  const k = ramp(t, 0, 0.09) * (1 - ramp(t, 0.25, DRILL_T));
  r.blend(k, (z) => {
    z.limb(B.ulL, B.llL, [0.12, -0.35, 0.8], [0.04, -0.75, -0.72]);
    z.limb(B.ulR, B.llR, [-0.12, -0.95, 0.12], [-0.05, -0.55, -0.9]);
    z.foot(B.ftL, 52);
    z.foot(B.ftR, 60);
    z.limb(B.uaL, B.laL, [0.4, -0.62, 0.5], [-0.72, 0.25, 0.5]);
    z.limb(B.uaR, B.laR, [-0.4, -0.62, 0.5], [0.72, 0.1, 0.5]);
    z.rot(B.spine, 1, 0, 0, 10);
    z.rot(B.head, 1, 0, 0, -24);
    z.rot(B.root, mz, 0, -mx, 78);
  });
  r.rot(B.root, mx, 0, mz, 360 * ramp(t, 0.03, DRILL_T - 0.03));
};
const TUCK_ = clip([
    [0, PZ.tuck],
    [1, PZ.tuck],
  ]),
  _tnO = new Float64Array(CK.length + 24);
POSE.trick = (r, n, u, mx = 0, mz = 1) => {
  const t = TRK[n] || TRK[0];
  lay(r, sample(t.c, u), { mir: t.m ? (mx < 0 ? -1 : 1) : mx < -0.5 ? -1 : 1 });
};
POSE.coil = (r) => lay(r, sample(CO, 0));
const CO = clip([
  [0, PZ.coil],
  [1, PZ.coil],
]);
// in the air the pose is read straight off how fast she rises or falls: stretch, hang, open, and arms up when it is a long way down
const AIRS = [
  clip([
    [0, PZ.stretch, { rx: 4 }],
    [0.34, PZ.kick, { rx: -8, sx: -8 }],
    [0.56, PZ.open],
    [
      1,
      {
        rx: -10,
        aL: [0.55, 1, -0.15, 0.3, 1, 0.1],
        aR: [-0.6, 1, -0.05, -0.35, 1, 0.15],
        lL: [0.18, -0.86, 0.52, 0.08, -0.95, -0.3],
        lR: [-0.16, -1, -0.1, -0.08, -0.8, -0.65],
        hx: 16,
        sx: 4,
      },
    ],
  ]),
  clip([
    [0, PZ.stretch2, { rx: 2 }],
    [0.34, PZ.tuck, { rx: 6, sx: 16, cx: 8, hx: 4 }],
    [0.56, PZ.open],
    [
      1,
      {
        rx: -8,
        aL: [0.7, 0.95, 0.1, 0.45, 1, 0.05],
        aR: [-0.5, 1, -0.15, -0.3, 1, 0.15],
        lL: [0.15, -1, -0.05, 0.07, -0.85, -0.6],
        lR: [-0.2, -0.82, 0.58, -0.08, -1, -0.2],
        hx: 16,
        sx: 4,
      },
    ],
  ]),
  clip([
    [0, PZ.stretch, { rx: 6, rz: -4 }],
    [0.34, PZ.split, { rx: 4 }],
    [0.56, PZ.open, { sy: 10 }],
    [
      1,
      {
        rx: -10,
        aL: [0.6, 1, -0.1, 0.4, 1, 0.1],
        aR: [-0.65, 0.95, 0.05, -0.35, 1, 0.1],
        lL: [0.22, -0.78, 0.62, 0.1, -1, -0.18],
        lR: [-0.18, -1, -0.2, -0.08, -0.8, -0.7],
        hx: 14,
        sy: 0,
      },
    ],
  ]),
  clip([
    [0, PZ.stretch2, { rx: -4 }],
    [0.34, PZ.layout, { rx: -4, sx: -12, cx: -8 }],
    [0.56, PZ.open, { sy: -10 }],
    [
      1,
      {
        rx: -8,
        aL: [0.62, 1, 0.0, 0.35, 1, 0.12],
        aR: [-0.62, 1, 0.0, -0.35, 1, 0.12],
        lL: [0.16, -0.95, 0.22, 0.08, -0.9, -0.5],
        lR: [-0.18, -0.88, 0.45, -0.08, -1, -0.25],
        hx: 16,
        sy: 0,
      },
    ],
  ]),
];
const TD = [0.56, 0.66, 0.6, 0.62, 0.62, 0.72, 0.62, 0.74, 0.72, 0.62, 0.42, 0.42];
const _a = new Float64Array(CK.length + 24),
  vU = (vy) => (vy > 0 ? lerp(0.34, 0, clamp(vy / 10, 0, 1)) : vy > -5 ? lerp(0.34, 0.56, -vy / 5) : lerp(0.56, 1, clamp((-vy - 5) / 11, 0, 1)));
POSE.air = (r, vy, st = 0, ph = 0) => {
  const o = sample(AIRS[st & 3], vU(vy), _a);
  if (ph) {
    // a long fall: the legs go on running, the hands catch at the air
    const f = clamp((-vy - 9) / 8, 0, 1),
      s = Math.sin(ph),
      c = Math.cos(ph);
    o[16] += s * 0.45 * f;
    o[19] += c * 0.35 * f;
    o[22] -= s * 0.45 * f;
    o[25] -= c * 0.35 * f;
    o[29] += 0.22 * Math.sin(ph * 1.7) * f;
    o[31] += 0.25 * Math.cos(ph * 1.5) * f;
    o[35] += 0.22 * Math.cos(ph * 1.6) * f;
    o[37] += 0.25 * Math.sin(ph * 1.8) * f;
  }
  lay(r, o);
};
POSE.arms = (r, vy, st = 0) => {
  const o = sample(AIRS[st & 3], vU(vy), _a);
  r.limb(B.uaL, B.laL, [o[26], o[27], o[28]], [o[29], o[30], o[31]]);
  r.limb(B.uaR, B.laR, [o[32], o[33], o[34]], [o[35], o[36], o[37]]);
};
// over the shoulder, a hand on the floor going in and one coming out
const ROLL = clip([
  [0, PZ.open, { rx: 20, y: -0.12 }],
  [0.16, PZ.tuck, { rx: 92, aL: [0.35, 0.75, 0.65, 0.1, 0.85, 0.5], aR: [-0.35, 0.75, 0.65, -0.1, 0.85, 0.5], hx: 44 }],
  [0.42, PZ.tuck, { rx: 205, hx: 46 }],
  [0.68, PZ.tuck, { rx: 318 }],
  [0.84, PZ.coil, { rx: 384, aR: [-0.3, -0.7, 0.9, -0.1, -1, 0.35] }],
  [
    1,
    {
      rx: 392,
      lL: [0.12, -0.45, 0.95, 0.05, -1, -0.25],
      lR: [-0.12, -0.92, -0.42, -0.05, -0.55, -0.95],
      aL: [0.4, -0.5, -0.95, 0.3, -0.2, -0.5],
      aR: [-0.3, -0.35, 0.95, -0.05, 0.3, 1],
      sx: 4,
      cx: 2,
      hx: -22,
    },
  ],
]);
const SUP = [B.head, B.haL, B.haR, B.ftL, B.ftR, B.root, B.chest, B.llL, B.llR];
POSE.roll = (r, u) => {
  lay(r, sample(ROLL, u));
  r.sup = SUP;
};
// a hard drop: one knee, one hand, then up and out of it like a sprinter
const HARD = clip([
  [0, PZ.open, { sx: 18 }],
  [
    0.14,
    {
      rx: 34,
      sx: 26,
      cx: 10,
      hx: -34,
      cy: -22,
      lL: [0.34, 0.5, 0.85, 0.12, -0.83, 0.5],
      lR: [-0.34, -0.8, 0.6, -0.18, -0.68, -0.76],
      fL: -30,
      fR: 60,
      aR: [-0.26, -0.55, 0.85, -0.08, -0.62, 0.8],
      aL: [0.85, 0.35, -0.75, 0.6, 0.8, -0.35],
    },
  ],
  [0.46, { rx: 32, hx: -40 }],
  [
    0.66,
    {
      rx: 40,
      sx: 14,
      cy: 0,
      lL: [0.16, -0.55, 0.85, 0.06, -1, -0.3],
      lR: [-0.14, -0.9, -0.45, -0.06, -0.65, -0.85],
      aR: [-0.3, -0.85, 0.65, -0.05, -0.75, 0.75],
      aL: [0.35, -0.55, -0.85, 0.25, -0.2, -0.6],
      hx: -30,
    },
  ],
  [
    1,
    {
      rx: 14,
      sx: 6,
      cx: 2,
      hx: -8,
      lL: [0.12, -1, 0.1, 0.05, -1, -0.15],
      lR: [-0.12, -1, -0.1, -0.05, -0.9, -0.45],
      aL: [0.4, -0.9, 0.1, 0.2, -0.7, 0.5],
      aR: [-0.4, -0.9, 0.1, -0.2, -0.7, 0.5],
      fR: 20,
    },
  ],
]);
POSE.hard = (r, u) => {
  lay(r, sample(HARD, u));
  r.sup = [B.ftL, B.ftR, B.haR, B.llR];
};
// ---------------------------------------------------------------- rails
// low and sideways, arms never still: one goes up when the other goes down
POSE.grind = (r, t, b = 0) => {
  const th = t * 4.6,
    s = Math.sin(th),
    c = Math.cos(th),
    e = Math.exp(-t * 5.5),
    s2 = Math.sin(t * 9.7),
    dn = -0.3 - 0.34 * e - 0.035 * s2;
  r.off.y = dn * 0.35;
  const k = 0.38 - 0.1 * e;
  r.aim(B.ulL, 0.5, -k * 1.0, 0.58);
  r.aim(B.llL, 0.34, -1, -0.42);
  r.aim(B.ulR, -0.52, -k * 0.95, 0.6);
  r.aim(B.llR, -0.3, -1, -0.46);
  r.foot(B.ftL, 8, 18);
  r.foot(B.ftR, 8, -18);
  r.limb(B.uaL, B.laL, [0.95, 0.1 + 0.5 * s, 0.3 * c], [0.9, 0.3 + 0.45 * s, 0.35 + 0.25 * c]);
  r.limb(B.uaR, B.laR, [-0.95, 0.1 - 0.5 * s, -0.3 * c + 0.1], [-0.9, 0.3 - 0.45 * s, 0.35 - 0.25 * c]);
  r.rot(B.head, 1, 0, 0, -30);
  r.rot(B.head, 0, 1, 0, -34);
  r.rot(B.chest, 0, 0, 1, -7 * s);
  r.rot(B.spine, 1, 0, 0, 26 + 16 * e);
  r.rot(B.spine, 0, 1, 0, -40);
  r.rot(B.root, 0, 0, 1, b + 6 * s);
  r.rot(B.root, 1, 0, 0, 16 + 8 * e);
  r.rot(B.root, 0, 1, 0, 72);
};
// things to do on a rail when there is nobody to shoot
const CR_ = {
  rx: 18,
  ry: 72,
  lL: [0.5, -0.62, 0.58, 0.34, -1, -0.42],
  lR: [-0.52, -0.6, 0.6, -0.3, -1, -0.46],
  fL: 8,
  fR: 8,
  sx: 24,
  cx: 6,
  hx: -20,
  aL: [0.95, 0.2, 0.2, 0.85, 0.5, 0.4],
  aR: [-0.95, 0.0, -0.1, -0.85, 0.2, 0.3],
};
const HS = { aL: [0.24, 1, 0.1, 0.12, 1, 0.12], aR: [-0.24, 1, 0.1, -0.12, 1, 0.12], sx: -6, cx: -6, hx: -34, fL: 60, fR: 60 };
const RTK = [
  /*handstand, legs scissor, roll out*/ {
    d: 1.25,
    c: clip([
      [0, CR_],
      [0.16, PZ.coil, HS, { rx: 88, ry: 10, lL: [0.12, -0.7, -0.8, 0.05, -0.6, -0.9], lR: [-0.12, -0.35, 0.95, -0.05, -0.8, 0.5] }],
      [0.34, PZ.stretch2, HS, { rx: 176, ry: 0, lL: [0.15, -1, -0.55, 0.05, -1, -0.35], lR: [-0.15, -1, 0.55, -0.05, -1, 0.35] }],
      [0.52, HS, { rx: 186, ry: 0, lL: [0.15, -1, 0.5, 0.05, -1, 0.3], lR: [-0.15, -1, -0.5, -0.05, -1, -0.3] }],
      [0.7, PZ.tuck, { rx: 268, ry: 0, aL: [0.35, 0.8, 0.5, 0.1, 0.9, 0.4], aR: [-0.35, 0.8, 0.5, -0.1, 0.9, 0.4] }],
      [0.84, PZ.tuck, { rx: 338, ry: 20 }],
      [1, CR_, { rx: 378, ry: 72 }],
    ]),
  },
  /*low spin on one leg*/ {
    d: 0.85,
    c: clip([
      [0, CR_],
      [0.22, CR_, { ry: 150, rx: 14, y: -0.05, lR: [-0.2, 0.02, 1, -0.1, 0.0, 1], lL: [0.25, -0.35, 0.9, 0.1, -1, -0.5] }],
      [0.6, { ry: 330, rx: 10 }],
      [1, CR_, { ry: 432 }],
    ]),
  },
  /*back handspring*/ {
    d: 1.0,
    c: clip([
      [0, CR_],
      [0.18, PZ.coil, { ry: 180, rx: 0 }],
      [0.4, PZ.layout, HS, { ry: 180, rx: -110, sx: -26, cx: -20 }],
      [0.58, PZ.split, HS, { ry: 180, rx: -190 }],
      [0.8, PZ.pike, { ry: 180, rx: -300 }],
      [1, CR_, { ry: 432, rx: -342 }],
    ]),
  },
  /*sit back, hand down, look behind*/ {
    d: 1.3,
    c: clip([
      [0, CR_],
      [
        0.25,
        {
          rx: -26,
          ry: 60,
          lL: [0.35, -0.1, 1, 0.2, -0.55, 0.9],
          lR: [-0.45, -0.25, 0.75, -0.2, -1, -0.5],
          aR: [-0.5, -0.75, -0.7, -0.3, -1, -0.4],
          aL: [0.8, 0.55, 0.3, 0.6, 0.9, 0.3],
          sx: -6,
          cx: -4,
          hx: -8,
          hy: 50,
        },
      ],
      [0.7, { rx: -24, ry: 64, aL: [0.9, 0.7, -0.1, 0.7, 1, 0], hy: 62 }],
      [1, CR_],
    ]),
  },
  /*hop and kick*/ {
    d: 0.8,
    c: clip([
      [0, CR_],
      [0.16, CR_, { y: -0.1, rx: 26 }],
      [0.45, PZ.kick, { ry: 200, y: 0.55, rx: -8 }],
      [0.72, PZ.tuck, { ry: 380, y: 0.35, rx: 0 }],
      [1, CR_, { ry: 432, y: 0 }],
    ]),
  },
];
POSE.railTrick = (r, n, u) => {
  lay(r, sample(RTK[n].c, u));
  r.sup = SUP;
};
// hooked under the wire by the blade: she trails, swings through, and hangs there with one leg out
const HANG = clip([
  [
    0,
    {
      lL: [0.2, -1, -0.2, 0.12, -0.75, -0.75],
      lR: [-0.16, -1, -0.05, -0.08, -0.6, -0.95],
      fL: 60,
      fR: 62,
      aL: [0.85, -0.1, 0.55, 0.65, 0.35, 0.75],
      sx: -14,
      cx: -12,
      hx: -10,
      cz: 8,
    },
  ],
  [
    0.5,
    {
      lL: [0.26, -0.8, 0.62, 0.14, -1, 0.05],
      lR: [-0.18, -1, 0.05, -0.08, -0.8, -0.7],
      aL: [1, 0.1, 0.25, 0.95, 0.25, 0.45],
      fL: 30,
      fR: 55,
      sx: -4,
      cx: -6,
      cz: 10,
    },
  ],
  [
    1,
    { lL: [0.4, -0.35, 1, 0.22, -0.45, 1], lR: [-0.22, -0.72, 0.7, -0.08, -1, -0.35], aL: [1, 0.15, 0.1, 1, 0.1, 0.35], fL: 18, fR: 40, sx: 10, cx: 0, cz: 12 },
  ],
]);
POSE.hang = (r, t, ph = -14, b = 0) => {
  const o = sample(HANG, clamp(0.5 - ph / 70, 0, 1), _a);
  lay(r, o);
  r.tw = 0;
  r.limb(B.uaR, B.laR, [-0.14, 1, 0.02], [-0.02, 1, 0.04]);
  r.rot(B.head, 1, 0, 0, ph * 0.6);
  r.rot(B.root, 0, 0, 1, b * 0.7 + 3 * Math.sin(t * 2.3));
  r.rot(B.root, 1, 0, 0, ph);
  r.rot(B.root, 0, 1, 0, 10 * Math.sin(t * 1.3));
  r.hook = 1;
};
// ---------------------------------------------------------------- on foot
const SKID = clip([
  [
    0,
    {
      rx: -20,
      sx: 8,
      cx: 6,
      hx: 8,
      cy: -24,
      sy: -14,
      lL: [0.18, -0.8, 0.85, 0.1, -0.9, 0.55],
      lR: [-0.3, -0.9, 0.1, -0.14, -0.9, -0.62],
      fL: -26,
      fR: 18,
      aL: [0.9, 0.2, 0.4, 0.8, 0.45, 0.5],
      aR: [-0.75, -0.15, -0.75, -0.75, 0.05, -0.5],
    },
  ],
  [
    0.6,
    {
      rx: -8,
      sx: 16,
      cy: -8,
      sy: -4,
      lL: [0.24, -0.85, 0.55, 0.12, -1, -0.05],
      lR: [-0.28, -0.9, 0.15, -0.12, -0.95, -0.45],
      fL: -8,
      aL: [0.65, -0.55, 0.3, 0.45, -0.3, 0.6],
      aR: [-0.6, -0.6, -0.4, -0.5, -0.45, 0.2],
    },
  ],
  [
    1,
    {
      rx: 2,
      sx: 4,
      cx: 2,
      cy: 6,
      sy: 0,
      lL: [0.22, -1, 0.2, 0.05, -1, -0.15],
      lR: [-0.22, -1, -0.1, -0.1, -1, -0.28],
      fL: 0,
      fR: 0,
      aL: [0.35, -1, 0, 0.1, -0.7, 0.5],
      aR: [-0.35, -1, 0, -0.1, -0.8, 0.35],
    },
  ],
]);
POSE.skid = (r, u) => lay(r, sample(SKID, u));
// little things she does when nobody is looking
const ST0 = {
  lL: [0.26, -1, 0.24, 0.05, -1, -0.16],
  lR: [-0.22, -1, -0.14, -0.12, -1, -0.3],
  ry: -14,
  rz: 3.5,
  sz: -5,
  cy: 10,
  hy: 8,
  aL: [0.3, -1, -0.02, 0.08, -0.7, 0.5],
  aR: [-0.26, -1, 0.02, -0.05, -0.85, 0.35],
};
const FID = [
  {
    d: 1.9,
    c: clip([
      [0, ST0],
      [0.22, { hx: 10, hy: -30, cz: -6, aL: [0.45, 0.55, 0.45, -0.55, 0.75, -0.05] }],
      [0.48, { hx: 4, hy: 36, hz: 0, cz: 8, sz: 2 }],
      [0.7, { hx: -12, hy: 0, cz: 0, aL: [0.6, -0.2, 0.5, 0.1, 0.5, 0.7] }],
      [1, ST0],
    ]),
  },
  {
    d: 2.4,
    c: clip([
      [0, ST0],
      [0.2, { rz: -5, sz: 7, ry: 10, cy: -26, hy: -40, aR: [-0.45, -0.75, -0.45, 0.0, -0.75, 0.55], aL: [0.45, -0.8, -0.25, -0.2, -0.55, 0.65] }],
      [0.7, { hy: -52, hx: 6 }],
      [1, ST0],
    ]),
  },
  {
    d: 1.7,
    c: clip([
      [0, ST0],
      [0.25, { cx: -14, sx: -8, hx: -18, aL: [1, 0.35, -0.45, 0.55, 1, -0.35], aR: [-1, 0.35, -0.45, -0.55, 1, -0.35] }],
      [0.55, { cx: -18, sx: -12, hx: -26, aL: [0.7, 0.95, -0.4, -0.5, 0.6, -0.6], aR: [-0.7, 0.95, -0.4, 0.5, 0.6, -0.6] }],
      [1, ST0],
    ]),
  },
  {
    d: 1.5,
    c: clip([
      [0, ST0],
      [0.18, { aR: [-0.55, -0.35, 0.75, 0.35, 0.35, 0.8] }],
      [0.42, { aR: [-0.65, 0.35, 0.6, -0.35, 0.95, 0.3], hy: -20, hx: -12 }],
      [0.7, { aR: [-0.55, -0.45, 0.75, 0.25, 0.15, 0.95], hy: 6, hx: 8 }],
      [1, ST0],
    ]),
  },
];
POSE.fidget = (r, n, u) => lay(r, sample(FID[n].c, u));
// the legs of somebody who means it: step in, sink, and stay there
POSE.lunge = (r, s, u) => {
  const e = sst(clamp(u / 0.3, 0, 1)),
    a = s > 0 ? [B.ulL, B.llL, B.ftL, B.ulR, B.llR, B.ftR] : [B.ulR, B.llR, B.ftR, B.ulL, B.llL, B.ftL],
    m = s > 0 ? 1 : -1;
  r.aim(a[0], 0.2 * m, lerp(-0.95, -0.58, e), lerp(0.2, 0.92, e));
  r.aim(a[1], 0.08 * m, -1, lerp(-0.25, -0.08, e));
  r.foot(a[2], 0, 8 * m);
  r.aim(a[3], -0.3 * m, lerp(-0.95, -0.78, e), lerp(-0.1, -0.78, e));
  r.aim(a[4], -0.14 * m, -0.72, lerp(-0.4, -0.92, e));
  r.foot(a[5], lerp(5, 52, e));
};
POSE.dash = (r, mx, mz, u = 0.5) => {
  const b = mz < -0.5;
  r.aim(B.ulL, 0.14, b ? -0.55 : -0.1, 1);
  r.aim(B.llL, 0.06, -0.75, b ? 0.35 : -0.75);
  r.aim(B.ulR, -0.16, -0.82, b ? 0.5 : -0.62);
  r.aim(B.llR, -0.08, b ? -1 : -0.35, b ? -0.3 : -1);
  r.foot(B.ftL, 40);
  r.foot(B.ftR, 62);
  r.limb(B.uaL, B.laL, [0.55, -0.35, -0.85], [0.45, -0.15, -1]);
  r.limb(B.uaR, B.laR, [-0.45, 0.1, 0.95], [-0.15, 0.45, 0.85]);
  r.rot(B.head, 1, 0, 0, b ? 20 : -34);
  r.rot(B.chest, 0, 1, 0, 18);
  r.rot(B.spine, mz, 0, -mx, -8);
  r.rot(B.root, mz, 0, -mx, 54);
};
// down on her heels: one foot flat in front, the other knee nearly on the floor
POSE.crouch = (r) => {
  r.limb(B.ulL, B.llL, [0.34, -0.02, 0.95], [0.02, -1, -0.16]);
  r.limb(B.ulR, B.llR, [-0.36, -0.5, 0.78], [-0.06, -0.52, -0.86]);
  r.foot(B.ftL, 0, 8);
  r.foot(B.ftR, 46, -8);
  r.rot(B.spine, 1, 0, 0, 20);
  r.rot(B.head, 1, 0, 0, -14);
};
POSE.slide = (r, t = 0) => {
  r.aim(B.ulL, 0.12, -0.12, 1);
  r.aim(B.llL, 0.05, -0.22, 1);
  r.aim(B.ulR, -0.42, 0.42, 0.85);
  r.aim(B.llR, 0.1, -0.95, 0.1);
  r.foot(B.ftL, -32);
  r.foot(B.ftR, 18);
  r.limb(B.uaR, B.laR, [-0.42, -0.8, -0.55], [-0.22, -1, -0.35]);
  r.limb(B.uaL, B.laL, [0.8, 0.3, 0.35], [0.55, 0.8, 0.3]);
  r.rot(B.head, 1, 0, 0, 22);
  r.rot(B.chest, 1, 0, 0, 20);
  r.rot(B.chest, 0, 1, 0, 18 + 4 * Math.sin(t * 9));
  r.rot(B.root, 0, 0, 1, 7 + 3 * Math.sin(t * 7));
  r.rot(B.root, 1, 0, 0, -46);
  r.rot(B.root, 0, 1, 0, -20);
  r.sup = [B.root, B.ftL, B.ftR, B.haR];
};
POSE.climb = (r, ph) => {
  const s = Math.sin(ph),
    c = Math.cos(ph);
  POSE.legs(r, ph, 0, 0.8, 60, 104);
  r.limb(B.uaL, B.laL, [0.3, 0.55 + 0.45 * s, 0.75], [0.05, 0.9 + 0.2 * s, 0.45]);
  r.limb(B.uaR, B.laR, [-0.3, 0.55 - 0.45 * s, 0.75], [-0.05, 0.9 - 0.2 * s, 0.45]);
  r.rot(B.head, 1, 0, 0, -24);
  r.rot(B.chest, 0, 0, 1, 7 * s);
  r.rot(B.root, 1, 0, 0, -14);
};
// one hand drags along the bricks, the other pumps. q: which side the wall is on, 1 left
POSE.wall = (r, ph, q, mz, sp = 14) => {
  POSE.gait(r, ph, sp, 0, mz >= 0 ? 1 : -1, { arms: 0, roll: 34 * q, lean: -6, amp: 0.7 });
  r.off.x -= 0.1 * q;
  const s = Math.sin(ph),
    A_ = q > 0 ? [B.uaL, B.laL, 1] : [B.uaR, B.laR, -1],
    O = q > 0 ? [B.uaR, B.laR, -1] : [B.uaL, B.laL, 1];
  r.limb(A_[0], A_[1], [0.92 * A_[2], 0.42, 0.35 + 0.12 * s], [1.0 * A_[2], 0.75, 0.15]);
  r.limb(O[0], O[1], [0.55 * O[2], -0.45, 0.7 * s], [0.35 * O[2], 0.15, 0.7 + 0.3 * s]);
  r.rot(B.chest, 0, 0, 1, -10 * q);
};
// stand in two places at once: w of the second pose over the first
Rig.prototype.blend = function (w, f) {
  if (w <= 0.001) return;
  const Q = this._bq || (this._bq = this.q.map(() => new T3.Quaternion())),
    oy = this.off.y,
    ox = this.off.x,
    oz = this.off.z,
    sp = this.sup;
  for (let i = 0; i < 17; i++) {
    Q[i].copy(this.q[i]);
    this.q[i].identity();
  }
  this.off.set(0, 0, 0);
  f(this);
  if (w < 1) {
    for (let i = 0; i < 17; i++) this.q[i].slerp(Q[i], 1 - w);
    this.off.set(lerp(ox, this.off.x, w), lerp(oy, this.off.y, w), lerp(oz, this.off.z, w));
    if (w < 0.5) this.sup = sp;
  }
};
// a shove the springs have to swallow: bullets, blows, recoil. x,y,z is the direction in her own space
Rig.prototype.jolt = function (x, y, z, a, list = JB) {
  for (const [b, k] of list) {
    const o = b * 3;
    this.w[o] += (y * 0 + z) * a * k;
    this.w[o + 1] += rnd(-0.3, 0.3) * a * k;
    this.w[o + 2] += -x * a * k;
  }
};
const JB = [
    [B.chest, 1],
    [B.spine, 0.8],
    [B.head, 1.5],
    [B.uaL, 1],
    [B.uaR, 1],
    [B.neck, 1],
  ],
  JA = [
    [B.uaR, -1],
    [B.laR, -1.3],
    [B.chest, -0.35],
    [B.head, -0.25],
  ];
// ================================================================ on foot: a real gait
// Each gait is four drawn poses for half a cycle (contact, down, passing, up), mirrored for the other half, plus the path one
// foot takes through the air. They are blended by speed. Phase 0 is the left foot landing, half a turn later the right one.
// d: how much of the cycle a foot stays down, C: how far the body travels over it meanwhile. Cadence follows from the two, so a planted foot cannot slide.
const mirO = (o, r = o) => {
  const t = mirO.t || (mirO.t = new Float64Array(38));
  for (let i = 0; i < 38; i++) t[i] = o[i];
  for (const i of [1, 2, 5, 6, 8, 9, 11]) t[i] = -t[i];
  t[12] = o[13];
  t[13] = o[12];
  for (const [a, b] of [
    [14, 20],
    [26, 32],
  ])
    for (let j = 0; j < 6; j++) {
      const s = j % 3 ? 1 : -1;
      t[a + j] = o[b + j] * s;
      t[b + j] = o[a + j] * s;
    }
  for (let i = 0; i < 38; i++) r[i] = t[i];
  return r;
};
const gkeys = (K) => {
  const T = [],
    V = [];
  const one = (t, k) => {
    const q = Object.assign({}, BASE, k),
      v = [];
    for (const c of CK) v.push(q[c]);
    for (const c of CL) v.push(...q[c]);
    T.push(t);
    V.push(v);
  };
  for (const [t, k] of K) one(t, k);
  const n = K.length;
  for (let i = 0; i < n; i++) {
    const v = mirO(V[i], []);
    v[12] = -V[i][12];
    v[13] = 0;
    T.push(T[i] + 0.5);
    V.push(v);
  }
  const N = T.length,
    M = V.map((v, i) => {
      const a = (i + N - 1) % N,
        b = (i + 1) % N,
        ta = T[i] - T[a] + (i ? 0 : 1),
        tb = T[b] - T[i] + (i === N - 1 ? 1 : 0);
      return v.map((x, j) => (((x - V[a][j]) / ta) * tb + ((V[b][j] - x) / tb) * ta) / (ta + tb));
    });
  return { T, V, M, N };
};
function gsample(c, u, o) {
  u -= Math.floor(u);
  let i = c.N - 1;
  while (i > 0 && u < c.T[i]) i--;
  const b = (i + 1) % c.N,
    h = (b ? c.T[b] : 1) - c.T[i],
    s = (u - c.T[i]) / h,
    s2 = s * s,
    s3 = s2 * s,
    k0 = 2 * s3 - 3 * s2 + 1,
    k1 = (s3 - 2 * s2 + s) * h,
    k2 = 3 * s2 - 2 * s3,
    k3 = (s3 - s2) * h,
    A_ = c.V[i],
    B_ = c.V[b],
    P_ = c.M[i],
    Q_ = c.M[b];
  for (let j = 0; j < 38; j++) o[j] = k0 * A_[j] + k1 * P_[j] + k2 * B_[j] + k3 * Q_[j];
  return o;
}
// fL carries the sway of the hips here. sw: [when, how far along, ankle height, toe pitch]. st: toe pitch while it is down
const GT = [
  {
    v: 1.5,
    ln: 1,
    w: 0.012,
    sw: [
      [0.1, 0.37, 44],
      [0.46, 0.315, 20],
      [0.86, 0.285, -6],
      [1.03, 0.262, -15],
    ],
    st: [-15, 0, 3, 32],
    b: gkeys([
      [
        0,
        {
          y: -0.046,
          fL: 0.004,
          ry: -15,
          rz: 1,
          sy: 12,
          cy: 13,
          sz: -1,
          cz: -1,
          sx: -4,
          cx: -4,
          hx: 6,
          aL: [0.3, -1, -0.56, 0.17, -1, -0.22],
          aR: [-0.26, -1, 0.36, 0.02, -0.84, 0.6],
        },
      ],
      [
        0.1,
        {
          y: -0.056,
          fL: 0.022,
          ry: -11,
          rz: 6,
          sy: 9,
          cy: 10,
          sz: -4,
          cz: -4,
          sx: -3,
          cx: -4,
          hx: 6,
          aL: [0.31, -1, -0.5, 0.17, -1, -0.14],
          aR: [-0.27, -1, 0.31, 0.01, -0.86, 0.55],
        },
      ],
      [
        0.25,
        {
          y: -0.024,
          fL: 0.04,
          ry: 0,
          rz: 9,
          sy: 1,
          cy: 0,
          sz: -6,
          cz: -6,
          sx: -4,
          cx: -4,
          hx: 5,
          aL: [0.35, -1, -0.08, 0.2, -1, 0.18],
          aR: [-0.34, -1, -0.03, -0.16, -1, 0.22],
        },
      ],
      [
        0.39,
        {
          y: -0.028,
          fL: 0.026,
          ry: 10,
          rz: 5,
          sy: -8,
          cy: -8,
          sz: -3,
          cz: -3,
          sx: -4,
          cx: -4,
          hx: 5,
          aL: [0.3, -1, 0.22, 0.07, -0.93, 0.45],
          aR: [-0.33, -1, -0.4, -0.19, -1, -0.05],
        },
      ],
    ]),
  },
  {
    v: 4.6,
    ln: 7,
    w: 0.03,
    sw: [
      [-0.04, 0.46, 56],
      [0.36, 0.52, 46],
      [0.85, 0.46, 14],
      [1.13, 0.31, -3],
    ],
    st: [-5, 2, 8, 42],
    b: gkeys([
      [
        0,
        {
          y: -0.06,
          fL: 0,
          ry: -13,
          rz: 1,
          sy: 11,
          cy: 11,
          sz: -1,
          cz: -1,
          sx: 0,
          cx: -2,
          hx: 5,
          aL: [0.38, -0.9, -0.62, 0.16, -0.95, 0.05],
          aR: [-0.28, -0.9, 0.48, 0.2, -0.05, 0.95],
        },
      ],
      [
        0.14,
        {
          y: -0.105,
          fL: 0.024,
          ry: -6,
          rz: 6,
          sy: 6,
          cy: 6,
          sz: -4,
          cz: -4,
          sx: 3,
          cx: -1,
          hx: 4,
          aL: [0.38, -1, -0.36, 0.1, -0.8, 0.5],
          aR: [-0.31, -0.96, 0.32, 0.14, -0.2, 0.95],
        },
      ],
      [
        0.29,
        {
          y: -0.052,
          fL: 0.018,
          ry: 6,
          rz: 5,
          sy: -5,
          cy: -5,
          sz: -3,
          cz: -3,
          sx: 1,
          cx: -2,
          hx: 5,
          aL: [0.36, -1, 0.04, 0.02, -0.5, 0.9],
          aR: [-0.37, -1, -0.04, 0.0, -0.55, 0.85],
        },
      ],
      [
        0.41,
        {
          y: -0.022,
          fL: 0,
          ry: 11,
          rz: 1,
          sy: -9,
          cy: -9,
          sz: -1,
          cz: -1,
          sx: 0,
          cx: -2,
          hx: 5,
          aL: [0.31, -0.94, 0.34, -0.12, -0.15, 1],
          aR: [-0.4, -0.92, -0.44, -0.12, -0.88, 0.3],
        },
      ],
    ]),
  },
  {
    v: 9.2,
    ln: 9,
    w: 0.026,
    sw: [
      [-0.1, 0.52, 66],
      [0.3, 0.64, 62],
      [0.84, 0.6, 26],
      [1.2, 0.36, 0],
    ],
    st: [2, 3, 12, 50],
    b: gkeys([
      [0, { y: -0.03, fL: 0, ry: -17, rz: 2, sy: 14, cy: 14, sz: -2, cz: -1, sx: 1, cx: -4, hx: 5, aL: [0.4, -0.5, -0.95, 0.1, -0.86, 0.1], aR: [-0.2, -0.62, 0.78, 0.3, 0.7, 0.74] }],
      [0.11, { y: -0.095, fL: 0.02, ry: -8, rz: 7, sy: 7, cy: 8, sz: -5, cz: -4, sx: 5, cx: 0, hx: 4, aL: [0.4, -0.84, -0.62, 0.06, -0.62, 0.7], aR: [-0.28, -0.84, 0.54, 0.24, 0.34, 1] }],
      [0.24, { y: -0.03, fL: 0.012, ry: 9, rz: 5, sy: -7, cy: -8, sz: -3, cz: -3, sx: 2, cx: -4, hx: 5, aL: [0.34, -1, 0.1, -0.05, -0.16, 1], aR: [-0.38, -1, -0.12, 0.03, -0.4, 0.92] }],
      [0.38, { y: 0.03, fL: 0, ry: 17, rz: 0, sy: -13, cy: -14, sz: 0, cz: 0, sx: 0, cx: -4, hx: 5, aL: [0.26, -0.72, 0.68, -0.26, 0.5, 0.95], aR: [-0.4, -0.62, -0.84, -0.1, -0.84, 0.3] }],
    ]),
  },
  {
    v: 13.6,
    ln: 13,
    w: 0.03,
    sw: [
      [-0.16, 0.6, 74],
      [0.26, 0.76, 74],
      [0.86, 0.75, 34],
      [1.26, 0.46, 4],
    ],
    st: [6, 6, 16, 54],
    b: gkeys([
      [0, { y: -0.03, fL: 0, ry: -21, rz: 3, sy: 17, cy: 18, sz: -2, cz: -2, sx: 3, cx: -2, hx: 4, aL: [0.44, -0.12, -1, 0.1, -0.94, -0.1], aR: [-0.16, -0.3, 0.98, 0.3, 1, 0.42] }],
      [0.1, { y: -0.105, fL: 0.015, ry: -10, rz: 8, sy: 8, cy: 10, sz: -5, cz: -5, sx: 7, cx: 1, hx: 3, aL: [0.42, -0.62, -0.84, 0.05, -0.8, 0.5], aR: [-0.22, -0.56, 0.84, 0.3, 0.84, 0.7] }],
      [0.215, { y: -0.03, fL: 0.01, ry: 11, rz: 6, sy: -9, cy: -10, sz: -3, cz: -3, sx: 3, cx: -2, hx: 4, aL: [0.32, -1, 0.12, -0.06, 0, 1], aR: [-0.36, -1, -0.16, 0.05, -0.2, 1] }],
      [0.36, { y: 0.05, fL: 0, ry: 21, rz: 0, sy: -16, cy: -18, sz: 0, cz: 0, sx: 0, cx: -3, hx: 4, aL: [0.2, -0.45, 0.92, -0.28, 0.88, 0.66], aR: [-0.42, -0.26, -0.98, -0.1, -0.92, 0.1] }],
    ]),
  },
];
// speed, d, C, and how much of C is in front of her when the foot lands: the faster she goes the more of it is push behind her
const DC = [
  [0, 0.68, 0.36, 0.51],
  [0.7, 0.64, 0.56, 0.51],
  [1.6, 0.6, 0.8, 0.5],
  [3, 0.47, 0.82, 0.47],
  [4.8, 0.35, 0.78, 0.42],
  [9.2, 0.25, 0.77, 0.36],
  [13.6, 0.205, 0.78, 0.34],
  [20, 0.18, 0.82, 0.34],
];
const _g = { d: 0, C: 0, f: 0.5, i: 0, k: 0 };
function gaitAt(sp) {
  let i = 0;
  while (i < DC.length - 2 && sp > DC[i + 1][0]) i++;
  const a = DC[i],
    b = DC[i + 1],
    t = clamp((sp - a[0]) / (b[0] - a[0]), 0, 1);
  _g.d = lerp(a[1], b[1], t);
  _g.C = lerp(a[2], b[2], t);
  _g.f = lerp(a[3], b[3], t);
  let j = 0;
  while (j < 2 && sp > GT[j + 1].v) j++;
  _g.i = j;
  _g.k = sst(clamp((sp - GT[j].v) / (GT[j + 1].v - GT[j].v), 0, 1));
  return _g;
}
// how fast the phase turns (radians a second) at this speed, for legs this long
const gaitW = (sp, u = 1) => {
  const g = gaitAt(sp / u);
  return (6.2832 * g.d * (sp / u)) / g.C;
};
// where one foot is at phase u: x along the way she goes, y ankle height, p toe pitch, s 1 when it is down
const _fp = { x: 0, y: 0, p: 0, s: 0, c: 0 },
  _sx = [0, 0, 0, 0, 0, 0],
  _sy = [0, 0, 0, 0, 0, 0],
  _sp = [0, 0, 0, 0, 0, 0],
  _sT = [0, 0.2, 0.45, 0.7, 0.88, 1];
function soleY(S, p) {
  const a = p * D2R,
    s = Math.sin(a),
    c = Math.cos(a),
    hy = S.h.y * c - S.h.z * s,
    by = S.b.y * c - S.b.z * s;
  return Math.min(hy, by);
}
// the ankle seen from the spot under the ball of the foot, for a sole that rests on the floor with this much pitch
function overSole(S, p, o) {
  const a = p * D2R,
    s = Math.sin(a),
    c = Math.cos(a);
  if (p < 0) {
    o.r = -(S.b.z - S.h.z) - (S.h.y * s + S.h.z * c);
    o.y = -(S.h.y * c - S.h.z * s);
  } else {
    o.r = -(S.b.y * s + S.b.z * c);
    o.y = -(S.b.y * c - S.b.z * s);
  }
  return o;
}
const ST_B = [20, 11, 6, 12]; // backing up: toes first
function footAt(r, g, u, bw, o = _fp) {
  const S = r.sole[0],
    A_ = GT[g.i],
    B_ = GT[g.i + 1],
    k = g.k,
    U = r.U,
    zf = g.C * lerp(g.f, 0.5, bw) * U,
    C = g.C * U;
  u -= Math.floor(u);
  const stp = (t) => {
    const a = t < 0.2 ? 0 : t < 0.55 ? 1 : 2,
      T = [0, 0.2, 0.55, 1],
      q = sst((t - T[a]) / (T[a + 1] - T[a])),
      f = (P_, j) => lerp(P_.st[j], ST_B[j], bw);
    return lerp(lerp(f(A_, a), f(A_, a + 1), q), lerp(f(B_, a), f(B_, a + 1), q), k);
  };
  if (u < g.d) {
    const t = u / g.d;
    o.p = stp(t);
    overSole(S, o.p, o);
    o.x = zf - C * t;
    o.s = 1;
    o.c = t;
    return o;
  }
  const t = (u - g.d) / (1 - g.d);
  o.s = 0;
  o.c = t;
  const x0 = zf - C,
    x1 = zf,
    f0 = -soleY(S, 0);
  _sp[0] = stp(1);
  overSole(S, _sp[0], o);
  _sy[0] = o.y;
  _sp[5] = stp(0);
  overSole(S, _sp[5], o);
  _sy[5] = o.y;
  _sx[0] = x0;
  _sx[5] = x1;
  for (let i = 0; i < 4; i++) {
    const a = A_.sw[i],
      b = B_.sw[i];
    _sx[i + 1] = x0 + (x1 - x0) * lerp(lerp(a[0], b[0], k), SW_B[i], bw);
    _sy[i + 1] = f0 + (lerp(a[1], b[1], k) - 0.214) * U * (1 - bw * 0.42);
    _sp[i + 1] = lerp(lerp(a[2], b[2], k), SP_B[i], bw);
  }
  let i = 4;
  while (i > 0 && t < _sT[i]) i--;
  const h = _sT[i + 1] - _sT[i],
    s = (t - _sT[i]) / h,
    s2 = s * s,
    s3 = s2 * s,
    k0 = 2 * s3 - 3 * s2 + 1,
    k1 = (s3 - 2 * s2 + s) * h,
    k2 = 3 * s2 - 2 * s3,
    k3 = (s3 - s2) * h,
    vs = (-C / g.d) * (1 - g.d);
  const tg = (a, j, e) =>
    j === 0 || j === 5
      ? e
      : (((a[j] - a[j - 1]) / (_sT[j] - _sT[j - 1])) * (_sT[j + 1] - _sT[j]) + ((a[j + 1] - a[j]) / (_sT[j + 1] - _sT[j])) * (_sT[j] - _sT[j - 1])) /
        (_sT[j + 1] - _sT[j - 1]);
  const ev = (a, e0, e1) => k0 * a[i] + k1 * tg(a, i, e0) + k2 * a[i + 1] + k3 * tg(a, i + 1, e1);
  o.x = ev(_sx, vs * 0.8, vs * 0.85);
  const y = ev(_sy, ((_sy[1] - _sy[0]) / 0.2) * 0.9, ((_sy[5] - _sy[4]) / 0.12) * 0.7);
  o.p = ev(_sp, 60 * (1 - bw), 0);
  overSole(S, o.p, o);
  o.y = Math.max(y, o.y + 0.045 * U * Math.sin(Math.PI * clamp(t * 1.15, 0, 1)));
  return o;
}
const SW_B = [0.08, 0.46, 0.84, 1.02],
  SP_B = [26, 22, 20, 21];
// two-bone leg: hip to ankle, knee toward the pole. which: q for the drawn pose, c for the body as it stands
const _lh = V3(),
  _ld = V3(),
  _lp = V3(),
  _lk = V3(),
  _l1 = V3();
function legTo(r, Q, f, H, A_, pole) {
  const u = f ? B.ulR : B.ulL,
    l = u + 1,
    a = r.len[u],
    b = r.len[l];
  _ld.subVectors(A_, H);
  let d = _ld.length();
  const mx = (a + b) * 0.9985;
  if (d > mx) d = mx;
  const mn = (a + b) * 0.32;
  if (d < mn) d = mn;
  _ld.normalize();
  _lp.copy(pole).addScaledVector(_ld, -pole.dot(_ld)).normalize();
  const ca = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1),
    sa = Math.sqrt(1 - ca * ca);
  _l1.copy(_ld).multiplyScalar(ca).addScaledVector(_lp, sa);
  _lk.copy(H).addScaledVector(_l1, a);
  _v2.copy(r.rd[u]).applyQuaternion(Q[u]);
  _q.setFromUnitVectors(_v2, _l1);
  Q[u].premultiply(_q);
  Q[l].premultiply(_q);
  _lh.copy(H).addScaledVector(_ld, d).sub(_lk).normalize();
  _v2.copy(r.rd[l]).applyQuaternion(Q[l]);
  _q.setFromUnitVectors(_v2, _lh);
  Q[l].premultiply(_q);
  return d;
}
const _h = V3(),
  _an = V3(),
  _po = V3(),
  _go = new Float64Array(38),
  _gp = new Float64Array(38),
  _hq = new T3.Quaternion();
// the whole body on the move. mx,mz: way she goes in her own space. x.arms 0 leaves the arms alone, x.lean adds forward lean, x.bank leans into a turn, x.look turns the head
POSE.gait = (r, ph, sp, mx, mz, x = {}) => {
  const U = r.U * (x.sc || 1),
    g = gaitAt(sp / U),
    i = g.i,
    k = g.k,
    u = ph / 6.2832,
    o = gsample(GT[i].b, u, _go),
    q = gsample(GT[i + 1].b, u, _gp);
  for (let j = 0; j < 38; j++) o[j] = lerp(o[j], q[j], k);
  const bw = sst(clamp(0.35 - mz, 0, 1)),
    tw = mz < 0 ? Math.max(-1, mz * 1.4) : Math.min(1, mz * 1.4),
    am = x.amp ?? 1;
  o[1] *= tw * am;
  o[5] *= tw * am;
  o[8] *= tw * am;
  o[2] *= am;
  o[6] *= am;
  o[9] *= am;
  const sx_ = o[12] * r.U * am,
    ln = lerp(GT[i].ln, GT[i + 1].ln, k) * (1 - bw * 0.55) + (x.lean || 0);
  o[3] *= r.U;
  o[12] = o[13] = 0;
  lay(r, o, { noLegs: 1, noArms: x.arms === 0 });
  r.off.x += sx_;
  r.rot(B.root, mz, 0, -mx, ln);
  if (x.roll) {
    r.rot(B.root, 0, 0, 1, x.roll);
    x.wall = 1;
  }
  if (x.bank) r.rot(B.root, 0, 0, 1, -x.bank);
  // the head stays level while everything under it works
  _hq.setFromAxisAngle(_v.set(1, 0, 0), ((x.hx ?? o[10]) + ln * 0.22) * D2R);
  if (x.look) _hq.premultiply(_q2.setFromAxisAngle(UP, x.look * D2R));
  r.q[B.head].slerp(_hq, 0.82);
  r.q[B.neck].slerp(_hq, 0.42);
  POSE.stride(r, g, u, mx, mz, bw, x);
  r.gait = 1;
  r.ff = 1;
  r.fa = 0.9;
};
// legs only. x.wall runs them in the plane of the tilted body instead of on the floor
POSE.stride = (r, g, u, mx, mz, bw, x = {}) => {
  const w = lerp(GT[g.i].w, GT[g.i + 1].w, g.k) * r.U,
    gy = r.lo,
    sg = mz < -0.2 ? -1 : 1,
    ya = Math.atan2(mx * sg, Math.max(0.15, mz * sg)),
    fy = clamp(ya, -0.7, 0.7) * 0.75;
  for (let f = 0; f < 2; f++) {
    const s = f ? -1 : 1,
      ul = f ? B.ulR : B.ulL,
      p = footAt(r, g, u + f * 0.5, bw, _fp),
      px = mz * sg * s * w + s * Math.abs(mx) * 0.07 * r.U,
      pz = -mx * sg * s * w;
    _h.copy(r.h[ul]).sub(r.h[0]);
    if (x.wall) _h.applyQuaternion(_hq.identity());
    else _h.applyQuaternion(r.q[0]);
    _h.add(r.h[0]).add(r.off);
    if (!x.wall) _h.y += clamp(r.yo * r.U - r.py + (r.gr ? r.drop + r.lo : 0), -0.62 * r.U, 0.1);
    _an.set(px + mx * p.x + Math.sin(fy) * p.r, gy + p.y, pz + mz * p.x + Math.cos(fy) * p.r);
    {
      const mxy = _h.y - 0.27 * r.U;
      if (_an.y > mxy) _an.y = mxy + (_an.y - mxy) * 0.25;
    }
    _po.set(s * (0.1 + 0.1 * Math.abs(mx)) + Math.sin(fy) * 0.8, 0.0, 1);
    if (x.wall) {
      _an.sub(_h).applyQuaternion(r.q[0]);
      _h.set(0, 0, 0);
      _po.applyQuaternion(r.q[0]);
    }
    r.q[ul].copy(r.q[0]);
    r.q[ul + 1].copy(r.q[0]);
    legTo(r, r.q, f, _h, _an, _po);
    r.foot(ul + 2, p.p, fy / D2R + s * 3);
    if (x.wall) r.q[ul + 2].premultiply(r.q[0]);
    r.st[f] = p.s;
    r.sc_[f] = p.c;
  }
};
// the point in the cycle that looks most like how she stands and moves right now
function matchPh(r, sp, mx, mz, sc = 1) {
  const g = gaitAt(sp / (r.U * sc)),
    bw = sst(clamp(0.35 - mz, 0, 1));
  let b = 0,
    bd = 1e9;
  const w = (((6.2832 * g.d) / g.C) * sp) / 6.2832;
  for (let i = 0; i < 24; i++) {
    let c = 0;
    for (let f = 0; f < 2; f++) {
      const q = f ? B.ftR : B.ftL,
        p = footAt(r, g, i / 24 + f * 0.5, bw),
        X = p.x + (mz < -0.2 ? -p.r : p.r),
        Y = p.y;
      const p2 = footAt(r, g, i / 24 + f * 0.5 + 0.02, bw),
        vx = ((p2.x + (mz < -0.2 ? -p2.r : p2.r) - X) / 0.02) * w,
        vy = ((p2.y - Y) / 0.02) * w,
        a = r.p[q],
        al = a.x * mx + a.z * mz,
        vl = r.fv[f * 3] * mx + r.fv[f * 3 + 2] * mz;
      c += (al - X) ** 2 + (a.y - Y) ** 2 + 0.0012 * ((vl - vx) ** 2 + (r.fv[f * 3 + 1] - vy) ** 2);
    }
    if (c < bd) {
      bd = c;
      b = i;
    }
  }
  return (b / 24) * 6.2832;
}
// arms that belong to the chest: they swing with it
const _qt = new T3.Quaternion(),
  _ta = [0, 0, 0],
  _tb = [0, 0, 0];
Rig.prototype.limbC = function (u, l, a, b, w = 0.8) {
  _qt.identity().slerp(this.q[B.chest], w);
  _t1.set(...a).applyQuaternion(_qt);
  _t2.set(...b).applyQuaternion(_qt);
  const tw = this.tw;
  this.tw = 0;
  this.aim(u, _t1.x, _t1.y, _t1.z);
  this.aim(l, _t2.x, _t2.y, _t2.z);
  this.tw = tw;
};
// guns light enough to run with in one hand, so the other arm can pump
const toteOk = (g) => GUNS[g].pose === "rifle" || /^(shotgun|sweeper|jackgun|eyegun)$/.test(g);
// a long gun carried across the body: it swings with her chest, one elbow back when the other comes through
POSE.carry = (r, ph, run) => {
  const c = Math.cos(ph) * (0.05 + 0.3 * run),
    s = Math.sin(2 * ph) * 0.07 * run;
  r.limbC(B.uaR, B.laR, [-0.46 - 0.1 * run, -0.85, -0.1 - 0.12 * run + c], [0.34 + 0.2 * c, 0.08 + s + 0.25 * c * run, 0.88], 0.8);
  r.limbC(B.uaL, B.laL, [0.36 + 0.1 * run, -0.66, 0.44 - c * 0.7], [-0.58 - 0.2 * c, 0.4 + s - 0.2 * c * run, 0.48], 0.8);
};
// ---------------------------------------------------------------- jumping
// The foot she is standing on pushes, the other knee drives. m 1: the left knee leads. Then she hangs, and the leading leg reaches for the floor
const LP = {
  go: {
    rx: 12,
    ry: -8,
    cy: 16,
    sy: 6,
    sx: -8,
    cx: -8,
    hx: -8,
    lL: [0.12, 0.12, 1, 0.05, -1, -0.3],
    lR: [-0.08, -1, -0.34, -0.04, -0.95, -0.46],
    fL: 26,
    fR: 46,
    aL: [0.42, -0.6, -0.95, 0.3, -0.95, -0.2],
    aR: [-0.32, 0.62, 0.92, 0.02, 1, 0.42],
  },
  up: {
    rx: 8,
    ry: -10,
    cy: 14,
    sy: 6,
    sx: -10,
    cx: -8,
    hx: -6,
    lL: [0.14, 0.1, 1, 0.06, -1, -0.38],
    lR: [-0.12, -1, -0.52, -0.06, -0.62, -0.95],
    fL: 34,
    fR: 56,
    aL: [0.85, -0.2, -0.7, 0.65, -0.25, -0.55],
    aR: [-0.55, 0.7, 0.62, -0.12, 1, 0.3],
  },
  stag: {
    rx: 6,
    ry: -12,
    cy: 14,
    sx: -6,
    cx: -4,
    hx: 0,
    lL: [0.16, -0.06, 1, 0.06, -0.92, -0.42],
    lR: [-0.16, -0.72, -0.8, -0.06, -0.1, -1],
    fL: 36,
    fR: 58,
    aL: [0.76, -0.2, -0.62, 0.7, 0.15, -0.4],
    aR: [-0.6, 0.3, 0.72, -0.15, 0.85, 0.5],
  },
  op: {
    rx: 4,
    ry: -6,
    cy: 8,
    sx: 4,
    cx: 0,
    hx: 6,
    lL: [0.18, -0.62, 0.8, 0.07, -0.98, 0.12],
    lR: [-0.18, -0.95, -0.42, -0.06, -0.62, -0.8],
    fL: 14,
    fR: 44,
    aL: [0.68, -0.42, -0.58, 0.62, 0.32, -0.2],
    aR: [-0.6, -0.35, 0.7, -0.15, 0.6, 0.75],
  },
  far: {
    rx: -8,
    sx: 4,
    hx: 16,
    aL: [0.6, 1, -0.1, 0.36, 1, 0.1],
    aR: [-0.62, 0.95, 0.0, -0.35, 1, 0.12],
    lL: [0.18, -0.8, 0.58, 0.08, -0.98, -0.2],
    lR: [-0.18, -1, -0.16, -0.08, -0.8, -0.66],
    fL: 22,
    fR: 44,
  },
};
LP.dn = {
  rx: 2,
  ry: -4,
  cy: 6,
  sx: 6,
  cx: 2,
  hx: 10,
  lL: [0.18, -0.72, 0.7, 0.08, -0.98, 0.02],
  lR: [-0.18, -0.97, -0.3, -0.07, -0.7, -0.72],
  fL: 12,
  fR: 40,
  aL: [0.64, -0.62, -0.45, 0.66, 0.05, 0.15],
  aR: [-0.58, -0.5, 0.62, -0.15, 0.3, 0.92],
};
const LEAP = [
  LP.stag,
  { ...PZ.tuck, rx: 8, sx: 14, cx: 6, hx: 4, aL: [0.72, -0.45, 0.3, 0.2, 0.1, 0.95], aR: [-0.85, -0.05, -0.45, -0.7, 0.45, -0.3] },
  { ...PZ.split, rx: 6, ry: -6 },
  { ...LP.stag, lL: [0.16, -0.3, 0.95, 0.06, -1, -0.3], lR: [-0.14, -0.8, -0.7, -0.05, -0.55, -0.95], sx: -12, cx: -10 },
].map((a) =>
  clip([
    [0, LP.go],
    [0.14, LP.up],
    [0.34, a],
    [0.56, LP.op],
    [0.76, LP.dn],
    [1, LP.far],
  ]),
);
POSE.leap = (r, vy, st, lead, ph) => {
  const o = sample(LEAP[st & 3], vy > -5 ? vU(vy) : lerp(0.56, 1, clamp((-vy - 5) / 16, 0, 1)), _a);
  if (lead < 0) mirO(o);
  if (ph) {
    const f = clamp((-vy - 9) / 8, 0, 1),
      s = Math.sin(ph),
      c = Math.cos(ph);
    o[16] += s * 0.45 * f;
    o[19] += c * 0.35 * f;
    o[22] -= s * 0.45 * f;
    o[25] -= c * 0.35 * f;
    o[29] += 0.22 * Math.sin(ph * 1.7) * f;
    o[35] += 0.22 * Math.cos(ph * 1.6) * f;
  }
  lay(r, o);
};
// ---------------------------------------------------------------- one flight, from push to floor
// Rising, tricks and falling are one pose with one memory. A trick is not played, it is driven: how far round she is (u) follows how fast
// she moves up or down and how long she still has. Whatever she was doing when something new starts fades out of the new move.
const TW_ = CK.length + 24,
  _fa = new Float64Array(TW_),
  _fb = new Float64Array(TW_),
  wrapD = (a) => a - 360 * Math.round(a / 360);
// q: the trick { n, u, s, a }. h: how far the floor is, g: how hard she is pulled down. Returns true once she is round
function spinTick(q, dt, vy, h, g = 28) {
  if (q.u === undefined) q.u = q.s = q.a = 0;
  q.a += dt;
  const T = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, h))) / g,
    left = clamp(Math.min(T - 0.13, (q.n === 7 || q.n === 4 ? 1.02 : 0.88) - q.a), 0.05, 1),
    // slow while she shoots up, quickest where she hangs, opening out before the floor
    want = Math.min(3, (((1 - q.u) * 1.3) / left) * (0.8 + 0.4 * Math.exp((-vy * vy) / 30)));
  q.s += (want - q.s) * (1 - Math.exp(-dt * (q.u > 0.7 ? 22 : 12)));
  q.u = Math.min(1, q.u + q.s * dt);
  return q.u > 0.985;
}
// x: { dt, vy, st, lead, run, ph, n, u, mx, mz }. Returns how much of the pose is the trick
POSE.flight = (r, x) => {
  const S = r.fly || (r.fly = { o: new Float64Array(TW_), d: new Float64Array(TW_), t: 9, T: 0.2, vy: 0, run: 0, ms: -9, k: "", u: 0 }),
    cold = r.ms - S.ms > 2, // she comes from the ground, a rail, a wall
    tk = x.n >= 0,
    key = (tk ? "t" + x.n : "a") + (x.st & 3) + (x.lead < 0 ? 1 : 0);
  if (tk && !(x.u >= 0)) x.u = 0;
  S.ms = r.ms;
  if (cold) {
    S.vy = x.vy;
    S.run = x.run ? 1 : 0;
    S.u = tk ? x.u : 0;
  }
  // what she shows of her speed lags behind it: a kick in the air bends her before it lifts her
  S.vy += (x.vy - S.vy) * (1 - Math.exp(-x.dt * 13));
  S.run += ((x.run ? 1 : 0) - S.run) * (1 - Math.exp(-x.dt * 9));
  S.u += ((tk ? x.u : 1) - S.u) * (1 - Math.exp(-x.dt * 60));
  const o = _fa,
    vy = S.vy,
    lp = vy > -5 ? vU(vy) : lerp(0.56, 1, clamp((-vy - 5) / 16, 0, 1));
  sample(AIRS[x.st & 3], vU(vy), o);
  if (S.run > 0.01) {
    sample(LEAP[x.st & 3], lp, _fb);
    if (x.lead < 0) mirO(_fb);
    for (let i = 0; i < TW_; i++) o[i] = lerp(o[i], _fb[i], S.run);
  }
  if (x.ph) {
    // a long fall: the legs go on running, the hands catch at the air
    const f = clamp((-vy - 9) / 8, 0, 1),
      s = Math.sin(x.ph),
      c = Math.cos(x.ph);
    o[16] += s * 0.45 * f;
    o[19] += c * 0.35 * f;
    o[22] -= s * 0.45 * f;
    o[25] -= c * 0.35 * f;
    o[29] += 0.22 * Math.sin(x.ph * 1.7) * f;
    o[35] += 0.22 * Math.cos(x.ph * 1.6) * f;
  }
  let w = 0;
  if (tk) {
    const t = TRK[x.n] || TRK[0],
      m = t.m ? (x.mx < 0 ? -1 : 1) : x.mx < -0.5 ? -1 : 1,
      u = S.u;
    w = sst(u / 0.2) * (1 - sst((u - 0.76) / 0.24));
    // the trunk turns first, the legs follow, the arms come last
    sample(t.c, u, _fb);
    const rx = _fb[0],
      ry = _fb[1] * m,
      rz = _fb[2] * m;
    for (let i = 3; i < 14; i++) o[i] = lerp(o[i], _fb[i], w);
    sample(t.c, clamp(u - 0.03, 0, 1), _fb);
    for (let i = 14; i < 26; i++) o[i] = lerp(o[i], _fb[i], w);
    sample(t.c, clamp(u - 0.07, 0, 1), _fb);
    for (let i = 26; i < 38; i++) o[i] = lerp(o[i], _fb[i], w);
    o[0] = o[0] * (1 - w) + rx;
    o[1] = o[1] * (1 - w) + ry;
    o[2] = o[2] * (1 - w) + rz;
    S.sg = [Math.sign(TRK[x.n].c.V[TRK[x.n].c.V.length - 1][0]), Math.sign(TRK[x.n].c.V[TRK[x.n].c.V.length - 1][1] * m), Math.sign(TRK[x.n].c.V[TRK[x.n].c.V.length - 1][2] * m)];
  }
  if (cold) S.t = 9;
  else if (S.k !== key) {
    // something new: remember the difference and let it die out
    S.t = 0;
    S.T = 0.24;
    for (let i = 0; i < TW_; i++) {
      let d = S.o[i] - o[i];
      if (i < 3) {
        d = wrapD(d);
        // half way round already: she goes on round, never back
        if (S.sg && S.half && S.sg[i] && d * S.sg[i] > 50) d -= 360 * S.sg[i];
        // cut off half way with nothing new to turn into: turnOn takes her round the rest of it, tucked
        if (Math.abs(d) > 60 && !tk) (d = 0), (r.cut = 1);
        if (Math.abs(d) > 90) S.T = 0.38;
      }
      S.d[i] = d;
    }
  }
  S.k = key;
  S.half = tk && S.u < 0.95;
  if (S.t < S.T) {
    S.t += x.dt;
    const f = 1 - sst(S.t / S.T);
    for (let i = 0; i < TW_; i++) o[i] += S.d[i] * f;
  }
  S.o.set(o);
  lay(r, o);
  return w;
};
// both legs reaching down, soft in the knee
const DOWN = clip([
  [
    0,
    {
      rx: 2,
      sx: 8,
      cx: 2,
      hx: 16,
      lL: [0.16, -0.92, 0.42, 0.06, -1, -0.1],
      lR: [-0.18, -0.98, 0.18, -0.07, -1, -0.24],
      fL: 16,
      fR: 22,
      aL: [0.76, -0.35, -0.42, 0.72, 0.2, 0.35],
      aR: [-0.7, -0.3, 0.6, -0.3, 0.3, 0.88],
    },
  ],
  [1, {}],
]);
// w: how close the floor is. On the run she comes down on the leading foot, already in stride
POSE.reach = (r, w, lead, sp, mx, mz) => {
  if (w <= 0) return;
  const run = sst(clamp((sp - 2) / 4, 0, 1)),
    q = _rq || (_rq = [5, 6, 7, 11, 12, 13].map(() => new T3.Quaternion())),
    I_ = [5, 6, 7, 11, 12, 13];
  if (run > 0.5) I_.forEach((b, i) => q[i].copy(r.q[b]));
  r.blend(w, (z) => {
    if (run > 0.5) {
      POSE.gait(z, (lead > 0 ? 0 : Math.PI) - 0.25 * (1 - w), sp, mx, mz, { arms: 0, lean: -4 });
      I_.forEach((b, i) => z.q[b].copy(q[i]));
    } else {
      const o = sample(DOWN, 0, _a);
      if (lead < 0) mirO(o);
      lay(z, o);
    }
  });
  r.gait = 0;
  r.ff = r.fa = 0;
};
let _rq = null;
// thrown forward on the end of the blade: arm out along the line, one knee up, the rest of her trailing
POSE.grab = (r, x, y, z, u, k) => {
  const e = sst(clamp((u - 0.55) / 0.45, 0, 1)),
    h = Math.hypot(x, z) || 1,
    el = Math.atan2(y, h) / D2R,
    tl = lerp(clamp(58 - el * 0.72, -6, 66), k === "hang" ? -16 : k === "wall" ? -14 : 4, e);
  r.rot(B.head, 1, 0, 0, -tl * 0.7 - el * 0.25);
  r.rot(B.chest, 0, 1, 0, 20);
  r.rot(B.chest, 1, 0, 0, -8);
  r.rot(B.spine, 1, 0, 0, lerp(-10, k === "rail" ? 18 : -4, e));
  r.rot(B.root, 0, 1, 0, lerp(10, k === "rail" ? 56 : 6, e));
  r.rot(B.root, z / h, 0, -x / h, tl);
  const Q = r.q[B.root],
    L = (b, a) => {
      _t1.set(...a).applyQuaternion(Q);
      r.aim(b, _t1.x, _t1.y, _t1.z);
    };
  L(B.ulL, [0.16, lerp(-0.3, k === "hang" ? -0.75 : -0.35, e), 1]);
  L(B.llL, [0.05, -1, lerp(-0.62, k === "wall" ? 0.35 : -0.3, e)]);
  L(B.ulR, [-0.1, -1, lerp(-0.22, k === "rail" ? 0.55 : 0.22, e)]);
  L(B.llR, [-0.05, -1, lerp(-0.52, -0.45, e)]);
  for (const [b, p] of [
    [B.ulL, lerp(34, 12, e)],
    [B.ulR, lerp(58, 24, e)],
  ]) {
    r.q[b + 2].copy(Q).multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), p * D2R));
  }
  r.aim(B.uaR, (x / h) * Math.cos(el * D2R) - 0.06, Math.sin(el * D2R), (z / h) * Math.cos(el * D2R));
  r.aim(B.laR, x, y, z);
  L(B.uaL, [0.62, -0.75, -0.55]);
  L(B.laL, [0.42, -0.85, -0.35]);
  r.blade.set(x, y, z).normalize();
};
