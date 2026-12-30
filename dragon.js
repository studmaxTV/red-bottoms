// dragon.js: something long that flies through a map. It follows a closed path but it is shorter than the path, so between the tail and the head
// there is nothing: whoever rides it to the end has to jump. You can stand and grind on its back, you can hang from the chain in its claws, and
// its body is solid from every side
"use strict";
const wyH3 = () => (W.h3 && W.h3.o === W.obj ? W.h3 : (W.h3 = { k: W.map, o: W.obj, mv3: [], pads: [], slow: [], fx: [], n: 0 }));
const wyTx = (k, w, h, f) => { if (!W.tex[k]) W.tex[k] = ctex(cvs(w, h, f)); };
const WYRM = {
  L: [],
  // o: path (closed, world metres), len (part of the path), v (metres a second), R (thickness), red, belly
  make(o) {
    const cv = new T3.CatmullRomCurve3(o.path.map((p) => V3(...p)), true, "centripetal"), N = 900, T = cv.getPoints(N), D = [0];
    for (let i = 1; i <= N; i++) D.push(D[i - 1] + T[i].distanceTo(T[i - 1]));
    const L = D[N], len = L * o.len, S = wyH3(), w = { o, T, D, L, len, NR: Math.round(len / 1.15), NS: 12, R: o.R || 1.3, h: 0 };
    // a point d metres along the path
    w.at = (d, out) => {
      d = ((d % L) + L) % L;
      let a = 0, b = N;
      while (b - a > 1) { const m = (a + b) >> 1; D[m] <= d ? (a = m) : (b = m); }
      return out.lerpVectors(T[a], T[b], (d - D[a]) / (D[b] - D[a] || 1));
    };
    // how thick it is, f from the tail (0) to the head (1)
    w.r = (f) => w.R * Math.min(1, 0.16 + f * 2.3) * (f > 0.965 ? 0.86 : f > 0.86 ? lerp(1, 0.78, (f - 0.86) / 0.105) : 1);
    this.skin();
    this.body(w); this.parts(w); this.lines(w);
    S.fx.push((t, dt) => this.tick(w, t, dt));
    S.wy = w;
    this.tick(w, typeof mclk === "function" ? mclk() : 0, 0);
    return w;
  },
  skin() {
    wyTx("wy_s", 128, 128, (g) => {
      g.fillStyle = "#070103"; g.fillRect(0, 0, 128, 128);
      // overlapping scales of dark lacquer, each with a gold edge and a ridge down its middle
      for (let y = 8; y >= -1; y--) for (let x = -1; x < 9; x++) {
        const a = x * 16 + (y & 1 ? 8 : 0), b = y * 16, i = (((x + 8) % 8) * 7 + ((y + 8) % 8) * 3) % 4;
        g.fillStyle = ["#7d0812", "#5c050e", "#930c18", "#4a040c"][i]; g.strokeStyle = "#070103"; g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a, b + 17, a + 8, b + 24); g.quadraticCurveTo(a + 16, b + 17, a + 16, b); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = "#e0a040"; g.lineWidth = 1.7; g.beginPath(); g.moveTo(a + 2, b + 12); g.quadraticCurveTo(a + 4, b + 18, a + 8, b + 21.5); g.quadraticCurveTo(a + 12, b + 18, a + 14, b + 12); g.stroke();
        g.strokeStyle = "rgba(255,120,90,.35)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a + 8, b + 9); g.lineTo(a + 8, b + 18); g.stroke();
      }
    });
    wyTx("wy_b", 64, 64, (g) => {
      for (let y = 0; y < 4; y++) {
        const l = g.createLinearGradient(0, y * 16, 0, y * 16 + 16);
        l.addColorStop(0, "#c8141f"); l.addColorStop(0.6, "#8c0a14"); l.addColorStop(0.8, "#4a040a"); l.addColorStop(1, "#120203");
        g.fillStyle = l; g.fillRect(0, y * 16, 64, 16); g.fillStyle = "#d59a3c"; g.fillRect(0, y * 16 + 10.5, 64, 1.8);
      }
    });
  },
  // a small sculptor: smooth skins over rings, tubes along a soft curve, and leaves of hair
  clay() {
    const Q = {}, z3 = (a) => V3(a[0], a[1], a[2]);
    const of = (t) => Q[t] || (Q[t] = { p: [], c: [], u: [], i: [] });
    const K_ = {
      Q,
      // rings: lists of points, all as long as each other. col(k, j): colour. A skin always faces outwards
      skin(R_, tex, col, ku = 3, kv = 0.42) {
        // both ends closed
        const cap = (r) => { const m = V3(); for (const v of r) m.add(v); m.multiplyScalar(1 / r.length); return r.map(() => m.clone()); };
        R_ = [cap(R_[0]), ...R_, cap(R_[R_.length - 1])];
        const o = of(tex || "_"), n = R_[0].length, b = o.p.length / 3, c = V3(), I_ = [];
        let vol = 0;
        for (const r of R_) for (const v of r) c.add(v);
        c.multiplyScalar(1 / (n * R_.length));
        R_.forEach((r, k) => { for (let j = 0; j <= n; j++) { const v = r[j % n]; o.p.push(v.x, v.y, v.z); o.c.push(...col(k / (R_.length - 1), j / n), 1); o.u.push((j / n) * ku, -k * kv); } });
        const at = (i, v) => v.set(o.p[(b + i) * 3], o.p[(b + i) * 3 + 1], o.p[(b + i) * 3 + 2]), x = V3(), y = V3(), w = V3();
        for (let k = 0; k < R_.length - 1; k++) for (let j = 0; j < n; j++) { const a = k * (n + 1) + j, d = a + n + 1; I_.push(a, a + 1, d, a + 1, d + 1, d); }
        for (let t = 0; t < I_.length; t += 3) { at(I_[t], x).sub(c); at(I_[t + 1], y).sub(c); at(I_[t + 2], w).sub(c); vol += x.dot(y.cross(w)); }
        for (let t = 0; t < I_.length; t += 3) vol > 0 ? o.i.push(b + I_[t], b + I_[t + 1], b + I_[t + 2]) : o.i.push(b + I_[t], b + I_[t + 2], b + I_[t + 1]);
      },
      // along a curve through P. r(u): how thick, or a list. flat: how thin it is across, up: which way its flat side looks
      tube(P_, r, col, o = {}) {
        const cv = new T3.CatmullRomCurve3(P_.map(z3), false, "centripetal"), n = o.n || P_.length * 4, m = o.m || 8, f = V3(), s = V3(), t = V3(), R_ = [], up = o.up ? z3(o.up) : UP;
        const rad = Array.isArray(r) ? (u) => { const x = u * (r.length - 1), i = Math.min(r.length - 2, Math.floor(x)); return lerp(r[i], r[i + 1], sst(x - i)); } : r;
        for (let k = 0; k <= n; k++) {
          const u = k / n, c = cv.getPoint(u);
          cv.getTangent(u, f); s.crossVectors(f, Math.abs(f.dot(up)) > 0.97 ? V3(1, 0, 0) : up).normalize(); t.crossVectors(s, f);
          const R = Math.max(0.004, rad(u));
          R_.push(Array.from({ length: m }, (_, j) => { const a = (j / m) * 6.2832; return c.clone().addScaledVector(s, Math.cos(a) * R).addScaledVector(t, Math.sin(a) * R * (o.flat || 1)); }));
        }
        this.skin(R_, o.tex, col, o.ku, o.kv);
      },
      // one lock: narrow at the root, full in the middle, a sharp end
      leaf(P_, w, a, b, up) { this.tube(P_, (u) => w * Math.sin(Math.PI * Math.min(1, 0.16 + u * 0.84)) ** 0.8, (u) => a.map((v, i) => lerp(v, b[i], u * u)), { flat: 0.3, m: 6, n: 9, up }); },
      ball(c, r, col, q = [1, 1, 1]) { const R_ = []; for (let k = 0; k <= 8; k++) { const a = (k / 8) * Math.PI; R_.push(Array.from({ length: 10 }, (_, j) => { const g = (j / 10) * 6.2832; return V3(c[0] + Math.cos(g) * Math.sin(a) * r * q[0], c[1] + Math.sin(g) * Math.sin(a) * r * q[1], c[2] + Math.cos(a) * r * q[2]); })); } this.skin(R_, null, () => col); },
      done(k = 1) {
        const G = new T3.Group();
        for (const t in Q) {
          const o = Q[t], g = new T3.BufferGeometry();
          g.setAttribute("position", new T3.Float32BufferAttribute(o.p, 3)); g.setAttribute("acol", new T3.Float32BufferAttribute(o.c, 4)); g.setAttribute("uv", new T3.Float32BufferAttribute(o.u, 2));
          g.setIndex(o.i); g.computeVertexNormals();
          // the seam of a skin: both edges get the same light
          const N = g.attributes.normal, seen = new Map();
          for (let i = 0; i < N.count; i++) { const h = [0, 1, 2].map((q) => Math.round(o.p[i * 3 + q] * 2e3)).join(), a = seen.get(h); a ? a.push(i) : seen.set(h, [i]); }
          for (const a of seen.values()) if (a.length > 1) { let x = 0, y = 0, z = 0; for (const i of a) (x += N.getX(i)), (y += N.getY(i)), (z += N.getZ(i)); const l = Math.hypot(x, y, z) || 1; for (const i of a) N.setXYZ(i, x / l, y / l, z / l); }
          const m = new T3.Mesh(g, ps2(t === "_" ? null : W.tex[t], { side: T3.FrontSide }));
          m.frustumCulled = false; m.own = 1; m.scale.setScalar(k); G.add(m);
        }
        W.obj.add(G);
        return G;
      },
    };
    return K_;
  },
  mesh(n, tex, side) {
    const g = new T3.BufferGeometry(), at = (k, s) => { const a = new T3.BufferAttribute(new Float32Array(n * s), s); a.setUsage(T3.DynamicDrawUsage); g.setAttribute(k, a); return a.array; };
    const P_ = at("position", 3), N_ = at("normal", 3), C_ = at("acol", 4), U_ = at("uv", 2);
    const m = new T3.Mesh(g, ps2(W.tex[tex], { side: side ? T3.DoubleSide : T3.FrontSide }));
    m.frustumCulled = false; m.own = 1; W.obj.add(m);
    return { m, g, P: P_, N: N_, C: C_, U: U_ };
  },
  body(w) {
    const { NR, NS } = w, n = (NR + 1) * (NS + 1);
    // back and sides in scales, the underside in plates
    for (const [k, tex, a0, a1] of [["top", "wy_s", -0.68, 0.68], ["bot", "wy_b", 0.68, 1.32]]) {
      const q = (w[k] = this.mesh(n, tex)), I_ = [];
      q.a0 = a0; q.a1 = a1;
      for (let i = 0; i <= NR; i++) for (let j = 0; j <= NS; j++) {
        const v = i * (NS + 1) + j;
        q.U[v * 2] = k === "top" ? (j / NS) * 3 : j / NS; q.U[v * 2 + 1] = -i * (k === "top" ? 0.42 : 0.5);
        const s = k === "top" ? 0.42 + 0.4 * Math.max(0, Math.cos((j / NS - 0.5) * 3)) : 0.42 + 0.12 * Math.abs(j / NS - 0.5);
        q.C[v * 4] = q.C[v * 4 + 1] = q.C[v * 4 + 2] = s; q.C[v * 4 + 3] = 1;
        if (i < NR && j < NS) I_.push(v, v + 1, v + NS + 1, v + 1, v + NS + 2, v + NS + 1);
      }
      q.g.setIndex(I_);
    }
    // a comb of curved spines down its back, bigger towards the head
    const F = (w.F = []);
    for (let i = 2; i < NR - 1; i++) { const f = i / NR; F.push([i, 0, (0.62 + 0.75 * sst(clamp((f - 0.45) / 0.5, 0, 1)) + (i & 1 ? 0.16 : 0)) * w.r(f), f]); }
    const q = (w.fin = this.mesh(F.length * 5, null, 1)), I_ = [];
    F.forEach((_, i) => { const a = i * 5; I_.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, a + 2, a + 3, a + 4); [[0.05, 0.01, 0.015], [0.05, 0.01, 0.015], [0.16, 0.01, 0.02], [0.16, 0.01, 0.02], [0.42, 0.22, 0.06]].forEach((c, k) => q.C.set([...c, 1], (a + k) * 4)); });
    q.g.setIndex(I_);
  },
  // things that are built once and carried along: head, legs, tail, the chain under it
  parts(w) {
    const z = w.R, BO = [0.5, 0.43, 0.33], BD = [0.12, 0.07, 0.055], BK = [0.03, 0.008, 0.016], RD = [0.34, 0.014, 0.03], DR = [0.13, 0.006, 0.016], GO = [0.5, 0.27, 0.07], c1 = (a) => () => a, mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
    // ---- the head, looking down +z, in thicknesses of its neck
    {
      const C = this.clay(), M = 20;
      // rings: how far along, half as wide, top, bottom. The top is a flat bow, the cheeks stand out low
      const loft = (S_, tex, col, sq = 0.82, k = 4) => {
        const at = (i, q) => { const a = S_[Math.max(0, Math.min(S_.length - 1, i))]; return a[q]; }, R_ = [], n = (S_.length - 1) * k;
        for (let i = 0; i <= n; i++) {
          const x = i / k, j = Math.min(S_.length - 2, Math.floor(x)), u = x - j, v = [0, 1, 2, 3].map((q) => { const a = at(j - 1, q), b = at(j, q), c = at(j + 1, q), d = at(j + 2, q); return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); });
          const my = (v[2] + v[3]) / 2, hy = (v[2] - v[3]) / 2;
          R_.push(Array.from({ length: M }, (_, m) => { const a = (m / M) * 6.2832 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return V3(Math.sign(c) * Math.abs(c) ** sq * v[1], my + Math.sign(s) * Math.abs(s) ** sq * hy, v[0]); }));
        }
        C.skin(R_, tex, col, 4, 0.22);
      };
      // skull and upper jaw: a high forehead, a dip, a nose that swells up again
      loft([[-1.1, 0.84, 0.86, -0.86], [-0.5, 0.98, 1.02, -0.86], [0.1, 1.06, 1.08, -0.6], [0.65, 0.96, 1.0, -0.42], [1.15, 0.7, 0.68, -0.4], [1.75, 0.54, 0.4, -0.42], [2.4, 0.52, 0.4, -0.44], [2.95, 0.6, 0.56, -0.42], [3.35, 0.46, 0.46, -0.4], [3.58, 0.16, 0.12, -0.22]], "wy_s", (k, j) => { const v = 0.5 + 0.35 * Math.max(0, Math.sin((j - 0.25) * 6.2832)); return [v, v, v]; });
      // lower jaw, open
      loft([[0.0, 0.7, -0.5, -1.0], [0.6, 0.72, -0.72, -1.22], [1.3, 0.52, -1.02, -1.42], [2.1, 0.42, -1.3, -1.62], [2.7, 0.36, -1.42, -1.72], [3.0, 0.12, -1.46, -1.62]], "wy_b", () => [0.42, 0.42, 0.42]);
      // the inside of the mouth and the tongue
      loft([[0.1, 0.62, -0.4, -0.85], [0.8, 0.56, -0.38, -1.0], [1.6, 0.4, -0.4, -1.12], [1.9, 0.1, -0.5, -0.9]], null, c1([0.12, 0.004, 0.012]));
      C.tube([[0, -0.86, 0.9], [0, -0.98, 1.8], [0, -0.86, 2.6], [0, -0.96, 3.3], [0.08, -1.2, 3.8]], [0.24, 0.24, 0.2, 0.13, 0.01], c1([0.4, 0.02, 0.045]), { flat: 0.4 });
      // a comb on the nose
      for (let i = 0; i < 3; i++) C.leaf([[0, 0.48 - i * 0.04, 2.9 - i * 0.45], [0, 0.86 - i * 0.04, 2.66 - i * 0.45], [0, 1.04 - i * 0.08, 2.2 - i * 0.45]], 0.17, DR, GO, [1, 0, 0]);
      for (const g of [1, -1]) {
        const p = (x, y, l) => [g * x, y, l];
        C.ball(p(0.78, -0.2, 0.18), 0.52, [0.15, 0.007, 0.016], [0.75, 0.85, 1.1]); // cheek
        // lips: gold, in a snarl from the corner of the mouth up round the nose, and along the lower jaw
        C.tube([p(0.98, -0.62, 0.1), p(0.92, -0.34, 0.7), p(0.62, -0.34, 1.4), p(0.53, -0.46, 2.1), p(0.58, -0.36, 2.8), p(0.36, -0.42, 3.4), p(0.0, -0.36, 3.58)], [0.09, 0.09, 0.07, 0.06, 0.075, 0.065, 0.05], c1(GO), { n: 26, m: 7 });
        C.tube([p(0.94, -0.66, 0.1), p(0.72, -0.82, 0.9), p(0.48, -1.12, 1.7), p(0.38, -1.4, 2.6), p(0, -1.46, 3.02)], [0.075, 0.065, 0.055, 0.055, 0.04], c1(GO), { n: 20, m: 6 });
        // the eye lies deep under an angry brow that ends in a flame
        C.ball(p(0.72, 0.52, 0.98), 0.3, BK, [0.8, 0.8, 1.2]);
        C.ball(p(0.86, 0.5, 1.06), 0.17, [1.6, 0.95, 0.12], [0.7, 0.8, 1.2]);
        C.ball(p(0.965, 0.5, 1.08), 0.075, [0.02, 0, 0], [0.5, 1.6, 0.7]);
        C.tube([p(0.4, 0.46, 1.62), p(0.72, 0.66, 1.32), p(0.98, 0.86, 0.82), p(1.02, 1.0, 0.3), p(1.1, 1.3, -0.2)], [0.08, 0.2, 0.24, 0.17, 0.02], (u) => mixc(DR, RD, u), { n: 18 });
        C.leaf([p(0.9, 0.95, 0.7), p(1.12, 1.4, 0.4), p(1.18, 1.75, -0.2)], 0.19, RD, GO, [1, 0, 0]);
        C.leaf([p(0.78, 0.9, 1.05), p(0.92, 1.3, 0.85), p(0.95, 1.55, 0.4)], 0.15, RD, GO, [1, 0, 0]);
        C.tube([p(0.82, 0.3, 1.34), p(0.95, 0.27, 1.0), p(0.98, 0.36, 0.62)], [0.03, 0.08, 0.03], c1(GO), { m: 6 });
        // nostrils
        C.ball(p(0.34, 0.42, 3.06), 0.22, [0.16, 0.008, 0.018], [1, 0.75, 1.5]);
        C.ball(p(0.44, 0.44, 3.24), 0.1, [0.01, 0, 0.004], [1, 0.55, 1.1]);
        // teeth: long ones in front and at the corner
        [[0.52, 0.8, 0.3], [0.5, 1.2, 0.26], [0.47, 1.6, 0.3], [0.45, 2.0, 0.24], [0.46, 2.4, 0.32], [0.48, 2.85, 0.68], [0.24, 3.3, 0.36]].forEach(([x, l, h]) => C.tube([p(x, -0.38, l), p(x + 0.04, -0.38 - h * 0.6, l + 0.02), p(x, -0.38 - h, l - 0.12)], [0.1, 0.075, 0.004], c1(BO), { m: 6, n: 6 }));
        [[0.56, 1.0, -0.86, 0.24], [0.44, 1.4, -1.02, 0.24], [0.38, 1.85, -1.18, 0.26], [0.32, 2.6, -1.4, 0.58], [0.12, 2.86, -1.42, 0.26]].forEach(([x, l, y, h]) => C.tube([p(x, y, l), p(x + 0.05, y + h * 0.6, l + 0.04), p(x + 0.02, y + h, l - 0.06)], [0.09, 0.065, 0.004], c1(BO), { m: 6, n: 6 }));
        // antlers: thick, bent back, knots at the root, two branches
        const horn = (u) => mixc(BD, BO, sst(u * 1.5));
        C.tube([p(0.46, 0.9, 0.15), p(0.62, 1.5, -0.35), p(0.8, 1.75, -1.2), p(1.05, 2.1, -2.1), p(1.0, 2.85, -2.7), p(0.78, 3.4, -2.75)], (u) => (0.27 - 0.2 * u) * (1 + 0.1 * Math.sin(u * 46) * (1 - u)) * (u > 0.94 ? (1 - u) / 0.06 : 1), horn, { n: 40, m: 9 });
        C.tube([p(0.72, 1.62, -0.75), p(1.15, 2.0, -0.7), p(1.35, 2.6, -0.95)], [0.17, 0.12, 0.004], horn, { n: 10 });
        C.tube([p(1.02, 2.02, -1.95), p(1.55, 2.2, -2.3), p(1.85, 2.7, -2.75)], [0.14, 0.1, 0.004], horn, { n: 10 });
        // an ear
        C.leaf([p(0.95, 0.55, -0.15), p(1.5, 0.75, -0.6), p(1.95, 0.7, -1.25)], 0.3, DR, GO);
        // whiskers: one long soft line from the nose, a short one under it
        C.tube([p(0.5, 0.18, 3.1), p(1.05, 0.2, 3.7), p(1.9, 0.75, 3.75), p(2.5, 0.7, 2.7), p(2.45, 0.1, 1.4), p(2.9, -0.1, 0.1), p(3.5, 0.55, -1.0), p(3.3, 1.1, -2.4)], (u) => 0.065 * (1 - u) ** 0.7 + 0.008, (u) => mixc(GO, [0.3, 0.02, 0.03], u), { n: 44, m: 6 });
        C.tube([p(0.4, -1.3, 2.7), p(0.9, -1.5, 3.0), p(1.3, -2.0, 2.4), p(1.15, -2.4, 1.3), p(1.5, -2.7, 0.3)], (u) => 0.045 * (1 - u) + 0.006, (u) => mixc(GO, [0.3, 0.02, 0.03], u), { n: 24, m: 6 });
        // the mane: three rows of locks from its jaw to its crown, each row longer and further back
        for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) {
          const a = -1.35 + i * 0.42 + (row & 1) * 0.2, c = Math.cos(a), s = Math.sin(a), l = 1.5 + row * 0.55 + ((i * 5 + row * 3) % 4) * 0.22, b = -0.05 - row * 0.5, q = (row + i) % 3;
          C.leaf([p(c * 0.86, s * 0.86, b), p(c * 1.45, s * 1.4 + 0.05, b - l * 0.3), p(c * 1.72, s * 1.62 + 0.1, b - l * 0.7), p(c * 1.65, s * 1.6 + 0.34, b - l * 1.15)], 0.3, q ? DR : BK, q === 1 ? GO : q ? [0.42, 0.035, 0.03] : RD, [c * g, s, 0]);
        }
      }
      // the crest between the horns, the beard on its chin
      for (let i = 0; i < 4; i++) C.leaf([[0, 0.95, 0.1 - i * 0.4], [0, 1.6, -0.4 - i * 0.45], [0, 1.85 - i * 0.08, -1.2 - i * 0.5]], 0.28, DR, i & 1 ? GO : [0.42, 0.035, 0.03], [1, 0, 0]);
      for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.11, l = 2.75 - Math.abs(i - 3) * 0.32; C.leaf([[x, -1.55, l], [x * 1.7, -2.05, l - 0.18], [x * 2, -2.6 + Math.abs(i - 3) * 0.12, l - 0.75]], 0.15, i & 1 ? BK : DR, i & 1 ? RD : GO, [0, 0, 1]); }
      w.head = C.done(z * 1.18);
    }
    // ---- four legs, muscle at the shoulder, claws closed round the chain, flames at the joints
    w.legs = [0.8, 0.8, 0.36, 0.36].map((f, i) => {
      const g = i & 1 ? -1 : 1, r = w.r(f), C = this.clay(), sc = (k) => { return [0.4, 0.4, 0.4]; };
      C.tube([[g * r * 0.45, r * 0.1, 0.2 * z], [g * r * 1.1, -r * 0.25, -0.1 * z], [g * r * 1.45, -r * 0.75, -0.7 * z], [g * r * 1.25, -r * 1.1, -0.35 * z], [g * r * 0.7, -r - 0.42, 0.3 * z], [g * r * 0.3, -r - 0.5, 0.6 * z]], [0.5 * z, 0.62 * z, 0.4 * z, 0.3 * z, 0.23 * z, 0.27 * z], sc, { tex: "wy_s", n: 22, m: 12, ku: 3, kv: 0.3 });
      for (const k of [-0.7, -0.1, 0.5, 1.1]) {
        const a = (0.6 + k * 0.42) * z, x = g * r;
        C.tube([[x * 0.3, -r - 0.46, (0.55 + k * 0.2) * z], [x * 0.12, -r - 0.3, a], [-x * 0.14, -r - 0.44, a + 0.02], [-x * 0.22, -r - 0.68, a]], [0.17 * z, 0.16 * z, 0.13 * z, 0.1 * z], c1([0.2, 0.01, 0.02]), { n: 10 });
        C.tube([[-x * 0.21, -r - 0.62, a], [-x * 0.2, -r - 0.9, a + 0.02], [-x * 0.02, -r - 1.12, a]], [0.1 * z, 0.075 * z, 0.004], c1(BO), { n: 7, m: 6 });
      }
      for (let k = 0; k < 5; k++) C.leaf([[g * r * 1.32, -r * 0.62, -0.55 * z], [g * r * (1.62 + k * 0.05), -r * (0.62 - k * 0.2), (-1.25 - k * 0.06) * z], [g * r * (1.66 + k * 0.1), -r * (0.5 - k * 0.42), (-2.1 - (k % 2) * 0.5) * z]], 0.24 * z, k & 1 ? BK : DR, k & 1 ? RD : GO, [1, 0, 0]);
      return { f, g: C.done() };
    });
    // ---- the tail ends in a fan of flames
    { const C = this.clay(); for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.2832, c = Math.cos(a) * 0.6, s = Math.sin(a), l = (2.3 + (i % 3) * 0.7 + s * 0.8) * z; C.leaf([[c * 0.08, s * 0.08, 0.5 * z], [c * 0.5 * z, s * 0.6 * z, -l * 0.35], [c * 0.75 * z, s * 1.0 * z, -l * 0.7], [c * 0.5 * z, (s * 0.9 + 0.35) * z, -l]], 0.3 * z, i & 1 ? DR : BK, i % 3 ? RD : GO, [c, s, 0]); } w.tail = C.done(); }
    // the chain it carries
    const n = Math.round((w.len * 0.81) / 0.62), g = new T3.TorusGeometry(0.2, 0.062, 5, 9).scale(1, 1.55, 1), m = new T3.InstancedMesh(g, new T3.MeshBasicMaterial({ color: 0x8a5a1e }), n);
    m.frustumCulled = false; m.own = 1; W.obj.add(m); w.ch = m; w.chn = n;
  },
  lines(w) {
    const mk_ = (n, len, o) => { rail(Array.from({ length: n }, (_, i) => [0, 60, (i * len) / (n - 1)])); const r = W.rails[W.rails.length - 1]; Object.assign(r, { legs: 1, ck: 1, held: 1, cv: w.o.v, dyn: 1, top: 8.5 }, o); return r; };
    w.back = mk_(90, w.len * 0.86, { nh: 1 });
    w.und = mk_(88, w.len * 0.81, { uo: 1 });
    // two lines on one animal. From above you land on its back, from below you hook the chain, and the way from one to the other goes round its side
    w.back.wy = w.und.wy = w; w.back.pair = w.und; w.und.pair = w.back;
    w.back.e = [0.08, 0.94]; w.und.e = [0.12, 0.93];
    w.mid = (p) => { let b = 1e9, y = 0; const S = w.sp; for (let i = 0; i <= w.NR; i++) { const d = (S[i * 3] - p.x) ** 2 + (S[i * 3 + 1] - p.y) ** 2 + (S[i * 3 + 2] - p.z) ** 2; if (d < b) (b = d), (y = S[i * 3 + 1]); } return y; };
    w.side = (r, p) => (p.y > w.mid(p)) === (r === w.back);
  },
  // the frame at d metres along the path: forward, her right, up
  frame(w, d, f, s, u, p) { w.at(d, p); w.at(d + 0.6, f).sub(p).normalize(); s.crossVectors(f, UP).normalize(); u.crossVectors(s, f); },
  tick(w, t, dt) {
    const { NR, NS, len } = w, h0 = (w.h = ((t * w.o.v) % w.L) + 0), f = this.f || (this.f = V3()), s = this.s || (this.s = V3()), u = this.u || (this.u = V3()), p = this.p || (this.p = V3()), n = this.n || (this.n = V3());
    w.sp = w.sp || new Float32Array((NR + 1) * 3);
    let fi = 0;
    // it breathes and bends a little on its way
    const wob = (d) => 0.32 * Math.sin(d * 0.22 - t * 1.6);
    for (let i = 0; i <= NR; i++) {
      const e = i / NR, d = h0 - len * (1 - e), r = w.r(e);
      this.frame(w, d, f, s, u, p); p.addScaledVector(u, wob(d));
      w.sp.set([p.x, p.y, p.z], i * 3);
      for (const q of [w.top, w.bot]) for (let j = 0; j <= NS; j++) {
        const a = Math.PI * (q.a0 + ((q.a1 - q.a0) * j) / NS), c = Math.sin(a), k = Math.cos(a), v = (i * (NS + 1) + j) * 3;
        n.copy(s).multiplyScalar(c).addScaledVector(u, k);
        q.N[v] = n.x; q.N[v + 1] = n.y; q.N[v + 2] = n.z; q.P[v] = p.x + n.x * r; q.P[v + 1] = p.y + n.y * r * 1.06; q.P[v + 2] = p.z + n.z * r;
      }
      for (; fi < w.F.length && w.F[fi][0] === i; fi++) {
        // where she rides the comb lies down, or it would go through her legs
        const pr = P.rail && P.rail.r === w.back ? Math.abs(e - lerp(0.08, 0.94, P.rail.s / w.back.len)) * len : 99;
        const l = w.F[fi][2] * lerp(0.1, 1, sst(clamp((pr - 1.4) / 2.2, 0, 1))), v = fi * 15, q = w.fin, sw = 0.12 * Math.sin(t * 3 + i * 0.5) * l;
        // foot before, foot behind, two in the middle, the tip bent back
        [[0.62, 0.93, 0], [-0.55, 0.93, 0], [0.12, 1, 0.55], [-0.62, 1, 0.42], [-1.15, 1, 0.92]].forEach(([b, o, y], j) => { const h = r * o + l * y, m = j < 2 ? b : b * Math.max(0.6, l * 0.8); for (let x = 0; x < 3; x++) { const X = "xyz"[x]; q.P[v + j * 3 + x] = p[X] + u[X] * h * (j < 2 ? 1.06 : 1) + f[X] * m + s[X] * (j === 4 ? sw : 0); q.N[v + j * 3 + x] = s[X]; } });
      }
    }
    for (const q of [w.top, w.bot, w.fin]) (q.g.attributes.position.needsUpdate = true), (q.g.attributes.normal.needsUpdate = true);
    const M = this.M || (this.M = new T3.Matrix4()), set = (g, d) => { this.frame(w, d, f, s, u, p); p.addScaledVector(u, wob(d)); M.makeBasis(n.copy(s).negate(), u, f); g.quaternion.setFromRotationMatrix(M); g.position.copy(p); };
    set(w.head, h0 + 0.35 * w.R); set(w.tail, h0 - len + 0.4);
    for (const l of w.legs) set(l.g, h0 - len * (1 - l.f));
    // the lines that go with it
    const mv = (r, e0, e1, up) => { const N = r.p.length; r.b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; r.p.forEach((v, i) => { const e = lerp(e0, e1, i / (N - 1)), d = h0 - len * (1 - e); this.frame(w, d, f, s, u, p); v.copy(p).addScaledVector(u, wob(d) + (up > 0 ? w.r(e) * 1.06 + 0.02 : -w.r(e) - 0.72)); const b = r.b; b[0] = Math.min(b[0], v.x - 1.2); b[1] = Math.max(b[1], v.x + 1.2); b[2] = Math.min(b[2], v.z - 1.2); b[3] = Math.max(b[3], v.z + 1.2); b[4] = Math.min(b[4], v.y - 1.2); b[5] = Math.max(b[5], v.y + 1.3); }); for (let i = 1; i < N; i++) r.L[i] = r.L[i - 1] + r.p[i].distanceTo(r.p[i - 1]); r.len = r.L[N - 1]; };
    mv(w.back, 0.08, 0.94, 1); mv(w.und, 0.12, 0.93, -1);
    { const Q_ = this.q || (this.q = new T3.Quaternion()), o1 = this.o1 || (this.o1 = V3(1, 1, 1)), R_ = w.und; for (let i = 0; i < w.chn; i++) { const d = (i / (w.chn - 1)) * R_.len; railP(R_, d, p); railT(R_, Math.min(d, R_.len - 0.05), f); s.crossVectors(f, UP).normalize(); if (i & 1) s.crossVectors(s, f).normalize(); n.crossVectors(f, s).negate(); M.makeBasis(s, f, n); Q_.setFromRotationMatrix(M); w.ch.setMatrixAt(i, M.compose(p, Q_, o1)); } w.ch.instanceMatrix.needsUpdate = true; }
    if (dt > 0) this.solid(w);
  },
  // nobody goes into it: not from the side, not from below, not on a hook
  solid(w) {
    const E = [P, ...EN], S = w.sp, n = w.NR;
    for (const e of E) {
      if (e.dead || e.net || (e === P && (!P.alive || (P.rail && (P.rail.r === w.back || P.rail.r === w.und))))) continue;
      const hs = e === P ? [0.35, 1.0, 1.65] : [0.5, 1.3], R_ = 0.36;
      for (const h of hs) {
        const x = e.pos.x, y = e.pos.y + h, z = e.pos.z;
        let b = 1e9, k = 0;
        for (let i = 0; i <= n; i++) { const d = (S[i * 3] - x) ** 2 + (S[i * 3 + 1] - y) ** 2 + (S[i * 3 + 2] - z) ** 2; if (d < b) (b = d), (k = i); }
        const r = (k === n ? 1.7 * w.R : w.r(k / n)) + R_, l = Math.sqrt(b);
        if (l >= r) continue;
        const nx = l ? (x - S[k * 3]) / l : 0, ny = l ? (y - S[k * 3 + 1]) / l : 1, nz = l ? (z - S[k * 3 + 2]) / l : 0, m = r - l;
        e.pos.x += nx * m; e.pos.y += ny * m; e.pos.z += nz * m;
        if (e === P && P.rail) { P.rail = null; P.railCd = 0.4; P.air = 1; }
        if (e === P && P.grab) P.grab = null;
        const v = e.vel.x * nx + e.vel.y * ny + e.vel.z * nz;
        if (v < 0) { e.vel.x -= nx * v; e.vel.y -= ny * v; e.vel.z -= nz * v; }
        // on its back: she can jump off again
        if (e === P && ny > 0.6 && P.vel.y <= 0.5) { P.dj = djMax(); P.dashN = dashMax(); P.air = 0.02; P.airT = 0.05; }
      }
    }
  },
};
// ---------------------------------------------------------------- Lantern Shrine: through the whole garden, over the gates, round the hall and past both islands
{
  const f0 = FIXM.shrine;
  FIXM.shrine = () => {
    f0 && f0();
    WYRM.make({ v: 8.5, len: 0.44, R: 1.3, path: [[-6, 8, -43], [-26, 5.5, -38], [-39, 4.4, -18], [-39, 5, 6], [-28, 9, 22], [-8, 13.5, 12], [6, 14, -4], [22, 10.5, -20], [38, 5.5, -23], [40, 4.4, 0], [37, 6, 21], [22, 8, 39], [3, 9, 44], [-17, 10, 41], [-31, 14, 28], [-21, 19, 17], [0, 20.5, 8], [19, 19.5, -10], [11, 14, -32]] });
  };
}
