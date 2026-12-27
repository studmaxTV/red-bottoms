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
// the net at rest, once for each body
function clothNet(a) {
  if (a.cl !== undefined) return a.cl;
  a.cl = null;
  const g = a.g, P_ = g.attributes.position.array, bi = g.attributes.bi.array, bw = g.attributes.bw.array, T = clothTag(a), n = T.length, bn = a.bones, top = [Math.min(1.0, bn[0].h[1] + 0.05), bn[B.neck].h[1] + 0.03], lo = [9, 9], cnt = [0, 0];
  for (let i = 0; i < n; i++) if (T[i]) { cnt[T[i] - 1]++; lo[T[i] - 1] = Math.min(lo[T[i] - 1], P_[i * 3 + 1]); }
  const on = [cnt[0] > 20 && top[0] - lo[0] > 0.13, cnt[1] > 20 && top[1] - lo[1] > 0.14];
  if (!on[0] && !on[1]) return null;
  const AT = new Float32Array(n * 3), rho = new Float32Array(clNN), wt = new Float32Array(clNN), W_ = new Float32Array(clNN * 17), rh = [(top[0] - lo[0]) / (clCR - 1), (top[1] - lo[1]) / (clHR - 1)];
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
    for (let u = 0; u < clCN; u++) om[v * clCN + u] = lerp(30, 7.5, Math.pow(f, 0.6));
  }
  if (on[1]) for (let v = 0; v < clHR; v++) for (let u = 0; u < clHN; u++) om[cl0 + v * clHN + u] = lerp(26, 6.2, v / (clHR - 1));
  return (a.cl = { LR, on, rh, R, O, BB, BV, live, clr, dl, om, len: [top[0] - lo[0], top[1] - lo[1]] });
}
function clothOn(r) {
  const a = A[r.k];
  let N = null;
  try { N = a.g.attributes.bi && clothNet(a); } catch (e) { console.log("cloth", e.message); }
  if (!N) return;
  r.mat.defines.CLOTH = 1;
  r.mat.uniforms.uC = { value: Array.from({ length: clNN }, () => V3()) };
  r.mat.uniforms.uCh = { value: new T3.Vector2(N.rh[0] || 1, N.rh[1] || 1) };
  r.cl = { N, X: new Float32Array(clNN * 3), V: new Float32Array(clNN * 3), G: new Float32Array(clNN * 3), G0: new Float32Array(clNN * 3), O: new Float32Array(clNN * 3), D: new Float32Array(clNN * 3), u0: new Float32Array(clNN * 3), u1: new Float32Array(clNN * 3), ok: 0, x: 0, y: 0, z: 0, C: new Float32Array(32) };
}
// what is shown between two steps is a blend, like the skeleton
function clothMix(r, a) {
  const c = r.cl, U = r.mat.uniforms.uC.value;
  for (let i = 0, j = 0; i < clNN; i++, j += 3) U[i].set(c.u0[j] + (c.u1[j] - c.u0[j]) * a, c.u0[j + 1] + (c.u1[j + 1] - c.u0[j + 1]) * a, c.u0[j + 2] + (c.u1[j + 2] - c.u0[j + 2]) * a);
}
const _clq = new T3.Matrix4(), _clS = new Float32Array(clCN * 3);
function clothTick(r, dt, pos, q) {
  const c = r.cl;
  if (!c || !CLOTH_.on || !(dt > 0)) return;
  const N = c.N, { X, V, G, G0, O, D, C } = c, m1 = r.m1, sc = r.root.scale.x, e = _clq.makeRotationFromQuaternion(q).elements, first = !c.ok;
  const a0 = N.on[0] ? 0 : cl0, a1 = N.on[1] ? clNN : cl0;
  // where the skeleton puts every point now, which way is out, and which way was down when she was drawn standing
  G0.set(G);
  for (let j = a0; j < a1; j++) {
    const i = j * 3, x = N.R[i], y = N.R[i + 1], z = N.R[i + 2], ox = N.O[i], oz = N.O[i + 2];
    let px = 0, py = 0, pz = 0, nx = 0, ny = 0, nz = 0, dx = 0, dy = 0, dz = 0;
    for (let k = 0; k < 3; k++) {
      const w = N.BV[i + k];
      if (!w) continue;
      const o = N.BB[i + k] * 16;
      px += w * (m1[o] * x + m1[o + 4] * y + m1[o + 8] * z + m1[o + 12]); py += w * (m1[o + 1] * x + m1[o + 5] * y + m1[o + 9] * z + m1[o + 13]); pz += w * (m1[o + 2] * x + m1[o + 6] * y + m1[o + 10] * z + m1[o + 14]);
      nx += w * (m1[o] * ox + m1[o + 8] * oz); ny += w * (m1[o + 1] * ox + m1[o + 9] * oz); nz += w * (m1[o + 2] * ox + m1[o + 10] * oz);
    }
    const o = (j < cl0 ? B.root : j < cl0 + clHN * 2 ? B.head : B.chest) * 16;
    dx = -m1[o + 4]; dy = -m1[o + 5]; dz = -m1[o + 6];
    G[i] = (e[0] * px + e[4] * py + e[8] * pz) * sc + pos.x; G[i + 1] = (e[1] * px + e[5] * py + e[9] * pz) * sc + pos.y; G[i + 2] = (e[2] * px + e[6] * py + e[10] * pz) * sc + pos.z;
    const l = 1 / (Math.hypot(nx, ny, nz) || 1);
    O[i] = (e[0] * nx + e[4] * ny + e[8] * nz) * l; O[i + 1] = (e[1] * nx + e[5] * ny + e[9] * nz) * l; O[i + 2] = (e[2] * nx + e[6] * ny + e[10] * nz) * l;
    D[i] = e[0] * dx + e[4] * dy + e[8] * dz; D[i + 1] = e[1] * dx + e[5] * dy + e[9] * dz; D[i + 2] = e[2] * dx + e[6] * dy + e[10] * dz;
  }
  const jx = pos.x - c.x, jy = pos.y - c.y, jz = pos.z - c.z;
  c.x = pos.x; c.y = pos.y; c.z = pos.z;
  if (first || jx !== jx) { X.set(G); V.fill(0); G0.set(G); c.ok = 1; }
  else if (jx * jx + jy * jy + jz * jz > 1.4) { for (let i = 0; i < X.length; i += 3) { X[i] += jx; X[i + 1] += jy; X[i + 2] += jz; G0[i] += jx; G0[i + 1] += jy; G0[i + 2] += jz; } }
  // her legs, as four capsules: end, end, radius, radius
  if (a0 === 0) for (let k = 0; k < 4; k++) {
    const b = k < 2 ? B.ulL + k : B.ulR + k - 2, p = r.p[b], s = r.p[b + 1], o = k * 8, lo = k & 1;
    C[o] = (e[0] * p.x + e[8] * p.z) * sc + pos.x; C[o + 1] = p.y * sc + pos.y; C[o + 2] = (e[2] * p.x + e[10] * p.z) * sc + pos.z;
    C[o + 3] = (e[0] * s.x + e[8] * s.z) * sc + pos.x - C[o]; C[o + 4] = s.y * sc + pos.y - C[o + 1]; C[o + 5] = (e[2] * s.x + e[10] * s.z) * sc + pos.z - C[o + 2];
    C[o + 6] = N.LR[lo * 2] * sc; C[o + 7] = N.LR[lo * 2 + 1] * sc;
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
        // it stays outside of her: never further in than the room it had
        const sl = k ? 0.004 : N.clr[j] * 0.8, io = (x - gx) * O[i] + (y - gy) * O[i + 1] + (z - gz) * O[i + 2];
        if (io < -sl) { const q_ = -sl - io; x += O[i] * q_; y += O[i + 1] * q_; z += O[i + 2] * q_; }
        if (!k) for (let b = 0; b < 32; b += 8) {
          const ax = C[b], ay = C[b + 1], az = C[b + 2], bx = C[b + 3], by = C[b + 4], bz = C[b + 5], ll = bx * bx + by * by + bz * bz || 1, tt = clamp(((x - ax) * bx + (y - ay) * by + (z - az) * bz) / ll, 0, 1), cx = ax + bx * tt, cy = ay + by * tt, cz = az + bz * tt, rr = Math.min(N.dl[j] * sc, C[b + 6] + (C[b + 7] - C[b + 6]) * tt);
          dx = x - cx; dy = y - cy; dz = z - cz; l = dx * dx + dy * dy + dz * dz;
          if (l < rr * rr) {
            l = Math.sqrt(l) || 1e-6;
            let hx = dx / l + O[i], hy = dy / l + O[i + 1], hz = dz / l + O[i + 2];
            const hl = Math.hypot(hx, hy, hz) || 1;
            x = cx + (hx / hl) * rr; y = cy + (hy / hl) * rr; z = cz + (hz / hl) * rr;
          }
        }
        if (y < fl) y = Math.max(y, Math.min(fl, gy));
        // and never far from where it belongs
        dx = x - gx; dy = y - gy; dz = z - gz; l = Math.hypot(dx, dy, dz);
        const far = (k ? 0.6 : 0.8) * v * L;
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
      const i = (o + u) * 3, ox = N.O[i], oz = N.O[i + 2], was = c.u1[i] * ox + c.u1[i + 2] * oz, now = _clS[u * 3] * ox + _clS[u * 3 + 2] * oz, g = Math.max(0, was - now) * 0.85;
      if (!N.live[o + u]) continue;
      c.u1[i] = _clS[u * 3] + ox * g; c.u1[i + 1] = _clS[u * 3 + 1]; c.u1[i + 2] = _clS[u * 3 + 2] + oz * g;
    }
  }
  for (let j = a0; j < a1; j++) U[j].set(c.u1[j * 3], c.u1[j * 3 + 1], c.u1[j * 3 + 2]);
  if (first) c.u0.set(c.u1);
}
