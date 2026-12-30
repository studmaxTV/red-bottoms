// strikes.js: the body behind the blade. Every cut is wound up, thrown from the hips, carries on past the line and is caught again.
// The timing and the reach of a hit are in play.js and data.js, nothing here changes them
"use strict";
// how a blade is swung. h: how much of her body goes with it, two: both hands on the grip
const HEFT = {
  cross: { h: 1.5, two: 1 }, tomb: { h: 1.6, two: 1 }, gscythe: { h: 1.45, two: 1 }, flail: { h: 1.3 }, nailbat: { h: 1.4, two: 1 }, chainsaw: { h: 1.25, two: 1 }, micstand: { h: 1.25, two: 1 },
  katana: { h: 1.25 }, rapier: { h: 1.05 }, bonesaw: { h: 1.25 }, kunai: { h: 1.15 }, sickle: { h: 1.32 }, cleaver: { h: 1.4 }, stakes: { h: 1.2 }, mhook: { h: 1.34 }, armblade: { h: 1.35 },
};
const _s1 = V3(), _s2 = V3(), _s3 = V3(), _sQ = new T3.Quaternion();
const hump = (u, a, b, c, d) => ramp(u, a, b) * (1 - ramp(u, c, d));
// wound up, past the line, and back: -w at the start, 1.14 at the far end, 0.86 at rest
const heave = (u, lead = 0) => {
  const v = u + lead;
  return v < 0.14 ? -0.2 - 0.3 * sst(clamp(v / 0.14, 0, 1)) : v < 0.6 ? lerp(-0.5, 1.16, 1 - (1 - clamp((v - 0.14) / 0.44, 0, 1)) ** 2.6) : lerp(1.16, 0.8, ramp(v, 0.6, 1));
};
// one full turn you can follow with your eyes: a short wind up the other way, then round, and it is caught again
const spinAt = (u) => (u < 0.12 ? 26 * sst(u / 0.12) : 26 - 386 * (1 - (1 - clamp((u - 0.12) / 0.8, 0, 1)) ** 1.7));
// n: the kind of cut. u: how far through. odd: the other hand. x: { last, air }
function meleePose(r, n, u, pit, two, odd, x = {}) {
  if (heavyPose(r, n, u, pit, x)) return;
  const H_ = r.fist ? { h: 0.95 } : HEFT[r.swk] || { h: 1 },
    A = H_.h,
    s = odd ? -1 : 1,
    hip = heave(u, 0.05),
    ch = heave(u),
    heavy = A > 1.2 && !two,
    hit = hump(u, 0.12, 0.3, 0.5, 0.95);
  if (n === 4) {
    // all the way round, leaning out against the weight of it
    r.rot(B.spine, 1, 0, 0, 10);
    r.rot(B.root, 0, 0, 1, 15 * Math.min(A, 1.3) * hump(u, 0, 0.2, 0.7, 1));
    r.rot(B.root, 0, 1, 0, spinAt(u));
    r.rot(B.head, 0, 1, 0, -26);
  } else {
    // hips first, then the ribs, the head stays on whoever is about to get it
    const a = n === 0 ? 1 : n === 1 ? -1 : n === 5 ? 0.85 : n === 2 ? 0.4 : -0.4,
      yh = a * s * A * lerp(-20, 26, (hip + 0.5) / 1.66),
      ys = a * s * Math.min(A, 1.3) * lerp(-28, 26, (ch + 0.5) / 1.66),
      yc = a * s * Math.min(A, 1.3) * lerp(-30, 28, (ch + 0.5) / 1.66);
    if (n === 2 || n === 3) {
      const d = n === 2 ? 1 : -1;
      r.rot(B.chest, 1, 0, 0, d * lerp(-16, 20, (ch + 0.5) / 1.66) * A);
      r.rot(B.spine, 1, 0, 0, d * lerp(-20, 24, (ch + 0.5) / 1.66) * A);
      r.rot(B.head, 1, 0, 0, -d * lerp(-22, 26, (ch + 0.5) / 1.66));
    } else {
      r.rot(B.spine, 1, 0, 0, 13 * A * hit);
      r.rot(B.chest, 0, 0, 1, -a * s * 9 * A * hit);
      r.rot(B.head, 1, 0, 0, -12 * hit);
    }
    r.rot(B.chest, 0, 1, 0, yc);
    r.rot(B.spine, 0, 1, 0, ys);
    r.rot(B.head, 0, 1, 0, -(yc + ys + yh) * 0.86);
    r.rot(B.root, 0, 1, 0, yh);
    // the last one of a chain is thrown with everything: she goes round with it and a heel comes after
    if (x.spin) r.rot(B.root, 0, 1, 0, x.spin);
  }
  if (n === 4) {
    // arm and blade are thrown out by the turn and go all the way round with her. The blade trails a little behind the fist
    const g = spinAt(u) * D2R, lift = lerp(0.42, -0.12, sst(clamp(u, 0, 1))) + pit * 0.4, o = 1 - 0.55 * ramp(u, 0.86, 1);
    const dir = (a, y, v) => [Math.sin(a) * o, y, Math.cos(a) * o * v];
    const R = g - 1.45, L = g + 1.45;
    r.limb(B.uaR, B.laR, dir(R, lift, 1), dir(R + 0.12, lift + 0.05, 1));
    r.blade.set(...dir(R + 0.42, lift + 0.08, 1)).normalize();
    if (two) {
      r.limb(B.uaL, B.laL, dir(L, -lift * 0.6, 1), dir(L + 0.2, -lift * 0.5, 1));
      r.blade2.set(...dir(L + 0.55, -lift * 0.5, 1)).normalize();
    } else if (H_.two) {
      // both hands on something this heavy
      const a = _s1.copy(r.rd[B.uaR]).applyQuaternion(r.q[B.uaR]).multiplyScalar(r.len[B.uaR]).add(r.p[B.uaR]);
      a.addScaledVector(_s2.copy(r.rd[B.laR]).applyQuaternion(r.q[B.laR]), r.len[B.laR] * 0.85).addScaledVector(r.blade, -0.13 * r.U);
      armTo(r, false, a, 1, 0.2, -0.8, 0.1);
    } else r.limb(B.uaL, B.laL, dir(L, 0.05, 1), dir(L - 0.7, 0.3, 1));
  } else if (two) {
    swing(r, odd ? 1 : -1, odd && n !== 5 && n !== 3 && n !== 2 ? 0 : n, u, pit);
    const U = odd ? [B.uaR, B.laR] : [B.uaL, B.laL],
      m = odd ? -1 : 1;
    if (r.fist) r.limb(U[0], U[1], [0.35 * m, -0.55, 0.45], [-0.15 * m, 0.75, 0.6]);
    // the other one is already drawn back for its turn
    else r.limb(U[0], U[1], [lerp(0.6, 0.86, hit) * m, lerp(-0.5, -0.1, hit), lerp(0.1, -0.6, hit)], [0.4 * m, lerp(0.1, 0.35, hit), lerp(0.9, 0.2, hit)]);
    (odd ? r.blade : r.blade2).set(0.35 * m, 0.8, lerp(0.35, -0.5, hit)).normalize();
  } else {
    swing(r, -1, n, u, pit);
    if (H_.two && n !== 4) {
      // the left hand is on the grip as well, as far as it can reach
      const a = _s1.copy(r.rd[B.uaR]).applyQuaternion(r.q[B.uaR]).multiplyScalar(r.len[B.uaR]).add(r.p[B.uaR]);
      a.addScaledVector(_s2.copy(r.rd[B.laR]).applyQuaternion(r.q[B.laR]), r.len[B.laR] * 0.85).addScaledVector(r.blade, -0.13 * r.U);
      armTo(r, false, a, 1, 0.2, -0.8, 0.1);
    } else if (n === 5) r.limb(B.uaL, B.laL, [lerp(0.35, 0.8, hit), lerp(-0.3, 0.1, hit), lerp(0.8, -0.75, hit)], [lerp(-0.4, 0.7, hit), lerp(0.1, 0.35, hit), lerp(0.9, -0.7, hit)]);
    else if (n === 2) r.limb(B.uaL, B.laL, [0.5, lerp(0.5, -0.6, hit), lerp(0.7, -0.5, hit)], [0.2, lerp(0.8, -0.5, hit), lerp(0.4, -0.3, hit)]);
    else r.limb(B.uaL, B.laL, [0.85, lerp(-0.3, 0.12, hit), -0.45], [0.7, lerp(0, 0.4, hit), lerp(0.45, -0.3, hit)]);
  }
}
// legs for a cut on her feet. side 1: the left foot steps in. Returns the extra turn her hips make
POSE.strike = (r, n, u, side, last) => {
  if (r.swk === "rapier") side = -1;
  const A = r.fist ? 0.95 : (HEFT[r.swk] || { h: 1 }).h,
    e = ramp(u, 0, 0.26);
  POSE.lunge(r, side, u);
  // sinks into it and comes up out of it
  const m = side > 0 ? 1 : -1, W = 0.16 * A * e;
  r.aim(side > 0 ? B.ulL : B.ulR, (0.2 + W) * m, lerp(-0.95, -0.55, e), lerp(0.2, 0.95, e));
  r.aim(side > 0 ? B.ulR : B.ulL, -(0.3 + W) * m, lerp(-0.95, -0.72, e), lerp(-0.1, -0.85, e));
  r.off.y -= (0.05 + 0.05 * A) * hump(u, 0.05, 0.3, 0.55, 1);
  r.off.z += 0.05 * A * lerp(-0.6, 1, e) * r.U;
  r.rot(B.root, 1, 0, 0, 6 + 9 * A * hump(u, 0.1, 0.32, 0.6, 1));
  if (!last) return 0;
  if (n === 2 || n === 3) {
    // both feet leave the floor and come down with the blade
    const h = Math.sin(Math.PI * clamp(u / 0.46, 0, 1));
    r.off.y += 0.2 * h * r.U;
    r.limb(B.ulL, B.llL, [0.2, lerp(-0.6, -0.1, h), 1], [0.08, -1, lerp(-0.1, -0.7, h)]);
    r.limb(B.ulR, B.llR, [-0.24, -0.9, lerp(-0.7, -0.4, h)], [-0.12, lerp(-0.8, -0.35, h), -1]);
    return 0;
  }
  return heelKick(r, u);
};
// the blade is through, she is still turning: the right heel goes round at head height
function heelKick(r, u) {
  const k = hump(u, 0.56, 0.7, 0.84, 1),
    t = ramp(u, 0.5, 1);
  if (k > 0) {
    const a = r.q[B.ulR].clone(), b = r.q[B.llR].clone();
    r.limb(B.ulR, B.llR, [-0.75, 0.22, 0.62], [-0.72, 0.3, 0.68]);
    r.q[B.ulR].slerp(a, 1 - k);
    r.q[B.llR].slerp(b, 1 - k);
    r.foot(B.ftR, 30 * k);
    r.limb(B.ulL, B.llL, [0.1, -1, 0.05], [0.02, -1, -0.14]);
    r.rot(B.spine, 0, 0, 1, -12 * k);
    r.rot(B.root, 0, 0, 1, 13 * k);
    r.off.y += 0.05 * k * r.U;
  }
  return 360 * t;
}
// in the air there is nothing to push against, so the whole girl twists: knees up, one leg long, over her shoulder. Returns the turn
POSE.airCut = (r, n, u, side, slow) => {
  const w = hump(u, 0, 0.16, 0.72, 1), s = side > 0 ? 1 : -1;
  r.blend(0.92 * Math.max(w, 0.35), (z) => {
    if (n === 2) {
      // folded back like a bow, then snapped shut
      const e = ramp(u, 0.14, 0.42);
      z.limb(B.ulL, B.llL, [0.16, lerp(-1, -0.1, e), lerp(-0.45, 1, e)], [0.08, lerp(-0.4, -0.8, e), lerp(-1, 0.35, e)]);
      z.limb(B.ulR, B.llR, [-0.16, lerp(-0.9, -0.35, e), lerp(-0.6, 0.9, e)], [-0.08, lerp(-0.2, -1, e), lerp(-1, -0.2, e)]);
      z.rot(B.root, 1, 0, 0, lerp(-30, 34, e));
    } else if (n === 3) {
      z.limb(B.ulL, B.llL, [0.14, 0.05, 1], [0.08, -0.9, -0.5]);
      z.limb(B.ulR, B.llR, [-0.12, -1, -0.35], [-0.06, -1, -0.4]);
      z.rot(B.root, 1, 0, 0, -20);
    } else if (n === 5) {
      z.limb(B.ulL, B.llL, [0.16, 0.0, 1], [0.05, -0.85, -0.8]);
      z.limb(B.ulR, B.llR, [-0.14, -0.6, -0.9], [-0.08, -0.25, -1]);
      z.rot(B.root, 1, 0, 0, 34);
    } else {
      z.limb(B.ulL, B.llL, s > 0 ? [0.5, 0.1, 0.8] : [0.62, -0.7, -0.4], s > 0 ? [-0.1, -0.8, -0.5] : [0.7, -0.5, -0.6]);
      z.limb(B.ulR, B.llR, s > 0 ? [-0.62, -0.7, -0.4] : [-0.5, 0.1, 0.8], s > 0 ? [-0.7, -0.5, -0.6] : [0.1, -0.8, -0.5]);
      z.rot(B.root, 0, 0, 1, -24 * s);
      z.rot(B.root, 1, 0, 0, 14);
    }
    z.foot(B.ftL, 50);
    z.foot(B.ftR, 56);
  });
  return slow && n < 2 ? (n ? -360 : 360) * ramp(u, 0.06, 0.8) : 0;
};
// ---------------------------------------------------------------- steel on steel
// k: "clash" both bounce off, "parry" she turned it away. t runs out by itself
Rig.prototype.steel = function (k) {
  this.stl = { k, t: 0, s: (this.stls = -(this.stls || -1)) };
};
const STD = { clash: 0.42, parry: 0.34 };
// over whatever her arms were doing. Returns 1 while the blade has to be in her hand
function steelPose(r, dt, two, legs) {
  const q = r.stl;
  if (!q) return 0;
  q.t += dt;
  const u = q.t / STD[q.k], s = q.s;
  if (u >= 1) return ((r.stl = null), 0);
  const w = 1 - ramp(u, 0.55, 1), e = ramp(u, 0, 0.3);
  if (q.k === "clash") {
    // thrown open: the arm goes back over her shoulder, her ribs with it, heels dig in
    r.rot(B.spine, 1, 0, 0, -20 * w);
    r.rot(B.chest, 1, 0, 0, -16 * w);
    r.rot(B.chest, 0, 1, 0, -34 * w);
    r.rot(B.head, 0, 1, 0, 28 * w);
    r.rot(B.head, 1, 0, 0, 18 * w);
    limbMix(r, B.uaR, w, (z) => z.limb(B.uaR, B.laR, [-0.72, lerp(0.2, 0.72, e), lerp(0.5, -0.4, e)], [-0.4, 0.85, lerp(0.3, -0.45, e)]));
    limbMix(r, B.uaL, w, (z) => {
      if (two) z.limb(B.uaL, B.laL, [0.82, 0.4, -0.3], [0.6, 0.75, -0.2]);
      else z.limb(B.uaL, B.laL, [0.75, -0.2, 0.55], [0.45, 0.35, 0.75]);
    });
    r.blade.set(-0.45, 0.5, -0.75).normalize();
    r.blade2.set(0.5, 0.6, -0.6).normalize();
    if (legs) {
      r.limb(B.ulL, B.llL, [0.24, -0.8, 0.62], [0.12, -1, 0.32]);
      r.limb(B.ulR, B.llR, [-0.28, -0.85, -0.42], [-0.16, -0.8, -0.6]);
      r.foot(B.ftL, -14, 10);
      r.foot(B.ftR, 34);
      r.off.y -= 0.07 * w;
      r.thr = 0.16;
    }
  } else {
    // one short turn of the wrist from her middle outwards, chin down
    const a = lerp(-0.7, 1.05, e) * s;
    r.rot(B.chest, 0, 1, 0, -30 * Math.sin(a) * w);
    r.rot(B.spine, 0, 1, 0, -18 * Math.sin(a) * w);
    r.rot(B.head, 0, 1, 0, 34 * Math.sin(a) * w);
    r.rot(B.spine, 1, 0, 0, 8 * w);
    limbMix(r, B.uaR, w, (z) => z.limb(B.uaR, B.laR, [-0.25 - 0.55 * Math.sin(a), 0.0, 0.85], [0.35 - 0.95 * Math.sin(a), 0.62, 0.62]));
    limbMix(r, B.uaL, w, (z) => {
      z.limb(B.uaL, B.laL, two ? [0.3, -0.3, 0.85] : [0.5, -0.7, -0.3], two ? [-0.4, 0.6, 0.6] : [0.5, -0.2, 0.6]);
    });
    r.blade.set(-0.75 * Math.sin(a), 0.72 - 0.3 * e, 0.45).normalize();
    r.blade2.set(-0.6, 0.7, 0.3).normalize();
    if (legs) r.off.y -= 0.05 * w;
  }
  return 1;
}
// a slice battle between two cuts: blades locked, all her weight behind hers
POSE.lock = (r, t, two) => {
  const b = 0.05 * Math.sin(t * 23) + 0.05 * Math.sin(t * 3.1);
  r.rot(B.spine, 1, 0, 0, 14);
  r.rot(B.chest, 0, 1, 0, 16 + 30 * b);
  r.rot(B.head, 1, 0, 0, -20);
  r.rot(B.head, 0, 0, 1, 7);
  r.rot(B.root, 1, 0, 0, 16);
  r.limb(B.uaR, B.laR, [-0.32, -0.1 + b, 0.9], [0.42, 0.62 + b, 0.72]);
  if (two) r.limb(B.uaL, B.laL, [0.32, -0.1 - b, 0.9], [-0.42, 0.62 + b, 0.72]);
  else r.limb(B.uaL, B.laL, [0.2, -0.05 + b, 0.95], [-0.3, 0.55 + b, 0.8]);
  r.blade.set(0.75, 0.62, 0.22).normalize();
  r.blade2.set(-0.75, 0.62, 0.22).normalize();
};
// ---------------------------------------------------------------- going backwards with the guns up
// off the floor and away: she lies back on the push, one leg still pointing at you, chest and guns stay on the target
POSE.backdash = (r, mx, u = 0.5) => {
  const e = ramp(u, 0, 0.6);
  r.limb(B.ulL, B.llL, [0.12, lerp(-0.3, 0.02, e), 1], [0.06, lerp(-0.6, -0.12, e), 1]);
  r.limb(B.ulR, B.llR, [-0.16, -0.62, 0.72], [-0.08, -0.72, -0.8]);
  r.foot(B.ftL, 38);
  r.foot(B.ftR, 44);
  r.limb(B.uaL, B.laL, [0.75, 0.1, 0.65], [0.5, 0.5, 0.75]);
  r.limb(B.uaR, B.laR, [-0.75, 0.0, 0.65], [-0.5, 0.35, 0.8]);
  r.rot(B.head, 1, 0, 0, 20);
  r.rot(B.chest, 1, 0, 0, 13);
  r.rot(B.spine, 1, 0, 0, 13);
  r.rot(B.root, 1, 0, 0, -44);
  r.rot(B.root, 0, 0, 1, -mx * 24);
};
// sliding away on her hip and one heel, the other knee up, sitting up into the shot
POSE.backslide = (r, t, sp = 1) => {
  const b = Math.sin(t * 19) * 0.02 * sp;
  r.limb(B.ulL, B.llL, [0.22, 0.26 + b, 0.92], [0.05, -1, 0.05]);
  r.limb(B.ulR, B.llR, [-0.14, -0.14 + b, 1], [-0.1, -0.16, 1]);
  r.foot(B.ftL, 0, 6);
  r.foot(B.ftR, -20, -8);
  r.limb(B.uaR, B.laR, [-0.3, -0.1, 0.95], [0.05, 0.1, 1]);
  r.limb(B.uaL, B.laL, [0.6, -0.75, -0.5], [0.4, -0.9, -0.2]);
  r.rot(B.head, 1, 0, 0, 14 + 60 * b);
  r.rot(B.chest, 1, 0, 0, 17);
  r.rot(B.spine, 1, 0, 0, 20);
  r.rot(B.root, 0, 0, 1, 6);
  r.rot(B.root, 1, 0, 0, -50);
  r.sup = [B.root, B.ftL, B.ftR];
  r.pl = 0;
};
// ---------------------------------------------------------------- in the air: which way she is going shows
const ADIR = {
  // away from what she looks at
  b: clip([[0, { rx: -24, sx: 13, cx: 9, hx: 8, lL: [0.16, 0.0, 1, 0.06, -0.5, 0.85], lR: [-0.16, -0.62, 0.78, -0.06, -0.96, -0.35], fL: 34, fR: 44, aL: [0.66, -0.15, 0.65, 0.3, 0.5, 0.8], aR: [-0.72, -0.35, 0.5, -0.45, 0.3, 0.8] }], [1, {}]]),
  // to her left. Mirrored for the other side
  l: clip([[0, { rz: -26, sz: 15, cz: 9, hx: 2, ry: 8, lL: [0.5, 0.1, 0.8, 0.0, -1, -0.25], lR: [-0.6, -0.8, -0.25, -0.35, -0.75, -0.75], fL: 30, fR: 54, aL: [0.75, 0.45, 0.4, 0.3, 0.9, 0.35], aR: [-0.7, -0.45, -0.5, -0.65, 0.1, -0.35] }], [1, {}]]),
  // flat out
  f: clip([[0, { rx: 40, sx: 3, cx: -10, hx: -26, lL: [0.1, 0.02, 0.95, 0.05, -0.75, -0.75], lR: [-0.12, -0.72, -0.7, -0.06, -0.42, -1], fL: 40, fR: 62, aL: [0.5, -0.45, -0.85, 0.4, -0.2, -1], aR: [-0.5, -0.4, -0.88, -0.4, -0.12, -1] }], [1, {}]]),
  // straight up with nowhere to go
  u: clip([[0, { rx: -5, sx: -9, cx: -8, hx: -14, lL: [0.08, -0.35, 0.95, -0.12, -0.9, -0.6], lR: [-0.06, -1, -0.12, -0.02, -1, -0.3], fL: 50, fR: 62, aL: [0.7, 0.55, 0.2, 0.3, 1, 0.1], aR: [-0.75, -0.6, -0.3, -0.5, -0.8, -0.1] }], [1, {}]]),
};
const _ad = new Float64Array(CK.length + 24);
// k: how much of it may show (tricks and landings take it away)
POSE.airDir = (r, dt, mx, mz, sp, vy, k) => {
  const q = r.adr && r.ms - r.adr.ms < 2 ? r.adr : (r.adr = { b: 0, l: 0, f: 0, u: 0 }), c = 1 - Math.exp(-dt * 8), m = clamp((sp - 3) / 5, 0, 1);
  q.ms = r.ms;
  const to = {
    b: m * clamp((-mz - 0.25) / 0.45, 0, 1),
    l: m * clamp((Math.abs(mx) - 0.5) / 0.35, 0, 1) * Math.sign(mx),
    f: clamp((sp - 14.5) / 5, 0, 1) * clamp((mz - 0.5) / 0.3, 0, 1) * clamp(1 - (Math.abs(vy) - 5) / 6, 0, 1),
    u: clamp((3.5 - sp) / 2.5, 0, 1) * clamp((vy + 3) / 5, 0, 1),
  };
  for (const n in to) {
    q[n] += (to[n] - q[n]) * c;
    const w = Math.abs(q[n]) * k * 0.85;
    if (w < 0.02) continue;
    const o = sample(ADIR[n], 0, _ad);
    if (n === "l" && q.l < 0) mirO(o);
    r.blend(w, (z) => lay(z, o));
  }
};
// a real drop: nothing under her and she fights it. The arms go round like a windmill, one after the other, the legs run on nothing, and her body
// twists against both. k 0..1: how much of it
POSE.freefall = (r, t, k) => {
  if (k < 0.02) return;
  const p = t * 9.2 + 0.7 * Math.sin(t * 2.3), g = t * 8.1 + 0.5 * Math.sin(t * 1.7);
  r.blend(Math.min(1, k), (z) => {
    z.rot(B.root, 1, 0, 0, 13 + 6 * Math.sin(t * 2.6));
    z.rot(B.root, 0, 0, 1, 7 * Math.sin(t * 3.1));
    z.rot(B.spine, 0, 1, 0, 13 * Math.sin(p));
    z.rot(B.chest, 0, 1, 0, 11 * Math.sin(p - 0.5));
    z.rot(B.chest, 1, 0, 0, 5 * Math.cos(g));
    z.rot(B.head, 1, 0, 0, 12);
    z.rot(B.head, 0, 1, 0, -15 * Math.sin(p - 0.3));
    for (const s of [1, -1]) {
      // the upper arm draws a circle beside her, the forearm hangs behind it like a whip
      const a = p + (s > 0 ? 0 : 2.6), f = a - 0.75, S = Math.sin(a), C = Math.cos(a);
      z.limb(s > 0 ? B.uaL : B.uaR, s > 0 ? B.laL : B.laR, [s * (0.62 - 0.18 * C), 0.1 + 0.95 * S, 0.1 + 0.85 * C], [s * (0.35 + 0.15 * Math.sin(f)), 0.15 + 0.95 * Math.sin(f), 0.2 + 0.9 * Math.cos(f)]);
      // pedalling: knee up in front, then the foot kicks out and falls back
      const l = g + (s > 0 ? 0 : Math.PI), u = Math.sin(l), v = Math.sin(l - 1.1);
      z.limb(s > 0 ? B.ulL : B.ulR, s > 0 ? B.llL : B.llR, [s * 0.24, -0.8, 0.25 + 1.15 * u], [s * 0.08, -0.7, -0.55 + 1.0 * v]);
      z.foot(s > 0 ? B.ftL : B.ftR, 28 + 14 * v);
    }
  });
};
// straight down: knees up, both fists over her head, then all of it through the floor
POSE.pound = (r, t) => {
  const e = sst(clamp(t / 0.18, 0, 1));
  r.rot(B.root, 1, 0, 0, lerp(-10, 24, e));
  r.rot(B.spine, 1, 0, 0, lerp(-24, 16, e));
  r.rot(B.head, 1, 0, 0, 14);
  r.limb(B.ulL, B.llL, [0.2, lerp(-0.7, 0.05, e), 1], [0.1, -1, -0.45]);
  r.limb(B.ulR, B.llR, [-0.18, -0.95, lerp(0.2, -0.35, e)], [-0.1, -0.7, -0.8]);
  r.limb(B.uaR, B.laR, [-0.4, 0.92, 0.12], [0.16, 1, 0.2]);
  r.limb(B.uaL, B.laL, [0.4, 0.92, 0.12], [-0.16, 1, 0.2]);
};
// ---------------------------------------------------------------- the morning star: a ball on a chain is a ball on a chain
// A handle, five short pieces of chain and the ball. They live in a space that travels with her but does not turn, so a dash pulls them back without
// tearing at them. Four small steps for every picture, and the end of the handle moves smoothly through them too.
const FLAIL = { g: null, y: 0.43, m: 0.7, n: 5 };
function flailCut(g) {
  const p = g.attributes.position.array, ix = g.index.array, H_ = [], C_ = [], Q_ = [];
  for (let i = 0; i < ix.length; i += 3) {
    const y = Math.min(p[ix[i] * 3 + 1], p[ix[i + 1] * 3 + 1], p[ix[i + 2] * 3 + 1]);
    (y > FLAIL.m ? Q_ : y > FLAIL.y ? C_ : H_).push(ix[i], ix[i + 1], ix[i + 2]);
  }
  // whole links stay whole: triangles that share a corner belong together
  const n = p.length / 3, up = new Int32Array(n), at = new Map(), f = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < n; i++) up[i] = i;
  for (const i of C_) { const k = Math.round(p[i * 3] * 1e4) + "," + Math.round(p[i * 3 + 1] * 1e4) + "," + Math.round(p[i * 3 + 2] * 1e4); at.has(k) ? (up[f(i)] = f(at.get(k))) : at.set(k, i); }
  for (let i = 0; i < C_.length; i += 3) (up[f(C_[i])] = f(C_[i + 1])), (up[f(C_[i + 1])] = f(C_[i + 2]));
  const lo = {}, hi = {};
  for (const i of C_) { const r = f(i), y = p[i * 3 + 1]; lo[r] = Math.min(lo[r] ?? 9, y); hi[r] = Math.max(hi[r] ?? -9, y); }
  const S = Array.from({ length: FLAIL.n }, () => []), L = (FLAIL.m - FLAIL.y) / FLAIL.n;
  for (let i = 0; i < C_.length; i += 3) { const r = f(C_[i]); S[clamp(Math.floor(((lo[r] + hi[r]) / 2 - FLAIL.y) / L), 0, FLAIL.n - 1)].push(C_[i], C_[i + 1], C_[i + 2]); }
  // the chain is modelled hanging in a bow: where its joints are (y and z), and from each to the next
  const mid = (l, k) => { let a = 9, b = -9; for (const i of l) (a = Math.min(a, p[i * 3 + k])), (b = Math.max(b, p[i * 3 + k])); return [(a + b) / 2, (b - a) / 2]; };
  const M_ = S.map((l) => [mid(l, 1)[0], mid(l, 2)[0]]), J = [[FLAIL.y, M_[0][1]]];
  for (let i = 1; i < FLAIL.n; i++) J.push([(M_[i - 1][0] + M_[i][0]) / 2, (M_[i - 1][1] + M_[i][1]) / 2]);
  const e = mid(S[FLAIL.n - 1], 1), z = mid(S[FLAIL.n - 1], 2);
  J.push([e[0] + e[1] * 0.8, z[0] + z[1] * 0.75], [mid(Q_, 1)[0], mid(Q_, 2)[0]]);
  FLAIL.J = J;
  FLAIL.l = J.slice(1).map((q, i) => Math.hypot(q[0] - J[i][0], q[1] - J[i][1]));
  FLAIL.r = mid(Q_, 1)[1];
  FLAIL.g = [H_, ...S, Q_].map((l) => {
    const q = new T3.BufferGeometry();
    for (const k in g.attributes) q.setAttribute(k, g.attributes[k]);
    q.setIndex(l);
    return q;
  });
}
function flailParts(r, mesh) {
  if (!FLAIL.g) flailCut(mesh.geometry);
  mesh.geometry = FLAIL.g[0];
  const G_ = [], N = FLAIL.n;
  // straight under her, not inside the handle: then every one of them is blended between two pictures like the rest of her
  for (let i = 0; i <= N; i++) {
    const g = new T3.Group(), m = new T3.Mesh(FLAIL.g[i + 1], mesh.material);
    m.frustumCulled = false;
    // turned so that it points straight up from its joint
    const J = FLAIL.J, a = Math.atan2(J[i + 1][1] - J[i][1], J[i + 1][0] - J[i][0]);
    m.quaternion.setFromAxisAngle(IX_, -a);
    m.position.set(0, -J[i][0], -J[i][1]).applyQuaternion(m.quaternion);
    g.add(m);
    r.root.add(g);
    G_.push(g);
  }
  const V = () => Array.from({ length: N + 2 }, () => V3());
  return { s: mesh, G: G_, p: V(), v: V(), o: V(), t: -1, a: V3(), w: 0, g: V3(0, -1, 0), d1: V3(0, -1, 0), d2: V3(0, -1, 0), b: V3(0, 1, 0), rp: V3(), rv: V3(), ra: V3(), h: [] };
}
// the handle leads the ball, so it may not twitch: whatever moved it (the cut, her own body in the way, the floor), it turns like something heavy
function flailLead(r, b) {
  const L = r.fl8 || (r.fl8 = { d: V3(), q: new T3.Quaternion(), i: new T3.Quaternion(), ms: -9 });
  if (r.ms - L.ms < 3) {
    L.q.setFromUnitVectors(L.d, _fN.copy(b).normalize());
    const a = 2 * Math.acos(clamp(L.q.w, -1, 1));
    b.copy(L.d).applyQuaternion(L.i.identity().slerp(L.q, Math.min(0.62, 0.47 / Math.max(a, 1e-4)))).normalize();
  }
  L.d.copy(b);
  L.ms = r.ms;
}
// a direction goes a part of the way to another one, round and not through
function flailTurn(d, to, e) {
  _fN.crossVectors(d, to);
  const l = _fN.length(), a = Math.atan2(l, d.dot(to));
  if (l > 1e-5) d.applyAxisAngle(_fN.multiplyScalar(1 / l), a * e).normalize();
}
const flailOff = (r) => { for (const g of r.flx.G) r.root.remove(g); r.flx = null; };
// shown exactly when the handle is
const flailShow = (r) => { const on = r.flx.s === r.sw && r.sw.visible; for (const g of r.flx.G) g.visible = on; };
const _fA = V3(), _fB = V3(), _fC = V3(), _fD = V3(), _fE = V3(), _fO = V3(), _fT = V3(), _fN = V3(), _fI = new T3.Quaternion(), _fR = new T3.Quaternion(), _fX = new T3.Quaternion();
// v, in her own space: out of her trunk and clothes, her head and her legs. rad: how fat the thing is
function flailClear(r, v, rad) {
  let hit = 0;
  const U = r.U;
  if (bodyOut(r, v, rad + 0.015, _fO) > 0) (v.add(_fO), (hit = 1));
  _fN.copy(r.p[B.head]).addScaledVector(_fO.set(0, 1, 0).applyQuaternion(r.c[B.head]), 0.09 * U);
  _fO.subVectors(v, _fN);
  let d = _fO.length();
  if (d < rad + 0.13 * U && d > 1e-4) (v.addScaledVector(_fO, (rad + 0.13 * U) / d - 1), (hit = 1));
  for (const [a, b, q] of [[B.ulL, B.llL, 0.085], [B.ulR, B.llR, 0.085], [B.llL, B.ftL, 0.055], [B.llR, B.ftR, 0.055]]) {
    _fN.subVectors(r.p[b], r.p[a]);
    const t = clamp(_fO.subVectors(v, r.p[a]).dot(_fN) / (_fN.lengthSq() || 1), 0, 1);
    _fO.subVectors(v, _fN.multiplyScalar(t).add(r.p[a]));
    d = _fO.length();
    const R = rad + q * U;
    if (d < R && d > 1e-4) (v.addScaledVector(_fO, R / d - 1), (hit = 1));
  }
  return hit;
}
function flailTick(r) {
  const s = r.sw;
  if (r.flx && r.flx.s !== s) flailOff(r);
  if (!s || r.swk !== "flail") return;
  if (!r.flx) r.flx = flailParts(r, s);
  flailShow(r);
  if (!s.visible) return void (r.flx.t = -1);
  const f = r.flx, now = G.time, gap = now - f.t, dt = clamp(gap, 0, 0.05), N = FLAIL.n, S = r.root.scale.x, k = s.scale.y * S, P_ = f.p, V_ = f.v;
  if (gap === 0) return;
  const Q = _fI.copy(r.root.quaternion), iQ = _fR.copy(Q).conjugate();
  const len = (i) => FLAIL.l[i - 1] * k, Lb = len(N + 1), rb = FLAIL.r * 0.86 * k;
  let Lc = 0;
  for (let i = 1; i <= N; i++) Lc += len(i);
  const Ls = Lc / N;
  // the end of the handle, seen from where she is
  const tip = _fA.set(0, FLAIL.y, FLAIL.J[0][1]).multiply(s.scale).applyQuaternion(s.quaternion).add(s.position).multiplyScalar(S).applyQuaternion(Q);
  const root = r.root.position;
  if (f.t < 0 || gap > 0.3 || gap < 0) {
    f.a.copy(tip);
    f.b.set(0, 1, 0).applyQuaternion(s.quaternion).applyQuaternion(Q);
    for (let i = 0; i < P_.length; i++) (P_[i].copy(tip), (P_[i].y -= Math.min(i, N) * Ls + (i > N ? Lb : 0)), V_[i].set(0, 0, 0));
    f.rp.copy(root);
    f.rv.set(0, 0, 0);
    f.ra.set(0, 0, 0);
    f.w = 0;
    f.h.length = 0;
    for (const g of f.G) g.d_ = null;
  }
  f.t = now;
  // how she travels: she is pushed one way, the ball stays behind. Never more than it can take, a dash is not an explosion
  _fB.subVectors(root, f.rp).multiplyScalar(1 / dt);
  if (_fB.lengthSq() > 2500) _fB.copy(f.rv);
  f.rp.copy(root);
  _fC.subVectors(_fB, f.rv).multiplyScalar(1 / dt).clampLength(0, 130);
  f.ra.lerp(_fC, 1 - Math.exp(-dt * 30));
  f.rv.copy(_fB);
  _fB.clampLength(0, 15);
  const swing = /^cut/.test(r.tagA) || r.tag === "bones" || r.tag === "s9", w0 = f.w;
  f.w += (((swing ? 1 : 0) - f.w) * (1 - Math.exp(-dt * (swing ? 11 : 5))));
  if (f.w < 0.003) f.w = 0;
  if (!w0 || f.w < 0.03) (f.g.subVectors(P_[N + 1], P_[0]).normalize(), f.d1.copy(f.g), f.d2.copy(f.g));
  const bl = _fD.set(0, 1, 0).applyQuaternion(s.quaternion).applyQuaternion(Q), R_ = N * Ls + Lb;
  const n = Math.max(1, Math.round(dt * 240)), h = dt / n, w = f.w;
  for (let j = 1; j <= n; j++) {
    _fT.lerpVectors(f.a, tip, j / n);
    for (let i = 1; i <= N + 1; i++) {
      const p = P_[i], v = V_[i], b = i > N;
      f.o[i].copy(p);
      v.y -= 22 * h * (1 - 0.8 * w);
      v.addScaledVector(f.ra, -0.32 * h * (1 - 0.7 * w));
      // the air holds it back as well
      const q = 1 - Math.exp(-(b ? 1.7 : 5) * h);
      v.x += (-_fB.x * 0.42 * (1 - w) - v.x) * q;
      v.y += (-_fB.y * 0.17 * (1 - w) - v.y) * q;
      v.z += (-_fB.z * 0.42 * (1 - w) - v.z) * q;
    }
    if (w > 0) {
      // in a cut the ball is thrown: it comes after the handle on one wide line of its own, picks up speed and loses it again, and carries that into the next cut
      _fE.lerpVectors(f.b, bl, j / n);
      for (const d of [f.d1, f.d2, f.g]) flailTurn(d, _fE, 1 - Math.exp(-h / 0.017)), _fE.copy(d);
      for (let i = 1; i <= N + 1; i++) {
        const u = i > N ? 1 : (i * Ls) / R_;
        // the chain follows in a bow from the handle to the ball
        _fN.copy(bl).multiplyScalar(0.55 * (1 - u)).addScaledVector(f.g, 0.45 + 0.55 * u).normalize().multiplyScalar(u * R_ * 0.985).add(_fT);
        const e = 1 - Math.exp(-h * 70 * w * w);
        _fN.sub(P_[i]);
        V_[i].lerp(_fN.multiplyScalar(60), e);
      }
    }
    for (let i = 1; i <= N + 1; i++) P_[i].addScaledVector(V_[i].clampLength(0, 26 + 20 * w), h);
    P_[0].copy(_fT);
    for (let q = 0; q < 7; q++) {
      for (let i = 1; i <= N + 1; i++) {
        const a = P_[i - 1], b = P_[i];
        _fN.subVectors(b, a);
        const l = _fN.length() || 1e-6, d = (l - len(i)) / l, wa = i === 1 ? 0 : 1, wb = i > N ? 0.12 : 1;
        a.addScaledVector(_fN, (d * wa) / (wa + wb));
        b.addScaledVector(_fN, (-d * wb) / (wa + wb));
      }
      if (q === 2 || q === 6) for (let i = 2; i <= N + 1; i++) {
        const b = i > N;
        if (r.gr && P_[i].y < (b ? rb : 0.02)) P_[i].y = b ? rb : 0.02;
        _fE.copy(P_[i]).applyQuaternion(iQ).multiplyScalar(1 / S);
        if (flailClear(r, _fE, (b ? rb : 0.014 * k) / S)) P_[i].copy(_fE.multiplyScalar(S).applyQuaternion(Q));
      }
    }
    // whatever is left goes into the direction, never into the length
    for (let i = 1; i <= N + 1; i++) {
      _fN.subVectors(P_[i], P_[i - 1]);
      P_[i].copy(P_[i - 1]).addScaledVector(_fN, len(i) / (_fN.length() || 1));
      _fN.subVectors(P_[i], f.o[i]).multiplyScalar(1 / h);
      // pushed out of her is not thrown away from her
      const l = V_[i].length() + 3;
      V_[i].copy(_fN).clampLength(0, Math.min(26 + 20 * w, l * 1.15));
    }
    V_[0].subVectors(tip, f.a).multiplyScalar(1 / dt);
  }
  f.a.copy(tip);
  f.b.copy(bl);
  // back into her own space. Each piece turns the short way from how it lay before, so it never spins about itself
  for (let i = 0; i <= N; i++) {
    const g = f.G[i];
    g.position.copy(P_[i]).applyQuaternion(iQ).multiplyScalar(1 / S);
    _fN.subVectors(P_[i + 1], P_[i]).normalize();
    if (!g.d_) (g.d_ = V3(0, 1, 0)), (g.q_ = new T3.Quaternion());
    g.q_.premultiply(_fX.setFromUnitVectors(g.d_, _fN)).normalize();
    g.d_.copy(_fN);
    g.quaternion.copy(iQ).multiply(g.q_);
    g.scale.copy(s.scale);
  }
  // the air behind the ball
  const H_ = f.h;
  if (swing && w > 0.35) {
    _fN.subVectors(P_[N + 1], P_[N]).normalize();
    const c = V3().copy(P_[N + 1]).add(root);
    H_.unshift([c.clone().addScaledVector(_fN, -rb * 0.75), c.addScaledVector(_fN, rb * 0.85), now]);
  }
  while (H_.length && now - H_[H_.length - 1][2] > 0.17) H_.pop();
  for (let i = 0; i < H_.length - 1; i++) {
    const a = Math.max(0, 1 - (now - H_[i][2]) / 0.17) * (r === RG && fpv() ? 0.4 : 1);
    QA.add(H_[i][0], H_[i][1], H_[i + 1][1], H_[i + 1][0], a * 0.42, 0.17 * a, 0.2 * a);
    if (r !== RG || !fpv()) beam(QO, H_[i][1], H_[i + 1][1], 0.018, 0.01, 0, 0.01);
  }
}
