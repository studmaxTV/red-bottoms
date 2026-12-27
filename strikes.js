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
const FLAIL = { g: null, y: 0.43, m: 0.7 };
function flailParts(mesh) {
  if (!FLAIL.g) {
    const g = mesh.geometry, p = g.attributes.position.array, ix = g.index.array, S = [[], [], []];
    for (let i = 0; i < ix.length; i += 3) {
      const y = Math.min(p[ix[i] * 3 + 1], p[ix[i + 1] * 3 + 1], p[ix[i + 2] * 3 + 1]);
      S[y > FLAIL.m ? 2 : y > FLAIL.y ? 1 : 0].push(ix[i], ix[i + 1], ix[i + 2]);
    }
    FLAIL.g = S.map((l) => {
      const q = new T3.BufferGeometry();
      for (const k in g.attributes) q.setAttribute(k, g.attributes[k]);
      q.setIndex(l);
      return q;
    });
  }
  const mk = (i) => { const m = new T3.Mesh(FLAIL.g[i], mesh.material); m.frustumCulled = false; return m; },
    A_ = new T3.Group(), B_ = new T3.Group(), c = mk(1), b = mk(2);
  mesh.geometry = FLAIL.g[0];
  A_.position.y = FLAIL.y;
  c.position.y = -FLAIL.y;
  B_.position.y = FLAIL.m - FLAIL.y;
  b.position.y = -FLAIL.m;
  A_.add(c, B_);
  B_.add(b);
  mesh.add(A_);
  return { A: A_, B: B_, p: [V3(), V3()], v: [V3(), V3()], t: -1 };
}
// the ball lies on the floor and goes round her, not through
const _mfo = V3(), _mfh = V3();
function flailOut(r, p, q) {
  const f = r.root.position.y + q * 0.8;
  if (r.gr && p.y < f) p.y = f;
  _mfo.copy(r.p[0]).applyMatrix4(r.root.matrix);
  _mfh.copy(r.p[B.head]).applyMatrix4(r.root.matrix);
  const l = _mfh.sub(_mfo).lengthSq() || 1, t = clamp(((p.x - _mfo.x) * _mfh.x + (p.y - _mfo.y) * _mfh.y + (p.z - _mfo.z) * _mfh.z) / l, 0, 1);
  _mfo.addScaledVector(_mfh, t);
  const x = p.x - _mfo.x, y = p.y - _mfo.y, z = p.z - _mfo.z, d = Math.hypot(x, y, z) || 1, R = q * 0.8 + 0.17;
  if (d < R) p.set(_mfo.x + (x / d) * R, _mfo.y + (y / d) * R, _mfo.z + (z / d) * R);
}
const _mfa = V3(), _mfb = V3(), _mfd = V3(), _mfq = new T3.Quaternion(), _mfq2 = new T3.Quaternion();
function flailTick(r) {
  const s = r.sw;
  if (!s || r.swk !== "flail" || !s.visible) return;
  const f = s.fl_ || (s.fl_ = flailParts(s)), now = G.time, dt = clamp(now - f.t, 0, 0.05), first = f.t < 0 || now - f.t > 0.4;
  f.t = now;
  r.root.updateMatrix();
  const k = s.scale.y * r.root.scale.x, w = _mfq.copy(r.root.quaternion).multiply(s.quaternion), L = [(FLAIL.m - FLAIL.y) * k, 0.26 * k];
  _mfa.set(0, FLAIL.y, 0).multiply(s.scale).applyQuaternion(s.quaternion).add(s.position).applyMatrix4(r.root.matrix);
  if (first) { _mfd.set(0, -1, 0); f.p[0].copy(_mfa).addScaledVector(_mfd, L[0]); f.p[1].copy(f.p[0]).addScaledVector(_mfd, L[1]); f.v[0].set(0, 0, 0); f.v[1].set(0, 0, 0); }
  // on her back it lies still, strapped down
  const rest = 1 - sst(clamp((r.dk || 0) * 1.6, 0, 1)), n = 3, h = dt / n;
  if (h > 0) for (let j = 0; j < n; j++) {
    let top = _mfa;
    for (let i = 0; i < 2; i++) {
      const p = f.p[i], v = f.v[i];
      v.y -= 24 * h;
      v.multiplyScalar(Math.exp(-1.5 * h));
      _mfb.copy(p).addScaledVector(v, h);
      _mfd.subVectors(_mfb, top).normalize();
      _mfb.copy(top).addScaledVector(_mfd, L[i]);
      if (i) flailOut(r, _mfb, 0.22 * k);
      v.subVectors(_mfb, p).multiplyScalar(1 / h);
      if (v.lengthSq() > 1600) v.setLength(40);
      p.copy(_mfb);
      top = p;
    }
  }
  _mfq2.copy(w).conjugate();
  _mfd.subVectors(f.p[0], _mfa).applyQuaternion(_mfq2).normalize().lerp(Y_, rest).normalize();
  f.A.quaternion.setFromUnitVectors(Y_, _mfd);
  _mfd.subVectors(f.p[1], f.p[0]).applyQuaternion(_mfq2).applyQuaternion(_mfq.copy(f.A.quaternion).conjugate()).normalize().lerp(Y_, rest).normalize();
  f.B.quaternion.setFromUnitVectors(Y_, _mfd);
}
