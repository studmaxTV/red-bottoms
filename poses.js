// poses.js: how each girl shows herself off, in the classes menu and on the class cards. One body per girl, and what her arms do depends on what she holds.
// Everything in metres on a girl of normal size: x to her left, y up, z towards you
"use strict";
// h: hips [tilt, turn], s: spine [tilt, back or forward], c: chest [turn, tilt], n: head [turn, nod, tilt]
// L, R: thigh and shin directions, f: feet [pitch, turn] left and right
// p one pistol, d two pistols, l long gun, b blade, a empty hands on the class cards: the name of a way to hold it (GLH)
const GLAM = {
  // points it straight at you, one hip out
  ribs: { h: [11, 16], s: [-13, -5], c: [-8, 7], n: [-4, 8, 15], L: [0.3, -1, 0.2, 0.28, -1, 0.08], R: [-0.05, -1, -0.04, -0.04, -1, -0.08], f: [0, 32, 0, -10], p: "you", d: "wings", l: "across", b: "edge", B: "over", a: "hair" },
  // off the ground, the thing pressed to her heart
  vesper: { h: [-5, -14], s: [6, -12], c: [6, -5], n: [10, -14, -9], L: [0.05, -1, -0.1, 0.03, -1, -0.42], R: [-0.05, -1, 0.1, -0.03, -1, -0.12], f: [46, 6, 52, -6], fl: 0.17, p: "heart", d: "cross", l: "guard", b: "pray", B: "pray", a: "hips" },
  mask: { h: [4, 12], s: [-4, 6], c: [-6, -3], n: [0, 8, -10], L: [0.42, -1, 0.1, 0.34, -1, 0], R: [-0.42, -1, 0.02, -0.34, -1, -0.05], f: [0, 32, 0, -34], p: "barrel", d: "barrels", l: "yoke", b: "over", B: "yoke", a: "behind" },
  riot: { h: [-7, 10], s: [8, 4], c: [4, -3], n: [4, 13, -9], L: [0.05, -1, 0.16, 0.04, -1, 0.06], R: [-0.08, -1, -0.08, -0.06, -1, -0.1], f: [0, 16, 0, -14], p: "salute", d: "cross", l: "guard", b: "pray", B: "pray", a: "prayer" },
  // somebody lies at her feet, and she looks at them
  knox: { h: [13, -14], s: [-15, 5], c: [10, 7], n: [-16, 17, 12], L: [0.46, -1, 0.24, 0.42, -1, 0.1], R: [-0.03, -1, 0, -0.02, -1, -0.04], f: [0, 36, 0, -14], p: "under", d: "crown", l: "hip", b: "lick", B: "over", a: "hips" },
  spine: { h: [-12, 18], s: [13, -9], c: [-8, -7], n: [-12, -12, -16], L: [0.03, -1, 0, 0.02, -1, -0.04], R: [-0.38, -1, 0.2, -0.34, -1, 0.1], f: [0, 14, 0, -32], p: "sky", d: "wings", l: "shoulder", b: "edge", B: "hip", a: "hair" },
  fang: { h: [12, 12], s: [-14, 7], c: [-5, 6], n: [-4, 11, 19], L: [0.42, -1, 0.14, 0.38, -1, 0.04], R: [-0.1, -1, 0, -0.08, -1, -0.04], f: [0, 32, 0, -14], p: "barrel1", d: "crown", l: "yoke", b: "lick", B: "yoke", a: "behind" },
  // chin up, hip out, looking down on everybody
  ash: { h: [9, -12], s: [-11, -9], c: [8, -5], n: [8, -11, -11], L: [0.36, -1, 0.22, 0.32, -1, 0.08], R: [-0.08, -1, 0, -0.07, -1, -0.05], f: [0, 32, 0, -22], p: "cheek", d: "cross", l: "hip", b: "edge", B: "over", a: "hips" },
  // arms wide open: they came to see her do it
  encore: { h: [-9, 14], s: [11, -9], c: [-8, 5], n: [-8, -9, -15], L: [-0.08, -1, 0.22, -0.1, -1, 0.12], R: [0.03, -1, -0.04, 0.04, -1, -0.08], f: [0, 18, 0, -12], p: "wide", d: "wings", l: "shoulder", b: "edge", B: "hip", a: "hair" },
};
// where things go. in: "h" seen from the middle of her head, "c" from her chest, nothing: from the floor.
// m: where the muzzle is, or g: where the grip is. d: where it points, u: which way its top looks, e: which way the elbow goes
// for an empty hand: g, e, and w: which way the fingers point
const GLH = {
  hipL: { g: [0.225, 1.075, 0.03], e: [1, 0.1, -0.5], w: [-0.5, -0.8, 0.3], f: "flat" },
  hipR: { g: [-0.225, 1.075, 0.03], e: [-1, 0.1, -0.5], w: [0.5, -0.8, 0.3], f: "flat" },
  lowL: { g: [0.34, 0.86, 0.04], e: [1, 0.1, -0.6], w: [0.1, -1, 0.1], f: "soft" },
  hairL: { in: "h", g: [0.1, 0.13, -0.02], e: [1, 0.6, 0.1], w: [-0.7, 0.35, -0.5], f: "soft" },
  hairR: { in: "h", g: [-0.1, 0.13, -0.02], e: [-1, 0.6, 0.1], w: [0.7, 0.35, -0.5], f: "soft" },
  napeL: { in: "h", g: [0.09, -0.03, -0.1], e: [1, 0.5, 0.3], w: [-0.8, 0.1, -0.5], f: "flat" },
  napeR: { in: "h", g: [-0.09, -0.03, -0.1], e: [-1, 0.5, 0.3], w: [0.8, 0.1, -0.5], f: "flat" },
  prayL: { g: [0.02, 1.4, 0.27], e: [1, -0.7, 0], w: [-0.1, 1, 0], f: "flat" },
  prayR: { g: [-0.02, 1.4, 0.27], e: [-1, -0.7, 0], w: [0.1, 1, 0], f: "flat" },
};
const GLW = {
  hips: { R: "hipR", L: "hipL" }, hair: { R: "hipR", L: "hairL" }, behind: { R: "napeR", L: "napeL" }, prayer: { R: "prayR", L: "prayL" },
  // one pistol
  you: { R: { g: [-0.27, 1.31, 0.42], d: [0.16, 0.04, 1], u: [0.75, 0.8, 0], e: [-0.9, -0.5, 0] }, L: "hipL" },
  sky: { R: { g: [-0.32, 1.88, 0.06], d: [-0.12, 1, 0.12], u: [0, -0.12, 1], e: [-1, 0, -0.2] }, L: "hipL" },
  cheek: { R: { in: "h", g: [-0.17, -0.12, 0.13], d: [-0.12, 1, 0.1], u: [0.3, 0, 1], e: [-0.8, -0.8, 0] }, L: "hipL" },
  under: { R: { g: [-0.42, 1.05, 0.3], d: [-0.28, -0.8, 0.62], u: [-0.1, 0.6, 0.8], e: [-1, 0.1, -0.4] }, L: "hipL" },
  wide: { R: { g: [-0.62, 1.45, 0.06], d: [-1, 0.24, 0.1], u: [0.2, 1, 0], e: [-0.3, -1, -0.2] }, L: { g: [0.63, 1.38, 0.12], e: [0.3, -1, -0.2], w: [0.9, 0.25, 0.35], f: "open" } },
  heart: { R: { g: [-0.13, 1.27, 0.24], d: [0.9, 0.42, 0.1], u: [-0.42, 0.9, 0], e: [-1, -0.7, 0] }, L: { g: [0.05, 1.3, 0.29], e: [1, -0.7, 0], w: [-0.85, 0.35, 0.05], f: "flat" } },
  barrel: { R: { g: [-0.03, 1.37, 0.4], d: [0.03, 0.03, 1], u: [0, 1, 0], e: [-1, -0.6, 0] }, L: { cup: 1, e: [1, -0.6, 0] } },
  barrel1: { R: { g: [-0.2, 1.36, 0.42], d: [0.22, 0.02, 1], u: [0.9, 0.5, 0], e: [-1, -0.2, 0] }, L: "hairL" },
  salute: { R: { in: "h", m: [0.0, 0.2, 0.25], d: [0, 1, 0.05], u: [0, 0, 1], e: [-0.9, -0.8, 0] }, L: { cup: 1, e: [0.9, -0.8, 0] } },

  // two of them
  wings: { R: { g: [-0.58, 1.2, 0.16], d: [-0.75, -0.5, 0.42], u: [-0.4, 0.85, 0.3], e: [-0.7, 0.3, -0.7] }, L: { g: [0.58, 1.2, 0.16], d: [0.75, -0.5, 0.42], u: [0.4, 0.85, 0.3], e: [0.7, 0.3, -0.7] } },
  crown: { R: { g: [-0.34, 1.84, 0.08], d: [-0.2, 1, 0.15], u: [0, -0.15, 1], e: [-1, 0, -0.2] }, L: { g: [0.37, 0.97, 0.1], d: [0.1, -1, 0.25], u: [0, 0.25, 1], e: [1, 0, -0.5] } },
  cross: { R: { g: [0.08, 1.33, 0.25], d: [0.42, 1, 0.04], u: [0, 0, 1], e: [-0.9, -0.8, 0.2] }, L: { g: [-0.08, 1.31, 0.29], d: [-0.42, 1, 0.04], u: [0, 0, 1], e: [0.9, -0.8, 0.2] } },
  barrels: { R: { g: [-0.2, 1.33, 0.42], d: [0.14, 0.03, 1], u: [0.2, 1, 0], e: [-1, -0.45, 0] }, L: { g: [0.2, 1.33, 0.42], d: [-0.14, 0.03, 1], u: [-0.2, 1, 0], e: [1, -0.45, 0] } },
  // long ones: always a hand where the weight is
  across: { R: { g: [-0.24, 1.0, 0.24], d: [0.84, 0.52, 0.12], u: [-0.52, 0.8, 0.3], e: [-1, -0.3, -0.4] }, L: { fore: 0.3, e: [1, -0.6, 0.1] } },
  shoulder: { R: { g: [-0.2, 1.21, 0.27], d: [-0.05, 0.62, -0.78], u: [0, 0.78, 0.62], e: [-0.7, -1, 0] }, L: "hipL" },
  hip: { R: { g: [-0.31, 1.06, 0.14], d: [-0.3, 0.95, 0.16], u: [-0.1, -0.16, 1], e: [-1, 0, -0.6] }, L: "hipL" },
  guard: { R: { g: [0.07, 1.0, 0.25], d: [-0.32, 1, 0.08], u: [0.1, 0, 1], e: [-1, -0.2, -0.4] }, L: { fore: 0.22, e: [0.9, -0.5, 0] } },
  yoke: { R: { in: "h", g: [-0.3, -0.1, -0.1], d: [1, 0.05, 0], u: [0, 1, 0.1], e: [-0.7, -0.9, 0.2] }, L: { in: "h", g: [0.3, -0.07, -0.05], e: [0.7, -0.9, 0.2], w: [0.3, 0.1, 1], f: "soft" } },
};
// a blade in her hand. d: where it points
const GLB_ = {
  // two fingers along the edge
  edge: { R: { g: [-0.3, 1.14, 0.24], d: [0.88, 0.46, 0.1], e: [-1, -0.4, -0.2] }, L: { g: [0.1, 1.36, 0.31], e: [1, -0.5, 0], w: [-0.35, 0.8, 0.1], f: "flat" } },
  // the flat of it in front of her mouth
  lick: { R: { in: "h", g: [-0.2, -0.2, 0.17], d: [0.8, 0.62, 0], e: [-0.8, -0.8, 0] }, L: "hipL" },
  over: { R: { g: [-0.2, 1.24, 0.25], d: [-0.12, 0.62, -0.78], e: [-0.7, -1, 0] }, L: "hipL" },
  hip: { R: { g: [-0.32, 1.02, 0.12], d: [-0.34, 0.94, 0.1], e: [-1, 0, -0.6] }, L: "hairL" },
  yoke: { R: { in: "h", g: [-0.27, -0.12, -0.17], d: [1, 0.06, 0], e: [-0.7, -0.9, 0.2] }, L: { in: "h", g: [0.3, -0.08, -0.05], e: [0.7, -0.9, 0.2], w: [0.3, 0.1, 1], f: "soft" } },
  pray: { R: { g: [-0.01, 1.14, 0.27], d: [0, 1, 0.02], e: [-1, -0.7, 0] }, L: { g: [0.03, 1.08, 0.27], e: [1, -0.7, 0], w: [-0.6, 0.3, 0.2], f: "grip" } },
  two: { R: { g: [-0.17, 1.06, 0.3], d: [0.62, 0.8, 0.02], e: [-1, -0.5, 0] }, L: { g: [0.17, 1.06, 0.33], d: [-0.62, 0.8, 0.02], e: [1, -0.5, 0] } },
};
const _gA = V3(), _gD = V3(), _gU = V3(), _gX = V3(), _gE = V3(), _gW = V3(), _gM = new T3.Matrix4(), _glF = [null, null], _gFR = { f: "soft" }, _gFL = { f: "soft" };
const glBasis = (q, d, u) => (_gX.crossVectors(u, d).normalize(), q.setFromRotationMatrix(_gM.makeBasis(_gX, _gW.crossVectors(d, _gX), d)));
// which way of holding fits what she has right now
function glamHow(r, p, hold, bl) {
  if (!hold) return GLW[p.a];
  if (bl) return GLB_[ME.two ? "two" : GRIP[ME.blade] ? p.B : p.b];
  const k = GUNS[r.gk] ? GUNS[r.gk].pose : "pistol";
  // a very short barrel can not reach round her neck, a very long one can not stand under her chin
  let w = k === "dual" ? p.d : k === "pistol" ? p.p : p.l;
  const mz = GUNS[r.gk].mz;
  if (w === "yoke" && mz < 0.5) w = "shoulder";
  return GLW[w];
}
// a point or a direction, wherever it was written down
function glamAt(r, s, v, dir, o) {
  o.set(v[0], v[1], v[2]);
  const u = r.U || 1;
  if (s.in === "h") {
    o.applyQuaternion(r.q[B.head]);
    if (!dir) o.multiplyScalar(u).add(r.p[B.head]).addScaledVector(_gW.set(0, 0.055 * u, 0.015 * u).applyQuaternion(r.q[B.head]), 1);
  } else if (!dir) o.multiplyScalar(u);
  return o;
}
// shoulder, elbow, wrist, and the hand itself, so that what she holds ends up exactly there
function glamArm(r, right, T, D, s) {
  const ua = right ? B.uaR : B.uaL, la = ua + 1, ha = ua + 2, hl = r.len[ha] * 0.85;
  const sh = r.p[ua], a = r.len[ua], b = r.len[la];
  const hd = _gE.copy(D);
  for (let n = 0; n < 2; n++) {
    const to = _gA.copy(T).addScaledVector(hd, -hl), l = V3().subVectors(to, sh), d = clamp(l.length(), (a + b) * 0.3, (a + b) * 0.997);
    l.normalize();
    const pl = V3(...s.e).normalize();
    pl.addScaledVector(l, -pl.dot(l)).normalize();
    const c = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), up = l.clone().multiplyScalar(c).addScaledVector(pl, Math.sqrt(1 - c * c)), fo = l.clone().multiplyScalar(d).addScaledVector(up, -a).normalize();
    if (n === 0) {
      // a wrist only bends so far: somewhere between the forearm and where the thing points
      hd.copy(D).multiplyScalar(s.w ? 0.8 : 0.45).add(fo).normalize();
      continue;
    }
    r.aim(ua, up.x, up.y, up.z);
    r.aim(la, fo.x, fo.y, fo.z);
    r.aim(ha, hd.x, hd.y, hd.z);
  }
}
// hold: something is in her hand. bl: it is the blade
function girlPose(r, k, t, hold, bl) {
  const p = GLAM[k] || GLAM.ribs, q = Math.sin(t * 1.5), w = Math.sin(t * 0.8);
  // now and then she can not help it and looks at the thing in her hand
  const lk = hold ? sst(clamp(Math.sin(t * 0.7 - 1.2) * 2.2 - 1, 0, 1)) : 0;
  r.rot(B.root, 0, 0, 1, p.h[0] + w * 0.6);
  r.rot(B.root, 0, 1, 0, p.h[1]);
  r.rot(B.spine, 0, 0, 1, p.s[0] - w * 0.8);
  r.rot(B.spine, 1, 0, 0, p.s[1] + q * 0.9);
  r.rot(B.chest, 0, 1, 0, p.c[0] + w);
  r.rot(B.chest, 0, 0, 1, p.c[1]);
  r.rot(B.head, 0, 1, 0, lerp(p.n[0], -30, lk) + w * 1.4);
  r.rot(B.head, 1, 0, 0, lerp(p.n[1], 7, lk));
  r.rot(B.head, 0, 0, 1, p.n[2]);
  r.limb(B.ulL, B.llL, p.L.slice(0, 3), p.L.slice(3));
  r.limb(B.ulR, B.llR, p.R.slice(0, 3), p.R.slice(3));
  r.foot(B.ftL, p.f[0], p.f[1]);
  r.foot(B.ftR, p.f[2], p.f[3]);
  // she stands on the leg that reaches lowest: no sagging, no floating
  const down = (v) => { const a = Math.hypot(v[0], v[1], v[2]), b = Math.hypot(v[3], v[4], v[5]); return (r.len[B.ulL] * -v[1]) / a + (r.len[B.llL] * -v[4]) / b; }, sd = Math.sin(p.h[0] * D2R) * Math.abs(r.h[B.ulL].x - r.h[B.ulR].x) * 0.5;
  r.off.y = Math.max(down(p.L) - sd, down(p.R) + sd) - r.len[B.ulL] - r.len[B.llL] - 0.004 * q;
  r.abs = p.fl ? 1 : 0;
  if (p.fl) r.off.y += p.fl + 0.035 * Math.sin(t * 1.1);
  const H = glamHow(r, p, hold, bl), G2 = (r.glam = { R: null, L: null, bl });
  let gunR = null;
  for (const right of [1, 0]) {
    let s = H[right ? "R" : "L"];
    if (typeof s === "string") s = GLH[s];
    // two pistols, but this way of holding has a free left hand: the second one hangs low
    const T = V3(), D = V3(0, 0, 1);
    let g = null;
    if (s.cup || s.fore) G2.f = 1;
    if (s.cup) {
      T.copy(gunR.T).add(_gA.set(0.035, -0.035, 0).multiplyScalar(r.U));
      D.copy(gunR.D).add(_gA.set(-0.5, 0.2, 0)).normalize();
    } else if (s.fore) {
      const f = Math.min(s.fore, GUNS[r.gk].mz * 0.6);
      T.copy(gunR.T).addScaledVector(gunR.D, f).addScaledVector(gunR.N, -0.02);
      D.copy(gunR.D).add(_gA.set(-0.9, 0.1, 0.1)).normalize();
    } else if (s.d) {
      glamAt(r, s, s.d, 1, D).normalize();
      const N = glamAt(r, s, s.u || [0, 0, 1], 1, V3());
      N.addScaledVector(D, -N.dot(D)).normalize();
      if (s.m) glamAt(r, s, s.m, 0, T).addScaledVector(D, -GUNS[r.gk].mz).addScaledVector(N, -0.068);
      else glamAt(r, s, s.g, 0, T);
      g = { T: T.clone(), D: D.clone(), N };
      if (right) gunR = g;
      G2[right ? "R" : "L"] = g;
    } else {
      glamAt(r, s, s.g, 0, T);
      glamAt(r, s, s.w, 1, D).normalize();
    }
    glamArm(r, right, T, D, s);
    const F_ = right ? _gFR : _gFL;
    F_.f = s.f || (s.fore ? "cup" : "soft");
    _glF[right] = g ? null : F_;
    if (s.cup) F_.f = "cup";
  }
  r.fg = _glF;
  if (bl) {
    r.blade.copy(G2.R.D);
    if (G2.L) r.blade2.copy(G2.L.D);
  }
  return G2;
}
// after her hands are where they belong: turn what is in them, sights and all
function girlHold(r) {
  const G2 = r.glam;
  if (!G2 || G2.bl) return;
  for (const [i, g, h] of [[0, G2.R, B.haR], [1, G2.L, B.haL]]) {
    const m = r.gun[i];
    if (!m || !g) continue;
    r.hand(h, m.position, 0.85);
    glBasis(m.quaternion, g.D, g.N);
    if (m.aim) m.aim.copy(g.D);
  }
}
const poseOf = (c) => (GIRLS[c.g] || {}).k || "ribs";
