// carry.js: where a blade waits while it is not in her hand. Small ones hang on the outside of her hips, long ones lie flat on her back.
// Every blade is modelled the same way: Y runs from the grip to the tip, X is the thin side, Z the cutting side
"use strict";
// s: how big it is while it is put away. t: how thick it is drawn. hip: on the hip. a: degrees off her spine, g: how much of it stands over the spot between her shoulders,
// o: how far its own body sticks out, up: the head of it is over her shoulder and the shaft runs down, sh: it has a scabbard
const CARRY = {
  sickle: { hip: 1, s: 0.88, t: 0.75, y: 0.05 },
  cleaver: { hip: 1, s: 0.92, t: 0.42, y: 0.05 },
  stakes: { hip: 1, s: 0.95, t: 0.72, y: 0.06 },
  mhook: { hip: 1, s: 0.86, t: 0.7, y: 0.02 },
  kunai: { hip: 1, s: 0.8, t: 0.8, y: 0.06 },
  katana: { sh: 1, s: 1, t: 1 },
  cross: { a: 40, g: 0.34, s: 1.3, o: 0.045 },
  chainsaw: { a: 44, g: 0.3, s: 1.12, o: 0.1 },
  gscythe: { a: 38, g: 0.1, s: 1.05, o: 0.035, up: 1 },
  bonesaw: { a: 40, g: 0.28, s: 1, o: 0.03 },
  flail: { a: 40, g: 0.3, s: 1.1, o: 0.17 },
  nailbat: { a: 42, g: 0.3, s: 1.22, o: 0.12 },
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
  const o = { c: 0.13, b: 0.15, h: 0.17 };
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
    o.h = clamp(Math.max(mx(0.84, 0.98, 90, 25), mx(0.84, 0.98, -90, 25)), 0.13 * U, 0.23 * U);
  } catch (e) {}
  return (g.bk = o);
}
const hipFwd = (r, K) => {
  if (K.zf === undefined && r.sw) {
    const g = r.sw.geometry || (r.sw.children[0] && r.sw.children[0].geometry);
    if (!g) return 0;
    g.boundingBox || g.computeBoundingBox();
    K.zf = clamp(((g.boundingBox.min.z + g.boundingBox.max.z) / 2) * K.s + 0.045, 0.02, 0.17);
  }
  return K.zf || 0;
};
const cBasis = (q, y, x) => {
  // y: to the tip, x: about where the flat side looks
  _cX.copy(x).addScaledVector(y, -x.dot(y)).normalize();
  _cZ.crossVectors(_cX, y);
  return q.setFromRotationMatrix(_cM.makeBasis(_cX, y, _cZ));
};
// m 1: the blade of her right hand, -1 the left one. Fills p and q in her own space, returns how it is carried
function stowAt(r, m, p, q) {
  const K = CARRY[r.swk] || CARRY0, b = backOf(r), S = r.sg, U = r.U, mv = r.cmv || 0;
  if (K.hip) {
    // on the outside of the hip, a little behind the seam, edge to the back. It trails when she runs
    // a curved blade hangs with its curve round the thigh: its middle sits on the seam, not its grip
    p.set(-(b.h + 0.012) * m, K.y * U, hipFwd(r, K)).applyQuaternion(r.c[0]).add(r.p[0]);
    _cD.set(-0.06 * m, -1, -0.04 - 0.4 * mv - (S ? clamp(S.a, -0.25, 0.7) * 0.6 : 0)).normalize().applyQuaternion(r.c[0]);
    _cN.set(1, 0, 0).applyQuaternion(r.c[0]);
    cBasis(q, _cD, _cN);
    // Z must look behind her
    if (_cZ.dot(_cL.set(0, 0, -1).applyQuaternion(r.c[0])) < 0) cBasis(q, _cD, _cN.negate());
    return K;
  }
  if (K.sh) {
    // through the belt on her left, the grip in front, the tip low behind her
    p.set(b.h + 0.045, 0.07 * U, 0.12).applyQuaternion(r.c[0]).add(r.p[0]);
    _cD.set(0.16, -0.5 + 0.12 * mv, -0.86 + (S ? S.b * 0.1 : 0)).normalize().applyQuaternion(r.c[0]);
    cBasis(q, _cD, _cN.set(1, 0, 0).applyQuaternion(r.c[0]));
    if (_cZ.y < 0) cBasis(q, _cD, _cN.negate());
    return K;
  }
  // flat on her back: one point between the shoulder blades, one behind her hips, and the blade lies on the line through them, turned off the spine
  const o = K.o + 0.012;
  _cA.set(0, 0.1 * U, -(b.c + o)).applyQuaternion(r.c[B.chest]).add(r.p[B.chest]);
  _cL.set(0, -0.03 * U, -(b.b + o)).applyQuaternion(r.c[0]).add(r.p[0]);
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
  const K = CARRY[r.swk] || CARRY0, k = lerp(K.s || r.big, r.big, D);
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
    _cD.set(-0.2 * m, 0.62, -0.76).normalize().applyQuaternion(r.c[B.chest]);
    _cqm.copy(_cq2.setFromUnitVectors(_cN.set(0, 1, 0).applyQuaternion(_cq), _cD).multiply(_cq));
    if (e < 0.5) s.quaternion.copy(_cq).slerp(_cqm, sst(e / 0.5));
    else s.quaternion.copy(_cqm).slerp(qh, sst((e - 0.5) / 0.5));
    s.position.y += Math.sin(e * Math.PI) * 0.12;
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
  const K = CARRY[r.swk], on = !!(K && K.hip) && r.sw.visible && !(r === RG && fpv()) && !r.noW;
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
