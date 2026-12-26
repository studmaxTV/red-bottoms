// idles.js: what she does with her hands when nobody is shooting. Moves are added at the end of FID (body.js)
// bl: the blade is in her hand. bk: where it points. ok: who can do it. legs: how she stands. wep: moves the gun or the blade after she is posed. pp: how likely
"use strict";
const IK_ = {
  sho: /^(nailbat|chainsaw|flail|bonesaw)$/,
  pla: /^(cross|tomb|gscythe|micstand)$/,
  swo: /^(katana|rapier|bonesaw)$/,
  kni: /^(kunai|stakes|cleaver|sickle|mhook)$/,
};
const _i1 = V3(), _i2 = V3(), _i3 = V3(), _iq = new T3.Quaternion(), _iq2 = new T3.Quaternion(), IX_ = V3(1, 0, 0);
const ramp = (u, a, b) => sst(clamp((u - a) / (b - a), 0, 1));
// stands wide, weight from one leg to the other
const wideLegs = (r, sh = 0, dp = 0) => {
  r.limb(B.ulL, B.llL, [0.46 + sh * 0.12, -1, 0.22], [0.26, -1, -0.12]);
  r.limb(B.ulR, B.llR, [-0.46 + sh * 0.12, -1, 0.02], [-0.26, -1, -0.26]);
  r.foot(B.ftL, 0, 22);
  r.foot(B.ftR, 0, -34);
  r.off.x += sh * 0.05 * r.U;
  r.off.y = -0.03 - dp;
};
// one ankle in front of the other, everything on one hip
const crossLegs = (r) => {
  r.limb(B.ulL, B.llL, [-0.03, -1, 0.17], [-0.16, -1, 0.02]);
  r.limb(B.ulR, B.llR, [-0.13, -1, -0.03], [-0.04, -1, -0.06]);
  r.foot(B.ftL, 8, 26);
  r.foot(B.ftR, 0, -14);
  r.off.y = -0.015;
};
// ---------------------------------------------------------------- a heavy thing stands on the floor and she leans on it
// s: size, y: from the grip to the end that is down, x,z: the spot, h: how high each hand holds, dn: which end is down
const PLANT = {
  cross: { s: 1.1, y: 0.95, x: -0.04, z: 0.4, h: [1.02, 1.12], dn: 1 },
  tomb: { s: 1.02, y: 1.02, x: -0.13, z: 0.44, h: [1.08, 1.2], dn: 1, tx: -0.14 },
  gscythe: { s: 1.3, y: 0.76, x: -0.36, z: 0.25, h: [1.16], dn: 0 },
  micstand: { s: 0.98, y: 1.62, x: -0.05, z: 0.38, h: [1.1, 1.3], dn: 1 },
};
const plantK = (r) => PLANT[r.swk] || PLANT.cross;
// the end stays nailed to its spot, the top follows her weight
function plantDir(r, t, o) {
  const K = plantK(r), sw = 0.05 * Math.sin(t * 0.9);
  if (K.dn) return o.set((K.tx ?? 0.03) + sw * 0.4, 1, -0.06).normalize();
  return o.set(-0.09 + sw * 0.5, 1, 0.03).normalize();
}
function plantHands(r, t, w) {
  // which hands are closed round it, and the shaft they are closed round (hands.js)
  r.pg = w > 0.3 ? plantK(r).h.length : 0;
  const K = plantK(r), d = plantDir(r, t, _i1);
  for (let i = 0; i < K.h.length; i++) {
    _i2.set(K.x * r.U, 0, K.z * r.U).addScaledVector(d, K.h[i] * r.U);
    armTo(r, !i, _i2, w, i ? 0.4 : -0.4, -0.7, -0.5);
  }
  (r.pf = r.pf || V3()).set(K.x * r.U, 0, K.z * r.U);
  (r.pd = r.pd || V3()).copy(d);
  r.phh = K.h;
  r.pk = w;
}
function plantWep(r, t, w) {
  if (!r.sw || w <= 0) return;
  const K = plantK(r), d = plantDir(r, t, _i1), s = K.s * r.U;
  _i2.set(K.x * r.U, 0.01, K.z * r.U).addScaledVector(d, K.y * s);
  r.sw.position.lerp(_i2, w);
  if (K.dn) d.negate();
  // the flat side looks at you
  cBasis(_iq, d, _i3.set(0, 0, 1));
  r.sw.quaternion.slerp(_iq, w);
  const k = CARRY[r.swk] || CARRY0, z = lerp(r.sw.scale.y, s, w);
  r.sw.scale.set(z * (k.t || 1), z, z);
  shaftOut(r, r.sw, 1);
}
// ---------------------------------------------------------------- the moves
const FID0 = FID.length;
const UPR = { aR: [-0.42, -0.86, 0.2, 0.06, 0.8, 0.5] }, // the hand in front of its own shoulder, the thing lies back over it
  OVER = [-0.14, 0.56, -0.82];
// its handle sits in front of her shoulder and the rest of it lies on top
const onShoulder = (r, w) => {
  _i1.set(-0.03, -0.045, 0.2).multiplyScalar(r.U).applyQuaternion(_iq.identity().slerp(r.c[B.chest], 0.8)).add(r.p[B.uaR]);
  armTo(r, true, _i1, w, -0.1, -1, 0.1);
};
const ISB = { ...S0, rz: 5, ry: -16, sz: -7, cz: 2 };
// weight for every hang time: seconds in the air, metres up
const lob = (r, T, k) => ((4.9 * T * T * k * (1 - k)) / (r.root.scale.x || 1)) * 1;
// one sound when an idle passes a moment. A name that is not on the sheet stays silent
const cue = (r, u, at, s, v) => {
  const k = "q_" + s;
  if (u < at) r[k] = 0;
  else if (!r[k] && u < at + 0.12) {
    r[k] = 1;
    if (snd(s)) AU.play(s, state === "menu" ? v * 0.5 : v, 1, r === RG ? null : r.root.position);
  }
};
const spark_ = (r, w, n = 8, s = "clang", v = 0.35, p = 1.4) => {
  if (state === "menu") v *= 0.5;
  AU.play(s, v, p, r === RG ? null : w);
  sparks(w, n);
};
// hit the thing in the air: shot from the other hand
const shotAt = (r, m, from) => {
  r.root.updateMatrix();
  const w = m.position.clone().applyMatrix4(r.root.matrix), a = from.clone().applyMatrix4(r.root.matrix);
  AU.play(gunSnd(r.gk), state === "menu" ? 0.25 : 0.45, 1.05, r === RG ? null : w);
  tracers.push({ a, b: w.clone(), t: 0, l: 0.08, w: 0.014, c: GUNS[r.gk].col });
  spark_(r, w, 10);
};
FID.push(
  // 8 two guns: one goes up, the other shoots it round, and it lands back in her hand
  {
    d: 4.2, pi: 4, ok: (r) => r.gun.length > 1, pp: 5,
    c: clip([
      [0, S0],
      [0.1, { hx: 8, sx: 2, aR: [-0.3, -0.98, 0.1, -0.04, -0.62, 0.78], aL: [0.32, -0.98, 0.1, 0.05, -0.5, 0.86] }],
      [0.17, { hx: -8, sx: -3, aR: [-0.34, -0.8, 0.45, -0.04, 0.72, 0.7] }],
      [0.27, { hx: -24, cx: -6, cy: 14, aR: [-0.42, -0.94, 0.05, -0.1, -0.1, 1], aL: [0.26, 0.3, 0.92, -0.2, 0.78, 0.6] }],
      [0.4, { hx: -26, cx: -7, cy: 16, aL: [0.24, 0.36, 0.9, -0.22, 0.86, 0.5] }],
      [0.52, { hx: -10, cy: 8, aR: [-0.36, -0.86, 0.36, -0.06, 0.4, 0.92], aL: [0.36, -0.5, 0.7, 0.0, 0.3, 0.95] }],
      [0.6, { hx: 6, cy: 2, hy: 14, aR: [-0.36, -0.98, 0.0, -0.06, -0.3, 0.95], aL: [0.34, -0.95, 0.15, 0.05, 0.1, 1] }],
      [0.86, { hx: 0, hy: -10, sz: -6 }],
      [1, S0],
    ]),
    wep(r, u, st) {
      cue(r, u, 0.17, "v_toss", 0.5);
      cue(r, u, 0.53, "v_catch", 0.55);
      const m = r.gun[0], q = r.gun[1], a = 0.17, b = 0.53, T = (b - a) * this.d;
      if (!q) return; // the game took one of them away in the middle of it
      if (u < a) return void ((st.p0 = null), (st.hit = 0), (st.sp = 0), (st.an = 0));
      if (u < b) {
        st.p0 = st.p0 || m.position.clone();
        const k = (u - a) / (b - a), dt = st.lu ? Math.max(0, u - st.lu) * this.d : 0;
        st.lu = u;
        m.position.lerpVectors(st.p0, m.position, sst(k));
        m.position.y += lob(r, Math.min(T, 0.98), k);
        m.position.z += 0.34 * Math.sin(k * Math.PI);
        m.position.x -= 0.1 * Math.sin(k * Math.PI);
        // the left one follows it up there
        _i1.subVectors(m.position, q.position).normalize();
        const w = ramp(u, 0.2, 0.26) * (1 - ramp(u, 0.45, 0.52));
        q.quaternion.slerp(_iq.setFromUnitVectors(Z, _i1), w);
        for (const [i, at] of [0.28, 0.37].entries())
          if (u > at && st.hit === i) {
            st.hit = i + 1;
            st.sp = i ? 26 : 19;
            r.recL = 0.25;
            shotAt(r, m, _i2.copy(q.position).addScaledVector(_i1, GUNS[r.gk].mz || 0.3));
          }
        st.sp = Math.max(st.sp || 7, 7);
        st.an += st.sp * dt;
        // comes round to the grip by the time it is back
        const e = ramp(k, 0.8, 1), an = lerp(st.an, Math.ceil(st.an / PI2_) * PI2_, e);
        m.quaternion.slerp(_iq.identity(), 1 - e).multiply(_iq2.setFromAxisAngle(IX_, -an));
        return;
      }
      st.lu = 0;
      // round her fingers, one and then the other
      if (u < 0.88) {
        const k = (u - b) / (0.88 - b), v = (1 - (1 - k) * (1 - k)) * PI2_;
        m.quaternion.multiply(_iq.setFromAxisAngle(IX_, v * 4));
        q.quaternion.multiply(_iq.setFromAxisAngle(IX_, -v * 5));
      }
    },
  },
  // 9 over the shoulder, and she sways like she owns the street
  {
    d: 6, bl: 1, ok: (r) => IK_.sho.test(r.swk), pp: 5,
    bk: [[0, OVER], [0.36, OVER], [0.4, [-0.14, 0.82, -0.55]], [0.44, OVER], [0.48, [-0.14, 0.82, -0.55]], [0.52, OVER], [1, OVER]],
    pre: (r) => onShoulder(r, 1),
    legs: (r, u) => wideLegs(r, Math.sin(u * PI2_ * 1.5) * 1.1, 0.01),
    c: clip([
      [0, { ...ISB, ...UPR }],
      [0.16, { rz: 7, sz: -10, cz: 4, hy: -16, hx: -6, aL: [0.6, -0.84, -0.12, -0.4, -0.74, 0.5] }],
      [0.34, { rz: -5, sz: 7, cz: -3, hy: 22, hx: -9, aL: [0.7, -0.76, -0.22, -0.7, -0.66, 0.3] }],
      [0.44, { hx: -12, hy: 12 }],
      [0.52, { hx: -5, hy: 14 }],
      [0.68, { rz: 7, sz: -9, cz: 4, hy: -26, hx: 0 }],
      [0.86, { rz: 1, sz: -2, cz: 0, hy: 8, aL: [0.4, -0.95, 0, 0.05, -0.8, 0.5] }],
      [1, { ...ISB, ...UPR }],
    ]),
  },
  // 10 twirls it by her side, points it at you, and it goes back on the shoulder
  {
    d: 4.6, bl: 1, ok: (r) => IK_.sho.test(r.swk), pp: 4,
    pre: (r, u) => (cue(r, u, 0.16, "v_batspin", 0.4), cue(r, u, 0.8, "v_batrest", 0.45), onShoulder(r, 1 - ramp(u, 0.03, 0.14) + ramp(u, 0.7, 0.82))),
    legs: (r, u) => wideLegs(r, lerp(-0.8, 1, ramp(u, 0.45, 0.6)), 0.03 * Math.sin(Math.PI * clamp(u, 0, 1))),
    bk(u, o) {
      if (u < 0.5) {
        const a = -0.9 + ramp(u, 0.12, 0.5) * (PI2_ * 2 + 0.75);
        return o.set(-0.28, Math.cos(a), Math.sin(a));
      }
      const e = ramp(u, 0.7, 0.8);
      return o.set(lerp(-0.08, OVER[0], e), lerp(0.1, OVER[1], e) + Math.sin(e * Math.PI) * 0.7, lerp(1, OVER[2], e));
    },
    c: clip([
      [0, { ...ISB, ...UPR }],
      [0.16, { cy: -8, aR: [-0.62, -0.86, 0.1, -0.35, -0.3, 0.9] }],
      [0.32, { cy: -4, hx: 6, hy: -12, aR: [-0.66, -0.84, 0.02, -0.4, -0.4, 0.84] }],
      [0.48, { cy: 10, aR: [-0.5, -0.5, 0.7, -0.2, 0.1, 1] }],
      [0.56, { cy: 22, sx: 5, hx: -6, hy: -10, aR: [-0.28, 0.02, 1, -0.04, 0.12, 1], aL: [0.66, -0.8, -0.2, -0.6, -0.7, 0.4] }],
      [0.68, { cy: 22, hx: -8, hy: -6 }],
      [0.82, { cy: 6, sx: 0, hy: 10, ...UPR }],
      [1, { ...ISB, ...UPR }],
    ]),
  },
  // 11 thumb on the guard: a hand of steel comes out, catches the light, and clicks home
  {
    d: 3.8, away: 1, w: 1, ok: (r) => r.swk === "katana" && !r.sw2, pp: 5,
    c: clip([
      [0, S0],
      [0.18, { ry: -4, cy: 14, hx: 12, hy: -8 }],
      [0.42, { cy: 18, hx: 17, hy: -14, cx: 3 }],
      [0.62, { hx: 6, hy: 4, cy: 16 }],
      [0.74, { hx: 9, hy: 0 }],
      [1, S0],
    ]),
    out(u) {
      return u < 0.7 ? 0.34 * ramp(u, 0.26, 0.42) : 0.34 * (1 - clamp((u - 0.7) / 0.018, 0, 1));
    },
    pre(r, u) {
      const w = ramp(u, 0.04, 0.2) * (1 - ramp(u, 0.8, 0.96));
      stowAt(r, 1, _i1, _iq);
      _i2.set(0, 1, 0).applyQuaternion(_iq);
      _i3.copy(_i1).addScaledVector(_i2, -0.05 - this.out(u));
      armTo(r, true, _i3, w, -0.5, -0.4, 0.2);
      _i3.copy(_i1).addScaledVector(_i2, 0.17);
      armTo(r, false, _i3, w, 0.6, 0, -1);
    },
    wep(r, u, st) {
      if (!r.sw || r.dk > 0) return;
      _i2.set(0, 1, 0).applyQuaternion(r.sw.quaternion);
      r.sw.position.addScaledVector(_i2, -this.out(u));
      if (u < 0.4) st.g = st.k = 0;
      const at = (d) => (r.root.updateMatrix(), r.sw.position.clone().addScaledVector(_i2, d).applyMatrix4(r.root.matrix));
      if (u > 0.44 && !st.g) {
        st.g = 1;
        AU.play(snd("v_unsheathe", "katana"), snd("v_unsheathe") ? 0.4 : 0.16, snd("v_unsheathe") ? 1 : 1.7, r === RG ? null : at(0));
        parts.push({ p: at(0.2), v: V3(), t: 0, l: 0.22, s: 0.16, c: [0.9, 0.95, 1.2], g: 0, add: 1, fl: 1 });
      }
      if (u > 0.715 && !st.k) {
        st.k = 1;
        AU.play(snd("v_click", "tick"), 0.5, snd("v_click") ? 1 : 1.5, r === RG ? null : at(0));
        r.bump(-0.7);
      }
    },
  },
  // 12 a figure eight, the point comes to rest low and wide, then it goes home
  {
    d: 4, bl: 1, ok: (r) => IK_.swo.test(r.swk), pp: 4, off: 0.84,
    legs: (r, u) => wideLegs(r, lerp(0.6, -0.8, ramp(u, 0.4, 0.62)), 0.05 * ramp(u, 0.45, 0.62) * (1 - ramp(u, 0.8, 0.95))),
    bk(u, o) {
      const a = -0.5 + ramp(u, 0.1, 0.55) * PI2_ * 2, e = ramp(u, 0.52, 0.62);
      o.set(0.62 * Math.sin(a * 0.5), Math.cos(a), Math.sin(a)).normalize();
      return o.lerp(_i3.set(-0.72, -0.42, 0.55), e);
    },
    c: clip([
      [0, { ...S0, aR: [-0.44, -0.82, 0.4, -0.12, 0.2, 0.95] }],
      [0.2, { cy: 20, sy: 5, aR: [-0.2, -0.6, 0.76, 0.2, 0.12, 0.95] }],
      [0.36, { cy: -14, sy: -5, aR: [-0.6, -0.62, 0.5, -0.4, 0.1, 0.9] }],
      [0.5, { cy: 12, aR: [-0.3, -0.45, 0.85, 0, 0.2, 1] }],
      [0.62, { cy: -20, sy: -8, hy: 20, hx: 8, sx: 6, aR: [-0.86, -0.46, 0.2, -0.86, -0.2, 0.46], aL: [0.5, -0.7, -0.45, 0.3, -0.6, 0.5] }],
      [0.8, { hx: 3, hy: 16 }],
      [1, S0],
    ]),
  },
  // 13 flips a knife, higher the second time, never looks at it
  {
    d: 4.4, bl: 1, ok: (r) => IK_.kni.test(r.swk), pp: 6, off: 0.86,
    bk: [[0, [-0.1, 0.75, 0.65], [0.2, -0.7, 0.6]], [1, [-0.1, 0.75, 0.65], [0.2, -0.7, 0.6]]],
    c: clip([
      [0, { ...S0, aR: [-0.36, -0.93, 0.1, -0.04, 0.0, 1], aL: [0.4, -0.95, 0.0, 0.2, -0.7, 0.6] }],
      [0.17, { hx: 8, aR: [-0.34, -0.95, 0.05, -0.02, -0.2, 1] }],
      [0.21, { hx: 0, aR: [-0.34, -0.86, 0.36, -0.02, 0.4, 0.92] }],
      [0.34, { hy: 18, hx: 0, aR: [-0.34, -0.93, 0.12, 0, 0.0, 1] }],
      [0.42, { aR: [-0.34, -0.96, 0.02, 0, -0.26, 1] }],
      [0.46, { hx: -4, sz: -8, aR: [-0.36, -0.8, 0.46, -0.04, 0.56, 0.86] }],
      [0.6, { hy: -24, hx: 4, aR: [-0.34, -0.92, 0.16, 0, 0.06, 1], aL: [0.62, -0.84, -0.12, -0.3, -0.76, 0.5] }],
      [0.72, { hy: -10, hx: 6, aR: [-0.34, -0.96, 0.02, 0, -0.18, 1] }],
      [0.84, { hy: 8, aL: [0.36, -0.98, 0, 0.12, -0.8, 0.5] }],
      [1, S0],
    ]),
    wep(r, u, st) {
      const s = r.sw;
      if (!s || r.dk < 1) return;
      for (const [a, b, n] of [[0.21, 0.35, 2], [0.46, 0.68, 3]]) {
        if (u < a || u > b) continue;
        const k = (u - a) / (b - a);
        if (st.a !== a) ((st.a = a), (st.p1 = s.position.clone()));
        s.position.lerpVectors(st.p1, s.position, sst(k));
        s.position.y += lob(r, (b - a) * this.d, k);
        s.quaternion.premultiply(_iq.setFromAxisAngle(IX_, -k * PI2_ * n));
      }
    },
  },
  // 14 the big one stands on its end and carries her weight
  {
    d: 9, bl: 1, ok: (r) => IK_.pla.test(r.swk), pp: 9, off: 0.92,
    bk: [[0, [-0.25, -0.5, 0.83]], [1, [-0.25, -0.5, 0.83]]],
    legs: (r) => (r.swk === "cross" ? wideLegs(r, 0.3) : r.swk === "micstand" ? wideLegs(r, -0.6) : r.swk === "tomb" ? wideLegs(r, -0.5) : crossLegs(r)),
    c: clip([
      [0, { ...S0, rz: 5, sz: -3, aR: [-0.4, -0.7, 0.55, 0.1, 0.2, 1] }],
      [0.2, { rz: 7, ry: -6, sz: -5, cz: 3, cx: 4, hy: -16, hx: 4 }],
      [0.42, { hy: 18, hx: -4, cz: 1 }],
      [0.6, { hy: 24, hx: 3, rz: 5 }],
      [0.78, { hy: -10, hx: 8, rz: 7 }],
      [1, { ...S0, rz: 5, sz: -3, aR: [-0.4, -0.7, 0.55, 0.1, 0.2, 1] }],
    ]),
    pw(r, st) {
      const t = st.t;
      return ramp(r.dk || 0, 0.55, 1) * ramp(t, 0.35, 0.85) * (st.loop ? 1 : 1 - ramp(t, this.d * 0.86, this.d * 0.92));
    },
    pre(r, u, st) {
      const K = plantK(r), w = this.pw(r, st);
      plantHands(r, G.time, w);
      if (K.h.length < 2) limbMix(r, B.uaL, w, (z) => z.limb(B.uaL, B.laL, [0.72, -0.76, -0.22], [-0.72, -0.62, 0.3]));
    },
    wep(r, u, st) {
      const w = this.pw(r, st);
      plantWep(r, G.time, w);
      if (w > 0.97 && !st.th) {
        st.th = 1;
        if (state !== "menu" || st.said) return;
        st.said = 1;
      }
    },
  },
  // 15 throws her hair back
  {
    d: 2.8, w: 1, ok: () => 1, pp: 1.6,
    c: clip([
      [0, S0],
      [0.2, { hx: 8, hy: -12, hz: 0, aL: [0.6, -0.3, 0.6, -0.4, 0.9, -0.1] }],
      [0.34, { hx: 11, hy: -20, cz: 3, sz: -7, aL: [0.78, 0.2, 0.3, -0.55, 0.6, -0.5] }],
      [0.48, { hx: -14, hy: 22, cx: -6, cy: 0, aL: [0.92, 0.2, -0.12, 0.6, 0.6, -0.5] }],
      [0.6, { hx: -9, hy: 26, cx: -4, aL: [0.9, -0.35, -0.2, 0.7, 0.1, 0.1] }],
      [0.8, { hx: 0, hy: 12, cx: 0, aL: [0.5, -0.9, -0.1, 0.25, -0.6, 0.5] }],
      [1, S0],
    ]),
  },
  // 16 puts her weight on the other hip, and back
  {
    d: 4.6, ok: () => 1, pp: 1.6,
    legs(r, u) {
      const k = Math.sin(PI2_ * u) * (u < 0.5 ? 1 : 0.8), a = Math.abs(k);
      r.limb(B.ulL, B.llL, [0.22 - 0.1 * k, -1, 0.1 + 0.16 * Math.max(0, -k)], [0.06 - 0.05 * k, -1, -0.12 - 0.12 * Math.max(0, -k)]);
      r.limb(B.ulR, B.llR, [-0.2 - 0.1 * k, -1, 0.02 + 0.2 * Math.max(0, k)], [-0.06 - 0.05 * k, -1, -0.16 - 0.14 * Math.max(0, k)]);
      r.foot(B.ftL, 0, 16);
      r.foot(B.ftR, 0, -24);
      r.off.x += 0.055 * k * r.U;
      r.off.y = -0.015 - 0.01 * a;
      r.rot(B.root, 0, 0, 1, 5 * k - 3);
      r.rot(B.spine, 0, 0, 1, -7 * k);
    },
    c: clip([[0, S0], [0.25, { cz: -2, hy: 18, hx: 2 }], [0.5, { hy: 6, hx: -3 }], [0.75, { cz: 3, hy: -20, hx: 2 }], [1, S0]]),
  },
  // 17 feet wide apart, the gun low in both hands, rolling her weight like she is waiting for somebody
  {
    d: 6.4, w: 1, ok: (r) => !IK_.kni.test(r.swk) || r.gun.length > 1, pp: 2.4,
    legs: (r, u) => wideLegs(r, Math.sin(u * PI2_ * 2), 0.035 + 0.02 * Math.sin(u * PI2_ * 4)),
    c: clip([
      [0, { ...S0, aR: [-0.5, -0.86, -0.12, 0.05, -0.28, 0.95], aL: [0.42, -0.74, 0.5, -0.45, -0.2, 0.86] }],
      [0.2, { cy: 14, sx: 5, hy: -26, hx: 3, aR: [-0.56, -0.82, -0.2, 0.12, -0.22, 0.95], aL: [0.4, -0.7, 0.56, -0.5, -0.12, 0.84] }],
      [0.45, { cy: 6, sx: 6, hy: 24, hx: 1, cz: -3 }],
      [0.6, { hx: 9, hy: 10, cz: 0 }],
      [0.68, { hx: -7, hy: 6 }],
      [0.84, { hy: -8, hx: 0, sx: 3 }],
      [1, { ...S0, aR: [-0.5, -0.86, -0.12, 0.05, -0.28, 0.95], aL: [0.42, -0.74, 0.5, -0.45, -0.2, 0.86] }],
    ]),
    pre(r, u) {
      // one gun in each hand: both hang wide and turned out
      if (r.gun.length < 2 && GUNS[r.gk].pose !== "pistol") return;
      const b = 0.05 * Math.sin(u * PI2_ * 4);
      r.limbC(B.uaR, B.laR, [-0.62, -0.84, -0.1], [-0.42, -0.62 + b, 0.68]);
      r.limbC(B.uaL, B.laL, [0.62, -0.84, -0.1], [0.42, -0.62 + b, 0.68]);
    },
    wep(r) {
      if (r.gun.length > 1 || GUNS[r.gk].pose === "pistol") return;
      // the barrel runs from one hand to the other
      const m = r.gun[0];
      r.hand(B.haL, _i1, 0.85).sub(m.position).normalize();
      m.quaternion.setFromUnitVectors(Z, _i1);
      m.aim.copy(_i1);
    },
  },
  // 18 sits down on nothing, one leg over the other
  { d: 9, w: 1, sit: 1, ok: () => 1, pp: 2, c: clip([
      [0, { ...S0, ry: 0, rz: 0, sz: 0, cy: 0, rx: -9, sx: 5, hx: 6, hy: 0, aL: [0.34, -0.86, 0.3, -0.42, -0.34, 0.86], aR: [-0.34, -0.86, 0.28, 0.4, -0.28, 0.88] }],
      [0.3, { hy: 16, hx: 2, sz: -3 }],
      [0.5, { hy: 12, hx: 10, aR: [-0.36, -0.9, 0.3, 0.34, 0.62, 0.72] }],
      [0.7, { hy: -14, hx: 8, sz: 2 }],
      [1, { hy: 0, hx: 6, sz: 0, aR: [-0.34, -0.86, 0.28, 0.4, -0.28, 0.88] }],
    ]),
    legs(r, u, st) {
      const s = Math.sin(st.t * 1.6);
      r.limb(B.ulR, B.llR, [-0.1, -0.12, 1], [-0.05, -1, 0.14]);
      r.limb(B.ulL, B.llL, [-0.17, 0.1, 1], [-0.3, -0.9, 0.42 + 0.12 * s]);
      r.foot(B.ftR, 34, -4);
      r.foot(B.ftL, 26 + 10 * s, -8);
    } },
  // 19 cross-legged in the air, everything she carries goes round her
  { d: 10, w: 1, sit: 2, ok: () => 1, pp: 2, c: clip([
      [0, { ...S0, ry: 0, rz: 0, sz: 0, cy: 0, sx: 4, hx: 4, hy: 0, aL: [0.5, -0.82, 0.26, 0.44, -0.5, 0.74], aR: [-0.5, -0.82, 0.26, -0.44, -0.5, 0.74] }],
      [0.3, { hx: 10, cx: 3 }],
      [0.55, { hx: -7, hy: 8, cx: -2 }],
      [0.75, { hx: 2, hy: -14 }],
      [1, { hx: 4, hy: 0, cx: 0 }],
    ]),
    legs(r) {
      // thighs turned out, one shin in front of the other
      r.limb(B.ulL, B.llL, [0.84, -0.06, 0.54], [-0.92, -0.2, 0.32]);
      r.limb(B.ulR, B.llR, [-0.84, -0.02, 0.54], [0.92, -0.08, 0.56]);
      r.q[B.ulL].premultiply(_iq.setFromAxisAngle(_i1.set(0.84, -0.06, 0.54).normalize(), -80 * D2R));
      r.q[B.ulR].premultiply(_iq.setFromAxisAngle(_i1.set(-0.84, -0.02, 0.54).normalize(), 80 * D2R));
      r.foot(B.ftL, 20, -70);
      r.foot(B.ftR, 20, 70);
    } },
);
// where the blade points in this move
function idleBlade(r, F, u) {
  if (!F.bl || !F.bk) return;
  if (typeof F.bk === "function") {
    F.bk(u, _i1);
    r.blade.copy(_i1).normalize();
    r.blade2.set(-r.blade.x, r.blade.y, r.blade.z);
    return;
  }
  let i = 0;
  while (i < F.bk.length - 2 && u > F.bk[i + 1][0]) i++;
  const a = F.bk[i], b = F.bk[i + 1], k = ramp(u, a[0], b[0]);
  r.blade.set(...a[1]).lerp(_i1.set(...b[1]), k).normalize();
  r.blade2.set(...(a[2] || a[1])).lerp(_i1.set(...(b[2] || b[1])), k).normalize();
  // the scythe stands on its other end
  if (r.swk === "gscythe") r.blade.set(-0.15, 1, 0.05).normalize();
}
const sitW = (F, t) => ramp(t, 0, 0.7) * (1 - ramp(t, F.d - 0.7, F.d - 0.05));
// the whole pose of a move. st: { n, t, loop }
POSE.fidget = (r, n, u, st = { t: 0 }) => {
  const F = FID[n];
  if (F.sit) {
    // up off the floor, down again before it is over
    const w = sitW(F, st.t);
    POSE.stand(r, G.time);
    r.blend(w, (z) => {
      lay(z, sample(F.c, u), { noLegs: 1 });
      F.legs(z, u, st);
      z.off.y = (F.sit > 1 ? -0.2 : -0.1) * r.U + 0.035 * Math.sin(st.t * 1.5);
    });
    r.pl = 0;
    r.abs = 1;
    r.ff = r.fa = 1;
    r.lift = w;
    return;
  }
  lay(r, sample(F.c, u), { noLegs: 1 });
  if (F.legs) {
    const o = r.off.y;
    F.legs(r, u, st);
    r.off.y += o * 0.5;
  } else POSE.planted(r);
};
// what can she do with what she carries. last: not the same thing twice
function idlePick(r, last, still = 0) {
  const g = GUNS[r.gk], pist = g.pose === "dual" || g.pose === "pistol" || r.gk === "cannon", L = [];
  let sum = 0;
  FID.forEach((F, i) => {
    if (i === last || (F.sit && still < 30) || (F.pi && F.pi < 4 && !pist) || (F.ok && !F.ok(r)) || (F.bl && (!r.sw || r.fist || r.ab || r.swk === "stub"))) return;
    const w = F.pp || 1;
    L.push([i, w]);
    sum += w;
  });
  let q = Math.random() * sum;
  for (const [i, w] of L) if ((q -= w) <= 0) return i;
  return L[0][0];
}
// after the arms, before the springs. two: she has one in each hand
function idleArms(r, st, two) {
  const F = FID[st.n], u = st.t / F.d;
  if (F.pre) F.pre(r, u, st);
  const o = F.bl && (st.loop || u < (F.off || 0.9));
  r.slow = F.bl ? 1 : 0;
  r.gunAway = F.away || (F.bl && o) ? 1 : 0;
  if (F.bl) {
    idleBlade(r, F, clamp(u, 0, 1));
    // the hand goes for the grip first
    if (o && (r.dk || 0) < 1) reach(r, r.dk || 0, two, 1 - ramp(r.dk || 0, 0.7, 1));
    else if (!o && (r.dk || 0) > 0.05) reach(r, r.dk, two);
  }
  return o ? 1 : 0;
}
// after the weapons are placed
function idleWep(r, st) {
  const F = FID[st.n], u = clamp(st.t / F.d, 0, 1);
  if (F.sit) {
    const w = sitW(F, st.t);
    r.gun.forEach((m, i) => {
      const s = i ? 1 : -1, a = st.t * (F.sit > 1 ? 0.9 : 0.5) + (i ? Math.PI : 0), R = 0.58 * r.U;
      if (F.sit > 1) _i1.set(Math.sin(a) * R, 1.02 * r.U + 0.06 * Math.sin(st.t * 2 + i), Math.cos(a) * R);
      else _i1.set(s * 0.52 * r.U, (1.18 + 0.04 * Math.sin(st.t * 1.7 + i * 2)) * r.U, 0.12);
      m.position.lerp(_i1, w);
      _iq.setFromAxisAngle(_i2.set(0, 1, 0), a + (F.sit > 1 ? Math.PI / 2 : 0)).multiply(_iq2.setFromAxisAngle(IX_, F.sit > 1 ? 0.25 * Math.sin(a * 2) : -Math.PI / 2 + 0.2));
      m.quaternion.slerp(_iq, w);
    });
    const h = w > 0.3;
    r.fg = h ? IDFG : r.fg === IDFG ? null : r.fg;
    return;
  }
  if (F.wep) F.wep(r, u, st);
  else if (F.pi) gunPlay(r, F, st, u, r.root.scale.x);
}
const IDFG = [{ f: "soft" }, { f: "soft" }];
function idleOff(r) {
  r.slow = r.gunAway = 0;
  if (r.fg === IDFG) r.fg = null;
  r.pg = 0;
}
// ---------------------------------------------------------------- the girl behind the main menu: always up to something
// a heavy blade stands on the floor and carries her the whole time. Everything else comes and goes. true: she is posed and drawn
function menuIdle(r, dt) {
  const q = r.mi || (r.mi = { w: 1.2, s: null, lf: -1 });
  if (!q.s) {
    if (IK_.pla.test(r.swk) && !r.ab && !r.fist) q.s = { n: 14, t: 0, loop: 1 };
    else if ((q.w -= dt) <= 0) q.s = { n: (q.lf = idlePick(r, q.lf)), t: 0 };
  }
  const s = q.s;
  if (!s) {
    idleOff(r);
    return false;
  }
  const F = FID[s.n], pist = GUNS[r.gk].pose === "dual" || GUNS[r.gk].pose === "pistol";
  s.t += dt;
  if (s.t >= F.d) {
    if (s.loop) s.t -= F.d * 0.8;
    else {
      q.s = null;
      q.w = rnd(1.5, 4);
      idleOff(r);
      return false;
    }
  }
  r.tag = "fid" + s.n;
  r.pl = 2;
  r.ff = r.fa = 1;
  POSE.fidget(r, s.n, s.loop ? 0.2 + 0.8 * (0.5 - 0.5 * Math.cos(s.t * 0.7)) * 0.75 : s.t / F.d, s);
  if (F.sit) r.pl = 0;
  if (!pist && !F.w && !F.pi && !F.bl) POSE.carry(r, 0, 0);
  const out = idleArms(r, s, ME.two);
  r.tagA = "fid" + s.n;
  r.tw = 0;
  r.noW = false;
  r.solve(dt, 9);
  if (r.warm) settle(r, 9);
  rootQ.setFromAxisAngle(UP, r.root.rotation.y);
  if (r.tm) r.tm.visible = true;
  if (r.tm || r.cl) r.tails(dt, P.pos, rootQ, CAM.position);
  placeWeapons(r, -0.62, 0.78, !!out, false, true);
  idleWep(r, s);
  return true;
}
