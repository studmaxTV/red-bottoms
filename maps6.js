// maps6.js: the ride-everything layer for the maps that were a bit bare (coils, crowns of iron, heavy chains, floors that hang),
// and Dead Cargo, the small container yard that took the place of Freeway 71 (its key stays "freeway").
"use strict";
{
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, K = window.K6;
const RED = [1.3, 0.09, 0.13], IRON = [0.24, 0.19, 0.27], CH = [0.62, 0.55, 0.68], BONE = [1.25, 1.1, 0.9];
const col = K.col, tx = K.tx;
const more = (k, fn, pre) => {
  const old = MAPS[k].build;
  MAPS[k].build = () => { pre && pre(); old(); const s = _s; fn(); _s = s; };
};
// is there room for somebody riding here? Only what was built before counts
const free = (x, y, z, B, r = 0.45) => !B.some((b) => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r && y + 1.75 > b.y0 && y - 0.12 < b.y1);
// a smooth line you can ride. Where a wall is in the way it stops and goes on behind it
const ride = (P, r = 0.1, t = RED, n, m = 5) => {
  const S = K.smooth(P, n || P.length * 6), B = W.col.slice(), out = [];
  let c = [];
  const end = () => { let L = 0; for (let i = 1; i < c.length; i++) L += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1], c[i][2] - c[i - 1][2]); if (L > 4.5) out.push(c); c = []; };
  for (const p of S) free(p[0], p[1], p[2], B) ? c.push(p) : end();
  end();
  for (const q of out) K.ride_(q, r, t, m);
  return out;
};
const coil = (o) => {
  const { x = 0, z = 0, rx, rz = rx, y0 = 1, y1, n = 1.5, a = -PI / 2, g = 1, tail = [] } = o, P = [], N = Math.round(n * 14);
  for (let i = 0; i <= N; i++) { const b = a + (i / N) * n * TAU; P.push([x + cos(b) * rx * g, lerp(y0, y1, i / N), z + sin(b) * rz * g]); }
  return ride(P.concat(tail), o.r || 0.1, o.t || RED, N * 5);
};
const loop = (rx, rz, y, t = RED, r = 0.09) => { const P = []; for (let i = 0; i <= 28; i++) { const a = (i / 28) * TAU; P.push([cos(a) * rx, y, sin(a) * rz]); } return ride(P, r, t, 110); };
// a crown of iron on chains: spikes, candles, a rim to ride and a floor to stand on
const crown = (x, y, z, r, top, o = {}) => {
  const t = o.t || IRON, n = o.n || 12;
  cyl(x, y - 0.24, z, r, 0.24, n, "metal", { uw: 0.6, tint: [0.75, 0.6, 0.66] });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, p = (g, q, h) => [x + cos(g) * q, y + h, z + sin(g) * q];
    q4("grate", p(b, r, 0.01), p(a, r, 0.01), p(a, 0, 0.01), p(b, 0, 0.01), 1.4, 1.4);
    q4("metal", p(a, r, -0.24), p(b, r, -0.24), p(b, 0, -0.24), p(a, 0, -0.24), 1, 1, { tint: [0.5, 0.36, 0.42] });
    tubeq([p(a, r * 0.98, -0.2), p(a, r * 1.12, -0.75), p(a, r * 0.98, -1.5)], [0.12, 0.09, 0.01], "_w", { tint: o.s || RED }, 4);
    if (i % 3 === 0) { cone(...p(a, r * 0.9, 0), 0.1, 0.3, 5, "bone", { r1: 0.08 }); cone(...p(a, r * 0.9, 0.3), 0.07, 0.26, 5, "_w", { tint: [2.2, 1.2, 0.4], em: 1.6 }); W.halo.push([...p(a, r * 0.9, 0.5), [1.1, 0.45, 0.15]]); }
  }
  for (const [a, b] of [[r * 0.72, r * 0.72], [r * 0.95, r * 0.4], [r * 0.4, r * 0.95]]) col(x - a, y - 0.24, z - b, x + a, y + 0.02, z + b);
  rimRail(x, y + 0.06, z, r + 0.02, 18);
  if (top > y + 3) for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; K.links([x + cos(a) * r * 0.9, y, z + sin(a) * r * 0.9], [x + cos(a) * 0.25, top, z + sin(a) * 0.25], 0.34, 0, CH, { no: 1 }); }
};
// one closed line, all the way round and back into itself. Where something stands in its way it climbs over it
const circuit = (P, o = {}) => {
  const { n = 220, r = 0.1, t = RED, up = 1.1, wide = 0.7, drape = 1 } = o, m = P.length, L = [];
  const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  for (let i = 0; i < n; i++) { const g = (i / n) * m, k = Math.floor(g), u = g - k, q = (j) => P[(k + j + m) % m]; L.push([0, 1, 2].map((x) => cr(q(-1)[x], q(0)[x], q(1)[x], q(2)[x], u))); }
  if (drape) {
    const top = L.map((p) => {
      let y = -99;
      for (const b of W.col) if (!b.edge && !b.mv && b.y1 < 40 && p[0] > b.x0 - wide && p[0] < b.x1 + wide && p[2] > b.z0 - wide && p[2] < b.z1 + wide && b.y0 < p[1] + 1.9 && b.y1 > p[1] - up) y = Math.max(y, b.y1 + up);
      for (const c of W.ramps) if (inR(c, p[0], p[2])) { const h = rampY(c, p[0], p[2]); if (h > p[1] - up && c.b < p[1] + 1.9) y = Math.max(y, h + up); }
      return y;
    });
    // it starts to climb well before the wall, and comes down as gently
    const w = Math.max(3, Math.round(n / 26)), hi = L.map((p, i) => { let y = p[1]; for (let k = -w; k <= w; k++) y = Math.max(y, top[(i + k + n) % n]); return y; });
    for (let z = 0; z < 14; z++) {
      const low = L.map((p, i) => { let y = 0, c = 0; for (let k = -w; k <= w; k++) { const g = 1 + cos((k / (w + 1)) * PI); y += hi[(i + k + n) % n] * g; c += g; } p[1] = y / c; return Math.max(0, top[i] - p[1]); });
      if (Math.max(...low) < 0.05) break;
      for (let i = 0; i < n; i++) if (low[i] > 0) for (let k = -w; k <= w; k++) hi[(i + k + n) % n] += (low[i] * 1.5) / w;
    }
  }
  L.push(L[0].slice());
  tubeq(L, r, "_w", { tint: t }, 5); rail(L);
  const q = W.rails[W.rails.length - 1]; q[o.held ? "held" : "legs"] = 1; q.ck = 1;
  return L;
};
const links = (a, b, sag = 1.4, s = 0.5) => K.links(a, b, s, sag, CH);
const hook = (x, y, z) => { const B = W.col; if (!free(x, y - 1, z, B, 0.6)) return; const H = W.hang; W.hang = null; chain(x, y, z, y + 5); W.hang = H; };
const hooks = (n, rx, rz, y, a0 = 0.3) => { for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU; hook(cos(a) * rx, y + (i % 2) * 1.6, sin(a) * rz); } };

// ================================================================ The Shoe House: gold piping along the sides of the big heels. That is the line, and it was always there to ride
more("shoes", () => {
  const G = [1.5, 0.95, 0.34];
  for (const r of W.rails) if (r.edge && r.p.length === 5) tubeq(r.p.map((v) => [v.x, v.y - 0.03, v.z]), 0.07, "_w", { tint: G }, 5);
});
// ================================================================ Lantern Shrine: something very long sleeps round the outside of the garden. It touches nothing. Ride its back
more("shrine", () => {
  const P = [], N = 64, SC = [0.62, 0.03, 0.06], E = 0.62, so = (v) => Math.sign(v) * Math.pow(abs(v), E);
  // once round and back into its own mouth, well outside every island: low where the side islands are, high over the gate and the hall
  const at0 = (f) => { const a = PI * 0.62 + f * TAU; return [so(cos(a)) * 29.5, 4.6 - 2.5 * cos(2 * a) + 0.35 * sin(a * 7), -2 + so(sin(a)) * 34]; };
  for (let i = 0; i <= N; i++) P.push(at0((i / N) * 0.955));
  const S = K.smooth(P, 210), R = S.map((_, i) => 1.15 * Math.min(1, 0.22 + i / 50));
  tubeq(S, R, "tile", { tint: [1.9, 0.12, 0.16] }, 10);
  { // the gold line on its back runs on over the head and down onto the tail
    const L = []; for (let i = 0; i <= 200; i++) { const f = i / 200, p = at0(f % 1), g = f / 0.955, h = g < 1 ? 1.15 * Math.min(1, 0.22 + (g * 209) / 50) : 0, u = f > 0.94 ? sst((f - 0.94) / 0.06) : 0; L.push([p[0], p[1] + lerp(f > 0.9 ? 1.15 + 1.1 * sst(Math.min(1, (f - 0.9) / 0.04)) : h, 0.253, u) + 0.08, p[2]]); }
    L[200] = L[0].slice(); tubeq(L, 0.07, "_w", { tint: [1.4, 0.9, 0.3] }, 4); rail(L); const q = W.rails[W.rails.length - 1]; q.legs = 1; q.ck = 1;
  }
  for (let i = 4; i < S.length - 3; i += 2) {
    const p = S[i], q = S[i + 1], d = V3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(), s = V3().crossVectors(d, UP).normalize(), r = R[i];
    for (const g of [1, -1]) tubeq([[p[0] + s.x * r * g * 0.75, p[1] + r * 0.6, p[2] + s.z * r * g * 0.75], [p[0] + s.x * r * g * 1.35 - d.x * 0.7, p[1] + r * 1.5, p[2] + s.z * r * g * 1.35 - d.z * 0.7]], [0.26, 0.01], "_w", { tint: BONE }, 4);
    q4("_w", [p[0] - s.x * r * 0.72, p[1] - r * 0.72, p[2] - s.z * r * 0.72], [p[0] + s.x * r * 0.72, p[1] - r * 0.72, p[2] + s.z * r * 0.72], [q[0] + s.x * r * 0.72, q[1] - r * 0.74, q[2] + s.z * r * 0.72], [q[0] - s.x * r * 0.72, q[1] - r * 0.74, q[2] - s.z * r * 0.72], 1, 1, { tint: [1.0, 0.62, 0.24] });
  }
  { // its head: long jaw, horns, two lamps for eyes, whiskers. It looks in over the wall
    const h = S[S.length - 1], q = S[S.length - 6], d = V3(h[0] - q[0], 0, h[2] - q[2]).normalize(), s = V3(d.z, 0, -d.x), Z = 2.4, at = (f, u, l) => [h[0] + (d.x * f + s.x * l) * Z, h[1] + u * Z, h[2] + (d.z * f + s.z * l) * Z], w = (a) => a.map((v) => v * Z);
    tubeq([at(-0.3, 0, 0), at(0.5, 0.12, 0), at(1.3, 0.05, 0), at(2.2, -0.12, 0)], w([0.46, 0.66, 0.5, 0.26]), "tile", { tint: [1.9, 0.12, 0.16] }, 10);
    tubeq([at(0.3, -0.45, 0), at(1.2, -0.72, 0), at(1.95, -0.72, 0)], w([0.32, 0.28, 0.12]), "_w", { tint: SC }, 7);
    for (const g of [1, -1]) {
      tubeq([at(0.3, 0.5, g * 0.3), at(-0.4, 1.3, g * 0.6), at(-1.3, 1.6, g * 0.85)], w([0.15, 0.1, 0.01]), "_w", { tint: BONE }, 6);
      cone(...at(0.95, 0.38, g * 0.4), 0.15 * Z, 0.22 * Z, 7, "_w", { tint: [2.4, 1.5, 0.4], em: 1.7 }); W.halo.push([...at(0.95, 0.5, g * 0.4), [1.6, 0.6, 0.15]]);
      tubeq([at(2.0, -0.05, g * 0.2), at(2.5, -0.7, g * 0.8), at(1.8, -1.5, g * 1.3)], w([0.05, 0.04, 0.01]), "_w", { tint: [1.4, 0.9, 0.3] }, 4);
      for (const f of [1.2, 1.6, 2.0]) cone(...at(f, -0.34, g * 0.2), 0.02, 0.24 * Z, 4, "_w", { tint: BONE, r1: 0.07 * Z });
    }
  }
});
// ================================================================ The Vein: her spine comes out of the ground, goes once round the ribs, through one gap between them,
// over the big spine on top and down to the far island. Nothing in the middle, nothing that ends in the air
more("vein", () => {
  const own = () => (W.rails[W.rails.length - 1].legs = 1), P = [], R0 = 16, N = 30;
  for (let i = 0; i <= N; i++) { const f = i / N, a = -PI / 2 + f * TAU * 1.13; P.push([cos(a) * R0, 0.9 + 6.7 * f, sin(a) * R0]); }
  P.push([15.9, 7.7, -1.4], [15, 7.9, 1.2], [12.8, 8, 2.28], [10, 8.05, 2.3], [5, 8.3, 2.5], [0, 8.4, 2.6], [-5, 8.3, 2.5], [-10, 8.2, 2.3], [-12.8, 8.3, 2.2], [-15.2, 8.7, 0.4], [-16, 9.3, -3.4], [-14.8, 10.5, -9], [-10.8, 12.2, -13.4], [-5, 14, -15.4], [-1.2, 14.9, -14.6], [0, 15, -12]);
  const S = K.smooth(P, 170), L = S.length;
  tubeq(S, S.map((_, i) => 0.2 * Math.min(1, 0.3 + i / 12)), "flesh", { tint: [1.2, 0.5, 0.5] }, 6);
  for (let i = 1; i < L - 1; i += 2) {
    const p = S[i], q = S[i + 1], d = V3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(), s = V3().crossVectors(d, UP).normalize(), e = 0.24;
    // she pulls her own ribs in where she goes between the big ones
    const w = abs(p[0]) < 13.6 && p[2] > 0.8 && p[2] < 4 && p[1] > 7 ? 0.55 : 1;
    tubeq([[p[0] - d.x * e, p[1] - d.y * e, p[2] - d.z * e], [p[0] + d.x * e, p[1] + d.y * e, p[2] + d.z * e]], 0.36, "bone", {}, 7);
    for (const g of [1, -1]) tubeq([p, [p[0] + s.x * g * 0.75 * w, p[1] - 0.12, p[2] + s.z * g * 0.75 * w], [p[0] + s.x * g * 1.05 * w, p[1] - 0.7, p[2] + s.z * g * 1.05 * w]], [0.16, 0.12, 0.02], "bone", {}, 4);
    tubeq([[p[0], p[1] - 0.2, p[2]], [p[0] - d.x * 0.2, p[1] - 0.95, p[2] - d.z * 0.2]], [0.15, 0.01], "bone", {}, 4);
  }
  // the line on her back, and on over the top of the cage to the far island
  const T = S.filter((_, i) => i % 3 === 0).map((p) => [p[0], p[1] + 0.42, p[2]]);
  T.push([0.3, 15.55, -8], [0.5, 15.6, -4], [0, 15.6, 0], [-0.4, 15.4, 4], [-0.2, 14.9, 9], [0, 14, 12.6], [0, 11.6, 16.4], [0, 7.4, 19.6], [0, 3.6, 21.8], [0, 1.5, 23.4]);
  const Q = K.smooth(T, 230);
  tubeq(Q, 0.05, "_w", { tint: RED }, 4); rail(Q); own();
  tubeq(Q.slice(-62), 0.12, "flesh", { tint: [1.2, 0.5, 0.5] }, 5);
  // one line round the very outside, held up by fingers of bone out of the blood
  const O = [], M = 72, E = 0.55, so = (v) => Math.sign(v) * Math.pow(abs(v), E);
  for (let i = 0; i <= M; i++) { const a = (i / M) * TAU; O.push([so(cos(a)) * 28.4, 5.4 + 0.5 * sin(a * 4), so(sin(a)) * 28.4]); }
  tubeq(O, 0.11, "_w", { tint: RED }, 5); rail(O); own();
  for (let i = 3; i < M; i += 6) { const p = O[i], k = 1.13; tubeq([[p[0] * k, -4, p[2] * k], [p[0] * k * 1.01, 1.5, p[2] * k * 1.01], [p[0] * 1.05, 4.6, p[2] * 1.05], [p[0], p[1] - 0.05, p[2]]], [0.6, 0.45, 0.26, 0.1], "bone", {}, 6); }
});
// ================================================================ Eclipse Keep: thorns of iron round the black sun, chains from tower to tower
more("keep", () => {
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) links([a * 23.6, 12.2, b * 27.4], [a * 23.6, 12.2, b * 12], 1.8, 0.62);
  for (const s of [1, -1]) crown(s * 14.6, 7.6, 0, 2.3, 17);
  hooks(4, 15.4, 15.4, 8.4, 0.785);
});
// ================================================================ the towns: one power line goes over all the roofs and comes back to where it began
more("roofs", () => circuit([[-4.5, 8, -26.5], [3, 7, -27.5], [14, 8, -25], [17, 9, -10], [18, 9.4, 4], [16, 8.6, 18], [6, 8, 25], [-7, 8, 25], [-10, 8, 16], [-17, 8, 3], [-13, 8, -14]], { t: IRON, r: 0.08, held: 1 }));
more("hollow", () => circuit([[-7, 7, -24], [1, 6, -21], [16, 7, -24], [21, 6.6, -8], [20, 6.6, 9], [13, 7, 20], [0, 6, 22], [-13, 7, 21], [-11, 7, 10], [-13, 7, -8]], { t: IRON, r: 0.08, held: 1 }));
more("yard", () => circuit([[-15, 6, -20], [0, 5, -20.6], [15, 6, -20], [23.4, 6, -8], [22, 5.4, 4], [14, 6, 12], [0, 5, 13], [-14, 6, 12], [-22, 5.4, 4], [-23.4, 6, -8]], { t: IRON, r: 0.08, held: 1 }));
more("lowride", () => { for (const z of [-30, 31]) cable([-10.6, 9.6, z], [10.6, 9.6, z], 1.2, 1); });
// ================================================================ The Block: a dead radio mast in the middle, and every roof hangs off it
more("block", () => {
  const H = 17, w = (y) => lerp(1.5, 0.35, y / H), X = 0, Z = 4;
  if (free(X, 0.4, Z, W.col, 1.6)) {
    for (const a of [1, -1]) for (const b of [1, -1]) tubeq([[X + a * 1.5, 0, Z + b * 1.5], [X + a * 0.35, H, Z + b * 0.35]], 0.11, "_w", { tint: RED }, 4);
    for (let i = 0; i < 9; i++) { const y = (i * H) / 9, u = ((i + 1) * H) / 9, p = w(y), q = w(u); for (const g of [1, -1]) { tubeq([[X - p, y, Z + g * p], [X + q, u, Z + g * q]], 0.05, "_w", { tint: IRON }, 3); tubeq([[X + g * p, y, Z - p], [X + g * q, u, Z + q]], 0.05, "_w", { tint: IRON }, 3); } }
    col(X - 1.1, 0, Z - 1.1, X + 1.1, 6, Z + 1.1, { nog: 1 }); col(X - 0.7, 6, Z - 0.7, X + 0.7, H, Z + 0.7, { nog: 1, thin: 1 });
    cone(X, H, Z, 0.3, 3.4, 5, "_w", { tint: RED }); W.halo.push([X, H + 3.4, Z, [1.8, 0.1, 0.12]]);
  }
  for (const g of [1, -1]) coil({ x: X, z: Z, rx: 5.2, y0: g > 0 ? 1 : 2.4, y1: 13.4, n: 2.1, g });
  crown(X, 13.6, Z, 2.8, 0);
  for (const [a, b, y] of [[20, -14, 9.8], [-18, 13, 9.8], [20, 13, 9.8], [-22, -14, 7]]) links([X + Math.sign(a) * 2.4, 13.8, Z + Math.sign(b) * 1.4], [a, y + 1.4, b], 1.6, 0.46);
  hooks(6, 11, 11, 7.4);
}, () => glow(0, 9, 4, 14, [1.5, 0.1, 0.14]));

// ================================================================ DEAD CARGO. A yard the size of a grudge: four stacks turned round one crane, and a box that never got put down
SKY.cargo = { top: [0.012, 0.0, 0.006], hor: [0.55, 0.015, 0.035], sky: [0.4, 0.3, 0.38], gnd: [0.16, 0.05, 0.07], sun: [0.95, 0.66, 0.6], fog: [0.17, 0.008, 0.02], fd: 0.0088 };
const texs = () => {
  tx("k_cont", 64, 64, (x) => {
    x.fillStyle = "#b8b0b0"; x.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 8; i++) { const g = x.createLinearGradient(i * 8, 0, i * 8 + 8, 0); g.addColorStop(0, "#5a5256"); g.addColorStop(0.25, "#d8d0d0"); g.addColorStop(0.6, "#b0a6a8"); g.addColorStop(0.75, "#4a4246"); g.addColorStop(1, "#3a3236"); x.fillStyle = g; x.fillRect(i * 8, 5, 8, 54); }
    x.fillStyle = "#1a1014"; x.fillRect(0, 4, 64, 1.5); x.fillRect(0, 58, 64, 1.5);
    x.globalAlpha = 0.5; for (let i = 0; i < 16; i++) { x.fillStyle = sp(["#6a2a14", "#3a1810", "#8a3a1a"]); const a = sr(64), b = sr(10, 56); x.fillRect(a, b, sr(1, 3), sr(3, 14)); }
  });
  tx("k_door", 64, 64, (x) => {
    x.fillStyle = "#a8a0a0"; x.fillRect(0, 0, 64, 64); x.fillStyle = "#1a1014"; x.fillRect(0, 0, 64, 2); x.fillRect(0, 62, 64, 2); x.fillRect(31, 0, 2, 64); x.fillRect(0, 0, 2, 64); x.fillRect(62, 0, 2, 64);
    for (const a of [8, 22, 40, 54]) { x.fillStyle = "#e8e0e0"; x.fillRect(a, 3, 2, 58); x.fillStyle = "#30262a"; x.fillRect(a + 2, 3, 1, 58); x.fillStyle = "#5a5054"; x.fillRect(a - 2, 34, 7, 3); }
    x.fillStyle = "#6a6266"; for (const b of [14, 26, 48]) { x.fillRect(3, b, 27, 1); x.fillRect(34, b, 27, 1); }
  });
};
const CT = [[0.86, 0.05, 0.08], [0.17, 0.13, 0.17], [1.0, 0.92, 0.84], [0.42, 0.03, 0.06], [0.34, 0.28, 0.34]];
// one box off a ship. ax: which way it lies. open: both doors gone, you can run through it
const L_ = 7.2, W_ = 2.7, H_ = 2.7;
const cont = (x, y, z, ax, t, o = {}) => {
  const T = CT[t], l = o.l || L_, w = ax === "x" ? l : W_, d = ax === "x" ? W_ : l, a = { m: 2.7, tint: T, cell: 2.7, nc: o.nc }, x0 = x - w / 2, z0 = z - d / 2, k = 0.14;
  if (o.open) {
    const i = { ...a, tint: T.map((v) => v * 0.85) };
    box(x0, y, z0, w, k, d, "plank", { m: 2, u: 1 }); box(x0, y + H_ - k, z0, w, k, d, "k_cont", i);
    if (ax === "x") { box(x0, y + k, z0, w, H_ - 2 * k, k, "k_cont", i); box(x0, y + k, z0 + d - k, w, H_ - 2 * k, k, "k_cont", i); }
    else { box(x0, y + k, z0, k, H_ - 2 * k, d, "k_cont", i); box(x0 + w - k, y + k, z0, k, H_ - 2 * k, d, "k_cont", i); }
    // one lamp inside
    cone(x, y + H_ - 0.36, z, 0.16, 0.2, 6, "_w", { tint: [2.2, 0.3, 0.2], em: 1.6, r1: 0.05 }); W.halo.push([x, y + H_ - 0.5, z, [1.4, 0.15, 0.1]]);
  } else {
    box(x0, y, z0, w, H_, d, "k_cont", { ...a, u: 1 });
    if (ax === "x") { face("k_door", "e", x0 + w, z, y, W_, H_, { tint: T, off: -0.03 }); face("k_door", "w", x0, z, y, W_, H_, { tint: T, off: -0.03 }); }
    else { face("k_door", "s", z0, x, y, W_, H_, { tint: T, off: -0.03 }); face("k_door", "n", z0 + d, x, y, W_, H_, { tint: T, off: -0.03 }); }
  }
  // corner posts
  if (!o.nc) for (const [a1, b1] of [[0, 0], [1, 0], [0, 1], [1, 1]]) box(x0 + a1 * (w - 0.18) - 0.01, y, z0 + b1 * (d - 0.18) - 0.01, 0.2, H_ + 0.015, 0.2, "_w", { tint: T.map((v) => v * 0.45), nc: 1, cell: 9 });
};
MAPS.freeway = {
  n: "Dead Cargo", top: 22, sky: "cargo", spawn: [0, -18.4, 0], moon: [0.3, 0.3, 1],
  build() {
    slab(); texs();
    const HOT = [1.6, 0.12, 0.1], AMB = [1.4, 0.72, 0.28], B = 21;
    glow(0, 9, 0, 17, HOT); glow(0, 1.5, 0, 9, HOT);
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { glow(a * 16, 9.5, b * 16, 17, AMB); glow(a * 8, 1.6, -b * 11, 8, HOT); }
    floorT("conc", -B - 2, B + 2, -B - 2, B + 2, 6, 3, 0, { tint: [0.62, 0.5, 0.52] });
    // painted lanes, a drain with a red light in it
    for (const s of [1, -1]) { quad("_w", [s * 5.6 - 0.08, 0.02, 19], [0.16, 0, 0], [0, 0, -38], [0, 1, 0], 1, 1, { tint: [1.3, 0.08, 0.1], cell: 3 }); quad("_w", [-19, 0.02, s * 5.6 + 0.08], [38, 0, 0], [0, 0, -0.16], [0, 1, 0], 1, 1, { tint: [1.3, 0.08, 0.1], cell: 3 }); }
    quad("pool", [-2.4, 0.025, 2.4], [4.8, 0, 0], [0, 0, -4.8], [0, 1, 0], 1, 1, { em: 1.1 }); quad("grate", [-2.6, 0.05, 2.6], [5.2, 0, 0], [0, 0, -5.2], [0, 1, 0], 4, 4, {});
    // four corners, each the last one turned by a quarter
    const CK = [], TT = [[2, 1, 0, 3, 0], [1, 0, 4, 2, 3], [1, 3, 0, 1, 4], [3, 2, 1, 2, 1]];
    for (let q = 0; q < 4; q++) {
      const c = [1, 0, -1, 0][q], s = [0, 1, 0, -1][q], R = (x, z) => [x * c - z * s, x * s + z * c], ax = (a) => (q % 2 ? (a === "x" ? "z" : "x") : a), t = TT[q];
      const C = (x, y, z, a, k, o) => { const p = R(x, z); cont(p[0], y, p[1], ax(a), k, o); }, rr = (P, r, k, n) => ride(P.map((p) => { const v = R(p[0], p[2]); return [v[0], p[1], v[1]]; }), r, k, n);
      // a box to run through, and one across its back
      C(8.2, 0, -10.4, "z", t[0], { open: 1 }); C(9.8, H_, -12.2, "x", t[1]);
      // the tall stack in the corner: three high, turned as it goes up
      C(16.2, 0, -17.6, "x", t[2]); C(18.2, 0, -12.2, "z", t[3]); C(17.6, H_, -15.4, "z", t[4]); C(16.4, H_ * 2, -17.4, "x", t[0], { open: 1 });
      // a short one by the lane as a step, crates in front of it
      C(13.4, 0, -5.0, "x", t[3], { l: 4.6 });
      for (const [x, y, z, w] of [[10.2, 0, -5.4, 1.2], [4.2, 0, -14.6, 1.3], [4.1, 0, -6.9, 1.1], [18.8, 0, -6.6, 1.4], [12.6, 0, -15, 1.3], [12.5, 1.3, -14.9, 0.9]]) { const p = R(x, z); box(p[0] - w / 2, y, p[1] - w / 2, w, w, w, "plank", { m: 1.3 }); }
      // what somebody sprayed on them
      if (q % 2 === 0) { const p = R(8.2 - W_ / 2, -10.4); face("graf", q ? "e" : "w", p[0], p[1], 0.35, 5.4, 2, { off: 0.02 }); } else { const p = R(13.4, -5 + W_ / 2); face("graf", q === 1 ? "w" : "e", p[0], p[1], 0.5, 4, 1.6, { off: 0.02 }); }
      // from the lane up the corner, over the stack, and out to the crane
      for (const p of [[2.6, 1.2, -18.6], [6.4, 1.8, -18.4], [11, 4.4, -19.8], [18, 8.9, -20.2], [20.2, 10, -17], [20.3, 8.2, -10], [19.8, 4, -4]]) { const v = R(p[0], p[2]); CK.push([v[0], p[1], v[1]]); }
      const l = R(19.8, -19.8); tubeq([[l[0], 0, l[1]], [l[0], 12.6, l[1]]], 0.16, "_w", { tint: IRON }, 5); const e = R(18.8, -18.8); box(e[0] - 0.7, 12.2, e[1] - 0.7, 1.4, 0.4, 1.4, "_w", { tint: [2.2, 1.6, 0.9], em: 1.5, nc: 1, cell: 9, u: 1 }); W.halo.push([e[0], 12, e[1], [1.6, 1, 0.5]]);
      const h = R(12.6, -9.2); hook(h[0], 8.6, h[1]); const g = R(5.4, -2.2); hook(g[0], 6.6, g[1]);
      // the wall: more boxes than anybody will ever come for
      for (let i = 0; i < 6; i++) for (let y = 0; y < 3; y++) { const v = R(-18.2 + i * 7.3, -B - 1.5), k = Math.floor(sr(5)); if (y === 2 && sr() < 0.35) continue; cont(v[0] + (q % 2 ? 0 : sr(-0.2, 0.2)), y * H_, v[1], ax("x"), k, { nc: 1 }); }
    }
    // the line round the yard: up over every corner stack, down to the floor between them, and never an end
    circuit(CK, { held: 1, drape: 0, n: 240 });
    // the crane: four legs, a cab nobody comes down from
    for (const a of [1, -1]) for (const b of [1, -1]) { tubeq([[a * 3.1, 0, b * 3.1], [a * 1.5, 12.4, b * 1.5]], 0.2, "_w", { tint: RED }, 5); for (let i = 0; i < 3; i++) col(a * lerp(3.1, 1.5, i / 3) - 0.22, i * 4.1, b * lerp(3.1, 1.5, i / 3) - 0.22, a * lerp(3.1, 1.5, i / 3) + 0.22, i * 4.1 + 4.1, b * lerp(3.1, 1.5, i / 3) + 0.22, { nog: 1, thin: 1 }); }
    for (let i = 0; i < 5; i++) { const y = 1.6 + i * 2.1, p = lerp(3.1, 1.5, y / 12.4), q = lerp(3.1, 1.5, (y + 2.1) / 12.4); for (const g of [1, -1]) { tubeq([[-p, y, g * p], [q, y + 2.1, g * q]], 0.07, "_w", { tint: IRON }, 3); tubeq([[g * p, y, p], [g * q, y + 2.1, -q]], 0.07, "_w", { tint: IRON }, 3); } }
    box(-3.4, 12.2, -3.4, 6.8, 0.35, 6.8, "metal", { m: 2, top: "grate", mt: 1 });
    for (const s of [1, -1]) { rail([[s * 3.4, 12.6, -3.3], [s * 3.4, 12.6, 3.3]]); rail([[-3.3, 12.6, s * 3.4], [3.3, 12.6, s * 3.4]]); }
    box(-1.5, 12.55, -1.5, 3, 2.5, 3, "k_cont", { m: 2.7, tint: CT[1] }); for (const f of ["n", "s", "e", "w"]) face("winP", f, f === "s" || f === "w" ? -1.5 : 1.5, 0, 13.1, 2, 1.3, { str: 1, em: 1.5 });
    cone(0, 15.05, 0, 1.9, 2.2, 4, "tile", { uw: 1, vh: 2 }); W.halo.push([0, 17.4, 0, [1.8, 0.1, 0.1]]);
    // two arms across the yard, and heavy chain down to the corners
    for (const s of [1, -1]) { for (const o of [0.5, -0.5]) tubeq([[o, 15.4, s * 2], [o, 15.4, s * 19]], 0.1, "_w", { tint: RED }, 4); for (let i = 0; i < 8; i++) tubeq([[0.5, 15.4, s * (2 + i * 2.1)], [-0.5, 15.4, s * (3.05 + i * 2.1)], [0.5, 15.4, s * (4.1 + i * 2.1)]], 0.05, "_w", { tint: IRON }, 3); rail([[0, 15.55, s * 3], [0, 15.55, s * 18.8]]); W.rails[W.rails.length - 1].held = 1; tubeq([[0, 17.2, 0], [0, 15.5, s * 18]], 0.05, "_w", { tint: IRON }, 3); }
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) links([a * 3.2, 12.4, b * 3.2], [a * 18.6, 8.6, b * 18.6], 1.4);
    // ships behind the wall, asleep
    for (const [x, z, w, d, h] of [[-46, 34, 60, 12, 13], [38, -20, 12, 70, 16], [-30, -44, 70, 10, 11]]) { box(x, -1, z, w, h, d, "dark", { m: 4, nc: 1, cell: 14, tint: [0.7, 0.4, 0.45] }); for (let i = 0; i < 6; i++) { const X = x + (w > d ? (i + 0.5) * (w / 6) : 4), Z = z + (w > d ? 3 : (i + 0.5) * (d / 6)); box(X - 2, h - 1, Z - 2, 4, sr(2, 7), 4, "k_cont", { m: 2.7, nc: 1, cell: 9, tint: CT[i % 5] }); } }
    // the box that never got put down: it swings round the yard, and you can ride it
    mover(
      (t, m) => { const a = t * TAU / 40; m.p.set(cos(a) * 10.2, 6.9 + 0.5 * sin(a * 3), sin(a) * 10.2); },
      () => {
        box(-2.4, -0.3, -1.2, 4.8, 0.3, 2.4, "plank", { m: 2, u: 1 });
        for (const s of [1, -1]) { box(-2.4, 0, s * 1.2 - 0.06, 4.8, 0.5, 0.12, "k_cont", { m: 2.7, tint: CT[0] }); tubeq([[-2.4, 0.52, s * 1.2], [2.4, 0.52, s * 1.2]], 0.06, "_w", { tint: RED }, 4); for (const a of [2.2, -2.2]) tubeq([[a, 0.4, s * 1.1], [0, 4.4, 0]], 0.04, "_w", { tint: CH }, 3); }
        tubeq([[0, 4.4, 0], [0, 8.3, 0]], 0.05, "_w", { tint: CH }, 3);
      },
      { per: 40 },
    );
    for (const [x, z] of [[17.6, 2], [-17.6, -2]]) K4.pad(x, 0.02, z, 19, [-Math.sign(x) * 4, 0], 1.2, HOT);
    K.ash(B, 20, B);
    bound(-B, B, -B, B);
  },
  sp: [[0, -18], [0, 18], [18, 0], [-18, 0], [3.4, -11], [-3.4, 11], [11, 2.6], [-11, -2.6], [12, -8.4], [-12, 8.4], [-8.4, -12.6], [8.4, 12.6]],
};
if (typeof RAILS !== "undefined") delete RAILS.freeway;
delete SPREAD.freeway;
}
