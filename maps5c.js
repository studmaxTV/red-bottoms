// maps5c.js: more to ride, bounce on and hide behind, for the keep, the shrine, the freeway, the boulevard and the small gaps in the liked maps.
// Everything is added after the old build, so nothing that was there before moves.
"use strict";
{
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const RED = [0.95, 0.05, 0.1], BLK = [0.1, 0.08, 0.13], GOLD5 = [1.45, 0.9, 0.3], SKIN = [1.25, 1.1, 0.88];
// a texture made the first time it is needed; the layout dice are put back afterwards
const tx = (k, w, h, f) => {
  if (W.tex[k]) return;
  const s = _s;
  _s = k.length * 7919 + 31;
  W.tex[k] = ctex(cvs(w, h, f));
  _s = s;
};
const more = (k, fn, pre) => {
  const old = MAPS[k].build;
  MAPS[k].build = () => {
    pre && pre();
    old();
    const s = _s;
    fn();
    _s = s;
  };
};
const col = (x0, y0, z0, x1, y1, z1, o = {}) => W.col.push({ x0, y0, z0, x1, y1, z1, ...o });
const live5 = () => (W.h3 && W.h3.o === W.obj ? W.h3 : (W.h3 = { k: W.map, o: W.obj, mv3: [], pads: [], slow: [], fx: [], n: 0 }));
// a plate that throws you up. K, Y: how much the map is stretched afterwards
const pad = (x, y, z, v, d = [0, 0], r = 1.2, c = [1.5, 0.08, 0.12], K = 1, Y = 1) => {
  tx("c_pad", 64, 64, (g) => {
    g.fillStyle = "#120207"; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = "#ff2038"; g.lineWidth = 4; g.beginPath(); g.arc(32, 32, 27, 0, 7); g.stroke();
    g.lineWidth = 5;
    for (const q of [14, 26, 38]) { g.beginPath(); g.moveTo(18, q + 12); g.lineTo(32, q); g.lineTo(46, q + 12); g.stroke(); }
    g.strokeStyle = "#ffd0c0"; g.lineWidth = 1.6;
    for (const q of [14, 26, 38]) { g.beginPath(); g.moveTo(20, q + 11); g.lineTo(32, q); g.lineTo(44, q + 11); g.stroke(); }
  });
  cyl(x, y, z, r * 1.12, 0.14, 12, "_w", { tint: BLK });
  // the arrows on it point the way you will fly
  const l = Math.hypot(d[0], d[1]), ux = l ? d[0] / l : 0, uz = l ? d[1] / l : 1, P_ = (a, b) => [x + (ux * b + uz * a) * r, y + 0.16, z + (uz * b - ux * a) * r];
  q4("c_pad", P_(1, -1), P_(-1, -1), P_(-1, 1), P_(1, 1), 1, 1, { em: 1.5 });
  W.halo.push([x, y + 0.5, z, c]);
  live5().pads.push({ x: x * K, y: y * Y, z: z * K, v, d, r: r * K, cd: 0 });
};
// the last rail stands on legs of its own, so finish() must not plant a post under its ends
const own = () => (W.rails[W.rails.length - 1].legs = 1);
// a rail on its own little posts
const low = (a, b, h = 0.95, t = RED, r = 0.07, y = 0) => {
  bar([a[0], y + h, a[1]], [b[0], y + h, b[1]], r, t); own();
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2.4));
  for (let i = 0; i <= n; i++) {
    const x = lerp(a[0], b[0], i / n), z = lerp(a[1], b[1], i / n);
    tubeq([[x, y, z], [x, y + h, z]], r * 0.9, "_w", { tint: t.map((v) => v * 0.55) }, 4);
  }
};
// a drum you can bounce on
const drum = (x, y, z, r = 0.9, h = 1.05, t = [0.75, 0.05, 0.08]) => {
  cone(x, y, z, r * 0.86, h * 0.5, 12, "_w", { r1: r * 1.08, tint: t });
  cone(x, y + h * 0.5, z, r * 1.08, h * 0.5, 12, "_w", { r1: r * 0.88, tint: t });
  for (const q of [0.05, h - 0.13]) cyl(x, y + q, z, r * 0.97, 0.12, 12, "_w", { tint: BLK });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.2832, b = ((i + 1) / 12) * 6.2832, R_ = r * 0.95;
    q4("_w", [x + cos(b) * R_, y + h, z + sin(b) * R_], [x + cos(a) * R_, y + h, z + sin(a) * R_], [x, y + h + 0.02, z], [x, y + h + 0.02, z], 1, 1, { tint: SKIN });
    // three commas chasing each other
    if (i % 4 === 0) q4("_w", [x + cos(a) * r * 0.5, y + h + 0.03, z + sin(a) * r * 0.5], [x + cos(a + 0.9) * r * 0.12, y + h + 0.03, z + sin(a + 0.9) * r * 0.12], [x + cos(a + 1.5) * r * 0.42, y + h + 0.03, z + sin(a + 1.5) * r * 0.42], [x + cos(a + 0.6) * r * 0.62, y + h + 0.03, z + sin(a + 0.6) * r * 0.62], 1, 1, { tint: [0.7, 0.03, 0.06] });
  }
  col(x - r * 0.85, y, z - r * 0.85, x + r * 0.85, y + h, z + r * 0.85, { bn: 1.02, nog: 1 });
};
// links as thick as her arm from a to b, and you can ride them
// e: the ride stops this many metres before b, so you step off in front of the wall and not in it
const bigChain = (a, b, sag, s = 1, t = [0.34, 0.29, 0.4], e = 0, e0 = 0) => {
  const at = (f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f) - sin(f * PI) * sag, lerp(a[2], b[2], f)], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.round(L / (0.95 * s));
  for (let i = 0; i < n; i++) {
    const p = V3(...at((i + 0.02) / n)), q = V3(...at((i + 1.22) / n)), d = q.clone().sub(p).normalize(), u = i % 2 ? V3().crossVectors(d, UP).normalize() : V3().crossVectors(d, V3().crossVectors(d, UP)).normalize(), w = 0.24 * s, o = (v, k, m) => v.clone().addScaledVector(u, k * w).addScaledVector(d, m * w).toArray();
    tubeq([o(p, 0.35, 0), o(p, 1, 0.8), o(q, 1, -0.8), o(q, 0.35, 0), o(q, -0.35, 0), o(q, -1, -0.8), o(p, -1, 0.8), o(p, -0.35, 0), o(p, 0.35, 0)], 0.085 * s, "_w", { tint: t }, 3);
  }
  const P_ = [];
  for (let i = 0; i <= 12; i++) { const v = at(lerp(e0 / L, 1 - e / L, i / 12)); P_.push([v[0], v[1] + 0.2 * s, v[2]]); }
  rail(P_);
};
// a long curved tube you can ride, with legs down to the floor
const sweep = (P, r, tex, o = {}, legs = 0, y0 = 0) => {
  const S = new T3.CatmullRomCurve3(P.map((p) => V3(...p)), false, "centripetal").getPoints(o.n || 18).map((v) => [v.x, v.y, v.z]);
  tubeq(S, r, tex, o, o.m || 5);
  const R_ = Array.isArray(r) ? r[0] : r;
  rail(S.map((p) => [p[0], p[1] + R_ * 0.8, p[2]])); own();
  if (legs) for (let i = legs; i < S.length - 1; i += legs) { const p = S[i]; if (p[1] - y0 < 0.5) continue; tubeq([[p[0], y0, p[2]], [p[0], p[1], p[2]]], R_ * 0.8, tex, o, 4); if (p[1] - y0 > 1.4) col(p[0] - 0.12, y0, p[2] - 0.12, p[0] + 0.12, p[1] - 0.1, p[2] + 0.12, { thin: 1, nog: 1 }); }
  return S;
};
// cars that stand still, however many, in one draw. rx, rz tip them over
let CQ = null;
const cars5 = () => (CQ = { p: [], n: [], c: [], u: [], i: [] });
const car5 = (k, x, y, z, ry = 0, rx = 0, rz = 0, solid = 1) => {
  const M = new T3.Matrix4().compose(V3(x, y, z), new T3.Quaternion().setFromEuler(new T3.Euler(rx, ry, rz, "YXZ")), V3(1, 1, 1)), one = (g, m) => {
    const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.acol, u = g.attributes.uv, b = CQ.p.length / 3, v = V3(), nm = new T3.Matrix3().getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m); CQ.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); CQ.n.push(v.x, v.y, v.z);
      CQ.c.push(c.getX(i), c.getY(i), c.getZ(i), c.getW(i)); CQ.u.push(u.getX(i), u.getY(i));
    }
    for (const i of g.index.array) CQ.i.push(b + i);
  };
  one(A.props.g["car_" + k], M);
  for (const s of [1, -1]) for (const q of [-1.72, 1.72]) one(A.props.g["wheel_" + k], M.clone().multiply(new T3.Matrix4().compose(V3(s * 0.96, 0.31, q), new T3.Quaternion().setFromEuler(new T3.Euler(0, s > 0 ? PI : 0, 0)), V3(1, 1, 1))));
  if (!solid) return;
  const al = Math.abs(sin(ry)) > 0.7, a = al ? 2.75 : 1.02, c = al ? 1.02 : 2.75, rx_ = al ? 1.05 : 0.72, rz_ = al ? 0.72 : 1.05;
  col(x - a, y, z - c, x + a, y + 0.98, z + c, { t: "car", bn: 1 });
  col(x - rx_, y + 0.98, z - rz_, x + rx_, y + 1.45, z + rz_, { t: "car", bn: 1 });
};
const carsDone = () => {
  const q = CQ, g = new T3.BufferGeometry();
  g.setAttribute("position", new T3.Float32BufferAttribute(q.p, 3)); g.setAttribute("normal", new T3.Float32BufferAttribute(q.n, 3));
  g.setAttribute("acol", new T3.Float32BufferAttribute(q.c, 4)); g.setAttribute("uv", new T3.Float32BufferAttribute(q.u, 2)); g.setIndex(q.i);
  const m = new T3.Mesh(g, ps2(A.props.tex)); m.own = 1; m.frustumCulled = false; W.obj.add(m); CQ = null;
};
// a wedge in the road. dir: 1 climbs towards +z. boost: the plate at the lip
const kicker = (x, z, w, L, h, dir, boost = 0) => {
  const z0 = z - L / 2, z1 = z + L / 2, ya = dir > 0 ? 0.03 : h, yb = dir > 0 ? h : 0.03;
  W.ramps.push({ x0: x - w / 2, x1: x + w / 2, z0, z1, a: "z", y0: ya + 0.02, y1: yb + 0.02, b: -0.1, nr: 1 });
  q4("c_kick", dir > 0 ? [x + w / 2, ya, z0] : [x - w / 2, yb, z1], dir > 0 ? [x - w / 2, ya, z0] : [x + w / 2, yb, z1], dir > 0 ? [x - w / 2, yb, z1] : [x + w / 2, ya, z0], dir > 0 ? [x + w / 2, yb, z1] : [x - w / 2, ya, z0], 1, 1, { em: 0.9 });
  const e = dir > 0 ? z1 : z0;
  for (const s of [1, -1]) q4("metal", [x + (s * w) / 2, 0, z0], [x + (s * w) / 2, 0, z1], [x + (s * w) / 2, yb, z1], [x + (s * w) / 2, ya, z0], 3, 1, {});
  q4("metal", [x - (dir * w) / 2, 0, e], [x + (dir * w) / 2, 0, e], [x + (dir * w) / 2, h, e], [x - (dir * w) / 2, h, e], 2, 1);
  // its sides can be ridden straight off the end
  for (const s of [1, -1]) { const X = x + s * (w / 2 + 0.05); bar([X, ya + 0.12, z0], [X, yb + 0.12, z1], 0.06, GOLD5); own(); }
  if (boost) live5().pads.push({ x, y: h - 0.25, z: e - dir * 0.9, v: 17, d: [0, dir * boost], r: Math.min(1.5, w / 2), cd: 0 });
};
const kickTex = () => tx("c_kick", 64, 128, (g) => {
  g.fillStyle = "#1a1218"; g.fillRect(0, 0, 64, 128);
  for (let i = 0; i < 4; i++) { const y = 118 - i * 30; g.strokeStyle = i % 2 ? "#ff2038" : "#ffb23a"; g.lineWidth = 9; g.beginPath(); g.moveTo(8, y); g.lineTo(32, y - 20); g.lineTo(56, y); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(2, 2, 60, 124); speck(g, 64, 128, 90, ["#000", "#3a2a30"], 2);
});
// ================================================================ Eclipse Keep: they caught an eclipse and chained it up over the throne. The throne stands on a pyramid right under it
// (built at full size, nothing is stretched)
delete SPREAD.keep;
// iron on an edge: a bar on top you can ride, pickets under it, a heavier post with a spear at both ends. a, b: floor points. It may run up a slope
const fence = (a, b, h = 1, o = {}) => {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), at = (f, q) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f) + q, lerp(a[2], b[2], f)], n = Math.max(1, Math.round(L / 2.3)), T = { tint: [0.3, 0.24, 0.34] };
  tubeq([at(0, h), at(1, h)], 0.075, "_w", { tint: [0.85, 0.07, 0.12] }, 4); rail([at(0, h + 0.05), at(1, h + 0.05)]); own();
  tubeq([at(0, 0.18), at(1, 0.18)], 0.045, "_w", T, 3);
  for (let i = 1; i < n; i++) tubeq([at(i / n, -0.1), at(i / n, h)], 0.07, "_w", T, 4);
  for (let i = 0, m = Math.round(L / 0.46); i < m; i++) tubeq([at((i + 0.5) / m, 0.15), at((i + 0.5) / m, h)], 0.028, "_w", T, 3);
  for (const f of [0, 1]) if (!o.no || !o.no.includes(f)) { tubeq([at(f, -0.1), at(f, h + 0.16), at(f, h + 0.55)], [0.12, 0.12, 0.01], "_w", T, 4); }
  if (o.nc) return;
  const k = Math.abs(b[1] - a[1]) > 0.1 ? Math.ceil(L / 1.5) : 1;
  for (let i = 0; i < k; i++) { const p = at(i / k, 0), q = at((i + 1) / k, 0); col(Math.min(p[0], q[0]) - 0.07, Math.min(p[1], q[1]) - 0.1, Math.min(p[2], q[2]) - 0.07, Math.max(p[0], q[0]) + 0.07, (p[1] + q[1]) / 2 + h, Math.max(p[2], q[2]) + 0.07, { thin: 1, nog: 1, fen: 1 }); }
};
// a low wall with a coping, a pier at both ends. Its top can be ridden (finish() finds that edge)
const lowWall = (x0, z0, x1, z1, y = 0, h = 0.95) => {
  box(x0, y, z0, x1 - x0, h, z1 - z0, "dark", { m: 2, top: "stone", cell: 4 }); W.col[W.col.length - 1].fen = 1;
  const l = x1 - x0 > z1 - z0, X = (x0 + x1) / 2, Z = (z0 + z1) / 2;
  for (const g of [0, 1]) { const x = l ? (g ? x1 - 0.35 : x0 + 0.35) : X, z = l ? Z : g ? z1 - 0.35 : z0 + 0.35; box(x - 0.28, y, z - 0.28, 0.56, h + 0.4, 0.56, "stone", { m: 2, cell: 9, nog: 1 }); cone(x, y + h + 0.4, z, 0.5, 0.45, 4, "_w", { tint: [0.24, 0.19, 0.28] }); }
};
// a whole pillar: plinth, foot, shaft, neck, head. y1 is the underside of what it carries
const great = (x, y, z, y1, r = 0.6, t = "stone") => {
  const h = y1 - y;
  box(x - r * 1.5, y, z - r * 1.5, r * 3, 0.4, r * 3, t, { m: 2, cell: 9, nc: 1 }); cone(x, y + 0.4, z, r * 1.42, 0.35, 8, t, { r1: r });
  cyl(x, y + 0.75, z, r, h - 1.75, 8, t, { uw: 0.5, vh: h / 2.4, r1: r * 0.88 }); cyl(x, y1 - 1.1, z, r * 1.06, 0.14, 8, "_w", { tint: [0.6, 0.04, 0.08] });
  cone(x, y1 - 1, z, r * 0.88, 0.65, 8, t, { r1: r * 1.5 }); box(x - r * 1.55, y1 - 0.35, z - r * 1.55, r * 3.1, 0.35, r * 3.1, t, { m: 2, cell: 9, nc: 1 });
  col(x - r * 1.5, y, z - r * 1.5, x + r * 1.5, y + 0.4, z + r * 1.5, { nog: 1 }); col(x - r * 0.9, y, z - r * 0.9, x + r * 0.9, y1, z + r * 0.9, { rd: 1, nog: 1 });
};
// nobody plans a way straight through the iron: the floor plan loses every step and every leap that crosses a railing, so they come over the bridges and through the gaps
{
  const old = navInit;
  navInit = function () {
    old();
    const F = W.col.filter((c) => c.fen);
    if (!F.length) return;
    const L = NV.L;
    NV.inn.forEach((I, ib) => {
      const b = L[ib], keep = [];
      for (let i = 0; i < I.length; i += 2) {
        const a = L[I[i]], l = Math.abs(a.x - b.x) + Math.abs(a.z - b.z), m = l > 2.1 ? 0.42 : 0.1, y0 = Math.min(a.y, b.y) + 0.4, y1 = Math.max(a.y, b.y) + 0.4, x0 = Math.min(a.x, b.x) - m, x1 = Math.max(a.x, b.x) + m, z0 = Math.min(a.z, b.z) - m, z1 = Math.max(a.z, b.z) + m;
        // a gap of three metres is too short for the enemies to count as a leap: they stand at the edge. Leave it out
        if (l > 2.1 && l < 3.25) continue;
        if (!F.some((c) => c.y1 > y0 && c.y0 < y1 && c.x1 > x0 && c.x0 < x1 && c.z1 > z0 && c.z0 < z1)) keep.push(I[i], I[i + 1]);
      }
      NV.inn[ib] = keep;
    });
  };
}
MAPS.keep = {
  n: "Eclipse Keep", sky: "blood", ecl: 1, top: 30, spawn: [0, -25, 0], moon: [0.12, 0.52, 1],
  build() {
    const S = live5(), DK = [0.17, 0.13, 0.2], SY = 14.6, TOP = 4.2;
    W.pool = -6;
    // light: a burning ring in the middle, fire in the corners, blood below
    glow(0, 11, 0, 19, [1.5, 0.5, 0.2]); glow(0, 8, -2, 11, [0.55, 0.09, 0.1]);
    for (const [x, z] of [[-25, -25], [25, -25], [-25, 25], [25, 25]]) glow(x, 4.6, z, 14, [1.4, 0.62, 0.2]);
    for (const [x, z] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) glow(x, 3.4, z, 9, [1.4, 0.5, 0.18]);
    for (const s of [1, -1]) { glow(s * 24, 4, 0, 13, [1.4, 0.55, 0.2]); glow(s * 6, 4, 22, 12, [1.35, 0.4, 0.2]); glow(s * 7, 4, -25, 12, [1.4, 0.55, 0.2]); glow(s * 16, -5, 16, 13, [1.2, 0.06, 0.08]); glow(s * 16, -5, -16, 13, [1.2, 0.06, 0.08]); }
    floorT("pool", -80, 80, -80, 80, 20, 5, -6.2, { cell: 5, em: 0.55 });
    // a piece of the keep, with the rock it tore loose still hanging under it
    const isle = (x, z, w, d, y = 0, o = {}) => {
      box(x, y - 3, z, w, 3, d, "dark", { m: 3, top: o.top || "cob", mt: o.mt || 3.4, cell: 2.6 });
      for (let i = 0, n = Math.max(2, Math.round((w * d) / 60)); i < n; i++) { const a = x + sr(0.2, 0.8) * w, b = z + sr(0.2, 0.8) * d; cone(a, y - 9.5, b, 0.3, 6.6, 6, "dark", { r1: Math.min(o.rk || 99, Math.min(w, d) * sr(0.3, 0.46)), uw: 1, vh: 2 }); }
      // chewed edges
      for (let i = 0, n = Math.round((w + d) / 3); i < n; i++) { const e = i % 4, a = e < 2 ? x + sr(w) : e === 2 ? x : x + w, b = e < 2 ? (e ? z : z + d) : z + sr(d); cone(a, y - sr(1.7, 2.8), b, sr(0.3, 0.7), sr(1.2, 1.75), 5, "stone", { r1: sr(0.5, 1), lx: sr(-0.3, 0.3) }); }
    };
    // ---- the pyramid: three steps too high to walk, stairs up three sides, a causeway from the keep on the fourth
    isle(-14, -14, 28, 28, 0, { rk: 5 });
    for (const [h, y] of [[9.6, 0], [7.4, 1.4], [5.2, 2.8]]) {
      box(-h, y, -h, h * 2, 1.4, h * 2, "dark", { m: 2.8, top: "stone", mt: 3, cell: 2.6 });
      // little fires behind the stones
      for (const f of ["n", "s", "e", "w"]) for (const g of [1, -1]) for (let u = 3.3; u < h - 0.5; u += 1.9) face("_w", f, f === "n" || f === "e" ? h : -h, g * u, y + 0.35, 0.3, 0.7, { tint: [1.3, 0.12, 0.08], em: 1.1 });
    }
    stair(-2.3, 2.3, -12, -5.2, "z", 0, TOP); stair(-12, -5.2, -2.3, 2.3, "x", 0, TOP); stair(5.2, 12, -2.3, 2.3, "x", TOP, 0);
    // a stone kerb down each side of the stairs. Ride it
    for (const g of [1, -1]) for (const [a, b] of [[[g * 2.5, 0, -12.1], [g * 2.5, TOP, -5.3]], [[-12.1, 0, g * 2.5], [-5.3, TOP, g * 2.5]], [[12.1, 0, g * 2.5], [5.3, TOP, g * 2.5]]]) {
      const A_ = [a[0], 0.55, a[2]], B_ = [b[0], TOP + 0.55, b[2]];
      bar(A_, B_, 0.09, [0.85, 0.07, 0.12]); own();
      for (let i = 0; i <= 5; i++) { const x = lerp(a[0], b[0], i / 5), y = lerp(0, TOP, i / 5), z = lerp(a[2], b[2], i / 5); tubeq([[x, y - 0.5, z], [x, y + 0.55, z]], i % 5 ? 0.07 : 0.14, "_w", C_IRON, 4); }
      for (const p of [A_, B_]) { cone(p[0], p[1], p[2], 0.2, 0.34, 4, "_w", C_IRON); col(p[0] - 0.12, p[1] - 0.6, p[2] - 0.12, p[0] + 0.12, p[1], p[2] + 0.12, { thin: 1, nog: 1 }); }
    }
    // the red carpet, from the gate up to the seat
    floorT("rug", -1.5, 1.5, -32, -12, 3, 2, 0.02);
    for (let i = 0; i < 11; i++) { const h = (TOP * (i + 0.5)) / 11 + 0.02, z = -12 + (6.8 * i) / 11, d = 6.8 / 11, p = i ? h - TOP / 11 : 0; quad("rug", [-1.5, h, z + d], [3, 0, 0], [0, 0, -d], [0, 1, 0], 1.5, d / 2, { v0: -(z + d) / 2 }); q4("rug", [1.5, p, z - 0.02], [-1.5, p, z - 0.02], [-1.5, h, z - 0.02], [1.5, h, z - 0.02], 1.5, 0.2); }
    floorT("rug", -1.5, 1.5, -5.2, 0.4, 2.8, 2, TOP + 0.02);
    // the throne: high back, a crown of blades, two skulls to rest your hands on
    {
      const y = TOP;
      box(-3, y, 0.4, 6, 0.4, 3.4, "stone", { m: 2, top: "rug", mt: 2.4, nog: 1 }); box(-2.1, y + 0.4, 1, 4.2, 0.4, 2.6, "stone", { m: 2, top: "rug", mt: 2.4, nog: 1 });
      box(-1.3, y + 0.8, 1.6, 2.6, 0.75, 1.5, "_w", { tint: BLK, cell: 9, nog: 1 }); box(-1.15, y + 1.55, 1.7, 2.3, 0.16, 1.3, "_w", { tint: [0.4, 0.016, 0.035], cell: 9, nc: 1 });
      box(-1.5, y + 0.8, 2.9, 3, 4, 0.6, "_w", { tint: BLK, cell: 9, nog: 1 }); q4("_w", [1.1, y + 1.7, 2.87], [-1.1, y + 1.7, 2.87], [-0.8, y + 4.4, 2.87], [0.8, y + 4.4, 2.87], 1, 1, { tint: [0.3, 0.012, 0.025] });
      // nailed down with iron, a bone cross in the middle of the back
      for (const g of [1, -1]) tubeq([[g * 1.14, y + 1.7, 2.84], [g * 0.84, y + 4.42, 2.84]], 0.07, "_w", { tint: [0.34, 0.24, 0.12] }, 4);
      tubeq([[0, y + 2.3, 2.82], [0, y + 4.1, 2.82]], [0.05, 0.09], "bone", {}, 4); tubeq([[-0.45, y + 3.5, 2.82], [0.45, y + 3.5, 2.82]], 0.07, "bone", {}, 4);
      for (const s of [1, -1]) { box(s * 1.45 - 0.22, y + 0.8, 1.6, 0.44, 1.35, 1.4, "_w", { tint: BLK, cell: 9 }); cone(s * 1.45, y + 2.15, 1.85, 0.2, 0.26, 7, "bone", { r1: 0.27 }); cone(s * 1.45, y + 2.41, 1.85, 0.27, 0.2, 7, "bone", { r1: 0.12 }); }
      for (let i = -4; i <= 4; i++) { const a = i * 0.27, h = 2.1 - Math.abs(i) * 0.17; tubeq([[i * 0.34, y + 4.6, 3.2], [i * 0.34 + sin(a) * h * 0.55, y + 4.6 + cos(a) * h * 0.55, 3.2], [i * 0.34 + sin(a) * h, y + 4.6 + cos(a) * h, 3.2]], [0.2, 0.16, 0.01], "_w", { tint: i % 2 ? [0.7, 0.03, 0.06] : [0.24, 0.2, 0.28] }, 4); }
      for (const s of [1, -1]) { brazier(s * 4.4, y, 3.2, 1.1); for (const z of [-8.5, 8.5]) brazier(s * 8.5, 1.4, z, 1.1); }
      // two plates on the ground throw you up beside the throne, between the pillars
      for (const s of [1, -1]) pad(s * 12.1, 0.02, -4.8, 18.5, [-s * 9, 1.6], 1.15);
    }
    // ---- four whole pillars and the stone frame they carry. Its top is one closed line, hooks hang under it
    {
      const Q = 6.3, Y0 = 8.7, Y1 = 9.4;
      for (const x of [1, -1]) for (const z of [1, -1]) {
        great(x * Q, 2.8, z * Q, Y0, 0.6); cone(x * 7, Y1, z * 7, 0.3, 1.7, 4, "_w", { tint: DK }); cone(x * 7, Y1 + 1.2, z * 7, 0.16, 0.9, 4, "_w", { tint: [0.7, 0.03, 0.06] });
        for (const [u, v] of [[1, 0], [0, 1]]) tubeq([[x * (Q - u * 0.6), Y0 - 1.5, z * (Q - v * 0.6)], [x * (Q - u * 1.1), Y0 - 0.55, z * (Q - v * 1.1)], [x * (Q - u * 2.3), Y0 + 0.05, z * (Q - v * 2.3)]], [0.16, 0.16, 0.13], "_w", { tint: DK }, 4);
      }
      for (const s of [1, -1]) { box(-7.1, Y0, s * Q - 0.55, 14.2, Y1 - Y0, 1.1, "stone", { m: 2.4, nog: 1 }); box(s * Q - 0.55, Y0, -Q + 0.55, 1.1, Y1 - Y0, Q * 2 - 1.1, "stone", { m: 2.4, nog: 1 }); chain(0, 6.9, s * Q, 26); chain(s * Q, 6.9, 0, 26); }
      const P_ = [], r = 0.9;
      for (const [cx, cz, a0] of [[Q - r, Q - r, 0], [-Q + r, Q - r, PI / 2], [-Q + r, -Q + r, PI], [Q - r, -Q + r, PI * 1.5]]) for (let i = 0; i <= 4; i++) { const a = a0 + (i / 4) * (PI / 2); P_.push([cx + cos(a) * r, Y1 + 0.12, cz + sin(a) * r]); }
      P_.push(P_[0].slice()); tubeq(P_, 0.09, "_w", { tint: [0.85, 0.07, 0.12] }, 4); rail(P_); own(); W.rails[W.rails.length - 1].ck = 1;
    }
    // ---- the eclipse
    {
      const Y = SY;
      const ball = new T3.Mesh(new T3.SphereGeometry(3, 28, 18), new T3.MeshBasicMaterial({ color: 0x050004 })); ball.position.set(0, Y, 0); ball.own = 1; W.obj.add(ball);
      const mk5 = (sd) => { const s = _s; _s = sd; const c = cvs(256, 256, (g) => {
        g.translate(128, 128);
        for (const [n, r0, r1, c_] of [[46, 58, 120, "rgba(150,4,14,.55)"], [40, 58, 102, "rgba(255,40,20,.8)"], [34, 58, 86, "rgba(255,150,50,.95)"], [30, 57, 74, "rgba(255,236,190,1)"]]) {
          g.fillStyle = c_; g.beginPath();
          for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * 6.2832, r = i % 2 ? r0 + (r1 - r0) * sr(0.3, 1) : r0 + 3; g.lineTo(cos(a + (i % 2 ? 0.07 : 0)) * r, sin(a + (i % 2 ? 0.07 : 0)) * r); }
          g.closePath(); g.fill();
        }
        g.fillStyle = "#fff2da"; g.beginPath(); g.arc(0, 0, 64, 0, 7); g.fill();
      }); _s = s; return new T3.CanvasTexture(c); };
      const T_ = W.tex.c_cor || (W.tex.c_cor = [mk5(11), mk5(977)]), sp5 = T_.map((t, i) => { const m = new T3.Sprite(new T3.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); m.position.set(0, Y, 0); m.scale.setScalar(12.4 + i * 0.6); W.obj.add(m); return m; });
      S.fx.push((t) => { sp5.forEach((m, i) => { m.material.rotation = t * (i ? -0.13 : 0.09); m.material.opacity = i ? 0.55 + 0.35 * sin(t * 1.7) : 1; m.scale.setScalar((12.3 + i * 0.7) * (1 + 0.03 * sin(t * 2.3 + i * 2))); }); });
      W.halo.push([0, Y, 0, [1.6, 0.6, 0.3]]);
      // the iron that holds it: a ring you can ride round and round, thorns outward
      const n = 18, R_ = 5.2, P_ = [];
      for (let i = 0; i <= n; i++) { const a = (i / n) * 6.2832; P_.push([cos(a) * R_, Y - 1.6, sin(a) * R_]); }
      tubeq(P_, 0.2, "_w", { tint: DK }, 6);
      for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * 6.2832, c = cos(a), s = sin(a); tubeq([[c * 5.2, Y - 1.6, s * 5.2], [c * 6.1, Y - 1.75 + (i % 2) * 0.5, s * 6.1]], [0.15, 0.01], "_w", { tint: [0.7, 0.03, 0.06] }, 4); if (i % 3 === 0) tubeq([[c * 5.2, Y - 1.6, s * 5.2], [c * 3.9, Y - 2.4, s * 3.9], [c * 2.9, Y - 1.2, s * 2.9]], [0.12, 0.12, 0.05], "_w", { tint: DK }, 4); }
      rail(Array.from({ length: n * 3 + 1 }, (_, i) => { const a = (i / n) * 6.2832; return [cos(a) * R_, Y - 1.4, sin(a) * R_]; })); own();
      // four chains from the ring down to the walks of the four towers. The ride goes straight on round the edge of the walk. A hook hangs on each, over the gap
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const b = [x * 24.3, 6.8, z * 26.26]; bigChain([x * 3.7, Y - 1.6, z * 3.7], b, 1.4, 1.5); own();
        cone(b[0] + x * 0.1, 6.3, b[2] + z * 0.1, 0.42, 0.7, 6, "_w", { ...C_IRON, r1: 0.42 });
        const f = 0.5, H = W.hang; W.hang = null; chain(lerp(x * 3.7, b[0], f), 6.3, lerp(z * 3.7, b[2], f), lerp(Y - 1.6, b[1], f) - 1.4 - 0.25); W.hang = H;
      }
    }
    // ---- the great keep on its own rock, north
    isle(-13, 16.4, 26, 16.6);
    {
      const D = 21.4;
      for (const x of [-6.75, 6.75]) for (const z of [-3.75, 8.75]) great(x, 0, z + D, 5.2, 0.8);
      box(-8, 5.2, D - 5, 16, 0.7, 16.6, "stone", { m: 3 });
      for (const [x, z] of [[-8, -5], [6.4, -5], [-8, 9.4], [6.4, 9.4]]) { box(x, 5.9, z + D, 1.6, 1.3, 1.6, "stone", { m: 2, nog: 1 }); cone(x + 0.8, 7.2, z + D + 0.8, 0.9, 1.5, 4, "_w", { tint: DK }); }
      box(-4, 5.9, D, 8, 6.6, 8, "dark", { m: 3, top: "stone" });
      for (const f of ["s", "e", "w"]) face("glass", f, f === "s" ? D : 4 * (f === "e" ? 1 : -1), f === "s" ? 0 : D + 4, 6.4, 2.4, 5, { em: 1.3 });
      for (const [x, z] of [[-4, 0], [2.8, 0], [-4, 6.8], [2.8, 6.8]]) { box(x, 12.5, z + D, 1.2, 1.6, 1.2, "dark", { cell: 9 }); cone(x + 0.6, 14, z + D + 0.6, 1.05, 4.4, 4, "tile"); }
      cone(0, 12.5, D + 4, 3.6, 8.4, 4, "tile", { uw: 1.2, vh: 4 }); W.col.push({ x0: -2.2, y0: 12.5, z0: D + 1.8, x1: 2.2, y1: 15.4, z1: D + 6.2, nog: 1 }); tubeq([[0, 20.6, D + 4], [0, 22.6, D + 4]], [0.14, 0.02], "_w", { tint: DK }, 5); W.chains.push({ x: 0, y: 21, z: D + 4, cd: 0 });
      // the causeway: from behind the throne to the walk of the keep, one stone foot on the pyramid
      W.ramps.push({ x0: -2, x1: 2, z0: 5.2, z1: 16.4, a: "z", y0: TOP + 0.03, y1: 5.93, b: 3.9, nr: 1 });
      { const y = (z) => lerp(TOP, 5.9, (z - 5.2) / 11.2), N = 7;
        q4("stone", [-2, y(5.2), 5.2], [-2, y(16.4), 16.4], [2, y(16.4), 16.4], [2, y(5.2), 5.2], 4, 1.4);
        for (const s of [1, -1]) { q4("dark", ...(s > 0 ? [[2, y(5.2) - 0.7, 5.2], [2, y(5.2), 5.2], [2, y(16.4), 16.4], [2, y(16.4) - 0.7, 16.4]] : [[-2, y(5.2) - 0.7, 5.2], [-2, y(16.4) - 0.7, 16.4], [-2, y(16.4), 16.4], [-2, y(5.2), 5.2]]), 4, 0.3); fence([s * 1.85, TOP, 5.5], [s * 1.85, 5.9, 16.5], 1); }
        q4("dark", [-2, y(5.2) - 0.7, 5.2], [2, y(5.2) - 0.7, 5.2], [2, y(16.4) - 0.7, 16.4], [-2, y(16.4) - 0.7, 16.4], 1.4, 4);
        for (let i = 0; i < N; i++) { const a = 5.2 + (11.2 * i) / N, b = 5.2 + (11.2 * (i + 1)) / N; col(-2, y(a) - 0.7, a, 2, y(a) - 0.05, b, { nog: 1 }); }
        box(-1.8, 0, 5.2, 3.6, y(5.2) - 0.05, 4.4, "dark", { m: 2.8, nog: 1 }); }
      // stairs up both sides of the keep, hard against its walk
      for (const s of [1, -1]) {
        const x0 = s > 0 ? 8 : -13, x1 = x0 + 5;
        stair(x0, x1, 20.4, 29, "z", 0, 5.9); box(x0, 0, 29, 5, 5.9, 3.2, "stone", { m: 3 });
        fence([s * 12.8, 0, 20.5], [s * 12.8, 5.9, 29], 1, { no: [1] }); fence([s * 12.8, 5.9, 29], [s * 12.8, 5.9, 32], 1);
        fence([s * 7.8, 5.9, 18.2], [s * 7.8, 5.9, 25.4]); fence([s * 1.95, 5.9, 16.7], [s * 6.3, 5.9, 16.7]);
        fence([s * 1.8, 0, 16.7], [s * 5.4, 0, 16.7]); fence([s * 8.1, 0, 16.7], [s * 10.4, 0, 16.7]);
        coffinAt(s * 3, 0, D + 3, s * 0.1, 1.2); candles(s * 4.4, 0, D - 3.4, 1.2);
        cable([s * 29.05, 8.3, 11.75], [s * 7.9, 7, 17.2], 0.9, 1); own();
      }
      lowWall(-6.3, 32.05, 6.3, 32.55, 5.9); lowWall(-8, 32.05, 8, 32.55);
      box(-1.2, 0, D + 6.6, 2.4, 1.2, 1.4, "stone", { m: 2, top: "rug" });
    }
    // ---- a bastion each side: a piece of the old wall with its walk, stairs up to it, and a bridge that lifts you there
    for (const s of [1, -1]) {
      const q = s > 0 ? -1 : 1, X = (a, b) => (s > 0 ? a : -b);
      isle(X(18.4, 33), -12, 14.6, 24);
      box(X(29, 33), 0, -12, 4, 7, 24, "dark", { m: 3, top: "stone" });
      for (let z = -9.6; z < 9; z += 3.2) box(s > 0 ? 32.2 : -33, 7, z, 0.8, 1.2, 1.7, "dark", { cell: 9 });
      for (const z of [-8, 8]) face("winAL", s > 0 ? "w" : "e", s * 29, z, 2.4, 1.5, 2.8);
      s > 0 ? stair(25.4, 29, 1.5, 11.4, "z", 7, 0) : stair(-29, -25.4, -11.4, -1.5, "z", 0, 7);
      // a tower stump at each end of the walk, with a cap: this is what the lines hold on to
      for (const z of [1, -1]) { box(X(30.2, 32.6), 7, z > 0 ? 10.1 : -11.9, 2.4, 2.9, 1.8, "dark", { m: 3, nog: 1 }); box(X(30, 32.8), 9.9, z > 0 ? 9.9 : -12.1, 2.8, 0.35, 2.2, "stone", { m: 2, nc: 1 }); cone(s * 31.4, 10.25, z * 11, 1.5, 2.6, 4, "_w", { tint: DK }); }
      // the high walk: from the bridge at its top to the wall, on two pillars
      box(X(18.45, 29), 6.65, -1.5, 10.55, 0.35, 3, "plank", { m: 1.6, nog: 1 }); box(X(20, 20.8), 6.2, -2.8, 0.8, 0.45, 5.6, "stone", { m: 2, nog: 1 });
      for (const z of [2.2, -2.2]) great(s * 20.4, 0, z, 6.2, 0.42);
      for (const z of [1.3, -1.3]) tubeq([[s * 29, 4.6, z], [s * 26.4, 6.65, z]], 0.12, "_w", C_IRON, 4);
      fence([s * 18.7, 7, -q * 1.25], [s * 25.2, 7, -q * 1.25]); fence([s * 18.7, 7, q * 1.25], [s * 28.9, 7, q * 1.25], 1, { no: [1] });
      fence([s * 29.1, 7, q * 1.25], [s * 29.1, 7, q * 11.8]); fence([s * 29.1, 7, -q * 4.4], [s * 29.1, 7, -q * 11.8]);
      // war drums to bounce on, a bell that fell, one wall to hide behind
      drum(s * 22.6, 0, -q * 9.4, 1.1, 1.2, [0.3, 0.05, 0.08]); drum(s * 25, 0, q * 9.6, 0.9, 1, [0.3, 0.05, 0.08]);
      box(s * 24 - 2, 0, q * 5 - 0.5, 4, 1.25, 1, "stone", { m: 2 });
      bell(s * 23.6, 0.25, -q * 5, 1.3); W.col.push({ x0: s * 23.6 - 1.1, y0: 0, z0: -q * 5 - 1.1, x1: s * 23.6 + 1.1, y1: 2, z1: -q * 5 + 1.1, bn: 1, nog: 1 });
      brazier(s * 27.6, 0, q * 10.6, 1.1); brazier(s * 19.6, 0, -q * 7.4, 1.1);
      // the edges
      for (const z of [1, -1]) { fence([s * 18.72, 0, z * 2.4], [s * 18.72, 0, z * 9]); fence([s * 21.4, 0, z * 11.8], [s * (z === q ? 28.8 : 25.2), 0, z * 11.8]); }
      // the lift bridge. It fills the gap and nothing else, and runs up and down inside four masts: flush with the ground below, flush with the high walk above
      for (const x of [13.65, 18.75]) { for (const z of [2.35, -2.35]) { tubeq([[s * x, -0.3, z], [s * x, 10.8, z]], 0.16, "_w", { tint: DK }, 5); cone(s * x, 10.8, z, 0.26, 1.1, 4, "_w", { tint: [0.7, 0.03, 0.06] }); col(s * x - 0.15, -0.3, z - 0.15, s * x + 0.15, 10.8, z + 0.15, { thin: 1, nog: 1 }); } box(s * x - 0.17, 10.3, -2.5, 0.34, 0.4, 5, "_w", { tint: DK, cell: 9, nog: 1 }); }
      for (const z of [2.35, -2.35]) tubeq([[s * 13.65, 10.5, z], [s * 18.75, 10.5, z]], 0.13, "_w", { tint: DK }, 4);
      const o = s > 0 ? 0 : 0.5;
      mover((t, m) => { const u = ((t / 14 + o) % 1 + 1) % 1, k = u < 0.5 ? u * 2 : 2 - u * 2; m.p.set(s * 16.2, 7 * sst(clamp((k - 0.25) / 0.5, 0, 1)), 0); }, () => {
        box(-2.13, -0.35, -1.9, 4.26, 0.35, 3.8, "plank", { m: 1.6, nog: 1 });
        for (const a of [-1.8, 0, 1.8]) tubeq([[a, 0.02, -1.95], [a, 0.02, 1.95]], 0.07, "_w", C_IRON, 4);
        for (const z of [-1.8, 1.8]) {
          tubeq([[-2.1, 1, z], [2.1, 1, z]], 0.07, "_w", { tint: RED }, 4); rail([[-2.1, 1.05, z], [2.1, 1.05, z]]); for (const x of [-2.1, -0.7, 0.7, 2.1]) tubeq([[x, 0, z], [x, 1, z]], 0.06, "_w", C_IRON, 4);
          col(-2.13, 0, z - 0.06, 2.13, 1, z + 0.06, { thin: 1, nog: 1 });
          // the shoes it runs on: iron arms with a ring round each mast
          for (const x of [1, -1]) { tubeq([[x * 2, -0.18, z], [x * 2.55, -0.18, Math.sign(z) * 2.35]], 0.1, "_w", C_IRON, 4); cyl(x * 2.55, -0.36, Math.sign(z) * 2.35, 0.27, 0.36, 6, "_w", { tint: [0.6, 0.04, 0.08] }); }
        }
      }, { per: 14 });
    }
    // ---- the gatehouse, south: where you come in
    isle(-11, -33, 22, 15.6);
    for (const [z, g] of [[-18, 1], [13.4, -1]]) { box(-1.9, -0.6, z, 3.8, 0.6, g > 0 ? 4.6 : 3.6, "stone", { m: 2, nog: 1 }); }
    for (const s of [1, -1]) {
      box(s > 0 ? 5 : -8.4, 0, -21, 3.4, 6.6, 3, "dark", { m: 3, top: "stone" }); face("winAL", "s", -21, s * 6.7, 2.2, 1.3, 2.6);
      box(s * 6.7 - 0.8, 6.6, -20.3, 1.6, 1.9, 1.6, "dark", { cell: 9, m: 3, nog: 1 }); cone(s * 6.7, 8.5, -19.5, 1.35, 3, 4, "_w", { tint: DK });
      // the lines that start here
      cable([s * 29.05, 8.3, -11.75], [s * 7.5, 7.8, -19.6], 0.9, 1); own(); cable([s * 24.9, 9, -27.2], [s * 7.5, 8.1, -20.1], 1.2, 1); own(); cable([s * 24.9, 9, 27.2], [s * 7.9, 7, 31.4], 1.2, 1); own();
      fence([s * 1.8, 0, -17.5], [s * 1.8, 0, -13.9]); fence([s * 1.8, 0, -17.5], [s * 8.4, 0, -17.55], 1, { no: [0] }); fence([s * 10.8, 0, -30.4], [s * 10.8, 0, -21]);
      candles(s * 2.6, 0, -22.4, 1.4); box(s * 7.6 - 1.6, 0, -26, 3.2, 1.2, 1, "stone", { m: 2 }); cross(s * 9.4, -30.6, 3.4, s * 0.05);
    }
    // one line across the gate, from tower to tower
    cable([-5.9, 8, -19.5], [5.9, 8, -19.5], 0.8); own();
    lowWall(-11, -32.95, 11, -32.45);
    // ---- four towers, four fires. Loose rock to hop between them
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const X = x * 26, Z = z * 25.4, y = 0.6;
      isle(X - 6.4, Z - 6.4, 12.8, 12.8, y);
      cyl(x * 28, y, z * 27.6, 3.2, 12, 10, "dark", { uw: 0.6, vh: 4 }); W.col.push({ x0: x * 28 - 2.9, y0: y, z0: z * 27.6 - 2.9, x1: x * 28 + 2.9, y1: 13.6, z1: z * 27.6 + 2.9, nog: 1, rd: 1 });
      tubeq([[x * 28.9, 20, z * 27.6], [x * 28.9, 22, z * 27.6]], [0.12, 0.02], "_w", { tint: DK }, 5); W.chains.push({ x: x * 28.9, y: 20.6, z: z * 27.6, cd: 0 });
      cyl(x * 28, 6.4, z * 27.6, 3.9, 0.5, 10, "stone"); cone(x * 28, 12.4, z * 27.6, 4.3, 8, 8, "tile", { lx: x * 0.9, uw: 0.8, vh: 4 });
      cyl(x * 28, 6.88, z * 27.6, 3.9, 0.02, 10, "stone", { r1: 2 }); W.col.push({ x0: x * 28 - 3.6, y0: 6.4, z0: z * 27.6 - 3.6, x1: x * 28 + 3.6, y1: 6.9, z1: z * 27.6 + 3.6, nog: 1 });
      rimRail(x * 28, 6.9, z * 27.6, 3.95, 10);
      face("winAL", z > 0 ? "s" : "n", z * 27.6 - z * 3.1, x * 28, 9, 1.4, 2.6, { str: 1 });
      brazier(x * 20.9, y, z * 30.6, 1.4); pad(x * 21.4, 0.62, z * 21.2, 25, [x * 5.4, z * 5], 1.15);
      box(x * 24.6 - 1.6, y, z * 21.9 - 0.45, 3.2, 1.25, 0.9, "stone", { m: 2 });
      // from the tower down to the walk on the wall: a chain to ride, held at both ends
      bigChain([x * 29.6, 9.8, z * 25], [x * 29.65, 7.15, z * 11.9], 0.8, 0.85, undefined, 0, 0.4); own(); cone(x * 29.65, 6.95, z * 11.85, 0.24, 0.3, 6, "_w", { ...C_IRON, r1: 0.18 });
      // the edges: open at the corner where the loose rock is, and one gap on each side
      fence([x * 19.8, y, z * 22.8], [x * 19.8, y, z * 25.8]); fence([x * 19.8, y, z * 28.6], [x * 19.8, y, z * 31.5]);
      fence([x * 23.4, y, z * 19.2], [x * 27.6, y, z * 19.2]); fence([x * 30.4, y, z * 19.2], [x * 32.2, y, z * 19.2]);
      lowWall(x > 0 ? 31.85 : -32.35, z > 0 ? 19.6 : -23.6, x > 0 ? 32.35 : -31.85, z > 0 ? 23.6 : -19.6, y); lowWall(x > 0 ? 20.2 : -24.8, z > 0 ? 31.05 : -31.33, x > 0 ? 24.8 : -20.2, z > 0 ? 31.53 : -30.85, y);
      // the stepping stone breathes
      mover((t, m) => m.p.set(x * 16.6, 0.25 + 0.35 * sin(t * 0.8 + x * 2 + z), z * 16.4), () => { box(-1.7, -1.2, -1.7, 3.4, 1.2, 3.4, "dark", { m: 2, top: "cob" }); cone(0, -4.4, 0, 0.1, 3.3, 6, "dark", { r1: 1.7 }); }, { per: 15.708 });
      // ---- the rim of the rock the pyramid stands on: iron all along it, open at the bridges and at the corners
      fence([x * 1.8, 0, z * 13.8], [x * 11.4, 0, z * 13.8], 1, z > 0 ? {} : { no: [0] }); fence([x * 13.8, 0, z * 2.5], [x * 13.8, 0, z * 11.4]);
    }
    for (const s of [1, -1]) fence([s * 1.8, 0, 13.8], [s * 1.8, 0, 16.7], 1, { no: [0, 1] });
    // what is still falling, out there
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283 + sr(0.3), r = sr(46, 66), w = sr(3, 9), y = sr(-3, 14); box(cos(a) * r - w / 2, y, sin(a) * r - w / 2, w, w * 0.45, w, "dark", { nc: 1, m: 3, top: "cob", cell: 6 }); cone(cos(a) * r, y - w * 0.95, sin(a) * r, 0.1, w, 6, "dark", { r1: w * 0.6 }); if (i % 3 === 0) { box(cos(a) * r - 1, y + w * 0.45, sin(a) * r - 1, 2, 5, 2, "dark", { nc: 1, m: 3, cell: 6 }); cone(cos(a) * r, y + w * 0.45 + 4.9, sin(a) * r, 1.7, 3.6, 4, "tile"); } }
    bound(-32.9, 32.9, -32.9, 32.9);
  },
  sp: [[0, -27], [-23, -7], [23, 7], [-24, 24], [24, -24], [6, 21], [-6, 21], [-11.8, -9.4], [11.8, 9.4], [0, -1.5], [-6, -24], [22.6, 24], [-22.6, -24]],
};
// maps6.js puts another layer on top of every map (iron crowns hung in the way of the lift bridges here, chains that ended in the air).
// This one is finished as it is: nothing more goes on it
{ const b = MAPS.keep.build; Object.defineProperty(MAPS.keep, "build", { get: () => b, set() {}, enumerable: true }); }
// ================================================================ Lantern Shrine: a garden to fight in
// (built small, the whole map is stretched by 1.35 and 1.175 afterwards)
{
const K = SPREAD.shrine, Y = 1 + (K - 1) * 0.5, M = MAPS.shrine;
M.spawn = [0, -14.3, 0];
M.sp = [[0, 12.4], [-7, 9.4], [7, 9.4], [0, 20], [-20, 0], [20, 0], [-9.2, -8.6], [9.2, -8.6], [-3, 3], [3, 3]];
const stoneT = [0.62, 0.6, 0.72];
const lamp5 = (x, z, s = 1, y = 0) => {
  cyl(x, y, z, 0.42 * s, 0.22 * s, 6, "stone"); cyl(x, y + 0.22 * s, z, 0.2 * s, 0.62 * s, 6, "stone"); cone(x, y + 0.84 * s, z, 0.22 * s, 0.2 * s, 6, "stone", { r1: 0.44 * s });
  cyl(x, y + 1.04 * s, z, 0.27 * s, 0.36 * s, 6, "_w", { tint: [1.7, 0.7, 0.24], em: 1.35 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; tubeq([[x + cos(a) * 0.31 * s, y + 1.03 * s, z + sin(a) * 0.31 * s], [x + cos(a) * 0.31 * s, y + 1.42 * s, z + sin(a) * 0.31 * s]], 0.045 * s, "_w", { tint: BLK }, 3); }
  cone(x, y + 1.4 * s, z, 0.62 * s, 0.34 * s, 6, "stone", { r1: 0.12 * s }); cone(x, y + 1.74 * s, z, 0.1 * s, 0.24 * s, 5, "stone");
  col(x - 0.3 * s, y, z - 0.3 * s, x + 0.3 * s, y + 1.7 * s, z + 0.3 * s, { nog: 1 });
  W.halo.push([x, y + 1.22 * s, z, [1.4, 0.55, 0.2]]);
};
// swords somebody left. ax: which way the rack runs
const rack = (x, z, ax, y = 0) => {
  const P_ = (a, h, d) => (ax === "x" ? [x + a, y + h, z + d] : [x + d, y + h, z + a]);
  for (const s of [1, -1]) { tubeq([P_(s * 1.15, 0, 0), P_(s * 1.15, 1.35, 0)], 0.08, "redw", {}, 5); tubeq([P_(s * 1.15, 0.04, -0.4), P_(s * 1.15, 0.04, 0.4)], 0.07, "redw", {}, 4); }
  for (let i = 0; i < 3; i++) {
    const h = 0.45 + i * 0.36;
    tubeq([P_(-1.05, h, 0.1), P_(-0.4, h - 0.05, 0.1), P_(0.35, h - 0.04, 0.1), P_(1.1, h + 0.06, 0.1)], [0.05, 0.05, 0.05, 0.03], "_w", { tint: i === 1 ? [0.75, 0.03, 0.07] : BLK }, 4);
    tubeq([P_(-1.5, h + 0.05, 0.1), P_(-1.08, h, 0.1)], 0.05, "_w", { tint: i === 1 ? [0.1, 0.08, 0.12] : [0.8, 0.05, 0.1] }, 4);
    tubeq([P_(-1.09, h, 0.1), P_(-1.04, h, 0.1)], 0.13, "_w", { tint: GOLD5 }, 6);
  }
  ax === "x" ? col(x - 1.2, y, z - 0.25, x + 1.2, y + 1.3, z + 0.25, { nog: 1, thin: 1 }) : col(x - 0.25, y, z - 1.2, x + 0.25, y + 1.3, z + 1.2, { nog: 1, thin: 1 });
  bar(P_(-1.25, 1.42, 0), P_(1.25, 1.42, 0), 0.07, RED); own();
};
const torii5 = (x, z, w, h, ax = "x", y = 0) => {
  const P_ = (a, b) => (ax === "x" ? [x + a, y + b, z] : [x, y + b, z + a]);
  for (const s of [1, -1]) {
    tubeq([P_(s * w, 0), P_(s * w * 0.95, h)], [0.17, 0.14], "redw", {}, 6); tubeq([P_(s * w, 0), P_(s * w, 0.4)], 0.22, "_w", { tint: BLK }, 6);
    const c = P_(s * w, 0); col(c[0] - 0.16, y, c[2] - 0.16, c[0] + 0.16, y + h, c[2] + 0.16, { thin: 1 });
  }
  tubeq([P_(-w - 0.2, h - 0.6), P_(w + 0.2, h - 0.6)], 0.1, "redw", {}, 4);
  tubeq([P_(-w - 0.7, h + 0.24), P_(-w * 0.4, h + 0.03), P_(w * 0.4, h + 0.03), P_(w + 0.7, h + 0.24)], 0.15, "_w", { tint: Redd }, 5);
};
more("shrine", () => {
  const S = live5();
  // ---- koi pond and the bridge over it
  tx("c_koi", 128, 128, (g, w, h) => {
    g.fillStyle = "#0b1030"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.strokeStyle = sp(["#1c2a66", "#131c48", "#2b3f8c", "#3a2468"]); g.lineWidth = sr(1, 3); const a = sr(w), b = sr(h), r = sr(5, 20); g.beginPath(); g.ellipse(a, b, r, r * 0.35, 0, sr(3), sr(3, 6)); g.stroke(); }
    for (let i = 0; i < 26; i++) { g.fillStyle = sp(["#8fa6ff", "#d8c8ff"]); g.fillRect(sr(w), sr(h), sr(3, 9), 1.4); }
  });
  const x0 = -7, x1 = 7, z0 = -12.6, z1 = -5.6;
  quad("c_koi", [x0, -0.2, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1], [0, 1, 0], 3, 1.5, { em: 0.95, cell: 2 });
  S.slow.push({ x0: x0 * K, x1: x1 * K, z0: z0 * K, z1: z1 * K, y: -0.2 * Y, k: 2.6, c: [0.3, 0.4, 1] });
  for (let i = 0; i < 40; i++) {
    const f = i / 40, u = f * 2 * (x1 - x0 + z1 - z0), a = u < 14 ? [x0 + u, z0] : u < 21 ? [x1, z0 + u - 14] : u < 35 ? [x1 - (u - 21), z1] : [x0, z1 - (u - 35)];
    if (Math.abs(a[0]) < 1.7) continue;
    cone(a[0] + sr(-0.12, 0.12), -0.35, a[1] + sr(-0.12, 0.12), sr(0.34, 0.55), sr(0.42, 0.62), 6, "stone", { r1: sr(0.16, 0.3) });
  }
  for (let i = 0; i < 16; i++) {
    const x = (i % 2 ? 1 : -1) * sr(2.2, 6.3), z = sr(z0 + 0.7, z1 - 0.7), r = sr(0.3, 0.55), c = [0.12, 0.42, 0.26];
    for (let k = 0; k < 7; k++) { const a = k * 0.8 + i, b = a + 0.8; q4("_w", [x + cos(b) * r, -0.15, z + sin(b) * r], [x + cos(a) * r, -0.15, z + sin(a) * r], [x, -0.14, z], [x, -0.14, z], 1, 1, { tint: c }); }
    if (i % 3 === 0) for (let k = 0; k < 6; k++) { const a = k * 1.047; q4("_w", [x, -0.12, z], [x + cos(a + 0.4) * 0.2, 0.08, z + sin(a + 0.4) * 0.2], [x + cos(a) * 0.34, 0.22, z + sin(a) * 0.34], [x + cos(a - 0.4) * 0.2, 0.08, z + sin(a - 0.4) * 0.2], 1, 1, { tint: [1.5, 0.5, 0.75], em: 0.9 }); }
  }
  // the fish. One draw for all of them
  {
    const N = 14, g = new T3.SphereGeometry(1, 7, 5), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = z > 0 ? 1 - z * z * 0.5 : 1 - 0.62 * -z; p.setXYZ(i, p.getX(i) * 0.15 * k * (z < -0.85 ? 3.2 : 1), p.getY(i) * 0.06, z * 0.5); }
    const m = new T3.InstancedMesh(g, new T3.MeshBasicMaterial({ color: 0xffffff }), N), c = new T3.Color(), M4 = new T3.Matrix4(), q = new T3.Quaternion(), v = V3(), o = V3(1, 1, 1);
    for (let i = 0; i < N; i++) m.setColorAt(i, [c.setRGB(1, 0.22, 0.08), c.setRGB(1, 0.85, 0.75), c.setRGB(0.85, 0.04, 0.06), c.setRGB(1, 0.6, 0.12)][i % 4]);
    m.own = 1; m.frustumCulled = false; W.obj.add(m);
    S.fx.push((t) => {
      for (let i = 0; i < N; i++) {
        const s = i % 2 ? 1 : -1, a = t * (0.32 + (i % 5) * 0.05) * (i % 3 ? 1 : -1) + i * 1.7, rx = 1.6 + (i % 4) * 0.62, rz = 1.1 + (i % 3) * 0.7, x = s * 5.7 + cos(a) * rx, z = -12.3 + sin(a) * rz, da = i % 3 ? 1 : -1;
        q.setFromAxisAngle(UP, Math.atan2(-sin(a) * rx * da, cos(a) * rz * da) + 0.22 * sin(t * 7 + i)); m.setMatrixAt(i, M4.compose(v.set(x, -0.2, z), q, o));
      }
      m.instanceMatrix.needsUpdate = true;
    });
  }
  {
    const w = 1.35, A_ = [[-13.5, 0], [-11.6, 0.95], [-9.9, 1.35], [-8.3, 1.35], [-6.6, 0.95], [-4.7, 0]];
    for (let i = 0; i < 5; i++) {
      const [a, ya] = A_[i], [b, yb] = A_[i + 1];
      W.ramps.push({ x0: -w, x1: w, z0: a, z1: b, a: "z", y0: ya + 0.05, y1: yb + 0.05, b: Math.min(ya, yb) - 0.35, nr: 1 });
      q4("redw", [w, ya + 0.04, a], [-w, ya + 0.04, a], [-w, yb + 0.04, b], [w, yb + 0.04, b], 1, 1); q4("redw", [-w, ya - 0.3, a], [w, ya - 0.3, a], [w, yb - 0.3, b], [-w, yb - 0.3, b], 1, 1);
      for (const s of [1, -1]) q4("_w", [s * w, ya - 0.3, a], [s * w, yb - 0.3, b], [s * w, yb + 0.05, b], [s * w, ya + 0.05, a], 1, 1, { tint: RED });
    }
    for (const s of [1, -1]) {
      sweep(A_.map(([z, y]) => [s * w, y + 0.85, z]), 0.085, "_w", { tint: RED, n: 14 });
      for (const [z, y] of A_) { tubeq([[s * w, y - 0.2, z], [s * w, y + 1.02, z]], 0.09, "_w", { tint: RED }, 5); cone(s * w, y + 1.02, z, 0.13, 0.22, 6, "_w", { tint: GOLD5 }); }
    }
  }
  // ---- the dueling square: nothing in it, a rope of rails round it
  for (const s of [1, -1]) {
    low([s * 4.3, -1.2], [s * 4.3, 7.2], 0.8, [0.85, 0.55, 0.22], 0.08);
    q4("_w", [s * 4.2 + 0.05, 0.02, -1.4], [s * 4.2 - 0.05, 0.02, -1.4], [s * 4.2 - 0.05, 0.02, 7.4], [s * 4.2 + 0.05, 0.02, 7.4], 1, 1, { tint: Bone });
    for (const z of [-1.4, 7.4]) lamp5(s * 4.4, z, 0.95);
  }
  for (const z of [-1.4, 7.4]) quad("_w", [-4.2, 0.02, z + 0.05], [8.4, 0, 0], [0, 0, -0.1], [0, 1, 0], 1, 1, { tint: Bone });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832, b = ((i + 1.1) / 16) * 6.2832; q4("_w", [cos(b) * 1.5, 0.022, 3 + sin(b) * 1.5], [cos(a) * 1.5, 0.022, 3 + sin(a) * 1.5], [cos(a) * 1.3, 0.022, 3 + sin(a) * 1.3], [cos(b) * 1.3, 0.022, 3 + sin(b) * 1.3], 1, 1, { tint: [1.2, 0.05, 0.1] }); }
  // ---- both sides of it
  for (const s of [1, -1]) {
    rack(s * 7.1, 3, "z"); rack(s * 7.4, -4.5, "x");
    drum(s * 7.6, 0, -0.4, 0.85); drum(s * 7.6, 0, 6.6, 0.85); drum(s * 3.1, 0, 14.4, 0.7, 0.85);
    lamp5(s * 9.4, 5.2, 1.1); lamp5(s * 9.4, -2.6, 1.1); lamp5(s * 9.2, -14.6, 1.2); lamp5(s * 2.6, -15.6, 0.9); lamp5(s * 6.2, 12.2, 1);
    // side bridges and the islands they lead to
    low([s * 11.3, -1.4], [s * 13.9, -1.4], 0.9); low([s * 11.3, 1.4], [s * 13.9, 1.4], 0.9);
    torii5(s * 12.4, 0, 1.5, 3.4, "z"); torii5(s * 16.4, 0, 1.5, 3.4, "z", 1.2);
    lamp5(s * 18.4, 4.6, 1.2, 1.2); lamp5(s * 18.4, -4.6, 1.2, 1.2); drum(s * 21.6, 1.2, -3.6, 0.8);
    box(s * 20.6 - 0.8, 1.2, -0.8, 1.6, 1, 1.6, "stone", { m: 2, top: "redw" }); box(s * 20.6 - 0.45, 2.2, -0.45, 0.9, 0.9, 0.9, "redw", { m: 1, nc: 1 }); cone(s * 20.6, 3.1, 0, 0.95, 0.6, 4, "tile", { uw: 0.5 });
    pad(s * 18.6, 1.22, 0, 17, [-s * 9, 5], 1, [1.5, 0.3, 0.1], K, Y);
    sweep([[s * 17.2, 1.7, 5.8], [s * 17, 3.4, 8.4], [s * 14.6, 5.4, 11.4], [s * 11.2, 7, 14.6]], 0.1, "_w", { tint: RED, n: 12 });
  }
  // the lane in: gate after gate after gate, and you can ride along the top of them
  for (let i = 0; i < 6; i++) torii5(0, -25 + i * 1.55, 2.15, 3.5);
  for (const s of [1, -1]) bar([s * 1.5, 3.72, -25.4], [s * 1.5, 3.72, -16.6], 0.07, RED), own();
  cable([0, 3.62, -17.25], [0, 6.1, -15], 0.05); own();
  // the great drum and the gong by the hall
  {
    const X = 8.4, Z = 13.4, r = 1.35;
    for (const q of [-1, 1]) { tubeq([[X - 1.1, 0, Z + q * 0.7], [X - 0.5, 1.1, Z + q * 0.5]], 0.12, "redw", {}, 4); tubeq([[X + 1.1, 0, Z + q * 0.7], [X + 0.5, 1.1, Z + q * 0.5]], 0.12, "redw", {}, 4); }
    const Q = (a, q, d) => [X + cos(a) * q, 1.9 + sin(a) * q, Z + d];
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832, b = ((i + 1) / 14) * 6.2832; q4("_w", Q(a, r * 0.88, 0.85), Q(b, r * 0.88, 0.85), Q(b, r, 0), Q(a, r, 0), 1, 1, { tint: [0.7, 0.04, 0.08] }); q4("_w", Q(a, r, 0), Q(b, r, 0), Q(b, r * 0.88, -0.85), Q(a, r * 0.88, -0.85), 1, 1, { tint: [0.7, 0.04, 0.08] }); for (const d of [0.86, -0.86]) q4("_w", Q(d > 0 ? a : b, r * 0.85, d), Q(d > 0 ? b : a, r * 0.85, d), Q(0, 0, d), Q(0, 0, d), 1, 1, { tint: SKIN }); }
    col(X - 1.1, 0, Z - 0.8, X + 1.1, 3.1, Z + 0.8, { bn: 1, nog: 1 });
    const G = -8.4;
    for (const s of [1, -1]) { tubeq([[G + s * 1.5, 0, Z], [G + s * 1.5, 3.1, Z]], 0.13, "redw", {}, 5); col(G + s * 1.5 - 0.13, 0, Z - 0.13, G + s * 1.5 + 0.13, 3, Z + 0.13, { thin: 1, nog: 1 }); }
    bar([G - 2, 3.2, Z], [G + 2, 3.2, Z], 0.13, Redd); own();
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832, b = ((i + 1) / 14) * 6.2832, g = (t, q, d) => [G + cos(t) * q, 1.65 + sin(t) * q, Z + d]; for (const d of [0.07, -0.07]) { q4("brass", g(d > 0 ? a : b, 1.1, d), g(d > 0 ? b : a, 1.1, d), g(d > 0 ? b : a, 0.42, d), g(d > 0 ? a : b, 0.42, d), 0.4, 0.4); q4("brass", g(d > 0 ? a : b, 0.42, d), g(d > 0 ? b : a, 0.42, d), g(0, 0, d * 2.4), g(0, 0, d * 2.4), 0.3, 0.3); } }
    col(G - 1.05, 0.5, Z - 0.12, G + 1.05, 2.8, Z + 0.12, { thin: 1, nog: 1 });
  }
});
}
// ================================================================ Freeway 71: ramps on every side, things to launch from, a toll plaza, a gas station, a yard
{
const tyres = (x, z, n = 3, r = 0.72) => {
  for (let i = 0; i < n; i++) { const y = i * 0.34, a = sr(-0.1, 0.1), b = sr(-0.1, 0.1); cone(x + a, y, z + b, r * 0.86, 0.17, 10, "_w", { r1: r, tint: [0.1, 0.09, 0.12] }); cone(x + a, y + 0.17, z + b, r, 0.16, 10, "_w", { r1: r * 0.84, tint: [0.13, 0.11, 0.15] }); }
  const y = n * 0.34;
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832, b = ((i + 1) / 10) * 6.2832; q4("_w", [x + cos(b) * r * 0.84, y, z + sin(b) * r * 0.84], [x + cos(a) * r * 0.84, y, z + sin(a) * r * 0.84], [x + cos(a) * r * 0.4, y - 0.02, z + sin(a) * r * 0.4], [x + cos(b) * r * 0.4, y - 0.02, z + sin(b) * r * 0.4], 1, 1, { tint: [0.2, 0.18, 0.24] }); }
  col(x - r * 0.8, 0, z - r * 0.8, x + r * 0.8, y, z + r * 0.8, { bn: 1, nog: 1 });
};
const jersey = (x, a, b) => {
  box(x - 0.28, 0, a, 0.56, 0.3, b - a, "conc", { m: 2, nc: 1, cell: 4 }); box(x - 0.16, 0.3, a, 0.32, 0.62, b - a, "conc", { m: 2, nc: 1, cell: 4 });
  col(x - 0.2, 0, a, x + 0.2, 0.92, b, { nog: 1, thin: 1 }); rail([[x, 0.96, a + 0.1], [x, 0.96, b - 0.1]]); own();
  for (let z = a + 0.6; z < b - 0.4; z += 2.4) for (const s of [1, -1]) q4("_w", [x + s * 0.17, 0.45, z], [x + s * 0.17, 0.45, z + 0.8], [x + s * 0.17, 0.72, z + 0.8], [x + s * 0.17, 0.72, z], 1, 1, { tint: [1.6, 0.55, 0.08] });
};
// a trailer that carries cars, with its tail down. Up the tail, along the back, off the front
const hauler = (x, z, dir, k) => {
  const Z = (a) => z + dir * a, bx = (a, b, x0, w, y, h, t) => box(x0, y, Math.min(Z(a), Z(b)), w, h, Math.abs(b - a), t, { m: 2 });
  const lo = Math.min(Z(0), Z(6)), hi = Math.max(Z(0), Z(6)), up = dir > 0;
  W.ramps.push({ x0: x - 1.4, x1: x + 1.4, z0: lo, z1: hi, a: "z", y0: up ? 0.05 : 2.65, y1: up ? 2.65 : 0.05, b: -0.1, nr: 1 });
  for (const s of [1, -1]) { q4("grate", [x + s * 1.4, 0.03, Z(0)], [x + s * 0.35, 0.03, Z(0)], [x + s * 0.35, 2.63, Z(6)], [x + s * 1.4, 2.63, Z(6)], 1, 5); tubeq([[x + s * 1.4, 0.05, Z(0)], [x + s * 1.4, 2.65, Z(6)]], 0.12, "_w", { tint: [1.2, 0.5, 0.08] }, 4); bar([x + s * 1.45, 0.35, Z(0)], [x + s * 1.45, 2.95, Z(6)], 0.05, GOLD5); own(); for (const a of [2, 4, 6]) tubeq([[x + s * 1.4, 0, Z(a)], [x + s * 1.4, a * 0.433, Z(a)]], 0.07, "_w", { tint: BLK }, 4); }
  bx(6, 15, x - 1.4, 2.8, 2.35, 0.3, "metal"); bx(6.5, 14.5, x - 1.2, 2.4, 0.5, 0.35, "metal"); for (const s of [1, -1]) for (const a of [6.2, 9, 12, 14.8]) tubeq([[x + s * 1.3, 0.5, Z(a)], [x + s * 1.3, 2.4, Z(a)]], 0.09, "_w", { tint: [1.2, 0.5, 0.08] }, 4);
  bx(8, 9.4, x - 1.25, 2.5, 0, 0.5, "dark"); bx(12, 13.4, x - 1.25, 2.5, 0, 0.5, "dark"); bx(15.6, 18, x - 1.25, 2.5, 0.35, 2.5, "metal"); bx(16, 17.2, x - 1.2, 2.4, 0, 0.35, "dark");
  face("winB", up ? "n" : "s", Z(18), x, 1.4, 2, 1.1, { str: 1 });
  car5(k, x, 0.86, Z(10.4), 0, 0, 0, 0);
};
MAPS.freeway.build = ((old) => () => { cars5(); old(); })(MAPS.freeway.build);
more("freeway", () => {
  kickTex();
  // ---- two more ramps up to the overpass, so there is one in every corner
  for (const s of [1, -1]) {
    const x0 = s > 0 ? 21 : -27, z0 = s > 0 ? -33 : 7, ya = s > 0 ? 0 : 7, yb = s > 0 ? 7 : 0, L = 22;
    W.ramps.push({ x0, x1: x0 + 6, z0, z1: z0 + L, a: "z", y0: ya + 0.03, y1: yb + 0.03, b: -0.1, nr: 1 });
    q4("road", [x0 + 6, ya, z0], [x0, ya, z0], [x0, yb, z0 + L], [x0 + 6, yb, z0 + L], 2, 4);
    for (const x of [x0, x0 + 6]) { q4("conc", [x, 0, z0], [x, 0, z0 + L], [x, yb + 0.01, z0 + L], [x, ya + 0.01, z0], 8, 2); low([x, z0], [x, z0], 0.01); W.rails.pop(); bar([x, ya + 0.9, z0 + 0.2], [x, yb + 0.9, z0 + L - 0.2], 0.09, [0.8, 0.78, 0.86]); own(); for (let i = 0; i <= 8; i++) { const f = i / 8, y = lerp(ya, yb, f), z = lerp(z0 + 0.2, z0 + L - 0.2, f); tubeq([[x, y, z], [x, y + 0.9, z]], 0.07, "_w", { tint: BLK }, 4); } }
    // the old wide ramps get a rail down the open side
    const X = s > 0 ? 20 : -20, a = s > 0 ? 7.2 : -34.8;
    bar([X, (s > 0 ? 7 : 0) + 0.9, a], [X, (s > 0 ? 0 : 7) + 0.9, a + 23.6], 0.09, [0.8, 0.78, 0.86]); own(); for (let i = 0; i <= 8; i++) { const f = i / 8, y = s > 0 ? 7 - 7 * f : 7 * f; tubeq([[X, y, a + 23.6 * f], [X, y + 0.9, a + 23.6 * f]], 0.07, "_w", { tint: BLK }, 4); }
  }
  // ---- wedges in the lanes. The four by the overpass throw you up to it
  kicker(8.8, -44.5, 3, 5, 1.6, 1, 17); kicker(-5.6, -41, 3, 5, 1.6, 1, 17); kicker(5, 26, 2.8, 5, 1.7, -1, 16); kicker(-5, 24.5, 2.8, 5, 1.7, -1, 16); kicker(-12.8, -31.5, 2.6, 4.4, 1.5, 1, 16); kicker(9.8, 48.8, 3, 4.4, 1.5, -1, 15);
  for (const q of W.h3.pads) if (Math.abs(q.z) < 28) (q.v = 25), (q.d = [0, -17]);
  hauler(-9.2, 22, -1, "purple"); hauler(5, -23.5, 1, "green");
  // ---- concrete between the lanes
  jersey(-6.4, -52, -46); jersey(11.4, -21, -14.5); jersey(-12, 26, 34); jersey(6.4, 10, 17); jersey(-11.6, 41.5, 50); jersey(3.6, -34, -29); jersey(-4.2, -3, 4);
  for (const [x, z, n] of [[5.4, -49, 3], [12.8, -47, 3], [-13, -18, 3], [-13.2, -4, 3], [13.4, 13, 3], [-3.4, 16, 3], [3.4, 44.8, 3], [-7.6, 47.6, 3]]) tyres(x, z, n);
  // ---- the pile-up: one on its side, one on its roof, one nose down on the rail
  car5("blue", -13.6, 0.95, -39.6, 0, 0, PI / 2, 0); col(-14.6, 0, -42.4, -12.9, 1.9, -36.8, { bn: 0.9 });
  car5("green", 12.6, 1.42, -33, 0.5, 0, PI, 0); col(11.4, 0, -35, 13.8, 1.3, -31, { bn: 1 });
  car5("purple", 3.2, 0.62, 5.6, 0, -0.34, 0, 0); W.ramps.push({ x0: 2.2, x1: 4.2, z0: 2.9, z1: 8.2, a: "z", y0: 0.5, y1: 2.35, b: -0.1, nr: 1 });
  // ---- red pipes: from the shoulder, over the lanes, onto the signs
  const pp = { tint: [0.9, 0.06, 0.1], n: 20 };
  sweep([[17.6, 1, -51], [15, 3.2, -46], [7, 6, -40.5], [-1, 7.6, -34], [-5.6, 8.7, -28.2]], 0.14, "_w", pp, 6);
  sweep([[-17.6, 1, 16], [-15, 2.8, 19], [-7, 5.6, 23], [1, 7.6, 26.6], [5.6, 8.7, 29.8]], 0.14, "_w", pp, 6);
  for (const s of [1, -1]) { cable([s * 6.6, 8.5, -28], [s * 6.6, 7.95, -10.9], 0.7); own(); cable([s * 6.6, 7.95, 6.9], [s * 6.6, 8.5, 30], 0.8); own(); }
  // ---- toll plaza
  box(-15.4, 4.6, 37.6, 30.8, 0.55, 5.6, "metal", { m: 2, top: "tar", mt: 3 }); for (const s of [1, -1]) quad("_w", s > 0 ? [-15.4, 4.75, 43.24] : [15.4, 4.75, 37.56], [s * 30.8, 0, 0], [0, 0.24, 0], [0, 0, s], 1, 1, { tint: [1.6, 0.1, 0.16], em: 1.3, cell: 9 });
  for (const x of [-10.8, -6.2, 6.2, 10.8]) {
    box(x - 0.7, 0, 36, 1.4, 0.3, 8.8, "conc", { m: 2 }); box(x - 0.6, 0.3, 39.2, 1.2, 2.5, 2.4, "redw", { m: 2 }); face("winL", "s", 39.2, x, 1.2, 0.9, 1, { str: 1 }); face("winL", "n", 41.6, x, 1.2, 0.9, 1, { str: 1 });
    for (const z of [38, 42.8]) box(x - 0.14, 0.3, z - 0.14, 0.28, 4.3, 0.28, "metal", { cell: 9, nog: 1 });
    cone(x, 0.3, 36.5, 0.34, 0.9, 8, "_w", { r1: 0.28, tint: [1.6, 0.55, 0.08] });
    quad("_w", [x + 1.9, 5.3, 37.5], [-3.8, 0, 0], [0, 0.6, 0], [0, 0, -1], 1, 1, { tint: x > 0 ? [0.2, 1.5, 0.5] : [1.7, 0.12, 0.16], em: 1.2, cell: 9 });
  }
  for (const [a, b] of [[-5.5, -0.8], [0.8, 5.5]]) { bar([a, 1.05, 37.8], [b, 1.05, 37.8], 0.09, [1.5, 0.3, 0.12]); own(); }
  for (const s of [1, -1]) { cable([s * 14.6, 5.3, 37.8], [s * 14.6, 8.5, 30.1], 0.3); own(); bar([s * 14.8, 5.7, 43], [s * 1, 5.7, 43], 0.08, GOLD5); own(); }
  // ---- shoulders. South east: a bus that missed its stop
  box(23.6, 0.4, -50.6, 2.9, 2.9, 11, "metal", { m: 3, top: "metal" }); box(23.7, 0, -49.4, 2.7, 0.4, 1.1, "dark", { cell: 9, nc: 1 }); box(23.7, 0, -42.4, 2.7, 0.4, 1.1, "dark", { cell: 9, nc: 1 });
  for (let i = 0; i < 5; i++) for (const f of ["w", "e"]) face(i % 2 ? "winL" : "winB", f, f === "w" ? 23.6 : 26.5, -49.3 + i * 2, 1.6, 1.7, 1.1, { str: 1 }); face("graf", "w", 23.6, -45, 0.5, 8, 1.1);
  kicker(25, -36.6, 2.8, 5, 1.9, -1, 0); low([19, -50], [19, -36.5], 0.95, [0.9, 0.06, 0.1]); tyres(28.6, -47, 3); tyres(21.4, -38, 3); box(20.6, 0, -47.6, 0.8, 1.2, 3.4, "conc", { m: 2 }); chain(21.6, 7.6, -44, 22);
  // north east: gas
  box(18.6, 4.4, 35.4, 9.4, 0.6, 11, "metal", { m: 2, top: "tar", mt: 3 }); for (const [a, b, c, d] of [[18.58, 0, 35.4, 1], [28.02, 0, 46.4, -1]]) quad("_w", [a, 4.55, d > 0 ? c : c], [0, 0, d * 11], [0, 0.3, 0], [d > 0 ? -1 : 1, 0, 0], 1, 1, { tint: [1.5, 0.3, 1], em: 1.3, cell: 9 });
  for (const z of [37.6, 44.2]) { box(22.4, 0, z - 1.5, 1.6, 0.25, 3, "conc", { m: 2 }); box(22.95, 0.25, z - 0.2, 0.4, 4.2, 0.4, "metal", { cell: 9, nog: 1 }); for (const q of [-0.9, 0.9]) { box(22.8, 0.25, z + q - 0.35, 0.8, 1.6, 0.7, "redw", { m: 1.4 }); face("winL", "w", 22.8, z + q, 1.1, 0.5, 0.45, { str: 1 }); } }
  box(26, 0, 47.4, 4, 3.2, 4.4, "brick2", { m: 3, top: "tar" }); face("winL", "w", 26, 49.6, 0.8, 2.6, 1.5, { str: 1 }); low([18.4, 47.6], [18.4, 51.6], 0.95, [0.9, 0.06, 0.1]); tyres(20.6, 49.4, 3); tyres(27.6, 33.6, 3); pad(20.4, 0.02, 33.4, 17, [2, 5], 1.2, [1.5, 0.3, 1]);
  // south west: boxes off a ship
  const cont = (x, z, w, d, y, t) => { box(x, y, z, w, 2.6, d, "_w", { tint: t, cell: 3 }); for (let a = 0.4; a < Math.max(w, d) - 0.2; a += 0.8) for (const s of [0, 1]) w > d ? box(x + a, y + 0.15, s ? z + d : z - 0.06, 0.3, 2.3, 0.06, "_w", { tint: t.map((v) => v * 0.6), nc: 1, cell: 9 }) : box(s ? x + w : x - 0.06, y + 0.15, z + a, 0.06, 2.3, 0.3, "_w", { tint: t.map((v) => v * 0.6), nc: 1, cell: 9 }); };
  cont(-29.2, -51, 2.6, 9.4, 0, [0.7, 0.08, 0.1]); cont(-29.2, -48, 2.6, 7, 2.6, [0.18, 0.3, 0.55]); cont(-25.6, -51.4, 8, 2.6, 0, [0.75, 0.4, 0.08]); cont(-23.4, -44.8, 2.6, 6.4, 0, [0.16, 0.36, 0.36]);
  bar([-26.4, 5.4, -41.2], [-20.9, 2.85, -41.2], 0.1, [0.9, 0.06, 0.1]); own(); low([-18.6, -47], [-18.6, -37], 0.95, [0.9, 0.06, 0.1]); tyres(-27.4, -38.2, 3); chain(-20, 7.6, -46, 22);
  // north west: the yard
  car5("green", -27.4, 0, 34, 0); car5("blue", -27.4, 1.42, 34.3, 0.06); car5("purple", -23.4, 0, 46.6, PI / 2); car5("blue", -27.6, 0, 40.6, PI); car5("green", -22.8, 1.42, 46.6, PI / 2 + 0.08);
  for (const [x, z, n] of [[-19.6, 33, 3], [-20.6, 34.6, 2], [-19.2, 40, 3], [-28.4, 49.8, 3]]) tyres(x, z, n); low([-18.4, 42.4], [-18.4, 51.4], 0.95, [0.9, 0.06, 0.1]); chain(-23, 7.6, 39, 22);
  box(-30, 0, 30.4, 0.5, 7.2, 8, "metal", { m: 2 }); face("s2", "e", -29.5, 34.4, 4.2, 7.4, 2.4, { em: 1.3 });
  // ---- up on the overpass: a crash nobody cleared, with room to fight round it
  car5("green", -11, 7, 0.6, 0.35); car5("purple", 12.4, 7, -4.4, PI / 2 + 0.12); car5("blue", -21.6, 7, -5.4, PI / 2); car5("blue", 22, 7, 1.6, PI / 2);
  low([-8, -2], [-1.6, -2], 0.95, [0.8, 0.78, 0.86], 0.09, 7); low([1.6, -2], [8, -2], 0.95, [0.8, 0.78, 0.86], 0.09, 7); low([-27, -2], [-14.6, -2], 0.95, [0.8, 0.78, 0.86], 0.09, 7); low([14.6, -2], [27, -2], 0.95, [0.8, 0.78, 0.86], 0.09, 7);
  for (const s of [1, -1]) { box(s * 4.6 - 1.5, 7, s * 2.6 - 0.25, 3, 0.95, 0.5, "conc", { m: 2 }); bar([s * 29, s > 0 ? 7.9 : 7.9, s * 7.2], [s * 29, 0.95, s * 30.6], 0.09, [0.8, 0.78, 0.86]); own(); for (let i = 0; i <= 8; i++) { const f = i / 8, y = 7 - 7 * f, z = s * lerp(7.2, 30.6, f); tubeq([[s * 29, y, z], [s * 29, y + 0.9, z]], 0.07, "_w", { tint: BLK }, 4); } }
  chain(0, 14.4, -2, 26);
  carsDone();
});
}
// ================================================================ Low Rider Boulevard: the middle of the street
more("lowride", () => {
  for (const [a, b] of [[-36, -30.6], [-12.4, -6.6], [7.6, 13.6], [26, 31]]) {
    box(-0.75, 0, a, 1.5, 0.62, b - a, "conc", { m: 2, top: "moss", mt: 2 });
    palm(0, (a + b) / 2, 6.6); low([0, a + 0.4], [0, (a + b) / 2 - 0.5], 0.7, GOLD5, 0.06, 0.62); low([0, (a + b) / 2 + 0.5], [0, b - 0.4], 0.7, GOLD5, 0.06, 0.62);
  }
  // speakers as tall as she is. Jump on them, the bass does the rest
  for (const [x, z, f] of [[-10.2, -6.4, 1], [10.2, 6.4, -1], [-9.6, 34.4, 1], [9.6, -34.4, -1]]) {
    box(x - 0.8, 0.18, z - 0.9, 1.6, 2.1, 1.8, "_w", { tint: BLK, cell: 9 }); W.col[W.col.length - 1].bn = 1.1;
    for (const [y, r] of [[0.85, 0.55], [1.75, 0.3]]) for (const [q, t] of [[r, [0.35, 0.3, 0.4]], [r * 0.72, [0.9, 0.06, 0.12]], [r * 0.3, [1.2, 0.8, 0.3]]]) for (let i = 0; i < 12; i++) { const A_ = (i / 12) * 6.2832, B_ = ((i + 1) / 12) * 6.2832, X = x + f * (0.82 + (r - q) * 0.05), P_ = (a) => [X, y + 0.18 + sin(a) * q, z + cos(a) * q * f * -1]; q4("_w", P_(A_), P_(B_), [X, y + 0.18, z], [X, y + 0.18, z], 1, 1, { tint: t }); }
  }
  // a hydrant with its cap off
  for (const [x, z] of [[-9.8, 0.4], [9.8, -21.6]]) { cyl(x + 0.9, 0.18, z, 0.2, 0.8, 7, "_w", { tint: [1.3, 0.08, 0.1] }); cone(x + 0.9, 0.98, z, 0.24, 0.24, 7, "_w", { r1: 0.06, tint: [1.3, 0.08, 0.1] }); pad(x, 0.2, z, 17, [0, 0], 1, [0.5, 0.8, 1.5]); }
  for (const s of [1, -1]) { low([s * 8.6, s * 24], [s * 8.6, s * 31], 0.8, IRON, 0.07, 0.18); low([s * 8.6, s * -17], [s * 8.6, s * -24], 0.8, IRON, 0.07, 0.18); }
  for (const s of [1, -1]) for (const z of [-34, -22, 11, 22, 34]) { const X = s * 19.4; tubeq([[X, 3, z], [X, 9.4, z]], 0.07, "_w", C_IRON, 4); for (let k = 0; k < 4; k++) tubeq([[X - 0.9 + k * 0.1, 8 + k * 0.42, z], [X + 0.9 - k * 0.1, 8 + k * 0.42, z]], 0.04, "_w", C_IRON, 3); W.chains.push({ x: X, y: 8.6, z, cd: 0 }); }
});
// ================================================================ the liked ones: only the gaps
more("ring", () => {
  // steel steps in two corners, the desk, and barricades to slide on
  for (const s of [1, -1]) {
    stair(s > 0 ? 3.6 : -6, s > 0 ? 6 : -3.6, s > 0 ? 7.5 : -10.4, s > 0 ? 10.4 : -7.5, "z", s > 0 ? 1.3 : 0, s > 0 ? 0 : 1.3, "metal");
    for (const q of [1, -1]) { low([s * 12.7, q * 2.2], [s * 12.7, q * 9], 1, [0.7, 0.68, 0.76], 0.06); low([q * 2.2, s * 12.7], [q * 9, s * 12.7], 1, [0.7, 0.68, 0.76], 0.06); }
    box(s > 0 ? 9.6 : -10.7, 0, -2, 1.1, 0.95, 4, "_w", { tint: BLK, cell: 9 }); q4("_w", s > 0 ? [9.58, 0.1, -1.9] : [-9.58, 0.1, 1.9], s > 0 ? [9.58, 0.1, 1.9] : [-9.58, 0.1, -1.9], s > 0 ? [9.58, 0.85, 1.9] : [-9.58, 0.85, -1.9], s > 0 ? [9.58, 0.85, -1.9] : [-9.58, 0.85, 1.9], 1, 1, { tint: [0.9, 0.04, 0.09] });
  }
});
more("arena", () => {
  for (const s of [1, -1]) {
    low([s * 7.6, -s * 9.4], [s * 7.6, -s * 3], 0.95, IRON, 0.09); low([-s * 7.6, -s * 4.4], [-s * 7.6, s * 2], 0.95, IRON, 0.09);
    for (const q of [1, -1]) { bar([s * 25, 6.7, q * 17.4], [s * 17.4, 6.7, q * 25], 0.09, IRON); own(); for (let i = 0; i < 4; i++) { const f = i / 3, x = lerp(s * 25, s * 17.4, f), z = lerp(q * 17.4, q * 25, f); tubeq([[x, 5.6, z], [x, 6.7, z]], 0.08, "_w", C_IRON, 4); cone(x, 6.7, z, 0.13, 0.4, 5, "_w", { tint: [0.8, 0.04, 0.08] }); } box(s * 21.9 - 0.7, 5.6, q * 21.9 - 0.7, 1.4, 1.3, 1.4, "stone", { m: 2 }); brazier(s * 21.9, 6.9, q * 21.9, 1); }
  }
});
more("meat", () => {
  // a pipe down each outer wall, racks and bins in the corners that had nothing
  for (const s of [1, -1]) {
    bar([s * 22.3, 1.15, -21.6], [s * 22.3, 1.15, 14.4 * 1.5], 0.08, IRON); own(); for (let z = -21.6; z < 22; z += 3.6) tubeq([[s * 23, 1.15, z], [s * 22.3, 1.15, z]], 0.07, "_w", C_IRON, 4);
    const X = s * 13, Z = s * 19.4;
    for (const q of [-3, 3]) { tubeq([[X + q, 0, Z], [X + q, 2.5, Z]], 0.08, "_w", C_IRON, 5); col(X + q - 0.1, 0, Z - 0.1, X + q + 0.1, 2.4, Z + 0.1, { thin: 1, nog: 1 }); }
    bar([X - 3.3, 2.55, Z], [X + 3.3, 2.55, Z], 0.09, IRON); own();
    for (let i = -2; i < 3; i++) { tubeq([[X + i * 1.1, 2.5, Z], [X + i * 1.1, 2.15, Z]], 0.03, "_w", { tint: Redd }, 3); cone(X + i * 1.1, 1.1, Z, 0.12, 0.55, 7, "flesh", { r1: 0.34, uw: 0.3, vh: 0.3 }); cone(X + i * 1.1, 1.65, Z, 0.34, 0.55, 7, "flesh", { r1: 0.06, uw: 0.3, vh: 0.3 }); }
    for (const [x, z] of [[s * 15.4, s * 22.8], [s * 9.4, s * 22.4]]) { box(x - 0.9, 0, z - 0.7, 1.8, 0.95, 1.4, "metal", { m: 1.4, top: "flesh", mt: 2 }); W.col[W.col.length - 1].bn = 0.95; }
    box(s * 19.5 - 0.7, 0, -s * 23.6 - 0.6, 1.4, 1.2, 1.2, "wood", { m: 1.4 });
  }
});
more("thorn", () => {
  const V = [0.13, 0.05, 0.08], th = (P, r = 0.24) => { const S = sweep(P, r, "_w", { tint: V, n: 16 }); for (let i = 1; i < S.length - 1; i++) for (const s of [1, -1]) { const p = S[i], a = i * 2.1 + s; tubeq([p, [p[0] + cos(a) * 0.55, p[1] - 0.12 + s * 0.1, p[2] + sin(a) * 0.55]], [r * 0.45, 0.01], "_w", { tint: [0.62, 0.03, 0.08] }, 3); } };
  // low thorns in the far corners, and a bench of roses to get behind
  th([[-36.6, 0, -21], [-35, 1.1, -24], [-31, 1.7, -27.5], [-27, 1.1, -31.4], [-25.6, 0, -34.6]]);
  th([[36.4, 0, 18.4], [34.6, 1.1, 21], [30.6, 1.7, 23.4], [26.6, 1.2, 24.2], [23.6, 0, 23]]);
  th([[-36.6, 0, 17], [-34.4, 1.2, 20], [-30.6, 1.7, 22.6], [-27.6, 0, 24.4]], 0.2);
  th([[-22, 0, -34.6], [-16, 1.3, -33.8], [-9, 0, -34.4]], 0.2); th([[9, 0, -34.4], [15, 1.3, -33.8], [21, 0, -34.6]], 0.2);
  for (const [x, z, w, d] of [[-33.4, -29.6, 3.2, 1.2], [31.4, 27, 3.4, 1.2], [-34.6, 27.2, 1.2, 3], [33.6, -21, 1.2, 3.2]]) { box(x - w / 2, 0, z - d / 2, w, 1.15, d, "h_hedge", { m: 2.4, cell: 2.4 }); for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) { const a = k * 1.257, X = x + sr(-0.4, 0.4) * w, Z = z + sr(-0.4, 0.4) * d; q4("_w", [X, 1.15, Z], [X + cos(a) * 0.3, 1.4, Z + sin(a) * 0.3], [X + cos(a + 0.6) * 0.34, 1.52, Z + sin(a + 0.6) * 0.34], [X + cos(a + 1.2) * 0.3, 1.4, Z + sin(a + 1.2) * 0.3], 1, 1, { tint: [1.2, 0.03, 0.08] }); } }
});
more("vein", () => {
  // (built small: 1.25 and 1.125 afterwards) spines to ride on the outer islands, bone paths to the corners so the men there can come
  for (const s of [1, -1]) {
    box(s * -3.4 - 0.8, 0.4, s * 24.4 - 0.5, 1.6, 1.2, 1, "bone", { m: 2, top: "flesh" });
    for (const q of [1, -1]) {
      const y = s < 0 ? (q < 0 ? 2.6 : 2) : q < 0 ? 2 : 2.8;
      W.ramps.push({ x0: s * 22.4 - 1.2, x1: s * 22.4 + 1.2, z0: q > 0 ? 6.9 : -15.6, z1: q > 0 ? 15.6 : -6.9, a: "z", y0: q > 0 ? 1.25 : y + 0.05, y1: q > 0 ? y + 0.05 : 1.25, b: 0.7, nr: 1 });
      const A_ = [s * 22.4, 1.2, q * 6.9], B_ = [s * 22.4, y, q * 15.6];
      for (let i = 0; i < 9; i++) { const f = (i + 0.5) / 9, yy = lerp(A_[1], B_[1], f), z = lerp(A_[2], B_[2], f); box(s * 22.4 - 1.25, yy - 0.3, z - 0.42, 2.5, 0.3, 0.84, "bone", { nc: 1, m: 2, cell: 9 }); }
      for (const g of [1, -1]) { bar([s * 22.4 + g * 1.3, A_[1] + 0.1, A_[2]], [s * 22.4 + g * 1.3, B_[1] + 0.1, B_[2]], 0.12, [0.95, 0.85, 0.74]); own(); }
    }
  }
});
}
