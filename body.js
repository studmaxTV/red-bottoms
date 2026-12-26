// body.js: hands put on the right way round, standing still, getting hurt, and coming apart
"use strict";
// ---------------------------------------------------------------- hands
// The hands came out of the modeller mirrored (a right hand on the left arm, palm out). Every body goes through here once
// when it loads: the hand is flipped about the line of the forearm so the thumb is up and the palm faces in. Bodies that
// were made with no hand at all get one.
let HANDK = null;
function fixHands(g, bones, k) {
  if (g.hn || !g.attributes.bi) return g;
  g.hn = 1;
  const AT = {};
  for (const n of ["position", "normal", "acol", "uv", "bi", "bw"]) AT[n] = g.attributes[n];
  const p = AT.position.array,
    bi = AT.bi.array,
    bw = AT.bw.array,
    ix = g.index.array,
    N = p.length / 3,
    dom = (i) => (bw[i * 2] >= bw[i * 2 + 1] ? bi[i * 2] : bi[i * 2 + 1]);
  // which bits hang together
  const id = new Map(),
    w = new Int32Array(N);
  for (let i = 0; i < N; i++) {
    const s = Math.round(p[i * 3] * 5000) + "," + Math.round(p[i * 3 + 1] * 5000) + "," + Math.round(p[i * 3 + 2] * 5000);
    let q = id.get(s);
    if (q === undefined) id.set(s, (q = id.size));
    w[i] = q;
  }
  const par = Int32Array.from({ length: id.size }, (_, i) => i),
    find = (x) => {
      while (par[x] !== x) x = par[x] = par[par[x]];
      return x;
    };
  for (let i = 0; i < ix.length; i += 3) {
    const a = find(w[ix[i]]);
    par[find(w[ix[i + 1]])] = a;
    par[find(w[ix[i + 2]])] = a;
  }
  const src = [], // index of the vertex each new one is made from
    np = [],
    nn = [],
    uvc = [],
    out = Array.from(ix),
    kill = new Uint8Array(ix.length / 3),
    ro = AT.normal.array;
  for (const [la, ha, sg] of [
    [6, 7, 1],
    [12, 13, -1],
  ]) {
    const h = V3(...bones[ha].h),
      f = V3(...bones[la].t)
        .sub(V3(...bones[la].h))
        .normalize(),
      len = V3(...bones[ha].t).distanceTo(h),
      U_ = V3(0, 1, 0).addScaledVector(f, -f.y).normalize(),
      I_ = V3(-f.z * sg, 0, f.x * sg).normalize(),
      n = V3()
        .addScaledVector(I_, 0.35)
        .addScaledVector(U_, -1.35)
        .normalize(),
      C1 = V3().addScaledVector(I_, 0.85).addScaledVector(U_, -0.5),
      ax = (i) => (p[i * 3] - h.x) * f.x + (p[i * 3 + 1] - h.y) * f.y + (p[i * 3 + 2] - h.z) * f.z,
      C = new Map();
    for (let i = 0; i < N; i++) {
      const d = dom(i);
      if (d !== ha && d !== la) continue;
      const c = find(w[i]),
        q = ax(i);
      let o = C.get(c);
      if (!o) C.set(c, (o = { lo: 9, hi: -9, n: 0, b: V3(), t: V3() }));
      if (q < o.lo) o.lo = q;
      if (q > o.hi) o.hi = q;
      if (d === ha) o.n++;
    }
    let top = 0;
    for (const o of C.values()) if (o.lo < len * 0.45 && o.n > 30 && o.hi > len * 0.85 && o.hi < len * 1.9) top = Math.max(top, o.hi);
    const cut = -0.05 * len,
      isH = (o) => (o.lo > 0 ? 1 : top && o.hi >= top * 0.82 ? 2 : 0),
      flip = (v) => v.addScaledVector(n, -2 * v.dot(n));
    // claws that hung off the back of the hand now follow the fingers
    const turn = (o, c) => {
      if (o.q !== undefined) return o.q;
      o.q = null;
      if (o.lo > len * 0.6 && o.n >= 12 && o.n <= 20 && o.hi - o.lo > len * 0.75) {
        const a = V3(),
          b = V3();
        let na = 0,
          nb = 0;
        for (let i = 0; i < N; i++)
          if (find(w[i]) === c) {
            const q = ax(i);
            _t1.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
            if (q < o.lo + (o.hi - o.lo) * 0.2) a.add(_t1), na++;
            else if (q > o.hi - (o.hi - o.lo) * 0.2) b.add(_t1), nb++;
          }
        a.divideScalar(na).sub(h);
        b.divideScalar(nb).sub(h);
        flip(a);
        flip(b);
        const d = b.clone().sub(a).normalize(),
          want = f.clone().addScaledVector(C1, 0.45).normalize();
        // roots sit in the fingertips, not behind them
        o.q = { a, r: new T3.Quaternion().setFromUnitVectors(d, want), s: V3().addScaledVector(f, Math.min(0, (top || len) * 0.8 - a.dot(f))) };
      }
      return o.q;
    };
    const mk = new Map(),
      dup = (i) => {
        if (mk.has(i)) return mk.get(i);
        const c = find(w[i]),
          o = C.get(c),
          v = flip(V3(p[i * 3] - h.x, p[i * 3 + 1] - h.y, p[i * 3 + 2] - h.z)),
          m = flip(V3(ro[i * 3], ro[i * 3 + 1], ro[i * 3 + 2])),
          t = o && turn(o, c);
        if (t) {
          v.sub(t.a).applyQuaternion(t.r).add(t.a).add(t.s);
          m.applyQuaternion(t.r);
        }
        const j = N + src.length;
        src.push(i);
        v.add(h);
        np.push(v.x, v.y, v.z);
        nn.push(m.x, m.y, m.z);
        uvc.push(null);
        mk.set(i, j);
        return j;
      };
    const tuck = new Set();
    for (let i = 0; i < ix.length; i += 3) {
      const T = [ix[i], ix[i + 1], ix[i + 2]],
        o = C.get(find(w[T[0]]));
      if (!o || !isH(o)) continue;
      if (!T.every((v) => dom(v) === ha || dom(v) === la)) continue;
      const q = T.map(ax),
        up = q.filter((x) => x > cut).length;
      if (!up) continue;
      out.push(dup(T[0]), dup(T[2]), dup(T[1]));
      if (up === 3 || o.lo > 0) kill[i / 3] = 1;
      else T.forEach((v, j) => q[j] > cut && tuck.add(v));
    }
    for (const v of tuck) {
      const q = ax(v);
      _t1.set(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]).sub(h).addScaledVector(f, -q).multiplyScalar(0.7).addScaledVector(f, Math.min(q, 0.1 * len)).add(h);
      p[v * 3] = _t1.x;
      p[v * 3 + 1] = _t1.y;
      p[v * 3 + 2] = _t1.z;
    }
    // no hand here: borrow the one from the starving ones
    if (!top && HANDK && k !== "hollow") {
      const H_ = HANDK[sg > 0 ? 0 : 1],
        s = (len / H_.len) * 1.05;
      let a = -1,
        bd = 1e9;
      const like = k === "host" ? ha : la;
      for (let i = 0; i < N; i++)
        if (dom(i) === like) {
          const d = Math.abs(ax(i) - (like === ha ? len : -0.8 * len));
          if (d < bd) {
            bd = d;
            a = i;
          }
        }
      // two of them never had arms either, only claws in the air
      if (k === "wolf" && sg > 0) {
        // and one of them was only trousers, fur and a face
        const T_ = HANDK.body,
          c0 = N + src.length;
        for (let i = 0; i < T_.b.length; i++) {
          const [x, y, q] = T_.b[i];
          src.push(a);
          for (let j = 0; j < 3; j++) np.push(T_.p[i * 3 + j] + (bones[x].h[j] - T_.h[x][j]) * q + (bones[y].h[j] - T_.h[y][j]) * (1 - q));
          nn.push(T_.n[i * 3], T_.n[i * 3 + 1], T_.n[i * 3 + 2]);
          uvc.push(T_.b[i]);
        }
        for (const j of T_.i) out.push(c0 + j);
      }
      if (/^(wolf|silencer)$/.test(k)) {
        const S_ = H_.arm,
          u = la - 1,
          hu = V3(...bones[u].h),
          sl = V3(...bones[la].h).distanceTo(hu) / S_.len;
        let c = a;
        if (k === "silencer") for (let i = 0, d = 1e9; i < N; i++) if (dom(i) === 2) { const e = Math.hypot(p[i * 3] - hu.x, p[i * 3 + 1] - hu.y, p[i * 3 + 2] - hu.z); if (e < d) (d = e), (c = i); }
        const c0 = N + src.length;
        for (let i = 0; i < S_.b.length; i++) {
          src.push(c);
          np.push(hu.x + S_.p[i * 3] * sl, hu.y + S_.p[i * 3 + 1] * sl, hu.z + S_.p[i * 3 + 2] * sl);
          nn.push(S_.n[i * 3], S_.n[i * 3 + 1], S_.n[i * 3 + 2]);
          uvc.push(S_.b[i]);
        }
        for (const j of S_.i) out.push(c0 + j);
      }
      const b0 = N + src.length;
      for (let i = 0; i < H_.p.length; i += 3) {
        src.push(a);
        np.push(h.x + H_.p[i] * s, h.y + H_.p[i + 1] * s, h.z + H_.p[i + 2] * s);
        nn.push(H_.n[i], H_.n[i + 1], H_.n[i + 2]);
        uvc.push(ha);
      }
      for (const j of H_.i) out.push(b0 + j);
    }
  }
  if (!src.length) return g;
  const M = N + src.length,
    grow = (a, T, n, fill) => {
      const o = new T(M * n);
      o.set(a.array);
      fill(o);
      return o;
    },
    cp = (a, n) => (o) => src.forEach((s, j) => { for (let q = 0; q < n; q++) o[(N + j) * n + q] = a.array[s * n + q]; });
  g.setAttribute("position", new T3.BufferAttribute(grow(AT.position, Float32Array, 3, (o) => o.set(np, N * 3)), 3));
  g.setAttribute("normal", new T3.BufferAttribute(grow(AT.normal, AT.normal.array.constructor, 3, (o) => o.set(nn.map((v) => (AT.normal.normalized ? clamp(v, -127, 127) : v)), N * 3)), 3, AT.normal.normalized));
  for (const [q, n] of [["acol", 4], ["uv", 2], ["bi", 2], ["bw", 2]]) g.setAttribute(q, new T3.BufferAttribute(grow(AT[q], AT[q].array.constructor, n, cp(AT[q], n)), n, AT[q].normalized));
  const one = AT.bw.normalized ? 255 : 1,
    B2 = g.attributes.bi.array,
    W2 = g.attributes.bw.array;
  uvc.forEach((ha, j) => {
    if (ha === null) return;
    const [b0, b1, w0] = ha.length ? ha : [ha, ha, 1];
    B2[(N + j) * 2] = b0;
    B2[(N + j) * 2 + 1] = b1;
    W2[(N + j) * 2] = w0 * one;
    W2[(N + j) * 2 + 1] = (1 - w0) * one;
  });
  const I2 = [];
  for (let i = 0; i < out.length; i += 3) if (i >= ix.length || !kill[i / 3]) I2.push(out[i], out[i + 1], out[i + 2]);
  g.setIndex(new T3.BufferAttribute(M < 65536 ? new Uint16Array(I2) : new Uint32Array(I2), 1));
  g.computeBoundingSphere();
  return g;
}
// cut a clean pair of hands off the hollow to lend out
function handStock(g, bones) {
  if (HANDK) return;
  const p = g.attributes.position.array,
    nm = g.attributes.normal,
    bi = g.attributes.bi.array,
    bw = g.attributes.bw.array,
    ix = g.index.array;
  HANDK = [7, 13].map((ha) => {
    const h = bones[ha].h,
      len = V3(...bones[ha].t).distanceTo(V3(...h)),
      la = bones[ha - 1],
      f = V3(...la.t).sub(V3(...la.h)).normalize(),
      o = { p: [], n: [], i: [], len },
      m = new Map(),
      ax = (i) => (p[i * 3] - h[0]) * f.x + (p[i * 3 + 1] - h[1]) * f.y + (p[i * 3 + 2] - h[2]) * f.z,
      ok = (i) => (bw[i * 2] >= bw[i * 2 + 1] ? bi[i * 2] : bi[i * 2 + 1]) === ha && ax(i) > -0.6 * len && ax(i) < len * 1.35;
    for (let i = 0; i < ix.length; i += 3)
      if (ok(ix[i]) && ok(ix[i + 1]) && ok(ix[i + 2]))
        for (let j = 0; j < 3; j++) {
          const v = ix[i + j];
          if (!m.has(v)) {
            m.set(v, o.p.length / 3);
            for (let q = 0; q < 3; q++) {
              o.p.push(p[v * 3 + q] - h[q]);
              o.n.push(nm.array[v * 3 + q]);
            }
          }
          o.i.push(m.get(v));
        }
    const u = ha - 2,
      hu = bones[u].h,
      S_ = (o.arm = { p: [], n: [], i: [], b: [], len: V3(...bones[ha - 1].h).distanceTo(V3(...hu)) }),
      mm = new Map(),
      D = (i) => (bw[i * 2] >= bw[i * 2 + 1] ? bi[i * 2] : bi[i * 2 + 1]),
      on = (i) => D(i) >= u && D(i) <= ha && ax(i) < 0.3 * len;
    for (let i = 0; i < ix.length; i += 3)
      if (on(ix[i]) && on(ix[i + 1]) && on(ix[i + 2]))
        for (let j = 0; j < 3; j++) {
          const v = ix[i + j];
          if (!mm.has(v)) {
            mm.set(v, S_.b.length);
            for (let q = 0; q < 3; q++) {
              S_.p.push(p[v * 3 + q] - hu[q]);
              S_.n.push(nm.array[v * 3 + q]);
            }
            const s = bw[v * 2] + bw[v * 2 + 1];
            S_.b.push([bi[v * 2], bi[v * 2 + 1], bw[v * 2] / s]);
          }
          S_.i.push(mm.get(v));
        }
    return o;
  });
  const T_ = (HANDK.body = { p: [], n: [], i: [], b: [], h: bones.map((b) => b.h) }),
    mm = new Map(),
    D = (i) => (bw[i * 2] >= bw[i * 2 + 1] ? bi[i * 2] : bi[i * 2 + 1]),
    on = (i) => [0, 1, 2, 3, 10, 16].includes(D(i));
  for (let i = 0; i < ix.length; i += 3)
    if (on(ix[i]) || on(ix[i + 1]) || on(ix[i + 2]))
      for (let j = 0; j < 3; j++) {
        const v = ix[i + j];
        if (!mm.has(v)) {
          mm.set(v, T_.b.length);
          for (let q = 0; q < 3; q++) {
            T_.p.push(p[v * 3 + q]);
            T_.n.push(nm.array[v * 3 + q]);
          }
          T_.b.push([bi[v * 2], bi[v * 2 + 1], bw[v * 2] / (bw[v * 2] + bw[v * 2 + 1])]);
        }
        T_.i.push(mm.get(v));
      }
}
// ---------------------------------------------------------------- how big everybody is
// Everyone is the same amount bigger, on every screen, so nobody online is harder to hit than anybody else.
const BIG = 1.15,
  HG = 2.14; // how far under a wire she hangs
// ---------------------------------------------------------------- standing still
// Hips and legs do not move at all: only the ribs, the shoulders and the head breathe. Feet and knees stay where they are.
const LEGS0 = { lL: [0.15, -1, 0.13, 0.05, -1, -0.09], lR: [-0.12, -1, -0.03, -0.07, -1, -0.17] };
POSE.stand = (r, t, w = 1) => {
  const b = Math.sin(t * 1.75),
    s = Math.sin(t * 0.47);
  // her weight goes over to one hip, rests there, and comes back. The chest answers the other way and the head stays with you
  const g = Math.sin(t * 0.62 + 0.9 * Math.sin(t * 0.21)),
    h = Math.sign(g) * sst(Math.min(1, Math.abs(g) * 1.5)),
    q = Math.sin(t * 0.62 - 0.55 + 0.9 * Math.sin(t * 0.21));
  r.rot(B.root, 0, 0, 1, 3 + 3.4 * h);
  r.rot(B.root, 0, 1, 0, -12 + 4 * h);
  r.rot(B.spine, 0, 0, 1, -4 - 3.6 * q + 0.9 * s);
  r.rot(B.spine, 1, 0, 0, 1.5 + 0.9 * b);
  r.rot(B.chest, 0, 1, 0, 10 - 4.5 * q + 1.2 * s);
  r.rot(B.chest, 1, 0, 0, -2 * b);
  r.rot(B.head, 0, 1, 0, 6 + 1.5 * q + 3.4 * Math.sin(t * 0.31));
  r.rot(B.head, 0, 0, 1, 2.2 * q);
  r.rot(B.head, 1, 0, 0, 1.5 * b);
  POSE.planted(r, w);
  r.off.x = 0.026 * h * w;
  r.off.y -= 0.006 * (1 - Math.abs(h));
};
POSE.planted = (r, w = 1) => {
  const [a, c, d, e, f, g] = LEGS0.lL,
    [h, i, j, k, l, m] = LEGS0.lR;
  r.limb(B.ulL, B.llL, [a * w, c, d], [e, f, g]);
  r.limb(B.ulR, B.llR, [h * w, i, j], [k, l, m]);
  r.foot(B.ftL, 0, 12);
  r.foot(B.ftR, 0, -26);
  r.off.y = -0.012;
};
// what she does when nobody is playing. The legs are the standing legs all the way through; every hand travels in front of her
const S0 = {
  ...LEGS0,
  rz: 3,
  ry: -12,
  sz: -4,
  sx: 1.5,
  cy: 10,
  hy: 6,
  aL: [0.32, -1, -0.04, 0.12, -0.8, 0.42],
  aR: [-0.28, -1, 0.0, -0.06, -0.88, 0.34],
};
// d: seconds. w: the pose needs both arms, so a long gun can't be held through it
FID.length = 0;
FID.push(
  // rolls her neck out
  {
    d: 3,
    c: clip([
      [0, S0],
      [0.22, { hy: -4, hx: 10, sz: -6, cz: 3 }],
      [0.42, { hy: 26, hx: 4, cz: -4, sz: -1, aR: [-0.3, -1, -0.06, -0.08, -0.9, 0.3] }],
      [0.62, { hy: 22, hx: -10, cx: -4 }],
      [0.8, { hy: -8, hx: -3, cx: -1, cz: 1 }],
      [1, S0],
    ]),
  },
  // checks the gun: elbow in, gun in front of her ribs, the other hand wipes it down
  {
    d: 3.4,
    w: 1,
    c: clip([
      [0, S0],
      [0.18, { hx: 16, hy: 2, cx: 3, aR: [-0.36, -0.95, -0.02, 0.5, 0.02, 0.8], aL: [0.36, -0.96, 0.0, -0.35, -0.12, 0.88] }],
      [0.34, { hx: 22, hy: 4, cx: 5, aR: [-0.44, -0.92, -0.12, 0.64, 0.5, 0.56], aL: [0.4, -0.93, 0.02, -0.72, 0.3, 0.62] }],
      [0.52, { hx: 21, hy: 8, aL: [0.38, -0.93, 0.1, -0.5, 0.42, 0.74] }],
      [0.68, { hx: 20, hy: -2, aR: [-0.46, -0.92, -0.14, 0.5, 0.66, 0.54], aL: [0.38, -0.95, 0.02, -0.62, 0.12, 0.74] }],
      [0.84, { hx: 6, hy: 4, cx: 1, aR: [-0.34, -0.98, 0.0, 0.2, -0.45, 0.8], aL: [0.34, -0.98, -0.02, -0.05, -0.6, 0.7] }],
      [1, S0],
    ]),
  },
  // yawns into the back of her hand
  {
    d: 3.2,
    c: clip([
      [0, S0],
      [0.2, { hx: 4, hy: 2, aL: [0.34, -0.9, 0.34, -0.3, 0.3, 0.9] }],
      [0.36, { hx: -11, hy: 0, cx: -7, sx: -2, aL: [0.4, -0.52, 0.72, -0.62, 0.8, 0.04] }],
      [0.6, { hx: -14, hy: -5, cx: -9, sx: -3, aL: [0.42, -0.47, 0.74, -0.62, 0.8, 0.06] }],
      [0.76, { hx: 9, hy: 4, cx: 3, sx: 3, aL: [0.36, -0.86, 0.42, -0.25, 0.1, 0.95] }],
      [0.88, { hx: 2, hy: -6, aL: [0.33, -0.97, 0.1, 0.02, -0.6, 0.72] }],
      [1, S0],
    ]),
  },
  // hand on her hip, looks round
  {
    d: 4,
    c: clip([
      [0, S0],
      [0.18, { hy: -14, sz: -6, aL: [0.62, -0.84, -0.12, -0.42, -0.72, 0.5] }],
      [0.32, { hy: -34, hx: 3, sz: -7, cz: 2, aL: [0.72, -0.74, -0.24, -0.74, -0.62, 0.3] }],
      [0.6, { hy: 30, hx: 0, cy: 14 }],
      [0.82, { hy: 12, cz: 0, sz: -5, aL: [0.5, -0.92, -0.08, -0.1, -0.8, 0.5] }],
      [1, S0],
    ]),
  },
  // looks at her nails
  {
    d: 3.2,
    c: clip([
      [0, S0],
      [0.2, { hx: 14, hy: 14, aL: [0.3, -0.95, 0.16, -0.12, 0.25, 0.95] }],
      [0.36, { hx: 20, hy: 18, cx: 2, aL: [0.28, -0.93, 0.24, -0.2, 0.62, 0.76] }],
      [0.55, { hx: 18, hy: 10, cz: -2, aL: [0.3, -0.92, 0.26, -0.04, 0.6, 0.8] }],
      [0.72, { hx: 16, hy: 17, aL: [0.29, -0.93, 0.24, -0.18, 0.5, 0.85] }],
      [0.86, { hx: 4, hy: 8, cx: 0, cz: 0, aL: [0.32, -0.98, 0.06, 0.04, -0.4, 0.85] }],
      [1, S0],
    ]),
  },
);
POSE.fidget = (r, n, u) => {
  lay(r, sample(FID[n].c, u), { noLegs: 1 });
  POSE.planted(r);
};
// with a pistol she plays. The gun itself is moved by gunPlay
FID.push(
  // looks at herself in the slide, fixes her lipstick, laughs at what she sees
  {
    d: 3.6,
    pi: 1,
    c: clip([
      [0, S0],
      [0.16, { hx: 13, hy: -4, aR: [-0.42, -0.95, -0.05, 0.72, 0.1, 0.68] }],
      [0.32, { hx: 17, hy: -8, cy: 6, aR: [-0.42, -0.93, 0.05, 0.74, 0.16, 0.66], aL: [0.4, -0.52, 0.7, -0.6, 0.78, 0.1] }],
      [0.46, { hx: 15, hy: -12, aL: [0.4, -0.5, 0.71, -0.52, 0.8, 0.2] }],
      [0.58, { hx: -6, hy: 4, cx: -4, sx: -3, aL: [0.4, -0.86, 0.3, -0.3, 0.2, 0.9], aR: [-0.36, -0.96, 0.0, 0.2, -0.3, 0.9] }],
      [0.66, { hx: -16, hy: 8, cx: -9, sx: -5 }],
      [0.72, { hx: -10, cx: -4 }],
      [0.78, { hx: -17, hy: 3, cx: -9 }],
      [0.86, { hx: -4, cx: -2, sx: 0, aL: [0.33, -0.98, 0, 0.1, -0.7, 0.6], aR: [-0.3, -1, 0, 0, -0.75, 0.55] }],
      [1, S0],
    ]),
  },
  // throws it up, two turns, and it lands back in her hand without her looking
  {
    d: 2.1,
    pi: 2,
    c: clip([
      [0, S0],
      [0.16, { hx: 6, hy: 0, aR: [-0.3, -0.98, -0.12, -0.02, -0.45, 0.9] }],
      [0.27, { hx: -8, cx: -3, sx: -2, aR: [-0.34, -0.86, 0.36, -0.02, 0.42, 0.9] }],
      [0.44, { hx: -20, cx: -5, aR: [-0.32, -0.94, 0.14, 0.0, 0.02, 1] }],
      [0.6, { hx: -4, hy: 16, aR: [-0.32, -0.92, 0.2, 0.0, 0.16, 1] }],
      [0.7, { hx: 5, hy: 12, sx: 3, aR: [-0.3, -0.98, -0.02, 0.0, -0.4, 0.92] }],
      [1, S0],
    ]),
  },
  // slams it into the floor. It goes off, comes back up into her hand, and she spins it on one finger
  {
    d: 3.0,
    pi: 3,
    c: clip([
      [0, S0],
      [0.12, { hx: 6, sx: -4, cx: -5, cy: -8, aR: [-0.5, 0.1, 0.55, -0.1, 0.95, 0.1] }],
      [0.2, { hx: 20, sx: 14, cx: 10, cy: 14, aR: [-0.3, -0.86, 0.4, -0.02, -0.92, 0.36] }],
      [0.26, { hx: 14, sx: 6, cx: 3, aR: [-0.32, -0.9, 0.26, 0.0, -0.3, 0.95] }],
      [0.36, { hx: 2, sx: 0, cx: -2, cy: 10, aR: [-0.34, -0.9, 0.26, 0.02, 0.24, 0.96] }],
      [0.5, { hx: 6, hy: -6, aR: [-0.36, -0.92, 0.14, 0.04, 0.34, 0.92] }],
      [0.8, { hx: 0, hy: 8, sz: -6 }],
      [0.88, { aR: [-0.3, -0.98, 0.02, 0, -0.4, 0.9] }],
      [1, S0],
    ]),
  },
);
// where the gun is while it is not in her hand. Runs after placeWeapons, u goes from 0 to 1 over the whole move
const _g0 = V3(), _g1 = V3(), _gq = new T3.Quaternion();
function gunPlay(r, F, st, u, S) {
  const m = r.gun[0];
  if (!m || !F.pi || F.pi < 2) return;
  _g0.copy(m.position);
  const turn = (a) => m.quaternion.multiply(_gq.setFromAxisAngle(X_AX, a));
  if (F.pi === 2) {
    const a = 0.26, b = 0.64;
    if (u < a || u > b) return void (u < a && (st.p0 = null));
    st.p0 = st.p0 || _g0.clone();
    const k = (u - a) / (b - a), T = (b - a) * F.d;
    m.position.lerpVectors(st.p0, _g0, sst(k));
    m.position.y += (4.9 * T * T * k * (1 - k)) / S;
    m.quaternion.slerp(_gq.identity(), Math.min(1, 6 * k * (1 - k)));
    turn(-k * PI2_ * 2);
    return;
  }
  const a = 0.19, c = 0.235, b = 0.37;
  if (u < a) return void ((st.p0 = null), (st.hit = 0));
  if (u < b) {
    st.p0 = st.p0 || _g0.clone();
    _g1.set(-0.12, 0.05, 0.62);
    if (u < c) {
      const k = (u - a) / (c - a);
      m.position.lerpVectors(st.p0, _g1, k);
      turn(k * 5);
    } else {
      const k = (u - c) / (b - c), T = (b - c) * F.d;
      if (!st.hit) {
        st.hit = 1;
        const w = r.root.localToWorld(_g1.clone());
        AU.play(gunSnd(r.gk), 0.45, 1, r === RG ? null : w);
        AU.play("clang", 0.4, 1.3, w);
        sparks(w, 9);
        flash(w, [1.4, 0.7, 0.25], 9, 0.06);
      }
      m.position.lerpVectors(_g1, _g0, k);
      m.position.y += (4.9 * T * T * k * (1 - k)) / S;
      turn(5 + (PI2_ * 2 - 5) * k);
    }
    return;
  }
  // round her finger: fast, slower, and it stops in her grip
  if (u < 0.84) {
    const k = (u - b) / (0.84 - b);
    turn((1 - (1 - k) * (1 - k)) * PI2_ * 6);
  }
}
const X_AX = V3(1, 0, 0), PI2_ = Math.PI * 2;
window.FIDN = { mirror: 5, toss: 6, floor: 7,  neck: 0, inspect: 1, yawn: 2, hip: 3, nails: 4 };
// ---------------------------------------------------------------- getting hurt
// a blow folds her away from where it came from, snaps the shoulder round, and is over in a third of a second.
// x,z: which way she was knocked, in her own space. a: how hard
Rig.prototype.struck = function (x, z, a) {
  const l = Math.hypot(x, z) || 1,
    h = this.ht;
  this.ht = { x: x / l, z: z / l, a: h ? Math.max(a, h.a * hurtK(h.t)) : a, t: h && h.t < 0.12 ? h.t : 0, s: Math.random() < 0.5 ? 1 : -1 };
};
const hurtK = (t) => (t < 0.05 ? sst(t / 0.05) : 1 - sst(clamp((t - 0.09) / 0.32, 0, 1)));
{
  const solve = Rig.prototype.solve;
  Rig.prototype.solve = function (dt, k, g) {
    const h = this.ht;
    if (h) {
      h.t += dt;
      if (h.t > 0.42) this.ht = null;
      else if (!this.stiff) {
        k = Math.max(k, 30); // a blow is quick, even when she was standing around
        const e = hurtK(h.t) * h.a * 1.55,
          l = hurtK(Math.max(0, h.t - 0.05)) * h.a * 1.4;
        this.rot(B.spine, h.z, 0, -h.x, 13 * e);
        this.rot(B.chest, h.z, 0, -h.x, 12 * e);
        this.rot(B.chest, 0, 1, 0, 17 * e * h.s);
        this.rot(B.head, h.z, 0, -h.x, 18 * l - 9 * e);
        this.rot(B.head, 0, 1, 0, -12 * l * h.s);
        for (const [u, s] of [
          [B.uaL, 1],
          [B.uaR, -1],
        ])
          this.rot(u, 0, 0, 1, 10 * e * s);
        if (this.pl === 2) this.off.y -= 0.035 * e;
      }
    }
    return solve.call(this, dt, k, g);
  };
}
// both blades just broke: it kicks her arm out, she covers her face, then stares at what is left in her hand
const BROKE = clip([
  [0, S0, { cx: -9, sx: -5, hx: -8, hy: 22, cy: -14, aR: [-0.82, -0.45, 0.28, -0.72, 0.12, 0.6], aL: [0.4, -0.45, 0.8, -0.72, 0.66, 0.3] }],
  [0.16, { cx: -13, sx: -8, hx: -10, hy: 26, cy: -22, aR: [-0.92, -0.34, -0.02, -0.8, 0.1, 0.5], aL: [0.38, -0.36, 0.84, -0.72, 0.7, 0.24] }],
  [0.38, { cx: 7, sx: 5, hx: 14, hy: 4, cy: 6, aR: [-0.5, -0.82, 0.3, 0.1, 0.18, 0.96], aL: [0.4, -0.82, 0.42, -0.4, 0.2, 0.85] }],
  [0.58, { cx: 9, sx: 5, hx: 25, hy: -8, cy: 12, aR: [-0.36, -0.9, 0.3, 0.26, 0.42, 0.86], aL: [0.36, -0.96, 0.08, 0.06, -0.5, 0.85] }],
  [0.8, { hx: 23, hy: -5, aR: [-0.36, -0.9, 0.28, 0.2, 0.34, 0.9] }],
  [1, S0],
]);
const BKT = 1.35,
  BKL = [0, 8, 9, 10, 14, 15, 16],
  bkq = BKL.map(() => new T3.Quaternion());
// the legs keep doing whatever they were doing
POSE.broke = (r, t) => {
  const u = 1 - clamp(t / BKT, 0, 1),
    x = r.off.x,
    y = r.off.y,
    z = r.off.z;
  BKL.forEach((b, i) => bkq[i].copy(r.q[b]));
  r.blend(u > 0.82 ? (1 - u) / 0.18 : 1, (q) => lay(q, sample(BROKE, u), { noLegs: 1 }));
  BKL.forEach((b, i) => r.q[b].copy(bkq[i]));
  r.off.set(x, y, z);
  r.tagA = "broke";
  r.fa = 0.5;
  r.blade
    .copy(r.rd[B.laR])
    .applyQuaternion(r.q[B.laR])
    .add(t1.set(0, 0.9, 0.1))
    .normalize();
};
// ---------------------------------------------------------------- coming apart
// Nobody falls over. The body bursts into its own pieces, each with meat where it tore, and the rest is blood.
const PCS = [
  [[B.head, B.neck], B.head, 0.052, 0],
  [[B.chest], B.chest, 0.1, 0.05],
  [[B.root, B.spine], B.root, 0.1, 0.06],
  [[B.uaL], B.uaL, 0.045, 1],
  [[B.uaR], B.uaR, 0.045, 1],
  [[B.laL, B.haL], B.laL, 0.036, 0],
  [[B.laR, B.haR], B.laR, 0.036, 0],
  [[B.ulL], B.ulL, 0.07, 1],
  [[B.ulR], B.ulR, 0.07, 1],
  [[B.llL, B.ftL], B.llL, 0.05, 0],
  [[B.llR, B.ftR], B.llR, 0.05, 0],
];
const GMAX = () => (TOUCH ? 34 : 78);
let meatG = null;
function meatGeo() {
  if (meatG) return meatG;
  const g = (meatG = new T3.IcosahedronGeometry(1, 1)),
    p = g.attributes.position,
    c = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      h = Math.sin(x * 7 + y * 11) * Math.cos(z * 9 - y * 5),
      k = 1 + 0.42 * h;
    p.setXYZ(i, x * k, y * k, z * k);
    const w = h > 0.55;
    c.set(w ? [0.85, 0.72, 0.62, 0.05] : [0.46 + 0.26 * h, 0.012, 0.03, 0.1], i * 4);
  }
  g.setAttribute("acol", new T3.BufferAttribute(c, 4));
  g.computeVertexNormals();
  return g;
}
function addGib(q) {
  while (gibs.length >= GMAX()) SC.remove(gibs.shift().m);
  gibs.push({ t: 0, w: V3(rnd(-13, 13), rnd(-13, 13), rnd(-13, 13)), ...q });
}
// rig: who. dir: which way the killing blow went. o: pow how violent, vel what speed the body had, head already gone, hold the things in her hands
function burst(rig, dir, o = {}) {
  const pw = o.pow || 1,
    sc = rig.root.scale.x,
    M = ps2(A[rig.k].tex),
    m2 = ps2(null),
    rq = new T3.Quaternion(),
    mid = V3(),
    out = V3(),
    v0 = o.vel || V3();
  M.uniforms.uTint.value.copy(rig.mat.uniforms.uTint.value);
  M.uniforms.uRim.value.set(0.35, 0.02, 0.05);
  rig.root.updateMatrixWorld(true);
  rig.root.getWorldQuaternion(rq);
  mid.copy(rig.p[B.chest]).lerp(rig.p[B.root], 0.4).applyMatrix4(rig.root.matrixWorld);
  const fly = (at, k = 1) => {
    out.subVectors(at, mid);
    const l = out.length() || 1;
    return V3(
      v0.x * 0.35 + (dir.x * rnd(3, 7) + (out.x / l) * rnd(2.5, 5.5) + rnd(-1.6, 1.6)) * pw * k,
      Math.max(0, v0.y * 0.3) + (rnd(3.6, 7.4) + (out.y / l) * 2.4 + dir.y * 2) * Math.sqrt(pw) * k,
      v0.z * 0.35 + (dir.z * rnd(3, 7) + (out.z / l) * rnd(2.5, 5.5) + rnd(-1.6, 1.6)) * pw * k,
    );
  };
  for (const [bs, pv, cap, tail] of PCS) {
    if (rig.hid[pv] || (o.head && pv === B.head)) continue;
    const m = new T3.Mesh(partGeo(rig.k, bs, pv), M);
    if (!m.geometry.index.count) continue;
    m.frustumCulled = false;
    m.scale.setScalar(sc);
    m.position.copy(rig.p[pv]).applyMatrix4(rig.root.matrixWorld);
    m.quaternion.copy(rq).multiply(rig.c[pv]);
    const u = rig.len[pv] || 0.2;
    for (const [on, y] of [
      [1, pv === B.head ? -0.02 : 0],
      [tail, u * 0.96],
    ]) {
      if (!on) continue;
      const c = new T3.Mesh(meatGeo(), m2);
      if (pv === B.head) c.position.set(0, -0.045, -0.01);
      else c.position.copy(rig.rd[pv]).multiplyScalar(y);
      c.scale.setScalar(cap * (y ? 0.85 : 1) * rnd(0.9, 1.15));
      c.rotation.set(rnd(6), rnd(6), 0);
      c.frustumCulled = false;
      m.add(c);
    }
    SC.add(m);
    addGib({ m, v: fly(m.position), cap: m2 });
    if (o.keep) o.keep.push(m);
  }
  const n = Math.round((TOUCH ? 5 : 11) * Math.min(1.4, pw));
  for (let i = 0; i < n; i++) {
    const m = new T3.Mesh(meatGeo(), m2),
      s = rnd(0.028, 0.07) * sc;
    m.scale.set(s, s * rnd(0.5, 1.6), s);
    m.position.copy(mid).add(V3(rnd(-0.2, 0.2), rnd(-0.35, 0.45), rnd(-0.2, 0.2)));
    m.frustumCulled = false;
    SC.add(m);
    addGib({ m, v: fly(m.position, rnd(0.8, 1.5)), cap: m2 });
  }
  // whatever was in her hands goes with her
  for (const q of o.hold || []) {
    if (!q || !q.parent || q.visible === false) continue;
    SC.attach(q);
    addGib({ m: q, v: fly(q.position, 0.7), clean: 1 });
  }
  gore(mid, dir, pw);
  return mid;
}
function gore(p, dir, pw = 1) {
  const near = 1 - clamp(p.distanceTo(CAM.position) / 46, 0, 0.7),
    n = (k) => Math.round(k * near * Math.min(1.5, pw) * (TOUCH ? 0.5 : 1));
  spray(p, n(46), { v: 13 * Math.sqrt(pw), l: 1.2, s: 0.06, c: [0.78, 0, 0.04], dir, cone: 1.5, b: 1, str: 1 });
  spray(p, n(26), { v: 11, l: 1.1, s: 0.05, c: [0.55, 0, 0.03], dir: UP, cone: 0.7, b: 1, str: 1 });
  spray(p, n(14), { v: 7, l: 1, s: 0.065, c: [0.02, 0, 0.01], cone: 1.5, dir, b: 1, str: 1 });
  spray(p, n(16), { v: 5, l: 0.42, s: 0.26, c: [0.62, 0, 0.03], g: 3 });
  spray(p, n(9), { v: 3, l: 0.6, s: 0.34, c: [0.24, 0, 0.015], g: 1 });
  flash(p, [2.2, 0.15, 0.2], 9, 0.16);
  const y = floorY(p);
  if (p.y - y < 4) {
    splat(p.x, y, p.z, rnd(2, 2.7) * Math.sqrt(pw));
    for (let i = 0; i < 4; i++) {
      const a = rnd(6.28),
        d = rnd(0.8, 2.4),
        q = V3(p.x + Math.cos(a) * d + dir.x * d, p.y, p.z + Math.sin(a) * d + dir.z * d);
      splat(q.x, floorY(q), q.z, rnd(0.5, 1.3));
    }
  }
  AU.play(typeof burstSnd==="function"?burstSnd():"gore", 1, rnd(0.78, 0.9), p);
  AU.play("thud", 0.7, 0.8, p);
  FXV.shake += 0.16 * near;
}
// the picture after she dies: backs off, comes round slowly, and keeps looking at the mess
function deadCam(dt) {
  const p = P,
    c = p.dp || p.pos,
    t = p.deadT,
    a = p.yaw + Math.PI + 0.35 * Math.min(1, t) + 0.16 * t,
    u = sst(clamp(t / 1.1, 0, 1)),
    at = V3(c.x, c.y + lerp(1.15, 0.35, u), c.z);
  // look at where most of her landed
  if (p.dg && p.dg.length) {
    const m = V3();
    let n = 0;
    for (const g of p.dg)
      if (g.position.distanceTo(c) < 7) {
        m.add(g.position);
        n++;
      }
    if (n) at.lerp(m.divideScalar(n), 0.6 * u);
  }
  const f = V3(Math.sin(a), lerp(0.16, 0.34, u), Math.cos(a)).normalize(),
    w = lerp(3.4, 4.6, u),
    d = Math.max(0.9, Math.min(w, ray(at, f, w + 0.4, 1).t - 0.35));
  cs.dd = t <= dt * 1.5 || cs.dd === undefined ? d : lerp(cs.dd, d, 1 - Math.exp(-dt * 5));
  const q = at.clone().addScaledVector(f, Math.min(cs.dd, d));
  CAM.position.lerp(q, t < 0.05 ? 0.5 : 1 - Math.exp(-dt * 7));
  if (W.pool === null && CAM.position.y < 0.15) CAM.position.y = 0.15;
  CAM.up.set(0, 1, 0);
  cs.look = cs.look && t > 0.05 ? cs.look.lerp(at, 1 - Math.exp(-dt * 9)) : at.clone();
  CAM.lookAt(cs.look);
  FXV.shake = Math.min(0.42, FXV.shake) * Math.exp(-dt * 10);
  CAM.rotateZ(rnd(-1, 1) * FXV.shake * 0.05 * opt.shake);
  cs.fov = lerp(cs.fov, 60, 1 - Math.exp(-dt * 5));
  CAM.fov = cs.fov;
  CAM.updateProjectionMatrix();
  CAM.updateMatrixWorld();
  cs.at = (cs.at || V3()).copy(CAM.position);
  cs.ly = p.yaw;
  cs.lp = p.pit;
  FXV.mx = FXV.my = FXV.spd = FXV.flip = 0;
  if (PO && PO.fi.uniforms.mv) PO.fi.uniforms.mv.value.set(0, 0);
  RG.root.visible = false;
}
