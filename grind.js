// grind.js: standing on a rail and showing off on it. Her feet never leave it: whatever the rest of her does, solve() puts them back on the line (railFeet).
// Her body turns with the camera, only the feet stay along the rail
"use strict";
const _kA = V3(), _kB = V3(), _kC = V3(), _kD = V3(), _kE = V3(), _kF = V3(), _kO = V3(), _kP = V3(), _kQ = new T3.Quaternion(), _kY = V3(0, 1, 0);
// stance. dn: how deep, sp: whole body turned, one: only this foot is on the rail (0 left, 1 right), px: leaning forward or back, bz: sideways, sx,cx,hx: spine, chest, head forward or back
function railStance(r, t, b, m) {
  const L = r.rl || (r.rl = V3(0, 0, 1)), a = Math.atan2(L.x, L.z) / D2R, p1 = wrapA((a + 90) * D2R) / D2R, p2 = wrapA((a - 90) * D2R) / D2R;
  // the side she shows: the one closer to where she looks, and she does not flicker between the two
  if (!r.gs || Math.abs(r.gs > 0 ? p1 : p2) > 112) r.gs = Math.abs(p1) < Math.abs(p2) ? 1 : -1;
  const side = r.gs > 0 ? p1 : p2;
  r.ghy = r.ghy === undefined || G.time - (r.ght || 0) > 0.2 ? side * 0.6 : lerp(r.ghy, side * 0.6, 0.2);
  r.gfy = r.gfy === undefined || G.time - (r.ght || 0) > 0.2 ? side : lerp(r.gfy, side, 0.25);
  r.ght = G.time;
  const h = r.ghy, sp = m.sp || 0, one = m.one ?? -1;
  r.off.y = -(m.dn ?? 0.2);
  if (one !== 0) r.limb(B.ulL, B.llL, ...(one === 1 && m.leg ? [m.leg.slice(0, 3), m.leg.slice(3)] : [[0.45, -0.7, 0.4], [0.2, -1, -0.4]]));
  if (one !== 1) r.limb(B.ulR, B.llR, ...(one === 0 && m.leg ? [m.leg.slice(0, 3), m.leg.slice(3)] : [[-0.45, -0.7, 0.4], [-0.2, -1, -0.4]]));
  r.foot(one === 0 ? B.ftR : B.ftL, one < 0 ? 0 : 40);
  r.rot(B.head, 1, 0, 0, m.hx ?? -10);
  r.rot(B.chest, 1, 0, 0, m.cx ?? 6);
  r.rot(B.spine, 1, 0, 0, m.sx ?? 12);
  r.rot(B.spine, 0, 0, 1, m.sz || 0);
  r.rot(B.root, 1, 0, 0, m.px ?? 8);
  r.rot(B.root, 0, 0, 1, b * 0.5 + (m.bz || 0));
  r.rot(B.head, 0, 1, 0, -h * 0.2);
  r.rot(B.chest, 0, 1, 0, -h * 0.35);
  r.rot(B.spine, 0, 1, 0, -h * 0.45);
  r.rot(B.root, 0, 1, 0, h + sp);
  r.rf = { l: L, w: [one === 1 ? 0 : 1, one === 0 ? 0 : 1], y: r.gfy + sp, h: h + sp, one };
}
// runs at the end of solve, when every bone has its place: both ankles to their spots on the rail, knees where the hips look
function railFeet(r) {
  const F = r.rf;
  if (!F || r.stiff) return void (r.rw = 0);
  // her feet reach for the rail, they are not on it from one moment to the next
  const w_ = sst((r.rw = r.tn && r.tn.on ? 0 : Math.min(1, (r.rw || 0) + 0.11)));
  r.lSv = r.lSv || [0, 1, 2, 3, 4, 5].map(() => new T3.Quaternion());
  for (let i = 0; i < 6; i++) r.lSv[i].copy(r.c[(i < 3 ? B.ulL : B.ulR) + (i % 3)]);
  r.lOn = 1;
  const c = Math.cos(F.h * D2R), s = Math.sin(F.h * D2R), fl = Math.hypot(F.l.x, F.l.z) || 1, dx = F.l.x / fl, dz = F.l.z / fl, sl = clamp(F.l.y / fl, -1.2, 1.2);
  const lead = dx * c - dz * s > 0 ? 1 : -1; // is her left the front of the rail
  for (let i = 0; i < 2; i++) {
    if (!F.w[i]) continue;
    const u = i ? B.ulR : B.ulL, l = u + 1, f = u + 2, q = F.one >= 0 ? 0 : (i ? -1 : 1) * lead * 0.27 * r.U;
    _kA.set(dx * q, r.h[f].y - r.lo + sl * q + 0.012, dz * q);
    if (w_ < 1) _kA.lerpVectors(r.p[f], _kF.copy(_kA), w_);
    const o = r.p[u], a = r.len[u], b = r.len[l], sd = i ? -1 : 1;
    if (w_ < 1) _kE.subVectors(r.p[l], o);
    // too far down for her knees or too far away for her legs: the hips give way, not the feet
    twoBone(o, _kA, a, b, lerp(w_ < 1 ? _kE.x : 0, s * 1 + c * sd * 0.55, w_), lerp(w_ < 1 ? _kE.y : 0, 0.15, w_), lerp(w_ < 1 ? _kE.z : 0, c * 1 - s * sd * 0.55, w_), _kB, _kC);
    for (const [j, v] of [[u, _kB], [l, _kC]]) {
      _kD.copy(r.rd[j]).applyQuaternion(r.c[j]);
      r.c[j].premultiply(_kQ.setFromUnitVectors(_kD, v)).normalize();
    }
    r.p[l].copy(o).addScaledVector(_kB, a);
    r.p[f].copy(r.p[l]).addScaledVector(_kC, b);
    if (w_ < 1) r.fQ = (r.fQ || new T3.Quaternion()).copy(r.c[f]);
    r.c[f].setFromAxisAngle(_kY, (F.y + sd * 14) * D2R);
    if (sl) r.c[f].premultiply(_kQ.setFromAxisAngle(_kE.set(-dz, 0, dx), Math.atan(sl)));
    if (w_ < 1) r.c[f].slerp(r.fQ, 1 - w_);
  }
}
function railUndo(r) {
  if (!r.lOn) return;
  // off the rail: she goes on from where her legs are
  if (!r.rf) return void (r.lOn = 0);
  for (let i = 0; i < 6; i++) r.c[(i < 3 ? B.ulL : B.ulR) + (i % 3)].copy(r.lSv[i]);
  r.lOn = 0;
}
// where the guns point while she plays with them. Runs before the hands close
function gunDir(r) {
  r.gun.forEach((m, i) => {
    const d = r.gx[i] || r.gx[0];
    if (!m.visible || (r.hs || 0) > 0.4) return;
    _kA.set(d[0] * (i && !r.gx[1] ? -1 : 1), d[1], d[2]).normalize();
    glBasis(m.quaternion, _kA, _kB.set(0, Math.abs(_kA.y) > 0.8 ? 0 : 1, Math.abs(_kA.y) > 0.8 ? -1 : 0));
    if (m.aim) m.aim.copy(_kA);
  });
}
POSE.grind = (r, t, b = 0) => {
  const s = Math.sin(t * 4.6), c = Math.cos(t * 4.6), e = Math.exp(-t * 5.5);
  railStance(r, t, b, { dn: 0.17 + 0.17 * e + 0.018 * Math.sin(t * 9.7), sx: 14 + 14 * e, cx: 7, hx: -14, bz: 4 * s });
  r.limb(B.uaL, B.laL, [0.72, -0.2 + 0.36 * s, 0.6 + 0.25 * c], [0.3, 0.5 + 0.35 * s, 0.75 + 0.2 * c]);
  r.limb(B.uaR, B.laR, [-0.72, -0.3 - 0.36 * s, -0.55 - 0.25 * c], [-0.8, 0.2 - 0.35 * s, -0.2 - 0.25 * c]);
};
const RT_ = { bell: (u, a = 0.16, b = 0.84) => ramp(u, 0, a) * (1 - ramp(u, b, 1)) };
const armR = (r, a, b) => r.limb(B.uaR, B.laR, a, b), armL = (r, a, b) => r.limb(B.uaL, B.laL, a, b);
const hasBl = (r) => !!r.sw && !r.ab && !r.fist;
// the edge of whatever she drags along: hot metal
const tipSpark = (r, n) => {
  if (!r.sw) return;
  const g = r.sw.geometry;
  g.boundingBox || g.computeBoundingBox();
  sparks(r.root.localToWorld(_kP.set(0, g.boundingBox.max.y * r.sw.scale.y, 0).applyQuaternion(r.sw.quaternion).add(r.sw.position)).clone(), n, null, [1.6, 0.8, 0.3]);
};
const turnGun = (r, a, i) => r.gun.forEach((m, j) => (i === undefined || i === j) && (r.hs || 0) < 0.3 && m.quaternion.multiply(_kQ.setFromAxisAngle(IX_, j ? -a : a)));
RTK.length = 0;
RTK.push(
  // 0 the gun goes round her finger, over her head
  {
    d: 1.5,
    p(r, u, e, t, b) {
      railStance(r, t, b, { dn: 0.16 + 0.05 * Math.sin(u * 20), sx: 4, cx: -4, hx: -4 - 14 * e, bz: -6 * e });
      armR(r, [-0.3, 1, 0.05], [-0.05, 1, 0.12]);
      if (r.gun.length > 1) armL(r, [0.3, 1, 0.05], [0.05, 1, 0.12]);
      else armL(r, [0.9, -0.1, 0.1], [0.75, 0.35, 0.4]);
      r.gx = [[0, 0.1, 1]];
      r.nofore = 1;
    },
    w(r, u) { turnGun(r, -Math.PI * 2 * 5 * ramp(u, 0.12, 0.88)); },
  },
  // 1 twice round on one heel, everything pulled in tight
  {
    d: 1.25,
    p(r, u, e, t, b) {
      const sp = 720 * ramp(u, 0.1, 0.92), k = Math.sin(clamp((u - 0.08) / 0.84, 0, 1) * Math.PI);
      railStance(r, t, b, { dn: 0.2 - 0.17 * k, sp, one: 0, leg: [-0.85, -0.5, 0.45, 0.5, -0.9, -0.35], px: 0, sx: 0, cx: -4, hx: -8 });
      r.tw = sp * D2R;
      armR(r, [-0.8 + 0.5 * k, 0.1 + 0.8 * k, 0.4], [-0.5 + 0.85 * k, 0.4 + 0.5 * k, 0.3]);
      armL(r, [0.8 - 0.5 * k, 0.1 + 0.8 * k, 0.4], [0.5 - 0.85 * k, 0.4 + 0.5 * k, 0.3]);
      r.tw = 0;
      r.nofore = 1;
    },
  },
  // 2 low, and the blade cuts sparks out of the rail behind her
  {
    d: 1.7, bl: 1, ok: hasBl,
    p(r, u, e, t, b) {
      const L = r.rl || (r.rl = V3(0, 0, 1));
      railStance(r, t, b, { dn: 0.2 + 0.26 * e, sx: 12 + 18 * e, cx: 8, hx: -10 - 14 * e, px: 10 });
      armR(r, [-0.45 - L.x * 0.5, -0.75, -0.35 - L.z * 0.3], [-0.25 - L.x * 0.6, -0.8, -0.3 - L.z * 0.6]);
      armL(r, [0.75, 0.45, 0.45], [0.55, 0.7, 0.5]);
      r.blade.set(-L.x + 0.12, lerp(0.2, -0.32, e) - L.y, -L.z).normalize();
    },
    w(r, u) { if (u > 0.15 && u < 0.86 && Math.random() < 0.7) tipSpark(r, 3); },
  },
  // 3 throws it up, does not look, catches it
  {
    d: 1.5, bl: 1, ok: hasBl,
    p(r, u, e, t, b) {
      const up = ramp(u, 0.12, 0.26) * (1 - ramp(u, 0.7, 0.82));
      railStance(r, t, b, { dn: 0.24 + 0.1 * Math.sin(clamp(u / 0.2, 0, 1) * Math.PI) + 0.1 * ramp(u, 0.74, 0.82) * (1 - ramp(u, 0.86, 1)), sx: 8, hx: -4 - 26 * up, bz: 5 * e });
      armR(r, [-0.4, lerp(-0.7, 0.75, up), 0.6], [-0.1, lerp(0.1, 1, up), 0.75]);
      armL(r, [0.85, -0.5 + 0.3 * e, -0.1], [-0.3, -0.75, 0.5]);
      r.blade.set(-0.15, 1, 0.25).normalize();
    },
    w(r, u) {
      const a = 0.24, z = 0.76;
      cue(r, u, a, "v_toss", 0.5);
      cue(r, u, z, "v_catch", 0.55);
      if (u < a || u > z) return;
      const k = (u - a) / (z - a);
      r.sw.position.y += lob(r, (z - a) * this.d, k);
      r.sw.quaternion.multiply(_kQ.setFromAxisAngle(IX_, -Math.PI * 2 * 3 * k));
    },
  },
  // 4 three into the sky, for whoever is next
  {
    d: 1.6,
    p(r, u, e, t, b) {
      railStance(r, t, b, { dn: 0.1, sx: -4, cx: -8, hx: -10, px: 2, bz: 7 * e });
      const n = clamp(Math.floor((u - 0.28) / 0.16), -1, 2), k = n < 0 ? 0 : Math.exp(-((u - 0.28 - n * 0.16) * this.d) * 14);
      armR(r, [-0.2, 1, 0.08], [-0.02 + 0.1 * k, 1 - 0.25 * k, 0.05 - 0.3 * k]);
      armL(r, [0.75, -0.75, -0.2], [-0.75, -0.45, 0.35]);
      r.gx = [[0, 1, 0.06 - 0.35 * k], [0, -1, 0.2]];
      r.nofore = 1;
    },
    w(r, u) {
      const n = u < 0.28 ? -1 : Math.min(2, Math.floor((u - 0.28) / 0.16));
      if (u < 0.05) r.rtn = -1;
      if (n > (r.rtn ?? -1)) {
        r.rtn = n;
        const m = r.gun[0];
        if (!m.visible) return;
        const w = r.root.localToWorld(V3(0, 0.068, GUNS[r.gk].mz).applyQuaternion(m.quaternion).add(m.position));
        AU.play(gunSnd(r.gk), 0.4, 1.05, r === RG ? null : w);
        flash(w, [2.6, 1.5, 0.5], 8, 0.07);
        sparks(w, 6);
      }
    },
  },
  // 5 a wheel of steel on each side of her
  {
    d: 1.6, bl: 1, ok: hasBl,
    p(r, u, e, t, b) {
      const a = Math.PI * 2 * 4 * ramp(u, 0.08, 0.92), s = Math.sin(a * 0.5);
      railStance(r, t, b, { dn: 0.2, sx: 6, hx: -8, sz: 10 * s * e, bz: -5 * s * e });
      armR(r, [-0.55 - 0.3 * s, -0.25, 0.65], [-0.45 * s, 0.15, 0.85]);
      armL(r, [0.9, 0.2, -0.2], [0.8, 0.5, 0.1]);
      r.blade.set(-0.25 * s, Math.cos(a), Math.sin(a)).normalize();
    },
  },
  // ---------------------------------------------------------------- one for every character. Nobody picks it, it just happens
  // 6 ribs: lies back on the wind and points at whoever is in front
  {
    d: 2,
    p(r, u, e, t, b) {
      railStance(r, t, b, { dn: 0.2 + 0.24 * e, sx: 12 - 30 * e, cx: -6, hx: 16 * e, px: 6 - 14 * e });
      armR(r, [-0.25, 0.05 + 0.04 * Math.sin(t * 9), 1], [0.05, 0.06, 1]);
      armL(r, [0.6, -0.35, -0.85], [0.35, -0.7, -0.7]);
      r.gx = [[0.02, 0.04, 1]];
      r.nofore = 1;
    },
  },
  // 7 vesper: arms wide, eyes to the ceiling, one slow turn on one foot
  {
    d: 2.4,
    p(r, u, e, t, b) {
      const sp = 360 * ramp(u, 0.08, 0.92);
      railStance(r, t, b, { dn: 0.2 - 0.18 * e, sp, one: 1, leg: [-0.02, -1, -0.2, -0.16, -1, -0.5], px: 0, sx: -4 * e, cx: -12 * e, hx: -26 * e });
      r.tw = sp * D2R;
      armR(r, [-1, 0.08 * e, 0], [-1, 0.16, 0.02]);
      armL(r, [1, 0.08 * e, 0], [1, 0.16, 0.02]);
      r.tw = 0;
      r.nofore = 1;
      const q = sp * D2R;
      r.gx = [[-Math.cos(q), 0.1, Math.sin(q)], [Math.cos(q), 0.1, -Math.sin(q)]];
    },
  },
  // 8 mask: everything she owns goes up over her head, again and again
  {
    d: 1.9,
    p(r, u, e, t, b) {
      const k = Math.abs(Math.sin(u * Math.PI * 4));
      railStance(r, t, b, { dn: 0.2 + 0.22 * e * (1 - k), sx: 6, cx: -4, hx: -16 * k });
      armR(r, [-0.75, lerp(0.35, 0.95, k), 0.12], [-0.05 - 0.2 * (1 - k), 1, 0.12]);
      armL(r, [0.75, lerp(0.35, 0.95, k), 0.12], [0.05 + 0.2 * (1 - k), 1, 0.12]);
      r.gx = [[1, 0.06, 0.05]];
      r.nofore = 1;
    },
  },
  // 9 riot: says grace on the way
  {
    d: 2.1,
    p(r, u, e, t, b) {
      railStance(r, t, b, { dn: 0.2 + 0.26 * e, sx: 10, cx: 6, hx: 24 * e, px: 4 });
      armR(r, [-0.35, -0.45, 0.75], [0.42, 0.62, 0.55]);
      armL(r, [0.35, -0.45, 0.75], [-0.42, 0.62, 0.55]);
      r.gx = [[0.04, 1, 0.08], [-0.04, 1, 0.08]];
      r.blade.set(0, 1, 0.05).normalize();
    },
  },
  // 10 knox: sits down on one heel, one leg out in front, and picks them from left to right
  {
    d: 2.1,
    p(r, u, e, t, b) {
      const a = 0.95 * Math.sin((u - 0.5) * 7) * e;
      railStance(r, t, b, { dn: 0.2 + 0.34 * e, one: e > 0.25 ? 1 : -1, leg: [0.15, -0.12, 1, 0.1, -0.1, 1], sx: 16, cx: 4, hx: -14, px: -4 * e });
      armR(r, [-0.2 + a * 0.6, 0.08, 1], [a, 0.12, 1]);
      armL(r, [0.7, -0.35, -0.6], [0.5, -0.6, -0.5]);
      r.gx = [[a, 0.08, 1]];
      r.nofore = 1;
    },
  },
  // 11 spine: folds over backwards, further than a back should
  {
    d: 2,
    p(r, u, e, t, b) {
      railStance(r, t, b, { dn: 0.2 + 0.08 * e, px: 8 + 12 * e, sx: 12 - 62 * e, cx: 6 - 34 * e, hx: -10 - 26 * e, sz: 8 * Math.sin(t * 3) * e });
      armR(r, [-0.55, 0.2, -0.85], [-0.3, -0.85, -0.6]);
      armL(r, [0.55, 0.2, -0.85], [0.3, -0.85, -0.6]);
      r.nofore = 1;
    },
  },
  // 12 fang: all fours, sniffs, and up with both arms open
  {
    d: 1.9,
    p(r, u, e, t, b) {
      const d = ramp(u, 0, 0.2) * (1 - ramp(u, 0.52, 0.64)), o = ramp(u, 0.52, 0.66) * (1 - ramp(u, 0.88, 1));
      railStance(r, t, b, { dn: 0.2 + 0.3 * d - 0.14 * o, px: 8 + 22 * d - 8 * o, sx: 12 + 26 * d - 26 * o, cx: 6 - 20 * o, hx: -10 - 40 * d - 14 * o + 6 * Math.sin(t * 14) * d });
      const L = r.rl, q = d;
      armR(r, [lerp(-0.85, -0.2, q), lerp(0.1 + 0.75 * o, -1, q), lerp(0.1, 0.35, q)], [lerp(-0.7, 0.05, q), lerp(0.4 + 0.5 * o, -1, q), lerp(0.2, 0.2, q)]);
      armL(r, [lerp(0.85, 0.2, q), lerp(0.1 + 0.75 * o, -1, q), lerp(0.1, 0.35, q)], [lerp(0.7, -0.05, q), lerp(0.4 + 0.5 * o, -1, q), lerp(0.2, 0.2, q)]);
      r.nofore = 1;
    },
  },
  // 13 ash: one cut through the air, drawn from the hip, and she holds it there
  {
    d: 1.9, bl: 1, ok: hasBl, alt: 6,
    p(r, u, e, t, b) {
      const w = ramp(u, 0, 0.2), k = ramp(u, 0.3, 0.42), o = 1 - ramp(u, 0.82, 1);
      railStance(r, t, b, { dn: 0.2 + 0.16 * w * (1 - k) + 0.26 * k * o, sx: 14, cx: 4, hx: -10, sz: lerp(-8 * w, 10, k) * o });
      const a = lerp(2.0, -1.75, k);
      armR(r, k < 0.5 ? [lerp(-0.4, 0.15, w), -0.5, 0.75] : [-0.9, 0.12, 0.4], [Math.sin(a) * 0.95, lerp(-0.25, 0.2, k), Math.cos(a) * 0.95 + 0.25]);
      armL(r, lerp(0, 1, k) > 0.5 ? [0.85, 0.05, -0.5] : [0.5, -0.8, -0.1], k > 0.5 ? [0.8, 0.3, -0.5] : [-0.3, -0.5, 0.6]);
      const c = lerp(2.9, -1.95, k);
      r.blade.set(Math.sin(c), lerp(-0.25, 0.22, k), Math.cos(c)).normalize();
    },
    w(r, u) {
      cue(r, u, 0.31, "slash3", 0.5);
      if (u > 0.3 && u < 0.45) trail(r, true, [1, 0.1, 0.2]);
    },
  },
  // 14 encore: it was never a weapon, it is a guitar
  {
    d: 2.2,
    p(r, u, e, t, b) {
      const s = Math.sin(t * 22), h = Math.sin(t * 11);
      railStance(r, t, b, { dn: 0.2 + 0.1 * e + 0.03 * h * e, sx: 12 - 10 * e, cx: 6 + 8 * h * e, hx: 8 + 22 * h * e, bz: -7 * e });
      armR(r, [-0.6, -0.78, 0.0], [0.4, -0.12 + 0.2 * s, 0.85]);
      armL(r, [0.7, -0.4, 0.5], [0.45, 0.45, 0.6]);
      r.gx = [[0.9, 0.36, 0.12]];
    },
  },
);
// which way the rail runs, seen from her
function railDir(r, v, yaw) {
  const l = Math.hypot(v.x, v.y, v.z);
  if (l < 0.5) return;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  r.rl = V3((v.x * c - v.z * s) / l, v.y / l, (v.x * s + v.z * c) / l);
}
const RT_SIG = { ribs: 6, vesper: 7, mask: 8, riot: 9, knox: 10, spine: 11, fang: 12, ash: 13, encore: 14 };
function railPick(r, k, last) {
  let s = RT_SIG[k];
  if (s !== undefined && RTK[s].ok && !RTK[s].ok(r)) s = RTK[s].alt;
  if (s !== undefined && s !== last && Math.random() < 0.42) return s;
  const L = [0, 1, 2, 3, 4, 5].filter((n) => n !== last && (!RTK[n].ok || RTK[n].ok(r)));
  return pick(L);
}
// n: which one, u: how far
POSE.railTrick = (r, n, u, t = u * 2, b = 0) => {
  const K = RTK[n] || RTK[0], e = RT_.bell(u);
  if (K.bl) (r.blade2 && r.blade2.set(0.3, -1, -0.2).normalize()), (r.fa = 0.8);
  K.p(r, u, e, t, b);
  r.soft = 1;
  return K.bl ? 1 : 0;
};
const railWep = (r, n, u) => { const K = RTK[n]; if (K && K.w) K.w(r, u); };
