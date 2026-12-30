// modes.js: rounds, duel mode, the devil's table, HUD, main loop. Menus are in ui.js
"use strict";
let stats = { kills: 0, dmg: 0, score: 0, t: 0 };
const TW = { k: "none", y: 0.3 };
const RD = {
  mode: "waves",
  n: 0,
  loop: 0,
  s: 0,
  r: 0,
  t: 60,
  on: false,
  boss: false,
  left: 0,
  marks: 0,
  me: 0,
  them: 0,
  rest: 0,
  marked() {
    this.marks++;
    AU.play("bell", 0.7, 1.4);
    style("Marked kill", 200);
    stats.score += 500;
    pill(P.pos.clone().add(V3(0, 1.4, 0)), 0);
    if (TW.k === "hunt" && this.marks >= 3) this.t = Math.min(this.t, 0.01);
  },
};
RD.score = (src) => {
  NET.d++;
  NET.send("k", 0, [src && src.net ? src.id : ""]);
  if (src && src.nm) HD.banner(src.nm + " got you", "duel");
};
const STAGES = [
  { m: "block", b: "rider" },
  { m: MAPOFF.includes("roofs") ? "cross" : "roofs", b: "rivals" },
  { m: "freeway", b: "demons" },
  { m: "church", b: "angel" },
  { m: "keep", b: "queen" },
  { m: "vein", b: "bloodeye" },
  { m: MAPOFF.includes("yard") ? "thorn" : "yard", b: "reaper", only: 1 },
];
const POOL = [
  ["hollow", "hollow", "hollow", "gun", "stray"],
  ["hollow", "hollow", "gun", "wolf", "stray", "rattle", "man"],
  ["hollow", "gun", "wolf", "eye", "silencer", "stray", "maw", "rattle", "man"],
  ["gun", "wolf", "wolf", "silencer", "eye", "demon", "hexer", "thorn", "stray", "man", "man"],
  ["rattle", "thorn", "maw", "hexer", "demon", "stray", "wolf", "silencer"],
  ["hollow", "gun", "wolf", "eye", "eye", "demon", "demon", "hexer", "thorn", "maw", "stray"],
];
const TWN = {
  none: "Survive",
  hunt: "Hunt the marked",
  blades: "Blades only",
  air: "Stay off the ground",
  floor: "The floor is blood",
  moon: "Low gravity",
  boss: "",
};
let poolM = null;
function setTwist(k) {
  TW.k = k;
  TW.a = 0;
  if (k === "floor") {
    TW.y = 0.34;
    if (!poolM) {
      poolM = new T3.Mesh(new T3.PlaneGeometry(110, 110), ps2(W.tex.pool, { baked: 1 }));
      const g = poolM.geometry;
      g.setAttribute("acol", new T3.BufferAttribute(new Float32Array(16).fill(0.85), 4));
      const u = g.attributes.uv;
      for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 34, u.getY(i) * 34);
      poolM.rotation.x = -Math.PI / 2;
      SC.add(poolM);
    }
    poolM.position.y = -0.6;
  }
  if (poolM) poolM.visible = k === "floor";
}
function startRound(tw) {
  LIVE.dress();
  const S = STAGES[RD.s];
  WV.reset();
  RD.n++;
  RD.on = true;
  RD.marks = 0;
  RD.mk = 4;
  RD.sp = 1.4;
  RD.t = 60;
  RD.last = 99;
  RD.rest = 0;
  RD.rang = 0;
  RD.boss = S.only || RD.r === 2;
  AU.hold("grind", 0);
  const opts = ["none", "hunt", "blades", "air", "moon"].concat(!/vein|freeway/.test(S.m) ? ["floor"] : []).filter((k) => k !== RD.lt);
  setTwist(typeof tw === "string" ? tw : RD.boss || RD.n === 1 ? "none" : pick(opts));
  RD.lt = TW.k;
  P.op.copy(P.pos);
  if (RD.boss) {
    RD.bw = 1.2;
    P.hold = 1.2;
    AU.music("music3");
    AU.play("bell", 1, 0.6);
    W.red = S.b === "reaper" ? 1 : 0;
    HD.banner(null, "boss");
  } else {
    AU.music(/^(church|chapel|cross|vein|shrine)$/.test(S.m) ? "music2" : ["music4", "music5"][Math.max(0, STAGES.indexOf(S)) % 2]);
    AU.play("wave", 0.9);
    W.red = 0;
    HD.banner(TWN[TW.k], TW.k);
  }
  HD.round();
}
function toStage(s) {
  RD.s = s;
  RD.r = 0;
  const S = STAGES[s];
  if (W.map !== S.m) {
    clearWorld();
    loadMap(SC, S.m);
  }
  place();
  HD.title(MAPS[S.m].n);
  startRound();
}
function place() {
  const s = W.M.spawn;
  P.pos.set(s[0], 0.05, s[1]);
  if (COOP() && NET.G.size) {
    const n = navAt(P.pos.clone().add(V3(rnd(-3, 3), 0, rnd(-3, 3))), 0);
    if (n >= 0) {
      P.pos.x = NV.L[n].x;
      P.pos.z = NV.L[n].z;
    }
  }
  P.pos.y = Math.max(0.05, floorY(P.pos.clone().setY(6)));
  P.op.copy(P.pos);
  P.rp.copy(P.pos);
  P.vel.set(0, 0, 0);
  P.yaw = P.byaw = s[2];
  P.pit = -0.02;
  navFlood(P.pos);
}
function rounds(dt) {
  typeof ARENA !== "undefined" && ARENA.tick && ARENA.tick(dt);
  if (RD.mode === "train") {
    TRAIN.tick(dt);
    return;
  }
  if (RD.rest > 0) {
    RD.rest -= dt;
    if (RD.rest <= 0) nextRound();
    return;
  }
  if (RD.mode === "brawl") {
    REPLAY.tick(dt);
    NET.round(dt);
    return;
  }
  if (!RD.on || (!P.alive && !COOP())) return;
  if (COOP() && !WV.isDir()) {
    RD.t -= dt;
    const s = Math.ceil(RD.t);
    if (!RD.boss) {
      if (s !== RD.last && s <= 10 && s > 0) AU.play("tick", 0.5 + 0.04 * (10 - s), 1 + 0.06 * (10 - s));
      RD.last = s;
    }
    dark(dt, RD.boss ? RD.t < -30 && RD.t > -60 : RD.t <= 10);
    return;
  }
  const S = STAGES[RD.s],
    al = EN.filter((e) => !e.dead).length;
  if (RD.mode === "duel") {
    RD.t -= dt;
    if (RD.bw > 0 && (RD.bw -= dt) <= 0) {
      spawn("duelist", RD.foe);
      const o = PLAYABLE().filter(ready);
      for (let i = 1; i < duelBots(); i++) spawn("duelist", pick(o));
    }
    else if (RD.bw <= 0 && !al) {
      RD.on = false;
      RD.me++;
      HD.round();
      HD.banner(RD.me + " : " + RD.them, "duel");
      later(2.2, () => {
        if (state !== "play") return;
        RD.me >= 3 ? endGame(true) : duelRound();
      });
    }
    dark(dt, RD.t < 0);
    return;
  }
  if (RD.boss) {
    if (RD.bw > 0 && (RD.bw -= dt) <= 0) {
      if (S.b === "rivals") {
        const o = GIRLS.filter(ready);
        RD.rv = o.sort(() => Math.random() - 0.5).slice(0, opt.diff ? 2 : 1);
        const go = (g) => spawn(g.m ? "man" : "rival", { ...g, bs: 1 });
        go(RD.rv[0]);
        if (RD.rv[1]) later(6, () => state === "play" && RD.boss && go(RD.rv[1]));
      } else if (S.b === "demons") {
        for (let i = 0; i < 2; i++) {
          const e = spawn("demon");
          e.boss = i ? "Second Collector" : "First Collector";
          e.hp = e.mx = 1300 * DIF();
          HD.boss = e;
        }
        later(3, () => spawn("hexer"));
      } else spawn(S.b);
    } else if (RD.bw <= 0) {
      const bs = EN.some((e) => e.boss && !e.dead);
      RD.sp -= dt;
      if (bs && RD.sp < 0 && al < (TOUCH ? 4 : 5) && S.b !== "rivals") {
        give(pick(["hollow", "hollow", "gun", "wolf"]));
        RD.sp = [9, 6, 4][opt.diff];
      }
      if (!bs && (S.b !== "rivals" || al === 0)) endRound();
    }
    RD.t -= dt;
    dark(dt, RD.t < -30 && RD.t > -60);
    return;
  }
  RD.t -= dt;
  const u = 1 - RD.t / 60;
  // the middle round of every map has one of the men in it, with a name and a health bar
  if (RD.r === 1 && RD.mn !== RD.n && RD.t < 40) {
    RD.mn = RD.n;
    const m = manPick();
    if (m) {
      spawn("man", { ...m, bs: 1 });
      HD.banner(m.n, "boss");
      AU.play("bell", 0.8, 0.7);
    }
  }
  RD.sp -= dt;
  const cap = Math.min(TOUCH ? 8 : 13, lerp(5, 10, u) + RD.n * 0.35 + opt.diff) * (COOP() ? 1 + 0.35 * (WV.pc() - 1) : 1);
  if (RD.sp < 0 && al < cap && RD.t > 1.5) {
    const pl = POOL[Math.min(5, RD.s + (RD.r ? 1 : 0) + RD.loop)];
    let k = pick(pl);
    if (k === "man" && (!manPick() || EN.filter((e) => e.kd === "man" && !e.dead).length > (RD.s > 3 ? 2 : 1))) k = "gun";
    if (k === "maw" && EN.filter((e) => e instanceof Maw).length > 2) k = "stray";
    if (k === "demon" && EN.filter((e) => e instanceof Demon && !e.dead).length > 1) k = "hollow";
    give(k);
    RD.sp = lerp(1.9, 0.65, u) / AGG() / (COOP() ? 1 + 0.35 * (WV.pc() - 1) : 1);
  }
  if (TW.k === "hunt") {
    RD.mk -= dt;
    if (RD.mk < 0 && !EN.some((e) => e.mark && !e.dead)) {
      const e = spawn(RD.s < 1 ? "wolf" : "demon");
      e.mark = 1;
      e.hp = e.mx *= 1.35;
      e.drop = 1;
      RD.mk = 5;
      HD.mk = e;
    }
  }
  dark(dt, RD.t <= 10);
  const s = Math.ceil(RD.t);
  if (s !== RD.last && s <= 10 && s > 0) AU.play("tick", 0.5 + 0.04 * (10 - s), 1 + 0.06 * (10 - s));
  RD.last = s;
  if (RD.t <= 0) endRound();
}
// last ten seconds: lights out, the moon wakes up, everything speeds up
function dark(dt, on) {
  if (on && !RD.rang) {
    RD.rang = 1;
    AU.play("bell", 1, 1);
    AU.play("laugh", 0.6);
    FXV.shake += 0.2;
  }
  RD.dk = on ? 1 : 0;
  const u = (RD.mode === "waves" || COOP()) && !RD.boss ? 1 - clamp(RD.t / 60, 0, 1) : 0;
  G.tempo = on ? 1.34 : 1 + 0.12 * u;
  AU.rate(on ? 1.22 : 1 + 0.05 * u);
}
const give = (k) => (COOP() ? WV.spawn(k) : spawn(k));
function endRound() {
  RD.on = false;
  if (COOP() && !P.alive) WV.back(1);
  RD.dk = 0;
  G.tempo = 1;
  AU.rate(1);
  let i = 0;
  for (const e of EN)
    if (!e.dead) {
      const d = e;
      later(0.05 + 0.07 * i++, () => {
        if (!d.dead) {
          if (d.pup) WV.unPup(d);
          if (COOP()) d.xq = 1;
          if (d.life) d.life = 0;
          d.by = "-";
          d.pop = 0;
          d.hp = 0;
          d.die(V3(rnd(-1, 1), 0.6, rnd(-1, 1)).normalize(), { ex: 1 });
        }
      });
    }
  for (const b of BL) if (b.m) SC.remove(b.m);
  BL.length = 0;
  setTwist("none");
  stats.score += 1000 * RD.n;
  P.hp = Math.min(hpMax(), P.hp + (RD.boss ? 100 : 35));
  AU.play("finish", 0.7);
  RD.rest = RD.boss ? 3.4 : 2.1;
  HD.banner(RD.boss ? "Dead" : null, "clear");
}
function nextRound() {
  if (P.gifts.length < 8 && (RD.r === 0 || (RD.boss && RD.s < 6))) deal();
  else advance();
}
function advance() {
  if (COOP()) {
    WV.rdy = 1;
    WV.rw = 0;
    if ([...NET.G.values()].some((g) => WV.act(g) && !g.co[10])) HD.toast("Waiting for the others");
    return;
  }
  advReal();
}
function advReal() {
  const S = STAGES[RD.s];
  if (S.only || RD.r === 2) {
    if (RD.s === 6) {
      RD.loop++;
      SAVE.set("clear", 1);
      toStage(0);
    } else toStage(RD.s + 1);
  } else {
    RD.r++;
    startRound();
  }
}
const duelBots = (hg = RD.hg) => clamp(+SAVE.get(hg ? "hgbots" : "duelbots", hg ? 5 : 1) || 1, 1, 8) | 0;
function duelRound() {
  clearFoes();
  LIVE.dress();
  resetP();
  place();
  const o = PLAYABLE().filter(ready);
  RD.foe = RD.foe && RD.foe.k !== ME.k ? RD.foe : pick(o);
  RD.on = true;
  RD.t = 60;
  RD.bw = P.hold = 2.4; // the title card: she stands, then both of them start together
  RD.rang = 0;
  RD.n++;
  setTwist("none");
  W.red = 0;
  AU.music("music3");
  AU.play("wave", 0.9);
  HD.banner(RD.foe.n, "duel");
  HD.round();
}
// ---------------------------------------------------------------- style
const RK = [
    ["D", 0],
    ["C", 140],
    ["B", 330],
    ["A", 580],
    ["S", 900],
    ["K", 1300],
  ],
  ST = { pts: 0, last: {}, r: 0, log: [] };
function style(n, p, quiet) {
  const l = ST.last[n] || -9,
    f = G.time - l < 1.2 ? 0.45 : 1;
  ST.last[n] = G.time;
  ST.pts = Math.min(1700, ST.pts + p * f * (has("skin") ? 2 : 1));
  stats.score += Math.round(p * (1 + ST.r * 0.5) * (has("skin") ? 2 : 1));
  if (!quiet) {
    ST.log.unshift({ n, t: G.time });
    ST.log.length = Math.min(3, ST.log.length);
    ST.dirty = 1;
  }
}
function updStyle(dt) {
  ST.pts = Math.max(0, ST.pts - dt * (24 + ST.pts * 0.07));
  let r = 0;
  for (let i = 0; i < RK.length; i++) if (ST.pts >= RK[i][1]) r = i;
  if (r > ST.r) {
    pulse($("rk"));
    if (r >= 4) AU.play("bell", 0.35, 1.7);
  }
  ST.r = r;
  while (ST.log.length && G.time - ST.log[ST.log.length - 1].t > 2) {
    ST.log.pop();
    ST.dirty = 1;
  }
}
// ---------------------------------------------------------------- HUD
const pulse = (e) => {
  e.classList.remove("pop");
  void e.offsetWidth;
  e.classList.add("pop");
};
const last = {},
  put = (i, v) => {
    if (last[i] !== v) {
      last[i] = v;
      $(i).textContent = v;
    }
  },
  wid = (i, v) => {
    v = Math.round(clamp(v, 0, 1) * 200) / 2;
    if (last[i + "w"] !== v) {
      last[i + "w"] = v;
      $(i).style.width = v + "%";
    }
  },
  cls = (i, c, on) => {
    const k = i + c;
    if (last[k] !== !!on) {
      last[k] = !!on;
      $(i).classList.toggle(c, !!on);
    }
  };
const ICO = {
  none: "M12 2C6 2 3 6 3 11c0 3 1 5 3 6v4h12v-4c2-1 3-3 3-6 0-5-3-9-9-9ZM8.5 9a2 2 0 1 1 0 4.500 2 2 0 0 1 0-4.500Zm7 0a2 2 0 1 1 0 4.500 2 2 0 0 1 0-4.500ZM12 14l1.500 3h-3Z",
  hunt: "M12 1l2 6 6 .500-4.500 4L17 18l-5-3-5 3 1.500-6.500L4 7.500 10 7ZM11 20h2v3h-2Z",
  blades: "M21 2l-1 5L9.500 17.500l2 2L10 21l-2.500-2.500L4 22l-2-2 3.500-3.500L3 14l1.500-1.500 2 2L17 4Z",
  air: "M12 21C9 15 5 14 1 14 4 11 3 7 2 4c5 1 8 4 10 9 2-5 5-8 10-9-1 3-2 7 1 10-4 0-8 1-11 7Z",
  floor: "M12 1c4 6 7 9 7 14a7 7 0 0 1-14 0c0-5 3-8 7-14Z",
  moon: "M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2Z",
  boss: "M12 6l3-5 1 6 6-3-3 7c1 2 1 5-1 7l-2 1v3H8v-3l-2-1c-2-2-2-5-1-7L2 4l6 3 1-6ZM8 11l3 3-3 1Zm8 0-3 3 3 1Z",
  duel: "M3 2l8 8-2 2-8-8V2Zm18 0v2L7 18l2 2-1 1-2-2-3 3-1-1 3-3-2-2 1-1 2 2L19 2ZM15 13l3 3 2-2 1 1-2 2 3 3-1 1-3-3-2 2-1-1 2-2-3-3Z",
  clear: "M2 12l4-3 4 5L19 3l3 3L10 21Z",
};
const HD = {
  hitT: 0,
  hitDir: 0,
  boss: null,
  bt: 0,
  tt: 0,
  hm: 0,
  rt: 0,
  banner(t, k) {
    $("bnp").setAttribute("d", ICO[k] || ICO.none);
    $("bnt").textContent = t || "";
    $("bn").className = "on";
    pulse($("bni"));
    this.bt = t ? 1.9 : 1.4;
  },
  title(t) {
    $("mt").textContent = t;
    $("mt").className = "on";
    this.tt = 2.6;
  },
  round() {
    $("hud").classList.toggle("tr", RD.mode === "train");
    if (RD.mode === "train") {
      $("tw").style.display = "none";
      $("board").style.display = "none";
      $("pips").replaceChildren();
      $("rc").textContent = "";
      return;
    }
    const br = RD.mode === "brawl",
      co = COOP();
    $("hud").classList.toggle("br", br);
    $("hud").classList.toggle("co", co);
    $("board").style.display = br || co ? "block" : "none";
    $("sc").style.display = br || co ? "none" : "block";
    $("rc").textContent = br || co ? "Room " + NET.code : "";
    if (br) {
      $("tw").style.display = "none";
      $("pips").replaceChildren();
      return;
    }
    $("tw").style.display = "";
    $("twp").setAttribute("d", ICO[RD.boss ? "boss" : RD.mode === "duel" ? "duel" : TW.k]);
    const n = RD.mode === "duel" ? 5 : STAGES[RD.s].only ? 1 : 3;
    $("pips").replaceChildren(
      ...Array.from({ length: n }, (_, i) => {
        return el("i", RD.mode === "duel" ? (i < RD.me ? "can on" : i >= 5 - RD.them ? "can on her" : "can") : i <= RD.r ? "can on" : "can");
      }),
    );
  },
  mark(h) {
    this.hm = 0.12;
    $("hm").className = h ? "on hd" : "on";
  },
  nope() {
    pulse($("tw"));
  },
  nohang() {},
  got() {
    pulse($("vit"));
  },
  dmg(e, d, o) {
    if (!opt.nums) return;
    d = Math.round(d);
    if (d < 1) return;
    const L = (this.nums = this.nums || []);
    const q = L.find((x) => x.e === e && G.time - x.t < 0.35 && !x.h === !o.head);
    if (q) {
      q.d += d;
      q.t = G.time;
      return;
    }
    const el = L.length < 14 ? document.createElement("b") : L.shift().el;
    if (!el.parentNode) $("nums").append(el);
    L.push({ e, d, t: G.time, h: o.head, sl: o.sl !== undefined || o.mel ? 1 : 0, r: rnd(-11, 11) | 0, el, p: (o.p || e.c()).clone(), x: rnd(-26, 26) });
  },
  view() {
    $("hud").classList.toggle("fp", !!opt.fp);
  },
  power(n) {
    $("pw").textContent = n;
    $("pw").className = "on";
    pulse($("pw"));
    this.pt = 1.1;
  },
  toast(t) {
    this.feed(t);
  },
  feed(t) {
    const e = document.createElement("div");
    e.textContent = t;
    $("feed").prepend(e);
    while ($("feed").children.length > 4) $("feed").lastChild.remove();
    setTimeout(() => e.remove(), 4500);
  },
  duel(on) {
    $("du").className = on ? "on" : "";
    $("hud").classList.toggle("bt", !!on);
    if (on) {
      const m = $("sl"),
        k = Math.min(2, devicePixelRatio || 1);
      m.width = innerWidth * k;
      m.height = innerHeight * k;
      m.k = k;
    }
  },
  beat() {},
  rally(n) {
    $("ra").textContent = "x" + n;
    $("ra").className = "on";
    pulse($("ra"));
    this.rt = 0.9;
  },
  slashLine() {
    $("fl").className = "";
    void $("fl").offsetWidth;
    $("fl").className = "on";
  },
};
// ---- slice battle, drawn over the fight: her line, your line, how clean it was
function sliceHud() {
  const m = $("sl"),
    x = m.getContext("2d"),
    k = m.k || 1,
    w = m.width / k,
    h = m.height / k,
    S = Math.min(w, h) / 1.55,
    D = DU,
    Z = Math.max(1, Math.min(w, h) / 720);
  x.setTransform(k, 0, 0, k, 0, 0);
  x.clearRect(0, 0, w, h);
  if (!D) return;
  const cx = w / 2,
    cy = h / 2,
    P_ = (a, b) => [cx + a * S, cy + b * S];
  x.lineCap = "round";
  x.lineJoin = "round";
  // one stroke of a loaded pen: a point, a belly, a long tail
  const pen = (A, E, w0, col, f = 1) => {
    w0 *= Z;
    const dx = E[0] - A[0],
      dy = E[1] - A[1],
      l = Math.hypot(dx, dy) || 1,
      nx = -dy / l,
      ny = dx / l,
      q = [0, 0.05, 0.14, 0.35, 0.65, 0.86, 1],
      p = [0.1, 0.62, 0.94, 1, 0.92, 0.6, 0.04];
    x.fillStyle = col;
    x.beginPath();
    for (let i = 0; i < 7; i++) {
      const t = q[i] * f,
        r = w0 * 0.5 * p[i];
      x.lineTo(A[0] + dx * t + nx * r, A[1] + dy * t + ny * r);
    }
    for (let i = 6; i >= 0; i--) {
      const t = q[i] * f,
        r = w0 * 0.5 * p[i] * 0.86;
      x.lineTo(A[0] + dx * t - nx * r, A[1] + dy * t - ny * r);
    }
    x.closePath();
    x.fill();
  };
  // tally: / / / /
  for (let i = 0; i < D.n; i++) {
    const a = cx + (i - (D.n - 1) / 2) * 46 * Z,
      b = h < 500 ? 42 : Math.max(110, h * 0.16),
      c = D.cut[i],
      A = [a - 11 * Z, b + 25 * Z],
      E = [a + 12 * Z, b - 27 * Z];
    pen([a - 12.5 * Z, b + 28 * Z], [a + 13.5 * Z, b - 31 * Z], 19, "#0a0407");
    pen(A, E, 10, c === 1 ? "#fff6e6" : c === 3 ? "#e0182e" : c === 2 ? "#ffc861" : i === D.i ? "#efe2ca" : "#6f6058");
  }
  if (D.gap <= 0 && !D.over) {
    const c = Math.cos(D.s.a),
      q = Math.sin(D.s.a),
      L = D.s.L,
      A = P_(D.s.x, D.s.y),
      E = P_(D.s.x + c * L, D.s.y + q * L);
    const u = clamp(D.t / 0.14, 0, 1),
      A0 = [A[0] - c * 14, A[1] - q * 14],
      E0 = [E[0] + c * 16, E[1] + q * 16];
    pen([A0[0] - c * 8, A0[1] - q * 8], [E0[0] + c * 10, E0[1] + q * 10], 42, "#0a0407d8", u);
    pen(A0, E0, 28, "#efe2ca", u);
    pen(A, E, 5, "#7d0716", u);
    // start here, end there
    x.fillStyle = "#0a0407";
    x.beginPath();
    x.arc(...A, 25 * Z, 0, 7);
    x.fill();
    const r0 = (17 + 3 * Math.sin(G.time * 14)) * Z;
    x.fillStyle = "#efe2ca";
    x.beginPath();
    x.arc(...A, r0, 0, 7);
    x.fill();
    x.save();
    x.translate(...A);
    x.rotate(D.s.a);
    x.fillStyle = "#b01024";
    for (let i = 0; i < 4; i++) {
      x.rotate(Math.PI / 2);
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(r0 * 0.72, -r0 * 0.26);
      x.lineTo(r0 * 0.6, 0);
      x.lineTo(r0 * 0.72, r0 * 0.26);
      x.closePath();
      x.fill();
    }
    x.restore();
    x.save();
    x.translate(...E);
    x.rotate(D.s.a);
    x.scale(Z, Z);
    x.fillStyle = "#efe2ca";
    x.strokeStyle = "#0a0407";
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(30, 0);
    x.quadraticCurveTo(6, -7, -14, -25);
    x.quadraticCurveTo(-5, -9, -6, 0);
    x.quadraticCurveTo(-5, 9, -14, 25);
    x.quadraticCurveTo(6, 7, 30, 0);
    x.closePath();
    x.stroke();
    x.fill();
    x.restore();
    // her blade races you down the other side
    const hf = D.net ? (D.q && D.q[D.i] ? 1 : 0) : clamp(D.t / D.et, 0, 1);
    x.save();
    x.translate(-q * 36 * Z, c * 36 * Z);
    pen(A, E, 11, "#0a0407");
    pen(A, E, 8, "#e0182e", Math.max(0.001, hf));
    x.restore();
    if (D.tr.length > 1)
      for (const [w0, col] of [
        [7, "#0a0407"],
        [0, "#e0182e"],
      ]) {
        x.strokeStyle = col;
        for (let i = 1; i < D.tr.length; i++) {
          const a = D.tr[i - 1],
            b = D.tr[i];
          x.lineWidth = (w0 + 2 + (9 * i) / D.tr.length) * Z;
          x.beginPath();
          x.moveTo(...P_(D.s.x + a[0], D.s.y + a[1]));
          x.lineTo(...P_(D.s.x + b[0], D.s.y + b[1]));
          x.stroke();
        }
      }
    const e = P_(D.s.x + D.cx, D.s.y + D.cy);
    x.fillStyle = "#0a0407";
    x.beginPath();
    x.arc(...e, 12 * Z, 0, 7);
    x.fill();
    x.fillStyle = "#ff3346";
    x.beginPath();
    x.arc(...e, 7 * Z, 0, 7);
    x.fill();
  }
  const T = (t, a, b, z, c) => {
    x.font = `400 ${z}px "Pirata One",serif`;
    x.textAlign = "center";
    x.lineWidth = z * 0.16;
    x.strokeStyle = "#0a0407";
    x.strokeText(t, a, b);
    x.fillStyle = c;
    x.fillText(t, a, b);
  };
  if (D.rt > 0 && D.me.length) {
    const i = D.me.length - 1,
      z = Math.min(54 * Z, w * 0.09);
    T(D.res, cx, h * 0.8, z, D.cut[i] === 3 ? "#ff3346" : "#fff6e6");
    T(D.me[i] + " vs " + D.her[i], cx, h * 0.8 + z * 0.9, z * 0.75, "#efe2ca");
  }
  if (D.over) T(D.sm + " vs " + D.sh, cx, cy + 20, Math.min(130 * Z, w * 0.2), D.sm >= D.sh ? "#fff6e6" : "#ff3346");
  else if (D.i === 0 && D.gap <= 0 && !D.done)
    T(TOUCH ? "Swipe along the line" : "Drag the mouse along the line", cx, h * 0.88, Math.min(30 * Z, w * 0.06), "#efe2ca");
}
// ---- crosshairs: one shape per gun, opened to the real spread
const XH = {
  cross: '<path d="M-G 0h-9M G 0h9M0 -Gv-9M0 Gv9"/>',
  tri: '<path d="M0 -Gv-8"/><path d="M0 -Gv-8" transform="rotate(120)"/><path d="M0 -Gv-8" transform="rotate(240)"/><circle r="1.4"/>',
  four: '<path d="M-G -4v8M G -4v8M-4 -Gh8M-4 Gh8"/><circle r="1.4"/>',
  drip: '<path d="M-G 0h-7M G 0h7M0 -Gv-7M0 Gv11"/><circle cy="0" r="1.6"/>',
  cruc: '<path d="M-G 0h-9m0 -3.5v7M G 0h9m0 -3.5v7M0 -Gv-9m-3.5 0h7M0 Gv23m-3.5 0h7"/><circle r="1.4"/>',
  box: '<path d="M-G -4V-Gh6M G -4V-Gh-6M-G 4VGh6M G 4VGh-6"/><circle r="1.4"/>',
  tee: '<path d="M-G 0h-10M G 0h10M0 Gv10"/><circle r="1.3"/>',
  dot: '<circle r="2.2"/><path d="M-G 0h-5M G 0h5"/>',
  wide: '<path d="M-G -9q-7 9 0 18M G -9q7 9 0 18"/><circle r="1.4"/>',
  ring: '<circle class="o" r="G"/><circle r="1.4"/>',
  circle: '<circle class="o" r="G"/><path d="M-G 0h-6M G 0h6M0 -Gv-6M0 Gv6"/><circle r="1.4"/>',
  long: '<path d="M-G 0h-18M G 0h18M0 Gv7"/><circle r="1.3"/>',
  chev: '<path d="M-8 8L0 0L8 8M-G 0h-5M G 0h5"/>',
  arc: '<path d="M-G 0h-8M G 0h8M-6 10h12M-4 18h8M-2 26h4"/><circle r="1.4"/>',
};
function xhair(dt) {
  const f = (innerHeight * 0.5) / Math.tan(CAM.fov * 0.5 * D2R),
    sp = spreadNow();
  let g = clamp(sp * f, GN.pel ? 10 : 5, innerHeight * 0.2);
  const b = RG.recR + RG.recL;
  g += Math.min(9, b * 26);
  HD.g = lerp(HD.g || g, g, 1 - Math.exp(-dt * 26));
  const q = Math.round(HD.g * 2) / 2,
    k = GN.ch + q;
  if (last.xk === k) return;
  last.xk = k;
  const t = (XH[GN.ch] || XH.cross)
    .replace(/-G/g, -q)
    .replace(/ G/g, " " + q)
    .replace(/VG/g, "V" + q)
    .replace(/"G"/g, '"' + q + '"');
  $("xg").innerHTML = '<g class="k">' + t + "</g><g>" + t + "</g>";
}
function hud(dt) {
  wid("hp", P.hp / hpMax());
  wid("ap", P.ap / 50);
  put("hpn", Math.ceil(P.hp));
  cls("hpn", "low", P.hp < 38);
  put("am", P.rel > 0 ? "" : P.am[P.gi]);
  put("mg", P.rel > 0 ? "" : "\u2009/\u2009" + GN.mag);
  wid("rl", P.rel > 0 ? 1 - P.rel / relT() : P.am[P.gi] / GN.mag);
  put("g1n", GN.n);
  if (last.g1 !== P.gk) {
    last.g1 = P.gk;
    pic($("g1p"), P.gk);
  }
  {
    const o = P.guns[1 - P.gi];
    if (last.g2 !== o) {
      last.g2 = o;
      pic($("g2p"), o);
    }
  }
  if (last.sk !== ME.sig + BIND.sig) {
    last.sk = ME.sig + BIND.sig;
    $("sgk").replaceChildren(ME.sig, el("b", "", keyName(BIND.sig)));
    EMB.hud(ME);
  }
  if (!TOUCH) put("fin", keyName(BIND.fin));
  put("sc", stats.score.toLocaleString());
  const dm = dashMax();
  if (last.dm !== dm) {
    last.dm = dm;
    $("dsh").replaceChildren(...Array.from({ length: dm }, () => document.createElement("i")));
    last.dn = -1;
  }
  if (last.dn !== P.dashN) {
    last.dn = P.dashN;
    [...$("dsh").children].forEach((e, i) => (e.className = i < P.dashN ? "on" : ""));
  }
  const sg = 1 - clamp(P.sig / sigCD, 0, 1),
    sq = Math.round(sg * 50) / 50;
  if (last.sq !== sq) {
    if (last.sq === 1 && sq < 0.2) EMB.use();
    last.sq = sq;
    EMB.fill(sq);
    if (sq === 1) pulse($("sg"));
  }
  cls("sg", "rdy", sq === 1);
  cls("tsg", "rdy", sq === 1);
  const tm = RD.boss ? "" : RD.t > 0 ? Math.ceil(RD.t) : RD.mode === "duel" ? "0" : "";
  put("tm", RD.on && RD.mode !== "brawl" && RD.mode !== "train" ? tm : "");
  cls("tm", "hot", RD.t <= 10 && !RD.boss && RD.mode !== "brawl");
  if (last.rk !== ST.r) {
    last.rk = ST.r;
    $("rk").textContent = RK[ST.r][0];
    $("st").dataset.r = ST.r;
  }
  const nx = RK[ST.r + 1];
  wid("rkb", nx ? (ST.pts - RK[ST.r][1]) / (nx[1] - RK[ST.r][1]) : 1);
  const so = ST.pts > 12 ? 1 : 0;
  if (last.so !== so) {
    last.so = so;
    $("st").style.opacity = so;
  }
  if (ST.dirty) {
    ST.dirty = 0;
    $("lg").replaceChildren(
      ...ST.log.map((l) => {
        const e = document.createElement("div");
        e.textContent = l.n;
        return e;
      }),
    );
  }
  cls("fin", "on", ST.r >= 4 || EXEC.near());
  if (HD.bt > 0 && (HD.bt -= dt) <= 0) $("bn").className = "";
  if (HD.tt > 0 && (HD.tt -= dt) <= 0) $("mt").className = "";
  if (HD.hm > 0 && (HD.hm -= dt) <= 0) $("hm").className = "";
  if (HD.rt > 0 && (HD.rt -= dt) <= 0) $("ra").className = "";
  if (HD.boss && (HD.boss.dead || !EN.includes(HD.boss))) HD.boss = EN.find((e) => e.boss && !e.dead) || null;
  const b = HD.boss,
    bn = b ? b.boss : "";
  if (last.bs !== bn) {
    last.bs = bn;
    $("bs").style.display = b ? "block" : "none";
    $("bsn").textContent = bn;
  }
  if (b) wid("bsb", b.hp / b.mx);
  xhair(dt);
  const sc = GN.scope && P.zm > 0.5;
  cls("scp", "on", sc);
  cls("xh", "off", sc || !!DU);
  if (DU) sliceHud();
  if (HD.pt > 0 && (HD.pt -= dt) <= 0) $("pw").className = "";
  if (HD.nums)
    for (let i = HD.nums.length - 1; i >= 0; i--) {
      const n = HD.nums[i],
        u = (G.time - n.t) / (n.ko ? 1.1 : 0.8);
      if (u > 1 || u < 0) {
        n.el.remove();
        HD.nums.splice(i, 1);
        continue;
      }
      const v = n.p.clone().project(CAM);
      const z_ = hitWord(n);
      n.el.style.opacity = v.z < 1 ? 1 - u ** (n.h || n.sl || n.ko ? 6 : 2) : 0;
      n.el.style.transform = `translate(${((v.x * 0.5 + 0.5) * innerWidth + n.x).toFixed(0)}px,${((-v.y * 0.5 + 0.5) * innerHeight - 30 - u * 34).toFixed(0)}px) scale(${z_}) rotate(${n.r}deg)`;
    }
  if (ONL()) {
    tags();
    const L = COOP()
        ? WV.board()
        : roomBoard(),
      t = L.map((q) => q.n + q.k).join();
    if (last.bd !== t) {
      last.bd = t;
      $("board").replaceChildren(
        ...L.map((q) => {
          const e = document.createElement("div"),
            a = document.createElement("span"),
            b = document.createElement("b");
          a.textContent = q.n;
          b.textContent = q.k;
          e.className = (q.me ? "me" : "") + (q.hd ? " tt" : "");
          e.append(a, b);
          return e;
        }),
      );
    }
  }
  HD.hitT -= dt;
  const ha = HD.hitT > 0;
  cls("hd", "on", ha);
  if (ha) $("hd").style.transform = `rotate(${(P.yaw - HD.hitDir).toFixed(2)}rad)`;
  // pointing hand: only when nothing is on screen
  let nr = null,
    nd = 1e9,
    vis = false;
  for (const e of EN) {
    if (e.dead || e.off) continue;
    const c = e.c(),
      v = c.clone().project(CAM);
    if (v.z < 1 && Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.92) vis = true;
    const d = c.distanceTo(P.pos) * (e.mark ? 0.2 : 1);
    if (d < nd) {
      nd = d;
      nr = c;
    }
  }
  const show_ = !!nr && !vis && RD.mode !== "train" && P.alive && !DU;
  cls("pt", "on", show_);
  if (show_) {
    const a = Math.atan2(nr.x - P.pos.x, nr.z - P.pos.z) - P.yaw,
      k = Math.round(-a * 20) / 20;
    if (last.pa !== k) {
      last.pa = k;
      $("pt").style.transform = `rotate(${k}rad)`;
    }
  }
}
// ---------------------------------------------------------------- the devil's table
let HOST = null;
const DL = {};
function deal() {
  LIVE.on = 0;
  state = "deal";
  clearFoes();
  document.exitPointerLock?.();
  const pool = Object.keys(GIFTS)
    .filter((k) => !has(k) && !(k === "tongue" && (ME.pw || ME.k) === "mask"))
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  if (!pool.length) {
    state = "play";
    advance();
    return;
  }
  // whatever goes wrong with her body, the run goes on
  try {
    hostess();
    SC.add(HOST.root);
  } catch (e) {
    console.error(e);
    HOST = null;
    state = "play";
    advance();
    return;
  }
  let ba = 0,
    bd = 0;
  for (let i = 0; i < 12; i++) {
    const a = P.yaw + i * 0.5236,
      h = ray(V3(P.pos.x, P.pos.y + 1.2, P.pos.z), V3(Math.sin(a), 0, Math.cos(a)), 9).t;
    if (h > bd + 0.5) {
      bd = h;
      ba = a;
    }
  }
  DL.a = ba;
  DL.p = V3(P.pos.x + Math.sin(ba) * Math.min(2.5, bd - 0.8), P.pos.y, P.pos.z + Math.cos(ba) * Math.min(2.5, bd - 0.8));
  DL.t = 0;
  DL.sel = -1;
  DL.k = pool;
  DL.m = pool.map((k) => {
    const m = prop(GIFTS[k].m);
    const q = new T3.Box3().setFromObject(m),
      s = q.getSize(V3()),
      c = q.getCenter(V3()),
      g = new T3.Group();
    m.position.copy(c).negate();
    g.add(m);
    g.s = 0.46 / Math.max(s.x, s.y, s.z);
    g.k = k;
    m.material.uniforms.uGlow.value = 0.35;
    SC.add(g);
    return g;
  });
  AU.play("laugh", 0.9);
  AU.muff(900);
  const box_ = $("dl3");
  box_.replaceChildren(
    ...pool.map((k, i) => {
      const b = document.createElement("button"),
        g = GIFTS[k],
        mk = (c, t) => {
          const s = document.createElement("span");
          s.className = c;
          s.textContent = t;
          return s;
        };
      b.append(mk("gv", g.g), mk("ls3", g.l));
      b.onclick = () => take(i);
      b.onfocus = () => (DL.sel = i);
      return b;
    }),
  );
  show(["deal"]);
}
function dealKey(k) {
  const i = ["Digit1", "Digit2", "Digit3"].indexOf(k);
  if (i >= 0 && DL.k[i]) take(i);
  else if (k === "Digit4" || k === "Escape") take(-1);
}
function take(i, now) {
  if ((DL.t < 0.5 && !now) || state !== "deal") return;
  AU.muff(18000);
  if (i >= 0) {
    P.gifts.push(DL.k[i]);
    if (has("shadow")) P.ap = 0;
    dress();
    P.hp = Math.min(P.hp, hpMax());
    AU.play("deal", 1);
    FXV.comic = 0.3;
    FXV.gl = 1;
    FXV.shake += 0.3;
  } else {
    P.hp = hpMax();
    P.ap = has("shadow") ? 0 : 50;
    AU.play("pick", 0.8);
  }
  for (const m of DL.m) SC.remove(m);
  SC.remove(HOST.root);
  state = "play";
  show(TOUCH ? ["hud", "touch"] : ["hud"]);
  for (const k in I) I[k] = 0;
  lock();
  advance();
}
function dealTick(dt) {
  DL.t += dt;
  RG.root.visible = false;
  const r = HOST,
    t = DL.t;
  r.root.position.copy(DL.p);
  // up in the air above the three of them
  r.root.position.y += 0.8;
  r.root.rotation.y = DL.a + Math.PI;
  hostPose(r, t, dt);
  const f = V3(Math.sin(DL.a), 0, Math.cos(DL.a)),
    x = V3(-f.z, 0, f.x);
  DL.m.forEach((g, i) => {
    const on = DL.sel === i,
      pt = CAM.aspect < 1,
      o = (i - (DL.m.length - 1) / 2) * (pt ? 0.37 : 0.78);
    g.position.copy(DL.p).addScaledVector(f, -1.05).addScaledVector(x, o);
    g.position.y += 1.24 + 0.05 * Math.sin(t * 2.2 + i * 2) + (on ? 0.08 : 0);
    g.rotation.set(0, DL.a + Math.PI + Math.sin(t * 1.2 + i) * 0.6, g.k === "hand" ? Math.PI : 0); // the claw was made hanging: stand it on its wrist
    g.scale.setScalar(lerp(g.scale.x, g.s * (pt ? 0.7 : 1) * (on ? 1.35 : 1), 1 - Math.exp(-dt * 12)));
  });
  flash(
    V3()
      .copy(DL.p)
      .addScaledVector(f, -1)
      .setY(DL.p.y + 1.6),
    [0.55, 0.12, 0.12],
    6,
    0.03,
  );
}
// ---------------------------------------------------------------- start, pause, end
function clearFoes() {
  typeof ALLY !== "undefined" && ALLY.clear && ALLY.clear();
  for (const e of EN) if (!e.net) e.remove();
  for (const n of HD.nums || []) n.el.remove();
  HD.nums = [];
  EN.length = 0;
  for (const q of PK) SC.remove(q.m);
  for (const b of BL) if (b.m) SC.remove(b.m);
  for (const q of PR) SC.remove(q.m);
  EXEC.x = null;
  if (P.sigA && P.sigA.m) SC.remove(P.sigA.m);
  P.sigA = null;
  P.rail = null;
  AU.hold("grind", 0);
  AU.hold("purr", 0);
  PK.length = BL.length = PR.length = TM.length = 0;
  HD.boss = null;
  DU = null;
  HD.duel(0);
  if (AU.lp) AU.muff(18000);
}
function clearWorld() {
  clearFoes();
  for (const g of gibs) SC.remove(g.m);
  for (const d of decals) SC.remove(d);
  gibs.length = decals.length = parts.length = tracers.length = lights.length = rings.length = 0;
}
function menu() {
  THEATER.done();
  BOTS.reset();
  if (typeof MK !== "undefined") MK.up();
  REPLAY.stop();
  EXEC.x = null;
  LIVE.on = 0;
  LIVE.next = -1;
  TRAIN.end();
  NET.leave();
  state = "menu";
  RD.mode = "waves";
  opt.diff = SAVE.get("diff", 1);
  WV.reset();
  RD.on = false;
  RD.dk = 0;
  W.red = 0;
  G.tempo = 1;
  AU.rate(1);
  P.gifts = [];
  clearWorld();
  setTwist("none");
  if (W.map !== "keep") loadMap(SC, "keep");
  document.exitPointerLock?.();
  setGirl(ME);
  resetP();
  P.pos.set(0, 0, -24);
  P.pos.y = Math.max(0, floorY(P.pos.clone().setY(3)));
  UI.c = null;
  UI.turn = 0;
  UI.cur = "";
  P.op.copy(P.pos);
  P.rp.copy(P.pos);
  P.yaw = P.byaw = Math.PI;
  show(["menu"]);
  card();
  if (AU.ctx) AU.music("music4");
}
function begin(m) {
  if (m !== "brawl" && m !== "coop") NET.leave();
  RD.mode = typeof m === "string" ? m : RD.mode;
  AU.init();
  clearWorld();
  P.gifts = [];
  REPLAY.stop();
  EXEC.x = null;
  LIVE.on = 0;
  LIVE.next = -1;
  TRAIN.end();
  setGirl(ME);
  resetP();
  stats = { kills: 0, dmg: 0, score: 0, t: 0 };
  ST.pts = 0;
  ST.log = [];
  ST.dirty = 1;
  for (const k in I) I[k] = 0;
  Object.assign(RD, { n: 0, loop: 0, s: 0, r: 0, me: 0, them: 0, lt: null, rest: 0, foe: null, dk: 0 });
  state = "play";
  show(TOUCH ? ["hud", "touch"] : ["hud"]);
  lock();
  HD.view();
  if (RD.mode === "brawl") {
    RD.boss = false;
    RD.on = true;
    setTwist("none");
    W.red = 0;
    $("feed").replaceChildren();
    NET.start();
    return;
  }
  if (COOP()) {
    WV.reset();
    WV.want = WV.gid + 1;
    WV.over = 0;
    WV.dir = "";
    WV.sync = 2.4;
    RD.on = false;
    RD.boss = false;
    RD.t = 60;
    setTwist("none");
    place();
    HD.round();
    HD.title("Getting ready");
    return;
  }
  if (RD.mode === "train") return TRAIN.begin();
  if (RD.mode === "duel") {
    const k = RD.pm || pick(MAPL());
    if (W.map !== k) loadMap(SC, k);
    HD.title(MAPS[k].n);
    duelRound();
  } else toStage(+(window.__s || 0));
}
// online there is no pause: the menu opens over a match that keeps going. Only a hidden tab still steps you out
function pause(hid) {
  if (state !== "play") return;
  if (ONL() && NET.room && !hid) return liveMenu();
  LIVE.on = 0;
  dropAll();
  state = "pause";
  $("rst").textContent =
    RD.mode === "brawl"
      ? "The match keeps going while you are away. You come back somewhere new."
      : COOP() && WV.mates().length
        ? "Your friends keep fighting while you are away."
        : "";
  $("inv").style.display = NET.room ? "" : "none";
  $("inv").textContent = "Copy invite link";
  if (NET.room) $("rst").textContent = "Room " + NET.code + ". " + $("rst").textContent;
  LIVE.draw("pcl");
  show(["pause"]);
  document.exitPointerLock?.();
  if (AU.lp) AU.muff(500);
}
function resume() {
  state = "play";
  I.fire = 0;
  if (RD.mode === "brawl") respawn();
  show(TOUCH ? ["hud", "touch"] : ["hud"]);
  if (AU.lp) AU.muff(18000);
  lock();
}
function endGame(win) {
  if (state !== "play") return;
  if (RD.mode === "duel" && !win) {
    RD.them++;
    if (RD.them < 3) {
      HD.banner(RD.me + " : " + RD.them, "duel");
      duelRound();
      return;
    }
  }
  THEATER.done();
  state = "over";
  LIVE.on = 0;
  AU.rate(1);
  G.tempo = 1;
  document.exitPointerLock?.();
  const b = SAVE.get("best2", 0),
    nw = stats.score > b;
  if (nw) SAVE.set("best2", stats.score);
  $("ov1").textContent = RD.mode === "duel" ? (win ? "You won" : "You lost") : nw ? "New best" : "Dead";
  $("os").textContent = stats.score.toLocaleString();
  $("ow").textContent = RD.mode === "duel" ? RD.me + " : " + RD.them : RD.n;
  $("ok").textContent = stats.kills;
  $("ot").textContent = Math.floor(stats.t / 60) + ":" + String(Math.floor(stats.t % 60)).padStart(2, "0");
  show(["over"]);
}
// ---------------------------------------------------------------- main loop: rules on fixed 1/60 s steps, picture whenever the screen is ready
function resize() {
  const w = innerWidth,
    h = innerHeight;
  R.setPixelRatio(1);
  R.setSize(w, h, false);
  G.lowres = typeof UI !== "undefined" && UI.hi ? Math.max(opt.px, 760) : opt.px;
  PO.size(w, h);
  CAM.aspect = w / h;
  CAM.updateProjectionMatrix();
}
function step(dt) {
  QO.k = QA.k = 0;
  G.fr = (G.fr || 0) + 1;
  G.time += dt;
  G.uni.uT.value = G.time;
  worldTick(dt);
  if (state === "play") {
    stats.t += dt;
    assist(dt);
    updP(dt);
    NV.t -= dt;
    if (NV.t < 0 || NV.job) {
      if (!NV.job) NV.t = 0.2;
      navFlood(P.pos, 1600);
    }
    typeof ALLY !== "undefined" && ALLY.tick && ALLY.tick(dt);
    for (let i = EN.length - 1; i >= 0; i--) {
      const e = EN[i];
      if (e && e.tick(dt)) {
        e.remove();
        EN.splice(EN.indexOf(e), 1);
        if (e.eid) WV.F.delete(e.eid);
      }
    }
    if (COOP()) for (const g of NET.G.values()) g.tick(dt);
    else if (TEAM()) for (const g of NET.G.values()) if (!EN.includes(g)) g.tick(dt);
    if (RD.mode === "brawl") BOTS.tick(dt);
    BOX.count();
    THEATER.rec(dt);
    updB(dt);
    updPR(dt);
    updPK(dt);
    rounds(dt);
    if (state === "play") updStyle(dt);
    if (poolM && poolM.visible) {
      poolM.position.y = lerp(poolM.position.y, 0.16 + 0.04 * Math.sin(G.time * 2), 0.03);
    }
  } else if (state === "menu") menuPose(dt);
  else if (state === "deal") dealTick(dt);
  fxTick(dt);
}
function looks(raw) {
  const L = G.uni.uLP.value,
    C = G.uni.uLC.value;
  for (let i = 0; i < 6; i++) {
    const l = lights[lights.length - 1 - i];
    if (l) {
      const f = 1 - (l.t / l.l) * 0.8;
      L[i].set(l.p.x, l.p.y, l.p.z, l.r);
      C[i].set(l.c[0] * f, l.c[1] * f, l.c[2] * f);
    } else C[i].set(0, 0, 0);
  }
  let nr = null,
    nd = 9;
  for (const q of W.lamps) {
    const d = Math.hypot(q.x - P.pos.x, q.y - P.pos.y - 1, q.z - P.pos.z);
    if (d < nd) {
      nd = d;
      nr = q;
    }
  }
  const s = W.sk,
    k = nr ? clamp(1 - nd / 9, 0, 1) * 0.7 : 0,
    c = nr ? nr.c : [0, 0, 0];
  G.redV = lerp(G.redV || 0, W.red || 0, 1 - Math.exp(-raw * 0.9));
  const r = G.redV,
    rd = SKY.red;
  G.uni.uSun.value.setRGB(...[0, 1, 2].map((i) => lerp(lerp(s.sun[i], rd.sun[i], r), c[i] * 0.85 + 0.12, k)));
  G.uni.uSky.value.setRGB(...[0, 1, 2].map((i) => lerp(s.sky[i], rd.sky[i], r)));
  G.uni.uFog.value.setRGB(...[0, 1, 2].map((i) => lerp(s.fog[i], rd.fog[i], r)));
  W.sky.material.uniforms.r.value = r;
  G.dk = lerp(G.dk || 0, RD.dk && state !== "menu" ? 1 : 0, 1 - Math.exp(-raw * 5));
  if (G.dk < 0.004) G.dk = 0;
  G.uni.uDark.value = G.dk;
  {
    const y = Math.atan2(CAM.matrixWorld.elements[8], CAM.matrixWorld.elements[10]),
      q = state === "menu" ? 0.5 : 0.72;
    G.uni.uSunD.value.set(lerp(G.sky.sd[0], Math.sin(y + q), 0.6), 0.62, lerp(G.sky.sd[2], Math.cos(y + q), 0.6)).normalize();
  }
  const u = PO.fi.uniforms,
    lw = P.alive && state === "play" ? clamp((38 - P.hp) / 30, 0, 1) : 0;
  u.hurt.value = FXV.hurt;
  u.low.value = lerp(u.low.value, Math.max(lw, FXV.hurt * 0.6), 1 - Math.exp(-raw * 10));
  u.ab.value = FXV.ab + FXV.hurt * 1.4 + G.dk * 0.4;
  u.rage.value = P.rage > 0 ? 1 : 0;
  u.gl.value = FXV.gl;
  u.spd.value = lerp(u.spd.value, state === "play" ? FXV.spd || 0 : 0, 1 - Math.exp(-raw * 8));
  u.flip.value = state === "play" ? FXV.flip || 0 : 0;
  u.comic.value = FXV.comic > 0 ? 1 : 0;
  u.blind.value = has("eye") && state === "play" ? 1 : 0;
  if (FXV.comic > 0) FXV.comic -= raw;
}
let lt = 0,
  acc = 0;
const H = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = Math.min(0.1, (now - lt) / 1000 || 0.016);
  lt = now;
  if (state === "load") return;
  let sc = G.tempo || 1;
  if (FXV.stop > 0) {
    FXV.stop -= raw;
    sc *= 0.05;
  }
  if (FXV.slowT > 0) {
    FXV.slowT -= raw;
    sc *= FXV.slow;
  }
  if (state === "pause") sc = 0;
  if (RD.mode === "brawl" && state === "play") sc = 1;
  if (COOP() && state === "play") sc = G.tempo || 1;
  if (state === "over") sc = 0.3;
  if (state === "menu" || state === "deal") sc = 1;
  if (state === "theater") sc = acc = 0;
  acc = Math.min(acc + raw * sc, 0.1);
  let n = 0;
  while (acc >= H) {
    acc -= H;
    n++;
    // a fault in one step may not stop the game: say so and go on
    try {
      step(H);
    } catch (e) {
      console.error(e);
    }
    if (state === "pause") break;
  }
  if (state === "theater") n = THEATER.frame(raw);
  poseNow();
  P.rp.lerpVectors(P.op, P.pos, state === "play" ? clamp(acc / H, 0, 1) : 1);
  if (P.op.distanceToSquared(P.pos) > 9) P.rp.copy(P.pos);
  camera(raw);
  if (n) {
    QO.flush();
    QA.flush();
  }
  shadows();
  looks(raw);
  if (state === "play") hud(raw);
  NET.tick(raw);
  if (!SIG.frame(raw)) PO.render(typeof stage === "function" ? stage() : SC, CAM);
  if (SIG.on) SIG.tick(raw);
}
// a plain screen that says what is wrong and what to do about it
function stuck(t, h, fresh) {
  let d = $("stk");
  if (d) return;
  d = document.createElement("div");
  d.id = "stk";
  d.setAttribute("role", "alert");
  d.style.cssText = "position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;gap:18px;align-items:center;justify-content:center;text-align:center;padding:24px;background:rgba(8,1,3,.94);color:#eadccb;font:20px/1.45 inherit";
  const p = (s, c) => Object.assign(document.createElement("p"), { textContent: s, style: "margin:0;max-width:34em;" + c }),
    b = (s, f) => Object.assign(document.createElement("button"), { textContent: s, onclick: f, style: "font:inherit;color:#fff;background:#8d0f1c;border:0;padding:12px 26px;cursor:pointer" }),
    w = document.createElement("div");
  w.style.cssText = "display:flex;gap:14px;flex-wrap:wrap;justify-content:center";
  w.append(b("Try again", () => location.reload()));
  if (fresh)
    w.append(
      b("Start fresh", () => {
        try {
          for (const k of Object.keys(localStorage)) if (/^rb_/.test(k)) localStorage.setItem("old" + k, localStorage[k]), localStorage.removeItem(k);
        } catch {}
        location.reload();
      }),
    );
  d.append(p(t, "font-size:1.4em;color:#ff4a55"), p(h, ""), w);
  document.body.append(d);
}
// no graphics card in use: the game runs, badly. Say why
function slowCard() {
  const g = R.getContext(),
    x = g.getExtension("WEBGL_debug_renderer_info"),
    n = x ? String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)) : "";
  if (!/swiftshader|basic render|llvmpipe|software/i.test(n)) return;
  const d = document.createElement("p");
  d.textContent = "This browser is not using your graphics card, so the game will be slow. Browser settings, System, turn on graphics acceleration, then restart the browser.";
  d.style.cssText = "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:50;margin:0;max-width:min(92vw,46em);padding:10px 18px;background:rgba(8,1,3,.94);color:#eadccb;border:1px solid #8d0f1c;font:16px/1.4 inherit;text-align:center;cursor:pointer";
  d.onclick = () => d.remove();
  setTimeout(() => d.remove(), 14000);
  document.body.append(d);
}
async function boot() {
  try {
    R = new T3.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  } catch (e) {
    R = new T3.WebGLRenderer({ antialias: false });
  }
  // the browser can take the graphics away mid game. Say so instead of freezing
  R.domElement.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    stuck("Your browser dropped the 3D graphics.", "Close every window of this browser, open it again and come back.");
  });
  R.outputColorSpace = T3.LinearSRGBColorSpace;
  $("view").append(R.domElement);
  PO = new Post(R);
  SC = new T3.Scene();
  CAM = new T3.PerspectiveCamera(62, 1, 0.06, 260);
  const slow = setTimeout(() => $("ltx") && ($("ltx").textContent = "Still loading. Slow internet can take a minute"), 12000);
  await loadAll((f) => {
    $("bar").style.width = f * 85 + "%";
  });
  clearTimeout(slow);
  await new Promise((r) => setTimeout(r, 30));
  loadMap(SC, "keep");
  $("bar").style.width = "100%";
  QO = new Quads(3200, ps2(null, { side: T3.DoubleSide }));
  QA = new Quads(2200, ps2(null, { add: 1, trans: 1 }));
  const w = new T3.Color(0.95, 0.95, 0.95);
  for (const k of ["uSky", "uGnd", "uSun"]) QO.m.material.uniforms[k] = { value: k === "uSun" ? new T3.Color(0.2, 0.2, 0.2) : w };
  QA.m.renderOrder = 5;
  SC.add(QO.m, QA.m);
  QA.m.material.fragmentShader = QA.m.material.fragmentShader.replace("gl_FragColor=vec4(o,uAlpha);", "gl_FragColor=vec4(vC.rgb*1.15*(1.-vF*.6),1.);");
  dgeo = new T3.PlaneGeometry(1, 1);
  {
    const c = new Float32Array(16).fill(1);
    for (let i = 3; i < 16; i += 4) c[i] = 0.4;
    dgeo.setAttribute("acol", new T3.BufferAttribute(c, 4));
  }
  sgeo = new T3.CircleGeometry(1, 12);
  dtex = ctex(
    cvs(64, 64, (x) => {
      x.fillStyle = "#fff";
      x.beginPath();
      for (let i = 0; i <= 26; i++) {
        const a = (i / 26) * 6.283,
          r = 13 + sr(8) + (i % 4 === 0 ? 11 : 0);
        x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r);
      }
      x.fill();
      for (let i = 0; i < 14; i++) {
        const a = sr(6.283),
          r = sr(20, 30);
        x.beginPath();
        x.arc(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, sr(1, 3.4), 0, 7);
        x.fill();
      }
    }),
    false,
  );
  pillTex();
  const mkEye = (bg, vc, ir, n) =>
    ctex(
      cvs(256, 128, (x, w, h) => {
        x.fillStyle = bg;
        x.fillRect(0, 0, w, h);
        x.strokeStyle = vc;
        for (let i = 0; i < n; i++) {
          let a = sr(6.283),
            r = h * 0.48;
          x.lineWidth = sr(1.5, 3.4);
          x.beginPath();
          x.moveTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
          for (let k = 0; k < 5; k++) {
            r -= h * 0.045;
            a += sr(-0.18, 0.18);
            x.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
          }
          x.stroke();
        }
        for (let i = 0; i < 30; i++) {
          let a = sr(w),
            b = sr(h);
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(a, b);
          for (let k = 0; k < 4; k++) x.lineTo((a += sr(-10, 10)), (b += sr(-10, 10)));
          x.stroke();
        }
        x.fillStyle = INK;
        x.beginPath();
        x.arc(128, 64, 33, 0, 7);
        x.fill();
        x.fillStyle = ir;
        x.beginPath();
        x.arc(128, 64, 28, 0, 7);
        x.fill();
        for (let i = 0; i < 22; i++) {
          const a = (i / 22) * 6.283;
          il(x, 128 + Math.cos(a) * 14, 64 + Math.sin(a) * 14, 128 + Math.cos(a) * 28, 64 + Math.sin(a) * 28, 1.5);
        }
        x.fillStyle = "#000";
        x.beginPath();
        x.arc(128, 64, 15, 0, 7);
        x.fill();
        x.fillStyle = "#fff";
        x.fillRect(112, 48, 8, 8);
        x.fillRect(136, 74, 4, 4);
      }),
      false,
    );
  eyeTex = mkEye("#f0e8e0", "#c01828", "#8a86a0", 14);
  bossTex = mkEye("#e6b9b4", "#a00514", "#ff1f3d", 34);
  setGirl(ME);
  resetP();
  bind();
  wire();
  addEventListener("resize", () => (resize(), menuHeel()));
  resize();
  menu();
  R.compile(SC, CAM);
  if (window.LHL) {
    window.LHL.destroy();
    window.LHL = null;
    menuHeel();
  }
  $("load").remove();
  slowCard();
  loadGuys();
  requestAnimationFrame(frame);
  const rm = (new URLSearchParams(location.search).get("room") || "").toUpperCase();
  if (/^[A-Z0-9]{4}$/.test(rm)) {
    UI.inv = rm;
    openOnline();
  }
}
boot().catch((e) => {
  console.error(e);
  if (/webgl/i.test(e.message)) stuck("Your browser has 3D graphics turned off.", "Close every window of this browser and open it again. If that does not help: browser settings, System, turn on graphics acceleration, then relaunch.");
  else stuck("Could not start: " + e.message, "Try again first. If it keeps happening, start fresh: your girls are put aside, not deleted.", 1);
});
