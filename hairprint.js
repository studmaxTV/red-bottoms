// hairprint.js: pictures dyed into long hair. Drawn here with lines and shapes, no photo in it. A print goes round her head like a sleeve:
// across is the way round in metres (0.70, the middle is the back of her head, the sides of her head are left and right of it), down is her height from 1.70 to 0.80 m
"use strict";
CP.slots.push({ k: "hprint", n: "Hair print", t: "part", opts: [["none", "Nothing"], ["rifle", "Rifle"], ["lilies", "Red lilies"], ["skull", "Rhinestone skull"], ["zebra", "Zebra"], ["crosses", "Burnt crosses"], ["leopard", "Leopard"], ["stars", "Red stars"], ["kisses", "Kisses"], ["heat", "Heat and crosshair"]].map(([k, n]) => ({ k, n })) });
const HDYE = {
  W: 768, H: 1024, c: {}, s: {},
  // the same dice every time
  rnd: (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646,
  path(x, P) { x.beginPath(); P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); },
  star(x, a, b, r, t, n = 5, q = 0.42) { this.path(x, Array.from({ length: n * 2 }, (_, i) => { const w = t + (i * Math.PI) / n, k = i & 1 ? r * q : r; return [a + Math.sin(w) * k, b - Math.cos(w) * k]; })); x.fill(); },
  // one big down her back, a smaller one on each side of her head
  sides(x, f, k = 1) { for (const [a, m, q] of [[158, 1, 0.62], [610, -1, 0.62], [384, 1, k]]) { x.save(); x.translate(a, a === 384 ? 340 - 170 * k : 150 - 170 * q); x.scale(m * q, q); f(); x.restore(); } },
  // something that lies over the seam in front is drawn on the other edge again
  wrap(x, f) { for (const d of [-768, 0, 768]) { x.save(); x.translate(d, 0); f(); x.restore(); } },
  rifle(x) {
    x.fillStyle = "#0b0a10";
    this.sides(x, () => {
      x.translate(6, 0);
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
    this.sides(x, () => {
      const curl = (a, b, r, t, d, w) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const f = i / 40, k = r * (1 - f * 0.86), u = t + d * f * 5.4; x.lineTo(a + Math.cos(u) * k, b + Math.sin(u) * k); } x.lineWidth = w; x.stroke(); };
      x.strokeStyle = "#0d0a12"; x.lineCap = x.lineJoin = "round";
      x.lineWidth = 9; x.beginPath(); x.moveTo(-30, 176); x.bezierCurveTo(70, 270, -70, 380, 20, 470); x.bezierCurveTo(80, 560, -50, 640, 12, 740); x.stroke();
      x.lineWidth = 5; x.beginPath(); x.moveTo(46, 236); x.bezierCurveTo(-30, 330, 80, 420, -14, 540); x.bezierCurveTo(-60, 620, 40, 680, 46, 712); x.stroke();
      curl(-44, 214, 36, 0.4, 1, 9); curl(66, 214, 24, 2.6, -1, 7); curl(74, 330, 28, 3, -1, 8); curl(-60, 398, 38, 0.2, 1, 11); curl(64, 480, 24, 2.4, -1, 7); curl(-54, 560, 28, 0.3, 1, 8); curl(66, 650, 26, 2.8, -1, 8); curl(-18, 742, 34, -0.2, 1, 9);
      const R = this.rnd(7);
      for (const [a, b, r, t] of [[8, 262, 62, 0.2], [40, 402, 56, 0.8], [-8, 594, 72, 0.45]]) {
        for (let i = 0; i < 5; i++) {
          x.save(); x.translate(a, b); x.rotate(t + i * 1.2566);
          x.beginPath(); x.moveTo(0, 6); x.bezierCurveTo(-r * 0.42, -r * 0.3, -r * 0.3, -r * 0.72, 0, -r); x.bezierCurveTo(r * 0.3, -r * 0.72, r * 0.42, -r * 0.3, 0, 6);
          x.fillStyle = "#c8203c"; x.fill(); x.lineWidth = 5; x.strokeStyle = "#1a0a12"; x.stroke();
          x.beginPath(); x.moveTo(0, -4); x.quadraticCurveTo(-r * 0.12, -r * 0.5, 0, -r * 0.82); x.quadraticCurveTo(r * 0.12, -r * 0.5, 0, -4); x.fillStyle = "#ff7d8e"; x.fill();
          x.restore();
        }
        x.fillStyle = "#ffd24a"; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(a + Math.cos(i) * 7, b + Math.sin(i) * 7, 3.4, 0, 7); x.fill(); }
        x.fillStyle = "#fff"; for (let i = 0; i < 22; i++) { const w = R() * 6.3, k = (0.3 + R() * 0.65) * r; x.fillRect(a + Math.cos(w) * k, b + Math.sin(w) * k, 3, 3); }
      }
    });
  },
  skull(x) {
    const m = document.createElement("canvas"); m.width = 384; m.height = 640;
    const c = m.getContext("2d"); c.translate(192, 0); c.fillStyle = "#fff";
    // the shape first, then stones wherever it is
    c.beginPath(); c.ellipse(0, 262, 92, 84, 0, 0, 7); c.fill(); c.fillRect(-50, 310, 100, 76); c.beginPath(); c.arc(0, 384, 30, 0, 7); c.fill();
    c.lineCap = "round"; c.lineWidth = 32; c.strokeStyle = "#fff";
    for (const s of [1, -1]) { c.beginPath(); c.moveTo(-112 * s, 420); c.lineTo(112 * s, 548); c.stroke(); for (const [a, b] of [[-124, 398], [-138, 430], [124, 570], [138, 540]]) { c.beginPath(); c.arc(a * s, b, 23, 0, 7); c.fill(); } }
    c.globalCompositeOperation = "destination-out";
    for (const s of [1, -1]) { c.beginPath(); c.ellipse(38 * s, 280, 26, 29, 0.2 * s, 0, 7); c.fill(); }
    this.path(c, [[0, 306], [14, 334], [-14, 334]]); c.fill(); for (const a of [-24, 0, 24]) c.fillRect(a - 3, 366, 6, 26);
    const D = c.getImageData(0, 0, 384, 640).data, R = this.rnd(11);
    this.sides(x, () => {
      for (let j = 0, b = 172; b < 610; b += 11.5, j++) for (let a = -170 + (j & 1) * 6.6; a < 170; a += 13.2) {
        if (D[((b | 0) * 384 + ((a + 192) | 0)) * 4 + 3] < 128) continue;
        const v = R(), g = x.createRadialGradient(a - 2, b - 2, 0.5, a, b, 6.6);
        g.addColorStop(0, "#fff"); g.addColorStop(0.45, v > 0.93 ? "#8fb4ff" : v > 0.88 ? "#ffd08f" : v > 0.5 ? "#dfe3ea" : "#c2c8d4"); g.addColorStop(1, "#6d7484");
        x.fillStyle = g; x.beginPath(); x.arc(a, b, 6.4, 0, 7); x.fill();
      }
    }, 0.9);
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
    for (const [a, b, r] of [[158, 190, 78], [384, 170, 70], [610, 190, 78], [310, 400, 84], [460, 520, 92], [330, 660, 88], [470, 800, 84], [120, 460, 70], [648, 460, 70]]) {
      // black sprayed round a stencil, the hair stays light where it lay
      const g = document.createElement("canvas"); g.width = 260; g.height = 360; const c = g.getContext("2d");
      c.translate(130, 180); c.save(); c.scale(0.74, 1.15); const q = c.createRadialGradient(0, 0, r * 0.45, 0, 0, r * 1.3); q.addColorStop(0, "rgba(10,8,12,.97)"); q.addColorStop(0.55, "rgba(10,8,12,.85)"); q.addColorStop(1, "rgba(10,8,12,0)"); c.fillStyle = q; c.fillRect(-190, -190, 380, 380); c.restore();
      c.globalCompositeOperation = "destination-out"; const s = r / 90, w = 11 * s, arm = (dx, dy, L) => { c.save(); c.rotate(Math.atan2(dx, -dy)); this.path(c, [[-w, 0], [-w * 0.85, -L * 0.72], [-w * 2, -L * 0.78], [0, -L * 1.06], [w * 2, -L * 0.78], [w * 0.85, -L * 0.72], [w, 0]]); c.fill(); c.restore(); };
      arm(0, -1, 66 * s); arm(0, 1, 104 * s); arm(1, 0, 54 * s); arm(-1, 0, 54 * s);
      this.wrap(x, () => x.drawImage(g, a - 130, b - 180));
    }
  },
  leopard(x) {
    const R = this.rnd(41), P = [];
    for (let t = 0; t < 4000 && P.length < 190; t++) { const a = R() * 768, b = R() * 1024; if (P.every(([c, d]) => Math.hypot(Math.min(Math.abs(a - c), 768 - Math.abs(a - c)), b - d) > 56)) P.push([a, b, 17 + R() * 9, R() * 6.3]); }
    for (const [a, b, r, t] of P) this.wrap(x, () => {
      x.fillStyle = "rgba(150,88,34,.75)"; x.beginPath(); x.ellipse(a, b, r * 0.95, r * 1.1, t, 0, 7); x.fill();
      x.strokeStyle = "#1d0f08"; x.lineCap = "round"; x.lineWidth = r * 0.62;
      for (const [u, v] of [[0, 1.5], [2.1, 3.3], [4.1, 5.5]]) { x.beginPath(); x.ellipse(a, b, r * 1.05, r * 1.2, t, u, v); x.stroke(); }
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
    this.sides(x, () => {
      const B_ = [[20, 330, 74], [52, 410, 66], [30, 490, 58], [-78, 440, 46], [26, 590, 44], [44, 690, 36], [52, 770, 24]], d = document.createElement("canvas"); d.width = 360; d.height = 760;
      const c = d.getContext("2d"), I = c.createImageData(360, 760);
      for (let j = 0; j < 760; j++) for (let i = 0; i < 360; i++) {
        let h = 0; for (const [a, b, r] of B_) h += Math.exp(-(((i - 180 - a) / r) ** 2 + ((j + 150 - b) / (r * 1.25)) ** 2) * 1.2);
        h += 0.09 * Math.sin(i * 0.13) + 0.05 * Math.sin(i * 0.41 + j * 0.03);
        const q = h < 0.22 ? 0 : h < 0.42 ? [44, 120, 158] : h < 0.56 ? [96, 170, 140] : h < 0.82 ? [240, 168, 40] : h < 0.98 ? [232, 96, 34] : [198, 34, 34], o = (j * 360 + i) * 4;
        if (q) { I.data[o] = q[0]; I.data[o + 1] = q[1]; I.data[o + 2] = q[2]; I.data[o + 3] = h < 0.42 ? 200 : 240; }
      }
      c.putImageData(I, 0, 0); x.drawImage(d, -180, 150);
      x.strokeStyle = "#b8101e"; x.lineWidth = 9; x.beginPath(); x.arc(-18, 372, 66, 0, 7); x.stroke();
      x.lineWidth = 6; x.beginPath(); x.moveTo(-18, 180); x.lineTo(-18, 520); x.moveTo(-130, 372); x.lineTo(110, 372); x.stroke();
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
    const y = b.getContext("2d"), R = this.rnd(77), st = k === "skull" ? 0 : k === "leopard" || k === "heat" ? 11 : 6;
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
