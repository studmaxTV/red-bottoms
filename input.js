// input.js: keys, mouse, touch, camera, per-step effects
"use strict";
const keys = {},
  tap = {};
let locked = false,
  drag = false,
  mAvg = 8,
  mSkip = 0;
function look(dx, dy) {
  if (DU) {
    slice(dx, dy);
    return;
  }
  if (EMOTE.on) return EMOTE.move(dx, dy);
  // the mouse gets a little heavier while the crosshair is on somebody
  const k = 0.0023 * ZOOM.sens() * (P.onE > 0 && !TOUCH ? 0.74 : 1);
  P.yaw -= dx * k * opt.sx;
  P.pit = clamp(P.pit - dy * k * opt.sy, -1.45, 1.45);
}
// browsers sometimes report one huge fake mouse jump; real flicks ramp up, fake ones come from nowhere
function mouse(e) {
  const dx = e.movementX,
    dy = e.movementY,
    m = Math.hypot(dx, dy);
  if (mSkip > 0) {
    mSkip--;
    return;
  }
  if (!DU && m > 140 && m > mAvg * 6 + 70) {
    mAvg = Math.min(60, mAvg * 1.6 + 6);
    return;
  }
  mAvg = lerp(mAvg, m, 0.25);
  look(dx, dy);
}
const cv = () => R.domElement;
function lock() {
  if (TOUCH) return;
  mSkip = 2;
  try {
    const p = cv().requestPointerLock({ unadjustedMovement: true });
    if (p && p.catch)
      p.catch(() => {
        try {
          const q = cv().requestPointerLock();
          q && q.catch && q.catch(() => {});
        } catch {}
      });
  } catch {
    try {
      cv().requestPointerLock();
    } catch {}
  }
}
const held = {};
const axis = () => {
  I.x = (held.right ? 1 : 0) - (held.left ? 1 : 0);
  I.y = (held.fwd ? 1 : 0) - (held.back ? 1 : 0);
};
function view() {
  opt.fp = opt.fp ? 0 : 1;
  SAVE.set("fp", opt.fp);
  HD.view();
}
const EDGE = { jump: 1, dash: 1, slash: 1, up: 1, sig: 1, fin: 1, rel: 1, grab: 1 },
  HOLD = { fire: 1, slide: 1, block: 1, zoom: 1 };
function press(a) {
  // while the replay runs, a key can only skip it. Nothing you press there may still count when you are back
  if (REPLAY.on) {
    if (/^(jump|fire|slash)$/.test(a)) REPLAY.skip();
    if (HOLD[a] || /^(fwd|back|left|right)$/.test(a)) (held[a] = 1), HOLD[a] && a !== "fire" && (I[a] = 1), axis();
    return;
  }
  if (a === "emote") {
    EMOTE.open();
    return;
  }
  held[a] = 1;
  if (EDGE[a]) I[a] = 1;
  if (HOLD[a]) I[a] = 1;
  if (a === "jump") I.jumpH = 1;
  if (a === "grab") I.grabH = 1;
  if (a === "view") view();
  if (a === "g1") I.swap = 1;
  if (a === "g2") I.swap = 2;
  if ((a === "swap" || a === "swapb") && P.swapT <= 0) I.swap = 3;
  if (/^(fwd|back|left|right)$/.test(a)) {
    const t = performance.now();
    axis();
    if (t - (tap[a] || 0) < 230) {
      I.dash = 1;
      tap[a] = 0;
    } else tap[a] = t;
  }
}
function release(a) {
  if (a === "emote") EMOTE.close(1);
  held[a] = 0;
  if (HOLD[a]) I[a] = 0;
  if (a === "jump") I.jumpH = 0;
  if (a === "grab") I.grabH = 0;
  axis();
}
const dropAll = () => {
  EMOTE.close(0);
  for (const k in held) held[k] = 0;
  for (const k in keys) keys[k] = 0;
  for (const k in HOLD) I[k] = 0;
  I.jumpH = I.grabH = I.x = I.y = 0;
};
// these always work as well, as long as nobody gave the key another job
const ALTK = { ArrowUp: "fwd", ArrowDown: "back", ArrowLeft: "left", ArrowRight: "right", Digit1: "g1", Digit2: "g2" };
let REB = null; // waiting for a key to bind
function bindKey(id) {
  const a = REB;
  REB = null;
  if (id !== "Escape" && !ACT.some((q) => q[4] && q[2] === id)) {
    for (const q of ACT) if (BIND[q[0]] === id && q[0] !== a) BIND[q[0]] = BIND[a];
    BIND[a] = id;
    SAVE.set("bind", BIND);
    remap();
  }
  drawBinds();
}
function bind() {
  addEventListener("keydown", (e) => {
    const k = keyId(e.code);
    if (REB) {
      e.preventDefault();
      bindKey(k);
      return;
    }
    if (state === "menu") {
      menuKey(e.code);
      return;
    }
    if (state === "deal") {
      dealKey(e.code);
      return;
    }
    if (LIVE.on) return;
    if (k === "Escape" || (k === "KeyP" && !KMAP.KeyP)) {
      if (state === "play") pause();
      else if (state === "pause") resume();
      return;
    }
    if (state !== "play") return;
    if (KMAP[k] || /Space|Arrow|Tab|Quote|Slash|Alt/.test(k) || e.ctrlKey) e.preventDefault();
    if (e.repeat || keys[k]) return;
    keys[k] = 1;
    const a = KMAP[k] || ALTK[k];
    if (a) press(a);
  });
  addEventListener("keyup", (e) => {
    const k = keyId(e.code);
    keys[k] = 0;
    const a = KMAP[k] || ALTK[k];
    if (a) release(a);
  });
  document.addEventListener("pointerlockchange", () => {
    const w = locked;
    locked = document.pointerLockElement === cv();
    mSkip = 2;
    if (w && !locked && state === "play") pause();
  });
  addEventListener(
    "mousedown",
    (e) => {
      if (REB) {
        e.preventDefault();
        e.stopPropagation();
        bindKey("Mouse" + e.button);
      }
    },
    true,
  );
  // the side buttons are keys here, they must not turn the page back
  for (const n of ["pointerdown", "mousedown", "mouseup", "pointerup", "auxclick"]) addEventListener(n, (e) => e.button > 2 && e.preventDefault(), { capture: true, passive: false });
  if (!TOUCH) {
    cv().addEventListener("mousedown", (e) => {
      if (state !== "play") return;
      e.preventDefault();
      if (!locked) lock();
      drag = true;
      const a = KMAP["Mouse" + e.button];
      if (a) press(a);
    });
    addEventListener("mouseup", (e) => {
      drag = false;
      const a = KMAP["Mouse" + e.button];
      if (a) release(a);
      if (e.button > 2 && state === "play") e.preventDefault();
    });
    addEventListener("mousemove", (e) => {
      if (state === "play" && (locked || drag)) mouse(e);
    });
    addEventListener(
      "wheel",
      (e) => {
        if (REB) {
          if (Math.abs(e.deltaY) > 4) bindKey(e.deltaY < 0 ? "WheelUp" : "WheelDown");
          return;
        }
        // while she aims the wheel brings things closer instead
        if (state === "play" && P.zm > 0.4 && Math.abs(e.deltaY) > 4) return ZOOM.turn(e.deltaY);
        if (state === "play" && Math.abs(e.deltaY) > 4 && KMAP[e.deltaY < 0 ? "WheelUp" : "WheelDown"]) {
          const a = KMAP[e.deltaY < 0 ? "WheelUp" : "WheelDown"];
          if (a === "swap" || a === "swapb") {
            if (P.swapT <= 0) I.swap = 3;
          } else if (!held[a]) {
            press(a);
            setTimeout(() => release(a), 60);
          }
        }
      },
      { passive: true },
    );
  }
  addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("blur", () => {
    dropAll();
    if (state === "play" && !TOUCH) pause();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "play") pause(1);
    if (AU.ctx) document.hidden ? AU.ctx.suspend() : AU.ctx.resume();
  });
  $("touch").addEventListener("touchstart", () => REPLAY.on && REPLAY.skip(), { passive: true });
  const T = {},
    st = $("stick"),
    kn = $("knob"),
    start = (id, x, y, b) => {
      T[id] = { x, y, b };
      if (b === "mv" && !DU) {
        st.style.left = x + "px";
        st.style.top = y + "px";
        st.className = "on";
      } else if (b && b !== "mv") {
        if (b === "view") view();
        else if (b === "emote") EMOTE.open();
        else if (b === "swap") I.swap = 3;
        else {
          I[b] = 1;
          if (b === "jump") I.jumpH = 1;
          if (b === "grab") I.grabH = 1;
        }
      }
    },
    tz = $("touch");
  tz.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const b = DU ? null : t.target.closest("[data-b]");
        if (b) {
          b.classList.add("dn");
          start(t.identifier, t.clientX, t.clientY, b.dataset.b);
          T[t.identifier].el = b;
        } else start(t.identifier, t.clientX, t.clientY, t.clientX < innerWidth * 0.45 && !DU ? "mv" : null);
      }
    },
    { passive: false },
  );
  tz.addEventListener(
    "touchmove",
    (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const q = T[t.identifier];
        if (!q) continue;
        if (DU) {
          slice((t.clientX - q.x) * 1.1, (t.clientY - q.y) * 1.1);
          q.x = t.clientX;
          q.y = t.clientY;
          continue;
        }
        if (q.b === "mv") {
          let dx = t.clientX - q.x,
            dy = t.clientY - q.y,
            l = Math.hypot(dx, dy),
            m = 46;
          if (l > m) {
            dx *= m / l;
            dy *= m / l;
          }
          I.x = dx / m;
          I.y = -dy / m;
          if (l < 8) I.x = I.y = 0;
          kn.style.transform = `translate(${dx}px,${dy}px)`;
        } else {
          look((t.clientX - q.x) * 2.1, (t.clientY - q.y) * 1.7);
          q.x = t.clientX;
          q.y = t.clientY;
        }
      }
    },
    { passive: false },
  );
  const end = (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      const q = T[t.identifier];
      if (!q) continue;
      q.el?.classList.remove("dn");
      if (q.b === "mv") {
        I.x = I.y = 0;
        st.className = "";
        kn.style.transform = "";
      }
      if (HOLD[q.b]) I[q.b] = 0;
      if (q.b === "jump") I.jumpH = 0;
      if (q.b === "grab") I.grabH = 0;
      delete T[t.identifier];
    }
  };
  tz.addEventListener("touchend", end, { passive: false });
  tz.addEventListener("touchcancel", end, { passive: false });
}
function assist(dt) {
  if (!TOUCH || DU || RD.mode === "brawl") return;
  const f = aimDir(V3()),
    o = CAM.position;
  let b = null,
    bd = 0.955;
  for (const e of EN) {
    if (e.dead) continue;
    const d = e.c().sub(o),
      l = d.length();
    d.multiplyScalar(1 / l);
    const q = d.dot(f);
    if (q > bd && l < 44 && los(chest(), e.c())) {
      bd = q;
      b = d;
    }
  }
  if (b) {
    const k = 1 - Math.exp(-dt * (I.fire ? 8 : 1.6));
    P.yaw += wrapA(Math.atan2(b.x, b.z) - P.yaw) * k;
    P.pit += (Math.asin(b.y) - P.pit) * k;
  }
}
// ---------------------------------------------------------------- camera
const cs = { roll: 0, fov: 62, h: 1.6, so: 0.6, bob: 0, at: null, py: 0, dip: 0, ly: 0 };
function camera(dt) {
  const pt = CAM.aspect < 1,
    p = P.rp;
  CAM.up.set(0, 1, 0);
  if (REPLAY.on) return REPLAY.cam(dt);
  if (state === "theater") return THEATER.cam(dt);
  if (state === "menu" && UI.cur === "box") return BOX.cam(dt);
  if (state === "menu" || state === "deal") {
    menuCam(dt, pt);
    return;
  }
  if (!P.alive && P.dp) {
    deadCam(dt);
    return;
  }
  const pit = clamp(P.pit + P.kick, -1.5, 1.5),
    f = V3(Math.sin(P.yaw) * Math.cos(pit), Math.sin(pit), Math.cos(P.yaw) * Math.cos(pit)),
    r = V3(-Math.cos(P.yaw), 0, Math.sin(P.yaw)),
    fp = fpv(),
    sc = P.zm > 0.5 && GN.scope,
    h = !P.alive ? 0.8 : P.slide > 0 ? 0.74 : P.roll > 0 ? 1.3 : P.rail && P.rail.u > 0.5 ? 1.95 : 1.8;
  cs.h = lerp(cs.h, h, 1 - Math.exp(-dt * 13));
  const sp = Math.hypot(P.vel.x, P.vel.z);
  FXV.shake = Math.min(0.42, FXV.shake) * Math.exp(-dt * 10);
  const k = FXV.shake * 0.26 * opt.shake;
  // the body bounces, the eye follows a little late
  const dy = clamp(P.vel.y * -0.012, -0.16, 0.2);
  cs.dip = lerp(cs.dip, P.ground ? 0 : dy, 1 - Math.exp(-dt * 6));
  let fx = 0;
  const F = P.ff,
    cu = F ? F.t / F.d : 0;
  let full = 0;
  FXV.flip = 0;
  if (fp && F && opt.flip > 0) {
    const q = Math.sin(cu * Math.PI);
    FXV.flip = q * F.k * (opt.flip > 1 ? 1 : 0.85);
    fx = Math.sin(cu * 6.283) * -0.1 * (F.k || 1);
    cs.fr = (F.s || 0) * q * (opt.flip > 1 ? 0.5 : 0.16);
    if (opt.flip > 1 && F.k) full = -F.k * 6.2832 * sst(cu);
  } else cs.fr = 0;
  if (fp) {
    cs.bob = lerp(cs.bob, P.ground && P.slide <= 0 ? Math.min(1.5, sp / 8) : 0, 1 - Math.exp(-dt * 8));
    CAM.position.set(
      p.x + r.x * Math.sin(P.ph) * 0.028 * cs.bob,
      p.y + cs.h + fx + cs.dip * 0.4 + Math.abs(Math.sin(P.ph)) * 0.045 * cs.bob,
      p.z + r.z * Math.sin(P.ph) * 0.028 * cs.bob,
    );
    P.camD = 0.4;
  } else {
    if (!cs.pv || cs.pv.distanceToSquared(p) > 64) {
      cs.pv = p.clone();
      cs.vv = V3();
    }
    {
      const tight = P.aimT > 0 || P.zm > 0.1 || P.slash || DU ? 1 : 0;
      cs.tg = lerp(cs.tg || 0, tight, 1 - Math.exp(-dt * 7));
      const kh = lerp(9.5, 26, cs.tg),
        ky = lerp(P.ground ? 9 : 6.2, 18, cs.tg);
      cs.pv.x += (p.x - cs.pv.x) * (1 - Math.exp(-dt * kh));
      cs.pv.z += (p.z - cs.pv.z) * (1 - Math.exp(-dt * kh));
      cs.pv.y += (p.y - cs.pv.y) * (1 - Math.exp(-dt * ky));
      const dx = p.x - cs.pv.x,
        dz = p.z - cs.pv.z,
        l = Math.hypot(dx, dz);
      if (l > 1.5) {
        cs.pv.x = p.x - (dx / l) * 1.5;
        cs.pv.z = p.z - (dz / l) * 1.5;
      }
      cs.pv.y = clamp(cs.pv.y, p.y - 1.25, p.y + 1.6);
    }
    const pv = V3(cs.pv.x, cs.pv.y + cs.h, cs.pv.z);
    // the point the camera hangs on trails behind her: it may not trail into a wall
    {
      const a = V3(p.x, p.y + Math.min(cs.h, P.h < 1 ? 0.7 : 1.35), p.z),
        v = pv.clone().sub(a),
        l = v.length();
      if (l > 0.02) {
        v.multiplyScalar(1 / l);
        const g = ray(a, v, l + 0.2, 1).t - 0.2;
        if (g < l) pv.copy(a).addScaledVector(v, Math.max(0, g));
      }
    }
    const
      so = DU ? 1.0 : P.zm > 0.4 ? 0.5 : pt ? 0.46 : 0.7,
      s = ray(pv, r, so + 0.3, 1);
    cs.so = lerp(cs.so, Math.min(so, Math.max(0, s.t - 0.3)), 1 - Math.exp(-dt * 12));
    pv.addScaledVector(r, cs.so);
    const want = !P.alive ? 4.4 : DU ? 4.4 : P.zm > 0.4 ? 1.9 : (pt ? 3.6 : 3.3) + clamp((sp - 9) * 0.07, 0, 0.7) + (P.tr ? 0.25 : 0),
      q = ray(pv, f.clone().negate(), want + 0.35, 1),
      hd = Math.max(0.35, q.t - 0.35);
    let d = hd;
    for (const w of [-0.3, 0.3, -0.65, 0.65]) {
      const c = Math.cos(w),
        sn = Math.sin(w),
        v = V3(-f.x * c - f.z * sn, -f.y, f.x * sn - f.z * c),
        g = ray(pv, v, want + 0.35, 1).t + Math.abs(w) * 2.2;
      if (g < d) d = Math.max(0.9, g);
    }
    d = Math.min(d, hd);
    const zk = P.zm > 0.4 ? 14 : 3.5;
    P.camD = d < P.camD ? Math.max(lerp(P.camD, d, 1 - Math.exp(-dt * 9)), P.camD - dt * 15) : lerp(P.camD, d, 1 - Math.exp(-dt * zk));
    if (P.camD > hd) P.camD = hd; // never one picture from inside a wall
    if (window.CAMT) {
      P.camD = CAMT.fit(pv, f, P.camD);
      // no room beside her at all: for that moment the camera is her eyes
      if (P.camD < 0) (P.camD = 0), pv.set(p.x, p.y + Math.min(cs.h, 1.5), p.z);
    }
    CAM.position.copy(pv).addScaledVector(f, -P.camD);
  }
  if (W.pool === null && CAM.position.y < 0.15 + (W.M.pit || 0)) CAM.position.y = 0.15 + (W.M.pit || 0);
  cs.at = (cs.at || V3()).copy(CAM.position);
  // shake turns the picture around the crosshair, so the crosshair never lies
  const ro =
    (P.wallT > 0 && P.wmode !== "up" ? (P.wmode === "l" ? -0.16 : 0.16) : P.rail ? -P.rail.b * 0.006 : -I.x * 0.014) * (fp ? 1.15 : 1) +
    (P.slide > 0 && fp ? 0.04 : 0) +
    (cs.fr || 0);
  cs.roll = lerp(cs.roll, ro, 1 - Math.exp(-dt * (cs.fr ? 18 : 8)));
  CAM.lookAt(t1.copy(CAM.position).add(f));
  CAM.rotateZ(cs.roll + rnd(-k, k) * 0.22);
  // she had a drink: the room swims, breathes and doubles. The crosshair stays honest
  cs.dr = lerp(cs.dr || 0, P.alive ? P.drunk || 0 : 0, 1 - Math.exp(-dt * 1.5));
  if (cs.dr > 0.01) {
    const a = G.time;
    CAM.rotateZ((0.055 * Math.sin(a * 0.9) + 0.03 * Math.sin(a * 2.3)) * cs.dr);
    FXV.ab = Math.max(FXV.ab, (0.35 + 0.35 * Math.sin(a * 1.7)) * cs.dr);
  }
  if (full) CAM.rotateX(full);
  const zz = 1 + rnd(-k, k) * 0.05,
    rb = P.rail && P.rbT !== undefined ? clamp(1.1 - (G.time - P.rbT), 0, 1) ** 0.8 : 0; // a second of blur after a dash on a rail
  const base = fp ? (pt ? opt.fov - 4 : opt.fov * 0.8) : (pt ? 80 : 66) * (opt.fov / 92),
    fv = sc ? ZOOM.of(P.gk) : base * (P.zm > 0.01 ? lerp(1, GN.scope ? 0.7 : ZOOM.of(P.gk), P.zm) : 1) + (P.dashT > 0 ? 10 : clamp((sp - 9) * 1.25, 0, 13) + rb * 9);
  cs.fov = lerp(cs.fov, fv, 1 - Math.exp(-dt * (P.zm > 0.01 || sc ? 26 : 9)));
  CAM.fov = cs.fov * zz * (1 + 0.05 * (cs.dr || 0) * Math.sin(G.time * 1.3));
  CAM.updateProjectionMatrix();
  CAM.updateMatrixWorld();
  {
    const vy = wrapA(P.yaw - (cs.ly ?? P.yaw)) / Math.max(dt, 0.004),
      vp = (P.pit - (cs.lp ?? P.pit)) / Math.max(dt, 0.004);
    cs.ly = P.yaw;
    cs.lp = P.pit;
    const e = 1 - Math.exp(-dt * 30);
    cs.mx = lerp(cs.mx || 0, clamp(vy * 0.01, -0.05, 0.05), e);
    cs.my = lerp(cs.my || 0, clamp(vp * 0.01, -0.04, 0.04), e);
    FXV.mx = sc || DU ? 0 : cs.mx * opt.blur;
    FXV.my = sc || DU ? 0 : cs.my * opt.blur;
    if (PO && PO.fi.uniforms.mv) PO.fi.uniforms.mv.value.set(FXV.mx, FXV.my);
  }
  FXV.spd = state === "play" && !sc ? clamp((sp - 12.5) / 9, 0, 1) * 0.9 + rb * 2 * Math.min(1, opt.blur) : 0;
  // first person: your real arms, locked to the view
  const rt = RG.root;
  if (fp) {
    rt.quaternion.setFromEuler(new T3.Euler(-pit, P.yaw, 0, "YXZ"));
    const sw = P.block ? 0.05 : 0;
    t1.set(0, RG.h[B.head].y + 0.055 - RG.lo + sw, 0.035 - (RG.recR + RG.recL) * 0.1).applyQuaternion(rt.quaternion);
    rt.position.copy(CAM.position).sub(t1);
    rt.position.addScaledVector(r, -Math.sin(P.ph) * 0.009 * cs.bob);
    rt.position.y -= Math.abs(Math.cos(P.ph)) * 0.013 * cs.bob + (P.swapT > 0 ? P.swapT * 1.6 : 0) + cs.dip * 0.25;
    rt.visible = !sc;
  } else {
    rt.position.copy(p);
    rt.visible = P.camD > 0.8;
  }
}
// ---------------------------------------------------------------- effects upkeep, runs on the fixed step
function fxTick(dt) {
  CR.setFromMatrixColumn(CAM.matrixWorld, 0);
  CU.setFromMatrixColumn(CAM.matrixWorld, 1);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.t += dt;
    if (p.t > p.l) {
      parts.splice(i, 1);
      continue;
    }
    p.v.y -= p.g * dt;
    p.p.addScaledVector(p.v, dt);
    if (p.b && p.v.y < 0 && ((i + G.fr) & 3) === 0) {
      const y = floorY(p.p);
      if (p.p.y < y + 0.08) {
        if (Math.random() < 0.13) splat(p.p.x, y, p.p.z, rnd(0.2, 0.6));
        parts.splice(i, 1);
        continue;
      }
    }
    const f = 1 - p.t / p.l;
    if (p.str && !P.alive && p.p.distanceToSquared(CAM.position) < 1.6) continue;
    if (p.s > 0.05 && !p.fl && !p.str && p.p.distanceToSquared(CAM.position) < 2.2) continue;
    if (p.add) {
      const k = p.fl ? 1.3 : f;
      if (p.str && !p.fl) beam(QA, p.p, p.p.clone().addScaledVector(p.v, -0.03), p.s * (0.4 + f * 0.6), p.c[0] * k, p.c[1] * k, p.c[2] * k, 0);
      else if (p.fl) disc(QA, p.p, p.s, p.c[0] * k, p.c[1] * k, p.c[2] * k);
      else (p.s > 0.07 ? disc : bill)(QA, p.p, p.s * (0.6 + f * 0.4), p.c[0] * k, p.c[1] * k, p.c[2] * k);
      if (p.fl) {
        bill(QA, p.p, p.s * 2.4, p.c[0] * 0.8, p.c[1] * 0.6, p.c[2] * 0.4, 1, p.s * 0.16);
        bill(QA, p.p, p.s * 0.16, 0.8, 0.6, 0.4, 1, p.s * 2);
      }
    } else if (p.str) beam(QO, p.p, p.p.clone().addScaledVector(p.v, -0.028), p.s * (0.5 + f * 0.5), p.c[0], p.c[1], p.c[2], p.s * 0.1, 0.98);
    else (p.s > 0.07 ? disc : bill)(QO, p.p, p.s * (0.3 + f * 0.7), p.c[0], p.c[1], p.c[2], 0);
  }
  for (let i = tracers.length - 1; i >= 0; i--) {
    const q = tracers[i];
    q.t += dt;
    if (q.t > q.l) {
      tracers.splice(i, 1);
      continue;
    }
    const f = 1 - q.t / q.l;
    beam(QA, q.a, q.b, q.w * (0.4 + f), q.c[0] * f * 1.3, q.c[1] * f * 1.3, q.c[2] * f * 1.3);
  }
  for (let i = rings.length - 1; i >= 0; i--) {
    const q = rings[i];
    q.t += dt;
    const u = q.t / q.l;
    if (u > 1) {
      rings.splice(i, 1);
      continue;
    }
    const r0 = q.r * (1 - (1 - u) ** 3),
      w = q.r * 0.16 * (1 - u),
      n = 20;
    let a0 = null,
      b0 = null;
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * 6.2832,
        c = Math.cos(a),
        s = Math.sin(a),
        pt = (R_) =>
          q.flat
            ? V3(q.p.x + c * R_, q.p.y + 0.12, q.p.z + s * R_)
            : q.p
                .clone()
                .addScaledVector(CR, c * R_)
                .addScaledVector(CU, s * R_),
        A_ = pt(r0),
        B_ = pt(r0 + w);
      if (a0) QA.add(a0, A_, B_, b0, q.c[0] * (1 - u), q.c[1] * (1 - u), q.c[2] * (1 - u));
      a0 = A_;
      b0 = B_;
    }
  }
  for (let i = gibs.length - 1; i >= 0; i--) {
    const g = gibs[i];
    g.t += dt;
    g.v.y -= 20 * dt;
    const p = g.m.position;
    p.addScaledVector(g.v, dt);
    const y = floorY(p);
    if (p.y < y + 0.1 && g.v.y < 0) {
      p.y = y + 0.1;
      if (g.v.y < -3) {
        if (g.clean) AU.play("tick", 0.3, 2, p);
        else {
          splat(p.x, y, p.z, rnd(0.5, 1.1));
          AU.play("gore", 0.25, 1.4, p);
        }
      }
      g.v.multiplyScalar(0.35);
      g.v.y *= -1;
      g.w.multiplyScalar(0.3);
    } else if (!g.clean && g.t < 1.2 && Math.random() < 0.6)
      parts.push({ p: p.clone(), v: g.v.clone().multiplyScalar(0.2), t: 0, l: 0.5, s: 0.045, c: [0.72, 0, 0.04], g: 12, b: 1, str: 1 });
    g.m.rotation.x += g.w.x * dt;
    g.m.rotation.y += g.w.y * dt;
    g.m.rotation.z += g.w.z * dt;
    if (g.t > 3) {
      g.m.material.uniforms.uDis.value = clamp((g.t - 3) / 0.6, 0, 1);
      if (g.cap) g.cap.uniforms.uDis.value = g.m.material.uniforms.uDis.value;
    }
    if (g.t > 3.7) {
      SC.remove(g.m);
      gibs.splice(i, 1);
    }
  }
  for (let i = lights.length - 1; i >= 0; i--) {
    lights[i].t += dt;
    if (lights[i].t > lights[i].l) lights.splice(i, 1);
  }
  for (const h of W.halo) {
    const p = V3(h[0], h[1], h[2]),
      f = clamp((p.distanceTo(CAM.position) - 1.5) / 5, 0, 1);
    if (f <= 0) continue;
    disc(QA, p, 0.95, h[3][0] * 0.1 * f, h[3][1] * 0.1 * f, h[3][2] * 0.1 * f);
    disc(QA, p, 0.55, h[3][0] * 0.18 * f, h[3][1] * 0.18 * f, h[3][2] * 0.18 * f);
  }
  for (let i = TM.length - 1; i >= 0; i--)
    if ((TM[i][0] -= dt) <= 0) {
      const f = TM[i][1];
      TM.splice(i, 1);
      f();
    }
  FXV.hurt = Math.max(0, FXV.hurt - dt * 1.7);
  FXV.ab = Math.max(0, FXV.ab - dt * 5);
  FXV.gl = Math.max(0, FXV.gl - dt * 3);
}
// shadows: black blobs under everyone who still owns one
const shad = [];
function shadows() {
  let n = 0;
  const put = (p, r) => {
    let m = shad[n];
    if (!m) {
      m = new T3.Mesh(
        sgeo,
        new T3.MeshBasicMaterial({
          color: 0x05020a,
          transparent: true,
          opacity: 0.62,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
      );
      m.rotation.x = -Math.PI / 2;
      m.renderOrder = 1;
      SC.add(m);
      shad.push(m);
    }
    n++;
    const y = floorY(p),
      h = p.y - y;
    if (h > 14) {
      m.visible = false;
      return;
    }
    m.visible = true;
    m.position.set(p.x, y + 0.03, p.z);
    m.scale.setScalar(r * (1 - h * 0.045));
  };
  if (state !== "load") {
    if (!has("shadow") && P.alive) put(P.rp, 0.62);
    for (const e of EN) if (!e.dead && !e.off) put(e.pos, e.big ? e.r * 1.1 : 0.66 * (e.sc || 1));
  }
  for (; n < shad.length; n++) shad[n].visible = false;
}
