// foes.js: everything that wants you dead. They always know where you are; the nav field tells them how to get there.
"use strict";
const EN = [];
const DIF = () => [0.8, 1, 1.25][opt.diff] * (1 + Math.max(0, RD.n - 1) * 0.055) * (1 + RD.loop * 0.5) * (COOP() ? 1 + 0.3 * (WV.pc() - 1) : 1),
  AGG = () => [0.75, 1, 1.4][opt.diff] * (1 + Math.min(0.5, RD.n * 0.03)) * (has("horns") ? 1.12 : 1);
const busy = () => {
    let n = 0;
    for (const e of EN) if (!e.dead && !e.pup && e.wind > 0 && !e.boss) n++;
    return n;
  },
  slots = () => [2, 4, 6][opt.diff];
const HB = [
  [B.head, 0.235, 1],
  [B.chest, 0.36, 0],
  [B.spine, 0.33, 0],
  [B.root, 0.32, 0, 0],
  [B.llL, 0.21, 0],
  [B.llR, 0.21, 0],
  [B.ftL, 0.17, 0],
  [B.ftR, 0.17, 0],
  [B.laL, 0.17, 0],
  [B.laR, 0.17, 0],
];
class Foe {
  constructor(p) {
    this.pos = p.clone();
    this.vel = V3();
    this.r = 0.38;
    this.h = 1.75;
    this.sc = 1;
    this.hs = 1;
    this.t = rnd(9);
    this.stun = 0;
    this.fl = 0;
    this.cd = rnd(0.2, 0.8);
    this.side = Math.random() < 0.5 ? 1 : -1;
    this.yaw = 0;
    this.wind = 0;
    this.ph = rnd(6);
    this.pin = 0;
    this.best = 1e9;
    this.bt = 0;
    this.node = -1;
    this.nt = 0;
    this.pop = 0.35;
    this.dodge = rnd(1, 3);
  }
  c() {
    return V3(this.pos.x, this.pos.y + (this.big ? 0 : 0.98 * this.sc), this.pos.z);
  }
  S() {
    return this.big
      ? [[0, this.r, 0]]
      : [
          [1.64 * this.sc, 0.21 * this.hs, 1],
          [1.14 * this.sc, 0.37 * this.sc, 0],
          [0.55 * this.sc, 0.34 * this.sc, 0],
        ];
  }
  // hit shapes sit on the real bones, so what you see is what you hit
  balls() {
    if (!this.rig || !this.pts) return this.S().map(([y, r, h]) => [this.pos.x, this.pos.y + y, this.pos.z, r, h]);
    const c = Math.cos(this.yaw) * this.sc,
      s = Math.sin(this.yaw) * this.sc,
      q = this.rig.p,
      o = [];
    for (const [b, r, h, b2] of HB) {
      const v = q[b];
      let x = v.x,
        y = v.y,
        z = v.z;
      if (b2) {
        const w = q[b2];
        x = (x + w.x) / 2;
        y = (y + w.y) / 2;
        z = (z + w.z) / 2;
      } else if (h) {
        y += 0.09;
      }
      o.push([this.pos.x + x * c + z * s, this.pos.y + y * this.sc, this.pos.z + z * c - x * s, r * 1.1 * this.sc * (h ? this.hs : 1), h]);
    }
    return o;
  }
  rayHit(o, d, max, pad = 0) {
    let b = null;
    for (const [px, py, pz, r0, h] of this.balls()) {
      const r = r0 + pad,
        x = px - o.x,
        Y = py - o.y,
        z = pz - o.z,
        t = x * d.x + Y * d.y + z * d.z;
      if (t < -r || t - r > max) continue;
      const q = x * x + Y * Y + z * z - t * t;
      if (q < r * r) {
        const k = Math.max(0, t - Math.sqrt(r * r - q));
        if (k < max && (!b || (h && !b.head && k < b.t + 0.5) || (k < b.t && !(b.head && k > b.t - 0.5)))) b = { t: k, head: !!h, c: V3(px, py, pz) };
      }
    }
    return b;
  }
  hit(d, dir, o = {}) {
    if (this.dead || this.pop > 0.25) return;
    if (this.rig && dir) {
      const c = Math.cos(this.yaw),
        s = Math.sin(this.yaw);
      this.rig.jolt(dir.x * c - dir.z * s, 0, dir.x * s + dir.z * c, Math.min(17, 3 + d * 0.24) * (o.gun && d < 30 ? 0.7 : 1));
      this.rig.struck(dir.x * c - dir.z * s, dir.x * s + dir.z * c, clamp(0.3 + d / 60, 0.35, 1.3));
    }
    // the whaler: one is always enough. A boss loses a third of everything it had
    if (o.tap) d = this.boss ? Math.max(d, this.mx * 0.34) : Math.max(d, this.hp + 1);
    else if (this.guard && this.guard(o, dir)) {
      AU.play("clang", 0.5, 1.2, this.pos);
      sparks(o.p || this.c(), 8);
      d *= 0.12;
    }
    // air-only rounds: feet on the floor do almost nothing
    if (TW.k === "air" && !o.tap && P.ground && !o.ex && !o.fin && P.slide <= 0) d *= 0.2;
    if (this.brk > 0 && o.mel) d *= 1.2;
    this.hp -= d;
    this.fl = 1;
    if (!o.rm) stats.dmg += d;
    blood(o.p || this.c(), o.sl !== undefined ? 16 : o.big ? 12 : 4, dir);
    if (o.gun && !o.qt) AU.play(o.head ? snd("headshot", "hit") : snd("bullet_hit", "hit"), 0.4, 1.1, this.pos);
    if (!o.rm) HD.dmg(this, d, o);
    if (this.hp <= 0) this.die(dir, o);
    else if (this.onHit) this.onHit(d, dir, o);
  }
  die(dir, o) {
    this.dead = true;
    this.dt = 0;
    WV.died(this, dir, o);
    const my = WV.my(this);
    if (my) stats.kills++;
    const c = this.c(),
      r = this.rig;
    AU.play(burstSnd(), 0.9, rnd(0.9, 1.1), this.pos);
    blood(c, 30, dir);
    splat(c.x + dir.x * 0.5, floorY(c), c.z + dir.z * 0.5, rnd(1.2, 2.2));
    this.vel.set(dir.x * 8, 5, dir.z * 8);
    if (my && has("heart") && P.alive) P.hp = Math.min(hpMax(), P.hp + 4);
    // nobody falls over: they come apart
    if (r && !this.whole) {
      const hold = this.ex.filter((m) => m !== r.tm && !this.hds.includes(m)),
        pw = (o.fin || o.ex ? 1.35 : o.sl !== undefined ? 1.1 : o.big ? 1.15 : 0.95) * (this.boss ? 1.3 : 1);
      this.g.visible = true;
      this.g.position.copy(this.pos);
      this.g.updateMatrixWorld(true);
      const mid = burst(r, V3(dir.x, clamp(dir.y || 0, -0.5, 1), dir.z), { pow: pw, vel: this.vel, head: o.head, hold });
      for (const m of this.hds)
        if (m.visible) {
          SC.attach(m);
          addGib({ m, v: V3(dir.x * rnd(3, 7) + rnd(-2, 2), rnd(7, 10), dir.z * rnd(3, 7) + rnd(-2, 2)), clean: 1 });
        }
      if (o.head) for (let i = 1; i < 4; i++) later(i * 0.07, () => blood(mid.clone().setY(mid.y + 0.4), 12, UP));
      this.g.visible = false;
      r.hid.fill(1);
    }
    if (my) flair();
    if (this.mark) RD.marked();
    else if (my) style(o.head ? "Head popped" : o.sl !== undefined ? "Cut down" : o.ex ? "Splattered" : "Kill", o.head ? 130 : 100);
    if (Math.random() < (this.drop ?? 0.3)) pill(c);
    if (my) FXV.stop = Math.max(FXV.stop, o.sl !== undefined || o.big ? 0.05 : 0.02);
  }
  base(dt) {
    this.t += dt;
    this.stun -= dt;
    this.fl = Math.max(0, this.fl - dt * 9);
    this.cd -= dt * AGG();
    this.dodge -= dt;
    if (this.pop > 0) this.pop -= dt;
    if (this.swat > 0) this.swat -= dt;
    if (this.pin > 0) {
      this.pin -= dt;
      this.vel.set(0, 0, 0);
      this.pinned = 1;
    } else this.pinned = 0;
    if (this.gumT > 0 && (this.gumT -= dt) <= 0) this.gum = 0;
    if (this.brk > 0 && (this.brk -= dt) <= 0) {
      this.brk = 0;
      this.onForge && this.onForge();
    }
  }
  // chase along the nav field. want: preferred distance band [near, far]
  go(dt, sp, near_ = 0, far = 0) {
    sp *= AGG() > 1 ? 1 + (AGG() - 1) * 0.4 : 1;
    const dx = P.pos.x - this.pos.x,
      dz = P.pos.z - this.pos.z,
      l = Math.hypot(dx, dz) || 1,
      dy = P.pos.y - this.pos.y;
    let wx = dx / l,
      wz = dz / l,
      climb = false;
    this.nt -= dt;
    if (this.nt <= 0) {
      this.nt = 0.12;
      // a head against the floor above means the way is not up here: look again from below
      if (this.ground || this.node < 0 || this.wall || this.bonk) this.node = navAt(this.pos, 0.9);
      this.bonk = 0;
      this.see = los(this.c(), chest());
    }
    const N = NV.L[this.node],
      d = this.node >= 0 ? NV.d[this.node] : 1e9;
    let direct = this.see && Math.abs(dy) < 1.4 && l < 14 && !(W.pool !== null && d > l * 1.5);
    if (!direct && N && NV.nxt[this.node] >= 0) {
      let n = NV.nxt[this.node],
        T = NV.L[n];
      for (let k = 0; k < 2; k++) {
        const m = NV.nxt[n];
        if (m >= 0 && Math.abs(NV.L[m].y - T.y) < 0.1 && Math.abs(T.y - N.y) < 0.1 && Math.hypot(NV.L[m].x - N.x, NV.L[m].z - N.z) < 3) {
          n = m;
          T = NV.L[m];
        } else break;
      }
      const ax = T.x - this.pos.x,
        az = T.z - this.pos.z,
        al = Math.hypot(ax, az) || 1,
        up = T.y - this.pos.y;
      wx = ax / al;
      wz = az / al;
      if (al > 1.7 && Math.abs(T.x - N.x) + Math.abs(T.z - N.z) > 3.2 && W.pool !== null) {
        if (this.ground) {
          const t = al / 11;
          this.vel.set(wx * 11, 0.5 * 22 * t + Math.max(0, up) / t + 1, wz * 11);
          this.ground = false;
          this.leap = t;
        }
        return;
      }
      if (up > 0.6) {
        climb = true;
        if (al < 1.25 || this.wall) this.vel.y = Math.max(this.vel.y, 9);
        // straight up first, then over the edge: a ledge or a balcony stops a head that leans in early
        if (al < 1.6 && up > 0.9 && Math.abs(T.x - N.x) + Math.abs(T.z - N.z) < 1.5) {
          const X = N.x - (T.x - N.x) * 0.08 - this.pos.x, Z = N.z - (T.z - N.z) * 0.08 - this.pos.z;
          wx = clamp(X * 1.5, -1, 1);
          wz = clamp(Z * 1.5, -1, 1);
        }
      }
    } else if (direct && far) {
      if (l < near_) {
        wx = -wx;
        wz = -wz;
      } else if (l < far) {
        const a = wx;
        wx = -wz * this.side;
        wz = a * this.side;
      }
    } else if (direct && !far && l > 3 && !this.st) {
      const k = clamp((l - 2.5) / 9, 0, 0.55) * Math.sin(this.t * 1.7 + this.ph);
      const a = wx;
      wx += -wz * k;
      wz += a * k;
    }
    if (this.leap > 0) {
      this.leap -= dt;
      return;
    }
    if (this.wall && !climb) {
      const n = this.wall;
      if (this.ground && n.top - this.pos.y < 1.7 && n.top - this.pos.y > 0.4) this.vel.y = 8;
      else {
        const s = this.side,
          a = -n.z * s,
          b = n.x * s;
        if (a * wx + b * wz < -0.2) this.side *= -1;
        wx = wx * 0.4 + a * 0.8;
        wz = wz * 0.4 + b * 0.8;
      }
    }
    for (const e of EN)
      if (e !== this && !e.dead && !e.big) {
        const x = this.pos.x - e.pos.x,
          z = this.pos.z - e.pos.z,
          q = x * x + z * z;
        if (q < 1.6 && q > 1e-4 && Math.abs(e.pos.y - this.pos.y) < 1.5) {
          wx += (x / q) * 0.45;
          wz += (z / q) * 0.45;
        }
      }
    const k = 1 - Math.exp(-dt * (this.ground ? 10 : climb ? 14 : 2.5));
    this.vel.x += (wx * sp - this.vel.x) * k;
    this.vel.z += (wz * sp - this.vel.z) * k;
    // no progress for two seconds and nowhere near you: sink into ink and come up closer
    if (d < this.best - 1 || direct) {
      this.best = direct ? 1e9 : d;
      this.bt = 0;
    } else {
      if (P.air < 0.8) this.bt += dt;
      if (this.bt > 2 && !this.see && l > 5) this.blink(7, 15);
    }
  }
  blink(a, b, quiet) {
    const C = [];
    for (let i = 0; i < 90; i++) {
      const n = (Math.random() * NV.L.length) | 0,
        d = NV.d[n];
      if (d >= a && d <= b && NV.L[n].ce > NV.L[n].y + 2.2) C.push(n);
    }
    ink(this.c(), 18, 3);
    if (C.length) {
      const L = NV.L[pick(C)];
      this.pos.set(L.x, L.y + 0.05, L.z);
    } else {
      const s = pick(W.M.sp);
      this.pos.set(s[0], 8, s[1]);
      this.pos.y = floorY(this.pos) + 0.05;
    }
    this.vel.set(0, 0, 0);
    this.best = 1e9;
    this.bt = 0;
    this.node = -1;
    ink(this.c(), 18, 3);
    if (!quiet) AU.play("blink", 0.6, 1, this.pos);
  }
  face(dt, k = 12) {
    const a = Math.atan2(P.pos.x - this.pos.x, P.pos.z - this.pos.z);
    let d = a - this.yaw;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    this.yaw += d * (1 - Math.exp(-dt * k));
  }
  phys(dt) {
    if (this.pinned) return;
    if (this.fly > 0) {
      this.fly -= dt;
      const v = Math.hypot(this.vel.x, this.vel.z);
      if (v > 9)
        for (const e of EN)
          if (e !== this && !e.dead && !e.big && !e.heavy && !e.net && e.stun <= 0.2 && e.pos.distanceTo(this.pos) < 1.5) {
            const d = V3(this.vel.x / v, 0.4, this.vel.z / v);
            e.hit(46, d, { p: e.c(), ex: 1 });
            e.vel.set(this.vel.x * 0.7, 7, this.vel.z * 0.7);
            e.stun = 0.9;
            AU.play("thud", 0.8, 1, e.pos);
            style("Bowled over", 40);
          }
    }
    keepIn(this);
    this.vel.y -= 22 * (this.floaty > 0 ? 0.35 : 1) * dt;
    if (this.stun > 0 && this.ground) {
      this.vel.x *= 1 - dt * 5;
      this.vel.z *= 1 - dt * 5;
    }
    const vy = this.vel.y,
      hv = Math.hypot(this.vel.x, this.vel.z);
    moveBody(this, dt);
    if (this.fly > 0 && this.wall && hv > 10 && !this.dead) {
      this.fly = 0;
      const w = this.wall;
      AU.play("thud", 1, 0.8, this.pos);
      FXV.shake += 0.08;
      ring(this.c(), 1.6, [1, 0.9, 0.8], 0.25, 0);
      this.hit(38, V3(w.x, 0.2, w.z), { ex: 1, p: this.c() });
      this.stun = Math.max(this.stun, 0.9);
      this.vel.set(w.x * 3, 3, w.z * 3);
      style("Wall splat", 45);
      if (this.dead) return;
    }
    if (this.ground && this.on && this.on.bn && vy < -8 && this.stun > 0) {
      this.vel.y = -vy * 0.55;
      this.ground = false;
    }
    if (this.slam && this.ground) {
      this.slam = 0;
      AU.play("boom", 0.8, 1.2, this.pos);
      ring(this.pos, 3, [1, 0.2, 0.2]);
      splat(this.pos.x, this.pos.y, this.pos.z, 3);
      FXV.shake += 0.2;
    }
    if ((W.pool !== null && this.pos.y < W.pool) || this.pos.y < -8) {
      if (!this.boss && this.stun > 0) {
        this.hp = 0;
        this.die(V3(0, 1, 0), { ex: 1 });
        return;
      }
      this.blink(6, 16, 1);
    }
    if (vy < -20 && this.ground && this.stun > 0) spray(this.pos, 6, { v: 3, l: 0.4, s: 0.08, c: [0.1, 0.08, 0.13], g: 1 });
  }
  dying(dt) {
    this.dt += dt;
    this.vel.y -= 22 * dt;
    if (!this.pinned) moveBody(this, dt);
    this.vel.x *= 1 - dt * 3;
    this.vel.z *= 1 - dt * 3;
  }
  remove() {
    SC.remove(this.g);
    this.rig?.dispose();
  }
}
const _yq = new T3.Quaternion();
class Human extends Foe {
  constructor(p, k, sc = 1) {
    super(p);
    this.rig = new Rig(k);
    this.rig.warm = 1;
    this.pts = 1;
    this.g = this.rig.root;
    sc *= sc > 1.5 ? 1.06 : BIG;
    this.sc = sc;
    this.h = 1.7 * Math.min(1.05, sc);
    this.g.scale.setScalar(sc);
    SC.add(this.g);
    this.hds = [];
    this.hk = [];
    this.ex = [];
    this.g.visible = false;
  }
  head(k, s = 1) {
    const m = prop(k);
    m.scale.setScalar(s);
    this.g.add(m);
    this.hds.push(m);
    this.hk.push(k);
    this.ex.push(m);
    return m;
  }
  hold(k) {
    const m = prop(k);
    this.g.add(m);
    this.ex.push(m);
    return m;
  }
  move(r, dt, lean = 0) {
    if (this.stun <= 0 || this.ground) this.tb = 0;
    r.place(this.pos.x, this.pos.z, this.yaw, this.sc);
    const sp = Math.hypot(this.vel.x, this.vel.z),
      c = Math.cos(this.yaw),
      s = Math.sin(this.yaw),
      lx = (this.vel.x * c - this.vel.z * s) / (sp || 1),
      lz = (this.vel.x * s + this.vel.z * c) / (sp || 1),
      wasG = this.fl_;
    r.sp = sp;
    this.fl_ = this.ground;
    if (this.ground && wasG === false) r.bump(Math.max(-9, (this.lvy || 0) * 0.4));
    else if (!this.ground && wasG && this.vel.y > 4) r.bump(-Math.min(7, this.vel.y * 0.6));
    this.lvy = this.vel.y;
    if (this.pinned) {
      r.tag = "pin";
      r.limb(B.ulL, B.llL, [0.15, -1, 0.1], [0.05, -1, -0.2]);
      r.limb(B.ulR, B.llR, [-0.15, -1, 0], [-0.05, -1, -0.4]);
      r.rot(B.head, 1, 0, 0, 35);
      r.limb(B.uaL, B.laL, [1, 0.3, -0.2], [0.6, 0.9, -0.1]);
      r.limb(B.uaR, B.laR, [-1, 0.2, -0.2], [-0.7, -0.6, 0.1]);
      this.gnd = false;
    } else if (this.stun > 0) {
      r.tag = "stun" + (this.ground ? 1 : 0);
      if (this.ground) {
        POSE.air(r, -3);
        r.rot(B.root, 1, 0, 0, -24);
        r.limb(B.uaL, B.laL, [0.9, 0.3, 0.4], [0.5, 0.7, 0.3]);
        r.limb(B.uaR, B.laR, [-0.9, 0.2, 0.4], [-0.5, 0.7, 0.2]);
      } else {
        this.tb = (this.tb || 0) + dt * (200 + sp * 22);
        POSE.air(r, -14, (this.t * 3) | 0, this.t * 15);
        r.rot(B.root, 1, 0, 0, -Math.min(sp > 5 ? 9999 : 40, this.tb) * (sp > 5 ? 1 : 1));
      }
      this.gnd = false;
    } else if (!this.ground && this.wall) {
      r.tag = "climb";
      this.ph += dt * 16;
      r.rot(B.root, 1, 0, 0, -8);
      POSE.legs(r, this.ph, 0, 0.6, 50, 100);
      this.gnd = false;
    } else if (!this.ground) {
      r.tag = "air";
      const vy = this.vel.y;
      if (vy < -2.5) {
        const t = Math.max(0, this.pos.y - floorY(this.pos)) / -vy;
        POSE.flight(r, { dt, vy, st: 1, lead: 1, run: sp > 3, ph: 0, n: -1 });
        if (t < 0.24) POSE.reach(r, sst(1 - t / 0.24), 1, sp, lx, lz);
      } else POSE.flight(r, { dt, vy, st: 1, lead: 1, run: sp > 3, ph: 0, n: -1 });
      this.gnd = false;
    } else if (sp > (this.gt_ ? 0.6 : 0.9)) {
      if (!this.gt_) this.ph = wasG === false ? 0 : r.tag0 === "idle" ? 0.7 : matchPh(r, Math.max(sp, 2), lx, lz, this.sc);
      this.ph += dt * gaitW(sp, r.U * this.sc);
      r.tag = "gait";
      POSE.gait(r, this.ph, sp, lx, lz, { sc: this.sc, lean: lean * 0.55 - r.yo * 60 });
      r.pl = 1;
      this.gnd = true;
    } else {
      r.tag = "idle";
      POSE.stand(r, this.t, 1.3);
      r.ff = 1;
      r.fa = 0.9;
      r.pl = 2;
      if (lean) r.rot(B.spine, 1, 0, 0, lean);
      this.gnd = true;
    }
    this.gt_ = r.gait;
  }
  // the pieces are already in the air. This only keeps the empty body around long enough for whoever still points at it
  corpse(dt) {
    this.g.visible = false;
    return this.dt > 0.6;
  }
  puthd() {
    const r = this.rig;
    for (const m of this.hds) {
      m.position.copy(r.p[B.head]);
      m.quaternion.copy(r.c[B.head]);
    }
  }
  done(dt, k = 18) {
    const r = this.rig;
    if (this.bkT > 0) {
      this.bkT -= dt;
      if (!this.dead && !(DU && DU.e === this)) POSE.broke(r, this.bkT);
    }
    r.solve(dt, this.swat > 0 ? 40 : k, this.gnd);
    if (r.warm) settle(r, k, this.gnd);
    this.puthd();
    this.g.position.copy(this.pos);
    this.g.rotation.set(0, this.yaw, 0);
    this.g.visible = true;
    if (r.tm || r.cl) r.tails(dt, this.pos, _yq.setFromAxisAngle(UP, this.yaw), CAM.position);
    const f = this.fl * 0.8,
      cd = Math.hypot(this.pos.x - CAM.position.x, Math.max(0, Math.abs(this.pos.y + 1 - CAM.position.y) - 0.8), this.pos.z - CAM.position.z),
      nr = opt.fp ? 0.7 * (1 - clamp((cd - 0.5) / 0.4, 0, 1)) : 0.8 * (1 - clamp((cd - 0.9) / 1, 0, 1)),
      dis = Math.max(nr, clamp(this.pop / 0.35, 0, 1));
    for (const m of [r.mat, ...this.ex.map((m) => m.material)]) {
      m.uniforms.uFlash.value.setRGB(f * 1.15, f * 0.06, f * 0.1);
      m.uniforms.uDis.value = dis;
    }
    if (this.mark) {
      r.mat.uniforms.uRim.value.setRGB(1.2, 0.05, 0.1);
      const p = this.c();
      p.y += 1.5 * this.sc + 0.15 * Math.sin(this.t * 5);
      bill(QO, p, 0.24, 1, 0.05, 0.12, 1);
      bill(QO, p.addScaledVector(t1.subVectors(CAM.position, p).normalize(), 0.05), 0.1, 1, 0.95, 0.9, 1);
    }
  }
  swatPose(r) {
    if (this.swat > 0) {
      swing(r, -1, 1, 1 - this.swat / 0.25);
      return true;
    }
  }
}
const jawPut = (j, r, a) => {
  j.position.copy(r.p[B.head]).add(t1.set(0, 0.045, 0.02).applyQuaternion(r.c[B.head]));
  j.quaternion.copy(r.c[B.head]).multiply(qa.setFromAxisAngle(V3(1, 0, 0), a));
};
// HOLLOW: starving, fast, all claws
class Hollow extends Human {
  constructor(p, gun) {
    super(p, "hollow", rnd(1.08, 1.2));
    this.gun = gun;
    this.hp = this.mx = (gun ? 58 : 72) * DIF();
    this.head("h_hollow", 1.12);
    this.rig.mat.uniforms.uRim.value.set(0.16, 0.1, 0.24);
    this.sp = rnd(7.6, 9);
    if (gun) {
      this.head("hat", 1.12);
      this.wp = this.hold("sniper");
      this.sp = 7.4;
    }
  }
  canClash() {
    return !this.gun && this.stun <= 0 && (this.str > 0 || (this.wind > 0 && this.wind < 0.16));
  }
  unwind() {
    this.wind = 0;
    this.str = 0;
    this.cd = 0.7;
  }
  tick(dt) {
    this.base(dt);
    if (this.dead) {
      this.dying(dt);
      return this.corpse(dt);
    }
    const d = V3().subVectors(P.pos, this.pos),
      l = Math.hypot(d.x, d.z) || 1;
    this.face(dt, this.wind > 0 && this.gun ? 6 : 14);
    if (this.stun <= 0 && this.pop <= 0) {
      // sidestep when you line up a shot
      if (this.dodge < 0 && this.ground && this.see && l > 5 && Math.random() < dt * 2.2 * AGG()) {
        const f = aimDir(V3()),
          q = this.c().sub(CAM.position).normalize();
        if (q.dot(f) > 0.985) {
          this.dodge = rnd(1.4, 3);
          const s = (this.side *= -1);
          this.vel.set((-d.z / l) * s * 13, 3, (d.x / l) * s * 13);
          this.dd = 0.22;
          ink(this.c(), 6, 2);
        }
      }
      if (this.dd > 0) this.dd -= dt;
      else if (this.str > 0) {
        this.str -= dt;
        if (!this.did && P.pos.distanceTo(this.pos) < 2.2 && Math.abs(d.y) < 2) {
          if (P.slash && P.slash.t < P.slash.d * 0.6 && facing(this.pos) > 0.2) clash(this);
          else {
            this.did = 1;
            hurtP(14, this.pos);
          }
        }
        if (this.str <= 0) {
          this.cd = rnd(0.45, 1);
          this.did = 0;
        }
      } else if (this.wind > 0) {
        this.wind -= dt;
        this.vel.x *= 1 - dt * 8;
        this.vel.z *= 1 - dt * 8;
        if (this.wind <= 0) {
          if (this.gun) {
            const o = this.muz(),
              v = chest()
                .addScaledVector(P.vel, (l / 34) * 0.75)
                .sub(o)
                .normalize()
                .multiplyScalar(34);
            bolt(o, v, 10, { src: this, s: 0.09 });
            AU.play("revolver", 0.5, 0.9, this.pos);
            flash(o, [1.6, 0.3, 0.4], 6, 0.07);
            if (--this.b > 0) this.wind = 0.13;
            else {
              this.cd = rnd(1, 1.8);
              this.side *= -1;
              this.dd = 0.24;
              const s = this.side;
              this.vel.set((-d.z / l) * s * 11, 2.5, (d.x / l) * s * 11);
            }
          } else {
            this.str = 0.32;
            this.did = 0;
            const k = Math.max(12, l * 3.2);
            this.vel.set((d.x / l) * k, d.y > 1.2 ? Math.min(13, 6 + d.y * 1.6) : 2.2, (d.z / l) * k);
            AU.play("slash1", 0.7, 0.8, this.pos);
          }
        }
      } else if (this.gun) {
        this.go(dt, this.sp, 8, 21);
        if (this.cd < 0 && l < 40 && this.see && busy() < slots() + 1) {
          this.wind = 0.42;
          this.b = RD.n > 4 ? 4 : 3;
        }
      } else {
        this.go(dt, this.sp);
        if (this.cd < 0 && l < 5.6 && d.y < 5 && d.y > -3 && this.see && busy() < slots()) {
          this.wind = 0.26;
          AU.play("growl", 0.3, 1.5, this.pos);
        }
      }
    }
    this.phys(dt);
    if (this.dead) return false;
    const r = this.rig;
    r.zero();
    this.move(r, dt, 16);
    const y = clamp(d.y / l, -1.2, 1.2);
    if (this.stun <= 0 && !this.pinned) {
      if (this.gun) POSE.rifle(r, y, 1, 0);
      else if (this.wind > 0) {
        r.limb(B.uaR, B.laR, [-0.7, 0.5, -0.6], [-0.3, 0.9, -0.1]);
        r.limb(B.uaL, B.laL, [0.7, 0.5, -0.6], [0.3, 0.9, -0.1]);
        r.rot(B.spine, 1, 0, 0, -14);
      } else if (this.str > 0) {
        const u = 1 - this.str / 0.32;
        swing(r, -1, 0, 0.2 + u * 0.5);
        swing(r, 1, 0, 0.2 + u * 0.5);
      } else {
        const s = Math.cos(this.ph) * 0.38;
        r.limbC(B.uaR, B.laR, [-0.5, -0.75, 0.25 + s], [-0.2, -0.35 + s * 0.5, 0.9]);
        r.limbC(B.uaL, B.laL, [0.5, -0.75, 0.25 - s], [0.2, -0.35 - s * 0.5, 0.9]);
      }
    }
    r.rot(B.head, 1, 0, 0, -18);
    this.done(dt);
    if (this.gun) {
      r.hand(B.haR, this.wp.position, 0.85);
      this.wp.quaternion.setFromUnitVectors(Z, t1.set(0, y, 1).normalize());
      this.wp.scale.setScalar(0.95);
      if (this.wind > 0) {
        const a = this.muz(),
          b = eyeOn(this);
        beam(QA, a, a.clone().lerp(b, 0.96), 0.012, 0.9, 0.02, 0.06, 0.012, 0);
      }
    }
    return false;
  }
  muz() {
    return this.pos.clone().add(V3(Math.sin(this.yaw) * 1.1, 1.45 * this.sc, Math.cos(this.yaw) * 1.1));
  }
}
// SILENCER: walks until it's close, then the stitches rip
class Silencer extends Human {
  constructor(p) {
    super(p, "silencer", 1.16);
    this.hp = this.mx = 135 * DIF();
    this.head("h_sil", 1.18);
    this.o = prop("h_sil2");
    this.o.scale.setScalar(1.18);
    this.g.add(this.o);
    this.ex.push(this.o);
    this.o.visible = false;
    this.rig.mat.uniforms.uRim.value.set(0.16, 0.1, 0.16);
    this.bl = rnd(1, 2.5);
    this.drop = 0.4;
  }
  onHit() {
    if (!this.rip && this.hp < this.mx * 0.6) {
      this.rip = 1;
      this.cd = 0;
    }
  }
  tick(dt) {
    this.base(dt);
    if (this.dead) {
      this.o.visible = false;
      this.dying(dt);
      return this.corpse(dt);
    }
    const d = V3().subVectors(P.pos, this.pos),
      l = d.length() || 1;
    this.face(dt, 9);
    let op = 0;
    if (this.stun <= 0 && this.pop <= 0) {
      this.bl -= dt;
      if (this.scr > 0) {
        op = 1;
        this.scr -= dt;
        this.vel.x *= 1 - dt * 8;
        this.vel.z *= 1 - dt * 8;
        if ((this.rt = (this.rt || 0) - dt) < 0) {
          this.rt = 0.09;
          const p = this.c();
          p.y += 0.7;
          ring(p.addScaledVector(d, 0.12), 4.5, [0.9, 0.1, 0.2], 0.35, 0);
        }
        if (!this.did && l < 10.5) {
          const f = V3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
          if (d.clone().setY(0).normalize().dot(f) > 0.45 && los(this.c(), chest())) {
            this.did = 1;
            if (P.block && facing(this.pos) > 0.2) {
              this.stun = 1.6;
              AU.play("clang", 0.9);
              style("Shut up", 60);
            } else if (hurtP(11, this.pos, { push: 9 })) {
              P.mute = 1.9;
              P.scope = 0;
              AU.muff(320);
              later(1.9, () => AU.muff(18000));
              FXV.gl = 0.6;
            }
          }
        }
        if (this.scr <= 0) {
          this.cd = rnd(1.8, 3);
          this.did = 0;
        }
      } else if (this.wind > 0) {
        op = this.wind < 0.2;
        this.wind -= dt;
        this.vel.x *= 1 - dt * 8;
        this.vel.z *= 1 - dt * 8;
        if (this.wind <= 0) {
          this.scr = 0.75;
          this.did = 0;
          AU.play("scream", 1, rnd(0.9, 1.1), this.pos);
          FXV.shake += 0.1;
        }
      } else {
        this.go(dt, 4.6);
        if (this.bl < 0 && l > 7) {
          this.bl = rnd(1.6, 3);
          this.blink(4, 8);
        }
        if (this.cd < 0 && l < 8.5 && this.see) {
          this.wind = 0.5;
          AU.play("chain", 0.4, 0.7, this.pos);
        }
      }
    }
    this.phys(dt);
    if (this.dead) return false;
    const r = this.rig;
    r.zero();
    this.move(r, dt, 4);
    if (this.stun <= 0 && !this.pinned) {
      if (op || this.wind > 0) {
        r.limb(B.uaR, B.laR, [-0.9, -0.1, 0.1], [-0.5, 0.9, 0.3]);
        r.limb(B.uaL, B.laL, [0.9, -0.1, 0.1], [0.5, 0.9, 0.3]);
        r.rot(B.spine, 1, 0, 0, this.scr > 0 ? 16 : -16);
        r.rot(B.head, 0, 0, 1, rnd(-9, 9));
      } else {
        r.limb(B.uaR, B.laR, [-0.25, -1, 0.05], [-0.05, -1, 0.2]);
        r.limb(B.uaL, B.laL, [0.25, -1, 0.05], [0.05, -1, 0.2]);
        r.rot(B.head, 0, 0, 1, 14 * Math.sin(this.t * 1.3));
      }
    }
    this.done(dt);
    const q = op || this.rip;
    this.hds[0].visible = !q;
    this.o.visible = q;
    this.o.position.copy(this.hds[0].position);
    this.o.quaternion.copy(this.hds[0].quaternion);
    const s = 1.18 * (this.scr > 0 ? 1.12 + 0.06 * Math.sin(this.t * 60) : 1);
    this.o.scale.setScalar(s);
    return false;
  }
}
// WOLF: a man with a sack on his head, until it isn't a head
class Wolf extends Human {
  constructor(p) {
    super(p, "wolf", 1.1);
    this.hp = this.mx = 118 * DIF();
    this.hs = 1.3;
    this.head("h_wolf", 1.2);
    this.jaw = this.hold("h_wolfjaw");
    this.jaw.scale.setScalar(1.2);
    this.sk = this.hold("h_sack");
    this.sk.scale.setScalar(1.15);
    this.bag = rnd(0.8, 1.6);
    this.rig.mat.uniforms.uRim.value.set(0.14, 0.1, 0.2);
    this.jw = 0.1;
    this.st = 1;
  }
  canClash() {
    return this.bite > 0;
  }
  unwind() {
    this.bite = 0;
    this.cd = 0.8;
  }
  burst() {
    if (this.bag > -1) {
      this.bag = -1;
      const p = this.c();
      p.y += 0.7;
      blood(p, 34, UP);
      AU.play("gore", 0.9, 1.2, this.pos);
      AU.play("growl", 0.9, 1, this.pos);
      this.sk.visible = false;
      this.jw = 1.1;
    }
  }
  onHit() {
    this.burst();
  }
  tick(dt) {
    this.base(dt);
    if (this.dead) {
      this.sk.visible = this.jaw.visible = false;
      this.dying(dt);
      return this.corpse(dt);
    }
    const d = V3().subVectors(P.pos, this.pos),
      l = Math.hypot(d.x, d.z) || 1;
    this.face(dt, 14);
    const man = this.bag > -1;
    if (man) {
      this.bag -= dt;
      if (this.bag <= 0 || l < 9) this.burst();
    }
    if (this.stun <= 0 && this.pop <= 0) {
      if (this.bite > 0) {
        this.bite -= dt;
        if (!this.did && this.c().distanceTo(chest()) < 1.9) {
          if (P.slash && P.slash.t < P.slash.d * 0.6 && facing(this.pos) > 0.2) clash(this);
          else {
            this.did = 1;
            if (hurtP(21, this.pos, { push: 7 })) AU.play("gore", 0.6, 1.3);
            this.vel.multiplyScalar(-0.3);
            this.vel.y = 5;
          }
        }
        if (this.bite <= 0 || (this.ground && this.bite < 0.5)) {
          this.bite = 0;
          this.cd = rnd(0.6, 1.3);
        }
      } else if (this.wind > 0) {
        this.wind -= dt;
        this.vel.x *= 1 - dt * 10;
        this.vel.z *= 1 - dt * 10;
        if (this.wind <= 0) {
          const T = clamp(l / 19, 0.26, 0.62),
            q = V3()
              .copy(d)
              .addScaledVector(P.vel, T * 0.6);
          this.vel.set(q.x / T, clamp(d.y / T + 11 * T, 3, 16), q.z / T);
          this.ground = false;
          this.bite = T + 0.25;
          this.did = 0;
          AU.play("growl", 0.8, 1.3, this.pos);
        }
      } else {
        this.go(dt, man ? 3.4 : 11.5, man ? 0 : 3, man ? 0 : this.cd > 0 ? 9 : 0);
        if (!man && this.cd < 0 && l < 13 && l > 2 && this.see && busy() < slots()) this.wind = 0.3;
      }
    }
    this.phys(dt);
    if (this.dead) return false;
    const r = this.rig;
    r.zero();
    if (man) this.move(r, dt, 6);
    else {
      this.move(r, dt, this.wind > 0 ? 30 : 26);
      if (this.stun <= 0 && !this.pinned) {
        r.rot(B.spine, 1, 0, 0, this.wind > 0 ? 22 : 14);
        const s = Math.cos(this.ph);
        if (this.bite > 0) {
          r.limb(B.uaR, B.laR, [-0.5, 0.35, 0.9], [-0.1, 0.1, 1]);
          r.limb(B.uaL, B.laL, [0.5, 0.35, 0.9], [0.1, 0.1, 1]);
        } else {
          r.limb(B.uaR, B.laR, [-0.35, -0.9, 0.6 + s * 0.5], [-0.1, -0.9, 0.5]);
          r.limb(B.uaL, B.laL, [0.35, -0.9, 0.6 - s * 0.5], [0.1, -0.9, 0.5]);
        }
        r.rot(B.head, 1, 0, 0, -46);
        r.off.y += this.ground ? -0.16 : 0;
      }
    }
    this.done(dt, 20);
    this.hds[0].visible = !man;
    this.jaw.visible = !man;
    const wj = this.bite > 0 || this.wind > 0 ? 0.95 : 0.22 + 0.14 * Math.sin(this.t * 6);
    this.jw = lerp(this.jw, wj, 1 - Math.exp(-dt * 18));
    jawPut(this.jaw, r, this.jw);
    this.sk.position.copy(r.p[B.head]);
    this.sk.quaternion.copy(r.c[B.head]).multiply(qa.setFromAxisAngle(Z, man ? Math.sin(this.t * 17) * 0.09 : 0));
    return false;
  }
}
// DEMON: big, does not flinch
class Demon extends Human {
  constructor(p) {
    super(p, "demon", 1.3);
    this.hp = this.mx = 300 * DIF();
    this.heavy = 1;
    this.r = 0.5;
    this.head("h_horns", 1.05);
    this.head("h_grin", 1);
    this.rig.mat.uniforms.uRim.value.set(0.4, 0.04, 0.06);
    this.drop = 0.8;
    this.skill = 0.3;
    this.cd = 0.8;
  }
  onHit(d) {
    if (d > 90) this.stun = Math.max(this.stun, 0.35);
  }
  slamAt() {
    AU.play("boom", 1, 0.8, this.pos);
    ring(this.pos, 4.6, [1, 0.15, 0.1], 0.4);
    spray(this.pos, 20, { v: 8, l: 0.6, s: 0.13, c: [0.12, 0.08, 0.14], g: 9 });
    FXV.shake += 0.25 * clamp(1.2 - P.pos.distanceTo(this.pos) / 20, 0, 1);
    if (P.pos.distanceTo(this.pos) < 4.6 && P.pos.y - this.pos.y < 1.1) hurtP(20, this.pos, { up: 9, heavy: 1 });
  }
  tick(dt) {
    this.base(dt);
    if (this.dead) {
      this.dying(dt);
      return this.corpse(dt);
    }
    const d = V3().subVectors(P.pos, this.pos),
      l = Math.hypot(d.x, d.z) || 1;
    this.face(dt, 8);
    if (this.stun <= 0 && this.pop <= 0) {
      if (this.jump) {
        if (this.ground && this.at > 0.15) {
          this.jump = 0;
          this.cd = rnd(0.9, 1.7);
          this.slamAt();
        } else {
          this.at += dt;
          if (this.at > 2.5) this.jump = 0;
        }
      } else if (this.chg > 0) {
        this.chg -= dt;
        this.vel.x = this.cv.x * 17;
        this.vel.z = this.cv.z * 17;
        if (!this.did && this.c().distanceTo(chest()) < 1.9) {
          this.did = 1;
          hurtP(24, this.pos, { push: 15, up: 6 });
        }
        if (this.wall && this.chg < 0.6) {
          this.chg = 0;
          this.stun = 1.1;
          AU.play("boom", 0.7, 1.3, this.pos);
          FXV.shake += 0.15;
        }
        if (this.chg <= 0) this.cd = rnd(0.8, 1.5);
      } else if (this.wind > 0) {
        this.wind -= dt;
        this.vel.x *= 1 - dt * 9;
        this.vel.z *= 1 - dt * 9;
        if (this.wind <= 0) {
          if (this.mv === 0) {
            for (let i = -2; i < 3; i++) {
              const o = this.pos.clone().add(V3(0, 2.2, 0)),
                T = clamp(l / 17, 0.4, 1.2),
                v = V3(d.x / T, d.y / T + 7 * T - 0.6, d.z / T),
                a = i * 0.16,
                c = Math.cos(a),
                s = Math.sin(a);
              bolt(o, V3(v.x * c + v.z * s, v.y, v.z * c - v.x * s), 16, { g: 14, fire: 1, s: 0.19, r: 0.32, c: [1, 0.42, 0.06], src: this });
            }
            AU.play("bolt", 0.9, 0.7, this.pos);
            this.cd = rnd(1.1, 2);
          } else if (this.mv === 1) {
            const T = clamp(l / 16, 0.45, 1);
            this.vel.set(d.x / T, clamp(d.y / T + 11 * T, 6, 18), d.z / T);
            this.ground = false;
            this.jump = 1;
            this.at = 0;
            AU.play("growl", 0.8, 0.8, this.pos);
          } else {
            this.chg = 0.85;
            this.did = 0;
            this.cv = d.clone().setY(0).normalize();
            AU.play("growl", 1, 0.7, this.pos);
          }
        }
      } else {
        this.go(dt, 6.4);
        if (this.cd < 0 && this.see && l < 26) {
          this.mv = l > 13 ? pick([0, 0, 1]) : l < 5 ? pick([1, 2]) : pick([0, 1, 2]);
          this.wind = this.mv === 2 ? 0.5 : 0.42;
        }
      }
    }
    this.phys(dt);
    if (this.dead) return false;
    const r = this.rig;
    r.zero();
    this.move(r, dt, this.chg > 0 ? 26 : 8);
    if (this.stun <= 0 && !this.pinned && !this.swatPose(r)) {
      const a = Math.cos(this.ph);
      if (this.wind > 0 && this.mv === 0) {
        r.limb(B.uaR, B.laR, [-0.6, 0.8, -0.3], [-0.2, 1, 0]);
        r.limb(B.uaL, B.laL, [0.6, 0.8, -0.3], [0.2, 1, 0]);
      } else if (this.jump) {
        r.limb(B.uaR, B.laR, [-0.3, 1, -0.1], [0.1, 1, 0.1]);
        r.limb(B.uaL, B.laL, [0.3, 1, -0.1], [-0.1, 1, 0.1]);
      } else if (this.chg > 0 || (this.mv === 2 && this.wind > 0)) {
        r.limb(B.uaR, B.laR, [-0.8, -0.2, 0.6], [0.1, 0.2, 1]);
        r.limb(B.uaL, B.laL, [0.8, -0.2, 0.6], [-0.1, 0.2, 1]);
        r.rot(B.head, 1, 0, 0, 18);
      } else {
        r.limbC(B.uaR, B.laR, [-0.8, -0.6, 0.1 + a * 0.34], [-0.3, -0.3 + a * 0.2, 0.9]);
        r.limbC(B.uaL, B.laL, [0.8, -0.6, 0.1 - a * 0.34], [0.3, -0.3 - a * 0.2, 0.9]);
      }
    }
    this.done(dt, 15);
    return false;
  }
}
// flying bloodshot eyes
function eyeMesh(tex, r, nt) {
  const g = new T3.Group(),
    s = new T3.SphereGeometry(r, 18, 12),
    c = new Float32Array(s.attributes.position.count * 4).fill(1);
  for (let i = 3; i < c.length; i += 4) c[i] = 0.45;
  s.setAttribute("acol", new T3.BufferAttribute(c, 4));
  s.rotateY(-Math.PI / 2);
  const m = new T3.Mesh(s, ps2(tex));
  g.add(m);
  g.eye = m;
  g.tn = [];
  for (let i = 0; i < nt; i++) g.tn.push({ a: (i / nt) * 6.283, l: r * rnd(1.6, 2.8), o: rnd(6) });
  return g;
}
function tendrils(g, pos, yaw, pit, r, t, c) {
  const q = new T3.Quaternion().setFromEuler(new T3.Euler(-pit, yaw, 0, "YXZ"));
  for (const n of g.tn) {
    let p0 = null;
    for (let k = 0; k < 7; k++) {
      const f = k / 6,
        w = r * (0.75 + 0.5 * f) + Math.sin(t * 3 + n.o + f * 4) * r * 0.28 * f,
        p = V3(Math.cos(n.a + Math.sin(t + n.o) * 0.25 * f) * w, Math.sin(n.a + Math.cos(t * 0.8 + n.o) * 0.25 * f) * w, -r * 0.35 - n.l * f)
          .applyQuaternion(q)
          .add(pos);
      if (p0) beam(QO, p0, p, r * 0.1 * (1 - (f - 0.166) * 0.85), c[0] * (1 - f * 0.4), c[1], c[2], r * 0.1 * (1 - f * 0.85), 0.3);
      p0 = p;
    }
  }
}
let eyeTex, bossTex;
class Eye extends Foe {
  constructor(p) {
    super(p);
    this.big = 1;
    this.small = 1;
    this.r = 0.62;
    this.h = 0.9;
    this.hp = this.mx = 52 * DIF();
    this.g = eyeMesh(eyeTex, 0.56, 8);
    SC.add(this.g);
    this.off = rnd(6.28);
    this.drop = 0.35;
    this.pit = 0;
    this.nostep = 1;
  }
  onHit() {
    this.vel.addScaledVector(t1.subVectors(this.pos, P.pos).normalize(), 4);
  }
  tick(dt) {
    this.base(dt);
    if (this.dead) {
      this.dt += dt;
      this.vel.y -= 16 * dt;
      this.pos.addScaledVector(this.vel, dt);
      this.g.position.copy(this.pos);
      this.g.rotation.x += dt * 9;
      this.g.eye.material.uniforms.uDis.value = clamp(this.dt / 0.5, 0, 1);
      return this.dt > 0.55;
    }
    if (!this.pup) this.off += dt * 0.9 * this.side;
    const e = V3().subVectors(P.pos, this.pos);
    e.y += 1.1;
    const L = e.length();
    if (this.pup);
    else if (this.ram > 0) {
      this.ram -= dt;
      if (L < 1.5 && !this.did) {
        this.did = 1;
        hurtP(12, this.pos);
        this.ram = 0;
      }
      if (this.wall || this.ram <= 0) {
        this.ram = 0;
        this.cd = rnd(0.8, 1.6);
      }
    } else {
      const w = V3(P.pos.x + Math.sin(this.off) * 8, P.pos.y + 2.8 + Math.sin(this.t * 1.7), P.pos.z + Math.cos(this.off) * 8).sub(this.pos),
        l = w.length();
      w.multiplyScalar(Math.min(1, 10 / l));
      this.vel.lerp(w, 1 - Math.exp(-dt * 2.6));
      if (this.wall) this.vel.y += 14 * dt;
    }
    if (this.pup) {
      this.phys(dt);
      this.see = 1;
    } else {
      const r = this.r;
      this.r = 0.45;
      this.pos.y -= 0.45;
      moveBody(this, dt);
      this.r = r;
      this.pos.y += 0.45;
      this.see = los(this.pos, chest());
    }
    if (!this.see) {
      this.bt += dt;
      if (this.bt > 2.5) {
        this.bt = 0;
        this.pos.set(P.pos.x + rnd(-7, 7), P.pos.y + rnd(5, 8), P.pos.z + rnd(-7, 7));
        ink(this.pos, 14);
      }
    } else this.bt = 0;
    if (this.pup) this.face(dt);
    else {
      this.yaw = Math.atan2(e.x, e.z);
      this.pit = Math.atan2(e.y, Math.hypot(e.x, e.z));
    }
    this.g.position.copy(this.pos);
    this.g.rotation.set(-this.pit, this.yaw, 0, "YXZ");
    if (this.pup);
    else if (this.wind > 0) {
      this.wind -= dt;
      if (this.wind <= 0) {
        if (this.mv) {
          this.ram = 0.7;
          this.did = 0;
          this.vel.copy(e).normalize().multiplyScalar(20);
        } else {
          bolt(
            this.pos.clone().addScaledVector(e.clone().normalize(), 0.7),
            e
              .clone()
              .addScaledVector(P.vel, (L / 25) * 0.7)
              .normalize()
              .multiplyScalar(25),
            8,
            { src: this, s: 0.09 },
          );
          AU.play("bolt", 0.5, 1.3, this.pos);
          if (--this.n > 0) this.wind = 0.11;
          else this.cd = rnd(1.1, 2);
        }
      }
    } else if (this.cd < 0 && L < 30 && this.see && !(this.ram > 0)) {
      this.mv = L < 13 && Math.random() < 0.4;
      this.wind = 0.4;
      this.n = 3;
    }
    const u = this.g.eye.material.uniforms,
      f = this.fl * 0.8,
      k = this.wind > 0 ? 0.35 + 0.35 * Math.sin(this.t * 40) : 0;
    u.uFlash.value.setRGB(f * 1.1 + k, f * 0.08, f * 0.12);
    u.uGlow.value = 0.25;
    u.uDis.value = clamp(this.pop / 0.35, 0, 1);
    tendrils(this.g, this.pos, this.yaw, this.pit, 0.56, this.t, [0.6, 0.02, 0.06]);
    return false;
  }
}
// rival girls: same guns, same moves, same blades
class Rival extends Human {
  constructor(p, cfg) {
    if (cfg.o === undefined) {
      const L = nLook(cfg.k),
        o = [1, 2, 0].filter((o) => o < L && A[skinId({ k: cfg.k, o })]);
      cfg = { ...cfg, o: pick(o.length ? o : [0]) };
      if (L > 2) loadBody(skinId({ k: cfg.k, o: pick([1, 2]) })).catch(() => {});
    }
    super(p, skinOf(cfg));
    this.cfg = cfg;
    this.rival = 1;
    this.gkk = pick(cfg.guns.filter((g) => !GUNS[g].proj) || cfg.guns) || "revolver";
    arm(this.rig, this.gkk, cfg);
    this.rig.setTails(tlOf(cfg));
    this.rearm();
    this.gn = GUNS[this.gkk];
    this.hp = this.mx = 640 * DIF();
    this.dash = 0;
    this.dcd = 0.6;
    this.sl = null;
    this.mag = this.gn.pel || this.gn.rof > 0.4 ? 1 : this.gn.rof < 0.1 ? 9 : 4;
    this.shots = 0;
    this.boss = cfg.n;
    this.drop = 1;
    this.gd = 0;
    this.duel = 1;
    this.skill = [0.45, 0.72, 0.9][opt.diff];
    this.rig.mat.uniforms.uRim.value.set(0.6, 0.02, 0.08);
    this.dj = 1;
  }
  rearm() {
    const r = this.rig;
    this.ex = [...r.gun, r.sw, r.sw2, r.tm].filter(Boolean);
  }
  onForge() {
    arm(this.rig, this.gkk, this.cfg, false);
    this.rearm();
  }
  guard(o) {
    return this.gd > 0 && !o.ex && !o.fin && !o.duel;
  }
  canClash() {
    if (this.stun > 0 || this.pop > 0) return false;
    if (this.sl && this.sl.t > -0.1 && this.sl.t < this.sl.d * 0.6) return true;
    if (G.time > (this.gt || 0)) {
      this.gt = G.time + 0.45;
      if (Math.random() < this.skill * 0.62) {
        this.sl = { n: 1, t: 0, d: 0.34 };
        return true;
      }
    }
    return false;
  }
  unwind() {
    this.sl = null;
    this.cd = 0.25;
    this.combo = 0;
  }
  onHit(d, dir, o) {
    if (o.mel) {
      this.combo = G.time - (this.ct || 0) < 1 ? (this.combo || 0) + 1 : 1;
      this.ct = G.time;
      if (this.combo >= 3) {
        this.combo = 0;
        this.esc = 1;
      }
    }
    if (d > 60 && Math.random() < 0.4) this.gd = 0.6;
    if (this.stun <= 0 && this.dcd > 0) this.dcd -= 0.25;
  }
  tick(dt) {
    this.base(dt);
    const r = this.rig;
    if (this.dead) {
      this.dying(dt);
      return this.corpse(dt);
    }
    if (DU && DU.e === this) {
      r.zero();
      r.tag = "duel";
      POSE.air(r, -2);
      r.rot(B.root, 1, 0, 0, 14);
      meleePose(r, this.cfg?.fist ? 5 : (DU.i + 1) % 2, clamp((DU.sw / 0.42) * 0.7 + 0.05, 0.05, 1), 0, this.cfg?.two, DU.i % 2);
      this.gnd = false;
      this.done(dt, 34);
      placeWeapons(r, 0, 1, true, false);
      trail(r, DU.sw < 0.4, [1, 0.1, 0.2]);
      return false;
    }
    const d = V3().subVectors(P.pos, this.pos),
      l = Math.hypot(d.x, d.z) || 1;
    this.face(dt, 16);
    this.dcd -= dt * AGG();
    this.gd -= dt;
    if (this.esc && this.stun < 0.3) {
      this.esc = 0;
      this.stun = 0;
      this.dash = 0.2;
      this.cd = 0.3;
      this.dd = V3((-d.x / l) * 0.7 + (d.z / l) * this.side * 0.7, 0, (-d.z / l) * 0.7 - (d.x / l) * this.side * 0.7);
      AU.play("dash", 0.6, 1, this.pos);
      ink(this.c(), 8, 3);
    }
    const y = clamp(d.y / l, -1.3, 1.3);
    r.recR *= Math.exp(-dt * 12);
    r.recL *= Math.exp(-dt * 12);
    if (this.ground) this.dj = 1;
    if (this.bkT > 0 && this.ground) {
      this.vel.x *= 1 - dt * 6;
      this.vel.z *= 1 - dt * 6;
    } else if (this.stun <= 0 && this.pop <= 0) {
      if (this.dash > 0) {
        this.dash -= dt;
        this.vel.x = this.dd.x * 18;
        this.vel.z = this.dd.z * 18;
      } else if (this.sl) {
        this.sl.t += dt;
        if (this.sl.t < 0) {
        } else {
          this.vel.x *= 1 - dt * 3;
          this.vel.z *= 1 - dt * 3;
          if (!this.ground && this.vel.y < 0) this.vel.y *= 1 - dt * 7;
        }
        if (this.sl.t > this.sl.d * 0.25 && this.sl.t < this.sl.d * 0.6 && !this.sl.hit && this.c().distanceTo(chest()) < 2.9) {
          this.sl.hit = 1;
          if (P.slash && P.slash.t < P.slash.d * 0.65 && facing(this.pos) > 0.1) clash(this);
          else hurtP(15, this.pos, { up: this.sl.n === 2 ? 7 : 0 });
        }
        if (this.sl && this.sl.t >= this.sl.d) this.sl = this.sl.n < 2 && l < 4 ? (this.lunge(d, l), { n: this.sl.n + 1, t: -0.05, d: 0.34 }) : null;
      } else {
        this.go(dt, 8.8, this.gn.pel || this.cfg.fist ? 2 : 6, this.gn.pel || this.cfg.fist ? 7 : 14);
        if (Math.random() < dt * 0.6) this.side *= -1;
        if (P.pos.y > this.pos.y + 2.5 && this.see && l < 10 && (this.ground || this.dj > 0) && Math.random() < dt * 5) {
          if (!this.ground) this.dj--;
          this.vel.y = 11;
          AU.play("jump", 0.4, 1.1, this.pos);
        }
        if (this.dcd < 0) {
          this.dcd = rnd(0.45, 1.3);
          const m = Math.random();
          if (m < 0.65) {
            this.dash = 0.2;
            const s = Math.random() < 0.5 ? 1 : -1;
            this.dd = l > 10 || Math.random() < 0.45 ? V3(d.x / l, 0, d.z / l) : V3((-d.z / l) * s, 0, (d.x / l) * s);
            AU.play("dash", 0.5, 1, this.pos);
            ink(this.c(), 5, 2);
          } else if (m < 0.88 && this.ground) this.vel.y = 10;
          else this.gd = 0.6;
        }
        if (l < 4.4 && Math.abs(d.y) < 2.6 && this.cd < 0.5) {
          this.sl = { n: 0, t: -0.17, d: 0.34 };
          this.cd = 0.6;
          this.lunge(d, l);
          AU.play(bladeSnd(this.cfg && this.cfg.blade, "slash1"), 0.6, 1, this.pos);
        } else if (this.cd < 0 && this.gd <= 0 && this.see) {
          const c = this.gn,
            o = this.pos.clone().add(V3(Math.sin(this.yaw) * 0.9, 1.58, Math.cos(this.yaw) * 0.9)),
            sp = c.rof > 0.4 && !c.pel ? 58 : 42,
            v = chest()
              .addScaledVector(P.vel, (l / sp) * 0.7)
              .sub(o)
              .normalize();
          for (let i = 0; i < (c.pel ? 7 : 1); i++)
            bolt(
              o,
              v
                .clone()
                .add(V3(rnd(-1, 1), rnd(-0.6, 0.6), rnd(-1, 1)).multiplyScalar(c.pel ? 0.09 : 0.02))
                .multiplyScalar(sp),
              c.pel ? 5 : c.rof > 0.4 ? 22 : c.rof < 0.1 ? 5 : 9,
              { src: this, c: [1, 0.2, 0.25], s: c.rof > 0.4 && !c.pel ? 0.15 : 0.07 },
            );
          AU.play(gunSnd(this.rig.gk), 0.55, 1, this.pos);
          flash(o, [1.8, 0.8, 0.6], 8, 0.07);
          this.shots++ & 1 && c.pose === "dual" ? (r.recL = 0.25) : (r.recR = 0.25);
          if (this.shots % this.mag === 0) this.cd = rnd(0.6, 1.2);
          else this.cd = c.rof < 0.1 ? 0.09 : 0.2;
        }
      }
    }
    this.phys(dt);
    if (this.dead) return false;
    r.zero();
    r.place(this.pos.x, this.pos.z, this.yaw, this.sc);
    if (this.dash > 0) {
      r.tag = "dash";
      this.gt_ = 0;
      const c = Math.cos(this.yaw),
        s = Math.sin(this.yaw);
      POSE.dash(r, this.dd.x * c - this.dd.z * s, this.dd.x * s + this.dd.z * c);
      this.gnd = false;
    } else this.move(r, dt);
    const bk = this.gd > 0 || this.swat > 0;
    if (this.stun <= 0 && !this.pinned) {
      r.tagA = this.sl ? "cut" + this.sl.n : bk ? "block" : "aim";
      if (this.sl) r.fa = 0;
      if (this.sl) meleePose(r, this.cfg?.fist ? 5 : this.sl.n, clamp(this.sl.t / this.sl.d, 0.08, 1), 0, this.cfg.two, this.sl.n % 2);
      else if (bk) POSE.block(r);
      else POSE[this.gn.pose](r, y, 1, r.recR, r.recL);
    }
    this.done(dt, 22);
    placeWeapons(r, y, 1, !!this.sl || this.bkT > 0, bk);
    trail(r, !!this.sl && this.sl.t > 0, [1, 0.1, 0.2]);
    return false;
  }
  lunge(d, l) {
    const k = Math.min(15, l * 5);
    this.vel.x = (d.x / l) * k;
    this.vel.z = (d.z / l) * k;
    if (Math.abs(d.y) > 0.8) this.vel.y = clamp(d.y * 4.5, -8, 11);
  }
}
// ---------------------------------------------------------------- bosses
class BloodEye extends Foe {
  constructor() {
    super(V3(0, 24, 10));
    this.big = 1;
    this.r = 2.9;
    this.hp = this.mx = 3600 * DIF();
    this.g = eyeMesh(bossTex, 2.9, 22);
    SC.add(this.g);
    this.boss = "The Blood Eye";
    this.cd = 2;
    this.pit = 0;
    this.beamT = 0;
    this.mode = 0;
    this.drop = 0;
    this.tt = 0;
    AU.play("roar", 1, 0.7);
  }
  S() {
    return [[0, this.r, 0]];
  }
  die(dir, o) {
    super.die(dir, o);
    FXV.slow = 0.2;
    FXV.slowT = 1.6;
    for (let i = 0; i < 7; i++)
      later(i * 0.12, () => {
        const p = this.pos.clone().add(V3(rnd(-2, 2), rnd(-2, 2), rnd(-2, 2)));
        AU.play("boom", 1, rnd(0.6, 0.9), p);
        blood(p, 44);
        flash(p, [3, 0.4, 0.3], 26, 0.4);
        FXV.shake += 0.3;
      });
  }
  tick(dt) {
    this.base(dt);
    const u = this.g.eye.material.uniforms;
    if (this.dead) {
      this.dt += dt;
      this.pos.y -= dt * 2.2;
      this.g.position.copy(this.pos);
      this.g.scale.setScalar(1 + Math.sin(this.dt * 40) * 0.05);
      u.uDis.value = clamp((this.dt - 0.6) / 0.8, 0, 1);
      tendrils(this.g, this.pos, this.yaw, this.pit, 2.9 * (1 - clamp(this.dt / 1.5, 0, 1)), this.t * 3, [0.6, 0, 0.04]);
      return this.dt > 1.6;
    }
    const low = this.hp < this.mx * 0.45,
      w = V3(Math.sin(this.t * 0.4) * 9, 6.4 + Math.sin(this.t * 0.9) * 2, Math.cos(this.t * 0.33) * 10);
    this.pup ? this.phys(dt) : this.pos.lerp(w, 1 - Math.exp(-dt * 1.2));
    const e = V3().subVectors(P.pos, this.pos);
    e.y += 1;
    const k = 1 - Math.exp(-dt * (this.beamT > 0 ? 1.9 : 7));
    let q = Math.atan2(e.x, e.z) - this.yaw;
    q = Math.atan2(Math.sin(q), Math.cos(q));
    if (this.pup) this.face(dt);
    else {
      this.yaw += q * k;
      this.pit += (Math.atan2(e.y, Math.hypot(e.x, e.z)) - this.pit) * k;
    }
    this.g.position.copy(this.pos);
    this.g.rotation.set(-this.pit, this.yaw, 0, "YXZ");
    const f = V3(Math.sin(this.yaw) * Math.cos(this.pit), Math.sin(this.pit), Math.cos(this.yaw) * Math.cos(this.pit)),
      mz = this.pos.clone().addScaledVector(f, 2.9);
    let gl = 0;
    // camp its face and a tendril swats you out of the sky
    if (!this.pup && e.length() < 5.4 && P.alive) {
      this.tt += dt;
      if (this.tt > 1.1) {
        this.tt = 0;
        const v = e.clone().setY(0).normalize();
        AU.play("slash3", 1, 0.6, this.pos);
        beam(QO, this.pos, chest(), 0.3, 0.6, 0.02, 0.06, 0.1, 0.3);
        if (hurtP(14, this.pos, { heavy: 1, push: 0 })) {
          P.vel.set(v.x * 17, -6, v.z * 17);
          P.hang = 0;
          P.stunT = 0.25;
        }
      }
    } else this.tt = Math.max(0, this.tt - dt);
    if (this.pup && !(this.beamT > 0)) {
      if (this.wind > 0) gl = 0.3 + 0.3 * Math.sin(this.t * 50);
    } else if (this.wind > 0) {
      this.wind -= dt;
      gl = 0.3 + 0.3 * Math.sin(this.t * 50);
      if (this.wind <= 0) {
        if (this.mode === 0) {
          const n = low ? 30 : 22;
          for (let j = 0; j < (low ? 2 : 1); j++)
            later(j * 0.35, () => {
              for (let i = 0; i < n; i++) {
                const a = ((i + j * 0.5) / n) * 6.283;
                bolt(this.pos, V3(Math.cos(a) * 13, -6.4 + j * 2, Math.sin(a) * 13), 11, { src: this, s: 0.17, r: 0.28, l: 4 });
              }
              AU.play("boom", 0.8, 1.2, this.pos);
            });
          this.cd = low ? 0.6 : 1.1;
        } else if (this.mode === 1) {
          this.n = low ? 18 : 12;
          this.vt = 0;
        } else {
          this.beamT = 2.4;
          AU.play("roar", 0.8, 1.2, this.pos);
        }
      }
    } else if (this.n > 0) {
      this.vt -= dt;
      if (this.vt < 0) {
        this.vt = 0.085;
        this.n--;
        bolt(
          mz,
          e
            .clone()
            .addScaledVector(P.vel, 0.4)
            .normalize()
            .add(V3(rnd(-0.05, 0.05), rnd(-0.03, 0.03), rnd(-0.05, 0.05)))
            .multiplyScalar(30),
          9,
          { src: this, s: 0.15 },
        );
        AU.play("bolt", 0.5, 1, this.pos);
        if (!this.n) this.cd = 0.8;
      }
    } else if (this.beamT > 0) {
      this.beamT -= dt;
      const h = ray(mz, f, 90),
        end = mz.clone().addScaledVector(f, h.t),
        wd = 0.34 + 0.08 * Math.sin(this.t * 60);
      beam(QO, mz, end, wd * 0.45, 1, 0.9, 0.85, wd * 0.45, 1);
      beam(QA, mz, end, wd, 1, 0.05, 0.08, wd, 0);
      beam(QA, mz, end, wd * 2, 0.4, 0, 0.03, wd * 2, 0);
      flash(end, [2.4, 0.3, 0.2], 10, 0.05);
      sparks(end, 2, UP, [1, 0.3, 0.2]);
      FXV.shake = Math.max(FXV.shake, 0.05);
      const p = chest(),
        t = clamp(t1.subVectors(p, mz).dot(f), 0, h.t);
      this.tk = (this.tk || 0) - dt;
      if (p.distanceTo(t1.copy(mz).addScaledVector(f, t)) < 0.85 && this.tk < 0) {
        this.tk = 0.16;
        hurtP(9, null);
      }
      gl = 0.4;
      if (this.beamT <= 0) this.cd = 1;
    } else if (this.cd < 0) {
      this.mode = (this.mode + 1) % 3;
      this.wind = this.mode === 2 ? 1 : 0.6;
      AU.play("charge", 0.6, this.mode === 2 ? 0.9 : 1.4, this.pos);
      if (this.mode === 0 && EN.length < (low ? 7 : 5)) {
        spawn("eye");
        spawn(low ? "wolf" : "hollow");
      }
    }
    const fl = this.fl * 0.45;
    u.uFlash.value.setRGB(fl + gl, fl * 0.5, fl * 0.5);
    u.uGlow.value = 0.3;
    u.uShine.value = 1.4;
    u.uDis.value = clamp(this.pop / 0.35, 0, 1);
    tendrils(this.g, this.pos, this.yaw, this.pit, 2.9, this.t, [0.62, 0.01, 0.05]);
    flash(this.pos, [1.1, 0.1, 0.1], 24, 0.03);
    return false;
  }
}
// THE RIDER: smoke while it runs, solid only when the eyes light up
class Rider extends Foe {
  constructor(p) {
    super(p);
    this.r = 1.0;
    this.h = 2.2;
    this.sc = 1.45;
    this.hp = this.mx = 1900 * DIF();
    this.boss = "The Pale Rider";
    this.heavy = 1;
    this.g = new T3.Group();
    SC.add(this.g);
    this.bd = prop("horse");
    this.g.add(this.bd);
    this.lg = [];
    for (const [x, z] of [
      [0.2, 0.5],
      [-0.2, 0.5],
      [0.2, -0.6],
      [-0.2, -0.6],
    ]) {
      const a = prop("hleg"),
        b = prop("hshin");
      b.position.y = -0.6;
      a.position.set(x, 1.28, z);
      a.add(b);
      this.g.add(a);
      this.lg.push([a, b]);
    }
    this.rd = new Rig("hollow");
    this.rd.root.position.set(0, 0.62, -0.05);
    this.g.add(this.rd.root);
    this.hd = prop("h_reaper");
    this.rd.root.add(this.hd);
    this.sy = prop("scythe");
    this.rd.root.add(this.sy);
    this.ms = [this.bd, ...this.lg.flat(), this.hd, this.sy].map((m) => m.material).concat(this.rd.mat);
    this.mode = "run";
    this.mt = 2;
    this.drop = 0;
    this.sm = 1;
    this.dir = V3(0, 0, 1);
    AU.play("neigh", 1, 0.8);
    this.skill = 0.4;
  }
  S() {
    return [
      [2.3, 0.55, 1],
      [1.35, 0.95, 0],
    ];
  }
  c() {
    return V3(this.pos.x, this.pos.y + 1.5, this.pos.z);
  }
  guard(o) {
    return this.sm > 0.5 && !o.fin;
  }
  remove() {
    SC.remove(this.g);
  }
  tick(dt) {
    this.base(dt);
    const d = V3().subVectors(P.pos, this.pos),
      l = Math.hypot(d.x, d.z) || 1;
    if (this.dead) {
      this.dt += dt;
      for (const m of this.ms) m.uniforms.uDis.value = clamp(this.dt / 1, 0, 1);
      if (Math.random() < 0.5) blood(this.c(), 6);
      this.g.rotation.z += dt * 1.2;
      return this.dt > 1.1;
    }
    this.mt -= dt;
    const low = this.hp < this.mx * 0.5;
    if (this.pup) this.face(dt);
    else if (this.mode === "run") {
      this.sm = 1;
      const sp = low ? 23 : 20,
        a = Math.atan2(d.x, d.z);
      let q = a - this.yaw;
      q = Math.atan2(Math.sin(q), Math.cos(q));
      this.yaw += clamp(q, -1, 1) * dt * (l > 9 ? 2.6 : 0.5);
      const N = NV.L[(this.node = navAt(this.pos, 1))];
      let wx = Math.sin(this.yaw),
        wz = Math.cos(this.yaw);
      if (!los(this.c(), chest()) && N && NV.nxt[this.node] >= 0) {
        const T = NV.L[NV.nxt[this.node]],
          y2 = Math.atan2(T.x - this.pos.x, T.z - this.pos.z);
        let k = y2 - this.yaw;
        k = Math.atan2(Math.sin(k), Math.cos(k));
        this.yaw += k * (1 - Math.exp(-dt * 6));
        if (T.y > this.pos.y + 0.7) this.vel.y = Math.max(this.vel.y, 10);
      }
      this.vel.x = wx * sp;
      this.vel.z = wz * sp;
      if (this.wall) {
        if (this.ground) this.vel.y = 11;
        this.yaw += dt * 4 * this.side;
        this.hb = (this.hb || 0) + dt;
        if (this.hb > 1) {
          this.hb = 0;
          this.blink(9, 18);
        }
      }
      if (l < 2.2 && Math.abs(d.y) < 2.4 && (this.hc = (this.hc || 0) - dt) < 0) {
        this.hc = 0.8;
        hurtP(24, this.pos, { push: 12, up: 8, heavy: 1 });
      } else this.hc = (this.hc || 0) - dt;
      if ((this.ht = (this.ht || 0) - dt) < 0) {
        this.ht = 0.16;
        AU.play("step", 0.9, 0.55, this.pos);
      }
      ink(this.pos.clone().add(V3(rnd(-0.4, 0.4), rnd(0.4, 1.6), rnd(-0.4, 0.4))), 2, 1.5);
      if (this.mt <= 0 && l < 17) {
        this.mode = "stop";
        this.mt = low ? 2.3 : 3;
        AU.play("neigh", 1, 1, this.pos);
      }
    } else if (this.mode === "stop") {
      this.sm = Math.max(0, this.sm - dt * 3);
      this.face(dt, 6);
      this.vel.x *= 1 - dt * 7;
      this.vel.z *= 1 - dt * 7;
      if (this.cd < 0) {
        this.cd = low ? 0.42 : 0.62;
        this.sw = 0.3;
        const n = low ? 5 : 3,
          o = this.c();
        o.y += 0.9;
        for (let i = 0; i < n; i++) {
          const a = (i - (n - 1) / 2) * 0.17,
            v = chest()
              .addScaledVector(P.vel, (l / 26) * 0.6)
              .sub(o)
              .normalize()
              .multiplyScalar(26),
            c = Math.cos(a),
            s = Math.sin(a);
          bolt(o, V3(v.x * c + v.z * s, v.y, v.z * c - v.x * s), 13, { src: this, mk: "skullshot", ms: 1.7, r: 0.35, s: 0.12, home: 9 });
        }
        AU.play("slash3", 0.8, 0.8, this.pos);
      }
      if (this.mt <= 0) {
        this.mode = "run";
        this.mt = rnd(2.2, 3.6);
        if (low && EN.length < 5) spawn("wolf");
      }
    }
    this.phys(dt);
    this.g.position.copy(this.pos);
    this.g.rotation.set(0, this.yaw, 0);
    const run = this.mode === "run";
    this.ph += dt * (run ? 17 : 2);
    const reb = run ? 0 : clamp(Math.sin((3 - this.mt) * 3), 0, 1) * 0.55 * (this.mt > 1.6 ? 1 : 0);
    this.g.rotation.x = -reb;
    this.lg.forEach(([a, b], i) => {
      const q = this.ph + [0, 0.6, 3.1, 3.7][i];
      a.rotation.x = -(run ? Math.sin(q) * 0.95 : (i < 2 ? reb * 1.8 : 0) + Math.sin(q) * 0.06);
      b.rotation.x = run ? Math.max(0, Math.cos(q)) * 1.5 : i < 2 ? reb * 2 : 0;
    });
    this.bd.position.y = run ? Math.sin(this.ph * 2) * 0.1 : 0;
    const r = this.rd;
    r.zero();
    r.limb(B.ulL, B.llL, [0.75, -0.5, 0.6], [0.15, -1, -0.1]);
    r.limb(B.ulR, B.llR, [-0.75, -0.5, 0.6], [-0.15, -1, -0.1]);
    r.rot(B.spine, 1, 0, 0, run ? 22 : 0);
    this.sw = Math.max(0, (this.sw || 0) - dt);
    if (this.sw > 0) swing(r, -1, 0, 1 - this.sw / 0.3);
    else r.limb(B.uaR, B.laR, [-0.7, run ? 0.5 : 0.8, 0.2], [-0.3, 0.9, 0.3]);
    r.limb(B.uaL, B.laL, [0.2, -0.7, 0.8], [0, -0.3, 1]);
    r.solve(dt, 16, false);
    r.drop = 0;
    this.hd.position.copy(r.p[B.head]);
    this.hd.quaternion.copy(r.c[B.head]);
    r.hand(B.haR, this.sy.position, 0.85);
    this.sy.quaternion.copy(r.c[B.laR]);
    this.sy.rotateX(1.5);
    r.root.position.y = 0.55 + this.bd.position.y;
    const f = this.fl * 0.7 * (1 - this.sm);
    for (const m of this.ms) {
      m.uniforms.uDis.value = Math.max(this.sm * 0.46, clamp(this.pop / 0.35, 0, 1));
      m.uniforms.uFlash.value.setRGB(f, f * 0.6, f * 0.6);
      m.uniforms.uRim.value.setRGB(this.sm * 0.12 + (1 - this.sm) * 0.7, this.sm * 0.16, this.sm * 0.34 + 0.05);
    }
    if (this.sm < 0.5) flash(this.c(), [1.3, 0.1, 0.12], 9, 0.03);
    return false;
  }
}
// THE VEILED ANGEL
class Angel extends Human {
  constructor(p) {
    super(p, "angel", 1.62);
    this.hp = this.mx = 2500 * DIF();
    this.boss = "The Veiled Angel";
    this.r = 0.7;
    this.heavy = 1;
    this.duel = 1;
    this.skill = [0.4, 0.65, 0.85][opt.diff];
    this.head("h_veil", 1.05);
    this.sk = this.hold("h_angel");
    this.sk.scale.setScalar(1.15);
    this.sk.visible = false;
    this.wg = [1, -1].map((s) => {
      const w = this.hold("wing_s");
      w.scale.set(s, 1, 1);
      w.s = s;
      return w;
    });
    this.wp = this.hold("cross");
    this.wp.scale.setScalar(1.25);
    this.drop = 0;
    this.nostep = 1;
    this.md = 0;
    this.rig.mat.uniforms.uRim.value.set(0.2, 0.2, 0.34);
    AU.play("bell", 1, 0.7);
  }
  canClash() {
    return this.dv > 0;
  }
  unwind() {
    this.dv = 0;
    this.cd = 0.6;
  }
  onHit() {
    if (!this.torn && this.hp < this.mx * 0.5) {
      this.torn = 1;
      this.hds[0].visible = false;
      this.sk.visible = true;
      AU.play("scream", 1, 0.7);
      AU.play("gore", 1);
      blood(this.c(), 50, UP);
      FXV.comic = 0.2;
      FXV.shake += 0.4;
      this.cd = 0.4;
      this.stun = 0.8;
    }
  }
  tick(dt) {
    this.base(dt);
    if (this.dead) {
      this.sk.visible = false;
      this.dying(dt);
      return this.corpse(dt);
    }
    const r = this.rig;
    if (DU && DU.e === this) {
      r.zero();
      r.tag = "duel";
      POSE.air(r, -2);
      meleePose(r, DU.i % 2, clamp((DU.sw / 0.42) * 0.7, 0.05, 1), 0, 0, 0);
      this.gnd = false;
      this.fin(dt, 0.3, true);
      return false;
    }
    const d = V3().subVectors(P.pos, this.pos),
      l = Math.hypot(d.x, d.z) || 1,
      T = this.torn;
    this.face(dt, 10);
    let flap = 0.35;
    if (this.stun > 0) {
      this.phys(dt);
    } else if (this.pop <= 0) {
      this.off = (this.off || 0) + dt * 0.55 * this.side;
      if (this.dv > 0) {
        this.dv -= dt;
        flap = 0;
        if (!this.did && this.c().distanceTo(chest()) < 2.6) {
          if (P.slash && P.slash.t < P.slash.d * 0.65 && facing(this.pos) > 0.1) clash(this);
          else {
            this.did = 1;
            hurtP(23, this.pos, { push: 10, up: 6 });
          }
        }
        if (this.ground && this.dv < 0.7) {
          this.dv = 0;
          ring(this.pos, 4, [0.8, 0.8, 1]);
          AU.play("boom", 0.7, 1.2, this.pos);
        }
        if (this.dv <= 0) this.cd = rnd(0.5, 1.1);
      } else if (this.wind > 0) {
        this.wind -= dt;
        this.vel.multiplyScalar(1 - dt * 5);
        flap = 1;
        if (this.wind <= 0) {
          if (this.md === 0) {
            this.dv = 0.95;
            this.did = 0;
            const q = chest().addScaledVector(P.vel, 0.25).sub(this.c()).normalize();
            this.vel.copy(q.multiplyScalar(T ? 31 : 26));
            AU.play("slash3", 1, 0.6, this.pos);
          } else if (this.md === 1) {
            const o = this.c(),
              n = T ? 15 : 10;
            for (let j = 0; j < (T ? 3 : 2); j++)
              later(j * 0.22, () => {
                if (this.dead) return;
                const q = chest().sub(o).normalize();
                for (let i = 0; i < n; i++) {
                  const a = (i - (n - 1) / 2) * 0.11,
                    c = Math.cos(a),
                    s = Math.sin(a);
                  bolt(o, V3(q.x * c + q.z * s, q.y + (j - 1) * 0.05, q.z * c - q.x * s).multiplyScalar(28), 9, { src: this, c: [0.85, 0.9, 1], s: 0.1 });
                }
                AU.play("flap", 1, 1.3, this.pos);
              });
            this.cd = rnd(1.1, 1.8);
          } else {
            AU.play("bell", 0.8, 1.2, this.pos);
            for (let i = 0; i < (T ? 9 : 6); i++) {
              const a = rnd(6.28),
                q =
                  i < 3
                    ? V3(P.pos.x + P.vel.x * 0.4 * i, 0, P.pos.z + P.vel.z * 0.4 * i)
                    : V3(P.pos.x + Math.cos(a) * rnd(2, 8), 0, P.pos.z + Math.sin(a) * rnd(2, 8));
              q.y = P.pos.y + 1;
              const y = floorY(q);
              q.y = y;
              ring(q, 1.5, [1, 0.1, 0.2], 0.75);
              later(0.7 + i * 0.05, () => {
                const b = bolt(V3(q.x, y + 15, q.z), V3(0, -44, 0), 18, { src: this, mk: "cross", ms: 1.5, heavy: 1, r: 0.75, s: 0.2, l: 2 });
                if (b) b.m.up.set(0, 1, 0);
              });
            }
            this.cd = rnd(1.2, 2);
          }
        }
      } else {
        const h = T ? 3 : 4.4,
          R_ = T ? 7 : 10,
          w = V3(P.pos.x + Math.sin(this.off) * R_, P.pos.y + h + Math.sin(this.t * 1.6) * 0.7, P.pos.z + Math.cos(this.off) * R_).sub(this.pos),
          q = w.length();
        w.multiplyScalar(Math.min(1, (T ? 14 : 10) / q));
        this.vel.lerp(w, 1 - Math.exp(-dt * 3));
        if (Math.random() < dt * 0.4) this.side *= -1;
        if (this.wall) this.vel.y += dt * 30;
        if (this.cd < 0) {
          this.md = (this.md + 1 + (Math.random() < 0.3)) % 3;
          this.wind = this.md === 0 ? 0.42 : 0.5;
          AU.play("flap", 0.9, 0.8, this.pos);
        }
      }
      moveBody(this, dt);
      this.see = los(this.c(), chest());
      if (!this.see) {
        this.bt += dt;
        if (this.bt > 3) {
          this.bt = 0;
          this.blink(5, 12);
          this.pos.y += 3;
        }
      } else this.bt = 0;
    }
    if ((this.ft = (this.ft || 0) - dt) < 0) {
      this.ft = 0.5;
      AU.play("flap", 0.35, 1, this.pos);
    }
    r.zero();
    if (this.stun > 0) this.move(r, dt);
    else {
      POSE.air(r, this.dv > 0 ? 6 : -2);
      r.rot(B.root, 1, 0, 0, this.dv > 0 ? 50 : 8);
      if (this.dv > 0) swing(r, -1, 2, 0.3 + (0.95 - this.dv) * 0.6);
      else if (this.wind > 0) swing(r, -1, 2, 0.1);
      else {
        r.limb(B.uaR, B.laR, [-0.8, -0.3, 0.3], [-0.4, 0.3, 0.9]);
        r.limb(B.uaL, B.laL, [0.8, -0.3, 0.3], [0.6, 0.5, 0.6]);
      }
      if (this.swat > 0) swing(r, -1, 1, 1 - this.swat / 0.25);
      r.rot(B.head, 1, 0, 0, this.dv > 0 ? -40 : 12);
    }
    this.gnd = false;
    this.fin(dt, flap);
    return false;
  }
  fin(dt, flap, duel) {
    const r = this.rig;
    this.done(dt, 16);
    this.sk.position.copy(r.p[B.head]);
    this.sk.quaternion.copy(r.c[B.head]);
    this.fa = (this.fa || 0) + dt * (4 + flap * 7);
    for (const w of this.wg) {
      w.position.copy(r.p[B.chest]).add(t1.set(w.s * 0.09, 0.12, -0.12).applyQuaternion(r.c[B.chest]));
      w.quaternion
        .copy(r.c[B.chest])
        .multiply(qa.setFromAxisAngle(Y_, w.s * (this.dv > 0 ? 55 : 12 + Math.sin(this.fa) * (12 + flap * 24)) * D2R))
        .multiply(qa.setFromAxisAngle(Z, -w.s * (this.dv > 0 ? -20 : Math.sin(this.fa) * 14) * D2R));
    }
    r.hand(B.haR, this.wp.position, 0.85);
    this.wp.quaternion.setFromUnitVectors(Y_, this.dv > 0 || this.wind > 0 || duel ? r.blade : t1.set(-0.2, 0.9, 0.4).normalize());
    if (this.dv > 0 || duel) {
      r.hist = r.hist || [];
      r.sw = this.wp;
      r.bl = 1.7;
      trail(r, true, [0.8, 0.85, 1]);
    } else if (r.hist) trail(r, false, [1, 1, 1]);
  }
}
// THE CROWNED REAPER
class Reaper extends Human {
  constructor(p) {
    super(p, "reaper", 1.75);
    this.hp = this.mx = 4200 * DIF();
    this.boss = "The Crowned Reaper";
    this.r = 0.75;
    this.heavy = 1;
    this.duel = 1;
    this.skill = [0.5, 0.75, 0.92][opt.diff];
    this.head("h_reaper", 1);
    this.wp = this.hold("scythe");
    this.wp.scale.setScalar(1.15);
    this.drop = 0;
    this.md = 0;
    this.rig.mat.uniforms.uRim.value.set(0.24, 0.1, 0.42);
    AU.play("laugh", 1, 0.7);
    AU.play("bell", 1, 0.5);
    this.cd = 1.4;
  }
  c() {
    return V3(this.pos.x, this.pos.y + 1.7, this.pos.z);
  }
  canClash() {
    return this.sl && this.sl.t > -0.12 && this.sl.t < this.sl.d * 0.6;
  }
  unwind() {
    this.sl = null;
    this.cd = 0.5;
  }
  tick(dt) {
    this.base(dt);
    if (this.dead) {
      this.dying(dt);
      return this.corpse(dt);
    }
    const r = this.rig;
    if (DU && DU.e === this) {
      r.zero();
      r.tag = "duel";
      POSE.air(r, -2);
      meleePose(r, DU.i % 2, clamp((DU.sw / 0.42) * 0.7, 0.05, 1), 0, 0, 0);
      this.gnd = false;
      this.fin(dt, 1);
      return false;
    }
    const d = V3().subVectors(P.pos, this.pos),
      l = Math.hypot(d.x, d.z) || 1,
      low = this.hp < this.mx * 0.5;
    this.face(dt, 9);
    if (this.stun <= 0 && this.pop <= 0) {
      if (this.sl) {
        const s = this.sl;
        s.t += dt;
        this.vel.x *= 1 - dt * 3;
        this.vel.z *= 1 - dt * 3;
        if (s.t > s.d * 0.22 && !s.hit && s.t < s.d * 0.62) {
          const c = this.c();
          if (Math.hypot(d.x, d.z) < 5.4 && Math.abs(d.y) < 4.5) {
            const hi = s.n < 2 && P.slide > 0 && P.ground;
            if (!hi) {
              s.hit = 1;
              if (P.slash && P.slash.t < P.slash.d * 0.65 && facing(this.pos) > 0.1) clash(this);
              else hurtP(27, this.pos, { push: 11, up: 5 });
            }
          }
          if (!s.wv) {
            s.wv = 1;
            if (low)
              for (let i = -3; i < 4; i++) {
                const a = this.yaw + i * 0.16;
                bolt(c, V3(Math.sin(a) * 24, clamp((d.y / l) * 24, -14, 14) - 1, Math.cos(a) * 24), 11, { src: this, s: 0.15 });
              }
          }
        }
        if (s.t >= s.d) {
          if (s.n < (low ? 2 : 1) && l < 9) {
            this.sl = { n: s.n + 1, t: -0.22, d: 0.5 };
            const k = Math.min(17, l * 3.6);
            this.vel.x = (d.x / l) * k;
            this.vel.z = (d.z / l) * k;
            if (d.y > 1.5) this.vel.y = Math.min(12, d.y * 4);
            AU.play("slash3", 0.9, 0.7, this.pos);
          } else {
            this.sl = null;
            this.cd = rnd(0.6, 1.2);
          }
        }
      } else if (this.wind > 0) {
        this.wind -= dt;
        this.vel.x *= 1 - dt * 6;
        this.vel.z *= 1 - dt * 6;
        if (this.wind <= 0) {
          if (this.md === 1) {
            const n = low ? 7 : 4;
            for (let i = 0; i < n; i++)
              later(i * 0.17, () => {
                if (this.dead) return;
                const o = this.c().add(V3(Math.cos(i * 2.1) * 1.6, 1.2 + Math.sin(i * 2.1), Math.sin(i * 2.1) * 1.6)),
                  v = chest().addScaledVector(P.vel, 0.3).sub(o).normalize().multiplyScalar(27);
                bolt(o, v, 15, { src: this, mk: "skullshot", ms: 2, r: 0.4, s: 0.14, home: 12 });
                AU.play("bolt", 0.7, 0.7, this.pos);
              });
            this.cd = rnd(1.4, 2.2);
          } else if (this.md === 2) {
            for (let i = 0; i < (low ? 4 : 3); i++) spawn(pick(low ? ["wolf", "silencer", "hollow"] : ["hollow", "hollow", "gun"]));
            AU.play("laugh", 0.8, 0.8, this.pos);
            this.cd = 1.2;
          }
        }
      } else {
        this.go(dt, low ? 8.6 : 7);
        if (this.cd < 0) {
          this.md = (this.md + 1) % 3;
          if (this.md === 2 && EN.length > 5) this.md = 0;
          if (this.md === 0) {
            this.blink(2, 5, 1);
            AU.play("blink", 1, 0.6, this.pos);
            this.sl = { n: 0, t: low ? -0.32 : -0.45, d: 0.5 };
          } else {
            this.wind = 0.6;
            AU.play("charge", 0.5, 0.8, this.pos);
          }
        }
      }
    }
    this.phys(dt);
    if (this.dead) return false;
    r.zero();
    this.move(r, dt, 4);
    if (this.stun <= 0) {
      if (this.sl) meleePose(r, this.cfg?.fist ? 5 : this.sl.n, clamp(this.sl.t / this.sl.d, 0.08, 1), 0, 0, 0);
      else if (this.wind > 0) {
        r.limb(B.uaR, B.laR, [-0.8, 0.5, 0.1], [-0.4, 1, 0.1]);
        r.limb(B.uaL, B.laL, [0.9, 0.4, 0.3], [0.5, 0.9, 0.4]);
      } else {
        r.limb(B.uaR, B.laR, [-0.6, -0.6, 0.4], [-0.2, 0.1, 1]);
        r.limb(B.uaL, B.laL, [0.5, -0.8, 0.3], [0.1, -0.3, 0.9]);
      }
      if (this.swat > 0) swing(r, -1, 1, 1 - this.swat / 0.25);
    }
    this.fin(dt, !!this.sl);
    return false;
  }
  fin(dt, sw) {
    const r = this.rig;
    this.done(dt, 16);
    r.hand(B.haR, this.wp.position, 0.85);
    if (sw) this.wp.quaternion.setFromUnitVectors(Y_, r.blade).multiply(qa.setFromAxisAngle(Y_, -1.2));
    else this.wp.quaternion.setFromUnitVectors(Y_, t1.set(-0.15, 1, 0.15).normalize());
    r.sw = this.wp;
    r.bl = 1.35;
    r.hist = r.hist || [];
    trail(r, !!(sw && (!this.sl || this.sl.t > 0)), [1, 0.12, 0.25]);
  }
}
// ---------------------------------------------------------------- spawning
function makeFoe(k, p, cfg) {
  let e;
  if (k === "eye") e = new Eye(p);
  else if (k === "silencer") e = new Silencer(p);
  else if (k === "wolf") e = new Wolf(p);
  else if (k === "demon") e = new Demon(p);
  else if (k === "rival") e = new Rival(p, cfg);
  else if (k === "bloodeye") e = new BloodEye();
  else if (k === "rider") e = new Rider(p);
  else if (k === "angel") e = new Angel(p);
  else if (k === "reaper") e = new Reaper(p);
  else if (k === "man") e = new Man(p, cfg);
  else if (k === "duelist") e = new Duelist(p, cfg);
  else if (k === "dummy") e = new Dummy(p);
  else if (MORE[k]) e = new MORE[k](p);
  else e = new Hollow(p, k === "gun");
  e.kd = KD.includes(k) ? k : "hollow";
  return e;
}
function spawn(k, cfg) {
  const o = W.M.sp.filter((s) => {
      const d = Math.hypot(s[0] - P.pos.x, s[1] - P.pos.z);
      return d > 9 && d < 30;
    }),
    s = pick(o.length ? o : W.M.sp),
    p = V3(s[0] + rnd(-1, 1), 12, s[1] + rnd(-1, 1));
  const n = navAt(p, 0);
  if (n >= 0) p.set(NV.L[n].x, NV.L[n].y + 0.05, NV.L[n].z);
  else p.y = floorY(p) + 0.05;
  // flyers start in the air, but not inside the balcony above
  const up = n >= 0 ? Math.max(0, NV.L[n].ce - NV.L[n].y - 2.2) : 99;
  if (k === "eye") p.y += Math.min(up, rnd(5, 8));
  else if (k === "angel") p.y += Math.min(up, 5);
  const e = makeFoe(k, p, cfg);
  WV.tag(e);
  EN.push(e);
  ink(e.c(), 14, 3);
  if (e.boss) HD.boss = e;
  return e;
}
