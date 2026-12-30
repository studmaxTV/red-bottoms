// bokeh.js: a focus for the theater camera. What you look at stays sharp, the rest melts into soft discs. Load it after modes.js
// B: off, follow, hold. [ and ] pull the focus closer or further, - and = make the blur weaker or stronger
"use strict";
const BOKEH = {
  mode: 0, d: 6, k: 1, want: 6,
  NAMES: ["Focus off", "Focus follows", "Focus holds"],
  live() { return this.force || (THEATER.on && this.mode > 0); },
  // where it should be sharp: the one you follow, or whatever is in the middle of the picture
  aim(cam) {
    if (this.force || this.mode !== 1) return this.want;
    const g = THEATER.fol === null ? null : THEATER.G[THEATER.fol];
    if (g) return Math.max(0.5, cam.position.distanceTo(t1.copy(g.pos).setY(g.pos.y + 1.2)));
    const f = cam.getWorldDirection(new T3.Vector3());
    let b = Math.min(60, ray(cam.position, f, 60, 1).t);
    for (const e of THEATER.G) if (e && !e.off) {
      const v = e.pos.clone().setY(e.pos.y + 1.1).sub(cam.position), z = v.dot(f);
      if (z > 0.5 && z < b && v.addScaledVector(f, -z).length() < 0.7) b = z;
    }
    return b;
  },
  set(m) { this.mode = m; if (m === 2) this.want = this.d; this.bar(); },
  pull(k) { this.want = clamp(this.d * k, 0.6, 60); this.d = this.want; this.mode = 2; this.bar(); },
  bar() { const b = $("tho"); if (b) b.textContent = this.NAMES[this.mode]; },
  make(po) {
    const o = { minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, type: T3.HalfFloatType, depthBuffer: false };
    this.rt = new T3.WebGLRenderTarget(4, 4, o);
    // 40 taps on a sunflower. A tap only counts if its own blur reaches this far, so sharp edges do not bleed out. Bright spots weigh more: those are the discs
    this.m = new T3.ShaderMaterial({
      vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: `precision highp float;varying vec2 u;uniform sampler2D t,z;uniform float nr,fr,f,k;uniform vec2 r;
  float iw(vec2 q){float d=texture2D(z,q).r*2.-1.;return (fr+nr-d*(fr-nr))/(2.*nr*fr);}
  float coc(float w){return clamp((abs(w*f-1.)-.26)*k*.75,0.,1.);}
  void main(){float R=r.y*.013,w0=iw(u),c0=coc(w0);vec3 s=min(texture2D(t,u).rgb,6.);float n=1.;
   for(int i=1;i<41;i++){float q=sqrt(float(i)/40.),a=float(i)*2.39996;vec2 p=u+vec2(cos(a),sin(a))*q*R/r;float w=iw(p),c=coc(w);if(w<w0)c=min(c,c0);
    float g=smoothstep(q-.12,q+.12,c);vec3 v=min(texture2D(t,p).rgb,6.);g*=1.+2.5*smoothstep(.5,1.6,dot(v,vec3(.333)));s+=v*g;n+=g;}
   gl_FragColor=vec4(s/n,c0);}`,
      uniforms: { t: { value: null }, z: { value: null }, nr: { value: 0.06 }, fr: { value: 260 }, f: { value: 6 }, k: { value: 1 }, r: { value: new T3.Vector2() } },
      depthTest: false, depthWrite: false,
    });
    // ink lines fade where the picture is soft, or they would stay hard on top of the blur
    const s = po.fi.fragmentShader, a = "ink*.96)";
    if (s.includes(a)) {
      po.fi.uniforms.fo = { value: 0 };
      po.fi.fragmentShader = s.replace("uniform float nr,fr;", "uniform float nr,fr,fo;").replace(a, "ink*.96*(1.-fo*smoothstep(.04,.35,texture2D(t,q).a)))");
      po.fi.needsUpdate = true;
    }
  },
};
{
  const r0 = Post.prototype.render;
  Post.prototype.render = function (sc, cam) {
    if (!BOKEH.live() || sc !== SC) {
      if (this.fi.uniforms.fo) this.fi.uniforms.fo.value = 0;
      return r0.call(this, sc, cam);
    }
    if (!BOKEH.rt) BOKEH.make(this);
    const w = BOKEH.aim(cam), rt = BOKEH.rt, a = this.a, m = BOKEH.m.uniforms;
    BOKEH.d = BOKEH.force ? w : 1 / lerp(1 / BOKEH.d, 1 / w, 0.12);
    if (rt.width !== a.width || rt.height !== a.height) rt.setSize(a.width, a.height);
    // the last pass of the game's own look reads the blurred picture instead of the sharp one
    const p0 = this.pass;
    this.pass = function (mat, to) {
      if (mat === this.fi) {
        m.t.value = a.texture; m.z.value = a.depthTexture; m.nr.value = cam.near; m.fr.value = cam.far; m.f.value = BOKEH.d; m.k.value = BOKEH.k; m.r.value.set(a.width, a.height);
        p0.call(this, BOKEH.m, rt);
        this.fi.uniforms.t.value = rt.texture;
        if (this.fi.uniforms.fo) this.fi.uniforms.fo.value = 1;
      }
      p0.call(this, mat, to);
    };
    try { r0.call(this, sc, cam); } finally { delete this.pass; }
  };
  $("thf").insertAdjacentHTML("afterend", `<button id="tho" aria-label="Focus blur">Focus off</button>`);
  $("tho").onclick = (e) => { BOKEH.set((BOKEH.mode + 1) % 3); e.currentTarget.blur(); };
  const k0 = THEATER.key;
  THEATER.key = function (e) {
    if (this.on && e.type === "keydown" && !e.ctrlKey && !e.metaKey) {
      const f = { KeyB: () => e.repeat || BOKEH.set((BOKEH.mode + 1) % 3), BracketLeft: () => BOKEH.pull(0.94), BracketRight: () => BOKEH.pull(1.06), Minus: () => (BOKEH.k = Math.max(0.3, BOKEH.k - 0.1)), Equal: () => (BOKEH.k = Math.min(3, BOKEH.k + 0.1)) }[e.code];
      if (f) { e.stopImmediatePropagation(); e.preventDefault(); return void f(); }
    }
    return k0.call(this, e);
  };
  const p = document.querySelector("#thb p");
  if (p && !TOUCH) p.append(" B for focus, [ and ] to pull it");
}
