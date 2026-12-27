// facepaint.js: makeup, drawn here with lines and shapes at high resolution and laid on the front of her head.
// Places are in millimetres on her unrolled face: across is the way round (0 the middle, + her left), up is her height less 1.5 m.
// Her eyes are at 25,34 (10 wide each way), brows 10..52,44..53, nose tip 0,0, lips 20 wide from -17 to -39 with the line between them at -26, chin -70, hair from 112
"use strict";
{
  const q = CP.slots.find((a) => a.k === "paint"), nm = { ink: "Black runs", mouth: "Just fed", war: "War stripes", skull: "Skull", mark: "Marked for death", half: "Half dipped", vein: "Black veins", rot: "Torn cheek" };
  for (const o of q.opts) if (nm[o.k]) o.n = nm[o.k];
  // new ones only ever go behind these
  q.opts.push(...[["clown", "Killer clown"], ["smiley", "Carved smile"], ["crying", "Cried all night"], ["pierrot", "Sad pierrot"], ["doll", "Cracked porcelain"], ["web", "Spider web eye"], ["sewn", "Stitched mouth"], ["kiss", "Bloody kiss"], ["geisha", "Blood geisha"], ["moth", "Death moth"]].map(([k, n]) => ({ k, n })));
}
const FDYE = {
  W: 1024, S: 1024 / 230, c: new Map(), x: null, R: null,
  // her two dyes: what the most of it is made of, and its second colour
  made: { ink: ["#0b080c", "#6d0c16"], mouth: ["#7c0911", "#d0202c"], war: ["#0d0a0e", "#b01220"], skull: ["#e4dac4", "#0c090d"], mark: ["#a50f1c", "#0d0a0e"], half: ["#0b090d", "#b01220"], vein: ["#130c18", "#5a1030"], rot: ["#59603f", "#8a1119"], clown: ["#efe9e2", "#c40f1c"], smiley: ["#8d0b14", "#ece2cb"], crying: ["#141015", "#b3152a"], pierrot: ["#f0ebe6", "#0d0a0f"], doll: ["#f0e2da", "#b5122a"], web: ["#0c0a0e", "#a80f1c"], sewn: ["#0c090d", "#a01019"], kiss: ["#b30e1c", "#e2394a"], geisha: ["#f3eeea", "#bf0d1c"], moth: ["#0d0a0e", "#a80f1c"] },
  dice: (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646,
  rgb: (c) => (c[0] === "#" ? cpHex(c) : c.match(/\d+/g).slice(0, 3).map(Number)),
  mix: (a, b, t, o = 1) => { const u = FDYE.rgb(a), v = FDYE.rgb(b); return `rgba(${u.map((c, i) => Math.round(c + (v[i] - c) * t)).join()},${o})`; },
  // a soft curve through points
  run(P, closed, n = 10) {
    const o = [], L = P.length, at = (i) => (closed ? P[(i + L) % L] : P[clamp(i, 0, L - 1)]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      for (let j = 0; j < n; j++) { const t = j / n, u = t * t, v = u * t; o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v))); }
    }
    if (!closed) o.push(P[L - 1].slice());
    return o;
  },
  poly(L) { const x = this.x; x.beginPath(); L.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); },
  // a filled shape, with an ink edge that is a little thicker below than above, the way a pen does it. sharp: straight sides
  shape(P, col, ink = 0, sharp = 0, ic = "#0a070b") {
    const L = sharp ? P : this.run(P, 1), x = this.x;
    this.poly(L);
    if (col) (x.fillStyle = col), x.fill();
    if (ink) { x.lineJoin = "miter"; x.miterLimit = 5; x.lineWidth = ink; x.strokeStyle = ic; x.stroke(); }
    return L;
  },
  // a line of the brush: w is how wide it is at each point (or one number: thin at both ends)
  line(P, w, col, n = 10, j = 0.12) {
    const L = this.run(P, 0, n), m = L.length, A_ = [], B_ = [], R = this.R;
    let d = 0;
    L.forEach(([a, b], i) => {
      const [c, e] = L[Math.min(m - 1, i + 1)], [f, g] = L[Math.max(0, i - 1)], l = Math.hypot(c - f, e - g) || 1, t = i / (m - 1);
      d = d * 0.7 + (R() - 0.5) * j;
      const u = Array.isArray(w) ? w[Math.min(w.length - 1, Math.floor(t * (w.length - 1)))] * (1 - ((t * (w.length - 1)) % 1)) + w[Math.min(w.length - 1, Math.floor(t * (w.length - 1)) + 1)] * ((t * (w.length - 1)) % 1) : w * Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.94)) ** 0.7, h = (u / 2) * (1 + d);
      A_.push([a - ((e - g) / l) * h, b + ((c - f) / l) * h]); B_.unshift([a + ((e - g) / l) * h, b - ((c - f) / l) * h]);
    });
    this.poly([...A_, ...B_]); this.x.fillStyle = col; this.x.fill();
  },
  // breathed on, no edge
  soft(a, b, rx, ry, col, o = 1, t = 0) {
    const x = this.x, g = x.createRadialGradient(0, 0, 0, 0, 0, 1), [r, q, s] = this.rgb(col);
    for (let i = 0; i <= 8; i++) { const f = i / 8; g.addColorStop(f, `rgba(${r},${q},${s},${o * (0.5 + 0.5 * Math.cos(Math.PI * f))})`); }
    x.save(); x.translate(a, b); x.rotate(t); x.scale(rx, ry); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore();
  },
  // the same on both sides of her face. f gets +1 for her left, -1 for her right
  two(f) { const x = this.x; for (const s of [1, -1]) { x.save(); x.scale(s, 1); f(s); x.restore(); } },
  // something that runs down: thin, a little crooked, with a drop at its end
  drip(a, b, l, w, col, bend = 0) {
    const R = this.R, P = [[a, b]], n = Math.max(3, Math.round(l / 9));
    for (let i = 1; i <= n; i++) P.push([a + bend * (i / n) ** 2 + (R() - 0.5) * 1.1 * Math.min(1, l / 30), b - (l * i) / n]);
    this.line(P, P.map((_, i) => (i === 0 ? w * 1.25 : i === n ? w * 0.9 : w * (0.62 + R() * 0.2))), col, 8, 0.1);
    const [u, v] = P[n]; this.x.beginPath(); this.x.ellipse(u, v + w * 0.3, w * 0.72, w * 1.15, 0, 0, 7); this.x.fillStyle = col; this.x.fill();
  },
  // round the eye: a ring of black that leaves the eye itself alone (the eyeball lies over the paint anyway)
  eye(col, w = 3, wing = 9) {
    this.shape([[12, 30.5], [18, 39 + w * 0.5], [27, 41 + w * 0.7], [35, 38.5 + w * 0.4], [40 + wing, 40 + wing * 0.55], [38 + wing * 0.3, 34], [33, 28 - w * 0.6], [24, 27.5 - w], [16, 29 - w * 0.6]], col);
  },
  lips(col, k = 1, up = 0) { this.shape([[-20.5 * k, -25], [-13 * k, -19.5 + up], [-6 * k, -16.6 + up], [0, -18.6 + up], [6 * k, -16.6 + up], [13 * k, -19.5 + up], [20.5 * k, -25], [14 * k, -33 - up], [6 * k, -38.6 - up], [0, -39.4 - up], [-6 * k, -38.6 - up], [-14 * k, -33 - up]], col); },
  heart(col) { this.shape([[-8.5, -25.5], [-7.5, -19.5], [-4.2, -16.6], [0, -19.2], [4.2, -16.6], [7.5, -19.5], [8.5, -25.5], [5.6, -34], [0, -39], [-5.6, -34]], col); },
  // the whole face covered, down to a clean edge along the jaw, with the shape of her face shaded back into it
  base(col, neck = 0, sh = "#4a3440") {
    const x = this.x, L = this.run([[0, 109], [30, 106], [58, 97], [76, 80], [86, 58], [89, 34], [87, 8], [80, -20], [66, -46], [44, -63], [22, -71], [0, -74], [-22, -71], [-44, -63], [-66, -46], [-80, -20], [-87, 8], [-89, 34], [-86, 58], [-76, 80], [-58, 97], [-30, 106]], 1);
    x.save(); x.shadowColor = col; x.shadowBlur = 16; this.poly(L); x.fillStyle = col; x.fill(); x.shadowBlur = 5; x.fill();
    x.restore();
    if (neck) this.shape([[-60, -52], [60, -52], [84, -64], [108, -66], [108, -97], [-108, -97], [-108, -66], [-84, -64]], col, 0, 1);
    x.save(); x.globalCompositeOperation = "source-atop";
    this.two(() => {
      this.soft(74, 0, 26, 60, sh, 0.5, 0.25); this.soft(56, -18, 34, 10, sh, 0.42, 0.55); this.soft(80, 66, 26, 40, sh, 0.4, -0.3);
      this.soft(9, 16, 4.5, 24, sh, 0.3, -0.1); this.soft(9, -4, 5, 5, sh, 0.35); this.soft(5.5, -7.5, 3.6, 2.4, "#1a0c12", 0.85, 0.3); this.soft(25, 34, 19, 13, sh, 0.32);
    });
    this.soft(0, -45, 15, 4.5, sh, 0.42); this.soft(0, -12, 3, 5, sh, 0.22); this.soft(0, -80, 46, 12, sh, 0.5); this.soft(0, 22, 4, 26, "#ffffff", 0.35);
    x.restore();
  },
  // a crack: a line that breaks this way and that, with little ones going off it
  crack(a, b, t, l, w, col, d = 0) {
    const R = this.R, P = [[a, b]], n = Math.max(2, Math.round(l / 6)), K = [];
    for (let i = 0; i < n; i++) { const u = t + (R() - 0.5) * 1.5; a += Math.cos(u) * (l / n); b += Math.sin(u) * (l / n); P.push([a, b]); if (d < 2 && R() < 0.42) K.push([a, b, t + (R() < 0.5 ? -1 : 1) * (0.6 + R() * 0.6), l * (0.25 + R() * 0.25)]); }
    const A_ = [], B_ = [];
    P.forEach(([u, v], i) => { const [c, e] = P[Math.min(n, i + 1)], [f, g] = P[Math.max(0, i - 1)], m = Math.hypot(c - f, e - g) || 1, h = (w / 2) * (1 - i / n) + 0.12; A_.push([u - ((e - g) / m) * h, v + ((c - f) / m) * h]); B_.unshift([u + ((e - g) / m) * h, v - ((c - f) / m) * h]); });
    this.poly([...A_, ...B_]); this.x.fillStyle = col; this.x.fill();
    for (const k of K) this.crack(...k, w * 0.55, col, d + 1);
  },
  // a vein: it splits, every branch thinner
  branch(a, b, t, l, w, col, d = 0) {
    const R = this.R, P = [[a, b]], n = 5; let u = t;
    for (let i = 0; i < n; i++) { u += (R() - 0.5) * 0.85; a += Math.cos(u) * (l / n); b += Math.sin(u) * (l / n); P.push([a, b]); }
    this.line(P, P.map((_, i) => w * (1 - (0.55 * i) / n)), col, 5, 0.1);
    if (d < 3 && w > 0.4) for (const s of [-1, 1]) { const [p, q] = P[s < 0 ? n : 3]; this.branch(p, q, u + s * (0.35 + R() * 0.4), l * (0.62 + R() * 0.15), w * (s < 0 ? 0.52 : 0.42), col, d + 1); }
    if (d < 3 && w > 0.4) this.branch(a, b, u + 0.3, l * 0.6, w * 0.4, col, d + 1);
  },
  // a tooth that hangs from (a,b) in direction t
  tooth(a, b, t, l, w, col, pt = 0) {
    const x = this.x; x.save(); x.translate(a, b); x.rotate(t);
    if (pt) this.shape([[-w / 2, 0], [w / 2, 0], [w * 0.22, -l * 0.55], [0, -l], [-w * 0.22, -l * 0.55]], col, 0.7, 1);
    else this.shape([[-w * 0.46, 0], [w * 0.46, 0], [w * 0.5, -l * 0.5], [w * 0.34, -l], [-w * 0.34, -l], [-w * 0.5, -l * 0.5]], col, 0.7);
    x.restore();
  },
  // ---------------------------------------------------------------- the pictures. a, b: her two colours
  ink(x, a, b) {
    const R = this.R;
    this.two((s) => {
      this.soft(26, 33, 27, 20, b, 0.8);
      this.shape([[7, 32], [10, 41], [20, 48], [34, 50], [46, 47], [64, 54], [52, 40], [45, 30], [36, 22], [25, 19], [14, 22]], a);
      for (const [c, d, l, w] of [[12, 25, 30, 1.9], [18, 22, 62, 2.6], [24.5, 21, 40, 2.1], [31, 22, 78, 2.9], [37, 25, 34, 1.9], [43, 30, 52, 2.1]]) this.drip(c, d, l + R() * 8, w, a, 1 + R() * 3);
    });
    this.lips(a, 1.02); this.drip(-3, -36, 22, 2, a); this.drip(5, -36, 40, 2.6, a); this.drip(11, -33, 13, 1.7, a);
  },
  mouth(x, a, b) {
    const R = this.R, dk = this.mix(a, "#000000", 0.62);
    // wet from her nose to her chin, wiped off to one side with the back of a hand
    this.shape([[-3, -8], [6, -9], [15, -10], [25, -13], [34, -20], [38, -30], [33, -43], [25, -54], [17, -63], [6, -70], [-6, -71], [-17, -64], [-26, -52], [-31, -40], [-32, -27], [-26, -15], [-15, -10]], dk);
    this.shape([[-3, -10], [6, -11], [15, -12], [24, -15.5], [31, -22], [35, -30], [30, -42], [23, -52], [15, -61], [6, -67], [-6, -68], [-15, -62], [-24, -50], [-28.5, -39], [-29, -27], [-24, -17], [-14, -12]], a);
    for (const [d, w, l] of [[-19, 5.5, 74], [-26, 6.5, 82], [-34, 5.5, 70], [-41, 3.6, 58]]) { this.line([[26, d], [44, d + 7], [58, d + 15], [l, d + 28]], [w + 1.8, w * 0.95 + 1.4, w * 0.6 + 0.9, 0.3], dk); this.line([[26, d], [44, d + 7], [58, d + 15], [l - 3, d + 26.5]], [w, w * 0.8, w * 0.42, 0.1], a); }
    for (const [c, d, l, w] of [[-20, -52, 26, 2.6], [-11, -62, 34, 3.2], [1, -66, 24, 2.6], [10, -62, 36, 3], [20, -53, 22, 2.2]]) { this.drip(c, d, l, w + 1.1, dk); this.drip(c, d, l - 1, w, a); }
    // it is still wet
    this.lips(this.mix(a, "#000000", 0.35), 1.02);
    for (const P of [[[-24, -30], [-22, -42], [-14, -54]], [[22, -36], [18, -47], [11, -55]], [[-9, -13.5], [0, -14.5], [9, -14]], [[-6, -46], [0, -48], [6, -47]]]) this.line(P, 1.7, b);
    for (let i = 0; i < 16; i++) { const u = -52 + R() * 34, v = -6 - R() * 40, r = 0.5 + R() * 1.3; x.beginPath(); x.ellipse(u, v, r, r * 1.3, 0, 0, 7); x.fillStyle = a; x.fill(); }
  },
  war(x, a, b) {
    // a black band across both eyes with torn ends, three cuts of a claw on each cheek
    this.shape([[0, 41], [16, 48], [34, 51], [55, 48], [92, 58], [74, 45], [95, 43], [73, 36], [90, 28], [62, 27], [44, 20], [27, 17], [12, 20], [0, 27], [-12, 20], [-27, 17], [-44, 20], [-62, 27], [-90, 28], [-73, 36], [-95, 43], [-74, 45], [-92, 58], [-55, 48], [-34, 51], [-16, 48]], a, 0, 1);
    this.two(() => {
      for (const [y, l, w] of [[9, 26, 5], [-1, 33, 5.8], [-12, 27, 4.6]]) { const P = [[68, y + 11], [54, y + 3], [66 - l, y - 5]]; this.line(P, [1.6, w + 2, 0.8], "#0a070b"); this.line(P, [0.4, w, 0.1], b); }
    });
    // down the middle: brow and chin
    this.line([[0, 98], [0, 74], [0, 47]], [0.6, 7.5, 0.6], "#0a070b"); this.line([[0, 94], [0, 74], [0, 51]], [0.1, 5.4, 0.1], b);
    this.two(() => this.line([[9, 86], [8, 70], [4, 55]], [0.4, 3.6, 0.3], a));
    this.line([[0, -40], [0, -55], [0, -76]], [6, 5, 0.6], a); this.two(() => this.line([[8, -42], [7, -53], [5, -64]], [3, 2.4, 0.3], a));
  },
  skull(x, a, b) {
    this.base(a, 0, "#5a4636");
    this.two((s) => {
      // eye holes, the hollow under the cheekbone, the temple
      this.soft(26, 33, 29, 27, b, 0.85);
      this.shape([[5.5, 30], [8, 43], [18, 52], [33, 54], [45, 47], [49, 33], [43, 20], [31, 12], [18, 13], [9, 20]], b);
      this.shape([[86, 10], [70, 1], [53, -8], [38, -22], [31, -33], [44, -37], [56, -45], [66, -47], [77, -24]], b);
      this.soft(60, -24, 30, 20, b, 0.45, 0.6);
      this.shape([[91, 66], [80, 63], [73, 74], [72, 88], [62, 97], [80, 92], [92, 80]], b);
      // the cheekbone itself keeps a hard line on top
      this.line([[52, 14], [66, 15], [84, 22]], 1.6, b); this.line([[8, 61], [22, 65], [38, 63], [50, 56]], 1.5, b);
      this.shape([[0.9, 14], [4.5, 8], [8.2, -1], [7.4, -7.5], [3.8, -6.5], [0.9, -2]], b);
    });
    // teeth, over her lips and on to the cheeks
    this.shape([[-41, -25], [-30, -20], [-15, -16], [0, -15], [15, -16], [30, -20], [41, -25], [32, -33], [16, -39], [0, -41], [-16, -39], [-32, -33]], b);
    for (let i = -5; i <= 5; i++) {
      const u = i * 6.4, k = 1 - Math.abs(i) * 0.075, v = -26.6 + Math.abs(i) ** 1.6 * 0.2, c = this.mix(a, "#7a5a34", 0.1 + Math.abs(i) * 0.05);
      this.shape([[u - 2.8, v], [u - 2.6, v + 5], [u - 1.7, v + 9.8 * k], [u + 1.7, v + 9.8 * k], [u + 2.6, v + 5], [u + 2.8, v]], c); this.shape([[u - 2.6, v - 1.5], [u - 2.4, v - 6], [u - 1.5, v - 11 * k], [u + 1.5, v - 11 * k], [u + 2.4, v - 6], [u + 2.6, v - 1.5]], c);
    }
    this.crack(18, 106, -1.9, 40, 2, b); this.crack(-38, 58, 1.7, 26, 1.5, b); this.crack(30, -48, -2.2, 18, 1.3, b);
    for (const [c, d] of [[-13, 1], [13, -1], [0, 1]]) this.line([[c, -46], [c * 0.95, -53], [c * 0.86, -60]], 1.1, b);
  },
  mark(x, a, b) {
    // a blade goes down through each eye, a thorned cross stands on her brow
    this.two(() => {
      this.soft(25, 33, 22, 15, b, 0.9); this.eye(b, 3.4, 11);
      this.shape([[25, 96], [28.4, 62], [27.4, 46], [22.6, 46], [21.6, 62]], a, 1.1, 1); this.shape([[22.2, 23], [27.8, 23], [28.6, 6], [25, -44], [21.4, 6]], a, 1.1, 1);
      for (const [c, d, r] of [[42, 14, 2], [51, 18, 1.7], [59.5, 23, 1.4], [67, 29, 1.1]]) { x.beginPath(); x.arc(c, d, r, 0, 7); x.fillStyle = b; x.fill(); }
    });
    const cr = (w) => { const L = []; for (const [u, v] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const l = v < 0 ? 31 : v > 0 ? 17 : 13.5, n = [v, -u]; for (const [f, g] of [[2, 1.7], [l * 0.5, 1.4], [l * 0.62, 4.4], [l * 0.7, 1.2], [l, 0], [l * 0.7, -1.2], [l * 0.62, -4.4], [l * 0.5, -1.4], [2, -1.7]]) L.push([(u * f - n[0] * g) * w, 79 + (v * f - n[1] * g) * w]); } return L; };
    this.shape(cr(1), a, 1.5, 1);
    this.lips(b); this.line([[0, -17], [0, -40], [0, -72]], [3.4, 3.4, 0.3], a);
  },
  half(x, a, b) {
    const E = [[0, 112], [-2, 98], [3, 86], [-3, 73], [2, 62], [-1.5, 50], [1.5, 38], [-1, 24], [1, 12], [-1, 0], [1, -9], [-1, -17], [0.6, -28], [-1, -40], [2.4, -52], [-2, -62], [2, -73], [-1, -84], [1, -98]], L = this.run(E, 0);
    x.save(); x.shadowColor = a; x.shadowBlur = 6; this.poly([...L, [96, -98], [100, -60], [104, -10], [106, 60], [92, 96], [50, 112]]); x.fillStyle = a; x.fill(); x.restore();
    // light that lies on wet latex
    x.save(); this.poly([...L, [100, -96], [106, 60], [50, 112]]); x.clip();
    this.line([[30, 98], [52, 88], [66, 66]], 2.6, "rgba(190,196,220,.5)"); this.line([[50, 12], [62, 15], [74, 24]], 3.2, "rgba(190,196,220,.55)"); this.line([[4, 26], [4.6, 12], [3.4, 2]], 1.7, "rgba(190,196,220,.5)"); this.line([[20, -62], [40, -55], [56, -42]], 1.9, "rgba(190,196,220,.4)"); this.line([[4, -36], [9, -34.6], [13, -31]], 1.6, "rgba(200,206,226,.5)");
    x.restore();
    this.line(E.map(([u, v]) => [u - 2.6, v]), E.map(() => 2), b, 10, 0.3);
    // thorns off the red line, on the bare side
    E.forEach(([u, v], i) => { if (i && i < 17 && i !== 11 && i !== 12) this.shape([[u - 2.4, v + 2], [u - 9 - (i % 2) * 3, v + 3.4], [u - 2.4, v - 2]], b, 0, 1); });
    this.line([[12, 33], [18, 42], [27, 44.5], [36, 41], [52, 47]], [0.8, 2, 2.2, 1.8, 0.3], b); this.line([[13, 30], [20, 25], [30, 25], [38, 31]], 1.5, b);
    x.save(); x.scale(-1, 1); this.soft(25, 34, 18, 12, a, 0.85); this.eye(a, 3, 10); x.restore();
    x.save(); x.beginPath(); x.rect(-30, -45, 29, 40); x.clip(); this.lips(b); x.restore();
  },
  vein(x, a, b) {
    this.two((s) => { this.soft(26, 32, 30, 23, b, 0.75); this.soft(26, 33, 19, 13, a, 0.95); this.eye(a, 3.6, 8); });
    for (const s of [1, -1]) { x.save(); x.scale(s, 1); for (const [c, d, t, l, w] of [[14, 25, -1.9, 22, 2.1], [25, 21, -1.45, 28, 2.8], [35, 24, -0.95, 27, 2.6], [43, 31, -0.2, 24, 2.3], [40, 44, 0.75, 24, 2.3], [26, 47, 1.45, 26, 2.5], [13, 42, 2.0, 19, 1.8]]) this.branch(c, d, t, l, w, a); x.restore(); }
    for (const [c, t, w] of [[-46, 1.35, 2.8], [-24, 1.75, 2.4], [22, 1.4, 2.6], [48, 1.8, 2.8]]) this.branch(c, -96, t, 25, w, a);
    this.lips(a);
  },
  rot(x, a, b) {
    const dk = "#0d0a0b", R = this.R;
    // sick colour in the hollows of her face
    this.two((s) => { this.soft(26, 32, 28, 24, a, 0.95); this.soft(26, 31, 18, 15, "#1c1416", 0.92); this.soft(62, -18, 28, 26, a, 0.85, 0.5); this.soft(74, 70, 24, 32, a, 0.75); });
    this.soft(0, -52, 26, 12, a, 0.6); this.soft(0, 88, 40, 16, a, 0.45);
    // the left cheek has gone: she can be seen grinning through it
    const H = [[19, -23], [27, -15], [38, -12], [47, -4], [60, -1], [70, 6], [73, -5], [79, -14], [70, -23], [66, -35], [56, -38], [48, -46], [38, -41], [27, -39]];
    this.shape(H, this.mix(b, "#ffb0a0", 0.12), 0, 0); this.shape(H.map(([u, v]) => [47 + (u - 47) * 0.9, -21 + (v + 21) * 0.86]), dk);
    x.save(); this.poly(this.run(H.map(([u, v]) => [47 + (u - 47) * 0.9, -21 + (v + 21) * 0.86]), 1)); x.clip();
    this.line([[14, -11], [34, -9], [54, -4], [76, 2]], 9, b); this.line([[14, -42], [34, -42], [54, -35], [74, -24]], 9, this.mix(b, "#000000", 0.3));
    for (let i = 0; i < 9; i++) { const u = 21 + i * 6.3, v = -13 + i * 1.7 - (i > 5 ? 1 : 0); this.tooth(u, v, 0.18, 10.5, 5.7, this.mix("#e0d2ac", "#6d5a34", R() * 0.5)); this.tooth(u + 1, v - 23.5 + i * 0.5, 0.2 + Math.PI, 9.5, 5.4, this.mix("#d8c89e", "#6d5a34", R() * 0.55)); }
    x.restore();
    { const L = this.run(H, 1); this.poly(L); x.lineWidth = 1.7; x.strokeStyle = dk; x.stroke(); }
    // a strand of skin that still holds
    this.line([[44, -9], [46, -22], [43, -43]], [4.6, 2, 4.4], this.mix(b, "#000000", 0.25)); this.drip(38, -41, 26, 2.3, b); this.drip(56, -37, 34, 2.7, b); this.drip(66, -33, 17, 2, b);
    // an old cut over the other eye, sewn
    this.line([[-14, 78], [-21, 60], [-27, 46]], 3.2, b); this.line([[-30, 23], [-36, 8], [-46, -8]], 3, b);
    for (const [u, v, t] of [[-15.5, 74, 0.35], [-18.5, 66, 0.35], [-21.5, 58, 0.35], [-32, 17, 0.4], [-35, 9, 0.45], [-40, 1, 0.5]]) this.line([[u - 6 * Math.cos(t), v + 6 * Math.sin(t)], [u, v], [u + 6 * Math.cos(t), v - 6 * Math.sin(t)]], [1.4, 1.4, 1.4], dk);
    this.lips(this.mix(a, "#1a1012", 0.7));
  },
  clown(x, a, b) {
    const k = "#0c090d";
    this.base(a, 0);
    this.two(() => {
      // a long black diamond through each eye, a thin mad brow over it
      this.soft(26, 34, 24, 20, k, 0.55);
      this.shape([[26, 82], [31, 52], [48, 35], [31.5, 20], [26, -14], [20.5, 20], [6.5, 33], [20, 51]], k, 0, 1);
      this.line([[8, 66], [18, 78], [36, 88], [56, 86]], [1, 3.2, 3, 0.3], b);
      // the mouth goes up into two hooks
      this.shape([[17, -21], [30, -20], [44, -12], [54, 2], [57, 17], [63, 3], [58, -14], [46, -28], [31, -36], [15, -37]], b, 1.4);
      this.shape([[70, 6], [74, -3], [70, -14], [66, -3]], b, 1.1, 1);
    });
    this.shape([[-19, -20], [-7, -13.5], [0, -17], [7, -13.5], [19, -20], [22, -29], [12, -41], [0, -44], [-12, -41], [-22, -29]], b, 1.4);
    this.line([[-52, 6], [-38, -19], [-18, -27], [0, -26.5], [18, -27], [38, -19], [52, 6]], [0.3, 2, 2.6, 2.4, 2.6, 2, 0.3], k);
    // the tip of her nose
    this.shape([[0, 11], [6.5, 7], [9, -1], [6, -7.5], [0, -9], [-6, -7.5], [-9, -1], [-6.5, 7]], b, 1.1); this.soft(-2, 4.5, 3, 2.4, "#ffffff", 0.6);
    this.shape([[0, 103], [7, 90], [0, 74], [-7, 90]], k, 0, 1); this.drip(8, -41, 30, 2.4, b); this.drip(-13, -39, 17, 2, b);
  },
  smiley(x, a, b) {
    const k = "#0b070a", dk = this.mix(a, "#000000", 0.45), R = this.R;
    this.two(() => { this.soft(25, 33, 23, 17, k, 0.92); this.eye(k, 3.4, 13); this.drip(25, 22, 22, 1.9, k); this.soft(62, -4, 22, 22, a, 0.5); });
    // cut open from the corners of her mouth to under her ears
    const U = [[-81, 25], [-66, 0], [-46, -15], [-22, -21], [0, -18.5], [22, -21], [46, -15], [66, 0], [81, 25]], D_ = [[74, -4], [54, -28], [28, -40], [0, -43], [-28, -40], [-54, -28], [-74, -4]];
    this.shape([...U, ...D_], a, 2.6); x.save(); this.poly(this.run([...U.map(([u, v]) => [u * 0.95, v - 2.4]), ...D_.map(([u, v]) => [u * 0.94, v + 3])], 1)); x.fillStyle = "#120509"; x.fill(); x.clip();
    const top = (u) => -19.5 + 0.0068 * u * u - (Math.abs(u) < 12 ? 0 : 1.5), bot = (u) => -42 + 0.0062 * u * u;
    for (let i = -10; i <= 10; i++) { const u = i * 6.7, s = Math.atan(0.0136 * u), l = 14 - Math.abs(i) * 0.5; this.tooth(u, top(u) + 0.5, s, l * (i % 2 ? 1 : 0.86), 6.8, this.mix(b, "#8a6a3c", R() * 0.28), 1); }
    for (let i = -9; i <= 9; i++) { const u = i * 6.5 + 0.1, s = Math.atan(0.0124 * u); this.tooth(u, bot(u) - 0.5, s + Math.PI, 11.5 - Math.abs(i) * 0.45, 6.4, this.mix(b, "#8a6a3c", 0.12 + R() * 0.3), 1); }
    x.restore();
    for (const [u, v, l, w] of [[-58, -26, 34, 2.4], [-34, -38, 24, 2.2], [-12, -42, 34, 2.6], [16, -42, 22, 2.2], [38, -36, 40, 2.7], [62, -20, 26, 2.2]]) { this.drip(u, v, l, w + 1, k); this.drip(u, v, l - 1, w, a); }
  },
  crying(x, a, b) {
    const R = this.R, A_ = (o) => this.mix(a, a, 0, o);
    // red from crying. Black that was rubbed all round her eyes, ran, was wiped and ran again
    this.two(() => { this.soft(27, 26, 36, 26, b, 0.5); this.soft(50, -2, 40, 15, b, 0.34, 0.5); });
    this.soft(0, 0, 10, 10, b, 0.6);
    this.two((s) => {
      this.soft(26, 31, 25, 18, a, 0.95); this.soft(29, 17, 21, 13, a, 0.62, -0.15);
      for (let i = 0; i < 14; i++) { const u = 10 + i * 2.5; this.line([[u, 26], [u + 0.6, 18 - R() * 4], [u + 1.5, 10 - R() * 9]], [3.4, 2.4, 0.2], A_(0.2 + R() * 0.22)); }
      this.eye(a, 3.8, 4);
      // each tear finds its own way: along her nose, over the cheek, round to the jaw
      const T = s > 0 ? [[[15, 25], [12, 12], [13, -2], [18, -12], [21, -24], [19, -40]], [[25, 22], [27, 6], [25, -8], [30, -22], [31, -42], [28, -66]], [[36, 24], [41, 9], [42, -6], [49, -18], [51, -34]]] : [[[13, 26], [13, 13], [10, 3], [14, -9], [16, -17]], [[21, 22], [20, 8], [24, -7], [23, -25], [27, -44], [25, -58]], [[32, 22], [36, 5], [34, -9], [41, -24], [41, -45], [37, -72]], [[41, 28], [47, 16], [50, 1], [58, -9]]];
      T.forEach((P, i) => {
        const w = [2.6, 3.4, 2.8, 2.2][i], [u, v] = P[P.length - 1];
        this.line(P, [w * 2.6, w * 2.2, w * 2.4, w * 1.5, w * 0.6], A_(0.24), 12); this.line(P, [w * 1.7, w * 0.8, w * 1.1, w * 0.6, w * 0.8, w * 0.55], a, 12, 0.4);
        x.beginPath(); x.ellipse(u, v, w * 0.55, w * 0.95, 0, 0, 7); x.fillStyle = a; x.fill();
      });
    });
    // the back of her hand: grey, wiped out to the temple
    x.save(); x.scale(-1, 1); for (let i = 0; i < 12; i++) this.line([[34 + R() * 6, 17 - i * 1.8], [50, 21 - i * 1.7 + R() * 2], [80 - R() * 16, 33 - i * 1.9]], [3, 2.4 + R(), 0.2], A_(0.2 + R() * 0.25)); x.restore();
    // her lipstick went with it
    const lp = this.mix(b, "#4a0610", 0.25); this.soft(8, -27, 36, 16, b, 0.5, -0.2); this.lips(lp, 1.04);
    for (let i = 0; i < 14; i++) this.line([[8, -20 - i * 1.25], [27, -23 - i * 1.2 - R()], [42 + R() * 18, -30 - i * 0.7 - R() * 5]], [2.8, 2 + R(), 0.1], this.mix(lp, lp, 0, 0.4 + R() * 0.35));
  },
  pierrot(x, a, b) {
    this.base(a, 0); const r = "#a50f1c";
    this.two(() => { this.soft(26, 34, 21, 13, b, 0.8); this.eye(b, 2.6, 7); this.line([[25, 92], [26, 70], [25, 46]], [0.2, 2.4, 0.8], b); this.line([[25, 23], [26, 6], [25, -12]], [0.8, 2.4, 0.2], b); });
    // brows that ask for something, high on her forehead
    this.two(() => this.line([[9, 83], [22, 77], [40, 66]], [3.6, 3, 0.2], b));
    // one big tear, one small
    const tear = (u, v, k, c) => { this.shape([[u, v + 15 * k], [u + 3 * k, v + 7 * k], [u + 6.4 * k, v - 1 * k], [u + 4.6 * k, v - 7 * k], [u, v - 9 * k], [u - 4.6 * k, v - 7 * k], [u - 6.4 * k, v - 1 * k], [u - 3 * k, v + 7 * k]], c, 1.2); this.line([[u - 3.2 * k, v + 1 * k], [u - 3.4 * k, v - 2.5 * k], [u - 1.8 * k, v - 5.6 * k]], 1.3 * k, "rgba(255,255,255,.8)"); };
    tear(43, -1, 1.25, r); tear(36, -30, 0.65, r); tear(-41, 6, 0.75, b);
    this.heart(b); this.line([[-6, -27], [0, -26], [6, -27]], 0.9, this.mix(b, "#8a7a80", 0.5));
  },
  doll(x, a, b) {
    const k = "#120b10";
    this.base(a, 1, "#6a4c58");
    this.two(() => { this.soft(52, 0, 24, 19, b, 0.55); this.soft(26, 36, 20, 12, "#5a2c3a", 0.7); this.eye(k, 2.2, 6); this.line([[10, 52], [24, 60], [44, 53]], [1, 2, 0.2], "#3a1c22"); for (const [u, v, t] of [[17, 24, -1.8], [23, 22.4, -1.62], [29, 22.8, -1.4], [35, 25.4, -1.1]]) this.line([[u, v], [u + Math.cos(t) * 4, v + Math.sin(t) * 4], [u + Math.cos(t) * 8, v + Math.sin(t) * 8]], [1.6, 1, 0.1], k); });
    this.heart(b); this.line([[-7, -27], [0, -26], [7, -27]], 1, "#4a0610"); this.line([[-3, -33.5], [0, -34.5], [3, -33.5]], 1.4, "rgba(255,235,235,.75)");
    // a piece is gone over her left eye, one more on the other jaw: black inside, a thick white edge
    for (const H of [[[33, 101], [47, 96], [58, 99], [66, 86], [79, 78], [72, 66], [61, 63], [55, 55], [44, 66], [38, 80], [30, 88]], [[-66, -16], [-55, -21], [-51, -33], [-39, -40], [-46, -51], [-58, -45], [-70, -34]]]) {
      const c = H.reduce(([u, v], [p, q]) => [u + p / H.length, v + q / H.length], [0, 0]);
      this.shape(H, this.mix(a, "#ffffff", 0.6), 1.3, 1); this.shape(H.map(([u, v]) => [c[0] + 0.8 + (u - c[0]) * 0.84, c[1] - 1 + (v - c[1]) * 0.84]), "#090508", 0, 1);
    }
    for (const q of [[55, 55, -2.0, 15, 2], [61, 63, -0.75, 40, 2.3], [30, 88, 2.9, 44, 2.3], [38, 80, -2.5, 26, 1.7], [47, 96, 1.7, 12, 1.6], [48, 21, -1.35, 58, 2.1], [-51, -33, 1.0, 36, 2.1], [-39, -40, 0.1, 26, 1.7], [-66, -16, 1.7, 48, 2.1], [-46, -51, -1.2, 40, 2]]) this.crack(...q, k);
  },
  web(x, a, b) {
    const R = this.R, c = [33, 34], N = 13;
    this.two(() => { this.soft(26, 34, 24, 16, b, 0.75); this.soft(26, 34, 17, 11, a, 0.95); this.eye(a, 3.4, 14); });
    // threads out from her left eye, and the ones between them, sagging inwards
    const T = Array.from({ length: N }, (_, i) => { const t = -2.05 + (i / (N - 1)) * 4.35, l = (58 + (i % 2) * 12 + R() * 5) * (Math.abs(t) > 1.45 ? 0.86 : 1); return [Math.cos(t), Math.sin(t), l]; });
    for (const [u, v, l] of T) this.line([[c[0] + u * 12, c[1] + v * 8], [c[0] + u * l * 0.5, c[1] + v * l * 0.5], [c[0] + u * l, c[1] + v * l]], [2, 1.5, 0.3], a);
    for (let r = 0; r < 5; r++) for (let i = 0; i < N - 1; i++) { const f = 0.3 + r * 0.155 + R() * 0.02, [p, q, l] = T[i], [s, t, m] = T[i + 1], k = f * 0.86; this.line([[c[0] + p * l * f, c[1] + q * l * f], [c[0] + ((p * l + s * m) / 2) * k, c[1] + ((q * l + t * m) / 2) * k], [c[0] + s * m * f, c[1] + t * m * f]], [1.4, 1, 1.4], a); }
    // she lives on the other cheek, on one thread
    x.save(); x.translate(-45, -6); this.line([[4, 32], [1, 20], [0, 8]], [1, 1, 1], a);
    for (const s of [1, -1]) for (const [u, v, p, q] of [[9, 9, 14, 1], [12, 4, 17, -8], [11, -3, 14, -14], [7, -7, 8, -20]]) this.line([[0, 2], [s * u, v], [s * p, q]], [2, 1.7, 0.3], a);
    this.shape([[0, 1], [5.4, -4], [5, -11], [0, -15], [-5, -11], [-5.4, -4]], a); this.shape([[0, 7.5], [3.4, 4], [2.8, 0], [-2.8, 0], [-3.4, 4]], a); this.shape([[0, -7], [2.4, -4], [-2.4, -4]], b, 0, 1); this.shape([[0, -7], [2.4, -11], [-2.4, -11]], b, 0, 1); x.restore();
    this.lips(a); this.line([[0, -17.5], [0, -27], [0, -39]], [3, 5, 1], b);
  },
  sewn(x, a, b) {
    const R = this.R;
    this.two(() => { this.soft(26, 32, 28, 21, a, 0.92); this.shape([[8, 33], [16, 45], [30, 48], [44, 42], [60, 47], [45, 30], [33, 20], [18, 21]], a); this.drip(20, 22, 30, 1.9, a); this.drip(30, 21, 48, 2.3, a, 2); });
    this.soft(0, -28, 40, 17, b, 0.6); this.lips(a, 1.08, 1);
    // the seam runs on over her cheeks
    this.line([[-60, -8], [-42, -20], [-20, -26], [0, -27], [20, -26], [42, -20], [60, -8]], [0.4, 2.6, 2.4, 2.4, 2.4, 2.6, 0.4], a);
    const y = (u) => -27 + 0.0053 * u * u;
    for (let i = -8; i <= 8; i++) { const u = i * 6.7, v = y(u), t = Math.atan(0.0106 * u), l = Math.abs(i) < 4 ? 14 : 10.5, d = (i % 2 ? 1 : -1) * 0.09, p = [-Math.sin(t + d), Math.cos(t + d)];
      for (const [w, c] of [[2.7, "#0a070a"], [1.15, Math.abs(i) < 4 ? "#d8cbb2" : this.mix("#d8cbb2", "#6a4a3a", 0.3)]]) this.line([[u + p[0] * l, v + p[1] * l], [u, v], [u - p[0] * l, v - p[1] * l]], [w, w, w], c, 6, 0.05);
      for (const s of [1, -1]) { x.beginPath(); x.arc(u + p[0] * l * s, v + p[1] * l * s, 1.5, 0, 7); x.fillStyle = b; x.fill(); x.lineWidth = 0.7; x.strokeStyle = "#0a070a"; x.stroke(); if (R() < 0.45 && s < 0) this.drip(u - p[0] * l, v - p[1] * l, 9 + R() * 16, 1.5, b); } }
  },
  kiss(x, a, b) {
    const R = this.R, dk = this.mix(a, "#000000", 0.5);
    this.two(() => { this.soft(25, 34, 20, 13, "#0d0a0e", 0.92); this.eye("#0d0a0e", 3, 15); });
    // dragged from her mouth to her ear
    this.soft(34, -24, 38, 15, a, 0.5, 0.3);
    for (let i = 0; i < 15; i++) { const e = 58 + R() * 26, c = this.mix(a, i % 3 ? dk : b, R() * 0.35, 0.72 + R() * 0.28); this.line([[4, -20 - i * 1.25], [26, -17 - i * 1.5 + R()], [44, -10 - i * 1.4 + R() * 2], [e, 4 - i * 1.7 + R() * 5]], [3.4, 3.6, 2.6 * (0.6 + R() * 0.6), 0.1], c); }
    this.lips(a, 1.1, 1.5); this.line([[-21, -25.5], [-8, -26.5], [0, -26], [9, -26.6], [22, -25]], 1.3, dk); this.line([[-7, -33.5], [0, -35], [7, -33.5]], 1.7, b);
    this.drip(-9, -37, 26, 2.3, a); this.drip(4, -38, 44, 3, a); this.drip(13, -35, 18, 2, a);
    // somebody kissed her on the other cheek
    const g = document.createElement("canvas"); g.width = g.height = 300; const o = this.x, c = g.getContext("2d"); this.x = c; c.setTransform(5, 0, 0, -5, 150, 150);
    this.shape([[-21, 0], [-13, 9], [-6, 13], [0, 10], [6, 13], [13, 9], [21, 0], [10, 2.6], [0, 1.6], [-10, 2.6]], a); this.shape([[-19, -2.6], [-8, -1.6], [0, -2.6], [8, -1.6], [19, -2.6], [11, -11.5], [0, -15], [-11, -11.5]], a);
    c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 17; i++) { const u = -17 + i * 2.15; for (const s of [1, -1]) this.line([[u * 0.8, s * 2.4], [u * 0.95, s * 7], [u * 1.05, s * 14]], 0.5 + R() * 0.75, "rgba(0,0,0,.95)"); }
    this.x = o; x.save(); x.translate(-47, 2); x.rotate(-0.42); x.scale(1, -1); x.drawImage(g, -30, -30, 60, 60); x.restore();
  },
  geisha(x, a, b) {
    const k = "#0d090c";
    this.base(a, 1, "#6e5a62");
    this.two(() => {
      this.soft(38, 38, 28, 16, b, 0.85, 0.2); this.soft(60, 20, 26, 26, b, 0.2);
      this.shape([[33, 28], [42, 31], [60, 45], [72, 60], [55, 50], [40, 43], [33, 41]], b); this.eye(k, 2.2, 13);
      this.shape([[11, 66], [19, 72], [31, 72.5], [41, 66], [31, 67], [20, 65]], k);
    });
    // only the middle of her lips is red, and it has run
    this.heart(b); this.line([[-7, -27], [0, -26], [7, -27]], 1, "#3c040c"); this.drip(3, -36, 46, 2.5, b); this.drip(-3.5, -35, 20, 1.8, b);
    this.drip(26, 24, 62, 2.7, b, 3); this.drip(33, 25, 30, 1.9, b, 3);
    // three petals of the spider lily on her brow
    for (const t of [-0.75, 0, 0.75]) { x.save(); x.translate(0, 80); x.rotate(t); this.shape([[0, 0], [3.6, 9], [2.4, 18], [0, 22], [-2.4, 18], [-3.6, 9]], b, 1); x.restore(); }
    x.beginPath(); x.arc(0, 78, 2.4, 0, 7); x.fillStyle = k; x.fill();
  },
  moth(x, a, b) {
    // it sits on her nose with its wings over her eyes
    x.scale(0.84, 1);
    const bn = "#e2d6bb";
    this.two(() => {
      this.shape([[3, 40], [12, 55], [29, 70], [53, 80], [84, 86], [80, 74], [86, 66], [77, 57], [80, 48], [68, 41], [70, 33], [54, 32], [37, 38], [20, 33], [4, 27]], a, 0, 0); this.shape([[4, 31], [16, 26], [36, 27], [54, 32], [66, 26], [62, 15], [66, 4], [55, 3], [51, -9], [42, -2], [30, -12], [25, 0], [13, 5], [5, 17]], a);
      this.shape([[14, 28], [17, 38], [27, 42.5], [37, 39], [42, 34], [35, 27], [24, 24]], b);
      for (const [p, q, r, s] of [[14, 48, 74, 80], [22, 47, 78, 67], [32, 45, 72, 51]]) this.line([[p, q], [(p + r) / 2 - 2, (q + s) / 2 + 3], [r, s]], [1.5, 1.2, 0.1], b);
      for (const [p, q, r, s] of [[18, 18, 28, -7], [27, 18, 46, -2], [38, 21, 60, 8]]) this.line([[p, q], [(p + r) / 2 + 1, (q + s) / 2], [r, s]], [1.4, 1.1, 0.1], b);
      for (const [u, v] of [[56, 66], [57, 17]]) { x.beginPath(); x.ellipse(u, v, 5, 4.2, 0.3, 0, 7); x.fillStyle = bn; x.fill(); x.beginPath(); x.ellipse(u, v, 2.6, 2.2, 0.3, 0, 7); x.fillStyle = a; x.fill(); }
      this.line([[2, 50], [7, 66], [18, 82], [16, 92]], [1.6, 1.8, 1.4, 0.2], a); for (let i = 0; i < 5; i++) this.line([[7 + i * 2.2, 66 + i * 4.4], [11 + i * 2, 66 + i * 4.8], [14 + i * 2, 65 + i * 5.2]], 0.9, a);
    });
    this.shape([[0, 52], [4.6, 47], [5.6, 36], [4.6, 20], [2.6, 4], [0, -5], [-2.6, 4], [-4.6, 20], [-5.6, 36], [-4.6, 47]], a);
    // the death's head on its back
    this.shape([[0, 47], [4.2, 43.5], [4, 38.5], [2.4, 36], [2, 32.5], [-2, 32.5], [-2.4, 36], [-4, 38.5], [-4.2, 43.5]], bn); for (const s of [1, -1]) { x.beginPath(); x.arc(s * 1.7, 41, 1.25, 0, 7); x.fillStyle = a; x.fill(); } for (const v of [28, 22, 16, 10]) this.line([[-3.6, v], [0, v - 1.6], [3.6, v]], 1.5, b);
    x.scale(1 / 0.84, 1); this.lips(a);
  },
  make(k, a, b) {
    const id = [k, a, b].join();
    let t = this.c.get(id);
    if (t) return this.c.delete(id), this.c.set(id, t), t;
    const cv = document.createElement("canvas"); cv.width = cv.height = this.W;
    const x = (this.x = cv.getContext("2d", { willReadFrequently: true }));
    this.R = this.dice(7 + k.length * 131 + k.charCodeAt(0));
    x.setTransform(this.S, 0, 0, -this.S, this.W / 2, 135 * this.S);
    this[k](x, a, b);
    // the hand of whoever did it: the colour is not the same everywhere, streaks go down. It ends softly on her neck and before her hair
    const D = x.getImageData(0, 0, this.W, this.W), d = D.data, W = this.W, R = this.dice(99), G = Float32Array.from({ length: 65 * 17 }, () => R()), C_ = Float32Array.from({ length: W }, () => R());
    for (let j = 0, o = 0; j < W; j++) {
      const y = 135 - j / this.S, f = y < -78 ? clamp((y + 97) / 19, 0, 1) : 1, v = (j / W) * 16, j0 = Math.min(15, v | 0), g = v - j0;
      for (let i = 0; i < W; i++, o += 4) {
        if (!d[o + 3]) continue;
        const u = (i / W) * 64, i0 = Math.min(63, u | 0), e = u - i0, n = (G[j0 * 65 + i0] * (1 - e) + G[j0 * 65 + i0 + 1] * e) * (1 - g) + (G[(j0 + 1) * 65 + i0] * (1 - e) + G[(j0 + 1) * 65 + i0 + 1] * e) * g, m = 0.93 + 0.1 * n + 0.04 * C_[i], X = Math.abs(i / this.S - 115), s = f * clamp((112 - X) / 12, 0, 1);
        d[o] *= m; d[o + 1] *= m; d[o + 2] *= m; d[o + 3] *= s;
      }
    }
    x.putImageData(D, 0, 0);
    t = new T3.CanvasTexture(cv); t.flipY = false; t.premultiplyAlpha = true; t.magFilter = T3.LinearFilter; t.minFilter = T3.LinearMipmapLinearFilter; t.cv = cv;
    this.c.set(id, t);
    if (this.c.size > 10) { const [o, q] = this.c.entries().next().value; this.c.delete(o); q.dispose(); }
    return t;
  },
};
// two colours for every paint (tint.js asks which ones a piece has)
{
  const was = cpAreas;
  cpAreas = (D, id) => (/^paint/.test(id) ? { one: true, two: true } : was(D, id));
}
// where on the picture every point of her skin lies. b: her body, the first piece in the geometry; the last points are her lips
function faceMap(g, s, b) {
  const k = cpOpt(s, "paint").k, m = FDYE.made[k];
  if (!m || b.l.k !== "body") return null;
  const n = g.attributes.position.count, F = new Float32Array(n * 4), P = b.l.p.P, put = (o, x, y, z, w, r) => { F[o * 4] = Math.atan2(x, z - 0.034) * 0.09; F[o * 4 + 1] = y; F[o * 4 + 2] = w; F[o * 4 + 3] = r; };
  for (let i = 0; i < b.l.p.n; i++) {
    const j = b.mp[i], x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    if (j < 0 || y < 1.37) continue;
    put(j, x, y, z, Math.abs(Math.atan2(x, z - 0.034)) < 1.75 && Math.hypot(x, z - 0.034) < 0.15 ? (y > 1.414 && z > 0.085 || y > 1.44 ? 1 : clamp((0.1 - Math.hypot(x, z - 0.034)) / 0.02, 0, 1)) : 0, 1);
  }
  if (g.lips) for (let i = 0, o = n - LIP_C.length; i < LIP_C.length; i++) put(o + i, LIP_P[i * 3], LIP_P[i * 3 + 1], LIP_P[i * 3 + 2], 1, [0.86, 0.97, 1.07, 0.32, 1.02, 1.18][LIP_C[i]]);
  const hx = (i) => { const o = cpOpt(s, "paint_" + (i + 1)); return o && o.c ? o.c : m[i]; };
  return { k, a: hx(0), b: hx(1), F };
}
// her own brows are covered by a white face
const FP_BROW = /^(skull|clown|pierrot|doll|geisha)$/;
// a rig that wears it
function facePaint(r) {
  const a = A[r.k], g = a && a.g;
  if (!a || !a.fp) return;
  // hands were sewn on behind the rest: nothing is painted on those
  if (!g.attributes.fp) { const n = g.attributes.position.count, F = new Float32Array(n * 4); F.set(a.fp.F.subarray(0, n * 4)); g.setAttribute("fp", new T3.BufferAttribute(F, 4)); }
  r.mat.defines.FPAINT = 1;
  r.mat.uniforms.uFp = { value: FDYE.make(a.fp.k, a.fp.a, a.fp.b) };
}
