// heavy.js: the tombstone, the crucifix and the barbed bat. Drawn moves: where the grip goes, where the blade points, how far her ribs turn.
// Both hands really hold it: the left one is put on the handle after everything else has moved (gripLock, called from solve)
"use strict";
// r: how far under the zero of the model her right hand sits, l: the stretch of handle the left one may use, l0: where it likes to be. tip: how long it is
const GRIP = {
  tomb: { r: -0.5, l: [-0.24, -0.11], l0: -0.18, tip: 2.3, m: 0.24 },
  cross: { r: -0.085, l: [-0.24, -0.1], l0: -0.13, tip: 1.88 },
  nailbat: { r: -0.17, l: [-0.2, -0.1], l0: -0.115, tip: 1.6 },
  gscythe: { r: -0.92, l: [-0.2, -0.1], l0: -0.17, tip: 2.55, m: 0.1 },
  micstand: { r: -0.22, l: [-0.24, -0.12], l0: -0.18, tip: 1.84, m: 0.06 },
  flail: { r: -0.08, l: [-0.24, -0.12], l0: -0.17, tip: 0.76, m: 0.12 },
};
// one line: time, right hand from the middle of her chest (x her left, y up, z ahead), blade, ribs turn, hips turn, bend forward, lean to the side
const hvK = (rows) => {
  const n = rows.length, T = rows.map((q) => q[0]), V = rows.map((q) => { const v = q.slice(1); while (v.length < 10) v.push(0); return v; });
  return { T, V, n, M: V.map((v, i) => v.map((x, j) => {
    if (!i || i === n - 1) return 0;
    const a = (x - V[i - 1][j]) / (T[i] - T[i - 1]), b = (V[i + 1][j] - x) / (T[i + 1] - T[i]);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  })) };
};
const _hvo = new Float64Array(10);
function hvAt(c, u) {
  u = clamp(u, c.T[0], c.T[c.n - 1]);
  let i = 0;
  while (i < c.n - 2 && u > c.T[i + 1]) i++;
  const h = c.T[i + 1] - c.T[i], s = (u - c.T[i]) / h, s2 = s * s, s3 = s2 * s;
  for (let j = 0; j < 10; j++) _hvo[j] = (2 * s3 - 3 * s2 + 1) * c.V[i][j] + (s3 - 2 * s2 + s) * h * c.M[i][j] + (3 * s2 - 2 * s3) * c.V[i + 1][j] + (s3 - s2) * h * c.M[i + 1][j];
  return _hvo;
}
const HV_UP = hvK([
  [0, -0.3, -0.15, 0.22, -0.55, -0.7, -0.35, -30, -10, 12],
  [0.18, -0.24, -0.26, 0.32, -0.35, -0.8, 0.35, -34, -14, 20],
  [0.36, -0.08, 0.06, 0.5, 0.0, 0.1, 1, 4, 4, 6],
  [0.5, -0.06, 0.5, 0.26, 0.12, 1, 0.25, 16, 10, -12],
  [0.7, -0.08, 0.56, 0.1, 0.1, 0.85, -0.5, 14, 8, -14],
  [1, -0.12, 0.44, 0.2, -0.05, 0.95, -0.25, 0, 0, -4],
]);
const HV = {
  tomb: {
    // up over her head and down through the floor
    2: hvK([
      [0, -0.12, 0.42, 0.2, -0.12, 1, -0.05, -6, 0, -6],
      [0.17, -0.1, 0.56, 0.06, -0.12, 0.35, -0.95, -8, 0, -20],
      [0.3, -0.09, 0.52, 0.32, -0.02, 0.98, -0.12, -2, 0, -6],
      [0.4, -0.06, 0.16, 0.54, 0, 0.1, 1, 0, 0, 12],
      [0.48, -0.12, -0.18, 0.5, 0.1, -0.6, 0.85, -8, 0, 20],
      [0.6, -0.12, -0.15, 0.5, 0.1, -0.56, 0.86, -8, 0, 18],
      [1, -0.12, -0.12, 0.5, 0.1, -0.56, 0.86, -6, 0, 14],
    ]),
    // it falls, she has it, and it goes round
    0: hvK([
      [0, -0.3, -0.05, 0.4, 0.3, -0.9, 0.3, -18, 0, 4],
      [0.14, -0.4, 0.05, 0.36, 0.1, -1, 0.1, -26, -6, 2],
      [0.36, -0.44, -0.06, 0.26, 0.72, -0.6, 0.3, 30, 14, 8, 6],
      [0.42, -0.36, -0.12, 0.32, 0.86, -0.42, 0.28, 40, 20, 14, 8],
      [0.52, -0.08, -0.12, 0.46, 0.9, -0.1, 0.5, 24, 12, 14, 4],
      [0.62, -0.06, -0.02, 0.56, 0.15, 0.04, 1, -8, -8, 10],
      [0.72, -0.32, 0.08, 0.44, -0.75, 0.16, 0.65, -34, -22, 6, -6],
      [0.84, -0.42, 0.18, 0.18, -0.92, 0.38, -0.1, -46, -30, 0, -8],
      [1, -0.32, 0.22, 0.14, -0.5, 0.8, -0.35, -34, -16, -2, -2],
    ]),
    3: HV_UP,
  },
  cross: {
    // from behind her right shoulder all the way to behind her left one
    0: hvK([
      [0, -0.24, 0.14, 0.2, -0.45, 0.8, -0.4, -26, -10, 0],
      [0.17, -0.32, 0.2, 0.06, -0.7, 0.35, -0.65, -48, -26, -8, -6],
      [0.29, -0.42, 0.12, 0.24, -1, 0.12, -0.05, -32, -10, 4, -4],
      [0.38, -0.12, 0.02, 0.5, -0.4, -0.02, 0.95, 0, 6, 16],
      [0.47, 0.16, -0.06, 0.44, 0.7, -0.14, 0.7, 30, 20, 20, 8],
      [0.6, 0.27, -0.04, 0.28, 1, -0.05, -0.1, 50, 32, 14, 10],
      [0.76, 0.24, 0.06, 0.24, 0.85, 0.25, -0.5, 54, 34, 6, 6],
      [1, 0.14, 0.12, 0.3, 0.72, 0.72, 0.1, 34, 18, 2, 2],
    ]),
    // back again with a whole turn of her in it
    1: hvK([
      [0, 0.16, 0.1, 0.28, 0.76, 0.6, -0.1, 38, 10, 2],
      [0.15, 0.24, 0.06, 0.24, 0.9, 0.15, -0.45, 54, 26, 8, 6],
      [0.3, 0.12, -0.04, 0.42, 0.85, -0.05, 0.5, 34, -50, 14, 8],
      [0.46, -0.14, 0.0, 0.5, 0.1, 0.04, 1, 0, -210, 12],
      [0.62, -0.4, 0.08, 0.3, -0.9, 0.16, 0.35, -30, -340, 6, -6],
      [0.78, -0.4, 0.16, 0.14, -0.9, 0.4, -0.3, -44, -380, 0, -6],
      [1, -0.28, 0.18, 0.16, -0.5, 0.8, -0.35, -28, -366, 0],
    ]),
    2: hvK([
      [0, -0.2, 0.3, 0.16, -0.3, 0.95, -0.25, -14, 0, -6],
      [0.17, -0.1, 0.56, 0.05, -0.15, 0.3, -0.95, -12, 0, -22],
      [0.28, -0.07, 0.56, 0.24, -0.02, 0.95, 0.15, -4, 0, -4],
      [0.38, -0.03, 0.16, 0.5, 0, 0.1, 1, 2, 0, 16],
      [0.46, -0.02, -0.18, 0.44, 0.02, -0.65, 0.75, 6, 0, 32],
      [0.62, -0.02, -0.16, 0.44, 0.02, -0.6, 0.8, 6, 0, 28],
      [1, -0.06, -0.1, 0.42, -0.02, -0.55, 0.82, 2, 0, 18],
    ]),
    3: HV_UP,
  },
  nailbat: {
    // off the shoulder, through the ball, round the other shoulder
    0: hvK([
      [0, -0.27, 0.2, 0.2, -0.34, 0.86, -0.4, -26, -8, 0],
      [0.17, -0.32, 0.24, 0.08, -0.42, 0.86, -0.4, -46, -28, -6, -4],
      [0.28, -0.34, 0.02, 0.26, -0.9, 0.3, -0.15, -34, -8, 4],
      [0.37, -0.1, -0.05, 0.48, -0.35, -0.02, 0.95, 0, 10, 12],
      [0.46, 0.14, -0.02, 0.44, 0.8, 0.02, 0.6, 28, 22, 14, 6],
      [0.6, 0.24, 0.12, 0.24, 0.8, 0.4, -0.5, 52, 34, 6, 6],
      [1, 0.22, 0.14, 0.22, 0.62, 0.55, -0.6, 46, 26, 0, 2],
    ]),
    1: hvK([
      [0, 0.22, 0.14, 0.22, 0.62, 0.55, -0.6, 44, 10, 0],
      [0.16, 0.24, 0.14, 0.2, 0.6, 0.65, -0.5, 56, 26, -2, 4],
      [0.28, 0.16, -0.02, 0.4, 0.95, 0.12, 0.2, 36, 8, 8, 4],
      [0.38, -0.08, -0.04, 0.5, 0.1, 0, 1, 4, -10, 12],
      [0.48, -0.32, 0.04, 0.38, -0.85, 0.08, 0.5, -26, -22, 10, -4],
      [0.62, -0.38, 0.16, 0.14, -0.7, 0.5, -0.5, -46, -30, 2, -4],
      [1, -0.26, 0.12, 0.18, -0.22, 0.7, -0.68, -28, -10, 0],
    ]),
    3: HV_UP,
  },
};
HV.nailbat[2] = HV.cross[2];
HV.gscythe = { 0: HV.cross[0], 1: HV.cross[1], 2: HV.cross[2], 3: HV_UP, 4: HV.cross[1] };
// Dirge's stand: a long iron pole. It is dragged round from the hips, and she needs the whole follow-through to stop it
HV.micstand = {
  0: hvK([
    [0, -0.26, 0.1, 0.2, -0.5, 0.75, -0.45, -28, -10, 0],
    [0.2, -0.36, 0.16, 0.03, -0.8, 0.3, -0.55, -56, -30, -6, -8],
    [0.34, -0.42, 0.03, 0.24, -1, -0.03, 0, -34, -10, 8, -4],
    [0.43, -0.12, -0.06, 0.5, -0.4, -0.1, 0.95, 0, 8, 20],
    [0.52, 0.16, -0.1, 0.42, 0.75, -0.08, 0.65, 32, 22, 22, 10],
    [0.66, 0.28, -0.02, 0.26, 1, 0.1, -0.25, 56, 36, 12, 12],
    [0.82, 0.26, 0.06, 0.24, 0.85, 0.3, -0.5, 58, 36, 6, 8],
    [1, 0.16, 0.1, 0.3, 0.75, 0.65, 0.05, 36, 20, 2, 3],
  ]),
  1: hvK([
    [0, 0.18, 0.1, 0.3, 0.75, 0.6, -0.1, 40, 12, 0],
    [0.2, 0.26, 0.14, 0.24, 0.8, 0.35, -0.6, 60, 32, -4, 8],
    [0.34, 0.2, -0.02, 0.38, 1, -0.05, 0.15, 38, 12, 12, 6],
    [0.44, -0.06, -0.08, 0.5, 0.2, -0.08, 1, 4, -8, 22],
    [0.54, -0.34, -0.06, 0.36, -0.85, -0.05, 0.5, -30, -24, 18, -8],
    [0.7, -0.42, 0.06, 0.16, -0.95, 0.2, -0.35, -54, -38, 8, -10],
    [1, -0.32, 0.06, 0.24, -0.6, 0.5, -0.5, -32, -16, 0, -2],
  ]),
  // dug in low behind her, then heaved up over her head
  3: hvK([
    [0, -0.32, -0.08, 0.24, -0.6, -0.3, -0.7, -32, -14, 10],
    [0.2, -0.36, -0.24, 0.2, -0.6, -0.6, -0.5, -46, -24, 26, -6],
    [0.34, -0.22, -0.22, 0.42, -0.35, -0.6, 0.7, -20, -6, 24, -2],
    [0.45, -0.08, 0.12, 0.52, 0, 0.25, 1, 6, 6, 4],
    [0.56, -0.06, 0.48, 0.28, 0.1, 1, 0.2, 16, 12, -14],
    [0.72, -0.08, 0.56, 0.12, 0.05, 0.8, -0.6, 14, 10, -20],
    [1, -0.14, 0.42, 0.2, -0.15, 0.95, -0.3, 0, 0, -6],
  ]),
  // all the way round, the pole flat out and pulling her along
  4: hvK([
    [0, -0.16, 0.38, 0.2, -0.2, 0.95, -0.3, -10, 0, -4],
    [0.17, -0.36, 0.2, 0.08, -0.75, 0.4, -0.55, -54, -34, 0, -8],
    [0.3, -0.42, 0.03, 0.26, -1, 0, 0.1, -32, 30, 12, -6],
    [0.46, -0.34, -0.02, 0.4, -0.75, -0.06, 0.65, -14, 170, 16, 4],
    [0.6, -0.14, -0.04, 0.5, -0.25, -0.05, 1, 8, 290, 16, 8],
    [0.72, 0.14, -0.04, 0.44, 0.65, 0, 0.75, 34, 378, 16, 10],
    [0.86, 0.27, 0.05, 0.26, 0.95, 0.25, -0.3, 56, 398, 8, 8],
    [1, 0.16, 0.1, 0.3, 0.7, 0.7, 0, 34, 374, 2, 2],
  ]),
};
HV.gscythe[4] = HV.micstand[4]; // from her right, where the cut before it ends
// the morning star: the handle goes first, the ball comes after it and takes her with it
HV.flail = {
  0: hvK([
    [0, -0.26, 0.22, 0.18, -0.3, 0.85, -0.45, -24, -8, 0],
    [0.2, -0.3, 0.4, 0.04, -0.4, 0.6, -0.75, -50, -28, -14, -6],
    [0.34, -0.38, 0.28, 0.26, -0.75, 0.65, 0.3, -30, -8, 0, -4],
    [0.45, -0.12, 0.04, 0.5, -0.3, 0.1, 1, 2, 10, 20],
    [0.55, 0.14, -0.14, 0.44, 0.6, -0.35, 0.7, 32, 24, 28, 10],
    [0.7, 0.26, -0.08, 0.28, 0.95, -0.2, 0.1, 54, 36, 20, 12],
    [0.85, 0.26, 0.04, 0.26, 0.9, 0.3, -0.25, 56, 34, 8, 8],
    [1, 0.18, 0.1, 0.3, 0.75, 0.6, 0, 36, 18, 0, 3],
  ]),
  1: hvK([
    [0, 0.2, 0.08, 0.3, 0.8, 0.5, 0, 40, 14, 0],
    [0.2, 0.27, 0.12, 0.26, 0.9, 0.3, -0.35, 60, 34, 4, 10],
    [0.34, 0.18, 0.02, 0.4, 0.95, 0.05, 0.3, 36, 12, 12, 6],
    [0.45, -0.08, 0.02, 0.5, 0.1, 0.08, 1, 2, -10, 18],
    [0.55, -0.34, 0.1, 0.36, -0.85, 0.2, 0.5, -32, -26, 12, -8],
    [0.7, -0.42, 0.2, 0.16, -0.9, 0.45, -0.25, -56, -40, 0, -12],
    [1, -0.32, 0.18, 0.18, -0.6, 0.75, -0.3, -32, -16, 0, -2],
  ]),
  4: hvK([
    [0, -0.3, 0.2, 0.18, -0.55, 0.75, -0.3, -30, -10, 0],
    [0.16, -0.36, 0.26, 0.06, -0.75, 0.45, -0.5, -54, -36, -4, -10],
    [0.3, -0.42, 0.1, 0.26, -1, 0.1, 0.15, -30, 30, 10, -8],
    [0.46, -0.4, 0.06, 0.36, -0.9, 0.05, 0.45, -18, 170, 14, -10],
    [0.62, -0.2, 0.02, 0.48, -0.4, 0.02, 0.95, 4, 300, 18, 4],
    [0.74, 0.12, -0.06, 0.46, 0.55, -0.12, 0.8, 34, 380, 22, 10],
    [0.87, 0.26, 0, 0.28, 0.95, 0.1, 0, 56, 400, 12, 10],
    [1, 0.18, 0.08, 0.3, 0.75, 0.6, 0, 34, 374, 2, 2],
  ]),
};
// when a cut can hit, as a share of its time, where that is not the usual stretch
const HV_HIT = {
  tomb: { 0: [0.44, 0.84] },
  micstand: { 0: [0.3, 0.7], 1: [0.3, 0.7], 3: [0.32, 0.66] },
  flail: { 0: [0.32, 0.74], 1: [0.32, 0.74] },
};
const _hvS = V3(), _hvE = V3(), _hvP = V3(), _hvW = V3(), _hvB = V3(), _hvQ = new T3.Quaternion(), _hvR = new T3.Quaternion(), _hvU = new T3.Quaternion();
// two bones to a point. o: her shoulder, t: the point, both seen from the chest and not turned. set: what to do with the two directions
function twoBone(o, t, a, b, px, py, pz, k, f) {
  _hvW.subVectors(t, o);
  const d = clamp(_hvW.length(), Math.abs(a - b) + 0.03, (a + b) * 0.997);
  _hvW.normalize();
  _hvP.set(px, py, pz);
  _hvP.addScaledVector(_hvW, -_hvP.dot(_hvW)).normalize();
  const c = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
  k.copy(_hvW).multiplyScalar(c).addScaledVector(_hvP, Math.sqrt(1 - c * c));
  f.copy(_hvW).multiplyScalar(d).addScaledVector(k, -a).normalize();
}
// arm to a point measured from her chest, for the pose before the springs
function chestArm(r, right, x, y, z, w = 1, px, py = -0.75, pz = -0.35) {
  const u = right ? B.uaR : B.uaL, l = u + 1;
  _hvS.subVectors(r.h[u], r.h[B.chest]).applyQuaternion(r.q[B.chest]);
  twoBone(_hvS, _hvB.set(x, y, z).multiplyScalar(r.U), r.len[u], r.len[l] + r.len[l + 1] * 0.85, px ?? (right ? -0.75 : 0.75), py, pz, _hvE, _hvW2);
  const kx = _hvE.x, ky = _hvE.y, kz = _hvE.z, fx = _hvW2.x, fy = _hvW2.y, fz = _hvW2.z;
  limbMix(r, u, w, () => (r.aim(u, kx, ky, kz), r.aim(l, fx, fy, fz)));
}
const _hvW2 = V3();
// the whole swing. Returns true if this weapon has one
function heavyPose(r, n, u, pit, x = {}) {
  const M = HV[r.swk], c = M && M[n];
  // through her own eyes the old cuts stay: they keep the blade in the picture
  if (!c || r.fist || r.ab || (r === RG && fpv())) return false;
  const o = hvAt(c, u);
  const [hx, hy, hz, bx, by, bz, cy, ry, sx, sz] = o;
  r.rot(B.chest, 1, 0, 0, sx * 0.45);
  r.rot(B.spine, 1, 0, 0, sx * 0.55);
  r.rot(B.spine, 0, 0, 1, sz);
  r.rot(B.chest, 0, 1, 0, cy * 0.55);
  r.rot(B.spine, 0, 1, 0, cy * 0.45);
  r.rot(B.head, 0, 1, 0, -cy * 0.8 - clamp(ry, -30, 30) * 0.7);
  r.rot(B.head, 1, 0, 0, -sx * 0.7);
  chestArm(r, true, hx, hy + pit * 0.1, hz);
  r.blade.set(bx, by + pit * 0.6, bz).normalize();
  let g = 1;
  if (r.swk === "tomb" && n === 0) {
    g = tipArms(r, u);
    if (u < TIP.got + 0.05) r.tipU = u;
  }
  if (g > 0) {
    const G_ = GRIP[r.swk], d = G_.l0 + 0.0;
    chestArm(r, false, hx + r.blade.x * d, hy + pit * 0.1 + r.blade.y * d, hz + r.blade.z * d, g, 0.8, -0.7, -0.1);
  }
  const a = ry + (r.swk !== "nailbat" && (n === 1 || n === 4) ? 0 : x.spin || 0);
  if (a) {
    r.rot(B.root, 0, 1, 0, a);
    r.blade.applyAxisAngle(UP, a * D2R);
  }
  r.lk = g;
  r.stiffA = 1;
  return true;
}
// the tombstone stands there. Her left hand shoves it, it tips over, and the right one is already waiting for it
const TIP = { hit: 0.15, got: 0.38 };
function tipArms(r, u) {
  const a = ramp(u, 0, TIP.hit * 0.75), b = ramp(u, TIP.hit * 0.7, TIP.hit * 1.35), c = ramp(u, 0.24, 0.42);
  chestArm(r, false, lerp(0.5, lerp(0.42, -0.12, b), a), lerp(0, 0.12, a) - 0.05 * b, lerp(0.3, 0.52, a), 1 - c, 0.9, -0.2, -0.2);
  return c;
}
// where the stone is while nobody holds it. Fills p and q, returns how much of it is still falling
const _hvtA = V3(), _hvtF = V3(), _hvtX = V3();
function tipFly(r, u, p, q) {
  const v = clamp((u - TIP.hit) / (TIP.got - TIP.hit), 0, 1), f = 56 * D2R * v * v, U = r.U, L = 1.06 * r.big * U;
  _hvtA.set(-Math.sin(f) * 0.93, Math.cos(f), -Math.sin(f) * 0.36).normalize();
  // the foot of it slides away under it
  _hvtF.set(lerp(0.12, 0.86, v * v) * U, 0.0, lerp(0.78, 0.8, v) * U);
  p.copy(_hvtF).addScaledVector(_hvtA, L);
  cBasis(q, _hvtA.negate(), _hvtX.set(0, 0, 1));
  return 1 - ramp(u, TIP.got - 0.03, TIP.got + 0.05);
}
// called by solve once the springs are done: the blade stays out of the floor, the left hand closes on the handle where it can reach it
function gripLock(r) {
  const w = (r.lk || 0) * ramp(r.dk || 0, 0.55, 1), G_ = GRIP[r.swk];
  r.gw = w;
  r.lk = 0;
  if (r.pk > 0) return plantLock(r);
  if (!G_ || w <= 0 || r.stiff) return;
  const c = r.c, h = r.h, U = r.U;
  // right hand, seen from the chest
  const sh = _hvS.subVectors(h[B.uaR], h[B.chest]).applyQuaternion(c[B.chest]);
  sh.add(_hvE.subVectors(h[B.laR], h[B.uaR]).applyQuaternion(c[B.uaR])).add(_hvE.subVectors(h[B.haR], h[B.laR]).applyQuaternion(c[B.laR]));
  sh.addScaledVector(_hvE.copy(r.rd[B.haR]).applyQuaternion(c[B.haR]), r.len[B.haR] * 0.85);
  const H_ = _hvR3.copy(sh), y = H_.y + r.p[B.chest].y - G_.r * U * 0, b = r.blade, L = G_.tip * U;
  const fl = G_.m || 0.04;
  if (r.gr && y + b.y * L < fl) {
    b.y = clamp((fl - y) / L, -0.98, 0.98);
    const f = Math.hypot(b.x, b.z) || 1, k = Math.sqrt(1 - b.y * b.y) / f;
    b.x *= k; b.z *= k;
  }
  tailOut(r, H_, b, w);
  if (r.swk === "flail") flailLead(r, b);
  const u = B.uaL, l = u + 1, S = _hvS.subVectors(h[u], h[B.chest]).applyQuaternion(c[B.chest]), a = r.len[u], e = r.len[l] + r.len[l + 1] * 0.85, R = (a + e) * 0.985;
  // slide along the handle until it is in reach
  let d = G_.l0 * U, best = 1e9;
  for (let i = 0; i <= 14; i++) {
    const t = lerp(G_.l[0], G_.l[1], i / 14) * U, q = _hvB.copy(H_).addScaledVector(b, t).distanceTo(S), z = Math.max(0, q - R) * 8 + Math.max(0, 0.16 - q) * 4 + Math.abs(t - G_.l0 * U) * 0.4;
    if (z < best) (best = z), (d = t);
  }
  r.gd = r.gd === undefined || r.gdt !== r.ms - 1 ? d : lerp(r.gd, d, 0.35);
  r.gdt = r.ms;
  _hvB.copy(H_).addScaledVector(b, r.gd);
  // elbow stays on the side it already is on
  _hvW2.subVectors(h[l], h[u]).applyQuaternion(c[u]);
  _hvQ.copy(c[B.chest]);
  const px = _hvW2.x + 0.12, py = _hvW2.y - 0.1, pz = _hvW2.z;
  twoBone(S, _hvB, a, e, px, py, pz, _hvE, _hvW2);
  const set = (i, to) => {
    _hvP.copy(r.rd[i]).applyQuaternion(c[i]);
    _hvU.setFromUnitVectors(_hvP, to);
    if (w < 1) _hvU.slerp(_hvQ.identity(), 1 - w);
    for (let j = i; j < u + 3; j++) c[j].premultiply(_hvU).normalize();
  };
  set(u, _hvE);
  _hvP.copy(r.rd[l]).applyQuaternion(c[l]);
  set(l, _hvW2);
  set(u + 2, _hvW2);
}
const _hvR3 = V3();
// ---------------------------------------------------------------- a long handle goes round her, never through her
const _hcA = V3(), _hcB = V3(), _hcQ = new T3.Quaternion(), _hcO = V3();
// how far v (seen from her root) has to move to be outside of her. Fills o
function bodyOut(r, v, rad, o) {
  let m = 0;
  o.set(0, 0, 0);
  for (const e of girth(r.k).R.slice(0, 3)) {
    _hcA.subVectors(v, r.p[e.b]).applyQuaternion(_hcQ.copy(r.c[e.b]).conjugate());
    // it fades in above and below, so nothing jumps
    const y = Math.min(_hcA.y - e.y0, e.y1 - _hcA.y) / 0.04 + 1;
    if (y <= 0) continue;
    const X = e.x + rad, Z = (_hcA.z > 0 ? e.f : e.k) + rad;
    let x = _hcA.x / X, z = _hcA.z / Z;
    const d = Math.hypot(x, z);
    if (d >= 1) continue;
    if (d < 0.05) (x = 0), (z = 0.05 * (_hcA.z < 0 ? -1 : 1));
    const k = (1 / Math.max(d, 0.05) - 1) * Math.min(1, y);
    _hcB.set(x * X * k, 0, z * Z * k);
    const l = _hcB.length();
    if (l > m) (m = l), o.copy(_hcB).applyQuaternion(r.c[e.b]);
  }
  return m;
}
// the end of the handle behind her hands: b turns until it is clear. H_: her right hand, seen from the chest
const TAIL = { gscythe: 0.24, micstand: 0.56, flail: 0.46 };
function tailOut(r, H_, b, w) {
  const L = TAIL[r.swk] * r.U;
  if (!L) return;
  for (let n = 0; n < 3; n++) {
    let m = 0;
    _hvP.set(0, 0, 0);
    for (let i = 1; i <= 6; i++) {
      const t = (L * i) / 6, l = bodyOut(r, _hvW.copy(H_).add(r.p[B.chest]).addScaledVector(b, -t), r.swk === "micstand" && i > 4 ? 0.08 : 0.03, _hcO) * (L / Math.max(t, L * 0.4));
      if (l > m) (m = l), _hvP.copy(_hcO).multiplyScalar(L / Math.max(t, L * 0.4));
    }
    if (m < 0.003) return;
    b.multiplyScalar(L).addScaledVector(_hvP, -w).normalize();
  }
}
// the whole shaft while it is on its way between her back, her hand and the floor: it is carried round her
const SHAFT = { gscythe: [-0.72, 0.35], micstand: [-0.45, 0.9] };
function shaftOut(r, s, w) {
  const S = SHAFT[r.swk];
  if (!S || w <= 0) return;
  for (let n = 0; n < 3; n++) {
    let m = 0;
    _hvP.set(0, 0, 0);
    for (let i = 0; i <= 12; i++) {
      const l = bodyOut(r, _hvW.set(0, lerp(S[0], S[1], i / 12) * s.scale.y, 0).applyQuaternion(s.quaternion).add(s.position), 0.03, _hcO);
      if (l > m) (m = l), _hvP.copy(_hcO);
    }
    if (m < 0.003) return;
    s.position.addScaledVector(_hvP, w);
  }
}
// ---------------------------------------------------------------- out of her back: thrown up, once round, and caught
// v 0 on her back, 1 in her hand. p and q: where it hangs. h, qh: the hand
const TOSS = { tomb: 0.3 };
function tossFly(r, s, v, h, qh) {
  stowAt(r, 1, _hvtF, _hvQ);
  const e = clamp((v - 0.22) / 0.78, 0, 1), k = sst(e), U = r.U;
  _hvtX.set(-0.34 * U, 0.1 * U, -0.12 * U).applyQuaternion(r.c[B.chest]);
  // out sideways first, then up over her head
  s.position.copy(_hvtF).lerp(h, k).addScaledVector(_hvtX, Math.sin(Math.min(1, v * 1.25) * Math.PI));
  s.position.y += (0.2 * sst(clamp(v / 0.3, 0, 1)) * (1 - k) + 0.5 * 4 * e * (1 - e)) * U;
  // the heavy end swings out behind her and up. In the air it goes round once like a bottle
  _hvtA.set(1, 0, 0).applyQuaternion(r.c[B.chest]);
  s.quaternion.copy(_hvQ).premultiply(_hvR.setFromAxisAngle(_hvtA, Math.PI * 0.94 * sst(clamp(v / 0.62, 0, 1)))).slerp(qh, ramp(v, 0.5, 0.95));
  s.quaternion.multiply(_hvR.setFromAxisAngle(Y_, Math.PI * 2 * ramp(v, 0.15, 0.95)));
  stowScale(r, s, k);
}
// arms while it is in the air: the right one flings it up and stays there for it, the left one comes to help
function tossArms(r, v) {
  const e = ramp(v, 0.28, 0.6);
  reach(r, 0.25 * (1 - e) * v, 0, 1);
  chestArm(r, true, -0.16, lerp(0.3, 0.46, e), 0.16, e);
  chestArm(r, false, lerp(0.4, 0.0, ramp(v, 0.5, 1)), lerp(-0.1, 0.36, ramp(v, 0.4, 1)), 0.32, 1);
  r.rot(B.head, 1, 0, 0, -22 * Math.sin(v * Math.PI));
  r.rot(B.spine, 1, 0, 0, -10 * Math.sin(v * Math.PI));
  r.blade.set(-0.12, 1, -0.05).normalize();
}
// after put(): the weapon hangs lower in her hand when both hold it, or it is not in her hand at all
function heavyWep(r, s, h) {
  const G_ = GRIP[r.swk];
  if (!G_) return;
  // her hands slide back up the handle when the cut is over, they do not jump
  r.go = Math.max(r.gw || 0, (r.go || 0) - 0.06);
  if (r.go > 0 && G_.r) s.position.addScaledVector(_hvtX.set(0, 1, 0).applyQuaternion(s.quaternion), -G_.r * r.U * sst(r.go) * sst(r.dk));
  if (r.tipU !== undefined) {
    const w = tipFly(r, r.tipU, _hvtF, _hvQ);
    const i = sst(clamp(r.tipU / 0.12, 0, 1));
    _hvtF.lerpVectors(r.tp0, _hvtX.copy(_hvtF), i);
    _hvQ.copy(_hvR.copy(r.tq0).slerp(_hvQ, i));
    s.position.lerp(_hvtF, w);
    s.quaternion.slerp(_hvQ, w);
    const z = lerp(r.ts0, r.big, sst(clamp(r.tipU / 0.3, 0, 1)));
    s.scale.setScalar(z);
  }
  r.tipU = undefined;
  shaftOut(r, s, ramp(r.dk || 0, 0, 0.3) * sst(clamp((1 - (r.go || 0)) * 3, 0, 1)));
}
// before put(): where the stone was when she let go of it
function heavyPre(r, s) {
  if (r.tipU === undefined) return void (r.tp1 = 0);
  if (r.tp1) return;
  r.tp1 = 1;
  (r.tp0 = r.tp0 || V3()).copy(s.position);
  (r.tq0 = r.tq0 || new T3.Quaternion()).copy(s.quaternion);
  r.ts0 = s.scale.y;
}
// ---------------------------------------------------------------- the bat rides on her shoulder until she wants a gun
function batRide(r, still) {
  r.limb(B.uaR, B.laR, UPR.aR.slice(0, 3), UPR.aR.slice(3));
  onShoulder(r, 1);
  r.blade.set(...OVER).normalize().applyQuaternion(_hvQ.identity().slerp(r.c[B.chest], 0.8));
  if (still) r.limbC(B.uaL, B.laL, [0.4, -0.95, 0], [0.05, -0.8, 0.5]);
}

// ---------------------------------------------------------------- leaning on it: both hands are put on the shaft last, so they are on it
// set in idles.js: r.pk how much, r.ph how high each hand holds, along r.pd from the foot at r.pf
function plantLock(r) {
  const w = r.pk, H_ = r.phh, c = r.c, h = r.h;
  r.pk = 0;
  for (let i = 0; i < H_.length; i++) {
    const right = !i, u = right ? B.uaR : B.uaL, l = u + 1, S = _hvS.subVectors(h[u], h[B.chest]).applyQuaternion(c[B.chest]);
    _hvB.copy(r.pf).addScaledVector(r.pd, H_[i] * r.U).sub(r.p[B.chest]);
    twoBone(S, _hvB, r.len[u], r.len[l] + r.len[l + 1] * 0.85, right ? -1 : 1, -0.55, -0.35, _hvE, _hvW2);
    for (const [k, to] of [[u, _hvE], [l, _hvW2], [u + 2, _hvW2]]) {
      _hvP.copy(r.rd[k]).applyQuaternion(c[k]);
      _hvU.setFromUnitVectors(_hvP, to);
      if (w < 1) _hvU.slerp(_hvQ.identity(), 1 - w);
      for (let j = k; j < u + 3; j++) c[j].premultiply(_hvU).normalize();
    }
  }
}

// ---------------------------------------------------------------- the launch: low, then a heel goes up through them and she goes all the way over
// nobody in reach: the same flip carries her back and away. n 6 on the wire
const HEEL_D = 0.6, HEEL_UP = 0.11;
const HEEL = clip([
  [0, { rx: 16, y: -0.1, sx: 16, lL: [0.3, -0.75, 0.75, 0.15, -1, -0.3], lR: [-0.3, -0.85, -0.5, -0.15, -0.6, -0.9], aL: [0.6, -0.7, 0.4, 0.4, -0.9, 0.3], aR: [-0.6, -0.6, -0.6, -0.6, -0.8, -0.4] }],
  [0.14, { rx: 26, y: -0.34, sx: 26, hx: -24, lL: [0.4, -0.35, 0.9, 0.2, -1, -0.35], lR: [-0.45, -0.6, -0.7, -0.3, -0.35, -1], aL: [0.35, -0.95, 0.25, 0.2, -1, 0.2], aR: [-0.8, -0.3, -0.7, -0.7, 0.3, -0.7] }],
  [0.3, { rx: -30, y: 0, sx: -14, hx: -10, lL: [0.1, -1, -0.2, 0.05, -1, -0.4], lR: [-0.12, -0.1, 1, -0.08, 0.25, 1], fR: 40, aL: [0.5, -0.8, -0.3, 0.3, -1, -0.2], aR: [-0.8, -0.2, -0.6, -0.7, -0.4, -0.7] }],
  [0.44, { rx: -105, sx: -20, cx: -14, lR: [-0.08, 0.5, 1, -0.05, 0.7, 1], lL: [0.12, -0.9, 0.2, 0.06, -1, -0.5], aL: [0.5, 0.8, -0.4, 0.3, 1, -0.3], aR: [-0.6, 0.7, -0.4, -0.4, 1, -0.3] }],
  [0.62, { rx: -215, sx: -10, lR: [-0.1, -0.3, 1, -0.05, -0.4, 1], lL: [0.14, -0.3, 0.9, 0.06, -1, -0.2], aL: [0.7, 0.2, -0.4, 0.5, 0.1, -0.7], aR: [-0.7, 0.2, -0.4, -0.5, 0.1, -0.7] }],
  [0.82, { rx: -335, sx: 4, lL: [0.16, 0, 1, 0.08, -1, -0.4], lR: [-0.16, -0.8, 0.2, -0.08, -1, -0.5], aL: [0.62, -0.35, 0.65, 0.15, 0.2, 0.95], aR: [-0.62, -0.35, 0.65, -0.15, 0.2, 0.95] }],
  [1, { rx: -360, sx: 6, lL: [0.16, -0.3, 0.9, 0.08, -1, -0.5], lR: [-0.16, -0.95, -0.1, -0.08, -0.8, -0.7], aL: [0.5, -0.45, 0.72, 0.05, 0.25, 0.97], aR: [-0.5, -0.4, 0.76, -0.05, 0.25, 0.97] }],
]);
// takes the place of everything that was posed before it. on: still on the floor
function heelPose(r, u, on) {
  r.zero();
  r.tw = 0;
  r.tag = r.tagA = "heel";
  lay(r, sample(HEEL, clamp(u, 0, 1)));
  r.pl = on && u < 0.25 ? 2 : 0;
  r.lk = 0;
}
// a red streak behind the kicking heel. After solve
function heelTrail(r, u) {
  if (u < 0.16 || u > 0.7) return void (r.hlp = null);
  r.root.updateMatrix();
  const p = r.hand(B.ftR, V3(), 1).applyMatrix4(r.root.matrix);
  if (r.hlp && r.hlp.distanceToSquared(p) < 4) {
    const q = r.hlp;
    for (let i = 0; i < 4; i++) parts.push({ p: q.clone().lerp(p, i / 4), v: V3(), t: 0, l: 0.2, s: 0.1, c: [1, 0.03, 0.09], g: 0, add: 1 });
  }
  r.hlp = p;
}
function backflip() {
  P.bf = { t: 0, up: 0 };
  P.upCd = 0.95;
  P.inv = Math.max(P.inv, 0.42);
  P.aimT = Math.max(P.aimT, 0.6);
  P.tr = P.land = P.slash = P.fid = null;
  P.slide = P.roll = P.dashT = P.fwd = P.bsh = 0;
  AU.play("whoosh", 0.55, 1.15);
}
// both flips leave the floor a moment after the key
function heelTick(dt) {
  const s = P.slash, b = P.bf, q = b || (s && s.n === 6 ? s : null);
  if (!q) return;
  if (b) b.t += dt;
  if (!q.off && q.t >= HEEL_UP) {
    q.off = 1;
    P.vel.y = b ? 7.6 : 8.2;
    if (b) {
      const f = flat(), w = wish(), x = w.x * f.z - w.z * f.x; // she can bend it to one side
      P.vel.x = -f.x * 11.5 + f.z * x * 6;
      P.vel.z = -f.z * 11.5 - f.x * x * 6;
    }
    P.ground = false;
    P.air = 1;
    squash(4);
    AU.play("jump", 0.6, 0.9);
  }
  if (b && (b.t >= HEEL_D || (b.off && b.t > 0.3 && P.ground) || P.rail || P.sigA || !P.alive || DU || P.stunT > 0)) P.bf = null;
}
