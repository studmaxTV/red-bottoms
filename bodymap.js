// bodymap.js: the body rule. Every animation ends here (solve in core.js): the game knows where each part of her is and how thick it is
// with the clothes she wears, and parts that would go through each other are moved apart. New animations and new clothes need nothing extra
"use strict";
const BM = {
  // the parts as rods: from this bone to the next one
  P: [["uaL", "laL"], ["laL", "haL"], ["haL", 0], ["uaR", "laR"], ["laR", "haR"], ["haR", 0], ["ulL", "llL"], ["llL", "ftL"], ["ftL", 0], ["ulR", "llR"], ["llR", "ftR"], ["ftR", 0]].map(([a, b]) => [B[a], b ? B[b] : -1]),
  at: Array.from({ length: 12 }, () => [V3(), V3()]),
  a: V3(), b: V3(), c: V3(), d: V3(), e: V3(), f: V3(), n: V3(), q: new T3.Quaternion(), s: 0, t: 0,
  on: 1,
};
// how thick every rod is, measured once per outfit. Loose cloth does not count, it gives way by itself (cloth.js)
function rodsOf(r) {
  const a = A[r.k], g = a.g;
  if (g.rods) return g.rods;
  const p = g.attributes.position.array, bi = g.attributes.bi.array, bw = g.attributes.bw.array, D = BM.P.map(() => []), of = {}, v = V3();
  BM.P.forEach(([b], i) => (of[b] = i));
  const ax = BM.P.map(([b]) => V3(...a.bones[b].t).sub(v.set(...a.bones[b].h))), L = ax.map((x) => x.length());
  ax.forEach((x) => x.normalize());
  for (let i = 0; i < p.length / 3; i++) {
    const m = bw[i * 2] >= bw[i * 2 + 1] ? 0 : 1, k = of[bi[i * 2 + m]];
    if (k === undefined || bw[i * 2 + m] < 0.7) continue;
    v.fromArray(p, i * 3).sub(BM.a.set(...a.bones[BM.P[k][0]].h));
    const t = v.dot(ax[k]);
    if (t < 0.1 * L[k] || t > 0.9 * L[k]) continue;
    D[k].push(v.addScaledVector(ax[k], -t).length());
  }
  //          upper arm, forearm, hand, thigh, shin, foot: the least and the most it may be
  const lim = [[0.035, 0.06], [0.028, 0.055], [0.022, 0.034], [0.055, 0.085], [0.04, 0.07], [0.03, 0.045]];
  return (g.rods = D.map((q, i) => { q.sort((x, y) => x - y); const [lo, hi] = lim[i % 6]; return q.length < 8 ? (lo + hi) / 2 : clamp(q[Math.floor(q.length * 0.6)], lo, hi); }));
}
// where the rods are now, in her own space. The hips are the middle
function rodsAt(r, from = 0, to = 12) {
  const { P: P_, at, a } = BM, h = r.h, c = r.c, w = BM.w || (BM.w = Array.from({ length: 17 }, () => V3()));
  if (!from) { w[0].set(0, 0, 0); for (let i = 1; i < 17; i++) { const u = r.par[i]; w[i].subVectors(h[i], h[u]).applyQuaternion(c[u]).add(w[u]); } }
  for (let i = from; i < to; i++) {
    const [b, n] = P_[i];
    at[i][0].copy(w[b]);
    if (n >= 0) at[i][1].copy(w[n]);
    else at[i][1].copy(a.copy(r.rd[b]).applyQuaternion(c[b]).normalize()).multiplyScalar((i % 6 === 2 ? 0.11 : 0.13) * r.U).add(w[b]);
  }
}
// the nearest two points of two rods. n: from the second to the first, returns how far apart
function rodGap(i, j) {
  const { at, a, b, c, d, n } = BM, [p0, p1] = at[i], [q0, q1] = at[j];
  a.subVectors(p1, p0); b.subVectors(q1, q0); c.subVectors(p0, q0);
  const A_ = a.dot(a), E = b.dot(b), F = b.dot(c), C = a.dot(c), Bd = a.dot(b), den = A_ * E - Bd * Bd;
  let s = den > 1e-9 ? clamp((Bd * F - C * E) / den, 0, 1) : 0.5, t = (Bd * s + F) / E;
  if (t < 0) (t = 0), (s = clamp(-C / A_, 0, 1));
  else if (t > 1) (t = 1), (s = clamp((Bd - C) / A_, 0, 1));
  BM.s = s; BM.t = t;
  n.copy(p0).addScaledVector(a, s).sub(d.copy(q0).addScaledVector(b, t));
  return n.length();
}
// turn a whole limb about its root so that the spot at v moves by m
function rodTurn(r, bone, last, v, m, most) {
  const { e, f, q } = BM, o = BM.w[bone];
  e.subVectors(v, o);
  f.copy(e).add(m);
  if (e.lengthSq() < 1e-6 || f.lengthSq() < 1e-6) return;
  q.setFromUnitVectors(e.normalize(), f.normalize());
  const an = 2 * Math.acos(clamp(q.w, -1, 1));
  if (an > most) q.slerp(_q2.identity(), 1 - most / an);
  for (let i = bone; i <= last; i++) r.c[i].premultiply(q).normalize();
}
const _bmV = V3(), _bmM = V3(), _bmW = V3();
// leg against leg, then her arms against her legs, then one arm against the other
const BM_LEG = [], BM_AL = [], BM_AA = [[1, 4], [2, 4], [1, 5], [2, 5]];
for (const i of [6, 7, 8]) for (const j of [9, 10, 11]) if (!(i === 6 && j === 9)) BM_LEG.push([i, j]);
for (const i of [1, 2, 4, 5]) for (const j of [6, 7, 9, 10]) BM_AL.push([i, j]);
function bodyRule(r) {
  if (!BM.on || r.stiff || !r.mesh.visible || !A[r.k]) return;
  const R = rodsOf(r), U = r.U, held = r.glam || (r.gun && r.gun.length && r.tagA === "aim");
  rodsAt(r);
  // a hand that was inside something goes on out of it
  if (r.hn && !held) for (const h of r.hn) if (h.push && !h.held && h.push.lengthSq() > 1e-6) {
    const u = h.s ? B.uaR : B.uaL;
    rodTurn(r, u, u + 2, _bmV.copy(BM.w[u + 2]), _bmM.copy(h.push).multiplyScalar(0.5), 0.6);
    rodsAt(r);
    rodTurn(r, u + 1, u + 2, _bmV.copy(BM.w[u + 2]), _bmM.copy(h.push).multiplyScalar(0.5), 0.6);
    rodsAt(r);
  }
  for (let z = 0; z < 2; z++) {
    let hit = 0;
    for (const [i, j] of BM_LEG) {
      const g = rodGap(i, j), need = (R[i] + R[j]) * U * 0.94;
      if (g >= need) continue;
      const k = need - g, n = BM.n;
      // through each other already: her left leg belongs on her left
      _bmW.set(1, 0, 0).applyQuaternion(r.c[0]);
      if (g < 0.012) n.copy(_bmW); else n.divideScalar(g);
      _bmV.lerpVectors(BM.at[i][0], BM.at[i][1], BM.s);
      const v2 = BM.c.lerpVectors(BM.at[j][0], BM.at[j][1], BM.t).clone();
      rodTurn(r, B.ulL, B.ftL, _bmV, _bmM.copy(n).multiplyScalar(k * 0.52), 0.3);
      rodTurn(r, B.ulR, B.ftR, v2, _bmM.copy(n).multiplyScalar(-k * 0.52), 0.3);
      rodsAt(r);
      hit = 1;
    }
    for (const [i, j] of BM_AL) {
      const g = rodGap(i, j), need = (R[i] + R[j]) * U * 0.96;
      if (g >= need) continue;
      const n = BM.n, s = i < 3 ? B.uaL : B.uaR;
      if (g < 0.012) n.set(i < 3 ? 1 : -1, 0, 0.3).applyQuaternion(r.c[0]).normalize(); else n.divideScalar(g);
      _bmV.lerpVectors(BM.at[i][0], BM.at[i][1], BM.s);
      rodTurn(r, s + 1, s + 2, _bmV, _bmM.copy(n).multiplyScalar(Math.min(0.14, need - g)), 0.9);
      rodsAt(r);
      hit = 1;
    }
    // two hands on one weapon may touch
    if (!held) for (const [i, j] of BM_AA) {
      const g = rodGap(i, j), need = (R[i] + R[j]) * U * (i === 2 && j === 5 ? 0.8 : 0.96);
      if (g >= need) continue;
      const n = BM.n, k = need - g;
      if (g < 0.008) n.set(0, 0, 1).applyQuaternion(r.c[B.chest]); else n.divideScalar(g);
      _bmV.lerpVectors(BM.at[i][0], BM.at[i][1], BM.s);
      const v2 = BM.c.lerpVectors(BM.at[j][0], BM.at[j][1], BM.t).clone();
      rodTurn(r, B.laL, B.haL, _bmV, _bmM.copy(n).multiplyScalar(k * 0.52), 0.6);
      rodTurn(r, B.laR, B.haR, v2, _bmM.copy(n).multiplyScalar(-k * 0.52), 0.6);
      rodsAt(r);
      hit = 1;
    }
    if (!hit) break;
    armGuard(r);
    rodsAt(r);
  }
}
// ---------------------------------------------------------------- fingers. A free finger that would go into her, into the other arm or into the other hand opens or closes until it is clear
const FR = { P: Array.from({ length: 5 }, () => [V3(), V3(), V3(), V3()]), v: V3(), w: V3(), u: V3(), q: new T3.Quaternion(), O: [null, null], cv: [0, 9, -9, 18, -18, 28, -28, 40, -40, 55, -55, 70] };
// the joints of finger i in her own space, curled by a and b degrees. 4 is the thumb and stays where it is
function fingAt(h, i, a, b, out) {
  const F_ = HF[i], s = h.m.scale.x, mx = h.s ? -1 : 1;
  let y = F_.k[1], z = F_.k[2], t = 0;
  out[0].set(F_.k[0] * mx, y, z);
  for (let j = 0; j < 3; j++) {
    t += (j ? (j === 1 ? b : b * 0.68) : a) * D2R;
    y += Math.cos(t) * F_.l[j];
    z -= Math.sin(t) * F_.l[j];
    out[j + 1].set(F_.k[0] * mx, y, z);
  }
  for (const v of out) v.multiplyScalar(s).applyQuaternion(h.m.quaternion).add(h.m.position);
}
const segD = (p, a, b) => { const { u, w } = FR; u.subVectors(b, a); w.subVectors(p, a); const t = clamp(w.dot(u) / Math.max(1e-9, u.lengthSq()), 0, 1); return w.addScaledVector(u, -t).length(); };
// how deep a spot is inside her (her real surface with the clothes on, emotes.js), her other arm or the other hand
function flesh(r, p, k, o, near) {
  const M = emap(r), U = r.U, { v, q } = FR;
  let d = 0;
  if (near & 1) {
    for (const b of [B.chest, B.spine, B.root]) {
      v.copy(p).sub(r.p[b]).applyQuaternion(q.copy(r.c[b]).conjugate()).add(r.h[b]);
      const y0 = b === B.chest ? r.h[2].y - 0.03 * U : b === B.spine ? r.h[1].y - 0.03 * U : EY0 * U, y1 = b === B.chest ? 1.36 * U : b === B.spine ? r.h[2].y : r.h[1].y;
      if (v.y < y0 || v.y > y1) continue;
      d = Math.max(d, Math.min(0.21 * U, egrid(M.T, ENY, (v.y / U - EY0) / EDY, Math.atan2(v.x, v.z - M.zc))) + k - Math.hypot(v.x, v.z - M.zc));
      break;
    }
    for (let f = 0; f < 2; f++) {
      const b = f ? B.ulR : B.ulL, D = FR.u.subVectors(r.h[b + 1], r.h[b]);
      v.copy(p).sub(r.p[b]).applyQuaternion(q.copy(r.c[b]).conjugate());
      const t = v.dot(D) / D.lengthSq();
      if (t < 0.08 || t > 1) continue;
      // a skirt that swings is not her leg: it gives way
      v.addScaledVector(D, -t);
      d = Math.max(d, Math.min(egrid(M.L[f], ETN, t * ETN - 0.5, Math.atan2(v.x, v.z)), rodsOf(r)[f ? 9 : 6] * U * 1.3) + k - Math.hypot(v.x, v.z));
    }
  }
  if (near & 2) {
    // her head: the face where it is drawn, the rest as an egg
    v.copy(p).sub(r.p[B.head]).applyQuaternion(q.copy(r.c[B.head]).conjugate());
    const X = v.x / (0.078 * U + k), Y = (v.y - 0.075 * U) / (0.115 * U + k), Z = (v.z - 0.012) / (0.09 * U + k), e = Math.sqrt(X * X + Y * Y + Z * Z);
    if (e < 1) d = Math.max(d, (1 - e) * 0.09);
  }
  if (near & 4 && o) {
    d = Math.max(d, rodsOf(r)[o.s ? 4 : 1] * U * 0.9 + k - segD(p, r.p[o.s ? B.laR : B.laL], r.p[o.s ? B.haR : B.haL]));
    const s = o.m.scale.x;
    v.copy(p).sub(o.m.position).applyQuaternion(q.copy(o.m.quaternion).conjugate()).divideScalar(s);
    const X = v.x / (0.041 + k), Y = (v.y - 0.045) / (0.052 + k), Z = v.z / (0.0155 + k), e = Math.sqrt(X * X + Y * Y + Z * Z);
    if (e < 1) d = Math.max(d, (1 - e) * 0.03);
    if (o.J) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) d = Math.max(d, 0.0165 * s - segD(p, o.J[i][j], o.J[i][j + 1]));
  }
  return d;
}
const fingDeep = (r, P_, k, o, near) => { let d = 0; for (const j of [1, 2, 3]) d = Math.max(d, flesh(r, P_[j], k * (j === 3 ? 0.6 : 1), o, near)); return d; };
function fingerRule(r, h, held) {
  const o = r.hn[h.s ? 0 : 1], s = h.m.scale.x, J = h.J || (h.J = Array.from({ length: 4 }, () => [V3(), V3(), V3(), V3()])), K = h.K || (h.K = new Float32Array(8));
  let near = 0;
  const c = FR.v.set(0, 0.1, 0).multiplyScalar(s).applyQuaternion(h.m.quaternion).add(h.m.position), far = 0.12 * s;
  if (!held && BM.on && !r.stiff) {
    if (c.distanceTo(r.p[B.head]) < 0.24 * r.U + far) near |= 2;
    if (segD(c, r.p[B.root], r.p[B.neck]) < 0.24 * r.U + far || segD(c, r.p[B.ulL], r.p[B.llL]) < 0.13 * r.U + far || segD(c, r.p[B.ulR], r.p[B.llR]) < 0.13 * r.U + far) near |= 1;
    if (o.ok && o.m.visible && (segD(c, r.p[o.s ? B.laR : B.laL], o.m.position) < 0.1 + far || c.distanceTo(o.m.position) < 0.2 * s + far)) near |= 4;
  }
  let moved = 0;
  for (let i = 0; i < 4; i++) {
    const a = h.f[i * 2], b = h.f[i * 2 + 1], k = HF[i].r * s;
    let ta = 0, tb = 0;
    fingAt(h, i, a, b, J[i]);
    if (near && fingDeep(r, J[i], k, o, near) > 0.003) {
      let best = 1e9, T_ = FR.P[0];
      for (const x of FR.cv) for (const y of [0, x * 0.8]) {
        const A_ = clamp(a + x, -22, 92), B_ = clamp(b + y, 0, 98);
        fingAt(h, i, A_, B_, T_);
        // the smallest change that is clear; where nothing is clear, the one that is least inside
        const w = Math.max(0, fingDeep(r, T_, k, o, near) - 0.002) * 6000 + Math.abs(x) + Math.abs(y) * 0.3 + Math.abs(A_ - a - K[i * 2]) * 0.25;
        if (w < best) (best = w), (ta = A_ - a), (tb = B_ - b);
      }
    }
    const e = 1 - Math.exp(-(h.dt || 0.016) * 30);
    K[i * 2] += (ta - K[i * 2]) * e;
    K[i * 2 + 1] += (tb - K[i * 2 + 1]) * e;
    if (Math.abs(K[i * 2]) + Math.abs(K[i * 2 + 1]) > 0.3) {
      moved = 1;
      fingAt(h, i, a + K[i * 2], b + K[i * 2 + 1], J[i]);
    }
  }
  // the fingers alone cannot get out: the whole hand has to go, a little more every frame until it is clear (bodyRule moves the arm)
  const H = h.push || (h.push = V3());
  H.multiplyScalar(Math.exp(-(h.dt || 0.016) * 5));
  if (near) {
    let d = 0.004, at = null, kk = 0;
    const T_ = [[FR.P[1][0].set(0, 0.05, -0.004).multiplyScalar(s).applyQuaternion(h.m.quaternion).add(h.m.position), 0.013 * s]];
    for (let i = 0; i < 4; i++) for (const j of [1, 3]) T_.push([J[i][j], HF[i].r * s * (j === 3 ? 0.6 : 1)]);
    for (const [p, k] of T_) { const q = flesh(r, p, k, o, near); if (q > d) (d = q), (at = p), (kk = k); }
    if (at) {
      // the way out is where it gets less deep
      const g = FR.P[2][0], p = FR.P[2][1], e = 0.006;
      for (const x of ["x", "y", "z"]) { p.copy(at); p[x] += e; const u = flesh(r, p, kk, o, near); p[x] -= 2 * e; g[x] = flesh(r, p, kk, o, near) - u; }
      if (g.lengthSq() > 1e-10) H.addScaledVector(g.normalize(), Math.min(0.02, d) * 0.5).clampLength(0, 0.16);
    }
  }
  if (!moved) return;
  for (let i = 0; i < 8; i++) h.f[i] += K[i];
  curl(h);
  for (let i = 0; i < 8; i++) h.f[i] -= K[i];
}
// for testing: how deep each finger is in something, in millimetres
function fingerHits(r) {
  const o = [];
  if (r.hn) for (const h of r.hn) if (h.ok && h.J && !h.held) for (let i = 0; i < 4; i++) { const d = fingDeep(r, h.J[i], HF[i].r * h.m.scale.x, r.hn[h.s ? 0 : 1], 7); if (d > 0.006) o.push(["finger" + (h.s ? "R" : "L") + (i + 1), +(d * 1000).toFixed(0)]); }
  return o;
}
// for testing: everything that goes through something else right now, in centimetres
function bodyHits(r) {
  const R = rodsOf(r), U = r.U, o = [], N = ["uaL", "laL", "haL", "uaR", "laR", "haR", "ulL", "llL", "ftL", "ulR", "llR", "ftR"];
  rodsAt(r);
  for (const [i, j] of [...BM_LEG, ...BM_AL, ...BM_AA]) { const d = (R[i] + R[j]) * U * (i === 2 && j === 5 ? 0.8 : 0.94) - rodGap(i, j); if (d > 0.004) o.push([N[i] + "-" + N[j], +(d * 100).toFixed(1)]); }
  // the chest, waist, hips and head: the same shapes the arm guard uses (guard.js)
  const G_ = girth(r.k), O = GU.O, h = r.h, c = r.c;
  O[0].set(0, 0, 0);
  O[1].subVectors(h[B.chest], h[B.spine]).applyQuaternion(c[B.spine]).negate();
  O[2].subVectors(h[B.spine], h[B.root]).applyQuaternion(c[B.root]).negate().add(O[1]);
  O[3].subVectors(h[B.neck], h[B.chest]).applyQuaternion(c[B.chest]).add(BM.a.subVectors(h[B.head], h[B.neck]).applyQuaternion(c[B.neck]));
  for (const i of [1, 2, 4, 5, 7, 8, 10, 11]) {
    let m = 0;
    for (const t of [0.35, 0.7, 1]) { const v = BM.b.lerpVectors(BM.at[i][0], BM.at[i][1], t).sub(BM.w[B.chest]), w = BM.c.copy(v); if (pushOut(r, G_, w, R[i] * U * 0.7)) m = Math.max(m, w.distanceTo(v)); }
    if (m > 0.012) o.push([N[i] + "-body", +(m * 100).toFixed(1)]);
  }
  return o;
}
