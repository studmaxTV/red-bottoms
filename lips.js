// lips.js: real lips. The painted skin only has a smudge there, so every girl gets a small sculpted mouth, closed, laid over it
"use strict";
const LIP_P = [-0.025,1.4754,0.14418,-0.02188,1.47724,0.14594,-0.01875,1.47889,0.14818,-0.01562,1.48034,0.15078,-0.0125,1.48158,0.15346,-0.00938,1.48259,0.1559,-0.00625,1.48322,0.15773,-0.00312,1.48283,0.15873,0.0,1.48204,0.15902,0.00312,1.48283,0.15873,0.00625,1.48322,0.15773,0.00938,1.48259,0.1559,0.0125,1.48158,0.15346,0.01562,1.48034,0.15078,0.01875,1.47889,0.14818,0.02188,1.47724,0.14594,0.025,1.4754,0.14418,-0.025,1.47534,0.14407,-0.02188,1.47655,0.14666,-0.01875,1.47764,0.14913,-0.01562,1.4786,0.15181,-0.0125,1.47941,0.15445,-0.00938,1.48005,0.15679,-0.00625,1.48041,0.15856,-0.00312,1.47996,0.15957,0.0,1.47921,0.15987,0.00312,1.47996,0.15957,0.00625,1.48041,0.15856,0.00938,1.48005,0.15679,0.0125,1.47941,0.15445,0.01562,1.4786,0.15181,0.01875,1.47764,0.14913,0.02188,1.47655,0.14666,0.025,1.47534,0.14407,-0.025,1.47526,0.14391,-0.02188,1.47568,0.14677,-0.01875,1.47606,0.14918,-0.01562,1.47639,0.15168,-0.0125,1.47665,0.15409,-0.00938,1.47682,0.15621,-0.00625,1.47685,0.15789,-0.00312,1.47633,0.15893,0.0,1.47562,0.15928,0.00312,1.47633,0.15893,0.00625,1.47685,0.15789,0.00938,1.47682,0.15621,0.0125,1.47665,0.15409,0.01562,1.47639,0.15168,0.01875,1.47606,0.14918,0.02188,1.47568,0.14677,0.025,1.47526,0.14391,-0.025,1.4752,0.14379,-0.02188,1.47494,0.14492,-0.01875,1.47473,0.14642,-0.01562,1.47453,0.14822,-0.0125,1.47432,0.15008,-0.00938,1.47411,0.15182,-0.00625,1.47386,0.15331,-0.00312,1.47327,0.15433,0.0,1.4726,0.1547,0.00312,1.47327,0.15433,0.00625,1.47386,0.15331,0.00938,1.47411,0.15182,0.0125,1.47432,0.15008,0.01562,1.47453,0.14822,0.01875,1.47473,0.14642,0.02188,1.47494,0.14492,0.025,1.4752,0.14379,-0.025,1.4752,0.14367,-0.02188,1.47494,0.1447,-0.01875,1.47473,0.14607,-0.01562,1.47453,0.14773,-0.0125,1.47432,0.14948,-0.00938,1.47411,0.15115,-0.00625,1.47386,0.15258,-0.00312,1.47327,0.15356,0.0,1.4726,0.1539,0.00312,1.47327,0.15356,0.00625,1.47386,0.15258,0.00938,1.47411,0.15115,0.0125,1.47432,0.14948,0.01562,1.47453,0.14773,0.01875,1.47473,0.14607,0.02188,1.47494,0.1447,0.025,1.4752,0.14367,-0.025,1.4749,0.14351,-0.02188,1.47356,0.14627,-0.01875,1.47261,0.14831,-0.01562,1.47185,0.15039,-0.0125,1.47122,0.15242,-0.00938,1.47072,0.15422,-0.00625,1.4703,0.15561,-0.00312,1.46975,0.15644,0.0,1.46924,0.1567,0.00312,1.46975,0.15644,0.00625,1.4703,0.15561,0.00938,1.47072,0.15422,0.0125,1.47122,0.15242,0.01562,1.47185,0.15039,0.01875,1.47261,0.14831,0.02188,1.47356,0.14627,0.025,1.4749,0.14351,-0.025,1.47458,0.14333,-0.02188,1.47208,0.14602,-0.01875,1.47035,0.14798,-0.01562,1.46899,0.14997,-0.0125,1.46792,0.15184,-0.00938,1.4671,0.15337,-0.00625,1.4665,0.15439,-0.00312,1.46599,0.15488,0.0,1.46566,0.155,0.00312,1.46599,0.15488,0.00625,1.4665,0.15439,0.00938,1.4671,0.15337,0.0125,1.46792,0.15184,0.01562,1.46899,0.14997,0.01875,1.47035,0.14798,0.02188,1.47208,0.14602,0.025,1.47458,0.14333,-0.025,1.4742,0.14322,-0.02188,1.47033,0.14414,-0.01875,1.46766,0.14532,-0.01562,1.46559,0.14672,-0.0125,1.46399,0.14805,-0.00938,1.4628,0.14903,-0.00625,1.46199,0.14954,-0.00312,1.46154,0.1497,0.0,1.4614,0.14972,0.00312,1.46154,0.1497,0.00625,1.46199,0.14954,0.00938,1.4628,0.14903,0.0125,1.46399,0.14805,0.01562,1.46559,0.14672,0.01875,1.46766,0.14532,0.02188,1.47033,0.14414,0.025,1.4742,0.14322],
  LIP_C = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  LIP_N = 17;
// what her skin is multiplied with: edge, body, light, the line between, lower lip, its shine
const LIP_T = {
  red: [[0.5, 0.1, 0.13], [0.62, 0.07, 0.11], [0.78, 0.13, 0.17], [0.13, 0.02, 0.03], [0.7, 0.08, 0.12], [0.95, 0.24, 0.28]],
  black: [[0.2, 0.09, 0.11], [0.17, 0.05, 0.08], [0.32, 0.13, 0.17], [0.04, 0.01, 0.02], [0.2, 0.06, 0.09], [0.5, 0.26, 0.31]],
  wine: [[0.36, 0.08, 0.12], [0.4, 0.04, 0.08], [0.56, 0.1, 0.15], [0.08, 0.01, 0.02], [0.45, 0.05, 0.09], [0.74, 0.2, 0.25]],
};
const LIP_HEAD = { hollow: "wine", priest: "black", brute: "wine", paper: "black", patch: "red", lace: "red", blank: "red", grin: "wine" };
const LIP_GIRL = { ribs: "wine", vesper: "black", spine: "black", ash: "red", knox: "wine", fang: "wine" };
// a lip colour she picked herself, in the same six tones
// it is laid over her skin, so on dark skin it has to be stronger to come out the same
const lipOwn = (c, skin) => {
  const q = c.map((x, i) => ((x / 255) * 0.8) / Math.max(0.12, skin[i] / 255)),
    top = Math.max(1, ...q),
    v = q.map((x) => x / top),
    t = (k, w = 0) => v.map((x) => Math.min(1, x * k + w));
  return [t(0.72, 0.02), t(0.95, 0.01), t(1.2, 0.05), t(0.16), t(1.05, 0.02), t(1.25, 0.16)];
};
// masks that sit on the mouth: no lips under them, or only the side that shows
const LIP_MASK = { muzzle: 0, bonejaw: 0, studhalf: -1, gasmask: 0, weeping: 0, chromegrin: 0, zipmask: 0, fencer: 0, fangjaw: 0, beak: 0, ironmaw: 0 };
function addLips(g, kind, lim, side, bones, up = 0) {
  const T_ = Array.isArray(kind) ? kind : LIP_T[kind];
  if (!T_ || g.lips) return g;
  const P = g.attributes.position,
    n0 = P.count,
    m = LIP_C.length,
    nr = m / LIP_N;
  // drawn on a head whose joint sits here; a taller girl carries hers higher
  const h = bones && bones[B.head].h, oy = h ? h[1] - 1.4998 + up : 0, oz0 = h ? h[2] - 0.0527 : 0;
  let oz = oz0;
  // a clean bit of cheek lends its colour
  let bi = -1,
    bd = 9;
  for (let i = 0; i < Math.min(lim || n0, n0); i++) {
    const d = (P.getX(i) - 0.045) ** 2 + (P.getY(i) - oy - 1.492) ** 2 + (P.getZ(i) - oz - 0.126) ** 2;
    if (d < bd) (bd = d), (bi = i);
  }
  if (bd > 0.004) return g;
  // measure the face it lies on: no part of the mouth may be under the skin
  if (h) {
    const J = g.index.array, Q = [];
    for (const r of [1, 2, 3, 5, 6]) for (const c of [3, 6, 8, 10, 13]) { const i = (r * LIP_N + c) * 3; Q.push([LIP_P[i], LIP_P[i + 1] + oy, LIP_P[i + 2] + oz0, -9]); }
    for (let i = 0; i < J.length; i += 3) {
      const a = J[i], b = J[i + 1], c = J[i + 2], ax = P.getX(a), ay = P.getY(a), az = P.getZ(a);
      if (Math.abs(ax) > 0.06 || Math.abs(ay - oy - 1.474) > 0.05 || az < 0.09 + oz0 || az > 0.185 + oz0) continue;
      const bx = P.getX(b) - ax, by = P.getY(b) - ay, cx = P.getX(c) - ax, cy = P.getY(c) - ay, d = bx * cy - cx * by;
      if (Math.abs(d) < 1e-10) continue;
      for (const q of Q) {
        const x = q[0] - ax, y = q[1] - ay, s = (x * cy - cx * y) / d, t = (bx * y - x * by) / d;
        if (s >= 0 && t >= 0 && s + t <= 1) { const z = az + s * (P.getZ(b) - az) + t * (P.getZ(c) - az); if (z < q[2] + 0.02) q[3] = Math.max(q[3], z); }
      }
    }
    oz += Math.max(0, ...Q.map((q) => q[3] - q[2] + 0.0016));
  }
  const N = new Float32Array(m * 3),
    I = [];
  for (let r = 0; r < nr - 1; r++)
    for (let i = 0; i < LIP_N - 1; i++) {
      const a = r * LIP_N + i,
        b = a + LIP_N;
      if (side && LIP_P[a * 3] * side < -0.001) continue;
      I.push(a, b, a + 1, a + 1, b, b + 1);
    }
  const u = V3(), v = V3(), w = V3(), at = (i, o) => o.fromArray(LIP_P, i * 3);
  for (let i = 0; i < I.length; i += 3) {
    at(I[i], u); at(I[i + 1], v).sub(u); at(I[i + 2], w).sub(u); v.cross(w);
    for (let k = 0; k < 3; k++) { N[I[i + k] * 3] += v.x; N[I[i + k] * 3 + 1] += v.y; N[I[i + k] * 3 + 2] += v.z; }
  }
  for (const key in g.attributes) {
    const q = g.attributes[key], s = q.itemSize, A_ = new q.array.constructor((n0 + m) * s), mx = q.normalized ? (A_ instanceof Uint16Array ? 65535 : A_ instanceof Int16Array ? 32767 : A_ instanceof Int8Array ? 127 : A_ instanceof Uint8Array ? 255 : 1) : 1;
    A_.set(q.array.subarray(0, n0 * s));
    for (let i = 0; i < m; i++) {
      const o = (n0 + i) * s;
      if (key === "position") for (let k = 0; k < 3; k++) A_[o + k] = LIP_P[i * 3 + k] + (k === 1 ? oy : k ? oz : 0);
      else if (key === "normal") { const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; for (let k = 0; k < 3; k++) A_[o + k] = (N[i * 3 + k] / l) * mx; }
      else if (key === "acol") { const c = T_[LIP_C[i]]; for (let k = 0; k < 3; k++) A_[o + k] = c[k] * mx; if (s > 3) A_[o + 3] = 0.32 * mx; }
      else if (key === "bi") A_[o] = A_[o + 1] = B.head;
      else if (key === "bw") (A_[o] = mx), (A_[o + 1] = 0);
      else for (let k = 0; k < s; k++) A_[o + k] = q.array[bi * s + k];
    }
    g.setAttribute(key, new T3.BufferAttribute(A_, s, q.normalized));
  }
  const x0 = g.index.array, X = n0 + m > 65535 ? new Uint32Array(x0.length + I.length) : new x0.constructor(x0.length + I.length);
  X.set(x0);
  for (let i = 0; i < I.length; i++) X[x0.length + i] = n0 + I[i];
  g.setIndex(new T3.BufferAttribute(X, 1));
  if (g.tag) { const t = new Uint8Array(n0 + m); t.set(g.tag); g.tag = t; }
  g.lips = 1;
  return g;
}
