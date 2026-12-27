// heads.js: hair that behaves. The soft hairline every style shares, hair under hats and hoods, no second ponytail under the one that swings,
// and hair that lies over the spikes on a back
"use strict";
// what a head piece does with her hair. open: it sits on the hair, which is only pressed flat. hood: only what falls out at the front is seen
const CP_LID = { plumes: "open", royal: "open", thorns: "open", bladecrown: "open", crown: "open", wire: "open", oni: "open", halo: "open", cowl: "hood", nunveil: "hood", nunveilb: "hood", deephood: "hood" };
const HD_C = [0, 1.552, 0.058], HD_R = [0.086, 0.1, 0.104]; // the skull under every style (hair.py)
// hair standing higher than the scalp is pressed down, so a band or a crown lies on it and not in it
function cpPress(P, n, lim, k) {
  for (let i = 0; i < n; i++) {
    const j = i * 3, y = P[j + 1] - HD_C[1];
    if (y < 0) continue;
    const a = P[j] / (HD_R[0] + lim), b = y / (HD_R[1] + lim), c = (P[j + 2] - HD_C[2]) / (HD_R[2] + lim), r = Math.hypot(a, b, c);
    if (r <= 1) continue;
    const w = Math.min(1, y / 0.03), f = 1 - w + (w * (1 + (r - 1) * k)) / r;
    P[j] *= f;
    P[j + 1] = HD_C[1] + y * f;
    P[j + 2] = HD_C[2] + (P[j + 2] - HD_C[2]) * f;
  }
}
// under a hood all of her own hair is put away. Only locks that fall out of the opening are left: a fringe for a fringe, long ones for long hair
const CP_FALL = { crop: 1, tail: 1, bun: 1, whip: 1, buns: 1, blunt: 2, bob: 2, hime: 2, drills: 2, twins: 2, shaved: 0, hawk: 0, nun: 0, nunb: 0, veil: 0 };
// connected parts of a mesh
function cpComps(P, I, n) {
  const up = new Int32Array(n), key = new Map();
  for (let i = 0; i < n; i++) {
    const k = Math.round(P[i * 3] * 5000) + "," + Math.round(P[i * 3 + 1] * 5000) + "," + Math.round(P[i * 3 + 2] * 5000), q = key.get(k);
    if (q === undefined) key.set(k, i), (up[i] = i);
    else up[i] = q;
  }
  const f = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < I.length; i += 3) { const x = f(I[i]); up[f(I[i + 1])] = x; up[f(I[i + 2])] = f(x); }
  const o = new Map();
  for (let i = 0; i < n; i++) {
    const r = f(i);
    let c = o.get(r);
    if (!c) o.set(r, (c = { n: 0, x: 0, y0: 9, y1: -9, z0: 9, z1: -9 }));
    c.n++;
    c.x = Math.max(c.x, Math.abs(P[i * 3]));
    c.y0 = Math.min(c.y0, P[i * 3 + 1]);
    c.y1 = Math.max(c.y1, P[i * 3 + 1]);
    c.z0 = Math.min(c.z0, P[i * 3 + 2]);
    c.z1 = Math.max(c.z1, P[i * 3 + 2]);
  }
  return (i) => o.get(f(i));
}
// the stiff ponytail sewn on the old heads. The one that swings (setTails) hangs in the same place
const cpStiff = (c) => c.x < 0.045 && c.y1 > 1.5 && c.y1 < 1.61 && c.y0 > 1.27 && c.y0 < 1.45 && c.z1 < -0.028 && c.z0 > -0.12 && c.n < 260;
function cpNoTail(o) {
  // o: a part of the creator (P, I, tg)
  const at = cpComps(o.P, o.I, o.n), I = [], tg = [];
  let a = 0;
  for (const [t, n] of o.tg) {
    let k = 0;
    for (let i = a * 3; i < (a + n) * 3; i += 3) if (!cpStiff(at(o.I[i]))) I.push(o.I[i], o.I[i + 1], o.I[i + 2]), k++;
    a += n;
    tg.push([t, k]);
  }
  o.I = new o.I.constructor(I);
  o.tg = tg;
}
// ---------------------------------------------------------------- the ready-made girls
const HD_TAIL = /^(knox(_\d)?|spine_2)$/, HD_SPIKE = /^spine(_[34])?$/, HD_LINE = /^(knox(_[23])?|spine(_[23])?|fang(_3)?|ash(_[23])?|ribs(_[23])?|vesper(_3)?)$/;
function headFix(k, g, bones) {
  const P = g.attributes.position.array, n = P.length / 3;
  if (HD_TAIL.test(k)) {
    const at = cpComps(P, g.index.array, n), I = [], X = g.index.array;
    for (let i = 0; i < X.length; i += 3) if (!cpStiff(at(X[i]))) I.push(X[i], X[i + 1], X[i + 2]);
    g.setIndex(new T3.BufferAttribute(new X.constructor(I), 1));
  }
  if (HD_SPIKE.test(k)) hairOver(g, bones);
}
// long hair lies over whatever stands on her back
function hairOver(g, bones) {
  const T = clothTag({ g, bones }), P = g.attributes.position.array, n = P.length / 3, st = 0.02, nx = 14, ny = 44, y1 = 1.61, Z = new Float32Array(nx * ny).fill(9);
  const bi = g.attributes.bi.array;
  for (let i = 0; i < n; i++) {
    if (T[i] === 2 || (bi[i * 2] > 4 && bi[i * 2] !== 11)) continue;
    const x = Math.floor(P[i * 3] / st) + nx / 2, y = Math.floor((y1 - P[i * 3 + 1]) / st), z = P[i * 3 + 2];
    if (x < 0 || x >= nx || y < 0 || y >= ny || z < -0.17) continue;
    Z[y * nx + x] = Math.min(Z[y * nx + x], z);
  }
  // spread it, so a lock does not dive between two spikes
  const S = Z.slice();
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    let m = 9;
    for (let v = -2; v < 3; v++) for (let u = -1; u < 2; u++) if (Z[clamp(y + v, 0, ny - 1) * nx + clamp(x + u, 0, nx - 1)] < 9) m = Math.min(m, Z[clamp(y + v, 0, ny - 1) * nx + clamp(x + u, 0, nx - 1)] + Math.abs(v) * 0.004 + Math.abs(u) * 0.004);
    S[y * nx + x] = m;
  }
  for (let i = 0; i < n; i++) {
    const j = i * 3;
    if (T[i] !== 2 || P[j + 2] > 0.02 || P[j + 1] > y1) continue;
    const x = clamp(P[j] / st + nx / 2 - 0.5, 0, nx - 1.001), y = clamp((y1 - P[j + 1]) / st - 0.5, 0, ny - 1.001), a = Math.floor(x), b = Math.floor(y);
    const m = Math.min(S[b * nx + a], S[b * nx + a + 1], S[(b + 1) * nx + a], S[(b + 1) * nx + a + 1]);
    if (m > 8) continue;
    const z = m - 0.012 + (P[j + 2] + 0.06) * 0.15, w = clamp((y1 - P[j + 1]) / 0.05, 0, 1);
    if (P[j + 2] > z) P[j + 2] += (z - P[j + 2]) * w;
  }
  g.attributes.position.needsUpdate = true;
}
// baby hairs over the hard edge of a painted hairline. c: the colour of her hair, 0 to 1
function addHairline(g, p, c) {
  if (g.hl || !p) return g;
  const n0 = g.attributes.position.count, m = p.n;
  let ui = 0, bd = -1;
  // the lightest spot of skin on her forehead lends its place in the picture; the colour is divided by what is there, so it has to be bright
  const Q = g.attributes.position;
  for (let i = 0; i < n0; i++) {
    const d = -((Q.getX(i) - 0.02) ** 2 + (Q.getY(i) - 1.585) ** 2 + (Q.getZ(i) - 0.16) ** 2);
    if (bd === -1 || d > bd) (bd = d), (ui = i);
  }
  for (const key of Object.keys(g.attributes)) {
    const q = g.attributes[key], s = q.itemSize, a = new q.array.constructor((n0 + m) * s), mx = q.normalized ? (q.array instanceof Uint8Array ? 255 : q.array instanceof Int8Array ? 127 : 65535) : 1;
    a.set(q.array);
    for (let i = 0; i < m; i++) for (let k = 0; k < s; k++) {
      const o = (n0 + i) * s + k;
      if (key === "position") a[o] = p.P[i * 3 + k];
      else if (key === "normal") a[o] = q.array instanceof Int8Array ? p.N[i * 3 + k] : p.N[i * 3 + k] / 127;
      else if (key === "acol") a[o] = (k < 3 ? Math.min(1, c[k] * (p.pal[p.c[i] * 5 + 1] / 96)) : 0.1) * mx;
      else if (key === "bi") a[o] = B.head;
      else if (key === "bw") a[o] = k ? 0 : mx;
      else a[o] = q.array[ui * s + k];
    }
    g.setAttribute(key, new T3.BufferAttribute(a, s, q.normalized));
  }
  const x = g.index.array, X = new (n0 + m > 65535 ? Uint32Array : x.constructor)(x.length + p.I.length);
  X.set(x);
  for (let i = 0; i < p.I.length; i++) X[x.length + i] = n0 + p.I[i];
  g.setIndex(new T3.BufferAttribute(X, 1));
  if (g.tag) { const t = new Uint8Array(n0 + m); t.set(g.tag); g.tag = t; }
  g.hl = 1;
  return g;
}
