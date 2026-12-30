// fluid.js: how she stands and how one move goes over into the next. Only looks: no speed, hit, reach or control is touched. Load it last, after motion.js
"use strict";
{
  const RP = Rig.prototype,
    mj = (u) => ((u = clamp(u, 0, 1)), u * u * u * (u * (6 * u - 15) + 10)), // starts and stops without a jerk, the way an arm or a hip really moves
    v0 = V3(), v1 = V3(), v2 = V3(), v3 = V3(), q0 = new T3.Quaternion();
  // ------------------------------------------------ feet that stay where they are
  // Before: legs were drawn as directions from the hip, so every sway of the hips dragged both feet along and she kept stepping after them.
  // Now: each stance has two fixed spots on the floor and the knees do what the hips ask for
  const SPOT = new Map();
  const spots = (r, key, draw) => {
    const id = r.k + key;
    let s = SPOT.get(id);
    if (s) return s;
    const q = r.q.map((x) => x.clone()), o = r.off.clone();
    for (const x of r.q) x.identity();
    r.off.set(0, 0, 0);
    r.rot(B.root, 0, 0, 1, 3);
    r.rot(B.root, 0, 1, 0, -12);
    draw(r);
    r.off.x = 0;
    s = [0, 1].map((f) => {
      const u = f ? B.ulR : B.ulL, a = v0.copy(r.h[u]).sub(r.h[0]).applyQuaternion(r.q[0]).add(r.h[0]);
      a.add(v1.copy(r.h[u + 1]).sub(r.h[u]).applyQuaternion(r.q[u])).add(v1.copy(r.h[u + 2]).sub(r.h[u + 1]).applyQuaternion(r.q[u + 1]));
      return { x: a.x, z: a.z, y: r.h[u + 2].y, q: r.q[u + 2].clone(), up: 0 };
    });
    for (const e of s) {
      // a heel that is up lifts the ankle with it
      const f = e === s[0] ? 0 : 1, S = r.sole[f];
      e.y = r.lo - Math.min(v0.copy(S.h).applyQuaternion(e.q).y, v0.copy(S.b).applyQuaternion(e.q).y);
      v0.set(0, 0, 1).applyQuaternion(e.q);
      e.a = Math.atan2(v0.x, v0.z);
    }
    r.q.forEach((x, i) => x.copy(q[i]));
    r.off.copy(o);
    SPOT.set(id, s);
    return s;
  };
  // hips are where the pose put them, dip: how much softer than straight she stands
  const stand = (r, s, dip = 0) => {
    // one foot is on its way: her weight goes over the other one first
    const A = r.fl, w = A[0].su && !A[1].su ? -1 : A[1].su && !A[0].su ? 1 : 0;
    r.wsh = (r.wsh || 0) + (w - (r.wsh || 0)) * 0.12;
    r.off.x += 0.03 * r.wsh * r.U;
    let lo = 9;
    const H = [v2, v3];
    for (let f = 0; f < 2; f++) {
      const u = f ? B.ulR : B.ulL, e = s[f], h = H[f].copy(r.h[u]).sub(r.h[0]).applyQuaternion(r.q[0]).add(r.h[0]),
        m = (r.len[u] + r.len[u + 1]) * 0.99;
      h.x += r.off.x;
      h.z += r.off.z;
      lo = Math.min(lo, e.y + Math.sqrt(Math.max(0.05, m * m - (h.x - e.x) ** 2 - (h.z - e.z) ** 2)) - h.y);
    }
    // the hips travel to their new height and side, they are not put there
    const S = r.stq || (r.stq = { ms: -9, y: 0, v: 0, x: 0, u: 0 }), Y = lo - dip * r.U;
    if (r.ms - S.ms !== 1 || r.stiff || r.warm) {
      if (r.ms !== S.ms) (S.y = r.warm || r.fresh === 2 ? Y : r.oy), (S.x = r.warm || r.fresh === 2 ? r.off.x : r.ox), (S.v = S.u = 0);
    }
    if (r.ms !== S.ms) {
      const d = 1 / 60, w1 = 13, e1 = Math.exp(-w1 * d);
      let a = S.y - Y, k = (S.v + w1 * a) * d;
      S.v = (S.v - w1 * k) * e1;
      S.y = Y + (a + k) * e1;
      a = S.x - r.off.x;
      k = (S.u + w1 * a) * d;
      S.u = (S.u - w1 * k) * e1;
      S.x = r.off.x + (a + k) * e1;
      S.ms = r.ms;
    }
    r.off.y = S.y;
    const sx = S.x - r.off.x;
    r.off.x = S.x;
    H[0].x += sx;
    H[1].x += sx;
    for (let f = 0; f < 2; f++) {
      const u = f ? B.ulR : B.ulL, e = s[f];
      H[f].y += r.off.y;
      r.q[u].copy(r.q[0]).premultiply(q0.setFromAxisAngle(UP, e.a * 0.5));
      r.q[u + 1].copy(r.q[u]);
      legTo(r, r.q, f, H[f], v0.set(e.x, e.y, e.z), v1.set(Math.sin(e.a) + (f ? -0.05 : 0.05), 0, Math.cos(e.a)));
      r.q[u + 2].copy(e.q);
    }
  };
  // ------------------------------------------------ standing
  // Her weight rests on one hip for a good while, goes over in one easy move, and rests again. In between only ribs, shoulders and head live
  const SHIFT = 8.5, GO = 1.7,
    hipAt_ = (t) => {
      t = Math.max(0, t);
      const n = Math.floor(t / SHIFT), s = n % 2 ? -1 : 1;
      return s * (2 * mj((t - n * SHIFT) / GO) - 1) * (0.8 + 0.2 * Math.sin(n * 2.4));
    };
  const plant0 = POSE.planted;
  POSE.planted = (r, w = 1) => stand(r, spots(r, "s" + w, (z) => plant0(z, w)));
  POSE.stand = (r, t, w = 1) => {
    const b = Math.sin(t * 1.55), s = Math.sin(t * 0.47), h = hipAt_(t), q = hipAt_(t - 0.18), n = hipAt_(t - 0.32);
    r.rot(B.root, 0, 0, 1, 3 + 3 * h);
    r.rot(B.root, 0, 1, 0, -12 + 3 * h);
    r.rot(B.spine, 0, 0, 1, -4 - 3.4 * q + 0.5 * s);
    r.rot(B.spine, 1, 0, 0, 1.5 + 0.9 * b);
    r.rot(B.chest, 0, 1, 0, 10 - 4 * q + 1.2 * s);
    r.rot(B.chest, 1, 0, 0, -2 * b);
    r.rot(B.head, 0, 1, 0, 6 + 1.5 * n + 3.4 * Math.sin(t * 0.31));
    r.rot(B.head, 0, 0, 1, 2 * n);
    r.rot(B.head, 1, 0, 0, 1.5 * b);
    r.off.x += 0.026 * h * w;
    POSE.planted(r, w);
  };
  // ------------------------------------------------ little things she does while she waits
  const SW = Math.PI * 2,
    wide = (r, sh = 0, dp = 0) => {
      r.off.x += sh * 0.036 * r.U;
      stand(r, spots(r, "w", (z) => wideLegs(z, 0, 0)), dp);
    };
  FID[9].legs = (r, u) => wide(r, 0.9 * Math.sin(u * SW));
  FID[10].legs = (r, u) => wide(r, lerp(-0.6, 0.8, mj((u - 0.42) / 0.26)), 0.02 * Math.sin(Math.PI * clamp(u, 0, 1)) ** 2);
  FID[12].legs = (r, u) => wide(r, lerp(0.5, -0.6, mj((u - 0.36) / 0.3)), 0.035 * mj((u - 0.42) / 0.24) * (1 - mj((u - 0.76) / 0.24)));
  FID[14].legs = (r) => (r.swk === "cross" ? wide(r, 0.3) : r.swk === "micstand" ? wide(r, -0.6) : r.swk === "tomb" ? wide(r, -0.5) : stand(r, spots(r, "x", (z) => crossLegs(z))));
  FID[16].legs = (r, u) => {
    const k = 0.9 * (mj(u / 0.26) - 2 * mj((u - 0.42) / 0.26) + mj((u - 0.8) / 0.2));
    r.rot(B.root, 0, 0, 1, 4.5 * k);
    r.rot(B.spine, 0, 0, 1, -6 * k);
    r.off.x += 0.04 * k * r.U;
    POSE.planted(r);
  };
  FID[17].legs = (r, u) => wide(r, 0.9 * Math.sin(u * SW), 0.004);
  const fid0 = POSE.fidget;
  POSE.fidget = (r, n, u, st = { t: 0 }) => {
    const F = FID[n];
    if (F.sit) return fid0(r, n, u, st);
    lay(r, sample(F.c, u), { noLegs: 1 });
    r.off.x = r.off.z = 0;
    // she is where the plain stand left her and takes it from there
    if (F.legs) F.legs(r, u, st);
    else {
      r.off.x = 0.026 * hipAt_(G.time);
      POSE.planted(r);
    }
  };
  // ------------------------------------------------ stopping: arms catch her balance, they are not wings
  const SK = (o, s) => ({ ...o, sx: s });
  const SKID_ = clip([
    [0, { rx: -18, sx: 8, cx: 6, hx: 8, cy: -20, sy: -12, lL: [0.18, -0.8, 0.85, 0.1, -0.9, 0.55], lR: [-0.3, -0.9, 0.1, -0.14, -0.9, -0.62], fL: -26, fR: 18, aL: [0.62, -0.72, 0.42, 0.34, 0.05, 0.95], aR: [-0.6, -0.72, -0.5, -0.5, -0.5, 0.25] }],
    [0.6, { rx: -8, sx: 15, cy: -8, sy: -4, lL: [0.24, -0.85, 0.55, 0.12, -1, -0.05], lR: [-0.28, -0.9, 0.15, -0.12, -0.95, -0.45], fL: -8, aL: [0.5, -0.86, 0.24, 0.22, -0.4, 0.85], aR: [-0.48, -0.88, -0.24, -0.3, -0.62, 0.45] }],
    [1, { rx: 2, sx: 4, cx: 2, cy: 6, sy: 0, lL: [0.22, -1, 0.2, 0.05, -1, -0.15], lR: [-0.22, -1, -0.1, -0.1, -1, -0.28], fL: 0, fR: 0, aL: [0.35, -1, 0, 0.1, -0.7, 0.5], aR: [-0.35, -1, 0, -0.1, -0.8, 0.35] }],
  ]);
  POSE.skid = (r, u) => lay(r, sample(SKID_, u));
  // ------------------------------------------------ coming down: elbows bent, one arm in front and one behind, always moving
  // Before: both arms stood straight out to the sides from the top of the jump to the floor. The longer she falls the harder she works for her balance
  const airDir0 = POSE.airDir;
  POSE.airDir = (r, dt, mx, mz, sp, vy, k) => {
    airDir0(r, dt, mx, mz, sp, vy, k);
    const a = r.awx && r.ms - r.awx.ms < 3 ? r.awx : (r.awx = { ms: 0, p: r === RG && P.lead < 0 ? Math.PI : 0, w: 0 }), L = clamp((-vy - 11) / 10, 0, 1);
    a.ms = r.ms;
    a.p += dt * lerp(2.4, 8, L);
    a.w += (clamp((7 - vy) / 6, 0, 1) * k - a.w) * (1 - Math.exp(-dt * 10));
    if (a.w < 0.02) return;
    const m = lerp(0.3, 0.62, L);
    r.blend(a.w * 0.92, (z) => {
      for (const s of [0, 1]) {
        const q = a.p + s * 2.7, x = s ? -1 : 1, S = Math.sin(q), C = Math.cos(q), l = Math.sin(q - 0.8);
        z.limb(s ? B.uaR : B.uaL, s ? B.laR : B.laL, [x * (0.48 - 0.12 * C), -0.5 + m * S, 0.08 + (m + 0.12) * C], [x * (0.3 - 0.1 * l), 0.18 + (m + 0.1) * l, 0.72 + 0.2 * C]);
      }
      z.rot(B.chest, 0, 1, 0, 7 * Math.sin(a.p + 0.6));
      z.rot(B.spine, 0, 0, 1, 3 * Math.sin(a.p));
    });
  };
  // ------------------------------------------------ hands on their way to and from the gun
  // The difference between the arm of the pose and the arm that holds the gun dies out on a spring. Before it set off at full speed from standing still
  armEase = function (r) {
    armBlend(r);
    armDraw(r);
    armCarry(r);
  };
  const armBlend = (r) => {
    const X = r.aeX || (r.aeX = AE_.map(() => new T3.Quaternion())), W = r.aeW || (r.aeW = AE_.map(() => V3())),
      ok = !r.stiff && !r.warm && r.ms - (r.aeM ?? -9) < 3, h = 1 / 60, om = r.quick ? 30 : 19;
    r.aeM = r.ms;
    if (!r.fSv) return;
    let on = 0;
    for (let i = 0; i < 6; i++) {
      const x = X[i], w = W[i];
      _tnQ.identity();
      if (r.fOn) _tnQ.copy(r.fSv[i]).conjugate().premultiply(r.c[B[AE_[i]]]);
      if (!ok) {
        x.copy(_tnQ);
        w.set(0, 0, 0);
      } else {
        // critically damped, two half steps
        for (let s = 0; s < 2; s++) {
          _q.copy(x).conjugate().premultiply(_tnQ);
          if (_q.w < 0) _q.set(-_q.x, -_q.y, -_q.z, -_q.w);
          const L = Math.hypot(_q.x, _q.y, _q.z), g = L > 1e-6 ? (2 * Math.atan2(L, _q.w)) / L : 2, e = Math.exp(-om * h);
          w.x = (w.x + _q.x * g * om * om * h * 0.5) * e;
          w.y = (w.y + _q.y * g * om * om * h * 0.5) * e;
          w.z = (w.z + _q.z * g * om * om * h * 0.5) * e;
          x.premultiply(_q.set(w.x * h * 0.25, w.y * h * 0.25, w.z * h * 0.25, 1).normalize()).normalize();
        }
      }
      if (Math.abs(x.w) < 0.99999) on = 1;
    }
    if (!on || !ok) return;
    if (!r.fOn) {
      for (let i = 0; i < 6; i++) r.fSv[i].copy(r.c[B[AE_[i]]]);
      r.fOn = 1;
    }
    for (let i = 0; i < 6; i++) r.c[B[AE_[i]]].copy(X[i]).multiply(r.fSv[i]).normalize();
  };
  // Whatever puts an arm somewhere else from one picture to the next (a hand onto a heavy handle, an arm pushed out of her body, an emote
  // that stops): the arm keeps the speed it had and the jump dies out on a spring. Joints turn against their own parent, so the body is free
  const AP_ = [B.chest, B.uaL, B.laL, B.chest, B.uaR, B.laR], AB_ = [B.uaL, B.laL, B.haL, B.uaR, B.laR, B.haR], CARR_ = 24,
    rv = (q, o) => {
      const s = q.w < 0 ? -1 : 1, L = Math.hypot(q.x, q.y, q.z), g = L > 1e-7 ? (2 * s * Math.atan2(L, Math.abs(q.w))) / L : 2 * s;
      return o.set(q.x * g, q.y * g, q.z * g);
    },
    vr = (v, q) => {
      const a = v.length();
      return a < 1e-7 ? q.identity() : q.setFromAxisAngle(v1.copy(v).divideScalar(a), a);
    },
    l_ = AB_.map(() => new T3.Quaternion());
  const armCarry = (r) => {
    const Z = r.acr || (r.acr = AB_.map(() => ({ p: new T3.Quaternion(), v: V3(), o: new T3.Quaternion(), w: V3() }))),
      ok = !r.stiff && !r.warm && r.fresh !== 2 && r.ms - (r.acM ?? -9) === 1, h = 1 / 60;
    r.acM = r.ms;
    // a dance keeps every sharp beat it has: only the way into it and out of it is smoothed
    const em = /^emo/.test(r.tag);
    r.acE = em ? (r.acE || 0) + 1 : 0;
    const beat = r.acE > 16;
    let on = 0;
    for (let i = 0; i < 6; i++) {
      const z = Z[i], T = l_[i].copy(r.c[AP_[i]]).conjugate().multiply(r.c[AB_[i]]);
      if (!ok) {
        z.p.copy(T);
        z.o.identity();
        z.v.set(0, 0, 0);
        z.w.set(0, 0, 0);
        continue;
      }
      // what is left of the last jump
      const a = rv(z.o, v0), e = Math.exp(-CARR_ * h);
      v2.copy(z.w).addScaledVector(a, CARR_).multiplyScalar(h);
      z.w.addScaledVector(v2, -CARR_).multiplyScalar(e);
      a.add(v2).multiplyScalar(e);
      if (a.lengthSq() > 1e-7 || z.w.lengthSq() > 1e-4) T.premultiply(vr(a, z.o)), (on = 1);
      else z.o.identity(), z.w.set(0, 0, 0);
      // how far it is from where it was going
      rv(q0.copy(z.p).conjugate().premultiply(T), v3);
      v2.copy(v3).sub(z.v);
      const d = v2.length(), m = beat ? 9 : i > 2 && r.quick ? 0.24 : 0.15;
      if (d > m) {
        v2.multiplyScalar(m / d);
        v3.copy(z.v).add(v2);
        // the part that was too much is carried over
        vr(v3, q0).multiply(z.p);
        z.o.premultiply(_q.copy(T).conjugate().premultiply(q0)).normalize();
        T.copy(q0);
        on = 1;
      }
      z.v.copy(v3);
      z.p.copy(T).normalize();
    }
    if (!on || !ok) return;
    r.fSv = r.fSv || AB_.map(() => new T3.Quaternion());
    if (!r.fOn) {
      for (let i = 0; i < 6; i++) r.fSv[i].copy(r.c[AB_[i]]);
      r.fOn = 1;
    }
    for (let i = 0; i < 6; i++) r.c[AB_[i]].copy(r.c[AP_[i]]).multiply(l_[i]).normalize();
  };
  // ------------------------------------------------ drawing a blade that hangs on her hip or in her belt
  // Before: her hand stopped in front of her belly and the blade flew over to it. Now the hand closes on the grip and takes the blade along
  const lowBl = (r) => {
    const K = CARRY[r.swk];
    return !!K && (K.hip || K.sh) && !r.ab && !r.fist && !GRIP[r.swk] && !TOSS[r.swk];
  };
  const armDraw = (r) => {
    const sl = r === RG && P.slash;
    if (!sl || sl.t >= 0 || r.stiff || r.tagA !== "draw" || !r.sw || !lowBl(r) || (r.dk || 0) > 0.5) return;
    const w = mj((sl.t + 0.155) / 0.11), u = B.uaR, l = u + 1, c = r.c, h = r.h;
    if (w <= 0) return;
    r.fSv = r.fSv || AB_.map(() => new T3.Quaternion());
    if (!r.fOn) {
      for (let i = 0; i < 6; i++) r.fSv[i].copy(c[AB_[i]]);
      r.fOn = 1;
    }
    const S = _hvS.subVectors(h[u], h[B.chest]).applyQuaternion(c[B.chest]), to = stowGrip(r, 1, V3()).sub(r.p[B.chest]);
    twoBone(S, to, r.len[u], r.len[l] + r.len[l + 1] * 0.85, -0.7, -0.5, 0.35, _hvE, _hvW2);
    for (const [i, v] of [[u, _hvE], [l, _hvW2], [u + 2, _hvW2]]) {
      _hvP.copy(r.rd[i]).applyQuaternion(c[i]);
      _hvU.setFromUnitVectors(_hvP, v);
      if (w < 1) _hvU.slerp(q0.identity(), 1 - w);
      for (let j = i; j < u + 3; j++) c[j].premultiply(_hvU).normalize();
    }
  };
  // Two blades crossed on her back: each was fitted to her by itself, so they ended up inside each other. The left one now lies on top of the right one
  // about 900 points spread evenly over the surface of a blade
  const skin_ = (o) => {
    const g = o.geometry;
    if (!g || !g.attributes.position) return null;
    if (g.skn_) return g.skn_;
    const P_ = g.attributes.position.array, I = g.index && g.index.array, n = (I ? I.length : P_.length / 3) / 3, T = [], S = [], a = V3(), b = V3(), c = V3(), at = (v, i) => v.fromArray(P_, (I ? I[i] : i) * 3);
    let sum = 0;
    for (let i = 0; i < n; i++) T.push((sum += at(b, i * 3 + 1).sub(at(a, i * 3)).cross(at(c, i * 3 + 2).sub(a)).length()));
    for (let k = 0, i = 0; k < 900; k++) {
      while (i < n - 1 && T[i] < ((k + 0.5) / 900) * sum) i++;
      let u = (k * 0.7548777) % 1, v = (k * 0.5698403) % 1;
      if (u + v > 1) (u = 1 - u), (v = 1 - v);
      at(a, i * 3), at(b, i * 3 + 1), at(c, i * 3 + 2);
      S.push(a.x + (b.x - a.x) * u + (c.x - a.x) * v, a.y + (b.y - a.y) * u + (c.y - a.y) * v, a.z + (b.z - a.z) * u + (c.z - a.z) * v);
    }
    return (g.skn_ = Float32Array.from(S));
  };
  const _gN = 72, _gC = 0.02, _pT = new Float32Array(_gN * _gN);
  const stow0 = stowAt, _pP = V3(), _pQ = new T3.Quaternion(), _pA = V3(), _pB = V3(), _pN = V3(), _pW = V3();
  stowAt = function (r, m, p, q) {
    const K = stow0(r, m, p, q);
    if (m > 0 || _fit_ || !r.sw2 || r.ab || r.swk === "cleaver" || (K.hip && !rackOf(r).bl) || K.sh) return K;
    const L = skin_(r.sw2), s = (K.s || r.big || 1) * (K.hip ? 0.82 : 1), sx = s * (K.t || 1);
    if (!L) return K;
    stow0(r, 1, _pP, _pQ);
    _pN.set(0, 0, -1).applyQuaternion(r.c[B.chest]);
    _pA.set(1, 0, 0).applyQuaternion(r.c[B.chest]);
    _pB.crossVectors(_pN, _pA);
    // seen from behind: how far does the right one stick out, spot by spot, and how deep would the left one be in it
    _pT.fill(-9);
    const ox = _pP.dot(_pA) + p.dot(_pA), oy = _pP.dot(_pB) + p.dot(_pB);
    let up = 0;
    for (const w of [0, 1]) for (let i = 0; i < L.length; i += 3) {
      _pW.set(L[i] * sx, L[i + 1] * s, L[i + 2] * s).applyQuaternion(w ? q : _pQ).add(w ? p : _pP);
      const u = Math.floor((_pW.dot(_pA) - ox / 2) / _gC) + _gN / 2, v = Math.floor((_pW.dot(_pB) - oy / 2) / _gC) + _gN / 2, d = _pW.dot(_pN);
      if (u < 1 || v < 1 || u > _gN - 2 || v > _gN - 2) continue;
      const c = v * _gN + u;
      if (!w) d > _pT[c] && (_pT[c] = d);
      else if (_pT[c] > -8) up = Math.max(up, _pT[c] - d);
    }
    up = up > 0 ? Math.min(up + 0.004, 0.05) : 0;
    r.slf = r.stiff || r.warm || r.slk !== r.swk || r.slf === undefined ? up : r.slf + (up - r.slf) * 0.2;
    r.slk = r.swk;
    p.addScaledVector(_pN, r.slf);
    return K;
  };
  const place0 = placeWeapons, DR = 0.13;
  placeWeapons = function (r, ay, az, sl, block, relax) {
    const d0 = r.dk || 0, s = r.sw, ok = s && (sl || block) && !r.stiff && lowBl(r);
    if (ok && d0 <= 0) {
      const g = r.dwn || (r.dwn = { o: V3(), q: new T3.Quaternion(), t: 9, T: 0 });
      stowAt(r, 1, g.o, g.q);
      g.o.sub(r.hand(B.haR, v0, 0.85));
      g.q.premultiply(q0.copy(r.c[0]).conjugate());
      g.t = 0;
      g.T = G.time;
    }
    place0(r, ay, az, sl, block, relax);
    const g = r.dwn;
    if (!g || g.t >= DR) return;
    if (!ok || !s.visible) return void (g.t = 9);
    g.t += clamp(G.time - g.T, 0, 0.05);
    g.T = G.time;
    const k = mj(g.t / DR);
    if (k >= 1) return;
    // it comes out along itself first and turns when it is free
    q0.setFromUnitVectors(Y_, block ? v1.set(0.75, 0.62, 0.25).normalize() : r.blade);
    s.position.copy(r.hand(B.haR, v0, 0.85)).addScaledVector(g.o, 1 - k);
    s.quaternion.copy(r.c[0]).multiply(g.q).slerp(q0, k);
  };
  let lfN = 0;
  // Sideways and up were eased in core.js, forward was not: at the end of a cut her hips jumped back 7 cm from one picture to the next
  const solve0 = RP.solve;
  RP.solve = function (dt, k, g) {
    const S = this.ozs || (this.ozs = { z: 0, v: 0, ms: -9 });
    if (this.stiff || this.warm || this.fresh === 2 || this.ms - S.ms > 2) (S.z = this.off.z), (S.v = 0);
    else {
      const w = 18, a = S.z - this.off.z, q = (S.v + w * a) * dt, e = Math.exp(-w * dt);
      S.v = (S.v - w * q) * e;
      this.off.z = S.z = this.off.z + (a + q) * e;
    }
    S.ms = this.ms + 1;
    // nobody alive holds perfectly still: breath, and a head and arms that are never quite at rest. Feet and hips are left alone
    if (!this.stiff && !this.warm && !this.pin && (this.sp || 0) < 0.6 && (this.pl === 2 || this.tag === "floor") && !/^(cut|draw|stun|dead)/.test(this.tagA || "")) {
      const t = G.time + (this.lfp = this.lfp ?? (this === RG ? 0 : (lfN = (lfN + 2.7) % 9))), a = this.tagA === "aim" || this.tagA === "rel" ? 0.45 : 1,
        b = Math.sin(t * 1.55) + 0.25 * Math.sin(t * 3.1 + 0.6);
      this.lfa = (this.lfa || 0) + (a - (this.lfa || 0)) * 0.05;
      const w = this.lfa, n = (f, p) => Math.sin(t * f + p) + 0.6 * Math.sin(t * f * 1.73 + p * 2.1);
      this.rot(B.spine, 1, 0, 0, 0.9 * b * w);
      this.rot(B.chest, 1, 0, 0, -1.7 * b * w);
      this.rot(B.chest, 0, 1, 0, 0.7 * n(0.73, 1) * w);
      this.rot(B.head, 1, 0, 0, (0.9 * b + 0.8 * n(0.61, 2)) * w);
      this.rot(B.head, 0, 1, 0, 1.5 * n(0.43, 4) * w);
      if (a > 0.5) for (const s of [0, 1]) {
        const u = s ? B.uaR : B.uaL;
        this.rot(u, 0, 0, 1, (s ? -1 : 1) * (0.9 * b + 0.5 * n(0.67, s * 3)));
        this.rot(u + 1, 1, 0, 0, -1.1 * n(0.83, 1 + s * 2));
      }
    } else this.lfa = 0;
    // the shoulder goes along to the grip
    if (this === RG && P.slash && P.slash.t < 0 && this.tagA === "draw" && !this.stiff && this.sw && lowBl(this)) this.rot(B.chest, 0, 1, 0, 16);
    // up off the floor: her weight has to be lifted, it does not shoot up
    if (this === RG && P.upT > 0 && this.pl === 2) this.rt = 11;
    return solve0.call(this, dt, k, g);
  };
// ------------------------------------------------ A: real balance on the rail (low weight, uneven corrections, lean into curves)
  const railStance0 = railStance, _rc0 = V3(), _rc1 = V3(), _armSv = [0, 1, 2, 3, 4, 5].map(() => new T3.Quaternion());
  const ARM_B = [B.uaR, B.laR, B.haR, B.uaL, B.laL, B.haL];
  const railCurve = (r, L) => {
    if (r !== RG || !P.rail || !P.rail.r || P.rail.u > 0.5) return 0;
    const q = P.rail, d = q.dir, len = q.r.len || 0;
    if (len < 1) return 0;
    railT(q.r, clamp(q.s - 1.2 * d, 0, len), _rc0).multiplyScalar(d);
    railT(q.r, clamp(q.s + 1.8 * d, 0, len), _rc1).multiplyScalar(d);
    const turn = _rc0.z * _rc1.x - _rc0.x * _rc1.z;
    return -clamp(turn * 42 * (L.z < 0 ? -1 : 1), -20, 20);
  };
  railStance = function (r, t, b, m) {
    const L = r.rl || (r.rl = V3(0, 0, 1)), a = Math.atan2(L.x, L.z) / D2R, p1 = wrapA((a + 90) * D2R) / D2R, p2 = wrapA((a - 90) * D2R) / D2R;
    if (!r.gs || Math.abs(r.gs > 0 ? p1 : p2) > 112) r.gs = Math.abs(p1) < Math.abs(p2) ? 1 : -1;
    const side = r.gs > 0 ? p1 : p2, fresh = r.ghy === undefined || G.time - (r.ght || 0) > 0.2;
    r.ghy = fresh ? side * 0.6 : lerp(r.ghy, side * 0.6, 0.2);
    r.gfy = fresh ? side : lerp(r.gfy, side, 0.25);
    const tc = railCurve(r, L);
    r.rcrv = fresh ? tc : lerp(r.rcrv || 0, tc, 0.14);
    r.ght = G.time;
    const h = r.ghy, sp = m.sp || 0, one = m.one ?? -1, cr = r.rcrv;
    r.off.y = -((m.dn ?? 0.25) + Math.abs(cr) * 0.0038);
    r.off.x = clamp((m.ox || 0) - cr * 0.0028 * r.U, -0.072 * r.U, 0.072 * r.U);
    if (one !== 0) r.limb(B.ulL, B.llL, ...(one === 1 && m.leg ? [m.leg.slice(0, 3), m.leg.slice(3)] : [[0.45, -0.7, 0.4], [0.2, -1, -0.4]]));
    if (one !== 1) r.limb(B.ulR, B.llR, ...(one === 0 && m.leg ? [m.leg.slice(0, 3), m.leg.slice(3)] : [[-0.45, -0.7, 0.4], [-0.2, -1, -0.4]]));
    r.foot(one === 0 ? B.ftR : B.ftL, one < 0 ? 0 : 40);
    r.rot(B.head, 1, 0, 0, m.hx ?? -12);
    r.rot(B.head, 0, 0, 1, -(b * 0.22 + (m.bz || 0) * 0.35 + cr * 0.48));
    r.rot(B.chest, 1, 0, 0, m.cx ?? 6);
    r.rot(B.spine, 1, 0, 0, m.sx ?? 14);
    r.rot(B.spine, 0, 0, 1, (m.sz || 0) + cr * 0.36);
    r.rot(B.root, 1, 0, 0, m.px ?? 9);
    r.rot(B.root, 0, 0, 1, b * 0.45 + (m.bz || 0) + cr);
    r.rot(B.head, 0, 1, 0, -h * 0.2);
    r.rot(B.chest, 0, 1, 0, -h * 0.35);
    r.rot(B.spine, 0, 1, 0, -h * 0.45);
    r.rot(B.root, 0, 1, 0, h + sp);
    r.rf = { l: L, w: [one === 1 ? 0 : 1, one === 0 ? 0 : 1], y: r.gfy + sp, h: h + sp, one };
  };
  POSE.grind = (r, t, b = 0) => {
    const ph = r.rbph ?? (r.rbph = r === RG ? 0.7 : ((lfN = (lfN + 1.9) % 6), lfN));
    const e = Math.exp(-t * 5.2);
    const L = r.rl || (r.rl = V3(0, 0, 1)), fl = Math.hypot(L.x, L.z) || 1, sl = Math.abs(L.y / fl);
    const spd = r === RG && P.rail ? P.rail.v : 15;
    const ck0 = clamp(Math.max((spd - 16.2) / 3.4, (sl - 0.16) / 0.26), 0, 1);
    r.rcrk = t < 0.06 ? ck0 : lerp(r.rcrk || 0, ck0, 0.1);
    const ck = r.rcrk, crA = Math.min(1, Math.abs(r.rcrv || 0) / 14);
    const sway = 0.52 * Math.sin(t * 2.13 + ph) + 0.35 * Math.sin(t * 3.67 + ph * 1.9) + 0.22 * Math.sin(t * 5.89 + ph * 2.7);
    const a1 = t * 1.79 + ph * 0.6, a2 = t * 2.93 + ph * 1.4;
    const corr = 0.55 * (Math.sin(a1) + 0.36 * Math.sin(2 * a1 - 0.75)) + 0.45 * (Math.sin(a2) + 0.32 * Math.sin(2 * a2 + 0.6));
    const dip = 0.02 * Math.sin(t * 4.31 + ph) + 0.013 * Math.sin(t * 7.19 + ph * 2.1) + 0.018 * Math.abs(corr);
    const wave = 1 + 0.5 * crA; // bigger arm/torso corrections on curves & bumps
    railStance(r, t, b, {
      dn: 0.25 + 0.15 * e + 0.13 * ck + dip,
      ox: (0.032 * sway * wave) * r.U,
      px: 10 + 5 * e + 7 * ck,
      sx: 17 + 12 * e + 13 * ck + 3.5 * Math.abs(corr) * wave,
      cx: 8 + 3 * ck - 2.5 * Math.abs(corr),
      hx: -16 - 4 * e - 9 * ck,
      bz: (5.6 * sway + 4.8 * corr) * wave,
      sz: (-4.2 * sway - 3.2 * corr) * wave,
    });
    const la1 = Math.sin(t * 3.17 + ph * 1.1) + 0.44 * Math.sin(t * 5.41 + ph * 2.3);
    const la2 = Math.sin(t * 3.17 + ph * 1.1 - 0.45) + 0.44 * Math.sin(t * 5.41 + ph * 2.3 - 0.45);
    const ra1 = Math.sin(t * 2.51 + ph * 2.4) + 0.42 * Math.sin(t * 4.83 + ph * 0.7);
    const ra2 = Math.sin(t * 2.51 + ph * 2.4 - 0.5) + 0.42 * Math.sin(t * 4.83 + ph * 0.7 - 0.5);
    // cosmetic melee-hook entry on the first 0.26s of a grind when she carries a blade
    const hk = t < 0.26 && r.sw && !r.ab && !r.fist && !(r === RG && (P.aimT > 0 || P.slash)) ? Math.sin(clamp(t / 0.26, 0, 1) * Math.PI) : 0;
    r.limb(
      B.uaL,
      B.laL,
      [0.72 + 0.12 * corr * wave - 0.14 * ck, -0.24 + (0.32 * sway + 0.16 * la1) * wave - 0.22 * ck, 0.52 + 0.18 * corr + 0.16 * ck],
      [0.28 + 0.16 * la2 * wave - 0.12 * ck, 0.34 + (0.3 * sway + 0.22 * la2) * wave - 0.28 * ck, 0.72 + 0.14 * la1]
    );
    r.limb(
      B.uaR,
      B.laR,
      [lerp(-0.74 + 0.14 * corr * wave, -0.45, hk), lerp(-0.22 - (0.34 * sway + 0.18 * ra1) * wave + 0.12 * ck, -0.78, hk), lerp(-0.48 - 0.2 * corr - 0.22 * ck, 0.25, hk)],
      [lerp(-0.56 + 0.18 * ra2 * wave + 0.1 * ck, -0.22, hk), lerp(0.24 - (0.32 * sway + 0.22 * ra2) * wave + 0.18 * ck, -0.82, hk), lerp(-0.14 - 0.16 * ra1 - 0.25 * ck, 0.35, hk)]
    );
  };
  // ------------------------------------------------ B: the spin (wind up, spin, nearly fall, catch it with arms and hips)
  RTK[1] = {
    d: 1.8,
    p(r, u, e, t, b) {
      const w = mj(u / 0.2) * (1 - mj((u - 0.2) / 0.14));
      const spinU = mj((u - 0.17) / 0.46);
      const k = Math.sin(clamp((u - 0.2) / 0.42, 0, 1) * Math.PI);
      const over = Math.sin(clamp((u - 0.58) / 0.3, 0, 1) * Math.PI);
      const rec = Math.sin(clamp((u - 0.8) / 0.2, 0, 1) * Math.PI);
      const sp = -32 * w + 360 * spinU + 14 * over - 4 * rec;
      railStance(r, t, b, {
        dn: 0.25 + 0.11 * w - 0.05 * k + 0.13 * over,
        ox: (0.042 * over - 0.015 * rec) * r.U,
        sp,
        one: u > 0.21 && u < 0.61 ? 0 : -1,
        leg: [lerp(-0.45, -0.68, k), lerp(-0.7, -0.6, k), lerp(0.4, 0.42, k), lerp(-0.2, 0.25, k), lerp(-1, -0.94, k), lerp(-0.4, -0.34, k)],
        px: 10 + 6 * w - 4 * k + 4 * over,
        sx: 15 + 10 * w - 4 * k + 12 * over,
        cx: 6 - 6 * k - 4 * over,
        hx: -14 - 6 * over,
        bz: -6 * w + 18 * over - 6 * rec,
        sz: 4 * w - 12 * over + 4 * rec,
      });
      r.tw = sp * D2R;
      r.limb(
        B.uaR,
        B.laR,
        [-0.72 - 0.15 * w + 0.44 * k - 0.12 * over, -0.22 + 0.72 * k - 0.34 * over, -0.45 - 0.22 * w + 0.8 * k + 0.3 * over],
        [-0.55 + 0.82 * k - 0.22 * over, 0.2 + 0.48 * k - 0.46 * over, -0.1 + 0.55 * k + 0.42 * over]
      );
      r.limb(
        B.uaL,
        B.laL,
        [0.68 + 0.15 * w - 0.42 * k + 0.16 * over, -0.26 + 0.7 * k + 0.62 * over, 0.52 + 0.18 * w - 0.18 * k - 0.3 * over],
        [0.24 - 0.52 * k + 0.35 * over, 0.3 + 0.42 * k + 0.52 * over, 0.7 - 0.32 * k - 0.2 * over]
      );
      r.tw = 0;
      r.nofore = 1;
    },
  };
  // ------------------------------------------------ C: new rail variations (near-fall save, shoot floor to rebalance, low carve crouch)
  const _rfP = V3();
  RTK.push(
    // 15 almost loses her balance: big slip, over-correct, deep catch
    {
      d: 1.65,
      p(r, u, e, t, b) {
        const s1 = Math.sin(clamp(u / 0.36, 0, 1) * Math.PI);
        const s2 = Math.sin(clamp((u - 0.28) / 0.38, 0, 1) * Math.PI);
        const s3 = Math.sin(clamp((u - 0.58) / 0.36, 0, 1) * Math.PI);
        railStance(r, t, b, {
          dn: 0.25 + 0.13 * s1 + 0.09 * s2 + 0.04 * s3,
          ox: (0.044 * s1 - 0.032 * s2 + 0.012 * s3) * r.U,
          px: 9 - 9 * s1 + 5 * s2,
          sx: 16 + 14 * s1 + 7 * s2,
          cx: 7 - 5 * s1 + 3 * s2,
          hx: -15 - 8 * s1 - 4 * s2,
          bz: 20 * s1 - 14 * s2 + 5 * s3,
          sz: -13 * s1 + 9 * s2 - 3 * s3,
        });
        r.limb(
          B.uaR,
          B.laR,
          [-0.72 + 0.24 * s1 - 0.14 * s2, -0.22 + 0.68 * s1 - 0.42 * s2, -0.42 + 0.85 * s1 - 0.2 * s2],
          [-0.54 + 0.46 * s1 - 0.25 * s2, 0.22 + 0.58 * s1 - 0.48 * s2, -0.1 + 0.65 * s1 + 0.25 * s2]
        );
        r.limb(
          B.uaL,
          B.laL,
          [0.68 + 0.18 * s1 - 0.22 * s2, -0.26 - 0.38 * s1 + 0.72 * s2, 0.52 - 0.75 * s1 + 0.28 * s2],
          [0.24 + 0.36 * s1 - 0.16 * s2, 0.3 - 0.52 * s1 + 0.55 * s2, 0.7 - 0.62 * s1 + 0.15 * s2]
        );
        r.nofore = 1;
      },
    },
    // 16 tips off balance, whips gun down and shoots the floor to push back upright (looks only: no ammo, speed or damage)
    {
      d: 1.75,
      p(r, u, e, t, b) {
        const tip = mj(u / 0.28) * (1 - mj((u - 0.38) / 0.24));
        const aim = mj((u - 0.16) / 0.18) * (1 - mj((u - 0.62) / 0.24));
        const push = Math.sin(clamp((u - 0.4) / 0.38, 0, 1) * Math.PI);
        const k1 = u < 0.4 ? 0 : Math.exp(-(u - 0.4) * 1.75 * 14);
        const k2 = u < 0.53 ? 0 : Math.exp(-(u - 0.53) * 1.75 * 14);
        const rec = Math.min(1, k1 + k2 * 0.85);
        railStance(r, t, b, {
          dn: 0.25 + 0.12 * tip - 0.04 * push,
          ox: (0.044 * tip - 0.016 * push) * r.U,
          px: 9 + 4 * tip,
          sx: 16 + 10 * tip - 4 * push,
          cx: 7 - 4 * tip,
          hx: -14 + 14 * aim - 6 * push,
          bz: 20 * tip - 6 * push,
          sz: -12 * tip + 5 * push,
        });
        r.limb(
          B.uaR,
          B.laR,
          [lerp(-0.72, -0.42, aim), lerp(-0.24, -0.84 + 0.26 * rec, aim), lerp(-0.46, 0.22, aim)],
          [lerp(-0.56, -0.28, aim), lerp(0.22, -0.92 + 0.42 * rec, aim), lerp(-0.14, 0.16, aim)]
        );
        r.limb(
          B.uaL,
          B.laL,
          [0.68 + 0.14 * tip, -0.26 + 0.66 * tip + 0.16 * push, 0.52 - 0.22 * tip],
          [0.24 + 0.26 * tip, 0.3 + 0.54 * tip + 0.18 * push, 0.7 - 0.24 * tip]
        );
        if (aim > 0.15) r.gx = [[-0.26, -0.94 + 0.28 * rec, 0.16], [0.42, 0.36, 0.3]];
        r.nofore = 1;
      },
      w(r, u) {
        const n = u < 0.4 ? -1 : u < 0.53 ? 0 : 1;
        if (u < 0.05) r.rtn = -1;
        if (n > (r.rtn ?? -1)) {
          r.rtn = n;
          const m = r.gun && r.gun[0];
          if (!m || !m.visible) return;
          const w = r.root.localToWorld(V3(0, 0.068, GUNS[r.gk].mz).applyQuaternion(m.quaternion).add(m.position));
          AU.play(gunSnd(r.gk), 0.4, 0.96, r === RG ? null : w);
          flash(w, [2.6, 1.5, 0.5], 8, 0.07);
          sparks(w, 6);
          _rfP.set(w.x, typeof floorY === "function" ? floorY(w) + 0.06 : w.y - 1.2, w.z);
          if (w.y - _rfP.y > 0.15 && w.y - _rfP.y < 8) sparks(_rfP.clone(), 8, V3(0, 1, 0), [1.8, 0.95, 0.35]);
        }
      },
    },
    // 17 low skater crouch: drops deep over the rail, brushes near the ankle, springs back up
    {
      d: 1.55,
      p(r, u, e, t, b) {
        railStance(r, t, b, {
          dn: 0.25 + 0.16 * e,
          ox: -0.02 * e * r.U,
          px: 10 + 10 * e,
          sx: 16 + 16 * e,
          cx: 7 + 4 * e,
          hx: -16 - 14 * e,
          bz: -8 * e,
          sz: 5 * e,
        });
        r.limb(
          B.uaL,
          B.laL,
          [lerp(0.68, 0.32, e), lerp(-0.26, -0.82, e), lerp(0.52, 0.46, e)],
          [lerp(0.24, 0.08, e), lerp(0.3, -0.88, e), lerp(0.7, 0.32, e)]
        );
        r.limb(
          B.uaR,
          B.laR,
          [lerp(-0.72, -0.62, e), lerp(-0.24, -0.08, e), lerp(-0.46, -0.74, e)],
          [lerp(-0.56, -0.22, e), lerp(0.22, 0.58, e), lerp(-0.14, -0.42, e)]
        );
        r.nofore = 1;
      },
    }
  );
  // 18 sideways boardslide stance -> spring up into a twisting 360 spin and low catch
  RTK.push({
    d: 1.95,
    p(r, u, e, t, b) {
      const bs = mj(u / 0.18) * (1 - mj((u - 0.36) / 0.18));
      const twU = mj((u - 0.36) / 0.42);
      const air = Math.sin(clamp((u - 0.36) / 0.42, 0, 1) * Math.PI);
      const catchK = Math.sin(clamp((u - 0.74) / 0.26, 0, 1) * Math.PI);
      const sp = 34 * bs + (360 - 34 * bs) * twU;
      railStance(r, t, b, {
        dn: 0.25 + 0.12 * bs - 0.08 * air + 0.13 * catchK,
        ox: (0.028 * bs - 0.022 * catchK) * r.U,
        sp,
        one: u > 0.3 && u < 0.78 ? 0 : -1,
        leg: [lerp(-0.45, -0.62, air), lerp(-0.7, -0.5, air), lerp(0.4, 0.55, air), lerp(-0.2, 0.28, air), lerp(-1, -0.9, air), lerp(-0.4, -0.25, air)],
        px: 10 + 6 * bs - 6 * air + 6 * catchK,
        sx: 16 + 10 * bs - 6 * air + 12 * catchK,
        cx: 6 - 4 * air,
        hx: -14 - 8 * bs - 6 * catchK,
        bz: -11 * bs + 12 * catchK,
        sz: 8 * bs - 8 * catchK,
      });
      r.tw = sp * D2R;
      r.limb(
        B.uaL,
        B.laL,
        [0.72 + 0.16 * bs - 0.45 * air, -0.2 + 0.22 * bs + 0.65 * air, 0.5 - 0.32 * bs - 0.12 * air],
        [0.32 + 0.35 * bs - 0.48 * air, 0.32 + 0.24 * bs + 0.45 * air, 0.68 - 0.38 * bs - 0.22 * air]
      );
      r.limb(
        B.uaR,
        B.laR,
        [-0.72 - 0.14 * bs + 0.45 * air, -0.22 - 0.18 * bs + 0.65 * air, -0.46 + 0.24 * bs + 0.78 * air],
        [-0.54 - 0.18 * bs + 0.78 * air, 0.24 - 0.14 * bs + 0.45 * air, -0.14 + 0.28 * bs + 0.52 * air]
      );
      r.tw = 0;
      r.nofore = 1;
    },
  });
  railPick = function (r, k, last) {
    let s = RT_SIG[k];
    if (s !== undefined && RTK[s].ok && !RTK[s].ok(r)) s = RTK[s].alt;
    if (s !== undefined && s !== last && Math.random() < 0.42) return s;
    const L = [0, 1, 2, 3, 4, 5, 15, 16, 17, 18].filter((n) => n !== last && (!RTK[n].ok || RTK[n].ok(r)));
    return pick(L);
  };
  // ------------------------------------------------ D: shooting on a rail (flows out of grind through hips -> chest -> arm, and back)
  for (const n of ["pistol", "gun2h", "dual", "rifle"]) {
    const f = POSE[n];
    if (!f) continue;
    POSE[n] = function (r, y, z, k, k2) {
      if (r !== RG || !P.rail || P.rail.u > 0.5 || fpv() || r.rlow_) return f.call(this, r, y, z, k, k2);
      const t = G.time - (P.aup ?? -9);
      const eH = mj(t / 0.13), eC = mj((t - 0.035) / 0.16), eA = mj((t - 0.065) / 0.17);
      for (let i = 0; i < 6; i++) _armSv[i].copy(r.q[ARM_B[i]]);
      r.off.y -= 0.032 * eH;
      const gh = r.ghy || 0;
      r.rot(B.root, 0, 1, 0, -gh * 0.2 * eH);
      r.rot(B.spine, 0, 1, 0, gh * 0.26 * eC);
      r.rot(B.chest, 0, 1, 0, gh * 0.22 * eC);
      f.call(this, r, y - 0.55 * (1 - eA), z * (0.72 + 0.28 * eA), k, k2);
      // one-handed rail shooting: free left arm stays outstretched making live balance micro-adjustments
      if (n === "pistol") {
        const gt = P.rail ? P.rail.t : G.time, m1 = Math.sin(gt * 3.4) + 0.45 * Math.sin(gt * 5.9 + 1.1), m2 = Math.sin(gt * 3.4 - 0.45) + 0.45 * Math.sin(gt * 5.9 + 0.65);
        r.limb(B.uaL, B.laL, [0.84 + 0.08 * m1, -0.06 + 0.24 * m1, 0.22 + 0.16 * m2], [0.56 + 0.14 * m2, 0.34 + 0.26 * m2, 0.42 + 0.14 * m1]);
      }
      if (eA < 0.999) for (let i = 0; i < 6; i++) r.q[ARM_B[i]].slerp(_armSv[i], 1 - eA);
      r.raim = Math.max(eA, Math.min(1, (r.raim || 0) + 0.22));
      r.rgun = { n, y, z, k: k || 0, k2: k2 || 0 };
    };
  }
  const solveRail0 = RP.solve;
  RP.solve = function (dt, k, g) {
    const onRail = this === RG && P.rail && P.rail.u < 0.5 && !fpv() && !this.stiff;
    if (onRail && this.tagA === "aim" && k > 28) k = 28;
    if (onRail && this.tag === "grind" && this.tagA !== "aim" && !this.tagA && this.raim > 0.001 && this.rgun) {
      this.raim = Math.max(0, this.raim - dt / 0.26);
      if (this.raim > 0.001) {
        const dA = mj(clamp((this.raim - 0.14) / 0.86, 0, 1));
        const dC = mj(clamp(this.raim / 0.88, 0, 1));
        const dH = mj(clamp(this.raim / 0.72, 0, 1));
        const gh = this.ghy || 0, rg = this.rgun;
        this.off.y -= 0.032 * dH;
        this.rot(B.root, 0, 1, 0, -gh * 0.2 * dH);
        this.rot(B.spine, 0, 1, 0, gh * 0.26 * dC);
        this.rot(B.chest, 0, 1, 0, gh * 0.22 * dC);
        if (dA > 0.001 && POSE[rg.n]) {
          for (let i = 0; i < 6; i++) _armSv[i].copy(this.q[ARM_B[i]]);
          this.rlow_ = 1;
          try { POSE[rg.n](this, rg.y - 0.55 * (1 - dA), rg.z * (0.72 + 0.28 * dA), 0, 0); } finally { this.rlow_ = 0; }
          for (let i = 0; i < 6; i++) this.q[ARM_B[i]].slerp(_armSv[i], 1 - dA);
        }
      }
    } else if (!onRail || (this.tag !== "grind" && this.tagA !== "aim")) {
      this.raim = 0;
    }
    return solveRail0.call(this, dt, k, g);
  };
  // ------------------------------------------------ E: impact frame on melee kills (FXV.comic, max 3/s, off under reduced motion)
  const rmq = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let comicV = FXV.comic || 0;
  Object.defineProperty(FXV, "comic", {
    configurable: true,
    get() { return rmq.matches ? 0 : comicV; },
    set(v) { comicV = rmq.matches ? 0 : v; },
  });
  const die0 = Foe.prototype.die, mkT = [];
  Foe.prototype.die = function (dir, o) {
    die0.call(this, dir, o);
    if (rmq.matches || !WV.my(this) || !o || o.gun || o.ex || o.fin) return;
    if (!o.mel && (o.sl === undefined || o.duel)) return;
    const now = performance.now() / 1000;
    while (mkT.length && now - mkT[0] >= 1) mkT.shift();
    if (mkT.length && now - mkT[mkT.length - 1] <= 0.03) {
      FXV.comic = Math.max(FXV.comic, 0.09);
      return;
    }
    if (mkT.length >= 3) return;
    mkT.push(now);
    FXV.comic = Math.max(FXV.comic, 0.09);
  };

// ------------------------------------------------ PASS 2: Story-mode elbow-camera opening (waves mode only, 3.2s, skippable)
  const INTRO = { on: 0, t: 0, d: 4.8, hit: 0, p0: V3(), l0: V3(), p1: V3(), q1: new T3.Quaternion() };
  const stopIntro = () => {
    if (!INTRO.on) return;
    INTRO.on = 0;
    const h = typeof $ === "function" && $("hud");
    if (h) h.style.opacity = "";
    const ov = document.getElementById("rb_lens_fx");
    if (ov) ov.style.opacity = "0";
  };
  const startIntro = () => {
    if (fpv()) return;
    INTRO.on = 1;
    INTRO.t = 0;
    INTRO.hit = 0;
    INTRO.yw = P.yaw;
    P.byaw = P.yaw + Math.PI;
    RG.fl.forEach((L) => (L.on = 0)); // both feet are put down again where she faces now
    const h = typeof $ === "function" && $("hud");
    if (h) h.style.opacity = "0";
  };
  window.__storyIntro = startIntro;
  window.INTRO_ = INTRO;
  // how far she is turned from the way she will play: all the way round at first, back between 2.3 and 3.1 s
  window.introTurn = () => (INTRO.on && state === "play" && P.alive && !fpv() ? Math.PI * (1 - mj((INTRO.t - 2.3) / 0.8)) : null);
  window.addEventListener("keydown", (e) => {
    if (INTRO.on && (e.code === "Space" || e.code === "Escape")) stopIntro();
  });
  window.addEventListener("pointerdown", () => {
    if (INTRO.on && INTRO.t > 0.2) stopIntro();
  });
  if (typeof begin === "function") {
    const begin0 = begin;
    begin = function (m) {
      // begin() rewrites the body class, which dropped the capture flag the checks set, so the story opening ran inside the gun-jump check and snapped the gun at frame 16
      const cap = document.body.classList.contains("cap");
      const r = begin0.call(this, m);
      if (RD.mode === "waves" && (window.CDTEST || (!cap && !document.body.classList.contains("cap") && !window.CAPC)) && !fpv()) startIntro();
      else stopIntro();
      return r;
    };
  }
  if (typeof camera === "function") {
    const cam0 = camera;
    const IFOV = 46; // fixed vertical FOV for the opening, whatever the player picked
    const _ia = V3(), _ib = V3(), _iq = new T3.Quaternion();
    camera = function (dt) {
      cam0.call(this, dt);
      if (!INTRO.on || state !== "play" || !P.alive || fpv()) {
        if (INTRO.on && state !== "play") stopIntro();
        return;
      }
      INTRO.t += dt;
      const t = INTRO.t, h = typeof $ === "function" && $("hud");
      if (t >= INTRO.d) {
        stopIntro();
        return;
      }
      if (t >= 1.92 && !INTRO.hit) {
        INTRO.hit = 1;
        const m = RG && RG.gun && RG.gun[0];
        if (m && m.visible) {
          const w = RG.root.localToWorld(V3(0, 0.068, GUNS[RG.gk].mz).applyQuaternion(m.quaternion).add(m.position));
          AU.play(gunSnd(RG.gk), 0.72, 0.96);
          flash(w, [3.0, 1.8, 0.7], 12, 0.12);
          sparks(w, 10);
        } else AU.play("thud", 0.72, 0.92);
        FXV.shake += 0.34;
        FXV.ab = Math.max(FXV.ab || 0, 0.75);
        let ov = document.getElementById("rb_lens_fx");
        if (!ov) {
          ov = document.createElement("div");
          ov.id = "rb_lens_fx";
          ov.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:900;opacity:0;transition:opacity 0.42s ease-out;background:radial-gradient(circle at 50% 48%, rgba(255,250,235,0.82) 0%, rgba(255,210,140,0.28) 26%, rgba(0,0,0,0) 62%)";
          ov.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%;opacity:0.55"><g stroke="rgba(255,255,255,0.85)" stroke-width="0.28" fill="none"><path d="M50 48 L36 30 L24 22"/><path d="M50 48 L67 34 L82 26"/><path d="M50 48 L62 66 L74 82"/><path d="M50 48 L34 62 L20 74"/><path d="M50 48 L52 24"/><path d="M50 48 L76 52"/><circle cx="50" cy="48" r="3.2" stroke-opacity="0.6"/></g></svg>';
          document.body.appendChild(ov);
        }
        ov.style.transition = "none";
        ov.style.opacity = "0.95";
        void ov.offsetWidth;
        ov.style.transition = "opacity 0.45s ease-out";
        ov.style.opacity = "0";
      }
      // staging is built from her own facing, so it does not depend on the FOV setting:
      // F = where she faces in play (into the map). At the start she is turned round to face -F, camera close in front of her face.
      const yw = INTRO.yw, fx = Math.sin(yw), fz = Math.cos(yw), p = P.rp;
      const aspect = CAM.aspect || 1.6;
      // keep the same picture on tall screens: fixed vertical FOV, or wider if the screen is narrow
      const vfov = Math.max(IFOV, (2 * Math.atan(Math.tan((IFOV * D2R) / 2) / Math.min(aspect, 1.6))) / D2R);
      INTRO.p1.copy(CAM.position);
      INTRO.q1.copy(CAM.quaternion);
      const fov1 = CAM.fov;
      let pos, look, roll = 0;
      if (t < 1.92) {
        // close-up: her face toward the lens, her back to the play area
        pos = _ia.set(p.x - fx * 2.35, p.y + 1.62, p.z - fz * 2.35);
        look = _ib.set(p.x, p.y + 1.42, p.z);
        if (h) h.style.opacity = "0";
      } else {
        const u = clamp((t - 1.92) / (INTRO.d - 1.92), 0, 1);
        // knocked back and tipped, then swings round her side to the map side and back round behind her
        const back = 1 - Math.pow(1 - clamp(u / 0.3, 0, 1), 3);
        const arc = mj(clamp((u - 0.08) / 0.92, 0, 1));
        const ang = Math.PI + Math.PI * 2 * arc; // PI: on the -F side (in front of her face at the start)
        const rad = lerp(2.35, 3.3, back) + 0.9 * Math.sin(arc * Math.PI);
        const hy = lerp(1.5, 1.25, back) + 0.55 * Math.sin(arc * Math.PI) - 0.25 * Math.sin(clamp(u / 0.25, 0, 1) * Math.PI);
        const cx = p.x + Math.sin(yw + ang) * rad, cz = p.z + Math.cos(yw + ang) * rad;
        pos = _ia.set(cx, p.y + hy, cz);
        // look: her face at first, then the map ahead of her as the camera comes round, then the normal view
        const toMap = mj(clamp((u - 0.62) / 0.3, 0, 1)); // she stays in the picture while the camera goes round her
        look = _ib.set(lerp(p.x, p.x + fx * 6, toMap), lerp(p.y + 1.42, p.y + 1.1, toMap), lerp(p.z, p.z + fz * 6, toMap));
        roll = 0.22 * Math.sin(clamp(u / 0.45, 0, 1) * Math.PI) * (1 - mj(clamp((u - 0.45) / 0.3, 0, 1)));
        if (h) h.style.opacity = String(clamp((u - 0.45) / 0.45, 0, 1));
        // last part: hand over to the real gameplay camera with no jump
        const ho = mj(clamp((u - 0.78) / 0.22, 0, 1));
        if (ho > 0) {
          pos.lerp(INTRO.p1, ho);
        }
        CAM.position.copy(pos);
        CAM.up.set(0, 1, 0);
        CAM.lookAt(look);
        if (roll) CAM.rotateZ(roll);
        if (ho > 0) CAM.quaternion.slerp(INTRO.q1, ho);
        CAM.fov = lerp(vfov, fov1, ho);
        CAM.updateProjectionMatrix();
        CAM.updateMatrixWorld();
        return;
      }
      CAM.position.copy(pos);
      CAM.up.set(0, 1, 0);
      CAM.lookAt(look);
      CAM.fov = vfov;
      CAM.updateProjectionMatrix();
      CAM.updateMatrixWorld();
    };
  }

  // ------------------------------------------------ PASS 2: Landings (3-point superhero hard landing, sprint touchdown slide), Air (apex + vertical spin), Wall-run lean away
  POSE.hard = (r, u) => {
    // 3-point superhero landing (pose only, smooth C2 entry/exit)
    const dn = mj(u / 0.16) * (1 - mj((u - 0.56) / 0.44));
    const headUp = mj((u - 0.36) / 0.24) * (1 - mj((u - 0.78) / 0.22));
    r.off.y = -0.34 * dn * r.U;
    r.rot(B.root, 1, 0, 0, 32 * dn);
    r.rot(B.root, 0, 1, 0, -14 * dn);
    r.rot(B.spine, 1, 0, 0, 26 * dn);
    r.rot(B.chest, 1, 0, 0, 12 * dn);
    r.rot(B.chest, 0, 1, 0, -18 * dn);
    r.rot(B.head, 1, 0, 0, -16 * dn - 26 * headUp);
    r.rot(B.head, 0, 1, 0, 18 * dn);
    // left leg planted forward, right knee dropped low
    r.limb(B.ulL, B.llL, [lerp(0.14, 0.32, dn), lerp(-0.96, 0.18, dn), lerp(0.12, 0.92, dn)], [lerp(0.06, 0.12, dn), lerp(-0.98, -0.92, dn), lerp(-0.14, 0.32, dn)]);
    r.limb(B.ulR, B.llR, [lerp(-0.14, -0.34, dn), lerp(-0.96, -0.78, dn), lerp(-0.1, 0.58, dn)], [lerp(-0.06, -0.18, dn), lerp(-0.92, -0.64, dn), lerp(-0.35, -0.78, dn)]);
    r.foot(B.ftL, -22 * dn);
    r.foot(B.ftR, 56 * dn);
    // right fist planted toward the floor, left arm swept back & high for balance
    r.limb(B.uaR, B.laR, [lerp(-0.36, -0.22, dn), lerp(-0.88, -0.68, dn), lerp(0.12, 0.72, dn)], [lerp(-0.18, -0.08, dn), lerp(-0.72, -0.82, dn), lerp(0.45, 0.58, dn)]);
    r.limb(B.uaL, B.laL, [lerp(0.36, 0.76, dn), lerp(-0.88, 0.24, dn), lerp(0.12, -0.66, dn)], [lerp(0.18, 0.52, dn), lerp(-0.72, 0.62, dn), lerp(0.45, -0.36, dn)]);
    r.sup = [B.ftL, B.ftR, B.haR, B.llR];
  };

  // Wall run: upper body leans clearly away from the wall
  const wall0 = POSE.wall;
  POSE.wall = (r, ph, q, mz, sp = 14) => {
    wall0(r, ph, q, mz, sp);
    r.rot(B.spine, 0, 0, 1, -9 * q);
    r.rot(B.chest, 0, 0, 1, -11 * q);
    r.rot(B.head, 0, 0, 1, 8 * q);
  };

  // Air: stylized apex pose with weapon extended + tight vertical spin on every 3rd high jump
  const flight0 = POSE.flight;
  POSE.flight = (r, x) => {
    const tk = flight0(r, x);
    if (r !== RG || tk > 0.1 || P.rail || P.wallT > 0 || fpv()) return tk;
    // count jumps cleanly when leaving ground upward
    if (P.airT < 0.05 && x.vy > 7 && r.jMs !== r.ms - 1) {
      r.jCnt = (r.jCnt || 0) + 1;
      r.jSpin = r.jCnt % 3 === 0 ? 1 : 0;
    }
    r.jMs = r.ms;
    // tight vertical spin on the way up (finishes cleanly at 360 before apex)
    if (r.jSpin && P.airT < 0.42 && !P.slash && P.aimT <= 0) {
      const su = mj((P.airT - 0.03) / 0.36);
      const tuck = Math.sin(su * Math.PI);
      r.rot(B.root, 0, 1, 0, 360 * su);
      r.rot(B.spine, 1, 0, 0, 10 * tuck);
      r.limb(B.uaL, B.laL, [lerp(0.65, 0.25, tuck), lerp(-0.3, 0.25, tuck), lerp(0.1, 0.72, tuck)], [lerp(0.35, -0.15, tuck), lerp(0.1, 0.55, tuck), lerp(0.6, 0.55, tuck)]);
      r.limb(B.uaR, B.laR, [lerp(-0.65, -0.25, tuck), lerp(-0.3, 0.25, tuck), lerp(0.1, 0.72, tuck)], [lerp(-0.35, 0.15, tuck), lerp(0.1, 0.55, tuck), lerp(0.6, 0.55, tuck)]);
    } else if (Math.abs(x.vy) < 3.4 && P.airT > 0.12 && !P.slash && P.aimT <= 0) {
      // stylized apex pose with weapon arm extended
      const ap = mj(1 - Math.abs(x.vy) / 3.4) * mj((P.airT - 0.12) / 0.12);
      r.rot(B.spine, 1, 0, 0, -6 * ap);
      r.rot(B.chest, 0, 1, 0, -14 * ap);
      r.rot(B.head, 0, 1, 0, 12 * ap);
      r.limb(B.uaR, B.laR, [lerp(-0.55, -0.32, ap), lerp(-0.2, 0.28, ap), lerp(0.3, 0.88, ap)], [lerp(-0.2, -0.12, ap), lerp(0.2, 0.36, ap), lerp(0.7, 0.92, ap)]);
      r.limb(B.uaL, B.laL, [lerp(0.6, 0.78, ap), lerp(-0.2, 0.22, ap), lerp(0.2, -0.52, ap)], [lerp(0.3, 0.52, ap), lerp(0.2, 0.58, ap), lerp(0.6, -0.26, ap)]);
    }
    return tk;
  };

  // First frame of a heavy swing: ease in the lunge offset smoothly so heavy weapons do not pop on frame 0
  if (typeof POSE.strike === "function") {
    const strike0 = POSE.strike;
    POSE.strike = (r, n, u, side, last) => {
      const heavy = !r.fist && ((typeof HEFT !== "undefined" && HEFT[r.swk] ? HEFT[r.swk].h : 1) >= 1.15);
      if (!heavy || u >= 0.12) return strike0(r, n, u, side, last);
      const w = mj(u / 0.12);
      const Q = r._hsQ || (r._hsQ = r.q.map(() => new T3.Quaternion()));
      const ox = r.off.x, oy = r.off.y, oz = r.off.z;
      for (let i = 0; i < 17; i++) Q[i].copy(r.q[i]);
      const ret = strike0(r, n, u, side, last);
      for (let i = 0; i < 17; i++) r.q[i].slerp(Q[i], 1 - w);
      r.off.set(lerp(ox, r.off.x, w), lerp(oy, r.off.y, w), lerp(oz, r.off.z, w));
      return ret;
    };
  }

  // ------------------------------------------------ PASS 2: Combat flinch/wipe on close-range kills & upper-body stumble on nearby explosions / heavy recoil
  if (typeof boom === "function") {
    const boom0 = boom;
    boom = function (p, r, dmg, o) {
      const res = boom0.call(this, p, r, dmg, o);
      if (RG && p && P.pos && p.distanceTo(P.pos) < Math.max((r || 4) * 1.4, 9)) {
        RG.stumbT = 0.46;
        const dx = P.pos.x - p.x, dz = P.pos.z - p.z, c = Math.cos(P.byaw), s = Math.sin(P.byaw);
        RG.stumbX = clamp((dx * c - dz * s) / (Math.hypot(dx, dz) || 1), -1, 1);
      }
      return res;
    };
  }
  const dieClose0 = Foe.prototype.die;
  Foe.prototype.die = function (dir, o) {
    dieClose0.call(this, dir, o);
    if (RG && WV.my(this) && this.pos && P.pos && this.pos.distanceTo(P.pos) < 5.5) {
      RG.wipeT = 0.42;
    }
  };

  const solvePass2 = RP.solve;
  RP.solve = function (dt, k, g) {
    if (this === RG && !this.stiff && !fpv()) {
      // Story opening: turned round facing the lens (back to the map) -> raises gun -> shoots the lens -> turns and walks forward into the map
      if (INTRO.on && state === "play" && P.alive) {
        const t = INTRO.t;
        const aim = mj((t - 0.55) / 0.42) * (1 - mj((t - 2.15) / 0.4));
        const rec = t >= 1.92 ? Math.exp(-(t - 1.92) * 14) : 0;
        const walk = 0; // she waits for the count on the spot: no walking without getting anywhere
        const ph = (t - 2.9) * 8.2, sw = Math.sin(ph), cw = Math.cos(ph);
        this.rot(B.spine, 0, 1, 0, 6 * aim + 5 * sw * walk);
        this.rot(B.spine, 1, 0, 0, -9 * rec + 6 * walk);
        this.rot(B.chest, 0, 1, 0, 8 * aim - 6 * sw * walk);
        this.rot(B.chest, 1, 0, 0, -11 * rec);
        this.rot(B.head, 0, 1, 0, -6 * aim);
        this.rot(B.head, 1, 0, 0, -4 * walk);
        this.off.y -= 0.025 * Math.abs(cw) * walk;
        if (t < 2.62) {
          // the gun hangs at her side first and comes up from there, past her hip, not past her face
          this.limb(
            B.uaR,
            B.laR,
            [lerp(-0.42, -0.1, aim), lerp(-0.85, 0.08 + 0.26 * rec, aim), lerp(0.15, 0.96, aim)],
            [lerp(-0.2, -0.02, aim), lerp(-0.62, 0.14 + 0.42 * rec, aim), lerp(0.45, 0.98 - 0.18 * rec, aim)]
          );
          this.limb(B.uaL, B.laL, [0.46, -0.62, -0.12], [-0.15, -0.45, 0.48]);
          this.gx = [[lerp(-0.12, 0.05, aim), lerp(-0.95, 0.07, aim) + 0.34 * rec, lerp(0.35, 1, aim)], [0.2, -0.8, 0.2]];
          this.nofore = 1;
        } else if (walk > 0.01) {
          // walking: arms swing opposite the legs
          this.limb(B.uaL, B.laL, [0.3, -0.85, 0.25 * sw * walk], [0.18, -0.75, 0.55 + 0.2 * sw * walk]);
          this.limb(B.uaR, B.laR, [-0.3, -0.85, -0.25 * sw * walk], [-0.18, -0.75, 0.55 - 0.2 * sw * walk]);
        }
        if (walk > 0.01) {
          const legL = [0.14, -0.95 + 0.12 * Math.max(0, sw) * walk, 0.32 * sw * walk], kneeL = [0.08, -0.9, -0.25 * Math.max(0, -sw) * walk - 0.1];
          const legR = [-0.14, -0.95 + 0.12 * Math.max(0, -sw) * walk, -0.32 * sw * walk], kneeR = [-0.08, -0.9, -0.25 * Math.max(0, sw) * walk - 0.1];
          const sv = [B.ulL, B.llL, B.ulR, B.llR].map((b) => this.q[b].clone());
          this.limb(B.ulL, B.llL, legL, kneeL);
          this.limb(B.ulR, B.llR, legR, kneeR);
          [B.ulL, B.llL, B.ulR, B.llR].forEach((b, i) => this.q[b].slerp(sv[i], 1 - walk));
        }
        k = INTRO.t < 0.08 ? 240 : Math.min(k, 18); // first pictures of the opening already face the lens
      } else {
        // Smoother gun raise everywhere (removes rough k=62 snap)
        if (this.tagA === "aim" && k > 34) k = 34;
        // Sprint touchdown forward crouch-slide look (looks only, same speed)
        const sp = Math.hypot(P.vel.x, P.vel.z);
        if (P.land && P.land.k <= 0.5 && sp > 6.5 && P.ground && !P.slash && P.slide <= 0) {
          const su = Math.sin(clamp(P.land.t / Math.max(0.12, P.land.d), 0, 1) * Math.PI);
          this.off.y -= 0.14 * su * this.U;
          this.rot(B.spine, 1, 0, 0, 14 * su);
          this.rot(B.chest, 1, 0, 0, 8 * su);
          this.rot(B.head, 1, 0, 0, -14 * su);
        }
        // Close-range kill face/shoulder wipe (upper-body overlay only when idle/moving freely)
        if (this.wipeT > 0) {
          this.wipeT = Math.max(0, this.wipeT - dt);
          const freeA = !this.tagA || this.tagA === "rest" || this.tagA === "carry" || this.tagA === "tote";
          if (freeA && !P.rail && this.wipeT > 0) {
            const w = Math.sin(clamp(1 - this.wipeT / 0.42, 0, 1) * Math.PI);
            this.rot(B.head, 0, 1, 0, -14 * w);
            this.rot(B.head, 1, 0, 0, 7 * w);
            this.rot(B.chest, 0, 1, 0, 8 * w);
            this.limb(B.uaL, B.laL, [lerp(0.35, 0.22, w), lerp(-0.85, 0.22, w), lerp(0.1, 0.72, w)], [lerp(0.15, -0.35, w), lerp(-0.6, 0.72, w), lerp(0.4, 0.42, w)]);
          }
        }
        // Explosion / heavy-recoil upper-body stumble overlay (zero movement or control change)
        if (this.stumbT > 0) {
          this.stumbT = Math.max(0, this.stumbT - dt);
          if (this.stumbT > 0) {
            const u = 1 - this.stumbT / 0.46;
            const w = Math.sin(clamp(u, 0, 1) * Math.PI) * (1 - 0.3 * u);
            const sx = this.stumbX || 0;
            this.rot(B.spine, 1, 0, 0, -14 * w);
            this.rot(B.chest, 1, 0, 0, -10 * w);
            this.rot(B.spine, 0, 0, 1, (10 * sx + 7 * Math.sin(u * 13)) * w);
            this.rot(B.head, 1, 0, 0, 12 * w);
            if (!this.tagA || this.tagA === "rest") {
              this.limb(B.uaL, B.laL, [0.76, 0.12 + 0.32 * Math.sin(u * 14), 0.18], [0.46, 0.56, 0.36]);
              this.limb(B.uaR, B.laR, [-0.76, 0.12 - 0.32 * Math.sin(u * 14), 0.18], [-0.46, 0.56, 0.36]);
            }
          }
        }
      }
    }
    return solvePass2.call(this, dt, k, g);
  };

  // ------------------------------------------------ glide / float: a real gliding pose instead of arms hanging or straight out
  // wings glide (hold jump while falling), and drifting in the air with no direction. Looks only.
  const GL = { w: 0, ms: -9, yaw: 0, bank: 0, ph: 0 };
  const glideWanted = () => {
    if (P.ground || P.rail || P.wallT > 0 || P.roll > 0 || P.slash || P.aimT > 0 || !P.alive || fpv() || INTRO.on) return 0;
    if (RG.tag !== "air") return 0;
    const sp = Math.hypot(P.vel.x, P.vel.z);
    const wings = typeof has === "function" && has("wings");
    if (wings && I.jumpH && P.vel.y < 0.6) return 1;
    if (P.tr && !(wings && I.jumpH && P.vel.y < 0.6) && !P.glide) return 0;
    if (P.glide) return 1;
    // no-direction jump drift: slow sideways speed, past the push of the jump
    // (in the air with no direction she used to float here with her hands up. Now she falls: POSE.freefall)
    return 0;
  };
  const solveGlide = RP.solve;
  RP.solve = function (dt, k, g) {
    if (this === RG && !this.stiff) {
      const want = glideWanted();
      if (this.ms - GL.ms > 3) { GL.w = 0; GL.bank = 0; GL.yaw = P.yaw; }
      GL.ms = this.ms;
      GL.w += (want - GL.w) * (1 - Math.exp(-dt * (want ? 7 : 9)));
      // bank into turns: how fast she is turning, smoothed
      let dy = P.yaw - GL.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      GL.yaw = P.yaw;
      const turn = dt > 0 ? clamp(dy / dt, -6, 6) : 0;
      GL.bank += (turn - GL.bank) * (1 - Math.exp(-dt * 5));
      if (GL.w > 0.004) {
        const w = mj(GL.w), t = G.time, wings = typeof has === "function" && has("wings");
        GL.ph += dt;
        // three slow waves whose speeds do not divide into each other, so the sway does not repeat
        const b1 = Math.sin(t * 1.7) * 0.62 + Math.sin(t * 2.63 + 1.1) * 0.38;
        const b2 = Math.sin(t * 2.21 + 0.7) * 0.55 + Math.sin(t * 0.83 + 2.2) * 0.45;
        const b3 = Math.sin(t * 1.13 + 2.0) * 0.6 + Math.sin(t * 3.07 + 0.4) * 0.4;
        const breath = Math.sin(t * 1.35) * 0.7 + Math.sin(t * 0.47 + 1.3) * 0.3;
        const sp = Math.hypot(P.vel.x, P.vel.z);
        const fast = clamp(sp / 9, 0, 1);
        const ix = clamp(I.x || 0, -1, 1), iy = clamp(I.y || 0, -1, 1);
        const bank = clamp(GL.bank / 3.2, -1, 1); // + turning left? sign checked in test
        const wide = wings ? 1 : 0.82;
        const trail = 0.18 + 0.42 * fast; // legs and the body stream back more the faster she goes
        this.blend(w, (z) => {
          z.rot(B.root, 1, 0, 0, 12 + 6 * fast + 1.6 * breath + 3 * iy);
          z.rot(B.root, 0, 0, 1, 16 * bank + 2.2 * ix);
          z.rot(B.spine, 1, 0, 0, 7 + 2 * fast + 1.8 * breath);
          z.rot(B.spine, 0, 0, 1, 8 * bank + 2.4 * b3);
          z.rot(B.chest, 0, 0, 1, 6 * bank + 2.2 * b2);
          z.rot(B.chest, 0, 1, 0, 3 * b1 - 4 * ix);
          z.rot(B.head, 1, 0, 0, -12 - 2 * breath - 3 * fast);
          z.rot(B.head, 0, 0, 1, -7 * bank + 1.5 * b3);
          z.rot(B.head, 0, 1, 0, 5 * ix + 2 * b2);
          // arms forward and out, elbows bent. They reach toward the input and open a little with speed, and keep moving with no input
          const ax = ix * 0.16, ay = iy * 0.1;
          z.limb(B.uaL, B.laL, [0.5 * wide + 0.05 * b1 + ax + 0.06 * fast, -0.12 + 0.08 * b1 + ay - 0.04 * bank, 0.78 - 0.06 * fast], [0.22 + ax * 0.6, -0.28 + 0.07 * b2 + ay, 0.92]);
          z.limb(B.uaR, B.laR, [-0.48 * wide - 0.05 * b2 + ax - 0.06 * fast, -0.18 - 0.07 * b2 + ay + 0.04 * bank, 0.74 - 0.06 * fast], [-0.18 + ax * 0.6, -0.34 - 0.06 * b1 + ay, 0.9]);
          // legs trail behind, knees loose, fluttering out of step with each other
          z.limb(B.ulL, B.llL, [0.15, -0.78 + 0.12 * trail, -0.42 - trail + 0.06 * b1], [0.08, -0.72, -0.68 - trail * 0.6 + 0.05 * b2]);
          z.limb(B.ulR, B.llR, [-0.16, -0.62 + 0.1 * trail, -0.62 - trail * 0.8 - 0.05 * b2], [-0.1, -0.86, -0.5 - trail * 0.5 - 0.05 * b3]);
          z.foot(B.ftL, 28 + 8 * trail + 3 * b1);
          z.foot(B.ftR, 34 + 8 * trail + 3 * b2);
        });
      }
    }
    return solveGlide.call(this, dt, k, g);
  };

  // ------------------------------------------------ countdown: 3, 2, 1, Fight. Campaign and multiplayer. Until it is over nobody moves, shoots or
  // gets hurt, no enemy comes in and no clock runs. In the campaign the opening plays first
  const CD = { on: 0, t: 0, shown: "", el: null, armed: 0, len: 3 };
  window.COUNT = CD;
  const cdEl = () => {
    if (CD.el) return CD.el;
    const d = document.createElement("div");
    d.id = "rb_cd";
    d.className = "announce-mid cd";
    d.setAttribute("role", "status");
    d.style.cssText = "display:none;pointer-events:none;z-index:850";
    document.body.appendChild(d);
    return (CD.el = d);
  };
  const cdShow = (txt) => {
    const d = cdEl();
    d.textContent = txt || "";
    d.style.display = txt ? "block" : "none";
    CD.shown = txt;
    document.body.classList.toggle("counting", !!txt);
  };
  const story = () => RD.mode === "waves";
  const quiet = () => window.CAPC && !window.CDTEST; // the picture tools do not wait
  const cdActive = () => (CD.on || INTRO.on) && state === "play";
  const cdStart = () => {
    if (quiet()) return;
    CD.on = 1;
    CD.t = CD.len;
    CD.armed = 0;
    CD.go = 0;
    CD.hold = P.pos.clone();
  };
  CD.start = cdStart;
  const cdStop = () => { CD.on = CD.armed = CD.go = 0; cdShow(""); };
  if (typeof begin === "function") {
    const beginCD = begin;
    begin = function (m) {
      cdStop();
      const r = beginCD.apply(this, arguments);
      // online the count starts when the other one is there, see NET.round below
      if (story() || RD.mode === "coop") CD.armed = 1;
      return r;
    };
  }
  // every new place in the campaign counts down as well
  if (typeof toStage === "function") {
    const toStage0 = toStage;
    toStage = function () { const r = toStage0.apply(this, arguments); if (story()) CD.armed = 1; return r; };
  }
  // a duel against the ai: every round counts down, and they step in on Fight
  if (typeof duelRound === "function") {
    const duel0 = duelRound;
    duelRound = function () {
      const r = duel0.apply(this, arguments);
      if (!quiet()) { RD.bw = 0.02; P.hold = 0; cdStart(); }
      return r;
    };
  }
  if (typeof updP === "function") {
    const updP0 = updP;
    updP = function (dt) {
      if (state === "play") {
        // the last bit of the opening already counts
        if (CD.armed && (!INTRO.on || INTRO.t > 3.3) && !(RD.mode === "coop" && WV.sync > 0)) cdStart();
        if (CD.on && !P.alive) cdStop();
        if (CD.on) {
          CD.t -= dt;
          if (CD.t <= 0) {
            CD.on = 0;
            CD.go = 0.7;
            cdShow("Fight");
            AU.play("bell", 0.8);
          } else {
            const txt = String(Math.max(1, Math.ceil(CD.t - 1e-6)));
            if (txt !== CD.shown) { cdShow(txt); AU.play("tick", 0.6, 1 + 0.1 * (3 - +txt)); }
          }
        } else if (CD.go > 0 && (CD.go -= dt) <= 0) cdShow("");
      }
      if (!cdActive()) return updP0.apply(this, arguments);
      if (INTRO.on) P.yaw = INTRO.yw;
      const saved = {};
      for (const k in I) { saved[k] = I[k]; I[k] = 0; }
      P.inv = Math.max(P.inv, 0.4);
      const r = updP0.apply(this, arguments);
      // what is held down stays held, what was tapped is forgotten
      for (const k in I) I[k] = typeof EDGE !== "undefined" && EDGE[k] ? 0 : saved[k];
      const h = CD.on ? CD.hold : null;
      if (h) { P.pos.x = h.x; P.pos.z = h.z; }
      P.vel.x = 0; P.vel.z = 0;
      return r;
    };
  }
  if (typeof rounds === "function") {
    const rounds0 = rounds;
    rounds = function (dt) {
      if (cdActive()) return;
      return rounds0.apply(this, arguments);
    };
  }
  if (typeof NET !== "undefined" && NET.round) {
    const nr0 = NET.round, ns0 = NET.start;
    NET.start = function () {
      const r = ns0.apply(this, arguments);
      // the next game of the same room
      if (RD.mode === "brawl" && this.pn > 0) cdStart();
      return r;
    };
    NET.round = function (dt) {
      if (cdActive()) return;
      const p0 = this.pn, f0 = this.full, r = nr0.apply(this, arguments);
      // somebody walked in (or the fourth one in 2v2): both sides see that at the same moment
      if ((p0 <= 0 && this.pn > 0) || (!f0 && this.full)) cdStart();
      return r;
    };
  }
  if (typeof BOTS !== "undefined" && BOTS.tick) {
    const bt0 = BOTS.tick;
    BOTS.tick = function () { if (cdActive()) return; return bt0.apply(this, arguments); };
  }
  if (typeof WV !== "undefined" && WV.tick) {
    const wt0 = WV.tick;
    WV.tick = function (dt) {
      if (cdActive()) return;
      return wt0.apply(this, arguments);
    };
  }
  addEventListener("visibilitychange", () => { if (state !== "play") cdShow(""); });


  // --------------------------------------------------- Max, 28 Dec: movement changes he asked for. These do change play.
  // Jump height. Height grows with the square of the launch speed, so 1.12 more height is sqrt(1.12) more speed.
  const JUMP_HEIGHT = 1.12; // 1.10 to 1.15 asked. 1 = old height
  const JUMP_V = Math.sqrt(JUMP_HEIGHT);
  if (typeof doJump === "function") {
    const doJump0 = doJump;
    doJump = function () {
      const ok = doJump0.apply(this, arguments);
      if (ok && P.vel.y > 0) P.vel.y *= JUMP_V;
      return ok;
    };
  }
  if (typeof spinTurn === "function") {
    const spinTurn0 = spinTurn;
    spinTurn = function (dt) {
      const was = P.spun;
      const r = spinTurn0.apply(this, arguments);
      if (!was && P.spun && P.vel.y > 0) P.vel.y *= JUMP_V;
      return r;
    };
  }

  // Shift dash wait and F grab: the later notes of 28 Dec win (F takes what the crosshair is on), they are in play.js

  // The hidden dash: double-tap W, A, S or D in the air, once per airtime, only when the normal dash is used up. Nothing on screen tells about it.
  // Double-tap on the ground stays the normal dash. Does not use or start the Shift dash cooldown.
  const AIRDASH_DIST = 5.2;
  const AIRDASH_TIME = 0.16;
  const AIRDASH_WINDOW = 0.28;
  const AD = { used: 0, t: 0, dir: V3(), tap: {}, left: 0 };
  const adDir = (a) => {
    const s = Math.sin(P.yaw), c = Math.cos(P.yaw);
    if (a === "fwd") return V3(s, 0, c);
    if (a === "back") return V3(-s, 0, -c);
    if (a === "left") return V3(c, 0, -s);
    return V3(-c, 0, s);
  };
  const adReset = () => {
    if (P.ground || P.rail || P.grab) AD.used = 0;
  };
  const adTry = (a) => {
    adReset();
    if (state !== "play" || P.ground || P.rail || P.grab || !P.alive || P.stunT > 0 || AD.used) return;
    if (P.dashN > 0) return;
    if (typeof cdActive === "function" && cdActive()) return;
    AD.used = 1;
    const d = adDir(a).normalize();
    AD.dir.copy(d);
    AD.t = AIRDASH_TIME + 0.12;
    const sp = AIRDASH_DIST / AIRDASH_TIME;
    P.vel.x = d.x * sp;
    P.vel.z = d.z * sp;
    P.vel.y = Math.max(P.vel.y, 1.2);
    AD.left = AIRDASH_TIME;
    AU.play("dash", 0.45, 1.25);
    const c0 = chest();
    ring(c0, 1.1, [0.95, 0.9, 1], 0.16, 0);
    flash(c0, [1.4, 1.5, 1.8], 5, 0.08);
  };
  addEventListener("keydown", (e) => {
    if (e.repeat || state !== "play") return;
    const k = typeof keyId === "function" ? keyId(e.code) : e.code;
    const a = (typeof KMAP !== "undefined" && KMAP[k]) || (typeof ALTK !== "undefined" && ALTK[k]);
    if (!/^(fwd|back|left|right)$/.test(a || "")) return;
    const t = performance.now() / 1000;
    if (t - (AD.tap[a] || -9) <= AIRDASH_WINDOW) {
      AD.tap[a] = -9;
      adTry(a);
    } else AD.tap[a] = t;
  });
  if (typeof updP === "function") {
    const updPAD = updP;
    updP = function (dt) {
      adReset();
      const r = updPAD.apply(this, arguments);
      adReset();
      if (AD.left > 0) {
        AD.left -= dt;
        if (AD.left > 0 && !P.ground && !P.rail) {
          const sp = AIRDASH_DIST / AIRDASH_TIME;
          P.vel.x = AD.dir.x * sp;
          P.vel.z = AD.dir.z * sp;
        }
      }
      if (AD.t > 0) AD.t = Math.max(0, AD.t - dt);
      return r;
    };
  }
  const solveAD = RP.solve;
  RP.solve = function (dt, k, g) {
    const out = solveAD.call(this, dt, k, g);
    if (this === RG && !this.stiff && AD.t > 0 && !fpv()) {
      const w = Math.sin(Math.min(1, AD.t / (AIRDASH_TIME + 0.12)) * Math.PI);
      this.blend(0.85 * w, (z) => {
        z.rot(B.root, 1, 0, 0, 28);
        z.rot(B.spine, 1, 0, 0, 10);
        z.rot(B.head, 1, 0, 0, -16);
        z.limb(B.uaL, B.laL, [0.25, -0.15, -0.9], [0.15, -0.05, -0.95]);
        z.limb(B.uaR, B.laR, [-0.25, -0.15, -0.9], [-0.15, -0.05, -0.95]);
        z.limb(B.ulL, B.llL, [0.12, -0.35, -0.85], [0.08, -0.2, -0.95]);
        z.limb(B.ulR, B.llR, [-0.12, -0.55, 0.55], [-0.08, -0.85, 0.25]);
      });
    }
    return out;
  };


  // ------------------------------------------------ gun jump: regular airtime with a gun out, with WASD. Looks only.
  // Lean and bank toward the input, legs tuck on the way up and open on the way down, react to a direction change.
  const GJ = { w: 0, ms: -9, yaw: 0, bank: 0, ix: 0, iy: 0, kick: 0, ph: 0 };
  const solveGJ = RP.solve;
  RP.solve = function (dt, k, g) {
    const out = solveGJ.call(this, dt, k, g);
    if (this !== RG || this.stiff || fpv() || INTRO.on) return out;
    const gun = !!P.gk;
    const moving = Math.hypot(I.x || 0, I.y || 0) > 0.15 || Math.hypot(P.vel.x, P.vel.z) > 2.2;
    const air = !P.ground && !P.rail && !P.grab && !(P.wallT > 0) && P.alive && !P.slash && !(P.roll > 0);
    const glideOn = GL.w > 0.35;
    const want = gun && air && moving && !glideOn && AD.t <= 0 ? 1 : 0;
    if (this.ms - GJ.ms > 3) { GJ.w = 0; GJ.yaw = P.yaw; GJ.bank = 0; GJ.kick = 0; }
    GJ.ms = this.ms;
    GJ.w += (want - GJ.w) * (1 - Math.exp(-dt * (want ? 8 : 10)));
    let dy = P.yaw - GJ.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    GJ.yaw = P.yaw;
    const turn = dt > 0 ? clamp(dy / dt, -7, 7) : 0;
    GJ.bank += (turn - GJ.bank) * (1 - Math.exp(-dt * 6));
    const ix = clamp(I.x || 0, -1, 1), iy = clamp(I.y || 0, -1, 1);
    const dix = ix - GJ.ix, diy = iy - GJ.iy;
    GJ.ix = ix; GJ.iy = iy;
    if (Math.hypot(dix, diy) > 0.4) GJ.kick = 1;
    GJ.kick *= Math.exp(-dt * 4.5);
    if (GJ.w < 0.01) return out;
    // keep the apex pose and the vertical spin readable
    let keep = 1;
    if (RG.jSpin && P.airT < 0.42 && P.aimT <= 0) keep = 0.25 + 0.75 * mj(P.airT / 0.42) * 0;
    if (P.aimT <= 0 && P.airT > 0.12) { const ap = mj(1 - Math.min(1, Math.abs(P.vel.y) / 3.4)); keep = Math.min(keep, 1 - 0.55 * ap); }
    const aim = P.aimT > 0 || I.fire ? 0.35 : 1; // aiming and shooting: smaller body motion, gun stays on the aim
    const w = mj(GJ.w) * keep;
    if (w < 0.01) return out;
    const t = G.time;
    GJ.ph += dt;
    const b1 = Math.sin(t * 1.9) * 0.6 + Math.sin(t * 2.87 + 0.8) * 0.4;
    const b2 = Math.sin(t * 2.37 + 1.4) * 0.55 + Math.sin(t * 0.91 + 0.2) * 0.45;
    const breath = Math.sin(t * 1.45) * 0.65 + Math.sin(t * 0.53 + 1.7) * 0.35;
    const vy = P.vel.y;
    const rise = clamp(vy / 8, 0, 1);
    const fall = clamp(-vy / 10, 0, 1);
    const apex = 1 - clamp(Math.abs(vy) / 4, 0, 1);
    const bank = clamp(GJ.bank / 3.4, -1, 1);
    const sp = clamp(Math.hypot(P.vel.x, P.vel.z) / 10, 0, 1);
    this.blend(w, (z) => {
      z.rot(B.root, 1, 0, 0, (8 * iy + 6 * sp + 10 * rise - 4 * fall) * aim + 1.4 * breath);
      z.rot(B.root, 0, 0, 1, (14 * bank + 8 * ix) * aim + 1.6 * b2);
      z.rot(B.spine, 1, 0, 0, (4 * iy + 2.2 * breath + 5 * GJ.kick) * aim);
      z.rot(B.spine, 0, 0, 1, (7 * bank + 4 * ix) * aim + 2 * b1);
      z.rot(B.chest, 0, 0, 1, (5 * bank + 3 * ix) * aim + 1.8 * b2);
      z.rot(B.chest, 0, 1, 0, 3 * b1 * aim - 3 * ix * aim);
      z.rot(B.head, 1, 0, 0, -6 * aim - 1.5 * breath);
      z.rot(B.head, 0, 0, 1, (-5 * bank - 2 * ix) * aim);
      // rise: knees tuck. apex: legs open. fall: legs reach down and trail
      const tuck = rise, open = apex, down = fall;
      z.limb(B.ulL, B.llL,
        [0.14 + 0.06 * ix, -0.85 + 0.38 * tuck - 0.05 * down, -0.15 - 0.45 * tuck - 0.25 * open + 0.1 * down + 0.04 * b1],
        [0.08, -0.55 - 0.3 * down - 0.1 * open + 0.25 * tuck, -0.35 - 0.35 * tuck - 0.2 * open]);
      z.limb(B.ulR, B.llR,
        [-0.14 + 0.06 * ix, -0.8 + 0.32 * tuck - 0.04 * down, -0.22 - 0.4 * tuck - 0.2 * open + 0.08 * down - 0.04 * b2],
        [-0.08, -0.6 - 0.26 * down - 0.08 * open + 0.22 * tuck, -0.3 - 0.3 * tuck - 0.15 * open]);
      z.foot(B.ftL, 18 + 16 * tuck + 8 * down);
      z.foot(B.ftR, 22 + 14 * tuck + 8 * down);
      // free arm follows the input a little; gun arm stays quieter while aiming
      z.limb(B.uaL, B.laL, [0.42 + 0.12 * ix + 0.04 * b1, -0.2 + 0.08 * iy + 0.05 * b2, 0.35 + 0.1 * sp], [0.2 + 0.06 * ix, -0.35, 0.7]);
    });
    // small gun sway, weaker while aiming or firing so the shot still reads on the aim
    const guns = this.gun;
    if (guns && guns[0] && guns[0].visible) {
      const sw = (aim < 1 ? 0.012 : 0.035) * w;
      guns[0].rotateZ(sw * (b1 + 0.6 * ix));
      guns[0].rotateX(sw * 0.7 * (b2 + breath));
    }
    return out;
  };

  // ------------------------------------------------ the game's own feet on the rail (grind.js, 8.42)
  railFeet = function (r) {
    const F = r.rf;
    if (!F || r.stiff) return void (r.rw = 0);
    // her feet reach for the rail, they are not on it from one moment to the next
    // each foot has its own way back: one that was in the air for a trick used to be on the rail in one frame
    r.rw = r.tn && r.tn.on ? 0 : Math.min(1, (r.rw || 0) + 0.11);
    const RW = r.rwf || (r.rwf = [0, 0]), RQ = r.rqf || (r.rqf = [0, 0]), rqFresh = r.rwm !== r.ms - 1;
    if (rqFresh) RW[0] = RW[1] = 0;
    r.rwm = r.ms;
    r.lSv = r.lSv || [0, 1, 2, 3, 4, 5].map(() => new T3.Quaternion());
    for (let i = 0; i < 6; i++) r.lSv[i].copy(r.c[(i < 3 ? B.ulL : B.ulR) + (i % 3)]);
    r.lOn = 1;
    const c = Math.cos(F.h * D2R), s = Math.sin(F.h * D2R), fl = Math.hypot(F.l.x, F.l.z) || 1, dx = F.l.x / fl, dz = F.l.z / fl, sl = clamp(F.l.y / fl, -1.2, 1.2);
    const lead = dx * c - dz * s > 0 ? 1 : -1; // is her left the front of the rail
    for (let i = 0; i < 2; i++) {
      RW[i] = r.tn && r.tn.on ? 0 : clamp(RW[i] + (F.w[i] ? 0.08 : -0.1), 0, 1);
      if (!RW[i] && !F.w[i]) continue;
      const w_ = sst(RW[i]);
      const u = i ? B.ulR : B.ulL, l = u + 1, f = u + 2, q0 = F.one >= 0 ? 0 : (i ? -1 : 1) * lead * 0.27 * r.U;
      const q = RQ[i] = rqFresh ? q0 : lerp(RQ[i], q0, 0.2);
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
  };
  // ------------------------------------------------ the game's own foot planting (core.js, 8.42) with the lines about standing changed
  RP.plant = function (dt) {
      const X = this.at,
        c = Math.cos(X.yaw),
        s = Math.sin(X.yaw),
        e = X.sc * this.mesh.scale.x,
        gy = this.gy,
        W_ = this.w,
        D = this.qd;
      let need = 0;
      const calm = this.pl === 2 && /^(idle|fid)/.test(this.tag) && (this.sp || 0) < 0.6 && !this.quick;
      const G_ = this.fl;
      for (let f = 0; f < 2; f++) {
        const L = G_[f],
          ul = f ? B.ulR : B.ulL,
          ft = ul + 2,
          S = this.sole[f],
          A_ = this.p[ft],
          Q = this.c[ft],
          H = this.p[ul],
          bh = S.b.z - S.h.z;
        // where the sole is now, as the spot the ball of the foot covers once it is flat
        _f1.copy(S.h).applyQuaternion(Q);
        _f2.copy(S.b).applyQuaternion(Q);
        _f3.set(1, 0, 0).applyQuaternion(Q);
        let yw = Math.atan2(-_f3.z, _f3.x);
        const heel = _f1.y < _f2.y,
          low = A_.y + Math.min(_f1.y, _f2.y) - gy;
        let Fx, Fz;
        if (heel) {
          Fx = A_.x + _f1.x + Math.sin(yw) * bh;
          Fz = A_.z + _f1.z + Math.cos(yw) * bh;
        } else {
          Fx = A_.x + _f2.x;
          Fz = A_.z + _f2.z;
        }
        const put = () => {
          L.x = X.x + (Fx * c + Fz * s) * e;
          L.z = X.z + (Fz * c - Fx * s) * e;
          L.yw = X.yaw + yw;
          L.y = Math.max(0, low);
          L.on = 1;
          L.su = 0;
        };
        let lift = 0,
          tip = 0,
            hl = 0;
        if (!X.ok || !this.pl) L.on = 0;
        else if (this.pl === 1) {
          if (this.st[f]) {
            if (!L.on || L.su) put();
          } else L.on = 0;
        } else if (this.pl === 3) {
          if (f !== this.push) L.on = 0;
        } else {
          const sp = this.sp || 0;
          if (!L.on) {
            put();
            if (low > 0.05) {
              L.su = 1e-3;
              L.fx = L.x;
              L.fz = L.z;
              L.fw = L.yw;
              L.fy = L.y;
              L.T = 0.15;
            }
          }
          const T = this.drawn(f),
            iy = T.yw,
            ix = T.x,
            iz = T.z;
          const wx = X.x + (ix * c + iz * s) * e,
            wz = X.z + (iz * c - ix * s) * e,
            ww = X.yaw + iy,
            er = Math.hypot(wx - L.x, wz - L.z) / this.U,
            ea = Math.abs(wrapR(ww - L.yw)),
            O = G_[1 - f];
          L.er = er;
          // the foot that is further off goes first
          if (!L.su && (!calm || O.su || er > (O.er || 0) - 0.03) && (er > (this.thr || 0.075) + sp * 0.02 || ea > 0.42) && (!O.su || (!calm && O.su > 0.55))) {
            L.su = 1e-3;
            L.fx = L.x;
            L.fz = L.z;
            L.fw = L.yw;
            L.fy = 0;
            // nobody rushes her: a calm step is low and takes its time
            L.T = calm ? (this.tag[0] === "f" ? clamp(0.3 + er * 0.3, 0.3, 0.46) : clamp(0.22 + er * 0.3, 0.24, 0.38)) : clamp(0.18 + er * 0.12 - sp * 0.015, 0.16, 0.3);
            L.h = calm ? 0.03 + Math.min(0.05, er * 0.1) : 0.045 + Math.min(0.08, er * 0.12);
          }
          if (L.su && L.tx !== undefined && Math.hypot(wx - L.tx, wz - L.tz) > 0.22 * this.U) {
            L.su = 1e-3;
            L.fx = L.x;
            L.fz = L.z;
            L.fw = L.yw;
            L.fy = L.y;
            L.T = 0.2;
          }
          L.tx = wx;
          L.tz = wz;
          if (L.su) {
            L.su += dt / L.T;
            const u = Math.min(1, L.su),
              k = sst(u * 1.18 - 0.09);
            L.x = lerp(L.fx, wx, k);
            L.z = lerp(L.fz, wz, k);
            L.yw = L.fw + wrapR(ww - L.fw) * k;
            L.y = lerp(L.fy || 0, 0, k) + (L.h || 0.04) * this.U * Math.sin(u * Math.PI) ** 2;
            tip = 12 * Math.sin(u * Math.PI) ** 2;
              hl = (L.hp || 0) * (1 - sst(Math.min(1, u * 1.6)));
            if (L.su >= 1) {
              L.su = 0;
              L.y = 0;
            }
          }
        }
        let move = 0;
        _f4.copy(A_);
        _fq.copy(Q);
        if (L.on) {
          if (!L.su) L.y *= Math.exp(-dt * (L.y > 0.06 ? 17 : 30));
          const x = (L.x - X.x) / e,
            z = (L.z - X.z) / e,
            lx = x * c - z * s,
            lz = x * s + z * c;
          let dy = wrapR(L.yw - X.yaw - yw);
          if (Math.abs(dy) > 0.9 && !L.su) {
            dy = 0.9 * Math.sign(dy);
            L.yw = X.yaw + yw + dy;
          }
          if (this.pl === 2) {
            _fq0.copy(this.q[ft]).premultiply(_q.setFromAxisAngle(UP, wrapR(L.yw - X.yaw - this.dr[f].yw)));
            if (tip) _fq0.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), tip * D2R));
            _fq.slerp(_fq0, 1 - Math.exp(-dt * 26));
            _f3.set(1, 0, 0).applyQuaternion(_fq);
            yw = Math.atan2(-_f3.z, _f3.x);
          } else {
            yw += dy;
            _fq.premultiply(_q.setFromAxisAngle(UP, dy));
          }
          _fq0.copy(_fq);
          const mx = (this.len[ul] + this.len[ul + 1]) * 0.9975;
          const at = (p) => {
            _fq.copy(_fq0);
            if (p) _fq.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), p * D2R));
            _f1.copy(S.h).applyQuaternion(_fq);
            _f2.copy(S.b).applyQuaternion(_fq);
            if (_f1.y < _f2.y) _f4.set(lx - Math.sin(yw) * bh - _f1.x, gy + L.y - _f1.y, lz - Math.cos(yw) * bh - _f1.z);
            else _f4.set(lx - _f2.x, gy + L.y - _f2.y, lz - _f2.z);
            return _f4.distanceTo(H) - mx;
          };
          let hb = 0,
            o = at(0);
          // how far the hips have to come down for this leg, asked every time, also while it reaches. Asked only when it did not,
          // the answer flipped from one frame to the next and shook both knees
          if (this.pl === 2 && !L.su) {
            const m2 = (this.len[ul] + this.len[ul + 1]) * 0.992,
              h2 = (_f4.x - H.x) ** 2 + (_f4.z - H.z) ** 2;
            need = Math.max(need, Math.min((calm ? 0.1 : 0.22) * this.U, H.y + this.py - _f4.y - Math.sqrt(Math.max(0.05, m2 * m2 - h2))));
          }
          if (L.su && this.pl === 2) {
            // a foot on its way is not nailed to anything: it goes as far as the leg does. The knee is already bent when the foot comes into
            // reach: from a leg pulled dead straight it folded 50 degrees in one frame
            at(hl);
            const n2 = Math.sin(Math.min(1, L.su) * Math.PI) ** 2, m3 = mx * (1 - 0.06 * n2), k3 = 0.002 + 0.03 * n2, d3 = _f4.distanceTo(H), z3 = (d3 - m3) / k3;
            _f4.sub(H).multiplyScalar((d3 - k3 * (z3 > 30 ? z3 : Math.log(1 + Math.exp(z3)))) / d3).add(H);
          } else if (o > 0) {
            const h2 = (_f4.x - H.x) ** 2 + (_f4.z - H.z) ** 2,
              vr = Math.sqrt(Math.max(0.05, mx * mx - h2));
            if (this.pl === 1) need = Math.max(need, Math.min(0.22 * this.U, H.y + this.py - _f4.y - vr));
            const pm = clamp((this.pl === 3 ? 56 : 60) - Math.asin(clamp(-_f3.set(0, 0, 1).applyQuaternion(_fq0).y, -1, 1)) / D2R, 0, 74);
            let a = 0,
              b = 0,
              o1 = o;
            while (b < pm && o1 > 0) {
              a = b;
              b = Math.min(pm, b + 7);
              const q = at(b);
              if (q >= o1 && q > 0) {
                b = a;
                break;
              }
              o1 = q;
            }
            if (o1 > 0) {
              at(b);
              if (this.pl === 3) {
                L.on = 0;
                _f4.copy(A_);
                _fq.copy(Q);
              } else {
                const d = _f4.distanceTo(H);
                _v.subVectors(_f4, H)
                  .multiplyScalar(mx / d)
                  .add(H)
                  .sub(_f4);
                _f4.add(_v);
                const wx = (_v.x * c + _v.z * s) * e,
                  wz = (_v.z * c - _v.x * s) * e;
                L.x += wx;
                L.z += wz;
              }
            } else {
              for (let i = 0; i < 5; i++) {
                const m = (a + b) / 2;
                at(m) > 0 ? (a = m) : (b = m);
              }
              at(b);
            }
            hb = b;
          }
          // a heel that had already come up stays up as the foot leaves
          if (!L.su) L.hp = hb;
          move = L.on;
        }
        const mn = this.pl === 1 && !L.on ? clamp((this.drawn(f).y - this.lo) * 0.6, 0, 0.1) : this.mn;
        L.lf =
          L.on || this.sup
            ? 0
            : low >= mn
              ? (L.lf || 0) * Math.exp(-dt * 24)
              : lerp(L.lf || 0, mn - low, 1 - Math.exp(-dt * (low < -0.02 ? 36 : 6 + 30 * clamp(this.tsw / 0.15, 0, 1))));
        if (!L.on && !this.sup && (low < 0 || L.lf > 0.004)) {
          _f4.copy(A_);
          _f4.y += Math.max(L.lf, low < 0 && low > -0.05 ? -low : 0);
          _fq.copy(Q);
          move = 1;
        }
          // coming to rest out of a cut or a run: the foot goes from where it was seen last to where it belongs, heel and all
          if (move && calm && L.wqq && L.wqm === this.ms - 1) {
            if (!L.wqc) {
              L.wqc = 1;
              const x = (L.wqx - X.x) / e, z = (L.wqz - X.z) / e;
              (L.wqo = L.wqo || V3()).set(x * c - z * s, L.wqy, x * s + z * c).sub(_f4);
              _q.setFromAxisAngle(UP, -X.yaw).multiply(L.wqq);
              (L.wqr = L.wqr || new T3.Quaternion()).copy(_fq).conjugate().premultiply(_q);
              if (L.wqo.length() > 0.5 * this.U) L.wqc = 2;
            }
            const k = L.wqc < 2 ? 1 - mj((L.wqc - 1) / 0.24) : 0;
            if (k > 0) {
              L.wqc += dt;
              _f4.addScaledVector(L.wqo, k);
              _fq.premultiply(_q.identity().slerp(L.wqr, k));
              const d = _f4.distanceTo(H), m = (this.len[ul] + this.len[ul + 1]) * 0.9975;
              if (d > m) _f4.sub(H).multiplyScalar(m / d).add(H);
            } else L.wqc = 2;
          }
        if (move && !calm && (this.pl !== 1 || this.tsw < 0.5)) {
          // the spot is found over a few frames when she comes from somewhere else. Out of the floor always at once
          const y = _f4.y,
            d = _f1.subVectors(_f4, A_).length(),
            m = (this.pl === 1 ? lerp(0.045, 0.4, clamp((this.tsw - 0.14) / 0.36, 0, 1) ** 2) : 0.045) * this.U;
          if (d > m) {
            _f4.copy(A_).addScaledVector(_f1, m / d);
            if (y > _f4.y && low < 0) _f4.y = y;
            _fq0.copy(_fq);
            _fq.copy(Q).slerp(_fq0, m / d);
          }
        }
        if (move) {
          {
            const o = _f1.subVectors(A_, H).normalize(),
              k = _f2.subVectors(this.p[ul + 1], H);
            k.addScaledVector(o, -k.dot(o));
            _po2
              .set(0, 0, 1)
              .applyQuaternion(this.c[ul])
              .multiplyScalar(0.05 * this.U)
              .addScaledVector(k, 1.4);
          }
          legTo(this, this.c, f, H, _f4, _po2);
          this.p[ul + 1].copy(_lk);
          A_.copy(_f4);
          Q.copy(_fq);
          for (let i = ul; i <= ft; i++) {
            _q.copy(this.cq[i]).conjugate().premultiply(this.c[i]);
            if (_q.w < 0) _q.set(-_q.x, -_q.y, -_q.z, -_q.w);
            const L_ = Math.hypot(_q.x, _q.y, _q.z),
              g = Math.min(L_ > 1e-6 ? (2 * Math.atan2(L_, _q.w)) / L_ / dt : 2 / dt, 30 / Math.max(L_, 1e-6)),
              o = i * 3,
              ff = this.f0[i];
            W_[o] = _q.x * g - ff * D[o];
            W_[o + 1] = _q.y * g - ff * D[o + 1];
            W_[o + 2] = _q.z * g - ff * D[o + 2];
          }
        }
          L.wqx = X.x + (A_.x * c + A_.z * s) * e;
          L.wqz = X.z + (A_.z * c - A_.x * s) * e;
          L.wqy = A_.y;
          L.wqq = (L.wqq || new T3.Quaternion()).setFromAxisAngle(UP, X.yaw).multiply(Q);
          L.wqm = this.ms;
          if (!calm) L.wqc = 0;
      }
      if (this.pl === 2 && !this.stiff) {
        const w = calm ? 15 : 24, a = this.py - need, k = ((this.pyv || 0) + w * a) * dt, e = Math.exp(-w * dt);
        this.pyv = ((this.pyv || 0) - w * k) * e;
        this.py = need + (a + k) * e;
      } else {
        this.pyv = 0;
        this.py += (need - this.py) * (1 - Math.exp(-dt * (need > this.py ? 34 : 14)));
      }
    };
}
