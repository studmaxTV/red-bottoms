// hairprint.js: pictures dyed into long hair. Drawn here with lines and shapes, no photo in it. A print goes round her head like a sleeve:
// across is the way round in metres (0.70, the middle is the back of her head, the sides of her head are left and right of it), down is her height from 1.70 to 0.80 m
"use strict";
CP.slots.push({ k: "hprint", n: "Hair print", t: "part", opts: [["none", "Nothing"], ["rifle", "Rifle"], ["lilies", "Red lily"], ["skull", "Rhinestone skull"], ["zebra", "Zebra"], ["crosses", "Crosses"], ["leopard", "Cheetah"], ["stars", "Red stars"], ["kisses", "Kisses"], ["heat", "Crosshair"]].map(([k, n]) => ({ k, n })) });
const HDYE = {
  W: 768, H: 1024, c: {}, s: {},
  // the same dice every time
  rnd: (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646,
  path(x, P) { x.beginPath(); P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); },
  star(x, a, b, r, t, n = 5, q = 0.42) { this.path(x, Array.from({ length: n * 2 }, (_, i) => { const w = t + (i * Math.PI) / n, k = i & 1 ? r * q : r; return [a + Math.sin(w) * k, b - Math.cos(w) * k]; })); x.fill(); },
  // one picture, on the back. y: how far down its middle sits (1024 is 0.90 m), k: how big
  one(x, y, k, f) { x.save(); x.translate(384, y); x.scale(k, k); f(); x.restore(); },
  // something that lies over the seam in front is drawn on the other edge again
  wrap(x, f) { for (const d of [-768, 0, 768]) { x.save(); x.translate(d, 0); f(); x.restore(); } },
  rifle(x) {
    x.fillStyle = "#0b0a10";
    this.one(x, 470, 1.22, () => {
      x.translate(-18, -424);
      const p = (P) => (this.path(x, P), x.fill());
      p([[-28, 170], [28, 166], [20, 262], [14, 296], [-12, 296], [-16, 250]]); // stock, butt up
      p([[-14, 290], [16, 290], [16, 452], [-14, 452]]); // body
      p([[14, 318], [52, 334], [48, 352], [14, 340]]); // grip
      x.lineWidth = 6; x.strokeStyle = "#0b0a10"; x.beginPath(); x.arc(20, 362, 14, -1.4, 1.5); x.stroke();
      p([[14, 384], [48, 390], [88, 418], [112, 452], [92, 468], [70, 440], [44, 422], [14, 418]]); // magazine
      p([[-10, 450], [18, 450], [15, 540], [-8, 540]]);
      p([[-20, 470], [-10, 466], [-10, 536], [-18, 532]]);
      p([[-5, 538], [6, 538], [5, 668], [-4, 668]]); // barrel
      p([[-9, 650], [11, 650], [11, 682], [-9, 682]]);
      p([[-22, 622], [-5, 610], [-5, 636]]);
    });
  },
  lilies(x) {
    this.one(x, 330, 1, () => {
      x.strokeStyle = "#0d0a12"; x.lineCap = x.lineJoin = "round";
      const curl = (a, b, r, t, d, w) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const f = i / 40, k = r * (1 - f * 0.86), u = t + d * f * 5.4; x.lineTo(a + Math.cos(u) * k, b + Math.sin(u) * k); } x.lineWidth = w; x.stroke(); };
      // the stem runs down her back, two leaves and four curls on it
      x.lineWidth = 15; x.beginPath(); x.moveTo(0, 60); x.bezierCurveTo(70, 190, -70, 300, 10, 470); x.stroke();
      for (const [a, b, m] of [[26, 190, 1], [-22, 300, -1]]) { x.save(); x.translate(a, b); x.scale(m, 1); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(40, -62, 112, -58); x.quadraticCurveTo(84, 12, 0, 0); x.fillStyle = "#0d0a12"; x.fill(); x.restore(); }
      curl(70, 250, 40, 2.9, -1, 12); curl(-78, 384, 44, 0.3, 1, 13); curl(66, 410, 36, 2.8, -1, 11); curl(-16, 492, 44, -0.4, 1, 13);
      const r = 172, R = this.rnd(7);
      for (const back of [1, 0]) for (let i = 0; i < 3; i++) {
        x.save(); x.rotate(0.1 + i * 2.0944 + back * 1.0472);
        x.beginPath(); x.moveTo(0, 10); x.bezierCurveTo(-r * 0.4, -r * 0.22, -r * 0.34, -r * 0.7, 0, -r); x.bezierCurveTo(r * 0.34, -r * 0.7, r * 0.4, -r * 0.22, 0, 10);
        x.fillStyle = back ? "#a5142c" : "#cf2140"; x.fill(); x.lineWidth = 9; x.strokeStyle = "#14070d"; x.stroke();
        x.beginPath(); x.moveTo(0, -8); x.quadraticCurveTo(-r * 0.17, -r * 0.5, 0, -r * 0.86); x.quadraticCurveTo(r * 0.17, -r * 0.5, 0, -8); x.fillStyle = back ? "#e0506a" : "#ff8c9c"; x.fill();
        x.lineWidth = 3; x.strokeStyle = "#8c1026"; x.beginPath(); x.moveTo(0, -12); x.lineTo(0, -r * 0.78); x.stroke();
        x.fillStyle = "#5c0a1a"; for (let n = 0; n < 9; n++) { x.beginPath(); x.arc((R() - 0.5) * r * 0.3, -r * (0.16 + R() * 0.34), 3.6, 0, 7); x.fill(); }
        x.restore();
      }
      x.strokeStyle = "#ffd24a"; x.lineWidth = 5; for (let i = 0; i < 6; i++) { const w = i * 1.05 + 0.4; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(w) * 46, Math.sin(w) * 46); x.stroke(); x.fillStyle = "#7a3208"; x.beginPath(); x.ellipse(Math.cos(w) * 50, Math.sin(w) * 50, 9, 5, w + 1.57, 0, 7); x.fill(); }
    });
  },
  skull(x) {
    const m = document.createElement("canvas"); m.width = 400; m.height = 400;
    const c = m.getContext("2d"); c.translate(200, 170); c.fillStyle = "#fff";
    // the shape first, then stones wherever it is
    c.beginPath(); c.ellipse(0, -10, 124, 112, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, 78, 78, 74, 0, 0, 7); c.fill(); c.fillRect(-62, 80, 124, 84);
    c.globalCompositeOperation = "destination-out";
    for (const s of [1, -1]) { c.beginPath(); c.ellipse(51 * s, 18, 35, 38, 0.25 * s, 0, 7); c.fill(); }
    this.path(c, [[0, 56], [17, 92], [-17, 92]]); c.fill(); for (const a of [-40, -13, 14, 41]) c.fillRect(a - 4, 126, 8, 44);
    const D = c.getImageData(0, 0, 400, 400).data, R = this.rnd(11);
    this.one(x, 205, 0.8, () => {
      for (let j = 0, b = -140; b < 180; b += 12, j++) for (let a = -140 + (j & 1) * 7; a < 140; a += 14) {
        if (D[(((b + 170) | 0) * 400 + ((a + 200) | 0)) * 4 + 3] < 128) continue;
        const v = R(), g = x.createRadialGradient(a - 2, b - 2, 0.5, a, b, 7.2);
        g.addColorStop(0, "#fff"); g.addColorStop(0.45, v > 0.93 ? "#8fb4ff" : v > 0.88 ? "#ffd08f" : v > 0.5 ? "#dfe3ea" : "#c2c8d4"); g.addColorStop(1, "#6d7484");
        x.fillStyle = g; x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill();
      }
    });
  },
  zebra(x) {
    const R = this.rnd(23);
    x.fillStyle = "#0c0a0e";
    for (let b = 40, n = 0; b < 1030; b += 62 + R() * 14, n++) this.wrap(x, () => {
      const r = this.rnd(100 + n), k = 2 + ((r() * 3) | 0), of = r() * 768, T = [], B_ = [], cut = r() < 0.55 ? r() * 768 : -999;
      for (let a = 0; a <= 768; a += 12) {
        const u = ((a + of) / 768) * 6.2832, y = b + Math.sin(u * k) * 20 + Math.sin(u * (k + 3) + n) * 9, e = Math.abs(((a - cut + 384 + 768) % 768) - 384) / 90, w = (19 + 8 * Math.sin(u * (k + 1) + n * 2)) * Math.min(1, e);
        T.push([a, y - w]); B_.unshift([a, y + w]);
      }
      this.path(x, [...T, ...B_]); x.fill();
    });
  },
  crosses(x) {
    for (const [a, b, r] of [[384, 250, 128], [310, 560, 118], [474, 640, 118], [384, 900, 104], [140, 250, 92], [628, 250, 92]]) {
      // black sprayed round a stencil. The cross itself is bleached, so it stands out on any hair
      const g = document.createElement("canvas"); g.width = 360; g.height = 440; const c = g.getContext("2d");
      c.translate(180, 220); c.save(); c.scale(0.8, 1.12); const q = c.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.3); q.addColorStop(0, "#08060a"); q.addColorStop(0.5, "rgba(8,6,10,.94)"); q.addColorStop(1, "rgba(8,6,10,0)"); c.fillStyle = q; c.fillRect(-220, -220, 440, 440); c.restore();
      const s = r / 100, w = 15 * s, L = [];
      for (const [t, l] of [[0, 84], [1.5708, 66], [3.1416, 112], [4.7124, 66]]) for (const [u, v] of [[-w, w], [-w, l * s * 0.66], [-w * 2.1, l * s * 0.78], [-w * 0.9, l * s * 0.82], [0, l * s * 1.02], [w * 0.9, l * s * 0.82], [w * 2.1, l * s * 0.78], [w, l * s * 0.66], [w, w]]) L.push([u * Math.cos(t) + v * Math.sin(t), u * Math.sin(t) - v * Math.cos(t)]);
      this.path(c, L); c.fillStyle = "#f4ead2"; c.fill();
      this.wrap(x, () => x.drawImage(g, a - 180, b - 220));
    }
  },
  leopard(x) {
    // gold ground, black-brown broken rings with a tan heart, small solid spots in the gaps
    x.fillStyle = "rgba(222,170,92,.5)"; x.fillRect(0, 0, 768, 1024);
    const R = this.rnd(41), P = [], far = (a, b, d, w) => P.every(([c, e, q]) => Math.hypot(Math.min(Math.abs(a - c), 768 - Math.abs(a - c)) * 1.12, b - e) > (d + q) * w);
    for (let t = 0; t < 9000; t++) { const a = R() * 768, b = R() * 1024, r = 25 + R() * 11; if (far(a, b, r, 1.22)) P.push([a, b, r, R() * 6.3]); }
    const n = P.length;
    for (let t = 0; t < 9000; t++) { const a = R() * 768, b = R() * 1024, r = 6 + R() * 6; if (far(a, b, r, 1.3)) P.push([a, b, r, 0]); }
    P.forEach(([a, b, r, t], i) => {
      const s = 900 + i;
      this.wrap(x, () => {
        const q = this.rnd(s), blob = (u, v, k, e) => { x.beginPath(); for (let j = 0; j < 9; j++) { const w = (j / 9) * 6.2832, h = k * (0.78 + q() * 0.44); x.lineTo(u + Math.cos(w) * h, v + Math.sin(w) * h * e); } x.closePath(); x.fill(); };
        q(); q();
        if (i >= n) { x.fillStyle = "#1c100a"; return blob(a, b, r, 1.2); }
        x.fillStyle = "rgba(164,104,44,.8)"; blob(a, b, r * 0.72, 1.1);
        x.fillStyle = "#1c100a"; const m = 4 + ((q() * 2) | 0);
        for (let j = 0; j < m; j++) { const w = t + (j / m) * 6.2832 + q() * 0.35; blob(a + Math.cos(w) * r * 0.82, b + Math.sin(w) * r * 0.95, r * (0.33 + q() * 0.16), 1); }
      });
    });
  },
  stars(x) {
    x.fillStyle = "#c4101c";
    for (const [a, b, r, t] of [[158, 236, 74, 0.12], [120, 120, 32, -0.2], [214, 92, 28, 0.3], [84, 190, 24, 0.4], [610, 236, 74, -0.12], [648, 120, 32, 0.2], [554, 92, 28, -0.3], [684, 190, 24, -0.4], [392, 110, 36, 0.1], [330, 250, 40, -0.25], [446, 330, 78, 0.2], [310, 440, 58, 0], [440, 520, 40, 0.3], [340, 620, 84, -0.2], [470, 690, 46, 0.1], [370, 800, 40, 0.3], [470, 850, 56, 0], [280, 800, 34, 0.4], [120, 440, 44, 0.1], [648, 440, 44, -0.15]]) this.wrap(x, () => this.star(x, a, b, r, t));
  },
  kisses(x) {
    const R = this.rnd(5);
    for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) {
      const a = i * 128 + (j & 1) * 64 + 24 + R() * 22, b = 90 + j * 112 + R() * 24, k = 0.9 + R() * 0.3, t = (R() - 0.5) * 0.8, col = R() < 0.55 ? "#cf1f34" : "#e8588a", sd = 300 + j * 9 + i;
      const g = document.createElement("canvas"); g.width = g.height = 120; const c = g.getContext("2d"); c.translate(60, 60); c.rotate(t); c.scale(k, k); c.fillStyle = col;
      c.beginPath(); c.moveTo(-42, 0); c.bezierCurveTo(-26, -26, -12, -32, 0, -20); c.bezierCurveTo(12, -32, 26, -26, 42, 0); c.bezierCurveTo(20, -5, -20, -5, -42, 0); c.fill();
      c.beginPath(); c.moveTo(-38, 5); c.bezierCurveTo(-18, 9, 18, 9, 38, 5); c.bezierCurveTo(24, 34, -24, 34, -38, 5); c.fill();
      // the lines of the lips
      c.globalCompositeOperation = "destination-out"; const r = this.rnd(sd); c.lineWidth = 1.7; for (let n = 0; n < 17; n++) { const u = -34 + n * 4.3; c.globalAlpha = 0.35 + r() * 0.6; c.beginPath(); c.moveTo(u * 0.7, r() < 0.5 ? -4 : 6); c.lineTo(u, (r() < 0.5 ? -1 : 1) * (12 + r() * 20)); c.stroke(); }
      this.wrap(x, () => x.drawImage(g, a - 60, b - 60));
    }
  },
  heat(x) {
    this.one(x, 215, 1, () => {
      const B_ = [[18, 8, 74], [-42, 34, 50], [44, -34, 48], [6, 92, 40]], d = document.createElement("canvas"); d.width = d.height = 360;
      const c = d.getContext("2d"), I = c.createImageData(360, 360);
      for (let j = 0; j < 360; j++) for (let i = 0; i < 360; i++) {
        let h = 0; for (const [a, b, r] of B_) h += Math.exp(-(((i - 180 - a) / r) ** 2 + ((j - 180 - b) / (r * 1.1)) ** 2) * 1.2);
        h += 0.06 * Math.sin(i * 0.13) + 0.04 * Math.sin(i * 0.41 + j * 0.03);
        const q = h < 0.24 ? 0 : h < 0.44 ? [44, 120, 158] : h < 0.58 ? [96, 170, 140] : h < 0.86 ? [240, 168, 40] : h < 1.05 ? [232, 96, 34] : [214, 60, 34], o = (j * 360 + i) * 4;
        if (q) { I.data[o] = q[0]; I.data[o + 1] = q[1]; I.data[o + 2] = q[2]; I.data[o + 3] = h < 0.44 ? 200 : 240; }
      }
      c.putImageData(I, 0, 0); x.drawImage(d, -180, -180);
      for (const [col, w] of [["#14060a", 17], ["#d60f22", 10]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(0, 0, 82, 0, 7); x.stroke(); x.beginPath(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { x.moveTo(a * 26, b * 26); x.lineTo(a * 122, b * 122); } x.stroke(); x.fillStyle = col; x.beginPath(); x.arc(0, 0, w * 0.62, 0, 7); x.fill(); }
    });
  },
  // the same print for a tail or a twin: laid over white, because the tail brings its own colour
  strip(k, c) {
    const id = k + c.map((v) => v.toFixed(2)).join();
    if (this.s[id]) return this.s[id];
    const a = this.make(k).cv, b = document.createElement("canvas"), y = b.getContext("2d", { willReadFrequently: true });
    b.width = this.W / 2; b.height = this.H / 2; y.drawImage(a, 0, 0, b.width, b.height);
    const D = y.getImageData(0, 0, b.width, b.height), d = D.data;
    for (let i = 0; i < d.length; i += 4) { const o = d[i + 3] / 255; for (let j = 0; j < 3; j++) d[i + j] = 255 * (1 - o) + Math.min(255, d[i + j] / Math.max(0.35, Math.min(1, c[j]))) * o; d[i + 3] = 255; }
    y.putImageData(D, 0, 0);
    const t = new T3.CanvasTexture(b); t.flipY = false; t.magFilter = t.minFilter = T3.LinearFilter; t.generateMipmaps = false;
    return (this.s[id] = t);
  },
  // every lock takes the dye a little differently: it slips up and down and gets thin in places
  make(k) {
    if (this.c[k]) return this.c[k];
    const { W, H } = this, a = document.createElement("canvas"), b = document.createElement("canvas");
    a.width = b.width = W; a.height = b.height = H;
    this[k](a.getContext("2d"));
    const y = b.getContext("2d"), R = this.rnd(77), st = k === "skull" ? 0 : k === "leopard" ? 7 : k === "heat" || k === "crosses" ? 3 : 5;
    let d = 0;
    for (let i = 0; i < W; i += 3) { d = d * 0.55 + (R() - 0.5) * st; y.globalAlpha = st ? 0.8 + R() * 0.2 : 1; y.drawImage(a, i, 0, 3, H, i, d, 3, H); }
    const t = new T3.CanvasTexture(b);
    t.flipY = false; t.wrapS = T3.RepeatWrapping; t.magFilter = t.minFilter = T3.LinearFilter; t.generateMipmaps = false;
    t.cv = b;
    return (this.c[k] = t);
  },
};
// a rig that wears a printed head of hair
function hairPrint(r) {
  const a = A[r.k], g = a && a.g;
  if (!a || !a.hp || !g.tag) return;
  if (!g.attributes.hp) g.setAttribute("hp", new T3.BufferAttribute(Float32Array.from(g.tag, (v) => (v === 2 ? 1 : 0)), 1));
  r.mat.defines.HPRINT = 1;
  r.mat.uniforms.uHp = { value: HDYE.make(a.hp) };
  r.mat.uniforms.uHl = { value: a.hl };
}
