// poses.js: how each girl shows herself off, in the classes menu and on the class cards. One pose per girl, our own drawings.
// legs and body are angles, hands are places: [x to her left, y up, z towards you] in metres on a girl of normal size
"use strict";
// h: hips [tilt, turn], s: spine [tilt, back or forward], c: chest [turn, tilt], n: head [turn, nod, tilt]
// L, R: thigh and shin directions, f: feet [pitch, turn] left and right, y: how low she sits
// a, b: left and right hand [x, y, z, elbow x, elbow y, elbow z]. g: the right hand when it holds something, with where that points [up, forward]
const GLAM = [
  // hip out, one arm over her head, the other hand low on the hip
  { h: [9, -16], s: [-13, -4], c: [12, -7], n: [10, 4, 9], L: [0.05, -1, 0.3, -0.12, -1, -0.02], R: [-0.24, -1, -0.02, 0.02, -1, -0.12], f: [4, 24, 0, -30], y: -0.02,
    a: [-0.04, 1.93, -0.04, 1, 0.5, -0.2], b: [-0.25, 1.02, 0.1, -1, 0.1, -0.7], g: [-0.52, 1.26, 0.26, 1, 0.14, -1, -0.5, -0.4] },
  // both hands behind her head, back bent like a bow
  { h: [-8, 18], s: [11, -13], c: [-12, 7], n: [-14, -7, -10], L: [0.2, -1, 0.05, 0.06, -1, -0.18], R: [-0.02, -1, 0.42, 0.1, -1, -0.22], f: [0, 22, 14, -10], y: -0.03,
    a: [0.12, 1.66, -0.12, 1.4, 0.6, 0.3], b: [-0.12, 1.66, -0.12, -1.4, 0.6, 0.3], g: [-0.46, 1.72, 0.12, 1, 0.1, -1, -0.4, -0.2] },
  // turned away, chin over the shoulder, a finger under it
  { h: [8, 48], s: [-8, 4], c: [18, -5], n: [-58, 2, 7], L: [0.14, -1, 0.12, 0.05, -1, -0.24], R: [-0.16, -1, -0.12, -0.12, -1, -0.34], f: [0, 40, 0, 10], y: -0.03,
    a: [0.13, 1.38, 0.27, 0.7, -1, 0.3], b: [-0.03, 1.17, 0.24, -0.7, -0.6, 0.2], g: [-0.3, 0.98, 0.18, -0.55, 0.8, -1, -0.2, -0.6] },
  // feet far apart, hips swung, one hand reaching for you
  { h: [-7, -24], s: [12, 7], c: [-8, 6], n: [22, 6, -8], L: [0.62, -1, 0.3, 0.34, -1, -0.12], R: [-0.5, -1, -0.04, -0.42, -1, -0.32], f: [0, 34, 0, -40], y: -0.1,
    a: [0.5, 1.2, 0.46, 0.8, -0.5, 0.1], b: [-0.27, 1.04, 0.02, -1, 0.2, -0.6], g: [-0.32, 1.02, 0.2, -0.7, 0.7, -1, -0.1, -0.6] },
  // fists on the hips, chin up, looking down on everybody
  { h: [7, -10], s: [-9, -7], c: [6, -4], n: [6, -9, -9], L: [0.34, -1, 0.26, 0.12, -1, -0.08], R: [-0.2, -1, -0.06, -0.12, -1, -0.16], f: [0, 30, 0, -26], y: -0.04,
    a: [0.24, 1.08, 0.07, 1, 0, -0.5], b: [-0.24, 1.08, 0.07, -1, 0, -0.5], g: [-0.5, 1.4, 0.2, 1, 0.1, -1, -0.5, -0.2] },
  // up on her toes with crossed legs, wrists crossed over her chest
  { h: [-6, 14], s: [9, -8], c: [-8, 5], n: [-12, 7, -7], L: [-0.14, -1, 0.26, -0.2, -1, 0.1], R: [0.04, -1, -0.02, 0.06, -1, -0.12], f: [18, 18, 18, -12], y: 0.0,
    a: [-0.12, 1.5, 0.2, 0.9, -0.7, 0.2], b: [0.12, 1.42, 0.24, -0.9, -0.7, 0.2], g: [-0.34, 1.2, 0.36, 0.9, 0.42, -1, -0.7, -0.2] },
  // one hand in her hair, the other running down her thigh, all of her in one S
  { h: [11, 22], s: [-15, 3], c: [-6, -9], n: [-18, 6, 14], L: [0.26, -1, 0.02, 0.18, -1, -0.12], R: [0.02, -1, 0.5, 0.0, -1, -0.34], f: [0, 26, 22, -4], y: -0.04,
    a: [0.14, 1.72, 0.03, 1.2, 0.3, 0.3], b: [-0.17, 0.86, 0.27, -1, 0, -0.3], g: [-0.24, 0.84, 0.3, -0.7, 0.66, -1, 0, -0.4] },
  // leaning in, one hand across the waist, two fingers framing one eye
  { h: [-9, -30], s: [10, 11], c: [10, 4], n: [18, -5, -11], L: [0.42, -1, 0.34, 0.2, -1, -0.24], R: [-0.24, -1, -0.24, -0.2, -1, -0.5], f: [0, 28, 0, -34], y: -0.09,
    a: [0.1, 1.6, 0.22, 1.1, -0.3, 0.1], b: [0.12, 1.12, 0.22, -0.8, -0.3, 0.2], g: [-0.42, 1.14, 0.2, -0.3, 0.95, -1, -0.2, -0.5] },
  // one knee pulled up, standing on a single heel
  { h: [6, 12], s: [-8, -6], c: [-10, -4], n: [-4, 5, 10], L: [0.16, -0.42, 0.9, -0.22, -1, -0.16], R: [-0.02, -1, -0.02, 0.0, -1, -0.06], f: [30, 0, 0, -20], y: 0.0,
    a: [0.42, 1.5, 0.3, 0.8, -0.7, 0], b: [-0.08, 1.9, -0.06, -1.2, 0.5, 0], g: [-0.52, 1.3, 0.22, 1, 0.12, -1, -0.5, -0.4] },
];
const GP_ = { ribs: 0, vesper: 7, mask: 1, riot: 3, knox: 8, spine: 2, fang: 6, ash: 4, encore: 5 };
// the shape of each hand: left, right
const GHAND = [["soft", "open"], ["flat", "flat"], ["point", "flat"], ["claw", "open"], ["flat", "flat"], ["open", "open"], ["soft", "open"], ["ring", "flat"], ["claw", "soft"]].map((q) => q.map((f) => ({ f })));
const _gLow = [0.42, 1.04, 0.16, 1, 0.1, -0.5];
const _gl1 = V3(), _glF = [null, null];
// hold: something is in her right hand, so that arm goes where the pose wants the weapon
function girlPose(r, i, t, hold) {
  const p = GLAM[i % GLAM.length], u = r.U || 1, q = Math.sin(t * 1.5), w = Math.sin(t * 0.8);
  r.rot(B.root, 0, 0, 1, p.h[0] * 1.5 + w * 0.8);
  r.rot(B.root, 0, 1, 0, p.h[1]);
  r.rot(B.spine, 0, 0, 1, p.s[0] * 1.6 - w);
  r.rot(B.spine, 1, 0, 0, p.s[1] + q * 1.2);
  r.rot(B.chest, 0, 1, 0, p.c[0] + w * 1.4);
  r.rot(B.chest, 0, 0, 1, p.c[1] * 1.5);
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
