// bots.js: players made of code, so an online room is never empty. One machine thinks for them and sends them along with its own player;
// everybody, that machine too, sees and fights them exactly like a person. If it leaves, the next one makes new ones.
"use strict";
const BOTN = ["Moth", "Sixpence", "Vesna", "Rot", "Candle", "Ivy", "Hex", "Noose", "Dahlia", "Ember", "Fable", "Wren"];
const _bA = V3(), _bB = V3(), _bC = V3();
class Bot {
  constructor(i, tm) {
    const L = PLAYABLE(), g = L[(i * 3 + ((Math.random() * 3) | 0)) % L.length];
    this.i = i;
    this.nm = BOTN[i % BOTN.length] + " bot";
    this.g = g;
    this.o = (Math.random() * Math.max(1, Math.min(3, nLook(g.k)))) | 0;
    this.gs = g.guns.filter((k) => GUNS[k]);
    if (!this.gs.length) this.gs = ["revolver"];
    this.gk = this.gs[0];
    this.w = [...this.gs, g.blade].map((k) => (k in GUNS ? GK.indexOf(k) : 100 + BK.indexOf(k)) + "." + (Math.random() < 0.6 ? 1 + ((Math.random() * (SKINS.length - 1)) | 0) : 0)).slice(0, 3).join();
    this.s = clamp([0.2, 0.5, 0.88][opt.diff] + rnd(-0.12, 0.12), 0.05, 1);
    this.tm = tm;
    this.ev = [];
    this.sq = this.sn = this.k = this.d = this.shots = 0;
    this.r = 0.34;
    this.h = 1.7;
    this.pos = V3();
    this.vel = V3();
    this.path = [];
    this.id = "";
    this.spawn();
  }
  spawn() {
    const S = W.M.sp && W.M.sp.length ? W.M.sp : [W.M.spawn], F = BOTS.all().filter((q) => q.id !== this.id && q.alive);
    let b = S[0], bd = -1;
    for (const s of S) {
      const d = Math.min(30, ...F.map((q) => Math.hypot(q.pos.x - s[0], q.pos.z - s[1]))) + rnd(12);
      if (d > bd) (bd = d), (b = s);
    }
    this.pos.set(b[0], 8, b[1]);
    const n = navAt(this.pos, 0);
    if (n >= 0) this.pos.set(NV.L[n].x, NV.L[n].y + 0.05, NV.L[n].z);
    else this.pos.y = Math.max(0, floorY(this.pos)) + 0.05;
    this.vel.set(0, 0, 0);
    Object.assign(this, { alive: true, hp: 100, ap: 50, inv: 1.5, dead: 0, T: null, see: false, seeT: 0, tT: 0, lT: rnd(0.15), path: [], pj: 0, best: 1e9, bt: 0, st: 0, sl: null, slT: 0, dash: 0, dN: 1, dT: 0, roll: 0, rollC: 0, bf: null, spin: null, gr: null, rl: null, rC: rnd(0.3, 1.6), lr: -1, wr: 0, wC: 0, hop: 0, md: Math.random() < 0.5 ? 1 : 0, mT: rnd(2, 5), eC: 0, leap: 0, thr: null, kT: rnd(1, 4), slide: 0, tk: null, bk: 0, rel: 0, cd: 0.6, burst: 0, stun: 0, dj: 1, jT: rnd(0.5, 2), side: Math.random() < 0.5 ? 1 : -1, sT: 1, by: "", ground: true, eT: 0, ex: 0, ey: 0, air: 0, lead: 0 });
    this.yaw = this.byaw = Math.atan2(-this.pos.x, -this.pos.z);
    this.pit = 0;
    this.am = GUNS[this.gk].mag;
    if (!GUNG()) this.swap(pick(this.gs));
  }
  swap(k) {
    this.gk = k;
    this.am = GUNS[k].mag;
    this.rel = 0;
  }
  send(t, to, d) {
    this.ev.push([++this.sq, t, to, d, Date.now()]);
    BOTS.from(this.id, t, to, d);
  }
  foe(q) {
    return q.id !== this.id && (!TEAM() || q.tm !== this.tm);
  }
  // ---- what happens to it
  got(from, t, d) {
    if (t === "k") {
      if (d[0] === this.id) {
        if (NET.code[0] !== "H") this.k++;
        this.hp = Math.min(100, this.hp + 40);
      }
    } else if (t === "D") this.send("Z", from, [0]);
    else if (t === "c") {
      this.sl = null;
      this.stun = 0.15;
      if (this.rl) this.offRail(0);
    } else if (t === "x") this.sl = null;
    else if (t === "b") this.hurt(from, Math.random() < this.s * 0.5 ? 0 : clamp(+d[6] || 0, 0, 60), 0);
    else if (t === "h") {
      const q = BOTS.who(from);
      if (!q || !this.foe(q)) return;
      if (this.hurt(from, clamp(+d[0] || 0, 0, 95), d[1] | 0) && d.length > 5) {
        this.vel.set(clamp(+d[2] || 0, -30, 30), clamp(+d[3] || 0, -30, 16), clamp(+d[4] || 0, -30, 30));
        this.stun = Math.max(this.stun, Math.min(0.32, (+d[5] || 0) * 0.4));
        (this.rl = this.gr = this.bf = this.spin = null), (this.leap = this.wr = 0), (this.rC = Math.max(this.rC, 0.8));
        if (this.vel.y > 1) this.ground = false;
      }
    }
  }
  hurt(from, dm, f) {
    if (!this.alive || this.inv > 0) return false;
    const q = BOTS.who(from);
    if (q && this.bk > 0 && !(f & 8)) {
      const x = q.pos.x - this.pos.x, z = q.pos.z - this.pos.z;
      if (x * Math.sin(this.yaw) + z * Math.cos(this.yaw) > 0) dm *= 0.15;
    }
    if (f & 8) dm = 999;
    const a = Math.min(this.ap, dm * 0.6);
    this.ap -= a;
    this.hp -= dm - a;
    this.by = from;
    // whoever hurts it gets its attention
    if (q && this.foe(q) && (!this.T || Math.random() < 0.35)) (this.T = q.id), (this.tT = 1.5);
    if (this.hp <= 0) {
      this.hp = this.ap = 0;
      this.alive = false;
      this.dead = rnd(2.4, 3.6);
      this.d++;
      this.sl = this.rl = this.gr = this.bf = this.spin = null;
      this.send("k", 0, [from || (this.bfBy && G.time - this.bfByT <= 5 ? this.bfBy : "")]);
    } else if (Math.random() < lerp(0.12, 0.45, this.s)) this.evade(q, 0);
    return true;
  }
  dodge(x, z) {
    if (this.dN <= 0 || this.dash > 0 || this.stun > 0 || this.rl || this.bf) return false;
    if (x === undefined) (x = Math.cos(this.yaw) * this.side), (z = -Math.sin(this.yaw) * this.side), (this.side *= -1);
    const l = Math.hypot(x, z) || 1;
    x /= l;
    z /= l;
    if (!this.ground && W.pool !== null) {
      if (!this.lands(x * 14, this.vel.y, z * 14)) return false;
    } else if (!this.floor(x, z, 4.2)) {
      if (!this.floor(-x, -z, 4.2)) return false;
      (x = -x), (z = -z);
    }
    this.dN--;
    this.dash = 0.17;
    this.inv = Math.max(this.inv, 0.1);
    this.dx = x;
    this.dz = z;
    this.gr = this.spin = this.tk = null;
    this.leap = 0;
    return true;
  }
  // is there still something to stand on that far from here
  floor(x, z, d) {
    const p = _bA;
    for (const k of [0.5, 1]) {
      p.set(this.pos.x + x * d * k, this.pos.y + 0.5, this.pos.z + z * d * k);
      const n = navAt(p, 0.3), L = n >= 0 && NV.L[n];
      if (!L || L.y < this.pos.y - 9 || Math.hypot(L.x - p.x, L.z - p.z) > 1.15) return false;
    }
    return true;
  }
  // how long a jump with this speed takes to come down on something, 0 when there is nothing
  lands(x, y, z) {
    const p = _bA;
    for (let t = 0.35; t < 2.3; t += 0.15) {
      p.set(this.pos.x + x * t, this.pos.y + y * t - 11 * t * t, this.pos.z + z * t);
      if (y - 22 * t > 0) continue;
      const n = navAt(p, 1.6), L = n >= 0 && NV.L[n];
      if (L && p.y - L.y < 0.4 && Math.hypot(L.x - p.x, L.z - p.z) < 1) return t;
    }
    return 0;
  }
  // out of the way: to the side, over backwards, a roll, or the blade up. sw: somebody swings, not shoots
  evade(q, sw) {
    if (this.stun > 0 || this.rl || this.bf || this.dash > 0 || this.sl || (this.gr && this.gr.up)) return;
    const m = Math.random(), x = q ? q.pos.x - this.pos.x : Math.sin(this.yaw), z = q ? q.pos.z - this.pos.z : Math.cos(this.yaw), l = Math.hypot(x, z) || 1;
    if (this.ground && m < (sw ? 0.5 : 0.6) && l < 24 && this.floor(-x / l, -z / l, 7)) {
      this.bf = { t: 0, x: x / l, z: z / l };
      this.inv = Math.max(this.inv, 0.42);
      this.gr = this.tk = this.spin = null;
      this.slide = this.roll = this.leap = 0;
    } else if (sw && m < 0.8) this.bk = rnd(0.3, 0.6);
    else if (this.dodge((-z / l) * this.side - (sw ? x / l : 0), (x / l) * this.side - (sw ? z / l : 0))) this.side *= -1;
    else if (this.ground && this.rollC <= 0 && this.floor((-z / l) * this.side, (x / l) * this.side, 4.5)) {
      this.roll = 0.44;
      this.rollC = 1.6;
      this.slide = 0;
      this.vel.x = (-z / l) * this.side * 11;
      this.vel.z = (x / l) * this.side * 11;
    } else if (this.ground) this.safeJump(rnd(7.5, 10.2));
  }
  jump(v) {
    this.vel.y = v;
    this.ground = false;
    this.slide = this.roll = 0;
    this.ast = (Math.random() * 4) | 0;
    this.sC = rnd(0.16, 0.5);
    if (Math.hypot(this.vel.x, this.vel.z) > 8.5 && !this.sl && Math.random() < 0.42) this.tk = { n: pick([0, 2, 3, 4, 6, 9]), t: 0, d: 0.58 };
  }
  // where the floor has holes she lets a jump finish the way it began
  safeJump(v) {
    const t = this.lands(this.vel.x, v, this.vel.z);
    if (!t) return;
    this.jump(v);
    if (W.pool !== null) this.leap = t;
  }
  // somebody aims at her or swings near her
  danger() {
    let sw = null, am = null;
    for (const e of BOTS.all()) {
      if (e === this || !e.alive || !this.foe(e)) continue;
      const x = this.pos.x - e.pos.x, y = this.pos.y - e.pos.y, z = this.pos.z - e.pos.z, l = Math.hypot(x, z);
      if (l > 34 || Math.abs(y) > 14) continue;
      const b = e instanceof Bot, off = Math.abs(wrapA(Math.atan2(x, z) - e.yaw));
      if (l < 4.6 && Math.abs(y) < 2.6 && (b ? e.sl && !e.sl.hit : e.sw) && off < 1.3) sw = e;
      else if (!am && off < 0.12 + 0.7 / (l + 1) && (b ? e.lead > 0.35 && e.T === this.id && e.see : e.aim && los(V3(e.pos.x, e.pos.y + 1.5, e.pos.z), V3(this.pos.x, this.pos.y + 1.3, this.pos.z)))) am = e;
    }
    return sw ? [sw, 1] : am ? [am, 0] : null;
  }
  // ---- thinking
  look(dt) {
    this.tT -= dt;
    this.lT -= dt;
    let q = this.T && BOTS.who(this.T);
    if (!q || !q.alive || this.tT <= 0) {
      let b = null, bd = 1e9;
      for (const e of BOTS.all()) {
        if (!e.alive || !this.foe(e)) continue;
        // near ones first, but not everybody on the same head
        const d = e.pos.distanceTo(this.pos) * rnd(0.7, 1.3) + BOTS.L.filter((o) => o !== this && o.T === e.id).length * 5 - (q === e && this.see ? 8 : 0);
        if (d < bd) (bd = d), (b = e);
      }
      if (b !== q) (this.see = false), (this.seeT = 0), (this.path = []), (this.pj = 0);
      this.T = b ? b.id : null;
      this.tT = rnd(1.2, 2.6);
      q = b;
    }
    if (q && this.lT <= 0) {
      this.lT = 0.13;
      this.see = los(V3(this.pos.x, this.pos.y + 1.6, this.pos.z), V3(q.pos.x, q.pos.y + 1.25, q.pos.z));
      if (this.eC <= 0 && this.inv <= 0) {
        const a = this.danger();
        if (a && Math.random() < (a[1] ? lerp(0.25, 0.6, this.s) : lerp(0.22, 0.5, this.s))) this.evade(a[0], a[1]), (this.eC = rnd(0.35, lerp(1.6, 0.8, this.s)));
      }
    }
    this.seeT = q && this.see ? this.seeT + dt : 0;
    return q;
  }
  tick(dt) {
    if (!this.alive) {
      if ((this.dead -= dt) <= 0 && !(NET.over > 0)) this.spawn();
      return;
    }
    if (GUNG()) {
      const L = ladder(), g = L[clamp(this.k, 0, L.length - 1)];
      if (g !== this.gk) this.swap(g);
    }
    for (const n of ["inv", "bk", "stun", "roll", "rollC", "slide", "slT", "sT", "lead", "rC", "wC", "eC", "hop", "kT", "mT"]) if (this[n] > 0) this[n] -= dt;
    if (this.dN < 1 && (this.dT += dt) > 1.1) (this.dT = 0), this.dN++;
    // now the guns, now the blade
    if (this.mT <= 0) (this.md ^= 1), (this.mT = this.md ? rnd(2.5, 4.5) : rnd(3, 6));
    const q = this.look(dt), x = q ? q.pos.x - this.pos.x : 0, z = q ? q.pos.z - this.pos.z : 1, y = q ? q.pos.y - this.pos.y : 0, l = Math.hypot(x, z) || 1;
    let wx = 0, wz = 0;
    const G_ = GUNS[this.gk], near_ = this.md ? 1.6 : G_.pel || this.g.fist ? 3 : 7, far = G_.pel ? 8 : 17, fight = q && this.see && l < 45;
    if (this.rl) {
      this.ride(dt, q, x, z, l, fight);
      return this.face(dt, q, x, y, z, l, fight);
    }
    if (this.gr) [wx, wz] = this.toRail(dt);
    else if (this.stun <= 0 && q) {
      if (this.see && Math.abs(y) < 1.6 && l < far) {
        // circle, closer or further
        const k = l < near_ ? (this.md ? 0 : -0.7) : this.md ? 1.4 : this.rel > 0 ? -0.6 : l > far * 0.7 ? 0.6 : 0;
        wx = (x / l) * k + (-z / l) * this.side;
        wz = (z / l) * k + (x / l) * this.side;
        if (this.wall || Math.random() < dt * 0.5) this.side *= -1;
        this.path.length = 0;
        this.bt = 0;
      } else [wx, wz] = this.walk(dt, q, x / l, z / l, l);
    } else if (this.stun <= 0) [wx, wz] = this.walk(dt, null, 0, 0, 0);
    if (this.rC <= 0 && this.ground && !this.gr && !this.sl && !this.bf && this.stun <= 0 && this.dash <= 0 && (!fight || l > 6)) this.wantRail(wx, wz);
    // the ground stops in front of her: not that way
    if (this.ground && !this.gr && this.dash <= 0 && !(this.leap > 0) && (this.fc = (this.fc | 0) + 1) % 4 === 0) {
      const v = Math.hypot(this.vel.x, this.vel.z);
      this.void = v > 3 && !this.path.length && !this.floor(this.vel.x / v, this.vel.z / v, v * 0.28);
      if (this.void) (this.side *= -1), (this.vx = -this.vel.x / v), (this.vz = -this.vel.z / v), (this.slide = 0);
    }
    if (this.void) (wx = this.vx), (wz = this.vz);
    for (const e of BOTS.L)
      if (e !== this && e.alive) {
        const a = this.pos.x - e.pos.x, b = this.pos.z - e.pos.z, w = a * a + b * b;
        if (w < 1.6 && w > 1e-4) (wx += (a / w) * 0.4), (wz += (b / w) * 0.4);
      }
    const wl = Math.hypot(wx, wz), top = (fight && l < far && !this.md ? 8.4 : 10.6) + this.s * 1.4 + Math.min(3, this.bh || 0);
    if (wl > 1) (wx /= wl), (wz /= wl);
    if (this.dash > 0) {
      this.dash -= dt;
      this.vel.x = this.dx * 21;
      this.vel.z = this.dz * 21;
      if (this.dash <= 0) (this.vel.x *= 0.6), (this.vel.z *= 0.6);
    } else if (this.leap > 0) this.leap -= dt;
    else if (this.bf) {
      // the flip leaves the floor a moment after she starts it
      const b = this.bf;
      b.t += dt;
      if (!b.off && b.t >= HEEL_UP) (b.off = 1), (this.vel.y = 7.6), (this.vel.x = -b.x * 11.5), (this.vel.z = -b.z * 11.5), (this.ground = false);
      else if (!b.off) (this.vel.x *= 0.8), (this.vel.z *= 0.8);
      if (b.t >= HEEL_D || (b.off && b.t > 0.3 && this.ground)) this.bf = null;
    } else if (this.stun <= 0 && !(this.slide > 0) && !(this.roll > 0) && !(this.wr > 0)) {
      const k = 1 - Math.exp(-dt * (this.ground ? 10 : 3));
      this.vel.x += (wx * top - this.vel.x) * k;
      this.vel.z += (wz * top - this.vel.z) * k;
    }
    if (!this.gr && !this.bf) this.moves(dt, q, l, wx, wz, fight);
    this.onWall(dt, wx, wz);
    if (this.spin && (this.spin.t += dt) >= 0.35) this.spin = null;
    // coming down where there is nothing: back to where there was, and one turn to get there
    if (!this.ground && this.vel.y < -3 && !this.gr && (this.fc = (this.fc | 0) + 1) % 5 === 0 && !this.lands(this.vel.x, this.vel.y, this.vel.z)) {
      const y = this.dj > 0 ? 9.4 : this.vel.y, a = this.sf ? Math.atan2(this.sf.x - this.pos.x, this.sf.z - this.pos.z) : 0;
      out: for (const o of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.2, -2.2, 3.1])
        for (const v of [12, 6]) {
          const X = Math.sin(a + o) * v, Z = Math.cos(a + o) * v, t = this.lands(X, y, Z);
          if (!t) continue;
          if (this.dj > 0) this.turn();
          (this.vel.x = X), (this.vel.z = Z), (this.leap = t);
          break out;
        }
    }
    if (this.ground && !this.void) (this.sf = this.sf || V3()).copy(this.pos);
    this.vel.y -= (this.sl && !this.ground && this.vel.y < 3 ? 9 : this.wr > 0 ? 5 : 22) * dt;
    keepIn(this);
    const was = this.ground;
    moveBody(this, dt);
    if (this.ground) {
      this.dj = 1;
      this.tk = this.spin = null;
      this.air = 0;
      if (!was) {
        if (Math.hypot(this.vel.x, this.vel.z) > 7 && Math.random() < 0.14 && !this.gr) this.roll = 0.44;
        this.hop = this.roll > 0 ? 0.5 : rnd(0.02, 0.1);
        this.hopT = 0;
      } else if ((this.hopT = (this.hopT || 0) + dt) > 0.25) this.bh = 0;
    } else {
      this.air += dt;
      this.catchRail();
    }
    if (this.tk && (this.tk.t += dt) > this.tk.d) this.tk = null;
    if ((W.pool !== null && this.pos.y < W.pool) || this.pos.y < -8 || !Number.isFinite(this.pos.y)) {
      if (!Number.isFinite(this.pos.y + this.pos.x + this.pos.z)) this.pos.set(0, 3, 0);
      this.inv = 0;
      this.hurt("", 999, 8);
      return;
    }
    this.face(dt, q, x, y, z, l, fight);
  }
  // eyes and body
  face(dt, q, x, y, z, l, fight) {
    const mv = Math.hypot(this.vel.x, this.vel.z), my = mv > 1 ? Math.atan2(this.vel.x, this.vel.z) : this.byaw;
    if (fight) {
      if ((this.eT -= dt) <= 0) {
        this.eT = rnd(0.18, 0.4);
        const e = lerp(0.09, 0.012, this.s) * (1 + Math.min(1, Math.hypot(q.vel.x, q.vel.z) / 14));
        this.ex = rnd(-e, e);
        this.ey = rnd(-e, e) * 0.6;
      }
      const ty = Math.atan2(x, z) + this.ex, tp = Math.atan2(y + (this.sl ? 0 : -0.25), l) + this.ey, k = 1 - Math.exp(-dt * lerp(7, 19, this.s));
      this.yaw += wrapA(ty - this.yaw) * k;
      this.pit += (tp - this.pit) * k;
      this.byaw += wrapA(this.yaw - this.byaw) * (1 - Math.exp(-dt * 12));
    } else {
      this.yaw += wrapA(my - this.yaw) * (1 - Math.exp(-dt * (this.rl ? 16 : 8)));
      this.byaw = this.yaw;
      this.pit *= Math.exp(-dt * 6);
    }
    if (!(NET.over > 0)) this.attack(dt, q, x, y, z, l, fight);
  }
  // the turn in the air that lifts her: what players have instead of a second jump
  turn() {
    this.dj = 0;
    this.vel.y = 9.4;
    this.tk = null;
    this.spin = { t: 0, d: Math.random() < 0.5 ? 1 : -1 };
  }
  // the showing off: jumps, turns, slides, dashes
  moves(dt, q, l, wx, wz, fight) {
    const sp = Math.hypot(this.vel.x, this.vel.z);
    if (this.stun > 0 || this.dash > 0 || (this.ground && this.leap > 0)) return;
    if (!this.ground) {
      if (this.dj > 0 && !this.sl && !this.tk && !this.spin && !(this.wr > 0) && this.air > this.sC && this.vel.y < 4) {
        const t = Math.random() < (fight ? 0.4 : 0.28) && this.lands(this.vel.x, 9.4, this.vel.z);
        if (t) this.turn(), W.pool !== null && (this.leap = t);
        else this.dj = 0;
      }
      return;
    }
    // hop after hop as long as the way is straight, and each one a little faster
    if (this.hop <= 0 && !this.sl && this.path.length > 5 && sp > 6.5 && !(this.roll > 0) && !(this.slide > 0)) {
      const a = NV.L[this.path[2]], b = NV.L[this.path[Math.min(this.path.length - 1, 7)]];
      if (a && b && Math.abs(a.y - this.pos.y) < 0.4 && Math.abs(b.y - this.pos.y) < 0.7) {
        const ax = a.x - this.pos.x, az = a.z - this.pos.z, bx = b.x - this.pos.x, bz = b.z - this.pos.z;
        if ((ax * bx + az * bz) / ((Math.hypot(ax, az) || 1) * (Math.hypot(bx, bz) || 1)) > 0.93) {
          this.bh = Math.min(3, (this.bh || 0) + 0.9);
          this.jT = Math.max(this.jT, 0.3);
          return this.safeJump(rnd(7.4, 9.6));
        }
      }
      this.hop = 0.12;
    }
    if (this.jT > 0 && (this.jT -= dt) > 0) return;
    if (this.sl) return;
    const m = Math.random();
    this.jT = rnd(0.35, lerp(1.9, 1, this.s));
    if (fight && this.md && l > 5 && l < 15 && m < 0.4) this.dodge(q.pos.x - this.pos.x, q.pos.z - this.pos.z);
    else if (m < 0.55) this.safeJump(10.2);
    else if (m < 0.74 && sp > 7) (this.slide = 0.55), (this.vel.x *= 1.35), (this.vel.z *= 1.35);
    else if (m < 0.86 && (wx || wz)) this.dodge(wx, wz);
    else if (fight && l < 6 && this.sT <= 0) this.bk = rnd(0.25, 0.6);
  }
  // past a wall in the air: along it for a moment, then off it
  onWall(dt, wx, wz) {
    const w = this.wall;
    if (this.wr > 0) {
      this.wr -= dt;
      const n = this.wn;
      if (!w || this.ground || this.stun > 0 || this.sl || this.dash > 0) this.wr = 0;
      else if (this.wr <= 0) {
        const x = this.ta[0] * 11 + n.x * 8, z = this.ta[1] * 11 + n.z * 8;
        if (this.lands(x, 9.6, z)) this.vel.set(x, 0, z), this.jump(9.6), (this.dj = 1), (this.leap = 0.3);
      } else {
        this.vel.x = this.ta[0] * 12.5 - n.x * 1.5;
        this.vel.z = this.ta[1] * 12.5 - n.z * 1.5;
        this.vel.y = clamp(this.vel.y, -1.2, 3.4);
      }
      return;
    }
    if (!w || this.ground || this.wC > 0 || this.air < 0.12 || this.stun > 0 || this.gr || this.sl || this.bf || this.dash > 0 || !w.b || w.b.edge || w.b.mv || w.top - this.pos.y < 1.5 || slim(w.b)) return;
    const a = -w.z * this.vel.x + w.x * this.vel.z;
    if (Math.abs(a) < 5.5) return;
    this.wn = { x: w.x, z: w.z };
    this.ta = a > 0 ? [-w.z, w.x] : [w.z, -w.x];
    this.wr = rnd(0.5, 0.9);
    this.wC = this.wr + 1;
    this.vel.y = Math.max(this.vel.y, 2.8);
    this.tk = this.spin = null;
    this.leap = 0;
  }
  // ---- rails
  wantRail(wx, wz) {
    this.rC = rnd(0.35, 0.7);
    const E = BOTS.near(this.pos);
    let b = null, bs = 0;
    for (const e of E) {
      if (e.r === this.lR) continue;
      const x = e.x - this.pos.x, z = e.z - this.pos.z, d = Math.hypot(x, z);
      if (d > 11 || d < 1 || Math.abs(e.fy - this.pos.y) > 0.8) continue;
      // which way along it: where she wants to go anyway
      for (const k of [1, -1]) {
        const run = k > 0 ? e.a : e.b;
        if (run < 5) continue;
        const q = 1.6 + k * (e.tx * wx + e.tz * wz) * 1.5 + ((x * wx + z * wz) / d) * 0.8 + Math.min(run, 24) * 0.05 - d * 0.14 + rnd(1.2) - (e.r.edge ? 0.5 : 0);
        if (q > bs) (bs = q), (b = { e, k });
      }
    }
    if (!b) return;
    const { e, k } = b;
    if (!los(V3(this.pos.x, this.pos.y + 1.3, this.pos.z), V3(e.x, Math.max(e.y + 0.9, this.pos.y + 0.6), e.z))) return;
    this.gr = { e, k, t: 0 };
    this.slide = this.roll = 0;
  }
  // up to it, and one jump that ends on it
  toRail(dt) {
    const g = this.gr, e = g.e, s = clamp(e.s + g.k * 1.2, 0.3, e.r.len - 0.3), p = railP(e.r, s, _bA), x = p.x - this.pos.x, z = p.z - this.pos.z, up = p.y - this.pos.y, d = Math.hypot(x, z) || 1;
    if ((g.t += dt) > 2.4 || (g.up && this.ground && this.leap <= 0) || (d < 0.5 && this.ground && up > 0.6) || this.stun > 0) return (this.gr = null), (this.rC = rnd(0.8, 1.6)), [0, 0];
    if (this.ground && !g.up && d < 7) {
      const v = clamp(Math.sqrt(44 * (Math.max(0, up) + 0.6)), 5.5, 10.2), t = (v + Math.sqrt(Math.max(0, v * v - 44 * up))) / 22;
      if (v * v < 44 * up) return (this.gr = null), [0, 0];
      if (d / t < 12.5) {
        g.up = 1;
        this.jump(v);
        this.tk = null;
        this.dash = 0;
        this.vel.x = x / t;
        this.vel.z = z / t;
        this.leap = t + 0.1;
      }
    }
    if (this.ground && !g.up && (this.fc = (this.fc | 0) + 1) % 4 === 0 && !this.floor(x / d, z / d, 2.2)) return (this.gr = null), (this.rC = 1), [0, 0];
    return [x / d, z / d];
  }
  // her feet find any rail she comes down on
  catchRail() {
    if (this.vel.y > 2.5 || this.stun > 0 || this.sl || this.bf || this.spin || this.dash > 0 || (!this.gr && (this.rC > 0 || (this.fc = (this.fc | 0) + 1) % 3))) return;
    const L = this.gr ? [this.gr.e] : BOTS.near(this.pos);
    for (const e of L) {
      if (!this.gr && (Math.abs(e.x - this.pos.x) > 1.8 || Math.abs(e.z - this.pos.z) > 1.8 || Math.abs(e.y - this.pos.y) > 1.5 || e.r === this.lR)) continue;
      const [d, s] = railNear(e.r, this.pos);
      if (d > (this.gr ? 0.75 : 0.6)) continue;
      const v = this.vel.x * e.tx + this.vel.z * e.tz, k = this.gr ? this.gr.k : v < 0 ? -1 : 1, run = (k > 0 ? e.a : e.b) + (e.s - s) * k;
      if (run < 3.5) continue;
      this.lR = null;
      this.rl = { r: e.r, s, k, end: s + k * run, v: clamp(Math.hypot(this.vel.x, this.vel.z), 12.5, 18), t: 0, nx: rnd(0.35, 1), max: rnd(3.5, 7), o: this.pos.clone(), tk: null };
      this.gr = this.tk = null;
      this.leap = this.slide = this.roll = this.wr = 0;
      return;
    }
  }
  offRail(j) {
    const q = this.rl;
    this.rl = null;
    this.lR = q.r;
    this.rC = rnd(1.2, 3.2);
    this.dj = 1;
    this.dN = 1;
    this.wall = null;
    this.ground = false;
    this.air = 0;
    if (j) this.jump(j);
  }
  // T: which way she goes. The jump off goes to where there is a floor, to who she is after if she can
  leaveRail(T, q, x, z, l, must) {
    const v = this.rl.v, a = Math.atan2(T.x, T.z), at = Math.atan2(x, z), near_ = q && this.see && l < 15 && Math.abs(q.pos.y - this.pos.y) < 6;
    const L = near_ ? [[at, clamp(l / 0.95, 4, 14)]] : [];
    for (const o of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.9, -1.9, 2.6, -2.6]) L.push([a + o, Math.abs(o) > 1 ? 8 : v]);
    for (const [w, k] of L) {
      const X = Math.sin(w) * k, Z = Math.cos(w) * k;
      const t = this.lands(X, 10.4, Z);
      if (!t) continue;
      this.vel.set(X, 0, Z);
      this.offRail(10.4);
      this.leap = W.pool !== null ? t : near_ ? 0.45 : 0.2;
      return;
    }
    if (must) (this.vel.set(T.x * v, 0, T.z * v), this.offRail(10.4));
  }
  ride(dt, q, x, z, l, fight) {
    const R_ = this.rl, r = R_.r, len = r.len, ring_ = len > 6 && r.p[0].distanceToSquared(r.p[r.p.length - 1]) < 0.09;
    R_.t += dt;
    const T = railT(r, clamp(R_.s, 0, len), _bB).multiplyScalar(R_.k);
    R_.v = lerp(R_.v, 15.5 + this.s * 2.5 - T.y * 9, 1 - Math.exp(-dt * 1.6));
    R_.s += R_.v * R_.k * dt;
    let left = (R_.end - R_.s) * R_.k;
    if (ring_ && (R_.s < 0 || R_.s > len)) (R_.s = (R_.s + len) % len), (R_.end -= R_.k * len);
    railP(r, R_.s, _bC);
    const k = clamp(R_.t / 0.13, 0, 1);
    if (k < 1) R_.o.addScaledVector(T, R_.v * dt), this.pos.lerpVectors(R_.o, _bC, sst(k));
    else this.pos.copy(_bC);
    this.vel.copy(T).multiplyScalar(R_.v);
    this.ground = false;
    this.air = 0.2;
    this.bt = 0;
    // nobody to shoot, or she does not care: a trick
    if (R_.tk) {
      if ((R_.tk.t += dt) >= R_.tk.d || this.sl) (R_.tk = null), (R_.nx = R_.t + rnd(0.6, 1.8));
    } else if (R_.t > R_.nx && !this.sl && !(this.rel > 0)) {
      R_.nx = R_.t + 0.5;
      if (!fight || Math.random() < 0.3) {
        const g = NET.G.get(this.id), n = railPick(g ? g.rig : { fist: 1 }, this.g.k, this.lr), d = RTK[n].d;
        if (left > R_.v * d * 0.8) (this.lr = n), (R_.tk = { n, t: 0, d }), (this.lead = 0);
      }
    }
    if (left <= 0.3) {
      // the line goes on in another one
      for (const e of BOTS.near(_bC)) {
        if (e.r === r || Math.abs(e.x - _bC.x) > 2.6 || Math.abs(e.z - _bC.z) > 2.6) continue;
        const [d, s] = railNear(e.r, _bC);
        if (d > 0.7) continue;
        const on = e.tx * T.x + e.tz * T.z, w = on < 0 ? -1 : 1, run = (w > 0 ? e.a : e.b) + (e.s - s) * w;
        if (Math.abs(on) < 0.2 || run < 4) continue;
        Object.assign(R_, { r: e.r, s, k: w, end: s + w * run, o: this.pos.clone(), t: 0, tk: null, nx: rnd(0.4, 1.2), max: R_.max - R_.t });
        return;
      }
      return this.leaveRail(T, q, x, z, l, 1);
    }
    if (R_.tk) return;
    if (R_.t > R_.max || (R_.t > 0.9 && fight && l < 7 && Math.random() < dt * (this.md ? 3 : 0.8))) this.leaveRail(T, q, x, z, l, 0);
  }
  // ---- finding the way: the same floor plan the enemies use, but to anybody, not only to you
  walk(dt, q, dx, dz, l) {
    if (!q) {
      if (!this.path.length && !this.pj) BOTS.ask(this, NV.L[(Math.random() * NV.L.length) | 0]);
    } else if (!this.pj && ((this.pT = (this.pT || 0) - dt) <= 0 || !this.path.length)) {
      this.pT = rnd(1.1, 1.9);
      BOTS.ask(this, q.pos);
    }
    const P_ = this.path;
    while (P_.length) {
      const T = NV.L[P_[0]];
      if (T && Math.hypot(T.x - this.pos.x, T.z - this.pos.z) < 0.75 && Math.abs(T.y - this.pos.y) < 1.1) P_.shift();
      else break;
    }
    if (!this.ground)
      for (let k = Math.min(P_.length - 1, 5); k > 0; k--) {
        const T = NV.L[P_[k - 1]];
        if (T && Math.hypot(T.x - this.pos.x, T.z - this.pos.z) < 1.1 && this.pos.y - T.y < 2.8 && T.y - this.pos.y < 0.3) {
          P_.splice(0, k);
          break;
        }
      }
    if (!P_.length) return this.see ? [dx, dz] : [dx * 0.6, dz * 0.6];
    let T = NV.L[P_[0]];
    if (!T) return (P_.length = 0), [dx, dz];
    // look further along while it stays flat
    for (let k = 1; k < 3 && P_[k] !== undefined; k++) {
      const N = NV.L[P_[k]];
      if (N && this.ground && Math.abs(N.y - this.pos.y) < 0.25 && Math.abs(T.y - this.pos.y) < 0.25 && Math.hypot(N.x - this.pos.x, N.z - this.pos.z) < 2.4) T = N;
      else break;
    }
    const x = T.x - this.pos.x, z = T.z - this.pos.z, d = Math.hypot(x, z) || 1, up = T.y - this.pos.y;
    if (d > 2.6 && W.pool !== null && this.ground && Math.abs(up) < 3) {
      const t = d / 11;
      this.vel.set((x / d) * 11, 11 * t + Math.max(0, up) / t + 1, (z / d) * 11);
      this.ground = false;
      this.leap = t;
    } else if (up > 0.6 && (d < 1.6 || this.wall)) {
      if (this.ground || this.vel.y < 2) this.vel.y = Math.max(this.vel.y, 9);
      this.slide = 0;
    } else if (this.wall && this.ground && this.wall.top - this.pos.y < 1.7 && this.wall.top - this.pos.y > 0.4) this.vel.y = 8;
    // walking on the spot: another way, and in the end another place
    this.bt += dt;
    const g = P_.length + d / 3;
    if (g < this.best - 0.8 || g > this.best + 6) (this.best = g), (this.bt = 0);
    if (this.bt > 2.2) {
      this.bt = 0;
      this.best = 1e9;
      this.path = [];
      this.stk = (this.stk || 0) + 1;
      if (this.stk > 2) {
        this.stk = 0;
        const n = navAt(this.pos, 3), L = n >= 0 && NV.L[n];
        if (L) this.pos.set(L.x, L.y + 0.05, L.z);
        this.tT = 0;
      }
      this.vel.y = 9;
      this.side *= -1;
    }
    return [x / d, z / d];
  }
  // ---- hurting people
  attack(dt, q, x, y, z, l, fight) {
    const g = GUNS[this.gk], s = this.s;
    this.cd -= dt;
    if (this.sl) {
      const w = this.sl, up = w.n === 6;
      w.t += dt;
      if (up && !w.off && w.t >= HEEL_UP) (w.off = 1), (this.vel.y = 8.2), (this.ground = false), (this.ast = 0);
      if (!w.hit && w.t > w.d * (up ? 0.19 : 0.25) && w.t < w.d * 0.65 && q && q.alive && l < 3.1 && Math.abs(y) < 2.2) {
        w.hit = 1;
        const v = l || 1;
        if (q.inv <= 0) this.send("h", q.id, up ? [r2(lerp(8, 19, s)), 2, r2((x / v) * 2.5), 10.5, r2((z / v) * 2.5), 0.6] : [r2(lerp(10, 23, s)), 2, r2((x / v) * 5), this.ground ? 2.5 : 4.5, r2((z / v) * 5), 0.25]);
      }
      if (w.t >= w.d || (up && w.hit && w.t > w.d * 0.72)) {
        this.sl = null;
        if (up && w.hit && l < 6) this.cut(0, x, z, l, y);
        else if (l < 4 && w.k < 1 + s * 2.4 && Math.random() < 0.8) this.cut(w.k + 1, x, z, l, y);
        else this.sT = rnd(0.5, lerp(2.2, 0.9, s));
      }
      return;
    }
    if (this.bf || (this.rl && this.rl.tk) || this.spin) return;
    if (fight && !this.rl && !(this.gr && this.gr.up) && l < (this.md ? 4.6 : 3.8) && Math.abs(y) < 2 && this.sT <= 0 && this.bk <= 0 && this.seeT > 0.15 && this.stun <= 0) {
      if (this.ground && this.kT <= 0 && l < 4) {
        this.cut(0, x, z, l, y);
        this.kT = rnd(3, 6);
        return void (this.sl = { n: 6, t: 0, d: HEEL_D, k: 0 });
      }
      return this.cut(0, x, z, l, y);
    }
    if (this.rel > 0) {
      if ((this.rel -= dt) <= 0) this.am = g.mag;
      return;
    }
    if (this.am <= 0 || (!fight && this.am < g.mag * 0.4)) {
      if (fight && !GUNG() && this.gs.length > 1 && Math.random() < 0.5) this.swap(this.gs[(this.gs.indexOf(this.gk) + 1) % this.gs.length]), (this.cd = 0.4);
      else this.rel = g.rl || 1.3;
      return;
    }
    if (!fight || this.bk > 0 || this.stun > 0 || this.dash > 0 || this.seeT < lerp(0.55, 0.16, s) || q.inv > 0.4) return;
    this.lead = 0.5;
    if (this.cd > 0) return;
    const off = Math.abs(wrapA(Math.atan2(x, z) - this.yaw));
    if (off > 0.35) return;
    let n = 0;
    while (this.cd <= 0 && this.am > 0 && n < 4) (this.cd += Math.max(0.02, g.rof)), this.am--, n++;
    this.shots += n;
    this.burst += n * Math.max(g.rof, 0.05);
    // did it land? how far off she aims, how wide the gun throws, how far it is, how fast they go
    const wide = 0.42 / l, e = off + Math.abs(Math.atan2(y - 0.25, l) - this.pit), sp = g.pel ? g.spr * 0.8 : g.spr;
    let dm = 0;
    for (let i = 0; i < n; i++) {
      const p = clamp(1.15 - Math.max(0, e - wide * 0.4) / (wide + sp * 0.5), 0, 1) * lerp(0.3, 0.72, s) * clamp(1.25 - l / (g.pel ? 16 : 60), 0.1, 1);
      if (g.pel) dm += g.dmg * g.pel * p * 0.3;
      else if (Math.random() < p) dm += g.dmg * 0.36 * (Math.random() < s * 0.12 ? 1.6 : 1);
    }
    if (dm > 0.5) this.send("h", q.id, [r2(Math.min(g.rof > 0.6 ? 80 : 46, dm)), 1]);
    if (this.burst > lerp(0.4, 0.9, s)) (this.burst = 0), (this.cd = rnd(0.2, lerp(0.9, 0.35, s)));
  }
  cut(k, x, z, l, y = 0) {
    const C = this.g.combo || (BLADES[this.g.blade] || {}).combo || [[0, 0.3]], c = C[k % C.length];
    this.sl = { n: (this.g.fist || (BLADES[this.g.blade] || {}).fist) ? 5 : clamp(c[0] | 0, 0, 5), t: 0, d: clamp(c[1] || 0.3, 0.22, 0.5), k };
    const v = this.ground && !this.floor(x / l, z / l, Math.min(4, l)) ? 2 : Math.min(14, l * 5);
    this.gr = this.spin = this.tk = null;
    this.leap = this.slide = this.roll = 0;
    if (!this.ground) this.vel.y = clamp(y * 5, -6, 7);
    this.vel.x = (x / l) * v;
    this.vel.z = (z / l) * v;
  }
  // ---- the same row of numbers a person sends
  pack() {
    const a = this.alive, R_ = this.rl, A = !a ? 0 : R_ ? (R_.tk ? 12 : 6) : this.wr > 0 ? 3 : this.dash > 0 ? 2 : this.roll > 0 && this.ground ? 8 : this.slide > 0 && this.ground ? 1 : this.tk && !this.ground ? 5 : 0, w = this.bf ? { n: 6, t: this.bf.t, d: HEEL_D } : this.sl,
      u = A === 5 ? this.tk.t / this.tk.d : A === 8 ? 1 - this.roll / 0.44 : A === 12 ? R_.tk.t / R_.tk.d : A === 6 ? 0.08 * Math.sin(R_.t * 3.1) : A === 3 ? (this.wn.x * -Math.cos(this.byaw) + this.wn.z * Math.sin(this.byaw) > 0 ? 1 : -1) : 0,
      tn = this.spin ? sst(clamp(this.spin.t / 0.35, 0, 1)) * 6.2832 * this.spin.d : 0;
    return [
      r2(this.pos.x), r2(this.pos.y), r2(this.pos.z), r2(wrapA(this.yaw + tn)), r2(this.pit), r2(this.vel.x), r2(this.vel.y), r2(this.vel.z), A, r2(u), w ? w.n : -1, w ? r2(w.t / w.d) : 0,
      (this.ground ? 1 : 0) | (this.bk > 0 ? 2 : 0) | (this.lead > 0 && !w && !tn && A !== 12 ? 4 : 0) | (a ? 8 : 0) | (this.rel > 0 ? 32 : 0) | (this.inv > 0.2 ? 256 : 0) | 512,
      Math.ceil(this.hp + this.ap), this.shots, Math.max(0, GK.indexOf(this.gk)), r2(wrapA(this.byaw + tn)), A === 12 ? R_.tk.n : A === 5 ? this.tk.n : this.ast | 0, a ? Math.ceil(this.ap) : 0, 100,
    ];
  }
  row() {
    const now = Date.now();
    while (this.ev.length && (now - this.ev[0][4] > 900 || this.ev.length > 14)) this.ev.shift();
    return [this.i, this.pack(), [this.nm, this.g.i, this.k, this.d, NET.gn, this.o, Math.max(0, BK.indexOf(this.g.blade))], this.w, this.tm || 0, this.ev.map((e) => e.slice(0, 4))];
  }
}
const BOTS = {
  MAX: 8,
  L: [],
  on: 0,
  want: clamp(Number.isFinite(+SAVE.get("bots", 8)) ? +SAVE.get("bots", 8) : 8, 0, 8) | 0,
  heard: null,
  J: [],
  A_: [],
  ok: () => RD.mode === "brawl" && !!NET.room && !DUO(),
  is: (id) => typeof id === "string" && id.includes("~"),
  reset() {
    this.L = [];
    this.J = [];
    this.A_ = [];
    this.on = 0;
    this.heard = null;
  },
  num() {
    return this.heard ?? this.want;
  },
  // everybody who can be shot at, people and bots alike
  all() {
    return this.A_;
  },
  who(id) {
    return this.A_.find((q) => q.id === id);
  },
  gather() {
    const A = [{ id: NET.id(), pos: P.pos, vel: P.vel, alive: P.alive && state === "play" && !LIVE.on && !DU, inv: P.inv, tm: NET.tm, yaw: P.yaw, aim: P.aimT > 0, sw: !!P.slash }];
    for (const g of NET.G.values()) if (!this.is(g.id)) A.push({ id: g.id, pos: g.pos, vel: V3(g.S_[5], g.S_[6], g.S_[7]), alive: !g.off, inv: g.S_[12] & (256 | 128) ? 1 : 0, tm: g.tm, yaw: g.S_[3], aim: !!(g.S_[12] & 4), sw: g.S_[10] >= 0 });
    this.A_ = A.concat(this.L);
  },
  // where each rail can be stepped on and how far it is free from there, on an 8 m grid. Once for every map, a few rails a frame
  near(p) {
    const O = this.RG_ && this.RG_.r === W.rails ? this.RG_.g[(((p.x + 200) / 8) | 0) * 64 + (((p.z + 200) / 8) | 0)] : null;
    return O || [];
  },
  rails() {
    let Q = this.RG_;
    if (!Q || Q.r !== W.rails || Q.n !== NV.L) Q = this.RG_ = { r: W.rails, n: NV.L, i: 0, g: {} };
    for (let left = 2; left > 0 && Q.i < Q.r.length; ) {
      const r = Q.r[Q.i++];
      if (r.mv || r.len < 5) continue;
      left--;
      const n = Math.max(4, Math.min(160, Math.round(r.len / 1.2))), h = r.len / n, ok = [], P_ = [];
      for (let i = 0; i <= n; i++) {
        const p = railP(r, i * h, V3());
        P_.push(p);
        ok.push(p.y < W.top - 1.5 && !near(p.x, p.z).some((b) => !b.mv && p.x > b.x0 - 0.2 && p.x < b.x1 + 0.2 && p.z > b.z0 - 0.2 && p.z < b.z1 + 0.2 && b.y1 > p.y + 0.35 && b.y0 < p.y + 1.6) && !(W.pool !== null && p.y < W.pool + 0.3));
      }
      const ring_ = r.len > 6 && r.p[0].distanceToSquared(r.p[r.p.length - 1]) < 0.09, run = (i, k) => {
        let c = 0;
        for (let j = i; c < n; c++) {
          let m = j + k;
          if (ring_) m = (m + n) % n;
          if (m < 0 || m > n || !ok[m]) break;
          j = m;
        }
        return ring_ && c >= n ? 60 : c * h;
      };
      for (let i = 0; i <= n; i++) {
        if (!ok[i]) continue;
        const p = P_[i], T = railT(r, clamp(i * h, 0.01, r.len - 0.01), V3()), a = run(i, 1), b = run(i, -1), f = navAt(p, 0.6), L = f >= 0 && NV.L[f];
        if (Math.max(a, b) < 4) continue;
        // from the floor right under it or beside it. fy: how high that floor is, or nowhere
        const e = { r, s: i * h, x: p.x, y: p.y, z: p.z, tx: T.x, tz: T.z, a, b, fy: L && p.y - L.y < 1.85 ? L.y : -99 };
        const gx = ((p.x + 200) / 8) | 0, gz = ((p.z + 200) / 8) | 0;
        for (let X = gx - 1; X <= gx + 1; X++) for (let Z = gz - 1; Z <= gz + 1; Z++) (Q.g[X * 64 + Z] || (Q.g[X * 64 + Z] = [])).push(e);
      }
    }
  },
  // something a person or a bot did
  from(id, t, to, d) {
    if (!this.on) return;
    if (t === "N" && to === 0) return this.set(d[0], 1);
    for (const b of this.L) if (b.id !== id && (to === b.id || (to === 0 && t === "k"))) b.got(id, t, d);
  },
  set(n, far) {
    n = clamp(n | 0, 0, this.MAX);
    if (!far) SAVE.set("bots", (this.want = n));
    if (this.ok()) {
      this.heard = n;
      if (!this.on && !far) NET.send("N", 0, [n]);
    }
  },
  // the rows of one player's bots, as if each of them was a player
  spread(ps) {
    let out = ps;
    const add = (id, t, L) => {
      if (!Array.isArray(L)) return;
      if (out === ps) out = [...ps];
      for (const r of L.slice(0, this.MAX)) if (Array.isArray(r) && r.length > 5) out.push({ peer: id + "~" + (r[0] | 0), bot: 1, presence: { n: t, t: NaN, s: r[1], m: r[2], w: r[3], g: r[4], e: r[5] } });
    };
    if (!this.ok()) return ps;
    for (const p of ps) {
      const q = p.presence;
      if (p.sameTab || !q) continue;
      // two at once: the lower name keeps them
      if (Number.isFinite(q.bn) && !(this.on && NET.id() < p.peer)) (this.heard = clamp(q.bn | 0, 0, 8)), add(p.peer, q.n, q.b);
      if (this.on && Array.isArray(q.e)) {
        const g = NET.G.get(p.peer);
        for (const e of q.e)
          if (g && Array.isArray(e) && e[0] > (g.bq ?? g.seq) && Array.isArray(e[3]) && e[3].every((v) => Number.isFinite(v) || typeof v === "string")) (g.bq = e[0]), this.from(p.peer, String(e[1]), e[2], e[3]);
      }
    }
    if (this.on) add(NET.id(), NET.sn, this.rows_);
    return out;
  },
  // who thinks for them
  rule() {
    if (!this.ok()) return void (this.on && this.reset());
    const now = performance.now(), me = NET.id(), S = [];
    if (!me) return;
    for (const p of NET.room.peers()) {
      const g = NET.G.get(p.peer);
      if (p.sameTab || !g || now - g.fresh > 2500 || g.S_[12] & 16) continue;
      S.push({ id: p.peer, h: Number.isFinite(p.presence.bn) });
    }
    const other = S.filter((q) => q.h).map((q) => q.id).sort()[0];
    if (this.on) {
      if (other && other < me) (this.L = []), (this.J = []), (this.on = 0);
    } else if (!other && Date.now() - NET.t0 > (NET.room.first ? 400 : 2600) && (!TEAM() || NET.tm) && state === "play" && !S.some((q) => q.id < me)) this.on = 1;
    if (this.on) this.fill();
  },
  fill() {
    const H = [{ tm: NET.tm }, ...[...NET.G.values()].filter((g) => !this.is(g.id))], T = TEAM();
    if (T && H.some((h) => !h.tm)) return;
    const n = Math.min(this.num(), Math.max(0, (T ? 4 : 9) - H.length));
    const free = () => { for (let i = 0; ; i++) if (!this.L.some((b) => b.i === i)) return i; };
    const side = (t) => H.filter((h) => h.tm === t).length + this.L.filter((b) => b.tm === t).length;
    if (T) for (const t of [1, 2]) while (side(t) > 2 && this.L.some((b) => b.tm === t)) this.L.splice(this.L.findIndex((b) => b.tm === t), 1);
    while (this.L.length > n) this.L.pop();
    this.gather();
    while (this.L.length < n) {
      const b = new Bot(free(), T ? (side(1) <= side(2) ? 1 : 2) : 0);
      b.id = NET.id() + "~" + b.i;
      this.L.push(b);
    }
  },
  fresh() {
    this.J = [];
    for (const b of this.L) (b.k = b.d = 0), (b.pj = 0), b.spawn();
  },
  // ---- one search at a time, a slice of it every frame
  ask(b, p) {
    if (b.pj) return;
    b.pj = 1;
    this.J.push({ b, p: V3(p.x, p.y, p.z) });
  },
  find() {
    const j = this.J[0];
    if (!j) return;
    const N = NV.L.length, end = (P_) => { this.J.shift(); this.S = null; j.b.pj = 0; if (P_) (j.b.path = P_), (j.b.best = 1e9); };
    if (!this.L.includes(j.b) || !j.b.alive) return end();
    if (!this.S || this.S.L !== NV.L) {
      const s = navAt(j.p, 0.9), t = navAt(j.b.pos, 0.9);
      if (s < 0 || t < 0 || s === t) return end([]);
      if (!this.D || this.D.length !== N) (this.D = new Float32Array(N)), (this.X = new Int32Array(N));
      this.D.fill(1e9);
      this.X.fill(-1);
      this.S = { L: NV.L, t, Q: [[s]], k: 0, m: 0 };
      this.D[s] = 0;
    }
    const S = this.S, { Q } = S, D = this.D, X = this.X;
    let left = 900;
    for (; S.k < Q.length; S.k++, S.m = 0) {
      const q = Q[S.k];
      if (!q) continue;
      for (; S.m < q.length; S.m++) {
        if (left-- <= 0) return;
        const n = q[S.m], d = D[n];
        if (((d * 2) | 0) !== S.k) continue;
        if (n === S.t) {
          const P_ = [];
          for (let a = X[n], i = 0; a >= 0 && i < 60; a = X[a], i++) P_.push(a);
          return end(P_);
        }
        const I_ = NV.inn[n];
        for (let i = 0; i < I_.length; i += 2) {
          const a = I_[i], e = d + I_[i + 1];
          if (e < D[a] - 1e-4) {
            D[a] = e;
            X[a] = n;
            const k = (e * 2) | 0;
            (Q[k] || (Q[k] = [])).push(a);
          }
        }
      }
    }
    end([]);
  },
  tick(dt) {
    if (!this.on || !this.L.length) return;
    this.gather();
    this.rails();
    this.find();
    for (const b of this.L) {
      try {
        b.tick(dt);
      } catch (e) {
        console.log("bot", e.message);
        b.spawn();
      }
    }
  },
  // with every message out
  out() {
    this.rule();
    this.rows_ = this.on ? this.L.map((b) => b.row()) : null;
    return this.on ? { bn: this.num(), b: this.rows_ } : { bn: null, b: null };
  },
  // the button on the online page and in the live menu
  label: () => "Bots: " + (BOTS.num() || "none"),
  next() {
    const n = this.num();
    this.set(n >= 8 ? 0 : n + 1);
  },
};
