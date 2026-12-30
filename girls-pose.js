// girls-pose.js: Max's notes on the preview poses, 28 Dec 2026. Load after poses.js. Looks only: classes menu and class cards.
"use strict";
{
  // two blades never cross any more: they open like a V
  GLB_.two = { R: { g: [-0.34, 1.08, 0.3], d: [-0.42, 0.88, 0.2], e: [-1, -0.5, -0.2] }, L: { g: [0.34, 1.08, 0.3], d: [0.42, 0.88, 0.2], e: [1, -0.5, -0.2] } };
  // Spine: one arm blade up, the other swept out low
  GLB_.reap = { R: { g: [-0.42, 1.6, 0.2], e: [-1, -0.4, 0], w: [-0.22, 1, 0.12], f: "grip" }, L: { g: [0.5, 0.98, 0.16], e: [0.8, 0.2, -0.7], w: [0.66, -0.74, 0.3], f: "grip" } };
  // Grin: one cleaver up beside her face, the other hangs at her side
  GLB_.butcher = { R: { g: [-0.34, 1.36, 0.26], d: [-0.22, 0.96, 0.16], e: [-0.9, -0.9, 0] }, L: { g: [0.5, 0.93, 0.16], d: [0.62, -0.74, 0.28], e: [1, 0.1, -0.6] } };
  // Dirge: the stand upright beside her, its end well clear of her legs
  GLB_.staff = { R: { g: [-0.48, 1.14, 0.26], d: [0.07, 1, -0.1], e: [-1, -0.4, -0.3], tu: 0.15 }, L: "hairL" };
  // Mask: the left hand out by the muzzle, both arms lie on the rifle
  Object.assign(GLW.yoke.R, { x: 0.36, e: [-0.7, -1, 0.05] });
  Object.assign(GLW.yoke.L, { x: 0.56, e: [0.7, -1, 0.05] });
  GLW.yoke.gun.g = [0.04, 0.1, -0.145];
  // Knox: the gun goes up like a winner's fist
  GLW.win = { R: { g: [-0.42, 1.62, 0.16], d: [-0.2, 1, 0.12], u: [0.1, 0.1, -1], e: [-1, -0.2, 0] }, L: "hipL" };
  // Ribs: one at you, one at heaven
  GLW.saint = { R: { g: [-0.24, 1.32, 0.46], d: [0.06, 0, 1], u: [0.5, 0.85, 0], e: [-1, -0.5, 0], tu: 0.4 }, L: { g: [0.46, 1.8, 0.04], d: [0.24, 1, 0.08], u: [-0.1, 0.1, -1], e: [1, 0, -0.2] } };

  GLW.sky.R.u = [0.1, 0.1, -1];
  GLW.crown.R.u = [0.1, 0.1, -1];

  const set = (k, o) => Object.assign(GLAM[k], o);
  set("ribs", { h: [8, 18], s: [-10, -12], c: [-10, 6], n: [-6, 6, 14], L: [0.1, -0.62, 0.62, 0.06, -1, -0.5], R: [-0.04, -1, -0.06, -0.03, -1, -0.34], f: [44, 8, 52, -6], fl: 0.17, d: "saint" });
  set("riot", { L: [0.05, -1, 0.1, 0.02, -1, -0.24], R: [-0.05, -1, -0.02, -0.02, -1, -0.12], f: [48, 6, 52, -6], fl: 0.15 });
  set("knox", { l: "win", p: "sky", d: "crown", n: [-10, 4, 12] });
  set("spine", { L: [0.04, -1, 0.02, 0.02, -1, -0.2], R: [-0.16, -0.8, 0.45, -0.04, -1, -0.6], f: [52, 6, 46, -10], fl: 0.17, t: "reap" });
  set("fang", { L: [0.16, -0.75, 0.5, 0.1, -1, -0.55], R: [-0.05, -1, -0.02, -0.04, -1, -0.22], f: [46, 12, 52, -8], fl: 0.16, t: "butcher" });
  set("ash", { L: [0.12, -1, 0.14, 0.06, -0.8, -0.75], R: [-0.05, -1, 0.02, -0.03, -1, -0.14], f: [50, 10, 52, -6], fl: 0.16 });
  set("encore", { L: [-0.05, -1, 0.16, -0.1, -1, -0.12], R: [0.02, -1, -0.04, 0.05, -1, -0.34], f: [50, 8, 52, -8], fl: 0.17, B: "staff" });
  // Vesper and Mercy trade poses. Vesper plants the crusade blade in front of her, both hands on it
  {
    const v = GLAM.vesper;
    GLAM.vesper = Object.assign(GLAM.riot, { B: "plant", b: "pray" });
    GLAM.riot = v;
  }
  GLB_.plant = { R: "hipR", L: "hipL" };

  const worn = (bl) => bl && ME.blade === "armblade", planted = (k, bl) => bl && ME.blade === "cross" && GLAM[k] && GLAM[k].B === "plant";
  let asGun = null;
  const how = glamHow;
  glamHow = function (r, p, hold, bl) {
    if (asGun) return GLB_[asGun];
    if (hold && bl && ME.two && p.t && GLB_[p.t] && p.t !== "reap") return GLB_[p.t];
    return how(r, p, hold, bl);
  };

  // a fist round any stick. T: where, D: which way it runs, th: thumb along it (1) or against it (-1), n: which way the back of the hand looks
  const n0 = V3(), qt = new T3.Quaternion();
  function stickFrame(r, right, T, D, th, n, a, w) {
    const z = hSc(r);
    _zt.copy(D).multiplyScalar(th);
    _zn.copy(n0.set(n[0], n[1], n[2]).applyQuaternion(r.q[B.chest]));
    _zn.addScaledVector(_zt, -_zn.dot(_zt)).normalize().applyQuaternion(qt.setFromAxisAngle(_zt, a));
    right ? _zy.crossVectors(_zt, _zn) : _zy.crossVectors(_zn, _zt);
    qt.setFromAxisAngle(_zn, w);
    _zy.applyQuaternion(qt);
    _zt.applyQuaternion(qt);
    _zW.copy(T).addScaledVector(_zn, 0.028 * z).addScaledVector(_zy, -0.066 * z);
  }
  function stickHold(r, right, T, D, th, n, e, K) {
    if (!K.at || K.at.distanceTo(T) > 0.012 || K.no-- > 0) {
      if (!K.at || K.at.distanceTo(T) > 0.012) K.no = 3;
      K.at = T.clone();
      K.c = 1e9;
      for (let i = -5; i <= 5; i++) for (let j = -2; j <= 2; j++) {
        stickFrame(r, right, T, D, th, n, i * 0.22, j * 0.15);
        for (let p = -6; p <= 6; p++) {
          const c = armCost(r, right, right ? B.uaR : B.uaL, _zW, e, p * 0.2, _zy, _zn, _zt) + i * i * 0.03 + j * j * 0.05;
          if (c < K.c) (K.c = c), (K.a = i * 0.22), (K.w = j * 0.15), (K.ph = p * 0.2);
        }
      }
    }
    stickFrame(r, right, T, D, th, n, K.a, K.w);
    const i = right ? 1 : 0;
    r.fg[i] = { f: "grip", y: _zy.clone(), n: _zn.clone() };
    r.glam.x[i] = 1;
    armSet(r, right, e, K.ph);
  }

  const pose = girlPose;
  girlPose = function (r, k, t, hold, bl) {
    const w = hold && worn(bl), pl = hold && planted(k, bl);
    if (GLAM[k] && GLAM[k].B === "plant") GLAM[k].fl = pl ? 0.36 : 0.15; // the blade needs the room under her
    asGun = w ? "reap" : pl ? "plant" : null;
    const G2 = pose(r, k, t, hold, asGun ? 0 : bl);
    asGun = null;
    const M = (r.glX = r.glX && r.glX.k === k + ME.blade + UI.hold ? r.glX : { k: k + ME.blade + UI.hold, R: {}, L: {} });
    r.glP = null;
    if (w || pl) G2.bl = 1;
    if (w) r.glP = { worn: 1 };
    if (pl) {
      const T = glamAt(r, { in: "c" }, [0.0, -0.21, 0.36], 0, V3()), D = V3(0.02, -1, 0.06).normalize(), hi = T.clone().addScaledVector(D, -0.11 * r.U);
      stickHold(r, true, T, D, -1, [-0.75, 0, 0.66], [-1, -0.5, -0.1], M.R);
      stickHold(r, false, hi, D, -1, [0.75, 0, 0.66], [1, -0.45, -0.1], M.L);
      r.blade.copy(D);
      r.glP = { T, D };
    }
    // a sword in its sheath at her hip: the hand that has nothing to do rests on it
    const p = GLAM[k], C = CARRY[r.swk], L = p && hold && !bl && how(r, p, hold, bl).L;
    if (L === "hipL" && C && C.sh && r.sw && r.sw.visible && r.dk < 0.05) {
      const D = V3(0, 1, 0).applyQuaternion(r.sw.quaternion);
      stickHold(r, false, r.sw.position.clone(), D, -1, [0.8, 0.3, 0.5], [1, 0.1, -0.7], M.L);
    }
    return G2;
  };
  // a bar for her fist, between the cuffs of an arm blade
  function bar(m) {
    if (m.userData.bar) return;
    const g = m.geometry.attributes, G = [], c0 = [0.055, 0.02, 0.025], add = (w, h, d, x, y, z) => { const b = new T3.BoxGeometry(w, h, d).toNonIndexed(); b.translate(x, y, z); G.push(b); };
    add(0.1, 0.022, 0.022, 0, 0.079, -0.058);
    for (const x of [-0.052, 0.052]) add(0.01, 0.022, 0.1, x, 0.079, -0.012);
    add(0.112, 0.022, 0.012, 0, 0.079, 0.038);
    const P_ = [], N = [], U = [], A = [], n = g.acol.itemSize;
    for (const b of G) { P_.push(...b.attributes.position.array); N.push(...b.attributes.normal.array); }
    for (let i = 0; i < P_.length / 3; i++) { U.push(g.uv.getX(0), g.uv.getY(0)); for (let j = 0; j < n; j++) A.push(j < 3 ? c0[j] : g.acol.array[j]); }
    const q = new T3.BufferGeometry();
    q.setAttribute("position", new T3.Float32BufferAttribute(P_, 3));
    q.setAttribute("normal", new T3.Float32BufferAttribute(N, 3));
    q.setAttribute("uv", new T3.Float32BufferAttribute(U, 2));
    q.setAttribute("acol", new T3.Float32BufferAttribute(A, n));
    m.add((m.userData.bar = new T3.Mesh(q, m.material)));
  }
  const place = placeWeapons;
  placeWeapons = function (r, ...a) {
    place(r, ...a);
    const g = r.glam && r.glP;
    for (const m of [r.sw, r.sw2]) if (m && m.userData.bar) m.userData.bar.visible = !!(g && g.worn);
    if (!g || !r.sw) return;
    if (g.worn && r.hn) {
      for (const h of r.hn) {
        const m = h.s ? r.sw : r.sw2;
        if (!m) continue;
        bar(m);
        m.quaternion.copy(h.m.quaternion);
        m.position.copy(h.m.position).addScaledVector(n0.set(0, 0, 1).applyQuaternion(m.quaternion), 0.026 * r.U);
      }
    } else if (g.T) {
      const y = g.D, z = V3(1, 0, 0).applyQuaternion(r.q[B.chest]);
      z.addScaledVector(y, -z.dot(y)).normalize();
      r.sw.position.copy(g.T);
      r.sw.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(V3().crossVectors(y, z), y, z));
    }
  };

  // raised blades, hats and halos need room: the classes menu shows a little more of her
  const cam = menuCam;
  menuCam = function (dt, pt) {
    cam(dt, pt);
    if (UI.cur !== "classes" || !SIG.on || window.zX) return;
    CAM.fov = (2 * Math.atan(Math.tan((CAM.fov * D2R) / 2) * 1.24)) / D2R;
    CAM.position.y += 0.15;
    CAM.updateProjectionMatrix();
    CAM.updateMatrixWorld();
  };
}
