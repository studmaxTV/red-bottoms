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
    w.r = (f) => w.R * Math.min(1, 0.06 + f * 2.6) * (f > 0.965 ? 0.86 : f > 0.86 ? lerp(1, 0.78, (f - 0.86) / 0.105) : 1);
    this.skin();
    this.body(w); this.parts(w); this.lines(w);
    S.fx.push((t, dt) => this.tick(w, t, dt));
    S.wy = w;
    this.tick(w, typeof mclk === "function" ? mclk() : 0, 0);
    return w;
  },
  skin() {
    wyTx("wy_s", 128, 128, (g) => {
      g.fillStyle = "#1a0306"; g.fillRect(0, 0, 128, 128);
      // overlapping scales, a dark edge and one lit rim on each
      for (let y = 8; y >= -1; y--) for (let x = -1; x < 9; x++) {
        const a = x * 16 + (y & 1 ? 8 : 0), b = y * 16;
        g.fillStyle = ["#a30c18", "#8a0813", "#b8121f", "#760610"][(x * 7 + y * 3 + 40) % 4]; g.strokeStyle = "#160205"; g.lineWidth = 2.4;
        g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a, b + 17, a + 8, b + 23); g.quadraticCurveTo(a + 16, b + 17, a + 16, b); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = "#e8a13c"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a + 3, b + 14); g.quadraticCurveTo(a + 5, b + 19, a + 8, b + 20.5); g.stroke();
      }
    });
    wyTx("wy_b", 64, 64, (g) => {
      g.fillStyle = "#d9c49a"; g.fillRect(0, 0, 64, 64);
      for (let y = 0; y < 4; y++) { g.fillStyle = y & 1 ? "#cdb388" : "#e2cfa8"; g.fillRect(0, y * 16, 64, 14); g.fillStyle = "#3a1712"; g.fillRect(0, y * 16 + 13, 64, 3); g.fillStyle = "#a58a62"; g.fillRect(0, y * 16 + 10, 64, 2); }
    });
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
        const s = k === "top" ? 0.36 + 0.34 * Math.max(0, Math.cos((j / NS - 0.5) * 3)) : 0.3 + 0.12 * Math.abs(j / NS - 0.5);
        q.C[v * 4] = q.C[v * 4 + 1] = q.C[v * 4 + 2] = s; q.C[v * 4 + 3] = 1;
        if (i < NR && j < NS) I_.push(v, v + 1, v + NS + 1, v + 1, v + NS + 2, v + NS + 1);
      }
      q.g.setIndex(I_);
    }
    // the mane: flames of black and red hair standing on its spine, and fins low on the sides
    const F = (w.F = []);
    for (let i = 2; i < NR - 2; i++) { const f = i / NR; F.push([i, 0, (f > 0.8 ? 2.1 : 1.15) * w.r(f), f]); if (f > 0.84) F.push([i, 0.5, 1.7 * w.r(f), f], [i, -0.5, 1.7 * w.r(f), f]); if (i % 6 === 0) F.push([i, 1.75, 0.8 * w.r(f), f], [i, -1.75, 0.8 * w.r(f), f]); }
    const q = (w.fin = this.mesh(F.length * 3, null, 1)), I_ = [];
    F.forEach((_, i) => { I_.push(i * 3, i * 3 + 1, i * 3 + 2); for (let k = 0; k < 3; k++) { const v = i * 3 + k, t = k === 2; q.C.set(t ? [0.95, 0.2, 0.05, 1] : [0.07, 0.015, 0.04, 1], v * 4); } });
    q.g.setIndex(I_);
  },
  // things that are built once and carried along: head, legs, the chain under it
  part(f) { const q = W.q, h = W.halo, c = W.col, r = W.rails, g = new T3.Group(); W.q = {}; W.halo = []; W.col = []; W.rails = []; f(); bake(W.q, g); W.q = q; W.halo = h; W.col = c; W.rails = r; g.traverse((m) => m.isMesh && (m.frustumCulled = false)); W.obj.add(g); return g; },
  parts(w) {
    const RD_ = [0.62, 0.04, 0.07], GO = [1.3, 0.75, 0.22], BO = [1.05, 0.95, 0.76], BK = [0.09, 0.03, 0.06], z = w.R;
    // looking down +z
    w.head = this.part(() => {
      const p = (x, y, l) => [x * z, y * z, l * z];
      tubeq([p(0, 0, -0.9), p(0, 0.08, 0), p(0, 0.16, 0.8), p(0, 0.02, 1.7), p(0, -0.1, 2.5), p(0, -0.16, 2.95)], [0.8 * z, 1.0 * z, 0.86 * z, 0.6 * z, 0.5 * z, 0.28 * z], "wy_s", {}, 12);
      tubeq([p(0, -0.5, 0.3), p(0, -0.95, 1.2), p(0, -1.05, 2.1), p(0, -0.98, 2.6)], [0.55 * z, 0.46 * z, 0.34 * z, 0.14 * z], "wy_b", {}, 9);
      tubeq([p(0, -0.42, 0.7), p(0, -0.62, 2.2)], [0.42 * z, 0.26 * z], "_w", { tint: [0.35, 0.01, 0.03] }, 8);
      tubeq([p(0, -0.6, 1.4), p(0, -0.62, 2.5), p(0, -0.3, 3.3), p(0.12, -0.5, 3.9)], [0.16 * z, 0.13 * z, 0.08 * z, 0.01], "_w", { tint: [1.1, 0.06, 0.1] }, 6);
      for (const g of [1, -1]) {
        // brow, eye, nostril
        tubeq([p(g * 0.72, 0.5, 0.05), p(g * 0.66, 0.78, 0.75), p(g * 0.36, 0.55, 1.45)], [0.14 * z, 0.24 * z, 0.08 * z], "_w", { tint: BK }, 6);
        cone(...p(g * 0.6, 0.36, 0.78), 0.2 * z, 0.16 * z, 8, "_w", { tint: [2.6, 1.7, 0.3], em: 1.8 });
        cone(...p(g * 0.27, 0.14, 2.68), 0.16 * z, 0.12 * z, 7, "_w", { tint: BK });
        // horns like antlers
        tubeq([p(g * 0.42, 0.75, 0.1), p(g * 0.72, 1.35, -0.7), p(g * 0.9, 1.7, -1.7), p(g * 0.75, 2.25, -2.6)], [0.2 * z, 0.16 * z, 0.1 * z, 0.01], "_w", { tint: BO }, 7);
        tubeq([p(g * 0.78, 1.45, -0.95), p(g * 1.25, 1.75, -1.2), p(g * 1.4, 2.3, -1.5)], [0.11 * z, 0.08 * z, 0.01], "_w", { tint: BO }, 6);
        // whiskers
        tubeq([p(g * 0.4, -0.05, 2.5), p(g * 1.3, 0.15, 2.9), p(g * 2.1, -0.2, 2.0), p(g * 2.5, 0.35, 0.6), p(g * 2.2, 0.5, -0.9)], [0.08 * z, 0.07 * z, 0.05 * z, 0.03 * z, 0.005], "_w", { tint: GO }, 5);
        for (let i = 0; i < 5; i++) { const l = 1.15 + i * 0.36, h_ = i === 4 ? 0.62 : 0.34; cone(...p(g * (0.44 - i * 0.05), -0.34 - h_, l), 0.01, h_ * z, 5, "_w", { tint: BO, r1: 0.1 * z }); if (i < 4) cone(...p(g * (0.34 - i * 0.04), -0.8, l + 0.15), 0.09 * z, 0.3 * z, 5, "_w", { tint: BO, r1: 0.005 }); }
        // a collar of hair round its jaw
        for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36; tubeq([p(g * Math.cos(a) * 0.85, Math.sin(a) * 0.85, -0.1), p(g * Math.cos(a) * 1.5, Math.sin(a) * 1.35 + 0.2, -0.9), p(g * Math.cos(a) * 1.7, Math.sin(a) * 1.5 + 0.5, -2 - (i % 2) * 0.5)], [0.2 * z, 0.13 * z, 0.005], "_w", { tint: i % 2 ? RD_ : BK }, 4); }
      }
      for (let i = 0; i < 4; i++) tubeq([p((i - 1.5) * 0.12, -1.1, 2.3 - i * 0.2), p((i - 1.5) * 0.3, -1.7, 1.9 - i * 0.2), p((i - 1.5) * 0.36, -2.3, 1.2 - i * 0.2)], [0.1 * z, 0.07 * z, 0.005], "_w", { tint: i % 2 ? RD_ : BK }, 4);
    });
    // four legs, folded back, claws closed round the chain
    w.legs = [0.8, 0.8, 0.36, 0.36].map((f, i) => {
      const g = i & 1 ? -1 : 1, r = w.r(f);
      return { f, g: this.part(() => {
        tubeq([[g * r * 0.8, -r * 0.35, 0], [g * r * 1.55, -r * 0.7, -0.75 * z], [g * r * 1.2, -r * 1.25, -0.15 * z], [g * r * 0.35, -r - 0.55, 0.55 * z]], [0.42 * z, 0.36 * z, 0.24 * z, 0.2 * z], "wy_s", {}, 7);
        for (const k of [-0.5, 0, 0.5, 1]) tubeq([[g * r * 0.35, -r - 0.5, (0.5 + k * 0.2) * z], [g * r * 0.05, -r - 0.32, (0.6 + k * 0.42) * z], [-g * r * 0.18, -r - 0.62, (0.62 + k * 0.44) * z], [-g * 0.02, -r - 0.9, (0.6 + k * 0.4) * z]], [0.13 * z, 0.11 * z, 0.08 * z, 0.005], "_w", { tint: BO }, 5);
        for (let k = 0; k < 4; k++) tubeq([[g * r * 1.4, -r * 0.6, -0.6 * z], [g * r * 1.7, -r * 0.4 + k * 0.1, (-1.2 - k * 0.1) * z], [g * r * (1.8 + k * 0.1), -r * 0.1 + k * 0.28, (-2 - k * 0.22) * z]], [0.13 * z, 0.09 * z, 0.005], "_w", { tint: k % 2 ? [1.3, 0.35, 0.1] : BK }, 4);
      }) };
    });
    // the chain it carries
    const n = Math.round((w.len * 0.46) / 0.62), g = new T3.TorusGeometry(0.2, 0.062, 5, 9).scale(1, 1.55, 1), m = new T3.InstancedMesh(g, new T3.MeshBasicMaterial({ color: 0x8a5a1e }), n);
    m.frustumCulled = false; m.own = 1; W.obj.add(m); w.ch = m; w.chn = n;
  },
  lines(w) {
    const mk_ = (n, len, o) => { rail(Array.from({ length: n }, (_, i) => [0, 60, (i * len) / (n - 1)])); const r = W.rails[W.rails.length - 1]; Object.assign(r, { legs: 1, ck: 1, held: 1, cv: w.o.v, dyn: 1, top: 8.5 }, o); return r; };
    w.back = mk_(90, w.len * 0.86, { nh: 1 });
    w.und = mk_(50, w.len * 0.46, { uo: 1 });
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
        const [, a, l] = w.F[fi], c = Math.sin(a), k = Math.cos(a), v = fi * 9, q = w.fin, sw = 0.25 * Math.sin(t * 5 + i * 0.7) * l, b = a ? 0.55 : 0.75;
        n.copy(s).multiplyScalar(c).addScaledVector(u, k);
        for (let j = 0; j < 3; j++) { const B_ = j === 0 ? b : j === 1 ? -b : 0, o = j < 2 ? r * 0.92 : r + l * 0.72; for (let x = 0; x < 3; x++) { const X = "xyz"[x]; q.P[v + j * 3 + x] = p[X] + n[X] * o + f[X] * (B_ - (j === 2 ? l * 1.05 : 0)) + s[X] * (j === 2 ? sw : 0); q.N[v + j * 3 + x] = s[X]; } }
      }
    }
    for (const q of [w.top, w.bot, w.fin]) (q.g.attributes.position.needsUpdate = true), (q.g.attributes.normal.needsUpdate = true);
    const M = this.M || (this.M = new T3.Matrix4()), set = (g, d) => { this.frame(w, d, f, s, u, p); p.addScaledVector(u, wob(d)); M.makeBasis(n.copy(s).negate(), u, f); g.quaternion.setFromRotationMatrix(M); g.position.copy(p); };
    set(w.head, h0 + 0.35 * w.R);
    for (const l of w.legs) set(l.g, h0 - len * (1 - l.f));
    // the lines that go with it
    const mv = (r, e0, e1, up) => { const N = r.p.length; r.b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; r.p.forEach((v, i) => { const e = lerp(e0, e1, i / (N - 1)), d = h0 - len * (1 - e); this.frame(w, d, f, s, u, p); v.copy(p).addScaledVector(u, wob(d) + (up > 0 ? w.r(e) * 1.06 + 0.02 : -w.r(e) - 0.72)); const b = r.b; b[0] = Math.min(b[0], v.x - 1.2); b[1] = Math.max(b[1], v.x + 1.2); b[2] = Math.min(b[2], v.z - 1.2); b[3] = Math.max(b[3], v.z + 1.2); b[4] = Math.min(b[4], v.y - 1.2); b[5] = Math.max(b[5], v.y + 1.3); }); for (let i = 1; i < N; i++) r.L[i] = r.L[i - 1] + r.p[i].distanceTo(r.p[i - 1]); r.len = r.L[N - 1]; };
    mv(w.back, 0.08, 0.94, 1); mv(w.und, 0.36, 0.82, -1);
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
        const r = (k === n ? 1.5 * w.R : w.r(k / n)) + R_, l = Math.sqrt(b);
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
