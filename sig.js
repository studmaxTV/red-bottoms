// sig.js: every menu as a broken transmission. Black, red data that will not hold still, a halo, and her in blocks.
// One small picture is drawn (about 360 lines): the red data on a canvas, she or the gun in 3D over it, and a shader sets both in big clean pixels
"use strict";
const SIG = {
  on: !!window.SIGNAL,
  t: 0,
  // her face in blocks. [across, down, how many metres fit in the height of the screen, fade from x, to x]
  AT: { menu: [0.8, 0.43, 0.52, -1, -0.5], dif: [0.75, 0.46, 0.45, 0.5, 0.64], online: [0.84, 0.45, 0.46, 0.64, 0.78] },
  // screens with her or a gun in colour: where the halo sits
  GIRL: { classes: [0.5, 0.36], gal: [0.3, 0.36], mine: [0.5, 0.36] },
  DIM: { opts: 1, keysp: 1 },
  dim(u) { return this.DIM[u] || (innerWidth < innerHeight && (u === "dif" || u === "online")); },
  init() {
    const c = (this.c = document.createElement("canvas"));
    c.id = "sigc";
    c.setAttribute("aria-hidden", "true");
    $("shade").before(c);
    this.x = c.getContext("2d");
    document.documentElement.classList.add("sig");
    this.L = [];
    this.sp = [];
    this.r = (n = 1) => Math.random() * n;
    // the layers slide against each other a little as the mouse moves
    this.mx = this.my = 0;
    addEventListener("pointermove", (e) => { if (state === "menu") (this.tx = (e.clientX / innerWidth - 0.5) * -2), (this.ty = (e.clientY / innerHeight - 0.5) * -2); }, { passive: true });
  },
  // a line of her file: names, guns, numbers. Some of it rots
  line() {
    const r = this.r, W = this.W_ || (this.W_ = [...GIRLS.filter((g) => !g.m).map((g) => g.n), ...Object.values(GUNS).map((g) => g.n), ...Object.values(BLADES).map((g) => g.n), "BLOOD", "HEEL", "NO SIGNAL", "SHE SEES", "DEVIL", "DEAL"].filter(Boolean).map((s) => String(s).toUpperCase())),
      hex = (n) => Array.from({ length: n }, () => "0123456789ABCDEF"[(r(16)) | 0]).join(""),
      k = r();
    let s = k < 0.3 ? hex(4) + " " + hex(6 + r(10)) : k < 0.55 ? W[(r(W.length)) | 0] : k < 0.75 ? (r(99) | 0) + "." + (r(9999) | 0) + "  " + hex(3) : k < 0.9 ? hex(2) + ":" + hex(2) + ":" + hex(2) + " " + "#".repeat(r(9)) : "";
    return s.replace(/./g, (c) => (r() < 0.07 ? "#%&/=_"[r(6) | 0] : c));
  },
  // the things that are her: body, coat, whatever she holds
  hers: () => new Set([RG.root, RG.tm, RG.sw, RG.sw2, ...(RG.gun || []), ...(RG.hn || []).map((h) => h.m)].filter(Boolean)),
  // draws with only her in the picture (or, turned round, with everything but her)
  hide(f, bare, not) {
    const keep = bare ? new Set([RG.root]) : this.hers(),
      off = [];
    for (const o of SC.children) if (keep.has(o) === !!not && o.visible && !o.isLight) (o.visible = false), off.push(o);
    const bg = SC.background;
    if (!not) SC.background = null;
    try { f(); } finally { for (const o of off) o.visible = true; SC.background = bg; }
  },
  // plain studio light, so her colours are her colours whatever map is loaded
  studio(f, side) {
    const u = G.uni, K = ["uSky", "uGnd", "uSun"], was = K.map((k) => u[k].value.clone()), fd = u.uFogD.value, dk = u.uDark.value, lc = u.uLC.value.map((v) => v.clone());
    side ? (u.uSky.value.setRGB(0.34, 0.32, 0.36), u.uGnd.value.setRGB(0.12, 0.1, 0.1), u.uSun.value.setRGB(1.5, 1.4, 1.34)) : (u.uSky.value.setRGB(0.66, 0.62, 0.68), u.uGnd.value.setRGB(0.42, 0.34, 0.36), u.uSun.value.setRGB(1.12, 1.04, 1.0)); u.uFogD.value = 0; u.uDark.value = 0;
    for (const v of u.uLC.value) v.set(0, 0, 0);
    try { f(); } finally { K.forEach((k, i) => u[k].value.copy(was[i])); u.uFogD.value = fd; u.uDark.value = dk; u.uLC.value.forEach((v, i) => v.copy(lc[i])); }
  },
  gl() {
    if (this.m) return;
    const o = { minFilter: T3.NearestFilter, magFilter: T3.NearestFilter };
    this.rt = new T3.WebGLRenderTarget(4, 4, o);
    this.rt.depthTexture = new T3.DepthTexture(4, 4, T3.UnsignedIntType);
    this.rt.depthTexture.minFilter = this.rt.depthTexture.magFilter = T3.NearestFilter;
    this.bt = new T3.CanvasTexture(this.c, T3.UVMapping, T3.ClampToEdgeWrapping, T3.ClampToEdgeWrapping, T3.NearestFilter, T3.NearestFilter);
    this.bt.generateMipmaps = false;
    this.m = new T3.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: { g: { value: this.rt.texture }, z: { value: this.rt.depthTexture }, b: { value: this.bt }, r: { value: new T3.Vector2() }, cell: { value: 2 }, k: { value: 0 }, s: { value: 0 }, nr: { value: 0.05 }, fr: { value: 30 }, ex: { value: 1 }, fx: { value: new T3.Vector2() } },
      vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: `precision highp float;uniform sampler2D g,z,b;uniform vec2 r,fx;uniform float cell,k,s,nr,fr,ex;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float iw(vec2 p){float d=texture2D(z,p/r).r*2.-1.;return (fr+nr-d*(fr-nr))/(2.*nr*fr);}
  float bay(vec2 p){p=mod(p,2.);return p.x<.5?(p.y<.5?0.:.75):(p.y<.5?.5:.25);}
  void main(){
   vec2 p=floor(gl_FragCoord.xy/cell),q=p;float tk=floor(s*12.),bad=step(.93,h(vec2(tk,4.)));
   float y0=floor(h(vec2(tk,1.))*r.y),hh=4.+floor(h(vec2(tk,2.))*12.);if(bad>.5&&p.y>y0&&p.y<y0+hh)q.x+=floor((h(vec2(tk,3.))-.5)*18.);
   vec3 o=texture2D(b,(q+.5)/r).rgb;
   if(k<.5){gl_FragColor=vec4(o,1.);return;}
   if(k<1.5){ // blocks of bone: three pixels a block, two of them lit
    vec2 c=floor(q/3.),e=q-c*3.,m=c*3.+1.5;vec4 a=texture2D(g,m/r);vec2 u=m/r;float n=h(c+floor(s*3.+h(c)*7.)*.37),n2=h(c*1.31+7.),f=smoothstep(fx.x,fx.y,u.x+(n2-.5)*.10);
    // everything behind her sinks back: dim, and darkest right round her outline
    float nb=0.;for(int i=0;i<12;i++){float an=float(i)*.5236;vec2 d=vec2(cos(an),sin(an));nb+=texture2D(g,(q+d*9.)/r).a*.6+texture2D(g,(q+d*22.)/r).a*.4;}
    o*=.62*(1.-smoothstep(.0,5.5,nb)*.92);
    if(a.a>.4&&n2<f*1.4-.02){
     o=vec3(0.);float l=clamp(dot(a.rgb,vec3(.34,.38,.28))*ex,0.,1.);bool red=a.r>a.g*1.9&&a.r>.2;float w=iw(m),ed=0.;
     ed=max(ed,step(iw(m+vec2(3.,3.)),w*.93));ed=max(ed,step(iw(m+vec2(-3.,3.)),w*.93));ed=max(ed,1.-step(.4,texture2D(g,(m+vec2(3.,0.))/r).a));ed=max(ed,1.-step(.4,texture2D(g,(m-vec2(3.,0.))/r).a));
     if(e.x<1.5&&e.y<1.5&&n2<f*1.2){
      if(red||l<.46){float pr=.14+l*1.8+(red?.45:0.)+ed*.75;if(n<pr)o=n<pr*.35?vec3(.72,.04,.06):n<pr*.7?vec3(.50,.03,.05):vec3(.30,.015,.03);}
      else if(n<.05+(.80-l)*1.35)o=n2<.5?vec3(.66,.04,.07):vec3(.42,.02,.05);
      else o=vec3(.95,.86,.83)*(.48+.52*l);
      if(ed>.5&&l<.46&&n<.55)o=mix(vec3(1.,.10,.13),vec3(1.,.72,.66),step(n,.16));
     }else if(l>=.46&&!red&&n>.62&&e.x>1.5&&e.y<1.5)o=vec3(.40,.28,.28)*f;
    }
    gl_FragColor=vec4(o,1.);return;}
   vec4 a=texture2D(g,(q+.5)/r); // she, or the gun, in colour
   if(a.a>.3){
    vec3 c=a.rgb;float w=iw(q+.5);c=1.-exp(-c*1.5*ex);c=pow(c,vec3(.86));float l=dot(c,vec3(.33,.4,.27));c=l+(c-l)*1.24;c=mix(c,c*c*(3.-2.*c),.35);c=max(c,vec3(.066,.04,.052));
    float wu=iw(q+vec2(.5,1.5)),wr=iw(q+vec2(1.5,.5)),wl=iw(q+vec2(-.5,.5)),wd=iw(q+vec2(.5,-.5)),th=w*.955;
    if(min(min(wu,wr),min(wl,wd))>w*1.05)c*=.35;                             // what lies behind an edge falls dark
    float au=texture2D(g,(q+vec2(.5,1.5))/r).a,ar=texture2D(g,(q+vec2(1.5,.5))/r).a,al=texture2D(g,(q+vec2(-.5,.5))/r).a;
    float hi=max(max(1.-step(.3,au),1.-step(.3,ar)),max(step(wu,th),step(wr,th))*.8),lo=max(1.-step(.3,al),step(wl,th)*.7);
    c=mix(c,vec3(1.,.06,.10)*(.55+.6*l),lo*.75);c=mix(c,c*.35+vec3(1.,.84,.78)*.70,hi*.80);
    c=floor(c*15.+bay(q)*.9+.1)/15.;o=c;
   }else{float n=0.;for(int i=-2;i<3;i++)for(int j=-2;j<3;j++){if(abs(i)+abs(j)>3)continue;n=max(n,texture2D(g,(q+.5+vec2(float(i),float(j)))/r).a);}if(n>.3)o=vec3(.0);}
   gl_FragColor=vec4(o,1.);}`,
    });
    this.q = new T3.Mesh(new T3.PlaneGeometry(2, 2), this.m);
    this.q.frustumCulled = false;
    this.qs = new T3.Scene();
    this.qs.add(this.q);
    this.qc = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    // the effect is worked out once per big pixel, not once per screen pixel, then blown up. A weak graphics card froze on it
    this.ot = new T3.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false });
    this.bm = new T3.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: { t: { value: this.ot.texture }, r: { value: new T3.Vector2() }, cell: { value: 2 } },
      vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: "precision highp float;uniform sampler2D t;uniform vec2 r;uniform float cell;void main(){gl_FragColor=vec4(texture2D(t,(floor(gl_FragCoord.xy/cell)+.5)/r).rgb,1.);}",
    });
  },
  // the whole menu picture. Says no when the game should draw itself
  frame(raw) {
    const u = UI.cur;
    if (!this.on || state !== "menu" || !RG) return false;
    if (u === "picker") { MPICK.fly(raw); return true; }
    const F = this.face(), G_ = this.GIRL[u];
    if (!F && !G_ && !this.dim(u)) return false;
    this.gl();
    const w = innerWidth, h = innerHeight, cell = Math.max(1, Math.round(h / (u === "mine" ? 500 : 360))), W_ = Math.ceil(w / cell), H_ = Math.ceil(h / cell), U = this.m.uniforms;
    if (this.rt.width !== W_ || this.rt.height !== H_) (this.rt.setSize(W_, H_), this.ot.setSize(W_, H_));
    U.r.value.set(W_, H_); U.cell.value = 1; this.bm.uniforms.r.value.set(W_, H_); this.bm.uniforms.cell.value = cell; U.s.value = G.time % 971; U.k.value = F ? 1 : G_ ? 2 : 0; U.ex.value = 1;
    let sc = SC, cam = CAM;
    if (F) {
      cam = this.cam || (this.cam = new T3.PerspectiveCamera(24, 1, 0.05, 30));
      RG.root.updateMatrixWorld(true);
      const hd = V3().copy(RG.p[B.head]).applyMatrix4(RG.root.matrixWorld), t = this.t, a = -0.42 + Math.sin(t * 0.35) * 0.1 + this.mx * 0.07, d = F[2] / 2 / Math.tan(12 * D2R), o = V3(Math.sin(a) * d, (-0.3 + Math.sin(t * 0.5) * 0.03) * d, Math.cos(a) * d).applyQuaternion(RG.root.quaternion);
      cam.aspect = w / h; cam.position.copy(hd).add(o); cam.lookAt(hd.x, hd.y + 0.03, hd.z); cam.setViewOffset(w, h, w * (0.5 - F[0]), h * (0.5 - F[1]), w, h); cam.updateMatrixWorld();
      U.fx.value.set(F[3], F[4]); U.ex.value = this.ex || 1.5;
    } else if (u === "gal") { sc = ARM.scene(); ARM.wall.visible = ARM.ch.visible = false; U.ex.value = 0.8; } else if (u === "mine") U.ex.value = 0.88;
    U.nr.value = cam.near; U.fr.value = cam.far;
    if (F || G_) {
      const R_ = R, cc = R_.getClearColor(new T3.Color()), ca = R_.getClearAlpha(), go = () => { R_.setRenderTarget(this.rt); R_.setClearColor(0, 0); R_.clear(); R_.render(sc, cam); };
      // her face alone: what she carries would only stick out behind her
      const arms = F ? [RG.sw, RG.sw2, RG.scb, ...(RG.gun || []), ...(RG.frg || [])].filter((o) => o && o.visible) : [];
      for (const o of arms) o.visible = false;
      this.studio(() => (sc === SC ? this.hide(go, !!F) : go()), !!F);
      for (const o of arms) o.visible = true;
      // how pale is she? The blocks need the same bone on every girl
      if (F && (!this.exT || (this.exT -= raw) <= 0)) {
        // reading the picture back makes the whole computer wait, so three looks per girl are enough
        if (this.exG !== RG.k) (this.exG = RG.k), (this.exN = 0);
        this.exT = ++this.exN < 3 ? 1.5 : 1e9; const n = 16, X = clamp(Math.round(F[0] * W_) - 8, 0, W_ - n), Y = clamp(Math.round((1 - F[1]) * H_) - 14, 0, H_ - n), b = new Uint8Array(n * n * 4);
        R_.readRenderTargetPixels(this.rt, X, Y, n, n, b); const L = []; for (let i = 0; i < b.length; i += 4) if (b[i + 3] > 100) L.push((b[i] * 0.34 + b[i + 1] * 0.38 + b[i + 2] * 0.28) / 255); L.sort((a, b) => a - b);
        if (L.length > 30) { const e = clamp(0.84 / Math.max(0.05, L[(L.length * 0.9) | 0]), 0.6, 5); this.ex = this.exK === RG.k ? Math.min(this.ex, e) : e; this.exK = RG.k; }
      }
      R_.setRenderTarget(null); R_.setClearColor(cc, ca);
    }
    if (this.dirty) (this.bt.needsUpdate = true), (this.dirty = 0);
    R.setRenderTarget(this.ot); R.render(this.qs, this.qc);
    R.setRenderTarget(null); this.q.material = this.bm; R.render(this.qs, this.qc); this.q.material = this.m;
    return true;
  },
  face() { const u = UI.cur; return u === "menu" && innerWidth < innerHeight ? [0.5, 0.5, 0.66, -1, -0.5] : (u === "dif" || u === "online") && innerWidth < innerHeight ? 0 : u === "menu" && innerHeight < 520 && innerWidth > innerHeight * 1.9 ? [0.84, 0.46, 0.54, -1, -0.5] : this.AT[u]; },
  halo(x, X, Y, S, t, k0 = 1, disc = 0) {
    const r = (i, k = 1) => { const s = Math.sin(i * 91.7 + k * 13.3) * 43758.5; return s - Math.floor(s); };
    x.save();
    x.translate(X, Y);
    x.strokeStyle = "#c3060c";
    x.fillStyle = "#c3060c";
    x.lineWidth = 1;
    if (disc) {
      // a red sun behind her, so black leather has an edge. Made of rows of blocks that thin out
      const R0 = S * 0.62;
      for (let j = -R0; j < R0; j += 3) for (let i = -R0; i < R0; i += 3) { const d = Math.hypot(i, j) / R0; if (d < 1 && r(i + j * 57, 5) > d * d * 1.05 - 0.05) { x.globalAlpha = k0 * (0.95 - d * 0.5); x.fillStyle = d < 0.55 ? "#7c0a12" : "#570810"; x.fillRect(i | 0, j | 0, 2, 2); } }
      x.fillStyle = "#c3060c";
    }
    x.rotate(t * 0.02);
    for (let i = 0; i < 76; i++) {
      const a = (i / 76) * 6.283 + r(i) * 0.05, l = S * (0.62 + 0.75 * r(i, 2) ** 2), n = r(i, 3) > 0.6 ? 2 : 1;
      x.globalAlpha = k0 * (0.45 + 0.55 * r(i, 4));
      for (let q = 0; q < n; q++) { x.beginPath(); x.moveTo(Math.cos(a + q * 0.018) * S * 0.36, Math.sin(a + q * 0.018) * S * 0.36); x.lineTo(Math.cos(a) * l, Math.sin(a) * l); x.stroke(); }
    }
    x.globalAlpha = k0;
    x.rotate(-t * 0.05);
    for (const [k, d, w] of [[0.2, 0, 2], [0.235, 3, 1], [0.33, 0, 1], [0.36, 2, 3], [0.47, 5, 1], [0.58, 7, 1]]) {
      x.setLineDash(d ? [d, d * 0.7] : []);
      x.lineWidth = w;
      x.beginPath();
      x.arc(0, 0, S * k, 0, 6.284);
      x.stroke();
    }
    x.setLineDash([]);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.283, p = (k, o = 0) => [Math.cos(a + o) * S * k, Math.sin(a + o) * S * k];
      x.beginPath(); x.moveTo(...p(0.33, -0.07)); x.lineTo(...p(0.445)); x.lineTo(...p(0.33, 0.07)); i % 2 ? x.fill() : x.stroke();
    }
    if (disc) return x.restore();
    x.rotate(t * 0.03);
    // the heel in the middle of it
    const u = S * 0.155;
    x.beginPath();
    x.moveTo(-0.9 * u, -0.55 * u); x.bezierCurveTo(-0.5 * u, -0.6 * u, -0.1 * u, 0.25 * u, 0.95 * u, 0.5 * u); x.lineTo(0.95 * u, 0.62 * u); x.lineTo(0.3 * u, 0.6 * u); x.bezierCurveTo(-0.1 * u, 0.5 * u, -0.4 * u, 0.1 * u, -0.62 * u, 0.02 * u); x.lineTo(-0.74 * u, 0.72 * u); x.lineTo(-0.84 * u, 0.72 * u); x.closePath(); x.fill();
    x.restore();
  },
  // eats holes in what is already drawn
  rot(x, w, h, k) {
    if (!this.nz || this.nz.width !== 256) {
      const n = (this.nz = document.createElement("canvas")); n.width = n.height = 256;
      const q = n.getContext("2d"), d = q.createImageData(256, 256);
      for (let i = 0; i < 65536; i++) { const b = ((i >> 8 >> 1) * 7 + ((i & 255) >> 2) * 13) % 29 < 5; d.data[i * 4 + 3] = Math.random() < (b ? 0.55 : 0.24) ? 255 : 0; }
      q.putImageData(d, 0, 0);
    }
    x.save(); x.globalCompositeOperation = "destination-out"; x.globalAlpha = k;
    const ox = this.r(256) | 0, oy = this.r(256) | 0;
    for (let j = -oy; j < h; j += 256) for (let i = -ox; i < w; i += 256) x.drawImage(this.nz, i, j);
    x.restore();
  },
  // the red data. 14 times a second is plenty for something broken
  tick(raw) {
    const u = UI.cur, menu_ = state === "menu", F = menu_ && this.face(), G_ = menu_ && this.GIRL[u], dim = this.dim(u), over = !menu_, on = u && !/^(hud|touch|picker|)$/.test(u) && state !== "load";
    this.c.style.display = on && over ? "" : "none";
    if (!on || !RG) return;
    this.t += raw;
    this.mx += ((this.tx || 0) - this.mx) * Math.min(1, raw * 4);
    this.my += ((this.ty || 0) - this.my) * Math.min(1, raw * 4);
    this.k = (this.k || 0) + raw;
    if (this.k < 1 / 14 && this.u === u) return;
    if (this.u !== u || this.exG !== RG.k) (this.exT = 0), (this.exN = 0);
    this.k = 0; this.u = u;
    const cl = Math.max(1, Math.round(innerHeight / 360)), w = Math.ceil(innerWidth / cl), h = Math.ceil(innerHeight / cl), x = this.x, c = this.c, r = this.r, t = this.t;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; this.L.length = 0; if (this.bt) this.bt.dispose(); }
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, w, h);
    if (!over) { x.fillStyle = "#000"; x.fillRect(0, 0, w, h); }
    // the data, in columns
    const lh = 8, nr = Math.ceil(h / lh);
    if (!this.L.length) this.L = Array.from({ length: 4 }, () => Array.from({ length: nr }, (_, i) => (Math.sin(i * 0.35 + r(2)) > -0.35 ? this.line() : "")));
    for (let i = 0; i < 7; i++) { const q = this.L[r(4) | 0]; q[r(nr) | 0] = r() < 0.2 ? "" : this.line(); }
    if (r() < 0.12) { const q = this.L[r(4) | 0]; q.unshift(q.pop()); }
    x.font = "8px T5, monospace"; x.textBaseline = "top"; x.fillStyle = "#ff1016";
    const X0 = [4, w * 0.13, w - 4, w * 0.86], n0 = Math.floor((w * 0.06 - 6) / 4.6), ka = dim ? 0.3 : over ? 0.35 : G_ ? 0.32 : 0.62, mx = this.mx || 0, my = this.my || 0;
    this.L.forEach((q, i) => { if (((dim || over || G_) && i % 2) || (u === "gal" && i < 2) || u === "classes" || (F && (i === 1 || i === 3)) || (u === "mine" && i < 2)) return; x.textAlign = i > 1 ? "right" : "left"; q.forEach((s, j) => { if (!s) return; x.globalAlpha = ka * (0.6 + 0.4 * Math.abs(Math.sin(j * 1.7 + i))); x.fillText(s.slice(0, i === 0 && F ? n0 : i % 2 ? 14 : 16), X0[i] - mx * 3, j * lh - my * 2); }); });
    x.globalAlpha = 1;
    // nothing behind words you have to read
    if (!this.bx || (this.bn = (this.bn || 0) + 1) % 5 === 0 || this.bu !== u) { this.bu = u; this.bx = [...document.querySelectorAll(".scr.on .ls, .scr.on .hd2 > *, .scr.on .ttl, #cpn, #gst, #gpn, #gsh p, #gsh h2, #gds, .scr.on .bk, .scr.on p, #ob, #kbl, #mbr, #mac, #mwh, #mgr, .sg-box, #hls")].filter((e) => e.offsetParent && e.closest(".scr.on")).map((e) => e.getBoundingClientRect()); }
    x.fillStyle = "#000"; x.globalCompositeOperation = over ? "destination-out" : "source-over";
    for (const b of this.bx) x.fillRect(b.left / cl - 6, b.top / cl - 3, b.width / cl + 12, b.height / cl + 6);
    x.globalCompositeOperation = "source-over";
    if (over) return this.rot(x, w, h, 0.9);
    this.rot(x, w, h, 0.55);
    const S = h * (F ? 0.98 : 0.8);
    let hx = 0.5, hy = 0.5;
    if (F) [hx, hy] = [F[0], F[1] - 0.18]; else if (G_) { [hx, hy] = G_; if (u === "classes" || u === "mine") hx = this.mid || 0.5; if (u === "gal") { const b = $("g3d").getBoundingClientRect(); hx = (b.left + b.width / 2) / innerWidth; hy = (b.top + b.height / 2) / innerHeight; } }
    if (!dim) this.halo(x, hx * w + mx * 9, hy * h + my * 6, u === "gal" ? S * 0.72 : S, t, G_ ? 0.42 : 0.7, !!G_);
    this.rot(x, w, h, G_ ? 0.35 : 0.9);
    // cold sparks, the only thing here that is not red
    for (let i = 0; i < 46; i++) { const s = this.sp[i]; if (!s || r() < 0.05) this.sp[i] = [r(w) | 0, r(h) | 0, ["#1d5cff", "#28c4ff", "#b9e9ff", "#0b2f9c"][r(4) | 0]]; else { x.fillStyle = s[2]; if (r() < (dim ? 0.3 : 0.8)) x.fillRect(s[0], s[1], r() < 0.3 ? 2 : 1, 1); } }
    this.dirty = 1;
  },
  // ---- pictures of guns and girls in big pixels, made once and kept
  P: new Map(),
  px(url, w, h, line = 1) {
    const id = url + w;
    let q = this.P.get(id);
    if (!q) {
      if (this.P.size > 400) this.P.clear();
      this.P.set(id, (q = new Promise((ok) => {
        const im = new Image();
        im.onerror = () => ok(url);
        im.onload = () => {
          try {
            const c = cvs(w, h, (x) => {
              const k = Math.min((w - 4) / im.width, (h - 4) / im.height), W_ = line ? im.width * k : w, H_ = line ? im.height * k : h;
              x.imageSmoothingQuality = "high";
              x.drawImage(im, (w - W_) / 2, (h - H_) / 2, W_, H_);
              const d = x.getImageData(0, 0, w, h), p = d.data, A = new Uint8Array(w * h);
              for (let i = 0; i < A.length; i++) A[i] = p[i * 4 + 3] > 96 ? 1 : 0;
              for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
                const n = j * w + i, o = n * 4, at = (a, b) => a >= 0 && b >= 0 && a < w && b < h && A[b * w + a];
                if (!A[n]) { p[o + 3] = 0; if (line && (at(i - 1, j) || at(i, j - 1) || at(i + 1, j) || at(i, j + 1))) { const up = at(i, j + 1) || at(i - 1, j); p[o] = up ? 208 : 122; p[o + 1] = up ? 10 : 6; p[o + 2] = up ? 16 : 12; p[o + 3] = 255; } continue; }
                const l = (p[o] + p[o + 1] + p[o + 2]) / 3, b = [0, 0.75, 0.5, 0.25][(i & 1) + (j & 1) * 2], up = line && !at(i, j - 1) ? 46 : 0;
                for (let q = 0; q < 3; q++) { let v = l + (p[o + q] - l) * 1.25; v = 255 * Math.pow(Math.max(0, Math.min(1, v / 255)), 0.86) + 8 + up; p[o + q] = Math.min(255, Math.floor(v / 21 + b * 0.8) * 21); }
                p[o + 3] = 255;
              }
              x.putImageData(d, 0, 0);
            });
            ok(c.toDataURL());
          } catch { ok(url); }
        };
        im.src = url;
      })));
    }
    return q;
  },
  // puts a pixel picture on an element that already has the plain one
  put(e, url, w, h, line) { if (!this.on || !url) return; e._px = url; this.px(url, w, h, line).then((u) => { if (e._px === url) { e.style.backgroundImage = `url("${u}")`; e.style.imageRendering = "pixelated"; } }); },
};
if (SIG.on) SIG.init();
