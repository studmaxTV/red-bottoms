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
  vesper: { h: [-5, -14], s: [6, -12], c: [6, -5], n: [10, -14, -9], L: [0.05, -1, -0.1, 0.03, -1, -0.42], R: [-0.05, -1, 0.1, -0.03, -1, -0.12], f: [46, 6, 52, -6], fl: 0.17, p: "heart", d: "cross", l: "low", b: "pray", B: "pray", a: "hips" },
  mask: { h: [4, 12], s: [-4, 6], c: [-6, -3], n: [0, 8, -10], L: [0.42, -1, 0.1, 0.34, -1, 0], R: [-0.42, -1, 0.02, -0.34, -1, -0.05], f: [0, 32, 0, -34], p: "barrel", d: "barrels", l: "yoke", b: "over", B: "yoke", a: "behind" },
  riot: { h: [-7, 10], s: [8, 4], c: [4, -3], n: [4, 13, -9], L: [0.05, -1, 0.16, 0.04, -1, 0.06], R: [-0.08, -1, -0.08, -0.06, -1, -0.1], f: [0, 16, 0, -14], p: "salute", d: "cross", l: "grave", b: "pray", B: "pray", a: "prayer" },
  // somebody lies at her feet, and she looks at them
  knox: { h: [13, -14], s: [-15, 5], c: [10, 7], n: [-16, 17, 12], L: [0.46, -1, 0.24, 0.42, -1, 0.1], R: [-0.03, -1, 0, -0.02, -1, -0.04], f: [0, 36, 0, -14], p: "under", d: "crown", l: "hang", b: "lick", B: "over", a: "hips" },
  spine: { h: [-12, 18], s: [13, -9], c: [-8, -7], n: [-12, -12, -16], L: [0.03, -1, 0, 0.02, -1, -0.04], R: [-0.38, -1, 0.2, -0.34, -1, 0.1], f: [0, 14, 0, -32], p: "sky", d: "wings", l: "away", b: "edge", B: "hip", a: "hair" },
  fang: { h: [12, 12], s: [-14, 7], c: [-5, 6], n: [-4, 11, 19], L: [0.42, -1, 0.14, 0.38, -1, 0.04], R: [-0.1, -1, 0, -0.08, -1, -0.04], f: [0, 32, 0, -14], p: "barrel1", d: "crown", l: "yoke2", b: "lick", B: "yoke", a: "behind" },
  // chin up, hip out, looking down on everybody
  ash: { h: [9, -12], s: [-11, -9], c: [8, -5], n: [8, -11, -11], L: [0.36, -1, 0.22, 0.32, -1, 0.08], R: [-0.08, -1, 0, -0.07, -1, -0.05], f: [0, 32, 0, -22], p: "cheek", d: "cross", l: "post", b: "edge", B: "over", a: "hips" },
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
  hairL: { in: "h", g: [0.09, 0.12, -0.01], e: [1, 0.6, 0.1], w: [-0.75, -0.05, -0.5], f: "soft" },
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
  cheek: { R: { in: "c", g: [-0.22, 0.1, 0.18], d: [-0.24, 1, 0.12], u: [0.2, 0, -1], e: [-0.8, -0.8, 0] }, L: "hipL" },
  under: { R: { g: [-0.42, 1.05, 0.3], d: [-0.28, -0.8, 0.62], u: [-0.1, 0.6, 0.8], e: [-1, 0.1, -0.4] }, L: "hipL" },
  wide: { R: { g: [-0.62, 1.45, 0.06], d: [-1, 0.24, 0.1], u: [0.2, 1, 0], e: [-0.3, -1, -0.2] }, L: { g: [0.63, 1.38, 0.12], e: [0.3, -1, -0.2], w: [0.9, 0.25, 0.35], f: "open" } },
  heart: { R: { in: "c", g: [-0.08, -0.13, 0.25], d: [0.85, 0.32, 0.3], u: [-0.42, 0.9, 0], e: [-1, -0.5, -0.1] }, L: { in: "c", g: [0.06, -0.1, 0.33], e: [1, -0.7, 0], w: [-0.85, 0.35, 0.05], f: "flat" } },
  barrel: { R: { in: "c", g: [-0.03, -0.02, 0.4], d: [0.03, 0.03, 1], u: [0, 1, 0], e: [-1, -0.6, 0] }, L: { cup: 1, e: [1, -0.6, 0] } },
  barrel1: { R: { g: [-0.2, 1.36, 0.42], d: [0.22, 0.02, 1], u: [0.9, 0.5, 0], e: [-1, -0.2, 0] }, L: "hairL" },
  salute: { R: { in: "c", g: [-0.13, 0.0, 0.26], d: [-0.42, 0.84, 0.34], u: [0.2, 0.36, -0.9], e: [-0.9, -1, 0] }, L: { cup: 1, e: [0.9, -1, 0] } },

  // two of them
  wings: { R: { g: [-0.58, 1.2, 0.16], d: [-0.75, -0.5, 0.42], u: [-0.4, 0.85, 0.3], e: [-0.7, 0.3, -0.7] }, L: { g: [0.58, 1.2, 0.16], d: [0.75, -0.5, 0.42], u: [0.4, 0.85, 0.3], e: [0.7, 0.3, -0.7] } },
  crown: { R: { g: [-0.34, 1.84, 0.08], d: [-0.2, 1, 0.15], u: [0, -0.15, 1], e: [-1, 0, -0.2] }, L: { g: [0.37, 0.97, 0.1], d: [0.1, -1, 0.25], u: [0, 0.25, 1], e: [1, 0, -0.5] } },
  cross: { R: { in: "c", g: [0.08, -0.11, 0.3], d: [0.74, 0.62, 0.16], u: [-0.62, 0.74, 0.1], e: [-0.7, -1, 0.1] }, L: { in: "c", g: [-0.08, -0.12, 0.37], d: [-0.74, 0.62, 0.16], u: [0.62, 0.74, 0.1], e: [0.7, -1, 0.1] } },
  barrels: { R: { in: "c", g: [-0.17, -0.06, 0.4], d: [0.14, 0.03, 1], u: [0.2, 1, 0], e: [-1, -0.45, 0] }, L: { in: "c", g: [0.17, -0.06, 0.4], d: [-0.14, 0.03, 1], u: [-0.2, 1, 0], e: [1, -0.45, 0] } },
  // long ones: always a hand where the weight is
  across: { R: { g: [-0.09, 1.22, 0.28], d: [0.82, 0.42, 0.34], u: [-0.42, 0.85, 0.2], e: [-1, -0.3, -0.4] }, L: { on: 0, e: [1, -0.6, 0.1] } },
  // low ready: the muzzle looks at the floor beside her
  low: { R: { in: "c", g: [-0.16, -0.3, 0.27], d: [0.62, -0.66, 0.42], u: [0.3, 0.6, 0.7], e: [-1, -0.2, -0.6] }, L: { on: 0, e: [1, -0.4, -0.2] } },
  // a funeral: it stands on its muzzle and both hands lie on the end of it
  grave: { R: { on: "butt", e: [-1, -0.3, -0.2] }, L: { on: "butt2", e: [1, -0.3, -0.2] }, gun: { stand: 1, g: [0.02, 0, 0.37], d: [0, -1, 0.03], u: [0, 0, 1] } },
  // the same, for one that can not stand there: straight down in front of her
  bow: { R: { in: "c", g: [-0.08, -0.35, 0.27], d: [0.16, -0.82, 0.5], u: [0, 0.5, 0.8], e: [-1, -0.1, -0.4], fl: 1 }, L: { on: 0, e: [1, -0.2, -0.3] } },
  // the arm hangs, and so does the gun
  hang: { R: { in: "c", g: [-0.27, -0.46, 0.13], d: [-0.22, -0.9, 0.42], u: [0, 0.4, 0.9], e: [-1, 0, -0.7], fl: 1 }, L: "hipL" },
  // the arm out and away from her, as if it weighed nothing
  away: { R: { in: "c", g: [-0.44, -0.3, 0.22], d: [-0.62, -0.42, 0.62], u: [0, 1, 0.3], e: [-0.4, -0.3, -1], fl: 1 }, L: "hipL" },
  // upright beside her shoulder, her forearm stands under it
  post: { R: { in: "c", g: [-0.3, -0.04, 0.25], d: [-0.24, 0.88, 0.4], u: [0.3, 0.36, -0.9], e: [-0.8, -1, 0] }, L: "hipL" },
  // over the shoulder: the barrel behind her, the palm turned in, the elbow down
  shoulder: { R: { in: "c", g: [-0.24, 0.05, 0.14], d: [-0.3, 0.79, -0.54], u: [0, -0.5, -1], e: [-0.5, -1, 0.5] }, L: "hipL" },
  // across the back of her neck, both hands closed round it from behind
  yoke: { gun: { mid: 1, in: "c", g: [0.02, 0.15, -0.12], d: [1, 0.05, 0], u: [0, 1, 0] }, R: { on: "neck", x: 0.3, e: [-0.6, -1, 0.1] }, L: { on: "neck", x: 0.3, e: [0.6, -1, 0.1] } },
  yoke2: { gun: { mid: 1, in: "c", g: [0.02, 0.15, -0.12], d: [1, 0.24, 0], u: [-0.24, 1, 0] }, R: { on: "neck", x: 0.27, e: [-0.6, -1, 0.1] }, L: { on: "neck", x: 0.34, e: [0.7, -0.9, 0.1] } },
};
// a blade in her hand. d: where it points
const GLB_ = {
  // two fingers along the edge
  edge: { R: { g: [-0.3, 1.14, 0.24], d: [0.88, 0.46, 0.1], e: [-1, -0.4, -0.2] }, L: { g: [0.1, 1.36, 0.31], e: [1, -0.5, 0], w: [-0.35, 0.8, 0.1], f: "flat" } },
  // the flat of it in front of her mouth
  lick: { R: { in: "c", g: [-0.24, 0.0, 0.33], d: [0.8, 0.6, -0.06], e: [-0.6, -1, 0] }, L: "hipL" },
  over: { R: { g: [-0.2, 1.24, 0.25], d: [-0.12, 0.62, -0.78], e: [-0.7, -1, 0] }, L: "hipL" },
  hip: { R: { g: [-0.32, 1.02, 0.12], d: [-0.34, 0.94, 0.1], e: [-1, 0, -0.6] }, L: "hairL" },
  yoke: { R: { in: "c", g: [-0.27, 0.145, -0.13], d: [1, 0.06, 0], e: [-0.7, -0.9, 0.2] }, L: { on: "shaft", x: 0.58, th: -1, n: [0, 0, -1], e: [0.7, -0.9, 0.2] } },
  pray: { R: { in: "c", g: [-0.03, -0.24, 0.29], d: [-0.38, 0.94, 0.12], e: [-1, -0.7, 0] }, L: { on: "shaft", x: -0.1, th: 1, n: [0.8, 0, 0.6], f: "grip", e: [1, -0.7, 0] } },
  two: { R: { g: [-0.17, 1.06, 0.3], d: [0.62, 0.8, 0.02], e: [-1, -0.5, 0] }, L: { g: [0.17, 1.06, 0.33], d: [-0.62, 0.8, 0.02], e: [1, -0.5, 0] } },
};
const _gA = V3(), _gD = V3(), _gU = V3(), _gX = V3(), _gE = V3(), _gW = V3(), _gM = new T3.Matrix4(), _glF = [null, null], _gFR = { f: "soft" }, _gFL = { f: "soft" };
const glBasis = (q, d, u) => (_gX.crossVectors(u, d).normalize(), q.setFromRotationMatrix(_gM.makeBasis(_gX, _gW.crossVectors(d, _gX), d)));
// which way of holding fits what she has right now
function glamHow(r, p, hold, bl) {
  if (!hold) return GLW[p.a];
  if (bl) return GLB_[ME.two ? "two" : GRIP[ME.blade] ? p.B : p.b];
  const k = GUNS[r.gk] ? GUNS[r.gk].pose : "pistol";
  let w = k === "dual" ? p.d : k === "pistol" ? p.p : p.l;
  // too long, and her face would be behind it. Too short, and it would hang in the air
  if (w === "grave") { const b = gunBox(r), L = b.max.z - b.min.z; if (L > 1.2 || L < 0.8) w = "bow"; }
  return GLW[w];
}
// a point or a direction, wherever it was written down
function glamAt(r, s, v, dir, o) {
  o.set(v[0], v[1], v[2]);
  const u = r.U || 1;
  if (s.in === "h") {
    o.applyQuaternion(r.q[B.head]);
    if (!dir) o.multiplyScalar(u).add(r.p[B.head]).addScaledVector(_gW.set(0, 0.055 * u, 0.015 * u).applyQuaternion(r.q[B.head]), 1);
  } else if (s.in === "c") {
    // from the middle of the line between her shoulders
    o.applyQuaternion(r.q[B.chest]);
    if (!dir) o.multiplyScalar(u).add(r.p[B.chest]).add(_gW.set(0, 0.2 * u, 0).applyQuaternion(r.q[B.chest]));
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
// ---------------------------------------------------------------- a hand that really holds: the wrist is worked out from the thing in it, never the other way round
// how far her body reaches at a place, for one pose (the numbers of guard.js). 0: outside, more: how deep in it
const _zI = V3(), _zJ = new T3.Quaternion();
function glIn(r, P_, rad) {
  let m = 0;
  for (const e of girth(r.k).R) {
    const v = _zI.copy(P_).sub(r.p[e.b]).applyQuaternion(_zJ.copy(r.q[e.b]).conjugate());
    if (v.y < e.y0 || v.y > e.y1) continue;
    const X = e.x + rad, Z_ = (v.z > 0 ? e.f : e.k) + rad;
    m = Math.max(m, (1 - Math.hypot(v.x / X, v.z / Z_)) * Math.min(X, Z_));
  }
  const v = _zI.copy(P_).sub(r.p[B.head]).applyQuaternion(_zJ.copy(r.q[B.head]).conjugate());
  return Math.max(m, (1 - Math.hypot(v.x / (0.085 + rad), (v.y - 0.085) / (0.125 + rad), (v.z - 0.025) / (0.105 + rad))) * 0.09);
}
// what a wrist thinks of it. f: forearm, u: upper arm, y: along the hand, n: out of the back of it, t: to the thumb
const _zR = { fl: 0, dv: 0, b: 0, ro: 0, c: 0 };
const _zA = V3(), _zB = V3();
function wristOf(f, u, y, n, t, right) {
  const a = f.dot(y), b = f.dot(n), c = f.dot(t), o = _zR;
  o.fl = Math.atan2(b, a) / D2R; // to the palm, below nothing: back
  o.dv = Math.atan2(c, Math.hypot(a, b)) / D2R; // to the little finger, below nothing: to the thumb
  o.b = Math.acos(clamp(a, -1, 1)) / D2R;
  // how far the forearm is rolled from where it hangs by itself: the thumb looks to the shoulder
  _zA.copy(u).negate().addScaledVector(f, u.dot(f));
  const k = _zA.length();
  _zB.copy(t).addScaledVector(f, -t.dot(f));
  o.ro = k < 0.02 || _zB.lengthSq() < 1e-6 ? 0 : (Math.atan2(_v.crossVectors(_zA, _zB).dot(f), _zA.dot(_zB)) / D2R) * (right ? 1 : -1);
  o.c = (o.fl / 45) ** 2 + (o.dv / (o.dv > 0 ? 34 : 24)) ** 2 + (Math.max(0, Math.abs(o.ro) - 70) / 35) ** 2 * Math.min(1, k * 2) + (o.b > 42 ? ((o.b - 42) / 14) ** 2 : 0);
  return o;
}
// her arm to one wrist. ph: how far the elbow turns away from where the pose wants it. Fills up and fo
const _zL = V3(), _zP = V3(), _zS = V3(), _zM = V3(), _zU = V3(), _zF = V3();
function armAt(r, ua, W, e, ph) {
  const a = r.len[ua], b = r.len[ua + 1];
  _zL.subVectors(W, r.p[ua]);
  const L = _zL.length(), d = clamp(L, (a + b) * 0.3, (a + b) * 0.998);
  _zL.normalize();
  _zP.set(e[0], e[1], e[2]).normalize();
  _zP.addScaledVector(_zL, -_zP.dot(_zL)).normalize();
  _zS.crossVectors(_zL, _zP);
  const c = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), s = Math.sqrt(1 - c * c);
  _zU.copy(_zL).multiplyScalar(c).addScaledVector(_zP, s * Math.cos(ph)).addScaledVector(_zS, s * Math.sin(ph));
  _zF.copy(_zL).multiplyScalar(d).addScaledVector(_zU, -a).normalize();
  return L - d;
}
// everything that is wrong with one way to do it, as one number
function armCost(r, right, ua, W, e, ph, y, n, t) {
  const far = Math.abs(armAt(r, ua, W, e, ph)), w = wristOf(_zF, _zU, y, n, t, right).c;
  let c = w + (ph / 1.1) ** 2 * 0.35 + far * 60;
  const s = girth(r.k).s;
  _zM.copy(r.p[ua]).addScaledVector(_zU, r.len[ua]);
  c += Math.max(0, glIn(r, _zM, s * 0.8)) * 26;
  _zM.addScaledVector(_zF, r.len[ua + 1] * 0.5);
  c += Math.max(0, glIn(r, _zM, s * 0.9)) * 40;
  _zM.addScaledVector(_zF, r.len[ua + 1] * 0.4);
  return c + Math.max(0, glIn(r, _zM, s * 0.7)) * 40;
}
// the hand, seen from the wrist: where the middle of the fist is, and where the skin of the palm is
const hSc = (r) => (r.hn ? r.hn[0].m.scale.x : 1.2 * r.U);
// how thick a gun is at one place. Spikes and straps do not count
const GCUT = {};
function gunCut(r, z) {
  const m = r.gun[0], g = m.geometry || m.children[0].geometry, id = r.gk + ((z * 40) | 0);
  if (GCUT[id]) return GCUT[id];
  const p = g.attributes.position.array, X = [], Y = [];
  g.boundingBox || g.computeBoundingBox();
  for (let w = 0.03; X.length < 24 && w < 0.2; w += 0.03) {
    X.length = Y.length = 0;
    for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i + 2] - z) < w) X.push(Math.abs(p[i])), Y.push(p[i + 1]);
  }
  X.sort((a, b) => a - b);
  Y.sort((a, b) => a - b);
  const q = (a, f) => a[((a.length - 1) * f) | 0] || 0;
  return (GCUT[id] = { w: q(X, 0.95), x: clamp(q(X, 0.8), 0.012, 0.06), y0: q(Y, 0.12), y1: q(Y, 0.88) });
}
const gunBox = (r) => { const m = r.gun[0], g = m.geometry || m.children[0].geometry; g.boundingBox || g.computeBoundingBox(); return g.boundingBox; };
const _zy = V3(), _zn = V3(), _zt = V3(), _zW = V3(), _zC = V3(), _zQ2 = new T3.Quaternion();
// one hand closed round the barrel, the stock or the end of it. K: the memory of this hand
// z: where along the gun, a: which side of it the back of the hand is on, 0 under it, w: the hand lies slanted, th: the thumb to the muzzle 1 or to the stock -1
function gripFrame(r, right, g, z, a, w, th, y0) {
  const C = gunCut(r, z), cy = y0 === undefined ? (C.y0 + C.y1) / 2 : 0.068, hy = y0 === undefined ? (C.y1 - C.y0) / 2 : 0.068 - y0;
  // seen from the gun: x to its left, y up, z to the muzzle
  _zn.set(Math.sin(a), -Math.cos(a), 0);
  const rad = y0 === undefined ? Math.abs(_zn.x) * C.x + Math.abs(_zn.y) * hy : hy;
  _zC.set(0, cy, z).addScaledVector(_zn, rad);
  _zt.set(0, 0, th);
  right ? _zy.crossVectors(_zt, _zn) : _zy.crossVectors(_zn, _zt);
  _zQ2.setFromAxisAngle(_zn, w);
  _zy.applyQuaternion(_zQ2); _zt.applyQuaternion(_zQ2);
  const s = hSc(r), S = r.gun[0].scale.x;
  _zW.copy(_zC).multiplyScalar(S).addScaledVector(_zn, 0.015 * s).addScaledVector(_zy, -0.062 * s).applyQuaternion(g.Q).add(g.O);
  for (const v of [_zy, _zn, _zt]) v.applyQuaternion(g.Q);
}
function holdOn(r, right, s, g, K, look) {
  const ua = right ? B.uaR : B.uaL, G_ = gholdOf(r.gk), mz = GUNS[r.gk].mz, bx = gunBox(r);
  let zs, a0 = 0, aw = 0.95, w0 = 0.35, ww = 0.5, th = 1, y0;
  if (s.on === "neck") {
    // the palms look ahead, the fingers come over the top
    const side = right ? -1 : 1, z = (side * s.x * r.U) / r.gun[0].scale.x + g.z0;
    zs = [0, -0.05, 0.05, -0.1, 0.1].map((d) => clamp(z + d, bx.min.z + 0.05, bx.max.z - 0.07));
    a0 = Math.PI / 2; w0 = 0; aw = 0.6; ww = 0.4;
    th = right ? 1 : -1;
  } else {
    const f = G_.f || [0.16, 0.03], hi = Math.min(f[0], mz * 0.7);
    y0 = f[1];
    zs = [hi, hi * 0.85, hi * 0.7, hi * 0.55].filter((z) => z > 0.09);
    if (!zs.length) zs = [hi];
  }
  if (look) {
    K.c = 1e9;
    // the other way round, thumb to the stock: when the muzzle hangs low that is how a hand comes to it
    for (const t_ of y0 === undefined ? [th] : [1, -1]) zs.forEach((z, i) => {
      // where it is thin enough for a hand
      const C = gunCut(r, z), fat = s.on === "neck" ? Math.max(0, C.y1 - C.y0 - 0.07) * 20 : 0;
      const J = t_ === th ? 3 : 6;
      for (let j = -J; j <= J; j++) for (let k = -2; k <= 2; k++) {
        const a = t_ === th ? a0 + (j / 3) * aw : j * 0.45, w = t_ === th ? w0 + (k / 2) * ww : k * 0.2;
        gripFrame(r, right, g, z, a, w, t_, t_ === th ? y0 : undefined);
        for (let p = -6; p <= 6; p++) {
          const ph = p * 0.2, c = armCost(r, right, ua, _zW, s.e, ph, _zy, _zn, _zt) + i * 0.12 + (t_ === th ? (j / 3) ** 2 * 0.3 : g.D.y > 0 ? 3 : 0.7) + (k / 2) ** 2 * 0.12 + fat;
          if (c < K.c) (K.c = c), (K.z = z), (K.a = a), (K.w = w), (K.ph = ph), (K.th = t_);
        }
      }
    });
  }
  gripFrame(r, right, g, K.z, K.a, K.w, K.th, K.th === th ? y0 : undefined);
}
// the left hand round the right one. a: from which side, w: how slanted
function cupFrame(r, g, a, w) {
  const s = hSc(r), G_ = gholdOf(r.gk);
  _zt.set(0, 1, G_.l).normalize();
  _zn.set(0.95, 0, 0.32);
  _zn.addScaledVector(_zt, -_zn.dot(_zt)).normalize().applyQuaternion(_zQ2.setFromAxisAngle(_zt, a));
  _zy.crossVectors(_zn, _zt);
  _zQ2.setFromAxisAngle(_zn, w);
  _zy.applyQuaternion(_zQ2); _zt.applyQuaternion(_zQ2);
  _zW.set(0, G_.g[1] - 0.012, G_.g[0]).multiplyScalar(r.gun[0].scale.x).addScaledVector(_zn, 0.05 * s).addScaledVector(_zy, -0.07 * s).applyQuaternion(g.Q).add(g.O);
  for (const v of [_zy, _zn, _zt]) v.applyQuaternion(g.Q);
}
// the left hand round the handle or the shaft of a blade. x: how far from the right one, n: which way its back looks
function shaftFrame(r, g, s, a, w) {
  const z = hSc(r);
  _zt.copy(g.D).multiplyScalar(s.th);
  _zn.set(s.n[0], s.n[1], s.n[2]).applyQuaternion(r.q[B.chest]);
  _zn.addScaledVector(_zt, -_zn.dot(_zt)).normalize().applyQuaternion(_zQ2.setFromAxisAngle(_zt, a));
  _zy.crossVectors(_zn, _zt);
  _zQ2.setFromAxisAngle(_zn, w);
  _zy.applyQuaternion(_zQ2); _zt.applyQuaternion(_zQ2);
  _zW.copy(g.T).addScaledVector(g.D, s.x * r.U).addScaledVector(_zn, 0.03 * z).addScaledVector(_zy, -0.066 * z);
}
// both hands on the end of the stock, one over the other
function buttFrame(r, right, g, up, w) {
  const s = hSc(r), bx = gunBox(r), C = gunCut(r, bx.min.z + 0.03);
  _zn.copy(g.D).negate();
  _zy.set(right ? 0.75 : -0.75, 0, 0.66).applyQuaternion(_zQ2.setFromAxisAngle(_zn, right ? w : -w));
  _zy.addScaledVector(_zn, -_zy.dot(_zn) - 0.2).normalize();
  _zn.addScaledVector(_zy, -_zn.dot(_zy)).normalize();
  right ? _zt.crossVectors(_zn, _zy) : _zt.crossVectors(_zy, _zn);
  _zW.set(0, (C.y0 + C.y1) / 2, bx.min.z).multiplyScalar(r.gun[0].scale.x).applyQuaternion(g.Q).add(g.O).addScaledVector(_zn, (0.015 + up * 0.03) * s).addScaledVector(_zy, -0.05 * s);
}
// how much of the gun is in her, with it lying at g. Its own points: three rows along it
const _zG = V3(), GPTS = {};
function gunIn(r, g) {
  const S = r.gun[0].scale.x, G_ = gholdOf(r.gk);
  let P_ = GPTS[r.gk], m = 0;
  if (!P_) {
    const bx = gunBox(r);
    P_ = GPTS[r.gk] = [];
    for (let i = 0; i <= 8; i++) { const z = lerp(bx.min.z + 0.02, bx.max.z - 0.03, i / 8), C = gunCut(r, z); P_.push([0, C.y0, z], [C.w, (C.y0 + C.y1) / 2, z], [-C.w, (C.y0 + C.y1) / 2, z], [0, C.y1, z]); }
  }
  glBasis(_zQ2, g.D, g.N);
  for (const p of P_) {
    _zG.set(p[0], p[1] - G_.g[1], p[2] - G_.g[0]).multiplyScalar(S).applyQuaternion(_zQ2).add(g.T);
    m = Math.max(m, glIn(r, _zG, 0.012));
  }
  return m;
}
// the right hand round the grip. g: { T: the middle of the grip, D: barrel, N: the way the sights look }
const _zQ = new T3.Quaternion();
function fistFrame(r, right, g, blade) {
  const s = hSc(r);
  if (blade) {
    // a handle runs across the fist: the hand goes on where the forearm goes, as far as the handle lets it
    _zt.copy(g.D);
    _zy.copy(_zF).addScaledVector(_zt, -_zF.dot(_zt)).normalize();
  } else {
    _zt.copy(g.N).addScaledVector(g.D, gholdOf(r.gk).l).normalize();
    _zy.copy(g.D).addScaledVector(_zt, -g.D.dot(_zt)).normalize();
  }
  right ? _zn.crossVectors(_zy, _zt) : _zn.crossVectors(_zt, _zy);
  _zW.copy(g.T);
  if (r.hn && !blade) _zW.addScaledVector(_zy, -0.066 * s).addScaledVector(_zn, 0.026 * s);
  else _zW.addScaledVector(_zy, -r.len[B.haR] * 0.85);
}
function holdGrip(r, right, s, g, K, look, blade) {
  const ua = right ? B.uaR : B.uaL;
  if (look) {
    K.q = K.q || new T3.Quaternion();
    K.q.identity();
    const D0 = g.D.clone(), N0 = g.N.clone(), T0 = g.T.clone(), F0 = V3(0, 0, 1).applyQuaternion(r.q[B.chest]), O_ = blade || (r.gun.length > 1 && !right) ? [0] : [0, 0.03, 0.06, 0.1];
    K.o = V3();
    let best = 1e9;
    // the gun may turn a little: about itself, up or down and to the sides. Nobody sees fifteen degrees, everybody sees a broken wrist
    const X = V3().crossVectors(N0, D0), tu = s.tu ?? 1, q = new T3.Quaternion(), A_ = blade ? [0] : [-2, -1, 0, 1, 2], Bq = [-2, -1, 0, 1, 2];
    for (const ou of O_) for (const i of A_) for (const j of Bq) for (const k of Bq) {
      q.setFromAxisAngle(D0, i * 0.17 * tu * (s.ro || 1)).premultiply(_zQ.setFromAxisAngle(X, j * 0.13 * tu)).premultiply(_zQ.setFromAxisAngle(N0, k * 0.13 * tu));
      g.D.copy(D0).applyQuaternion(q);
      g.N.copy(N0).applyQuaternion(q);
      g.T.copy(T0).addScaledVector(F0, ou);
      const c0 = (i * i * 0.5 + j * j + k * k) * 0.06 + ou * 4 + (blade ? 0 : Math.max(0, gunIn(r, g)) * 90);
      if (c0 > best) continue;
      if (!blade) fistFrame(r, right, g);
      for (let p = -6; p <= 6; p++) {
        const ph = p * 0.2;
        if (blade) for (let n = 0; n < 3; n++) (n || _zW.copy(g.T)), armAt(r, ua, _zW, s.e, ph), fistFrame(r, right, g, 1);
        const c = armCost(r, right, ua, _zW, s.e, ph, _zy, _zn, _zt) + c0;
        if (c < best) (best = c), (K.ph = ph), K.q.copy(q), K.o.copy(F0).multiplyScalar(ou);
      }
    }
    K.c = best;
    g.D.copy(D0);
    g.N.copy(N0);
    g.T.copy(T0);
  }
  g.D.applyQuaternion(K.q);
  g.N.applyQuaternion(K.q);
  g.T.add(K.o);
  if (blade) for (let n = 0; n < 4; n++) (n || _zW.copy(g.T)), armAt(r, ua, _zW, s.e, K.ph), fistFrame(r, right, g, 1);
  else fistFrame(r, right, g);
}
// the frame that is in _zy, _zn and _zW becomes her arm
function armSet(r, right, e, ph) {
  const ua = right ? B.uaR : B.uaL, y = _zy.clone();
  armAt(r, ua, _zW, e, ph);
  const f = _zF.clone();
  r.aim(ua, _zU.x, _zU.y, _zU.z);
  r.aim(ua + 1, f.x, f.y, f.z);
  r.aim(ua + 2, y.x, y.y, y.z);
  if (r.hn) return;
  // a glove with claws keeps the fist it was made with: turn all of it, the forearm takes half
  const l = ua + 1, q = handQ(new T3.Quaternion(), y, _zn, right), b = r.rd[ua + 2], t = new T3.Quaternion();
  q.multiply(handQ(t, b, _zP.set(right ? -0.5 : 0.5, 0.83, 0.33), right).conjugate());
  t.copy(r.q[ua + 2]).conjugate().premultiply(q);
  const an = 2 * Math.atan2(_zP.set(t.x, t.y, t.z).dot(y), t.w);
  r.q[ua + 2].copy(q);
  r.q[l].premultiply(t.setFromAxisAngle(f, wrapA(an) * 0.5));
}
// where the whole gun is, when her hands do not decide it
function gunRide(r, s) {
  const G_ = gholdOf(r.gk), bx = gunBox(r), S = r.gun[0].scale.x, g = { T: V3(), D: glamAt(r, s, s.d, 1, V3()).normalize(), N: glamAt(r, s, s.u, 1, V3()), Q: new T3.Quaternion(), O: V3(), z0: 0, free: 1 };
  g.N.addScaledVector(g.D, -g.N.dot(g.D)).normalize();
  glBasis(g.Q, g.D, g.N);
  glamAt(r, s, s.g, 0, g.O);
  if (s.stand) {
    // its muzzle touches the floor, or the end of it comes up to her hands when it is too short for that
    const hi = r.p[0].y - 0.02, low = Math.max(0.012, hi - (bx.max.z - bx.min.z) * S);
    g.O.y = low + bx.max.z * S * -g.D.y;
    g.O.addScaledVector(g.N, -0.05 * S);
  } else {
    g.z0 = (bx.min.z + bx.max.z) / 2;
    const C = gunCut(r, g.z0);
    // a thick one lies further back
    let w = 0, h = 0;
    for (let i = -3; i <= 3; i++) { const C = gunCut(r, g.z0 + i * 0.05); w = Math.max(w, C.w); h = Math.max(h, (C.y1 - C.y0) / 2); }
    g.O.addScaledVector(g.N, Math.max(0, h - 0.045) * S);
    g.O.addScaledVector(_zC.crossVectors(g.N, g.D), Math.max(0, w - 0.035) * S);
    g.O.addScaledVector(g.D, -g.z0 * S).addScaledVector(g.N, (-(C.y0 + C.y1) / 2) * S);
  }
  g.T.set(0, G_.g[1], G_.g[0]).multiplyScalar(S).applyQuaternion(g.Q).add(g.O);
  return g;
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
  const H = glamHow(r, p, hold, bl), G2 = (r.glam = { R: null, L: null, bl, x: [0, 0] });
  // the best way is looked for once, while she takes the pose. After that she only breathes
  const id = k + r.k + (hold ? (bl ? "b" + ME.blade : r.gk) : ""), M_ = r.glM && r.glM.id === id ? r.glM : (r.glM = { id, n: 0, K: [{}, {}] }), look = M_.n < 4;
  M_.n++;
  const ride = H.gun && gunRide(r, H.gun);
  let gunR = ride || null;
  if (ride) G2.R = ride;
  r.fw = r.fwS = 0;
  for (const right of [1, 0]) {
    let s = H[right ? "R" : "L"];
    if (typeof s === "string") s = GLH[s];
    const K = M_.K[right], F_ = right ? _gFR : _gFL;
    F_.f = s.f || "soft";
    F_.y = F_.n = null;
    _glF[right] = F_;
    if (s.on === "shaft") {
      if (look) {
        K.c = 1e9;
        for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) {
          shaftFrame(r, G2.R, s, i * 0.22, j * 0.15);
          for (let p = -6; p <= 6; p++) { const c = armCost(r, 0, B.uaL, _zW, s.e, p * 0.2, _zy, _zn, _zt) + i * i * 0.03 + j * j * 0.05; if (c < K.c) (K.c = c), (K.a = i * 0.22), (K.w = j * 0.15), (K.ph = p * 0.2); }
        }
      }
      shaftFrame(r, G2.R, s, K.a, K.w);
      F_.f = s.f || "fore";
    } else if (s.on !== undefined) {
      if (s.on === "butt" || s.on === "butt2") {
        const up = s.on === "butt2" ? 1 : 0;
        if (look) {
          K.c = 1e9;
          for (let j = -3; j <= 3; j++) for (let p = (buttFrame(r, right, gunR, up, j * 0.2), -6); p <= 6; p++) { const c = armCost(r, right, right ? B.uaR : B.uaL, _zW, s.e, p * 0.2, _zy, _zn, _zt) + j * j * 0.03; if (c < K.c) (K.c = c), (K.w = j * 0.2), (K.ph = p * 0.2); }
        }
        buttFrame(r, right, gunR, up, K.w);
        F_.f = "lay";
      } else holdOn(r, right, s, gunR, K, look), (F_.f = "fore");
    } else if (s.cup) {
      // round the hand that has the pistol
      if (look) {
        K.c = 1e9;
        for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) {
          cupFrame(r, gunR, i * 0.25, j * 0.2);
          for (let p = -6; p <= 6; p++) { const c = armCost(r, 0, B.uaL, _zW, s.e, p * 0.2, _zy, _zn, _zt) + i * i * 0.03 + j * j * 0.05; if (c < K.c) (K.c = c), (K.a = i * 0.25), (K.w = j * 0.2), (K.ph = p * 0.2); }
        }
      }
      cupFrame(r, gunR, K.a, K.w);
      F_.f = "over";
    } else if (s.d) {
      const g = { T: V3(), D: glamAt(r, s, s.d, 1, V3()).normalize(), N: glamAt(r, s, s.u || [0, 0, 1], 1, V3()), Q: new T3.Quaternion(), O: V3() };
      if (s.m) glamAt(r, s, s.m, 0, g.T).addScaledVector(g.D, -GUNS[r.gk].mz);
      else glamAt(r, s, s.g, 0, g.T);
      // it hangs, but the floor is where it is
      if (s.fl) { const lo = -clamp((g.T.y - 0.07) / (GUNS[r.gk].mz + 0.05), 0.1, 0.98); if (g.D.y < lo) { const h = Math.hypot(g.D.x, g.D.z) || 1, w_ = Math.sqrt(1 - lo * lo) / h; g.D.set(g.D.x * w_, lo, g.D.z * w_); } }
      g.N.addScaledVector(g.D, -g.N.dot(g.D)).normalize();
      if (s.m) g.T.addScaledVector(g.N, -0.068);
      holdGrip(r, right, s, g, K, look, bl);
      if (!bl) {
        const G_ = gholdOf(r.gk);
        glBasis(g.Q, g.D, g.N);
        g.O.copy(g.T).sub(_gA.set(0, G_.g[1], G_.g[0]).multiplyScalar(r.gun[0].scale.x).applyQuaternion(g.Q));
      }
      if (right) gunR = g;
      G2[right ? "R" : "L"] = g;
      _glF[right] = null;
    } else {
      const T = glamAt(r, s, s.g, 0, V3()), D = glamAt(r, s, s.w, 1, V3()).normalize();
      glamArm(r, right, T, D, s);
      continue;
    }
    if (_glF[right]) (F_.y = (F_.Y = F_.Y || V3()).copy(_zy)), (F_.n = (F_.N = F_.N || V3()).copy(_zn));
    G2.x[right] = 1;
    armSet(r, right, s.e, K.ph);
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
  for (const [i, g] of [[0, G2.R], [1, G2.L]]) {
    const m = r.gun[i];
    if (!m || !g) continue;
    m.position.copy(g.O);
    m.quaternion.copy(g.Q);
    if (m.aim) m.aim.copy(g.D);
  }
}
const poseOf = (c) => (GIRLS[c.g] || {}).k || "ribs";
