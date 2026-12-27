// aim.js: how close aiming brings things, for every gun on its own, the scope you look through, and who still glows after Feedback
"use strict";
const ZOOM = {
  m: SAVE.get("zoomg", {}) || {},
  // what the camera sees while aiming: a share of the normal picture, or degrees through a scope
  R: (k) => (GUNS[k] && GUNS[k].scope ? [8, 34, 17] : [0.4, 0.92, 0.7]),
  of(k) {
    const [a, b, d] = this.R(k), v = +this.m[k];
    return v > 0 ? clamp(v, a, b) : d;
  },
  // the mouse slows down with the picture, so the same hand movement feels the same at every zoom
  sens() {
    if (P.zm <= 0.5) return 1;
    const k = P.gk, r = this.of(k) / this.R(k)[2];
    return GN.scope ? 0.36 * r * (opt.sscp || 1) : 0.72 * lerp(1, r, 0.8) * (opt.sads || 1);
  },
  times(k) {
    const n = GUNS[k].scope ? (opt.fov * 0.8) / this.of(k) : 1 / this.of(k);
    return n.toFixed(1) + "x";
  },
  // the wheel while aiming, kept for this gun
  turn(d) {
    const k = P.gk, [a, b] = this.R(k), v = clamp(this.of(k) * (d < 0 ? 0.92 : 1 / 0.92), a, b);
    this.m[k] = +v.toFixed(3);
    SAVE.set("zoomg", this.m);
    AU.play("tick", 0.3, d < 0 ? 1.5 : 1.2);
    this.show();
  },
  show() {
    let e = $("zmx");
    if (!e) {
      e = document.createElement("div");
      e.id = "zmx";
      e.style.cssText = "position:absolute;left:50%;top:50%;transform:translate(9vmin,7vmin);font:400 26px/1 var(--bl);color:#f3dfd0;text-shadow:0 0 6px #000,0 2px 0 #000;pointer-events:none;transition:opacity .25s;z-index:3";
      $("scp").parentNode.append(e);
    }
    e.textContent = this.times(P.gk);
    e.style.opacity = 1;
    clearTimeout(this.w);
    this.w = setTimeout(() => (e.style.opacity = 0), 900);
  },
};
// ---------------------------------------------------------------- the scope: black iron, four daggers, old letters
{
  const n = [], q = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r].map((v) => v.toFixed(2)).join(" "), D = Math.PI / 180;
  // the iron ring with thorns that grow inwards
  let th = "";
  for (let i = 0; i < 72; i++) {
    const a = i * 5 * D, big = i % 6 === 0;
    if (i % 18 === 0) continue;
    th += `M${q(a - (big ? 1.5 : 0.8) * D, 93)}L${q(a + 0.5 * D, big ? 84 : 89)}L${q(a + (big ? 1.5 : 0.8) * D, 93)}Z`;
  }
  n.push(`<circle r="99" fill="none" stroke="#0a0406" stroke-width="13"/><circle r="93.2" fill="none" stroke="#7c1019" stroke-width=".8"/><circle r="104.5" fill="none" stroke="#a4131f" stroke-width=".7"/><circle r="98.6" fill="none" stroke="#574a42" stroke-width=".5"/><path fill="#0a0406" stroke="#6b0d16" stroke-width=".35" d="${th}"/>`);
  // four daggers: pommel in the ring, blade towards the middle
  const dg = `<path fill="#0a0406" stroke="#8f7d6d" stroke-width=".45" d="M0 -96C3 -96 3.600 -91 1.500 -89.500L1.500 -80L8.500 -82.500C7 -79 7 -78 8 -75L2.600 -76.500L1.700 -40L0 -21L-1.700 -40L-2.600 -76.500L-8 -75C-7 -78 -7 -79 -8.500 -82.500L-1.500 -80L-1.500 -89.500C-3.600 -91 -3 -96 0 -96Z"/><path stroke="#c91a2a" stroke-width=".5" d="M0 -75V-27"/>`;
  for (const a of [0, 90, 180, 270]) n.push(`<g transform="rotate(${a})">${dg}</g>`);
  // how far it drops, in old numbers
  const R_ = ["i", "ii", "iii", "iv"];
  for (let i = 0; i < 4; i++) { const y = 9 + i * 8.5, w = 6.5 - i * 1.1; n.push(`<path stroke="#0a0406" stroke-width=".7" d="M${-w} ${y}H${w}"/><path stroke="#c91a2a" stroke-width=".25" d="M${-w} ${y}H${w}"/><text x="${w + 2}" y="${y + 1.8}" font-size="5.2" fill="#e9d6c4" stroke="#0a0406" stroke-width=".9" paint-order="stroke">${R_[i]}</text>`); }
  // the letters on the rim
  n.push(`<defs><path id="rmT" d="M${q(-62 * D, 96)}A96 96 0 0 1 ${q(62 * D, 96)}"/><path id="rmB" d="M${q(-118 * D, 101)}A101 101 0 0 0 ${q(118 * D, 101)}"/></defs><g font-size="9.5" fill="#d9c5b2" text-anchor="middle"><text><textPath href="#rmT" startOffset="22%">Say your</textPath></text><text><textPath href="#rmT" startOffset="78%">Prayers</textPath></text><text fill="#c91a2a"><textPath href="#rmB" startOffset="24%">Red</textPath></text><text fill="#c91a2a"><textPath href="#rmB" startOffset="76%">Bottoms</textPath></text></g>`);
  // a thin honest cross and a red point
  n.push(`<path fill="none" stroke="#0a0406" stroke-width=".5" d="M-21 0H-3M3 0H21M0 -21V-3M0 3V6"/><path fill="#ff2238" d="M0 -1.100L1.100 0L0 1.100L-1.100 0Z"/>`);
  const s = $("scp").querySelector("svg");
  s.innerHTML = n.join("");
  s.style.fontFamily = "var(--bl)";
}
// ---------------------------------------------------------------- Feedback: everybody it reaches rings on, seen through walls for a while
const RING_T = 5,
  RUNG = {
    L: new Map(),
    mat: null,
    mark(e) {
      if (!e.rig || !e.rig.mesh || e.dead) return;
      const o = this.L.get(e);
      if (o && o.m.parent) return void (o.t = RING_T);
      const s = e.rig.mat,
        m = new T3.Mesh(e.rig.mesh.geometry, new T3.ShaderMaterial({
          vertexShader: s.vertexShader,
          fragmentShader: "precision highp float;uniform float uK,uT;void main(){float l=.62+.38*step(.5,fract(gl_FragCoord.y*.14-uT*1.6));gl_FragColor=vec4(vec3(1.,.07,.12)*uK*l,1.);}",
          uniforms: { ...s.uniforms, uK: { value: 1 }, uT: G.uni.uT },
          defines: { ...s.defines },
          side: T3.DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: T3.AdditiveBlending,
        }));
      m.frustumCulled = false;
      m.renderOrder = 60;
      e.rig.mesh.add(m);
      this.L.set(e, { m, t: RING_T });
    },
    tick(dt) {
      for (const [e, o] of this.L) {
        o.t -= dt;
        if (o.t <= 0 || e.dead || e.gone || !EN.includes(e) || o.m.geometry !== e.rig.mesh.geometry) {
          o.m.removeFromParent();
          o.m.material.dispose();
          this.L.delete(e);
        } else o.m.material.uniforms.uK.value = 0.5 * Math.min(1, o.t * 1.2) * (0.78 + 0.22 * Math.sin(G.time * 9));
      }
    },
  };
{
  const base = fxTick;
  fxTick = function (dt) {
    base(dt);
    if (RUNG.L.size) RUNG.tick(dt);
  };
}
