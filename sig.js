// sig.js: every menu as a broken transmission. Black, red data that will not hold still, a halo, and her face in blocks of bone
"use strict";
const SIG = {
  on: /look=signal/.test(location.search),
  t: 0,
  face: null,
  // where her face hangs on each screen: middle, top and height, as parts of the screen. No entry: only data and halo
  AT: { menu: [0.7, -0.06, 1.3], dif: [0.76, -0.02, 1.2], online: [0.84, 0.02, 1.1], picker: 0, opts: 0, keysp: 0, pause: [0.72, -0.04, 1.24], over: [0.74, 0, 1.16], deal: 0, live: [0.74, 0, 1.16] },
  GIRL: { classes: [0.27, 0.3], gal: 0, mine: [0.5, 0.26] },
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
  },
  // a line of her file: names, guns, numbers. Some of it rots
  line() {
    const r = this.r, W = this.W_ || (this.W_ = [...GIRLS.filter((g) => !g.m).map((g) => g.n), ...Object.values(GUNS).map((g) => g.n), ...Object.values(BLADES).map((g) => g.n), "BLOOD", "HEEL", "NO SIGNAL", "SHE SEES", "DEVIL", "DEAL"].filter(Boolean).map((s) => String(s).toUpperCase())),
      hex = (n) => Array.from({ length: n }, () => "0123456789ABCDEF"[(r(16)) | 0]).join(""),
      k = r();
    let s = k < 0.3 ? hex(4) + " " + hex(6 + r(10)) : k < 0.55 ? W[(r(W.length)) | 0] : k < 0.75 ? (r(99) | 0) + "." + (r(9999) | 0) + "  " + hex(3) : k < 0.9 ? hex(2) + ":" + hex(2) + ":" + hex(2) + " " + "#".repeat(r(9)) : "";
    return s.replace(/./g, (c) => (r() < 0.07 ? "#%&/=_"[r(6) | 0] : c));
  },
  hide(f, bare) {
    // only she and what she holds, on nothing
    const keep = new Set((bare ? [RG.root] : [RG.root, RG.tm, RG.sw, RG.sw2, ...(RG.gun || []), ...(RG.hn || []).map((h) => h.m)]).filter(Boolean)),
      off = [];
    for (const o of SC.children) if (!keep.has(o) && o.visible && !o.isLight) (o.visible = false), off.push(o);
    const bg = SC.background;
    SC.background = null;
    try { f(); } finally { for (const o of off) o.visible = true; SC.background = bg; }
  },
  grab(cols, rows, cam, bare) {
    const R_ = R, n = cols + "x" + rows;
    if (this.rn !== n) {
      this.rt && this.rt.dispose();
      this.rt = new T3.WebGLRenderTarget(cols, rows, { minFilter: T3.NearestFilter, magFilter: T3.NearestFilter });
      this.b = new Uint8Array(cols * rows * 4);
      this.rn = n;
    }
    const cc = R_.getClearColor(new T3.Color()), ca = R_.getClearAlpha();
    this.hide(() => {
      R_.setRenderTarget(this.rt);
      R_.setClearColor(0, 0);
      R_.clear();
      R_.render(SC, cam);
      R_.readRenderTargetPixels(this.rt, 0, 0, cols, rows, this.b);
      R_.setRenderTarget(null);
      R_.setClearColor(cc, ca);
    }, bare);
    return this.b;
  },
  halo(x, X, Y, S, t, k0 = 1) {
    const r = (i, k = 1) => { const s = Math.sin(i * 91.7 + k * 13.3) * 43758.5; return s - Math.floor(s); };
    x.save();
    x.translate(X, Y);
    x.strokeStyle = "#c3060c";
    x.fillStyle = "#c3060c";
    x.lineWidth = 1;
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
  tick(raw) {
    const u = UI.cur, F = u === 'menu' && innerWidth > innerHeight * 1.95 && innerHeight < 520 ? [0.9, -0.06, 1.3] : this.AT[u], G_ = this.GIRL[u], on = u && u !== "hud" && u !== "touch" && (F !== undefined || G_ !== undefined);
    this.c.style.display = on ? "" : "none";
    if (!on || !RG) return;
    this.t += raw;
    this.k = (this.k || 0) + raw;
    if (this.k < 1 / 14 && this.u === u) return;
    this.k = 0; this.u = u;
    const w = Math.ceil(innerWidth / 2), h = Math.ceil(innerHeight / 2), x = this.x, c = this.c, r = this.r, t = this.t;
    if (c.width !== w || c.height !== h) (c.width = w), (c.height = h), (this.L.length = 0);
    c.classList.toggle("over", F === undefined);
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, w, h);
    // the data, in columns
    const lh = 8, nr = Math.ceil(h / lh);
    if (!this.L.length) this.L = Array.from({ length: 4 }, () => Array.from({ length: nr }, (_, i) => (Math.sin(i * 0.35 + r(2)) > -0.35 ? this.line() : "")));
    for (let i = 0; i < 7; i++) { const q = this.L[r(4) | 0]; q[r(nr) | 0] = r() < 0.2 ? "" : this.line(); }
    if (r() < 0.12) { const q = this.L[r(4) | 0]; q.unshift(q.pop()); }
    x.font = "9px Vt, monospace"; x.textBaseline = "top"; x.fillStyle = "#ff1016";
    const X0 = [4, w * 0.13, w - 4, w * 0.885];
    this.L.forEach((q, i) => { x.textAlign = i > 1 ? "right" : "left"; q.forEach((s, j) => { if (!s) return; x.globalAlpha = 0.6 + 0.4 * Math.abs(Math.sin(j * 1.7 + i)); x.fillText(s.slice(0, i % 2 ? 14 : 16), X0[i], j * lh); }); });
    x.globalAlpha = 1;
    // nothing behind words you have to read
    x.globalCompositeOperation = "destination-out";
    for (const e of document.querySelectorAll(".scr.on .ls, .scr.on .hd2, .scr.on .ttl, .scr.on .pnl, #gst, .scr.on .bk, .scr.on p, .scr.on .sr, .scr.on .kb, .scr.on .co")) { if (!e.offsetParent) continue; const b = e.getBoundingClientRect(); x.fillRect(b.left / 2 - 8, b.top / 2 - 5, b.width / 2 + 16, b.height / 2 + 10); }
    x.globalCompositeOperation = "source-over";
    this.rot(x, w, h, 0.55);
    const A_ = F || G_ || 0, S = h * (F ? 0.62 : 0.5), HX = A_ ? A_[0] * w : w * 0.5, HY = F ? h * (F[1] + F[2] * 0.17) : A_ ? h * A_[1] : h * 0.55;
    x.save(); x.globalAlpha = A_ ? 1 : 0.16; this.halo(x, HX, HY, A_ ? S : h * 0.8, t, A_ ? 1 : 0.3); x.restore();
    this.rot(x, w, h, 0.9);
    const q = V3();
    RG.root.updateMatrixWorld(true);
    if (F) {
      const cs = 3, rows = Math.floor((h * F[2]) / cs), cols = Math.floor(rows * 0.86), cam = this.cam || (this.cam = new T3.PerspectiveCamera(24, 1, 0.05, 30)), hd = q.copy(RG.p[B.head]).applyMatrix4(RG.root.matrixWorld), a = -0.42 + Math.sin(t * 0.35) * 0.1, d = 0.94;
      const o = V3(Math.sin(a) * d, -0.3 + Math.sin(t * 0.5) * 0.03, Math.cos(a) * d).applyQuaternion(RG.root.quaternion);
      cam.aspect = cols / rows; cam.position.copy(hd).add(o); cam.lookAt(hd.x, hd.y - 0.005, hd.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const b = this.grab(cols, rows, cam, 1), x0 = Math.round(F[0] * w - (cols * cs) / 2), y0 = Math.round(F[1] * h), gl = r() < 0.06 ? r(rows) | 0 : -99;
      let hi = 1; for (let i = 0; i < b.length; i += 28) hi = Math.max(hi, (b[i] + b[i + 1] + b[i + 2]) / 3);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const p = ((rows - 1 - j) * cols + i) * 4;
        if (b[p + 3] < 100) continue;
        const l = (b[p] + b[p + 1] + b[p + 2]) / 3 / hi, red = b[p] > b[p + 1] * 1.9 && b[p] > 50, n = r(), sx = x0 + i * cs + (j > gl && j < gl + 9 ? 9 : 0), sy = y0 + j * cs, low = Math.max(0, (j / rows - 0.74) * 3.6);
        x.fillStyle = "#000"; x.fillRect(sx, sy, cs, cs);
        if (n < low) continue;
        if (red || l < 0.5) { if (n < 0.25 + l * 1.1 + (red ? 0.4 : 0) && (l > 0.13 || red)) { x.fillStyle = n < 0.5 ? "#8e0710" : "#5a040a"; x.fillRect(sx, sy, 2, 2); } }
        else if (n < 0.07 + (0.72 - l) * 0.9) { x.fillStyle = "#a50a12"; x.fillRect(sx, sy, cs, 2); }
        else { const v = 0.72 + 0.28 * l; x.fillStyle = `rgb(${238 * v | 0},${216 * v | 0},${208 * v | 0})`; x.fillRect(sx, sy, 2, 2); if (n > 0.6) { x.fillStyle = "#8d6f6d"; x.fillRect(sx + 2, sy, 1, 2); } }
      }
    } else if (G_ !== undefined && u !== "gal") {
      // she stands in front of it all: cut her shape out
      const cols = Math.ceil(w / 2), rows = Math.ceil(h / 2), b = this.grab(cols, rows, CAM);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (b[((rows - 1 - j) * cols + i) * 4 + 3] > 60) x.clearRect(i * 2, j * 2, 2, 2);
    }
    // cold sparks, the only thing here that is not red
    for (let i = 0; i < 46; i++) { const s = this.sp[i]; if (!s || r() < 0.05) this.sp[i] = [r(w) | 0, r(h) | 0, ["#1d5cff", "#28c4ff", "#b9e9ff", "#0b2f9c"][r(4) | 0]]; else { x.fillStyle = s[2]; if (r() < 0.8) x.fillRect(s[0], s[1], r() < 0.3 ? 2 : 1, 1); } }
  },
};
if (SIG.on) SIG.init();
