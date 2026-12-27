// boxes.js: the shoebox. Kills fill it, it holds one skin you cannot get any other way, and that skin goes on one weapon of your choice, for good.
// Everything lives in this browser: {n boxes, p kills so far, loose {skin: how many}, on {weapon: [skins]}}
"use strict";
const BOXS = SKINS.filter((s) => s.g === "box");
FAMS.push(["box", "Shoebox"]);
SCR.push("box");
STAGE.push("box");
const BOX = {
  NEED: 75,
  GUN: 4.7, // seconds until the shoe is a gun
  d: (() => {
    const s = SAVE.get("box", null), o = { n: 1, p: 0, loose: {}, on: {} };
    if (!s || typeof s !== "object") return o;
    o.n = clamp(s.n | 0, 0, 999);
    o.p = clamp(s.p | 0, 0, 74);
    for (const q of BOXS) if (s.loose && s.loose[q.id] > 0) o.loose[q.id] = s.loose[q.id] | 0;
    for (const k in s.on || {}) if ((GUNS[k] || BLADES[k]) && Array.isArray(s.on[k])) o.on[k] = s.on[k].filter((i) => BOXS.some((q) => q.id === i));
    return o;
  })(),
  st: "idle", skin: "", gun: "", t: 0, seen: 0,
  save() { SAVE.set("box", this.d); this.label(); },
  is: (id) => BOXS.some((q) => q.id === id),
  has(k, id) { return !this.is(id) || (this.d.on[k] || []).includes(id); },
  label() { if ($("go7")) $("go7").textContent = "Shoebox" + (this.d.n ? " (" + this.d.n + ")" : ""); },
  // called 60 times a second in a fight
  count() {
    const k = stats.kills;
    if (k <= this.seen || RD.mode === "train") return void (this.seen = k);
    this.d.p += (k - this.seen) * (RD.mode === "brawl" ? 3 : RD.mode === "duel" ? 6 : 1);
    this.seen = k;
    if (this.d.p >= this.NEED) {
      this.d.p %= this.NEED;
      this.d.n++;
      HD.feed("You earned a shoebox");
      AU.play("bell", 0.7, 1.3);
    }
    this.save();
  },
  roll() {
    let r = Math.random() * BOXS.reduce((s, q) => s + q.w, 0);
    for (const q of BOXS) if ((r -= q.w) <= 0) return q.id;
    return BOXS[0].id;
  },
  RARE: (q) => (q.w > 15 ? "Common" : q.w > 5 ? "Rare" : "One in twenty"),
  open(skin, gun) {
    this.st = skin ? "pick" : "idle";
    this.skin = skin || "";
    this.gun = gun || "";
    this.t = 0;
    this.scene();
    this.reset();
    show(["box"]);
    this.draw();
  },
  back() {
    if (this.st === "pick" && !this.arm_) return (this.st = "shown"), this.draw();
    if (this.st === "shown") return (this.st = "idle"), this.reset(), this.draw();
    if (this.arm_) return (this.arm_ = 0), gallery(0, 1);
    toMenu();
  },
  tear() {
    if (this.d.n < 1 || this.st === "opening") return;
    this.skin = this.roll();
    this.d.n--;
    this.d.loose[this.skin] = (this.d.loose[this.skin] || 0) + 1;
    this.save();
    this.gun = CLS[CI].guns[0];
    this.st = "opening";
    this.t = 0;
    this.ev = 0;
    this.reset();
    this.wpn(this.gun, this.skin);
    if (this.sh) skinMat(this.sh[0], this.skin);
    this.draw();
  },
  put() {
    const k = this.gun, id = this.skin, L = this.d.loose;
    if (!k || !(L[id] > 0) || this.has(k, id)) return;
    if (--L[id] < 1) delete L[id];
    (this.d.on[k] || (this.d.on[k] = [])).push(id);
    this.save();
    setSkin(k, id);
    AU.play("finish", 0.6, 1.2);
    this.arm_ = 0;
    this.st = "done";
    this.draw();
  },
  draw() {
    const q = BOXS.find((s) => s.id === this.skin), D = this.d, B_ = [], nm = (k) => (GUNS[k] ? GUNS[k].n : BLADES[k].sn), add = (t, f) => { const b = el("button", "", t); b.onclick = f; B_.push(b); };
    const T = { idle: [D.n ? D.n + (D.n > 1 ? " boxes" : " box") : "No box yet", "Something in her size", "One skin in every box. It goes on one weapon, and it stays there."], opening: ["", "", ""] }[this.st] || [this.RARE(q), q.n, this.st === "done" ? "It is on your " + nm(this.gun).toLowerCase() + " now." : q.t + "."];
    [$("bxk").textContent, $("bxn").textContent, $("bxt").textContent] = T;
    $("bxp").textContent = this.st === "idle" ? "Next box: " + D.p + " of " + this.NEED + ". A kill counts 1, online 3, in a duel 6." : "";
    if (this.st === "idle") {
      if (D.n) add("Open it", () => this.tear());
      for (const s of BOXS) if (D.loose[s.id]) add("Use " + s.n + (D.loose[s.id] > 1 ? " (" + D.loose[s.id] + ")" : ""), () => this.choose(s.id));
    } else if (this.st === "shown") {
      add("Put it on a weapon", () => this.choose(this.skin));
      add("Keep it for later", () => this.back());
    } else if (this.st === "pick") {
      if (this.gun && !this.has(this.gun, this.skin)) add("Put it on: " + nm(this.gun), () => this.put());
    } else if (this.st === "done") {
      if (D.n) add("Open another", () => this.tear());
      add("Done", () => ((this.st = "idle"), this.reset(), this.draw()));
    }
    $("bxa").replaceChildren(...B_);
    const G_ = $("bxg"), top = G_.scrollTop;
    G_.classList.toggle("on", this.st === "pick");
    if (this.st === "pick") {
      G_.replaceChildren(...[...Object.keys(GUNS), ...Object.keys(BLADES)].map((k) => {
        const e = el("button", "sk1" + (k === this.gun ? " on" : "")), p = el("i", "skp"), own = this.has(k, this.skin);
        sheet(p, k, this.skin);
        e.append(p, el("b", "", own ? "On it already" : nm(k)));
        e.disabled = own;
        e.setAttribute("aria-pressed", k === this.gun);
        e.onclick = () => { this.gun = k; this.wpn(k, this.skin); AU.play("tick", 0.3, 1.3); this.draw(); };
        return e;
      }));
      G_.scrollTop = top;
    }
    if (!TOUCH && this.st !== "pick" && B_[0]) B_[0].focus({ preventScroll: true });
  },
  choose(id) {
    this.skin = id;
    this.st = "pick";
    if (!this.gun || this.has(this.gun, id)) this.gun = [...CLS[CI].guns, ...Object.keys(GUNS)].find((k) => !this.has(k, id)) || "";
    if (this.gun) this.wpn(this.gun, id);
    this.t = 9;
    this.draw();
  },
  // ---------------------------------------------------------------- the box itself
  scene() {
    if (this.sc) return this.sc;
    const S = (this.sc = new T3.Scene()), mat = (g) => { const m = ps2(null, { glow: g || 0.12 }); m.uniforms.uRim.value.setRGB(0.2, 0.03, 0.05); return m; };
    const tint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set(c, i * 4); g.setAttribute("acol", new T3.BufferAttribute(a, 4)); return g; };
    const M = mat(0.25), K = [0.075, 0.05, 0.06, 0.34], RD_ = [0.30, 0.0, 0.025, 0.1],
      bx = (G_, w, h, d, x, y, z, c) => { const m = new T3.Mesh(tint(new T3.BoxGeometry(w, h, d), c), M); m.position.set(x, y, z); m.frustumCulled = false; G_.add(m); return m; };
    const wl = new T3.Mesh(new T3.PlaneGeometry(9, 6), new T3.MeshBasicMaterial({ map: ctex(cvs(256, 170, (x) => { x.fillStyle = "#050103"; x.fillRect(0, 0, 256, 170); const g = x.createRadialGradient(128, 88, 4, 128, 88, 120); g.addColorStop(0, "#5a0510"); g.addColorStop(0.5, "#22030a"); g.addColorStop(1, "#05010300"); x.fillStyle = g; x.fillRect(0, 0, 256, 170); }), false) }));
    wl.position.set(0, 0.3, -2);
    S.add(wl);
    const B_ = (this.bx = new T3.Group()), w = 1, h = 0.36, d = 0.6, t = 0.025;
    bx(B_, w, t, d, 0, t / 2, 0, RD_);
    for (const s of [-1, 1]) {
      bx(B_, w, h, t, 0, h / 2, (s * d) / 2, K); bx(B_, w - 0.06, h - 0.02, 0.006, 0, h / 2, s * (d / 2 - 0.017), RD_);
      bx(B_, t, h, d, (s * w) / 2, h / 2, 0, K); bx(B_, 0.006, h - 0.02, d - 0.06, s * (w / 2 - 0.017), h / 2, 0, RD_);
    }
    const L = (this.lid = new T3.Group()), lw = w + 0.06, ld = d + 0.06;
    bx(L, lw, t, ld, 0, 0.05, 0, K);
    for (const s of [-1, 1]) { bx(L, lw, 0.1, t, 0, 0, (s * ld) / 2, K); bx(L, t, 0.1, ld, (s * lw) / 2, 0, 0, K); }
    // her name on the lid and on the front, drawn, not printed
    const nm = (W_) => { const c = cvs(1024, 344, () => {}), T = ctex(c, false), go = () => { const q = LOGO(5), x = c.getContext("2d"); x.clearRect(0, 0, 1024, 344); x.imageSmoothingEnabled = true; x.drawImage(q, 0, 0, 1024, (1024 * q.height) / q.width); T.needsUpdate = true; }; document.fonts.load("40px Sign", "Red Bottoms").then(go, go); const m = new T3.Mesh(new T3.PlaneGeometry(W_, W_ * 0.336), new T3.MeshBasicMaterial({ map: T, transparent: true, side: T3.DoubleSide })); m.frustumCulled = false; return m; };
    const a = nm(0.94); a.rotation.x = -Math.PI / 2; a.position.y = 0.066; L.add(a);
    const f = nm(0.8); f.position.set(0, 0.15, d / 2 + 0.016); B_.add(f);
    B_.add(L);
    // dark red tissue, crumpled
    this.tis = [-1, 1].map((s) => {
      const g = new T3.PlaneGeometry(0.94, 0.32, 14, 6), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.03 * Math.sin(x * 23 + y * 31 + s) + 0.022 * Math.sin(x * 51 - y * 17)); }
      g.computeVertexNormals(); g.translate(0, 0.16, 0);
      const m = new T3.Mesh(tint(g, [0.42, 0.02, 0.07, 0.1]), M);
      m.position.set(0, 0.21, s * 0.27); m.userData.s = s; m.frustumCulled = false; B_.add(m); return m;
    });
    S.add(B_);
    this.up = new T3.Group();
    S.add(this.up);
    // the shoe: the leather takes the skin that is in the box, the sole is always red
    try {
      const h = Holo.heel(), p = h.parts[0], V = p.V, T = p.tri, SV = h.parts[1].V, U = [[], []], K_ = this.K_ = 0.235, low = (x) => { let b = 9, y = 0; for (let i = 0; i < SV.length; i += 3) if (Math.abs(SV[i] - x) < b) (b = Math.abs(SV[i] - x)), (y = SV[i + 1]); return b < 0.08 ? y : -9; };
      const a = V3(), b = V3(), c = V3(), n = V3();
      for (let i = 0; i < T.length; i += 3) {
        const [A_, B1, C_] = [a, b, c].map((v, k) => v.fromArray(V, T[i + k] * 3)), y = (a.y + b.y + c.y) / 3, x = (a.x + b.x + c.x) / 3;
        n.copy(b).sub(a).cross(c.clone().sub(a)).normalize();
        U[y < 1.5 && Math.abs(n.y) > 0.45 && Math.abs(y - low(x) - 0.01) < 0.035 ? 1 : 0].push(...A_.toArray(), ...B1.toArray(), ...C_.toArray());
      }
      const bb = new T3.Box3().setFromArray(V), m = bb.getCenter(V3());
      this.sz = bb.getSize(V3()).multiplyScalar(K_);
      this.shoe = new T3.Group();
      this.shoe.rotation.order = "YXZ";
      this.sh = U.map((q, k) => {
        const g = new T3.BufferGeometry();
        g.setAttribute("position", new T3.BufferAttribute(new Float32Array(q), 3));
        g.translate(-m.x, -m.y, -m.z).scale(K_, K_, K_);
        g.computeVertexNormals();
        g.setAttribute("uv", new T3.BufferAttribute(new Float32Array((q.length / 3) * 2), 2));
        const o = new T3.Mesh(tint(g, k ? [0.62, 0.0, 0.03, 0.4] : [0.42, 0.38, 0.4, 0.72]), k ? mat(0.3) : mat(0.3));
        o.frustumCulled = false; this.shoe.add(o); return o;
      });
      S.add(this.shoe);
    } catch (e) { console.log("shoe", e.message); }
    return S;
  },
  reset() {
    this.lid.position.set(0, 0.36, 0); this.lid.rotation.set(0, 0, 0); this.lid.visible = true;
    if (this.g) (this.up.remove(this.g), (this.g = null));
  },
  wpn(k, id) {
    if (this.g) this.up.remove(this.g);
    this.g = null;
    const g = GUNS[k], b = BLADES[k], mk = g ? g.m || k : b.sw || "i_fist", ge = A.p2 && (A.p2[mk] || A.props.g[mk]);
    if (!ge) return;
    ge.computeBoundingBox();
    const c = ge.boundingBox.getCenter(V3()), sz = ge.boundingBox.getSize(V3()), m = prop(mk), t = new T3.Group();
    if (!g) isBl(m);
    skinMat(m, id);
    m.material.uniforms.uGlow.value = 0.32; m.material.uniforms.uRim.value.setRGB(0.24, 0.15, 0.17);
    m.position.copy(c).negate(); m.frustumCulled = false;
    t.add(m);
    if (!g && mk !== "i_fist") t.rotation.x = Math.PI / 2;
    this.g = new T3.Group(); this.g.add(t); this.g.scale.setScalar(1.02 / Math.max(sz.x, sz.y, sz.z)); this.up.add(this.g);
  },
  cam(dt) {
    this.t += dt;
    const S = this.st, t = S === "opening" ? this.t : S === "idle" ? 0 : 9, sm = (a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, T = G.time;
    // it shivers, the lid goes, the shoe is lifted out of the paper, stands up, shows itself once round, and is a gun
    const sh = S === "idle" && this.d.n ? Math.max(0, Math.sin(T * 1.3) - 0.93) * 0.5 : t < 0.7 ? t * 0.06 : 0, yaw = -0.42 + 0.06 * Math.sin(T * 0.6);
    this.bx.rotation.set(0, yaw, Math.sin(T * 47) * sh);
    this.bx.position.set(0, -0.42 - 0.34 * sm(2, 2.8), 0);
    const l = sm(0.7, 1.35);
    this.lid.position.set(-0.75 * l, 0.36 + 0.75 * Math.sin(l * 2) - 0.75 * l * l, -0.35 * l); this.lid.rotation.set(-0.5 * l, 0, 2.2 * l);
    for (const m of this.tis) m.rotation.x = m.userData.s * lerp(-1.35, 0.75, sm(0.85, 1.35));
    const gun = t > this.GUN;
    this.up.position.set(0, 0.16 + 0.015 * Math.sin(T * 1.7), 0);
    if (this.shoe) {
      // it lies on its side, the way shoes are packed. Nothing turns until all of it is over the edge
      const up = sm(1.25, 2), st = sm(1.95, 2.55), lie = 0.03 + this.sz.z / 2, over = 0.36 + this.sz.z / 2 + 0.05, stand = 0.36 + this.sz.y / 2 + 0.05;
      this.shoe.visible = t > 0.72 && !gun;
      this.shoe.position.set(0, lerp(-0.42 + lerp(lerp(lie, over, up), stand, sm(1.7, 2.15)), 0.17, sm(2.3, 2.9)), 0);
      this.shoe.rotation.set((Math.PI / 2) * (1 - st), yaw * (1 - st) + 0.5 * st + 6.28 * sm(2.5, 4.3) + 9 * sm(4.1, 4.75) ** 2, 0);
    }
    if (this.g) { this.g.visible = gun; this.g.rotation.set(0.12, Math.PI / 2 + 0.55 * Math.sin(T * 0.8), 0); }
    if (S === "opening") {
      for (const [a, k, v, q] of [[0.05, "charge", 0.4, 0.8], [0.72, "sheath", 0.9, 0.8], [1.3, "wave", 0.6, 1.2], [this.GUN, "finish", 0.8, 1]]) if (t >= a && this.ev < a) (this.ev = a), AU.play(k, v, q);
      if (t > this.GUN + 0.25) (this.st = "shown"), this.draw();
    }
    const W_ = innerWidth, H_ = innerHeight, pt = W_ < H_;
    CAM.position.set(0, 0.55, pt ? 4.4 : (this.z_ = lerp(this.z_ || 2.7, S === "pick" ? 4 : 2.7, 1 - Math.exp(-dt * 6)))); CAM.lookAt(0, -0.03, 0); CAM.fov = 34; CAM.aspect = W_ / H_;
    const X = pt ? 0 : S === "pick" ? -0.07 : 0.17, Y = pt ? (S === "pick" ? -0.27 : -0.12) : 0;
    this.x_ = lerp(this.x_ ?? X, X, 1 - Math.exp(-dt * 6));
    CAM.setViewOffset(W_, H_, -W_ * this.x_, -H_ * Y, W_, H_);
    CAM.updateMatrixWorld();
  },
};
{
  $("opts").insertAdjacentHTML("beforebegin", `<section id="box" class="scr"><div class="hd2"><button class="bk">Back</button><h2>Shoebox</h2></div><div id="bxl"><p id="bxk"></p><h2 id="bxn"></h2><p id="bxt"></p><nav class="ls" id="bxa"></nav><p id="bxp"></p></div><div id="bxg" aria-label="Weapons"></div></section>`);
  $("go6").insertAdjacentHTML("afterend", `<button id="go7"></button>`);
  $("go7").onclick = () => BOX.open();
  $("box").querySelector(".bk").onclick = () => BOX.back();
  // seen it before? A click goes straight to the skin
  $("box").addEventListener("pointerdown", () => { if (BOX.st === "opening" && BOX.t > 0.8) BOX.t = Math.max(BOX.t, BOX.GUN - 0.02), (BOX.ev = 2); });
  BOX.label();
  document.head.insertAdjacentHTML("beforeend", `<style>
#box{font-size:clamp(14px,min(1.12vw,1.95vh),34px)}#bxl{position:absolute;left:6.5vw;top:26vh;width:min(24em,40vw)}#bxl p{margin:0 0 .5em}#bxn{font-size:3.4em!important;line-height:1!important;margin:0 0 .25em}#bxa{margin:1em 0 1.4em}
#box:has(#bxg.on) #bxl{width:15em}#bxg{display:none;position:absolute;right:2vw;top:12vh;bottom:4vh;width:min(38em,40vw);overflow:auto;grid-template-columns:repeat(3,1fr);gap:.5em;align-content:start}#bxg.on{display:grid}
#bxg .sk1{display:block;background:#1c0305;border:0;padding:.4em;color:var(--bone);font:400 max(16px,1em)/1.1 T5,monospace;text-align:left}#bxg .skp{display:block;width:100%;aspect-ratio:2}#bxg b{font-weight:400}#bxg .sk1.on{box-shadow:inset 0 0 0 3px var(--rd)}#bxg .sk1:is(:hover,:focus):not(:disabled){box-shadow:inset 0 0 0 3px var(--bone)}#bxg .sk1:disabled{opacity:.4}
@media(min-aspect-ratio:1/1){.sig #menu .ls button{font-size:min(1.4em,3.9vh);padding:.12em .4em .16em}}
#gsk .sk1.lck .skp{filter:brightness(.4)}
@media(max-aspect-ratio:1/1){#bxl{left:6vw;right:6vw;width:auto;top:auto;bottom:4vh}#bxg{left:4vw;right:4vw;width:auto;top:42vh;bottom:23vh}}
</style>`);
  // a box skin nobody unlocked does not get worn
  let bad = 0;
  for (const k in SKW) if (!BOX.has(k, SKW[k])) delete SKW[k], (bad = 1);
  if (bad) SAVE.set("skins", SKW);
  const set0 = setSkin;
  setSkin = function (k, id) { if (BOX.has(k, id)) set0(k, id); };
  const wear0 = ARM.wearIt;
  ARM.wearIt = function (id, T) {
    if (!BOX.is(id)) return wear0.call(this, id, T);
    const L = T.filter((k) => BOX.has(k, id));
    if (L.length) return wear0.call(this, id, L);
    if (BOX.d.loose[id]) return (BOX.arm_ = 1), BOX.open(id, T[0]), BOX.choose(id);
    $("gdt").textContent = "This one only comes out of a shoebox.";
    AU.play("tick", 0.4, 0.7);
  };
  const skins0 = ARM.skins;
  ARM.skins = function (k) {
    skins0.call(this, k);
    if (this.fam === "box" && this.pg) for (const e of $("gsk").querySelectorAll(".sk1")) if (!BOX.has(k, e._s)) {
      const n = BOX.d.loose[e._s];
      e.classList.toggle("lck", !n);
      if (!e._bx) (e._bx = 1), (e.lastChild.textContent += n ? ", ready to use" : ", in a shoebox");
    }
  };
}
