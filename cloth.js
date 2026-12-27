// cloth.js: skirts, coat tails and long hair that move. Every girl is still one skinned mesh. Over the loose parts of it lies a coarse
// net of points (clCN columns round her, clCR rows down for cloth, clHN by clHR for hair). Each point knows where the skeleton would put it, is simulated
// in the world on a soft spring towards that place, and the difference is added to the vertices between the points in the vertex shader.
// So nothing can fly apart: a net that is not simulated is simply the old skinned skirt
"use strict";
const clCN = 16, clCR = 6, clHN = 9, clHR = 5, cl0 = clCN * clCR, clNN = cl0 + clHN * clHR, clZ = 0.02, clHZ = 0.05, clHA = 2.443; // hair covers 140 degrees each way from the back
const CLOTH_ = { on: 1, now: () => G.time };
// which vertices are loose: 1 cloth below the waist, 2 long hair. The creator says so itself (g.tag), the ready-made girls are read here
function clothTag(a) {
  const g = a.g;
  if (g.tag) return g.tag;
  const P_ = g.attributes.position.array, bi = g.attributes.bi.array, bw = g.attributes.bw.array, ix = g.index.array, n = P_.length / 3, T = new Uint8Array(n), up = new Int32Array(n), key = new Map();
  const hy = a.bones[B.head].h[1], hip = a.bones[B.ulL].h[1];
  for (let i = 0; i < n; i++) {
    const k = Math.round(P_[i * 3] * 5000) + "," + Math.round(P_[i * 3 + 1] * 5000) + "," + Math.round(P_[i * 3 + 2] * 5000), q = key.get(k);
    if (q === undefined) key.set(k, i), (up[i] = i);
    else up[i] = q;
  }
  const f = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < ix.length; i += 3) { const x = f(ix[i]), y = f(ix[i + 1]), z = f(ix[i + 2]); up[y] = x; up[f(z)] = f(x); }
  const C_ = new Map();
  for (let i = 0; i < n; i++) {
    const r = f(i), y = P_[i * 3 + 1], x = P_[i * 3], b = bw[i * 2] >= bw[i * 2 + 1] ? bi[i * 2] : bi[i * 2 + 1];
    let c = C_.get(r);
    if (!c) C_.set(r, (c = { y0: 9, y1: -9, x0: 9, x1: -9, z1: -9, n: 0, leg: 0, head: 0, up: 0, arm: 0, mid: 0, low: 0 }));
    c.n++; c.y0 = Math.min(c.y0, y); c.y1 = Math.max(c.y1, y); c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.z1 = Math.max(c.z1, P_[i * 3 + 2]);
    if (b === B.root || b === B.ulL || b === B.ulR || b === B.llL || b === B.llR) c.leg++;
    if (b === B.head) c.head++;
    if (b === B.chest || b === B.spine) c.up++;
    if (b > 4 && b < 8 || b > 10 && b < 14) c.arm++;
    if (y < hip - 0.12) { c.low++; if (Math.abs(x) < 0.045) c.mid++; }
  }
  for (let i = 0; i < n; i++) {
    const c = C_.get(f(i));
    // a skirt has cloth between the legs, trousers have a gap there
    if (c.k === undefined) c.k = c.leg > c.n * 0.6 && c.y0 < hip - 0.14 && c.y1 > hip - 0.06 && c.x0 < -0.1 && c.x1 > 0.1 && c.mid > c.low * 0.1 ? 1 : c.head > 0 && c.up > 0 && !c.arm && c.y1 > hy + 0.03 && c.y0 < hy - 0.2 && c.n < 700 ? 2 : 0;
    T[i] = c.k;
  }
  return (g.tag = T);
}
// ---------------------------------------------------------------- her legs always stay under the cloth
// A leg is a chain of seven balls with cones between them (top of the thigh, middle, knee, calf, ankle, toes, heel), measured on this body with her boots on. After the net has moved the
// cloth the vertex shader lifts every point of it outwards until the legs are below it. What a tight skirt is short of already when she stands is taken off, so at rest it stays tight
const clLG = [[0.098, 0.8, -0.005, 0.088], [0.112, 0.67, 0.02, 0.08], [0.134, 0.485, 0.045, 0.062], [0.146, 0.36, 0.03, 0.06], [0.171, 0.08, 0.02, 0.045], [0.18, 0.035, 0.13, 0.045], [0.172, 0.02, 0.0, 0.04]];
function clothLegs(a, T) {
  const g = a.g, P_ = g.attributes.position.array, bi = g.attributes.bi.array, bw = g.attributes.bw.array, n = P_.length / 3, h = (b) => a.bones[b].h, H1 = h(B.ulL), K1 = h(B.llL), F1 = h(B.ftL), T1 = a.bones[B.ftL].t;
  // where to look: bone, along it from and to
  const S = [[B.ulL, H1, K1, 0.06, 0.24], [B.ulL, H1, K1, 0.4, 0.6], [B.ulL, H1, K1, 0.88, 1.1], [B.llL, K1, F1, 0.2, 0.42], [B.llL, K1, F1, 0.82, 1.04], [B.ftL, F1, T1, 0.45, 1.4], [B.ftL, F1, T1, -1, 0.3]], C_ = S.map(() => [[], [], []]);
  for (let i = 0; i < n; i++) {
    const x = P_[i * 3], y = P_[i * 3 + 1], z = P_[i * 3 + 2];
    if (T[i] || y > H1[1] || x < 0.01) continue;
    const b = bw[i * 2] >= bw[i * 2 + 1] ? bi[i * 2] : bi[i * 2 + 1];
    S.forEach(([k, A_, B_, u, v], j) => {
      if (b !== k && !(j === 2 && b === B.llL) && !(j === 4 && b === B.ftL)) return;
      const t = j > 4 ? (z - A_[2]) / (B_[2] - A_[2]) : (A_[1] - y) / (A_[1] - B_[1]);
      if (t >= u && t <= v) C_[j][0].push(x), C_[j][1].push(z), C_[j][2].push(y);
    });
  }
  const pc = (l, f) => l[clamp(Math.round((l.length - 1) * f), 0, l.length - 1)];
  return S.map(([, A_, B_, u, v], j) => {
    const [X, Z] = C_[j], d = clLG[j];
    if (X.length < 10) return new T3.Vector4(...d);
    const mid = (l) => { l = l.slice().sort((p, q) => p - q); return [(pc(l, 0.04) + pc(l, 0.96)) / 2, (pc(l, 0.96) - pc(l, 0.04)) / 2]; }, [cx, rx] = mid(X), [cz, rz] = mid(Z);
    if (j > 4) { const [cy, ry] = mid(C_[j][2]); return new T3.Vector4(cx, cy, cz, clamp(Math.max(rx, ry, rz * 0.7), 0.03, 0.075)); }
    const y = lerp(A_[1], B_[1], Math.min(1, (u + v) / 2)), r = X.map((x, i) => Math.hypot(x - cx, Z[i] - cz)).sort((p, q) => p - q);
    return new T3.Vector4(clamp(cx, d[0] - 0.03, d[0] + 0.03), y, clamp(cz, d[2] - 0.03, d[2] + 0.03), clamp(pc(r, 0.94), d[3] * 0.85, d[3] * 1.5));
  });
}
const clBN = [0, 0, 0, 1, 1, 2, 2];
const _clo = (ax, ay, az, bx, by, bz, ra, rb, ox, oy, oz, pa, pb) => {
  const hA = ax * ox + ay * oy + az * oz, hB = bx * ox + by * oy + bz * oz, qx = ax - ox * hA, qy = ay - oy * hA, qz = az - oz * hA, dx = bx - ox * hB - qx, dy = by - oy * hB - qy, dz = bz - oz * hB - qz, ha = hA - pa, hb = hB - pb,
    t = clamp(-(qx * dx + qy * dy + qz * dz) / Math.max(dx * dx + dy * dy + dz * dz, 1e-5), 0, 1), q = Math.hypot(qx + dx * t, qy + dy * t, qz + dz * t), r = ra + (rb - ra) * t, e = Math.hypot(qx, qy, qz);
  return Math.max(ha + (hb - ha) * t + (q < r * 0.8 ? Math.sqrt(r * r - q * q) : r * 1.6667 - q * 1.3333), ha + (e < ra * 0.8 ? Math.sqrt(ra * ra - e * e) : ra * 1.6667 - e * 1.3333));
};
// L: fourteen balls (x, y, z, r), the left leg and then the right one. How far along o the point p must go to have all of them below it, with g of room.
// len: how much cloth there is from her hip to p. What of the leg is further from the hip than that sticks out under the hem and does not count
const _clK = new Float64Array(14), clBO = [1, 2, 3, 4, -1, 4, 5];
function clothNeed(L, px, py, pz, ox, oy, oz, g, len) {
  let m = -9;
  for (let k = 0; k < 14; k++) { const a = L[k], b = L[k < 7 ? 0 : 7]; _clK[k] = 3 * Math.max(0, Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) - len - 0.12); }
  for (let k = 0; k < 14; k++) {
    const f = clBO[k % 7], q = k - (k % 7) + f, a = L[k], b = L[q];
    if (f > 0) m = Math.max(m, _clo(a.x - px, a.y - py, a.z - pz, b.x - px, b.y - py, b.z - pz, a.w + g, b.w + g, ox, oy, oz, _clK[k], _clK[q]));
  }
  return m;
}
// the cage: where a point (u round, v down) lies on the net X, and the three directions there: out, round, down. The vertex shader does the same (cage in core.js)
const _cgN = new Float64Array(12), CG = { q: [0, 0, 0], N: [0, 0, 0], T: [0, 0, 0], D: [0, 0, 0] };
const cgI = (u, v) => (clamp(v, 0, clCR - 1) * clCN + ((u + clCN) % clCN)) * 3;
function cgNor(X, u, v, o) {
  const a = cgI(u, Math.max(v + 1, 2)), b = cgI(u, v - 1), c = cgI(u + 1, v), d = cgI(u - 1, v), x = X[a] - X[b], y = X[a + 1] - X[b + 1], z = X[a + 2] - X[b + 2], p = X[c] - X[d], q = X[c + 1] - X[d + 1], r = X[c + 2] - X[d + 2];
  const i = y * r - z * q, j = z * p - x * r, k = x * q - y * p, l = 1 / (Math.hypot(i, j, k) || 1);
  _cgN[o] = i * l; _cgN[o + 1] = j * l; _cgN[o + 2] = k * l;
}
function cageAt(X, u, v) {
  const u0 = Math.floor(u), v0 = Math.floor(v), fu = u - u0, fv = v - v0, w = [(1 - fu) * (1 - fv), fu * (1 - fv), (1 - fu) * fv, fu * fv], a = cgI(u0, v0), b = cgI(u0 + 1, v0), c = cgI(u0, v0 + 1), d = cgI(u0 + 1, v0 + 1), { q, N, T, D } = CG;
  cgNor(X, u0, v0, 0); cgNor(X, u0 + 1, v0, 3); cgNor(X, u0, v0 + 1, 6); cgNor(X, u0 + 1, v0 + 1, 9);
  for (let k = 0; k < 3; k++) {
    q[k] = X[a + k] * w[0] + X[b + k] * w[1] + X[c + k] * w[2] + X[d + k] * w[3];
    N[k] = _cgN[k] * w[0] + _cgN[3 + k] * w[1] + _cgN[6 + k] * w[2] + _cgN[9 + k] * w[3];
    T[k] = (X[b + k] - X[a + k]) * (1 - fv) + (X[d + k] - X[c + k]) * fv;
  }
  let l = 1 / (Math.hypot(...N) || 1);
  for (let k = 0; k < 3; k++) N[k] *= l;
  const e = T[0] * N[0] + T[1] * N[1] + T[2] * N[2];
  for (let k = 0; k < 3; k++) T[k] -= N[k] * e;
  l = 1 / (Math.hypot(...T) || 1);
  for (let k = 0; k < 3; k++) T[k] *= l;
  D[0] = N[1] * T[2] - N[2] * T[1]; D[1] = N[2] * T[0] - N[0] * T[2]; D[2] = N[0] * T[1] - N[1] * T[0];
  return CG;
}
const clTight = 0.012; // a tight skirt may sit this much closer than the balls say. What is deeper in her leg than that comes out
const clLegs = (lg) => [...lg, ...lg.map((v) => new T3.Vector4(-v.x, v.y, v.z, v.w))];
// where every point of cloth sits over the net at rest
function clothSit(a, T, on, AT, R) {
  const g = a.g, P_ = g.attributes.position.array, Q_ = g.attributes.normal.array, n = P_.length / 3, O = new Float32Array(n * 4), S_ = new Float32Array(n * 3), M_ = new Float32Array(n * 3), lg = clothLegs(a, T), L = clLegs(lg), dot = (p, q, i, k) => p[0] * q[i] * k + p[1] * q[i + 1] * k + p[2] * q[i + 2] * k;
  if (on[0]) for (let i = 0; i < T.length; i++) {
    if (T[i] !== 1) continue;
    const j = i * 3, C = cageAt(R, AT[j], AT[j + 1]), d = [P_[j] - C.q[0], P_[j + 1] - C.q[1], P_[j + 2] - C.q[2]], { N, T: U, D } = C;
    let m = g.lay ? g.lay[i] / 1000 : 0.012;
    S_[j] = dot(N, d, 0, 1); S_[j + 1] = dot(U, d, 0, 1); S_[j + 2] = dot(D, d, 0, 1);
    M_[j] = dot(N, Q_, j, 1 / 127); M_[j + 1] = dot(U, Q_, j, 1 / 127); M_[j + 2] = dot(D, Q_, j, 1 / 127);
    m += clamp(S_[j] * 0.5, -0.005, 0.02); // layers stay layers when a leg pushes them
    O[i * 4] = clamp(clothNeed(L, P_[j], P_[j + 1], P_[j + 2], N[0], N[1], N[2], m, lg[0].y - P_[j + 1]), 0, clTight); O[i * 4 + 1] = m; O[i * 4 + 3] = lg[0].y - P_[j + 1]; O[i * 4 + 2] = sst(clamp(AT[j + 1] / 0.6, 0, 1));
  }
  for (const [k, v, w] of [["clo", O, 4], ["cla", S_, 3], ["cln", M_, 3]]) g.setAttribute(k, new T3.BufferAttribute(v, w));
  return lg;
}
// ---------------------------------------------------------------- wide sleeves
// Every point of the bag is hung from the line of her forearm: a point on the line (t, elbow 0, wrist 1), straight down from there (h), to the side of the arm (s), and what is left over along it (e)
const clSV = (bones, x, y, z, o) => {
  const E = bones[B.laL].h, W = bones[B.haL].h, fx = W[0] - E[0], fy = W[1] - E[1], fz = W[2] - E[2], l = Math.hypot(fx, fz), t = clamp(((x - E[0]) * fx + (z - E[2]) * fz) / (l * l), -0.7, 1.35);
  const dx = x - E[0] - fx * t, dz = z - E[2] - fz * t;
  o[0] = t; o[1] = E[1] + fy * t - y; o[2] = (dx * fz - dz * fx) / -l; o[3] = (dx * fx + dz * fz) / l;
  return o;
};
// which points of a piece are a hanging sleeve: only where it is wide, a tight one stays on the arm
function clBag(p, P, bones) {
  const o = [0, 0, 0, 0], R = new Uint8Array(p.n), arm = (b) => b === B.uaL || b === B.laL || b === B.haL ? 1 : b === B.uaR || b === B.laR || b === B.haR ? 2 : 0;
  let mx = 0;
  for (let i = 0; i < p.n; i++) {
    const a = arm(p.b[i * 3 + 2] > 127 ? p.b[i * 3] : p.b[i * 3 + 1]);
    if (!a || P[i * 3 + 1] > 1.2) continue;
    clSV(bones, a === 2 ? -P[i * 3] : P[i * 3], P[i * 3 + 1], P[i * 3 + 2], o);
    if (o[0] < -0.65) continue;
    mx = Math.max(mx, o[1]);
    if (o[1] > 0.055) R[i] = a;
  }
  return mx > 0.15 ? R : null;
}
function clSleeves(a, AT) {
  const g = a.g, V = g.slv;
  if (!V) return 0;
  const P = g.attributes.position.array, N_ = g.attributes.normal.array, O = g.attributes.clo.array, A_ = g.attributes.cla.array, M_ = g.attributes.cln.array, o = [0, 0, 0, 0], E = a.bones[B.laL].h, W = a.bones[B.haL].h, l = Math.hypot(W[0] - E[0], W[2] - E[2]), hx = (W[0] - E[0]) / l, hz = (W[2] - E[2]) / l;
  for (let i = 0; i < V.length; i++) {
    if (!V[i]) continue;
    const k = V[i] === 2 ? -1 : 1, j = i * 3, nx = N_[j] * k / 127, nz = N_[j + 2] / 127;
    clSV(a.bones, P[j] * k, P[j + 1], P[j + 2], o);
    AT[j] = AT[j + 1] = 0; AT[j + 2] = V[i] + 2;
    // on the right arm the side of the arm looks the other way
    A_[j] = o[0]; A_[j + 1] = o[1]; A_[j + 2] = o[2] * k;
    O[i * 4] = sst(clamp((o[1] - 0.055) / 0.06, 0, 1)); O[i * 4 + 1] = o[3]; O[i * 4 + 2] = 0;
    M_[j] = nx * hx + nz * hz; M_[j + 1] = -N_[j + 1] / 127; M_[j + 2] = -(nx * hz - nz * hx) * k;
  }
  return 1;
}
// the swing: a weight on a string of 24 cm under the middle of each forearm
function sleeveTick(r, c, dt, e, pos, sc, first) {
  const m = r.m1, b = c.b, L = 0.24 * sc;
  c.g0.set(c.g1);
  for (let k = 0; k < 2; k++) {
    const o = (k ? B.laR : B.laL) * 16, x = k ? -0.3824 : 0.3824, i = k * 6, px = m[o] * x + m[o + 4] * 1.066 + m[o + 8] * 0.1157 + m[o + 12], py = m[o + 1] * x + m[o + 5] * 1.066 + m[o + 9] * 0.1157 + m[o + 13], pz = m[o + 2] * x + m[o + 6] * 1.066 + m[o + 10] * 0.1157 + m[o + 14];
    const ax = (e[0] * px + e[8] * pz) * sc + pos.x, ay = py * sc + pos.y, az = (e[2] * px + e[10] * pz) * sc + pos.z;
    if (first || Math.hypot(ax - b[i], ay - L - b[i + 1], az - b[i + 2]) > 1.2) { b[i] = ax; b[i + 1] = ay - L; b[i + 2] = az; b[i + 3] = b[i + 4] = b[i + 5] = 0; }
    const n = Math.min(4, Math.ceil(dt * 90)), h = dt / n;
    let dx = 0, dy = -1, dz = 0;
    for (let s = 0; s < n; s++) {
      const d = Math.exp(-5.5 * h), X = b[i], Y = b[i + 1], Z = b[i + 2];
      b[i + 4] -= 16 * h;
      b[i + 3] *= d; b[i + 4] *= d; b[i + 5] *= d;
      dx = X + b[i + 3] * h - ax; dy = Y + b[i + 4] * h - ay; dz = Z + b[i + 5] * h - az;
      // it swings, it never stands up
      const w = Math.hypot(dx, dz), y = Math.min(dy, -w * 1.1 - 0.01), q = L / Math.hypot(dx, y, dz);
      dx *= q; dy = y * q; dz *= q;
      b[i] = ax + dx; b[i + 1] = ay + dy; b[i + 2] = az + dz;
      b[i + 3] = clamp((b[i] - X) / h, -9, 9); b[i + 4] = clamp((b[i + 1] - Y) / h, -9, 9); b[i + 5] = clamp((b[i + 2] - Z) / h, -9, 9);
    }
    dx /= L; dy /= L; dz /= L;
    c.g1[k * 3] = e[0] * dx + e[2] * dz; c.g1[k * 3 + 1] = dy; c.g1[k * 3 + 2] = e[8] * dx + e[10] * dz;
  }
  if (first) c.g0.set(c.g1);
  const U = r.mat.uniforms.uSl.value;
  for (let k = 0; k < 2; k++) U[k].set(c.g1[k * 3], c.g1[k * 3 + 1], c.g1[k * 3 + 2]);
}
// the net at rest, once for each body
function clothNet(a) {
  if (a.cl !== undefined) return a.cl;
  a.cl = null;
  const g = a.g, P_ = g.attributes.position.array, bi = g.attributes.bi.array, bw = g.attributes.bw.array, T = clothTag(a), n = T.length, bn = a.bones, top = [Math.min(1.0, bn[0].h[1] + 0.05), bn[B.neck].h[1] + 0.03], lo = [9, 9], cnt = [0, 0];
  for (let i = 0; i < n; i++) if (T[i]) { cnt[T[i] - 1]++; lo[T[i] - 1] = Math.min(lo[T[i] - 1], P_[i * 3 + 1]); }
  const on = [cnt[0] > 20 && top[0] - lo[0] > 0.13, cnt[1] > 20 && top[1] - lo[1] > 0.14];
  if (!on[0] && !on[1]) return null;
  const AT = new Float32Array(P_.length), rho = new Float32Array(clNN), wt = new Float32Array(clNN), W_ = new Float32Array(clNN * 17), rh = [(top[0] - lo[0]) / (clCR - 1), (top[1] - lo[1]) / (clHR - 1)];
  for (let i = 0; i < n; i++) {
    const k = T[i];
    if (!k || !on[k - 1]) continue;
    const x = P_[i * 3], y = P_[i * 3 + 1], z = P_[i * 3 + 2], nc = k === 1 ? clCN : clHN, nr = k === 1 ? clCR : clHR, zz = z - (k === 1 ? clZ : clHZ), r = Math.hypot(x, zz), v = clamp((top[k - 1] - y) / rh[k - 1], 0, nr - 1.001);
    let u = k === 1 ? ((Math.atan2(x, zz) / 6.283185 + 1) * clCN) % clCN : clamp((Math.atan2(x, -zz) / clHA + 1) * 0.5 * (clHN - 1), 0, clHN - 1.001);
    AT[i * 3] = u; AT[i * 3 + 1] = v; AT[i * 3 + 2] = k;
    const u0 = Math.floor(u), v0 = Math.floor(v), fu = u - u0, fv = v - v0;
    for (const [c, d, w] of [[u0, v0, (1 - fu) * (1 - fv)], [u0 + 1, v0, fu * (1 - fv)], [u0, v0 + 1, (1 - fu) * fv], [u0 + 1, v0 + 1, fu * fv]]) {
      const j = (k === 1 ? 0 : cl0) + d * nc + (c % nc);
      rho[j] += r * w; wt[j] += w; W_[j * 17 + bi[i * 2]] += (bw[i * 2] / 255) * w; W_[j * 17 + bi[i * 2 + 1]] += (bw[i * 2 + 1] / 255) * w;
    }
  }
  g.setAttribute("cl", new T3.BufferAttribute(AT, 3));
  const R = new Float32Array(clNN * 3), O = new Float32Array(clNN * 3), BB = new Uint8Array(clNN * 3), BV = new Float32Array(clNN * 3), live = new Uint8Array(clNN), clr = new Float32Array(clNN), om = new Float32Array(clNN), dl = new Float32Array(clNN), H1 = bn[B.ulL].h, K1 = bn[B.llL].h, F1 = bn[B.ftL].h;
  for (let k = 0; k < 2; k++) {
    if (!on[k]) continue;
    const nc = k ? clHN : clCN, nr = k ? clHR : clCR, o = k ? cl0 : 0;
    for (let v = 0; v < nr; v++) for (let u = 0; u < nc; u++) {
      const j = o + v * nc + u;
      let s = j;
      if (wt[j] > 0.02) live[j] = 1;
      else for (let e = 1; e < nc && s === j; e++) for (const q of [u + e, u - e]) { const c = k ? clamp(q, 0, nc - 1) : (q + nc) % nc; if (wt[o + v * nc + c] > 0.02) { s = o + v * nc + c; break; } }
      const r = wt[s] > 0.02 ? rho[s] / wt[s] : 0.14, an = k ? (u / (clHN - 1) * 2 - 1) * clHA : (u / clCN) * 6.283185, sx = Math.sin(an), cx = k ? -Math.cos(an) : Math.cos(an);
      R[j * 3] = sx * r; R[j * 3 + 1] = top[k] - v * rh[k]; R[j * 3 + 2] = cx * r + (k ? clHZ : clZ); O[j * 3] = sx; O[j * 3 + 2] = cx;
      const L = [...Array(17).keys()].sort((p, q) => W_[s * 17 + q] - W_[s * 17 + p]).slice(0, 3), t = L.reduce((m, b) => m + W_[s * 17 + b], 0);
      L.forEach((b, i) => { BB[j * 3 + i] = b; BV[j * 3 + i] = t ? W_[s * 17 + b] / t : i ? 0 : 1; });
    }
  }
  const LG = clothSit(a, T, on, AT, R), slv = clSleeves(a, AT);
  // how thick each leg is with what she wears on it: big boots push a skirt further out
  const LR = [0.094, 0.068, 0.066, 0.05];
  if (on[0]) {
    const q = [[], [], [], []];
    for (let i = 0; i < n; i++) {
      const x = P_[i * 3], y = P_[i * 3 + 1], z = P_[i * 3 + 2];
      if (T[i] || x < 0.02 || y > H1[1] || y < F1[1]) continue;
      const lo_ = y < K1[1], A_ = lo_ ? K1 : H1, B_ = lo_ ? F1 : K1, t = (A_[1] - y) / (A_[1] - B_[1]), b = bw[i * 2] >= bw[i * 2 + 1] ? bi[i * 2] : bi[i * 2 + 1];
      if (b === B.ulL || b === B.llL) q[(lo_ ? 2 : 0) + (t > 0.5 ? 1 : 0)].push(Math.hypot(x - lerp(A_[0], B_[0], t), z - lerp(A_[2], B_[2], t)));
    }
    q.forEach((l, i) => { if (l.length > 8) LR[i] = clamp(l.sort((x, y) => x - y)[(l.length * 0.92) | 0] + 0.008, LR[i], LR[i] * 1.5); });
  }
  // how much room there is between the cloth and the nearest leg, and from that how freely it moves: a tight skirt hardly does
  if (on[0]) for (let v = 0; v < clCR; v++) {
    let m = 0, c = 0;
    for (let u = 0; u < clCN; u++) {
      const j = v * clCN + u, x = Math.abs(R[j * 3]), y = R[j * 3 + 1], z = R[j * 3 + 2], A_ = y > K1[1] ? H1 : K1, B_ = y > K1[1] ? K1 : F1, t = clamp((A_[1] - y) / (A_[1] - B_[1]), 0, 1);
      dl[j] = Math.hypot(x - lerp(A_[0], B_[0], t), z - lerp(A_[2], B_[2], t)) - 0.006;
      clr[j] = Math.max(0, dl[j] - (y > K1[1] ? lerp(LR[0], LR[1], t) : lerp(LR[2], LR[3], t)) + 0.006 - 0.006);
      if (live[j]) (m += clr[j]), c++;
    }
    const f = clamp((m / (c || 1) - 0.004) / 0.05, 0.05, 1) * (v / (clCR - 1));
    for (let u = 0; u < clCN; u++) om[v * clCN + u] = lerp(32, 10, Math.pow(f, 0.6));
  }
  if (on[1]) for (let v = 0; v < clHR; v++) for (let u = 0; u < clHN; u++) om[cl0 + v * clHN + u] = lerp(26, 6.2, v / (clHR - 1));
  const e = new Float32Array(cl0), LL = clLegs(LG);
  for (let j = 0; j < cl0; j++) e[j] = clamp(clothNeed(LL, R[j * 3], R[j * 3 + 1], R[j * 3 + 2], O[j * 3], 0, O[j * 3 + 2], 0.012, LG[0].y - R[j * 3 + 1]), 0, clTight);
  return (a.cl = { LG, e, slv, on, rh, R, O, BB, BV, live, clr, dl, om, len: [top[0] - lo[0], top[1] - lo[1]] });
}
function clothOn(r) {
  const a = A[r.k];
  let N = null;
  try { N = a.g.attributes.bi && clothNet(a); } catch (e) { console.log("cloth", e.message); }
  if (!N) return;
  r.mat.defines.CLOTH = 1;
  r.mat.uniforms.uC = { value: Array.from({ length: clNN }, () => V3()) };
  r.mat.uniforms.uSl = { value: [V3(0, -1, 0), V3(0, -1, 0)] };
  r.mat.uniforms.uLg = { value: N.LG };
  r.mat.uniforms.uCh = { value: new T3.Vector2(N.rh[0] || 1, N.rh[1] || 1) };
  r.cl = { N, X: new Float32Array(clNN * 3), V: new Float32Array(clNN * 3), G: new Float32Array(clNN * 3), G0: new Float32Array(clNN * 3), O: new Float32Array(clNN * 3), D: new Float32Array(clNN * 3), u0: new Float32Array(clNN * 3), u1: new Float32Array(clNN * 3), S: new Float32Array(clCN * 6), b: new Float32Array(12), g0: new Float32Array(6), g1: new Float32Array(6), ok: 0, x: 0, y: 0, z: 0 };
}
// what is shown between two steps is a blend, like the skeleton
function clothMix(r, a) {
  const c = r.cl, U = r.mat.uniforms.uC.value;
  if (c.N.slv) for (let k = 0; k < 2; k++) { const S_ = r.mat.uniforms.uSl.value[k], o = k * 3; S_.set(c.g0[o] + (c.g1[o] - c.g0[o]) * a, c.g0[o + 1] + (c.g1[o + 1] - c.g0[o + 1]) * a, c.g0[o + 2] + (c.g1[o + 2] - c.g0[o + 2]) * a); }
  for (let i = 0, j = 0; i < clNN; i++, j += 3) U[i].set(c.u0[j] + (c.u1[j] - c.u0[j]) * a, c.u0[j + 1] + (c.u1[j + 1] - c.u0[j + 1]) * a, c.u0[j + 2] + (c.u1[j + 2] - c.u0[j + 2]) * a);
}
// ---------------------------------------------------------------- how a skirt hangs
// It does not follow one leg or the other: seen from her hips, every column of the net goes the way of the leg that is furthest out on its side (in front the one in front, behind the one behind),
// or straight down when no leg is there. Below the knee the same again with the shins
const _clF = new Float64Array(8), _clH = new Float64Array(8), _clD = new Float64Array(18), _clE = new Float64Array(12), clB = 6;
function clTurn(E, o, x, y, z, i, X) {
  // turns x,y,z the way that takes "down" to the direction in E[o..]
  const a = -E[o + 2], b = E[o], c = Math.max(-0.8, -E[o + 1]), k = (a * x + b * z) / (1 + c);
  X[i] = x * c - b * y + a * k; X[i + 1] = y * c + b * x - a * z; X[i + 2] = z * c + a * y + b * k;
}
function clothHang(r, N, G, O, D, S_, dt) {
  const m = r.m1, D_ = _clD, E = _clE, h = r.h, H1 = h[B.ulL], K1 = h[B.llL], y0 = H1.y + 0.03, l1 = H1.y - K1.y, l2 = K1.y - h[B.ftL].y;
  // the way each leg goes, seen from her hips: thigh, thigh, shin, shin. Cloth does not stand up by itself, however high she kicks
  [B.ulL, B.ulR, B.llL, B.llR].forEach((b, i) => {
    const x = -m[b * 16 + 4], y = -m[b * 16 + 5], z = -m[b * 16 + 6];
    for (let k = 0; k < 3; k++) D_[i * 3 + k] = m[k * 4] * x + m[k * 4 + 1] * y + m[k * 4 + 2] * z;
    D_[i * 3 + 1] = Math.min(D_[i * 3 + 1], i < 2 ? 0.25 : -0.12);
    const l = 1 / Math.hypot(D_[i * 3], D_[i * 3 + 1], D_[i * 3 + 2]);
    for (let k = 0; k < 3; k++) D_[i * 3 + k] *= l;
    // and where its knee and its foot are, for who is in front
    const f = (b + 1) * 16, h_ = h[b + 1], px = m[f] * h_.x + m[f + 4] * h_.y + m[f + 8] * h_.z + m[f + 12] - m[12], py = m[f + 1] * h_.x + m[f + 5] * h_.y + m[f + 9] * h_.z + m[f + 13] - m[13], pz = m[f + 2] * h_.x + m[f + 6] * h_.y + m[f + 10] * h_.z + m[f + 14] - m[14];
    _clF[i * 2] = m[0] * px + m[1] * py + m[2] * pz; _clF[i * 2 + 1] = m[8] * px + m[9] * py + m[10] * pz;
    // a heel that is kicked up to her behind carries the cloth by itself: the way to it, and how much it counts
    if (i > 1) { const o = (i - 2) * 4, X = _clF[i * 2], Y = Math.min(m[4] * px + m[5] * py + m[6] * pz - H1.y, 0.06), Z = _clF[i * 2 + 1] - H1.z, q = 1 / (Math.hypot(X, Y, Z) || 1); _clH[o] = X * q * 0.8; _clH[o + 1] = Y * q; _clH[o + 2] = Z * q; _clH[o + 3] = sst(clamp((Y + l1 * 1.05) / 0.2, 0, 1)); }
  });
  for (let k = 0; k < 3; k++) D_[12 + k] = 0.2 * (D_[k] + D_[3 + k]) - (k === 1 ? 0.6 : 0);
  for (let u = 0; u < clCN; u++) {
    const ox = N.O[u * 3], oz = N.O[u * 3 + 2];
    let ax = 0, az = H1.z; // where the column has come to, over the middle of her
    for (let s = 0; s < 2; s++) {
      const i = s * 6, e = s * 3, q = s * 4, ll = 1 / (s ? l2 : l1), hx = s ? E[0] * 0.35 : D_[12], hy = s ? E[1] * 0.35 - 0.65 : D_[13], hz = s ? E[2] * 0.35 : D_[14], hl = 1 / (Math.hypot(hx, hy, hz) || 1),
        a = Math.exp(clB * ((_clF[q] - ax) * ox + (_clF[q + 1] - az) * oz) * ll), b = Math.exp(clB * ((_clF[q + 2] - ax) * ox + (_clF[q + 3] - az) * oz) * ll), c = Math.exp(clB * ((hx * ox + hz * oz) * hl + (s ? 0.12 : 0.04)));
      let x = a * D_[i] + b * D_[i + 3] + c * hx * hl, y = a * D_[i + 1] + b * D_[i + 4] + c * hy * hl, z = a * D_[i + 2] + b * D_[i + 5] + c * hz * hl;
      if (!s) for (let k = 0; k < 8; k += 4) if (_clH[k + 3]) { const w = _clH[k + 3] * Math.exp(clB * (_clF[4 + k / 2] * ox + (_clF[5 + k / 2] - H1.z) * oz) * ll); x += w * _clH[k]; y += w * _clH[k + 1]; z += w * _clH[k + 2]; }
      const l = 1 / (Math.hypot(x, y, z) || 1);
      E[e] = x * l; E[e + 1] = y * l; E[e + 2] = z * l;
      // a leg throws it out at once, the air lets it down slowly: between two steps it stays up instead of flapping
      if (S_) {
        const j = u * 6 + e, out = (E[e] - S_[j]) * ox + (E[e + 2] - S_[j + 2]) * oz, k = 1 - Math.exp(-dt * (out > 0 ? clRG.r : 8));
        for (let d = 0; d < 3; d++) S_[j + d] += (E[e + d] - S_[j + d]) * (S_[j] || S_[j + 1] || S_[j + 2] ? k : 1);
        const q = 1 / (Math.hypot(S_[j], S_[j + 1], S_[j + 2]) || 1);
        for (let d = 0; d < 3; d++) E[e + d] = S_[j + d] *= q;
      }
      ax += E[0] * l1; az += E[2] * l1;
    }
    for (let v = 1; v < clCR; v++) {
      const i = (v * clCN + u) * 3, x = N.R[i], y = N.R[i + 1], z = N.R[i + 2], w = sst(clamp((y0 - y) / 0.12, 0, 1)), px = clamp(x / 0.1, -1, 1) * H1.x, P_ = _clP, k = sst(clamp((K1.y + 0.06 - y) / 0.12, 0, 1));
      if (!w) continue;
      // over a raised thigh it lies on the thigh, not as far out as her belly was
      const f = 1 - 0.42 * clamp(E[0] * ox + E[2] * oz, 0, 1) * clamp((y - K1.y) / l1 + 0.3, 0, 1);
      clTurn(E, 0, (x - px) * f, Math.max(y, K1.y) - H1.y, (z - H1.z) * f, 0, P_);
      if (y < K1.y) { clTurn(E, 3, 0, y - K1.y, 0, 3, P_); P_[0] += P_[3]; P_[1] += P_[4]; P_[2] += P_[5]; }
      P_[0] += px; P_[1] += H1.y; P_[2] += H1.z;
      clTurn(E, 0, ox, 0, oz, 3, P_); clTurn(E, 3, ox, 0, oz, 6, P_);
      for (let d = 0; d < 3; d++) { P_[3 + d] += (P_[6 + d] - P_[3 + d]) * k; P_[9 + d] = E[d] + (E[3 + d] - E[d]) * k; }
      for (let d = 0; d < 3; d++) {
        G[i + d] += (m[d] * P_[0] + m[d + 4] * P_[1] + m[d + 8] * P_[2] + m[d + 12] - G[i + d]) * w;
        O[i + d] += (m[d] * P_[3] + m[d + 4] * P_[4] + m[d + 8] * P_[5] - O[i + d]) * w;
        D[i + d] += (m[d] * P_[9] + m[d + 4] * P_[10] + m[d + 8] * P_[11] - D[i + d]) * w;
      }
    }
  }
  clothRing(r, N, G);
}
// a hem is as long as it was cut. Where her legs pull it wide in front and behind it comes in at the sides and hangs lower, it does not turn into a balloon
// (when she moves the air folds it together: b is how long the hem is then)
const clRG = { a: 1.12, b: 0.9, n: 6, w: 0.75, g: 0.045, t: 0.8, r: 160 };
function clothRing(r, N, G) {
  const R = N.R, m = r.m1, tp = (b) => m[4] * m[b * 16 + 4] + m[5] * m[b * 16 + 5] + m[6] * m[b * 16 + 6], // 1 a leg that hangs, 0 a level one
    tk = sst(clamp((0.35 - Math.max(tp(B.ulL), tp(B.ulR))) / 0.5, 0, 1)),
    A_ = (clRG.a + (clRG.b - clRG.a) * (r.cl.mv || 0)) * (1 - 0.42 * tk); // both knees up (a tucked flip): it closes round her legs, her arms are outside of it
  for (let v = 1; v < clCR; v++) {
    const o = v * clCN;
    for (let z = 0; z < clRG.n; z++) for (let u = 0; u < clCN; u++) {
      const j = o + ((z & 1 ? clCN - 1 - u : u) % clCN), k = o + ((j - o + 1) % clCN);
      if (!N.live[j] || !N.live[k]) continue;
      const a = j * 3, b = k * 3, d0 = Math.hypot(R[a] - R[b], R[a + 1] - R[b + 1], R[a + 2] - R[b + 2]) * A_, x = G[a] - G[b], y = G[a + 1] - G[b + 1], q = G[a + 2] - G[b + 2], d = Math.hypot(x, y, q);
      if (d <= d0) continue;
      const f = ((1 - d0 / d) * 0.5) * clRG.w;
      G[a] -= x * f; G[a + 1] -= y * f; G[a + 2] -= q * f; G[b] += x * f; G[b + 1] += y * f; G[b + 2] += q * f;
    }
    // and every fold keeps its length, down from the one above
    for (let u = 0; u < clCN; u++) {
      const i = (o + u) * 3, p = i - clCN * 3, L = Math.hypot(R[i] - R[p], R[i + 1] - R[p + 1], R[i + 2] - R[p + 2]);
      let x = G[i] - G[p], y = G[i + 1] - G[p + 1], z = G[i + 2] - G[p + 2], d = Math.hypot(x, y, z) || 1e-6;
      if (d < L) { const g = L - d; x -= m[4] * g; y -= m[5] * g; z -= m[6] * g; d = Math.hypot(x, y, z) || 1e-6; }
      if (d > L * 1.02) { const f = (L * 1.02) / d; x *= f; y *= f; z *= f; }
      G[i] = G[p] + x; G[i + 1] = G[p + 1] + y; G[i + 2] = G[p + 2] + z;
    }
  }
}
const _clP = new Float64Array(12), _clL = Array.from({ length: 14 }, () => new T3.Vector4());
const _clq = new T3.Matrix4(), _clS = new Float32Array(clCN * 3);
function clothTick(r, dt, pos, q) {
  const c = r.cl;
  if (!c || !CLOTH_.on || !(dt > 0)) return;
  const N = c.N, { X, V, G, G0, O, D } = c, m1 = r.m1, sc = r.root.scale.x, e = _clq.makeRotationFromQuaternion(q).elements, first = !c.ok;
  const a0 = N.on[0] ? 0 : cl0, a1 = N.on[1] ? clNN : cl0;
  // where the skeleton puts every point now, which way is out, and which way was down when she was drawn standing
  G0.set(G);
  for (let j = a0; j < a1; j++) {
    const i = j * 3, x = N.R[i], y = N.R[i + 1], z = N.R[i + 2], ox = N.O[i], oz = N.O[i + 2];
    let px = 0, py = 0, pz = 0, nx = 0, ny = 0, nz = 0;
    for (let k = 0; k < 3; k++) {
      const w = N.BV[i + k];
      if (!w) continue;
      const o = N.BB[i + k] * 16;
      px += w * (m1[o] * x + m1[o + 4] * y + m1[o + 8] * z + m1[o + 12]); py += w * (m1[o + 1] * x + m1[o + 5] * y + m1[o + 9] * z + m1[o + 13]); pz += w * (m1[o + 2] * x + m1[o + 6] * y + m1[o + 10] * z + m1[o + 14]);
      nx += w * (m1[o] * ox + m1[o + 8] * oz); ny += w * (m1[o + 1] * ox + m1[o + 9] * oz); nz += w * (m1[o + 2] * ox + m1[o + 10] * oz);
    }
    const o = (j < cl0 ? B.root : j < cl0 + clHN * 2 ? B.head : B.chest) * 16;
    G[i] = px; G[i + 1] = py; G[i + 2] = pz; O[i] = nx; O[i + 1] = ny; O[i + 2] = nz; D[i] = -m1[o + 4]; D[i + 1] = -m1[o + 5]; D[i + 2] = -m1[o + 6];
  }
  {
    const v = Math.hypot(pos.x - c.x, pos.y - c.y, pos.z - c.z) / dt, w = v < 60 ? sst(clamp((v - 1.5) / 5, 0, 1)) : 0;
    c.mv = (c.mv || 0) + (w - (c.mv || 0)) * (1 - Math.exp(-dt * 7));
  }
  if (!a0) clothHang(r, N, G, O, D, c.S, dt);
  for (let j = a0; j < a1; j++) {
    const i = j * 3, px = G[i], py = G[i + 1], pz = G[i + 2], nx = O[i], ny = O[i + 1], nz = O[i + 2], dx = D[i], dy = D[i + 1], dz = D[i + 2], l = 1 / (Math.hypot(nx, ny, nz) || 1);
    G[i] = (e[0] * px + e[4] * py + e[8] * pz) * sc + pos.x; G[i + 1] = (e[1] * px + e[5] * py + e[9] * pz) * sc + pos.y; G[i + 2] = (e[2] * px + e[6] * py + e[10] * pz) * sc + pos.z;
    O[i] = (e[0] * nx + e[4] * ny + e[8] * nz) * l; O[i + 1] = (e[1] * nx + e[5] * ny + e[9] * nz) * l; O[i + 2] = (e[2] * nx + e[6] * ny + e[10] * nz) * l;
    D[i] = e[0] * dx + e[4] * dy + e[8] * dz; D[i + 1] = e[1] * dx + e[5] * dy + e[9] * dz; D[i + 2] = e[2] * dx + e[6] * dy + e[10] * dz;
  }
  if (N.slv) sleeveTick(r, c, dt, e, pos, sc, first);
  const jx = pos.x - c.x, jy = pos.y - c.y, jz = pos.z - c.z;
  c.x = pos.x; c.y = pos.y; c.z = pos.z;
  if (first || jx !== jx) { X.set(G); V.fill(0); G0.set(G); c.ok = 1; }
  else if (jx * jx + jy * jy + jz * jz > 1.4) { for (let i = 0; i < X.length; i += 3) { X[i] += jx; X[i + 1] += jy; X[i + 2] += jz; G0[i] += jx; G0[i + 1] += jy; G0[i + 2] += jz; } }
  // her legs in the world: fourteen balls
  if (a0 === 0) for (let k = 0; k < 14; k++) {
    const q_ = N.LG[k % 7], x = k < 7 ? q_.x : -q_.x, o = ((k < 7 ? B.ulL : B.ulR) + clBN[k % 7]) * 16, px = m1[o] * x + m1[o + 4] * q_.y + m1[o + 8] * q_.z + m1[o + 12], py = m1[o + 1] * x + m1[o + 5] * q_.y + m1[o + 9] * q_.z + m1[o + 13], pz = m1[o + 2] * x + m1[o + 6] * q_.y + m1[o + 10] * q_.z + m1[o + 14];
    _clL[k].set((e[0] * px + e[4] * py + e[8] * pz) * sc + pos.x, (e[1] * px + e[5] * py + e[9] * pz) * sc + pos.y, (e[2] * px + e[6] * py + e[10] * pz) * sc + pos.z, q_.w * sc);
  }
  const n = clamp(Math.ceil(dt * 120 - 0.01), 1, 5), h = Math.min(dt, 0.05) / n, fl = pos.y + 0.012, t_ = CLOTH_.now() * 1.3, ih = 1 / dt;
  for (let s = 1; s <= n; s++) {
    const f = s / n;
    for (let k = 0; k < 2; k++) {
      if (!N.on[k]) continue;
      const nc = k ? clHN : clCN, nr = k ? clHR : clCR, o = k ? cl0 : 0, L = N.rh[k] * sc, air = k ? 2.4 : 2.3, body = k ? 11 : 4.5; // hair goes with her instead of flying after her
      for (let u = 0; u < nc; u++) { const i = (o + u) * 3; for (let d = 0; d < 3; d++) X[i + d] = G0[i + d] + (G[i + d] - G0[i + d]) * f; }
      for (let v = 1; v < nr; v++) for (let u = 0; u < nc; u++) {
        const j = o + v * nc + u, i = j * 3, gx = G0[i] + (G[i] - G0[i]) * f, gy = G0[i + 1] + (G[i + 1] - G0[i + 1]) * f, gz = G0[i + 2] + (G[i + 2] - G0[i + 2]) * f;
        if (!N.live[j]) { X[i] = gx; X[i + 1] = gy; X[i + 2] = gz; continue; }
        const w = N.om[j] * (k ? 1.3 : 1), kk = w * w, fr = v / (nr - 1), wx = Math.sin(t_ + pos.x + u * 0.7) * 0.9 * fr, wz = Math.cos(t_ * 0.8 + u * 0.9) * 0.7 * fr;
        const ox = X[i], oy = X[i + 1], oz = X[i + 2];
        // spring to the pose, the weight that is new since she was upright, drag of the air, and a little of her own speed
        V[i] += (kk * (gx - ox) - 9.8 * D[i] + wx) * h; V[i + 1] += (kk * (gy - oy) - 9.8 - 9.8 * D[i + 1]) * h; V[i + 2] += (kk * (gz - oz) - 9.8 * D[i + 2] + wz) * h;
        const da = Math.exp(-air * h), db = 1 - Math.exp(-(body + w * 0.25) * h);
        V[i] *= da; V[i + 1] *= da; V[i + 2] *= da;
        V[i] += ((G[i] - G0[i]) * ih - V[i]) * db; V[i + 1] += ((G[i + 1] - G0[i + 1]) * ih - V[i + 1]) * db; V[i + 2] += ((G[i + 2] - G0[i + 2]) * ih - V[i + 2]) * db;
        let x = ox + V[i] * h, y = oy + V[i + 1] * h, z = oz + V[i + 2] * h;
        // no longer than it was cut
        const p = i - nc * 3;
        let dx = x - X[p], dy = y - X[p + 1], dz = z - X[p + 2], l = Math.hypot(dx, dy, dz) || 1e-6;
        const gl = Math.hypot(gx - (G0[p] + (G[p] - G0[p]) * f), gy - (G0[p + 1] + (G[p + 1] - G0[p + 1]) * f), gz - (G0[p + 2] + (G[p + 2] - G0[p + 2]) * f)), mx = Math.max(L, gl) * 1.03, mn = Math.min(L, gl) * 0.72;
        if (l > mx || l < mn) { const q_ = (l > mx ? mx : mn) / l; x = X[p] + dx * q_; y = X[p + 1] + dy * q_; z = X[p + 2] + dz * q_; }
        if (!k) {
          // it does not balloon, and no fold turns back up
          const io = (x - gx) * O[i] + (y - gy) * O[i + 1] + (z - gz) * O[i + 2] - 0.018 * v * sc;
          if (io > 0) { x -= O[i] * io; y -= O[i + 1] * io; z -= O[i + 2] * io; }
          const dn = 0.4 * gl - ((x - X[p]) * D[i] + (y - X[p + 1]) * D[i + 1] + (z - X[p + 2]) * D[i + 2]);
          if (dn > 0) { x += D[i] * dn; y += D[i + 1] * dn; z += D[i + 2] * dn; }
        }
        if (k) {
          // it stays outside of her: never further in than the room it had
          const io = (x - gx) * O[i] + (y - gy) * O[i + 1] + (z - gz) * O[i + 2];
          if (io < -0.004) { const q_ = -0.004 - io; x += O[i] * q_; y += O[i + 1] * q_; z += O[i + 2] * q_; }
        } else if (s === n) {
          // over her legs, and what that takes in length comes up from the hem
          const q_ = Math.min(0.4, clothNeed(_clL, x, y, z, O[i], O[i + 1], O[i + 2], 0.012 + clRG.g * c.mv, (N.LG[0].y - N.R[i + 1]) * sc) - N.e[j] * (1 - clRG.t * c.mv));
          if (q_ > 0) {
            x += O[i] * q_; y += O[i + 1] * q_; z += O[i + 2] * q_;
            dx = x - X[p]; dy = y - X[p + 1]; dz = z - X[p + 2]; l = Math.hypot(dx, dy, dz) || 1e-6;
            if (l > mx) { const g_ = mx / l; x = X[p] + dx * g_; y = X[p + 1] + dy * g_; z = X[p + 2] + dz * g_; }
          }
        }
        if (y < fl) y = Math.max(y, Math.min(fl, gy));
        // and never far from where it belongs
        dx = x - gx; dy = y - gy; dz = z - gz; l = Math.hypot(dx, dy, dz);
        const far = (k ? 0.6 : 0.36) * v * L;
        if (l > far) { const q_ = far / l; x = gx + dx * q_; y = gy + dy * q_; z = gz + dz * q_; }
        const vv = 1 / h, vm = 30;
        V[i] = clamp((x - ox) * vv, -vm, vm); V[i + 1] = clamp((y - oy) * vv, -vm, vm); V[i + 2] = clamp((z - oz) * vv, -vm, vm);
        X[i] = x; X[i + 1] = y; X[i + 2] = z;
      }
      // neighbours hold each other: they share what they are off by, and their speed. Only ever takes energy out
      for (let v = 1; v < nr; v++) for (let u = 0; u < nc; u++) {
        const j = o + v * nc + u, w = u ? j - 1 : k ? -1 : j + nc - 1;
        if (w < 0 || !N.live[j] || !N.live[w]) continue;
        for (let d = 0; d < 3; d++) {
          const i = j * 3 + d, m = w * 3 + d, r_ = (X[i] - (G0[i] + (G[i] - G0[i]) * f) - X[m] + (G0[m] + (G[m] - G0[m]) * f)) * (k ? 0.05 : 0.2), q_ = (V[i] - V[m]) * (k ? 0.04 : 0.16);
          X[i] -= r_; X[m] += r_; V[i] -= q_; V[m] += q_;
        }
      }
    }
  }
  const U = r.mat.uniforms.uC.value, is = 1 / sc;
  c.u0.set(c.u1);
  for (let j = a0; j < a1; j++) {
    const i = j * 3, x = (X[i] - G[i]) * is, y = (X[i + 1] - G[i + 1]) * is, z = (X[i + 2] - G[i + 2]) * is;
    let a = e[0] * x + e[1] * y + e[2] * z, b = e[4] * x + e[5] * y + e[6] * z, d = e[8] * x + e[9] * y + e[10] * z;
    if (!(a * a + b * b + d * d < 9)) { a = b = d = 0; X[i] = G[i]; X[i + 1] = G[i + 1]; X[i + 2] = G[i + 2]; V[i] = V[i + 1] = V[i + 2] = 0; }
    c.u1[i] = a; c.u1[i + 1] = b; c.u1[i + 2] = d;
  }
  // a fold is round, not a flap: every point of a skirt leans a little on the two beside it. What was pushed outwards by a leg stays out
  if (a0 === 0) for (let v = 1; v < clCR; v++) {
    const o = v * clCN;
    for (let u = 0; u < clCN; u++) {
      const i = (o + u) * 3, l = (o + ((u + clCN - 1) % clCN)) * 3, q = (o + ((u + 1) % clCN)) * 3;
      for (let d = 0; d < 3; d++) _clS[u * 3 + d] = c.u1[i + d] * 0.4 + (c.u1[l + d] + c.u1[q + d]) * 0.3;
    }
    for (let u = 0; u < clCN; u++) {
      const i = (o + u) * 3, wx = O[i], wy = O[i + 1], wz = O[i + 2], ox = e[0] * wx + e[1] * wy + e[2] * wz, oy = e[4] * wx + e[5] * wy + e[6] * wz, oz = e[8] * wx + e[9] * wy + e[10] * wz, was = c.u1[i] * ox + c.u1[i + 1] * oy + c.u1[i + 2] * oz, now = _clS[u * 3] * ox + _clS[u * 3 + 1] * oy + _clS[u * 3 + 2] * oz, g = Math.max(0, was - now) * (0.85 + 0.15 * c.mv);
      if (!N.live[o + u]) continue;
      c.u1[i] = _clS[u * 3] + ox * g; c.u1[i + 1] = _clS[u * 3 + 1] + oy * g; c.u1[i + 2] = _clS[u * 3 + 2] + oz * g;
    }
  }
  // cloth is given as places, hair as what it is off by
  if (a0 === 0) for (let j = 0; j < cl0; j++) {
    const i = j * 3, x = (G[i] - pos.x) * is, y = (G[i + 1] - pos.y) * is, z = (G[i + 2] - pos.z) * is;
    c.u1[i] += e[0] * x + e[1] * y + e[2] * z; c.u1[i + 1] += e[4] * x + e[5] * y + e[6] * z; c.u1[i + 2] += e[8] * x + e[9] * y + e[10] * z;
  }
  for (let j = a0; j < a1; j++) U[j].set(c.u1[j * 3], c.u1[j * 3 + 1], c.u1[j * 3 + 2]);
  if (first) c.u0.set(c.u1);
}
