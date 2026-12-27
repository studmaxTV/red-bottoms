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
// ================================================================ Red Chapel: the floor. A stone that never stops turning, what runs off it, and everything that fell from above
more("chapel", () => {
  const BL = [1.5, 0.05, 0.09], GD = [1.45, 0.95, 0.3], ST = [0.8, 0.78, 0.92], R = 3.2, w = TAU / 34;
  // the turning stone, with a seal cut into it
  cyl(0, 0, 0, R + 0.5, 0.22, 20, "bone", { uw: 0.6 }); for (const [a, b] of [[0.95, 0.38], [0.72, 0.72], [0.38, 0.95]]) { col(-(R + 0.5) * a, 0, -(R + 0.5) * b, (R + 0.5) * a, 0.22, (R + 0.5) * b, { nog: 1 }); col(-R * a, 0, -R * b, R * a, 0.46, R * b, { nog: 1 }); }
  const seal = K4.part([0, 0.46, 0], () => {
    cyl(0, 0.2, 0, R, 0.26, 20, "stone", { uw: 0.6 });
    for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, b = ((i + 1) / 20) * TAU, p = (t, r) => [cos(t) * r, 0.47, sin(t) * r]; q4("stone", p(b, R), p(a, R), p(a, 0), p(b, 0), 1, 1.6, { tint: [0.6, 0.56, 0.7] }); for (const [r0, r1] of [[2.72, 2.84], [1.5, 1.58]]) { const q = (t, r) => [cos(t) * r, 0.485, sin(t) * r]; q4("_w", q(b, r1), q(a, r1), q(a, r0), q(b, r0), 1, 1, { tint: BL, em: 1.3 }); } }
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, b = ((i + 2) / 5) * TAU, p = [cos(a) * 2.7, sin(a) * 2.7], q = [cos(b) * 2.7, sin(b) * 2.7], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [((q[1] - p[1]) / l) * 0.06, (-(q[0] - p[0]) / l) * 0.06]; for (const g of [1, -1]) q4("_w", [p[0] + n[0] * g, 0.49, p[1] + n[1] * g], [p[0] - n[0] * g, 0.49, p[1] - n[1] * g], [q[0] - n[0] * g, 0.49, q[1] - n[1] * g], [q[0] + n[0] * g, 0.49, q[1] + n[1] * g], 1, 1, { tint: BL, em: 1.3 }); }
    for (let i = 0; i < 5; i++) { const a = ((i + 0.5) / 5) * TAU; for (const [d, h] of [[0, 0.42], [0.14, 0.26], [-0.13, 0.2]]) { const x = cos(a + d) * 2.95, z = sin(a + d) * 2.95; cyl(x, 0.46, z, 0.06, h, 6, "_w", { tint: [1.5, 1.4, 1.1] }); cone(x, 0.46 + h, z, 0.05, 0.16, 5, "_w", { tint: [2.2, 1.2, 0.35], em: 1.6 }); } }
  });
  W.h3.spin = W.h3.spin || []; W.h3.spin.push({ x: 0, z: 0, y: 0.46, r: R, w }); W.h3.fx.push((t) => { seal.rotation.y = (w * t) % TAU; });
  rail(Array.from({ length: 21 }, (_, i) => [cos((i / 20) * TAU) * R, 0.5, sin((i / 20) * TAU) * R])); W.rails[W.rails.length - 1].held = 1; glow(0, 2.4, 0, 8, [1.3, 0.16, 0.2]);
  // what runs off it: channels cut in the floor, out to the bowls, the door and the altar
  const run = (a, b, d = 0.24) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = ((b[1] - a[1]) / l), nz = (-(b[0] - a[0]) / l), s = (k, y, t, o) => q4(t, [a[0] + nx * k, y, a[1] + nz * k], [b[0] + nx * k, y, b[1] + nz * k], [b[0] - nx * k, y, b[1] - nz * k], [a[0] - nx * k, y, a[1] - nz * k], l / 1.4, 0.5, o); s(d + 0.12, 0.034, "_w", { tint: [0.05, 0.03, 0.06] }); s(-d - 0.12, 0.034, "_w", { tint: [0.05, 0.03, 0.06] }); s(d, 0.045, "pool", { em: 1.15 }); s(-d, 0.045, "pool", { em: 1.15 }); };
  for (const s of [1, -1]) { run([s * 3.6, 0], [s * 5.4, 0]); run([s * 3.05, -3.4], [s * 3.05, -21]); run([s * 3.05, 3.4], [s * 3.05, 18.6]); run([s * 2.6, -2.6], [s * 3.05, -3.5]); run([s * 2.6, 2.6], [s * 3.05, 3.5]); for (const z of [-5.5, 5.5]) run([s * 3.05, z], [s * 8.4, z], 0.16); }
  // four who kneel towards it
  for (const s of [1, -1]) for (const z of [4.7, -4.7]) { box(s * 5 - 0.65, 0, z - 0.65, 1.3, 0.75, 1.3, "bone", { m: 1.4 }); K4.angel(s * 5, 0.75, z, 1.25, Math.atan2(-s * 5, -z), ST); col(s * 5 - 0.45, 0.75, z - 0.45, s * 5 + 0.45, 2.9, z + 0.45, { nog: 1 }); }
  // a bell that came down, and the hole it made
  { const X = -4.7, Z = 16.2, t = [0.62, 0.42, 0.2], P = [[0, 0], [0.25, 0], [0.8, 0.3], [0.98, 0.9], [1.12, 1.6], [1.5, 2.1]], n = 14, at = (a, r, h) => { const y = cos(a) * r, x = sin(a) * r, q = 0.24; return [X - 1 + h * cos(q) - y * sin(q) * 0.2, 1.32 + y - h * 0.02, Z + x]; };
    for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, [r0, h0] = P[j], [r1, h1] = P[j + 1]; for (const g of [1, 0.93]) { const v = [at(a, r0 * g, h0), at(b, r0 * g, h0), at(b, r1 * g, h1), at(a, r1 * g, h1)]; if (g < 1) v.reverse(); q4("metal", ...v, 1, 0.6, { tint: g < 1 ? t.map((v) => v * 0.35) : t.map((v) => v * 2) }); } }
    col(X - 1, 0, Z - 1.15, X + 1.25, 2.35, Z + 1.15); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 1.6 + (i % 3) * 0.45; box(X + cos(a) * r - 0.2, 0, Z + sin(a) * r - 0.16, 0.42, 0.2 + (i % 3) * 0.08, 0.34, "stone", { nc: 1, cell: 9, m: 1.4 }); } }
  // a chandelier that did too: ride the rim
  { const X = 4.8, Z = 16.2, r = 1.65, P = Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * TAU; return [X + cos(a) * r, 0.62 + 0.42 * sin(a), Z + sin(a) * r]; }); tubeq(P, 0.13, "metal", {}, 6); rail(P); W.rails[W.rails.length - 1].held = 1;
    for (let i = 0; i < 4; i++) { const p = P[i * 5]; tubeq([p, [X, 0.7, Z]], 0.07, "_w", { tint: IRON }, 4); } for (let i = 0; i < 10; i++) { const p = P[i * 2]; cyl(p[0], p[1] + 0.1, p[2], 0.07, 0.3, 5, "_w", { tint: [1.5, 1.4, 1.1] }); if (i % 3) { cone(p[0], p[1] + 0.4, p[2], 0.05, 0.2, 4, "_w", { tint: [2.2, 1.2, 0.35], em: 1.5 }); } } links([X, 0.7, Z], [X + 1.6, 0.1, Z - 2.6], 0.2, 0.3); W.halo.push([X, 1.4, Z, [1.3, 0.7, 0.25]]); }
  // boxes to confess in, under the galleries
  for (const s of [1, -1]) for (const z of [-5.5, 5.5]) { const X = s > 0 ? 14.9 : -16.9; box(X, 0, z - 1.7, 2, 3, 3.4, "plank", { m: 1.4 }); box(X - 0.12, 3, z - 1.85, 2.24, 0.22, 3.7, "bone", { m: 1.6, u: 1 }); const f = s > 0 ? "w" : "e", W_ = s > 0 ? X : X + 2; for (const g of [-1, 1]) { face("_w", f, W_, z + g * 0.95, 0.15, 1.05, 2.35, { tint: [0.03, 0.01, 0.03] }); face("grate", f, W_, z + g * 0.95, 1.3, 0.9, 0.9, { off: 0.03, tint: [2, 1.2, 0.5] }); } for (const g of [-1.7, 0, 1.7]) cone(X + 1, 3.2, z + g * 0.8, 0.14, 0.7, 4, "bone", {}); W.halo.push([W_ - s * 0.3, 1.8, z - 0.95, [1.1, 0.35, 0.12]]); }
  // swords left standing in the floor, and springs in the corners of the crossing
  for (const [x, z, a] of [[-1.9, -9.6, 0.14], [2.1, -14.8, -0.12], [-2.1, 10.4, -0.1], [2.0, 12.4, 0.13], [12.6, 9.4, 0.1], [-12.6, -9.4, -0.1]]) { const p = (h, o = 0) => [x + a * h + o, h, z]; tubeq([p(0), p(1.25)], 0.055, "_w", { tint: [1.0, 1.0, 1.2] }, 4); tubeq([p(1.25, -0.3), p(1.25, 0.3)], 0.05, "_w", { tint: GD }, 4); tubeq([p(1.25), p(1.62)], 0.045, "_w", { tint: [0.5, 0.05, 0.08] }, 4); cone(...p(1.62), 0.09, 0.1, 6, "_w", { tint: GD }); }
  for (const s of [1, -1]) K4.pad(s * 12.9, 0.02, s * 0.1 + s * 2.6, 20, [-s * 4, 0], 1.0, [1.5, 0.1, 0.14]);
}, () => K4.start("chapel"));
// ================================================================ Thorn Garden: the outside. One briar, as thick as a horse, goes all the way round and closes on itself
more("thorn", () => {
  const V = [0.13, 0.05, 0.08], RD = [1.25, 0.03, 0.08], BK = [0.2, 0.12, 0.18];
  const C = [[-36.9, 6.6, -10], [-36.9, 7.6, 1], [-36.9, 6.6, 12], [-35, 7.6, 18.6], [-28, 9.4, 22.4], [-16, 11.2, 23], [0, 12, 22.6], [16, 11.2, 23], [28, 9.4, 22.4], [35, 7.8, 18.6], [36.95, 9.4, 10], [36.95, 9.6, -2], [36.95, 9.2, -14], [36.4, 6.6, -26], [32, 6.4, -34], [18, 5.2, -35], [8, 6.6, -34.6], [0, 9.6, -34.4], [-8, 6.6, -34.6], [-18, 5.2, -35], [-31, 6.4, -34], [-36.4, 6.4, -25]];
  const L = circuit(C, { held: 1, drape: 0, n: 330, r: 0.06, t: [0.7, 0.04, 0.09] }), B = L.map((p) => [p[0], p[1] - 0.36, p[2]]);
  tubeq(B.filter((_, i) => i % 2 === 0 || i === B.length - 1), 0.34, "_w", { tint: V }, 7);
  for (let i = 0; i < B.length - 1; i += 3) { const p = B[i], q = B[i + 1], d = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, nx = (q[2] - p[2]) / d, nz = -(q[0] - p[0]) / d, g = i % 2 ? 1 : -1; tubeq([[p[0] + nx * g * 0.26, p[1], p[2] + nz * g * 0.26], [p[0] + nx * g * 0.95, p[1] - 0.1 + sr(-0.2, 0.3), p[2] + nz * g * 0.95]], [0.13, 0.01], "_w", { tint: [0.62, 0.03, 0.08] }, 4); if (i % 9 === 0) K4.rose(p[0] + nx * g * 0.42, p[1] - 0.1, p[2] + nz * g * 0.42, sr(0.8, 1.4), sr() < 0.7 ? RD : BK, { a: sr(6) }); }
  // a second, thinner one wound round it, and roots down to the ground
  tubeq(B.map((p, i) => [p[0] + cos(i * 0.55) * 0.42, p[1] - 0.05 + sin(i * 0.55) * 0.34, p[2] + cos(i * 0.55) * 0.2]), 0.09, "_w", { tint: [0.4, 0.03, 0.07] }, 4);
  for (const [x, z, k] of [[-37.4, -24, 1], [-34, -35, 1], [37.4, -25, 1], [33.4, -35, 1], [-37.2, 17, 1], [37.3, 17.4, 1], [-13, -35.6, 0.7], [13, -35.6, 0.7]]) { let q = B[0]; for (const p of B) if (Math.hypot(p[0] - x, p[2] - z) < Math.hypot(q[0] - x, q[2] - z)) q = p; tubeq([[x * 1.005, -0.3, z], [lerp(x, q[0], 0.2) + 0.3, q[1] * 0.45, lerp(z, q[2], 0.2)], [q[0], q[1], q[2]]], [0.42 * k, 0.3 * k, 0.2], "_w", { tint: V }, 6); }
  // hooks under it: swing from the wall into the garden
  for (const [x, y, z] of [[-35.6, 5.2, -17.4], [35.4, 5.4, -20], [-24, 6.6, 20], [24, 6.6, 20], [-26, 5.2, -33], [12.6, 6.2, -31.4]]) hook(x, y, z);
  // ruins to run along: crooked walls with nobody's window in them
  const ruin = (x, z, ax, l, h) => { const n = Math.round(l / 1.3); for (let i = 0; i < n; i++) { const H = h * (0.8 + 0.2 * sin(i * 1.7 + x)), a = i * (l / n); ax === "z" ? box(x - 0.4, 0, z + a, 0.8, H, l / n + 0.01, "stone", { m: 2.4 }) : box(x + a, 0, z - 0.4, l / n + 0.01, H, 0.8, "stone", { m: 2.4 }); if (i % 2 === 0) { const p = ax === "z" ? [x, H, z + a + 0.6] : [x + a + 0.6, H, z]; cone(p[0], p[1] - 0.05, p[2], 0.34, 0.9, 4, "bone", {}); } } for (const g of [1, -1]) ax === "z" ? face("h_winR", g > 0 ? "e" : "w", x + g * 0.4, z + l / 2, 1.1, 1.6, 2.9, { em: 1.15, str: 1 }) : face("h_winR", g > 0 ? "n" : "s", z + g * 0.4, x + l / 2, 1.1, 1.6, 2.9, { em: 1.15, str: 1 }); K4.vine(ax === "z" ? [[x + 0.5, 0, z + 0.4], [x + 0.62, h * 0.5, z + l * 0.3], [x - 0.1, h * 0.95, z + l * 0.6], [x - 0.6, h * 0.5, z + l * 0.9]] : [[x + 0.4, 0, z + 0.5], [x + l * 0.3, h * 0.5, z + 0.62], [x + l * 0.6, h * 0.95, z - 0.1], [x + l * 0.9, h * 0.5, z - 0.6]], 0.16, 0.05, { tint: V, n: 12, d: 1, m: 5 }); };
  ruin(-30, -26.4, "z", 7.8, 5.6); ruin(-26, -26, "z", 6.4, 5); ruin(34.6, -33, "z", 9, 5.6); ruin(30.8, -26.4, "z", 4.6, 4.8);
  // roses that rise and sink, a way up to the briar with no key to press
  const lift = (x, z, o, y1) => { const g = K4.part([x, 0.2, z], () => { cone(x, 0.2, z, 0.4, 0.45, 8, "_w", { r1: 1.4, tint: [0.12, 0.05, 0.08] }); cyl(x, 0.6, z, 1.45, 0.12, 12, "h_check", { uw: 0.6 }); quad("h_check", [x - 1.15, 0.74, z + 1.15], [2.3, 0, 0], [0, 0, -2.3], [0, 1, 0], 1, 1, { cell: 9 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, p = (b, r, y) => [x + cos(b) * r, y, z + sin(b) * r]; q4("_w", p(a + 0.42, 1.25, 0.4), p(a - 0.42, 1.25, 0.4), p(a - 0.3, 2.05, 0.9), p(a + 0.3, 2.05, 0.9), 1, 1, { tint: i % 2 ? [0.9, 0.03, 0.08] : [0.16, 0.08, 0.13] }); } K4.vine([[x, 0.3, z], [x + 0.4, -3, z + 0.3], [x - 0.4, -6, z], [x, -9, z]], 0.2, 0.14, { tint: V, n: 10, d: 1, m: 5 }); }); K4.mover({ g, b: [K4.bx(x - 1.2, 0.2, z - 1.2, 2.4, 0.55, 2.4)], per: 10, f: (t) => [0, y1 * K4.saw(t, 10, o), 0] }); };
  lift(-33.6, -32.6, 0, 5); lift(28.4, -33.4, 0.5, 4.6); lift(-35.2, 21.4, 0.25, 6); lift(33.4, 21.2, 0.75, 6);
  for (const [x, z, v, d] of [[-17, -31.6, 21, [0, -1.6]], [16.6, -31.8, 21, [0, -1.4]], [-23, 17.6, 25, [-1, 2.6]], [22.6, 17.8, 25, [1, 2.4]]]) { K4.pad(x, 0.02, z, v, d, 1.1, [1.5, 0.08, 0.14]); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, p = (b, r, y) => [x + cos(b) * r, y, z + sin(b) * r]; q4("_w", p(a + 0.42, 1.25, 0.05), p(a - 0.42, 1.25, 0.05), p(a - 0.3, 2.1, 0.5), p(a + 0.3, 2.1, 0.5), 1, 1, { tint: i % 2 ? [1.0, 0.03, 0.08] : [0.45, 0.02, 0.06] }); } }
});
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
// something to walk up, in the turned corner's own numbers. b: how low it is solid. 0 is a wedge that stands on the floor, more is a gangway in the air
const slope = (R, q, x0, x1, z0, z1, y0, y1, a, b) => {
  const Y = (x, z) => (a === "x" ? lerp(y0, y1, (x - x0) / (x1 - x0)) : lerp(y0, y1, (z - z0) / (z1 - z0))), T = 0.14,
    v = (x, z, h) => { const p = R(x, z); return [p[0], h, p[1]]; }, t = { tint: [0.95, 0.8, 0.85] }, C = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const up = C.map(([x, z]) => v(x, z, Y(x, z) + 0.01)), dn = C.map(([x, z]) => v(x, z, b ? Y(x, z) - T : 0));
  q4("plank", up[3], up[2], up[1], up[0], (x1 - x0) / 2, (z1 - z0) / 2, t);
  if (b) q4("metal", dn[0], dn[1], dn[2], dn[3], 2, 2, { tint: [0.5, 0.36, 0.42] });
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q4("metal", dn[j], dn[i], up[i], up[j], 2, 1, { tint: RED }); }
  const A_ = R(x0, z0), B_ = R(x1, z1), X = [A_[0], B_[0]], Z_ = [A_[1], B_[1]], ax = q % 2 ? (a === "x" ? "z" : "x") : a, i = ax === "x" ? 0 : 1, fl = A_[i] > B_[i];
  W.ramps.push({ x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z_), z1: Math.max(...Z_), a: ax, y0: fl ? y1 : y0, y1: fl ? y0 : y1, b: b ? Math.min(y0, y1) - 0.1 : 0, ...(b ? { nr: 1 } : {}) });
};
// ================================================================ The Block: roofs you can live on, streets with something in them, and a city that does not stop at the last house
// a water tower on four legs. coil: an iron spiral round it, the only place on this map that gets one
const tank = (x, y, z, r = 1.7, o = {}) => {
  const L = o.leg || 2.6, h = o.h || 2.9, W0 = [0.5, 0.33, 0.27];
  for (const a of [1, -1]) for (const b of [1, -1]) tubeq([[x + a * r * 0.9, y, z + b * r * 0.9], [x + a * r * 0.62, y + L, z + b * r * 0.62]], 0.1, "_w", { tint: IRON }, 4);
  for (const g of [1, -1]) { tubeq([[x - r * 0.88, y + 0.3, z + g * r * 0.88], [x + r * 0.64, y + L - 0.2, z + g * r * 0.64]], 0.05, "_w", { tint: IRON }, 3); tubeq([[x + g * r * 0.88, y + 0.3, z + r * 0.88], [x + g * r * 0.64, y + L - 0.2, z - r * 0.64]], 0.05, "_w", { tint: IRON }, 3); }
  cyl(x, y + L - 0.16, z, r * 1.1, 0.16, 12, "metal", { uw: 0.6 });
  cyl(x, y + L, z, r, h, 12, "wood", { uw: 0.8, vh: 1.6, tint: [1.15, 0.8, 0.75] });
  for (const f of [0.12, 0.5, 0.88]) cyl(x, y + L + h * f, z, r * 1.03, 0.09, 12, "_w", { tint: IRON });
  cone(x, y + L + h, z, r * 1.14, r * 0.95, 12, "tile", { uw: 2, vh: 1.4 });
  for (const [a, b] of [[0.92, 0.38], [0.7, 0.7], [0.38, 0.92]]) col(x - r * a, y + L - 0.16, z - r * b, x + r * a, y + L + h, z + r * b);
  for (const a of [1, -1]) for (const b of [1, -1]) col(x + a * r * 0.76 - 0.12, y, z + b * r * 0.76 - 0.12, x + a * r * 0.76 + 0.12, y + L, z + b * r * 0.76 + 0.12, { nog: 1, thin: 1 });
  if (o.coil) { const g = coil({ x, z, rx: r * 1.55, y0: y + 0.9, y1: y + L + h + 0.5, n: o.coil, a: o.a || 0 }); for (const q of g) for (let i = 3; i < q.length; i += 7) tubeq([[lerp(x, q[i][0], 0.64), q[i][1], lerp(z, q[i][2], 0.64)], q[i]], 0.04, "_w", { tint: IRON }, 3); }
};
const mast = (x, y, z, h, n = 3) => {
  tubeq([[x, y, z], [x, y + h, z]], [0.07, 0.03], "_w", { tint: IRON }, 4);
  for (let i = 0; i < n; i++) { const Y = y + h * (0.55 + (0.4 * i) / n), w = 0.95 - i * 0.22; tubeq([[x - w, Y, z], [x + w, Y, z]], 0.035, "_w", { tint: IRON }, 3); for (const g of [-1, -0.5, 0.5, 1]) tubeq([[x + g * w, Y - 0.22, z], [x + g * w, Y + 0.22, z]], 0.025, "_w", { tint: IRON }, 3); }
  cone(x, y + h, z, 0.09, 0.2, 5, "_w", { tint: [2.2, 0.1, 0.12], em: 1.7 }); W.halo.push([x, y + h + 0.1, z, [1.3, 0.06, 0.08]]);
};
// the way up from inside: a brick hut, a door, a slanted lid, a lamp
const exit = (x, y, z, f) => {
  box(x - 1.2, y, z - 1.3, 2.4, 2.4, 2.6, "brickB", { m: 3, top: "tar" });
  box(x - 1.35, y + 2.4, z - 1.45, 2.7, 0.18, 2.9, "metal", { m: 1, u: 1 });
  const w = f === "n" ? z + 1.3 : f === "s" ? z - 1.3 : f === "e" ? x + 1.2 : x - 1.2, d = { n: [0, 1], s: [0, -1], e: [1, 0], w: [-1, 0] }[f];
  face("door", f, w, f === "n" || f === "s" ? x : z, y + 0.03, 1.2, 2.05);
  W.halo.push([x + d[0] * 1.4, y + 2.25, z + d[1] * 1.5, [1.4, 0.7, 0.2]]);
};
const vent = (x, y, z) => { box(x - 0.8, y, z - 0.6, 1.6, 0.95, 1.2, "metal", { m: 1 }); cyl(x, y + 0.95, z, 0.42, 0.14, 10, "grate", { uw: 0.4 }); };
const pipe = (x, y, z, h = 1.5) => { cyl(x, y, z, 0.16, h, 7, "metal", { uw: 0.3 }); cone(x, y + h, z, 0.34, 0.22, 7, "metal", {}); };
// lines of light on a scaffold
const neon = (x, y, z, S, c, k = 1) => { for (const s of S) tubeq(s.map((p) => [x + p[0] * k, y + p[1] * k, z]), 0.075, "_w", { tint: c, em: 1.7 }, 4); W.halo.push([x, y + 1.6 * k, z + 0.3, c.map((v) => v * 0.8)]); for (const g of [1, -1]) tubeq([[x + g * 0.9 * k, y - 0.7, z - 0.1], [x + g * 0.9 * k, y + 3 * k, z - 0.1]], 0.05, "_w", { tint: IRON }, 3); };
const arc = (cx, cy, r, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n); return [cx + cos(t) * r, cy + sin(t) * r]; });
// a fire escape that goes all the way: landings, rails, a ladder between them
const fire = (x, z, f, y0, n, st = 3.1) => {
  const d = { e: [1, 0], w: [-1, 0], n: [0, 1], s: [0, -1] }[f], X = f === "e" || f === "w", at = (o, l) => (X ? [x + d[0] * o, z + l] : [x + l, z + d[1] * o]);
  for (let i = 0; i < n; i++) {
    const y = y0 + i * st, [a, b] = at(0, -1.8), [c, e] = at(1.5, 1.8);
    box(Math.min(a, c), y, Math.min(b, e), Math.abs(c - a), 0.12, Math.abs(e - b), "grate", { m: 0.8, cell: 9, u: 1 });
    const p = (o, l, h) => { const q = at(o, l); return [q[0], y + h, q[1]]; };
    for (const h of [0.55, 1.0]) tubeq([p(0.05, -1.8, h), p(1.5, -1.8, h), p(1.5, 1.8, h), p(0.05, 1.8, h)], 0.035, "_w", { tint: IRON }, 3);
    for (const l of [-1.8, -0.6, 0.6, 1.8]) tubeq([p(1.5, l, 0), p(1.5, l, 1.0)], 0.03, "_w", { tint: IRON }, 3);
    const u = i % 2 ? 1 : -1, t = i < n - 1 ? st : 1.6;
    for (const o of [0.45, 0.95]) tubeq([p(o, u * 1.3, 0.1), p(o, u * -0.9, t)], 0.04, "_w", { tint: IRON }, 3);
    for (let k = 1; k < 9; k++) { const g = k / 9; tubeq([p(0.45, lerp(u * 1.3, u * -0.9, g), lerp(0.1, t, g)), p(0.95, lerp(u * 1.3, u * -0.9, g), lerp(0.1, t, g))], 0.03, "_w", { tint: IRON }, 3); }
  }
};
// a roof that fits the house under it
const hip = (x, z, w, d, y, h) => {
  const o = 0.35, a = [x - o, y, z - o], b = [x + w + o, y, z - o], c = [x + w + o, y, z + d + o], e = [x - o, y, z + d + o], m = Math.min(w, d) / 2, p = w > d ? [x + m, y + h, z + d / 2] : [x + w / 2, y + h, z + m], q = w > d ? [x + w - m, y + h, z + d / 2] : [x + w / 2, y + h, z + d - m];
  const T = (...v) => q4("tile", ...v, 3, 4);
  if (w > d) { T(b, a, p, q); T(e, c, q, p); T(a, e, p, p); T(c, b, q, q); } else { T(a, e, q, p); T(c, b, p, q); T(b, a, p, p); T(e, c, q, q); }
};
const truck = (x, z, dir, t, open) => {
  cont(x, 1.05, z, "x", t, { l: 10, open });
  for (const g of [-3.9, -2.7, 3.2]) for (const s of [1, -1]) { const X = x + g * dir; tubeq([[X, 0.48, z + s * 0.75], [X, 0.48, z + s * 1.2]], 0.48, "_w", { tint: [0.06, 0.05, 0.08] }, 10); tubeq([[X, 0.48, z + s * 1.2], [X, 0.48, z + s * 1.23]], 0.24, "_w", { tint: [0.6, 0.55, 0.62] }, 8); }
  box(x - 4.9, 0.75, z - 0.9, 9.8, 0.3, 1.8, "metal", { m: 1, u: 1 });
  const c = x + dir * 6.6, T = CT[t].map((v) => v * 0.9);
  box(c - 1.2, 0.5, z - 1.2, 2.4, 2.5, 2.4, "_w", { tint: T, cell: 3 }); box(c + (dir > 0 ? 1.2 : -2.3), 0.5, z - 1.05, 1.1, 1.25, 2.1, "_w", { tint: T.map((v) => v * 0.8), cell: 3 });
  face("winB", dir > 0 ? "e" : "w", c + dir * 1.2, z, 1.85, 2, 0.95, { str: 1 }); for (const f of ["n", "s"]) face("winB", f, f === "n" ? z + 1.2 : z - 1.2, c, 1.8, 1.4, 0.9, { str: 1 });
  for (const s of [1, -1]) { box(c + dir * 2.3 - 0.04, 0.8, z + s * 0.75 - 0.2, 0.08, 0.28, 0.4, "_w", { tint: [2, 1.6, 0.9], em: 1.5, nc: 1, cell: 9 }); W.halo.push([c + dir * 2.45, 0.95, z + s * 0.75, [1.2, 0.8, 0.3]]); for (const g of [0.1, 1.6]) tubeq([[c + dir * g, 0.48, z + s * 0.8], [c + dir * g, 0.48, z + s * 1.22]], 0.48, "_w", { tint: [0.06, 0.05, 0.08] }, 10); cyl(c - dir * 1.35, 0.6, z + s * 0.95, 0.09, 3.3, 6, "metal", { uw: 0.3 }); }
};
more("block", () => {
  // ---- the gatehouse: it closes the hole in the middle, the path goes through it, and both its sides are for running along
  {
    const o = { m: 3, top: "tar", mt: 4 };
    box(-5.5, 0, 7, 3.5, 4.1, 12, "brickB", o); box(2, 0, 7, 3.5, 4.1, 12, "brickB", o); box(-5.5, 4.1, 7, 11, 7.9, 12, "brickB", { ...o, u: 1 });
    windows(-5.5, 7, 11, 12, 12, 4.9, 3.1); parapet(-5.5, 12, 7, 11, 12);
    for (const f of ["n", "s"]) { const z = f === "n" ? 19.06 : 6.94; tubeq([[-2, 0, z], [-2, 2.7, z], ...arc(0, 2.7, 2, PI, 0, 8).map((p) => [p[0], p[1] - 0.55 * (p[1] - 2.7), z]), [2, 2.7, z], [2, 0, z]], 0.16, "conc", { uw: 0.5 }, 5); }
    for (const z of [9, 13, 17]) W.halo.push([0, 3.7, z, [1.3, 0.55, 0.15]]);
    tank(0, 12, 13.6, 2.1, { leg: 3.2, h: 3.6, coil: 1.75 }); exit(-3.6, 12, 9, "e"); vent(3.6, 12, 16.6); vent(3.6, 12, 9.4); mast(-4.4, 12, 17.6, 6);
    fire(5.5, 11, "e", 4.6, 3, 2.7); fire(-5.5, 15.4, "w", 4.6, 3, 2.7);
  }
  // ---- the roofs
  tank(-28, 9.6, 21.6, 1.7, { coil: 1.4 }); mast(-13.4, 9.6, 7.4, 5.5); vent(-27.4, 9.6, 14); vent(-14, 9.6, 21); pipe(-24, 9.6, 8); pipe(-23.2, 9.6, 8.6, 1.1);
  tank(26.6, 9.6, 9, 1.7); mast(28.6, 9.6, 21.6, 6); mast(13, 9.6, 14, 4.5, 2); vent(24, 9.6, 21); pipe(13.4, 9.6, 21.8);
  tank(26.4, 9.6, -9, 1.7, { coil: 1.4, a: PI }); mast(13, 9.6, -22, 6); vent(26, 9.6, -19.4); vent(13.6, 9.6, -9); pipe(21.6, 9.6, -21.8);
  // the towers: what stands on them, and the iron stairs down their fronts
  for (const [x, z, h, k] of [[-41.6, -22.5, 15.6, 0], [-41.6, -6, 12.6, 1], [-40.6, 12, 18.6, 2], [-40.6, 33, 15.6, 1], [40.6, -24, 12.6, 2], [40.6, -6, 18.6, 1], [40.6, 13, 15.6, 0], [40.6, 34, 18.6, 2]]) {
    const f = x < 0 ? "e" : "w", s = -Math.sign(x);
    if (k === 0) { tank(x, h, z + 3, 1.7); exit(x + s, h, z - 4, f); mast(x - s * 2, h, z - 1, 6); }
    if (k === 1) { exit(x, h, z + 3, f); vent(x, h, z - 3); mast(x + s, h, z - 5, 7); pipe(x - s * 2, h, z); }
    if (k === 2) { exit(x - s, h, z + 4, f); tank(x, h, z - 4, 1.5); vent(x + s, h, z + 0.6); }
    fire(x < 0 ? (z > 0 ? -36 : -38) : 36, z + (z > 30 ? -2 : z < -20 ? (x < 0 ? -5.2 : 4.6) : -3.4), f, 3.7, Math.floor((h - 1.6) / 3.1));
  }
  exit(-9, 18.6, 38, "s"); tank(0, 18.6, 38.6, 1.9); exit(9.6, 18.6, 38, "s"); mast(-13.6, 18.6, 36, 6); mast(13.6, 18.6, 36, 7); vent(5, 18.6, 36.4); vent(-4.6, 18.6, 36); fire(-11.5, 33.5, "s", 3.7, 5); fire(11.5, 33.5, "s", 3.7, 5);
  // ---- the shops: pillars, a ledge with teeth, an awning you can stand on, and what they sell in lights on the roof
  const R1 = [2.0, 0.1, 0.16], V1 = [0.9, 0.55, 2.1], B1 = [1.9, 1.6, 1.25], Y1 = [2.0, 1.3, 0.2];
  for (const [x, w, h, k, c] of [[-34, 16, 5.6, 0, [[1.15, 0.05, 0.09], [0.1, 0.05, 0.08]]], [-17, 16, 4.8, 1, [[0.42, 0.25, 0.85], [0.95, 0.88, 1.0]]], [0, 17, 6.2, 2, [[1.1, 0.08, 0.12], [1.15, 1.05, 0.95]]], [18, 18, 5.2, 3, [[1.15, 0.75, 0.1], [0.1, 0.07, 0.1]]]]) {
    for (const f of [0, 1]) { const X = x + f * (w - 0.7); box(X, 0, -47, 0.7, h, 0.32, "conc", { m: 1.6 }); box(X - 0.12, h - 0.5, -47, 0.94, 0.5, 0.5, "conc", { nc: 1, cell: 9 }); cone(X + 0.35, h + 0.42, -46.9, 0.3, 0.75, 4, "bone", {}); }
    box(x, h, -47.4, w, 0.42, 0.75, "conc", { m: 1.6 }); for (let i = 0; i < w - 1; i++) box(x + 0.35 + i, h - 0.26, -47, 0.42, 0.26, 0.24, "conc", { nc: 1, cell: 9 });
    const n = 12, a0 = x + w * 0.54, aw = w * 0.4;
    for (let i = 0; i < n; i++) { const A = a0 + (aw * i) / n, B = a0 + (aw * (i + 1)) / n, t = { tint: c[i % 2] }; q4("_w", [A, 2.55, -45.4], [B, 2.55, -45.4], [B, 3.15, -47], [A, 3.15, -47], 1, 1, t); q4("_w", [B, 2.54, -45.4], [A, 2.54, -45.4], [A, 3.14, -47], [B, 3.14, -47], 1, 1, { tint: c[i % 2].map((v) => v * 0.4) }); q4("_w", [A, 2.2, -45.4], [B, 2.2, -45.4], [B, 2.55, -45.4], [A, 2.55, -45.4], 1, 1, t); }
    W.ramps.push({ x0: a0, x1: a0 + aw, z0: -47, z1: -45.4, a: "z", y0: 3.15, y1: 2.55, b: 2.45, nr: 1 });
    box(a0 + 0.2, 0, -47, aw - 0.4, 0.55, 0.3, "conc", { m: 1.4 });
    vent(x + 2.6, h, -50.6); pipe(x + w - 2, h, -50.8, 1.8); exit(x + w * 0.36, h, -50.8, "n"); if (k % 2) mast(x + 4.6, h, -51.4, 5, 2);
    const N = x + w * 0.72, y = h + 1.3, z = -48.6;
    // a cleaver / a bottle / an open razor and scissors / a clock that has stopped
    if (k === 0) neon(N, y, z, [[[-1.7, 0], [-1.7, 1.9], [0.7, 1.9], [0.7, 0.3], [-1.7, 0]], [[0.7, 1.5], [2.5, 1.6], [2.5, 1.2], [0.7, 1.1]], [...arc(-1.2, 1.5, 0.2, 0, 6.3, 8)], [[-1.4, 0], [-1.4, -0.4]], [[-0.6, 0.12], [-0.6, -0.6]], [[0.1, 0.2], [0.1, -0.2]]], R1, 1.15);
    if (k === 1) neon(N, y - 0.4, z, [[[-0.7, 0], [-0.7, 1.7], [-0.25, 2.4], [-0.25, 3.3], [0.25, 3.3], [0.25, 2.4], [0.7, 1.7], [0.7, 0], [-0.7, 0]], [[-0.7, 0.5], [0.7, 0.5]], [[-0.7, 1.3], [0.7, 1.3]], [...arc(0, 0.92, 0.22, 0, 6.3, 8)], [[1.3, 0], [1.9, 0]], [[1.6, 0], [1.6, 0.8]], [[1.2, 1.6], [1.6, 0.8], [2.0, 1.6], [1.2, 1.6]]], V1);
    if (k === 2) { neon(N, y, z, [[[-2, 2.2], [0.4, 0.9], ...arc(1.0, 0.5, 0.45, 2.4, 8.6, 10)], [[-2, 0.4], [0.4, 1.5], ...arc(1.0, 1.9, 0.45, 3.9, 10.1, 10)]], B1); for (const X of [x + w * 0.28 - 2.4, x + w * 0.28 + 2.4]) { cyl(X, 1.0, -46.6, 0.2, 1.7, 10, "_w", { tint: [1.5, 1.45, 1.4] }); for (let j = 0; j < 2; j++) tubeq(Array.from({ length: 13 }, (_, i) => [X + cos(i * 0.8 + j * PI) * 0.2, 1.05 + i * 0.133, -46.6 + sin(i * 0.8 + j * PI) * 0.2]), 0.055, "_w", { tint: j ? [0.3, 0.2, 1.5] : [1.8, 0.06, 0.1], em: 1.2 }, 4); for (const q of [0.9, 2.7]) cyl(X, q, -46.6, 0.26, 0.14, 10, "metal", { uw: 0.3 }); W.halo.push([X, 1.9, -46.4, [0.9, 0.5, 0.6]]); } }
    if (k === 3) neon(N, y, z, [arc(0, 1.4, 1.5, 0, TAU, 20), [[0, 1.4], [0, 2.5]], [[0, 1.4], [-0.7, 0.9]], [[0, 2.75], [0, 2.9]], [[1.35, 1.4], [1.5, 1.4]], [[-1.5, 1.4], [-1.35, 1.4]], [[0, -0.1], [0, 0.05]]], Y1);
  }
  // hooks with something wrapped over the butcher's door, empties by the liquor store
  for (const X of [-31.6, -30.6, -28.4]) { tubeq([[X, 3.1, -46.3], [X, 2.5, -46.3]], 0.03, "_w", { tint: CH }, 3); tubeq([[X, 2.55, -46.3], [X, 2.2, -46.3], [X, 1.6, -46.3], [X, 1.3, -46.3]], [0.05, 0.2, 0.24, 0.06], "flesh", { tint: [1.1, 0.6, 0.6] }, 7); }
  for (const [X, y, w] of [[-15.6, 0, 0.9], [-14.6, 0, 0.9], [-15.2, 0.9, 0.8]]) box(X, y, -46.8, w, 0.9, 0.9, "plank", { m: 1.2 });
  windows(-50, -58, 16, 11, 8, 1, 3.1, "ne"); windows(36.4, -58, 14, 11, 8, 1, 3.1, "nw"); parapet(-50, 8, -58, 16, 11); parapet(36.4, 8, -58, 14, 11); fire(-39.5, -47, "n", 3.4, 2); fire(41, -47, "n", 3.4, 2); exit(-40, 8, -50.6, "n"); vent(41, 8, -50.6);
  // ---- trucks at the curb. One is open: run through it, or over it
  truck(-27, -37, 1, 0, 1); truck(27, -37, -1, 3, 0); for (const [X, y] of [[-33.6, 0], [33.7, 0], [-15.4, 0]]) box(X - 0.65, y, -37.6, 1.3, 1.3, 1.3, "plank", { m: 1.3 });
  // ---- the rest of the city. It starts right behind the line you cannot cross, and it is taller than you can jump
  const RB = (x, z, w, d, h, f, y = -1) => { const t = sp(["brick", "brickB", "brick2"]); box(x, y, z, w, h - y, d, t, { m: 3, nc: 1, cell: 9, top: "tar", tint: [0.85, 0.8, 0.95], u: y > 0 }); windows(x, z, w, d, h, Math.max(1, y + 1), 3.1, f); if (sr() < 0.62) hip(x, z, w, d, h, sr(4, 7)); else { parapet(x, h, z, w, d); W.col.length -= 4; const L = W.col.length, r = W.ramps.length; tank(x + w / 2, h, z + d / 2, 2); W.col.length = L; W.ramps.length = r; } };
  for (const s of [1, -1]) {
    let z = -35.2;
    for (const [d, h] of s > 0 ? [[15, 25], [13, 30], [16, 24], [14, 29], [13, 24], [8, 27]] : [[13, 28], [16, 24], [14, 31], [13, 25], [15, 28], [8, 23]]) { RB(s > 0 ? 45.2 : -57.2, z, 12, d - 0.12, h, s > 0 ? "w" : "e"); z += d; }
    // where the road goes on: a black mouth under the house, and headlights come out of it
    RB(s > 0 ? 45.2 : -57.2, -47, 12, 11.7, 25, s > 0 ? "w" : "e", 5.4); RB(s > 0 ? 45.2 : -57.2, -58, 12, 11, 23, s > 0 ? "w" : "e");
    const X = s * 45.2, k = { tint: [0.012, 0.006, 0.02], cell: 9, nc: 1 }; quad("_w", s > 0 ? [X + 7, 0, -47] : [X - 7, 0, -35.3], [0, 0, s > 0 ? 11.7 : -11.7], [0, 5.4, 0], [-s, 0, 0], 1, 1, k);
    for (const q of [-47, -35.4]) box(s > 0 ? X : X - 7, 0, q, 7, 5.4, 0.1, "_w", k);
    quad("_w", [s > 0 ? X : X - 7, 0.01, -35.3], [7, 0, 0], [0, 0, -11.7], [0, 1, 0], 1, 1, k);
    tubeq([[X, 0, -46.9], [X, 5.3, -46.9], [X, 5.3, -35.4], [X, 0, -35.4]], 0.3, "conc", { uw: 1 }, 5); for (const q of [-44, -38.4]) W.halo.push([X - s * 0.3, 4.7, q, [1.5, 0.15, 0.15]]);
  }
  { let x = -45.2; for (const [w, h] of [[13, 25], [12, 22], [15, 20.5], [14, 19.6], [13, 19.6], [12, 21], [12, 24]]) { RB(x, 42.4, w - 0.12, 12, h, "s"); x += w; } }
  { let x = -45.2; for (const [w, h] of [[11.2, 19], [16, 16], [17, 20], [18, 17], [17.4, 21], [11, 18]]) { RB(x, -64.5, w - 0.12, 12, h, "n"); x += w; } }
  // ---- one line round all the roofs that never ends, on iron posts where there is no house under it
  const C = [[-29.8, 10.9, 6], [-29.8, 10.9, 15], [-29.8, 10.9, 23], [-25, 11.2, 28.4], [-14, 11.8, 30], [0, 12.2, 30.2], [14, 11.8, 30], [25, 11.2, 28.4], [29.9, 10.9, 23], [29.9, 10.9, 14], [29.9, 10.9, 4], [29.9, 10.9, -8], [29.9, 10.9, -20], [25.6, 10.6, -27.6], [13, 9.6, -29.4], [0, 8.8, -29.6], [-14, 8.8, -29.4], [-27, 9.2, -27.4], [-32.6, 9.8, -19], [-32.8, 10.4, -5]];
  const Q = circuit(C, { held: 1, drape: 0, n: 300 });
  for (const [x, , z] of C) if (!(z > 5 && z < 25) && !(x > 11 && z > -24 && z < -6)) { let q = Q[0]; for (const p of Q) if (Math.hypot(p[0] - x, p[2] - z) < Math.hypot(q[0] - x, q[2] - z)) q = p; tubeq([[q[0], 0, q[2]], [q[0], q[1] - 0.08, q[2]]], [0.14, 0.09], "_w", { tint: IRON }, 5); col(q[0] - 0.12, 0, q[2] - 0.12, q[0] + 0.12, q[1] - 0.3, q[2] + 0.12, { nog: 1, thin: 1 }); }
}, () => { texs(); glow(0, 15, 13, 13, [1.2, 0.5, 0.25]); glow(-22, 6.5, -45, 11, [1.4, 0.12, 0.2]); glow(-6, 6, -45, 11, [0.7, 0.45, 1.5]); glow(24, 6, -45, 11, [1.4, 0.95, 0.2]); });
// traffic. Stand on it and it takes you along, stand in front of it and it does not stop. Same clock for everybody online
MAPS.block.after = () => {
  K4.start("block");
  const E = 68, per = 13, lane = (k, z, dir, off) => {
    carAt(k, 0, 0, (dir * PI) / 2); W.col.length -= 2;
    const g = W.cars[W.cars.length - 1].g; g.c0 = [0, 0, z];
    const o = { nog: 1, bn: 1, t: "car" }; let honk = -9;
    K4.mover({ g, b: [K4.bx(-2.7, 0, z - 1, 5.4, 0.98, 2, o), K4.bx(-1.05, 0.98, z - 0.74, 2.1, 0.47, 1.48, o)], per, kick: 15, dm: 45, ek: 14, ns: 90,
      f: (t) => [dir * (((((t / per + off) % 1) + 1) % 1) * 2 * E - E), 0, 0],
      on(t) { const d = (P.pos.x - this.o[0]) * dir; if (P.alive && d > 0 && d < 17 && abs(P.pos.z - z) < 2 && P.pos.y < 1 && t - honk > 2) { honk = t; AU.play("growl", 0.8, 1.5, V3(this.o[0], 1, z)); } } });
  };
  lane("purple", -40.6 * 1.32, 1, 0); lane("green", -40.6 * 1.32, 1, 0.42); lane("blue", -44 * 1.32, -1, 0.2); lane("purple", -44 * 1.32, -1, 0.7);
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
      C(8.2, 0, -10.4, "z", t[0], { open: 1 }); C(8.2, H_, -12.2, "x", t[1]);
      // both ends of the one across rest on crates
      for (const x of [5.4, 11]) for (const y of [0, H_ / 2]) { const p = R(x, -12.2), w = H_ / 2; box(p[0] - w / 2, y, p[1] - w / 2, w, w, w, "plank", { m: 1.35 }); }
      // the tall stack in the corner: three high, turned as it goes up, hard against the wall, every box standing on a box
      C(17.55, 0, -19.8, "x", t[2]); C(19.8, 0, -12.2, "z", t[3]); C(18.95, H_, -17.5, "z", t[4]); C(15.8, H_, -19.8, "x", t[1], { l: 3.55 }); C(17.55, H_ * 2, -19.6, "x", t[0], { open: 1 });
      // a short one by the lane as a step, crates in front of it
      C(13.4, 0, -5.0, "x", t[3], { l: 4.6 });
      for (const [x, y, z, w] of [[4.2, 0, -14.6, 1.3], [4.1, 0, -6.9, 1.1], [18.8, 0, -6.6, 1.4], [12.6, 0, -15, 1.3], [12.5, 1.3, -14.9, 0.9]]) { const p = R(x, z); box(p[0] - w / 2, y, p[1] - w / 2, w, w, w, "plank", { m: 1.3 }); }
      // what somebody sprayed on them
      if (q % 2 === 0) { const p = R(8.2 - W_ / 2, -10.4); face("graf", q ? "e" : "w", p[0], p[1], 0.35, 5.4, 2, { off: 0.02 }); } else { const p = R(13.4, -5 + W_ / 2); face("graf", q === 1 ? "w" : "e", p[0], p[1], 0.5, 4, 1.6, { off: 0.02 }); }
      // from the lane up the corner, over the stack, and out to the crane
      for (const p of [[1.6, 1.3, -20], [5.6, 2.2, -19.8], [9.8, 5.2, -19.7], [13.8, 8.7, -19.6], [18, 9.6, -19.2], [19.7, 9.4, -16], [19.8, 7, -10.6], [19.9, 3.4, -5]]) { const v = R(p[0], p[2]); CK.push([v[0], p[1], v[1]]); }
      const l = R(19.8, -19.8); tubeq([[l[0], H_ * 3, l[1]], [l[0], 12.6, l[1]]], 0.16, "_w", { tint: IRON }, 5); const e = R(18.8, -18.8); box(e[0] - 0.7, 12.2, e[1] - 0.7, 1.4, 0.4, 1.4, "_w", { tint: [2.2, 1.6, 0.9], em: 1.5, nc: 1, cell: 9, u: 1 }); W.halo.push([e[0], 12, e[1], [1.6, 1, 0.5]]);
      const h = R(12.6, -9.2); hook(h[0], 8.6, h[1]); const g = R(5.4, -2.2); hook(g[0], 6.6, g[1]);
      // the wall: more boxes than anybody will ever come for
      for (let i = 0; i < 6; i++) for (let y = 0; y < 3; y++) { const v = R((i - 2.5) * L_, -B - 1.5); cont(v[0], y * H_, v[1], ax("x"), Math.floor(sr(5)), { nc: 1 }); }
      // the high road: a ramp up the short box, a gangway from there over the lane to the next corner
      slope(R, q, 6.9, 11.1, -5.95, -4.05, 0, H_, "x", 0); slope(R, q, 11.4, 13, -3.7, 4.65, H_, H_ * 2, "z", H_ - 0.2);
      if (q % 2 === 0) slope(R, q, -1.1, 1.1, -10.2, -5.2, 0, 3.2, "z", 0);
    }
    // an iron deck round the feet of the crane: over it, under it, round it
    {
      const D = 5.2, y = 3.2, o = { m: 1.2, u: 1, cell: 4 };
      for (const g of [1, -1]) { box(-D, y - 0.2, g > 0 ? D - 2 : -D, D * 2, 0.2, 2, "grate", o); box(g > 0 ? D - 2 : -D, y - 0.2, 2 - D, 2, 0.2, D * 2 - 4, "grate", o); }
      for (const a of [1, -1]) for (const b of [1, -1]) for (const [u, v] of [[4.95, 4.95], [4.95, 1.7], [1.7, 4.95]]) box(a * u - 0.12, 0, b * v - 0.12, 0.24, y - 0.2, 0.24, "metal", { m: 1 });
      circuit([[5.4, 4.3, 0], [5.1, 4.3, 4], [4, 4.3, 5.1], [0, 4.3, 5.4], [-4, 4.3, 5.1], [-5.1, 4.3, 4], [-5.4, 4.3, 0], [-5.1, 4.3, -4], [-4, 4.3, -5.1], [0, 4.3, -5.4], [4, 4.3, -5.1], [5.1, 4.3, -4]], { held: 1, drape: 0, n: 96 });
      // and one line that winds up the crane to the cab
      coil({ rx: 4.15, y0: 4.6, y1: 13.4, n: 1.75, a: 0.4 });
      for (const [x, z] of [[4.3, 4.3], [-4.3, -4.3]]) box(x - 0.6, y, z - 0.6, 1.2, 1.2, 1.2, "plank", { m: 1.2 });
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
      (t, m) => { const a = t * TAU / 40; m.p.set(cos(a) * 10.2, 8.5 + 0.4 * sin(a * 3), sin(a) * 10.2); },
      () => {
        box(-2.4, -0.3, -1.2, 4.8, 0.3, 2.4, "plank", { m: 2, u: 1 });
        for (const s of [1, -1]) { box(-2.4, 0, s * 1.2 - 0.06, 4.8, 0.5, 0.12, "k_cont", { m: 2.7, tint: CT[0] }); tubeq([[-2.4, 0.52, s * 1.2], [2.4, 0.52, s * 1.2]], 0.06, "_w", { tint: RED }, 4); for (const a of [2.2, -2.2]) tubeq([[a, 0.4, s * 1.1], [0, 4.4, 0]], 0.04, "_w", { tint: CH }, 3); }
        tubeq([[0, 4.4, 0], [0, 6.7, 0]], 0.05, "_w", { tint: CH }, 3);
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
