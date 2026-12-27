// bots.js: players made of code, so an online room is never empty. One machine thinks for them and sends them along with its own player;
// everybody, that machine too, sees and fights them exactly like a person. If it leaves, the next one makes new ones.
"use strict";
const BOTN = ["Moth", "Sixpence", "Vesna", "Rot", "Candle", "Ivy", "Hex", "Noose", "Dahlia", "Ember", "Fable", "Wren"];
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
    Object.assign(this, { alive: true, hp: 100, ap: 50, inv: 1.5, dead: 0, T: null, see: false, seeT: 0, tT: 0, lT: rnd(0.15), path: [], pj: 0, best: 1e9, bt: 0, st: 0, sl: null, slT: 0, dash: 0, dN: 2, dT: 0, roll: 0, slide: 0, tk: null, bk: 0, rel: 0, cd: 0.6, burst: 0, stun: 0, dj: 1, jT: rnd(0.5, 2), side: Math.random() < 0.5 ? 1 : -1, sT: 1, by: "", ground: true, eT: 0, ex: 0, ey: 0, air: 0, lead: 0 });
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
        this.k++;
        this.hp = Math.min(100, this.hp + 40);
      }
    } else if (t === "D") this.send("Z", from, [0]);
    else if (t === "c") {
      this.sl = null;
      this.stun = 0.15;
    } else if (t === "x") this.sl = null;
    else if (t === "b") this.hurt(from, Math.random() < this.s * 0.5 ? 0 : clamp(+d[6] || 0, 0, 60), 0);
    else if (t === "h") {
      const q = BOTS.who(from);
      if (!q || !this.foe(q)) return;
      if (this.hurt(from, clamp(+d[0] || 0, 0, 95), d[1] | 0) && d.length > 5) {
        this.vel.set(clamp(+d[2] || 0, -30, 30), clamp(+d[3] || 0, -30, 16), clamp(+d[4] || 0, -30, 30));
        this.stun = Math.max(this.stun, Math.min(0.32, (+d[5] || 0) * 0.4));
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
      this.sl = null;
      this.send("k", 0, [from]);
    } else if (Math.random() < this.s * 0.3) this.dodge();
    return true;
  }
  dodge(x, z) {
    if (this.dN <= 0 || this.dash > 0 || this.stun > 0) return;
    if (x === undefined) (x = Math.cos(this.yaw) * this.side), (z = -Math.sin(this.yaw) * this.side), (this.side *= -1);
    const l = Math.hypot(x, z) || 1;
    this.dN--;
    this.dash = 0.17;
    this.inv = Math.max(this.inv, 0.1);
    this.dx = x / l;
    this.dz = z / l;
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
    for (const n of ["inv", "bk", "stun", "roll", "slide", "slT", "sT", "lead"]) if (this[n] > 0) this[n] -= dt;
    if (this.dN < 2 && (this.dT += dt) > 1.3) (this.dT = 0), this.dN++;
    const q = this.look(dt), x = q ? q.pos.x - this.pos.x : 0, z = q ? q.pos.z - this.pos.z : 1, y = q ? q.pos.y - this.pos.y : 0, l = Math.hypot(x, z) || 1;
    let wx = 0, wz = 0;
    const G_ = GUNS[this.gk], near_ = G_.pel || this.g.fist ? 3 : 7, far = G_.pel ? 8 : 17, fight = q && this.see && l < 45;
    if (this.stun <= 0 && q) {
      if (this.see && Math.abs(y) < 1.6 && l < far) {
        // circle, closer or further
        const k = l < near_ ? -0.7 : l > far * 0.7 ? 0.6 : 0;
        wx = (x / l) * k + (-z / l) * this.side;
        wz = (z / l) * k + (x / l) * this.side;
        if (this.wall || Math.random() < dt * 0.5) this.side *= -1;
        this.path.length = 0;
        this.bt = 0;
      } else [wx, wz] = this.walk(dt, q, x / l, z / l, l);
    } else if (this.stun <= 0) [wx, wz] = this.walk(dt, null, 0, 0, 0);
    for (const e of BOTS.L)
      if (e !== this && e.alive) {
        const a = this.pos.x - e.pos.x, b = this.pos.z - e.pos.z, w = a * a + b * b;
        if (w < 1.6 && w > 1e-4) (wx += (a / w) * 0.4), (wz += (b / w) * 0.4);
      }
    const wl = Math.hypot(wx, wz), top = (fight && l < far ? 8.4 : 10.6) + this.s * 1.4;
    if (wl > 1) (wx /= wl), (wz /= wl);
    if (this.dash > 0) {
      this.dash -= dt;
      this.vel.x = this.dx * 21;
      this.vel.z = this.dz * 21;
      if (this.dash <= 0) (this.vel.x *= 0.6), (this.vel.z *= 0.6);
    } else if (this.leap > 0) this.leap -= dt;
    else if (this.stun <= 0 && !(this.slide > 0)) {
      const k = 1 - Math.exp(-dt * (this.ground ? 10 : 3));
      this.vel.x += (wx * top - this.vel.x) * k;
      this.vel.z += (wz * top - this.vel.z) * k;
    }
    this.moves(dt, q, l, wx, wz, fight);
    this.vel.y -= 22 * dt;
    keepIn(this);
    const was = this.ground;
    moveBody(this, dt);
    if (this.ground) {
      this.dj = 1;
      this.tk = null;
      this.air = 0;
      if (!was && Math.hypot(this.vel.x, this.vel.z) > 7 && Math.random() < 0.18) this.roll = 0.44;
    } else this.air += dt;
    if (this.tk && (this.tk.t += dt) > this.tk.d) this.tk = null;
    if ((W.pool !== null && this.pos.y < W.pool) || this.pos.y < -8 || !Number.isFinite(this.pos.y)) {
      if (!Number.isFinite(this.pos.y + this.pos.x + this.pos.z)) this.pos.set(0, 3, 0);
      this.inv = 0;
      this.hurt(this.by && this.by !== this.id && Math.random() < 0.5 ? this.by : "", 999, 8);
      return;
    }
    // eyes and body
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
      this.yaw += wrapA(my - this.yaw) * (1 - Math.exp(-dt * 8));
      this.byaw = this.yaw;
      this.pit *= Math.exp(-dt * 6);
    }
    if (!(NET.over > 0)) this.attack(dt, q, x, y, z, l, fight);
  }
  // the showing off: jumps, turns, slides, dashes
  moves(dt, q, l, wx, wz, fight) {
    const sp = Math.hypot(this.vel.x, this.vel.z);
    if ((this.jT -= dt) > 0 || this.stun > 0 || this.sl) return;
    const m = Math.random();
    if (this.ground) {
      this.jT = rnd(0.5, lerp(2.6, 1.3, this.s));
      if (m < 0.45) (this.vel.y = 10.2), (this.ground = false), (this.jT = rnd(0.25, 0.6)), (this.ast = (Math.random() * 4) | 0);
      else if (m < 0.68 && sp > 7) (this.slide = 0.55), (this.vel.x *= 1.35), (this.vel.z *= 1.35);
      else if (m < 0.86 && (wx || wz)) this.dodge(wx, wz);
      else if (fight && l < 6 && this.sT <= 0) this.bk = rnd(0.25, 0.6);
    } else if (this.dj > 0) {
      this.dj--;
      this.vel.y = 9.4;
      this.tk = { n: pick([0, 1, 2, 3, 5, 6]), t: 0, d: 0.56 };
      this.jT = rnd(0.5, 1.4);
    } else this.jT = 0.2;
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
      const w = this.sl;
      w.t += dt;
      if (!w.hit && w.t > w.d * 0.25 && w.t < w.d * 0.65 && q && q.alive && l < 3.1 && Math.abs(y) < 2.2) {
        w.hit = 1;
        const v = l || 1;
        if (q.inv <= 0) this.send("h", q.id, [r2(lerp(16, 27, s)), 2, r2((x / v) * 5), 2.5, r2((z / v) * 5), 0.25]);
      }
      if (w.t >= w.d) {
        this.sl = null;
        if (l < 3.6 && w.k < 1 + s * 2 && Math.random() < 0.7) this.cut(w.k + 1, x, z, l);
        else this.sT = rnd(0.7, lerp(2.4, 1.1, s));
      }
      return;
    }
    if (fight && l < 3.8 && Math.abs(y) < 2 && this.sT <= 0 && this.bk <= 0 && this.seeT > 0.15) return this.cut(0, x, z, l);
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
  cut(k, x, z, l) {
    const C = this.g.combo || (BLADES[this.g.blade] || {}).combo || [[0, 0.3]], c = C[k % C.length];
    this.sl = { n: (this.g.fist || (BLADES[this.g.blade] || {}).fist) ? 5 : clamp(c[0] | 0, 0, 5), t: 0, d: clamp(c[1] || 0.3, 0.22, 0.5), k };
    const v = Math.min(13, l * 4.5);
    this.vel.x = (x / l) * v;
    this.vel.z = (z / l) * v;
  }
  // ---- the same row of numbers a person sends
  pack() {
    const a = this.alive, A = !a ? 0 : this.dash > 0 ? 2 : this.roll > 0 && this.ground ? 8 : this.slide > 0 && this.ground ? 1 : this.tk && !this.ground ? 5 : 0, w = this.sl,
      u = A === 5 ? this.tk.t / this.tk.d : A === 8 ? 1 - this.roll / 0.44 : 0;
    return [
      r2(this.pos.x), r2(this.pos.y), r2(this.pos.z), r2(wrapA(this.yaw)), r2(this.pit), r2(this.vel.x), r2(this.vel.y), r2(this.vel.z), A, r2(u), w ? w.n : -1, w ? r2(w.t / w.d) : 0,
      (this.ground ? 1 : 0) | (this.bk > 0 ? 2 : 0) | (this.lead > 0 && !w ? 4 : 0) | (a ? 8 : 0) | (this.rel > 0 ? 32 : 0) | (this.inv > 0.2 ? 256 : 0) | 512,
      Math.ceil(this.hp + this.ap), this.shots, Math.max(0, GK.indexOf(this.gk)), r2(wrapA(this.byaw)), A === 5 ? this.tk.n : this.ast | 0, a ? Math.ceil(this.ap) : 0, 100,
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
    const A = [{ id: NET.id(), pos: P.pos, vel: P.vel, alive: P.alive && state === "play" && !LIVE.on && !DU, inv: P.inv, tm: NET.tm }];
    for (const g of NET.G.values()) if (!this.is(g.id)) A.push({ id: g.id, pos: g.pos, vel: V3(g.S_[5], g.S_[6], g.S_[7]), alive: !g.off, inv: g.S_[12] & (256 | 128) ? 1 : 0, tm: g.tm });
    this.A_ = A.concat(this.L);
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
    this.set(n >= 8 ? 0 : n + 2 - (n % 2));
  },
};
