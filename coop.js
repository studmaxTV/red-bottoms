// coop.js: waves with friends. Every enemy lives on one player's machine, the one it is hunting; the others see a copy of it.
// One player runs the clock and the spawns. If that player leaves, pauses or dies out, the next one takes over.
"use strict";
const COOP = () => RD.mode === "coop",
  ONL = () => RD.mode === "brawl" || RD.mode === "coop";
const KD = [
  "hollow",
  "gun",
  "wolf",
  "eye",
  "silencer",
  "stray",
  "maw",
  "rattle",
  "demon",
  "hexer",
  "thorn",
  "rival",
  "bloodeye",
  "rider",
  "angel",
  "reaper",
  "queen",
  "man",
];
// what each kind has to say about itself so its copy moves the same way
const KF = {
  hollow: ["wind", "str"],
  gun: ["wind", "str"],
  wolf: ["wind", "bite", "bag"],
  eye: ["wind", "pit", "ram"],
  silencer: ["wind", "scr", "rip"],
  stray: ["wind", "sp"],
  maw: ["wind", "bite"],
  rattle: ["wind", "str", "down"],
  demon: ["wind", "mv", "chg", "jump"],
  hexer: ["wind", "md"],
  thorn: ["wind", "roll"],
  rival: ["wind", "dash", "gd"],
  bloodeye: ["wind", "pit", "beamT"],
  rider: ["sm", "mt", "sw"],
  angel: ["wind", "dv", "torn"],
  reaper: ["wind"],
  queen: ["wind"],
  man: ["wind", "dash", "gd", "ax"],
};
const TWK = ["none", "hunt", "blades", "air", "floor", "moon"];
const num = (v, a, b) => clamp(Number.isFinite(+v) ? +v : 0, a, b),
  i10 = (v) => Math.round((+v || 0) * 10),
  i100 = (v) => Math.round((+v || 0) * 100);
const WV = {
  F: new Map(),
  X: new Set(),
  c: 0,
  gid: 0,
  dir: "",
  rdy: 0,
  over: 0,
  down: 0,
  wipe: 0,
  sync: 0,
  rw: 0,
  bl: [],
  reset() {
    this.F.clear();
    this.X.clear();
    this.bl = [];
    this.rdy = this.down = this.wipe = this.rw = 0;
  },
  // ---- who is here
  act(g) {
    return performance.now() - g.fresh < 2500 && g.co && g.co[1] === this.gid && g.co[2] < 2;
  },
  up(g) {
    return this.act(g) && g.co[2] === 0 && !!(g.S_[12] & 8);
  },
  mates() {
    return [...NET.G.values()].filter((g) => this.up(g));
  },
  pc() {
    return 1 + [...NET.G.values()].filter((g) => this.act(g)).length;
  },
  isDir() {
    return this.dir === NET.id();
  },
  st() {
    return this.sync > 0 ? 4 : state === "play" ? 0 : state === "deal" ? 1 : state === "pause" ? 2 : 3;
  },
  me() {
    return { pos: P.pos, ok: state === "play" && P.alive };
  },
  // ---- sending
  row(e) {
    const f = KF[e.kd] || [],
      s = e.sl,
      o = [
        e.eid,
        KD.indexOf(e.kd),
        e.ep,
        i10(e.pos.x),
        i10(e.pos.y),
        i10(e.pos.z),
        i10(e.yaw * 10),
        i10(e.vel.x),
        i10(e.vel.y),
        i10(e.vel.z),
        Math.ceil(e.hp),
        Math.ceil(e.mx),
        (e.ground ? 1 : 0) | (e.mark ? 2 : 0) | (e.stun > 0 ? 4 : 0) | (e.wall ? 8 : 0) | (e.pinned ? 16 : 0) | (s ? 32 : 0),
        ...f.map((k) => i100(e[k])),
      ];
    if (e.kd === "maw") o.push(i10(e.hp3.x - e.pos.x), i10(e.hp3.y - e.pos.y), i10(e.hp3.z - e.pos.z));
    if (e.kd === "rival" || e.kd === "man")
      o.push(
        GIRLS.findIndex((g) => g.k === e.cfg.k),
        e.cfg.o | 0,
        GK.indexOf(e.gkk),
        e.dd ? i100(e.dd.x) : 0,
        e.dd ? i100(e.dd.z) : 0,
        e.boss ? 1 : 0,
      );
    if (s) o.push(s.n, i100(s.t), i100(s.d));
    return o;
  },
  head() {
    return [
      this.isDir() ? 1 : 0,
      this.gid,
      this.st(),
      RD.n,
      RD.s,
      RD.r,
      RD.loop,
      Math.max(0, TWK.indexOf(TW.k)),
      RD.on ? 1 : 0,
      Math.round(RD.t * 10),
      this.rdy,
      this.over,
      opt.diff,
    ];
  },
  mine() {
    return EN.filter((e) => !e.dead && !e.pup && e.eid);
  },
  // the room carries four kilobytes per player, so the oldest shots go first if it gets tight
  fit(o) {
    const len = () => JSON.stringify(o).length;
    while (len() > 3500 && o.e.some((e) => e[1] === "B"))
      o.e.splice(
        o.e.findIndex((e) => e[1] === "B"),
        1,
      );
    while (len() > 3500 && o.f.length > 4) o.f.pop();
    while (len() > 3700 && o.e.length) o.e.shift();
    return o;
  },
  shot(p, v, d, o) {
    if (!COOP() || !NET.room || o.echo || !o.src || o.src.net || o.src.pup) return;
    const s = [o.s ?? 0.1, o.r ?? 0.22, o.g || 0, o.l || 5, o.mk || "", o.ms || 1, ...(o.c || [1, 0.06, 0.12]).map(r2), o.heavy ? 1 : 0, o.fire ? 1 : 0],
      k = [o.src.eid || "", i10(p.x), i10(p.y), i10(p.z), r2(d)].join() + s.join();
    const b = this.bl.find((q) => q.k === k);
    const V = [i10(v.x), i10(v.y), i10(v.z)];
    if (b) b.v.push(...V);
    else this.bl.push({ k, h: [o.src.eid || "", i10(p.x), i10(p.y), i10(p.z), r2(d), ...s], v: V });
  },
  flush() {
    for (const b of this.bl) NET.send("B", 0, [b.h.length, ...b.h, ...b.v]);
    this.bl.length = 0;
  },
  // ---- hearing
  from(g, q) {
    if (Array.isArray(q.c) && q.c.length >= 13 && q.c.every(Number.isFinite)) {
      g.co = q.c;
    }
    if (!g.co || g.co[1] !== this.gid || g.co[3] !== RD.n || this.sync > 0 || state === "over" || (!RD.on && !g.co[8])) {
      g.list = null;
      return;
    }
    if (!Array.isArray(q.f)) return;
    g.list = new Set();
    for (const a of q.f.slice(0, 24)) {
      if (!Array.isArray(a) || a.length < 13 || typeof a[0] !== "string" || a[0].length > 14 || !a.slice(1).every(Number.isFinite) || !KD[a[1]]) continue;
      g.list.add(a[0]);
      this.row_in(g, a);
    }
  },
  row_in(g, a) {
    const id = a[0];
    if (this.X.has(id) || !RD.on) return null;
    let e = this.F.get(id);
    const ep = a[2];
    if (e && !e.pup) {
      if (ep > e.ep || (ep === e.ep && g.id < NET.id())) this.toPup(e, g.id);
      else return e;
    }
    if (!e) {
      if (EN.length > 30) return null;
      const x = a.slice(13 + (KF[KD[a[1]]] || []).length);
      let cfg;
      if (KD[a[1]] === "rival" || KD[a[1]] === "man") {
        const b = GIRLS[num(x[0], 0, GIRLS.length - 1) | 0] || GIRLS[0],
          c = ready(b) ? b : GIRLS[0],
          o = num(x[1], 0, 2) | 0;
        cfg = { ...c, o: A[skinId({ k: c.k, o })] ? o : 0, bs: num(x[5], 0, 1) };
      }
      e = makeFoe(KD[a[1]], V3(a[3] / 10, a[4] / 10, a[5] / 10), cfg);
      if (cfg && GK[x[2]] && GK[x[2]] !== e.gkk) {
        e.gkk = GK[x[2]];
        arm(e.rig, e.gkk, e.cfg);
        e.rearm();
        e.gn = GUNS[e.gkk];
      }
      e.eid = id;
      e.ep = ep;
      this.F.set(id, e);
      EN.push(e);
      this.toPup(e, g.id);
      ink(e.c(), 14, 3);
      if (e.boss) HD.boss = e;
    }
    if (ep < e.ep || (e.own !== g.id && ep === e.ep)) return e;
    if (ep > e.ep) e.pos.lerp(t1.set(a[3] / 10, a[4] / 10, a[5] / 10), 0.5);
    e.own = g.id;
    e.ep = ep;
    e.tx = 0;
    e.at = performance.now();
    e.net_ = a;
    e.hp = num(a[10], 0, 1e6);
    e.mx = Math.max(1, num(a[11], 1, 1e6));
    e.mark = a[12] & 2 ? 1 : e.mark;
    return e;
  },
  got(g, t, d) {
    if (!Array.isArray(d) || !d.every((v) => Number.isFinite(v) || (typeof v === "string" && v.length < 20))) return;
    if (t === "p") return g.pw(d[0] | 0);
    if (t === "R") {
      if (!g.off) return;
      return;
    }
    if (!g.co || g.co[1] !== this.gid) return;
    if (t === "F") {
      const e = this.F.get(d[0]);
      if (!e || e.pup || e.dead || (state !== "play" && state !== "pause")) return;
      const f = d[2] | 0,
        dir = V3(num(d[3], -1, 1), num(d[4], -1, 1), num(d[5], -1, 1));
      if (DU && DU.e === e) return;
      e.by = g.id;
      this.rm = 1;
      e.hit(num(d[1], 0, 9999), dir, { gun: f & 1, mel: f & 2, head: !!(f & 4), ex: f & 8, fin: f & 16, sl: f & 32 ? 0 : undefined, big: f & 64, tap: f & 128, rm: 1 });
      this.rm = 0;
      if (!e.dead) {
        if (d[9] > 0 && !e.big && !e.heavy) {
          e.vel.set(num(d[6], -40, 40), num(d[7], -40, 40), num(d[8], -40, 40));
          e.stun = Math.max(e.stun, num(d[9], 0, 1.8));
          if (d[10] > 0) e.fly = 0.6;
        }
        // it turns on whoever is hurting it, if they are closer
        if (!e.boss && this.up(g) && this.calm(e) && G.time - (e.got_ || -9) > 3 && g.pos.distanceTo(e.pos) < P.pos.distanceTo(e.pos) * 0.7) this.give(e, g);
      }
      e.by = null;
    } else if (t === "X") {
      const id = String(d[0]),
        e = this.F.get(id);
      if (this.X.has(id)) return;
      this.X.add(id);
      if (e && !e.dead) {
        this.unPup(e);
        e.by = String(d[1]);
        e.xq = 1;
        if (e.life) e.life = 0;
        const f = d[2] | 0;
        e.pop = 0;
        e.hp = 0;
        e.die(V3(num(d[3], -1, 1), num(d[4], -1, 1), num(d[5], -1, 1)), { head: !!(f & 4), ex: f & 8, fin: f & 16, sl: f & 32 ? 0 : undefined });
      }
    } else if (t === "S") {
      if (d[2] !== RD.n || !RD.on || EN.length > 24) return;
      const k = KD[d[0]];
      if (k && ((d[0] | 0) < 11 || k === "man")) spawn(k);
    } else if (t === "T") {
      if (d[0] !== RD.n) return;
      const a = d.slice(1);
      if (typeof a[0] !== "string" || !KD[a[1]] || this.X.has(a[0])) return;
      const e = this.row_in(g, a);
      if (e && e.pup && e.ep <= a[2]) {
        e.ep = a[2] + 1;
        this.unPup(e);
      }
    } else if (t === "B") {
      if (state !== "play" || BL.length > 90) return;
      const n = d[0] | 0,
        h = d.slice(1, 1 + n),
        v = d.slice(1 + n);
      if (n < 16 || h.length < n) return;
      const src = this.F.get(h[0]) || null,
        mk = ["skullshot", "cross", "thornsp"].includes(h[9]) ? h[9] : undefined;
      for (let i = 0; i + 2 < v.length && i < 120; i += 3) {
        const b = bolt(
          V3(h[1] / 10, h[2] / 10, h[3] / 10),
          V3(num(v[i] / 10, -90, 90), num(v[i + 1] / 10, -90, 90), num(v[i + 2] / 10, -90, 90)),
          num(h[4], 0, 40),
          {
            echo: 1,
            src,
            s: num(h[5], 0.02, 0.6),
            r: num(h[6], 0.05, 1.2),
            g: num(h[7], 0, 30),
            l: num(h[8], 0.1, 6),
            mk,
            ms: num(h[10], 0.3, 3),
            c: [num(h[11], 0, 1), num(h[12], 0, 1), num(h[13], 0, 1)],
            heavy: h[14] ? 1 : 0,
            fire: h[15] ? 1 : 0,
          },
        );
        if (b && b.m && mk === "cross") b.m.up.set(0, 1, 0);
      }
    }
  },
  // ---- ownership
  calm(e) {
    return !(
      e.wind > 0 ||
      e.sl ||
      e.str > 0 ||
      e.bite > 0 ||
      e.chg > 0 ||
      e.dv > 0 ||
      e.beamT > 0 ||
      e.n > 0 ||
      e.b > 0 ||
      e.jump ||
      e.ram > 0 ||
      e.roll > 0 ||
      e.scr > 0 ||
      e.ax > 0 ||
      e.stun > 0 ||
      e.pinned ||
      (DU && DU.e === e)
    );
  },
  give(e, g) {
    NET.send("T", g.id, [RD.n, ...this.row(e)]);
    this.toPup(e, g.id);
    e.ep++;
    e.tx = performance.now();
    e.at = e.tx;
  },
  toPup(e, own) {
    e.pup = 1;
    e.own = own;
    e.at = performance.now();
    e.stun = 0;
    e.wind = 0;
    e.fly = 0;
    e.pin = 0;
    e.pinned = 0;
    e.jump = 0;
    e.sl = null;
    e.canClash = () => false;
    e.go = () => {};
    e.face = function (dt) {
      const n = this.net_;
      if (n) this.yaw += wrapA(n[6] / 100 - this.yaw) * (1 - Math.exp(-dt * 16));
    };
    e.phys = function (dt) {
      const n = this.net_;
      if (!n) return;
      const u = Math.min(0.18, (performance.now() - this.at) / 1000);
      t2.set(n[3] / 10 + (n[7] / 10) * u, n[4] / 10 + (n[8] / 10) * u, n[5] / 10 + (n[9] / 10) * u);
      if (this.pos.distanceToSquared(t2) > 49) this.pos.copy(t2);
      else this.pos.lerp(t2, 1 - Math.exp(-dt * 15));
      this.ground = !!(n[12] & 1);
      this.wall = n[12] & 8 ? this.wall || { x: 0, z: 0, top: 99 } : null;
    };
    e.hit = function (d, dir, o = {}) {
      if (this.dead || this.pop > 0.25) return;
      if (this.rig && dir) {
        const c = Math.cos(this.yaw),
          s = Math.sin(this.yaw);
        this.rig.jolt(dir.x * c - dir.z * s, 0, dir.x * s + dir.z * c, Math.min(46, 8 + d * 0.55) * (o.gun && d < 30 ? 0.7 : 1));
      }
      if (this.guard && this.guard(o, dir)) {
        AU.play("clang", 0.5, 1.2, this.pos);
        sparks(o.p || this.c(), 8);
      }
      this.fl = 1;
      blood(o.p || this.c(), o.sl !== undefined ? 16 : o.big ? 12 : 4, dir);
      if (o.gun && !o.qt) AU.play(o.head ? snd("headshot", "hit") : snd("bullet_hit", "hit"), 0.4, 1.1, this.pos);
      HD.dmg(this, Math.min(d, this.mx), o);
      stats.dmg += d;
      const q = this.q_ || (this.q_ = { d: 0, f: 0 });
      q.d += d;
      q.f |= (o.gun ? 1 : 0) | (o.mel ? 2 : 0) | (o.head ? 4 : 0) | (o.ex ? 8 : 0) | (o.fin ? 16 : 0) | (o.sl !== undefined ? 32 : 0) | (o.big ? 64 : 0) | (o.tap ? 128 : 0);
      q.v = dir ? dir.clone() : V3(0, 1, 0);
    };
    e.tick = pupTick;
  },
  unPup(e) {
    for (const k of ["canClash", "go", "face", "phys", "hit", "tick"]) delete e[k];
    e.pup = 0;
    e.own = "";
    e.q_ = null;
    e.tx = 0;
    e.wall = null;
    e.stun = 0;
    e.wind = 0;
    e.sl = null;
    e.cd = Math.max(e.cd, 0.5);
    e.best = 1e9;
    e.bt = 0;
    e.node = -1;
    e.got_ = G.time;
    for (const k of ["str", "bite", "chg", "jump", "dv", "beamT", "ram", "roll", "scr", "dash", "n", "b", "ax"]) if (e[k]) e[k] = 0;
    if (e.kd === "maw") e.jt = rnd(5, 9);
    if (e.kd === "rider") {
      e.mode = "run";
      e.mt = 2;
    }
  },
  // ---- the clock. Runs on every machine, 60 times a second
  tick(raw) {
    if (!COOP() || !NET.room) return;
    const now = performance.now(),
      me = NET.id(),
      G_ = [...NET.G.values()];
    for (const g of G_) {
      if (g.co && g.off && !g.wo && g.co[2] === 0 && state === "play" && !(g.S_[12] & 8)) HD.feed(g.nm + " is down");
      g.wo = g.off;
    }
    // whose clock counts: the newest game, then the lowest name
    let best = null;
    for (const g of G_)
      if (g.co && g.co[0] && now - g.fresh < 2500 && g.co[2] < 2 && (!best || g.co[1] > best.co[1] || (g.co[1] === best.co[1] && g.id < best.id))) best = g;
    if (this.sync > 0) {
      this.sync -= raw;
      if (best) {
        this.gid = best.co[1];
        this.dir = best.id;
        this.sync = 0;
        this.follow(best, 1);
      } else if (this.sync <= 0 && !G_.some((g) => g.co && g.co[2] === 4 && now - g.fresh < 2500 && g.id < me)) {
        this.gid = this.want || 1;
        this.dir = me;
        this.sync = 0;
        toStage(+(window.__s || 0));
      } else if (this.sync <= 0) this.sync = 0.5;
      return;
    }
    if (state === "over" || state === "menu" || state === "load") return;
    if (best && best.co[1] > this.gid) {
      this.gid = best.co[1];
      this.dir = best.id;
      this.follow(best, 1);
    } else if (this.isDir()) {
      if (best && best.co[1] === this.gid && best.id < me) this.dir = best.id;
      else if (state === "pause") {
        const o = G_.find((g) => this.act(g));
        if (o) this.dir = "";
      }
    } else if (best && best.co[1] === this.gid) this.dir = best.id;
    else if (state !== "pause" || !G_.some((g) => this.act(g))) {
      const o = G_.filter((g) => this.act(g))
        .map((g) => g.id)
        .sort()[0];
      if (!o || me < o) {
        this.dir = me;
        RD.sp = Math.max(RD.sp, 1);
        if (RD.boss) RD.bw = EN.some((e) => e.boss && !e.dead) ? 0 : Math.max(RD.bw, 1);
      }
    }
    if (!this.isDir()) {
      if (best && best.id === this.dir) this.follow(best);
    } else if (!RD.on && RD.rest <= 0) {
      const w = G_.filter((g) => this.act(g) && !(g.co[3] === RD.n && (g.co[10] || (g.co[8] === 1 && g.co[2] === 0 && 0))));
      this.rw += raw;
      if ((this.rdy && !w.length) || this.rw > 25) {
        this.rw = 0;
        if (state === "deal") take(-1, 1);
        if (state === "play") advReal();
      }
    }
    // everybody down at once is the end
    const mates = this.mates();
    if (state === "play" && !P.alive) {
      this.down += raw;
      if (!mates.length && this.down > 2 && (this.isDir() || this.dir === "")) {
        this.over = 1;
        this.wipe += raw;
        if (this.wipe > 0.6) {
          NET.push();
          endGame(false);
          return;
        }
      }
      if (RD.on && mates.length && this.down > 10) this.back();
    } else {
      this.down = 0;
      if (state === "play") this.over = 0;
    }
    if (state !== "play" && state !== "pause") return;
    // cannot fight: hand your enemies to somebody who can
    const F = this.mine();
    if (mates.length && (state === "pause" || (!P.alive && this.down > 0.5)))
      for (const e of F) {
        if (DU && DU.e === e) continue;
        this.give(e, mates.slice().sort((a, b) => a.pos.distanceToSquared(e.pos) - b.pos.distanceToSquared(e.pos))[0]);
      }
    else if (state === "play")
      for (const e of F)
        if (e.boss && mates.length && G.time - (e.got_ ?? (e.got_ = G.time)) > 13 && this.calm(e)) {
          e.got_ = G.time;
          this.give(e, pick(mates));
        }
    // copies nobody answers for
    for (const e of [...this.F.values()]) {
      if (!e.pup || e.dead) continue;
      const g = NET.G.get(e.own),
        quiet = now - e.at;
      if (e.tx) {
        if (now - e.tx > 1500) {
          e.ep += 2;
          this.unPup(e);
        }
      } else if (g && now - g.fresh < 700 && g.list && !g.list.has(e.eid) && quiet > 900) {
        this.F.delete(e.eid);
        const i = EN.indexOf(e);
        if (i >= 0) EN.splice(i, 1);
        ink(e.c(), 14, 3);
        e.remove();
      } else if (quiet > 1800 && this.isDir()) {
        e.ep += 2;
        this.unPup(e);
      }
    }
  },
  // copy the round of whoever keeps the clock
  follow(g, fresh) {
    const c = g.co;
    this.dir = g.id;
    opt.diff = num(c[12], 0, 2) | 0;
    if (c[11] && !fresh) {
      if (state === "play" && !P.alive) endGame(false);
      return;
    }
    const s = num(c[4], 0, 6) | 0,
      r = num(c[5], 0, 2) | 0;
    if (fresh || c[3] !== RD.n) {
      if (!fresh && c[3] < RD.n) return;
      if (state === "deal") take(-1, 1);
      if (state !== "play" && state !== "pause") return;
      const S = STAGES[s],
        nw = fresh || W.map !== S.m;
      RD.s = s;
      RD.r = r;
      RD.loop = num(c[6], 0, 99) | 0;
      RD.n = Math.max(0, (c[3] | 0) - 1);
      RD.rest = 0;
      if (nw) {
        clearWorld();
        if (W.map !== S.m) loadMap(SC, S.m);
        this.G_();
        place();
        HD.title(MAPS[S.m].n);
      } else if (EN.length) clearFoes();
      if (!P.alive) this.back(1);
      startRound(TWK[num(c[7], 0, 5) | 0]);
      RD.t = c[9] / 10;
      if (!c[8]) {
        RD.on = false;
        this.rdy = 1;
      }
      return;
    }
    if (RD.on && !c[8]) endRound();
    if (RD.on && Math.abs(RD.t - c[9] / 10) > 0.7) RD.t = c[9] / 10;
  },
  G_() {
    for (const g of NET.G.values()) SC.add(g.g);
  },
  // back on your feet next to a friend
  back(full) {
    const m = this.mates()[0],
      hp = full ? hpMax() : Math.round(hpMax() * 0.7);
    LIVE.dress();
    resetP();
    P.hp = hp;
    if (m) P.pos.copy(m.pos).add(V3(rnd(-2, 2), 0, rnd(-2, 2)));
    else {
      const s = W.M.spawn;
      P.pos.set(s[0], 6, s[1]);
    }
    const n = navAt(P.pos, 0);
    if (n >= 0) P.pos.set(NV.L[n].x, NV.L[n].y + 0.05, NV.L[n].z);
    P.op.copy(P.pos);
    P.rp.copy(P.pos);
    P.inv = 2;
    this.down = 0;
    RG.hid.fill(0);
    dress();
    ring(chest(), 3, [1, 0.2, 0.3], 0.4, 0);
    AU.play("bell", 0.6, 1.3);
  },
  // spawns go to whoever has the fewest enemies on them
  spawn(k) {
    const m = this.mates(),
      n = new Map([[NET.id(), this.mine().length + (P.alive ? 0 : 99)]]);
    for (const g of m) n.set(g.id, [...this.F.values()].filter((e) => e.pup && !e.dead && e.own === g.id).length + (g.due > G.time ? 1 : 0));
    let b = NET.id(),
      bn = 1e9;
    for (const [id, c] of n)
      if (c < bn) {
        bn = c;
        b = id;
      }
    if (b === NET.id()) return spawn(k);
    NET.G.get(b).due = G.time + 0.5;
    NET.send("S", b, [KD.indexOf(k), 0, RD.n]);
    return null;
  },
  out() {
    for (const e of this.F.values()) {
      const q = e.q_;
      if (!q || !e.pup) continue;
      const k = e.kv || null,
        v = q.v || V3();
      NET.send("F", e.own, [e.eid, Math.round(q.d), q.f, r2(v.x), r2(v.y), r2(v.z), ...(k ? [r2(k.x), r2(k.y), r2(k.z), r2(k.s), k.f] : [])]);
      e.q_ = null;
      e.kv = null;
    }
    this.flush();
  },
  board() {
    const now = G.time;
    return [
      { n: NET.nm || ME.n, me: 1, k: P.alive ? Math.ceil(P.hp + P.ap) : "Back in " + Math.max(1, Math.ceil(10 - this.down)) },
      ...[...NET.G.values()]
        .filter((g) => g.co)
        .map((g) => ({
          n: g.nm || "Someone",
          k: g.co[2] === 2 ? "Away" : g.co[2] === 1 ? "Deal" : g.co[2] > 2 ? "Joining" : g.S_[12] & 8 ? Math.ceil(g.hp) : "Down",
        })),
    ];
  },
  died(e, dir, o) {
    if (!COOP() || !e.eid) return;
    this.X.add(e.eid);
    if (e.xq) return;
    const f = (o.head ? 4 : 0) | (o.ex ? 8 : 0) | (o.fin ? 16 : 0) | (o.sl !== undefined ? 32 : 0);
    NET.send("X", 0, [e.eid, e.by || NET.id(), f, r2(dir.x), r2(dir.y), r2(dir.z)]);
  },
  // was it you?
  my(e) {
    return !COOP() || (e.by || NET.id()) === NET.id();
  },
  tag(e) {
    if (!COOP() || !NET.room || e.net || e.eid) return;
    e.eid = NET.id().slice(0, 6) + (++this.c).toString(36);
    e.ep = 1;
    this.F.set(e.eid, e);
  },
};
function pupTick(dt) {
  const n = this.net_;
  if (!n) {
    return false;
  }
  // whatever pushed this copy belongs on the machine it lives on
  if ((this.stun > 0 || this.pin > 0 || this.fly > 0) && !(n[12] & 4 && this.sn_)) {
    this.kv = { x: this.vel.x, y: this.vel.y, z: this.vel.z, s: Math.max(this.stun, this.pin, 0.3), f: this.fly > 0 ? 1 : 0 };
    if (!this.q_) this.q_ = { d: 0, f: 0, v: V3() };
  }
  this.pin = 0;
  this.fly = 0;
  this.slam = 0;
  const f = KF[this.kd] || [];
  if (this.un !== n) {
    this.un = n;
    f.forEach((k, i) => {
      this[k] = n[13 + i] / 100;
    });
    let j = 13 + f.length;
    if (this.kd === "maw") {
      this.nh = V3(n[j] / 10, n[j + 1] / 10, n[j + 2] / 10);
      j += 3;
    }
    if (this.kd === "rival" || this.kd === "man") {
      this.dd = V3(n[j + 3] / 100, 0, n[j + 4] / 100);
      j += 6;
    }
    this.sl = n[12] & 32 ? { n: n[j] | 0, t: n[j + 1] / 100, d: Math.max(0.1, n[j + 2] / 100), hit: 1, wv: 1 } : null;
    if (this.kd === "wolf") {
      if (this.bag <= -1) {
        this.bag = 0;
        this.burst();
      } else this.bag = Math.max(0.5, this.bag);
    }
    if (this.kd === "angel" && this.torn && !this.tn_) {
      this.tn_ = 1;
      this.hds[0].visible = false;
      this.sk.visible = true;
    }
    if (this.kd === "rider") this.mode = this.sm > 0.5 ? "run" : "stop";
  } else if (this.sl) this.sl.t += dt;
  this.vel.set(n[7] / 10, n[8] / 10, n[9] / 10);
  this.stun = n[12] & 4 ? 0.05 + dt : 0;
  this.sn_ = this.stun > 0;
  this.pinned = 0;
  this.pop = dt + 1e-9;
  this.cd = 9;
  this.jt = 9;
  this.dodge = 9;
  this.esc = 0;
  this.bt = 0;
  if (this.kd === "rattle" && this.down <= 0) this.down = 0;
  const r = this.constructor.prototype.tick.call(this, dt);
  this.pop = 0;
  this.stun = 0;
  return r;
}
// what a copy is looking at
const eyeOn = (e) => {
  if (!e.pup) return chest();
  const g = NET.G.get(e.own);
  return g ? chestEye(g) : chest();
};
