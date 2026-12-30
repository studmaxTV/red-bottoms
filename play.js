// play.js: effects, weapons, the player
"use strict";
// ---------------------------------------------------------------- effects
let R, PO, SC, CAM;
const FXV = { hurt: 0, ab: 0, gl: 0, shake: 0, stop: 0, slow: 1, slowT: 0, comic: 0 };
class Quads {
  constructor(n, mat) {
    this.n = n;
    const g = (this.g = new T3.BufferGeometry());
    this.p = new Float32Array(n * 12);
    this.c = new Float32Array(n * 16);
    g.setAttribute("position", new T3.BufferAttribute(this.p, 3).setUsage(T3.DynamicDrawUsage));
    g.setAttribute("normal", new T3.BufferAttribute(new Float32Array(n * 12).fill(0.577), 3));
    g.setAttribute("acol", new T3.BufferAttribute(this.c, 4).setUsage(T3.DynamicDrawUsage));
    g.setAttribute("uv", new T3.BufferAttribute(new Float32Array(n * 8).fill(0.5), 2));
    const i = new Uint16Array(n * 6);
    for (let k = 0; k < n; k++) i.set([k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3], k * 6);
    g.setIndex(new T3.BufferAttribute(i, 1));
    this.m = new T3.Mesh(g, mat);
    this.m.frustumCulled = false;
    this.k = 0;
  }
  add(a, b, c, d, r, g, bl, s = 1) {
    if (this.k >= this.n) return;
    const o = this.k * 12,
      q = this.k * 16,
      p = this.p;
    p[o] = a.x;
    p[o + 1] = a.y;
    p[o + 2] = a.z;
    p[o + 3] = b.x;
    p[o + 4] = b.y;
    p[o + 5] = b.z;
    p[o + 6] = c.x;
    p[o + 7] = c.y;
    p[o + 8] = c.z;
    p[o + 9] = d.x;
    p[o + 10] = d.y;
    p[o + 11] = d.z;
    for (let i = 0; i < 16; i += 4) {
      this.c[q + i] = r;
      this.c[q + i + 1] = g;
      this.c[q + i + 2] = bl;
      this.c[q + i + 3] = s;
    }
    this.k++;
  }
  flush() {
    this.g.setDrawRange(0, this.k * 6);
    this.g.attributes.position.needsUpdate = true;
    this.g.attributes.acol.needsUpdate = true;
  }
}
let QO, QA;
const parts = [],
  tracers = [],
  gibs = [],
  rings = [],
  CR = V3(),
  CU = V3(),
  t1 = V3(),
  t2 = V3(),
  t3 = V3(),
  t4 = V3();
const D8 = [...Array(8)].map((_, i) => [Math.cos((i * Math.PI) / 4 + 0.39), Math.sin((i * Math.PI) / 4 + 0.39)]),
  dv = [0, 1, 2, 3].map(() => V3());
const disc = (Q, p, s, r, g, b, a = 1) => {
  for (const f of [
    [0, 1, 2, 3],
    [0, 3, 4, 5],
    [0, 5, 6, 7],
  ]) {
    f.forEach((k, i) =>
      dv[i]
        .copy(p)
        .addScaledVector(CR, D8[k][0] * s)
        .addScaledVector(CU, D8[k][1] * s),
    );
    Q.add(...dv, r, g, b, a);
  }
};
const bill = (Q, p, s, r, g, b, a = 1, s2 = s) => {
  t1.copy(p).addScaledVector(CR, -s).addScaledVector(CU, -s2);
  t2.copy(p).addScaledVector(CR, s).addScaledVector(CU, -s2);
  t3.copy(p).addScaledVector(CR, s).addScaledVector(CU, s2);
  t4.copy(p).addScaledVector(CR, -s).addScaledVector(CU, s2);
  Q.add(t1, t2, t3, t4, r, g, b, a);
};
const beam = (Q, a, b, w, r, g, bl, w2 = w, sh = 1) => {
  const d = V3().subVectors(b, a),
    s = d.cross(V3().subVectors(CAM.position, a)).normalize();
  Q.add(
    V3().copy(a).addScaledVector(s, -w),
    V3().copy(a).addScaledVector(s, w),
    V3().copy(b).addScaledVector(s, w2),
    V3().copy(b).addScaledVector(s, -w2),
    r,
    g,
    bl,
    sh,
  );
};
function spray(p, n, o) {
  for (let i = 0; i < n && parts.length < 520; i++) {
    const d = V3(rnd(-1, 1), rnd(-0.6, 1), rnd(-1, 1)).normalize();
    if (o.dir)
      d.multiplyScalar(o.cone ?? 0.6)
        .add(o.dir)
        .normalize();
    parts.push({
      p: p.clone(),
      v: d.multiplyScalar(rnd(0.3, 1) * o.v),
      t: 0,
      l: rnd(0.5, 1) * o.l,
      s: rnd(0.6, 1.3) * o.s,
      c: o.c,
      g: o.g ?? 14,
      add: o.add,
      b: o.b,
      str: o.str,
    });
  }
}
// flat red and black ink, no realism
const blood = (p, n, dir) => {
    spray(p, n, { v: 8, l: 1.1, s: 0.05, c: [0.72, 0.0, 0.04], dir, cone: 0.9, b: 1, str: 1 });
    spray(p, (n * 0.4) | 0, { v: 6, l: 0.9, s: 0.06, c: [0.01, 0, 0.01], dir, cone: 1, b: 1, str: 1 });
  },
  sparks = (p, n, dir, c = [1, 0.8, 0.45]) => spray(p, n, { v: 9, l: 0.35, s: 0.024, c, dir, cone: 1, add: 1, str: 1 }),
  ink = (p, n, v = 4) => spray(p, n, { v, l: 0.7, s: 0.13, c: [0.01, 0.0, 0.02], g: -1.5 });
const decals = [];
let dgeo, dtex, sgeo;
function splat(x, y, z, s) {
  let m;
  if (decals.length < 90) {
    m = new T3.Mesh(dgeo, ps2(dtex));
    SC.add(m);
  } else {
    // the small drops go first, the big pools stay
    let q = 0;
    for (let i = 1; i < 30; i++) if (decals[i].scale.x < decals[q].scale.x) q = i;
    m = decals.splice(q, 1)[0];
  }
  m.position.set(x, y + 0.015 + rnd(0.012), z);
  m.rotation.set(-Math.PI / 2, 0, rnd(6.28));
  m.scale.setScalar(s);
  const k = s < 1.6 && Math.random() < 0.3;
  m.material.uniforms.uTint.value.setRGB(k ? 0.02 : 0.62, 0.0, k ? 0.02 : 0.03);
  decals.push(m);
}
const lights = [];
function flash(p, c, r, l) {
  lights.push({ p: p.clone(), c, r, l, t: 0 });
}
const ring = (p, r, c, l = 0.35, flat = 1) => rings.push({ p: p.clone(), r, c, l, t: 0, flat });
function gib(rig, bones, pv, vel) {
  while (gibs.length >= GMAX()) SC.remove(gibs.shift().m);
  const m = new T3.Mesh(partGeo(rig.k, bones, pv), ps2(A[rig.k].tex));
  m.frustumCulled = false;
  m.scale.setScalar(rig.root.scale.x);
  m.material.uniforms.uTint.value.copy(rig.mat.uniforms.uTint.value);
  rig.root.updateMatrixWorld();
  m.position.copy(rig.p[pv]).applyMatrix4(rig.root.matrixWorld);
  m.quaternion.copy(rig.root.quaternion).multiply(rig.c[pv]);
  SC.add(m);
  gibs.push({ m, v: vel, w: V3(rnd(-12, 12), rnd(-12, 12), rnd(-12, 12)), t: 0 });
  return m;
}
const LIMB = [
  [[B.uaL, B.laL, B.haL], B.uaL],
  [[B.uaR, B.laR, B.haR], B.uaR],
  [[B.laL, B.haL], B.laL],
  [[B.laR, B.haR], B.laR],
  [[B.llL, B.ftL], B.llL],
  [[B.llR, B.ftR], B.llR],
];
// a blast does not go through walls: it has to see her chest, or failing that her head
const blastSees = (p, c) => {
  const a = p.clone().setY(p.y + 0.12);
  return los(a, c) || los(a, c.clone().setY(c.y + 0.5));
};
function boom(p, r, dmg, o = {}) {
  AU.play("boom", 1, o.pitch || 1, p);
  flash(p, [3, 1.1, 0.4], r * 3, 0.3);
  ring(p, r, [1, 0.25, 0.1], 0.35);
  spray(p, 26, { v: 9, l: 0.5, s: 0.13, c: [1, 0.4, 0.08], add: 1, g: 3 });
  ink(p, 16, 6);
  FXV.shake += 0.22 * clamp(1.4 - p.distanceTo(P.pos) / 24, 0, 1);
  if (o.foe) {
    const d = P.pos.distanceTo(p);
    if (d < r && blastSees(p, chest())) hurtP(dmg * (1.1 - d / r), p);
    return;
  }
  for (const e of EN) {
    if (e.dead) continue;
    const c = e.c(),
      d = Math.max(0, c.distanceTo(p) - e.r);
    if (d < r && blastSees(p, c)) {
      // full force up close, only a shove further out
      const k = o.in ? Math.max(1.1 - d / o.in, 0.16) : 1.1 - d / r;
      e.hit(dmg * k, V3().subVectors(c, p).normalize(), { ex: 1, p: c });
      if (!e.big) {
        const v = V3()
          .subVectors(c, p)
          .setY(0)
          .normalize()
          .multiplyScalar(9 * k);
        e.vel.set(v.x, 9 * k + 3, v.z);
        e.stun = Math.max(e.stun, 0.8);
      }
    }
  }
  const c = P.pos.clone();
  c.y += 0.8;
  const d = c.distanceTo(p);
  if (d < r + 0.8 && !P.rail) {
    t1.subVectors(c, p).normalize();
    P.vel.addScaledVector(t1, 15 * (1.1 - d / (r + 0.8)));
    P.vel.y = Math.max(P.vel.y, 11 * (1.15 - d / (r + 0.8)));
    P.ground = false;
    P.air = 1;
    P.dashN = dashMax();
    P.dj = djMax();
  }
}
// the box goes off: a white hole, fire, black smoke, the lid and the spring everywhere, and a second thump under it
function jackBoom(p, dmg) {
  boom(p, 6.6, dmg, { in: 4.9, pitch: 0.82 });
  const q = p.clone();
  AU.play("cannon", 0.55, 0.6, q);
  later(0.07, () => AU.play("boom", 0.75, 0.52, q));
  later(0.16, () => AU.play("shatter", 0.3, 1.25, q));
  flash(q, [6, 4.6, 3], 30, 0.12);
  ring(q, 3.2, [1, 0.95, 0.8], 0.18, 0);
  ring(q, 7.4, [1, 0.4, 0.08], 0.42, 0);
  later(0.08, () => ring(q, 9, [1, 0.12, 0.05], 0.5));
  spray(q, 46, { v: 17, l: 0.55, s: 0.2, c: [1, 0.55, 0.12], add: 1, g: 2 });
  spray(q, 34, { v: 9, l: 0.8, s: 0.34, c: [1, 0.2, 0.03], add: 1, g: -3 });
  sparks(q, 40);
  spray(q, 20, { v: 12, l: 1.3, s: 0.07, c: [0.75, 0.05, 0.1], g: 16 });
  spray(q, 14, { v: 10, l: 1.4, s: 0.06, c: [0.95, 0.75, 0.2], g: 16 });
  later(0.1, () => ink(q, 30, 5));
  const near = clamp(1.3 - q.distanceTo(P.pos) / 26, 0, 1);
  FXV.shake += 0.3 * near;
  if (near > 0.5) FXV.stop = Math.max(FXV.stop || 0, 0.045);
}
// an eye with teeth: it bites, wet, not a bullet
function eyeBite(p, head) {
  AU.play("bite", 0.62, head ? 1.18 : rnd(1.35, 1.5), p);
  AU.play("gore", 0.3, 1.7, p);
  if (head) AU.play("pop", 0.5, 0.75, p);
}
// ---------------------------------------------------------------- weapons on a rig
const Z = V3(0, 0, 1),
  Y_ = V3(0, 1, 0),
  qa = new T3.Quaternion();
function arm(rig, gun, cfg, brk) {
  for (const m of [...(rig.gun || []), rig.sw, rig.sw2])
    if (m) {
      rig.root.remove(m);
      m.material.dispose();
    }
  const G_ = GUNS[gun],
    mk = G_.m || gun;
  rig.gun = [prop(mk)];
  if (G_.pose === "dual") rig.gun.push(prop(mk));
  rig.gk = gun;
  const s = cfg.sw && (brk ? "stub" : cfg.sw);
  rig.sw = s ? prop(s) : null;
  rig.sw2 = cfg.two && s ? prop(s) : null;
  for (const m of [...rig.gun, rig.sw, rig.sw2]) if (m) rig.root.add(m);
  const big = (!brk && s && cfg.big) || 1;
  rig.big = big;
  rig.swk = s;
  for (const m of [rig.sw, rig.sw2]) if (m) stowScale(rig, m, 0);
  rig.dk = 0;
  rig.raw = 1;
  rig.recR = rig.recL = 0;
  rig.hist = [];
  rig.hist2 = [];
  rig.bl = brk ? 0.2 : (cfg.bl || 1) * big;
  rig.ab = cfg.arm && !brk;
  rig.fist = cfg.fist;
}
// one arm swinging pose n at time u. side -1 right, 1 left
function swing(r, side, n, u, pit = 0) {
  const e = u < 0.16 ? -0.28 * sst(u / 0.16) : lerp(-0.28, 1.08, 1 - (1 - clamp((u - 0.16) / 0.44, 0, 1)) ** 3),
    m = side < 0 ? 1 : -1;
  let a, bl;
  const arc = (from, to, h0, h1) => {
    const th = lerp(from, to, e) * D2R,
      h = lerp(h0, h1, e);
    a = [-Math.sin(th) * m, h, Math.cos(th)];
    const t2 = th - 0.55 * (to < from ? 1 : -1);
    bl = [-Math.sin(t2) * m, h * 1.3 + 0.12, Math.cos(t2)];
  };
  if (n === 0) arc(108, -88, 0.6, -0.38);
  else if (n === 1) arc(-95, 98, -0.05, 0.22);
  else if (n === 2) {
    const th = lerp(155, -38, e) * D2R;
    a = [-0.12 * m, Math.sin(th), Math.cos(th)];
    bl = [0.02, Math.sin(th - 0.6), Math.cos(th - 0.6)];
  } else if (n === 3) {
    const th = lerp(-85, 118, e) * D2R;
    a = [-0.15 * m, Math.sin(th), Math.cos(th)];
    bl = [0, Math.sin(th + 0.5), Math.cos(th + 0.5)];
  } else if (n === 4) {
    a = [-1 * m, 0.05, 0.15];
    bl = [-1 * m, 0.0, -0.3];
  } else {
    const k = clamp(e, 0, 1);
    a = [-0.25 * m * (1 - k), -0.12 + 0.1 * k, lerp(-0.2, 1, k)];
    bl = [0.05 * m, 0.12, 1];
  }
  a[1] += pit * 0.7;
  bl[1] += pit * 0.7;
  const U = side < 0 ? [B.uaR, B.laR] : [B.uaL, B.laL];
  r.limb(U[0], U[1], a, [a[0] * 0.8 + bl[0] * 0.3, a[1] * 0.8 + bl[1] * 0.3, a[2] * 0.8 + bl[2] * 0.3]);
  (side < 0 ? r.blade : r.blade2).set(...bl).normalize();
  return e;
}
const PORT = V3(0.42, 0.66, 0.52).normalize(),
  wv = V3();
const _dq = new T3.Quaternion(),
  X_ = V3(1, 0, 0);
// her arm goes over its own shoulder, up beside it and back, never past her face: reaching for the grip, or putting the blade away.
// u 0: her hand is on the grip behind her shoulder. u 1: the hand is out in front of the same shoulder. w: how much of the pose is hers
function reach(r, u, two, w = 1) {
  const e = sst(clamp(u, 0, 1)),
    f = 1 - e;
  for (let i = 0; i < (two ? 2 : 1); i++) {
    const s = i ? 1 : -1;
    const K = CARRY[r.swk] || CARRY0,
      low = K.hip || K.sh; // on the hip or low on her back: the hand goes past her side
    stowGrip(r, -s, t1);
    t4.set(s * 0.34, 0.16, 0.36).applyQuaternion(r.c[B.chest]).add(r.p[B.chest]);
    // off her back: over the top, a little outside the shoulder. Off her hip: past her side. Out of the scabbard: across her belly
    if (low) t2.set(K.sh ? s * 0.02 : s * 0.42, K.sh ? 0.16 : 0.1, K.sh ? 0.4 : 0.1).applyQuaternion(r.c[0]).add(r.p[0]);
    else t2.set(s * 0.3, 0.42, -0.02).applyQuaternion(r.c[B.chest]).add(r.p[B.chest]);
    t2.multiplyScalar(2).addScaledVector(t1, -0.5).addScaledVector(t4, -0.5);
    t1.multiplyScalar(f * f).addScaledVector(t2, 2 * e * f).addScaledVector(t4, e * e);
    // the elbow points out and up while the hand is behind her, and drops as it comes round to the front
    t2.set(s * 1.1, lerp(low ? -0.2 : 0.75, -0.75, e), lerp(low ? -0.7 : 0.5, -0.25, e)).applyQuaternion(r.c[B.chest]);
    armTo(r, !i, t1, w, t2.x - s * 0.6, t2.y, t2.z);
  }
}
// the same for everybody who is not the player: the cut is over and the blade is still in her hand
function stow(r, cfg) {
  if (!r.sw || r.ab || r.fist || !((r.dk || 0) > 0.05)) return false;
  r.tagA = "sheath";
  reach(r, r.dk, cfg.two);
  return true;
}
function placeWeapons(rig, ay, az, sl, block, relax) {
  rig.raw = 0;
  const tc = Math.cos(rig.tw),
    ts = Math.sin(rig.tw);
  const hk = rig.hook && !sl;
  {
    const d = clamp(G.time - (rig.hT ?? G.time), 0, 0.05),
      busy = sl || block || rig.pre || rig.gunAway || rig.hgun || (rig.dk > 0.06 && !rig.ab) || (rig.tag || "").startsWith("emo");
    rig.hT = G.time;
    rig.hs = (rig === RG && fpv()) || rig.fist ? 0 : clamp((rig.hs || 0) + (busy ? d / (rig.pre ? 0.07 : rig.slow ? 0.3 : 0.09) : -d / (rig.quick ? 0.06 : 0.2)), 0, 1);
  }
  rig.gun.forEach((m, i) => {
    const away = rig.hs > 0 && (!hk || !!rig.hgun);
    m.visible = away || (!sl && !block && !(hk && i));
    rig.hand(i || hk ? B.haL : B.haR, m.position, 0.85);
    const k = i ? rig.recL : rig.recR,
      b = i || hk ? B.laL : B.laR;
    if (relax) {
      if (rig.gun.length > 1 || GUNS[rig.gk].pose === "pistol") t1.copy(rig.rd[b]).applyQuaternion(rig.c[b]).normalize();
      else if (rig.tote) t1.copy(rig.rd[b]).applyQuaternion(rig.c[b]).multiplyScalar(0.35).add(t2.set(0.1, -0.28, 0.9)).normalize();
      else t1.copy(PORT).applyQuaternion(rig.c[B.chest]);
    } else {
      const x = 0,
        z = az;
      t1.set(x * tc + z * ts, ay + k * 0.8, z * tc - x * ts).normalize();
    }
    m.aim = (m.aim || t1.clone()).lerp(t1, 0.5).normalize();
    m.quaternion.setFromUnitVectors(Z, m.aim);
    if (away) {
      // on her hip while the blade is in her hand
      const e = sst(rig.hs);
      if (rig.pre && m.at0) m.position.copy(m.at0);
      m.position.lerp(gunRest(rig, i, t2, _dq), e);
      m.quaternion.slerp(_dq, e);
    } else m.at0 = (m.at0 || V3()).copy(m.position);
  });
  // the blade on her back hangs off a strap: it lags behind when she moves, swings back when she stops, bounces on landings
  const dt = clamp(G.time - (rig.dT ?? G.time), 0, 0.05),
    out = sl || block;
  rig.dT = G.time;
  // the hooks go home with a hiss
  if (rig.swk === "mhook" && rig.dk >= 1 && !out && rig.sw.visible && dt > 0) AU.play(snd("b_mhook", "sheath"), 0.42, rnd(0.94, 1.06), rig === RG ? null : rig.root.position);
  rig.dk = clamp((rig.dk || 0) + (out ? dt / (rig.slow ? 0.42 : rig.swk === "flail" ? 0.13 : 0.07) : -dt / 0.44), 0, 1);
  if (rig === RG && fpv()) rig.dk = out ? 1 : 0;
  rig.cmv = lerp(rig.cmv || 0, clamp(((rig.sp || 0) - 4) / 9, 0, 1), 1 - Math.exp(-dt * 7));
  const S_ = rig.sg || (rig.sg = { a: 0, b: 0, va: 0, vb: 0, p: V3().setScalar(NaN), v: V3() });
  if (dt > 0) {
    const root = rig.root.position,
      ok = S_.p.x === S_.p.x && S_.p.distanceToSquared(root) < 9;
    if (ok) t1.subVectors(root, S_.p).multiplyScalar(1 / dt);
    else t1.set(0, 0, 0);
    S_.p.copy(root);
    t1.applyQuaternion(qa.copy(rig.root.quaternion).conjugate());
    // what the hips and chest do in a stride counts too
    t1.x += (rig.p[B.chest].x - (S_.cx ?? rig.p[B.chest].x)) / dt;
    t1.y += (rig.p[B.chest].y - (S_.cy ?? rig.p[B.chest].y)) / dt;
    S_.cx = rig.p[B.chest].x;
    S_.cy = rig.p[B.chest].y;
    S_.v.lerp(t1, 1 - Math.exp(-dt * 14));
    const ta = clamp(S_.v.z * 0.028 - S_.v.y * 0.045, -0.75, 0.85),
      tb = clamp(-S_.v.x * 0.05, -0.6, 0.6),
      kk = 120 / rig.big;
    S_.va += ((ta - S_.a) * kk - S_.va * 9) * dt;
    S_.vb += ((tb - S_.b) * kk - S_.vb * 8) * dt;
    S_.a = clamp(S_.a + S_.va * dt, -0.5, 1);
    S_.b = clamp(S_.b + S_.vb * dt, -0.7, 0.7);
  }
  const put = (s, b, h, bl, mir) => {
    if (!s) return;
    if (hk && !rig.ab && rig.hook === 1 && (mir > 0 || rig.hgun || !rig.gun.some((g) => g.visible))) {
      if (mir > 0) rig.dk = 1;
      stowScale(rig, s, 1);
      hangBlade(rig, s, h, mir > 0);
      return;
    }
    if (mir > 0) heavyPre(rig, s);
    if (mir > 0 && rig.tossV !== undefined) {
      // thrown up off her back
      rig.hand(h, t2, 0.85);
      tossFly(rig, s, rig.tossV, t2, qa.setFromUnitVectors(Y_, bl));
      rig.tossV = undefined;
      rig.dk = 1;
      return;
    }
    const D = rig.ab ? (out ? 1 : 0) : hk && mir < 0 ? 0 : rig.dk;
    stowScale(rig, s, rig.ab ? 1 : sst(D));
    if (D >= 1) {
      rig.hand(h, s.position, 0.85);
      s.quaternion.setFromUnitVectors(Y_, block ? t1.set(0.75 * mir, 0.62, 0.25).normalize() : bl);
      s.qh = (s.qh || new T3.Quaternion()).copy(s.quaternion);
    } else if (rig.ab) {
      const a = mir > 0 ? B.laR : B.laL;
      rig.hand(a, s.position, 0.75);
      s.quaternion.setFromUnitVectors(Y_, t1.copy(rig.rd[a]).applyQuaternion(rig.c[a]).negate());
      s.scale.y *= 0.36; // drawn in, no longer than her forearm: the long one went through her chest and her neck
    } else {
      rig.hand(h, t2, 0.85);
      if (out) qa.setFromUnitVectors(Y_, bl);
      else if (s.qh) qa.copy(s.qh);
      else qa.copy(rig.c[B.chest]);
      stowMix(rig, s, mir, D, t2, qa);
    }
    if (mir > 0) heavyWep(rig, s, h);
  };
  put(rig.sw, 0, B.haR, rig.blade, 1);
  put(rig.sw2, 0, B.haL, rig.blade2, -1);
  if (rig.sw) scabTick(rig);
  flailTick(rig);
  rackBelt(rig);
  if (rig.glH) girlHold(rig);
  else if (!sl) rig.glam = null;
  if (rig.gx) gunDir(rig);
  if (rig.hn) {
    const po = rig.gk && GUNS[rig.gk].pose;
    rig.lh2 = !relax && (po === "rifle" || po === "pistol");
    handsTick(rig, sl || block);
  }
  // a hard landing presses her body flat for a moment: what she holds goes down with it, or it floats over her hands
  const sq = rig.mesh.scale;
  if (Math.abs(sq.y - 1) > 0.004) for (const m of [...rig.gun, rig.sw, rig.sw2, rig.scb, ...(rig.hn || []).map((h) => h.m), ...(rig.flx ? rig.flx.G : [])]) if (m) m.position.multiply(sq);
}
// air tearing off the hands and heels when she is really moving
const WB = [B.haL, B.haR, B.ftL, B.ftR];
function wind(r, k) {
  const w = r.wd || (r.wd = [[], [], [], []]);
  if (k <= 0.02 && !w[0].length) return;
  r.root.updateMatrix();
  WB.forEach((b, i) => {
    const h = w[i];
    if (k > 0.02) {
      const v = V3();
      r.hand(b, v, 0.8);
      h.push({ p: v.applyMatrix4(r.root.matrix), k });
    } else h.shift();
    if (h.length > 11 || (h.length && h.length > 1 && h[0].p.distanceToSquared(h[1].p) > 9)) h.shift();
    for (let j = 1; j < h.length; j++) {
      const u = j / h.length,
        s = u * (1 - u * 0.35) * h[j].k * (i > 1 ? 0.5 : 0.8);
      beam(QA, h[j - 1].p, h[j].p, 0.011 * u, s * 0.85, s * 0.8, s, 0.013 * u);
    }
  });
}
function trail(rig, on, c) {
  const f = (h, s, bl, hb) => {
    if (!s && !rig.fist) return;
    if (on) {
      rig.root.updateMatrix();
      let a, b;
      if (s) {
        a = s.position.clone().addScaledVector(bl, 0.2 + rig.bl * 0.5); // only the far half of the blade draws in the air
        b = s.position.clone().addScaledVector(bl, 0.2 + rig.bl);
      } else {
        a = rig.hand(hb, V3(), 1.0);
        b = a.clone();
        a.y -= 0.07;
        b.y += 0.09;
      }
      h.unshift([a.applyMatrix4(rig.root.matrix), b.applyMatrix4(rig.root.matrix), G.time]);
    }
    while (h.length && G.time - h[h.length - 1][2] > 0.12) h.pop();
    for (let i = 0; i < h.length - 1; i++) {
      const k = Math.max(0, 1 - (G.time - h[i][2]) / 0.12) * (rig === RG && fpv() ? 0.4 : 1);
      QA.add(h[i][0], h[i][1], h[i + 1][1], h[i + 1][0], c[0] * k * 0.42, c[1] * k * 0.42, c[2] * k * 0.42);
      if (rig !== RG || !fpv()) beam(QO, h[i][1], h[i + 1][1], 0.018, 0.01, 0, 0.01);
    }
  };
  f(rig.hist, rig.sw, rig.blade, B.haR);
  if (rig.sw2 || rig.fist) f(rig.hist2, rig.sw2, rig.blade2, B.haL);
}
// ---------------------------------------------------------------- what the devil took and gave
const GIFTS = {
  eye: { g: "Headshots", l: "Left eye", m: "eyefire" },
  hand: { g: "Blade power", l: "Reload speed", m: "claw" },
  shadow: { g: "Extra dash", l: "Armor", m: "hat" },
  heart: { g: "Kills heal", l: "Max health", m: "heart" },
  wings: { g: "Glide", l: "Toughness", m: "wing_b" },
  horns: { g: "Dash hits", l: "They speed up", m: "h_horns" },
  tongue: { g: "Easy parry", l: "Your voice", m: "h_sil" },
  skin: { g: "Double style", l: "Pills", m: "skullshot" },
};
const has = (k) => P.gifts.includes(k),
  // two dashes and a double jump
  dashMax = () => (has("shadow") ? 2 : 1),
  djMax = () => (has("wings") ? 2 : 1),
  hpMax = () => (has("heart") ? 70 : 100);
function dress() {
  const r = RG;
  for (const m of r.deck || []) {
    r.root.remove(m);
  }
  r.deck = [];
  r.hid.fill(0);
  const add = (k, b, o, f) => {
    const m = prop(k);
    m.b = b;
    m.o = V3(...o);
    m.f = f;
    r.root.add(m);
    r.deck.push(m);
    return m;
  };
  if (has("eye")) add("eyefire", B.head, [0.035, 0.1, 0.105]).scale.setScalar(1.25);
  if (has("horns")) add("h_horns", B.head, [0, -0.02, 0]);
  if (has("tongue")) add("h_sil", B.head, [0, -0.02, 0.012]).scale.setScalar(0.9);
  if (has("heart")) add("heart", B.chest, [0.05, 0.1, 0.135]);
  if (has("hand")) {
    r.hid[B.haL] = 1;
    const c = add("claw", B.laL, [0, 0, 0], 1);
    c.scale.setScalar(1.05);
  }
  if (has("wings"))
    for (const s of [1, -1]) {
      const w = add("wing_b", B.chest, [s * 0.06, 0.12, -0.12], 2);
      w.sd = s;
      w.scale.set(s * 0.62, 0.62, 0.62);
    }
}
function deck(r, dt, fp) {
  for (const m of r.deck || []) {
    m.visible = !fp || m.f === 1;
    const q = r.c[m.b];
    if (m.f === 1) {
      r.hand(m.b, m.position, 1);
      qa.setFromUnitVectors(t1.set(0, -1, 0), t2.copy(r.rd[m.b]).applyQuaternion(q));
      m.quaternion.copy(qa);
      continue;
    }
    m.position.copy(m.o).applyQuaternion(q).add(r.p[m.b]);
    m.quaternion.copy(q);
    if (m.f === 2) {
      const open = P.ground ? 0 : 1;
      r.wo = lerp(r.wo || 0, open, 1 - Math.exp(-dt * 10));
      const fl = P.glide ? Math.sin(G.time * 5) * 8 : P.flapT > 0 ? Math.sin(P.flapT * 22) * 40 : 0;
      m.quaternion.multiply(qa.setFromAxisAngle(Y_, m.sd * (lerp(58, 8, r.wo) + fl) * D2R));
      const s = lerp(0.34, 0.78, r.wo);
      m.scale.set(m.sd * s, s, s);
    }
  }
}
// ---------------------------------------------------------------- player
const P = { pos: V3(0, 0, -24), rp: V3(), op: V3(), vel: V3(), r: 0.34, h: 1.7, yaw: 0, pit: 0, hp: 100, ap: 50, alive: true, gifts: [] };
let ME = kitOf(CLS[CI]),
  RG = null,
  state = "load";
let GN = GUNS.revolver;
function setGun(i) {
  P.gi = i;
  P.gk = P.guns[i];
  GN = GUNS[P.gk];
  arm(RG, P.gk, ME, P.brk > 0);
  P.rel = 0;
  P.zm = 0;
  P.swapT = 0.13;
  P.heat = 0;
  P.bq = 0;
}
// c is a kit from kitOf(). If the outfit isn't here yet she wears the first one until it is
function wear(i) {
  CI = clamp(i | 0, 0, CLS.length - 1);
  saveCls();
  wear.on = state === "menu";
  try { setGirl(kitOf(CLS[CI])); } finally { wear.on = false; }
}
function settle(r, k, gnd) {
  r.warm = 0;
  r.fOn = r.lOn = 0;
  const x = r.off.x,
    y = r.off.y,
    z = r.off.z;
  for (let i = 0; i < 17; i++) r.c[i].copy(r.q[i]);
  r.w.fill(0);
  r.ox = r.oxp = x;
  r.oy = r.oyp = y;
  r.dv = r.yo = r.yv = r.sq = r.sqv = 0;
  for (let i = 0; i < 60; i++) {
    r.off.set(x, y, z);
    r.solve(1 / 60, k, gnd);
  }
}
// a new body or new weapons, and no game step to pose them: she was changed behind the pause menu. Called before each picture
function poseNow() {
  if (!RG || !RG.raw) return;
  RG.raw = 0;
  if (state === "menu") menuPose(H);
  else if (state === "play" || state === "pause") animP(H, V3(), Math.hypot(P.vel.x, P.vel.z));
}
function setGirl(c) {
  ME = c;
  const id = skinId(c);
  // picking somebody in the menu: the one before stays until this outfit is here, instead of a second in the wrong one
  const hold = wear.on && RG && !A[id];
  if (!A[id])
    loadBody(id)
      .then(() => {
        if (ME === c && state !== "load") {
          const g = P.gi,
            am = P.am,
            bk = P.brk;
          setGirl(c);
          P.am = am;
          P.brk = bk;
          setGun(g);
        }
      })
      .catch((e) => { console.log("outfit", e.message); if (hold && ME === c && skinOf(c) !== id) setGirl(c); });
  if (hold) {
    P.guns = [...c.guns];
    P.brk = 0;
    setGun(0);
    P.am = P.guns.map((g) => GUNS[g].mag);
    return;
  }
  if (RG) {
    SC.remove(RG.root);
    RG.dispose();
  }
  RG = new Rig(skinOf(c));
  RG.warm = 1;
  RG.setTails(tlOf(c));
  SC.add(RG.root);
  P.guns = [...c.guns];
  P.brk = 0;
  setGun(0);
  P.am = P.guns.map((g) => GUNS[g].mag);
  dress();
}
function resetP() {
  Object.assign(P, {
    hp: hpMax(),
    ap: has("shadow") ? 0 : 50,
    alive: true,
    yaw: 0,
    byaw: 0,
    pit: -0.02,
    ground: true,
    ph: 0,
    dashT: 0,
    dashN: 1,
    dashCd: 0,
    dj: 1,
    air: 0,
    airT: 0,
    land: null,
    skid: 0,
    grab: null,
    grCd: 0,
    gLock: 0,
    onE: 0,
    emo: null,
    born: G.time,
    gb: 0,
    auto: 0,
    ast: 0,
    idle: 0,
    fid: null,
    fph: 0,
    afx: 0,
    wallT: 0,
    wallK: 0,
    climb: 0,
    run: 0,
    slide: 0,
    slBoost: 0,
    hang: 1,
    slash: null,
    combo: 0,
    slashEnd: -9,
    lastHit: -9,
    shotCd: 0,
    rel: 0,
    block: 0,
    blockT: -9,
    hurtT: -9,
    tr: null,
    ff: null,
    roll: 0,
    rage: 0,
    side: 0,
    inv: 0,
    deadT: 0,
    stepPh: 0,
    sig: 0,
    sigA: null,
    mute: 0,
    stunT: 0,
    zm: 0,
    glide: 0,
    flapT: 0,
    swapT: 0,
    chainT: 0,
    h: 1.78,
    camD: 3,
    cyaw: null,
    aimT: 0,
    rail: null,
    railCd: 0,
    upCd: 0,
    jb: 0,
    sprint: 0,
    brk: 0,
    heat: 0,
    bq: 0,
    kick: 0,
    lean: 0,
    fwd: 0,
  });
  P.am = P.guns.map((g) => GUNS[g].mag);
  P.vel.set(0, 0, 0);
  arm(RG, P.gk, ME, false);
  RG.mat.uniforms.uDis.value = 0;
  DU = null;
}
const I = {
  x: 0,
  y: 0,
  fire: 0,
  slash: 0,
  jump: 0,
  jumpH: 0,
  dash: 0,
  sprint: 0,
  block: 0,
  up: 0,
  slide: 0,
  rel: 0,
  sig: 0,
  swap: 0,
  fin: 0,
  zoom: 0,
  grab: 0,
  grabH: 0,
};
const aimDir = (o = V3()) => o.set(Math.sin(P.yaw) * Math.cos(P.pit), Math.sin(P.pit), Math.cos(P.yaw) * Math.cos(P.pit)),
  flat = () => V3(Math.sin(P.yaw), 0, Math.cos(P.yaw)),
  chest = () => V3(P.pos.x, P.pos.y + (P.h < 1 ? 0.36 : P.h < 1.4 ? 0.68 : 1.2), P.pos.z);
const wish = () => {
  const s = Math.sin(P.yaw),
    c = Math.cos(P.yaw),
    l = Math.hypot(I.x, I.y),
    k = l > 1 ? 1 / l : 1;
  return V3((s * I.y - c * I.x) * k, 0, (c * I.y + s * I.x) * k);
};
const facing = (p) => {
    t1.subVectors(p, P.pos).setY(0).normalize();
    return t1.dot(t2.set(Math.sin(P.yaw), 0, Math.cos(P.yaw)));
  },
  wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const squash = (v) => {
  RG.sqv += v;
};
// a trick: front, back, aerial, corkscrew, spin. In first person the picture's edges carry the motion
const pickT = (a) => {
  let n = pick(a);
  if (n === P.lt) n = pick(a);
  return (P.lt = n);
};
function trick(n, d) {
  let mx = 0,
    mz = 1;
  const c = Math.cos(P.byaw),
    s = Math.sin(P.byaw),
    lx = P.vel.x * c - P.vel.z * s,
    lz = P.vel.x * s + P.vel.z * c,
    l = Math.hypot(lx, lz);
  if (l > 1) {
    mx = lx / l;
    mz = lz / l;
  }
  if (n === undefined)
    n = Math.abs(mx) > 0.6 ? pickT([2, 3, 4, 6]) : mz < -0.3 ? pickT([1, 8]) : P.vel.y > 9 ? pickT([0, 1, 3, 5, 7, 8, 2, 6]) : pickT([0, 2, 4, 6, 9, 3]);
  // twice round needs time, and so does anything at all: close to the floor she only tucks
  const room = P.pos.y - floorY(P.pos),
    left = (P.vel.y + Math.sqrt(P.vel.y * P.vel.y + 56 * Math.max(0, room))) / 28;
  if ((n === 7 || n === 4) && left < 0.85) n = pickT(Math.abs(mx) > 0.6 ? [2, 3, 6] : [0, 8, 5]);
  // not enough air for a whole one: knees up or a kick, never half a somersault
  if (left < 0.52) n = pickT([10, 11]);
  d = (d || 0.56) * (TD[n] / 0.6);
  // with the gun up she keeps it on them: a hop and another shape, no somersault
  P.tr = P.aimT > 0 || left < 0.3 ? null : { n, t: 0, d, mx, mz, u: 0, s: 0, a: 0 };
  const bk = n === 1 || n === 8;
  P.ff = { t: 0, d: d * 0.9, k: bk ? -1 : n > 9 || /[2346]/.test(n) ? 0 : 1, s: n < 10 && /[2346]/.test(n) ? Math.sign(mx || rnd(-1, 1)) : 0 };
  AU.play("whoosh", 0.45, rnd(0.9, 1.15));
}
function hurtP(d, from, o = {}) {
  if (!P.alive || P.inv > 0 || state !== "play" || DU) return false;
  if (from && P.block && !o.heavy && facing(from) > 0.1) {
    AU.play("clang", 0.6);
    sparks(chest(), 8);
    P.vel.x -= t1.x * 4;
    P.vel.z -= t1.z * 4;
    P.ap = Math.max(0, P.ap - d * 0.35);
    return false;
  }
  d *= (o.raw ? 1 : [0.6, 1, 1.4][opt.diff]) * (has("wings") ? 1.25 : 1);
  P.hurtT = G.time;
  const a = Math.min(P.ap, d * 0.6);
  P.ap -= a;
  P.hp -= d - a;
  FXV.hurt = Math.min(0.75, FXV.hurt + d / 30);
  FXV.shake += 0.08 + d * 0.004;
  FXV.gl = 0.18;
  AU.play("hurt", 0.7);
  ST.pts *= 0.85;
  if (from) {
    t1.subVectors(P.pos, from).setY(0).normalize();
    {
      const c = Math.cos(P.byaw),
        s = Math.sin(P.byaw);
      RG.jolt(t1.x * c - t1.z * s, 0, t1.x * s + t1.z * c, Math.min(9, 2 + d * 0.16));
      RG.struck(t1.x * c - t1.z * s, t1.x * s + t1.z * c, clamp(0.4 + d / 45, 0.45, 1.2));
    }
    if (!P.rail) P.vel.addScaledVector(t1, o.push ?? 3);
    if (o.up) {
      P.vel.y = o.up;
      P.ground = false;
      P.air = 1;
      P.rail = null;
    }
    HD.hitDir = Math.atan2(from.x - P.pos.x, from.z - P.pos.z);
    HD.hitT = 0.6;
  }
  try {
    TOUCH && navigator.vibrate?.(30);
  } catch {}
  if (P.hp <= 0) {
    P.hp = 0;
    P.alive = false;
    P.drunk = 0;
    P.deadT = 0;
    P.zm = 0;
    P.rail = null;
    P.tr = null;
    P.slash = null;
    if (RD.mode === "brawl") RD.score(o.src, null);
    else if (COOP() && WV.mates().length) HD.banner("Down", "none");
    FXV.slow = 0.25;
    FXV.slowT = 1.2;
    AU.play("gore", 1);
    if (RD.mode !== "brawl") AU.play("laugh", 0.6);
    P.dp = P.pos.clone();
    P.dd = from ? V3().subVectors(P.pos, from).setY(0).normalize() : V3();
    P.boom = 1;
    const m = RD.mode;
    // paused while she lay there: what comes after her death waits for him to resume, it is never dropped
    const died = (P.died = (P.died || 0) + 1),
      after = () => {
        if (RD.mode !== m || m === "coop" || P.alive || P.died !== died) return;
        if (m === "brawl") return REPLAY.start(o.src);
        if (state === "pause") return void setTimeout(after, 250);
        if (state === "play") m === "train" ? TRAIN.back() : endGame(false);
      };
    setTimeout(after, m === "brawl" ? REPLAY.AFTER * 1000 : 2000);
  }
  return true;
}
// behind a border wall or inside something solid, and nothing she does gets her out: back to where she last stood in the open
const SAFE = { t: 0, bad: 0, map: "", p: V3() };
function rescue(dt) {
  const p = P.pos, B = W.b;
  if (SAFE.map !== W.map) (SAFE.map = W.map), (SAFE.bad = 0), SAFE.p.set(W.M.spawn[0], 3, W.M.spawn[1]);
  if (!P.alive || P.rail || P.grab || DU || !B) return void (SAFE.bad = 0);
  const inn = (r) => near(p.x, p.z).some((b) => p.x > b.x0 - r && p.x < b.x1 + r && p.z > b.z0 - r && p.z < b.z1 + r && p.y + 1.2 > b.y0 && p.y + 0.5 < b.y1) || W.ramps.some((c) => inR(c, p.x, p.z) && p.y >= rampB(c, p.x, p.z) - 0.3 && rampY(c, p.x, p.z) - p.y > 0.65),
    out = !(p.x > B[0] && p.x < B[1] && p.z > B[2] && p.z < B[3]);
  // a slot: walls on both sides of her, too narrow to be a place
  const shut = () => [[1, 0], [0, 1]].every(([x, z]) => [1, -1].every((g) => ray(chest(), V3(x * g, 0, z * g), 0.9).hit));
  // inside a staircase or a slope: up onto it, long before anybody is sent back
  const st = out ? null : W.ramps.find((c) => inR(c, p.x, p.z) && p.y >= rampB(c, p.x, p.z) - 0.3 && rampY(c, p.x, p.z) - p.y > 0.65 && rampY(c, p.x, p.z) - p.y < 3.8);
  if (st && SAFE.bad > 0.1) {
    const y = rampY(st, p.x, p.z);
    if (!near(p.x, p.z).some((b) => p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1 && y + 1.6 > b.y0 && y + 0.5 < b.y1)) {
      p.y = y + 0.02;
      if (P.vel.y < 0) P.vel.y = 0;
      SAFE.bad = 0;
      return;
    }
  }
  if (out || inn(-0.05) || shut()) {
    if ((SAFE.bad += dt) > 0.6) {
      SAFE.bad = 0;
      p.copy(SAFE.p);
      P.op.copy(p);
      P.vel.set(0, 0, 0);
    }
  } else {
    SAFE.bad = 0;
    if (P.ground && (SAFE.t -= dt) < 0) (SAFE.t = 0.3), SAFE.p.copy(p);
  }
}
// ---------------------------------------------------------------- jumping, dashing, rails
function doJump() {
  if (P.stunT > 0) return false;
  const w = wish();
  if (P.rail) {
    const q = P.rail,
      t = railT(q.r, q.s, V3()).multiplyScalar(q.dir);
    const sw = (q.u > 0.5 || P.hk) && (I.grabH || G.time - (P.flipT || -9) < 0.6);
    P.vel.copy(t.multiplyScalar(q.v * (sw ? 1.3 : 1) + (q.r.cv || 0) * q.dir)).addScaledVector(w, 4);
    P.vel.y = sw ? (RG.swk === "gscythe" && hangM() === 4 ? 18.5 : 16.5) : q.u > 0.5 ? 8 : 11;
    if (sw) {
      FXV.ab = 1.4;
      ring(chest(), 2, [1, 0.2, 0.25], 0.3, 0);
      AU.play("whoosh", 0.8, 0.8);
      style("Swing launch", 45);
    }
    P.pos.y += q.u ? 0.1 : 0.15;
    P.rail = null;
    P.ast = pick([0, 1, 2, 3]);
    P.railCd = 0.38;
    P.air = 1;
    P.jb = 0;
    trick(q.u > 0.5 ? pick([0, 5]) : undefined);
    AU.play("jump", 0.6, 1.1);
    style("Rail jump", 18);
    return true;
  }
  if (P.ground || (P.air < 0.11 && P.vel.y <= 0)) {
    const sp = Math.hypot(P.vel.x, P.vel.z);
    P.vel.y = 10.2;
    P.ground = false;
    P.air = 1;
    P.land = null;
    P.ast = pick([0, 1, 2, 3]);
    squash(4.2);
    if (P.slide > 0 && sp < 19) {
      P.vel.x *= 1.1;
      P.vel.z *= 1.1;
      trick(pickT([0, 3, 2, 5]));
      style("Slide jump", 10, 1);
    } else if (sp > 11.5) trick(pickT([0, 4, 2, 6, 3, 9]), 0.58);
    AU.play("jump", 0.4);
    return true;
  }
  if (P.wallK > 0 && P.wn) {
    const n = P.wn,
      t = t1.set(P.vel.x, 0, P.vel.z),
      dn = t.x * n.x + t.z * n.z;
    t.x -= n.x * dn;
    t.z -= n.z * dn;
    t.multiplyScalar(1.05);
    P.vel.set(t.x + n.x * 8.6, 10, t.z + n.z * 8.6);
    P.wallK = P.wallT = P.climb = 0;
    P.dashN = dashMax();
    P.dj = djMax();
    P.hang = Math.max(P.hang, 0.7);
    P.ast = pick([0, 1, 2, 3]);
    trick(pickT([1, 3, 2, 8, 4]));
    AU.play("jump", 0.6, 1.15);
    style("Wall kick", 22);
    return true;
  }
  if (P.dj > 0) {
    P.dj--;
    P.jj = 1;
    P.vel.y = has("wings") ? 10.6 : 9.8;
    P.ast = (P.ast + 1 + ((Math.random() * 3) | 0)) & 3;
    P.lead = -(P.lead || 1);
    if (!P.tr) RG.bump(-3.5);
    if (!has("wings")) trick();
    P.flapT = 0.4;
    squash(3);
    AU.play(has("wings") ? "flap" : "jump", 0.6, 1.2);
    if (w.lengthSq() > 0.1) {
      const s = Math.max(8.5, Math.hypot(P.vel.x, P.vel.z));
      P.vel.x = w.x * s;
      P.vel.z = w.z * s;
    }
    return true;
  }
  return false;
}
// a full turn in the air lifts her, once until she touches something again. Either way round, and fast enough to mean it
function spinTurn(dt) {
  const p = P,
    d = wrapA(p.yaw - (p.spY ?? p.yaw));
  p.spY = p.yaw;
  if (p.ground || p.rail || p.grab || p.wallT > 0 || p.airT < 0.03) return void ((p.spA = 0), (p.spun = 0), (p.spT = 0));
  if (p.spun || p.dj <= 0 || p.sigA || p.stunT > 0 || p.dashT > 0 || p.gp > 0) return void (p.spA = 0);
  if (d * p.spA < 0 && Math.abs(d) > 0.01) (p.spA = 0), (p.spT = 0);
  p.spA = (p.spA || 0) + d;
  p.spT = (p.spT || 0) + dt;
  // slower than a turn in about a second is only looking around
  if (p.spT > 0.12 && Math.abs(p.spA) / p.spT < 5.6) (p.spA = d), (p.spT = dt);
  if (Math.abs(p.spA) < 6.0) return;
  p.spun = 1;
  p.dj--;
  p.spA = 0;
  p.vel.y = Math.max(p.vel.y, 0) * 0.25 + 10.4;
  p.airT = Math.min(p.airT, 1);
  p.hang = Math.max(p.hang, 0.5);
  if (p.aimT <= 0 && !p.slash) trick(pickT([2, 3, 6]));
  squash(4.5);
  FXV.ab = 1;
  const c = chest();
  ring(c, 1.9, [1, 0.12, 0.16], 0.28, 0);
  ring(p.pos, 1.4, [1, 0.5, 0.3], 0.22);
  AU.play("whoosh", 0.75, 1.25);
  AU.play("jump", 0.5, 1.35);
  style("360", 30);
}
function doDash() {
  // on a rail the same key is a shove along it
  if (P.rail) return railBoost();
  if (P.dashCd > 0 || P.dashN <= 0 || P.stunT > 0) return;
  let w = wish();
  if (w.lengthSq() < 0.05) w = flat();
  w.normalize();
  P.dashD = w;
  P.dashT = 0.17;
  P.dashCd = 0.24;
  P.dashN--;
  P.inv = Math.max(P.inv, 0.16);
  P.dset = new Set();
  P.vel.set(w.x * 26, P.airT > 7 ? Math.min(0, P.vel.y) : Math.max(P.vel.y * 0.2, P.ground ? 0 : 1.6), w.z * 26);
  if (P.slash && P.slash.hit) P.slash = null;
  P.tr = null;
  AU.play("dash", 0.6);
  FXV.ab = 1.2;
  ink(P.pos.clone().setY(P.pos.y + 0.8), 5, 2);
  style("Dash", 4, 1);
  P.fwd = 0.16;
  const c0 = chest();
  flash(c0, [1.8, 1.7, 1.9], 7, 0.1);
  if (!P.ground) {
    ring(c0, 1.5, [0.9, 0.85, 1], 0.22, 0);
    P.ds = 1;
  } else P.ds = 0;
}
const railT = (r, s, o) => {
    let i = 0;
    while (i < r.L.length - 2 && s > r.L[i + 1]) i++;
    return o.subVectors(r.p[i + 1], r.p[i]).normalize();
  },
  railP = (r, s, o) => {
    s = clamp(s, 0, r.len);
    let i = 0;
    while (i < r.L.length - 2 && s > r.L[i + 1]) i++;
    return o.lerpVectors(r.p[i], r.p[i + 1], (s - r.L[i]) / (r.L[i + 1] - r.L[i]));
  };
// anything thin and long is a rail. Fall near it and your feet find it
// go: true while she runs along it, so F near a ledge only grinds when that is where she is headed
function findRail(go) {
  let b = null,
    bd = 1.05;
  for (const r of W.rails) {
    const hy = P.pos.y + (r.wy && r.uo ? HG : 0); // the chain under the dragon: her hands reach it, not her feet
    if (P.pos.x < r.b[0] || P.pos.x > r.b[1] || P.pos.z < r.b[2] || P.pos.z > r.b[3] || hy < r.b[4] || hy > r.b[5]) continue;
    if (r.wy && !r.wy.side(r, chest())) continue;
    for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i],
        c = r.p[i + 1],
        l = r.L[i + 1] - r.L[i],
        ux = (c.x - a.x) / l,
        uy = (c.y - a.y) / l,
        uz = (c.z - a.z) / l,
        k = clamp((P.pos.x - a.x) * ux + (hy - a.y) * uy + (P.pos.z - a.z) * uz, 0, l),
        dy = hy - (a.y + uy * k),
        d = Math.hypot(P.pos.x - (a.x + ux * k), dy * (dy < 0 ? 1.15 : 0.85), P.pos.z - (a.z + uz * k));
      if (go && r.edge && Math.abs(P.vel.x * ux + P.vel.z * uz) < Math.max(4, Math.hypot(P.vel.x, P.vel.z) * 0.7)) continue;
      if (d < bd) {
        bd = d;
        b = { r, s: r.L[i] + k, t: V3(ux, uy, uz) };
      }
    }
  }
  return b;
}
// how she hangs: by her hands, by two hooks, from a bar, or by her heels
const hangM = () => hangHow(RG, ME.two, P.brk > 0 ? 0 : RG.bl, P.rail && P.rail.ft);
const hookL = () => {
  const m = hangM();
  if (P.brk > 0 || (m !== 1 && m !== 4)) return 0;
  if (m === 1) return Math.min(0.95, RG.bl * 0.8);
  // close to the ground she takes the handle further up
  const q = P.rail;
  let l = clawL(RG) * BIG;
  if (q) for (const o of [0, 3]) {
    railP(q.r, clamp(q.s + q.dir * o, 0, q.r.len), hv);
    let f = 0;
    for (const c of near(hv.x, hv.z)) if (!c.edge && c.y1 < hv.y - 0.4 && c.y1 > f && hv.x > c.x0 - 0.3 && hv.x < c.x1 + 0.3 && hv.z > c.z0 - 0.3 && hv.z < c.z1 + 0.3) f = c.y1;
    l = Math.min(l, hv.y - f - HG - 0.12);
  }
  return Math.max(l, 0.24);
};
function hookOn(q, t4) {
  const D = HG + hookL();
  q.ph = 70;
  q.pw = 0;
  q.hk = 1;
  flash(t4, [3, 1.9, 0.6], 10, 0.22);
  ring(t4, 1.1, [1, 0.7, 0.3], 0.18, 0);
  sparks(t4, 16);
  AU.play("clang", 0.45, 1.25);
  FXV.shake += 0.05;
  return D;
}
// only hang where there is air under the wire
const hv = V3();
function canHang(r, s, dir) {
  if (r.nh) return false; // a back to stand on: under it is the rest of the animal
  if (r.uo) return true;
  for (const o of [0, 2.2, 4.5]) {
    const u = clamp(s + dir * o, 0, r.len);
    railP(r, u, hv);
    for (const c of near(hv.x, hv.z))
      if (!c.edge && hv.x > c.x0 - 0.28 && hv.x < c.x1 + 0.28 && hv.z > c.z0 - 0.28 && hv.z < c.z1 + 0.28 && c.y1 > hv.y - 2.3 && c.y0 < hv.y - 0.35)
        return false;
    if (hv.y < 2.35) return false;
  }
  return true;
}
// ---------------------------------------------------------------- grab: throw the blade at the nearest rail, wire, chain or wall and let it pull you in
const gv = V3(),
  gw = V3();
function railNear(r, o) {
  let bd = 1e9,
    bs = 0;
  for (let i = 0; i < r.p.length - 1; i++) {
    const a = r.p[i],
      c = r.p[i + 1],
      l = r.L[i + 1] - r.L[i],
      ux = (c.x - a.x) / l,
      uy = (c.y - a.y) / l,
      uz = (c.z - a.z) / l,
      k = clamp((o.x - a.x) * ux + (o.y - a.y) * uy + (o.z - a.z) * uz, 0, l),
      d = (o.x - a.x - ux * k) ** 2 + (o.y - a.y - uy * k) ** 2 + (o.z - a.z - uz * k) ** 2;
    if (d < bd) {
      bd = d;
      bs = r.L[i] + k;
    }
  }
  return [Math.sqrt(bd), bs];
}
// F takes the nearest thing in front of her. Close by she may look well past it, further off she has to face it
const HR0 = 14, // how far the hook reaches
  HR1 = 8.5, // and with the dash used up
  hookCone = (l) => lerp(0.75, 0.4, clamp((l - 3) / 9, 0, 1)); // how far off the crosshair a thing may be
// pillars, posts and trunks: nothing to climb, nothing to run along
// the round towers of the garden and the keep count as well
const slim = (b) => b.rd || (b.x1 !== undefined && W.rnd && W.rnd.some((c) => Math.abs((b.x0 + b.x1) / 2 - c[0]) < 0.2 && Math.abs((b.z0 + b.z1) / 2 - c[1]) < 0.2 && b.x1 - b.x0 < c[2] * 2.3 && b.x1 - b.x0 > c[2] * 1.2)) || (b.x1 !== undefined && Math.max(b.x1 - b.x0, b.z1 - b.z0) < 1.35);
const _gc = [];
function findGrab() {
  const p = P,
    HR = p.dashN > 0 ? HR0 : HR1,
    f = aimDir(V3()),
    me = chest(),
    v = wish(),
    C = _gc;
  if (v.lengthSq() < 0.05) v.copy(f).setY(0).normalize();
  C.length = 0;
  // what the crosshair is on comes first, how far away it is only breaks ties. Seen from the camera, where the crosshair is
  const put = (x, y, z, far, q) => {
    gv.set(x - me.x, y - me.y, z - me.z);
    const l = gv.length();
    if (l > HR || l < 0.9) return;
    gw.set(x - CAM.position.x, y - CAM.position.y, z - CAM.position.z);
    const an = Math.acos(clamp(gw.dot(f) / gw.length(), -1, 1));
    if (an < hookCone(l)) C.push({ s: an * 16 + l * 0.15 + far * 0.4, x, y, z, q });
  };
  for (const r of W.rails) {
    if ((r === p.gr0 && G.time - p.grT < 0.35) || (p.rail && r === p.rail.r) || me.x < r.b[0] - HR || me.x > r.b[1] + HR || me.z < r.b[2] - HR || me.z > r.b[3] + HR) continue;
    if (r.wy && !r.wy.side(r, me)) continue;
    const n0 = C.length;
    for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], c = r.p[i + 1], l = r.L[i + 1] - r.L[i], n = Math.min(40, Math.ceil(l / 0.6));
      for (let k = i ? 1 : 0; k <= n; k++) {
        const u = k / n;
        put(lerp(a.x, c.x, u), lerp(a.y, c.y, u), lerp(a.z, c.z, u), r.edge ? 1.5 : 0, { r, s: r.L[i] + l * u });
      }
    }
    // only the three best spots of each rail: the nearest may be behind a wall
    if (C.length > n0 + 3) C.splice(n0, C.length - n0, ...C.slice(n0).sort((a, b) => a.s - b.s).filter((_, i) => i === 0 || i === 3 || i === 7));
  }
  for (const c of W.chains) if (c.cd <= 0) put(c.x, c.y, c.z, -0.5, { c });
  const hw = Math.min(9, HR * 0.7),
    h = ray(me, f, hw),
    H = h.hit;
  if (h.t < hw && h.t > 1 && H && H.ax !== 1 && H.b && !H.b.edge && !slim(H.b) && H.b.y1 - p.pos.y > 2.6)
    C.push({ s: h.t * 0.15 + 2.5, x: me.x + f.x * (h.t - 0.45), y: me.y + f.y * (h.t - 0.45), z: me.z + f.z * (h.t - 0.45), q: { b: H.b, n: V3(H.ax === 0 ? -Math.sign(f.x) : 0, 0, H.ax === 2 ? -Math.sign(f.z) : 0) } });
  C.sort((a, b) => a.s - b.s);
  for (const c of C) {
    const to = V3(c.x, c.y, c.z);
    if (!los(me, gw.copy(to).addScaledVector(gv.subVectors(to, me).normalize(), -0.35).clone())) continue;
    const l = me.distanceTo(to), q = c.q;
    if (q.c) return { k: "chain", c: q.c, at: to, l };
    if (q.n) return { k: "wall", n: q.n, b: q.b, at: to, l };
    const T = railT(q.r, q.s, V3()),
      w = T.x * v.x + T.z * v.z,
      vv = p.vel.x * T.x + p.vel.z * T.z,
      dir = Math.abs(w) > 0.12 ? Math.sign(w) : Math.abs(vv) > 2 ? Math.sign(vv) : 1,
      s = clamp(q.s, 0.2, q.r.len - 0.2);
    railP(q.r, s, to);
    return { k: "rail", r: q.r, s, dir, u: q.r.uo || to.y > p.pos.y + 1.5 && canHang(q.r, s, dir) ? 1 : 0, at: to, l };
  }
  return null;
}
function doGrab() {
  const p = P;
  if (p.grab || p.grCd > 0 || p.gLock > 0 || G.time < (p.born || 0) + 0.5 || p.stunT > 0 || p.sigA || !p.alive) return false;
  const g = findGrab();
  if (!g) return false;
  p.rail = null;
  p.slide = 0;
  p.roll = 0;
  p.dashT = 0;
  p.fwd = 0;
  p.tr = null;
  p.slash = null;
  p.ff = null;
  p.wallT = 0;
  p.grab = { ...g, t: 0, d: clamp(g.l / 36, 0.14, 0.5), a: p.pos.clone(), v0: p.vel.clone() };
  p.ground = false;
  p.air = 0.5;
  p.grCd = 0.3;
  p.gLock = 0.5;
  squash(5);
  AU.play("chain", 0.7, 1.5);
  AU.play("whoosh", 0.4, 1.3);
  flash(g.at, [2.6, 1.5, 0.5], 7, 0.12);
  sparks(g.at, 10);
  style("Grab", 10, 0.6);
  return true;
}
function grabTick(dt) {
  const p = P,
    g = p.grab;
  g.t += dt;
  const u = clamp(g.t / g.d, 0, 1),
    e = u * u * (3 - 2 * u) * 0.45 + u * 0.55 * u + u * 0.0,
    to = gw.copy(g.at);
  if (g.k === "rail") {
    const D = g.u ? HG + hookL() : 0;
    railP(g.r, g.s, to);
    g.at.copy(to);
    to.y -= D;
  } else to.y -= g.k === "chain" ? 1.2 : 0.95;
  // keeps the speed she came in with, bends into the pull
  const c = clamp(g.t, 0, g.d),
    bx = g.a.x + g.v0.x * c * (1 - u),
    by = g.a.y + g.v0.y * c * (1 - u) + Math.sin(u * Math.PI) * 0.35,
    bz = g.a.z + g.v0.z * c * (1 - u),
    ox = p.pos.x,
    oy = p.pos.y,
    oz = p.pos.z;
  p.pos.set(lerp(bx, to.x, e), lerp(by, to.y, e), lerp(bz, to.z, e));
  p.vel.set((p.pos.x - ox) / dt, (p.pos.y - oy) / dt, (p.pos.z - oz) / dt);
  const vl = p.vel.length();
  if (vl > 30) p.vel.multiplyScalar(30 / vl);
  p.ground = false;
  p.airT = Math.min(p.airT, 2);
  RG.root.updateMatrix();
  const h = V3();
  RG.hand(B.haR, h, 0.85);
  h.applyMatrix4(RG.root.matrix);
  beam(QO, h, g.at, 0.03, 0.05, 0.02, 0.03);
  beam(QA, h, g.at, 0.016, 1.3, 0.1, 0.14);
  if (u >= 1 || !p.alive || p.stunT > 0) {
    p.grab = null;
    p.grCd = 0.25;
    p.dashN = dashMax();
    p.dj = djMax();
    p.hang = 1;
    p.climb = p.run = 0;
    if (!p.alive || p.stunT > 0) return;
    FXV.shake += 0.05;
    if (g.k === "rail") {
      const T = railT(g.r, g.s, V3());
      p.rail = { r: g.r, s: g.s, dir: g.dir, v: clamp(Math.hypot(g.v0.x, g.v0.z) + 4, 14.5, 20), t: 0.2, u: g.u, b: 0, ph: -14, pw: 0, nx: rnd(1.1, 2.2) };
      p.hk = g.u;
      railP(g.r, g.s, t4);
      if (g.u) hookOn(p.rail, t4);
      else {
        squash(-6);
        flash(t4, [2.6, 1.6, 0.5], 8, 0.15);
        sparks(t4, 16);
        AU.play("land", 0.4, 1.3);
      }
      p.vel.copy(T).multiplyScalar(g.dir * p.rail.v);
    } else if (g.k === "wall") {
      p.wn = { x: g.n.x, z: g.n.z, top: g.b.y1, b: g.b };
      p.wallK = 0.2;
      const w = wish(),
        tx = -g.n.z,
        tz = g.n.x,
        s = (w.lengthSq() > 0.05 ? w.x * tx + w.z * tz : g.v0.x * tx + g.v0.z * tz) >= 0 ? 1 : -1;
      p.vel.set(tx * s * 13 - g.n.x * 2, 3.4, tz * s * 13 - g.n.z * 2);
      p.auto = 0.45;
      p.ax = tx * s - g.n.x * 0.25;
      p.az = tz * s - g.n.z * 0.25;
      AU.play("land", 0.4, 1.2);
      squash(-4);
    } else (p.vel.set(g.v0.x, 2, g.v0.z), (p.chQ = 0.3));
  }
}
// a small red hook where F would take you
let gHint = null,
  gHT = 0;
function grabHint(dt) {
  if (state !== "play" || !P.alive || DU || P.grab || P.gLock > 0 || REPLAY.on || opt.hint === 0) {
    gHint = null;
    return;
  }
  if ((gHT -= dt) < 0) {
    gHT = 0.1;
    gHint = findGrab();
    if (gHint && P.rail && gHint.r === P.rail.r) gHint = null;
  }
  if (!gHint) return;
  const a = gHint.at,
    d = a.distanceTo(CAM.position),
    s = 0.011 * d * (1 + 0.12 * Math.sin(G.time * 9)),
    X = CR,
    Y = CU;
  for (let i = 0; i < 4; i++) {
    const q = (i * Math.PI) / 2 + Math.PI / 4,
      c = Math.cos(q),
      n = Math.sin(q),
      c2 = Math.cos(q + 1.571),
      n2 = Math.sin(q + 1.571);
    const A_ = a
        .clone()
        .addScaledVector(X, c * s)
        .addScaledVector(Y, n * s),
      B_ = a
        .clone()
        .addScaledVector(X, c2 * s)
        .addScaledVector(Y, n2 * s);
    beam(QA, A_, B_, 0.0016 * d, 1.5, 0.12, 0.16);
  }
}
// on a rail the same key flips her over it or under it
const REV_T = 0.42;
function railBoost() {
  const q = P.rail;
  if (!q || P.dashCd > 0 || P.stunT > 0) return;
  P.dashCd = 0.5;
  q.boost = 1.1;
  q.v = Math.min(30, q.v + 9);
  P.rbT = G.time; // the camera blurs for a second (input.js)
  AU.play("dash", 0.7, 1.15);
  FXV.shake += 0.05;
}
function railFlip() {
  const q = P.rail;
  if (!q || q.fl || q.ar) return;
  // looking back the way she came: turn round instead of going over or under
  const T = railT(q.r, q.s, V3()).multiplyScalar(q.dir),
    f = flat(),
    l = Math.hypot(T.x, T.z);
  if (l > 0.2 && (T.x * f.x + T.z * f.z) / l < -0.35) {
    if (q.rev && G.time - q.rev < REV_T) return;
    q.rev = G.time;
    q.dir = -q.dir;
    q.tk = null;
    AU.play("whoosh", 0.6, 1.1);
    style("Switch", 12, 0.6);
    return;
  }
  if (q.r.pair) {
    // on the dragon: over his side, from his back to the chain or up again
    const a = q.r, b = a.pair, e = lerp(a.e[0], a.e[1], q.s / a.len), w = wish(), sd = w.x * -T.z + w.z * T.x;
    const s = ((e - b.e[0]) / (b.e[1] - b.e[0])) * b.len;
    if (s < 0.8 || s > b.len - 0.8) return void AU.play("tick", 0.4, 0.8);
    Object.assign(q, { r: b, s, u: b.uo ? 1 : 0, tk: null, ft: 0, ox: undefined, ar: { t: 0, d: 0.6, sd: Math.abs(sd) > 0.2 ? Math.sign(sd) : 1 } });
    P.hk = b.uo ? 1 : 0;
    AU.play("whoosh", 0.6, b.uo ? 0.85 : 1.15);
    return void style(b.uo ? "Under the dragon" : "On the dragon", 20, 0.6);
  }
  const to = q.u > 0.5 ? 0 : 1;
  if (!to && q.r.uo) return void AU.play("tick", 0.4, 0.8); // nothing to stand on up there
  if (to && !canHang(q.r, q.s, q.dir)) {
    AU.play("tick", 0.4, 0.8);
    return;
  }
  P.hk = to;
  P.flipT = G.time;
  AU.play("whoosh", 0.5, to ? 0.9 : 1.2);
  style(to ? "Under" : "Over", 10, 0.6);
}
// a corner is not the end of the line: find whatever carries on, and take the one she is facing
function railNext(q, T) {
  const E = railP(q.r, q.dir > 0 ? q.r.len : 0, V3()),
    f = aimDir(V3()).setY(0).normalize(),
    w = wish(),
    go = w.lengthSq() > 0.05 ? w.clone().normalize().multiplyScalar(0.6).addScaledVector(f, 0.6) : f;
  let b = null,
    st = null,
    cn = null,
    cd = -9,
    bd = 0.3;
  for (const r of W.rails) {
    if (r === q.r || E.x < r.b[0] - 1 || E.x > r.b[1] + 1 || E.z < r.b[2] - 1 || E.z > r.b[3] + 1) continue;
    const [d, s] = railNear(r, E);
    if (!(d <= 1.1)) continue;
    railP(r, s, gw);
    if (Math.abs(gw.y - E.y) > 0.35 || Math.hypot(gw.x - E.x, gw.z - E.z) > (r.edge || q.r.edge ? 0.55 : 0.95)) continue;
    for (const dir of [1, -1]) {
      const left = dir > 0 ? r.len - s : s;
      if (left < 1) continue;
      const t = railT(r, clamp(s + dir * 0.05, 0, r.len), V3()).multiplyScalar(dir),
        on = t.x * T.x + t.z * T.z;
      if (on < -0.75) continue;
      const v = (t.x * go.x + t.z * go.z) * 1 + on * 0.35 - d * 0.15 + (left > 3 ? 0.1 : 0);
      if (on > 0.8 && !st) st = { r, s, dir };
      // two lines that meet in a corner are one line: she follows it round without being steered
      const cv = on + Math.min(left, 12) * 0.04 - d * 0.3;
      if (!r.edge && !q.r.edge && on > -0.74 && left > 2 && cv > cd) (cd = cv), (cn = { r, s, dir });
      if (v > bd) {
        bd = v;
        b = { r, s, dir };
      }
    }
  }
  return b || st || cn;
}
function railTick(dt) {
  const p = P;
  rescue(dt);
  if (!p.rail) {
    p.railCd -= dt;
    // only when you ask for it: F near a rail, or a moment before you reach it
    p.railQ = Math.max(0, (p.railQ || 0) - dt);
    if (!p.railQ || p.railCd > 0 || p.sigA || p.stunT > 0 || !p.alive) return;
    const f = findRail();
    if (!f) return;
    p.railQ = 0;
    p.ground = false;
    p.air = 1;
    p.slide = 0;
    p.wallT = 0;
    const v = p.vel.x * f.t.x + p.vel.z * f.t.z,
      l = flat().dot(f.t),
      dir = Math.abs(v) > 2 ? Math.sign(v) : l >= 0 ? 1 : -1,
      at = dir > 0 ? f.r.len - f.s : f.s;
    if (at < 0.6) return;
    const u = f.r.wy && f.r.uo ? 1 : 0;
    p.hk = f.r.uo ? 1 : 0;
    p.rail = {
      r: f.r,
      s: f.s,
      dir,
      v: clamp(Math.hypot(p.vel.x, p.vel.z), 12.5, 20),
      t: 0,
      u,
      b: 0,
      ph: -14,
      pw: 0,
      nx: rnd(1.1, 2.2),
      ox: p.pos.x,
      oy: p.pos.y,
      oz: p.pos.z,
    };
    p.dashT = 0;
    p.tr = null;
    squash(-6);
    AU.play("land", 0.4, 1.3);
    style("Grind", 12);
    railP(f.r, f.s, t4);
    if (u) hookOn(p.rail, t4);
    else {
      flash(t4, [2.6, 1.6, 0.5], 8, 0.15);
      sparks(t4, 14);
    }
  }
  const q = p.rail;
  q.t += dt;
  const T = railT(q.r, q.s, t3).multiplyScalar(q.dir),
    w = wish();
  if (q.boost > 0) q.boost -= dt;
  q.v = lerp(q.v, (q.boost > 0 ? 28 : p.sprint ? 19 : 15) - T.y * 9, 1 - Math.exp(-dt * 1.6));
  q.s += q.v * q.dir * dt;
  // a line that closes on itself has no end: round and round until she jumps
  if ((q.s <= 0 || q.s >= q.r.len) && q.r.len > 6 && q.r.p[0].distanceTo(q.r.p[q.r.p.length - 1]) < 0.3) q.s = (q.s + q.r.len) % q.r.len;
  railP(q.r, q.s, t4);
  // slide key: let go of the top and hook the wire from below. Let go of the key and flip back up
  const wu = p.hk && canHang(q.r, q.s, q.dir) ? 1 : 0,
    u0 = q.u;
  // the slide key while she hangs: heels over the rail, head down. Again: back to her hands
  if (I.slide && !p.sl0 && q.u > 0.9 && !q.fl) {
    q.ft = q.ft ? 0 : 1;
    q.pw += 90;
    AU.play("whoosh", 0.55, 0.85);
    AU.play("clang", 0.3, 1.5);
    style(q.ft ? "Upside down" : "Right way up", 15, 0.6);
  }
  p.sl0 = I.slide;
  if (!wu) q.ft = 0;
  if (q.u !== wu && !q.fl) q.fl = { t: 0, d: wu ? 0.26 : 0.4, to: wu };
  if (q.fl) {
    q.fl.t += dt;
    const k = clamp(q.fl.t / q.fl.d, 0, 1);
    q.u = q.fl.to ? sst(k) : 1 - sst(k);
    if (k >= 1) {
      if (q.fl.to) hookOn(q, t4);
      else {
        squash(-6);
        sparks(t4, 16);
        flash(t4, [2.8, 1.8, 0.6], 9, 0.18);
        AU.play("land", 0.45, 1.25);
        q.t = 0;
      }
      q.fl = null;
      q.tk = null;
    }
  } else if (!q.t) q.u = wu;
  // the swing: she is a weight on a string
  if (q.u > 0.5) {
    const lg = RG.swk === "gscythe" && hangM() === 4;
    q.pw += (-(lg ? 13 : 24) * (q.ph + 13) - (lg ? 0.75 : 1.9) * q.pw + T.y * 60) * dt;
    q.ph += q.pw * dt;
  }
  // on something that flies the speed is counted from its back. Against its flight she needs more, or she hangs still in the air, and a dash goes over the limit
  if (q.r.top && q.boost <= 0 || q.r.top && q.boost === undefined) {
    const mx = q.dir < 0 ? (q.r.cv || 0) + 13 : q.r.top;
    if (q.v > mx) q.v = Math.max(mx, lerp(q.v, mx, 1 - Math.exp(-dt * 5)) - dt * 2);
    else if (q.dir < 0) q.v = Math.min(mx, q.v + dt * 40);
  }
  // a rail that moves takes her along, and she keeps that speed when she lets go
  p.vel.copy(T).multiplyScalar(q.v + (q.r.cv || 0) * q.dir);
  q.hl = lerp(q.hl ?? hookL(), hookL(), 1 - Math.exp(-dt * 9));
  const D = HG + q.hl,
    so = Math.sin(Math.min(1, q.u) * Math.PI) * 0.55,
    lx = -T.z * so,
    lz = T.x * so,
    k0 = clamp(q.t / 0.13, 0, 1);
  let X = t4.x + lx,
    Y = t4.y - D * q.u + (q.fl && !q.fl.to ? so * 0.9 : 0),
    Z_ = t4.z + lz;
  if (k0 < 1 && q.ox !== undefined && !q.fl) {
    const k = sst(k0);
    q.ox += T.x * q.v * dt;
    q.oy += T.y * q.v * dt;
    q.oz += T.z * q.v * dt;
    X = lerp(q.ox, X, k);
    Y = lerp(q.oy, Y, k);
    Z_ = lerp(q.oz, Z_, k);
  } else q.ox = undefined;
  if (q.ar && q.r.wy) {
    const a = q.ar, w = q.r.wy, r = w.r(lerp(q.r.e[0], q.r.e[1], q.s / q.r.len)), k = clamp((a.t += dt) / a.d, 0, 1),
      all = r * 2.06 + 0.74 + HG + q.hl, h = (r + 0.8) * Math.min(1, 1.55 * Math.sin(Math.PI * k)) * a.sd, l = Math.hypot(T.x, T.z) || 1;
    X += (-T.z / l) * h;
    Z_ += (T.x / l) * h;
    Y += (q.r.uo ? 1 : -1) * all * (1 - sst(k));
    if (k >= 1) {
      q.ar = null;
      if (q.r.uo) hookOn(q, t4);
      else squash(-6), sparks(t4, 16), AU.play("land", 0.45, 1.25);
    }
  } else q.ar = null;
  p.pos.set(X, Y, Z_);
  p.ground = false;
  p.air = 0.5;
  p.airT = 0;
  p.dashN = dashMax();
  p.dj = djMax();
  p.hang = 1;
  p.climb = p.run = 0;
  p.slide = 0;
  const side = w.x * -T.z + w.z * T.x;
  q.b = lerp(q.b, side * 20 + 4 * Math.sin(q.t * 3.1), 1 - Math.exp(-dt * 6));
  AU.hold("grind", 0.28, 0.8 + q.v * 0.018);
  sparks(t2.set(t4.x, t4.y + 0.04, t4.z), q.u > 0.5 ? 2 : 1, t1.copy(T).negate().setY(0.5), [1, 0.75, 0.35]);
  style("Grinding", 0.5, 1);
  // nobody to shoot: show off
  if (q.tk) {
    q.tk.t += dt;
    if (q.tk.t >= q.tk.d || p.aimT > 0 || q.fl || p.slash) {
      if (q.tk.t >= q.tk.d) {
        squash(-4);
        sparks(t4, 8);
        style("Rail trick", 14);
      }
      q.tk = null;
      q.nx = q.t + rnd(1, 2.2);
    }
  } else if (q.u < 0.1 && !q.fl && p.aimT <= 0 && !p.slash && !fpv() && q.t > q.nx && (q.dir > 0 ? q.r.len - q.s : q.s) > q.v * 1.35) {
    const n = railPick(RG, poseOf(CLS[CI]), p.lr);
    p.lr = n;
    q.tk = { n, t: 0, d: RTK[n].d };
    AU.play("whoosh", 0.35);
  }
  const nx = q.s <= 0 || q.s >= q.r.len ? railNext(q, T) : null;
  if (nx) {
    Object.assign(q, { r: nx.r, s: nx.s, dir: nx.dir, t: q.fl ? q.t : 0, ox: p.pos.x, oy: p.pos.y, oz: p.pos.z, tk: null });
    q.nx = rnd(1.1, 2.2);
    sparks(t4, 10);
    AU.play("land", 0.25, 1.5);
  } else if (q.s <= 0 || q.s >= q.r.len) {
    p.vel.copy(T).multiplyScalar(q.v * 1.05 + (q.r.cv || 0) * q.dir);
    p.vel.y = Math.max(p.vel.y, q.u > 0.5 ? 5.5 : 7.8);
    p.ast = pick([0, 1, 2, 3]);
    trick(q.u > 0.5 ? pick([0, 5]) : undefined);
    p.rail = null;
    p.railCd = 0.3;
    p.air = 1;
  }
}
const nearestFoe = (max, dot, los_) => {
  let b = null,
    bd = max;
  const f = aimDir(V3());
  for (const e of EN) {
    if (e.dead || e.pop > 0.2) continue;
    const d = e.c().sub(chest()),
      l = Math.max(0.01, d.length() - e.r);
    if (l < bd && d.normalize().dot(f) > dot && (!los_ || los(chest(), e.c()))) {
      bd = l;
      b = e;
    }
  }
  return b && { e: b, d: bd };
};
// ---------------------------------------------------------------- blades
const BRK = () => (P.brk > 0 ? 0.5 : 1);
// two cuts a second at most, the big ones take longer
const slGap = (d) => Math.max(0.5, d * 1.35);
function doSlash(up) {
  if (P.stunT > 0 || P.sigA) return;
  if (P.slash && P.slash.t < P.slash.d * 0.55) return;
  if (G.time < (P.slNext || 0)) return;
  if (P.bf && !up) {
    if (P.bf.t < 0.34) return;
    P.bf = null;
  }
  P.aimT = 0.7;
  P.tr = null;
  // launcher needs the floor. In the air the same key hammers them down instead
  const heel = up && !!nearestFoe(4.4, 0.3);
  if (up) {
    if (P.upCd > 0) return;
    P.upCd = 0.55;
    if (P.bf) return;
    if (!P.ground && P.air > 0.12) {
      P.rail = null;
      P.slash = { n: 2, t: 0, d: 0.34, dm: 74, rg: 3.3, kb: 3, hits: 1, done: 0, hit: false, set: new Set(), dn: 1, last: 0 };
      P.vel.y = Math.min(P.vel.y, 3);
      AU.play("slash3", 0.7, 0.85);
      const q = nearestFoe(6, 0.35);
      if (q && q.d > 0.8) {
        t1.subVectors(q.e.c(), chest()).normalize();
        P.vel.addScaledVector(t1, 9);
      }
      return;
    }
    // nobody within reach: over backwards, out of the way
    if (!heel) return backflip();
  }
  // she was leaning on the stone: it gets shoved, and that is the first cut
  const lean = ME.blade === "tomb" && !up && !P.slash && P.fid && P.fid.n === 14 && RG.dk >= 1 && P.ground;
  const cont = lean || P.slash || G.time - P.slashEnd < 0.42,
    cold = !cont && !up && !ME.arm && !ME.fist && !P.block && !fpv() && P.brk <= 0 && G.time - (P.drew ?? -9) > 1.4;
  P.drew = G.time;
  if (cold) AU.play("tick", 0.5, 0.7);
  // a fresh swing starts on the other of the first two, so the same cut never comes twice in a row
  if (!cont) P.combo = P.alt = P.alt ? 0 : 1;
  if (lean) P.combo = 1;
  P.bsh = 0;
  const i = P.combo % ME.combo.length,
    kick = up && !fpv(),
    c = kick ? [6, HEEL_D, 56, 3.1, 4, 1] : up ? [3, 0.36, 56, 2.9, 4, 1] : ME.combo[i];
  P.slNext = G.time + slGap(c[1]) - 0.01;
  P.slash = {
    n: c[0],
    t: cold ? -(TOSS[ME.blade] || 0.15) : 0,
    d: c[1],
    dm: c[2],
    rg: c[3] * (P.brk > 0 ? 0.7 : 1),
    kb: c[4],
    hits: c[5] || 1,
    done: 0,
    odd: i % 2 === 1 && ME.two,
    hit: false,
    set: new Set(),
    up,
    last: !up && i === ME.combo.length - 1,
  };
  if (!up) P.combo++;
  P.rel = 0;
  P.bq = 0;
  if (!kick && (up || c[2] > 70) && !ME.fist && !/^(katana|cleaver|sickle|kunai|rapier|stakes|mhook)$/.test(ME.blade) && snd("v_bigswing")) AU.play("v_bigswing", 0.4, rnd(0.86, 1));
  const wait = ME.blade === "tomb" && !up && !fpv() ? (c[0] === 0 ? 0.2 : cold ? TOSS.tomb : 0) : /^(micstand|flail)$/.test(ME.blade) && !up && !fpv() ? c[1] * 0.18 + (cold ? 0.1 : 0) : 0;
  if (ME.blade === "tomb" && !up && !fpv()) c[0] === 0 ? later(c[1] * TIP.hit, () => (AU.play(snd("h_stone", "thud"), 0.6, 1.15), AU.play("thud", 0.5, 0.8))) : cold && (AU.play("v_toss", 0.6, 0.8), later(TOSS.tomb - 0.05, () => AU.play("v_catch", 0.7, 0.8)));
  if (kick) (AU.play("whoosh", 0.8, 0.8), AU.play("slash3", 0.35, 1.3));
  else if (snd("b_" + ME.blade) || BMIX[ME.blade]) later(wait, () => bladeSwing(ME.blade, ME.fist ? "punch" : c[2] > 70 || up ? "slash3" : i % 2 ? "slash2" : "slash1", ME.blade === "katana" && c[2] > 70 ? 0.42 : 0.65, undefined, up || c[2] > 70 ? 0.9 : i % 2 ? 1.06 : 1));
  else if (ME.k === "riot") AU.play("saw", P.slash.hits > 3 ? 0.42 : 0.26, P.slash.hits > 3 ? 1 : 1.2);
  else if (ME.fist) AU.play("punch", 0.55, c[2] > 60 ? 0.8 : 1.1);
  else
    AU.play(ME.k === "ash" ? "katana" : c[2] > 70 || up ? "slash3" : i % 2 ? "slash2" : "slash1", 0.65, ME.k === "ribs" ? 1.15 : ME.k === "vesper" ? 0.8 : 1);
  const q = nearestFoe(5.6 * (ME.lunge || 1), 0.45);
  if (q && q.d > 1.0) {
    t1.subVectors(q.e.c(), P.pos);
    const l = Math.hypot(t1.x, t1.z) || 1,
      s = Math.min(18 * (ME.lunge || 1), q.d * 7.5);
    P.vel.x = (t1.x / l) * s;
    P.vel.z = (t1.z / l) * s;
    if (!P.ground && !q.e.big && !P.rail) P.vel.y = clamp((q.e.pos.y - P.pos.y) * 5, -7, 6);
  } else if (P.ground && P.slide <= 0) {
    P.vel.x += Math.sin(P.yaw) * 3.4;
    P.vel.z += Math.cos(P.yaw) * 3.4;
  }
  if (!P.ground && P.hang > 0 && P.vel.y < 1) P.vel.y = 1;
  if (up && !kick) {
    P.vel.y = 9.6;
    P.ground = false;
    P.air = 1;
    squash(4);
  }
}
function slashHit() {
  const s = P.slash,
    o = chest(),
    f = aimDir(V3()),
    fl = flat();
  let n = 0;
  for (const e of EN) {
    if (e.dead || s.set.has(e)) continue;
    const c = e.c(),
      d = V3().subVectors(c, o),
      l = d.length();
    if (l - e.r > s.rg) continue;
    d.normalize();
    if (s.n !== 4 && d.dot(f) < (s.n === 5 ? 0.35 : 0.05) && l > 1.5) continue;
    s.set.add(e);
    if (e.canClash && e.canClash()) {
      clash(e);
      return;
    }
    n++;
    let dm = s.dm * (P.rage > 0 ? 2 : 1) * (has("hand") ? 1.5 : 1) * BRK();
    e.hit(dm, d.clone(), { sl: s.n, p: c.clone().addScaledVector(d, -e.r * 0.6), mel: 1 });
    if (e.rig && !e.big && !e.heavy) {
      if (s.dn) {
        e.vel.set(fl.x * 4, -27, fl.z * 4);
        e.stun = 1;
        e.slam = 1;
        P.vel.y = 4.5;
      } else if (s.up) {
        e.vel.set(fl.x * 2, 10.6, fl.z * 2);
        e.stun = 1.1;
      } else if (s.last && s.hits < 3) {
        e.vel.set(fl.x * s.kb * 1.3, 4, fl.z * s.kb * 1.3);
        e.stun = 0.7;
        e.fly = 0.5;
      } else {
        e.vel.set(fl.x * s.kb, e.ground ? 0 : Math.max(2.4, P.vel.y + 1), fl.z * s.kb);
        e.stun = e.duel ? 0.26 : 0.45;
      }
    } else if (e.heavy && !e.dead) e.vel.addScaledVector(fl, s.kb * 0.4);
    if (!P.ground && !s.dn) {
      if (!e.big && P.airT < 4) P.hang = Math.min(1, P.hang + 0.3);
    }
  }
  for (const b of BL)
    if (b.foe && !b.heavy && b.p.distanceTo(o) < s.rg + 0.6 && V3().subVectors(b.p, o).dot(f) > 0) b.rally && parry(b, f);
  if (n) {
    if (!s.hit) {
      s.hit = true;
      P.lastHit = G.time;
      P.dashN = Math.max(P.dashN, 1);
      P.am[P.gi] = Math.min(GN.mag, P.am[P.gi] + Math.ceil(GN.mag / 6) * n);
      P.sig = Math.max(0, P.sig - 0.6);
    }
    FXV.stop = Math.max(FXV.stop, s.dm > 70 ? 0.085 : 0.035);
    FXV.shake += 0.04 + s.dm * 0.0004;
    if (s.n === 6) (AU.play(snd("h_fist", "thud"), 0.9, 0.85), AU.play("thud", 0.6, 0.7));
    else AU.play(cutSnd(ME.blade, ME.fist ? "thud" : "hit"), 0.8);
    style(s.dn ? "Spiked" : s.up ? "Launcher" : P.ground ? "Slash" : "Air slash", P.ground ? 12 : 20);
  }
}
// both fists and a heel into the floor. The further she fell, the more of it they get
function groundPound(vy) {
  const k = clamp((-vy - 10) / 30, 0.25, 1), R = 3 + 2.4 * k;
  P.noSl = 1;
  P.slide = 0;
  P.vel.x = P.vel.z = 0;
  P.land = { t: 0, d: 0.5, k: 1 };
  AU.play("boom", 0.45 + 0.3 * k, 0.8);
  AU.play("haymaker", 0.8, 0.7);
  ring(P.pos, R, [1, 0.25, 0.2], 0.35);
  FXV.shake += 0.16 + 0.2 * k;
  FXV.stop = Math.max(FXV.stop, 0.05);
  squash(-13);
  spray(P.pos.clone().setY(P.pos.y + 0.1), 16, { v: 7, l: 0.5, s: 0.09, c: [0.3, 0.24, 0.32], g: 14 });
  let n = 0;
  for (const e of EN) {
    if (e.dead) continue;
    const d = V3().subVectors(e.pos, P.pos), l = Math.hypot(d.x, d.z);
    if (l - (e.r || 0.4) > R || Math.abs(d.y) > 2.2) continue;
    n++;
    e.hit((40 + 70 * k) * (1 - 0.45 * clamp(l / R, 0, 1)), d.setY(0.4).normalize(), { p: e.c(), mel: 1 });
    if (!e.big && !e.heavy && !e.dead) {
      e.vel.set(d.x * 5, 8 + 3 * k, d.z * 5);
      e.stun = Math.max(e.stun, 0.9);
    }
  }
  style(n > 1 ? "Ground pound x" + n : "Ground pound", n ? 25 + 15 * n : 6, !n);
}
// ---- blades meeting: both bounce. Do it twice, or in the air, and it becomes a slice battle
function clash(e) {
  if (e.net && !NET.mute) NET.send("c", e.id, [0]);
  const m = chest().lerp(e.c(), 0.5);
  AU.play("clang", 0.9, 1 + 0.06 * (e.cl || 0));
  sparks(m, 30);
  flash(m, [2.4, 2, 1.2], 12, 0.12);
  ring(m, 1.6, [1, 0.9, 0.6], 0.22, 0);
  FXV.stop = 0.08;
  FXV.shake += 0.12;
  const d = V3().subVectors(P.pos, e.pos).setY(0).normalize(),
    air = !P.ground || !e.ground;
  P.vel.set(d.x * 6, air ? 5 : 2, d.z * 6);
  e.vel.set(-d.x * 6, air ? 5 : 2, -d.z * 6);
  if (P.slash) {
    P.slash.hit = true;
    P.slash.t = P.slash.d * 0.7;
  }
  RG.steel("clash");
  if (e.rig && e.rig.steel && (e.duel || e.net)) e.rig.steel("clash");
  if (e.unwind) e.unwind();
  P.dashN = dashMax();
  e.cl = G.time - (e.clT || -9) < 4 ? (e.cl || 0) + 1 : 1;
  e.clT = G.time;
  style("Clash", 50);
  if (e.duel && !e.bot && (e.cl >= 2 || air) && !DU && !(P.brk > 0) && !(e.brk > 0) && G.time - (e.duT || -99) > 6 && !(e.net && NET.mute)) duel(e);
  else if (!e.net) e.stun = Math.max(e.stun, e.duel ? 0.12 : 0.5);
}
// ---- slice battle: drag along each line. First through cuts, together is a parry, best aim at the end takes the big one
let DU = null;
const SL = () => {
  const i = DU.i,
    base = i === 0 ? -0.98 : pick([-0.98, -0.98, 0.98, -0.98, 0.05, -1.5]),
    a = base + rnd(-0.16, 0.16),
    fl = i % 2 ? Math.PI : 0;
  return { a: a + fl, x: rnd(-0.05, 0.05), y: rnd(-0.05, 0.05), L: rnd(0.52, 0.62) };
};
function duel(e) {
  if (!e.net) return startDuel(e);
  const o = {
    seed: (1 + rnd(2147483000)) | 0,
    n: rnd() < 0.5 ? 3 : 4,
    c: chest().lerp(e.c(), 0.5),
    a: Math.atan2(P.pos.x - e.pos.x, P.pos.z - e.pos.z),
    host: true,
  };
  startDuel(e, o);
  NET.send("D", e.id, [o.seed, o.n, r2(DU.c.x), r2(DU.c.y), r2(DU.c.z), r2(o.a)]);
}
function startDuel(e, o) {
  e.duT = G.time;
  DU = {
    e,
    i: 0,
    n: o ? o.n : [3, rnd() < 0.5 ? 3 : 4, 4][opt.diff],
    t: 0,
    c: o ? o.c : chest().lerp(e.c(), 0.5),
    a: o ? o.a : Math.atan2(P.pos.x - e.pos.x, P.pos.z - e.pos.z),
    net: !!o,
    host: !!(o && o.host),
    h: 0,
    sw: 9,
    me: [],
    her: [],
    cut: [],
    gap: o ? 0.3 : 0.42,
    p: 0,
    dev: 0,
    dw: 0,
    tr: [],
    res: "",
    rt: 0,
  };
  DU.c.y = Math.max(DU.c.y, floorY(DU.c) + 3.2);
  if (o) {
    const g = lcg(o.seed);
    for (let i = 0; i < 5; i++) g();
    DU.rg = (a, b) => a + g() * (b - a);
    DU.cuts = [...Array(4)].map((_, i) => ({
      a: (i === 0 ? -0.98 : [-0.98, -0.98, 0.98, -0.98, 0.05, -1.5][(g() * 6) | 0]) + DU.rg(-0.16, 0.16) + (i % 2 ? Math.PI : 0),
      x: DU.rg(-0.05, 0.05),
      y: DU.rg(-0.05, 0.05),
      L: DU.rg(0.42, 0.5),
    }));
    DU.an = [...Array(5)].map(() => DU.rg(1.4, 2.8));
    DU.w0 = performance.now();
  }
  P.slash = null;
  P.tr = null;
  P.rail = null;
  P.block = 0;
  P.zm = 0;
  I.slash = I.fire = 0;
  AU.play("bell", 0.45, 1.6);
  nextCut();
  HD.duel(1);
}
function nextCut() {
  const D = DU;
  D.s = D.net ? D.cuts[D.i] : SL();
  D.t = 0;
  D.p = 0;
  D.dev = 0;
  D.dw = 0;
  D.cx = D.cy = 0;
  D.tr = [];
  D.done = 0;
  const q = [
      [0.8, 1.2, 52, 72],
      [0.52, 0.86, 66, 86],
      [0.36, 0.6, 78, 95],
    ][opt.diff],
    sk = D.e.boss ? 0.94 : 1;
  D.et = rnd(q[0], q[1]) * sk * (1 - 0.05 * D.i);
  D.ea = rnd(q[2], q[3]);
  D.T = D.net ? 1.2 : 1.7;
  D.sent = 0;
  if (D.net) {
    D.et = 1e9;
    D.ea = 0;
  }
}
// mouse or finger while the battle is on
function slice(dx, dy) {
  const D = DU;
  if (!D || D.gap > 0 || D.done) return;
  const k = (1.55 / Math.min(innerWidth, innerHeight)) * clamp(opt.sx, 0.6, 2),
    ux = Math.cos(D.s.a),
    uy = Math.sin(D.s.a);
  const n = Math.max(1, Math.ceil((Math.hypot(dx, dy) * k) / 0.03));
  for (let i = 0; i < n; i++) {
    D.cx += (dx * k) / n;
    D.cy += (dy * k) / n;
    const a = D.cx * ux + D.cy * uy,
      b = Math.abs(-D.cx * uy + D.cy * ux),
      pr = a / D.s.L;
    if (a < -0.05) {
      D.cx -= ux * (a + 0.05);
      D.cy -= uy * (a + 0.05);
    }
    if (b > 0.22) {
      const g = -D.cx * uy + D.cy * ux > 0 ? b - 0.22 : 0.22 - b;
      D.cx += uy * g;
      D.cy -= ux * g;
    }
    if (pr > D.p) {
      D.dev += b * (pr - D.p);
      D.dw += pr - D.p;
      D.p = pr;
    }
    D.tr.push([D.cx, D.cy, G.time]);
    if (D.tr.length > 40) D.tr.shift();
    if (D.p >= 1) {
      D.p = 1;
      D.done = 1;
      D.ft = D.t;
      break;
    }
  }
}
const accOf = (D) => (D.dw > 0 ? Math.round(clamp(100 - (D.dev / D.dw / D.s.L) * 330, 5, 100)) : 0);
function duelTick(dt) {
  const D = DU,
    e = D.e;
  if (e.dead || !P.alive) {
    DU = null;
    HD.duel(0);
    return;
  }
  D.sw += dt;
  D.rt -= dt;
  const r = 1.55 + 0.25 * Math.sin(G.time * 2) + (D.gap > 0 ? -0.35 * sst(D.gap / 0.3) : 0),
    y = 0.5 * Math.sin(D.h + 1);
  P.vel.set(0, 0, 0);
  e.vel.set(0, 0, 0);
  D.a += dt * (D.net ? 0.5 : 0.35);
  const S = Math.sin(D.a),
    C = Math.cos(D.a),
    k = 1 - Math.exp(-dt * 22);
  t1.set(D.c.x + S * r, D.c.y + y - 1, D.c.z + C * r);
  P.pos.lerp(t1, k);
  t1.set(D.c.x - S * r, D.c.y - y - 1, D.c.z - C * r);
  e.pos.lerp(t1, k);
  P.ground = e.ground = false;
  const ty = Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z);
  P.yaw += wrapA(ty - P.yaw) * (1 - Math.exp(-dt * 14));
  P.pit = lerp(P.pit, clamp(Math.atan2(e.pos.y - P.pos.y, 3), -0.6, 0.6), 1 - Math.exp(-dt * 10));
  P.byaw = P.yaw;
  e.yaw = ty + Math.PI;
  I.slash = I.fire = 0;
  if (D.gap > 0) {
    D.gap -= dt;
    if (D.gap <= 0 && D.over) finishDuel();
    return;
  }
  D.t += dt;
  const W0 = D.net ? 0.1 : 0.13;
  let win = 0;
  if (D.net) {
    win = netCut(D, W0);
    if (DU !== D || !win) return;
  }
  const mine = D.done,
    hers = D.t >= D.et;
  if (D.net);
  else if (mine && D.et - D.ft > W0) win = 1;
  else if (mine && (hers || D.et - D.ft <= W0) && D.t >= Math.min(D.et, D.ft + W0)) win = Math.abs(D.et - D.ft) <= W0 ? 2 : 3;
  else if (!mine && hers && D.t > D.et + W0 + [0.22, 0.1, 0.04][opt.diff]) win = 3;
  if (!win) return;
  const acc = D.net ? D.ma : mine ? accOf(D) : Math.round(accOf(D) * D.p * 0.6);
  D.me.push(acc);
  D.her.push(Math.round(D.ea));
  D.cut.push(win);
  const m = P.pos.clone().lerp(e.pos, 0.5);
  m.y += 1.1;
  D.sw = 0;
  D.i++;
  D.c.y = Math.min(D.c.y + 0.45, 40);
  D.a += D.net ? D.an[D.i] : rnd(1.4, 2.8);
  D.h = rnd(6);
  FXV.shake += 0.12;
  sparks(m, 26);
  AU.play("slice", 0.7, rnd(0.9, 1.2));
  if (win === 2) {
    AU.play("clang", 0.95, 1 + 0.1 * D.i);
    flash(m, [2.6, 2.1, 1.2], 16, 0.12);
    ring(m, 2.2, [1, 0.9, 0.6], 0.2, 0);
    D.res = "Parry";
  } else if (win === 1) {
    e.hit(e.boss ? e.mx * 0.02 + 12 : e.mx * 0.05 + 14, V3(0, 0.4, 0), { sl: 0, p: e.c(), duel: 1 });
    blood(e.c(), 20);
    AU.play("hit", 0.8);
    D.res = "You cut deeper";
  } else {
    const h = P.hp;
    P.hp = Math.max(1, P.hp - (D.net ? 6 : [4, 6, 9][opt.diff]));
    if (P.hp < h) FXV.hurt = 0.4;
    blood(chest(), 14);
    AU.play("gore", 0.45);
    D.res = "You got cut";
  }
  D.rt = D.net ? 0.44 : 0.6;
  HD.beat();
  if (e.dead) {
    DU = null;
    HD.duel(0);
    return;
  }
  D.gap = D.net ? 0.17 : 0.24;
  if (D.i >= D.n) {
    D.over = 1;
    D.gap = D.net ? 0.54 : 0.75;
    const av = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    D.sm = Math.round(av(D.me) + 4 * D.cut.filter((c) => c === 1).length);
    D.sh = Math.round(av(D.her) + 4 * D.cut.filter((c) => c === 3).length);
  } else nextCut();
}
function finishDuel() {
  const D = DU,
    e = D.e;
  DU = null;
  HD.duel(0);
  const d = V3().subVectors(e.pos, P.pos).setY(0).normalize();
  P.inv = 0.5;
  P.dashN = dashMax();
  P.dj = djMax();
  if (D.sm >= D.sh) {
    e.hit(e.boss && !e.rival ? e.mx * 0.09 + 130 : e.mx * 0.32 + 80, V3(d.x, -0.6, d.z), { sl: 2, p: e.c(), duel: 1 });
    e.vel.set(d.x * 7, -26, d.z * 7);
    e.stun = 1.4;
    e.slam = 1;
    P.vel.set(-d.x * 2, 6, -d.z * 2);
    FXV.slow = 0.3;
    FXV.slowT = 0.32;
    FXV.comic = 0.16;
    AU.play("finish", 0.8);
    style("Battle won", 260);
  } else {
    P.inv = 0;
    hurtP(D.net ? 42 : 26, e.pos, { heavy: 1, src: e, raw: D.net ? 1 : 0 });
    P.vel.set(-d.x * 10, -14, -d.z * 10);
    P.stunT = 0.3;
    P.inv = 0.6;
    AU.play("slash3", 0.7);
    FXV.comic = 0.1;
    if (e.cd !== undefined) e.cd = 0.9;
  }
  // one time in a hundred, neither blade survives it
  if ((!D.net || D.host) && Math.random() < (window.__brk ?? 0.01)) {
    breakBlades(e);
    if (D.net) NET.send("x", e.id, [1]);
  }
}
// two real people: the one who started it keeps the clock, both see the same answer
function netCut(D, W0) {
  const id = D.e.id,
    i = D.i;
  if (D.done && !D.sent) {
    D.sent = 1;
    D.ac = accOf(D);
    NET.send("q", id, [i, r2(D.ft), D.ac]);
  }
  if (D.t > 3) {
    DU = null;
    HD.duel(0);
    NET.send("Z", id, [0]);
    P.vel.y = 5;
    return 0;
  }
  if (!D.host) {
    const r = D.rs && D.rs[i];
    if (!r) return 0;
    D.ma = r[2];
    D.ea = r[1];
    return r[0] === 1 ? 3 : r[0] === 3 ? 1 : 2;
  }
  const q = D.q && D.q[i],
    me = D.done ? D.ft : 1e9,
    he = q ? q[0] : 1e9,
    f = Math.min(me, he);
  if (!(D.done && q) && D.t < Math.min(f + 0.32, D.T + 0.35)) return 0;
  D.ma = D.done ? D.ac : Math.round(accOf(D) * D.p * 0.6);
  D.ea = q ? q[1] : 20;
  const w = me > 9 && he > 9 ? 2 : Math.abs(me - he) <= W0 ? 2 : me < he ? 1 : 3;
  NET.send("r", id, [i, w, D.ma, D.ea]);
  return w;
}
function breakBlades(e) {
  const m = chest().lerp(e.c(), 0.5);
  AU.play("shatter", 1);
  FXV.slow = 0.16;
  FXV.slowT = 0.9;
  FXV.shake += 0.4;
  FXV.comic = 0.22;
  flash(m, [3, 3, 3.4], 24, 0.3);
  ring(m, 5, [1, 1, 1], 0.5, 0);
  for (let i = 0; i < 14; i++) {
    const g = prop("shard");
    g.position.copy(m);
    g.scale.setScalar(rnd(0.6, 1.5));
    SC.add(g);
    gibs.push({ m: g, v: V3(rnd(-7, 7), rnd(3, 10), rnd(-7, 7)), w: V3(rnd(-20, 20), rnd(-20, 20), rnd(-20, 20)), t: 0, clean: 1 });
  }
  P.brk = 25;
  e.brk = 25;
  P.bkT = e.bkT = BKT;
  P.aimT = 0;
  arm(RG, P.gk, ME, true);
  if (e.cfg) (arm(e.rig, e.gkk, e.cfg, true), e.rearm());
  if (!(e.net && NET.mute)) {
    HD.banner("Both blades broke", "duel");
    style("One in a hundred", 1000);
  }
}
// ---- parry: sends it back. Good foes send it back again, faster each time
function parry(b, f) {
  const r = (b.rally = (b.rally || 0) + 1);
  b.foe = false;
  b.vic = null;
  const sp = Math.min(80, b.v.length() * 1.22 + 8);
  b.v.copy(f || aimDir(V3())).multiplyScalar(sp);
  if (b.src && !b.src.dead) b.v.copy(b.src.c()).sub(b.p).normalize().multiplyScalar(sp);
  b.dmg *= r === 1 ? 3 : 1.45;
  b.s = Math.min(0.42, b.s * 1.22);
  b.g = 0;
  b.t = 0;
  b.fire = 0;
  AU.play("clang", 0.85, 1 + 0.09 * r);
  sparks(b.p, 16 + r * 4);
  flash(b.p, [2.2, 1.8, 1], 10 + r, 0.1);
  ring(b.p, 1 + 0.2 * r, [1, 0.9, 0.7], 0.2, 0);
  FXV.stop = 0.05 + 0.01 * r;
  style(r > 1 ? "Rally x" + (r * 2 - 1) : "Parry", 60 + 30 * r);
  RG.steel("parry");
  P.sig = Math.max(0, P.sig - 1);
  if (!P.ground) P.hang = Math.min(1, P.hang + 0.3);
  if (r > 1) HD.rally(r * 2 - 1);
  if (b.src && b.src.net && !b.src.off) {
    b.cos = 1;
    NET.send("b", b.src.id, [r2(b.p.x), r2(b.p.y), r2(b.p.z), r2(b.v.x), r2(b.v.y), r2(b.v.z), r2(Math.min(36, b.dmg)), r]);
  }
}
function parryBack(b, e) {
  b.foe = true;
  b.src = e;
  const sp = Math.min(82, b.v.length() * 1.12);
  b.v.copy(chest()).addScaledVector(P.vel, 0.12).sub(b.p).normalize().multiplyScalar(sp);
  b.t = 0;
  b.dmg = Math.min(46, b.dmg * 0.42);
  b.s = Math.min(0.42, b.s * 1.1);
  AU.play(snd(b.heavy || b.dmg > 30 ? "deflect_big" : "deflect", "clang"), 0.8, 1 + 0.09 * b.rally, e.pos);
  sparks(b.p, 16);
  flash(b.p, [2.2, 0.6, 0.5], 10, 0.1);
  ring(b.p, 1.2, [1, 0.2, 0.2], 0.2, 0);
  HD.rally(b.rally * 2);
  e.swat = 0.25;
}
// ---------------------------------------------------------------- powers
const sigCD = 6.5,
  HB_ = () => (has("hand") ? 1.5 : 1);
function doSig() {
  if (P.sig > 0 || P.stunT > 0 || P.sigA) return;
  P.sig = sigCD;
  if (NET.room) NET.send("p", 0, [ME.i]);
  P.slash = null;
  P.tr = null;
  P.aimT = 1;
  P.rail = null;
  const k = ME.pw || ME.k;
  HD.power(ME.sig);
  if (k === "ribs") {
    P.sigA = { k, t: 0, d: 1.0, n: 0 };
    AU.play("slash3", 0.7);
  } else if (k === "vesper") {
    P.sigA = { k, t: 0, d: 3, ph: 0 };
    P.vel.y = 12.5;
    P.ground = false;
    P.air = 1;
    squash(5);
    AU.play("flap", 0.8, 0.8);
  } else if (k === "mask") {
    const f = aimDir(V3()),
      o = chest();
    o.y += 0.35;
    const { t, hit } = ray(o, f, 46);
    let bt = t,
      be = null;
    for (const e of EN) {
      if (e.dead) continue;
      const h = e.rayHit(o, f, bt, 0.55);
      if (h) {
        bt = h.t;
        be = e;
      }
    }
    const m = prop("kunai");
    SC.add(m);
    P.sigA = { k, t: 0, d: Math.max(0.06, bt / 110), o, f, T: bt, e: be, hit, m };
    AU.play("slash2", 0.8, 1.3);
  } else if (k === "riot") {
    const f = aimDir(V3()),
      c = EN.filter((e) => !e.dead && e.pop <= 0)
        .map((e) => {
          const d = e.c().sub(chest()),
            l = d.length();
          return { e, l, q: d.multiplyScalar(1 / l).dot(f) };
        })
        .filter((q) => q.l < 30 && q.q > (q.l < 8 ? 0.35 : 0.72) && los(chest(), q.e.c()))
        .sort((a, b) => b.q - a.q + (a.l - b.l) * 0.012)
        .slice(0, 3)
        .map((q) => q.e);
    if (c.length) {
      P.sigA = { k, t: 0, d: 0.5, es: c, ph: 0, big: c[0].big || c[0].heavy ? c[0] : null };
      AU.play("chain", 0.8);
      AU.play("whoosh", 0.6, 0.8);
    } else {
      const o = chest(),
        h = ray(o, f, 30);
      if (h.hit) {
        P.sigA = { k, t: 0, d: 0.6, es: [], at: o.clone().addScaledVector(f, h.t - 0.3), ph: 0 };
        AU.play("chain", 0.8);
      } else {
        P.sig = 0.6;
        AU.play("empty", 0.6);
        HD.nope();
      }
    }
  } else if (k === "knox") {
    P.sigA = { k, t: 0, d: 0.62, ph: 0, set: new Set() };
    AU.play("charge", 0.5, 1.7);
  } else if (k === "spine") {
    P.sigA = { k, t: 0, d: 0.45, ph: 0 };
    AU.play("charge", 0.4, 2);
  } else if (k === "fang") {
    const q = nearestFoe(17, 0.55, 1);
    if (!q) {
      P.sig = 0.6;
      AU.play("empty", 0.6);
      HD.nope();
      return;
    }
    P.sigA = { k, t: 0, d: 0.9, e: q.e, ph: 0, n: 0 };
    P.inv = 0.5;
    squash(4);
    AU.play("growl", 0.7, 1.5);
  } else {
    const f = aimDir(V3()),
      c = EN.filter((e) => !e.dead && e.pop <= 0)
        .map((e) => {
          const d = e.c().sub(chest()),
            l = d.length();
          return { e, l, q: d.multiplyScalar(1 / l).dot(f) };
        })
        .filter((q) => q.l < 24 && q.q > 0.3 && los(chest(), q.e.c()))
        .sort((a, b) => a.l - b.l)
        .slice(0, 6)
        .map((q) => q.e);
    if (!c.length) {
      P.sig = 0.6;
      AU.play("empty", 0.6);
      HD.nope();
      return;
    }
    P.sigA = { k, t: 0, es: c, n: 0, nx: 0.16, cuts: [] };
    AU.play("katana", 0.7, 0.7);
  }
}
function warpTo(x, y, z) {
  P.pos.set(x, y, z);
  unstick();
  const g = floorY(P.pos);
  if (P.pos.y < g) P.pos.y = g;
  P.op.copy(P.pos);
}
function sigTick(dt) {
  const s = P.sigA;
  s.t += dt;
  if (s.k === "ribs") {
    const f = wish();
    if (f.lengthSq() < 0.1) f.copy(flat());
    P.vel.x = f.x * 12;
    P.vel.z = f.z * 12;
    if (!P.ground) P.vel.y = Math.max(P.vel.y, -1);
    P.inv = Math.max(P.inv, 0.05);
    if (s.t > (s.n + 1) * 0.12) {
      s.n++;
      AU.play("slash1", 0.5, 1.2);
      let n = 0;
      for (const e of EN) {
        if (e.dead) continue;
        const d = V3().subVectors(e.c(), chest());
        if (d.length() - e.r < 3) {
          n++;
          e.hit(26 * (has("hand") ? 1.5 : 1), d.normalize(), { sl: 1, p: e.c(), mel: 1 });
          if (!e.big && !e.heavy) {
            e.stun = 0.4;
            e.vel.set(-d.x * 2, 2.5, -d.z * 2);
          }
        }
      }
      for (const b of BL) if (b.foe && !b.heavy && b.p.distanceTo(P.pos) < 3.4) parry(b);
      if (n) {
        FXV.stop = 0.03;
        AU.play("hit", 0.7);
        style("Bone storm", 12);
      }
    }
    if (s.t >= s.d) P.sigA = null;
  } else if (s.k === "vesper") {
    if (!s.ph) {
      P.vel.x *= 1 - dt * 2;
      P.vel.z *= 1 - dt * 2;
      if (s.t > 0.34) {
        s.ph = 1;
        const q = nearestFoe(16, 0.1);
        const d = q ? V3().subVectors(q.e.pos, P.pos) : flat().multiplyScalar(4);
        d.y = 0;
        const h = Math.max(2, P.pos.y - floorY(P.pos));
        const T = h / 34 + 0.05;
        P.vel.set(clamp(d.x / T, -22, 22), -34, clamp(d.z / T, -22, 22));
        P.inv = 0.6;
      }
    } else {
      P.vel.y = -34;
      if (P.ground || s.t > 1.8) {
        P.sigA = null;
        const p = P.pos.clone();
        AU.play("finish", 0.9, 0.8);
        ring(p, 6.5, [1, 0.95, 0.9], 0.4);
        ring(p, 4, [1, 0.1, 0.2], 0.5);
        FXV.shake += 0.35;
        FXV.stop = 0.1;
        for (const e of EN) {
          if (e.dead) continue;
          const d = V3().subVectors(e.c(), p),
            l = d.length() - e.r;
          if (l < 6.2) {
            e.hit(130 * (1.15 - l / 7) * (has("hand") ? 1.5 : 1), d.normalize(), { sl: 2, p: e.c(), mel: 1 });
            if (!e.big && !e.heavy) {
              e.vel.set(d.x * 5, 10, d.z * 5);
              e.stun = 1.2;
            }
          }
        }
        for (let i = 0; i < 4; i++) {
          const a = i * 1.571 + P.yaw;
          for (let j = 1; j < 6; j++)
            parts.push({
              p: V3(p.x + Math.sin(a) * j, p.y + 0.1, p.z + Math.cos(a) * j),
              v: V3(0, 3 + j * 0.4, 0),
              t: 0,
              l: 0.45,
              s: 0.22,
              c: [1, 0.9, 0.85],
              g: 4,
              add: 1,
            });
        }
        style("Judgement", 70);
        P.vel.set(0, 5, 0);
        P.hang = 1;
      }
    }
  } else if (s.k === "mask") {
    const u = clamp(s.t / s.d, 0, 1);
    s.m.position.copy(s.o).addScaledVector(s.f, s.T * u);
    s.m.quaternion.setFromUnitVectors(Y_, s.f);
    beam(QO, chest(), s.m.position, 0.012, 0.7, 0.0, 0.05);
    if (u >= 1) {
      SC.remove(s.m);
      P.sigA = null;
      ink(chest(), 12, 3);
      if (s.e && !s.e.dead) {
        const e = s.e,
          c = e.c(),
          bk = V3(Math.sin(e.yaw || 0), 0, Math.cos(e.yaw || 0));
        P.pos.copy(c).addScaledVector(e.big ? s.f.clone().negate() : bk.negate(), e.r + 1.1);
        P.pos.y = Math.max(e.big ? c.y : e.pos.y, P.pos.y - 50) + 0.1;
        unstick();
        P.yaw = Math.atan2(c.x - P.pos.x, c.z - P.pos.z);
        P.pit = clamp(Math.atan2(c.y - P.pos.y - 1.5, Math.hypot(c.x - P.pos.x, c.z - P.pos.z)), -1, 1);
        e.hit(95 * (has("hand") ? 1.5 : 1), s.f.clone(), { sl: 0, p: c, mel: 1 });
        e.stun = Math.max(e.stun, 0.8);
        P.vel.set(0, 4, 0);
        style("Blink strike", 80);
        FXV.stop = 0.08;
        P.sig = 3.5;
        P.hang = 1;
      } else {
        P.pos.copy(s.o).addScaledVector(s.f, Math.max(0, s.T - 0.7));
        P.pos.y -= 0.6;
        unstick();
        P.vel.copy(s.f).multiplyScalar(7);
        P.vel.y = Math.max(5, P.vel.y);
        style("Blink", 15);
      }
      P.op.copy(P.pos);
      P.dashN = dashMax();
      P.dj = djMax();
      P.inv = 0.25;
      AU.play("blink", 1);
      ink(chest(), 14, 4);
      FXV.ab = 2;
    }
  } else if (s.k === "riot") {
    const a = P.pos.clone().add(V3(Math.sin(P.yaw) * 0.4 - Math.cos(P.yaw) * 0.25, 1.25, Math.cos(P.yaw) * 0.4 + Math.sin(P.yaw) * 0.25)),
      link = (tg, u) => {
        const end = a.clone().lerp(tg, u),
          n = Math.ceil(a.distanceTo(end) / 0.45);
        for (let i = 0; i < n; i++) {
          const p = a.clone().lerp(end, i / n),
            q = a.clone().lerp(end, (i + 0.72) / n);
          p.y += Math.sin(i * 1.3 + s.t * 30) * 0.05;
          beam(QO, p, q, i % 2 ? 0.05 : 0.03, 0.62, 0.02, 0.06);
        }
        disc(QO, end, 0.14, 0.95, 0.05, 0.1, 0.3);
      };
    if (s.ph === 2) {
      P.vel.x *= 1 - dt * 6;
      P.vel.z *= 1 - dt * 6;
      P.inv = Math.max(P.inv, 0.06);
      if (s.t > (s.n + 1) * 0.09) {
        s.n++;
        AU.play("saw", 0.34, 1.05);
        let n = 0;
        for (const e of EN)
          if (!e.dead && e.c().distanceTo(chest()) - e.r < 3.3) {
            n++;
            e.hit(26 * HB_(), V3().subVectors(e.c(), chest()).normalize(), { sl: s.n % 2, p: e.c(), mel: 1 });
            if (!e.big && !e.heavy) {
              e.stun = 0.4;
              e.vel.set(0, 1.5, 0);
            }
          }
        if (n) {
          FXV.stop = 0.025;
          FXV.shake += 0.05;
          style("Meat hook", 18);
        }
      }
      if (s.n >= 7) {
        P.sigA = null;
        for (const e of EN)
          if (!e.dead && !e.big && !e.heavy && e.c().distanceTo(chest()) < 3.6) {
            const d = V3().subVectors(e.pos, P.pos).setY(0).normalize();
            e.vel.set(d.x * 14, 7, d.z * 14);
            e.fly = 0.8;
            e.stun = 0.9;
          }
      }
      return;
    }
    const u = clamp(s.t / 0.1, 0, 1),
      L = s.es.filter((e) => !e.dead);
    if (!s.at && !L.length && s.ph) {
      P.sigA = null;
      return;
    }
    if (s.at) link(s.at, u);
    for (const e of L) link(e.c(), u);
    if (u >= 1 && !s.ph) {
      s.ph = 1;
      AU.play("hit", 0.9);
      FXV.shake += 0.12;
      for (const e of L) {
        e.hit(30, V3(0, 0, 0), { p: e.c(), mel: 1 });
        blood(e.c(), 14);
      }
    }
    if (s.ph === 1) {
      if ((s.big && !s.big.dead) || s.at) {
        const tg = s.at || s.big.c(),
          d = V3().subVectors(tg, chest()),
          l = d.length();
        P.vel.copy(d.multiplyScalar(27 / l));
        P.vel.y += 2;
        P.ground = false;
        P.air = 1;
        if (l < (s.at ? 2.2 : s.big.r + 2) || s.t > 1.2) {
          P.dashN = dashMax();
          P.dj = djMax();
          P.hang = 1;
          if (s.at) {
            P.sigA = null;
            P.vel.multiplyScalar(0.5);
            P.vel.y = 9;
            trick(0);
            style("Zip", 18);
          } else {
            s.ph = 2;
            s.t = 0;
            s.n = 0;
          }
        }
      } else {
        let far = 0;
        for (const e of L) {
          const d = V3().subVectors(chest(), e.c()),
            l = d.length();
          e.stun = 0.7;
          if (l > 1.7) {
            far++;
            e.vel.copy(d.multiplyScalar(30 / l));
            e.vel.y += 1.5;
          } else e.vel.set(0, 0.5, 0);
        }
        if (!far || s.t > 0.85) {
          s.ph = 2;
          s.t = 0;
          s.n = 0;
          style("Hooked", 30 * L.length);
        }
      }
    }
  } else if (s.k === "knox") {
    const f = flat();
    if (!s.ph) {
      P.vel.x *= 1 - dt * 8;
      P.vel.z *= 1 - dt * 8;
      if (!P.ground) P.vel.y = Math.max(P.vel.y, -1);
      const h = P.pos.clone().addScaledVector(f, -0.3);
      h.y += 1.1;
      disc(QA, h, 0.12 + s.t * 0.9, 0.8, 0.12, 0.05);
      if (s.t > 0.2) {
        s.ph = 1;
        s.f = aimDir(V3());
        s.f.y = clamp(s.f.y, -0.5, 0.6);
        s.f.normalize();
        P.vel.copy(s.f).multiplyScalar(33);
        P.ground = false;
        P.air = 1;
        squash(5);
        AU.play("dash", 0.8, 0.7);
        AU.play("whoosh", 0.8, 0.6);
        FXV.ab = 2;
      }
    } else {
      P.vel.copy(s.f).multiplyScalar(33);
      P.inv = 0.1;
      ink(chest(), 2, 1);
      let end = s.t > 0.52 || (P.wall && s.t > 0.24);
      for (const e of EN) {
        if (e.dead || s.set.has(e) || e.c().distanceTo(chest()) - e.r > 1.7) continue;
        s.set.add(e);
        end = true;
        const p = e.c();
        e.hit(165 * HB_(), s.f.clone(), { sl: 3, p, mel: 1 });
        AU.play("haymaker", 1);
        ring(p, 3.4, [1, 0.7, 0.3], 0.28, 0);
        flash(p, [3, 1.6, 0.6], 14, 0.14);
        FXV.stop = 0.13;
        FXV.shake += 0.35;
        if (!e.big && !e.heavy && !e.dead) {
          e.vel.set(s.f.x * 30, Math.max(6, s.f.y * 30 + 5), s.f.z * 30);
          e.stun = 1.4;
          e.fly = 1.3;
        } else if (e.dead) e.vel.set(s.f.x * 24, 8, s.f.z * 24);
        for (const o of EN)
          if (o !== e && !o.dead && o.c().distanceTo(p) < 4 && V3().subVectors(o.c(), p).dot(s.f) > -0.5) {
            o.hit(70 * HB_(), s.f.clone(), { sl: 0, p: o.c(), mel: 1 });
            if (!o.big && !o.heavy) {
              o.vel.set(s.f.x * 16 + rnd(-4, 4), 8, s.f.z * 16 + rnd(-4, 4));
              o.stun = 1;
              o.fly = 0.8;
            }
          }
        style("Haymaker", 90);
      }
      if (end) {
        P.sigA = null;
        P.vel.multiplyScalar(0.22);
        P.vel.y = Math.max(P.vel.y, 4);
        P.hang = 1;
        P.dashN = dashMax();
        P.dj = djMax();
      }
    }
  } else if (s.k === "spine") {
    P.vel.x *= 1 - dt * 5;
    P.vel.z *= 1 - dt * 5;
    if (!P.ground) P.vel.y = Math.max(P.vel.y, 0.5);
    if (!s.ph && s.t > 0.16) {
      s.ph = 1;
      const o = chest(),
        T = EN.filter((e) => !e.dead && e.c().distanceTo(o) < 22 && los(o, e.c()))
          .sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))
          .slice(0, 10)
          .map((e) => e.c().sub(o).normalize());
      for (let i = T.length; i < 18; i++) {
        const a = (i / 18) * 6.283 + P.yaw;
        T.push(V3(Math.sin(a), rnd(-0.08, 0.16), Math.cos(a)).normalize());
      }
      for (const d of T) {
        const m = prop("spikep");
        m.scale.set(1.5, 1.5, 1.9);
        SC.add(m);
        PR.push({ k: "stake", p: o.clone().addScaledVector(d, 0.5), v: d.clone().multiplyScalar(64), t: 0, m, dmg: 105 * HB_(), b: 0 });
      }
      AU.play("thorns", 0.9);
      ring(o, 4.5, [0.9, 0.95, 1], 0.3, 0);
      flash(o, [2, 2.1, 2.6], 16, 0.15);
      FXV.stop = 0.07;
      FXV.shake += 0.25;
      squash(-5);
      for (const e of EN)
        if (!e.dead && e.c().distanceTo(o) < 3.4) {
          const d = e.c().sub(o).normalize();
          e.hit(60, d, { sl: 4, p: e.c(), mel: 1 });
          if (!e.big && !e.heavy) {
            e.vel.set(d.x * 9, 6, d.z * 9);
            e.stun = 0.8;
          }
        }
      for (const b of BL) if (b.foe && !b.heavy && b.p.distanceTo(o) < 6) parry(b);
      style("Crown of thorns", 70);
    }
    if (s.t >= s.d) P.sigA = null;
  } else if (s.k === "fang") {
    const e = s.e;
    if (!s.ph) {
      const d = e.c().sub(chest()),
        l = d.length();
      P.vel.copy(d.multiplyScalar(31 / l));
      P.vel.y += 1.6;
      P.ground = false;
      P.air = 1;
      P.inv = 0.1;
      if (e.dead) {
        P.sigA = null;
        return;
      }
      if (l < e.r + 1.15 || s.t > 0.7) {
        s.ph = 1;
        s.t = 0;
        AU.play("bite", 0.9);
      }
    } else {
      P.inv = 0.1;
      const f = flat(),
        c = e.c();
      if (e.dead && s.n < 1) {
        P.sigA = null;
        return;
      }
      if (!e.dead) {
        const y = Math.atan2(c.x - P.pos.x, c.z - P.pos.z);
        P.yaw += wrapA(y - P.yaw) * (1 - Math.exp(-dt * 16));
        warpTo(c.x - Math.sin(P.yaw) * (e.r + 0.62), e.big ? c.y - 1 : e.pos.y + 0.15, c.z - Math.cos(P.yaw) * (e.r + 0.62));
        e.stun = Math.max(e.stun, 0.3);
        if (!e.big && !e.heavy) e.vel.set(0, 0.4, 0);
      }
      P.vel.set(0, 0, 0);
      if (s.t > s.n * 0.1) {
        s.n++;
        AU.play("bite", 0.7, 1 + 0.06 * s.n);
        if (!e.dead) e.hit((e.boss ? 34 : 30) * HB_(), f.clone(), { sl: 0, p: c.clone().setY(c.y + 0.4), mel: 1 });
        blood(c.setY(c.y + 0.4), 16, V3(0, 1, 0));
        P.hp = Math.min(hpMax(), P.hp + 7);
        HD.got();
        FXV.shake += 0.08;
        style("Feast", 18);
      }
      if (s.n >= 6 || e.dead) {
        P.sigA = null;
        P.vel.set(-f.x * 7, 9.5, -f.z * 7);
        trick(1);
        P.dashN = dashMax();
        P.dj = djMax();
        P.hang = 1;
        if (!e.dead && !e.big && !e.heavy) {
          e.vel.set(f.x * 10, 3, f.z * 10);
          e.stun = 0.7;
        }
      }
    }
  } else if (s.k === "ash") {
    P.inv = 0.15;
    P.vel.set(0, 0, 0);
    for (let i = s.cuts.length - 1; i >= 0; i--) {
      const c = s.cuts[i],
        u = (G.time - c[2]) / 0.45;
      if (u < 1) {
        beam(QO, c[0], c[1], 0.05 * (1 - u), 0.02, 0.0, 0.03);
        beam(QA, c[0], c[1], 0.1 * (1 - u), 1, 0.9, 1, 0.01);
      }
    }
    for (const e of s.es)
      if (!e.dead) {
        const p = e.c();
        p.y += 1.4;
        bill(QO, p, 0.09, 1, 0.05, 0.12, 1);
      }
    s.nx -= dt;
    if (s.nx <= 0) {
      let e = null;
      while (s.n < s.es.length && (e = s.es[s.n++]).dead) e = null;
      if (e) {
        s.nx = 0.085;
        const a = chest(),
          c = e.c(),
          d = V3().subVectors(c, a).setY(0).normalize();
        warpTo(c.x + d.x * (e.r + 1.1), e.big ? c.y - 1 : e.pos.y + 0.05, c.z + d.z * (e.r + 1.1));
        s.cuts.push([a, chest(), G.time]);
        P.yaw = Math.atan2(d.x, d.z);
        P.byaw = P.yaw;
        P.slash = { n: s.n % 2, t: 0.05, d: 0.2, dm: 0, rg: 0, kb: 0, hits: 1, done: 1, set: new Set(), hit: true };
        AU.play("katana", 0.5, 1 + 0.08 * s.n);
        ink(a, 6, 2);
        e.stun = Math.max(e.stun, 1.1);
        s.done = s.done || [];
        s.done.push(e);
        FXV.ab = 1.2;
      } else if (!s.end) {
        s.end = 1;
        s.nx = 0.24;
      } else {
        P.sigA = null;
        AU.play("sheath", 0.9);
        FXV.comic = 0.16;
        FXV.stop = 0.12;
        FXV.shake += 0.2;
        HD.slashLine();
        for (const e of s.done || [])
          if (!e.dead) {
            const d = V3(rnd(-1, 1), 0.5, rnd(-1, 1)).normalize();
            e.hit(112 * HB_(), d, { sl: 0, p: e.c(), mel: 1 });
            blood(e.c(), 24);
          }
        style("Thousand cuts", 30 * (s.done || []).length);
        P.vel.set(0, 3, 0);
        P.hang = 1;
        P.dashN = dashMax();
        P.dj = djMax();
        P.inv = 0.35;
      }
    }
  }
}
function unstick() {
  for (let k = 0; k < 8; k++) {
    let ok = true;
    for (const b of near(P.pos.x, P.pos.z))
      if (
        !b.edge &&
        P.pos.x > b.x0 - 0.36 &&
        P.pos.x < b.x1 + 0.36 &&
        P.pos.z > b.z0 - 0.36 &&
        P.pos.z < b.z1 + 0.36 &&
        P.pos.y + 1.7 > b.y0 &&
        P.pos.y < b.y1 - 0.02
      ) {
        ok = false;
        const o = [
          [b.x0 - 0.38 - P.pos.x, "x"],
          [b.x1 + 0.38 - P.pos.x, "x"],
          [b.z0 - 0.38 - P.pos.z, "z"],
          [b.z1 + 0.38 - P.pos.z, "z"],
          [b.y1 + 0.02 - P.pos.y, "y"],
        ]
          .filter((q) => q[1] !== "y" || q[0] >= 0)
          .sort((a, c) => Math.abs(a[0]) - Math.abs(c[0]))[0];
        P.pos[o[1]] += o[0];
        break;
      }
    if (ok) break;
  }
}
// ---- finisher: spend the whole meter on one panel of black, white and red
function finisher() {
  if (EXEC.start()) return;
  if (ST.r < 4 || !P.alive || DU) return;
  const q = nearestFoe(16, 0.3);
  if (!q) return;
  const e = q.e;
  ST.pts = 120;
  const c = e.c(),
    d = V3().subVectors(c, chest()).normalize();
  P.pos.copy(c).addScaledVector(d.clone().setY(0).normalize(), -(e.r + 1.4));
  P.pos.y = Math.max(P.pos.y - (e.big ? 1 : 0.95), floorY(P.pos));
  keepIn(P);
  unstick();
  keepIn(P);
  P.op.copy(P.pos);
  P.inv = 0.8;
  P.slash = { n: 0, t: 0, d: 0.4, dm: 0, rg: 0, kb: 0, hits: 1, done: 1, set: new Set(), hit: true };
  FXV.comic = 0.42;
  FXV.stop = 0.4;
  AU.play(snd("finisher", "finish"), 1);
  HD.slashLine();
  e.hit(e.net ? 170 : e.boss ? e.mx * 0.16 + 260 : 9999, d, { sl: 0, p: c, fin: 1 });
  for (const o of EN) if (!o.dead && o !== e && o.c().distanceTo(c) < 7) o.hit(150, V3().subVectors(o.c(), c).normalize(), { sl: 0, p: o.c() });
  blood(c, 60, d);
  P.hp = Math.min(hpMax(), P.hp + 20);
  stats.score += 1000;
}
// ---------------------------------------------------------------- shooting. The shot leaves from the exact centre of the screen
const relT = () => 0.62 * (has("hand") ? 1.7 : 1) * (GN.mag > 90 ? 1.8 : GN.mag < 5 ? 1.2 : 1);
function reload() {
  if (P.rel > 0 || P.am[P.gi] >= GN.mag) return;
  P.rel = relT();
  P.bq = 0;
  playRel(P.gk, P.rel);
}
const TM = [];
const later = (t, f) => TM.push([t, f]);
const eyeO = () => (cs.at ? cs.at.clone() : CAM.position.clone());
function muzzle(L) {
  const g = RG.gun[L ? 1 : 0];
  return g.localToWorld(V3(0, 0.068, GN.mz));
}
const spreadNow = () => {
  let s = GN.spr * (GN.pel ? 1 : 0.7);
  if (GN.tight !== undefined) s = lerp(GN.spr, GN.tight, clamp(P.heat, 0, 1));
  const v = Math.hypot(P.vel.x, P.vel.z);
  return s * (P.zm > 0.5 ? 0.45 : 1) * (GN.pel ? 1 : 1 + Math.min(0.35, v * 0.02)) * (P.rail || P.tr ? 1.1 : 1);
};
// near misses bend onto the body. Never onto the head: that part is on you
function track(o, d, max, nr = 0) {
  let b = null;
  const hs = [];
  for (const e of EN) {
    if (e.dead || e.pop > 0.25) continue;
    const h = e.rayHit(o, d, max);
    if (h) hs.push({ e, ...h });
  }
  const aid = aidK();
  if (hs.length || aid <= 0) return hs;
  for (const e of EN) {
    if (e.dead || e.pop > 0.25) continue;
    const dist = e.c().distanceTo(o);
    if (dist > 85) continue;
    const q0 = 0.26 + Math.min(0.62, dist * 0.02),
      far = Math.min(2.2, 1 + nr / Math.max(1, dist)), // how much further the camera is from him than she is
      pad = (q0 * Math.max(0.5, GN.mg) * aid + 0.34) * far - 0.34,
      h = e.rayHit(o, d, max, pad);
    if (h) {
      const c = h.c || e.c(),
        k = V3().subVectors(c, o).normalize().angleTo(d);
      if ((!b || k < b.k) && los(o.clone().addScaledVector(d, 0.2), c)) b = { k, e, t: Math.max(0.2, c.distanceTo(o) - 0.2), head: false, bent: c };
    }
  }
  return b ? [b] : [];
}
function shoot() {
  if (P.shotCd > 0 || P.rel > 0 || !P.alive || P.swapT > 0) return;
  if (TW.k === "blades") {
    if (P.shotCd <= 0) {
      P.shotCd = 0.3;
      AU.play("empty", 0.6);
      HD.nope();
    }
    return;
  }
  if (P.mute > 0) {
    P.shotCd = 0.25;
    AU.play("empty", 0.6);
    return;
  }
  // the blade or the gun, never both: a swing is finished before the next shot
  if (P.slash) return;
  if (P.am[P.gi] <= 0) {
    P.bq = 0;
    reload();
    return;
  }
  const combo = G.time - P.lastHit < 0.5,
    L = GN.pose === "dual" && (P.side ^= 1);
  P.slash = null;
  P.am[P.gi]--;
  NET.shots++;
  if (P.aimT <= 0.05) P.aup = G.time; // her arms were down: they snap up now
  P.aimT = 3.4;
  P.shotCd = GN.rof;
  if (GN.burst) {
    if (P.bq <= 0) P.bq = GN.burst;
    P.bq--;
    if (P.bq <= 0) P.shotCd = GN.gap;
  }
  P.heat = Math.min(1.2, P.heat + GN.rof * 1.1);
  if (L) RG.recL = GN.kick * 2;
  else RG.recR = GN.kick * 2;
  if (!fpv()) RG.jolt(0, 0, -1, 3 + GN.kick * 34, L ? JB : JA);
  FXV.shake += GN.sh * (P.zm > 0.5 ? 0.4 : 0.7);
  P.kick = Math.min(0.09, P.kick + GN.kk * 0.011 * (P.zm > 0.5 ? 0.6 : 1));
  if (P.rel <= 0 && GN.rof < 0.1) P.yaw += rnd(-1, 1) * GN.kk * 0.0022;
  gunFire(P.gk, GN.rof < 0.1 ? 0.5 : 0.8);
  const mz = muzzle(L),
    bigF = GN.rof > 0.15,
    sc = GN.scope && P.zm > 0.5;
  flash(mz, [GN.col[0] * 2.2, GN.col[1] * 1.8, GN.col[2] * 1.6], 9, 0.07);
  if (!sc)
    parts.push({
      p: mz.clone(),
      v: V3(),
      t: 0,
      l: 0.045,
      s: (bigF ? 0.19 : 0.11) * (fpv() ? 0.34 : 1),
      c: fpv() ? [GN.col[0] * 0.8, GN.col[1] * 0.8, GN.col[2] * 0.7] : [GN.col[0], GN.col[1] * 0.9 + 0.1, GN.col[2] * 0.9 + 0.1],
      g: 0,
      add: 1,
      fl: 1,
    });
  if (!fpv()) sparks(mz, bigF ? 6 : 2, aimDir());
  if (!sc && GN.rof < 0.2 && !GN.proj)
    parts.push({
      p: mz.clone().addScaledVector(aimDir(), -0.25),
      v: V3(-Math.cos(P.yaw) * rnd(2, 4) + P.vel.x, rnd(2, 4), Math.sin(P.yaw) * rnd(2, 4) + P.vel.z),
      t: 0,
      l: 0.7,
      s: 0.018,
      c: [0.9, 0.6, 0.2],
      g: 14,
      str: 1,
    });
  const f = aimDir(V3()),
    rt = V3(-Math.cos(P.yaw), 0, Math.sin(P.yaw)),
    up = V3().crossVectors(rt, f);
  if (/shotgun|coachgun/.test(P.gk) && !P.ground && !P.rail) {
    P.vel.addScaledVector(f, -6);
    P.vel.y += 1;
  }
  const o0 = eyeO(),
    near_ = Math.max(0, V3().subVectors(chest(), o0).dot(f) - 0.35),
    boost = (P.rage > 0 ? 2 : 1) * (combo ? 1.5 : 1);
  if (GN.proj) {
    const o = o0.clone().addScaledVector(f, near_);
    // the camera line can come out on the far side of a wall she is hugging: then the shot starts at her
    if (!los(chest(), o)) o.copy(chest());
    let { t } = ray(o, f, 120);
    const h = track(o, f, t, near_).sort((a, b) => a.t - b.t)[0],
      tg = h ? h.bent || o.clone().addScaledVector(f, h.t) : o.clone().addScaledVector(f, t),
      tg_ = tg.distanceTo(mz),
      d = tg.sub(mz).normalize(),
      J = PJ[GN.proj],
      m = prop(J ? J.m : GN.pm || (GN.proj === "jack" ? "jackbox" : "spikep"));
    SC.add(m);
    PR.push({ k: GN.proj, p: mz, v: d.multiplyScalar(J ? J.v : GN.pv || (GN.proj === "jack" ? JACK_V : 95)), t: 0, m, dmg: GN.dmg * boost, b: 0, tap: GN.tap });
    // lobbed so that it comes down where the crosshair is, as far as the fuse lets it
    if (GN.proj === "jack") PR[PR.length - 1].v.y += 10 * Math.min(0.95, tg_ / JACK_V);
    if (combo) style("Slash shot", 45);
    if (P.am[P.gi] <= 0) later(0.2, () => P.am[P.gi] <= 0 && !P.rel && reload());
    return;
  }
  let any = false,
    head = false;
  const spr = spreadNow();
  for (let i = 0; i < (GN.pel || 1); i++) {
    const a = GN.pel ? (i / GN.pel) * 6.283 + rnd(0.5) : rnd(6.283),
      q = GN.pel ? (i === 0 ? 0 : Math.sqrt((i + 0.3) / GN.pel)) * spr : Math.sqrt(Math.random()) * spr,
      d = f
        .clone()
        .addScaledVector(rt, Math.cos(a) * q)
        .addScaledVector(up, Math.sin(a) * q)
        .normalize(),
      o = o0.clone().addScaledVector(f, near_); // the spread opens at her, not at the camera behind her
    if (!los(chest(), o)) o.copy(chest());
    let { t, hit } = ray(o, d, 150);
    const hs = track(o, d, t, near_);
    let bx = null;
    for (const p of PR)
      if (p.k === "jack") {
        const v = V3().subVectors(p.p, o),
          k = v.dot(d);
        if (k > 0 && k < t && v.addScaledVector(d, -k).length() < 0.5) bx = p;
      }
    if (bx) bx.t = 9;
    if (!hs.length) t = WRATH.shot(o, d, t); // the dragon stops a bullet, and remembers it
    hs.sort((a, b) => a.t - b.t);
    const use = GN.pierce ? hs : hs.slice(0, 1);
    let end = o.clone().addScaledVector(d, use.length && !GN.pierce ? use[0].t : t);
    if (use.length && use[0].bent && !GN.pierce) end = use[0].bent.clone();
    tracers.push({ a: mz.clone(), b: end, t: 0, l: GN.pierce ? 0.18 : 0.07, w: GN.pierce ? 0.04 : GN.rof < 0.06 ? 0.012 : 0.017, c: GN.col });
    for (const h of use) {
      any = true;
      let dm = GN.dmg * (h.head ? (GN.hs || 1.8) * (has("eye") ? 1.6 : 1) : 1) * boost * (sc ? 1.35 : 1);
      if (GN.pel) dm *= clamp(1.55 - h.t / 18, 0.25, 1);
      if (/^(dpblick|blick|nailer)$/.test(gunBase(P.gk))) dm *= clamp(1.45 - h.t / 45, 0.5, 1);
      if (h.head) head = true;
      const hp = h.bent || o.clone().addScaledVector(d, h.t);
      h.e.hit(dm, d.clone(), { head: h.head, p: hp, gun: 1, big: bigF });
      if (GN.stick && !h.e.dead) stickOn(h.e, hp);
      if (GN.push && !h.e.big && !h.e.heavy && !h.e.dead) {
        h.e.vel.addScaledVector(d, GN.push);
        h.e.vel.y += GN.pel ? 0.3 : 2;
        h.e.stun = Math.max(h.e.stun, 0.25);
      }
    }
    if (!use.length && hit) {
      for (const y of W.eyes) if (y.mad && y.g.position.distanceTo(end) < y.r * 2) y.mad(end.clone(), d), WRATH.eye(y);
      sparks(end, GN.pel ? 2 : 4, d.clone().negate());
      spray(end, 3, { v: 2, l: 0.5, s: 0.06, c: [0.1, 0.08, 0.13], g: 2 });
    }
  }
  if (any) {
    HD.mark(head);
    if (combo) style("Slash shot", GN.rof < 0.1 ? 12 : 45);
    else if (P.rail) style("Rail shot", GN.rof < 0.1 ? 4 : 18);
    else if (!P.ground) style(P.wallT > 0 ? "Wall shot" : P.slide > 0 ? "Slide shot" : "Air shot", GN.rof < 0.1 ? 4 : 16);
    else if (P.slide > 0) style("Slide shot", GN.rof < 0.1 ? 3 : 14);
    if (head) style("Headshot", GN.rof < 0.1 ? 8 : 35);
  }
  if (P.am[P.gi] <= 0) {
    P.bq = 0;
    later(0.2, () => P.am[P.gi] <= 0 && !P.rel && reload());
  }
}
// peanut butter: rounds stay on the body, and five of them go off together
function stickOn(e, p) {
  e.gum = (e.gum || 0) + 1;
  e.gumT = 2.5;
  if (e.gum >= GN.stick) {
    e.gum = 0;
    const c = e.c();
    AU.play("pop", 0.9, 1, c);
    ring(c, 2.6, [1, 0.6, 0.2], 0.25, 0);
    flash(c, [2.6, 1.3, 0.4], 12, 0.15);
    spray(c, 22, { v: 8, l: 0.6, s: 0.09, c: [0.55, 0.28, 0.08], g: 12 });
    for (const q of EN)
      if (!q.dead && q.c().distanceTo(c) - q.r < 2.8) {
        const d = V3().subVectors(q.c(), c);
        d.lengthSq() < 0.01 && d.set(0, 1, 0);
        q.hit(q === e ? 88 : 50, d.normalize(), { p: q.c(), ex: 1 });
        if (!q.big && !q.heavy) {
          q.vel.y = 6;
          q.stun = Math.max(q.stun, 0.6);
        }
      }
    FXV.shake += 0.1;
    style("Sticky", 30);
  }
}
// stakes and boxes
const JACK_V = 46;
const PR = []; // things that fly: v speed, g fall, r how fat, bl blast, bo bounces, sp spin
const PJ = {
  eye: { m: "eyep", v: 36, g: 9, r: 0.26, bo: 5 },
  rocket: { m: "rocketp", v: 62, g: 0, r: 0.34, bl: 2.7 },
  flare: { m: "flarep", v: 96, g: 0.8, r: 0.16, bl: 2.6 },
};
function flyPJ(q, dt) {
  const J = PJ[q.k];
  q.v.y -= J.g * dt;
  const L = q.v.length() || 1,
    d = q.v.clone().multiplyScalar(1 / L),
    w = ray(q.p, d, L * dt + J.r);
  let he = null,
    ht = w.t;
  for (const e of EN)
    if (!e.dead && e !== q.le) {
      const h = e.rayHit(q.p, d, ht, J.r);
      if (h) {
        ht = h.t;
        he = e;
        q.hd = h.head;
      }
    }
  const at = q.p.clone().addScaledVector(d, ht);
  if (he && !J.bl) {
    he.hit(q.dmg * (q.hd ? 1.6 : 1), d.clone(), { p: at, gun: 1, big: 1, head: q.hd, qt: q.k === "eye" });
    if (q.k === "eye") eyeBite(at, q.hd);
    HD.mark(q.hd);
    blood(at, 10, d.clone().negate());
    q.le = he;
  }
  if ((he || w.hit) && J.bl) {
    boom(at.addScaledVector(d, -0.1), J.bl, q.dmg);
    if (he) HD.mark(false);
    return true;
  }
  if (he || w.hit) {
    if (++q.b > J.bo) {
      spray(q.p, 14, { v: 5, l: 0.5, s: 0.08, c: [0.5, 0.0, 0.03], g: 12 });
      AU.play("squeak", 0.6, 0.8, q.p);
      return true;
    }
    if (!he) {
      q.p.addScaledVector(d, Math.max(0, w.t - J.r));
      q.le = null;
      const a = ["x", "y", "z"][w.hit.ax];
      q.v[a] = Math.abs(q.v[a]) * w.hit.s * 0.9;
    } else {
      q.v.multiplyScalar(-0.6);
      q.v.y = 6;
    }
    let n = null,
      nd = 15;
    for (const e of EN)
      if (!e.dead && e !== q.le) {
        const c = e.c(),
          l = c.distanceTo(q.p);
        if (l < nd && los(q.p, c)) {
          nd = l;
          n = c;
        }
      }
    if (n) q.v.copy(n.sub(q.p).normalize().multiplyScalar(J.v)).y += (J.g * nd) / J.v / 2;
    AU.play("bounce", 0.5, 1 + 0.1 * q.b, q.p);
    ring(q.p, 0.6, [1, 0.2, 0.2], 0.18, 0);
  } else q.p.addScaledVector(d, L * dt);
  if (J.bl) parts.push({ p: q.p.clone().addScaledVector(d, -0.25), v: V3(0, 0.6, 0), t: 0, l: 0.28, s: 0.09, c: [1, 0.45, 0.12], g: 0, add: 1 });
  q.m.position.copy(q.p);
  q.m.quaternion.setFromUnitVectors(Z, q.v.clone().normalize());
  return q.t > (J.bl ? 3 : 5);
}
function updPR(dt) {
  for (let i = PR.length - 1; i >= 0; i--) {
    const q = PR[i];
    q.t += dt;
    let kill = false;
    if (PJ[q.k]) kill = flyPJ(q, dt);
    else if (q.k === "stake") {
      if (q.stuck) {
        if (q.t > 5) kill = true;
      } else {
        q.v.y -= 5 * dt;
        const L = q.v.length(),
          st = L * dt,
          d = q.v.clone().multiplyScalar(1 / L),
          w = ray(q.p, d, st);
        let he = null,
          ht = w.t;
        for (const e of EN)
          if (!e.dead) {
            const h = e.rayHit(q.p, d, ht, 0.12);
            if (h) {
              ht = h.t;
              he = e;
              q.hd = h.head;
            }
          }
        if (he) {
          const c = he.c();
          he.hit(q.dmg * (q.hd ? 1.8 : 1), d, { p: q.p.clone().addScaledVector(d, ht), gun: 1, big: 1, head: q.hd, tap: q.tap });
          HD.mark(q.hd);
          const bw = ray(c, d, 5);
          if (bw.hit && !he.big && !he.dead && !he.heavy) {
            he.pos.copy(c).addScaledVector(d, Math.max(0, bw.t - 0.4));
            he.pos.y -= 0.95;
            he.pin = 1.8;
            he.stun = 1.8;
            he.vel.set(0, 0, 0);
            q.p.copy(c).addScaledVector(d, bw.t - 0.2);
            q.stuck = 1;
            q.t = 3.2;
            AU.play("pin", 1);
            style("Nailed", 60);
          } else kill = true;
        } else if (w.hit) {
          q.p.addScaledVector(d, w.t);
          q.stuck = 1;
          AU.play("pin", 0.5, 1.2, q.p);
          sparks(q.p, 6);
        } else {
          q.p.addScaledVector(d, st);
          beam(QA, q.p, q.p.clone().addScaledVector(d, -1.6), 0.03, 0.8, 0.7, 0.9, 0);
        }
        if (!q.stuck || q.t < 0.05) q.m.quaternion.setFromUnitVectors(Z, d);
      }
      q.m.position.copy(q.p);
    } else {
      q.v.y -= 20 * dt;
      for (const ax of ["x", "y", "z"]) {
        const d = V3();
        d[ax] = Math.sign(q.v[ax]) || 1;
        const st = Math.abs(q.v[ax]) * dt,
          h = ray(q.p, d, st + 0.16);
        if (h.hit) {
          q.v[ax] *= -0.42;
          if (ax === "y") {
            q.v.x *= 0.7;
            q.v.z *= 0.7;
          }
          if (Math.abs(q.v[ax]) > 1) AU.play("tick", 0.4, 0.8, q.p);
        } else q.p[ax] += q.v[ax] * dt;
      }
      const n = Math.floor(q.t / 0.34);
      if (n > q.b && n <= 3) {
        q.b = n;
        AU.play("crank", 0.9, 1 + 0.12 * n, q.p);
        ring(q.p, 0.7, [1, 0.4, 0.1], 0.2, 0);
      }
      for (const e of EN) if (!e.dead && q.t > 0.08 && e.c().distanceTo(q.p) < e.r + 0.6 && q.t < 0.9) q.t = 9;
      q.m.position.copy(q.p);
      q.m.position.y -= 0.15;
      q.m.rotation.y += q.v.x * dt * 0.6;
      q.m.rotation.z = Math.sin(q.t * 40) * 0.05 * n;
      q.m.scale.setScalar(0.8 + 0.07 * n);
      if (q.t > 1.22) {
        kill = true;
        AU.play("spring", 0.9, 1, q.p);
        const h = prop("jackhead");
        h.position.copy(q.p);
        h.lookAt(P.pos.x, q.p.y, P.pos.z);
        h.scale.setScalar(2);
        SC.add(h);
        gibs.push({ m: h, v: V3(0, 5, 0), w: V3(0, 3, 0), t: 0.9 });
        jackBoom(q.p, q.dmg);
      }
    }
    if (kill || q.p.y < -12) {
      SC.remove(q.m);
      PR.splice(i, 1);
    }
  }
}
function updP(dt) {
  const p = P;
  p.op.copy(p.pos);
  for (const k of ["shotCd", "dashCd", "inv", "rage", "swapT", "mute", "stunT", "flapT", "chainT", "upCd", "aimT", "roll", "fwd"]) if (p[k] > 0) p[k] -= dt;
  p.sig = Math.max(0, p.sig - dt);
  // one dash, and only the ground gives it back. Rails, walls, hooks and kills do not
  if (p.ground) p.dashN = dashMax();
  else if (p.alive && p.dashN > (p.dashK ?? 9)) p.dashN = p.dashK;
  p.dashK = p.alive ? p.dashN : 9;
  if (p.brk > 0 && (p.brk -= dt) <= 0) {
    p.brk = 0;
    arm(RG, p.gk, ME, false);
    AU.play("sheath", 0.7);
  }
  if (p.rel > 0) {
    p.rel -= dt;
    if (p.rel <= 0) {
      p.rel = 0;
      p.am[p.gi] = GN.mag;
    }
  }
  if (!I.fire || p.rel > 0) p.heat = Math.max(0, p.heat - dt * 2.2);
  p.kick *= Math.exp(-dt * 9);
  if (p.tr) {
    const q = p.tr;
    if (spinTick(q, dt, p.vel.y, p.pos.y - floorY(p.pos))) p.tr = null;
    q.t = q.u * q.d;
  }
  if (p.ff && (p.ff.t += dt) >= p.ff.d) p.ff = null;
  const free = p.alive && state === "play";
  // the intro: she can look round, nothing else
  if (p.hold > 0 && p.alive) {
    p.hold -= dt;
    for (const k of ["dash", "up", "slash", "sig", "fin", "rel", "swap", "grab", "jump", "fire", "block"]) if (I[k]) I[k] = 0;
    p.vel.set(0, 0, 0);
    animP(dt, V3(), 0);
    return;
  }
  if (DU) {
    duelTick(dt);
    animP(dt, V3(), 0);
    return;
  }
  if (EXEC.x) {
    EXEC.tick(dt);
    animP(dt, V3(), 0);
    return;
  }
  if (free) {
    if (I.jump) {
      p.jb = 0.13;
      I.jump = 0;
    }
    if (p.jb > 0) {
      p.jb -= dt;
      if (doJump()) p.jb = 0;
    }
    spinTurn(dt);
    if (I.dash) {
      I.dash = 0;
      doDash();
    }
    if (I.up) {
      I.up = 0;
      doSlash(true);
    }
    // pressed a moment too early: it waits for the next cut instead of being lost
    if (I.slash && !(G.time < (p.slNext || 0) && p.slNext - G.time < 0.2)) {
      I.slash = 0;
      doSlash(false);
    }
    if (I.sig) {
      I.sig = 0;
      doSig();
    }
    if (I.fin) {
      I.fin = 0;
      finisher();
    }
    if (I.rel) {
      I.rel = 0;
      reload();
    }
    if (I.swap) {
      const n = I.swap === 3 ? 1 - p.gi : I.swap - 1;
      I.swap = 0;
      if (n !== p.gi && !GUNG() && !(ME.hg && (p.hgn || 0) < 2)) {
        setGun(n);
        AU.play("ui", 0.5);
      }
    }
    if (I.grab) {
      I.grab = 0;
      if (p.rail) railFlip();
      else if (doGrab());
      else if (findRail(1)) p.railQ = 0.35;
      else if (findRail()) p.railQ = 0.35;
      else if ((p.railQ = 0.3)) opt.fd ? (I.dash = 1) : AU.play("tick", 0.35, 0.8);
    }
    // one button: the first moment sends things back, holding it guards. A quick tap still counts
    if (I.block && !p.blk0) p.blkH = G.time + 0.26;
    p.blk0 = I.block;
    const IB = I.block || G.time < (p.blkH || 0);
    if (IB && !p.block) p.blockT = G.time;
    p.block = IB && !p.slash && !p.sigA && p.stunT <= 0 ? 1 : 0;
    if (p.block) p.aimT = 0.4;
    const wz = I.zoom && !p.block && !p.slash && !p.sigA && p.rel <= 0 ? 1 : 0;
    p.zm = wz ? Math.min(1, p.zm + dt * 15) : Math.max(0, p.zm - dt * 12);
    if (wz) p.aimT = 0.4;
    if ((I.fire || p.bq > 0) && !p.block && !p.sigA && p.stunT <= 0) shoot();
  } else {
    p.block = 0;
    p.zm = 0;
    p.gb = 0;
    for (const k of ["jump", "dash", "slash", "up", "sig", "fin", "rel", "swap", "grab"]) I[k] = 0;
  }
  p.grCd = Math.max(0, (p.grCd || 0) - dt);
  {
    // is the crosshair on somebody?
    p.onE = 0;
    if (free && EN.length && !TOUCH) {
      const o = CAM.position,
        f = aimDir(V3());
      for (const e of EN) if (!e.dead && e.pop <= 0.25 && e.rayHit(o, f, 70, 0.22)) p.onE = 1;
    }
  }
  // one hook, then a breath: it only comes back once the pull is over
  if (!p.grab) p.gLock = Math.max(0, (p.gLock || 0) - dt * (p.ground || p.rail ? 1.6 : 1));
  if (G.time - p.hurtT > 4 && p.alive && !has("shadow")) p.ap = Math.min(50, p.ap + dt * 14);
  if (p.sigA && p.alive) sigTick(dt);
  const w = p.alive && p.stunT <= 0 ? wish() : V3(),
    sp = Math.hypot(p.vel.x, p.vel.z);
  p.sprint = (!TOUCH || Math.hypot(I.x, I.y) > 0.8) && w.lengthSq() > 0.2 && !p.block && p.zm < 0.3 && I.y > -0.2 ? 1 : 0;
  const top = (p.block ? 5 : p.zm > 0.4 ? 6 : p.sprint ? 13.6 : 9.2) * (p.rage > 0 ? 1.15 : 1) * (GN.spd || 1) * (p.mute > 0 ? 0.7 : 1);
  EMOTE.tick(dt, w);
  if (!p.emo && RG.fg) emoOff(RG);
  const EM = p.emo && EMO[p.emo.i];
  if (EM) {
    p.sprint = 0;
    EMOTE.drive(w, dt);
  }
  if (p.auto > 0) {
    p.auto -= dt;
    if (p.ground || (p.wallT <= 0 && p.auto < 0.3)) p.auto = 0;
    else if (w.lengthSq() < 0.1) w.set(p.ax, 0, p.az).normalize();
  }
  if (p.grab) grabTick(dt);
  else railTick(dt);
  grabHint(dt);
  if (!p.rail) AU.hold("grind", 0);
  if (!p.rail && !p.grab) {
    // slide: as long as the key is held
    if (!I.slide) p.noSl = 0;
    // hold it in the air: she comes down like a hammer. Let go before the floor and she only drops
    // higher up than a normal jump reaches it is a slam, lower down the key is for sliding on when you land
    if (!I.slide) p.gpk = !p.ground && p.pos.y - floorY(p.pos) > 2.7 ? 1 : 0;
    if (I.slide && p.gpk && !p.ground && p.alive && p.dashT <= 0 && !p.rail && !p.sigA && !p.grab && p.air > 0.1 && (p.gp > 0 || p.pos.y - floorY(p.pos) > 1.6)) {
      if (!p.gp) (AU.play("whoosh", 0.6, 0.7), (p.tr = null), (p.slash = null));
      p.gp = (p.gp || 0) + dt;
      p.vel.y = Math.max(-42, Math.min(p.vel.y, -8) - 85 * dt);
      const q = Math.exp(-dt * 3);
      p.vel.x *= q;
      p.vel.z *= q;
    } else if (!p.ground && p.gp) {
      p.vel.y = Math.max(p.vel.y, -9);
      p.gp = 0;
    }
    const wantS = I.slide && p.alive && !p.noSl;
    if (wantS && p.ground && p.dashT <= 0 && !p.sigA) {
      if (p.slide <= 0) {
        if (sp > 4.2) {
          p.slide = 0.01;
          p.roll = 0;
          const k = p.slBoost <= 0 ? Math.max(1, Math.min(1.45, 15.5 / sp)) : 1;
          p.vel.x *= k;
          p.vel.z *= k;
          p.slBoost = 0.7;
          squash(-3);
          AU.play("dash", 0.4, 0.75);
          style("Slide", 6, 1);
        } else p.slide = 0.01;
      } else p.slide += dt;
    } else if (p.slide > 0 && p.ground) {
      let head = false;
      for (const b of near(p.pos.x, p.pos.z))
        if (p.pos.x > b.x0 - 0.3 && p.pos.x < b.x1 + 0.3 && p.pos.z > b.z0 - 0.3 && p.pos.z < b.z1 + 0.3 && b.y0 < p.pos.y + 1.7 && b.y1 > p.pos.y + 1.1)
          head = true;
      if (!head) p.slide = 0;
    } else if (!p.ground && !wantS) p.slide = 0;
    if (p.slBoost > 0 && p.slide <= 0) p.slBoost -= dt;
    p.h = p.slide > 0 ? 0.66 : 1.78;
    if (p.sigA && p.sigA.k !== "mask");
    else if (p.dashT > 0) {
      p.dashT -= dt;
      p.vel.x = p.dashD.x * 26;
      p.vel.z = p.dashD.z * 26;
      if (has("horns"))
        for (const e of EN)
          if (!e.dead && !p.dset.has(e) && e.c().distanceTo(chest()) < e.r + 1.4) {
            p.dset.add(e);
            e.hit(46, p.dashD.clone(), { sl: 0, p: e.c(), mel: 1 });
            if (!e.big && !e.heavy) {
              e.vel.set(p.dashD.x * 6, 8, p.dashD.z * 6);
              e.stun = 0.8;
            }
            AU.play("hit", 0.9);
            style("Gored", 30);
          }
      if (p.dashT <= 0) {
        const k = I.slide ? 0.9 : p.sprint ? 0.66 : 0.52;
        p.vel.x *= k;
        p.vel.z *= k;
      }
    } else if (p.slide > 0 && p.ground) {
      const s = Math.hypot(p.vel.x, p.vel.z);
      // the longer it lasts the more the floor takes. Downhill keeps her going
      const dn = p.slope ? p.slope[0] * p.vel.x + p.slope[1] * p.vel.z > 0 : false;
      if (dn) p.slide = Math.min(p.slide, 0.4);
      if (s > 3.4) {
        const k = 1 - dt * (0.55 + (dn ? 0 : Math.max(0, p.slide - 0.45) * 2.6));
        p.vel.x *= k;
        p.vel.z *= k;
        const st = 9 * clamp(1.5 - p.slide, 0.25, 1);
        p.vel.x += w.x * st * dt;
        p.vel.z += w.z * st * dt;
        if (p.slope) {
          p.vel.x += p.slope[0] * 28 * dt;
          p.vel.z += p.slope[1] * 28 * dt;
        }
        const n = Math.hypot(p.vel.x, p.vel.z);
        if (n > 23) {
          p.vel.x *= 23 / n;
          p.vel.z *= 23 / n;
        }
        if (s > 8)
          for (const e of EN)
            if (!e.dead && !e.big && !e.heavy && e.stun <= 0 && e.c().distanceTo(chest()) < 1.5) {
              e.hit(26, V3(p.vel.x / s, 0.3, p.vel.z / s), { p: e.c(), mel: 1 });
              e.vel.set(p.vel.x * 0.4, 8, p.vel.z * 0.4);
              e.stun = 0.9;
              AU.play("thud", 0.8);
              style("Slide kick", 35);
            }
      } else {
        const f = 1 - Math.exp(-dt * 12);
        p.vel.x += (w.x * 2.7 - p.vel.x) * f;
        p.vel.z += (w.z * 2.7 - p.vel.z) * f;
      }
    } else if (p.ground) {
      const k = p.roll > 0 ? 1.2 : sp > top + 1 ? 3.6 : p.sprint ? 9 : 14,
        f = 1 - Math.exp(-dt * k),
        T = p.roll > 0 ? Math.max(top, Math.min(sp, 15)) : EM ? (p.emo.sp ?? EM.sp ?? 0) : top;
      if (p.roll > 0 && w.lengthSq() < 0.1);
      else {
        p.vel.x += (w.x * T - p.vel.x) * f;
        p.vel.z += (w.z * T - p.vel.z) * f;
      }
    } else {
      const c = Math.max(top * 0.98, sp);
      p.vel.x += w.x * 36 * dt;
      p.vel.z += w.z * 36 * dt;
      const s = Math.hypot(p.vel.x, p.vel.z);
      if (s > c) {
        p.vel.x *= c / s;
        p.vel.z *= c / s;
      }
    }
    // walls
    p.wallK -= dt;
    const onW = p.wallT > 0;
    let gr = (p.vel.y > 0 && I.jumpH ? 25 : p.vel.y > 0 ? 31 : 33) * (TW.k === "moon" ? 0.42 : 1);
    // air blades hold you up for a moment, on a budget
    if (p.slash && !p.ground && p.hang > 0 && !p.slash.dn && !p.bf) {
      gr = 8;
      p.hang -= dt;
    }
    if (p.dashT > 0) gr = 4;
    if (p.sigA && p.sigA.k !== "mask") gr = p.sigA.k === "vesper" ? (p.sigA.ph ? 0 : 16) : 0;
    p.glide = 0;
    if (has("wings") && I.jumpH && p.vel.y < -1.5 && !p.ground) {
      p.vel.y = -1.5;
      gr = 0;
      p.glide = 1;
    }
    // a wall right beside you while you fly past counts, you do not have to bump into it
    if (!p.ground && p.wallK <= 0.02 && p.alive && w.lengthSq() > 0.2 && p.dashT <= 0 && sp > 4 && p.run < 2) {
      let bd = 0.62;
      for (const b of near(p.pos.x, p.pos.z)) {
        if (b.edge || slim(b) || b.y1 - p.pos.y < 1.4 || b.y0 > p.pos.y + 0.5) continue;
        const inX = p.pos.x > b.x0 && p.pos.x < b.x1, inZ = p.pos.z > b.z0 && p.pos.z < b.z1;
        let nx = 0, nz = 0, d = 9;
        if (inZ) { nx = p.pos.x < b.x0 ? -1 : 1; d = (nx < 0 ? b.x0 - p.pos.x : p.pos.x - b.x1) - p.r; }
        else if (inX) { nz = p.pos.z < b.z0 ? -1 : 1; d = (nz < 0 ? b.z0 - p.pos.z : p.pos.z - b.z1) - p.r; }
        if (d < bd && d > -0.3 && p.vel.x * nx + p.vel.z * nz < 1.5) {
          bd = d;
          p.wn = { x: nx, z: nz, top: b.y1, b };
          p.wallK = 0.06;
        }
      }
    }
    if (!p.ground && p.wallK > 0 && p.wn && p.alive && w.lengthSq() > 0.2 && p.dashT <= 0 && !p.sigA) {
      const into = -(w.x * p.wn.x + w.z * p.wn.z),
        ta = V3(-p.wn.z, 0, p.wn.x);
      // which way along it: the keys say, or how you are already flying when you look nearly straight at it
      if (Math.abs(ta.x * w.x + ta.z * w.z) > 0.3 ? ta.x * w.x + ta.z * w.z < 0 : ta.x * p.vel.x + ta.z * p.vel.z < 0) ta.negate();
      const al = Math.max(ta.x * w.x + ta.z * w.z, ta.x * p.vel.x + ta.z * p.vel.z > 4.5 ? 0.31 : 0);
      // walls carry you sideways only, never straight up
      if (al > 0.3 && into > -0.35 && p.run < 2) {
        if (!onW) {
          p.vel.y = Math.max(p.vel.y, 2.8);
          style("Wall run", 14);
        }
        p.tr = null;
        p.run += dt;
        const s = clamp(sp, p.sprint ? 13.6 : 11, 17);
        p.vel.x = ta.x * s - p.wn.x * 1.5;
        p.vel.z = ta.z * s - p.wn.z * 1.5;
        // the speed of a jump does not turn into height here
        p.vel.y = clamp(p.vel.y, -1.2, 3.6);
        gr = 5;
        p.wallT = 0.1;
        p.wmode = p.wn.x * -Math.cos(p.yaw) + p.wn.z * Math.sin(p.yaw) > 0 ? "l" : "r";
      }
    }
    // after a while in open air you get heavy; a wall, a rail or a chain gives your legs back
    if (p.wallT > 0) p.airT = Math.min(p.airT, 3);
    {
      const hi = W.M.air || 28;
      if (p.pos.y > hi) p.airT = Math.max(p.airT, 6 + (p.pos.y - hi) * 0.3);
    }
    const tr = p.ground ? 0 : clamp((p.airT - 4.5) / 3, 0, 1);
    if (tr > 0) {
      gr = Math.max(gr, 33 + 8 * tr);
      p.vel.y = Math.min(p.vel.y, lerp(15, 1, tr));
    }
    p.wallT -= dt;
    p.vel.y -= gr * dt;
    if (p.vel.y < -38) p.vel.y = -38;
    // bodies are solid
    if (p.dashT <= 0 && !p.sigA && p.alive)
      for (const e of EN) {
        if (e.dead || e.pinned || Math.abs(e.c().y - p.pos.y - 0.9) > 1.5 + (e.big ? 1 : 0)) continue;
        const x = e.pos.x - p.pos.x,
          z = e.pos.z - p.pos.z,
          l = Math.hypot(x, z) || 0.01,
          m = e.r + (opt.fp ? 1.0 : 0.55);
        if (l > m) continue;
        const nx = x / l,
          nz = z / l,
          vn = p.vel.x * nx + p.vel.z * nz;
        if (vn > 0) {
          p.vel.x -= nx * vn;
          p.vel.z -= nz * vn;
        }
        const o = (m - l) * 12;
        if (e.big || e.heavy) {
          p.vel.x -= nx * o * 0.5;
          p.vel.z -= nz * o * 0.5;
        } else {
          e.vel.x += nx * o * 0.6;
          e.vel.z += nz * o * 0.6;
          p.vel.x -= nx * o * 0.12;
          p.vel.z -= nz * o * 0.12;
        }
      }
    const was = p.ground,
      vy = p.vel.y,
      hs = Math.hypot(p.vel.x, p.vel.z);
    moveBody(p, dt);
    if (p.wall && !p.ground) {
      const b = p.wall;
      if (slim(b.b));
      else if (b.top - p.pos.y > 0.5 && !b.b.edge) {
        p.wallK = 0.14;
        p.wn = b;
      } else if (p.vel.y < 4 && w.x * -b.x + w.z * -b.z > 0.4 && !b.b.edge) {
        p.vel.y = 6.4;
        p.tr = null;
      }
    }
    if (p.ground && p.gp) {
      if (!was && p.gp > 0.1 && I.slide) groundPound(vy);
      p.gp = 0;
    }
    if (p.ground) {
      // cars, drums, canvas and ropes throw you
      if (p.on && p.on.bn && vy < -3.5 && !I.slide && p.alive) {
        const k = p.on.bn;
        p.vel.y = clamp(-vy * 0.62 + 6.5, 12, 17.5) * k;
        const q = Math.max(hs, 9);
        if (w.lengthSq() > 0.1) {
          p.vel.x = w.x * q;
          p.vel.z = w.z * q;
        }
        p.ground = false;
        p.air = 1;
        p.airT = 0;
        p.dashN = dashMax();
        p.dj = djMax();
        p.hang = 1;
        p.climb = p.run = 0;
        squash(-7);
        P.ast = pick([0, 1, 2, 3]);
        trick(pickT([0, 1, 2, 3, 4, 7, 8, 6]), 0.66);
        AU.play("bounce", 0.8, rnd(0.92, 1.1));
        ring(p.pos, 1.6, [1, 0.4, 0.7], 0.25);
        if (p.on.car) p.on.car.hop = 1;
        style("Bounce", 16);
      } else {
        if (!was && vy < -6) {
          squash(clamp(vy * 0.42, -11, -2));
          AU.play("land", clamp(-vy / 30, 0.2, 0.7));
          if (vy < -20) FXV.shake += 0.08;
          if (vy < -15 && hs > 7 && !I.slide && !p.slash && p.aimT <= 0) {
            p.roll = 0.44;
            p.ff = { t: 0, d: 0.4, k: 1, s: 0 };
            style("Roll", 6, 1);
          } else if (!p.slash && !I.slide) p.land = { t: 0, d: vy < -17 ? 0.55 : vy < -11 ? 0.36 : 0.22, k: vy < -17 ? 1 : clamp((-vy - 5) / 14, 0.18, 0.7) };
          if (vy < -17) ring(p.pos, 1.7, [0.8, 0.7, 0.8], 0.25);
          for (let i = 0; i < 5; i++)
            parts.push({
              p: p.pos.clone().setY(p.pos.y + 0.05),
              v: V3(rnd(-3, 3), rnd(0.5, 1.5), rnd(-3, 3)),
              t: 0,
              l: 0.35,
              s: 0.08,
              c: [0.3, 0.26, 0.36],
              g: 1,
            });
        }
        p.air = p.airT = 0;
        p.dashN = dashMax();
        p.dj = djMax();
        p.climb = p.run = 0;
        p.hang = 1;
        p.tr = null;
      }
    } else {
      p.air += dt;
      p.airT += dt;
      p.roll = 0;
    }
    // chains fling you, but only when you asked with F
    p.chQ = Math.max(0, (p.chQ || 0) - dt);
    for (const c of W.chains)
      if ((p.chQ > 0 || p.railQ > 0) && c.cd <= 0 && !p.ground && p.alive && Math.hypot(p.pos.x - c.x, p.pos.y + 1.2 - c.y, p.pos.z - c.z) < 2.1) {
        c.cd = 0.8;
        p.chQ = p.railQ = 0;
        const f = aimDir(V3());
        const w2 = w.lengthSq() > 0.1 ? w : f;
        p.vel.set(w2.x * 17, 12.5, w2.z * 17);
        p.dashN = dashMax();
        p.dj = djMax();
        p.hang = 1;
        p.climb = p.run = 0;
        p.airT = Math.min(p.airT, 3);
        trick(pickT([0, 3, 4, 5, 7]), 0.64);
        AU.play("chain", c.fx ? 0.4 : 0.9);
        ring(V3(c.x, c.y, c.z), 1.6, [1, 0.1, 0.2], 0.3, 0);
        if (c.fx === "gong") {
          c.cd = 2.2;
          AU.play("gong", 1);
          FXV.shake += 0.6;
          for (let i = 1; i < 5; i++) setTimeout(() => ring(V3(c.x, c.y + 1, c.z), 3 + i * 3.4, [1, 0.25 / i, 0.1], 0.55, 0), i * 110);
          style("Rang the bell", 120);
        } else style("Chain swing", 30);
      }
  }
  if (W.pool !== null && p.pos.y < W.pool + 0.3 && W.M.left) {
    // off the train: it does not wait
    if (p.alive) {
      p.rail = null;
      p.inv = 0;
      p.pos.y = W.pool + 0.3;
      p.vel.set(p.vel.x * 0.3, 5, -W.M.left);
      AU.play("thud", 1, 0.8);
      style("Left behind", 1);
      hurtP(999, null);
    } else (p.pos.y = W.pool + 0.3), (p.vel.y = Math.max(p.vel.y, 0)), (p.vel.z = -W.M.left);
  } else if (W.pool !== null && p.pos.y < W.pool + 0.3) {
    hurtP(20, null);
    p.vel.y = 19;
    p.rail = null;
    p.ground = false;
    p.air = 1;
    p.airT = 0;
    p.dashN = dashMax();
    p.dj = djMax();
    blood(p.pos.clone(), 24, V3(0, 1, 0));
    AU.play("gore", 0.7);
  }
  if (TW.k === "floor" && p.ground && p.pos.y < TW.y && p.alive) {
    TW.a = (TW.a || 0) + dt;
    if (TW.a > 0.22) {
      TW.a = 0;
      p.inv = 0;
      hurtP(7, null);
      p.vel.y = 11;
      p.ground = false;
      p.air = 1;
      blood(p.pos.clone(), 8, V3(0, 1, 0));
    }
  }
  keepIn(p);
  // slipped under the lowest floor there is: back on top, right where she was
  if (W.M && W.M.pit !== undefined && p.pos.y < W.M.pit - 0.7) {
    p.rail = null;
    p.pos.y = 0.1;
    p.vel.y = 0;
  }
  if (p.pos.y < -14) {
    p.rail = null;
    p.pos.set(W.M.spawn[0], 3, W.M.spawn[1]);
  }
  heelTick(dt);
  if (p.slash) {
    const s = p.slash;
    s.t += dt;
    p.aimT = Math.max(p.aimT, 0.35);
    const HW = !s.up && !s.dn && !fpv() && (HV_HIT[ME.blade] || 0)[s.n],
      w0 = s.d * (HW ? HW[0] : s.n === 6 ? 0.2 : 0.16),
      w1 = s.d * (HW ? HW[1] : s.hits > 1 ? 0.95 : 0.62);
    if (s.t > w0 && s.t < w1) {
      if (s.hits > 1) {
        const n = Math.floor((s.t - w0) / ((w1 - w0) / s.hits));
        if (n >= s.done) {
          s.done = n + 1;
          s.set.clear();
          slashHit();
        }
      } else slashHit();
    }
    if (p.slash && s.t >= s.d) {
      p.slash = null;
      p.slashEnd = G.time;
      // the bat stays on her shoulder
      if (ME.blade === "nailbat") ((p.bsh = 1), I.fire || (p.aimT = 0));
    }
  }
  animP(dt, w, sp);
}
const FPH = [0, 1, 2, 3, 4, 8, 9, 10, 14, 15, 16],
  FPL = [8, 9, 10, 14, 15, 16];
const fpv = () => !P.emo && (opt.fp || (P.zm > 0.5 && GN.scope)) && state === "play" && P.alive && !DU && !(P.sigA && /ash|fang/.test(P.sigA.k));
const rootQ = new T3.Quaternion();
P.aq = [0, 1, 2].map(() => new T3.Quaternion());
function animP(dt, w, sp) {
  const r = RG,
    p = P,
    fp = fpv(),
    sl = p.slash,
    melee = !!sl || (!!p.sigA && p.sigA.k !== "mask" && p.sigA.k !== "spine"),
    aiming = p.aimT > 0 || p.block || p.zm > 0.1 || melee || !!p.sigA || fp,
    gb = p.grab;
  r.zero();
  // dying hides all of her: bring back every bone, the arms too
  r.hid.fill(0);
  if (fp) for (const i of FPH) r.hid[i] = 1;
  if (has("hand")) r.hid[B.haL] = 1;
  r.mesh.visible = true;
  for (const m of [r.sw, r.sw2]) if (m) m.visible = true;
  r.recR *= Math.exp(-dt * 16);
  r.recL *= Math.exp(-dt * 16);
  r.mat.uniforms.uDis.value = 0;
  // which way does the body face? Where she runs, unless she's busy killing somebody
  const mv = p.rail ? p.rail.v : sp,
    va = Math.atan2(p.vel.x, p.vel.z);
  let want = p.byaw,
    back = 1;
  if (gb && !fp) {
    if (Math.hypot(gb.at.x - p.pos.x, gb.at.z - p.pos.z) > 0.6) want = Math.atan2(gb.at.x - p.pos.x, gb.at.z - p.pos.z);
  } else if (fp || melee || DU || p.block) want = p.yaw;
  else if (p.emo && p.emo.fa !== undefined) want = p.emo.fa;
  else if (p.rail && p.rail.u < 0.5 && !p.rail.fl) want = p.yaw; // on a rail she looks where you look, only her feet follow the line
  else if (mv > 1) {
    const a = wrapA(va - p.yaw);
    // knocked back: she backs off facing whoever did it instead of turning round
    const hop = (p.dashT > 0 || p.fwd > 0) && Math.abs(a) > 2.05; // she never turns her back on a hop away
    if (!aiming && G.time - (p.hurtT ?? -9) < 0.5 && w.lengthSq() < 0.1) want = p.byaw;
    else if (!aiming && !hop) want = va;
    else {
      p.bk = Math.abs(a) > (p.bk ? 1.75 : 2.05);
      const q = p.bk ? wrapA(a - Math.PI) : a;
      want = p.yaw + clamp(q, -1.35, 1.35) * 0.8;
    }
  } else if (!p.emo && aiming) want = p.yaw; // she keeps looking where he left her until there is something to shoot
  p.turn = mv <= 1 && !aiming && Math.abs(wrapA(want - p.byaw)) > 0.12;
  if (!p.tr || aiming) p.byaw += wrapA(want - p.byaw) * (1 - Math.exp(-dt * (melee ? 30 : gb ? 18 : aiming ? 16 : p.turn ? 8 : 11)));
  if (fp) p.byaw = p.yaw;
  const itn = window.introTurn ? introTurn() : null; // the story opening turns the whole of her, arms and gun included
  if (itn !== null) p.byaw = p.yaw + itn;
  const tw = itn !== null ? 0 : clamp(wrapA(p.yaw - p.byaw), -1.7, 1.7),
    td = tw * 57.3;
  r.tw = aiming && !melee && !p.block && !gb ? tw : 0;
  r.root.rotation.set(0, p.byaw, 0);
  r.stiff = fp ? 1 : 0;
  const S = fp ? 1 : BIG;
  r.root.scale.setScalar(S);
  r.place(p.pos.x, p.pos.z, p.byaw, S);
  r.sp = sp;
  const c = Math.cos(p.byaw),
    s = Math.sin(p.byaw),
    lx = p.vel.x * c - p.vel.z * s,
    lz = p.vel.x * s + p.vel.z * c,
    l = Math.hypot(lx, lz) || 1;
  let mx = lx / l,
    mz = lz / l,
    gnd = p.ground,
    k = 17;
  const ay = fp ? 0 : Math.sin(p.pit),
    az = fp ? 1 : Math.cos(p.pit);
  // lean into the turn
  const acc = p.pvx === undefined ? 0 : ((p.vel.x - p.pvx) * c - (p.vel.z - p.pvz) * s) / dt;
  p.pvx = p.vel.x;
  p.pvz = p.vel.z;
  p.lean = lerp(p.lean, clamp(acc * 0.55, -22, 22) * (p.ground && p.slide <= 0 ? 1 : 0.3), 1 - Math.exp(-dt * 9));
  if (!p.alive) {
    p.deadT += dt;
    if (p.boom) {
      p.boom = 0;
      r.stiff = 0;
      r.root.position.copy(p.dp);
      r.root.rotation.set(0, p.byaw, 0);
      r.root.scale.setScalar(BIG);
      p.gb0 = burst(r, p.dd, { pow: 0.72, vel: p.vel, keep: (p.dg = []) });
      // the gun she was holding goes flying, a new one is made when she comes back
      for (const m of [...r.gun, r.sw, r.sw2]) {
        if (!m || !m.visible) continue;
        const g = new T3.Mesh(m.geometry, m.material.clone());
        g.frustumCulled = false;
        m.getWorldPosition(g.position);
        m.getWorldQuaternion(g.quaternion);
        g.scale.setScalar(BIG);
        SC.add(g);
        addGib({ m: g, v: V3(p.dd.x * 5 + rnd(-3, 3), rnd(5, 8), p.dd.z * 5 + rnd(-3, 3)), clean: 1 });
      }
    }
    r.hid.fill(1);
    r.mesh.visible = r.root.visible = false;
    for (const m of [...r.gun, r.sw, r.sw2, ...(r.deck || [])]) if (m) m.visible = false;
    if (r.tm) r.tm.visible = false;
    return;
  }
  if (DU) {
    const u = DU.sw / 0.42;
    r.tag = "duel";
    POSE.air(r, -2);
    r.rot(B.root, 1, 0, 0, 14);
    if (u > 1.15 && !DU.over && !ME.fist) POSE.lock(r, G.time, ME.two);
    else meleePose(r, ME.fist ? 5 : DU.i % 2, clamp(u * 0.7 + 0.05, 0.05, 1), 0, ME.two, DU.i % 2);
    r.solve(dt, 30, false);
    placeWeapons(r, 0, 1, true, false);
    trail(r, u < 0.9, [1, 0.4, 0.5]);
    deck(r, dt, false);
    tailP(dt);
    return;
  }
  if (p.bsh && (ME.blade !== "nailbat" || I.fire || p.block || p.zm > 0.1 || p.rel > 0 || p.aimT > 0 || p.emo || gb || p.sigA || !p.alive || ME.fist || !r.sw)) p.bsh = 0;
  const bsh = !!p.bsh && !fp && !melee;
  let free = !aiming && !p.rel,
    own = false,
    rtb = 0,
    arms = 1,
    spin = 0;
  const accF = p.pvs === undefined ? 0 : (sp - p.pvs) / dt;
  p.pvs = sp;
  p.afx = lerp(p.afx, clamp(accF * 0.5, -20, 24) * (p.ground && p.slide <= 0 ? 1 : 0), 1 - Math.exp(-dt * 8));
  if (!p.ground || sp > 1 || aiming || w.lengthSq() > 0.02 || p.slide > 0) {
    // anything she is told to do ends what she was doing with her hands
    p.idle = 0;
    if (p.fid) p.idOut = G.time;
    p.fid = null;
  }
  else p.idle += dt;
  p.still = !p.ground || sp > 1 || aiming || p.slide > 0 ? 0 : (p.still || 0) + dt;
  p.fph = !p.ground && p.vel.y < -8 ? (p.fph || 0.01) + dt * 9.5 : 0;
  if (p.skid > 0 && (p.skid -= dt) <= 0) p.skid = 0;
  if (
    p.ground &&
    p.slide <= 0 &&
    p.roll <= 0 &&
    p.dashT <= 0 &&
    !p.land &&
    sp > 5.5 &&
    !p.skid &&
    p.alive &&
    (w.lengthSq() < 0.1 || (w.x * p.vel.x + w.z * p.vel.z) / sp < -0.35)
  ) {
    p.skid = 0.42;
  } else if ((p.skid && w.lengthSq() > 0.1 && sp > 1 && (w.x * p.vel.x + w.z * p.vel.z) / sp > 0.5) || !p.ground) p.skid = 0;
  // leaving the floor and meeting it again. The foot that carries her pushes, the other knee goes first
  const was = p.agr,
    on = p.ground;
  p.agr = on;
  p.jt = (p.jt ?? 9) + dt;
  if (was && !on && p.vel.y > 4 && !p.rail) {
    const u = p.ph / 6.2832 - Math.floor(p.ph / 6.2832);
    p.push = p.mo === "gait" ? (u < 0.5 ? 0 : 1) : p.push ? 0 : 1;
    p.lead = p.push ? 1 : -1;
    p.jt = 0;
    p.jy = p.pos.y - p.vel.y * dt;
    r.bump(-Math.min(8, p.vel.y * 0.72));
  }
  if (!was && on) {
    r.bump(Math.max(-6.5, (p.lvy || 0) * 0.38));
    p.fresh = 1;
  }
  p.lvy = p.vel.y;
  if (!on && p.lead === undefined) p.lead = 1;
  const W_ = p.wallT > 0,
    DS = p.dashT > 0 || (p.fwd > 0 && !on),
    crouch = p.slide > 0 && on && sp <= 4,
    walk =
      on &&
      !crouch &&
      !(p.emo && !fp) &&
      !p.rail &&
      !gb &&
      !W_ &&
      p.roll <= 0 &&
      !DS &&
      !(p.slide > 0 && sp > 4) &&
      !(p.skid && !aiming && !sl) &&
      sp > (p.mo === "gait" ? 0.5 : 0.8) &&
      !(p.land && p.land.k > 0.5 && sp < 4.5 && !aiming) &&
      !(sl && sp < 5);
  if (walk) {
    if (p.mo !== "gait") {
      if (p.fresh && !r.fl[0].on && !r.fl[1].on) {
        const a = r.p[B.ftL],
          b = r.p[B.ftR];
        p.ph = (a.x - b.x) * mx + (a.z - b.z) * mz >= 0 ? 0 : Math.PI;
      } else if (p.was0 === "idle") {
        const a = r.p[B.ftL],
          b = r.p[B.ftR],
          f = (a.x - b.x) * mx + (a.z - b.z) * mz;
        p.ph = (Math.abs(f) > 0.05 ? f > 0 : mx <= 0) ? 0.7 : 0.7 + Math.PI;
      } else p.ph = matchPh(r, Math.max(sp, 2), mx, mz, S);
      p.stepPh = Math.floor(p.ph / Math.PI);
    }
    p.ph += dt * gaitW(sp, r.U * S);
  } else if (W_) p.ph += dt * (p.wmode === "up" ? 17 : gaitW(Math.max(sp, 9), r.U * S));
  p.mo = walk ? "gait" : W_ ? "wall" : "";
  p.fresh = 0;
  p.was0 = "";
  if ((walk && sp > 2) || W_) {
    const q = Math.floor(p.ph / Math.PI);
    if (q !== p.stepPh) {
      p.stepPh = q;
      AU.play("step", p.sprint ? 0.34 : 0.24, p.sprint ? 0.9 : 1);
    }
  }
  // the air dash goes round once, and finishes the turn after the push is over
  if (p.dashT > 0 && p.ds && !aiming && !(p.dst < 0.4) && p.dashT > 0.12) {
    // only with room to finish it, near the floor it stays a plain dash
    p.ds = 0;
    if (p.pos.y - floorY(p.pos) > 0.95 - 0.12 * p.vel.y) p.dst = 0;
  }
  if (p.dst < 0.4 && !on && !p.tr && !p.rail && !gb && !W_) p.dst += dt;
  else p.dst = 9;
  const run = sst(clamp((sp - 8.5) / 5, 0, 1)),
    pist = GN.pose === "dual" || GN.pose === "pistol",
    look = clamp(td, -72, 72) - (r.tw ? td * 0.62 : 0);
  if (!fp) {
    if (p.sigA && p.sigA.k === "vesper") {
      r.tag = "sv" + p.sigA.ph;
      POSE.air(r, p.sigA.ph ? -9 : 8);
    } else if (p.sigA && (p.sigA.k === "fang" || (p.sigA.k === "knox" && p.sigA.ph))) {
      r.tag = "sf" + p.sigA.ph;
      POSE.air(r, 6);
      r.rot(B.root, 1, 0, 0, p.sigA.ph && p.sigA.k === "fang" ? 20 : 62);
      gnd = false;
    } else if (gb) {
      const h = Math.sin(p.byaw),
        q = Math.cos(p.byaw),
        dx = gb.at.x - p.pos.x,
        dy = gb.at.y - p.pos.y - 1.3,
        dz = gb.at.z - p.pos.z,
        L = Math.hypot(dx, dy, dz);
      r.tag = "grab";
      own = true;
      gnd = false;
      k = 30;
      if (L > 0.5) p.gd = [(dx * q - dz * h) / L, dy / L, (dx * h + dz * q) / L];
      const g = p.gd || [0, 0.3, 1];
      POSE.grab(r, g[0], g[1], g[2], clamp(gb.t / gb.d, 0, 1), gb.k === "rail" ? (gb.u ? "hang" : "rail") : gb.k);
    } else if (p.rail) {
      const q = p.rail;
      own = true;
      gnd = false;
      k = 26;
      r.tag = "grind";
      if (q.fl) {
        r.tag = "rflip" + q.fl.to;
        const u = clamp(q.fl.t / q.fl.d, 0, 1);
        if (q.fl.to) {
          POSE.air(r, lerp(2, -7, u), p.ast);
          r.rot(B.root, 1, 0, 0, 55 * u);
        } else POSE.trick(r, 0, 0.1 + 0.9 * u, 0, 1);
        k = 36;
      } else if (q.u > 0.5) {
        const m = hangM(), am = aiming && !melee && !p.block;
        r.tag = "hang" + (m === 3 ? 3 : "");
        r.hgl = m === 4 ? Math.max(0.2, q.hl || 0) / BIG : 0;
        hangPose(r, m, G.time, q.ph, q.b, am || melee || p.block, BIG);
        if (am && m !== 3) {
          r.tw = tw; // the hang pose clears the twist: put it back or the gun arm stays with her hips, off to the side or behind
          r.limb(B.uaL, B.laL, [0.2, ay - 0.05, az], [-0.02, ay + r.recR, az]);
          r.aim1 = 1;
        }
      } else if (q.tk) {
        r.tag = "rt" + q.tk.n;
        railDir(r, p.vel, p.byaw);
        rtb = POSE.railTrick(r, q.tk.n, q.tk.t / q.tk.d, q.t, q.b);
        k = 26;
      } else railDir(r, p.vel, p.byaw), POSE.grind(r, q.t, q.b);
      // the turn round is a full roll
      const rv = (G.time - (q.rev ?? -9)) / REV_T;
      if (rv >= 0 && rv < 1) (r.rot(B.root, 0, 0, 1, 360 * sst(rv)), (k = 40));
    } else if (p.emo) {
      const e = EMO[p.emo.i];
      // whatever she was toying with is put away first. This was why her arms did not follow and why a blade was in the way
      if (p.fid) (idleOff(r), (p.fid = null));
      p.idle = 0;
      p.ph += dt * emoW(e, sp, r.U * S) * (e.back && mz > 0 ? -1 : 1);
      emoPose(r, p.emo.i, { t: p.emo.t, sp: sp > 0.5 ? sp : 0, mx, mz, ph: p.ph, S });
      own = true;
      free = true;
      k = e.st ? 38 : 24;
    } else if (p.roll > 0) {
      r.tag = "roll";
      POSE.roll(r, 1 - p.roll / 0.44);
      free = false;
      own = true;
      k = 40;
    } else if (p.gp > 0 && !on) {
      r.tag = "pound";
      POSE.pound(r, p.gp);
      free = false;
      own = true;
      k = 42;
    } else if (p.slide > 0 && on) {
      // the first moment is a dive, after that she is flat and pulls herself along
      const u = crouch ? 0 : clamp(sp / 9, 0.35, 1),
        rev = !crouch && aiming && !melee && mz < (p.rev ? -0.1 : -0.35);
      p.rev = rev;
      r.tag = rev ? "floorb" : "floor";
      if (crouch) p.ph += dt * sp * 2.6;
      p.lay = (p.lay || 0) + dt;
      // down through her knees first, then flat: one movement, not two
      if (rev) POSE.backslide(r, G.time, u);
      else if (!crouch) POSE.slide(r, G.time);
      else if (crouch && !fp && p.lay < 0.15) POSE.crouch(r);
      else POSE.prone(r, p.ph, crouch ? clamp(sp / 1.5, 0, 1) : 0, u);
      own = true;
      k = lerp(crouch ? 8 : 12, 20, sst(p.lay / 0.55));
    } else if (DS && (p.dashT > 0 || p.dst > 0.4)) {
      const u = clamp(1 - Math.max(0, p.dashT) / 0.17, 0, 1);
      const rev = mz < -0.35 && !melee;
      r.tag = rev ? "dashb" : "dash";
      if (rev) POSE.backdash(r, mx, u);
      else POSE.dash(r, mx, mz, u);
      if (on) {
        r.gait = 1;
        r.off.y = -0.03;
        r.mn = 0.09;
      }
      if (p.dst < 0.4 && !rev) POSE.drill(r, mx, mz, p.dst);
      own = true;
      k = 30;
    } else if (W_) {
      own = true;
      if (p.wmode === "up") {
        r.tag = "climb";
        POSE.climb(r, p.ph);
        r.ff = r.fa = 0.9;
      } else {
        const q = p.wn.x * -c + p.wn.z * s > 0 ? 1 : -1;
        r.tag = "wall" + q;
        POSE.wall(r, p.ph, q, mz, Math.max(sp, 9) / S);
        r.rot(B.head, 0, 1, 0, clamp(td, -60, 60) * 0.7);
      }
      gnd = false;
      k = 20;
    } else if (!on) {
      const go = p.jt < 9 && sp > 2,
        vy = p.vel.y;
      r.tag = "air";
      const T = p.tr,
        tk = POSE.flight(r, { dt, vy, st: p.ast, lead: p.lead, run: go && vy > -13, ph: p.fph, n: T ? T.n : -1, u: T ? T.u : 0, mx: T ? T.mx : 0, mz: T ? T.mz : 1 }),
        rd = T ? sst((T.u - 0.8) / 0.18) : 1;
      POSE.airDir(r, dt, mx, mz, sp, vy, 1 - tk);
      // long enough off everything, on the way down and high enough: she is falling, not hopping
      if (G.time - (p.fallAt ?? -9) > 0.15) p.fallT = 0;
      p.fallAt = G.time;
      p.fallT += dt;
      p.fallK = lerp(p.fallT > dt ? p.fallK || 0 : 0, sst((p.fallT - (sp < 4 ? 0.1 : 0.3)) / 0.3) * sst(((sp < 4 ? 4 : 1.5) - vy) / 5) * sst((p.pos.y - floorY(p.pos) - 1.2) / 1.6) * (p.dashT > 0 ? 0 : 1), 1 - Math.exp(-dt * 7));
      POSE.freefall(r, G.time, p.fallK * (1 - tk));
      if (vy < -2.5 && rd > 0) {
        const f = floorY(p.pos),
          t = Math.max(0, p.pos.y - f) / -vy;
        if (t < 0.3) POSE.reach(r, sst(1 - t / 0.3) * rd, p.lead, sp, mx, mz);
      }
      if (p.dst < 0.4) POSE.drill(r, mx, mz, p.dst);
      r.rot(B.root, mz, 0, -mx, clamp(sp * 0.5, 0, 7));
      r.rot(B.root, 0, 0, 1, -p.lean);
      if (r.ff === 0 && tk > 0) r.ff = r.fa = 0.55 * tk;
      gnd = false;
      p.fk = lerp(p.jt < 0.16 ? 24 : p.fk || 17, T ? 32 : 17, 1 - Math.exp(-dt * 9));
      k = p.fk;
      own = true;
      if (p.jt < 0.13) {
        r.pl = 3;
        r.push = p.push;
        r.gy = (p.jy - p.pos.y) / S;
      }
    } else if (walk) {
      r.tag = crouch ? "crouch" : "gait";
      // free hands pump. A rifle rides in the right one when she really runs, only the heavy guns take both
      const tote = free && !crouch && (pist || bsh || (toteOk(p.gk) && sp > (p.tote ? 6 : 7.4))),
        q = tote;
      p.tote = r.tote = tote && !pist && !bsh ? 1 : 0;
      POSE.gait(r, p.ph, sp, mx, mz, { sc: S, arms: q || aiming || p.rel > 0 ? 1 : 0, lean: p.afx * 0.7 - r.yo * 70, bank: p.lean * 1.25, look, amp: crouch ? 0.6 : 1 });
      r.pl = 1;
      k = 16;
      r.soft = 0.42;
      if (free && !q) POSE.carry(r, p.ph, run);
      own = free;
    } else if (p.skid && !aiming && !sl) {
      r.tag = "skid";
      POSE.skid(r, 1 - p.skid / 0.42);
      r.pl = sp < 2.2 ? 2 : 0;
      own = true;
      k = sp > 3 ? 22 : 15;
    } else if (p.land && p.land.k > 0.5 && !aiming && !sl) {
      const L = p.land,
        u = L.t / L.d;
      r.tag = "hard";
      POSE.stand(r, G.time);
      r.blend(clamp(L.k * 1.3, 0, 1) * sst(clamp((1 - u) / 0.42, 0, 1)), (q) => POSE.hard(q, u));
      r.pl = 2;
      r.sup = null;
      r.rt = 17;
      own = true;
      k = 26;
    } else if (p.idle > 2.6 && free) {
      if (!p.fid) {
        const n = bsh ? (p.lf === 9 ? 10 : 9) : idlePick(r, p.lf, p.still);
        p.lf = n;
        p.fid = { n, t: 0, loop: bsh ? 1 : 0 };
      }
      p.fid.t += dt;
      const F_ = FID[p.fid.n];
      r.tag = "fid" + p.fid.n;
      r.pl = 2;
      r.ff = r.fa = 1;
      POSE.fidget(r, p.fid.n, p.fid.t / F_.d, p.fid);
      if (F_.sit) r.pl = 0;
      // a long gun stays in both hands unless the move is about the gun
      if (!pist && !F_.w && !F_.pi && !F_.bl) {
        r.tagA = "carry0";
        POSE.carry(r, 0, 0);
      }
      own = true;
      k = 9;
      if (p.fid.t >= F_.d) {
        p.fid = null;
        p.idle = rnd(-6, -1);
      }
    } else {
      r.tag = crouch ? "crouch0" : "idle";
      p.was0 = "idle";
      POSE.stand(r, G.time);
      if (crouch) {
        POSE.crouch(r);
        r.rt = 16;
      } else {
        r.rt = 20;
      }
      r.rot(B.spine, 1, 0, 0, -r.yo * 90);
      r.pl = 2;
      r.ff = 1;
      r.fa = 0.9;
      k = 11;
      r.rot(B.head, 0, 1, 0, clamp(look * 0.8, -60, 60));
    }
    if (!p.fid || !on || sp > 1) p.fid = on && sp <= 1 ? p.fid : null;
    if (sl && on && p.slide <= 0 && sl.n !== 4 && !gb) {
      const u = sl.t / sl.d,
        sd = sl.odd ? 1 : -1;
      r.tag = "cut" + P.combo + sl.n;
      if (walk) {
        r.off.y -= 0.07 * Math.sin(Math.min(1, u * 1.4) * Math.PI);
        r.rot(B.root, mz, 0, -mx, 8);
      } else {
        r.blend(1, (q) => {
          spin = POSE.strike(q, sl.n, u, sd, sl.last && !(sl.hits > 3));
        });
        r.pl = 2;
        r.thr = 0.16;
        r.ff = 0;
      }
      own = false;
    } else r.thr = 0.075;
    if (sl && !on && sl.n !== 4 && !gb && !p.tr && !p.rail && !W_ && sl.t >= 0) spin = POSE.airCut(r, sl.n, sl.t / sl.d, sl.odd || sl.n === 1 ? 1 : -1, sl.d > 0.24 || sl.last);
    if (r.tw) {
      r.rot(B.spine, 0, 1, 0, td * 0.3);
      r.rot(B.chest, 0, 1, 0, td * 0.32);
    }
    if ((!own && !walk && !on) || (W_ && 0)) r.rot(B.head, 0, 1, 0, clamp(td * (r.tw ? 0.36 : 0.55), -70, 70));
    if (p.roll <= 0 && !p.tr && !p.rail && !p.fid && !gb) r.rot(B.head, 1, 0, 0, -p.pit * 36);
  } else {
    gnd = false;
    if (p.ff && opt.flip > 0) {
      const u = p.ff.t / p.ff.d,
        q = Math.sin(u * Math.PI);
      for (const i of FPL) r.hid[i] = 0;
      r.limb(B.ulL, B.llL, [0.22, lerp(-1, -0.15, q), lerp(-0.4, 0.95, q)], [0.1, -0.5, lerp(-0.6, 0.75, q)]);
      r.limb(B.ulR, B.llR, [-0.18, lerp(-1, -0.25, q), lerp(-0.5, 0.9, q)], [-0.05, -0.7, lerp(-0.7, 0.6, q)]);
    }
  }
  // arms
  r.tagA = p.sigA ? "g" + p.sigA.k : "";
  if (gb && !fp) r.tagA = "grab";
  else if (p.sigA && p.sigA.k === "ribs") {
    r.rot(B.root, 0, 1, 0, -p.sigA.t * 1500);
    swing(r, -1, 4, 0.5);
    swing(r, 1, 4, 0.5);
    k = 60;
    r.tag = "bones";
    r.ff = 0;
    r.pl = 0;
  } else if (p.sigA && p.sigA.k === "vesper") swing(r, -1, 2, p.sigA.ph ? 0.6 : 0.12);
  else if (p.sigA && p.sigA.k === "riot") {
    if (p.sigA.ph === 2) meleePose(r, 5, 0.35 + 0.12 * Math.sin(p.sigA.t * 50), 0, 0, 0);
    else {
      r.limb(B.uaR, B.laR, [-0.1, ay, 1], [0.05, ay, 1]);
      r.blade.set(-0.4, 0.8, -0.2).normalize();
    }
  } else if (p.sigA && p.sigA.k === "knox") {
    if (p.sigA.ph) swing(r, -1, 5, 0.62);
    else {
      r.limb(B.uaR, B.laR, [-0.6, -0.1, -0.9], [-0.2, 0.5, 0.2]);
      r.limb(B.uaL, B.laL, [0.3, 0.1, 1], [0.05, 0.2, 1]);
    }
  } else if (p.sigA && p.sigA.k === "fang") {
    r.limb(B.uaR, B.laR, [-0.45, 0.3, 1], [0.35, 0.1, 1]);
    r.limb(B.uaL, B.laL, [0.45, 0.3, 1], [-0.35, 0.1, 1]);
  } else if (p.sigA && p.sigA.k === "spine") {
    const q = p.sigA.ph;
    r.limb(B.uaR, B.laR, q ? [-1, 0.2, -0.2] : [-0.4, -0.4, 0.7], q ? [-1, 0.5, -0.1] : [0.8, 0.3, 0.3]);
    r.limb(B.uaL, B.laL, q ? [1, 0.2, -0.2] : [0.4, -0.4, 0.7], q ? [1, 0.5, -0.1] : [-0.8, 0.3, 0.3]);
  } else if (sl && sl.t < 0) {
    r.tagA = "draw";
    if (TOSS[r.swk]) tossArms(r, (r.tossV = clamp(1 + sl.t / TOSS[r.swk], 0, 1)));
    else if (r.swk === "flail") (reach(r, 0.34 * ramp(sl.t, -0.12, 0), 0), r.blade.set(-0.3, 0.85, -0.45).normalize()); // up beside her shoulder and straight on into the swing
    else if (GRIP[r.swk]) reach(r, ramp(sl.t, -0.1, -0.01), 0); // takes it, and brings it round to the front with her
    else reach(r, 0.62 * (1 - sst(clamp((sl.t + 0.15) / 0.1, 0, 1))), ME.two);
  } else if (sl) {
    r.tagA = "cut" + P.combo + sl.n;
    r.fa = 0;
    meleePose(r, sl.n, sl.hits > 3 ? 0.35 + 0.12 * Math.sin(sl.t * 50) : sl.t / sl.d, fp ? 0 : p.pit, ME.two, sl.odd, { spin });
  } else if (p.block) {
    r.tagA = "block";
    POSE.block(r);
  } else if (p.rel > 0) {
    r.tagA = "rel";
    const u = 1 - p.rel / relT(),
      a = [-0.35, -0.8, 0.4],
      b = [0.25, 0.25 + 0.3 * Math.sin(u * 9), 0.9],
      d = [0.35, -0.8, 0.35],
      e = [-0.35, 0.15 - 0.5 * Math.sin(u * 6.28), 0.85];
    if (fp) {
      // the gun stays in her fist, a little lower, and the other hand goes down for the bullets and back to it (foreLock)
      const w_ = Math.sin(Math.min(1, u) * Math.PI);
      POSE[GN.pose](r, ay - 0.16 * Math.sqrt(Math.max(0, w_)) + 0.05 * Math.sin(u * 18.8) * w_, az, r.recR, r.recL);
      r.fpR = Math.abs(Math.sin(u * 6.28));
    } else {
      // the gun stays up and on them, only the other hand works
      POSE[GN.pose](r, ay - 0.05 * Math.sin(u * Math.PI), az, r.recR, r.recL);
      r.limbC(B.uaL, B.laL, d, e, 0.6);
    }
  } else if (aiming) {
    r.tagA = "aim";
    if (G.time - (p.aup ?? -9) < 0.16) (k = Math.max(k, 62)), (r.soft = 1);
    if (!(p.rail && p.rail.u > 0.5 && !fp) || p.rail.ft) {
      const y = ay - (p.swapT > 0 ? p.swapT * 5 : 0) + (fp && p.sprint && p.aimT <= 0 ? -0.35 : 0);
      // one hand on the gun when she really runs, the other goes on pumping
      p.oh = !fp && walk && GN.pose === "pistol" && p.zm < 0.1 && mz > 0.3 && sp > (p.oh ? 6 : 7.4);
      if (p.oh) {
        r.tagA = "aim1";
        r.rot(B.chest, 0, 1, 0, 12);
        r.limb(B.uaR, B.laR, [-0.12, y - 0.05 + r.recR * 0.5, az], [0.06, y + r.recR * 0.9, az]);
      } else {
        // shooting in the middle of a flip: the gun stays on them, the other arm goes on hugging her knees
        const tk = !fp && p.tr && p.tr.n < 10 && p.tr.u > 0.12 && p.tr.u < 0.82 && GN.pose === "pistol";
        if (tk) for (let i = 0; i < 3; i++) p.aq[i].copy(r.q[B.uaL + i]);
        POSE[GN.pose](r, y, az, r.recR, r.recL);
        if (tk) {
          r.tagA = "aim1";
          for (let i = 0; i < 3; i++) r.q[B.uaL + i].copy(p.aq[i]);
        }
      }
    }
  } else if (p.emo && !fp);
  else if (free && own) r.tagA = r.tagA || (r.tote ? "tote" : pist || !walk ? "" : "carry");
  else if (free) {
    r.fa = 0.9;
    if (pist) {
      r.tagA = "rest";
      const u = 0.025 * Math.sin(G.time * 2.1);
      r.limbC(B.uaR, B.laR, [-0.28, -1, 0.0 + u], [-0.06, -0.88, 0.34]);
      r.limbC(B.uaL, B.laL, [0.32, -1, -0.06 - u], [0.12, -0.78, 0.44]);
    } else {
      r.tagA = "carry0";
      POSE.carry(r, 0, 0);
    }
  }
  if (p.land) {
    const L = p.land;
    L.t += dt;
    if (L.t >= L.d || !p.ground || p.slide > 0 || p.roll > 0) p.land = null;
  }
  let bkn = false,
    idb = rtb;
  if (p.fid && !fp && free) {
    idb = idleArms(r, p.fid, ME.two);
    r.tagA = "fid" + p.fid.n;
  } else if (r.slow || r.gunAway || r.fg === IDFG) idleOff(r);
  // out of an idle she drops her arms at once, not slowly through a T
  if (G.time - (p.idOut ?? -9) < 0.2) (k = Math.max(k, 44)), (r.soft = 1);
  if (p.bkT > 0) {
    p.bkT -= dt;
    if (fp || melee || p.block || gb || p.rail || p.roll > 0 || p.tr || I.fire) p.bkT = 0;
    else {
      bkn = true;
      POSE.broke(r, p.bkT);
      k = 20;
    }
  }
  const stl = !fp && r.stl && !gb ? steelPose(r, dt, ME.two, on && !walk && !sl) : 0;
  if (stl) k = Math.max(k, 32);
  // cut done: the same arm carries it back over the shoulder
  if (bsh && !idb && !stl) {
    r.tagA = "bat";
    batRide(r, !walk && on);
    k = Math.max(k, 30);
  } else if (idb || stl || (p.fid && r.slow && !fp && free));
  else if (!fp && !melee && !p.block && !gb && !p.rail && !ME.arm && !ME.fist && r.sw && r.dk > 0.05 && !I.fire) {
    r.tagA = "sheath";
    reach(r, r.dk, ME.two);
    if (!ME.two && !p.emo) r.limbC(B.uaL, B.laL, [0.34, -1, -0.04], [0.12, -0.8, 0.42]);
    k = 34;
  } else if (!fp && !melee && !p.block && !gb && !p.emo && !r.gunAway && r.hs > 0.05 && !r.fist && !(p.rail && p.rail.u > 0.5)) {
    // then down to her hip for the gun
    const e = sst(r.hs);
    for (let i = 0; i < r.gun.length; i++) armTo(r, !i, hipAt(r, i, t1), e, 0, -0.1, -1);
    if (r.gun.length < 2 && e > 0.3) r.limbC(B.uaL, B.laL, [0.34, -1, -0.04], [0.12, -0.8, 0.42]);
    k = 30;
  }
  // the heel launch and the backflip take her whole body
  const hl = fp ? -1 : p.bf ? p.bf.t / HEEL_D : sl && sl.n === 6 ? sl.t / sl.d : -1;
  if (hl >= 0) {
    heelPose(r, hl, on);
    // out of a run there is no time to set both feet down first
    if (sp > 3) r.pl = 0;
    r.ff = r.fa = 0.8;
    r.stiffA = 1;
    r.lk = 0;
    if (hl > 0.2) gnd = false;
  }
  r.quick = I.fire || p.zm > 0;
  r.pre = !!(sl && sl.t < 0);
  if (!(p.slide > 0 && p.ground)) {
    if (p.lay > 0.1) p.upT = 0.42;
    p.lay = 0;
  }
  if (p.upT > 0) {
    // a dash out of a slide is thrown off the floor, she does not get up for it first
    p.upT = p.ground && !DS ? p.upT - dt : 0;
    k = Math.min(k, lerp(20, 9, clamp(p.upT / 0.42, 0, 1)));
  }
  r.solve(dt, r.lk !== undefined && r.stiffA ? 50 : sl || melee ? (r.ff ? 26 : 36) : fp ? 34 : k, gnd);
  r.stiffA = 0;
  // a fresh body starts in the pose it should be in, not by growing into it
  if (r.warm) settle(r, k, gnd);
  if (fp) r.drop = -r.lo;
  placeWeapons(r, ay, az, (melee && !(sl && (sl.n === 6 || sl.t < (GRIP[r.swk] ? -0.1 : -0.02)))) || bkn || !!idb || !!stl || bsh || (!!gb && !fp), p.block, free && p.rel <= 0 && !fp);
  if (p.fid && !fp && free) idleWep(r, p.fid);
  if (p.rail && p.rail.tk && !fp) railWep(r, p.rail.tk.n, clamp(p.rail.tk.t / p.rail.tk.d, 0, 1));
  if (!fp) {
    const v = Math.hypot(sp, p.vel.y);
    wind(
      r,
      p.dashT > 0 || p.fwd > 0 || gb
        ? 1
        : p.ground && p.slide <= 0
          ? 0
          : p.rail
            ? p.rail.u > 0.5
              ? 0.7
              : p.rail.tk
                ? 0.6
                : 0.25
            : p.tr
              ? 0.75
              : I.slide || p.slide > 0 ? 0 : clamp((v - 12) / 12, 0, 0.9),
    );
  }
  if (hl >= 0) heelTrail(r, hl);
  trail(r, r.swk !== "flail" && ((sl && sl.n !== 6 && sl.t < sl.d * 0.8) || (p.sigA && (p.sigA.k === "ribs" || (p.sigA.ph && p.sigA.k !== "riot" && p.sigA.k !== "spine")))), [1, 0.4, 0.5]);
  deck(r, dt, fp);
  tailP(dt);
  const ra = p.rage > 0 ? 0.35 + 0.2 * Math.sin(G.time * 20) : 0,
    gf = p.gifts.length * 0.05;
  r.mat.uniforms.uRim.value.setRGB(0.1 + ra + gf * 1.6, 0.09, 0.13 + ra * 0.4);
  // so close to her own eyes, pale skin would burn out: her arms get less light there
  if (r.fpD !== fp || r.fpM !== r.mat) {
    r.fpD = fp;
    r.fpM = r.mat;
    const t = r.mat.uniforms.uTint.value; // her hands share it
    r.mat.tint0 = r.mat.tint0 || t.clone();
    t.copy(r.mat.tint0).multiplyScalar(fp ? 0.5 : 1);
  }
}
// hair follows the body she is drawn with
function tailP(dt) {
  const r = RG;
  if (!r.tm && !r.cl) return;
  if (r.tm) r.tm.visible = !fpv();
  t4.copy(P.pos);
  r.tails(dt, t4, rootQ.setFromAxisAngle(UP, P.byaw), CAM.position);
}
// ---------------------------------------------------------------- bolts
const BL = [];
function bolt(p, v, dmg, o = {}) {
  WV.shot(p, v, dmg, o);
  if (BL.length > 120) return;
  const b = { p: p.clone(), v: v.clone(), dmg, foe: true, t: 0, l: 5, r: 0.22, s: 0.1, c: [1, 0.06, 0.12], ...o };
  if (b.mk) {
    b.m = prop(b.mk);
    b.m.scale.setScalar(b.ms || 1);
    SC.add(b.m);
  }
  BL.push(b);
  return b;
}
function updB(dt) {
  EMOTE.step(dt);
  for (let i = BL.length - 1; i >= 0; i--) {
    const b = BL[i];
    b.t += dt;
    if (b.g) b.v.y -= b.g * dt;
    if (b.home && b.foe && b.t < 1.6) {
      const L = b.v.length();
      t1.subVectors(chest(), b.p).normalize();
      b.v.addScaledVector(t1, b.home * dt).setLength(L);
    }
    const L = b.v.length() || 1,
      st = L * dt,
      d = b.v.clone().multiplyScalar(1 / L),
      w = ray(b.p, d, st);
    let kill = b.t > b.l;
    const nx = b.p.clone().addScaledVector(d, w.hit ? w.t : st);
    if (b.foe) {
      const c = P.pos,
        y = clamp(nx.y, c.y + 0.25, c.y + P.h - 0.1),
        A_ = b.p,
        seg = nx.clone().sub(A_),
        sl = seg.length() || 1,
        k = clamp(t1.set(c.x - A_.x, y - A_.y, c.z - A_.z).dot(seg) / (sl * sl), 0, 1),
        q = A_.clone()
          .addScaledVector(seg, k)
          .distanceTo(t2.set(c.x, y, c.z));
      if (q < b.r + 0.36 && P.alive) {
        const face_ = V3().subVectors(b.p, P.pos).setY(0).normalize().dot(flat());
        if (P.block && !b.heavy && face_ > 0 && (G.time - P.blockT < 0.34 || has("tongue")) && P.inv <= 0) {
          b.p.copy(nx);
          parry(b);
          continue;
        }
        if (P.inv <= 0 && !DU && !b.heavy && face_ > 0.1 && swat(b.dmg)) {
          b.p.copy(nx);
          deflect(b);
          continue;
        }
        if (P.inv <= 0 && !DU) {
          hurtP(b.dmg, b.p, { heavy: b.heavy, src: b.src, raw: b.src && b.src.net ? 1 : 0 });
          kill = true;
        }
      }
    } else
      for (const e of EN)
        if (!e.dead) {
          const h = e.rayHit(b.p, d, st + 0.3, b.rally ? 0.4 : 0);
          if (h && e.net && b.cos) {
            kill = true;
            break;
          }
          if (h) {
            if (b.rally && e.skill && e.stun <= 0 && Math.random() < e.skill - b.rally * 0.09) {
              b.p.copy(nx);
              parryBack(b, e);
            } else {
              e.hit(b.dmg, d, { p: nx, ex: b.rally > 1 });
              if (b.rally > 1) {
                boom(nx, 2 + b.rally * 0.5, 30 * b.rally);
                style("Rally won", 80 * b.rally);
                e.stun = Math.max(e.stun, 1);
              }
              kill = true;
            }
            break;
          }
        }
    b.p.copy(nx);
    if (w.hit) kill = true;
    if (b.m) {
      b.m.position.copy(b.p);
      b.m.quaternion.setFromUnitVectors(Z, d);
      if (b.spin) b.m.rotateZ(b.t * b.spin);
    }
    if (b.fire && Math.random() < 0.6)
      parts.push({ p: b.p.clone(), v: V3(rnd(-0.5, 0.5), 1, rnd(-0.5, 0.5)), t: 0, l: 0.3, s: 0.11, c: [1, 0.4, 0.08], g: -2, add: 1 });
    if (!b.m) {
      disc(QO, b.p, b.s * 1.5, 0.01, 0, 0.01, 0);
      const f = b.p.clone().addScaledVector(t1.subVectors(CAM.position, b.p).normalize(), b.s);
      disc(QO, f, b.s, b.c[0], b.c[1], b.c[2], 1);
      f.addScaledVector(t1, 0.03);
      bill(QO, f, b.s * 0.45, 1, 0.93, 0.88, 1);
    }
    const e = b.p.clone().addScaledVector(d, -Math.min(b.rally ? 2.4 : 0.8, L * 0.04));
    beam(QA, b.p, e, b.s * 0.9, b.c[0], b.c[1] * 0.7, b.c[2] * 0.7, 0);
    if (b.rally) beam(QA, b.p, e, b.s * 2, 0.6, 0.5, 0.4, 0);
    if (kill) {
      if (b.m) SC.remove(b.m);
      if (b.fire) {
        AU.play("boom", 0.5, 1.4, b.p);
        flash(b.p, [2, 0.7, 0.2], 8, 0.2);
        spray(b.p, 14, { v: 6, l: 0.4, s: 0.1, c: [1, 0.45, 0.1], add: 1, g: 4 });
        if (b.foe && b.p.distanceTo(chest()) < 2.2) hurtP(b.dmg * 0.5, b.p);
      } else sparks(b.p, 5, null, b.c);
      BL.splice(i, 1);
    }
  }
}
// ---------------------------------------------------------------- pills
const PK = [],
  PT = {},
  PILL = [
    ["heart", "#ff2a4a", "hp"],
    ["bolt", "#f6ece2", "ammo"],
    ["star", "#ffc93a", "rage"],
  ];
function pillTex() {
  for (const [k, c] of PILL)
    PT[k] = ctex(
      cvs(28, 28, (x) => {
        x.translate(2, 2);
        x.fillStyle = c;
        x.strokeStyle = INK;
        x.lineWidth = 4;
        x.lineJoin = "round";
        x.beginPath();
        if (k === "heart") {
          x.moveTo(12, 21);
          x.bezierCurveTo(-4, 10, 4, 0, 12, 7);
          x.bezierCurveTo(20, 0, 28, 10, 12, 21);
        } else if (k === "bolt") {
          x.moveTo(15, 1);
          x.lineTo(4, 13);
          x.lineTo(11, 13);
          x.lineTo(8, 23);
          x.lineTo(20, 9);
          x.lineTo(13, 9);
          x.closePath();
        } else
          for (let i = 0; i < 10; i++) {
            const a = (i * Math.PI) / 5 - Math.PI / 2,
              r = i % 2 ? 5 : 11;
            x[i ? "lineTo" : "moveTo"](12 + Math.cos(a) * r, 12.5 + Math.sin(a) * r);
          }
        x.closePath();
        x.stroke();
        x.fill();
        x.fillStyle = INK;
        x.fillRect(8, 10, 3, 3);
        x.fillRect(14, 10, 3, 3);
        x.fillRect(9, 15, 7, 2);
      }),
      false,
    );
}
function pill(p, k) {
  if (has("skin")) return;
  const need = P.hp < 45 ? 0 : pick([0, 1, 2, 0, 1]),
    q = PILL[k ?? need],
    m = new T3.Sprite(new T3.SpriteMaterial({ map: PT[q[0]], alphaTest: 0.4 }));
  m.scale.setScalar(0.6);
  m.position.copy(p);
  SC.add(m);
  PK.push({ m, k: q[2], v: V3(rnd(-3, 3), 5, rnd(-3, 3)), t: 0, y: floorY(p) + 0.55 });
}
function updPK(dt) {
  for (let i = PK.length - 1; i >= 0; i--) {
    const q = PK[i],
      p = q.m.position;
    q.t += dt;
    q.v.y -= 16 * dt;
    p.addScaledVector(q.v, dt);
    if (p.y < q.y) {
      p.y = q.y + Math.abs(Math.sin(q.t * 3)) * 0.1;
      q.v.set(0, 0, 0);
    }
    const d = V3(P.pos.x - p.x, P.pos.y + 1 - p.y, P.pos.z - p.z),
      l = d.length();
    if (l < 4.5 && q.t > 0.4 && P.alive) p.addScaledVector(d, (dt * 14) / l);
    q.m.visible = q.t < 11 || !!(((q.t * 8) | 0) % 2);
    if (l < 1.1 && P.alive && q.t > 0.3) {
      AU.play("pick", 0.6);
      if (q.k === "hp") P.hp = Math.min(hpMax(), P.hp + 28);
      else if (q.k === "ammo") {
        P.am = P.guns.map((g) => GUNS[g].mag);
        P.rel = 0;
        P.dashN = dashMax();
        P.sig = 0;
      } else P.rage = 9;
      HD.got(q.k);
      q.t = 99;
    }
    if (q.t > 14) {
      SC.remove(q.m);
      q.m.material.dispose();
      PK.splice(i, 1);
    }
  }
}
