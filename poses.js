// poses.js: how each girl shows herself off, in the classes menu and on the class cards. One pose per girl, our own drawings.
// legs and body are angles, hands are places: [x to her left, y up, z towards you] in metres on a girl of normal size
"use strict";
// h: hips [tilt, turn], s: spine [tilt, back or forward], c: chest [turn, tilt], n: head [turn, nod, tilt]
// L, R: thigh and shin directions, f: feet [pitch, turn] left and right, y: how low she sits
// a, b: left and right hand [x, y, z, elbow x, elbow y, elbow z]. g: the right hand when it holds something, with where that points [up, forward]
const GLAM = [
  // 0 both hands open in front of her face, one elbow high: she looks at you between them
  { h: [5, 24], s: [-7, -5], c: [-10, 8], n: [-12, 6, 10], L: [0.24, -1, 0.34, 0.2, -1, -0.02], R: [-0.16, -1, -0.08, -0.14, -1, -0.12], f: [4, 26, 0, -24], y: -0.03,
    a: [0.2, 1.78, 0.2, 1.3, 0.7, 0.1], b: [-0.13, 1.44, 0.3, -1.1, -0.3, 0.1], g: [-0.5, 1.36, 0.28, 0.9, 0.4, -1, -0.4, 0] },
  // 1 one arm laid over her head holding the other elbow, whole side open, hip thrown out
  { h: [-6, -30], s: [9, -4], c: [14, -8], n: [22, 4, -10], L: [0.14, -1, 0.02, 0.12, -1, -0.1], R: [-0.1, -1, 0.36, -0.02, -1, 0.04], f: [0, 20, 10, -22], y: -0.02,
    a: [-0.2, 1.8, 0.0, 1.2, 0.9, 0.2], b: [0.2, 1.88, -0.03, -1.2, 0.8, 0.1], g: [-0.5, 1.02, 0.16, -0.75, 0.6, -1, -0.1, -0.5] },
  // 2 one hand under her chin, the other across her waist, ankles crossed
  { h: [6, 16], s: [-8, 2], c: [-6, 5], n: [-6, 8, 9], L: [0.02, -1, 0.2, -0.06, -1, 0.06], R: [-0.08, -1, -0.02, -0.02, -1, -0.06], f: [4, 26, 0, -14], y: 0,
    a: [0.09, 1.42, 0.24, 0.7, -1, 0.35], b: [0.12, 1.12, 0.22, -0.9, -0.4, 0.3], g: [-0.42, 1.0, 0.24, -0.7, 0.7, -1, -0.2, -0.4] },
  // 3 feet far apart, one spread hand before her eyes, the other thrown out low
  { h: [-3, -18], s: [4, -3], c: [-6, 3], n: [12, 5, -5], L: [0.52, -1, 0.26, 0.42, -1, 0.02], R: [-0.52, -1, 0.02, -0.42, -1, -0.12], f: [0, 34, 0, -38], y: -0.09,
    a: [0.4, 1.36, 0.36, 1, -0.6, 0.2], b: [-0.56, 1.02, 0.16, -1, 0.1, -0.4], g: [-0.58, 1.06, 0.2, -0.5, 0.85, -1, 0.1, -0.4] },
  // 4 leaning back, one arm folded over her chest with the elbow up, the other fist at her thigh, one leg long to the side
  { h: [-8, -20], s: [7, -8], c: [8, 5], n: [14, -6, -7], L: [0.62, -1, 0.1, 0.56, -1, 0.02], R: [-0.14, -1, 0.3, -0.1, -1, -0.06], f: [0, 40, 0, -16], y: -0.05,
    a: [-0.06, 1.38, 0.24, 1.2, 0.5, 0.1], b: [-0.3, 0.92, 0.18, -1, 0.1, -0.6], g: [-0.32, 0.96, 0.26, -0.75, 0.6, -1, 0, -0.5] },
  // 5 wrists crossed high in front of her, up on her toes
  { h: [4, 30], s: [-5, -9], c: [-14, 4], n: [-14, 4, 6], L: [0.0, -1, 0.24, -0.02, -1, 0.02], R: [-0.06, -1, -0.04, -0.04, -1, -0.12], f: [20, 14, 20, -10], y: 0.01,
    a: [-0.2, 1.62, 0.26, 1, -0.4, 0.3], b: [0.2, 1.52, 0.32, -1, -0.5, 0.3], g: [-0.52, 1.5, 0.22, 0.95, 0.3, -1, -0.5, 0] },
  // 6 one hand behind her neck, the other sliding down her thigh
  { h: [8, 12], s: [-10, 3], c: [-4, -8], n: [-10, 8, 12], L: [0.12, -1, 0.0, 0.1, -1, -0.1], R: [-0.2, -1, 0.42, -0.14, -1, 0.02], f: [0, 24, 10, -26], y: -0.02,
    a: [0.12, 1.6, -0.1, 1.4, 0.3, 0.2], b: [-0.2, 0.84, 0.24, -1, 0, -0.3], g: [-0.24, 0.84, 0.3, -0.7, 0.66, -1, 0, -0.4] },
  // 7 bent towards you, both hands reaching out, fingers spread
  { h: [-4, 14], s: [6, 20], c: [-8, -8], n: [-4, -22, 12], L: [0.34, -1, 0.3, 0.26, -1, -0.02], R: [-0.3, -1, -0.16, -0.24, -1, -0.3], f: [0, 28, 0, -30], y: -0.07,
    a: [0.3, 1.24, 0.62, 0.9, -0.4, 0.2], b: [-0.14, 1.62, 0.56, -1.1, 0.4, 0.1], g: [-0.46, 1.3, 0.42, 0.5, 0.75, -1, -0.3, 0] },
  // 8 pointing straight at you, the other hand on the hip, chin up
  { h: [7, -22], s: [-8, -6], c: [16, -4], n: [8, -4, -7], L: [0.2, -1, 0.32, 0.16, -1, 0.0], R: [-0.14, -1, -0.06, -0.14, -1, -0.1], f: [4, 26, 0, -28], y: -0.02,
    a: [0.12, 1.4, 0.66, 0.8, -0.5, 0], b: [-0.25, 1.04, 0.05, -1, 0.1, -0.6], g: [-0.46, 1.44, 0.28, 0.9, 0.42, -1, -0.4, -0.1] },
];
const GP_ = { ribs: 0, vesper: 3, mask: 7, riot: 8, knox: 1, spine: 2, fang: 6, ash: 4, encore: 5 };
// the shape of each hand: left, right
const GHAND = [["open", "open"], ["cup", "cup"], ["point", "cup"], ["open", "open"], ["soft", "fist"], ["open", "open"], ["cup", "flat"], ["open", "open"], ["point", "cup"]].map((q) => q.map((f) => ({ f })));
const _gLow = [0.42, 1.04, 0.16, 1, 0.1, -0.5];
const _gl1 = V3(), _glF = [null, null];
// hold: something is in her right hand, so that arm goes where the pose wants the weapon
function girlPose(r, i, t, hold) {
  const p = GLAM[i % GLAM.length], u = r.U || 1, q = Math.sin(t * 1.5), w = Math.sin(t * 0.8);
  r.rot(B.root, 0, 0, 1, p.h[0] + w * 0.8);
  r.rot(B.root, 0, 1, 0, p.h[1]);
  r.rot(B.spine, 0, 0, 1, p.s[0] - w);
  r.rot(B.spine, 1, 0, 0, p.s[1] + q * 1.2);
  r.rot(B.chest, 0, 1, 0, p.c[0] + w * 1.4);
  r.rot(B.chest, 0, 0, 1, p.c[1]);
  r.rot(B.head, 0, 1, 0, p.n[0] + w * 1.6);
  r.rot(B.head, 1, 0, 0, p.n[1]);
  r.rot(B.head, 0, 0, 1, p.n[2] * 1.3);
  r.limb(B.ulL, B.llL, p.L.slice(0, 3), p.L.slice(3));
  r.limb(B.ulR, B.llR, p.R.slice(0, 3), p.R.slice(3));
  r.foot(B.ftL, p.f[0], p.f[1]);
  r.foot(B.ftR, p.f[2], p.f[3]);
  r.off.y = p.y - 0.008 * q;
  const arm = (right, v, k) => armTo(r, right, _gl1.set(v[0] * u, (v[1] + 0.008 * q) * u, v[2] * u), 1, v[k], v[k + 1], v[k + 2]);
  // a gun in the left hand too: that one stays low, away from her face
  const two = hold && r.gun && r.gun[1] && r.gun[1].visible;
  arm(0, two ? _gLow : p.a, 3);
  hold ? arm(1, p.g, 5) : arm(1, p.b, 3);
  const H = GHAND[i % GLAM.length];
  _glF[0] = H[0];
  _glF[1] = hold ? null : H[1];
  r.fg = _glF;
  return p.g;
}
const poseOf = (c) => GP_[(GIRLS[c.g] || {}).k] ?? 0;
