// carry.js: where a blade waits while it is not in her hand. Small ones hang on the outside of her hips, long ones lie flat on her back.
// Every blade is modelled the same way: Y runs from the grip to the tip, X is the thin side, Z the cutting side
"use strict";
// s: how big it is while it is put away. t: how thick it is drawn. hip: on the hip. a: degrees off her spine, g: how much of it stands over the spot between her shoulders,
// o: how far its own body sticks out, up: the head of it is over her shoulder and the shaft runs down, sh: it has a scabbard
const CARRY = {
  sickle: { hip: 1, s: 0.88, t: 0.75, y: 0.05 },
  cleaver: { hip: 1, s: 0.92, t: 0.42, y: 0.05 },
  stakes: { hip: 1, s: 0.95, t: 0.72, y: 0.06 },
  mhook: { hip: 1, s: 0.72, t: 0.7, y: 0.05, out: 0.035 },
  kunai: { hip: 1, s: 0.8, t: 0.8, y: 0.06 },
  katana: { sh: 1, s: 1, t: 1 },
  cross: { a: 40, g: 0.34, s: 1.3, o: 0.045 },
  chainsaw: { a: 44, g: 0.3, s: 1.12, o: 0.1 },
  gscythe: { a: 34, g: -0.12, s: 0.92, o: 0.035, up: 1 },
  bonesaw: { a: 40, g: 0.28, s: 1, o: 0.03 },
  flail: { a: 40, g: 0.3, s: 1.1, o: 0.07 },
  nailbat: { a: 42, g: 0.3, s: 1.22, o: 0.12, air: -0.035 }, // air: how close it lies, under 0 its nails sink into her clothes
  tomb: { a: 24, g: 0.24, s: 1.02, o: 0.1 },
  rapier: { a: 40, g: 0.32, s: 1, o: 0.06 },
  micstand: { a: 52, g: 0.36, s: 0.82, o: 0.08 },
};
const CARRY0 = { a: 42, g: 0.3, s: 0, o: 0.04 };
const _cA = V3(), _cL = V3(), _cD = V3(), _cS = V3(), _cN = V3(), _cX = V3(), _cZ = V3(), _cM = new T3.Matrix4(), _cq = new T3.Quaternion(), _cq2 = new T3.Quaternion();
// how far her back, her behind and her hips stand out, with whatever she wears on them. Measured once for a body
function backOf(r) {
  const g = A[r.k].g;
  if (g.bk) return g.bk;
  const o = { c: 0.13, b: 0.15, h: 0.17, w: 0.13 };
  try {
    const M = emap(r), U = r.U, mx = (y0, y1, a, w) => {
      let m = 0, n = 0, q = 0;
      for (let y = y0; y <= y1; y += 0.02) for (let t = a - w; t <= a + w; t += 10) {
        const v = egrid(M.T, ENY, (y - EY0) / EDY, t * D2R);
        m = Math.max(m, v);
        q += v;
        n++;
      }
      return m * 0.55 + (q / n) * 0.45;
    };
    o.c = clamp(mx(1.14, 1.34, 180, 30) - M.zc + r.h[B.chest].z, 0.09 * U, 0.24 * U);
    o.b = clamp(mx(0.82, 1.0, 180, 30) - M.zc + r.h[0].z, 0.1 * U, 0.24 * U);
    o.w = clamp(mx(0.98, 1.1, 180, 40) - M.zc + r.h[0].z + 0.01, 0.09 * U, 0.24 * U);
    o.h = clamp(Math.max(mx(0.84, 0.98, 90, 25), mx(0.84, 0.98, -90, 25)), 0.13 * U, 0.23 * U);
  } catch (e) {}
  return (g.bk = o);
}
// ---------------------------------------------------------------- lying on her clothes
// The numbers above only say about how thick she is. Once for every body and every blade or gun it is laid on her, standing straight, and moved in or out until it touches what she wears there.
// side 0: her back, 1 and -1: her right and left hip. The map holds how far out she reaches in every square of 2 cm. Hair does not count, it falls over it
const FM_ = { u: 40, v: 60, s: 0.02, y0: 0.5 };
function reachMap(P, ix, sk, side) {
  const M = new Float32Array(FM_.u * FM_.v).fill(-9);
  for (let i = 0; i < ix.length; i += 3) {
    const A_ = ix[i], B_ = ix[i + 1], C_ = ix[i + 2];
    if (sk(A_) || sk(B_) || sk(C_)) continue;
    const a = A_ * 3, b = B_ * 3, c = C_ * 3, e = Math.max(Math.abs(P[a] - P[b]), Math.abs(P[a + 1] - P[b + 1]), Math.abs(P[a + 2] - P[b + 2]), Math.abs(P[a] - P[c]), Math.abs(P[a + 1] - P[c + 1]), Math.abs(P[a + 2] - P[c + 2])), k = Math.min(16, Math.ceil(e / 0.014) || 1);
    for (let f = 0; f <= k; f++) for (let g = 0; g <= k - f; g++) {
      const s = f / k, t = g / k, h = 1 - s - t, x = P[a] * h + P[b] * s + P[c] * t, y = P[a + 1] * h + P[b + 1] * s + P[c + 1] * t, z = P[a + 2] * h + P[b + 2] * s + P[c + 2] * t,
        u = Math.floor((side ? z : x) / FM_.s) + FM_.u / 2, v = Math.floor((y - FM_.y0) / FM_.s), d = side ? -x * side : -z;
      if (u >= 0 && u < FM_.u && v >= 0 && v < FM_.v && d > M[v * FM_.u + u]) M[v * FM_.u + u] = d;
    }
  }
  return M;
}
function fitMap(r, side) {
  const g = A[r.k].g, k = "fm" + side;
  if (g[k]) return g[k];
  const P = g.attributes.position.array, bi = g.attributes.bi.array, bw = g.attributes.bw.array, T = g.tag || [];
  return (g[k] = reachMap(P, g.index.array, (i) => { const b = bw[i * 2] >= bw[i * 2 + 1] ? bi[i * 2] : bi[i * 2 + 1]; return T[i] === 2 || b === B.head || (b > 4 && b < 8) || (b > 10 && b < 14); }, side));
}
// a few hundred points of a blade or a gun, as it is modelled
const _fp_ = new Map();
function fitPts(o) {
  const L = [];
  let id = "";
  o.updateMatrix();
  const go = (m, M) => { if (m.geometry && m.geometry.attributes.position) { id += m.geometry.uuid; L.push([m.geometry, M]); } for (const c of m.children) if (c.visible) { c.updateMatrix(); go(c, new T3.Matrix4().multiplyMatrices(M, c.matrix)); } };
  go(o, new T3.Matrix4());
  if (_fp_.has(id)) return _fp_.get(id);
  const R = [], v = V3();
  for (const [g, M] of L) { const p = g.attributes.position.array, n = p.length / 3, st = Math.max(1, Math.floor(n / 700)); for (let i = 0; i < n; i += st) { v.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]).applyMatrix4(M); R.push(v.x, v.y, v.z); } }
  _fp_.set(id, R);
  return R;
}
const _f0_ = { a: 0, l: 0 }, _fv_ = V3(), _fpp_ = V3(), _fqq_ = new T3.Quaternion();
let _fit_ = null;
// two: its upper and its lower end move by themselves, so it lies flat. put(r, p, q) is where it would go, with the numbers in _fit_
function restFit(r, key, o, side, two, scale, put, air = 0.004) {
  if (_fit_) return _fit_;
  const g = A[r.k].g, F = g.fit || (g.fit = {});
  if (F[key]) return F[key];
  const X = { a: 0, l: 0 };
  try {
    const M = fitMap(r, side), Q = fitPts(o), S = r.still || (r.still = Object.assign(Object.create(r), { c: r.h.map(() => new T3.Quaternion()), p: r.h, cmv: 0, sg: null }));
    for (const k of ["swk", "sw", "gun", "gk", "ab"]) S[k] = r[k];
    _fit_ = X;
    for (let t = 0; t < 6; t++) {
      put(S, _fpp_, _fqq_);
      let up = 9, dn = 9;
      for (let i = 0; i < Q.length; i += 3) {
        _fv_.set(Q[i] * scale[0], Q[i + 1] * scale[1], Q[i + 2] * scale[2]).applyQuaternion(_fqq_).add(_fpp_);
        const u = Math.floor((side ? _fv_.z : _fv_.x) / FM_.s) + FM_.u / 2, v = Math.floor((_fv_.y - FM_.y0) / FM_.s);
        if (u < 0 || u >= FM_.u || v < 0 || v >= FM_.v || M[v * FM_.u + u] < -1) continue;
        const d = (side ? -_fv_.x * side : -_fv_.z) - M[v * FM_.u + u];
        if (_fv_.y > 1.12) up = Math.min(up, d);
        else dn = Math.min(dn, d);
      }
      if (!two) up = dn = Math.min(up, dn);
      if (up > 8) up = dn;
      if (dn > 8) dn = up;
      if (up > 8) break;
      // a little air. The two ends pull on each other, so it goes in small steps
      const w = two ? 0.8 : 1;
      X.a = clamp(X.a - (up - air) * w, -0.16, 0.22);
      X.l = clamp(X.l - (dn - air) * w, -0.16, 0.22);
    }
  } catch (e) { console.log("fit", e.message); }
  _fit_ = null;
  return (F[key] = X);
}
const swScale = (r, K, bl) => { const k = (K.s || r.big || 1) * (bl ? 0.82 : 1); return [k * (K.t || 1), k, k]; };
const hipFwd = (r, K) => {
  if (K.zf === undefined && r.sw) {
    const g = r.sw.geometry || (r.sw.children[0] && r.sw.children[0].geometry);
    if (!g) return 0;
    g.boundingBox || g.computeBoundingBox();
    K.zf = clamp(((g.boundingBox.min.z + g.boundingBox.max.z) / 2) * K.s + 0.045, 0.02, 0.17);
  }
  return K.zf || 0;
};
// what hangs where, so that nothing shares a spot and nothing goes through a skirt.
// sk: cloth hangs at her hips. bl: hip blades cross flat on her lower back instead. gu: guns on the hip ("hip"), small of the back ("lb"), slung across the back ("bk")
const _rk = { sk: 0, bl: 0, gu: "hip" };
function rackOf(r) {
  const a = A[r.k], g = a.g, K = CARRY[r.swk] || CARRY0, hb = !!(r.sw && !r.ab && K.hip), two = r.gun && r.gun.length > 1;
  if (g.skt === undefined) {
    g.skt = 0;
    try { const N = clothNet(a); if (N && N.on[0]) for (const u of [3, 4, 5, 11, 12, 13]) if (N.live[2 * clCN + u]) g.skt = 1; } catch (e) {}
  }
  _rk.sk = g.skt;
  _rk.bl = hb && (two || g.skt) ? 1 : 0;
  const po = r.gk && GUNS[r.gk].pose, sh = !!(r.sw && !r.ab && K.sh);
  _rk.gu = two ? (g.skt || sh ? "lb" : "hip") : g.skt || hb ? (po === "pistol" ? "lb" : "bk") : "hip";
  return _rk;
}
// where a gun rests, i 0: the one of her right hand
function gunRest(r, i, p, q) {
  const R_ = rackOf(r), b = backOf(r), U = r.U, m = i ? -1 : 1,
    gm = r.gun && r.gun[i], fit = gm ? restFit(r, "g" + r.gk + R_.gu + i, gm, R_.gu === "hip" ? m : 0, 0, [gm.scale.x, gm.scale.y, gm.scale.z], (s, p_, q_) => gunRest(s, i, p_, q_), R_.gu === "hip" ? 0.026 : 0.004) : _f0_,
    over = i && !_fit_ ? 0.034 : 0; // the blade is in her hand while a gun hangs here, so it lies right on her
  if (R_.gu === "hip") {
    p.set(-(b.h + 0.03 + fit.a) * m, -0.02 * U, 0.01).applyQuaternion(r.c[0]).add(r.p[0]);
    if (q) q.setFromUnitVectors(Z1_, _cD.set(-0.05 * m, -1, -0.12).applyQuaternion(r.c[0]).normalize());
  } else if (R_.gu === "lb") {
    // flat across the small of her back, each grip to its own hand
    p.set(-0.125 * m * U, 0.085 * U + 0.012 * m, -(b.w + 0.03 + fit.a + over)).applyQuaternion(r.c[0]).add(r.p[0]);
    if (q) q.setFromUnitVectors(Z1_, _cD.set(m, -0.3, 0).normalize()).premultiply(r.c[0]);
  } else {
    // a long one slung over her back, the barrel up over the left shoulder
    p.set(-0.13 * U, 0.02 * U, -(Math.max(b.c, b.w) + 0.055 + fit.a + over)).applyQuaternion(r.c[B.chest]).add(r.p[B.chest]);
    if (q) { _cD.set(0.62, 0.78, 0.04).normalize(); _cX.set(0, 0, 1).addScaledVector(_cD, -_cD.z).normalize(); _cZ.crossVectors(_cD, _cX); q.setFromRotationMatrix(_cM.makeBasis(_cX, _cZ, _cD)).premultiply(r.c[B.chest]); }
  }
  return p;
}
const cBasis = (q, y, x) => {
  // y: to the tip, x: about where the flat side looks
  _cX.copy(x).addScaledVector(y, -x.dot(y)).normalize();
  _cZ.crossVectors(_cX, y);
  return q.setFromRotationMatrix(_cM.makeBasis(_cX, y, _cZ));
};
// m 1: the blade of her right hand, -1 the left one. Fills p and q in her own space, returns how it is carried
function stowAt(r, m, p, q) {
  const K = CARRY[r.swk] || CARRY0, b = backOf(r), S = r.sg, U = r.U, mv = r.cmv || 0, bl = K.hip && rackOf(r).bl, lb = bl && _rk.gu === "lb",
    fit = r.sw ? restFit(r, "b" + r.swk + (bl ? (lb ? "x" : "w") : "") + (K.up ? "u" : "") + m, r.sw, K.sh ? -1 : bl || !K.hip ? 0 : m, bl || (!K.hip && !K.sh), swScale(r, K, bl), (s, p_, q_) => stowAt(s, m, p_, q_), K.air) : _f0_;
  if (bl) {
    // both of them flat over her lower back, crossed: grips low and out where her hands find them, tips up and across
    const up = _rk.gu === "lb" ? 0.13 : 0, y0 = (0.03 + up) * U;
    p.set(-0.17 * m * U, y0, -(Math.max(b.w, b.b * (up ? 0.8 : 0.96)) + 0.03 + fit.l + (m < 0 && !_fit_ ? 0.022 : 0))).applyQuaternion(r.c[0]).add(r.p[0]);
    _cL.set(0.16 * m * U, (up ? 0.1 : 0.0) * U, -(Math.max(b.c, b.w) + 0.03 + fit.a + (m < 0 && !_fit_ ? 0.022 : 0))).applyQuaternion(r.c[B.chest]).add(r.p[B.chest]);
    _cD.subVectors(_cL, p).normalize();
    _cN.set(0, 0, -1).applyQuaternion(r.c[B.chest]);
    cBasis(q, _cD, _cN);
    // the hooks look away from each other
    if (_cZ.y > 0) cBasis(q, _cD, _cN.negate());
    return K;
  }
  if (K.hip) {
    // on the outside of the hip, a little behind the seam, edge to the back. It trails when she runs
    // a curved blade hangs with its curve round the thigh: its middle sits on the seam, not its grip
    p.set(-(b.h + 0.012 + (K.out || 0) + fit.a) * m, K.y * U, hipFwd(r, K)).applyQuaternion(r.c[0]).add(r.p[0]);
    _cD.set(-0.06 * m, -1, -0.04 - 0.4 * mv - (S ? clamp(S.a, -0.25, 0.7) * 0.6 : 0)).normalize().applyQuaternion(r.c[0]);
    _cN.set(1, 0, 0).applyQuaternion(r.c[0]);
    cBasis(q, _cD, _cN);
    // Z must look behind her
    if (_cZ.dot(_cL.set(0, 0, -1).applyQuaternion(r.c[0])) < 0) cBasis(q, _cD, _cN.negate());
    return K;
  }
  if (K.sh) {
    // through the belt on her left, the grip in front, the tip low behind her
    p.set(b.h + 0.012 + fit.a, 0.055 * U, 0.1).applyQuaternion(r.c[0]).add(r.p[0]);
    _cD.set(0.16, -0.5 + 0.12 * mv, -0.86 + (S ? S.b * 0.1 : 0)).normalize().applyQuaternion(r.c[0]);
    cBasis(q, _cD, _cN.set(1, 0, 0).applyQuaternion(r.c[0]));
    if (_cZ.y < 0) cBasis(q, _cD, _cN.negate());
    return K;
  }
  // flat on her back: one point between the shoulder blades, one behind her hips, and the blade lies on the line through them, turned off the spine
  const o = K.o + 0.012;
  _cA.set(0, 0.1 * U, -(b.c + o + fit.a)).applyQuaternion(r.c[B.chest]).add(r.p[B.chest]);
  _cL.set(0, -0.03 * U, -(b.b + o + fit.l)).applyQuaternion(r.c[0]).add(r.p[0]);
  _cS.set(1, 0, 0).applyQuaternion(r.c[B.chest]);
  _cD.subVectors(_cL, _cA);
  // her hips swing under it, the strap does not
  _cD.addScaledVector(_cS, -0.85 * _cD.dot(_cS)).normalize();
  _cS.addScaledVector(_cD, -_cS.dot(_cD)).normalize();
  _cN.crossVectors(_cD, _cS); // out of her back
  if (_cN.dot(_cX.set(0, 0, -1).applyQuaternion(r.c[B.chest])) < 0) _cN.negate();
  const a = (K.a + 14 * mv) * D2R + (S ? clamp(S.b, -0.3, 0.3) * 0.25 : 0), l = S ? clamp(S.a, 0, 0.6) * 0.3 : 0;
  _cD.multiplyScalar(Math.cos(a)).addScaledVector(_cS, Math.sin(a) * m).addScaledVector(_cN, l).normalize();
  if (K.up) p.copy(_cA).addScaledVector(_cD.negate(), K.g * U);
  else p.copy(_cA).addScaledVector(_cD, -K.g * U);
  cBasis(q, _cD, _cN);
  if (_cZ.y < 0) cBasis(q, _cD, _cN.negate());
  return K;
}
// how big it is right now: D 1 in her hand, 0 put away
function stowScale(r, s, D) {
  const K = CARRY[r.swk] || CARRY0, k = lerp((K.s || r.big) * (K.hip && rackOf(r).bl ? 0.82 : 1), r.big, D);
  s.scale.set(k * (K.t || 1), k, k);
}
// the blade between its place and her hand. e: 0 put away, 1 in her hand. h: where the hand is, qh: how the blade lies in it
const _cp = V3(), _cqm = new T3.Quaternion();
function stowMix(r, s, m, e, h, qh) {
  const K = stowAt(r, m, _cp, _cq);
  s.position.copy(_cp).lerp(h, sst(clamp((e - 0.08) / 0.5, 0, 1)));
  if (K.hip) s.quaternion.copy(_cq).slerp(qh, sst(clamp((e - 0.2) / 0.7, 0, 1)));
  else if (K.sh) {
    // out along itself, then round
    _cD.set(0, 1, 0).applyQuaternion(_cq);
    if (e < 0.55) s.position.copy(_cp).addScaledVector(_cD, -0.9 * sst(clamp(e / 0.55, 0, 1)));
    else s.position.copy(_cp).addScaledVector(_cD, -0.9).lerp(h, sst((e - 0.55) / 0.45));
    s.quaternion.copy(_cq).slerp(qh, sst(clamp((e - 0.5) / 0.5, 0, 1)));
  } else {
    // round behind her: tip up and back over the shoulder first
    // one with a long tail that already points up stays nearly upright, or the tail goes through her hips
    (K.up ? _cD.set(-0.5 * m, 0.84, 0.2) : _cD.set(-0.2 * m, 0.62, -0.76)).normalize().applyQuaternion(r.c[B.chest]);
    _cqm.copy(_cq2.setFromUnitVectors(_cN.set(0, 1, 0).applyQuaternion(_cq), _cD).multiply(_cq));
    if (e < 0.5) s.quaternion.copy(_cq).slerp(_cqm, sst(e / 0.5));
    else {
      // over the top: straight up in front of her shoulder on the way, never across her chest
      _cX.set(-0.3 * m, 1, 0.12).normalize().applyQuaternion(r.c[B.chest]);
      _cq2.setFromUnitVectors(_cD, _cX).multiply(_cqm);
      if (e < 0.75) s.quaternion.copy(_cqm).slerp(_cq2, sst((e - 0.5) / 0.25));
      else s.quaternion.copy(_cq2).slerp(qh, sst((e - 0.75) / 0.25));
    }
    // never through her: up over the shoulder on the outside. Her hand keeps it until it is behind her
    const w = Math.sin(clamp(e / 0.66, 0, 1) * Math.PI);
    s.position.y += w * 0.2 * r.U;
    _cD.set((K.up ? -0.56 : -0.3) * m * w * r.U, 0, -0.1 * w).applyQuaternion(r.c[B.chest]);
    s.position.add(_cD);
  }
}
// where her hand goes to take it
function stowGrip(r, m, o) {
  stowAt(r, m, o, _cq);
  return o;
}
// ---------------------------------------------------------------- the scabbard. It stays on her hip whether the blade is in it or not
let SCAB = null;
function scabbard() {
  if (!SCAB) {
    const P_ = [], N_ = [], C_ = [], IX = [], n = 14, L = 1.06;
    // the same slow curve as the blade
    const ring = (t, w, th, c) => {
      const y = 0.09 + t * L, z = 0.055 * t * t - 0.004, k = P_.length / 3;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        P_.push(Math.cos(a) * th, y, z + Math.sin(a) * w);
        N_.push(Math.cos(a), 0, Math.sin(a));
        C_.push(...c);
      }
      if (k) for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; IX.push(k - 6 + i, k + i, k + j, k - 6 + i, k + j, k - 6 + j); }
    };
    const K = [0.045, 0.03, 0.04, 0.5], G_ = [0.5, 0.03, 0.05, 0.9], M_ = [0.62, 0.55, 0.45, 1];
    ring(0, 0.001, 0.001, M_); ring(0, 0.034, 0.02, M_); ring(0.035, 0.034, 0.02, M_); ring(0.036, 0.029, 0.016, K);
    for (const b of [0.2, 0.3]) { ring(b, 0.029, 0.016, K); ring(b + 0.001, 0.034, 0.02, G_); ring(b + 0.03, 0.034, 0.02, G_); ring(b + 0.031, 0.029, 0.016, K); }
    for (let i = 5; i < n; i++) ring(i / n, 0.028, 0.0155, K);
    ring(0.93, 0.028, 0.0155, K); ring(0.931, 0.031, 0.018, M_); ring(0.99, 0.026, 0.015, M_); ring(1, 0.001, 0.001, M_);
    const g = new T3.BufferGeometry();
    g.setAttribute("position", new T3.BufferAttribute(new Float32Array(P_), 3));
    g.setAttribute("normal", new T3.BufferAttribute(new Float32Array(N_), 3));
    g.setAttribute("acol", new T3.BufferAttribute(new Float32Array(C_), 4));
    g.setAttribute("uv", new T3.BufferAttribute(new Float32Array((P_.length / 3) * 2).fill(0.5), 2));
    g.setIndex(IX);
    SCAB = [g, ps2(null)];
    SCAB[1].side = T3.DoubleSide;
  }
  return new T3.Mesh(SCAB[0], SCAB[1]);
}
// a leather loop on the belt that holds a small blade by its grip, one on each hip
let FROG = null;
function frogs(r) {
  const K = CARRY[r.swk], on = !!(K && K.hip) && !r.ab && !rackOf(r).bl && r.sw.visible && !(r === RG && fpv()) && !r.noW;
  if (!on && !r.frg) return;
  if (!FROG) {
    const G = [], add = (w, h, d, x, y, z, c) => {
      const q = new T3.BoxGeometry(w, h, d).toNonIndexed(), n = q.attributes.position.count;
      q.translate(x, y, z);
      const a = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) a.set(c, i * 4);
      G.push([q.attributes.position.array, q.attributes.normal.array, a]);
    }, L = [0.05, 0.03, 0.04, 0.5], M_ = [0.62, 0.55, 0.45, 1], R_ = [0.5, 0.03, 0.05, 0.9];
    // back plate against her hip, two bands round the grip, a buckle
    add(0.012, 0.19, 0.075, 0.026, 0.025, 0, L);
    for (const y of [-0.03, 0.05]) {
      add(0.06, 0.03, 0.01, 0, y, 0.034, R_); add(0.06, 0.03, 0.01, 0, y, -0.034, R_); add(0.01, 0.03, 0.074, -0.03, y, 0, R_);
      add(0.006, 0.022, 0.026, -0.037, y, 0, M_);
    }
    const J = (i, k) => { const o = new Float32Array(G.reduce((s, g) => s + g[i].length, 0)); let n = 0; for (const g of G) { o.set(g[i], n); n += g[i].length; } return new T3.BufferAttribute(o, k); };
    const g = new T3.BufferGeometry();
    g.setAttribute("position", J(0, 3)); g.setAttribute("normal", J(1, 3)); g.setAttribute("acol", J(2, 4));
    g.setAttribute("uv", new T3.BufferAttribute(new Float32Array((g.attributes.position.count) * 2).fill(0.5), 2));
    FROG = [g, ps2(null)];
    FROG[1].side = T3.DoubleSide;
  }
  if (!r.frg) { r.frg = [new T3.Mesh(FROG[0], FROG[1]), new T3.Mesh(FROG[0], FROG[1])]; r.root.add(...r.frg); }
  r.frg.forEach((f, i) => {
    f.visible = on;
    if (!on) return;
    const m = i ? -1 : 1, b = backOf(r);
    stowAt(r, m, f.position, f.quaternion);
    // upright on the belt, the plate towards her
    f.quaternion.copy(r.c[0]);
    f.scale.set(m, 1, 1);
  });
}
// the belt that carries what lies on her back: a strap round the waist that follows her own shape, a buckle in front, and a crossed plate with two loops behind
function rackBelt(r) {
  const see = r.mesh.visible && !(r === RG && fpv()) && !r.noW, R_ = rackOf(r), on = see && !!((R_.bl && r.sw.visible) || R_.gu !== "hip");
  if (!on) { if (r.rkb) r.rkb.visible = false; return; }
  if (!r.rkb) {
    const g0 = A[r.k].g;
    if (!g0.rkg) {
      const P_ = [], N_ = [], C_ = [], IX = [], M = emap(r), U = r.U, h0 = r.h[0], L = [0.045, 0.03, 0.04, 0.5], T_ = [0.5, 0.03, 0.05, 0.9], M_ = [0.62, 0.55, 0.45, 1], n = 40, yy = [1.02, 1.024, 1.048, 1.052];
      const at = (y, i) => { const t = (i / n) * 6.283185, e = egrid(M.T, ENY, (y - EY0) / EDY, t), f = Math.max(e, 0.5 * (egrid(M.T, ENY, (y - EY0) / EDY, t + 0.2) + egrid(M.T, ENY, (y - EY0) / EDY, t - 0.2))); return [Math.sin(t) * f, y * U, M.zc + Math.cos(t) * f, Math.sin(t), Math.cos(t)]; };
      for (const [j, y] of yy.entries()) for (let i = 0; i <= n; i++) {
        const q = at(y, i), o = j === 0 || j === 3 ? 0.002 : 0.011;
        P_.push(q[0] + q[3] * o, q[1] - h0.y, q[2] + q[4] * o - h0.z); N_.push(q[3], 0, q[4]); C_.push(...(i % 5 === 0 ? M_ : j === 0 || j === 3 ? T_ : L));
        if (j && i) { const k = P_.length / 3 - 1, w = n + 1; IX.push(k - w - 1, k - w, k, k - w - 1, k, k - 1); }
      }
      const box = (x, y, z, w, h, d, a, c) => { const q = new T3.BoxGeometry(w, h, d).rotateZ(a), k = P_.length / 3; q.translate(x, y, z); P_.push(...q.attributes.position.array); N_.push(...q.attributes.normal.array); for (let i = 0; i < 24; i++) C_.push(...c); for (const i of q.index.array) IX.push(i + k); };
      const f = at(1.036, 0), k = at(1.036, n / 2), zf = f[2] - h0.z + 0.014, zb = k[2] - h0.z - 0.014, y0 = 1.036 * U - h0.y;
      box(0, y0, zf, 0.06, 0.052, 0.008, 0, M_); box(0, y0, zf + 0.004, 0.034, 0.028, 0.008, 0, L); box(0, y0, zf + 0.008, 0.007, 0.046, 0.007, 0, T_);
      for (const s_ of [1, -1]) { box(0, y0 + 0.02, zb, 0.2, 0.034, 0.012, 0.75 * s_, L); box(0.07 * s_, y0 + 0.02 + 0.064, zb - 0.006, 0.03, 0.04, 0.014, 0.75 * s_, M_); box(-0.07 * s_, y0 + 0.02 - 0.064, zb - 0.006, 0.03, 0.04, 0.014, 0.75 * s_, T_); }
      const g = new T3.BufferGeometry();
      g.setAttribute("position", new T3.BufferAttribute(new Float32Array(P_), 3)); g.setAttribute("normal", new T3.BufferAttribute(new Float32Array(N_), 3)); g.setAttribute("acol", new T3.BufferAttribute(new Float32Array(C_), 4)); g.setAttribute("uv", new T3.BufferAttribute(new Float32Array((P_.length / 3) * 2).fill(0.5), 2)); g.setIndex(IX);
      g0.rkg = g;
    }
    r.rkb = new T3.Mesh(g0.rkg, ps2(null));
    r.rkb.material.side = T3.DoubleSide;
    r.rkb.frustumCulled = false;
    r.root.add(r.rkb);
  }
  r.rkb.visible = true;
  r.rkb.position.copy(r.p[0]);
  r.rkb.quaternion.copy(r.c[0]);
}
function scabTick(r) {
  frogs(r);
  const K = CARRY[r.swk];
  if (!K || !K.sh) {
    if (r.scb) r.scb.visible = false;
    return;
  }
  if (!r.scb) r.root.add((r.scb = scabbard()));
  r.scb.visible = r.sw.visible && !(r === RG && fpv()) && !r.noW;
  if (r.scb.visible) stowAt(r, 1, r.scb.position, r.scb.quaternion);
}
