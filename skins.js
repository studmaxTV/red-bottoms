// skins.js: what a gun or a blade is made of. One small shader per skin, drawn on the real model, so every skin fits every weapon.
// SKINS, skinOn(key), setSkin(key,id), skinPic(key,id), skinMat(mesh,id), skinNet() for the room
"use strict";
const SK_LIB = `
varying vec3 vP,vO;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+17.3));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
// nearest cell: distance, distance to the edge, its number, the way to its middle
vec4 vor(vec2 p,out vec2 id){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 r=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),d=g+h2(i+g)*.8+.1-f;float l=length(d);if(l<a){b=a;a=l;id=i+g;r=d;}else if(l<b)b=l;}return vec4(a,b-a,r);}
vec2 skq(vec3 n){vec3 a=abs(n);return a.x>=a.y&&a.x>=a.z?vP.zy:a.y>a.z?vP.zx+vec2(0.,.31):vP.xy+vec2(.7,0.);}
vec3 lum3(float v){return vec3(v);}
`;
// in: c colour, s shine (0 cloth, .35 gloss, .78 metal), N, V, em light of its own, q where on the gun in metres, mt 1 on metal parts, dk 1 on the dark parts, t the clock
const SK_GL = {
  lipstick: `if(mt>.5&&dk<.5){c=vec3(1.,.62,.16);s=.78;em=vec3(.13,.06,.0);}else{float w=smoothstep(.45,.9,fbm(q*vec2(9.,60.)));c=mix(vec3(.50,.0,.045),vec3(.74,.01,.09),w);s=.40;em=vec3(1.,.6,.6)*pow(max(dot(reflect(-V,N),normalize(vec3(-.3,.85,.4))),0.),16.)*.55;
   vec2 i;vec2 p=q*17.;vec4 v=vor(p,i);if(h1(i+3.)>.30){float a=h1(i)*6.28;vec2 d=mat2(cos(a),-sin(a),sin(a),cos(a))*v.zw*3.3;float up=.30*(1.-d.x*d.x)*(1.+.35*cos(d.x*5.)),lo=-.42*(1.-d.x*d.x);float in_=step(abs(d.x),1.)*step(d.y,up)*step(lo,d.y)*step(.035+.05*(1.-abs(d.x)),abs(d.y));in_*=step(.32,vn(vec2(d.x*14.,d.y*3.+i.x)));c=mix(c,vec3(1.,.42,.50),in_*.85);}}`,
  lace: `vec2 g=q/.0078;g.y*=1.1547;float od=mod(floor(g.y),2.);vec2 f=vec2(fract(g.x+od*.5),fract(g.y))-.5;float net=smoothstep(.40,.45,max(abs(f.x)*1.05,abs(f.y)*.75+abs(f.x)*.5));
   vec2 i;vec4 v=vor(q/.050,i);float th=atan(v.w,v.z)+h1(i)*6.,r=length(v.zw);float pet=.50*(.62+.38*abs(cos(th*2.5)));float fl=step(r,pet),gap=step(r,pet+.055);float ln=1.-step(abs(r-pet*.66),.026)*step(.12,r)-step(abs(fract(th*5./6.283)-.5)*r,.012)*step(.10,r)*step(r,pet*.62);ln*=1.-step(abs(r-.075),.018);
   float m=mix(net,clamp(max(fl*ln,step(abs(r-pet-.045),.013)),0.,1.),gap);c=mix(vec3(.92,.36,.42),vec3(.014,.010,.016),m);s=mix(.42,.10,m);if(mt>.5&&dk<.5&&abs(N.y)>.80){c=vec3(.95,.80,.82);s=.78;}`,
  latex: `float w=fbm(q*vec2(14.,26.)+2.);c=mix(vec3(.74,.02,.32),vec3(.98,.08,.48),w);s=.46;N=normalize(N+.55*vec3(0.,vn(q*20.)-.5,vn(q*20.+9.)-.5));float k=step(abs(fract(q.x/.085)-.5),.018);c*=1.-.55*k;if(dk>.5){c=vec3(.03,.02,.03);}vec3 rr=reflect(-V,N);em=vec3(1.,.72,.86)*(pow(max(dot(rr,normalize(vec3(-.3,.85,.4))),0.),14.)*.75+smoothstep(.55,.62,rr.y)*.12);`,
  silk: `float w=q.y*70.+7.*fbm(q*vec2(7.,10.))+2.5*sin(q.x*21.);float f=sin(w);N=normalize(N+vec3(0.,cos(w)*.42,.12*f));c=mix(vec3(.26,.0,.06),vec3(.70,.03,.15),smoothstep(-.7,.9,f));s=.30;em=vec3(.55,.18,.24)*pow(max(0.,f),7.)*.45;if(dk>.5){c=vec3(.95,.72,.62);s=.78;}`,
  heels: `c=vec3(.022,.018,.026);s=.48;em=vec3(.85,.8,.95)*pow(max(dot(reflect(-V,N),normalize(vec3(-.3,.85,.4))),0.),12.)*.5;if(vO.y<-.30){c=vec3(.86,.0,.05);s=.44;em=vec3(.10,.0,.005);}else if(mt>.5&&dk<.5&&abs(N.y)<.3){c=vec3(.05,.04,.055);}`,
  gold: `if(dk>.5&&mt<.5){c=vec3(.03,.026,.03);s=.45;float d=step(.86,max(abs(fract((q.x+q.y)/.009)-.5),abs(fract((q.x-q.y)/.009)-.5))*2.);c=mix(c,vec3(1.,.72,.26),d*.8);}else{float b=.9+.1*vn(q*vec2(6.,300.));c=vec3(1.,.60,.11)*b;s=.80;em=vec3(.20,.095,.0)*b;}`,
  ice: `if(dk>.5&&mt<.5){c=vec3(.92,.94,1.);s=.78;}else{vec2 i;vec4 v=vor(q/.0098,i);vec3 r=vec3(h1(i),h1(i+5.),h1(i+9.))-.5;N=normalize(N+r*1.15);c=mix(vec3(.80,.90,1.),vec3(1.),h1(i+2.));s=.79;c*=.35+.65*smoothstep(.0,.16,v.y);float tw=h1(i+31.);em=vec3(1.1,1.15,1.3)*pow(max(0.,sin(t*(1.2+tw*2.4)+tw*60.+dot(V,vec3(17.,23.,13.)))),26.)*step(.55,tw)*smoothstep(.52,.10,v.x);}`,
  leopard: `if(mt>.5&&dk<.5&&abs(N.y)>.82){c=vec3(1.,.74,.30);s=.78;}else{vec2 i;vec2 p=q/.0225+.35*vec2(vn(q*70.),vn(q*70.+4.));vec4 v=vor(p,i);float a=atan(v.w,v.z);float rg=v.x+.07*sin(a*3.+h1(i)*9.);float o=smoothstep(.17,.21,rg)*(1.-smoothstep(.36,.40,rg));o*=step(-.62,sin(a*2.+h1(i+4.)*6.));c=mix(vec3(.93,.60,.23),vec3(.98,.80,.50),fbm(q*30.));c=mix(c,vec3(.52,.22,.05),1.-smoothstep(.17,.20,rg));c=mix(c,vec3(.03,.014,.012),o);c*=.88+.24*vn(q*vec2(500.,130.));s=.08;}`,
  snake: `vec2 g=vec2(q.x/.0125,q.y/.0085);float od=mod(floor(g.y),2.);vec2 id=vec2(floor(g.x+od*.5),floor(g.y)),f=vec2(fract(g.x+od*.5),fract(g.y))-.5;float d=abs(f.x)+abs(f.y)*.75;float z=vn(q*vec2(24.,34.)+.5*vn(q*60.));float sad=smoothstep(.50,.56,z);c=mix(vec3(.70,.012,.03),vec3(.045,.02,.03),sad);c=mix(c,vec3(.96,.52,.30),step(abs(z-.53),.030));c*=.72+.5*h1(id)*(.6-d);c*=smoothstep(.62,.48,d);N=normalize(N+vec3(0.,f.y,f.x)*.7);s=.40;if(mt>.5&&dk<.5&&abs(N.y)>.9){c=vec3(1.,.74,.34);s=.78;}`,
  zebra: `float w=sin(q.x*88.+9.*fbm(q*vec2(13.,24.))+6.*abs(sin(q.y*18.)));float k=smoothstep(-.10,.10,w);c=mix(vec3(.02,.012,.022),vec3(1.,.20,.58),k);c*=.9+.2*vn(q*vec2(420.,120.));s=.10;if(mt>.5&&dk<.5&&abs(N.y)>.82){c=vec3(.93,.93,.98);s=.78;}`,
  chrome: `c=vec3(.93,.94,.98);s=.80;if(dk>.5&&mt<.5){c=vec3(.93,.90,.84);s=.36;}vec2 g=q/.034,i=floor(g),f=fract(g)-.5;float od=mod(i.x+i.y,2.)*2.-1.;float r=length(f),a=atan(f.y,f.x)*od;float sp=abs(fract(a/6.283+log(r+.02)*1.05)-.5);float l=smoothstep(.17,.09,sp)*step(r,.47)*step(.05,r);l=max(l,step(abs(r-.49),.022));l=max(l,step(r,.035));c=mix(c,vec3(.035,.03,.04),l*.92);s=mix(s,.05,l);`,
  candy: `float u=q.x*2.2+q.y*1.2;c=mix(vec3(.50,.0,.42),vec3(.05,.02,.55),smoothstep(.0,1.,.5+.5*sin(u*4.)));vec2 i=floor(q/.0016);float fk=step(.90,h1(i));c+=fk*vec3(.55,.30,.60)*(.4+.6*h1(i+7.));float f=pow(1.-max(dot(N,V),0.),2.);c+=vec3(.0,.18,.42)*f;s=.47;float p=q.y*90.+3.*sin(q.x*26.)+1.6*sin(q.x*53.+1.);float ln=step(abs(fract(p/6.283)-.5),.020)+step(abs(fract(p/6.283)-.57),.010);c=mix(c,vec3(1.,.78,.34),clamp(ln,0.,1.));if(mt>.5&&dk<.5&&abs(N.y)>.88){c=vec3(1.,.76,.36);s=.78;}`,
  hellfire: `float n=fbm(vec2(q.x*13.-t*.9,q.y*22.+.7*sin(t+q.x*9.)));float y=clamp((q.y+.10)/.26,0.,1.);float f=n*1.25-.30-y*.12;c=mix(vec3(.035,.022,.022),vec3(.10,.035,.02),n);s=.12;float a=smoothstep(.12,.42,f);em=mix(vec3(.55,.03,.0),vec3(1.35,.42,.04),smoothstep(.30,.50,f))*a;em+=vec3(1.3,1.0,.35)*smoothstep(.50,.62,f)*.7;vec2 i=floor(vec2(q.x/.004-t*7.,q.y/.004));em+=step(.985,h1(i))*vec3(1.2,.5,.1);if(mt>.5&&dk<.5)s=.5;`,
  veins: `vec2 w=q+.012*vec2(fbm(q*30.+t*.10),fbm(q*30.+9.-t*.08));float p=.5+.5*sin(t*4.4)*.6+.4*max(0.,sin(t*4.4+.9));float a=abs(fbm(w*17.)-.5),b=abs(fbm(w*36.+5.)-.5);float m=fbm(q*55.);c=mix(vec3(.11,.022,.035),vec3(.24,.05,.065),m);s=.30;N=normalize(N+vec3(0.,fbm(q*40.)-.5,fbm(q*40.+3.)-.5)*.9);float v1=smoothstep(.045+.014*p,.0,a),v2=smoothstep(.030,.0,b);float run=.45+.55*sin(q.x*32.-t*5.);c=mix(c,vec3(.50,.0,.03),max(v1,v2*.6));em=vec3(1.15,.03,.05)*(v1*(.25+.75*p*run)+v2*.22*p);`,
  bone: `float n=fbm(q*vec2(26.,60.));c=mix(vec3(.90,.84,.70),vec3(.66,.56,.42),smoothstep(.35,.75,n));vec2 i;vec4 v=vor(q/.036+.3*vn(q*60.),i);float cr=smoothstep(.055,.0,v.y)*step(.35,h1(i));c=mix(c,vec3(.10,.035,.03),cr);c*=.86+.2*vn(q*vec2(40.,340.));s=.06;if(mt>.5&&dk<.5&&abs(N.y)>.75){c=vec3(.70,.05,.06);s=.36;}if(dk>.5){c=vec3(.42,.02,.035);s=.30;}`,
  glass: `float lv=.030+.012*sin(t*1.7+q.x*11.)+.006*sin(t*3.1-q.x*23.);float d=vP.y-lv;if(uBlade>.5)d=vP.x*2.+.10*sin(vP.y*7.+t*1.4);float in_=step(d,0.);float fr=pow(1.-max(dot(N,V),0.),1.6);vec2 i=floor(vec2(q.x/.010,(q.y-t*.03)/.010)),f=fract(vec2(q.x/.010,(q.y-t*.03)/.010))-.5;float bb=step(abs(length(f)-.20*h1(i)-.08),.05)*step(.80,h1(i+4.))*in_;c=mix(vec3(.20,.035,.055),vec3(.42,.0,.022),in_);em=mix(vec3(.10,.015,.025),vec3(.46,.0,.02),in_)*(1.-.5*fr)+vec3(.95,.45,.50)*fr*.55+bb*vec3(.8,.2,.22);em+=vec3(1.,.25,.28)*step(abs(d),.0028);s=.46;`,
  stained: `vec2 i;vec4 v=vor(q/.030,i);float h=h1(i+11.);vec3 k=h<.46?vec3(.80,.01,.04):h<.66?vec3(.36,.02,.50):h<.82?vec3(.95,.46,.05):h<.94?vec3(.05,.10,.52):vec3(.62,.16,.22);float l=smoothstep(.10,.06,v.y);c=mix(k*(.75+.5*vn(q*90.)),vec3(.03,.026,.034),l);s=mix(.44,.30,l);float sw=.5+.5*sin(q.x*7.+q.y*5.-t*1.3);em=k*(1.-l)*(.16+.55*pow(sw,5.));`,
  scripture: `c=vec3(.028,.022,.030);s=.34;if(mt>.5&&dk<.5){c=vec3(.10,.09,.11);s=.74;}vec2 z=vec2(.0105,.0165);float ro=floor(q.y/z.y);vec2 g=vec2(q.x/z.x+t*(mod(ro,2.)<1.?.55:-.40)+ro*3.7,q.y/z.y),i=floor(g),f=fract(g);vec2 p=(f-.12)/.76;float gl=0.;if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){vec2 a=floor(p*vec2(4.,5.)),mr=vec2(a.x>1.5?3.-a.x:a.x,a.y);gl=step(.50,h1(i*3.1+mr*1.7+ro));if(a.y>1.5&&a.y<2.5&&a.x>.5&&a.x<2.5)gl=1.;}gl*=step(.16,h1(i+80.));float pu=.45+.55*pow(.5+.5*sin(t*2.+i.x*.5+ro*2.),2.);em=vec3(1.25,.07,.05)*gl*pu;c=mix(c,vec3(.3,.0,.0),gl);`,
  neon: `c=vec3(.024,.018,.032);s=.44;float f=pow(1.-max(dot(N,V),0.),1.8);float p=.80+.20*sin(t*3.)*step(.1,fract(t*.37));float l=step(abs(fract(q.x/.055+q.y/.055)-.5),.045);em=vec3(1.25,.08,.52)*(f*1.1+l*.9)*p;float l2=step(abs(fract(q.x/.055+q.y/.055)-.62),.02);em+=vec3(.20,.42,1.2)*l2*p;`,
};
const SKINS = [
  { id: "none", n: "Factory", t: "How it came" },
  { id: "lipstick", n: "Lipstick", t: "Red lacquer, gold case, kiss marks" },
  { id: "lace", n: "Black lace", t: "Lace over pink satin" },
  { id: "latex", n: "Pink latex", t: "Tight and wet" },
  { id: "silk", n: "Satin sheets", t: "Wine satin, still warm" },
  { id: "heels", n: "Red bottom", t: "Black patent on top, red underneath" },
  { id: "gold", n: "Gold plated", t: "All of it" },
  { id: "ice", n: "Diamond ice", t: "Every inch is set by hand", a: 1 },
  { id: "leopard", n: "Leopard", t: "Church clothes for a pimp" },
  { id: "zebra", n: "Pink zebra", t: "Matches the seats" },
  { id: "snake", n: "Red snakeskin", t: "It shed this for you" },
  { id: "chrome", n: "Engraved chrome", t: "Scrollwork from end to end" },
  { id: "candy", n: "Candy paint", t: "Flake, fade and gold pinstripes" },
  { id: "hellfire", n: "Hellfire", t: "It never goes out", a: 1 },
  { id: "veins", n: "Possessed", t: "It has a pulse", a: 1 },
  { id: "bone", n: "Old bone", t: "Do not ask whose" },
  { id: "glass", n: "Blood glass", t: "Watch it slosh", a: 1 },
  { id: "stained", n: "Stained glass", t: "Broken out of a church", a: 1 },
  { id: "scripture", n: "Scripture", t: "The words move when you look away", a: 1 },
  { id: "neon", n: "Red light", t: "Open all night", a: 1 },
];
const SKI = Object.fromEntries(SKINS.map((s, i) => [s.id, i])),
  SKW = (() => {
    const s = SAVE.get("skins", {}),
      o = {};
    if (s && typeof s === "object") for (const k in s) if (SKI[s[k]] > 0 && (GUNS[k] || BLADES[k])) o[k] = s[k];
    return o;
  })();
const skinOn = (k) => SKW[k] || "none";
// put it on: saved, and on the weapon in your hands right away
function setSkin(k, id) {
  if (!(SKI[id] >= 0) || !(GUNS[k] || BLADES[k])) return;
  if (id === "none") delete SKW[k];
  else SKW[k] = id;
  SAVE.set("skins", SKW);
  if (typeof last === "object") last.g1 = last.g2 = null;
  if (RG && ME) skinRig(RG, ME, SKW);
  if (ARM.ms && ARM.lk === k) for (const m of ARM.ms) skinMat(m, id);
}
// change what one mesh is made of. Works again and again on the same mesh
function skinMat(m, id) {
  if (!m) return m;
  const a = m.material,
    G_ = SK_GL[id];
  if ((a.sk || "none") === (G_ ? id : "none")) return m;
  a.sk = G_ ? id : "none";
  if (!G_) {
    a.vertexShader = VS;
    a.fragmentShader = FS;
  } else {
    a.uniforms.uBlade = a.uniforms.uBlade || { value: 0 };
    a.vertexShader = VS.replace("void main(){", "varying vec3 vP,vO;\nvoid main(){vP=position;vO=normal;");
    a.fragmentShader = FS.replace("void main(){", SK_LIB + "uniform float uBlade;\nvoid main(){")
      .replace(
        "float s=vC.a*uShine; vec3 o;",
        `float s=vC.a*uShine; vec3 o,em=vec3(0.); if(vC.a<=.97){float lm=max(c.r,max(c.g,c.b)),mt=step(.65,vC.a),dk=step(lm,.34),t=uT;vec2 q=skq(normalize(vO));if(uBlade>.5&&abs(vO.y)<.8)q=q.yx;if(lm>.055||mt>.5){${G_}}}`,
      )
      .replace("o+=c*uGlow;", "o+=c*uGlow; o+=em*(1.-uDark*.3);");
  }
  a.needsUpdate = true;
  return m;
}
const isBl = (m) => m && (m.material.uniforms.uBlade = { value: 1 });
// w: {weapon: skin} for whoever is holding it
function skinRig(r, cfg, w) {
  for (const m of r.gun || []) skinMat(m, w[r.gk] || "none");
  const b = cfg.blade;
  for (const m of [r.sw, r.sw2])
    if (m) {
      isBl(m);
      skinMat(m, w[b] || "none");
    }
}
{
  const arm0 = arm;
  arm = function (rig, gun, cfg, brk) {
    arm0(rig, gun, cfg, brk);
    const w = cfg === ME ? SKW : cfg.sk;
    if (w) skinRig(rig, cfg, w);
  };
  const load0 = ARM.load;
  ARM.load = function (k) {
    load0.call(this, k);
    for (const m of this.ms || []) {
      if (BLADES[k]) isBl(m);
      skinMat(m, skinOn(k));
    }
  };
}
// ---------------------------------------------------------------- in a room: "gun.skin,gun.skin,blade.skin" by number. Older games don't send it and ignore it
const skinNet = () =>
  [...P.guns, ME.blade].map((k) => (k in GUNS ? GK.indexOf(k) : 100 + BK.indexOf(k)) + "." + (SKI[skinOn(k)] || 0)).join();
function skinHear(g, s) {
  if (typeof s !== "string" || s.length > 40 || s === g.skw) return;
  g.skw = s;
  const w = {};
  for (const p of s.split(",").slice(0, 3)) {
    const [a, b] = p.split(".").map(Number),
      k = a >= 100 ? BK[a - 100] : GK[a];
    if (k && SKINS[b]) w[k] = SKINS[b].id;
  }
  g.cfg.sk = w;
  skinRig(g.rig, g.cfg, w);
}
// ---------------------------------------------------------------- pictures: the real model, side on, nothing behind it
const SKP = new Map();
// a hard line of light just inside the outline: pale from above, red from below. A black gun on a black page still reads
function rimLit(d, W, H) {
  const A_ = new Uint8Array(W * H),
    q = Math.max(1, Math.round(W / 256));
  for (let i = 0; i < A_.length; i++) A_[i] = d[i * 4 + 3] > 96 ? 1 : 0;
  const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && A_[y * W + x];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!A_[y * W + x]) continue;
      const up = !at(x, y - q) || !at(x - q, y),
        dn = !at(x, y + q) || !at(x + q, y),
        i = (y * W + x) * 4;
      if (!up && !dn) continue;
      const c = up ? [255, 226, 222] : [255, 34, 52],
        a = up ? 0.5 : 0.62;
      for (let j = 0; j < 3; j++) d[i + j] += (c[j] - d[i + j]) * a;
    }
}
function wpnShot(k, id, W = 512, H = 256) {
  const g = GUNS[k],
    b = BLADES[k];
  if (!R || !A.p2 || (!g && !b)) return null;
  const mk = g ? g.m || k : b.sw || "i_fist",
    two = g ? g.pose === "dual" : !!b.two,
    ge = A.p2[mk] || A.props.g[mk];
  if (!ge) return null;
  ge.computeBoundingBox();
  const c = ge.boundingBox.getCenter(V3()),
    sz = ge.boundingBox.getSize(V3()),
    t = new T3.Group(),
    fist = mk === "i_fist",
    L = g ? sz.z : sz.y,
    h = g ? sz.y : sz.z,
    ms = [];
  for (let i = two ? 1 : 0; i >= 0; i--) {
    const m = prop(mk),
      u = m.material.uniforms,
      q = new T3.Group();
    if (!g) isBl(m);
    skinMat(m, id);
    ms.push(m);
    m.position.copy(c).negate();
    q.add(m);
    if (!g) q.rotation.x = Math.PI / 2;
    if (two) q.position.set(i ? -0.12 : 0, (i ? 1 : -1) * (g ? h * 0.26 : fist ? 0.1 : Math.max(h * 0.42, 0.07)), (i ? -1 : 1) * L * (g ? 0.12 : 0.05));
    t.add(q);
    // its own light, away from whatever map is up
    u.uSky = { value: new T3.Color(0.78, 0.76, 0.9) };
    u.uGnd = { value: new T3.Color(0.5, 0.42, 0.46) };
    u.uSun = { value: new T3.Color(0.98, 0.86, 0.76) };
    u.uSunD = { value: V3(-0.55, 0.75, 0.45).normalize() };
    u.uFogD = u.uDark = { value: 0 };
    u.uT = { value: 2.1 };
    u.uRes = { value: new T3.Vector2(4096, 4096) };
    u.uLP = { value: Array.from({ length: 6 }, () => new T3.Vector4(0, -99, 0, 1)) };
    u.uLC = { value: Array.from({ length: 6 }, () => V3()) };
    u.uRim.value.setRGB(...(SK_GL[id] ? [0.4, 0.13, 0.17] : [0.62, 0.2, 0.26]));
    u.uGlow.value = SK_GL[id] ? 0.24 : 0.42;
    // flat steel seen square on has nothing to reflect: give it a slanted window
    const f = m.material;
    f.fragmentShader = f.fragmentShader.replace(
      "gl_FragColor=vec4(o,uAlpha);",
      "if(s>.6&&vC.a<=.97){float w=gl_FragCoord.x*.62+gl_FragCoord.y;float z=smoothstep(.55,.62,fract(w/" +
        (H * 1.15).toFixed(1) +
        "))*(1.-smoothstep(.80,.86,fract(w/" +
        (H * 1.15).toFixed(1) +
        ")));o+=c*(z*.42+.05);}gl_FragColor=vec4(o,uAlpha);",
    );
  }
  t.rotation.set(0, Math.PI / 2 + (g ? 0.42 : fist ? 0.5 : -0.34), 0);
  const o = new T3.Group(),
    S = new T3.Scene();
  o.add(t);
  o.rotation.set(g ? 0.2 : 0.24, 0, g ? 0.05 : fist ? 0.1 : 0.2);
  S.add(o);
  S.updateMatrixWorld(true);
  let x0 = 9,
    x1 = -9,
    y0 = 9,
    y1 = -9;
  const v = V3();
  for (const m of ms) {
    const a = m.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld);
      x0 = Math.min(x0, v.x);
      x1 = Math.max(x1, v.x);
      y0 = Math.min(y0, v.y);
      y1 = Math.max(y1, v.y);
    }
  }
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2,
    hw = Math.max((x1 - x0) / 2, ((y1 - y0) / 2) * (W / H)) * 1.04,
    hh = (hw * H) / W,
    cam = new T3.OrthographicCamera(cx - hw, cx + hw, cy + hh, cy - hh, -20, 20);
  cam.position.set(0, 0, 5);
  cam.updateMatrixWorld();
  const rt = new T3.WebGLRenderTarget(W, H, { samples: 4 }),
    was = R.getRenderTarget(),
    ca = R.getClearAlpha(),
    cc = R.getClearColor(new T3.Color());
  R.setRenderTarget(rt);
  R.setClearColor(0, 0);
  R.clear();
  R.render(S, cam);
  const px = new Uint8Array(W * H * 4);
  R.readRenderTargetPixels(rt, 0, 0, W, H, px);
  R.setRenderTarget(was);
  R.setClearColor(cc, ca);
  rt.dispose();
  for (const m of ms) m.material.dispose();
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const im = new ImageData(W, H),
    d = im.data;
  for (let y = 0; y < H; y++) d.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (a && a < 255) for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, (d[i + j] * 255) / a);
  }
  rimLit(d, W, H);
  cv.getContext("2d").putImageData(im, 0, 0);
  return cv;
}
function skinPic(k, id) {
  if (!SK_GL[id]) return "wpn/" + k + ".webp";
  const q = k + "~" + id;
  let u = SKP.get(q);
  if (!u) {
    const c = wpnShot(k, id);
    if (!c) return "wpn/" + k + ".webp";
    u = c.toDataURL("image/webp", 0.86);
    if (SKP.size > 160) SKP.delete(SKP.keys().next().value);
    SKP.set(q, u);
  }
  return u;
}
