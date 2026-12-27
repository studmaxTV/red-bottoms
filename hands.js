// hands.js: real hands. Fifteen joints each, one shape for every girl, tinted from her own skin or glove.
// The closed fist that is sculpted on each body is taken out and one of these goes on the wrist instead
"use strict";
const HGIRL = /^(ribs|vesper|mask|riot|knox|spine|fang|ash|encore)(_\d)?$|^~/;
// finger: where the knuckle sits [x to the thumb side, y along the hand, z to the back], how long each part is, how thick
const HF = [
  { k: [0.029, 0.086, 0.001], l: [0.036, 0.023, 0.019], r: 0.0088, s: 5 },
  { k: [0.0098, 0.09, 0.003], l: [0.04, 0.026, 0.02], r: 0.0092, s: 1 },
  { k: [-0.0095, 0.086, 0.002], l: [0.037, 0.024, 0.02], r: 0.0088, s: -3 },
  { k: [-0.0275, 0.078, -0.001], l: [0.029, 0.018, 0.017], r: 0.0076, s: -8 },
];
const HT = { k: [0.021, 0.022, -0.006], d: V3(0.72, 0.66, -0.24).normalize(), l: [0.042, 0.032, 0.025], r: 0.0108 };
const HBN = 16; // 0 palm, then three for each finger, then three for the thumb
let HGEO = null;
function handGeo() {
  if (HGEO) return HGEO;
  const P_ = [], U_ = [], C_ = [], I_ = [], BI = [], BW = [], IX = [];
  const SKIN = [0.17, 0.5], NAIL = [0.83, 0.5];
  const vert = (x, y, z, uv, b0, b1, w, a) => (P_.push(x, y, z), U_.push(...uv), C_.push(255, 255, 255, a), BI.push(b0, b1), BW.push(w, 1 - w), P_.length / 3 - 1);
  // a tube of rings. ring: { c, r, r2, b0, b1, w }
  const tube = (R, dir, n, uv, a) => {
    const up = Math.abs(dir.z) > 0.9 ? V3(1, 0, 0) : V3(0, 0, 1), X = V3().crossVectors(dir, up).normalize(), Z = V3().crossVectors(X, dir).normalize(), L = [];
    for (const q of R) {
      const r = [];
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5) / n) * Math.PI * 2, c = Math.cos(t) * q.r, s = Math.sin(t) * (q.r2 ?? q.r);
        r.push(vert(q.c.x + X.x * c + Z.x * s, q.c.y + X.y * c + Z.y * s, q.c.z + X.z * c + Z.z * s, uv, q.b0, q.b1 ?? q.b0, q.w ?? 1, a));
      }
      L.push(r);
    }
    for (let j = 0; j < L.length - 1; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; IX.push(L[j][i], L[j][k], L[j + 1][k], L[j][i], L[j + 1][k], L[j + 1][i]); }
    const e = L[L.length - 1], q = R[R.length - 1], t = vert(q.c.x + dir.x * q.r * 0.5, q.c.y + dir.y * q.r * 0.5, q.c.z + dir.z * q.r * 0.5, uv, q.b0, q.b1 ?? q.b0, q.w ?? 1, a);
    for (let i = 0; i < n; i++) IX.push(e[i], e[(i + 1) % n], t);
  };
  const Y1 = V3(0, 1, 0);
  // palm: wrist, heel of the hand, middle, knuckles
  tube([
    { c: V3(0, -0.022, 0), r: 0.021, r2: 0.0165, b0: 0 }, { c: V3(0, 0.002, 0), r: 0.0225, r2: 0.0165, b0: 0 }, { c: V3(0.0015, 0.024, -0.001), r: 0.0325, r2: 0.0165, b0: 0 },
    { c: V3(0.001, 0.055, 0), r: 0.0385, r2: 0.0145, b0: 0 }, { c: V3(0.0008, 0.079, 0.001), r: 0.0385, r2: 0.012, b0: 0 }, { c: V3(0.001, 0.09, 0.001), r: 0.03, r2: 0.0075, b0: 0 },
  ], Y1, 10, SKIN, 40);
  const finger = (k, d, l, r, b, n) => {
    const at = (s) => V3(...k).addScaledVector(d, s), a = l[0], c = a + l[1], e = c + l[2];
    tube([
      { c: at(-0.012), r: r * 1.02, b0: 0 }, { c: at(0), r: r * 1.12, b0: 0, b1: b, w: 0.5 }, { c: at(a * 0.5), r: r * 0.98, b0: b },
      { c: at(a - 0.003), r: r, b0: b }, { c: at(a), r: r * 1.04, b0: b, b1: b + 1, w: 0.5 }, { c: at(a + l[1] * 0.55), r: r * 0.9, b0: b + 1 },
      { c: at(c), r: r * 0.93, b0: b + 1, b1: b + 2, w: 0.5 }, { c: at(c + l[2] * 0.6), r: r * 0.8, b0: b + 2 }, { c: at(e), r: r * 0.5, b0: b + 2 },
    ], d, n, SKIN, 40);
    // the nail: a stiletto
    const X = V3().crossVectors(d, V3(0, 0, 1)).normalize(), Z = V3().crossVectors(X, d).normalize(), o = (s, x, z) => at(s).addScaledVector(X, x).addScaledVector(Z, z), q = [o(c + l[2] * 0.35, -r * 0.62, r * 0.72), o(c + l[2] * 0.35, r * 0.62, r * 0.72), o(e, r * 0.6, r * 0.42), o(e + 0.019, 0, -r * 0.12), o(e, -r * 0.6, r * 0.42), o(c + l[2] * 0.75, 0, r * 1.12)].map((v) => vert(v.x, v.y, v.z, NAIL, b + 2, b + 2, 1, 200));
    IX.push(q[0], q[1], q[5], q[1], q[2], q[5], q[2], q[3], q[5], q[3], q[4], q[5], q[4], q[0], q[5], q[2], q[4], q[3]);
  };
  HF.forEach((f, i) => finger(f.k, Y1, f.l, f.r, 1 + i * 3, 6));
  finger(HT.k, HT.d, HT.l, HT.r, 13, 6);
  const mk = (m) => {
    const g = new T3.BufferGeometry(), p = new Float32Array(P_);
    let ix = IX.slice();
    if (m) {
      for (let i = 0; i < p.length; i += 3) p[i] = -p[i];
      for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]];
    }
    g.setAttribute("position", new T3.BufferAttribute(p, 3));
    g.setAttribute("uv", new T3.BufferAttribute(new Float32Array(U_), 2));
    g.setAttribute("acol", new T3.BufferAttribute(new Uint8Array(C_), 4, true));
    g.setAttribute("bi", new T3.BufferAttribute(new Float32Array(BI), 2));
    g.setAttribute("bw", new T3.BufferAttribute(new Float32Array(BW), 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    // which way round the triangles go decides which side is lit
    const n = g.attributes.normal, q = V3();
    let s = 0;
    for (let i = 0; i < 60; i++) s += Math.sign(n.getZ(i) * (p[i * 3 + 2] || 0));
    if (s < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]]; g.setIndex(ix); g.computeVertexNormals(); }
    return g;
  };
  return (HGEO = [mk(0), mk(1)]);
}
// ---------------------------------------------------------------- the body without its fists, and the colour of her hand
const _hx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
function bare(a, any) {
  if (a.gh !== undefined) return a.gh;
  a.gh = null;
  try {
    const g = a.g, bi = g.attributes.bi.array, bw = g.attributes.bw.array, p = g.attributes.position.array, uv = g.attributes.uv, ix = g.index.array, on = (i) => (bw[i * 2] >= bw[i * 2 + 1] ? bi[i * 2] : bi[i * 2 + 1]);
    // spiked gloves and claws stay as they are
    const h = V3(...a.bones[7].h), d = V3(...a.bones[7].t).sub(h), L = d.length(), v = V3();
    d.normalize();
    let far = 0;
    const pts = [];
    for (let i = 0; i < p.length / 3; i++) if (on(i) === 7) {
      v.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]).sub(h);
      const s = v.dot(d);
      far = Math.max(far, Math.sqrt(Math.max(0, v.lengthSq() - s * s)), s - L);
      if (s > L * 0.35) pts.push(i);
    }
    if ((far > L * 1.02 && !any) || pts.length < 8) return null;
    const im = a.tex.image, W_ = im.width, H_ = im.height;
    let D = im.data;
    if (!D) {
      _hx.canvas.width = W_;
      _hx.canvas.height = H_;
      _hx.drawImage(im, 0, 0);
      D = _hx.getImageData(0, 0, W_, H_).data;
    }
    const C = [];
    for (const i of pts) {
      const o = (clamp((uv.getY(i) * H_) | 0, 0, H_ - 1) * W_ + clamp((uv.getX(i) * W_) | 0, 0, W_ - 1)) * 4;
      if (D[o + 3] > 120) C.push([D[o], D[o + 1], D[o + 2]]);
    }
    if (!C.length) return null;
    C.sort((x, y) => x[0] + x[1] + x[2] - y[0] - y[1] - y[2]);
    const m = C[(C.length * 0.62) | 0], t = new Uint8Array([...m, 255, ...m.map((q) => q * 0.6), 255, 196, 14, 34, 255]), T = new T3.DataTexture(t, 3, 1, T3.RGBAFormat);
    T.magFilter = T.minFilter = T3.NearestFilter;
    T.needsUpdate = true;
    const out = [];
    for (let i = 0; i < ix.length; i += 3) {
      const q = [on(ix[i]), on(ix[i + 1]), on(ix[i + 2])];
      if (q.every((b) => b === 7) || q.every((b) => b === 13)) continue;
      out.push(ix[i], ix[i + 1], ix[i + 2]);
    }
    const n = new T3.BufferGeometry();
    for (const k in g.attributes) n.setAttribute(k, g.attributes[k]);
    n.setIndex(new T3.BufferAttribute(new (p.length / 3 < 65536 ? Uint16Array : Uint32Array)(out), 1));
    n.boundingSphere = g.boundingSphere;
    n.lo = g.lo;
    a.gh = { g: n, tex: T, k: L / 0.0922 };
  } catch (e) {
    console.log("hands", e.message);
  }
  return a.gh;
}
// spikes, plates and claws that a glove puts on the hand: carried by the palm and the finger joints
function knuckles(a, s, m, mat, k) {
  const g = a.g.kn;
  if (!g.geo) {
    const b = a.bones[7], h = V3(...b.h), Y = V3(...b.t).sub(h).normalize(), Z = V3(0.5, 0.83, 0.33), n = g.p.length / 3, v = V3();
    Z.addScaledVector(Y, -Z.dot(Y)).normalize();
    const X = V3().crossVectors(Y, Z), p = new Float32Array(n * 3), q = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      v.set(g.p[i * 3], g.p[i * 3 + 1], g.p[i * 3 + 2]).sub(h).divideScalar(k);
      p[i * 3] = v.dot(X); p[i * 3 + 1] = v.dot(Y); p[i * 3 + 2] = v.dot(Z);
      v.set(g.n[i * 3], g.n[i * 3 + 1], g.n[i * 3 + 2]);
      q[i * 3] = v.dot(X); q[i * 3 + 1] = v.dot(Y); q[i * 3 + 2] = v.dot(Z);
    }
    g.geo = [1, -1].map((e) => {
      const o = new T3.BufferGeometry(), f = (z) => z.map((x, i) => (i % 3 ? x : x * e)), ix = [...Array(n).keys()];
      if (e < 0) for (let i = 0; i < n; i += 3) (ix[i + 1] = i + 2), (ix[i + 2] = i + 1);
      o.setAttribute("position", new T3.BufferAttribute(f(p), 3)); o.setAttribute("normal", new T3.BufferAttribute(f(q), 3));
      o.setAttribute("uv", new T3.BufferAttribute(g.u, 2)); o.setAttribute("acol", new T3.BufferAttribute(g.c, 4, true));
      o.setAttribute("bi", new T3.BufferAttribute(g.bi, 2)); o.setAttribute("bw", new T3.BufferAttribute(g.bw, 2));
      o.setIndex(ix);
      return o;
    });
  }
  const w = new T3.Mesh(g.geo[s], ps2(a.tex, { skin: 1 }));
  for (const u of ["uRim", "uFlash", "uTint", "uGlow", "uDis", "uAlpha"]) w.material.uniforms[u] = mat.uniforms[u];
  w.material.uniforms.bones = m.material.uniforms.bones;
  w.frustumCulled = false;
  return w;
}
function handsOn(r) {
  if (!HGIRL.test(r.k)) return;
  const a = A[r.k], b = bare(a, /^(spine|knox)/.test(r.k));
  if (!b) return;
  r.mesh.geometry = b.g;
  r.hn = [0, 1].map((s) => {
    const m = new T3.Mesh(handGeo()[s], ps2(b.tex, { skin: 1 }));
    // the light on her is the light on her hands
    for (const k of ["uRim", "uFlash", "uTint", "uGlow", "uDis", "uAlpha"]) m.material.uniforms[k] = r.mat.uniforms[k];
    m.frustumCulled = false;
    m.scale.setScalar(b.k * 1.2);
    r.root.add(m);
    if (a.g.kn) m.add(knuckles(a, s, m, r.mat, b.k * 1.2));
    return { m, s, f: Float32Array.from(HP.relax), v: new Float32Array(12), q: new T3.Quaternion(), ok: 0, sd: Math.random() * 9 };
  });
}
// ---------------------------------------------------------------- shapes. For each finger: knuckle, then the rest. Then spread, thumb down, thumb curl, thumb across
const HP = {
  relax: [16, 22, 24, 30, 30, 36, 35, 40, 0.5, 8, 16, 14],
  soft: [6, 12, 12, 18, 20, 26, 28, 32, 1.2, 0, 8, 6],
  open: [-6, 4, -4, 4, -3, 5, -2, 8, 2.4, -14, 2, -16],
  flat: [2, 5, 3, 5, 3, 6, 3, 7, 0.1, -2, 4, 4],
  fist: [80, 92, 82, 94, 82, 94, 80, 92, 0, 34, 46, 46],
  grip: [58, 66, 62, 70, 66, 72, 70, 74, 0, 26, 30, 44],
  gun: [16, 38, 62, 74, 66, 76, 68, 78, 0.2, 16, 14, 24],
  point: [-2, 3, 76, 90, 80, 92, 78, 90, 0, 30, 40, 44],
  thumb: [30, 40, 34, 44, 38, 48, 42, 52, 0.2, -34, -8, -30],
  ell: [-6, 0, 82, 94, 84, 95, 82, 92, 0, -30, -4, -46],
  pinch: [44, 46, 50, 52, 26, 30, 10, 16, 1, 26, 22, 42],
  claw: [4, 58, 4, 60, 6, 60, 8, 58, 2, 4, 40, 10],
  ring: [48, 52, 8, 14, 4, 10, 0, 8, 1.8, 22, 26, 36],
  fore: [46, 58, 48, 60, 50, 62, 52, 64, 0.3, 6, 10, 10],
  over: [52, 62, 54, 64, 56, 66, 58, 66, 0, 10, 16, 20],
  lay: [14, 22, 14, 24, 16, 26, 20, 28, 0.6, 4, 10, 6],
  cup: [26, 34, 28, 36, 30, 38, 32, 40, 0.3, 12, 18, 30],
};
// ---------------------------------------------------------------- where a hand belongs on every gun. Seen from the gun: z along the barrel, y up.
// g: the middle of the grip, l: how far the bottom of the grip leans back, f: the place under the barrel for the other hand (none: that hand goes round the first one)
const GHOLD = {
  revolver: { g: [-0.071, -0.024], l: 0.45 }, blick: { g: [-0.058, -0.04], l: 0.24 }, drumblick: { g: [-0.05, -0.032], l: 0.24 }, smg: { g: [-0.015, -0.03], l: 0 },
  rifle: { g: [-0.026, -0.042], l: 0.08, f: [0.28, 0.02] }, dmr: { g: [-0.046, -0.026], l: 0.25, f: [0.26, 0.05] }, lmg: { g: [-0.03, -0.042], l: 0.08, f: [0.36, 0.035] },
  shotgun: { g: [-0.122, -0.022], l: 0.4, f: [0.2, 0.045] }, sweeper: { g: [-0.063, -0.034], l: 0.08, f: [0.31, 0.03] }, cannon: { g: [-0.052, -0.04], l: 0.24, f: [0.24, 0.0] },
  sniper: { g: [-0.067, -0.02], l: 0.12, f: [0.2, 0.04] }, stake: { g: [-0.06, -0.038], l: 0.1, f: [0.215, 0.03] }, jackgun: { g: [-0.035, -0.04], l: 0.12, f: [0.22, 0.02] },
  handcannon: { g: [-0.075, -0.034], l: 0.16 }, coachgun: { g: [-0.115, -0.024], l: 0.28, f: [0.14, 0.045] }, lever: { g: [-0.075, 0.02], l: 0.5, f: [0.3, 0.045] },
  bonebow: { g: [-0.048, -0.042], l: 0.18, f: [0.2, 0.035] }, nailer: { g: [-0.042, -0.026], l: 0.12 }, gatling: { g: [-0.06, -0.068], l: 0.1, f: [0.33, 0.02] },
  eyegun: { g: [-0.054, -0.048], l: 0.1, f: [0.2, 0.035] }, bellgun: { g: [-0.054, -0.046], l: 0.1, f: [0.12, 0.0] }, organ: { g: [-0.056, -0.085], l: 0.15, f: [0.22, -0.02] },
  flare: { g: [-0.067, -0.032], l: 0.28 }, harpoon: { g: [-0.048, -0.038], l: 0.25, f: [0.34, 0.05] },
};
const gholdOf = (k) => GHOLD[k] || (/blick/.test(k) ? GHOLD.blick : GHOLD.rifle);
const _gvA = V3(), _gvB = V3(), _gvC = V3(), _gvD = V3(), _gvQ = new T3.Quaternion(), _gvN = V3(), _gvY = V3();
// the other hand: under the barrel, or round the hand that holds the pistol. Runs inside solve, before the bones go to the screen
// the springs of the arms never learn about it: before the next step they get their own pose back
function foreUndo(r) {
  if (!r.fSv || !r.fOn) return;
  for (let i = 0; i < 6; i++) r.c[(i < 3 ? B.uaL : B.uaR) + (i % 3)].copy(r.fSv[i]);
  r.fOn = 0;
}
function foreLock(r) {
  r.fw = 0;
  if (r.shL) r.shL.set(0, 0, 0);
  // in the menu the pose has put this hand where it belongs already
  if (r.glam) return;
  const m = r.gun && r.gun[0];
  if (!r.hn || !m || !m.visible || r.gun.length > 1 || r.noW || (r.stiff && r !== RG) || !r.gLast || r.gLast !== r.gk || (r.hs || 0) > 0.05 || (r.fg && r.fg[0] && !r.glam)) return;
  const G_ = gholdOf(r.gk), c = r.c, h = r.h, s = r.hn[0].m.scale.x, S = m.scale.x, u = B.uaL, l = u + 1;
  // the right hand now, measured from her chest; the gun rides on it the way it did a moment ago
  const R_ = _gvA.subVectors(h[B.uaR], h[B.chest]).applyQuaternion(c[B.chest]);
  R_.add(_gvB.subVectors(h[B.laR], h[B.uaR]).applyQuaternion(c[B.uaR])).add(_gvB.subVectors(h[B.haR], h[B.laR]).applyQuaternion(c[B.laR]));
  const q = m.quaternion, at = _gvC, Y = _gvY, N = _gvN;
  if (G_.f) {
    // palm up under it, fingers round the far side
    at.set(0, G_.f[1], Math.min(G_.f[0], (GUNS[r.gk].mz || 1) * 0.7)).multiplyScalar(S).applyQuaternion(q);
    Y.set(-0.72, 0.12, 0.6).normalize().applyQuaternion(q);
    N.set(0.25, -1, 0.1).applyQuaternion(q);
    at.addScaledVector(N, 0.014 * s).addScaledVector(Y, -0.06 * s);
  } else {
    at.set(0, G_.g[1] - 0.012, G_.g[0]).multiplyScalar(S).applyQuaternion(q);
    Y.set(-0.42, 0.05, 0.9).normalize().applyQuaternion(q);
    N.set(0.95, -0.1, 0.4).applyQuaternion(q);
    at.addScaledVector(N, 0.05 * s).addScaledVector(Y, -0.07 * s);
  }
  at.add(r.gOff).add(R_);
  const own_ = r === RG && r.stiff && r.tagA === "rel";
  if (own_) at.addScaledVector(_gvB.set(0.1, -0.24, -0.06), r.fpR || 0);
  const o = _gvD.subVectors(h[u], h[B.chest]).applyQuaternion(c[B.chest]), aimed = own_ || r.tagA === "aim";
  // through her own eyes only the forearms are seen: the shoulder comes along as far as the hand needs to really hold the gun
  if (r === RG && r.stiff && aimed) {
    r.shL = r.shL || V3();
    r.shL.subVectors(at, o);
    if (r.shL.length() > (r.len[u] + r.len[l]) * 0.9) {
      // from low on her left, nearly straight, so the elbow stays below the picture
      r.shL.addScaledVector(_gvB.set(0.42, -0.62, -0.66).normalize(), (r.len[u] + r.len[l]) * 0.97);
      o.add(r.shL);
    } else r.shL.set(0, 0, 0);
  }
  // where the pose already has this hand: near the gun means it is meant to be on it
  _gvB.subVectors(h[l], h[u]).applyQuaternion(c[u]);
  const ex = _gvB.x, ey = _gvB.y, ez = _gvB.z;
  _gvB.add(_hv.subVectors(h[l + 1], h[l]).applyQuaternion(c[l])).add(o);
  const a = r.len[u], b = r.len[l], d = _gvB.distanceTo(at), near_ = r.glam ? (r.glam.f ? 1 : 0) : aimed ? 1 : 1 - ramp(d, 0.2, 0.36);
  // arms too short for it: she takes the gun in closer, and the other hand comes back along the barrel
  let pull = 0;
  if (near_ > 0) {
    _gvB.set(0, 0, -1).applyQuaternion(q);
    const lim = r.glam ? 0 : aimed ? (r === RG && fpv() ? 0.12 : 0.62) : 0.12;
    if (G_.f) for (let i = 0; i < (r.glam ? 9 : 5) && at.distanceTo(o) > (a + b) * 0.94; i++) at.addScaledVector(_gvB, Math.min(G_.f[0], 0.3) * 0.07 * S);
    while (pull < lim && at.distanceTo(o) > (a + b) * 0.95) (pull += 0.02), at.addScaledVector(_gvB, 0.02);
  }
  const far = at.distanceTo(o) / (a + b), to = near_ * (1 - ramp(far, 1.0, 1.08));
  r.fwS = lerp(r.fwS || 0, to, r.warm ? 1 : 0.35);
  const w = r.fwS;
  if (w < 0.02) return;
  r.fSv = r.fSv || [0, 1, 2, 3, 4, 5].map(() => new T3.Quaternion());
  for (let i = 0; i < 6; i++) r.fSv[i].copy(c[(i < 3 ? B.uaL : B.uaR) + (i % 3)]);
  r.fOn = 1;
  const set = (i, v, end) => {
    _hvP.copy(r.rd[i]).applyQuaternion(c[i]);
    _hvU.setFromUnitVectors(_hvP, v);
    if (w < 1) _hvU.slerp(_gvQ.identity(), 1 - w);
    for (let j = i; j < end; j++) c[j].premultiply(_hvU).normalize();
  };
  r.pl_ = lerp(r.pl_ || 0, pull, r.warm ? 1 : 0.35);
  if (r.pl_ > 0.004) {
    const p = B.uaR, sR = _gvA.clone().addScaledVector(_gvB.set(0, 0, -1).applyQuaternion(q), r.pl_), oR = _hv.subVectors(h[p], h[B.chest]).applyQuaternion(c[B.chest]).clone(), hq = _gvQ.copy(c[p + 2]).clone();
    twoBone(oR, sR, r.len[p], r.len[p + 1], -0.55, -0.8, -0.2, _hvE, _hvW2);
    const f = _hvW2.clone();
    set(p, _hvE, p + 3);
    set(p + 1, f, p + 3);
    c[p + 2].copy(hq);
  }
  twoBone(o, at, a, b, ex + 0.1, ey - 0.08, ez, _hvE, _hvW2);
  set(u, _hvE, u + 3);
  set(l, _hvW2, u + 3);
  set(l + 1, _gvB.copy(_hvW2).multiplyScalar(0.6).addScaledVector(Y, 0.6).normalize(), u + 3);
  r.fw = w;
  r.fY = (r.fY || V3()).copy(Y);
  r.fN = (r.fN || V3()).copy(N);
}
// the gun goes into the fist, never the other way round: its grip sits in the middle of the closed fingers
function gunSeat(r, h, gun, i) {
  const G_ = gholdOf(r.gk), s = h.m.scale.x;
  _gvA.set(0, 0.066, -0.026).multiplyScalar(s).applyQuaternion(h.q).add(h.m.position);
  gun.position.copy(_gvA).sub(_gvB.set(0, G_.g[1], G_.g[0]).multiplyScalar(gun.scale.x).applyQuaternion(gun.quaternion));
  if (!i) (r.gOff = r.gOff || V3()).subVectors(gun.position, r.p[B.haR]), (r.gLast = r.gk);
}
const _hb = [new T3.Matrix4(), new T3.Matrix4(), new T3.Matrix4()], _hr = new T3.Quaternion(), _hr2 = new T3.Quaternion(), _hv = V3(), _hv2 = V3(), _hX = V3(), _hY = V3(), _hZ = V3(), _hM = new T3.Matrix4(), _hQ = new T3.Quaternion(), _hS = V3(1, 1, 1);
const _tA = V3().crossVectors(HT.d, V3(-0.35, 0.55, -0.76)).normalize(), _tO = V3(0.15, 0.95, 0.1).normalize();
const X1_ = V3(1, 0, 0), Z1_ = V3(0, 0, 1);
// turn m about the point p
const spin = (m, q, p) => { _hv.copy(p).applyQuaternion(q).negate().add(p); return m.compose(_hv, q, _hS); };
function curl(h) {
  const Bn = h.m.material.uniforms.bones.value, f = h.f, set = (i, m) => { const e = Bn[i].elements; for (let j = 0; j < 16; j++) e[j] = m.elements[j]; if (h.s) { e[1] = -e[1]; e[2] = -e[2]; e[4] = -e[4]; e[8] = -e[8]; e[12] = -e[12]; } };
  Bn[0].identity();
  for (let i = 0; i < 4; i++) {
    const F_ = HF[i], k = _hv2.set(...F_.k), b = 1 + i * 3;
    _hr.setFromAxisAngle(X1_, -f[i * 2] * D2R);
    _hr2.setFromAxisAngle(Z1_, -F_.s * f[8] * D2R * 1.5 * (1 - clamp(f[i * 2] / 70, 0, 1)));
    spin(_hb[0], _hr2.multiply(_hr), k);
    set(b, _hb[0]);
    _hr.setFromAxisAngle(X1_, -f[i * 2 + 1] * D2R);
    k.y += F_.l[0];
    spin(_hM, _hr, k);
    _hb[1].multiplyMatrices(_hb[0], _hM);
    set(b + 1, _hb[1]);
    _hr.setFromAxisAngle(X1_, -f[i * 2 + 1] * 0.68 * D2R);
    k.y += F_.l[1];
    spin(_hM, _hr, k);
    _hb[2].multiplyMatrices(_hb[1], _hM);
    set(b + 2, _hb[2]);
  }
  const k = _hv2.set(...HT.k);
  _hr.setFromAxisAngle(_tA, f[9] * D2R);
  _hr2.setFromAxisAngle(_tO, f[11] * D2R);
  spin(_hb[0], _hr2.multiply(_hr), k);
  set(13, _hb[0]);
  _hr.setFromAxisAngle(_tA, f[10] * D2R);
  k.addScaledVector(HT.d, HT.l[0]);
  spin(_hM, _hr, k);
  _hb[1].multiplyMatrices(_hb[0], _hM);
  set(14, _hb[1]);
  k.addScaledVector(HT.d, HT.l[1]);
  spin(_hM, _hr, k);
  _hb[2].multiplyMatrices(_hb[1], _hM);
  set(15, _hb[2]);
}
// put a hand on her wrist. y: along the fingers, n: out of the back of the hand
function handQ(o, y, n, right) {
  _hY.copy(y).normalize();
  _hZ.copy(n).addScaledVector(_hY, -n.dot(_hY));
  if (_hZ.lengthSq() < 1e-5) _hZ.set(right ? -0.3 : 0.3, 0.3, 0.9).addScaledVector(_hY, -_hY.z);
  _hZ.normalize();
  _hX.crossVectors(_hY, _hZ);
  return o.setFromRotationMatrix(_hM.makeBasis(_hX, _hY, _hZ));
}
const _hBack = V3(), _hAx = V3(), _hT = V3(), _hq0 = new T3.Quaternion();
// what each hand is doing right now. r.fg = [left, right] from an emote: { f: shape or numbers, y, n }
function handsTick(r, armed) {
  if (!r.hn) return;
  const dt = clamp(G.time - (r.hnT ?? G.time), 0, 0.05), snap = r.hnT === undefined || (dt === 0 && !r.hn[0].ok);
  r.hnT = G.time;
  for (const h of r.hn) {
    const right = h.s, ha = right ? B.haR : B.haL, e = !(armed && r.fist && r.glam) && r.fg && r.fg[right];
    h.m.visible = !r.hid[ha] && r.mesh.visible;
    if (!h.m.visible) { h.ok = 0; continue; }
    // the axis of the hand and its back, carried by the wrist
    _hAx.copy(r.rd[ha]).applyQuaternion(r.c[ha]).normalize();
    _hBack.set(right ? -0.5 : 0.5, 0.83, 0.33).applyQuaternion(r.c[ha]);
    let P_ = HP.relax, held = null, seat = null;
    const gun = !r.noW && r.gun && r.gun[right ? 0 : 1], sw = r.noW ? null : right || r.gw > 0.6 || r.pg > 1 ? r.sw : r.sw2, gin = gun && gun.visible && (r.hs || 0) < 0.45 && !armed, one = right || (r.gun && r.gun.length > 1);
    if (e) P_ = typeof e.f === "string" ? HP[e.f] : e.f;
    else if (armed && r.fist) P_ = HP.fist;
    else if (sw && sw.visible && !r.ab && (r.dk || 0) > 0.2) (P_ = HP.grip), (held = sw);
    else if (gin && one) (P_ = HP.gun), (held = seat = gun);
    else if (!right && !r.noW && gin && r.lh2) P_ = HP.cup;
    else if (r.tagA === "sheath" || r.tagA === "draw") P_ = HP.soft;
    else if (r.gait || r.sp > 9) P_ = HP.cup;
    if (!right && r.fw > 0.3 && !(e && e.y)) {
      // on the gun: the hand lies the way the gun wants it
      P_ = gholdOf(r.gk).f ? HP.fore : HP.over;
      handQ(_hq0, _hv2.copy(_hAx).multiplyScalar(0.35).add(r.fY), r.fN, right);
    } else if (seat) {
      // she only plays with it: the gun gives way before the wrist does
      if (!r.glam && /^fid/.test(r.tagA)) {
        // a long one runs from one hand to the other, not up past her face. Her own left arm counts, not where the gun has pulled it
        if (r.gun.length < 2 && GUNS[r.gk].pose !== "pistol") {
          const u = B.uaL, q = (i) => (r.fOn && r.fSv ? r.fSv[i - u] : r.c[i]);
          _hv2.copy(r.p[u]).add(_hv.subVectors(r.h[u + 1], r.h[u]).applyQuaternion(q(u))).add(_hv.subVectors(r.h[u + 2], r.h[u + 1]).applyQuaternion(q(u + 1)));
          _hv2.sub(r.p[ha]).normalize();
          const w = 1 - ramp(Math.acos(clamp(_hv2.dot(_hAx), -1, 1)), 0.95, 1.35);
          if (w > 0) seat.quaternion.slerp(_hr.setFromUnitVectors(Z1_, _hv2), w);
        }
        _hv2.set(0, 0, 1).applyQuaternion(seat.quaternion);
        const b = Math.acos(clamp(_hv2.dot(_hAx), -1, 1));
        if (b > 0.42 && b < 3.1) {
          _hr.setFromAxisAngle(_hv.crossVectors(_hv2, _hAx).normalize(), b - 0.42);
          seat.quaternion.premultiply(_hr);
          if (seat.aim) seat.aim.applyQuaternion(_hr);
        }
      }
      // round the grip: knuckles along the barrel, thumb up the handle, as far as a wrist can bend
      _hT.set(0, 1, gholdOf(r.gk).l).normalize().applyQuaternion(seat.quaternion);
      _hv2.set(0, 0, 1).applyQuaternion(seat.quaternion);
      const a = Math.acos(clamp(_hv2.dot(_hAx), -1, 1));
      if (a > 1.2) _hv2.lerp(_hAx, clamp((a - 1.2) / a, 0, 0.8));
      _hv2.addScaledVector(_hT, -_hv2.dot(_hT)).normalize();
      if (right) _hT.negate();
      _hBack.crossVectors(_hT, _hv2);
      handQ(_hq0, _hv2, _hBack, right);
    } else if (e && e.y) handQ(_hq0, e.y, e.n || _hBack, right);
    else if (held) {
      // the handle runs through the fist, thumb towards the blade or the sights
      _hT.set(0, 1, 0).applyQuaternion(held.quaternion);
      _hT.addScaledVector(_hAx, -_hT.dot(_hAx));
      if (_hT.lengthSq() < 0.02) handQ(_hq0, _hAx, _hBack, right);
      else {
        _hT.normalize();
        // a blade that stands on its tip: the thumb is on the other side
        if (right !== !!(r.pg && r.pd && r.swk !== "gscythe")) _hT.negate();
        _hBack.crossVectors(_hT, _hAx);
        handQ(_hq0, _hAx, _hBack, right);
      }
    } else handQ(_hq0, _hAx, _hBack, right);
    if (snap || !h.ok) (h.q.copy(_hq0), h.f.set(P_));
    else h.q.slerp(_hq0, 1 - Math.exp(-dt * (held ? 45 : 26)));
    h.ok = 1;
    // every finger on its own little spring, the small one last
    for (let i = 0; i < 12; i++) {
      const fi = i < 8 ? i >> 1 : 0, w = (held ? 34 : 25) - fi * 3 - (i & 1 && i < 8 ? 3 : 0), to = P_[i] + (i < 8 && !held ? 2.6 * Math.sin(G.time * 1.7 + h.sd + fi * 0.8) : 0);
      h.v[i] += ((to - h.f[i]) * w * w - 1.55 * w * h.v[i]) * dt;
      h.f[i] += h.v[i] * dt;
    }
    curl(h);
    h.m.quaternion.copy(h.q);
    h.m.position.copy(r.p[ha]);
    // what she holds sits in the fingers, not inside the bones
    if (seat) gunSeat(r, h, seat, right ? 0 : 1);
    else if (held) h.m.position.addScaledVector(_hZ.set(0, 0, 1).applyQuaternion(h.q), 0.02 * r.U);
    h.held = !!(seat || held || (!right && r.fw > 0.3 && !(e && e.y)));
    h.dt = dt;
  }
  // both hands are where they are going to be: now no finger goes through anything (bodymap.js)
  for (const h of r.hn) if (h.ok && h.m.visible) fingerRule(r, h, h.held);
}
