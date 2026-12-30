// maps5b.js: Midnight Cross. Four quarters of one town round a clock that stopped: the Block, the crooked houses, the graveyard, the round towers
"use strict";
{
const K = K4, { sin, cos, PI } = Math;
SKY.cross = { top: [0.06, 0.03, 0.16], hor: [0.5, 0.13, 0.4], sky: [0.31, 0.26, 0.47], gnd: [0.12, 0.09, 0.17], sun: [0.6, 0.53, 0.76], fog: [0.15, 0.06, 0.21], fd: 0.0088 };
// light and stone of each quarter: 0 the Block, 1 crooked, 2 graves, 3 round towers
const LC = [[1.55, 0.78, 0.2], [1.5, 0.17, 0.14], [0.24, 1.2, 0.7], [0.85, 0.24, 1.5], [1.35, 0.95, 0.5]],
  TT = [[1.08, 1, 0.9], [1.1, 0.94, 0.94], [0.94, 1.04, 1], [1, 0.95, 1.1]],
  RT = [[1.5, 0.95, 0.12], [1.35, 0.08, 0.1], [0.25, 0.95, 0.6], [0.85, 0.3, 1.5]];
const lit = (x, y, z, r, q, k = 1) => glow(x, y, z, r, LC[q].map((v) => v * k));
const lampQ = (x, z, s, q, h = 4.6) => (lamp(x, z, s, LC[q], h), lit(x + 1.2 * s, h, z, 12, q, 0.8));
// a line somebody drew with a pipe: posts under it wherever there is ground to stand them on
const pipe = (P, t, o = {}) => {
  tubeq(P, o.r || 0.08, "_w", { tint: t }, 4);
  rail(P);
  if (o.post === 0) return;
  let d = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    for (; d < l; d += o.st || 2.8) {
      const f = d / l, x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), z = lerp(a[2], b[2], f), y0 = o.y0 || 0;
      if (y - y0 > (o.mx || 1.5)) continue;
      tubeq([[x, y0, z], [x, y, z]], 0.06, "_w", { tint: Ink }, 3);
    }
    d -= l;
  }
};
// a house with a way straight through it: two halves and a floor over the passage. ax: which way you walk
const hall = (x, z, w, d, h, t, ax, at, pw, o = {}) => {
  const ph = o.ph || 3.3, c = { m: 3, cell: 3.8, tint: o.tint }, tp = { top: o.top || "tar", mt: 4 };
  if (ax === "x") {
    box(x, 0, z, w, ph, at - z, t, c);
    box(x, 0, at + pw, w, ph, z + d - at - pw, t, c);
  } else {
    box(x, 0, z, at - x, ph, d, t, c);
    box(at + pw, 0, z, x + w - at - pw, ph, d, t, c);
  }
  box(x, ph, z, w, h - ph, d, t, { ...c, ...tp });
  for (let y = ph + 0.5; y + 1.6 < h; y += 3) windowsAt(x, z, w, d, y);
  const L = ax === "x" ? [x + w / 2, 2.6, at + pw / 2] : [at + pw / 2, 2.6, z + d / 2];
  globe(L[0], L[1], L[2], 1.1, LC[o.q || 0]);
};
// everything fn builds takes on the colour of its quarter
const dye = (q, fn) => {
  const n = {};
  for (const k in W.q) n[k] = W.q[k].c.length;
  fn();
  for (const k in W.q) {
    const t = DYE[q][k] || (/^(brick|stone|dark|tar|wood|hedge|plank)/.test(k) ? DYE[q].any : 0), c = W.q[k].c;
    if (t) for (let i = n[k] || 0; i < c.length; i += 4) for (let j = 0; j < 3; j++) c[i + j] *= t[j];
  }
};
const DYE = [
  { any: [1.12, 0.98, 0.84], tile: [1.35, 0.85, 0.5] },
  { any: [1.32, 0.84, 0.86], tile: [1.9, 0.42, 0.5] },
  { any: [0.76, 1.12, 0.98], tile: [0.5, 1.15, 0.95], dark: [0.8, 1.7, 1.35] },
  { any: [1.0, 0.86, 1.3], tile: [1.05, 0.7, 1.6] },
];
// paper light on a hook
const globe = (x, y, z, r, c) => {
  cone(x, y, z, r * 0.16, r * 0.2, 6, "_w", { r1: r * 0.34, tint: c, em: 1.15 });
  cone(x, y + r * 0.2, z, r * 0.34, r * 0.3, 6, "_w", { r1: r * 0.18, tint: c, em: 1.3 });
  cone(x, y + r * 0.5, z, r * 0.2, r * 0.12, 6, "_w", { tint: Ink });
  W.halo.push([x, y + r * 0.25, z, c]);
};
const crate = (x, z, w = 1.5, d = 1.5, h = 1.15, y = 0) => box(x - w / 2, y, z - d / 2, w, h, d, "wood", { m: 1.3 });
const wallet = (x0, z0, x1, z1, h, t, q, y = 0) => box(x0, y, z0, x1 - x0, h, z1 - z0, t, { m: 2, tint: TT[q] });
// cloth over a market stall, tight enough to throw you
const stall = (x, z, w, d, q) => {
  for (const a of [0, w]) for (const b of [0, d]) box(x + a - 0.07, 0, z + b - 0.07, 0.14, 2.5, 0.14, "wood", { nc: 1, cell: 9 });
  const n = Math.round(w / 0.7);
  for (let i = 0; i < n; i++) {
    const a = x + (w * i) / n, b = a + w / n, c = i % 2 ? RT[q] : [1.15, 1.0, 0.9];
    quad("_w", [a, 2.62, z + d + 0.3], [b - a, 0, 0], [0, 0, -d - 0.6], [0, 1, 0], 1, 1, { tint: c });
    for (const [zz, s] of [[z + d + 0.3, 1], [z - 0.3, -1]]) q4("_w", [a, 2.2, zz], [b, 2.2, zz], [b, 2.62, zz], [a, 2.62, zz], 1, 1, { tint: c.map((v) => v * 0.8) });
  }
  K.col(x - 0.1, 2.35, z - 0.3, x + w + 0.1, 2.62, z + d + 0.3, { bn: 1.02 });
  box(x + 0.2, 0, z + 0.3, w - 0.4, 0.95, 0.8, "wood", { m: 1.2 });
  globe(x + w / 2, 2.0, z + d / 2, 0.8, LC[q]);
};
// a round tower. flat: you can stand on top. gal: height of the walk round it
const turret = (x, z, r, h, q, o = {}) => {
  cyl(x, 0, z, r, h, 12, "brickB", { uw: 0.75, vh: h / 3, tint: TT[q] });
  for (const [a, b] of [[0.93, 0.5], [0.72, 0.72], [0.5, 0.93]]) W.col.push({ x0: x - r * a, y0: 0, z0: z - r * b, x1: x + r * a, y1: h, z1: z + r * b, nog: 1 });
  if (o.gal) {
    const R = r + 1.7, y = o.gal;
    cyl(x, y - 0.7, z, R, 0.7, 12, "stone", { uw: 0.8, vh: 0.4, tint: TT[q] });
    cone(x, y - 2, z, r, 1.3, 12, "stone", { r1: R, tint: TT[q] });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832, b = ((i + 1) / 12) * 6.2832, p = (g, k) => [x + cos(g) * k, y, z + sin(g) * k];
      q4("stone", p(b, R), p(a, R), p(a, r), p(b, r), 1, 0.8, { tint: TT[q] });
    }
    for (const [a, b] of [[0.95, 0.42], [0.72, 0.72], [0.42, 0.95]]) W.col.push({ x0: x - R * a, y0: y - 0.7, z0: z - R * b, x1: x + R * a, y1: y, z1: z + R * b, nog: 1 });
    rimRail(x, y, z, R - 0.06, 12);
  }
  if (o.flat) {
    cyl(x, h - 0.6, z, r + 0.5, 0.6, 12, "stone", { tint: TT[q] });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832, b = ((i + 1) / 12) * 6.2832, p = (g, k) => [x + cos(g) * k, h, z + sin(g) * k];
      q4("stone", p(b, r + 0.5), p(a, r + 0.5), [x, h, z], [x, h, z], 1, 1, { tint: TT[q] });
    }
    for (const [a, b] of [[0.95, 0.42], [0.72, 0.72], [0.42, 0.95]]) W.col.push({ x0: x - (r + 0.5) * a, y0: h - 0.6, z0: z - (r + 0.5) * b, x1: x + (r + 0.5) * a, y1: h, z1: z + (r + 0.5) * b, nog: 1 });
    rimRail(x, h, z, r + 0.42, 12);
  } else {
    cone(x, h - 0.2, z, r * 1.45, r * 2.6, 12, "tile", { lx: o.l || 0, uw: 0.6, vh: 3, tint: TT[q] });
    rimRail(x, h - 0.1, z, r * 1.45, 12);
  }
  for (let y = 2.4; y < h - 2; y += 3.4) for (const f of "nsew") if (sr() < 0.8) face(sr() < 0.7 ? "winAL" : "winA", f, f === "s" ? z - r : f === "n" ? z + r : f === "e" ? x + r : x - r, f === "s" || f === "n" ? x : z, y, 1, 1.7);
};
const tomb = (x, z, ax, h, f) => {
  const w = ax === "x" ? 8 : 6, d = ax === "x" ? 6 : 8;
  box(x - w / 2 - 0.4, 0, z - d / 2 - 0.4, w + 0.8, 0.45, d + 0.8, "stone", { m: 2, tint: TT[2] });
  hut(x - w / 2, z - d / 2, w, d, h, ax, 2.2, "stone", 0, 0, "dark");
  const ew = f === "e" || f === "w", wl = f === "w" ? x - w / 2 : f === "e" ? x + w / 2 : f === "s" ? z - d / 2 : z + d / 2;
  face("gate", f, wl, ew ? z : x, 0.45, 1.9, 2.7, { off: 0.03 });
  for (const s of [1, -1]) face("winAL", f, wl, (ew ? z : x) + s * 1.9, 1.3, 0.7, 1.5);
  cross(ax === "x" ? (f === "e" ? x + w / 2 : x - w / 2) : x, ax === "x" ? z : f === "n" ? z + d / 2 : z - d / 2, 1.6, 0, h + 2.1);
};
const box3 = (x, y, z, ry, s) => {
  K.bake("coffin", x, y, z, { ry, s });
  const al = Math.abs(cos(ry)) > 0.7, a = (al ? 0.5 : 1.2) * s, c = (al ? 1.2 : 0.5) * s;
  K.col(x - a, y, z - c, x + a, y + 0.62 * s, z + c);
};
// ---------------------------------------------------------------- the middle: a clock on four legs, everything runs under it or into it
const middle = () => {
  const G7 = 7, st = { m: 3, cell: 4.2 };
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const q = x > 0 ? (z > 0 ? 3 : 0) : z > 0 ? 2 : 1, X = x > 0 ? 4 : -6.6, Z = z > 0 ? 4 : -6.6;
    box(X, 0, Z, 2.6, 6.2, 2.6, "stone", { ...st, tint: TT[q] });
    // ribs that meet under the floor
    tubeq([[x * 4.2, 3.6, z * 4.2], [x * 3, 5.2, z * 3], [x * 1.4, 6.1, z * 1.4]], [0.34, 0.3, 0.2], "_w", { tint: Ink }, 5);
    cone(x * 7.2, G7, z * 7.2, 0.62, 3.1, 4, "tile", { uw: 0.6, vh: 2 });
    K.col(x * 7.2 - 0.4, G7, z * 7.2 - 0.4, x * 7.2 + 0.4, G7 + 1.6, z * 7.2 + 0.4, { nog: 1 });
    lit(x * 9, 4.6, z * 9, 13, q);
  }
  box(-8, 6.2, -8, 16, 0.8, 16, "stone", st);
  lit(0, 4, 0, 11, 4, 1.1);
  lit(0, 16, -9, 12, 4);
  lit(0, 16, 9, 12, 4);
  lit(9, 16, 0, 12, 4);
  lit(-9, 16, 0, 12, 4);
  box(-4, G7, -4, 8, 14.5, 8, "brickB", { m: 3, cell: 2.6 });
  // the ledge under the clocks
  box(-5.8, 12.6, -5.8, 11.6, 0.6, 11.6, "stone", st);
  for (const f of "nsew") {
    const s = f === "n" || f === "e" ? 1 : -1;
    face("clock_c", f, s * 4, 0, 14.1, 6.2, 6.2, { em: 1.35, off: 0.1 });
    face("gate", f, s * 4, 0, G7, 2.6, 3.4, { off: 0.03 });
    face("winAL", f, s * 4, -2.7, G7 + 1, 1.1, 2.6, { str: 1 });
    face("winAL", f, s * 4, 2.7, G7 + 1, 1.1, 2.6, { str: 1 });
  }
  // corner stones, a belt above the doors and a hood over every face, so it is a tower and not a box
  for (const x of [1, -1]) for (const z of [1, -1]) for (let i = 0, y = G7; y < 21.2; i++, y += 1.2) { if (y > 12 && y < 13.2) continue; const w = i % 2 ? 1.1 : 1.6, d = i % 2 ? 1.6 : 1.1; box(x > 0 ? 4.18 - w : -4.18, y, z > 0 ? 4.18 - d : -4.18, w, Math.min(1.12, 21.4 - y), d, "stone", { m: 2, cell: 9, nc: 1 }); }
  for (const s of [1, -1]) {
    box(-4.3, 11.2, s > 0 ? 4 : -4.3, 8.6, 0.35, 0.3, "stone", { m: 2, cell: 9, nc: 1 });
    box(s > 0 ? 4 : -4.3, 11.2, -4, 0.3, 0.35, 8, "stone", { m: 2, cell: 9, nc: 1 });
    for (let i = -2; i <= 2; i++) {
      box(i * 1.9 - 0.25, 20.9, s > 0 ? 4 : -4.8, 0.5, 0.6, 0.8, "stone", { m: 2, cell: 9, nc: 1 });
      box(s > 0 ? 4 : -4.8, 20.9, i * 1.9 - 0.25, 0.8, 0.6, 0.5, "stone", { m: 2, cell: 9, nc: 1 });
    }
  }
  // both hands on twelve
  for (const s of [1, -1]) for (const [w, l] of [[0.2, 2.6], [0.32, 1.8]]) {
    box(-w / 2, 17.2, s * 4.22 - 0.05, w, l, 0.1, "_w", { tint: Ink, nc: 1, cell: 9 });
    box(s * 4.22 - 0.05, 17.2, -w / 2, 0.1, l, w, "_w", { tint: Ink, nc: 1, cell: 9 });
  }
  box(-5, 21.5, -5, 10, 0.7, 10, "stone", st);
  cone(0, 22.2, 0, 6.6, 12, 4, "tile", { lx: 1.6, uw: 3, vh: 6 });
  for (const x of [-4.4, 4.4]) for (const z of [-4.4, 4.4]) cone(x, 22.1, z, 0.8, 4, 4, "tile", { uw: 0.6, vh: 2 });
  // two flights up to the walk, one from each side
  K.stair(8, 11, -6, 6, "z", 0, G7, "stone", { base: 0 });
  K.stair(-11, -8, -6, 6, "z", G7, 0, "stone", { base: 0 });
  pipe([[11.1, 0.95, -6.2], [11.1, 7.9, 6]], RT[0], { post: 0 });
  pipe([[-11.1, 0.95, 6.2], [-11.1, 7.9, -6]], RT[2], { post: 0 });
  box(8, 6.2, 6, 3, 0.8, 2, "stone", st);
  box(-11, 6.2, -8, 3, 0.8, 2, "stone", st);
  chain(3, 4.7, 0, 22);
  chain(-3, 4.7, 0, 22);
  // low stones round the square to hide behind
  for (const [x, z, w, d] of [[-3, -12.6, 2.4, 1], [3.6, 11.8, 2.4, 1], [11.6, -11.8, 1, 2.4], [-12.6, 9.6, 1, 2.4], [12.4, 3.4, 1, 2.6], [-13.4, -5.4, 1, 2.6]]) box(x, 0, z, w, 1.15, d, "stone", { m: 2 });
};
// coffins that go round the clock all night, and a night tram nobody drives
const rides = () => {
  // the six coffins that used to circle the clock are gone: too much in the air
  for (let i = 0; i < 0; i++)
    mover(
      (t, m) => m.p.set(cos(t * 0.21 + i * 1.0472) * 15.4, 5.3 + 0.7 * sin(t * 0.5 + i * 2), sin(t * 0.21 + i * 1.0472) * 15.4),
      () => {
        K.bake("coffin", 0, 0, 0, { s: 1.9 });
        W.col.push({ x0: -1, y0: 0, z0: -2.2, x1: 1, y1: 1.16, z1: 2.2 });
        for (const q of [1, -1]) {
          tubeq([[q * 0.5, 0, q], [q * 0.7, -0.9, q * 1.1], [q * 0.4, -1.7, q * 0.9]], [0.07, 0.05, 0.02], "_w", { tint: Redd }, 3);
          tubeq([[q * 1.02, 1.2, -2.1], [q * 1.02, 1.2, 2.1]], 0.05, "_w", { tint: Redd }, 4);
          rail([[q * 1.02, 1.24, -2.1], [q * 1.02, 1.24, 2.1]]);
          W.rails[W.rails.length - 1].edge = 1; // only when you run along it, so you can land on the lid
        }
      },
      { per: 29.92 },
    );
  mover(
    (t, m) => m.p.set(0, 0, -35 + 70 * K.saw(t, 34, 0, 0.1)),
    () => {
      const c = { m: 2, cell: 2 };
      box(-1.35, 0.35, -3.6, 2.7, 0.75, 7.2, "train", c);
      box(-1.35, 2.5, -3.6, 2.7, 0.35, 7.2, "train", { ...c, top: "metal" });
      for (const x of [-1.25, 1.13]) for (const z of [-3.5, -1.2, 1.1, 3.38]) box(x, 1.1, z, 0.12, 1.4, 0.12, "_w", { tint: Ink, nc: 1, cell: 9 });
      for (const s of [1, -1]) {
        box(-1.2, 0, s * 2.3 - 0.45, 2.4, 0.4, 0.9, "dark", { nc: 1, cell: 9 });
        cone(0, 1.5, s * 3.62, 0.34, 0.12, 8, "_w", { tint: [2, 1.4, 0.5], em: 1.5, r1: 0.3 });
        quad("_w", s > 0 ? [-0.4, 0.75, 3.63] : [0.4, 0.75, -3.63], [s * 0.8, 0, 0], [0, 0.34, 0], [0, 0, s], 1, 1, { tint: [1.8, 1.3, 0.5], em: 1.4 });
        tubeq([[s * 1.35, 2.92, -3.6], [s * 1.35, 2.92, 3.6]], 0.06, "_w", { tint: Redd }, 4);
        rail([[s * 1.35, 2.94, -3.6], [s * 1.35, 2.94, 3.6]]);
        W.rails[W.rails.length - 1].edge = 1;
      }
    },
    { per: 34 },
  );
  for (const x of [-0.8, 0.8]) for (let z = -44; z < 44; z += 8) quad("_w", [x - 0.07, 0.03, z + 8], [0.14, 0, 0], [0, 0, -8], [0, 1, 0], 1, 1, { tint: [0.8, 0.75, 0.9], cell: 4 });
  for (let z = -43; z < 44; z += 1.5) quad("_w", [-1.2, 0.022, z + 0.3], [2.4, 0, 0], [0, 0, -0.3], [0, 1, 0], 1, 1, { tint: [0.16, 0.1, 0.12], cell: 9 });
};
// every quarter has a rail that runs all the way round it, up over the ways in
const round = (sx, sz, q) => {
  const L = (P) => pipe(P.map((p) => [p[0] * sx, p[1], p[2] * sz]), RT[q]), y = 1;
  L([[7, y, 47.6], [7, y, 38], [7, 3.3, 33.5], [7, 3.3, 29], [7, y, 24.5], [7, y, 15], [8.1, y, 11.6], [11.6, y, 8.1], [15, y, 7], [24.5, y, 7], [29, 3.3, 7], [33.5, 3.3, 7], [38, y, 7], [47.6, y, 7]]);
  L([[47.6, y, 7], [50, y, 8.2], [51.4, y, 11], [51.4, y, 24], [51.4, 2.7, 28], [51.4, 2.7, 34], [51.4, y, 38], [51.4, y, 47.6], [50.6, y, 50.2], [47.6, y, 51.4], [38, y, 51.4], [34, 2.7, 51.4], [28, 2.7, 51.4], [24, y, 51.4], [11, y, 51.4], [8.2, y, 50.2], [7, y, 47.6]]);
};
// ---------------------------------------------------------------- quarter one: brick, sodium light, a court (x+, z-)
const block = () => {
  const T = { tint: TT[0] }, para = (x, h, z, w, d) => parapet(x, h, z, w, d, 0.35, 0.5, "conc");
  hall(14, -27, 13, 13, 9.3, "brick", "z", 18.6, 3.6, { ...T, q: 0 });
  para(14, 9.3, -27, 13, 13);
  hall(13, -48, 12, 11, 9.3, "brick", "x", -44.4, 3.6, { ...T, q: 0 });
  para(13, 9.3, -48, 12, 11);
  hall(34, -26, 11, 12, 15.4, "brick2", "x", -21.8, 3.6, { ...T, q: 0 });
  para(34, 15.4, -26, 11, 12);
  // fire stairs, outside where everybody can see you
  const flights = (x, z, y0) => {
    K.stair(x, x + 1.8, z, z + 5, "z", y0, y0 + 3.1, "metal", { thin: 0.2, base: y0 });
    box(x, y0 + 2.95, z + 5, 1.8, 0.15, 2.4, "grate", { m: 0.8, cell: 9 });
    K.stair(x, x + 1.8, z + 7.4, z + 12, "z", y0 + 3.1, y0 + 6.1, "metal", { thin: 0.2, base: y0 + 3.1 });
    pipe([[x + 1.8, y0 + 0.95, z], [x + 1.8, y0 + 4.05, z + 5], [x + 1.8, y0 + 4.05, z + 7.4], [x + 1.8, y0 + 7, z + 12]], RT[0], { post: 0 });
  };
  flights(27, -26.6, 0);
  box(27, 5.95, -14.6, 1.8, 0.15, 2.4, "grate", { m: 0.8, cell: 9 });
  flights(45, -26.4, 0);
  for (const [x, z, s] of [[14, -20, -1], [25, -42.5, 1], [34, -20, -1]]) for (const y of [3.4, 6.4]) {
    box(s > 0 ? x : x - 1.7, y, z - 1.9, 1.7, 0.13, 3.8, "grate", { m: 0.8, cell: 9 });
    bar([x + s * 1.66, y + 1.1, z - 1.9], [x + s * 1.66, y + 1.1, z + 1.9], 0.06, RT[0]);
    for (const a of [-1.85, 0, 1.85]) box(x + s * 1.62 - 0.04, y, z + a - 0.04, 0.08, 1.1, 0.08, "_w", { tint: Ink, nc: 1, cell: 9 });
  }
  // shops that never close
  hall(31, -49, 17, 7, 5.4, "brickB", "z", 37.6, 3.4, { ...T, q: 0, ph: 3.2 });
  for (const [x, s] of [[34.2, "w5"], [44.6, "w2"]]) {
    face("shut", "n", -42, x - 1.4, 0.1, 2.3, 2.6);
    face("winL", "n", -42, x + 1.4, 0.6, 2, 1.9);
    face(s, "n", -42, x, 3.6, 5.6, 1.4, { em: 1.5 });
    awning(x - 2.8, 2.75, -42, 5.6, 1.5, RT[1]);
  }
  face("s4", "w", 31, -45.5, 2.2, 5.6, 1.6, { em: 1.4 });
  face("graf", "w", 13, -39, 0.6, 3, 2.4);
  face("graf", "s", -27, 24.6, 0.6, 4.2, 2.6);
  for (const [x, y, z] of [[17, 9.3, -18], [16, 9.3, -46]]) {
    box(x, y, z, 2.6, 2.3, 2.6, "brick", { top: "tar" });
    cone(x + 1.3, y + 2.2, z + 1.3, 2.1, 2.4, 4, "tile", { lx: 0.5 });
    box(x + 5, y, z + 3, 1.5, 1.05, 1.5, "metal", { m: 1 });
  }
  box(36, 15.4, -22, 3, 2.4, 3, "wood", { m: 1.2 });
  cone(37.5, 17.8, -20.5, 2.4, 2, 6, "tile");
  // the court: low fence to skate, two hoops, one of them higher than it should be
  floorT("tar", 30.4, 47, -40, -28, 6, 3, 0.03, { tint: [1.3, 1.1, 0.9] });
  for (const a of [[30.6, 0.05, -34, 46.8, 0.05, -34]]) quad("_w", [a[0], 0.045, a[2] + 0.07], [a[3] - a[0], 0, 0], [0, 0, -0.14], [0, 1, 0], 1, 1, { tint: Bone, cell: 5 });
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * 6.283, b = ((i + 1) / 20) * 6.283, p = (g, r) => [38.7 + cos(g) * r, 0.05, -34 + sin(g) * r];
    q4("_w", p(b, 2.5), p(a, 2.5), p(a, 2.32), p(b, 2.32), 1, 1, { tint: Redd });
  }
  for (const s of [1, -1]) {
    const x = 38.7 + s * 7.6;
    box(x - 0.1, 0, -34.1, 0.2, 3.7, 0.2, "metal", { cell: 9 });
    box(x - s * 0.7 - 0.06, 3, -35, 0.12, 1.3, 2, "_w", { tint: Bone, cell: 9 });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, b = ((i + 1) / 8) * 6.283; tubeq([[x - s * 1.25 + cos(a) * 0.45, 3.2, -34 + sin(a) * 0.45], [x - s * 1.25 + cos(b) * 0.45, 3.2, -34 + sin(b) * 0.45]], 0.04, "_w", { tint: Redd }, 3); }
  }
  for (const [x0, x1, z] of [[31, 36.4, -28], [41, 46.6, -28], [31, 36, -40.4], [41.4, 46.6, -40.4]]) {
    quad("fence", [x0, 0, z], [x1 - x0, 0, 0], [0, 1.45, 0], [0, 0, 1], (x1 - x0) / 1.3, 1, { cell: 4 });
    K.col(x0, 0, z - 0.05, x1, 1.25, z + 0.05, { thin: 1 });
    bar([x0, 1.48, z], [x1, 1.48, z], 0.06, RT[0]);
  }
  box(34, 0, -31.4, 3, 0.95, 0.7, "conc", { m: 1.4 });
  box(41, 0, -37.4, 3, 0.95, 0.7, "conc", { m: 1.4 });
  // the alley
  carAt("purple", 20.4, -32.2, PI / 2, 0.5);
  box(11.4, 0, -33.4, 1.3, 1.1, 3.4, "conc", { m: 1.4 });
  box(25.6, 0, -35.4, 1.6, 1.45, 2.8, "metal", { m: 1.2 });
  box(16, 0, -36.8, 2.8, 1.45, 1.5, "metal", { m: 1.2 });
  crate(28.4, -30.6);
  crate(28.6, -29, 1.2, 1.2, 0.9);
  box(29.2, 0, -13.2, 3, 1.1, 0.7, "conc", { m: 1.4 });
  box(48, 0, -33, 0.7, 1.1, 3, "conc", { m: 1.4 });
  for (const [x, z, s] of [[29.8, -26, -1], [28.8, -39.4, 1], [48.8, -28, -1], [10, -28, 1], [31, -10.4, 1]]) lampQ(x, z, s, 0);
  lit(38, 6, -34, 17, 0, 0.8);
  lit(20, 5, -32, 14, 0, 0.9);
  lit(20, 13, -20, 13, 0, 0.6);
  chain(38.7, 7, -34, 22);
  chain(20, 6.6, -32, 22);
  K.pad(29.5, 0.02, -36.4, 19, [0, 0], 1.2, LC[0]);
  K.pad(30.4, 0.02, -17.6, 23, [2, 0], 1.2, LC[0]);
};
// ---------------------------------------------------------------- quarter two: nothing stands up straight (x-, z-)
const crooked = () => {
  hut(-27, -25, 13, 10, 6.2, "x", 3.2, "brickB", 0.6);
  hut(-47, -25, 10, 11, 7.6, "z", 3.8, "brick", -0.6);
  // the house across the lane
  hut(-37, -24, 10, 8, 3, "x", 2.4, "brickB", 0.3, 4);
  for (const x of [-36.4, -28.4]) for (const z of [-23.4, -16.8]) tubeq([[x, 1.6, z], [x + (x < -30 ? 1.6 : -1.6), 3.9, z]], 0.16, "wood", {}, 5);
  hut(-26, -49, 12, 11, 5.6, "z", 3.2, "brick", 0.7);
  hut(-48, -48, 11, 10, 6.8, "x", 3.6, "brickB", -0.6);
  turret(-31.5, -46, 1.9, 12, 1, { l: 1.4 });
  // outside stairs to the eaves
  K.stair(-14, -12, -25, -15, "z", 0, 5.9, "wood", { base: 0 });
  pipe([[-11.9, 0.95, -25], [-11.9, 6.8, -15]], RT[1], { post: 0 });
  box(-14, 5.7, -15, 2, 0.2, 2, "plank", { m: 1 });
  K.stair(-37, -35, -48, -38, "z", 6.5, 0, "wood", { base: 0 });
  pipe([[-34.9, 7.4, -48], [-34.9, 0.95, -38]], RT[1], { post: 0 });
  // market, with cloth you can jump on
  stall(-44.5, -35.4, 4.4, 2.6, 1);
  stall(-36.6, -29.6, 4.4, 2.6, 1);
  stall(-24.6, -35.6, 4.4, 2.6, 1);
  stall(-20.6, -29.8, 4.4, 2.6, 1);
  for (const [x, z, w, d, h] of [[-30.4, -33.6, 1.6, 1.6, 1.2], [-31.8, -33.4, 1.1, 1.1, 0.8], [-38.8, -36.6, 1.6, 1.4, 1.2], [-27.4, -27.8, 1.4, 1.4, 1.1], [-12, -32, 1.4, 2.6, 1.2], [-43, -28.6, 2.4, 1.2, 1.1], [-49, -30.6, 1.3, 2.4, 1.1], [-30, -37.4, 2.4, 1.2, 1.1], [-20, -36.6, 1.4, 1.4, 1.2]]) crate(x, z, w, d, h);
  // roof to roof
  
  cable([-25.8, 8.7, -44], [-36.6, 10.2, -42.4], 0.6, 1);
  cable([-31.5, 12.3, -44.2], [-31.5, 9.5, -20], 1.4, 1);
  bar([-42, 11.5, -15], [-42, 11.55, -24], 0.08, RT[1]);
  for (const [x, z, s] of [[-28.6, -26.6, -1], [-39.4, -38.6, 1], [-10, -29, -1], [-49.2, -34, 1], [-31, -11.6, 1], [-28.6, -40, 1]]) lampQ(x, z, s, 1);
  lit(-31, 5, -32, 18, 1, 0.9);
  lit(-31.5, 2.6, -19.5, 9, 1, 1);
  lit(-20, 11, -32, 14, 1, 0.6);
  lit(-42, 11, -32, 14, 1, 0.6);
  chain(-31.4, 6.8, -30.6, 22);
  chain(-42, 7.4, -31, 22);
  chain(-22, 7, -32, 22);
  K.pad(-33.4, 0.02, -26, 19.5, [0, 3], 1.2, LC[1]);
  K.pad(-13, 0.02, -36.6, 19, [-2, 0], 1.2, LC[1]);
  tree(-49, -12, 8, 77);
};
// ---------------------------------------------------------------- quarter three: they are not staying down there (x-, z+)
const graves = () => {
  tomb(-18.6, 18, "x", 3.8, "s");
  tomb(-31.6, 16.6, "x", 4.6, "n");
  tomb(-45, 19, "z", 3.8, "e");
  tomb(-17.4, 32.4, "z", 4.4, "w");
  tomb(-18.6, 45.4, "x", 3.6, "s");
  // the big one: open to the square and to the side, so it is also the quickest way through
  const S = { m: 3, cell: 5, tint: TT[2] };
  box(-48.4, 0, 36, 16, 1, 13, "stone", S);
  stair(-43.4, -37.4, 34, 36.05, "z", 0, 1);
  stair(-32.4, -30.4, 41, 45, "x", 1, 0);
  for (const x of [-47.4, -43.8, -37, -33.4]) pillar(x, 37, 0.46, 4.8, "stone", 1);
  box(-48.4, 1, 38.4, 1.2, 4.8, 10.6, "stone", S);
  box(-47.2, 1, 47.8, 14.8, 4.8, 1.2, "stone", S);
  box(-33.6, 1, 38.4, 1.2, 4.8, 2.6, "stone", S);
  box(-33.6, 1, 45, 1.2, 4.8, 2.8, "stone", S);
  box(-49, 5.8, 35.4, 17.2, 0.6, 14.2, "stone", { ...S, top: "dark" });
  hut(-46.4, 38.4, 12, 8.4, 1.4, "x", 3, "stone", 0, 6.4, "dark");
  face("rose", "s", 47.8, -40.4, 1.8, 3.4, 3.4, { str: 1, off: 0.03 });
  for (const x of [-45, -36]) brazier(x, 1, 46.4, 1);
  box3(-40.4, 1, 44.4, PI / 2, 1.4);
  lit(-40.4, 4, 43, 11, 1, 0.9);
  // she stands over the square
  cyl(-30, 0, 29, 2.2, 0.9, 10, "stone", { tint: TT[2] });
  cyl(-30, 0.9, 29, 1.2, 1.3, 8, "bone");
  for (const [a, b] of [[2, 0.9], [1.5, 1.5], [0.9, 2]]) K.col(-30 - a, 0, 29 - b, -30 + a, 0.9, 29 + b, { nog: 1 });
  K.col(-31, 0.9, 28, -29, 2.2, 30);
  rimRail(-30, 0.9, 29, 2.1, 10);
  K.angel(-30, 2.2, 29, 2, PI * 0.75, [0.72, 0.92, 0.86], { lift: 0.75 });
  K.col(-30.5, 2.2, 28.5, -29.5, 5.4, 29.5, { nog: 1 });
  // crooked rows, low walls, boxes left out
  for (const [x, z] of [[-24.4, 25], [-22.6, 25.4], [-36.6, 25], [-38.6, 24.6], [-24.6, 34], [-24.4, 38], [-11.4, 26], [-11.6, 38.4], [-46, 27.4], [-44, 27.8], [-49, 14], [-28, 40.6], [-26.4, 47.6], [-12, 13.4], [-25.4, 13], [-38.6, 12.4], [-49.2, 30]]) sr() < 0.7 ? grave(x, z, sr(-0.14, 0.14)) : cross(x, z, sr(2, 3), sr(-0.14, 0.14));
  for (const [x, z, r, s] of [[-24, 29.6, 0, 1.25], [-35.8, 30.4, PI / 2, 1.25], [-29.8, 22.6, PI / 2, 1.25], [-11.8, 45, 0, 1.2], [-27.4, 36, PI / 2, 1.2]]) box3(x, 0, z, r, s);
  for (const [a, b, c, d] of [[-24, 10.4, -14, 11], [-49, 24.4, -42, 25], [-27.6, 42.6, -27, 48], [-12.6, 18, -12, 24], [-12.4, 30.4, -11.8, 36]]) {
    wallet(a, b, c, d, 1.1, "stone", 2);
    for (let i = 0; i < 1; i++) cone((a + c) / 2, 1.1, (b + d) / 2, 0.4, 0.9, 4, "tile", { uw: 0.4, vh: 0.6 });
  }
  // iron gate over the way in
  for (const s of [1, -1]) {
    box(-9.6, 0, 31.25 + s * 3.6 - 0.6, 1.2, 4.6, 1.2, "stone", { m: 2, tint: TT[2] });
    cone(-9, 4.6, 31.25 + s * 3.6, 0.95, 1.8, 4, "tile", { uw: 0.6, vh: 1 });
  }
  pipe([[-9, 4.75, 27.6], [-9, 5.7, 29.4], [-9, 6.1, 31.25], [-9, 5.7, 33.1], [-9, 4.75, 34.9]], RT[2], { post: 0 });
  for (let i = 0; i < 7; i++) { const z = 28.5 + i * 0.92; tubeq([[-9, 4.6, z], [-9, 5.6 + sin((i / 6) * PI) * 1.1, z]], [0.06, 0.02], "_w", { tint: Ink }, 4); }
  for (const [x, z, s] of [[-24, 21.8, -1], [-36.4, 33.4, 1], [-23.4, 40.6, 1], [-10, 24, -1], [-49.4, 33, 1], [-29, 10.6, 1]]) lampQ(x, z, s, 2);
  for (const [x, z] of [[-33, 25], [-26.6, 32.6], [-40.4, 33], [-12.6, 40.6]]) brazier(x, 0, z, 1);
  lit(-30, 6, 29, 19, 2, 0.95);
  lit(-20, 9, 25, 14, 2, 0.6);
  lit(-42, 10, 30, 15, 2, 0.7);
  tree(-28.6, 49, 8.5, 97);
  chain(-24.4, 6.4, 28.4, 22);
  chain(-37, 7, 27, 22);
  chain(-25, 6.4, 41.6, 22);
  K.pad(-29.6, 0.02, 45.6, 19, [-4, 0], 1.2, LC[2]);
  K.pad(-38.4, 0.02, 16.4, 18.5, [0, 0], 1.2, LC[2]);
  cable([-18.6, 6, 20.9], [-17.4, 6.6, 28.6], 0.4, 1);
  cable([-17.4, 6.6, 36.2], [-18.6, 5.8, 42.6], 0.4, 1);
  cable([-27.7, 6.8, 16.6], [-22.4, 6, 18], 0.2);
  cable([-35.4, 6.8, 16.6], [-42.2, 5.9, 19], 0.4, 1);
  cable([-45, 6, 23], [-44, 6.7, 35.6], 0.8, 1);
  cable([-32, 6.6, 44], [-22.4, 5.8, 45.4], 0.7, 1);
};
// ---------------------------------------------------------------- quarter four: round towers, a wall to walk, a well with a light in it (x+, z+)
const towers = () => {
  const G5 = 5;
  turret(18, 18, 3.5, 12.4, 3, { gal: G5, flat: 1 });
  turret(44, 18, 3, 16, 3, { gal: G5, l: 1.2 });
  turret(18, 44, 3, 14, 3, { gal: G5, l: -1 });
  turret(44, 44, 3.6, 10.6, 3, { gal: G5, flat: 1 });
  const S = { m: 3, cell: 5, tint: TT[3] };
  // the walk between them, on arches
  const walk = (x0, z0, x1, z1) => {
    const ax = x1 - x0 > z1 - z0, L = ax ? x1 - x0 : z1 - z0, n = 3, w = 0.9;
    box(x0, G5 - 0.7, z0, x1 - x0, 0.7, z1 - z0, "stone", S);
    for (let i = 0; i < n + 1; i++) {
      const a = (ax ? x0 : z0) + 0.5 + ((L - 1 - w) * i) / n;
      ax ? box(a, 0, z0 + 0.3, w, G5 - 0.7, z1 - z0 - 0.6, "stone", S) : box(x0 + 0.3, 0, a, x1 - x0 - 0.6, G5 - 0.7, w, "stone", S);
      if (i < n) {
        const b = a + w, e = a + (L - 1 - w) / n, m = (b + e) / 2;
        for (const q of ax ? [z0 + 0.35, z1 - 0.35] : [x0 + 0.35, x1 - 0.35]) tubeq([[b, 2.4, q], [m, 4.1, q], [e, 2.4, q]].map((p) => (ax ? p : [p[2], p[1], p[0]])), 0.2, "_w", { tint: [0.4, 0.3, 0.6] }, 4);
      }
    }
  };
  walk(22, 16.6, 39.6, 19.4);
  walk(22, 42.6, 39.6, 45.4);
  walk(16.6, 22, 19.4, 39.6);
  walk(42.6, 22.4, 45.4, 39.4);
  // merlons on the outside
  for (let i = 0; i < 5; i++) {
    const a = 24 + i * 3.3;
    for (const [x, z, w, d] of [[a, 16.6, 1.5, 0.5], [a, 44.9, 1.5, 0.5], [16.6, a, 0.5, 1.5], [44.9, a, 0.5, 1.5]]) box(x, G5, z, w, 1.1, d, "stone", { ...S, nog: 1 });
  }
  K.stair(29.4, 32.6, 19.4, 26.4, "z", G5, 0, "stone", { base: 0 });
  K.stair(29.4, 32.6, 35.6, 42.6, "z", 0, G5, "stone", { base: 0 });
  pipe([[29.3, 5.95, 19.4], [29.3, 0.95, 26.6]], RT[3], { post: 0 });
  pipe([[32.7, 5.95, 42.6], [32.7, 0.95, 35.4]], RT[3], { post: 0 });
  // the well throws back whatever falls in
  cyl(31, 0, 31, 2.3, 1, 12, "stone", { tint: TT[3], uw: 0.8 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283, b = ((i + 1) / 12) * 6.283, p = (g, r, y) => [31 + cos(g) * r, y, 31 + sin(g) * r];
    q4("stone", p(b, 2.3, 1), p(a, 2.3, 1), p(a, 1.8, 1), p(b, 1.8, 1), 0.8, 0.3, { tint: TT[3] });
    q4("stone", p(a, 1.8, 0.6), p(b, 1.8, 0.6), p(b, 1.8, 1), p(a, 1.8, 1), 0.8, 0.3, { tint: TT[3] });
  }
  for (const [a, b] of [[2.2, 1], [1.65, 1.65], [1, 2.2]]) K.col(31 - a, 0, 31 - b, 31 + a, 0.62, 31 + b, { nog: 1 });
  rimRail(31, 1, 31, 2.1, 12);
  K.pad(31, 0.64, 31, 22, [0, 0], 1.5, [1, 0.3, 1.9]);
  for (const s of [1, -1]) tubeq([[31 + s * 2.05, 1, 31], [31 + s * 2.05, 3.4, 31]], 0.12, "wood", {}, 5);
  bar([28.9, 3.45, 31], [33.1, 3.45, 31], 0.12, [0.5, 0.35, 0.7]);
  lit(31, 1.8, 31, 13, 3, 1.5);
  // two small houses in the yard, and what lies about
  hut(35.6, 27, 6, 7.4, 3.4, "z", 2.4, "brickB", 0.5);
  hut(20.6, 29, 5.4, 6, 3, "z", 2.4, "brick", -0.5);
  for (const [x, z, w, d, h] of [[27, 24.6, 1.4, 1.4, 1.2], [36, 38, 2.4, 1.2, 1.1], [25.4, 38.6, 1.4, 2.4, 1.2], [36.6, 23.6, 2.4, 1.2, 1.1], [12, 26, 1.2, 2.6, 1.2], [12, 37, 1.2, 2.6, 1.2], [26.4, 12.2, 2.6, 1.2, 1.2], [36, 12, 2.6, 1.2, 1.1], [48.6, 31, 1.2, 2.6, 1.2], [30, 48.2, 2.6, 1.2, 1.1]]) (x + z) % 2 < 1 ? crate(x, z, w, d, h) : wallet(x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, "stone", 3);
  for (const [x, z, s] of [[24.6, 25.2, 1], [35, 36.4, -1], [10, 31, 1], [31, 10.4, 1], [49, 26, -1], [49, 38, -1], [36.6, 48.8, -1], [24, 48.6, 1]]) lampQ(x, z, s, 3);
  lit(31, 9, 22, 16, 3, 0.7);
  lit(31, 9, 40, 16, 3, 0.7);
  chain(26.4, 8, 31, 24);
  chain(31, 11, 31.4, 24);
  K.pad(12.4, 0.02, 21.6, 17.5, [4, 0], 1.2, LC[3]);
  K.pad(48.6, 0.02, 48.6, 18, [-3, -3], 1.2, LC[3]);
  cable([18, 12.3, 21.4], [18, 11.4, 40.2], 1.2, 1);
  cable([21.4, 12.3, 18], [40.4, 11.6, 18], 1.4, 1);
  cable([40.4, 10.5, 44], [21.2, 12.4, 44], 1, 1);
  cable([44, 10.5, 40.2], [44, 12.8, 21.6], 1, 1);
  cable([20.8, 12.3, 20.8], [41.2, 10.5, 41.2], 2.2, 1);
};
// ---------------------------------------------------------------- the streets between, and every line that ties the quarters together
const streets = () => {
  // gates at the four ends
  for (const [ax, s, q, r] of [["z", -1, 0, 1], ["z", 1, 3, 2], ["x", 1, 0, 3], ["x", -1, 1, 2]]) {
    const c = s * 47, B = (a, y, b, w, h, d, o) => (ax === "z" ? box(a, y, b, w, h, d, "stone", o) : box(b, y, a, d, h, w, "stone", o));
    B(-6.5, 0, c - 0.6, 1.5, 5, 1.2, { m: 2, cell: 6 });
    B(5, 0, c - 0.6, 1.5, 5, 1.2, { m: 2, cell: 6 });
    B(-6.5, 5, c - 0.6, 13, 0.8, 1.2, { m: 2, cell: 5 });
    for (const a of [-5.8, 5.8]) ax === "z" ? cone(a, 5.8, c, 0.9, 2.6, 4, "tile", { uw: 0.6, vh: 1.5 }) : cone(c, 5.8, a, 0.9, 2.6, 4, "tile", { uw: 0.6, vh: 1.5 });
    ax === "z" ? eyeBadge(0, 5.0, c, s) : 0;
    ax === "z" ? lit(-4, 3.6, c - s * 4, 13, r, 0.8) : lit(c - s * 4, 3.6, -4, 13, r, 0.8);
    ax === "z" ? lit(4, 3.6, c - s * 4, 13, q, 0.8) : lit(c - s * 4, 3.6, 4, 13, q, 0.8);
  }
  // down the middle of each street
  const X = (s, q, r) => {
    const p = (a, b) => [s * b, a];
    for (const [a, b, w, d, h, t] of [[-3.4, 20, 1.1, 5, 1.1, "hedge"], [3.4, 27.6, 1.1, 5, 1.1, "hedge"], [-3.2, 34.6, 1.3, 4, 1.2, "stone"], [3, 41.6, 1.3, 4, 1.2, "stone"], [0, 24, 1.4, 1.4, 1.2, "wood"], [0, 38.4, 2.8, 1.2, 1.1, "stone"], [0, 31, 1.2, 3.4, 1.2, "stone"]]) box(s * b - d / 2, 0, a - w / 2, d, h, w, t, { m: 1.5 });
    chain(s * 22, 6.4, 0, 22);
    chain(s * 35, 6.4, -1, 22);
    lamp(s * 28.6, -5, 1, LC[r], 4.6);
    lit(s * 28.6, 4.6, -4, 12, r, 0.8);
    lamp(s * 40, 5, -1, LC[q], 4.6);
    lit(s * 40, 4.6, 4, 12, q, 0.8);
  };
  X(1, 3, 0);
  X(-1, 2, 1);
  for (const s of [1, -1]) {
    const q = s > 0 ? 3 : 0, r = s > 0 ? 2 : 1;
    for (const [a, b, w, d, h, t] of [[-4.2, 21, 1.1, 4.6, 1.1, "hedge"], [4.2, 27, 1.1, 4.6, 1.1, "hedge"], [-4.2, 34, 1.1, 3.6, 1.15, "stone"], [4.2, 40, 1.1, 3.6, 1.15, "stone"]]) box(a - w / 2, 0, s * b - d / 2, w, h, d, t, { m: 1.5 });
    chain(-3.6, 6.2, s * 27.4, 22);
    chain(3.6, 6.2, s * 34, 22);
    lamp(4.6, s * 21.6, -1, LC[q], 4.6);
    lit(3.4, 4.6, s * 21.6, 12, q, 0.8);
    lamp(-4.6, s * 39.4, 1, LC[r], 4.6);
    lit(-3.4, 4.6, s * 39.4, 12, r, 0.8);
  }
  box(4, 0, -17.6, 1.2, 1.1, 4, "conc", { m: 1.4 });
  // balcony height: from the walk under the clock out to the four gates
  cable([2.4, 7.9, -7.9], [3.6, 6, -46.4], 1.1, 1);
  cable([-2.4, 7.9, 7.9], [-3.6, 6, 46.4], 1.1, 1);
  cable([7.9, 7.9, -2.4], [46.4, 6, -3.6], 1.1, 1);
  cable([-7.9, 7.9, 2.4], [-46.4, 6, 3.6], 1.1, 1);
  // and round the quarters, house to house
  cable([14, 9.75, -16], [-14, 6.6, -16.6], 1.3, 1); // Block to crooked, front
  cable([13, 9.75, -40], [-14, 6, -42], 1.8, 1); // back
  cable([-20, 6.6, -15], [-18.6, 6, 15], 1.4, 1); // crooked to graves
  cable([-41.5, 8, -14], [-45, 6, 15], 1.6, 1);
  cable([-14.6, 5.9, 18], [13.1, 5.3, 18], 0.9, 1); // graves to towers
  cable([-14.6, 5.9, 45.4], [13.4, 5.3, 44], 1.2, 1);
  cable([18, 5.3, 13.1], [20, 9.8, -14], 1.6, 1); // towers to Block
  cable([44, 5.3, 13.3], [40, 6.6, -14], 1, 1);
  // roof height: all four quarters hang off the clock
  for (const [x, z, a, b, c] of [[1, -1, 34, 15.9, -16], [-1, -1, -20.5, 9.5, -20], [-1, 1, -31.6, 7, 16.6], [1, 1, 15.7, 12.5, 15.7]]) cable([x * 5.7, 13.3, z * 5.7], [a, b, c], 1.4, 1);
  cable([43, 15.95, -14.1], [44, 16.1, 13.3], 2.6, 1);
  cable([20.5, 9.8, -27], [20, 9.8, -37], 0.8, 1);
  cable([27, 9.8, -20], [34, 9.8, -23], 0.5);
  cable([25, 9.8, -44], [36, 5.5, -42.6], 0.7, 1);
  cable([34, 15.9, -25], [22, 9.8, -37], 1.4, 1);
  for (const s of [1, -1]) {
    K.pad(s * 13.6, 0.02, s * -13.4 * 1, 19.5, [s * -4.4, s * 4.4], 1.2, LC[4]);
    K.pad(s * 13, 0.02, s * 13, 19.5, [s * -4.4, s * -4.4], 1.2, LC[4]);
  }
};
// phone lines: a pole on every ridge, a wire on each arm, roof to roof all the way round town
const phone = () => {
  const N = {}, pole = (k, x, y, z, h = 3) => {
    tubeq([[x, y - 0.5, z], [x, y + h + 0.35, z]], [0.13, 0.09], "wood", {}, 5);
    W.col.push({ x0: x - 0.1, x1: x + 0.1, y0: y - 0.4, y1: y + h + 0.3, z0: z - 0.1, z1: z + 0.1, nog: 1, thin: 1 });
    N[k] = [x, y + h, z];
  };
  pole("a", -20.6, 9.4, -20);
  pole("b", -42, 11.4, -19.6);
  pole("c", -20, 8.8, -43.6);
  pole("d", -42.6, 10.4, -43);
  pole("e", 16.4, 9.3, -20.6);
  pole("f", 16.4, 9.3, -42.4);
  pole("g", 42.6, 15.4, -17);
  pole("h", 42.6, 5.4, -45.4);
  pole("i", -18.6, 6, 18);
  pole("j", -45, 6, 19);
  pole("k", -18.6, 5.8, 45.4);
  pole("l", -40.4, 10.8, 42.6);
  pole("m", 38.6, 5.8, 30.7);
  pole("n", 23.3, 5.4, 32);
  pole("o", -31.6, 6.8, 16.6);
  for (const [a, b, s = 1.2] of [["a", "e", 1.6], ["c", "f", 1.6], ["a", "b", 0.9], ["b", "d", 1], ["d", "c", 0.9], ["a", "c", 1], ["e", "f", 0.9], ["f", "h", 1.2], ["h", "g", 0.7], ["g", "e", 1], ["a", "i", 1.6], ["b", "j", 1.8], ["i", "o", 0.6], ["o", "j", 0.6], ["i", "k", 1.1], ["j", "l", 1], ["l", "k", 1], ["i", "n", 1.8], ["k", "n", 1.8], ["n", "m", 0.7], ["m", "g", 1.8]]) {
    const A = N[a], C = N[b], l = Math.hypot(C[0] - A[0], C[2] - A[2]), ux = ((C[2] - A[2]) / l) * 0.55, uz = (-(C[0] - A[0]) / l) * 0.55;
    // the arms point across the line they carry
    for (const p of [A, C]) tubeq([[p[0] - ux * 1.25, p[1], p[2] - uz * 1.25], [p[0] + ux * 1.25, p[1], p[2] + uz * 1.25]], 0.07, "wood", {}, 4);
    for (const q of [1, -1]) {
      cable([A[0] + ux * q, A[1] + 0.16, A[2] + uz * q], [C[0] + ux * q, C[1] + 0.16, C[2] + uz * q], s, 0, 0.055);
      W.rails[W.rails.length - 1].held = 1;
    }
  }
};
// a red heel cut in iron over the north and south gates
const eyeBadge = (x, y, z, s) => {
  const q = [[-1.5, 0], [-0.9, 0.1], [-0.2, 0.45], [0.5, 1.05], [1.1, 1.9], [1.3, 1.9], [1.35, 1.2], [1.25, 0], [1.1, 0], [1.05, 1.1], [0.5, 0.55], [-0.2, 0.1], [-0.8, -0.1], [-1.5, -0.1], [-1.5, 0]];
  tubeq(q.map((p) => [x + p[0], y + 1 + p[1], z]), 0.07, "_w", { tint: [1.9, 0.08, 0.14], em: 1.4 }, 4);
};
MAPS.cross = {
  n: "Midnight Cross",
  sky: "cross",
  spawn: [2.9, -43.6, -0.04],
  moon: [0.16, 0.3, 1],
  mz: 1.5,
  top: 38,
  lite: 1,
  build() {
    K.start();
    slab();
    round(1, -1, 0);
    round(-1, -1, 1);
    round(-1, 1, 2);
    round(1, 1, 3);
    // the lamps have to be in before anything is built, so each quarter is made twice as light first
    for (const [x0, x1, z0, z1, q] of [[7, 54, -54, -7, 0], [-54, -7, -54, -7, 1], [-54, -7, 7, 54, 2], [7, 54, 7, 54, 3]]) lit((x0 + x1) / 2, 14, (z0 + z1) / 2, 40, q, 0.32);
    middle();
    dye(0, block);
    dye(1, crooked);
    dye(2, graves);
    dye(3, towers);
    streets();
    // ground last, when every lamp is known
    floorT("conc", 7, 54, -54, -7, 8, 4, 0, { cell: 4, tint: [0.92, 0.72, 0.52] });
    floorT("cob", -54, -7, -54, -7, 8, 4, 0, { cell: 4, tint: [1.2, 0.72, 0.7] });
    floorT("moss", -54, -7, 7, 54, 8, 4, 0, { cell: 4, tint: [0.85, 1.2, 1.0] });
    floorT("cob", 7, 54, 7, 54, 8, 4, 0, { cell: 4, tint: [0.95, 0.8, 1.35] });
    floorT("road", -7, 7, -54, 54, 7, 6, 0, { cell: 3.6 });
    floorT("road", -54, -7, -7, 7, 7, 6, 0, { cell: 3.6 });
    floorT("road", 7, 54, -7, 7, 7, 6, 0, { cell: 3.6 });
    floorT("cob", -34, -24, 22, 38, 5, 3, 0.02, { cell: 4, tint: [0.7, 1, 0.85] });
    floorT("cob", -24, -7, 29.6, 33, 5, 3, 0.025, { cell: 4, tint: [0.7, 1, 0.85] });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283, b = ((i + 1) / 16) * 6.283, p = (g, r) => [cos(g) * r, 0.02, sin(g) * r];
      for (const [r0, r1, t] of [[6, 13, "stone"], [0, 6, "marb"]]) q4(t, p(b, r1), p(a, r1), p(a, r0), p(b, r0), 2, 2);
    }
    // the edge of town: a wall, and what looks over it
    for (const s of [1, -1]) {
      for (const [a, b, q] of s > 0 ? [[-56, 0, 2], [0, 56, 3]] : [[-56, 0, 1], [0, 56, 0]]) box(a, 0, s > 0 ? 54 : -56, b - a, 9.5, 2, q === 0 ? "brick" : "stone", { m: 3, cell: 9, tint: TT[q] });
      for (const [a, b, q] of s > 0 ? [[-54, 0, 0], [0, 54, 3]] : [[-54, 0, 1], [0, 54, 2]]) box(s > 0 ? 54 : -56, 0, a, 2, 9.5, b - a, q === 0 ? "brick" : "stone", { m: 3, cell: 9, tint: TT[q] });
    }
    for (let i = 0; i < 28; i++) {
      const s = i % 4, a = -48 + ((i >> 2) + 0.5) * 14 + sr(-2, 2), w = sr(8, 11), q = s === 0 ? [a, 57] : s === 1 ? [a, -57 - w] : s === 2 ? [-57 - w, a] : [57, a],
        X = q[0] + w / 2, Z = q[1] + w / 2, k = X > 0 ? (Z > 0 ? 3 : 0) : Z > 0 ? 2 : 1, f = "snew"[s];
      if (k === 0) {
        const h = sr(16, 23);
        box(q[0], 0, q[1], w, h, w, sp(["brick2", "brick"]), { m: 3, cell: 7, nc: 1, tint: TT[0] });
        windows(q[0], q[1], w, w, h, 10.2, 3, f);
      } else if (k === 3) {
        const h = sr(13, 20);
        cyl(X, 0, Z, w * 0.4, h, 9, "brickB", { uw: 0.9, vh: h / 3, tint: TT[3] });
        W.rnd.pop();
        cone(X, h, Z, w * 0.58, w, 9, "tile", { tint: DYE[3].tile, uw: 0.6, vh: 3, lx: sr(-1, 1) });
        for (const y of [10.6]) face("winAL", f, f === "s" ? Z - w * 0.4 : f === "n" ? Z + w * 0.4 : f === "e" ? X + w * 0.4 : X - w * 0.4, f === "s" || f === "n" ? X : Z, y, 1.2, 1.9);
      } else {
        const h = k === 1 ? sr(13, 16) : sr(10, 12);
        box(q[0], 0, q[1], w, h, w, k === 1 ? "brickB" : "dark", { m: 3, cell: 7, nc: 1, tint: TT[k] });
        windows(q[0], q[1], w, w, h, 10, 3, f, 1);
        cone(X, h - 0.2, Z, w * 0.8, k === 1 ? sr(7, 11) : sr(9, 15), 4, "tile", { tint: DYE[k].tile, lx: sr(-3, 3), uw: 2, vh: 4 });
      }
    }
    rides();
    bound(-54, 54, -54, 54);
  },
  sp: [[0, -32], [3, 44], [44, 2.6], [-44, -2.6], [20, -31], [38, -36], [-30, -32], [-45, -29.6], [-27, 27], [-35, 24], [26, 27], [37, 41], [12.4, 9.6], [-14, -10.6], [-40.4, 40], [31, -10], [48.6, -12]],
};
}
// Crooked Town, Purple Hollow and Coffin Yard are inside Midnight Cross now. Empty this list and all three are back everywhere
const MAPOFF = ["roofs", "hollow", "yard", "glass"];
const MAPL = () => MAPK.filter((k) => !MAPOFF.includes(k));
MAPK.push("cross");
