// train.js: Last Train. Two trains side by side in the night, one of them never stays level with the other. The ground is what moves: whoever falls
// off is not hurt by the fall, she is left behind. Low signal beams come over the roofs with a horn before them, and now and then there is a tunnel
"use strict";
const TRN = {
  V: 27, IR: [0.16, 0.12, 0.2], RE: [1.1, 0.06, 0.1], BO: [1.2, 1.08, 0.88], GO: [1.5, 0.95, 0.3], BK: [0.09, 0.07, 0.12],
  W: 4.4, H: 3.5, L: 12.4, G: 1.5,
  // m: the moving train these things belong to, or nothing for the one that stands still
  B(m, x, y, z, w, h, d, tex, o = {}) { if (!m) return box(x, y, z, w, h, d, tex, o); box(x, y, z, w, h, d, tex, { ...o, nc: 1 }); if (!o.nc) m.b.push(K4.bx(x, y, z, w, h, d, o.nog ? { nog: 1 } : {})); },
  R(m, P, r = 0.07, t = this.RE, e) { tubeq(P, r, "_w", { tint: t }, 5); rail(P); const q = m ? W.rails.pop() : W.rails[W.rails.length - 1]; q.legs = 1; if (e) q.edge = 1; if (m) m.r.push(q); },
  T(P, r, t = this.IR, n = 5) { tubeq(P, r, "_w", { tint: t }, n); },
  tex() {
    const tx = K6.tx;
    tx("tr_side", 128, 128, (g) => {
      g.fillStyle = "#3a0a14"; g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 8; i++) { g.fillStyle = ["#460c18", "#340812", "#3e0a15"][i % 3]; g.fillRect(i * 16 + 1, 0, 14, 128); g.fillStyle = "#14040a"; g.fillRect(i * 16, 0, 1.6, 128); }
      g.fillStyle = "#1a0a12"; g.fillRect(0, 0, 128, 9); g.fillRect(0, 119, 128, 9); g.fillStyle = "#b98a3c"; g.fillRect(0, 9, 128, 2); g.fillRect(0, 117, 128, 2);
      for (let i = 0; i < 16; i++) { g.fillStyle = "#caa15a"; g.fillRect(i * 8 + 3, 3.4, 2, 2); g.fillRect(i * 8 + 3, 122, 2, 2); }
      g.fillStyle = "#12030888"; for (let i = 0; i < 26; i++) g.fillRect(sr(128), sr(20, 118), 1.4, sr(6, 26));
    });
    tx("tr_gr", 256, 256, (g) => {
      g.fillStyle = "#1c1226"; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) { g.fillStyle = sp(["#2a1b38", "#140c1c", "#332244", "#241730"]); const a = sr(256), b = sr(256), l = sr(3, 30); g.fillRect(a, b, sr(1, 3), l); if (b + l > 256) g.fillRect(a, b - 256, 2, l); }
    });
    tx("tr_win", 64, 64, (g) => {
      g.fillStyle = "#0d0509"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#e8a23a"; g.beginPath(); g.moveTo(8, 60); g.lineTo(8, 26); g.quadraticCurveTo(10, 8, 32, 4); g.quadraticCurveTo(54, 8, 56, 26); g.lineTo(56, 60); g.fill();
      g.fillStyle = "#f6cc6c"; g.fillRect(14, 30, 14, 26); g.fillStyle = "#7a0d18"; g.beginPath(); g.moveTo(8, 60); g.lineTo(8, 24); g.quadraticCurveTo(22, 34, 14, 60); g.moveTo(56, 60); g.lineTo(56, 24); g.quadraticCurveTo(42, 34, 50, 60); g.fill();
      g.strokeStyle = "#0d0509"; g.lineWidth = 4; g.beginPath(); g.moveTo(32, 4); g.lineTo(32, 60); g.moveTo(8, 30); g.lineTo(56, 30); g.stroke();
    });
  },
  // wheels, the frame under every car, the coupling behind it
  under(m, x, z) {
    const { L, W: w, IR, BK } = this;
    this.B(m, x - w / 2, -0.5, z - L / 2, w, 0.5, L, "metal", { m: 1.6, u: 1, top: "plank", mt: 2.4 });
    box(x - 1.1, -0.95, z - L / 2 + 0.6, 2.2, 0.45, L - 1.2, "_w", { tint: BK, nc: 1 });
    for (const s of [1, -1]) for (const a of [-4.7, -3.2, 3.2, 4.7]) {
      const p = z + a, X = x + s * 1.5;
      this.T([[X - s * 0.1, -1.1, p], [X + s * 0.14, -1.1, p]], 0.56, BK, 12); this.T([[X + s * 0.14, -1.1, p], [X + s * 0.17, -1.1, p]], 0.3, this.RE, 8);
    }
    for (const s of [1, -1]) this.T([[x + s * 1.72, -1.1, z - 4.7], [x + s * 1.72, -1.1, z - 3.2]], 0.07, this.GO, 4), this.T([[x + s * 1.72, -1.1, z + 3.2], [x + s * 1.72, -1.1, z + 4.7]], 0.07, this.GO, 4);
    // buffers and a step between the cars: wide enough to stand on, small enough to miss
    this.B(m, x - 0.55, -0.42, z - L / 2 - this.G, 1.1, 0.2, this.G, "grate", { m: 0.8, u: 1 });
    for (const s of [1, -1]) this.T([[x + s * 1.3, -0.3, z - L / 2], [x + s * 1.3, -0.3, z - L / 2 - 0.5]], 0.13, IR, 7);
    // a rail outside, along the side she can lean over
    for (const s of [1, -1]) { const X = x + s * (w / 2 + 0.34); this.R(m, [[X, 0.72, z - L / 2 + 0.3], [X, 0.72, z + L / 2 - 0.3]], 0.06, this.GO); for (let i = 0; i < 5; i++) { const p = z - L / 2 + 0.8 + (i * (L - 1.6)) / 4; this.T([[x + s * (w / 2), 0.4, p], [X, 0.68, p]], 0.045, IR, 4); } }
  },
  // posts at both ends with a line over the roof: it runs the whole length of the train
  arch(m, x, z, y) { const w = this.W / 2 - 0.15; this.T([[x - w, 0, z], [x - w, y - 1.1, z], [x - w * 0.55, y - 0.25, z], [x, y + 0.2, z], [x + w * 0.55, y - 0.25, z], [x + w, y - 1.1, z], [x + w, 0, z]], 0.12, this.IR, 6); this.T([[x, y + 0.2, z], [x, y + 0.95, z]], 0.07, this.BO, 5); this.T([[x - 0.25, y + 0.66, z], [x + 0.25, y + 0.66, z]], 0.06, this.BO, 5); for (const s of [1, -1]) if (m) m.b.push(K4.bx(x + s * w - 0.12, 0, z - 0.12, 0.24, y - 1.1, 0.24, { nog: 1 })); else W.col.push({ x0: x + s * w - 0.12, y0: 0, z0: z - 0.12, x1: x + s * w + 0.12, y1: y - 1.1, z1: z + 0.12, nog: 1, thin: 1 }); },
  roofRails(m, x, z, h, gap) { const { L, W: w } = this; for (const s of [1, -1]) { const X = x + s * (w / 2 - 0.06), P = [[X, h + 0.42, z - L / 2 + 0.2], [X, h + 0.42, z + L / 2 - 0.2]]; this.R(m, P, 0.05, this.RE); for (let i = 0; i < 6; i++) { const p = lerp(P[0][2], P[1][2], i / 5); this.T([[X, h, p], [X, h + 0.42, p]], 0.035, this.IR, 4); } } },
  // open from end to end, doors in the middle of both sides. Crates inside
  boxcar(m, x, z) {
    const { L, W: w, H } = this, t = 0.16, o = { m: 3.4, cell: 3 };
    this.under(m, x, z);
    for (const s of [1, -1]) { const X = s > 0 ? x + w / 2 - t : x - w / 2; this.B(m, X, 0, z - L / 2, t, H, L / 2 - 1.5, "tr_side", o); this.B(m, X, 0, z + 1.5, t, H, L / 2 - 1.5, "tr_side", o); this.B(m, X, 2.6, z - 1.5, t, H - 2.6, 3, "tr_side", { ...o, u: 1 }); this.B(m, X + (s > 0 ? t : -0.1), 0.05, z + 1.6, 0.1, 2.6, 2.6, "tr_side", { m: 2.6, tint: [1.7, 1.3, 1.3], nc: 1 }); }
    for (const e of [1, -1]) { const Z = e > 0 ? z + L / 2 - t : z - L / 2; for (const s of [1, -1]) this.B(m, s > 0 ? x + 0.8 : x - w / 2, 0, Z, w / 2 - 0.8, H, t, "tr_side", o); this.B(m, x - 0.8, 2.5, Z, 1.6, H - 2.5, t, "tr_side", { ...o, u: 1 }); }
    this.B(m, x - w / 2 - 0.1, H, z - L / 2, w + 0.2, 0.18, L, "metal", { m: 1.8, u: 1 });
    this.B(m, x - 1.5, 0, z - 4.4, 1.2, 1.1, 1.2, "plank", { m: 1.2 }); this.B(m, x + 0.5, 0, z + 3.4, 1.2, 1.1, 1.2, "plank", { m: 1.2 });
    cone(x, H - 0.4, z, 0.2, 0.26, 6, "_w", { tint: [2.4, 0.9, 0.3], em: 1.7, r1: 0.05 }); if (!m) W.halo.push([x, H - 0.6, z, [1.4, 0.5, 0.2]]);
    this.roofRails(m, x, z, H + 0.18);
  },
  // nobody inside is going anywhere: windows, two rows of coffins to stand on, a door at each end
  hearse(m, x, z) {
    const { L, W: w, H } = this, t = 0.16, o = { m: 3.4, cell: 3 };
    this.under(m, x, z);
    for (const s of [1, -1]) {
      const X = s > 0 ? x + w / 2 - t : x - w / 2; this.B(m, X, 0, z - L / 2, t, H, L, "tr_side", o);
      for (let i = 0; i < 5; i++) { const c = z - L / 2 + 1.5 + (i * (L - 3)) / 4; face("tr_win", s > 0 ? "e" : "w", s > 0 ? x + w / 2 : x - w / 2, c, 0.95, 1.35, 1.9, { em: 1.35, str: 1 }); face("tr_win", s > 0 ? "w" : "e", s > 0 ? X : X + t, c, 0.95, 1.35, 1.9, { em: 0.9, str: 1 }); }
      for (const q of [-3.4, 2.6]) { const X0 = s > 0 ? x + w / 2 - t - 0.95 : x - w / 2 + t; this.B(m, X0, 0, z + q - 1.1, 0.95, 0.62, 2.2, "plank", { m: 1.4, tint: [0.5, 0.35, 0.4] }); box(X0 + 0.42, 0.63, z + q - 0.6, 0.12, 0.04, 1.2, "_w", { tint: this.GO, nc: 1 }); box(X0 + 0.22, 0.63, z + q + 0.1, 0.52, 0.04, 0.12, "_w", { tint: this.GO, nc: 1 }); }
    }
    for (const e of [1, -1]) { const Z = e > 0 ? z + L / 2 - t : z - L / 2; for (const s of [1, -1]) this.B(m, s > 0 ? x + 0.8 : x - w / 2, 0, Z, w / 2 - 0.8, H, t, "tr_side", o); this.B(m, x - 0.8, 2.5, Z, 1.6, H - 2.5, t, "tr_side", { ...o, u: 1 }); }
    // the roof is stepped, like a chapel
    this.B(m, x - w / 2 - 0.1, H, z - L / 2, w + 0.2, 0.18, L, "metal", { m: 1.8, u: 1 }); this.B(m, x - 0.9, H + 0.18, z - L / 2 + 1.6, 1.8, 0.5, L - 3.2, "tr_side", { m: 2 });
    this.R(m, [[x, H + 0.86, z - L / 2 + 1.7], [x, H + 0.86, z + L / 2 - 1.7]], 0.07, this.BO); for (let i = 0; i < 7; i++) cone(x, H + 0.68, z - L / 2 + 1.7 + (i * (L - 3.4)) / 6, 0.1, 0.18, 4, "_w", { tint: this.BO });
    this.roofRails(m, x, z, H + 0.18);
  },
  // no walls at all: stakes, chained crates, a tarp over something
  flat(m, x, z) {
    const { L, W: w } = this;
    this.under(m, x, z);
    for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const p = z - L / 2 + 0.5 + (i * (L - 1)) / 5; this.T([[x + s * (w / 2 - 0.1), 0, p], [x + s * (w / 2 - 0.1), 1.0, p]], 0.07, this.IR, 5); }
    for (const s of [1, -1]) this.R(m, [[x + s * (w / 2 - 0.1), 1.02, z - L / 2 + 0.5], [x + s * (w / 2 - 0.1), 1.02, z + L / 2 - 0.5]], 0.055, this.RE);
    this.B(m, x - 1.1, 0, z + 1.6, 2.2, 2.2, 2.2, "plank", { m: 2.2 }); this.B(m, x - 1.5, 0, z - 0.2, 1.4, 1.15, 1.4, "plank", { m: 1.4 }); this.B(m, x + 0.1, 0, z - 4.4, 1.5, 1.3, 2.4, "plank", { m: 1.5 });
  },
  tender(m, x, z) {
    const { L, W: w } = this; this.under(m, x, z);
    const l = 7.4, z0 = z + L / 2 - l;
    for (const s of [1, -1]) this.B(m, s > 0 ? x + w / 2 - 0.2 : x - w / 2, 0, z0, 0.2, 1.7, l, "metal", { m: 1.6 }); for (const e of [z0, z + L / 2 - 0.2]) this.B(m, x - w / 2, 0, e, w, 1.7, 0.2, "metal", { m: 1.6 });
    this.B(m, x - w / 2 + 0.2, 0, z0 + 0.2, w - 0.4, 1.35, l - 0.4, "_w", { tint: [0.05, 0.04, 0.07] }); for (let i = 0; i < 26; i++) cone(x + sr(-1.8, 1.8), 1.3, z0 + sr(0.7, l - 0.7), sr(0.3, 0.6), sr(0.2, 0.45), 5, "_w", { tint: i % 5 ? [0.07, 0.05, 0.09] : [0.14, 0.11, 0.17], r1: 0.1 });
    this.B(m, x - 1, 0, z - L / 2 + 1.2, 2, 1.1, 1.3, "plank", { m: 1.4 });
    for (const s of [1, -1]) this.R(m, [[x + s * (w / 2 - 0.1), 1.78, z0], [x + s * (w / 2 - 0.1), 1.78, z + L / 2]], 0.06, this.RE);
  },
  // the engine: a boiler with ribs, a horned skull on the front, a cab with a roof
  engine(m, x, z) {
    const { L, W: w, BO, RE, GO, BK, IR } = this; this.under(m, x, z);
    const b0 = z - 1.6, b1 = z + L / 2 - 0.6, cy = 1.55;
    tubeq([[x, cy, b0], [x, cy, b1]], 1.4, "metal", { uw: 0.7, tint: [0.62, 0.5, 0.66] }, 14); cone(x, 0, 0, 0.001, 0.001, 3, "_w", {});
    if (m) m.b.push(K4.bx(x - 1.2, 0, b0, 2.4, 2.9, b1 - b0)); else W.col.push({ x0: x - 1.2, y0: 0, z0: b0, x1: x + 1.2, y1: 2.9, z1: b1 });
    for (let i = 0; i < 6; i++) { const p = b0 + 0.5 + (i * (b1 - b0 - 1)) / 5, P = []; for (let k = 0; k <= 12; k++) { const a = -0.5 + (k / 12) * 4.14; P.push([x + Math.cos(a) * 1.5, cy + Math.sin(a) * 1.5, p]); } this.T(P, 0.11, i % 2 ? RE : BO, 5); }
    this.R(m, [[x, 3.12, b0], [x, 3.12, b1 - 1.5]], 0.07, GO);
    cyl(x, 2.7, b1 - 0.9, 0.34, 1.5, 10, "metal", { tint: [0.4, 0.3, 0.42] }); cone(x, 4.2, b1 - 0.9, 0.34, 0.5, 10, "metal", { r1: 0.62, tint: [0.4, 0.3, 0.42] });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; cone(x + Math.cos(a) * 0.58, 4.66, b1 - 0.9 + Math.sin(a) * 0.58, 0.09, 0.4, 4, "_w", { tint: BO }); }
    // its face
    const f = b1, S = (a, y, d) => [x + a, y, f + d];
    tubeq([S(0, 1.75, -0.2), S(0, 1.8, 0.25), S(0, 1.7, 0.6)], [1.42, 1.25, 0.72], "_w", { tint: [0.8, 0.72, 0.6] }, 11);
    for (const s of [1, -1]) { tubeq([S(s * 0.48, 1.98, 0.35), S(s * 0.46, 1.96, 0.86)], [0.42, 0.24], "_w", { tint: BK }, 8); cone(x + s * 0.47, 1.84, f + 0.86, 0.17, 0.2, 7, "_w", { tint: [2.6, 0.5, 0.3], em: 1.9 }); tubeq([S(s * 0.85, 2.7, 0), S(s * 1.7, 3.2, 0.2), S(s * 2.0, 4.0, 0.5), S(s * 1.7, 4.7, 0.8)], [0.26, 0.21, 0.13, 0.01], "_w", { tint: BO }, 7); }
    tubeq([S(0, 1.5, 0.6), S(0, 1.3, 0.76)], [0.14, 0.02], "_w", { tint: BK }, 4); for (let i = 0; i < 7; i++) cone(x + (i - 3) * 0.24, 0.66, f + 0.62 - Math.abs(i - 3) * 0.09, 0.03, 0.42, 4, "_w", { tint: BO, r1: 0.1 });
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.44; this.T([[x + a * 0.7, -0.1, f + 0.2], [x + a, -1.35, f + 1.5 - Math.abs(a) * 0.45]], 0.07, i % 2 ? RE : IR, 4); }
    if (!m) W.halo.push([x, 5.2, f - 1, [0.8, 0.25, 0.1]]);
    // the cab
    const c0 = z - L / 2 + 0.4, d = 3.4; for (const s of [1, -1]) { this.B(m, s > 0 ? x + w / 2 - 0.16 : x - w / 2, 0, c0, 0.16, 1.2, d, "tr_side", { m: 2.4 }); for (const p of [c0 + 0.1, c0 + d - 0.1]) this.T([[x + s * (w / 2 - 0.1), 1.2, p], [x + s * (w / 2 - 0.1), 2.9, p]], 0.08, IR, 5); }
    this.B(m, x - w / 2 - 0.15, 2.9, c0 - 0.2, w + 0.3, 0.18, d + 0.4, "metal", { m: 1.8, u: 1 }); box(x - 0.8, 0.2, c0 + d - 0.05, 1.6, 1.3, 0.1, "_w", { tint: [2.4, 0.8, 0.2], em: 1.5, nc: 1 });
    this.R(m, [[x - w / 2 - 0.1, 3.14, c0 - 0.2], [x + w / 2 + 0.1, 3.14, c0 - 0.2]], 0.05, RE);
  },
  build() {
    K4.start(); this.tex();
    const { L, G: g } = this, S = L + g, xa = -4.7, xb = 4.7, Z = [2, 1, 0, -1, -2].map((i) => i * S);
    W.pool = -1.55;
    for (const z of Z.slice(1)) glow(xa, 2.4, z, 10, [1.1, 0.4, 0.2]), glow(xb, 2.4, z, 10, [0.9, 0.12, 0.2]);
    // the one that stands still
    this.engine(null, xa, Z[0]); this.tender(null, xa, Z[1]); this.boxcar(null, xa, Z[2]); this.flat(null, xa, Z[3]); this.hearse(null, xa, Z[4]);
    const line = (m, x, a, b) => { const y = 7.1, P = []; for (const z of [a, (a + b) / 2, b]) this.arch(m, x, z, y); for (let i = 0; i <= 16; i++) { const f = i / 16; P.push([x, y + 0.02 - 0.35 * Math.abs(Math.sin(f * Math.PI * 2)), lerp(a, b, f)]); } this.R(m, P, 0.075, this.RE); };
    line(null, xa, Z[2] - S / 2, Z[1] + S / 2 - 1); line(null, xa, Z[4] - L / 2 - g / 2, Z[3] + S / 2);
    // the other one: it falls back and comes up again
    const m = { b: [], r: [], per: 34, f: (t) => { const a = (t / 34) * Math.PI * 2; return [0, 0, 8.5 * Math.sin(a) + 2.5 * Math.sin(a * 3)]; } };
    m.g = K4.part([xb, 0, 0], () => { this.engine(m, xb, Z[0]); this.hearse(m, xb, Z[1]); this.flat(m, xb, Z[2]); this.boxcar(m, xb, Z[3]); this.tender(m, xb, Z[4]); line(m, xb, Z[2] - S / 2, Z[1] + S / 2); });
    K4.mover(m);
    this.beam(); this.world();
    bound(-11.5, 11.5, -40, 40);
  },
  // the beam over the line: it comes from ahead, low over the roofs. Lie down, get inside, or jump it
  beam() {
    const PER = 21, D = 190, V = this.V, y = 4.35, m = { b: [K4.bx(-9, y, -0.35, 18, 0.55, 0.7, { nog: 1 })], r: [], per: PER, ns: 420, kick: 17, dm: 40, ek: 20 };
    m.f = (t) => { const u = ((t % PER) + PER) % PER * V; return u < D ? [0, 0, D * 0.62 - u] : [0, 60, D]; };
    m.g = K4.part([0, 0, 0], () => {
      for (const s of [1, -1]) { this.T([[s * 9.4, -1.7, 0], [s * 9.4, 8.6, 0]], 0.26, this.IR, 7); cone(s * 9.4, 8.6, 0, 0.3, 1.2, 6, "_w", { tint: this.BO }); this.T([[s * 9.4, 7.4, 0], [s * 6.2, y + 0.5, 0]], 0.12, this.IR, 5); }
      box(-9.4, y, -0.35, 18.8, 0.55, 0.7, "metal", { m: 1.4, nc: 1, u: 1 }); for (let i = 0; i < 12; i++) box(-8.6 + i * 1.5, y - 0.02, -0.38, 0.75, 0.59, 0.76, "_w", { tint: i % 2 ? [1.6, 0.1, 0.12] : [1.6, 1.4, 1.1], nc: 1, u: 1 });
      for (const x of [-4.7, 4.7]) for (const s of [1, -1]) cone(x + s * 0.5, y + 0.6, 0, 0.24, 0.3, 8, "_w", { tint: [3, 0.3, 0.3], em: 2 });
    });
    let w = 0;
    m.on = (t, t0) => { const u = ((t % PER) + PER) % PER, n = Math.floor(t / PER); // the horn, three seconds before it is here
      if (u > 1.2 && u < 1.6 && w !== n) { w = n; if (P.alive && state === "play") { AU.play("growl", 0.9, 1.9, V3(P.pos.x, 5, P.pos.z + 20)); AU.play("growl", 0.7, 2.4, V3(P.pos.x, 5, P.pos.z + 20)); } } };
    K4.mover(m);
  },
  // everything that goes by
  world() {
    const V = this.V, F = W.h3.fx, LN = 200, IN = (g, n, mat, put) => { const m = new T3.InstancedMesh(g, mat, n); m.frustumCulled = false; m.own = 1; W.obj.add(m); return [m, n, put]; };
    // the ground, and the four rails the trains run on
    const gr = K4.part([0, 0, 0], () => { quad("tr_gr", [-90, -1.75, LN], [180, 0, 0], [0, 0, -LN * 2], [0, 1, 0], 11, 25, { cell: 40 }); quad("_w", [-10, -1.72, LN], [20, 0, 0], [0, 0, -LN * 2], [0, 1, 0], 1, 1, { tint: [0.13, 0.1, 0.17], cell: 40 }); });
    F.push((t) => { gr.position.z = -((t * V) % 16); });
    for (const x of [-4.7, 4.7]) for (const s of [1, -1]) tubeq([[x + s * 1.5, -1.68, -LN], [x + s * 1.5, -1.68, LN]], 0.07, "_w", { tint: [0.6, 0.5, 0.7], cell: 60 }, 4);
    const M4 = new T3.Matrix4(), Q = new T3.Quaternion(), v = V3(), sc = V3(1, 1, 1), sets = [];
    const add = (g, n, gap, color, f, fog = 1) => { const [m] = IN(g, n, new T3.MeshBasicMaterial({ color }), 0), R = Array.from({ length: n }, (_, i) => f(i)); sets.push([m, n, gap, R]); };
    // sleepers
    for (const x of [-4.7, 4.7]) add(new T3.BoxGeometry(3.9, 0.1, 0.5), 150, 1.6, 0x1b1016, () => ({ x, y: -1.71, a: 0, s: 1 }));
    // telegraph poles with crossed arms, dead trees, gravestones, and houses far off with one window lit
    const mg = (L_) => { let n = 0, k = 0; L_ = L_.map((g) => g.index ? g.toNonIndexed() : g); for (const g of L_) n += g.attributes.position.count; const p = new Float32Array(n * 3); for (const g of L_) { p.set(g.attributes.position.array, k); k += g.attributes.position.array.length; } return new T3.BufferGeometry().setAttribute("position", new T3.BufferAttribute(p, 3)); };
    const bx_ = (w, h, d, x, y, z, rz = 0) => new T3.BoxGeometry(w, h, d).rotateZ(rz).translate(x, y, z);
    add(mg([bx_(0.26, 9, 0.26, 0, 4.5, 0), bx_(3, 0.2, 0.2, 0, 7.6, 0), bx_(2, 0.18, 0.18, 0, 6.8, 0)]), 26, 15, 0x120a16, (i) => ({ x: i & 1 ? 15 : -15, y: -1.7, a: 0, s: 1 }));
    const tr = mg([bx_(0.5, 5, 0.5, 0, 2.5, 0, 0.08), bx_(0.28, 3.4, 0.28, -1, 5.6, 0, 0.7), bx_(0.28, 3.8, 0.28, 0.9, 5.9, 0, -0.55), bx_(0.16, 2.2, 0.16, 2, 7.6, 0, -0.95), bx_(0.16, 2, 0.16, -2.2, 7.2, 0, 1.1), bx_(0.14, 1.8, 0.14, 0.3, 7.6, 0, 0.15)]);
    add(tr, 46, 8.6, 0x0d0812, (i) => ({ x: (i % 2 ? 1 : -1) * (20 + sr(26)), y: -1.8, a: sr(6), s: sr(0.8, 1.7) }));
    add(mg([new T3.BoxGeometry(0.9, 1.3, 0.24).translate(0, 0.65, 0), new T3.CylinderGeometry(0.45, 0.45, 0.24, 10, 1).rotateX(Math.PI / 2).translate(0, 1.3, 0)]), 90, 4.4, 0x2c2238, (i) => ({ x: (i % 2 ? 1 : -1) * (13 + sr(9)), y: -1.8, a: sr(-0.4, 0.4), s: sr(0.7, 1.4) }));
    add(mg([bx_(8, 9, 7, 0, 4.5, 0), new T3.ConeGeometry(6.4, 5, 4).rotateY(Math.PI / 4).translate(0, 11.4, 0), bx_(1.6, 6, 1.6, 3, 12, 0)]), 16, 25, 0x100a1a, (i) => ({ x: (i % 2 ? 1 : -1) * (50 + sr(26)), y: -2, a: sr(1), s: sr(0.8, 1.6), k: 0.6 }));
    add(new T3.BoxGeometry(1.1, 1.7, 0.2), 16, 25, 0xe0a030, (i) => ({ x: (i % 2 ? 1 : -1) * (43 + sr(8)), y: 3 + sr(3), a: (i % 2 ? -1 : 1) * 1.5, s: 1, k: 0.6 }));
    F.push((t) => { for (const [m, n, gap, R] of sets) { const T_ = n * gap; for (let i = 0; i < n; i++) { const r = R[i], z = ((((i * gap - t * V * (r.k || 1)) % T_) + T_) % T_) - T_ / 2; M4.compose(v.set(r.x, r.y, z), Q.setFromAxisAngle(UP, r.a), sc.setScalar(r.s)); m.setMatrixAt(i, M4); } m.instanceMatrix.needsUpdate = true; } });
    // the tunnel: ribs of a dead thing over both lines, with lamps between them
    const TN = 18, TP = 63, tn = K4.part([0, 0, 0], () => { for (let i = 0; i < TN; i++) { const z = i * 6, P = []; for (let k = 0; k <= 12; k++) { const a = (k / 12) * Math.PI; P.push([Math.cos(a) * 12.6, -1.8 + Math.pow(Math.sin(a), 0.8) * 13, z]); } tubeq(P, [0.7, 0.62, 0.56, 0.5, 0.46, 0.44, 0.44, 0.44, 0.46, 0.5, 0.56, 0.62, 0.7], "_w", { tint: i % 3 ? [0.5, 0.42, 0.42] : [0.9, 0.8, 0.68] }, 7); if (i % 2) for (const s of [1, -1]) box(s * 11.6 - 0.2, 3, z - 0.3, 0.4, 0.8, 0.6, "_w", { tint: [2.6, 0.5, 0.25], em: 1.8, nc: 1, u: 1 }); if (i < TN - 1) for (const s of [1, -1]) quad("dark", s > 0 ? [13.4, -1.8, z] : [-13.4, -1.8, z + 6], [0, 0, s * 6], [0, 13, 0], [-s, 0, 0], 2, 4, { cell: 6 }); } quad("dark", [-13.4, 11.4, 0], [26.8, 0, 0], [0, 0, (TN - 1) * 6], [0, -1, 0], 8, 30, { cell: 8 }); });
    F.push((t) => { const u = (((t % TP) + TP) % TP) * V; tn.visible = u < 420; tn.position.z = 190 - u; });
    // smoke that stays behind, sparks from the wheels
    F.push((t, dt) => { if (state !== "play") return; if (Math.random() < dt * 14) parts.push({ p: V3(-4.7 + rnd(-0.2, 0.2), 5, 31), v: V3(rnd(-1, 1), rnd(1, 3), -V * 0.8), t: 0, l: 1.6, s: 0.42, c: [0.09, 0.06, 0.1], g: -1 }); if (Math.random() < dt * 10) parts.push({ p: V3(pick([-6.2, -3.2, 3.2, 6.2]), -1.5, rnd(-30, 30)), v: V3(rnd(-1, 1), rnd(1, 4), -V * 0.7), t: 0, l: 0.4, s: 0.05, c: [1, 0.6, 0.2], g: 14 }); });
  },
};
MAPS.train = {
  n: "Last Train", sky: "night", spawn: [-4.7, -13.9, 0], moon: [0.5, 0.24, 1], top: 13, duel: 1, left: TRN.V, build() { TRN.build(); },
  sp: [[-4.7, -10.5], [4.7, 3], [-4.7, 1], [4.7, -13.9], [-4.7, -27.8], [4.7, 13.9], [-4.7, 10.4], [4.7, -23.5], [-4.7, -16.5], [4.7, -4]],
};
MAPK.push("train");
