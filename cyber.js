// cyber.js: the name, built out of the same blocks as the girl on the menu
"use strict";
{
  // the wear on the headings
  document.body.insertAdjacentHTML(
    "beforeend",
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="worn" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".05 .11" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".34 .42" numOctaves="3" seed="9" result="g"/><feColorMatrix in="g" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -8 0 0 0 5.5" result="h"/><feComposite in="d" in2="h" operator="in"/></filter></svg>',
  );
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches,
    L = [],
    hash = (x, y) => {
      const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return s - Math.floor(s);
    },
    cv = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  // the name in blocks, like her on the menu: her signature in bone, dark red round it, and a bright rim
  const FS_ = 61, PAD = 5, S_ = 6, PEN = 1.5;
  let GRID = null;
  function grid() {
    if (GRID) return GRID;
    const t = "Red Bottoms", c = cv(8, 8), x = c.getContext("2d", { willReadFrequently: true }), f = `${FS_ * S_}px Sign, cursive`;
    x.font = f;
    const m = x.measureText(t), W = Math.ceil((m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / S_) + PAD * 2, A = Math.ceil(m.actualBoundingBoxAscent / S_), H = A + Math.ceil(Math.max(0, m.actualBoundingBoxDescent) / S_) + PAD * 2;
    c.width = W * S_;
    c.height = H * S_;
    x.font = f;
    x.fillStyle = "#fff";
    x.fillText(t, PAD * S_ + m.actualBoundingBoxLeft, (PAD + A) * S_);
    x.strokeStyle = "#fff";
    x.lineJoin = "round";
    x.lineWidth = PEN * S_;
    x.strokeText(t, PAD * S_ + m.actualBoundingBoxLeft, (PAD + A) * S_);
    const read = () => {
      const d = x.getImageData(0, 0, c.width, c.height).data, g = new Float32Array(W * H);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        let s = 0;
        for (let b = 0; b < S_; b++) for (let a = 0; a < S_; a++) s += d[((j * S_ + b) * c.width + i * S_ + a) * 4 + 3];
        g[j * W + i] = s / 255 / S_ / S_;
      }
      return g;
    };
    const L = read(), at = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? 0 : L[j * W + i]), K = new Uint8Array(W * H);
    // 1 letter, 3 the dark round it, 5 rim, 6 dust
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      if (at(i, j) > 0.42) { K[j * W + i] = 1; continue; }
      let h = 0;
      for (let b = -2; b < 3 && !h; b++) for (let a = -2; a < 3; a++) if (Math.hypot(a, b) < 2.3 && at(i + a, j + b) > 0.42) { h = 3; break; }
      K[j * W + i] = h;
    }
    const is = (i, j) => i >= 0 && j >= 0 && i < W && j < H && K[j * W + i] && K[j * W + i] < 6;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const q = j * W + i;
      if (K[q] === 3) { if (!is(i - 1, j) || !is(i + 1, j) || !is(i, j - 1)) K[q] = 5; }
      else if (!K[q] && hash(i, j) > 0.975) for (let b = -3; b < 4; b++) for (let a = -3; a < 4; a++) if (is(i + a, j + b)) K[q] = 6;
    }
    return (GRID = { W, H, K });
  }
  // what colour a block has now. s changes, and with it the ones that are never quite still
  function block(k, i, j, s) {
    const n = hash(i + s * 0.37, j), v = hash(i * 1.31 + 7, j * 0.77), K = GRID.K, W = GRID.W;
    if (k === 1) {
      const dn = K[(j + 1) * W + i] !== 1;
      if (n < 0.04 + (dn ? 0.2 : 0)) return v < 0.5 ? "#a80a12" : "#6b0510";
      return v > 0.8 ? "#cdb4ae" : v > 0.45 ? "#eed8d0" : "#f6e2dc";
    }
    if (k === 5) return n < 0.13 ? "#ffb8a8" : n < 0.66 ? "#ff1a21" : n < 0.84 ? "#c00a10" : "";
    if (k === 3) return n < 0.12 ? "#b8090f" : n < 0.32 ? "#800508" : n < 0.52 ? "#4d0408" : "";
    return n < 0.7 ? "#c00a10" : "";
  }
  const put = (x, C, i, j, f) => { const s = C < 3 ? C - 0.4 : Math.round(C * 0.72); x.fillStyle = "#000"; x.fillRect(i * C, j * C, C, C); if (f) (x.fillStyle = f), x.fillRect(i * C, j * C, s, s); };
  // the same picture for anything else that carries the name: the shoebox, a wall
  window.LOGO = (C) => { const g = grid(), c = cv(g.W * C, g.H * C), x = c.getContext("2d"); for (let j = 0; j < g.H; j++) for (let i = 0; i < g.W; i++) { const k = g.K[j * g.W + i]; if (k) put(x, C, i, j, block(k, i, j, 0)); } return c; };
  function build(o) {
    const g = grid(), dpr = Math.min(3, devicePixelRatio || 1), w = innerWidth, h = innerHeight, to = (w < h ? w * 0.93 : Math.min(w * 0.51, h * 0.92)) * dpr, C = Math.max(2, Math.floor(to / (g.W - PAD * 2) + 0.12)), z = Math.min(1, (to * 1.06) / (C * (g.W - PAD * 2))) / dpr;
    o.im = window.LOGO(C);
    Object.assign(o, { C, w: g.W * C, h: g.H * C, t0: performance.now() });
    o.c.width = o.w;
    o.c.height = o.h;
    o.c.style.cssText = `width:${o.w * z}px;height:${o.h * z}px;left:${-PAD * C * z}px;top:${-PAD * C * z}px;image-rendering:${z * dpr < 1 ? "auto" : "pixelated"}`;
    o.e.style.width = (o.w - PAD * 2 * C) * z + "px";
    o.e.style.height = (o.h - PAD * 2 * C) * z + "px";
  }
  function draw(o, now) {
    const x = o.c.getContext("2d"), { w, h, C, im } = o, g = GRID, s = now / 1000, u = RM ? 1 : Math.min(1, (now - o.t0) / 1300), f = Math.floor(s * 12);
    if (!RM) {
      const y = im.getContext("2d");
      for (let n = 0; n < g.K.length / 40; n++) { const q = (Math.random() * g.K.length) | 0, k = g.K[q]; if (k) put(y, C, q % g.W, (q / g.W) | 0, block(k, q % g.W, (q / g.W) | 0, f % 97)); }
    }
    x.clearRect(0, 0, w, h);
    if (u < 1) {
      // she comes in block by block, from the left
      for (let j = 0; j < g.H; j++) for (let i = 0; i < g.W; i++) if (g.K[j * g.W + i] && hash(i + 3, j) < u * 1.9 - (i / g.W) * 0.9) x.drawImage(im, i * C, j * C, C, C, i * C, j * C, C, C);
      return;
    }
    x.drawImage(im, 0, 0);
    if (!RM && hash(f, 2) > 0.93) { const n = (3 + Math.floor(hash(f, 4) * 8)) * C, y = Math.floor(hash(f, 1) * g.H) * C, d = Math.round((hash(f, 3) - 0.5) * 12) * C; x.clearRect(0, y, w, n); x.drawImage(im, 0, y, w, n, d, y, w, n); }
  }
  let last = 0;
  function tick(t) {
    requestAnimationFrame(tick);
    if (t - last < 70) return;
    last = t;
    for (const o of L) {
      if (!o.e.isConnected || !o.e.offsetParent) {
        o.off = 1;
        continue;
      }
      const k = innerWidth + "x" + innerHeight + o.e.dataset.t + Math.min(3, devicePixelRatio || 1);
      if (o.key !== k) (build(o), (o.key = k));
      else if (RM && o.done) continue;
      draw(o, performance.now());
      o.done = 1;
    }
  }
  const go = () => {
    for (const e of document.querySelectorAll(".ttl")) {
      e.dataset.t = e.textContent;
      const c = document.createElement("canvas");
      c.setAttribute("aria-hidden", "true");
      e.append(c);
      L.push({ e, c });
    }
    requestAnimationFrame(tick);
  };
  const rdy = () => document.fonts.load("40px Sign", "Red Bottoms").then(go, go);
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", () => setTimeout(rdy)) : rdy();
}
