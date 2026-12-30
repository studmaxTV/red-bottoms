// arenas.js: The Games (Hunger Games arena), Hourglass Reliquary (it flips), loot on the floor,
// the belts in the middle of Meat Market, and water tower spirals that only go up where there is room
"use strict";
const ARENA = {};
{
  const TAU = Math.PI * 2, RED = [1.3, 0.09, 0.13], IRON = [0.24, 0.19, 0.27], BONE = [1.2, 1.05, 0.9], GOLD = [1.4, 0.95, 0.4];
  const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  // a rail you can see
  const line = (P, t = RED, r = 0.1) => { tubeq(P, r, "_w", { tint: t }, 5); rail(P); const q = W.rails[W.rails.length - 1]; q.held = 1; return q; };
  const hoop = (x, y, z, R, t, tilt = 0, waves = 1, n = 72) => {
    const P = [];
    for (let i = 0; i <= n; i++) { const a = (i / n) * TAU; P.push([x + Math.cos(a) * R, y + tilt * Math.sin(a * waves), z + Math.sin(a) * R]); }
    const q = line(P, t);
    q.ck = 1;
    return q;
  };
  // a round floor made of strips, the same from every side so it can turn under your feet
  const round = (y, R, h) => { for (const [a, b] of [[0.96, 0.28], [0.83, 0.56], [0.7, 0.71], [0.56, 0.83], [0.28, 0.96]]) W.col.push({ x0: -R * a, y0: y - h, z0: -R * b, x1: R * a, y1: y, z1: R * b }); };
  const post = (x, y, z, h, r = 0.14) => tubeq([[x, y, z], [x, y + h, z]], r, "_w", { tint: IRON }, 5);

  // ------------------------------------------------------------------ belts that turn round every sixteen seconds
  const belt = (x, z, w, d, vx, y = 0.85) => {
    box(x, 0, z, w, y, d, "metal", { m: 1.4, top: "metal" });
    const col = W.col[W.col.length - 1];
    col.belt = [vx, 0];
    const q = { p: [], n: [], c: [], u: [], i: [] }, sv = W.q;
    W.q = { belt: q };
    const t = y + 0.02, a = [x + 0.12, t, z + 0.12], b = [x + w - 0.12, t, z + 0.12], c = [x + w - 0.12, t, z + d - 0.12], e = [x + 0.12, t, z + d - 0.12];
    q4("belt", ...(vx > 0 ? [a, e, c, b] : [c, b, a, e]), 1, w / 2.2);
    W.q = sv;
    if (!W.tex.belt) return;
    const tx = W.tex.belt.clone();
    tx.needsUpdate = true;
    const m = mk(q, tx, { side: T3.DoubleSide });
    m.own = 1;
    W.obj.add(m);
    const B = { m, v: Math.abs(vx) / 2.2, col, vx };
    (W.belts = W.belts || []).push(B);
    (W.flip = W.flip || []).push(B);
  };

  // ------------------------------------------------------------------ things lying about. Walk into one and it is yours, as in the Gym
  const loot = (kind, x, y, z, k, o = {}) => (W.loot = W.loot || []).push({ kind, k, x, y, z, ...o });
  ARENA.loot = loot;
  const orb = (col, cross) => {
    const g = new T3.Group(), mat = new T3.MeshBasicMaterial({ color: col });
    if (cross) g.add(new T3.Mesh(new T3.BoxGeometry(0.62, 0.2, 0.2), mat), new T3.Mesh(new T3.BoxGeometry(0.2, 0.62, 0.2), mat));
    else { g.add(new T3.Mesh(new T3.OctahedronGeometry(0.36), mat)); g.children[0].scale.y = 1.35; }
    return g;
  };
  const make = (p) => {
    if (p.kind === "heal") return orb(0xff2a3c, 1);
    if (p.kind === "shield") return orb(0x66d8ff, 0);
    const bl = p.kind === "blade";
    const m = bl ? (BLADES[p.k].sw ? prop(BLADES[p.k].sw) : prop("i_fist")) : prop(GUNS[p.k].m || p.k),
      q = new T3.Box3().setFromObject(m), c = q.getCenter(V3()), s = q.getSize(V3()), g = new T3.Group();
    m.position.copy(c).negate();
    if (bl) m.rotation.x = 0.5;
    g.add(m);
    g.scale.setScalar((bl ? 1.25 : 1.05) / Math.max(s.x, s.y, s.z, 0.01));
    return g;
  };
  const take = (p) => {
    if (p.kind === "heal") {
      if (P.hp >= hpMax()) return 0;
      P.hp = Math.min(hpMax(), P.hp + 40);
      HD.toast("Healed");
    } else if (p.kind === "shield") {
      if (P.ap >= 50 || has("shadow")) return 0;
      P.ap = 50;
      HD.toast("Shield");
    } else if (p.kind === "blade") {
      if (ME.blade === p.k) return 0;
      const g = [...P.guns], i = P.gi;
      setGirl(Object.assign(kitOf({ g: ME.i, o: ME.o, b: p.k, guns: g, c: ME.c }), { hg: 1 }));
      setGun(i);
      HD.power(BLADES[p.k].sn);
    } else {
      if (P.guns.includes(p.k) && !P.empty) return 0;
      // only what she found: the first gun is the only one, the second goes in the other hand, after that it replaces the one she holds
      const n = P.empty ? 0 : P.hgn || 0;
      P.empty = false;
      if (!n) P.guns = [p.k, p.k];
      else if (n < 2) P.gi = 1 - P.gi;
      P.hgn = Math.min(2, n + 1);
      P.guns[P.gi] = p.k;
      setGun(P.gi);
      P.am[P.gi] = GN.mag;
      HD.power(GUNS[p.k].n);
    }
    AU.play("sheath", 0.6, 1.2);
    return 1;
  };

  // ------------------------------------------------------------------ what a bot does with things
  const give = (e, p) => {
    if (p.kind === "heal") e.hp = Math.min(e.mx, e.hp + e.mx * 0.4);
    else if (p.kind === "shield") e.hp = Math.min(e.mx * 1.25, e.hp + e.mx * 0.25);
    else if (p.kind === "gun" && e.gun) { e.gun(p.k); e.empty = false; e.goal = null; e.melee = 0; }
  };
  const bgive = (b, p) => { if (p.kind === "heal") b.hp = Math.min(100, b.hp + 40); else if (p.kind === "shield") b.ap = 50; else if (p.kind === "gun") (b.noGun = 0), (b.cd = 0.4), b.swap(p.k); };
  // empty handed or badly hurt, a duel bot runs for what she needs
  const seek = () => {
    for (const e of EN) {
      if (!e.duel || e.dead) continue;
      if (e.empty === undefined) e.empty = true;
      const need = e.empty ? "gun" : e.hp < e.mx * 0.45 ? "heal" : null;
      e.melee = e.empty ? 1 : 0;
      // only what is on her own floor and in plain sight, and never while she can reach you
      if ((e.gT = (e.gT || 0) - 1 / 60) <= 0) { e.gT = 0.4; e.goal = need && e.pos.distanceTo(P.pos) > 6 ? HGR.goal(e, need) : null; }
      if (e.goal && e.goal.off > 0) e.goal = null;
      if (e.empty) e.cd = Math.max(e.cd, 0.5);
      for (const m of e.rig.gun || []) m.visible = !e.empty;
    }
  };
  {
    const phys = Duelist.prototype.phys;
    Duelist.prototype.phys = function (dt) {
      const g = W.loot && W.loot.length && this.goal;
      if (g && this.stun <= 0 && !this.sl && !(this.dash > 0)) {
        const x = g.x - this.pos.x, z = g.z - this.pos.z, l = Math.hypot(x, z) || 1;
        this.vel.x = (x / l) * 9;
        this.vel.z = (z / l) * 9;
      }
      return phys.call(this, dt);
    };
    const fire = shoot;
    shoot = function () { if (P.empty) { if (!P.slash) I.slash = 1; return; } // no gun: she hits with what she has
      return fire.apply(this, arguments); };
    const pose = animP;
    animP = function () {
      const r = pose.apply(this, arguments);
      for (const m of RG.gun || []) if (P.empty) m.visible = false; else if (m.userData.hid) m.visible = true;
      for (const m of RG.gun || []) m.userData.hid = !!P.empty;
      return r;
    };
  }

  // ------------------------------------------------------------------ the clock of the live maps. modes.js calls this
  ARENA.tick = (dt) => {
    if (!W.M) return;
    const t = mclk();
    for (const b of W.flip || []) {
      const s = Math.floor(t / 16) % 2 ? -1 : 1;
      b.col.belt[0] = b.vx * s;
      b.m.scale.x = 1;
      b.v = (Math.abs(b.vx) / 2.2) * s;
    }
    // The Games: you come in with a blade and nothing else
    if (ARENA.born !== P.born || ARENA.map !== W.map) { ARENA.born = P.born; ARENA.map = W.map; if (hungry()) HGR.strip(); else if (P.empty || ME.hg) HGR.back(); }
    const hot = hungry();
    if (hot) seek();
    if (!hot) for (const p of W.loot || []) if (p.g) p.g.visible = false;
    for (const p of !hot || window.COUNT?.on || window.INTRO_?.on ? [] : W.loot || []) {
      if (!p.g || p.g.parent !== W.obj) { p.g = make(p); W.obj.add(p.g); p.off = 0; }
      if (p.off > 0) p.off -= dt;
      let x = p.x, z = p.z;
      if (p.spin) { const a = t * p.spin, c = Math.cos(a), s = Math.sin(a); x = p.x * c + p.z * s; z = p.z * c - p.x * s; }
      p.g.visible = !(p.off > 0);
      p.g.position.set(x, p.y + 0.07 * Math.sin(G.time * 2 + p.x), z);
      p.g.rotation.y += dt * 1.3;
      if (p.off > 0 || !P.alive) continue;
      // whoever touches it uses it up. Everybody's machine sees the same bodies, so online it vanishes for all
      const wait = p.kind === "heal" || p.kind === "shield" ? 18 : 10, at = (q) => Math.hypot(q.x - x, q.z - z) < 0.95 && Math.abs(q.y + 0.9 - p.y) < 1.5;
      const near = P.alive && at(P.pos);
      if (near && !p.on) { take(p); p.off = wait; }
      p.on = near;
      if (p.off > 0) continue;
      for (const e of typeof NET !== "undefined" && NET.G ? new Set([...EN, ...NET.G.values()]) : EN) {
        if (e.dead || e.alive === false || !e.pos || !at(e.pos)) continue;
        const b = e.net && BOTS.L.find((q) => q.id === e.id);
        if (e.duel && !b) give(e, p);
        if (b) bgive(b, p);
        p.off = wait;
        break;
      }
      if (p.off > 0) continue;
      if (typeof BOTS !== "undefined" && RD.mode === "brawl") for (const q of BOTS.all()) if (q.alive && q.pos && at(q.pos)) { if (q instanceof Bot) bgive(q, p); p.off = wait; break; }
    }
    const H = W.turn;
    if (H) {
      const u = t % 60, f = (u >= 27 && u < 33) || u >= 54;
      const warn = (u > 24 && u < 27) || (u > 51 && u < 54);
      if (warn && !H.warned) { H.warned = 1; HD.banner("The glass turns", "none"); AU.play("bell", 0.9, 0.6); }
      if (f && !H.up) {
        // everybody standing loses the floor for a moment
        H.up = 1;
        for (const e of [P, ...EN]) if (e.alive !== false && !e.dead) { e.rail = null; e.vel.y = Math.max(e.vel.y, 17); e.ground = false; e.air = 1; }
        AU.play("whoosh", 1, 0.5);
        FXV.shake += 0.5;
      }
      if (!f) H.up = 0;
      if (!warn) H.warned = 0;
    }
  };

  // ------------------------------------------------------------------ The Games
  MAPS.games = {
    n: "The Games", sky: "blood", top: 26, spawn: [0, -27, 0], moon: [0.3, 0.6, 1], duel: 1,
    sp: [[0, -27], [0, 27], [-27, 0], [27, 0], [-19, -19], [19, 19], [-19, 19], [19, -19], [0, -15], [0, 15], [-15, 0], [15, 0]],
    build() {
      box(-32, -3, -32, 64, 2.98, 64, "dark", { m: 3, top: "tar", mt: 8 });
      for (const [x, z] of [[0, 0], [-18, -18], [18, 18], [-18, 18], [18, -18]]) glow(x, 8, z, 26, [1.45, 0.9, 0.75]);
      // the wheel everybody starts round: a turning disc, a still altar, eight beads that rise and sink
      mover((t, m) => { m.p.set(0, 0, 0); m.ry = (t * 10 * D2R) % TAU; }, () => {
        cyl(0, 0, 0, 10, 0.3, 28, "stone", { uw: 4 });
        for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, b = ((i + 1) / 28) * TAU; q4(i % 2 ? "stone" : "metal", [Math.cos(b) * 10, 0.31, Math.sin(b) * 10], [Math.cos(a) * 10, 0.31, Math.sin(a) * 10], [0, 0.31, 0], [0, 0.31, 0], 2, 2); }
        round(0.3, 10, 0.3);
      }, { per: 36 });
      cyl(0, 0.3, 0, 2.6, 0.7, 16, "metal", { uw: 2 });
      round(1, 2.6, 0.7);
      post(0, 1, 0, 2.2, 0.2);
      for (let i = 0; i < 8; i++) {
        mover((t, m) => {
          const g = t * 10 * D2R + (i * TAU) / 8, u = (t + (i % 4) * 2.25) % 9;
          m.p.set(Math.cos(g) * 7.4, 2.1 * (u < 2 ? sm(u / 2) : u < 4.5 ? 1 : u < 6.5 ? 1 - sm((u - 4.5) / 2) : 0), Math.sin(g) * 7.4);
        }, () => {
          cyl(0, -2, 0, 1.3, 2.36, 12, "metal", { uw: 1.4, tint: [1, 0.5, 0.55] });
          W.col.push({ x0: -1, y0: -2, z0: -1, x1: 1, y1: 0.36, z1: 1 });
        }, { per: 36 });
      }
      // the spinning lines. They turn, and they weave as they turn
      for (const [R, y, tilt, waves, speed, col] of [[12, 3.4, 1.5, 2, 0.34, RED], [8, 7.2, 1.7, 1, -0.55, BONE], [15.5, 9.4, 2.4, 3, 0.22, RED], [5, 11.6, 1.2, 2, 0.8, GOLD]]) {
        mover((t, m) => { m.p.set(0, 0, 0); m.ry = (t * speed) % TAU; }, () => hoop(0, y, 0, R, col, tilt, waves), { per: TAU / Math.abs(speed), turn: 1 });
      }
      // two corkscrews that wind up round the altar, turning
      for (const s of [0, Math.PI]) {
        mover((t, m) => { m.p.set(0, 0, 0); m.ry = (t * 0.45) % TAU; }, () => {
          const P = [];
          for (let i = 0; i <= 60; i++) { const u = i / 60, a = s + u * TAU * 1.25, R = 4.2 + u * 6; P.push([Math.cos(a) * R, 2.6 + u * 8, Math.sin(a) * R]); }
          line(P, RED, 0.09);
        }, { per: TAU / 0.45, turn: 1 });
      }
      // north east: a carriage off the Last Train
      box(14, 1.4, -23, 12, 2, 5, "metal", { m: 2 });
      for (const x of [15.4, 23.4]) box(x, 0, -22.4, 1.2, 1.4, 3.8, "metal", { m: 1 });
      for (const z of [-23, -18]) line([[14, 3.55, z], [26, 3.55, z]]);
      stair(10, 14, -22, -19, "x", 0, 3.4, "metal");
      // north west: a water tower
      for (const a of [1, -1]) for (const b of [1, -1]) { post(-21 + a * 1.6, 0, -21 + b * 1.6, 4, 0.14); W.col.push({ x0: -21 + a * 1.6 - 0.15, y0: 0, z0: -21 + b * 1.6 - 0.15, x1: -21 + a * 1.6 + 0.15, y1: 4, z1: -21 + b * 1.6 + 0.15, thin: 1, nog: 1 }); }
      cyl(-21, 4, -21, 2.2, 3, 14, "wood", { uw: 1, tint: [1.15, 0.8, 0.75] });
      cone(-21, 7, -21, 2.5, 2, 14, "tile", { uw: 2 });
      W.col.push({ x0: -22.7, y0: 4, z0: -22.7, x1: -19.3, y1: 7, z1: -19.3 });
      { const P = []; for (let i = 0; i <= 56; i++) { const u = i / 56, a = u * TAU * 1.75; P.push([-21 + Math.cos(a) * 4.2, 1.2 + u * 8.8, -21 + Math.sin(a) * 4.2]); } line(P); }
      // south east: organ plates out of the Bellows
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
        mover((t, m) => {
          const u = (t + (i + j) * 3) % 12;
          m.p.set(16 + i * 4.2, 2.6 * (u < 3 ? sm(u / 3) : u < 6 ? 1 : u < 9 ? 1 - sm((u - 6) / 3) : 0), 17 + j * 4.2);
        }, () => box(-1.9, -2.7, -1.9, 3.8, 3, 3.8, "stone", { m: 2, tint: [1, 0.55, 0.6] }), { per: 12 });
      }
      line([[14, 5.6, 14], [28, 5.6, 14]]);
      // south west: two little spires and the chain between them
      for (const [x, z] of [[-23, 16], [-15, 24]]) {
        cyl(x, 0, z, 2.4, 5, 12, "brick", { uw: 2 });
        W.col.push({ x0: x - 1.9, y0: 0, z0: z - 1.9, x1: x + 1.9, y1: 5, z1: z + 1.9 });
        hoop(x, 6.1, z, 3, RED, 0, 1, 40);
        K4.pad(x + 3.6, 0.02, z - 3.6, 17);
      }
      line([[-23, 7.8, 16], [-19, 6.9, 20], [-15, 7.8, 24]], BONE);
      // east and west: Vein belts, running past the ends
      belt(19, -8, 9, 3, 5, 0.5);
      belt(19, 5, 9, 3, -5, 0.5);
      belt(-28, -8, 9, 3, -5, 0.5);
      belt(-28, 5, 9, 3, 5, 0.5);
      // long lines high up, corner to corner of the yard
      for (const s of [1, -1]) line([[-29, 6.4, s * 29], [-15, 5.2, s * 30], [0, 6, s * 29.6], [15, 5.2, s * 30], [29, 6.4, s * 29]]);
      // what there is to take. The good ones are round the altar, where everybody can see you
      const G1 = GK.slice(-6);
      G1.forEach((k, i) => { const a = (i / G1.length) * TAU; loot("gun", Math.cos(a) * 4.4, 1.3, Math.sin(a) * 4.4, k, { spin: 10 * D2R }); });
      GK.slice(1, 5).forEach((k, i) => loot("gun", [-12, 12, -12, 12][i], 1.1, [-12, -12, 12, 12][i], k));
      BK.slice(0, 4).forEach((k, i) => loot("blade", [20, -26, 24, -12][i], [4.5, 1.1, 1.3, 1.1][i], [-20.5, -14, 25, 27][i], k));
      for (const [x, z] of [[0, -21], [0, 21], [-24, 2], [24, -1]]) loot("heal", x, 1.1, z);
      for (const [x, z] of [[-9, -24], [9, 24], [-9, 17]]) loot("shield", x, 1.1, z);
      loot("shield", 0, 2.2, 0.9);
    },
  };

  // ------------------------------------------------------------------ Hourglass Reliquary
  MAPS.glass = {
    n: "Hourglass Reliquary", sky: "inside", top: 13, spawn: [0, -10, 0], moon: [0.2, 0.7, 1], duel: 1,
    sp: [[0, -10], [0, 10], [-10, 0], [10, 0], [-7, -7], [7, 7], [-7, 7], [7, -7]],
    build() {
      slab();
      bound(-14.5, 14.5, -14.5, 14.5);
      floorT("metal", -16, 16, -16, 16, 4, 3, -0.02);
      for (const s of [1, -1]) {
        box(s > 0 ? 15.6 : -17, 0, -17, 1.4, 14, 34, "brick", { m: 3 });
        box(-15.6, 0, s > 0 ? 15.6 : -17, 31.2, 14, 1.4, "brick", { m: 3 });
      }
      for (const [x, z] of [[0, 0], [-9, -9], [9, 9], [-9, 9], [9, -9]]) glow(x, 7, z, 18, [1.3, 0.55, 0.45]);
      W.turn = {};
      // the cage: it spins slowly, then goes end over end. Its lines go with it
      const ph = (t) => { const u = t % 60; return u < 27 ? 0 : u < 33 ? sm((u - 27) / 6) : u < 54 ? 1 : 1 + sm((u - 54) / 6); };
      mover((t, m) => { m.p.set(0, 6, 0); m.rx = ph(t) * Math.PI; m.ry = (t * 6 * D2R) % TAU; }, () => {
        for (const y of [-4.9, 4.9]) hoop(0, y, 0, 11.6, RED, 0, 1, 60);
        for (const y of [-5.7, 5.7]) { for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, b = ((i + 1) / 24) * TAU; tubeq([[Math.cos(a) * 12.4, y, Math.sin(a) * 12.4], [Math.cos(b) * 12.4, y, Math.sin(b) * 12.4]], 0.22, "_w", { tint: GOLD }, 4); } for (let z = -9; z <= 9; z += 4.5) { const w = Math.sqrt(146 - z * z); tubeq([[-w, y, z], [w, y, z]], 0.05, "_w", { tint: IRON }, 3); tubeq([[z, y, -w], [z, y, w]], 0.05, "_w", { tint: IRON }, 3); } }
        for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, x = Math.cos(a) * 12.4, z = Math.sin(a) * 12.4; post(x, -5.7, z, 11.4, 0.2); }
        for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4, x = Math.cos(a), z = Math.sin(a); line([[x * 11.6, -4.9, z * 11.6], [x * 8, -1.6, z * 8], [x * 8, 1.6, z * 8], [x * 11.6, 4.9, z * 11.6]], BONE, 0.09); }
      }, { per: 60, turn: 1 });
      // what stays put
      for (const [x, z] of [[-5.5, 0], [5.5, 0]]) box(x - 1.5, 0, z - 1.5, 3, 1.2, 3, "stone", { m: 2 });
      for (const s of [1, -1]) box(-2, 2.6, s * 6.5 - 1, 4, 0.3, 2, "metal", { m: 1.4 });
      for (const s of [1, -1]) line([[-9, 1, s * 3.4], [9, 1, s * 3.4]]);
      hoop(0, 8.4, 0, 4.5, BONE, 0, 1, 40);
      K4.pad(0, 0.02, 0, 15);
      for (const [x, z] of [[-10.5, -10.5], [10.5, 10.5]]) loot("heal", x, 1.1, z);
      for (const [x, z] of [[10.5, -10.5], [-10.5, 10.5]]) loot("shield", x, 1.1, z);
    },
  };
  MAPK.push("games", "glass");

  // ------------------------------------------------------------------ Meat Market: something in the middle
  {
    const old = MAPS.meat.build;
    MAPS.meat.build = () => {
      old();
      const s = _s;
      // two belts back to back, pushing apart, then together
      belt(-5.2, -4.6, 5.1, 9.2, -3, 0.45);
      belt(0.1, -4.6, 5.1, 9.2, 3, 0.45);
      // meat hooks you can stand on, sliding across over the catwalk
      for (let i = 0; i < 3; i++) {
        mover((t, m) => m.p.set(7 * Math.sin((t * TAU) / 18 + i * 2.1), 7.6, (i - 1) * 3.6), () => {
          box(-1, -0.25, -1, 2, 0.25, 2, "metal", { m: 1 });
          for (const a of [-0.9, 0.9]) tubeq([[a, 0, 0], [0, 2.4, 0]], 0.04, "_w", { tint: IRON }, 3);
        }, { per: 18 });
      }
      // and a ring of track that turns over the middle
      mover((t, m) => { m.p.set(0, 0, 0); m.ry = (t * 0.7) % TAU; }, () => hoop(0, 6.9, 0, 5.4, RED, 0.5, 2, 48), { per: TAU / 0.7, turn: 1 });
      _s = s;
    };
  }

  // ------------------------------------------------------------------ water towers: a spiral only where nothing is in its way
  ARENA.post = () => { if (W.map === "yard") MEND.unpierce();
    const T = W.tanks || [];
    W.tanks = [];
    if (!T.length) return;
    const clearOf = (p, B, R) =>
      !B.some((b) => !b.mv && p[0] > b.x0 - 0.45 && p[0] < b.x1 + 0.45 && p[2] > b.z0 - 0.45 && p[2] < b.z1 + 0.45 && p[1] + 1.75 > b.y0 && p[1] - 0.12 < b.y1) &&
      !R.some((r) => p[0] > r.b[0] && p[0] < r.b[1] && p[2] > r.b[2] && p[2] < r.b[3] && p[1] > r.b[4] && p[1] < r.b[5] && r.p.some((v) => Math.hypot(v.x - p[0], v.y - p[1], v.z - p[2]) < 1.3)) &&
      (!W.b || (p[0] > W.b[0] + 0.6 && p[0] < W.b[1] - 0.6 && p[2] > W.b[2] + 0.6 && p[2] < W.b[3] - 0.6));
    // the city is stretched after it is built, so the towers moved too
    const S = (!W.mov.length && SPREAD[W.map]) || 1, H = 1 + (S - 1) * 0.5;
    for (const t of T) {
      const o = { x: t.x * S, z: t.z * S, r: t.r * S, a: t.a, n: t.n, y0: t.y0 * H, y1: t.y1 * H, floor: t.floor * H };
      const B = W.col.slice(), R = W.rails.slice();
      let best = [], len = 0;
      // wider and narrower, from four sides: keep the longest stretch that touches nothing
      for (const k of [1.55, 1.75, 1.42, 2.0]) for (let q = 0; q < 4; q++) {
        let run = [], l = 0;
        const N = Math.round(o.n * 24);
        for (let i = 0; i <= N; i++) {
          const u = i / N, a = o.a + (q * Math.PI) / 2 + u * o.n * TAU, p = [o.x + Math.cos(a) * o.r * k, lerp(o.y0, o.y1, u), o.z + Math.sin(a) * o.r * k];
          if (!clearOf(p, B, R)) { run = []; l = 0; continue; }
          if (run.length) l += Math.hypot(p[0] - run[run.length - 1][0], p[1] - run[run.length - 1][1], p[2] - run[run.length - 1][2]);
          run.push(p);
          if (l > len) { len = l; best = run.slice(); }
        }
      }
      if (len >= 12) line(best);
      // and something to do on the roof round its feet
      for (let q = 0, got = 0; q < 24 && got < 6; q++) {
        const a = (q % 8) * (Math.PI / 4) + 0.35, d = o.r + 3 + Math.floor(q / 8) * 1.8, x = o.x + Math.cos(a) * d, z = o.z + Math.sin(a) * d, y = o.floor;
        const c = [-Math.sin(a) * 1.7, Math.cos(a) * 1.7];
        const P = [[x - c[0], y + 1, z - c[1]], [x, y + 1, z], [x + c[0], y + 1, z + c[1]]];
        const on = (p) => B.some((b) => !b.edge && Math.abs(b.y1 - y) < 0.3 && p[0] > b.x0 && p[0] < b.x1 && p[2] > b.z0 && p[2] < b.z1);
        if (!P.every((p) => on(p) && clearOf([p[0], p[1], p[2]], W.col, W.rails))) continue;
        got++;
        if (got % 2) { line(P, BONE, 0.08); for (const p of [P[0], P[2]]) post(p[0], y, p[2], 1, 0.07); }
        else box(x - 0.6, y, z - 0.6, 1.2, 0.9, 1.2, "metal", { m: 1.2 });
      }
    }
  };
}
