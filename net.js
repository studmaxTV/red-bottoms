// net.js: online matches. Everyone sends where they are and what they did about 20 times a second.
// You decide when you got hurt; the attacker only claims it. Events ride along in a short replay list, so a lost message costs nothing.
"use strict";
const VER = 47,
  DUO = () => NET.code[0] === "D",
  WINS = () => (DUO() ? 5 : TEAM() ? 15 : NET.code[0] === "H" ? 3 : 10),
  r2 = (v) => Math.round(v * 100) / 100;
const lcg = (s) => () => {
  s = (s * 48271) % 2147483647;
  return s / 2147483647;
};
// same calls as the artifact room, over a BroadcastChannel: used when the game runs from a plain folder with two tabs
function tabRoom() {
  const id = Math.random().toString(36).slice(2, 12),
    mk = (nm) => {
      const ch = new BroadcastChannel("rb-" + nm),
        M = new Map();
      let me = {},
        hs = [];
      const fire = () => {
          for (const h of hs) h({ peers: [...M.values()] });
        },
        say = () => ch.postMessage({ i: id, p: me });
      M.set(id, { peer: id, sameTab: true, isMe: true, presence: {}, updatedAt: Date.now() });
      ch.onmessage = (e) => {
        const m = e.data;
        if (m.bye) {
          M.delete(m.i);
          fire();
          return;
        }
        const n = !M.has(m.i);
        M.set(m.i, { peer: m.i, sameTab: false, isMe: false, presence: m.p, updatedAt: Date.now() });
        if (n) say();
        fire();
      };
      const t = setInterval(() => {
        say();
        for (const [k, v] of M)
          if (k !== id && Date.now() - v.updatedAt > 5000) {
            M.delete(k);
            fire();
          }
      }, 1500);
      say();
      return {
        name: nm,
        peers: () => [...M.values()],
        presence(p) {
          me = { ...me, ...p };
          for (const k in me) if (me[k] === null) delete me[k];
          M.get(id).presence = me;
          say();
          return Promise.resolve();
        },
        onPeers(h) {
          hs.push(h);
          setTimeout(fire, 0);
          return () => {
            hs = hs.filter((x) => x !== h);
          };
        },
        connected: () => true,
        async leave() {
          clearInterval(t);
          ch.postMessage({ i: id, bye: 1 });
          ch.close();
        },
      };
    };
  const L = mk("lobby");
  return { ...L, join: async (n) => mk(n) };
}
const NET = {
  base: null,
  room: null,
  me: "",
  code: "",
  ev: [],
  seq: 0,
  G: new Map(),
  k: 0,
  d: 0,
  gn: 0,
  shots: 0,
  out: new Map(),
  tk: 0,
  over: 0,
  solo: 0,
  nm: SAVE.get("name", ""),
  state: "idle",
  async open() {
    if (this.base || this.tried) return this.base;
    this.tried = 1;
    try {
      if (typeof Peer === "function" && window.RTCPeerConnection) this.base = p2pDoor();
      else if (window.claude && window.claude.use)
        this.base = await Promise.race([window.claude.use("room"), new Promise((r) => setTimeout(() => r(null), 20000))]);
      else if (/^(localhost|127\.|$)/.test(location.hostname) && window.BroadcastChannel) this.base = tabRoom();
    } catch (e) {
      console.log("room", e.message);
    }
    if (!this.base) this.tried = 0;
    else {
      this.base.presence({ v: VER }).catch(() => {});
      this.base.onPeers(
        () => drawLobby(),
        () => {
          this.dead = 1;
          drawLobby();
        },
      );
    }
    return this.base;
  },
  rooms() {
    const m = {};
    if (this.base)
      for (const p of this.base.peers()) {
        const c = p.presence && p.presence.rm;
        if (typeof c === "string" && /^[A-Z0-9]{4}$/.test(c) && !p.sameTab) m[c] = (m[c] || 0) + 1;
      }
    return Object.entries(m)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  },
  async join(code) {
    if (!this.base) throw Error("offline");
    await this.leave();
    this.room = await this.base.join("v" + VER + "-" + code.toLowerCase());
    const m = this.room.peers().find((p) => p.sameTab);
    this.code = code;
    this.me = m ? m.peer : "";
    this.G.clear();
    this.ev = [];
    this.seq = 0;
    this.k = this.d = this.gn = this.shots = this.over = 0;
    this.pn = -1;
    this.tm = this.full = 0;
    this.lad = null;
    this.wt = "";
    BOTS.reset();
    this.t0 = Date.now();
    this.uns = this.room.onPeers(
      (c) => this.hear(c.peers),
      () => {
        if (ONL()) {
          HD.toast("Connection lost");
          menu();
        }
      },
    );
    this.base.presence({ rm: code }).catch(() => {});
  },
  async leave() {
    const r = this.room;
    if (!r) return;
    this.room = null;
    this.uns && this.uns();
    for (const g of this.G.values()) this.drop(g);
    this.G.clear();
    $("tags").replaceChildren();
    $("wtg").classList.remove("on");
    this.base && this.base.presence({ rm: null }).catch(() => {});
    try {
      await r.leave();
    } catch {}
  },
  drop(g) {
    const i = EN.indexOf(g);
    if (i >= 0) EN.splice(i, 1);
    g.remove();
    g.tag && g.tag.remove();
  },
  send(t, to, d) {
    this.ev.push([++this.seq, t, to, d, Date.now()]);
    BOTS.from(this.id(), t, to, d);
  },
  id() {
    return this.me || (this.me = ((this.room ? this.room.peers() : []).find((p) => p.sameTab) || {}).peer || "");
  },
  map(gn) {
    if (DUO()) {
      const i = CODE.indexOf(this.code[1]),
        n = MAPK.length,
        L = MAPL();
      if (i >= 0) return i < n ? MAPK[i] : L[((i - n) * 5 + gn * 4) % L.length];
    }
    let h = 7;
    for (const c of this.code) h = (h * 31 + c.charCodeAt(0)) % 9973;
    const L = MAPL();
    return L[(h + gn * 4) % L.length];
  },
  // ---- what comes in
  hear(ps) {
    if (!this.room) return;
    const seen = new Set();
    for (const p of BOTS.spread(ps)) {
      if (p.sameTab) {
        this.me = p.peer;
        continue;
      }
      const q = p.presence;
      if (!q || !Array.isArray(q.s) || !Array.isArray(q.m) || !q.s.every(Number.isFinite) || q.s.length < 18) continue;
      seen.add(p.peer);
      if (!p.bot) clockFrom(p.peer, q.t);
      let g = this.G.get(p.peer);
      const gi = girlI(clamp(q.m[1] | 0, 0, GIRLS.length - 1));
      const ot = clamp(q.m[5] | 0, 0, 2),
        bi = clamp(q.m[6] | 0, 0, BK.length - 1),
        cc = cpNet(p.peer, q.m[7]),
        lk = gi + "." + ot + "." + bi + "." + cc;
      if (g && g.lk !== lk) {
        this.drop(g);
        this.G.delete(p.peer);
        g = null;
      }
      if (!g) {
        if (state === "load" || !ONL() || this.G.size > 15) continue;
        g = new Ghost(p.peer, gi, q.s, ot, bi, cc);
        g.lk = lk;
        g.bot = p.bot ? 1 : 0;
        g.seq = Array.isArray(q.e) && q.e.length ? +q.e[q.e.length - 1][0] || 0 : 0;
        this.G.set(p.peer, g);
        if (!p.bot && this.t0 < Date.now() - 1500) HD.feed(cleanName(q.m[0]) + " joined");
      }
      g.nm = cleanName(q.m[0]);
      g.tm = TEAM() ? clamp(q.g | 0, 0, 2) : 0;
      if (!COOP()) sideOf(g);
      skinHear(g, q.w);
      g.k = clamp(q.m[2] | 0, 0, 99);
      g.d = clamp(q.m[3] | 0, 0, 99);
      g.gn = clamp(q.m[4] | 0, 0, 99999);
      g.at = performance.now();
      if (g.sn !== q.n) {
        g.sn = q.n;
        g.fresh = performance.now();
        g.push(q.s);
        if (COOP()) WV.from(g, q);
      }
      if (Array.isArray(q.e))
        for (const e of q.e)
          if (Array.isArray(e) && e[0] > g.seq) {
            g.seq = e[0];
            try {
              if (e[2] === this.me || e[2] === 0) this.got(g, String(e[1]), e[3]);
            } catch (x) {
              console.log("ev", x.message);
            }
          }
    }
    for (const [k, g] of this.G)
      if (!seen.has(k)) {
        if (!g.bot) HD.feed((g.nm || "Someone") + " left");
        if (DU && DU.e === g) {
          DU = null;
          HD.duel(0);
        }
        this.drop(g);
        this.G.delete(k);
      }
  },
  got(g, t, d) {
    if (!Array.isArray(d) || !d.every((v) => Number.isFinite(v) || typeof v === "string")) return;
    if (t === "m") return tomHear(g, d);
    if (COOP()) return WV.got(g, t, d);
    const V = (i) => V3(clamp(d[i], -200, 200), clamp(d[i + 1], -60, 120), clamp(d[i + 2], -200, 200));
    if (t === "h") {
      if (!foeOf(g)) return;
      if (!P.alive || state !== "play" || DU) return;
      const dm = clamp(+d[0], 0, 95),
        f = d[1] | 0,
        gun = f & 1,
        win = G.time - P.blockT < 0.3 || has("tongue");
      // a swinging blade swats bullets from the front. They get told, so both screens agree
      if (gun && !(f & 2) && P.inv <= 0 && facing(g.pos) > 0.1 && swat(dm)) {
        swatFx(chest().addScaledVector(t1.subVectors(g.pos, P.pos).setY(0).normalize(), 0.7));
        this.send("w", g.id, [1]);
        return;
      }
      // a clean parry on a bullet sends a real one back at them
      if (gun && P.block && win && facing(g.pos) > 0.1 && P.inv <= 0) {
        const o = chest().addScaledVector(flat(), 0.6),
          b = bolt(o, g.c().sub(o).normalize().multiplyScalar(42), Math.max(14, dm), { src: g, s: 0.12 });
        if (b) parry(b);
        return;
      }
      if (hurtP(f & 8 ? 999 : dm, g.pos, { src: g, raw: 1, push: 0, heavy: !!(f & 8) }) && P.alive && d.length > 5 && !P.sigA) {
        const s = clamp(+d[5], 0, 1.5);
        if (G.time - (this.kt || -9) > 0.12) {
          this.kt = G.time;
          P.vel.set(clamp(d[2], -30, 30), clamp(d[3], -30, 16), clamp(d[4], -30, 30));
          if (P.vel.y > 1) {
            P.ground = false;
            P.air = 1;
          }
          P.rail = null;
          if (s > 0.3 && G.time - (this.st || -9) > 1.1) {
            this.st = G.time;
            P.stunT = Math.min(0.32, s * 0.4);
            P.slash = null;
          }
        }
      }
    } else if (t === "c") {
      if (P.alive && !DU && G.time - (g.clT || -9) > 0.35) {
        this.mute = 1;
        clash(g);
        this.mute = 0;
      }
    } else if (t === "k") {
      g.die_();
      const me = d[0] === this.me;
      if (me) {
        if (this.code[0] !== "H") this.k++; // in The Games only rounds count
        AU.play("bell", 0.6, 1.6);
        HD.banner("You got " + g.nm, "clear");
        stats.kills++;
        P.hp = Math.min(hpMax(), P.hp + 40);
        style("Kill", 160);
        flair();
        FXV.stop = 0.05;
      }
      const by = me ? "You" : d[0] === "" ? "" : (this.G.get(d[0]) || {}).nm;
      HD.feed(by ? by + " killed " + g.nm : g.nm + " died");
    } else if (t === "b") {
      if (!P.alive || DU) return;
      const b = bolt(V(0), V(3), clamp(+d[6], 1, 60), { src: g, s: 0.14, home: 16 });
      if (b) {
        b.rally = clamp(d[7] | 0, 1, 12);
        AU.play("clang", 0.7, 1 + 0.09 * b.rally, g.pos);
        HD.rally(b.rally * 2 - 1);
      }
    } else if (t === "D") {
      if (!P.alive || state !== "play" || P.rel > 9) return this.send("Z", g.id, [0]);
      if (DU && DU.e !== g) return this.send("Z", g.id, [0]);
      if (DU && DU.e === g && DU.host && this.id() < g.id) return;
      startDuel(g, { seed: clamp(d[0] | 0, 1, 2147483646), n: clamp(d[1] | 0, 3, 4), c: V(2), a: +d[5] + Math.PI, host: false });
    } else if (t === "q") {
      if (DU && DU.e === g) {
        (DU.q = DU.q || {})[d[0] | 0] = [+d[1], clamp(+d[2], 0, 100)];
      }
    } else if (t === "r") {
      if (DU && DU.e === g && !DU.host) (DU.rs = DU.rs || {})[d[0] | 0] = [d[1] | 0, clamp(+d[2], 0, 100), clamp(+d[3], 0, 100)];
    } else if (t === "w") {
      if (G.time - (g.swT || -9) > 0.12) {
        g.swT = G.time;
        AU.play("clang", 0.45, 1.3, g.pos);
        sparks(g.c(), 8);
      }
    } else if (t === "x") {
      breakBlades(g);
    } else if (t === "Z") {
      if (DU && DU.e === g) {
        DU = null;
        HD.duel(0);
        P.vel.y = 5;
      }
    } else if (t === "p") {
      g.pw(d[0] | 0);
    }
  },
  hit(g, d, dir, o) {
    let q = this.out.get(g.id);
    if (!q) {
      q = { d: 0, f: 0, k: null, s: 0 };
      this.out.set(g.id, q);
    }
    q.d += o.tap ? 95 : Math.min(95, d * (o.mel ? 0.4 : o.ex ? 0.32 : 0.36));
    q.f |= (o.tap ? 8 : 0) | (o.gun ? 1 : 0) | (o.mel ? 2 : 0) | (o.head ? 4 : 0);
  },
  knock(g, v, s) {
    let q = this.out.get(g.id);
    if (!q) {
      q = { d: 0, f: 0, k: null, s: 0 };
      this.out.set(g.id, q);
    }
    q.k = v.clone();
    q.s = Math.max(q.s, s);
  },
  // ---- what goes out
  pack() {
    const p = P,
      sl = p.slash,
      A = !p.alive
        ? 0
        : p.sigA
          ? 9
          : p.grab
            ? 13
            : p.rail
              ? p.rail.u > 0.5
                ? p.rail.ft ? 15 : 7
                : p.rail.tk
                  ? 12
                  : 6
              : p.emo
                ? 14
                : p.roll > 0
                ? 8
                : p.slide > 0 && p.ground
                  ? 1
                  : p.dashT > 0
                    ? 2
                    : p.wallT > 0
                      ? p.wmode === "up"
                        ? 4
                        : 3
                      : p.tr
                        ? 5
                        : p.land && p.land.k > 0.6 && Math.hypot(p.vel.x, p.vel.z) < 4.5
                          ? 10
                          : p.skid
                            ? 11
                            : 0,
      u = p.grab
        ? p.gd
          ? p.gd[1]
          : 0.3
        : p.rail && p.rail.tk
          ? p.rail.tk.t / p.rail.tk.d
          : p.land && p.ground
            ? p.land.t / p.land.d
            : p.skid
              ? 1 - p.skid / 0.42
              : p.tr
                ? p.tr.t / p.tr.d
                : p.roll > 0
                  ? 1 - p.roll / 0.44
                  : p.rail
                    ? p.rail.u > 0.5
                      ? clamp(p.rail.ph / 90, -1, 1)
                      : p.rail.b / 60
                    : p.wallT > 0 && p.wn
                      ? p.wn.x * -Math.cos(p.byaw) + p.wn.z * Math.sin(p.byaw) > 0
                        ? 1
                        : -1
                      : 0,
      aim = p.aimT > 0 || p.zm > 0.1 || fpv();
    return [
      r2(p.pos.x),
      r2(p.pos.y),
      r2(p.pos.z),
      r2(wrapA(p.yaw)),
      r2(p.pit),
      r2(p.vel.x),
      r2(p.vel.y),
      r2(p.vel.z),
      A,
      r2(u),
      p.bf ? 6 : (sl && sl.dm > 0) || (sl && p.sigA) ? sl.n : -1,
      p.bf ? r2(p.bf.t / HEEL_D) : sl ? r2(sl.t / sl.d) : 0,
      (p.ground ? 1 : 0) |
        (p.block ? 2 : 0) |
        (aim ? 4 : 0) |
        (p.alive ? 8 : 0) |
        (state !== "play" ? 16 : 0) |
        (p.rel > 0 ? 32 : 0) |
        (p.brk > 0 ? 64 : 0) |
        (DU ? 128 : 0) |
        (p.inv > 0.2 ? 256 : 0) |
        (p.sprint ? 512 : 0),
      Math.ceil(p.hp + p.ap),
      this.shots,
      Math.max(0, GK.indexOf(p.gk)),
      r2(wrapA(p.byaw)),
      p.emo ? p.emo.i : p.rail && p.rail.tk ? p.rail.tk.n : p.tr ? p.tr.n : p.ast | 0,
      // the bar over her head: armour, and how much health she can have
      p.alive ? Math.ceil(p.ap) : 0,
      hpMax(),
    ];
  },
  tick(raw) {
    if (!this.room || !ONL()) return;
    if (COOP()) {
      WV.tick(raw);
      if (!this.room) return;
    }
    this.tk -= raw;
    if (this.tk > 0) return;
    this.tk = 0.045;
    const now = Date.now();
    for (const [id, q] of this.out) {
      const v = q.k;
      this.send("h", id, [r2(Math.min(95, q.d)), q.f, ...(v ? [r2(v.x), r2(v.y), r2(v.z), r2(q.s)] : [])]);
    }
    this.out.clear();
    if (COOP()) return this.push();
    teamTick();
    const bt = BOTS.out();
    while (this.ev.length && (now - this.ev[0][4] > 1100 || this.ev.length > 26)) this.ev.shift();
    this.sn = (this.sn || 0) + 1;
    this.room
      .presence({
        n: this.sn,
        t: Date.now(),
        s: this.pack(),
        m: [this.nm || ME.n, ME.i, this.k, this.d, this.gn, ME.o, BK.indexOf(ME.blade), ...(ME.c ? [ME.c] : [])],
        w: skinNet(),
        g: this.tm || 0,
        ...bt,
        e: this.ev.map((e) => e.slice(0, 4)),
      })
      .catch(() => {});
    if (BOTS.on) this.hear(this.room.peers());
    for (const g of this.G.values())
      if (g.gn > this.gn && state !== "pause") {
        this.gn = g.gn;
        this.k = this.d = 0;
        this.over = 0;
        this.start();
      }
  },
  push() {
    const now = Date.now();
    WV.out();
    this.ev = this.ev.filter((e) => now - e[4] < (e[1] === "B" ? 420 : 1100));
    this.sn = (this.sn || 0) + 1;
    const f =
      WV.sync > 0
        ? []
        : WV.mine()
            .slice(0, 20)
            .map((e) => WV.row(e));
    this.room
      .presence(
        WV.fit({
          n: this.sn,
          t: Date.now(),
          s: this.pack(),
          m: [this.nm || ME.n, ME.i, stats.kills % 100, 0, 0, ME.o, BK.indexOf(ME.blade), ...(ME.c ? [ME.c] : [])],
        w: skinNet(),
          c: WV.head(),
          f,
          e: this.ev.map((e) => e.slice(0, 4)),
        }),
      )
      .catch(() => {});
  },
  start() {
    clearFoes();
    for (const g of this.G.values()) {
      g.gone = 0;
      sideOf(g);
      SC.add(g.g);
    }
    const k = this.map(this.gn);
    if (W.map !== k) {
      for (const g of gibs) SC.remove(g.m);
      for (const d of decals) SC.remove(d);
      gibs.length = decals.length = 0;
      loadMap(SC, k);
    }
    HD.title(MAPS[k].n);
    AU.music(["music3", "music4", "music5"][this.gn % 3]);
    this.over = 0;
    respawn();
    BOTS.fresh();
    HD.round();
  },
  round(dt) {
    const n = TEAM() ? [...this.G.values()].filter((g) => g.tm && foeOf(g)).length : this.G.size;
    gunRung();
    if (this.over > 0) {
      this.over -= dt;
      if (this.over <= 0) {
        this.gn++;
        this.k = this.d = 0;
        this.start();
      }
      return;
    }
    const w = roomWon();
    if (w) {
      this.over = 6;
      HD.banner(w.t, "boss");
      AU.play("finish", 0.8);
      return;
    }
    // alone, and no bots wanted, means waiting, and the moment somebody walks in the score starts fresh
    // 2v2 starts fresh once more when the fourth one is in
    const four = TEAM() && !this.full && this.G.size > 2;
    if (four) this.full = 1;
    if ((this.pn === 0 && n > 0) || four) {
      this.k = this.d = 0;
      this.over = 0;
      respawn();
      HD.title(GUNG() ? "Gun game, a kill with every gun" : modeName() + ", first to " + WINS());
      AU.play("bell", 0.8);
    }
    this.pn = n;
    const wt = n ? "" : DUO() ? "Waiting for your friend" : "Waiting for players";
    if (this.wt !== wt + this.code) {
      this.wt = wt + this.code;
      $("wtg").classList.toggle("on", !!wt);
      $("wtt").textContent = wt;
      $("wtc").textContent = "Room " + this.code + ". Press Esc to copy the invite link.";
    }
  },
};
const cleanName = (s) =>
  String(s || "")
    .replace(/[^\p{L}\p{N} _.\-!?]/gu, "")
    .trim()
    .slice(0, 14) || "Someone";
function respawn() {
  if (RD.mode !== "brawl" || !NET.room) return;
  REPLAY.stop();
  LIVE.dress();
  const S = W.M.sp,
    far = (s) => {
      let m = 1e9;
      for (const g of NET.G.values()) if (!g.off && foeOf(g)) m = Math.min(m, Math.hypot(s[0] - g.pos.x, s[1] - g.pos.z));
      return Math.min(m, 30) + rnd(7);
    };
  let b = S[0],
    bd = -1;
  for (const s of S) {
    const d = far(s);
    if (d > bd) {
      bd = d;
      b = s;
    }
  }
  resetP();
  P.pos.set(b[0], 8, b[1]);
  const n = navAt(P.pos, 0);
  P.pos.y = (n >= 0 ? NV.L[n].y : Math.max(0, floorY(P.pos))) + 0.05;
  if (n >= 0) {
    P.pos.x = NV.L[n].x;
    P.pos.z = NV.L[n].z;
  }
  P.op.copy(P.pos);
  P.rp.copy(P.pos);
  P.yaw = P.byaw = Math.atan2(-P.pos.x, -P.pos.z);
  P.inv = 1.5;
  RG.hid.fill(0);
  dress();
}
const GPOSE = (g) => g.gn_.pose === "dual" || g.gn_.pose === "pistol";
// ---------------------------------------------------------------- another player's body
class Ghost extends Human {
  constructor(id, gi, s, ot = 0, bi = 0, cc = "") {
    const c = kitOf({ g: gi, o: ot, b: BK[bi], guns: GIRLS[gi].guns, c: cc });
    if (!A[skinId(c)])
      loadBody(skinId(c))
        .then(() => {
          this.lk = "";
        })
        .catch(() => {});
    super(V3(s[0], s[1], s[2]), skinOf(c));
    this.net = 1;
    this.id = id;
    this.gi = gi;
    this.cfg = c;
    this.duel = 1;
    this.rival = 1;
    this.boss = "";
    this.hp = this.mx = 150;
    this.gkk = GK[s[15]] || "revolver";
    this.buf = [];
    this.pop = 0;
    this.skill = 0;
    this.brk = 0;
    this.cl = 0;
    this.byaw = s[16];
    this.shot = s[14];
    this.k = this.d = this.gn = 0;
    this.nm = "";
    this.tag = document.createElement("div");
    // the frame keeps its size. What is left of her drains inside it
    const fr = document.createElement("i");
    fr.append(...(this.tb_ = ["s", "u", "em"].map((k) => document.createElement(k))));
    this.tag.append(document.createElement("b"), fr);
    $("tags").append(this.tag);
    this.rig.setTails(tlOf(c));
    this.gear();
    this.push(s);
    this.S_ = s;
    this.sp = 0;
    this.deadF = 0;
  }
  gear() {
    arm(this.rig, this.gkk, this.cfg, this.brk > 0);
    this.gn_ = GUNS[this.gkk];
    const r = this.rig;
    this.ex = [...r.gun, r.sw, r.sw2, r.tm].filter(Boolean);
  }
  rearm() {
    this.gear();
  }
  onForge() {
    this.gear();
  }
  push(s) {
    this.buf.push([performance.now(), s]);
    if (this.buf.length > 12) this.buf.shift();
  }
  canClash() {
    return !NET.mute && !this.off && this.S_[10] >= 0 && this.S_[11] < 0.62 && !(this.S_[12] & 128);
  }
  unwind() {}
  swats() {
    const s = this.S_;
    if (!(s[10] >= 0 && s[10] !== 6 && s[11] < SWAT_U) || this.cfg.fist || s[12] & 64) return false;
    t1.subVectors(P.pos, this.pos).setY(0).normalize();
    return t1.x * Math.sin(s[3]) + t1.z * Math.cos(s[3]) > 0.1;
  }
  hit(d, dir, o = {}) {
    if (this.off || this.dead) return;
    if (this.S_[12] & (256 | 128) && !o.duel) {
      AU.play("tick", 0.3, 1.6, this.pos);
      return;
    }
    if (this.S_[12] & 2 && !o.ex && !o.fin && !o.duel) {
      t1.subVectors(P.pos, this.pos).setY(0).normalize();
      if (t1.x * Math.sin(this.S_[3]) + t1.z * Math.cos(this.S_[3]) > 0.1) {
        AU.play("clang", 0.5, 1.2, this.pos);
        sparks(o.p || this.c(), 8);
      }
    }
    // her blade is up and she is looking at you: her machine decides, but this is what it will say
    if (o.gun && !o.fin && !o.duel && this.swats()) {
      this.swT = G.time;
      AU.play("clang", 0.4, 1.3, this.pos);
      sparks(o.p || this.c(), 6);
      NET.hit(this, Math.min(d, 260), dir, o);
      return;
    }
    this.fl = 1;
    blood(o.p || this.c(), o.sl !== undefined ? 14 : o.big ? 9 : 3, dir);
    if (dir) {
      const c = Math.cos(this.yaw),
        s = Math.sin(this.yaw);
      this.rig.struck(dir.x * c - dir.z * s, dir.x * s + dir.z * c, clamp(0.3 + d / 60, 0.35, 1.2));
    }
    if (o.gun && !o.qt) AU.play(o.head ? snd("headshot", "hit") : snd("bullet_hit", "hit"), 0.4, 1.1, this.pos);
    HD.dmg(this, d * (o.mel ? 0.4 : 0.36), o);
    stats.dmg += d;
    if (!o.duel) NET.hit(this, Math.min(d, o.fin ? 170 : 260), dir, o);
    this.vel.set(0, 0, 0);
    this.stun = 0;
  }
  die_() {
    if (this.off) return;
    this.off = 1;
    const c = this.c();
    const l = Math.hypot(c.x - P.pos.x, c.z - P.pos.z) || 1;
    this.g.visible = true;
    burst(this.rig, V3((c.x - P.pos.x) / l, 0.2, (c.z - P.pos.z) / l), { pow: 1.1, vel: V3(this.S_[5], this.S_[6], this.S_[7]) });
    this.rig.hid.fill(1);
    this.g.visible = false;
  }
  pw(i) {
    AU.play(["slash3", "flap", "slash2", "chain", "punch", "thorns", "bite", "katana"][i] || "wave", 0.8, 1, this.pos);
    ring(this.c(), 2.4, [1, 0.2, 0.3], 0.35, 0);
  }
  tick(dt) {
    this.t += dt;
    this.fl = Math.max(0, this.fl - dt * 9);
    if (this.brk > 0 && (this.brk -= dt) <= 0) {
      this.brk = 0;
      this.gear();
    }
    // anything that pushed this body belongs on their machine, not here
    if (!(DU && DU.e === this) && (this.stun > 0 || this.vel.lengthSq() > 30)) {
      if (!this.off && !NET.mute) NET.knock(this, this.vel, this.stun);
      this.stun = 0;
      this.vel.set(0, 0, 0);
    }
    this.pin = 0;
    const B_ = this.buf,
      now = performance.now() - 95;
    while (B_.length > 2 && B_[1][0] <= now) B_.shift();
    const a = B_[0],
      b = B_[1] || a,
      s = b[1],
      dtm = b[0] - a[0],
      k = dtm > 1 ? clamp((now - a[0]) / dtm, 0, 1.6) : 1,
      r = this.rig;
    this.S_ = s;
    const alive = !!(s[12] & 8),
      away = !!(s[12] & 16),
      was = this.off;
    if (!alive && !this.off) this.die_();
    this.off = !alive || away ? 1 : 0;
    if (was && alive) r.hid.fill(0);
    this.hp = clamp(s[13], 0, 150);
    this.ap = clamp(+s[18] || 0, 0, Math.min(50, this.hp));
    this.hm = clamp(+s[19] || 100, 50, 100);
    this.dead = false;
    this.pop = this.off ? 1 : 0;
    if (GK[s[15]] && GK[s[15]] !== this.gkk) {
      this.gkk = GK[s[15]];
      this.gear();
    }
    if (s[12] & 64 && !(this.brk > 0)) {
      this.brk = 25;
      this.gear();
    } else if (!(s[12] & 64) && this.brk > 0 && this.brk < 23) {
      this.brk = 0;
      this.gear();
    }
    r.zero();
    r.recR *= Math.exp(-dt * 14);
    r.recL *= Math.exp(-dt * 14);
    if (DU && DU.e === this) {
      r.tag = "duel";
      POSE.air(r, -2);
      r.rot(B.root, 1, 0, 0, 14);
      if (DU.sw > 0.48 && !DU.over && !this.cfg.fist) POSE.lock(r, G.time + 2, this.cfg.two);
      else meleePose(r, this.cfg.fist ? 5 : (DU.i + 1) % 2, clamp((DU.sw / 0.42) * 0.7 + 0.05, 0.05, 1), 0, this.cfg.two, DU.i % 2);
      this.gnd = false;
      r.tw = 0;
      this.done(dt, 34);
      placeWeapons(r, 0, 1, true, false);
      trail(r, DU.sw < 0.4, [1, 0.1, 0.2]);
      this.gu();
      B_.length > 1 && B_.splice(0, B_.length - 1);
      return false;
    }
    const A_ = a[1],
      jump = Math.hypot(s[0] - A_[0], s[2] - A_[2]) > 9;
    t1.set(jump ? s[0] : lerp(A_[0], s[0], k), jump ? s[1] : lerp(A_[1], s[1], k), jump ? s[2] : lerp(A_[2], s[2], k));
    if (this.pos.distanceToSquared(t1) > 40) this.pos.copy(t1);
    else this.pos.lerp(t1, 1 - Math.exp(-dt * 40));
    const yw = s[3];
    this.byaw += wrapA(s[16] - this.byaw) * (1 - Math.exp(-dt * 18));
    this.yaw = this.byaw;
    this.ly = this.ly ?? yw;
    this.ly += wrapA(yw - this.ly) * (1 - Math.exp(-dt * 22));
    this.lp = lerp(this.lp || 0, s[4], 1 - Math.exp(-dt * 22));
    this.ground = !!(s[12] & 1);
    const vx = s[5],
      vy = s[6],
      vz = s[7],
      sp = Math.hypot(vx, vz),
      c = Math.cos(this.byaw),
      q = Math.sin(this.byaw),
      lx = (vx * c - vz * q) / (sp || 1),
      lz = (vx * q + vz * c) / (sp || 1),
      st = s[8],
      u = s[9],
      aim = !!(s[12] & 4),
      sl = s[10] >= 0,
      bk = !!(s[12] & 2),
      rel = !!(s[12] & 32),
      tw = clamp(wrapA(this.ly - this.byaw), -1.7, 1.7),
      ay = Math.sin(this.lp),
      az = Math.cos(this.lp);
    r.tw = aim && !sl && !bk ? tw : 0;
    this.gnd = false;
    let kk = 17,
      rtb = 0,
      free = !aim && !sl && !bk;
    // same feet as the player: they plant, push off and land in stride
    r.place(this.pos.x, this.pos.z, this.byaw, this.sc);
    r.sp = sp;
    const on = this.ground,
      wg = this.fl_,
      was0 = this.mo;
    this.fl_ = on;
    let walk = false,
      spin = 0,
      arms = true;
    if (wg && !on && vy > 4) {
      r.bump(-Math.min(8, vy * 0.6));
      this.lead = was0 === "gait" && (this.ph / 6.2832) % 1 < 0.5 ? -1 : 1;
    }
    if (wg === false && on) r.bump(Math.max(-6.5, (this.lvy || 0) * 0.38));
    this.lvy = vy;
    r.tag = "s" + st;
    r.tagA = sl ? "cut" + s[10] : bk ? "block" : rel ? "rel" : aim ? "aim" : "";
    if (st === 13) {
      const y = clamp(u, -0.9, 0.95),
        h = Math.sqrt(1 - y * y);
      POSE.grab(r, lx * h, y, Math.max(0.15, lz) * h, 0.35, "wall");
      kk = 30;
      free = false;
    } else if (st === 1) {
      this.ph += dt * sp * 2.6;
      if (sp > 4 && aim && !sl && lz < -0.3) POSE.backslide(r, this.t, clamp(sp / 9, 0.35, 1));
      else if (sp > 4) POSE.slide(r, this.t);
      else POSE.prone(r, this.ph, sp > 4 ? 0 : clamp(sp / 1.5, 0, 1), sp > 4 ? clamp(sp / 9, 0.35, 1) : 0);
      kk = 20;
      this.gnd = true;
    } else if (st === 14) {
      const i = clamp(s[17] | 0, 0, EMO.length - 1);
      if (this.ei !== i) ((this.ei = i), (this.et = 0));
      this.et += dt;
      this.ph += dt * emoW(EMO[i], sp, r.U * this.sc) * (EMO[i].back && lz > 0 ? -1 : 1);
      emoPose(r, i, { t: this.et, sp: sp > 0.5 ? sp : 0, mx: lx, mz: lz, ph: this.ph, S: this.sc });
      this.eb = this.eb || {};
      this.eb.t = this.et;
      emoBeat(this.eb, EMO[i], this.pos, r, this.byaw);
      this.gnd = true;
      kk = EMO[i].st ? 38 : 24;
    } else if (st === 2) {
      if (lz < -0.35 && !sl) POSE.backdash(r, lx);
      else {
        POSE.dash(r, lx, lz);
        if (!on && !sl && !aim) {
          if (!(this.dst < DRILL_T) && this.dsw !== 2 && this.pos.y - floorY(this.pos) > 0.95) this.dst = 0;
          if (this.dst < DRILL_T) POSE.drill(r, lx, lz, this.dst);
        }
      }
      if (on) {
        this.gnd = true;
        r.gait = 1;
        r.off.y = -0.03;
        r.mn = 0.09;
      }
      kk = 26;
    } else if (st === 3) {
      this.ph += dt * gaitW(Math.max(sp, 9), r.U * this.sc);
      POSE.wall(r, this.ph, u > 0 ? 1 : -1, lz, Math.max(sp, 9) / this.sc);
      free = false;
    } else if (st === 4) {
      this.ph += dt * 17;
      POSE.climb(r, this.ph);
      r.ff = r.fa = 0.9;
      free = false;
    } else if (st === 6) railDir(r, V3(vx, vy, vz), this.byaw), POSE.grind(r, this.t, u * 60);
    else if (st === 7 || st === 15) {
      hangPose(r, hangHow(r, this.cfg.two, r.bl, st === 15), this.t, u * 90, 0, aim || sl || bk, this.sc);
      free = false;
    } else if (st === 10) {
      POSE.stand(r, this.t);
      r.blend(u < 0.7 ? 1 : clamp((1 - u) / 0.3, 0, 1), (q) => POSE.hard(q, clamp(u, 0, 1)));
      r.pl = 2;
      r.sup = null;
      r.rt = 17;
      this.gnd = true;
      kk = 26;
      free = false;
    } else if (st === 11) {
      POSE.skid(r, clamp(u, 0, 1));
      this.gnd = true;
      r.pl = sp < 2.2 ? 2 : 0;
      kk = 22;
      free = false;
    } else if (st === 12) {
      railDir(r, V3(vx, vy, vz), this.byaw);
      rtb = POSE.railTrick(r, clamp(s[17] | 0, 0, RTK.length - 1), clamp(u, 0, 1), this.t);
      kk = 30;
      free = false;
    } else if (st === 8) {
      POSE.roll(r, clamp(u, 0, 1));
      kk = 34;
      free = false;
    } else if (st === 9) {
      POSE.air(r, vy);
      r.rot(B.root, 1, 0, 0, 20);
    } else if (!on) {
      // the same flight as the player: her machine says how far round she is
      const tk = st === 5;
      if (tk) this.tu = u < (this.tu || 0) - 0.3 ? u : Math.max(u, Math.min(1, (this.tu || 0) + dt * 1.2));
      else if (this.as !== (s[17] | 0)) {
        this.as = s[17] | 0;
        this.lead = -(this.lead || 1);
      }
      r.tag = "air";
      const w = POSE.flight(r, { dt, vy, st: this.as || 0, lead: this.lead || 1, run: sp > 2, ph: vy < -8 ? this.t * 9.5 : 0, n: tk ? clamp(s[17] | 0, 0, TRK.length - 1) : -1, u: clamp(this.tu || 0, 0, 1), mx: lx, mz: lz }),
        rd = tk ? sst((this.tu - 0.8) / 0.18) : 1;
      POSE.airDir(r, dt, lx, lz, sp, vy, 1 - w);
      if (this.dst < DRILL_T && !tk) POSE.drill(r, lx, lz, this.dst);
      if (sl && !tk && s[10] !== 4) spin = POSE.airCut(r, s[10], clamp(s[11], 0, 1), this.odd || s[10] === 1 ? 1 : -1, !this.cfg.two);
      if (vy < -2.5 && rd > 0) {
        const t = Math.max(0, this.pos.y - floorY(this.pos)) / -vy;
        if (t < 0.3) POSE.reach(r, sst(1 - t / 0.3) * rd, this.lead || 1, sp, lx, lz);
      }
      if (r.ff === 0 && w > 0) r.ff = r.fa = 0.55 * w;
      this.fk = lerp(this.fk || 17, tk ? 32 : 17, 1 - Math.exp(-dt * 9));
      r.rot(B.root, lz, 0, -lx, clamp(sp * 0.5, 0, 7));
      kk = this.fk;
      if (free) free = 2;
    } else if (sp > (was0 === "gait" ? 0.5 : 0.9) && !(sl && sp < 5)) {
      walk = true;
      if (was0 !== "gait") this.ph = wg === false ? (this.lead > 0 ? 0 : Math.PI) : r.tag0 === "idle" ? 0.7 : matchPh(r, Math.max(sp, 2), lx, lz, this.sc);
      this.ph += dt * gaitW(sp, r.U * this.sc);
      r.tag = "gait";
      const pi = GPOSE(this);
      const to = free === true && !rel && !pi && toteOk(this.gkk) && sp > (this.tt_ ? 6 : 7.4);
      this.tt_ = r.tote = to ? 1 : 0;
      arms = (free === true && pi && !rel) || to;
      POSE.gait(r, this.ph, sp, lx, lz, { sc: this.sc, arms: arms || aim ? 1 : 0, lean: -r.yo * 70, look: tw * (aim ? 22 : 50) });
      r.pl = 1;
      r.soft = 0.42;
      this.gnd = true;
      kk = 16;
      if (free === true && !pi && !to) (POSE.carry(r, this.ph, sst((sp - 8.5) / 5)), (arms = true));
    } else {
      r.tag = "idle";
      // nobody is after her: she gets bored the way you do
      this.idT = free === true && st === 0 && sp < 0.6 ? (this.idT || 0) + dt : 0;
      if (this.idT > 3 && !this.fid) this.fid = { n: idlePick(r, this.lf), t: 0 };
      if (this.idT && this.fid) ((this.fid.t += dt), (this.lf = this.fid.n));
      if (!this.idT || (this.fid && this.fid.t >= FID[this.fid.n].d)) ((this.fid = null), (this.idT = Math.min(this.idT, 0.1) - (this.idT ? 3 : 0)));
      if (this.fid) {
        r.tag = "fid" + this.fid.n;
        POSE.fidget(r, this.fid.n, this.fid.t / FID[this.fid.n].d, this.fid);
      } else POSE.stand(r, this.t);
      r.pl = this.fid && FID[this.fid.n].sit ? 0 : 2;
      r.ff = 1;
      r.fa = 0.9;
      if (sl) {
        r.tag = "cut" + s[10];
        r.ff = 0;
        r.thr = 0.16;
        const sd = this.odd ? 1 : -1;
        r.blend(1, (q) => {
          const C = this.cfg.combo, z = C && C[C.length - 1];
          spin = POSE.strike(q, s[10], clamp(s[11], 0, 1), sd, z && z[0] === s[10] && C[0][0] !== s[10] && !(z[5] > 3));
        });
      } else r.thr = 0.075;
      this.gnd = true;
      kk = 11;
    }
    this.dsw = st;
    this.dst = !on && (st === 2 || st === 0) && this.dst < DRILL_T ? this.dst + dt : 9;
    if (st !== 5) this.tu = 0;
    if (st !== 14) {
      this.ei = -1;
      emoOff(r);
    }
    this.mo = walk ? "gait" : "";
    if (r.tw) {
      r.rot(B.spine, 0, 1, 0, tw * 17);
      r.rot(B.chest, 0, 1, 0, tw * 18);
    }
    if (st !== 5 && st !== 8 && st !== 15) r.rot(B.head, 1, 0, 0, -this.lp * 36);
    const GP = this.gn_;
    if (st === 9) {
      swing(r, -1, 4, 0.5);
      swing(r, 1, this.cfg.two ? 4 : 5, 0.5);
    } else if (sl && s[11] < -0.02 && TOSS[r.swk]) tossArms(r, (r.tossV = clamp(1 + (s[11] * this.cfg.combo[0][1]) / TOSS[r.swk], 0, 1)));
    else if (sl) meleePose(r, s[10], clamp(s[11] + 0.1, 0, 1), this.lp, this.cfg.two, this.odd, { spin });
    else if (bk) POSE.block(r);
    else if (rel) {
      r.limbC(B.uaR, B.laR, [-0.35, -0.8, 0.4], [0.25, 0.25 + 0.3 * Math.sin(this.t * 14), 0.9], 0.6);
      r.limbC(B.uaL, B.laL, [0.35, -0.8, 0.35], [-0.35, 0.15 - 0.5 * Math.sin(this.t * 10), 0.85], 0.6);
    } else if (aim) {
      if (walk && GP.pose === "pistol" && lz > 0.3 && sp > 7) {
        r.tagA = "aim1";
        r.rot(B.chest, 0, 1, 0, 12);
        r.limb(B.uaR, B.laR, [-0.12, ay - 0.05 + r.recR * 0.5, az], [0.06, ay + r.recR * 0.9, az]);
      } else POSE[GP.pose](r, ay, az, r.recR, r.recL);
    } else if (st === 0 && on && !walk && !(this.fid && (FID[this.fid.n].w || FID[this.fid.n].pi || FID[this.fid.n].bl || GPOSE(this)))) {
      if (GPOSE(this)) {
        r.limbC(B.uaR, B.laR, [-0.28, -1, 0], [-0.06, -0.88, 0.34]);
        r.limbC(B.uaL, B.laL, [0.32, -1, -0.06], [0.12, -0.78, 0.44]);
      } else POSE.carry(r, 0, 0);
    }
    if (st !== 0 || !on || walk || free !== true) this.fid = null;
    const idb = this.fid ? idleArms(r, this.fid, this.cfg.two) : 0;
    if (!this.fid && (r.slow || r.gunAway || r.fg === IDFG)) idleOff(r);
    // the bat stays on her shoulder until she does something with a gun
    if (sl) this.bsh = r.swk === "nailbat" ? 1 : 0;
    else if (aim || bk || rel || this.sh > 0 || st === 9 || st === 13 || st === 14) this.bsh = 0;
    if (sl) r.fa = 0;
    else if (this.fid) ((r.tagA = r.tag), (kk = 9));
    else if (this.bsh && !this.fid) {
      r.tagA = "bat";
      batRide(r, !walk && on);
      kk = Math.max(kk, 30);
    } else if (!bk && !rel && !(this.sh > 0) && !/^(6|7|8|9|12|13|14|15)$/.test(st) && stow(r, this.cfg)) kk = 34;
    if (sl && !this.ws) {
      this.odd = !this.odd;
      if (s[10] === 6) AU.play("whoosh", 0.6, 0.9, this.pos);
      else bladeSwing(this.cfg.blade, this.cfg.fist ? "punch" : this.cfg.k === "ash" ? "katana" : "slash1", 0.55, this.pos);
    }
    this.ws = sl;
    const stl = r.stl ? steelPose(r, dt, this.cfg.two, on && !walk && !sl) : 0;
    const hl = s[10] === 6 && alive;
    if (hl) {
      // eased here, the wire is slower than the flip
      this.hu = this.hu === undefined ? clamp(s[11], 0, 1) : Math.min(1, Math.max(this.hu + dt / HEEL_D * 0.9, Math.min(s[11], this.hu + dt / HEEL_D * 1.6)));
      heelPose(r, this.hu, on);
    } else this.hu = undefined;
    this.done(dt, hl ? 50 : sl ? 36 : stl ? Math.max(kk, 32) : kk);
    if (hl) heelTrail(r, this.hu);
    placeWeapons(r, ay, az, (sl && !hl) || !!stl || !!idb || !!this.bsh || st === 9 || st === 13 || !!rtb || this.bkT > 0, bk, free);
    if (st === 12) railWep(r, clamp(s[17] | 0, 0, RTK.length - 1), clamp(u, 0, 1));
    // iron on iron: you see from far away that she grinds
    if ((st === 6 || st === 12) && !this.off && Math.random() < dt * 30) sparks(t2.set(this.pos.x, this.pos.y + 0.04, this.pos.z), 1, t1.set(-vx, 4, -vz).normalize(), [1, 0.75, 0.35]);
    if (this.fid) idleWep(r, this.fid);
    wind(r, st === 5 || st === 7 || st === 12 ? 0.7 : clamp((Math.hypot(sp, vy) - 13) / 12, 0, 0.8) * (st ? 1 : 0.6));
    trail(r, r.swk !== "flail" && (sl || st === 9), [1, 0.1, 0.2]);
    this.gu();
    // their shots, drawn from their gun
    let n = s[14] - this.shot;
    this.shot = s[14];
    if (n > 0 && n < 20 && alive) {
      this.sh = Math.min(6, (this.sh || 0) + n);
    }
    if (this.sh > 0 && (this.sd = (this.sd || 0) - dt) <= 0) {
      this.sh--;
      this.sd = Math.min(0.05, GP.rof);
      const L = (this.si ^= 1),
        m = r.gun[L && r.gun[1] ? 1 : 0];
      r.root.updateMatrixWorld();
      const o = m.localToWorld(V3(0, 0.068, GP.mz)),
        f = V3(Math.sin(this.ly) * Math.cos(this.lp), Math.sin(this.lp), Math.cos(this.ly) * Math.cos(this.lp)),
        e = chestEye(this),
        T = ray(e, f, 120).t;
      for (let i = 0; i < (GP.pel ? 5 : 1); i++)
        tracers.push({
          a: o.clone(),
          b: e.clone().addScaledVector(
            f
              .clone()
              .add(V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(GP.pel ? GP.spr : 0.004))
              .normalize(),
            T,
          ),
          t: 0,
          l: 0.08,
          w: 0.017,
          c: GP.col,
        });
      flash(o, [GP.col[0] * 2, GP.col[1] * 1.7, GP.col[2] * 1.5], 8, 0.07);
      gunFire(this.gkk, 0.6, this.pos);
      if (L && r.gun[1]) r.recL = 0.25;
      else r.recR = 0.25;
    }
    return false;
  }
  gu() {
    this.g.visible = !(this.S_[12] & 16) && !!(this.S_[12] & 8);
    if (this.S_[12] & 256 && (G.fr >> 2) & 1) this.rig.mat.uniforms.uDis.value = 0.45;
  }
  rayHit(o, d, max, pad) {
    return this.off ? null : super.rayHit(o, d, max, pad);
  }
  remove() {
    super.remove();
    this.gone = 1;
  }
}
const chestEye = (g) => V3(g.pos.x, g.pos.y + 1.7, g.pos.z);
// names over heads
function tags() {
  const w = innerWidth / 2,
    h = innerHeight / 2;
  for (const g of NET.G.values()) {
    const v = g.c();
    v.y += 1.08;
    const d = v.distanceTo(CAM.position),
      see = !g.off && !DU && !REPLAY.on && state === "play" && ((TEAM() && !foeOf(g)) || (d < 60 && los(CAM.position.clone(), v)));
    v.project(CAM);
    const on = see && v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
    if (g.to !== on) {
      g.to = on;
      g.tag.style.display = on ? "block" : "none";
    }
    if (!on) continue;
    const s = clamp(9 / d, 0.6, 1);
    g.tag.style.transform = `translate(-50%,-100%) translate(${(w + v.x * w).toFixed(0)}px,${(h - v.y * h).toFixed(0)}px) scale(${s.toFixed(2)})`;
    if (g.tn !== g.nm) {
      g.tn = g.nm;
      g.tag.firstChild.textContent = g.nm;
    }
    // health, then armour under it, both the way she sees them herself. The pale part is what she just lost
    const hp = Math.round((clamp(g.hp - (g.ap || 0), 0, 100) / (g.hm || 100)) * 100),
      ap = Math.round((g.ap || 0) * 2);
    if (g.th !== hp) {
      g.th = hp;
      g.tb_[0].style.width = g.tb_[1].style.width = hp + "%";
      g.tag.classList.toggle("lo", hp < 35);
    }
    if (g.ta !== ap) {
      g.ta = ap;
      g.tb_[2].style.width = ap + "%";
    }
  }
}
