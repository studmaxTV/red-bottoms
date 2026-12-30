// live.js: the parts of version 7 that sit on top of the fight. The AI you duel, the men in the waves, blades that swat
// bullets, finishers, the kill replay, the menu that does not stop the match, and the training room.
"use strict";
// ---------------------------------------------------------------- blades against bullets
const SWAT_U = 0; // a cut covers nobody: only the block button stops bullets
// one swing can only swat so much, so a parry stays the better answer to a big gun
function swat(dm) {
  return false; // cuts no longer stop bullets: that is what the block button is for
  const s = P.slash;
  if (!s || s.n === 6 || s.t > s.d * SWAT_U || !s.rg || ME.fist || P.brk > 0 || DU || (s.sw || 0) > (P.ground ? 60 : 85)) return false;
  s.sw = (s.sw || 0) + dm;
  return true;
}
function swatFx(p) {
  AU.play("clang", 0.55, rnd(1.2, 1.45));
  sparks(p, 9);
  flash(p, [1.8, 1.5, 0.9], 7, 0.07);
  P.sig = Math.max(0, P.sig - 0.15);
  style("Swatted", 14);
}
function deflect(b, f) {
  swatFx(b.p);
  b.foe = false;
  b.home = 0;
  b.t = Math.max(0, b.l - 0.5);
  b.dmg *= 0.5;
  const d = (f || aimDir(V3())).clone().add(V3(rnd(-0.7, 0.7), rnd(0, 0.8), rnd(-0.7, 0.7))).normalize();
  b.v.copy(d).multiplyScalar(Math.min(40, b.v.length() * 0.8));
}
// ---------------------------------------------------------------- the same small aim help for everybody online
const aidK = () => (RD.mode === "brawl" ? 0.8 : opt.aid);
// ---------------------------------------------------------------- killing with style fills the power
function flair() {
  if (!P.alive) return;
  const [n, k] =
    P.rail ? ["Rail kill", 1.8] : P.wallT > 0 ? ["Wall run kill", 1.8] : P.slide > 0 && P.ground ? ["Slide kill", 1.1] : !P.ground && P.air > 0.12 ? ["Air kill", 1.2] : ["", 0];
  if (!k) return;
  P.sig = Math.max(0, P.sig - k);
  style(n, 60);
}
// ---------------------------------------------------------------- finishers: one for each girl, on somebody who is nearly dead
// b: [when, which cut, what else]. when runs 0 to 1
const cutP = (n, d = 0.24) => (P.slash = { n, t: 0, d, dm: 0, rg: 0, kb: 0, hits: 1, done: 1, set: new Set(), hit: true, odd: n === 1 && ME.two });
const around = (e, a, r = 1.25) => {
  const y = Math.atan2(P.pos.x - e.pos.x, P.pos.z - e.pos.z) + a;
  warpTo(e.pos.x + Math.sin(y) * (e.r + r), e.pos.y + 0.05, e.pos.z + Math.cos(y) * (e.r + r));
};
const FIN = {
  ribs: { n: "Open wide", d: 0.85, b: [[0, 0], [0.16, 1], [0.32, 0], [0.48, 1], [0.7, 4]] },
  vesper: { n: "Last amen", d: 0.95, up: 1.7, b: [[0, 3], [0.62, 2, "boom"]] },
  mask: { n: "Behind you", d: 0.75, b: [[0, 5], [0.34, 0, "behind"], [0.68, 5]] },
  riot: { n: "Saw it coming", d: 1, b: [[0, 5, "saw"], [0.2, 5], [0.4, 5, "saw"], [0.6, 5], [0.8, 3]] },
  knox: { n: "Lights out", d: 0.75, b: [[0, 5], [0.18, 5], [0.36, 5], [0.66, 3, "boom"]] },
  spine: { n: "Pin cushion", d: 0.8, b: [[0, 4, "spikes"], [0.3, 1, "spikes"], [0.68, 2]] },
  fang: { n: "Kiss goodnight", d: 0.85, heal: 35, b: [[0, 5, "bite"], [0.3, 5, "bite"], [0.62, 5, "bite"]] },
  ash: { n: "Already dead", d: 0.9, b: [[0, 0, "through"], [0.55, -1, "sheath"]] },
  any: { n: "Final note", d: 0.8, b: [[0, 0], [0.25, 1], [0.6, 4, "boom"]] },
};
const EXEC = {
  x: null,
  ok(e) {
    if (e.big || e.heavy || e.dead || e.off || e.pop > 0.2) return false;
    if (e.net) return e.hp < 34 && !(e.S_[12] & (256 | 128));
    return e.hp < e.mx * (e.boss ? 0.14 : 0.3);
  },
  near() {
    if (this.x || DU || !P.alive || P.sigA || state !== "play") return null;
    let b = null,
      bd = 3.4;
    const o = chest(),
      f = aimDir(V3());
    for (const e of EN) {
      if (!this.ok(e)) continue;
      const d = V3().subVectors(e.c(), o),
        l = d.length() - e.r;
      if (l < bd && d.normalize().dot(f) > 0.3) {
        bd = l;
        b = e;
      }
    }
    return b;
  },
  start() {
    const e = this.near();
    if (!e) return false;
    const F = FIN[ME.k] || FIN[ME.pw] || FIN.any,
      d = F.d * (e.net ? 0.55 : 1);
    this.x = { e, F, t: 0, d, i: 0, y: P.pos.y };
    if (!e.net) {
      e.pin = d + 0.1;
      e.wind = 0;
      e.sl = null;
    }
    P.rail = P.grab = null;
    P.tr = null;
    P.rel = 0;
    P.zm = 0;
    P.dashT = 0;
    P.wallT = 0;
    HD.power(F.n);
    FXV.ab = 1.4;
    AU.play("finish", 0.5, 1.3);
    return true;
  },
  tick(dt) {
    const x = this.x,
      e = x.e;
    if (e.dead || e.off || !P.alive || e.gone || (e.net && !NET.G.has(e.id))) return this.end();
    x.t += dt;
    if (P.slash) {
      P.slash.t += dt;
      if (P.slash.t >= P.slash.d) P.slash = null;
    }
    P.inv = Math.max(P.inv, 0.12);
    P.vel.set(0, 0, 0);
    P.aimT = 0.4;
    I.slash = I.fire = I.jump = I.dash = 0;
    if (!e.net) e.pin = Math.max(e.pin, 0.1);
    const u = x.t / x.d,
      d = V3().subVectors(e.pos, P.pos).setY(0),
      l = d.length() || 1;
    d.multiplyScalar(1 / l);
    const w = e.r + 1.15,
      k = 1 - Math.exp(-dt * 18);
    if (l > w + 0.05 || l < w - 0.4) {
      P.pos.x += d.x * (l - w) * k;
      P.pos.z += d.z * (l - w) * k;
    }
    const up = x.F.up ? x.F.up * Math.sin(Math.PI * clamp(u / 0.72, 0, 1)) : 0;
    P.pos.y += (e.pos.y + up + 0.02 - P.pos.y) * k;
    keepIn(P);
    unstick();
    const ty = Math.atan2(d.x, d.z);
    P.yaw += wrapA(ty - P.yaw) * (1 - Math.exp(-dt * 16));
    P.pit = lerp(P.pit, 0, 1 - Math.exp(-dt * 8));
    P.byaw = P.yaw;
    while (x.i < x.F.b.length && u >= x.F.b[x.i][0]) this.beat(x, ...x.F.b[x.i++]);
    if (x.t >= x.d) {
      this.end();
      const c = e.c(),
        gap = c.distanceTo(chest());
      if (gap < 5.5) {
        const v = V3().subVectors(c, chest()).normalize();
        v.y = 0.35;
        e.pin = 0;
        e.hit(e.net ? 170 : 9999, v, { sl: 0, p: c, fin: 1 });
        blood(c, 50, v);
        FXV.comic = 0.22;
        FXV.stop = 0.12;
        FXV.shake += 0.3;
        AU.play("finish", 0.9);
        HD.slashLine();
        style(x.F.n, 240);
        P.hp = Math.min(hpMax(), P.hp + (x.F.heal || 15));
        P.sig = Math.max(0, P.sig - 1.5);
        P.dashN = dashMax();
      }
    }
  },
  beat(x, t, n, fx) {
    const e = x.e,
      c = e.c();
    if (n >= 0) cutP(ME.fist && n !== 3 ? 5 : n, fx === "saw" ? 0.4 : 0.24);
    if (n >= 0) {
      blood(c, 14, V3().subVectors(c, chest()).normalize());
      AU.play(ME.fist ? "thud" : ME.k === "riot" ? "saw" : "slash1", 0.7, rnd(0.95, 1.25));
      AU.play("hit", 0.5);
      FXV.shake += 0.08;
      if (e.rig) e.rig.jolt(rnd(-1, 1), 0, -1, 26);
    }
    if (fx === "boom") {
      ring(c, 2.6, [1, 0.2, 0.25], 0.3, 0);
      AU.play("boom", 0.5, 1.3);
      FXV.shake += 0.15;
    } else if (fx === "behind" || fx === "through") {
      ink(chest(), 12, 3);
      around(e, Math.PI);
      P.yaw = P.byaw = Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z);
      AU.play("blink", 0.7, 1.2);
      ink(chest(), 12, 3);
    } else if (fx === "spikes") {
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785 + t;
        beam(QO, e.pos.clone().add(V3(Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1)), c.clone().setY(c.y + 0.4), 0.07, 0.05, 0.02, 0.05, 0.01);
      }
      ring(e.pos, 2, [0.8, 0.85, 1], 0.3);
      AU.play("thorns", 0.7);
    } else if (fx === "bite") {
      AU.play("bite", 0.9);
      blood(c.setY(c.y + 0.45), 18, UP);
    } else if (fx === "sheath") AU.play("sheath", 1);
  },
  end() {
    if (!this.x) return;
    this.x = null;
    P.slash = null;
    P.inv = Math.max(P.inv, 0.35);
    P.op.copy(P.pos);
  },
};
// ---------------------------------------------------------------- kill replay: the last seconds again, over the shoulder of whoever got you
const REPLAY = {
  AFTER: 0.95,
  LEN: 2.9,
  on: 0,
  L: [],
  acc: 0,
  // called 60 times a second in online fights
  tick(dt) {
    this.acc += dt;
    if (this.on) return this.play(dt);
    if (this.acc < 0.048) return;
    this.acc = 0;
    const g = {};
    for (const q of NET.G.values()) g[q.id] = q.S_;
    this.L.push({ t: G.time, me: NET.pack(), g });
    while (this.L.length && this.L[0].t < G.time - this.LEN - this.AFTER) this.L.shift();
  },
  start(src) {
    const k = src && src.net && NET.G.get(src.id),
      L = k ? this.L.filter((q) => q.g[k.id] && q.me) : [];
    if (RD.mode !== "brawl" || !NET.room) return;
    if (!k || L.length < 18 || NET.over > 0) return this.wait();
    const mk = (id, c, s) => {
      const g = new Ghost(id, c.i, s, c.o | 0, Math.max(0, BK.indexOf(c.blade)), c.c || "");
      g.tag.remove();
      return g;
    };
    try {
      this.K = mk("~k", k.cfg, L[0].g[k.id]);
      this.M = mk("~m", ME, L[0].me);
    } catch (e) {
      console.log("replay", e.message);
      this.K = null;
      return this.wait();
    }
    this.on = 1;
    this.id = k.id;
    this.C = L;
    this.i = 0;
    this.t = L[0].t;
    this.end = L[L.length - 1].t + 0.15;
    this.cy = null;
    P.sp_ = 1;
    $("rpn").textContent = k.nm || "Someone";
    $("rpl").classList.add("on");
    document.body.classList.add("rep");
  },
  wait() {
    setTimeout(() => RD.mode === "brawl" && !P.alive && respawn(), 1000);
  },
  play(dt) {
    const near = this.end - this.t < 1.05 ? 0.6 : 1;
    this.t += dt * near;
    while (this.i < this.C.length && this.C[this.i].t <= this.t) {
      const q = this.C[this.i++];
      this.K.push(q.g[this.id]);
      this.M.push(q.me);
    }
    this.K.tick(dt);
    this.M.tick(dt);
    if (this.t >= this.end) this.skip();
  },
  skip() {
    if (!this.on) return;
    this.stop();
    if (RD.mode === "brawl" && !P.alive) respawn();
  },
  stop() {
    this.L.length = 0;
    if (!this.on) return;
    this.on = 0;
    for (const g of [this.K, this.M])
      if (g) {
        g.remove();
        g.tag.remove();
      }
    this.K = this.M = this.C = null;
    $("rpl").classList.remove("on");
    document.body.classList.remove("rep");
    P.camD = 3;
    cs.pv = null;
  },
  cam(dt) {
    const g = this.K,
      s = g.S_,
      yaw = g.ly ?? s[3],
      pit = clamp(g.lp ?? s[4], -1.2, 1.2),
      f = V3(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)),
      r = V3(-Math.cos(yaw), 0, Math.sin(yaw)),
      pv = g.pos.clone().setY(g.pos.y + 1.62).addScaledVector(r, 0.55),
      d = Math.max(0.5, ray(pv, f.clone().negate(), 2.7, 1).t - 0.3);
    pv.addScaledVector(f, -Math.min(2.4, d));
    if (!this.cy) this.cy = pv.clone();
    this.cy.lerp(pv, 1 - Math.exp(-dt * 24));
    CAM.position.copy(this.cy);
    if (W.pool === null && CAM.position.y < 0.15) CAM.position.y = 0.15;
    CAM.lookAt(t1.copy(CAM.position).add(f));
    CAM.fov = CAM.aspect < 1 ? 78 : 64;
    CAM.updateProjectionMatrix();
    CAM.updateMatrixWorld();
    cs.at = (cs.at || V3()).copy(CAM.position);
    FXV.spd = FXV.mx = FXV.my = FXV.flip = 0;
    RG.root.visible = false;
    for (const q of NET.G.values()) q.g.visible = false;
  },
};
// ---------------------------------------------------------------- the menu for a match that keeps going, and changing class
const LIVE = {
  on: 0,
  next: -1,
  // puts on whatever class was picked. Called on every new life and new round
  dress() {
    const i = this.next;
    this.next = -1;
    if (i >= 0 && (i !== CI || !ONL())) {
      const am = P.brk;
      wear(i);
      P.brk = am;
    }
  },
  pick(i) {
    if (RD.mode === "train") {
      this.next = i;
      this.dress();
      TRAIN.fresh();
    } else if (RD.mode === "brawl" ? !NET.G.size || !P.alive : !RD.on) {
      this.next = i;
      if (P.alive) this.dress();
    } else this.next = i;
    this.draw(this.on ? "lcl" : "pcl");
  },
  note() {
    if (this.next < 0 || this.next === CI) return "";
    return CLS[this.next].n + (ONL() ? " on your next life" : " next round");
  },
  draw(id) {
    const on = this.next >= 0 ? this.next : CI;
    $(id).replaceChildren(
      ...CLS.map((c, i) => {
        // a card: who she is, what she carries
        const b = el("button", i === on ? "on" : ""), f = el("i", "fc"), w = el("span", "cw");
        MINE.full(c, (u) => (f.style.backgroundImage = `url(${u})`));
        w.append(...[...c.guns, c.b].map((k) => pic(el("i", "pic"), k)));
        b.append(f, w, el("b", "", c.n));
        b.setAttribute("aria-label", c.n);
        b.setAttribute("aria-pressed", i === on ? "true" : "false");
        b.onclick = () => this.pick(i);
        return b;
      }),
    );
    $(id + "t").textContent = this.note();
  },
  open() {
    if (this.on) return;
    this.on = 1;
    dropAll();
    document.exitPointerLock?.();
    UI.keep = "";
    $("lvs").textContent = "Room " + NET.code + ". The match keeps going." + (GUNG() ? " The game hands you your guns, the blade is yours." : "");
    $("lvb").textContent = BOTS.label();
    $("lvb").style.display = BOTS.ok() ? "" : "none";
    this.draw("lcl");
    show(["hud", "live"]);
  },
  close() {
    if (!this.on) return;
    this.on = 0;
    dropAll();
    show(TOUCH ? ["hud", "touch"] : ["hud"]);
    lock();
  },
  wire() {
    for (const [i, f] of Object.entries({
      lvr: () => this.close(),
      lvo: openOptions,
      lvk: openKeys,
      lvi: invite,
      lvb: () => { BOTS.next(); $("lvb").textContent = BOTS.label(); },
      lvq: menu,
    }))
      if ($(i)) $(i).onclick = f;
  },
};
const liveMenu = () => LIVE.open();
// plain markup, so the look of it lives with the other menus
{
  const add = (id, h) => {
    if (!$(id)) $("pause").insertAdjacentHTML("beforebegin", h);
  };
  add(
    "live",
    `<section id="live" class="scr"><div class="in"><h2>Still live</h2><p id="lvs"></p><nav class="ls"><button class="bk" id="lvr">Back to the fight</button><button id="lvi">Copy invite link</button><button id="lvb"></button><button id="lvo">Options</button><button id="lvk">Keybinds</button><button id="lvq">Quit to menu</button></nav><div class="deckc"><p class="cap">Change class <span id="lclt"></span></p><div class="cll" id="lcl"></div></div></div></section>`,
  );
  if (!$("dnm")) $("deal").insertAdjacentHTML("afterbegin", `<p id="dnm"><b>Sable</b><i></i></p>`);
  if (!$("rpl"))
    document.body.insertAdjacentHTML("beforeend", `<div id="rpl"><b>How <span id="rpn"></span> got you</b><i>${TOUCH ? "Tap" : "Space"} to skip</i></div><div id="trn"><b></b><span></span></div>`);
  if (!$("pcl")) $("pause").querySelector(".ls").insertAdjacentHTML("afterend", `<div class="deckc"><p class="cap">Change class <span id="pclt"></span></p><div class="cll" id="pcl"></div></div>`);
  document.head.insertAdjacentHTML(
    "beforeend",
    `<style id="livecss">
#lvr{color:#fff3dc!important}#live{background:linear-gradient(90deg,#050103cc,#05010366)}#live .in{max-height:100vh;overflow:auto}
#rpl,#trn{position:fixed;left:0;right:0;text-align:center;pointer-events:none;display:none;font:400 30px/1.1 var(--sc);text-shadow:0 2px 0 #000,0 0 12px #000;z-index:4}#rpl{bottom:9vh}#rpl.on,#trn.on{display:block}#rpl i,#trn span{display:block;font:400 18px/1.4 var(--sc);color:#d9c3a8}#trn{top:12px}#trn b{font-weight:400;font-size:40px}
#dnm{position:absolute;left:0;right:0;top:3vh;text-align:center;font:400 22px/1.2 var(--sc);text-shadow:0 2px 0 #000,0 0 12px #000}#dnm b{display:block;font:400 min(9vh,64px)/1 var(--bl);color:var(--r)}#dnm i{font-style:normal}
.rep #hud{opacity:0}.rep #touch{opacity:0}
</style>`,
  );
}
// ---------------------------------------------------------------- the AI you duel. s runs 0 to 1: how fast it reacts, how well it aims, how often it is right
class Duelist extends Rival {
  constructor(p, cfg) {
    super(p, cfg || pick(PLAYABLE().filter(ready)));
    const s = (this.s = clamp([0.27, 0.62, 1][opt.diff] + (RD.mode === "duel" ? (RD.me - RD.them) * [0.05, 0.08, 0][opt.diff] : 0), 0, 1));
    this.set(s, lerp(430, 700, s));
  }
  set(s, hp) {
    this.s = s;
    this.hp = this.mx = hp;
    this.skill = lerp(0.35, 0.97, s);
    this.gs = this.cfg.guns.slice();
    this.gi_ = Math.max(0, this.gs.indexOf(this.gkk));
    this.am = GUNS[this.gkk].mag;
    this.ch = 2;
    this.chT = 0;
    this.iv = 0;
    this.eye_ = chest();
    this.wr = this.tk = this.sd_ = null;
    this.q = [];
    this.pwT = rnd(5, 8);
    this.jT = 0.4;
    this.bT = 0;
    this.sT = 0.5;
  }
  gun(k) {
    this.gkk = k;
    arm(this.rig, k, this.cfg, this.brk > 0);
    this.rearm();
    this.gn = GUNS[k];
    this.am = this.gn.mag;
  }
  hit(d, dir, o = {}) {
    if (this.iv > 0 && !o.ex && !o.fin && !o.duel) {
      AU.play("tick", 0.3, 1.6, this.pos);
      return;
    }
    super.hit(d, dir, o);
  }
  // a swing or a guard turns bullets that come from the front
  guard(o, dir) {
    if (o.ex || o.fin || o.duel) return false;
    const fr = !dir || dir.x * Math.sin(this.yaw) + dir.z * Math.cos(this.yaw) < 0.2;
    if (o.gun && fr && this.sl && this.sl.t >= 0 && this.sl.t < this.sl.d * SWAT_U && !this.cfg.fist) return true;
    return this.gd > 0 && fr;
  }
  onHit(d, dir, o) {
    super.onHit(d, dir, o);
    // getting hit is a reason to move
    if (this.stun <= 0.15 && Math.random() < this.s * 0.7) this.evade();
  }
  dashTo(x, z) {
    if (this.ch <= 0 || this.dash > 0 || this.stun > 0.05 || this.wind > 0) return false;
    const l = Math.hypot(x, z) || 1;
    this.ch--;
    this.dash = 0.17;
    this.iv = 0.17;
    this.dd = V3(x / l, 0, z / l);
    this.wr = null;
    if (!this.ground) this.vel.y = Math.max(this.vel.y, 1.6);
    AU.play("dash", 0.5, 1, this.pos);
    ink(this.c(), 5, 2);
    return true;
  }
  evade() {
    const x = P.pos.x - this.pos.x,
      z = P.pos.z - this.pos.z,
      l = Math.hypot(x, z) || 1;
    // the side with room
    const o = this.c(),
      a = ray(o, V3(-z / l, 0, x / l), 5).t,
      b = ray(o, V3(z / l, 0, -x / l), 5).t,
      s = Math.abs(a - b) < 1.5 ? pick([1, -1]) : a > b ? 1 : -1;
    return this.dashTo((-z / l) * s + (l < 5 ? -x / l : x / l) * 0.35, (x / l) * s + (l < 5 ? -z / l : z / l) * 0.35);
  }
  swingAt(d, l, k = 0) {
    const C = this.cfg.combo,
      c = C[(this.ci = (this.ci || 0) + (k ? 1 : 0)) % C.length];
    this.sl = { n: k > 1 && !this.cfg.fist ? 2 : c[0], t: -lerp(0.2, 0.05, this.s), d: clamp(c[1] * 1.15, 0.2, 0.42), k, r: Math.min(3.4, c[3]) };
    this.lunge(d, l);
    AU.play(this.cfg.fist ? "punch" : "slash1", 0.6, rnd(0.95, 1.1), this.pos);
  }
  // what it has seen, a reaction time later
  watch(dt, l, d) {
    const s = this.s,
      rt = lerp(0.34, 0.05, s);
    if (P.slash && P.slash !== this.seen && l < 4.6) {
      this.seen = P.slash;
      if (Math.random() < lerp(0.3, 0.96, s)) this.q.push([rt * 0.6, "blade"]);
    }
    if (I.fire && this.see && l > 4 && (this.fT = (this.fT || 0) - dt) < 0) {
      const f = aimDir(V3()),
        a = this.c().sub(CAM.position).normalize().dot(f);
      if (a > 0.992) {
        this.fT = lerp(1.6, 0.5, s);
        if (Math.random() < lerp(0.25, 0.8, s)) this.q.push([rt, "gun"]);
      }
    }
    for (const q of PR)
      if (!q.dz && q.p.distanceTo(this.c()) < lerp(5, 12, s) && q.v.dot(t1.subVectors(this.c(), q.p)) > 0) {
        q.dz = 1;
        if (Math.random() < lerp(0.3, 0.9, s)) this.q.push([rt * 0.5, "gun"]);
      }
    for (let i = this.q.length - 1; i >= 0; i--) {
      const q = this.q[i];
      if ((q[0] -= dt) > 0) continue;
      this.q.splice(i, 1);
      if (this.stun > 0.05 || this.wind > 0) continue;
      if (q[1] === "blade") {
        const m = Math.random();
        if (m < 0.55) {
          this.sl = null;
          this.gd = 0.3;
          this.pr = 0.32; // then it answers
        } else if (m < 0.8) this.dashTo(-d.x, -d.z);
        else if (!this.sl) this.swingAt(d, l);
      } else if (!this.evade() && l < 9 && !this.sl && s > 0.4) this.swingAt(d, Math.min(l, 2));
    }
    if (this.pr > 0 && (this.pr -= dt) <= 0 && l < 4.6 && !this.sl) {
      this.gd = 0;
      this.swingAt(d, l, 1);
    }
  }
  steer(dt, l, d) {
    const s = this.s,
      close = this.gn.pel || this.cfg.fist || this.melee,
      top = lerp(8.6, 9.6, s) + (l > 11 || !this.see ? lerp(1.5, 4, s) : 0);
    if (this.wr) {
      const w = this.wr;
      w.t += dt;
      this.vel.set(w.x * 12.5 - w.nx * 1.5, lerp(3.4, -1.6, w.t / 0.85), w.z * 12.5 - w.nz * 1.5);
      this.yaw += wrapA(Math.atan2(w.x, w.z) - this.yaw) * (1 - Math.exp(-dt * 20));
      if (w.t > 0.85 || !this.wall || this.ground) {
        // kick off the wall, over your head
        this.wr = null;
        this.wrC = rnd(1.5, 3.5);
        if (!this.ground) {
          this.vel.set(w.nx * 7 + (d.x / l) * 7, 9.5, w.nz * 7 + (d.z / l) * 7);
          this.flip();
        }
      }
      return;
    }
    this.go(dt, top, close ? 2 : lerp(5, 8, s), close ? 6 : lerp(13, 17, s));
    this.wrC = (this.wrC || 0) - dt;
    if (!this.ground && this.wall && this.wrC <= 0 && this.wall.top - this.pos.y > 1.6) {
      const n = this.wall,
        a = -n.z,
        b = n.x,
        g = Math.sign(a * this.vel.x + b * this.vel.z) || 1;
      if (Math.hypot(this.vel.x, this.vel.z) > 4 && ray(this.c(), V3(a * g, 0, b * g), 4).t > 3) this.wr = { t: 0, x: a * g, z: b * g, nx: n.x, nz: n.z };
    }
    this.jT -= dt;
    if (this.jT < 0) {
      if (this.ground) {
        this.jT = rnd(0.7, lerp(3, 1.9, s));
        const m = Math.random();
        if (m < 0.62) this.vel.y = 9.4;
        else if (m < 0.8 && Math.hypot(this.vel.x, this.vel.z) > 7) {
          this.sd_ = 0.5;
          this.vel.x *= 1.45;
          this.vel.z *= 1.45;
        } else this.side *= -1;
      } else if (this.dj > 0) {
        this.dj--;
        this.jT = rnd(0.3, 0.8);
        this.vel.y = 9;
        this.flip();
      } else this.jT = 0.2;
    }
    if (P.pos.y > this.pos.y + 2.2 && l < 11 && this.ground && Math.random() < dt * 6) this.vel.y = 11;
    if (this.ch > 0 && l > 13 && Math.random() < dt * lerp(0.4, 1.6, s)) this.dashTo(d.x + d.z * 0.4 * this.side, d.z - d.x * 0.4 * this.side);
  }
  flip() {
    this.tk = { n: pick([0, 1, 2, 3, 4, 6]), t: 0, d: 0.55, u: 0, s: 0, a: 0 };
    AU.play("whoosh", 0.4, rnd(0.9, 1.1), this.pos);
  }
  shootAt(dt, l) {
    const s = this.s,
      g = this.gn;
    // it follows you with its eyes, a little behind
    this.eye_.lerp(chest(), 1 - Math.exp(-dt * lerp(5, 30, s)));
    if (this.rl > 0) {
      if ((this.rl -= dt) <= 0) this.am = g.mag;
      return;
    }
    if (this.cd > 0 || this.gd > 0 || !this.see || this.sl || this.wr || P.inv > 0.3) return;
    const heavy = g.rof > 0.27 && !g.pel,
      sp = heavy ? lerp(62, 105, s) : lerp(46, 88, s),
      o = this.pos.clone().add(V3(Math.sin(this.yaw) * 0.9, 1.36, Math.cos(this.yaw) * 0.9)),
      T = this.eye_.clone();
    for (let i = 0; i < 2; i++) T.copy(this.eye_).addScaledVector(P.vel, (T.distanceTo(o) / sp) * lerp(0.35, 1, s));
    const v = T.sub(o).normalize(),
      e = lerp(0.085, 0.009, s),
      dm = clamp(g.dmg * (g.pel || 1) * lerp(0.13, 0.21, s) * (g.proj ? 0.8 : 1), 2, 34),
      n = g.pel ? 7 : 1;
    for (let i = 0; i < n; i++)
      bolt(
        o,
        v
          .clone()
          .add(V3(rnd(-1, 1), rnd(-0.7, 0.7), rnd(-1, 1)).multiplyScalar(e + (g.pel ? 0.07 : 0)))
          .multiplyScalar(sp * (g.pel ? 0.75 : 1)),
        dm / n,
        { src: this, c: g.col, s: heavy ? 0.13 : 0.065 },
      );
    AU.play(g.fx, 0.5, 1, this.pos);
    flash(o, [g.col[0] * 1.8, g.col[1] * 1.4, g.col[2]], 7, 0.06);
    this.shots++ & 1 && g.pose === "dual" ? (this.rig.recL = 0.25) : (this.rig.recR = 0.25);
    this.am--;
    this.bT = (this.bT || 0) + Math.max(g.rof, 0.05);
    this.cd = Math.max(g.rof, 0.06) * AGG();
    if (this.bT > lerp(0.35, 0.75, s)) {
      this.bT = 0;
      this.cd = rnd(0.35, lerp(1.3, 0.6, s)) * AGG();
    }
    if (this.am <= 0) {
      // the other gun is faster than a reload
      if (s > 0.4 && this.gs.length > 1 && !this.sw_) {
        this.sw_ = 1;
        this.gi_ ^= 1;
        this.gun(this.gs[this.gi_]);
        this.cd = 0.25;
      } else {
        this.sw_ = 0;
        this.rl = 0.7;
      }
    }
  }
  blade(dt, d, l) {
    const w = this.sl;
    if (w) {
      w.t += dt;
      if (w.t >= 0) {
        this.vel.x *= 1 - dt * 3;
        this.vel.z *= 1 - dt * 3;
        if (!this.ground && this.vel.y < 0) this.vel.y *= 1 - dt * 7;
      }
      if (w.t > w.d * 0.22 && w.t < w.d * 0.62 && !w.hit && this.c().distanceTo(chest()) < w.r) {
        w.hit = 1;
        if (P.slash && P.slash.t < P.slash.d * 0.65 && facing(this.pos) > 0.1) clash(this);
        else if (hurtP(this.bd || lerp(10, 17, this.s), this.pos, { up: w.n === 2 ? 7 : 0, push: this.cfg.combo[0][4] < 0 ? -5 : 3 })) this.lnd = (this.lnd || 0) + 1;
      }
      if (this.sl && w.t >= w.d) {
        this.sl = null;
        this.cd = Math.max(this.cd, 0.12);
        if (w.k < Math.round(lerp(1, 3, this.s)) && l < 4.4) this.swingAt(d, l, w.k + 1);
        else {
          this.sT = rnd(0.4, lerp(1.6, 0.6, this.s));
          if (this.s > 0.4) this.evade();
        }
      }
      return true;
    }
    this.sT -= dt;
    if (l < 4.2 && Math.abs(d.y) < 2.6 && this.sT < 0 && this.gd <= 0 && !this.wr) {
      this.swingAt(d, l);
      return true;
    }
    return false;
  }
  // a red ring first, then it is behind you
  power(dt, d, l) {
    if (this.s < 0.4) return;
    this.pwT -= dt * AGG();
    if (this.wind > 0) {
      this.wind -= dt;
      this.vel.x *= 1 - dt * 6;
      this.vel.z *= 1 - dt * 6;
      if (this.wind <= 0) {
        this.pwT = rnd(7, 11);
        const f = flat();
        ink(this.c(), 14, 3);
        const t = Math.max(0.6, ray(chest(), f.clone().negate(), 2.6).t - 0.5);
        this.pos.set(P.pos.x - f.x * t, P.pos.y + 0.1, P.pos.z - f.z * t);
        this.vel.set(0, 0, 0);
        keepIn(this);
        ink(this.c(), 14, 3);
        AU.play("blink", 0.8, 1, this.pos);
        this.yaw = P.yaw;
        this.sl = { n: 0, t: -lerp(0.3, 0.16, this.s), d: 0.34, k: 0, r: 3 };
      }
      return true;
    }
    if (this.pwT < 0 && l > 6 && l < 24 && this.see && !this.sl) {
      this.wind = 0.5;
      ring(this.c(), 2.2, [1, 0.1, 0.2], 0.5, 0);
      AU.play("charge", 0.6, 1.5, this.pos);
      return true;
    }
  }
  brain(dt, d, l) {
    this.watch(dt, l, d);
    if (this.dash > 0 || this.stun > 0.05) return;
    if (this.power(dt, d, l)) return;
    if (this.blade(dt, d, l)) return;
    this.steer(dt, l, d);
    this.shootAt(dt, l);
  }
  tick(dt) {
    this.base(dt);
    const r = this.rig;
    if (this.dead) {
      this.dying(dt);
      return this.corpse(dt);
    }
    if (DU && DU.e === this) return super.tick(0);
    const d = V3().subVectors(P.pos, this.pos),
      l = Math.hypot(d.x, d.z) || 1;
    if (!this.wr) this.face(dt, lerp(10, 22, this.s));
    this.gd -= dt;
    this.iv = Math.max(0, this.iv - dt);
    if ((this.chT -= dt) <= 0 && this.ch < 2) {
      this.ch++;
      this.chT = lerp(1.6, 0.95, this.s);
    }
    if (this.esc && this.stun < 0.3) {
      this.esc = 0;
      this.stun = 0;
      this.ch = Math.max(1, this.ch);
      this.evade();
    }
    r.recR *= Math.exp(-dt * 12);
    r.recL *= Math.exp(-dt * 12);
    if (this.ground) this.dj = 1;
    if (this.tk && (this.ground || spinTick(this.tk, dt, this.vel.y, this.pos.y - floorY(this.pos), 22))) this.tk = null;
    if (this.sd_ > 0) this.sd_ -= dt;
    if (this.pop <= 0) {
      if (this.stun <= 0 && this.dash > 0) {
        this.dash -= dt;
        this.vel.x = this.dd.x * 21;
        this.vel.z = this.dd.z * 21;
      } else if (this.stun > 0) this.wr = null;
      if (P.alive && !this.pinned) this.brain(dt, d, l);
      if (this.dead) return false;
    }
    this.phys(dt);
    if (this.dead) return false;
    this.draw(dt, clamp(d.y / l, -1.3, 1.3));
    return false;
  }
  draw(dt, y) {
    const r = this.rig,
      c = Math.cos(this.yaw),
      s = Math.sin(this.yaw),
      sp = Math.hypot(this.vel.x, this.vel.z),
      lx = (this.vel.x * c - this.vel.z * s) / (sp || 1),
      lz = (this.vel.x * s + this.vel.z * c) / (sp || 1),
      ok = this.stun <= 0 && !this.pinned;
    let full = false,
      kk = 0;
    r.zero();
    r.place(this.pos.x, this.pos.z, this.yaw, this.sc);
    if (this.dash > 0 && this.dd) {
      r.tag = "dash";
      this.gt_ = 0;
      POSE.dash(r, this.dd.x * c - this.dd.z * s, this.dd.x * s + this.dd.z * c);
      this.gnd = false;
    } else if (this.wr && ok) {
      r.tag = "s3";
      this.gt_ = 0;
      this.ph += dt * gaitW(12, r.U);
      POSE.wall(r, this.ph, this.wr.nx * -c + this.wr.nz * s > 0 ? 1 : -1, 1, 12);
      this.gnd = false;
      full = true;
    } else if (this.tk && ok && !this.ground) {
      r.tag = "air";
      this.gt_ = 0;
      const w = POSE.flight(r, { dt, vy: this.vel.y, st: 1, lead: 1, run: 1, ph: 0, n: this.tk.n, u: this.tk.u, mx: lx, mz: lz });
      if (w > 0) r.ff = r.fa = 0.55 * w;
      this.gnd = false;
      full = true;
    } else if (this.sd_ > 0 && this.ground && ok && sp > 4) {
      r.tag = "s1";
      this.gt_ = 0;
      POSE.slide(r, this.t);
      this.gnd = true;
    } else this.move(r, dt);
    const bk = this.gd > 0 || this.swat > 0;
    if (ok) {
      r.tagA = this.sl ? "cut" + this.sl.n : this.wind > 0 || this.ax > 0 ? "wind" : bk ? "block" : full ? "" : "aim";
      if (this.sl) {
        r.fa = 0;
        meleePose(r, this.cfg.fist ? 5 : this.sl.n, clamp(this.sl.t / this.sl.d, 0.08, 1), 0, this.cfg.two, this.sl.n % 2);
      } else if (this.wind > 0 || this.ax > 0) this.tell(r);
      else if (bk) POSE.block(r);
      else if (r.recR + r.recL < 0.05 && stow(r, this.cfg)) kk = 34;
      else if (!full) POSE[this.gn.pose](r, y, 1, r.recR, r.recL);
    }
    this.done(dt, Math.max(kk, full || this.dash > 0 ? 28 : 20));
    placeWeapons(r, y, 1, !!this.sl || this.wind > 0, bk, full);
    trail(r, !!this.sl && this.sl.t > 0, [1, 0.1, 0.2]);
    if (this.wind > 0) {
      const p = this.c();
      p.y += 0.62 * this.sc;
      bill(QA, p, 0.3 + 0.1 * Math.sin(this.t * 40), 1, 0.12, 0.1, 0);
    }
  }
  tell(r) {
    r.limb(B.uaR, B.laR, [-0.6, 0.7, 0.1], [-0.2, 1, -0.2]);
    r.limb(B.uaL, B.laL, [0.6, -0.3, 0.5], [0.3, 0.2, 0.9]);
    r.rot(B.spine, 1, 0, 0, -10);
  }
}
// ---------------------------------------------------------------- the eight men. They work for the devil now
// near, far: how close they like it. acd: seconds between their own move. wt: how long you see it coming
const MEN_AI = {
  morrow: { sp: 5.8, near: 3, far: 10, hp: 1.4, act: "slam", acd: [4.5, 7], wt: 0.55, bd: 22 },
  creed: { sp: 7, near: 9, far: 17, hp: 1.1, act: "candles", acd: [4, 6.5], wt: 0.7, bd: 16 },
  gristle: { sp: 8.6, near: 0, far: 4, hp: 1.3, act: "charge", acd: [3.5, 6], wt: 0.5, bd: 14 },
  tether: { sp: 8, near: 7, far: 15, hp: 1, act: "rope", acd: [3.5, 6], wt: 0.5, bd: 11 },
  pelt: { sp: 10.4, near: 0, far: 4, hp: 0.85, act: "pounce", acd: [2.5, 4.5], wt: 0.35, bd: 13 },
  char: { sp: 9.2, near: 4, far: 10, hp: 0.95, act: "burn", acd: [3, 5], wt: 0.45, bd: 14 },
  leech: { sp: 8.4, near: 6, far: 13, hp: 0.9, act: "call", acd: [4, 6.5], wt: 0.45, bd: 13 },
  velvet: { sp: 8.2, near: 12, far: 24, hp: 0.85, act: "curtain", acd: [3, 5], wt: 0.85, bd: 12 },
};
const manPick = () => {
  const L = GIRLS.filter((g) => g.m && A[g.k]),
    o = L.filter((g) => !EN.some((e) => e.cfg && e.cfg.k === g.k && !e.dead));
  return pick(o.length ? o : L);
};
class Man extends Duelist {
  constructor(p, cfg) {
    cfg = cfg || manPick() || PLAYABLE()[0];
    cfg = { ...cfg, ...{ two: 0, arm: 0, fist: 0, lunge: 0 }, ...BLADES[cfg.blade] };
    super(p, cfg.o === undefined ? { ...cfg, o: 0 } : cfg);
    const M = (this.M = MEN_AI[cfg.k] || MEN_AI.char);
    this.set([0.12, 0.34, 0.62][opt.diff], (cfg.bs ? 560 : 210) * M.hp * DIF());
    this.boss = cfg.bs ? cfg.n : "";
    this.duel = cfg.bs ? 1 : 0;
    this.drop = cfg.bs ? 1 : 0.45;
    this.bd = M.bd;
    this.act = rnd(1.5, M.acd[1]);
    this.ax = 0;
    if (M.act === "slam") {
      this.sc = 1.1;
      this.g.scale.setScalar(1.1);
    }
    if (cfg.k === "velvet" || cfg.k === "creed") this.gun(cfg.guns[cfg.k === "velvet" ? 1 : 0]);
  }
  canClash() {
    return this.stun <= 0 && this.pop <= 0 && !!this.sl && this.sl.t > -0.1 && this.sl.t < this.sl.d * 0.6;
  }
  watch() {
    if (this.pr > 0) this.pr = 0;
  }
  onHit(d, dir, o) {
    if (this.boss) super.onHit(d, dir, o);
  }
  power() {}
  steer(dt, l, d) {
    const M = this.M;
    this.go(dt, M.sp, M.near, M.far);
    if ((this.jT -= dt) < 0) {
      this.jT = rnd(1.5, 4);
      if (this.ground && this.M.act !== "slam") Math.random() < 0.5 ? (this.vel.y = 9) : (this.side *= -1);
    }
  }
  brain(dt, d, l) {
    if (this.stun > 0.05) {
      this.wind = this.ax = 0;
      return;
    }
    const M = this.M;
    if (this.ax > 0) return this.doing(dt, d, l);
    if (this.wind > 0) {
      this.wind -= dt;
      this.vel.x *= 1 - dt * 7;
      this.vel.z *= 1 - dt * 7;
      if (M.act === "curtain" || M.act === "rope") {
        const o = this.muz_();
        if (M.act === "curtain" && this.wind > 0.16) this.lk = chest().addScaledVector(P.vel, 0.06);
        beam(QA, o, this.lk || chest(), 0.018 + 0.03 * Math.max(0, 0.3 - this.wind), 1, 0.05, 0.1, 0.012);
      }
      if (this.wind <= 0) this.go_(d, l);
      return;
    }
    if (this.blade(dt, d, l)) return;
    this.act -= dt * AGG();
    if (this.act < 0 && this.see && this.ground && l < (M.act === "curtain" ? 45 : 22) && busy() < slots() + 1) {
      this.act = rnd(...M.acd);
      this.wind = M.wt;
      this.lk = null;
      AU.play("charge", 0.45, M.act === "slam" ? 0.8 : 1.4, this.pos);
      return;
    }
    this.steer(dt, l, d);
    this.shootAt(dt, l);
  }
  muz_() {
    return this.pos.clone().add(V3(Math.sin(this.yaw) * 0.8, 1.35 * this.sc, Math.cos(this.yaw) * 0.8));
  }
  go_(d, l) {
    const a = this.M.act,
      f = V3(d.x / l, 0, d.z / l);
    if (a === "slam" || a === "pounce") {
      const T = a === "slam" ? 0.75 : clamp(l / 20, 0.3, 0.55);
      this.vel.set((d.x + P.vel.x * T * 0.5) / T, 11 * T + clamp(d.y, -3, 5) / T, (d.z + P.vel.z * T * 0.5) / T);
      this.vel.x = clamp(this.vel.x, -26, 26);
      this.vel.z = clamp(this.vel.z, -26, 26);
      this.ground = false;
      this.ax = T + 0.5;
      this.dn = 0;
      AU.play(a === "slam" ? "flap" : "growl", 0.7, a === "slam" ? 0.7 : 1.3, this.pos);
    } else if (a === "charge") {
      this.ax = 0.9;
      this.f_ = f;
      this.dn = 0;
      AU.play("growl", 0.8, 0.8, this.pos);
    } else if (a === "candles") {
      const o = this.c();
      for (let i = 0; i < 14; i++) {
        const q = (i / 14) * 6.283;
        bolt(o, V3(Math.cos(q) * 13, 1.5, Math.sin(q) * 13), 9, { src: this, fire: 1, g: 3, l: 1.6, s: 0.13, c: [1, 0.5, 0.12] });
      }
      const v = chest().sub(o).normalize();
      for (let i = -1; i < 2; i++) bolt(o, v.clone().add(V3(-f.z * i * 0.12, 0, f.x * i * 0.12)).multiplyScalar(26), 11, { src: this, fire: 1, s: 0.15, c: [1, 0.5, 0.12] });
      AU.play("wave", 0.6, 1.4, this.pos);
      ring(this.c(), 3, [1, 0.5, 0.15], 0.35, 0);
    } else if (a === "burn") {
      const o = this.muz_();
      for (let i = -1; i < 2; i++) {
        const T = clamp(l / 24, 0.35, 0.9);
        bolt(o, V3((d.x - f.z * i * 2.2) / T, 4.5 * T * 1.1 + d.y / T, (d.z + f.x * i * 2.2) / T), 12, { src: this, fire: 1, g: 9, s: 0.17, c: [1, 0.4, 0.08] });
      }
      AU.play("shotgun", 0.5, 0.8, this.pos);
    } else if (a === "rope") {
      const o = this.muz_();
      AU.play("chain", 0.8, 1, this.pos);
      if (l < 20 && los(o, chest())) {
        if (P.inv <= 0 && !(P.block && facing(this.pos) > 0.1) && P.alive && !DU) {
          this.ax = 0.42;
          hurtP(6, this.pos, { push: 0 });
        } else swatFx(chest());
      }
    } else if (a === "call") {
      const g = flat();
      ink(this.c(), 14, 3);
      const t = Math.max(0.6, ray(chest(), g.clone().negate(), 2.6).t - 0.5);
      this.pos.set(P.pos.x - g.x * t, P.pos.y + 0.1, P.pos.z - g.z * t);
      this.vel.set(0, 0, 0);
      keepIn(this);
      ink(this.c(), 14, 3);
      AU.play("blink", 0.8, 0.9, this.pos);
      this.sl = { n: 5, t: -0.3, d: 0.36, k: 9, r: 2.9 };
    } else if (a === "curtain") {
      const o = this.muz_();
      bolt(
        o,
        (this.lk || chest()).clone().sub(o).normalize().multiplyScalar(120),
        26,
        { src: this, s: 0.16, c: [1, 0.1, 0.15] },
      );
      AU.play("sniper", 0.8, 1, this.pos);
      flash(o, [2.4, 0.5, 0.5], 12, 0.1);
      this.rig.recR = 0.5;
    }
  }
  doing(dt, d, l) {
    const a = this.M.act;
    this.ax -= dt;
    const near_ = P.pos.distanceTo(this.pos);
    if (a === "slam") {
      if (this.ground && !this.dn && this.vel.y <= 0.1) {
        this.dn = 1;
        this.ax = Math.min(this.ax, 0.25);
        AU.play("boom", 0.9, 0.8, this.pos);
        ring(this.pos, 4.6, [0.9, 0.85, 0.7], 0.45);
        FXV.shake += 0.25;
        spray(this.pos, 16, { v: 7, l: 0.5, s: 0.12, c: [0.12, 0.1, 0.14], g: 8 });
        if (near_ < 4.4 && P.pos.y - this.pos.y < 1.2) hurtP(24, this.pos, { up: 8 });
      }
    } else if (a === "pounce") {
      if (!this.dn && near_ < 1.9) {
        this.dn = 1;
        if (P.slash && P.slash.t < P.slash.d * 0.65 && facing(this.pos) > 0.1) {
          this.ax = 0;
          clash(this);
          return;
        }
        if (hurtP(19, this.pos)) {
          this.hp = Math.min(this.mx, this.hp + 50);
          AU.play("bite", 0.9, 1, this.pos);
        }
        this.vel.x *= -0.3;
        this.vel.z *= -0.3;
      }
      if (this.ground && this.vel.y <= 0) this.ax = Math.min(this.ax, 0.12);
    } else if (a === "charge") {
      this.vel.x = this.f_.x * 17;
      this.vel.z = this.f_.z * 17;
      if (Math.random() < 0.4) ink(this.pos.clone().setY(this.pos.y + 0.4), 1, 1.5);
      if (!this.dn && near_ < 1.9) {
        this.dn = 1;
        hurtP(22, this.pos, { push: 13, up: 5 });
        AU.play("thud", 1, 0.8, this.pos);
        this.ax = 0.15;
      }
      if (this.wall && this.ax < 0.7) {
        // head first into the wall
        this.ax = 0;
        this.stun = 1;
        AU.play("thud", 1, 0.7, this.pos);
        FXV.shake += 0.15;
      }
    } else if (a === "rope") {
      const o = this.muz_(),
        v = V3().subVectors(o, chest()),
        q = v.length();
      beam(QO, o, chest(), 0.045, 0.32, 0.24, 0.14, 0.045);
      if (q > 2.2 && P.inv <= 0 && P.alive) {
        v.multiplyScalar(1 / q);
        P.vel.addScaledVector(v, dt * 110);
        P.rail = null;
        if (P.ground) P.vel.y = Math.max(P.vel.y, 3);
      }
      if (this.ax <= 0) this.sT = -1;
    }
    if (this.ax < 0) this.ax = 0;
  }
  die(dir, o) {
    super.die(dir, o);
    if (this.M.act === "burn" && !this.xp) {
      this.xp = 1;
      const c = this.c();
      later(0.05, () => {
        AU.play("boom", 0.8, 1, c);
        flash(c, [2.4, 1, 0.3], 14, 0.25);
        ring(c, 3.4, [1, 0.5, 0.15], 0.35, 0);
        spray(c, 26, { v: 9, l: 0.5, s: 0.14, c: [1, 0.45, 0.1], add: 1, g: 4 });
        if (chest().distanceTo(c) < 2.6 && !o.sl) hurtP(12, c);
      });
    }
  }
}
// ---------------------------------------------------------------- the devil is a woman. Her name is Sable
const SABLE = () =>
  cpCode(
    cpMake({
      head: "priest",
      hair: "part",
      hairc: "black",
      skin: "porcelain",
      paint: "none",
      top: "vest",
      outer: "none",
      bottom: "shorts",
      gloves: "lace",
      shoes: "laced",
      extra: "none",
      extra2: "none",
      c1: "soot",
      c2: "openvein",
      blood: 0,
    }),
  );
const SAYS = ["You did so well. Pick one.", "I only want a little piece of you.", "Nobody turns me down twice.", "Come closer. It only hurts once.", "I like you. That is bad news.", "What would you give up for me?"];
function hostess() {
  $("dnm").lastChild.textContent = pick(SAYS);
  const own = "~" + SABLE(),
    k = A[own] ? own : A.vesper_2 ? "vesper_2" : "vesper";
  if (!A[own]) loadCustom(SABLE()).catch(() => {});
  if (HOST && HOST.k === k) return;
  if (HOST) {
    SC.remove(HOST.root);
    HOST.dispose();
  }
  HOST = new Rig(k);
  HOST.root.scale.setScalar(1.09);
  HOST.hrn = prop("h_horns");
  HOST.hrn.scale.setScalar(0.92);
  HOST.root.add(HOST.hrn);
  HOST.wg = [1, -1].map((s) => {
    const w = prop("wing_b");
    w.sd = s;
    HOST.root.add(w);
    return w;
  });
  if (k === own) HOST.setTails(cpTails(SABLE()));
  HOST.mat.uniforms.uRim.value.set(0.7, 0.04, 0.08);
}
function hostPose(r, t, dt) {
  const w = Math.sin(t * 1.15);
  r.zero();
  // she floats over the cards, lying on her side, her head propped on her fist
  r.rot(B.root, 0, 0, 1, 70 + 2 * w);
  r.rot(B.root, 0, 1, 0, -8);
  r.rot(B.spine, 0, 0, 1, -13);
  r.rot(B.chest, 0, 0, 1, -11);
  // the lower leg long, the upper one bent over it
  r.limb(B.ulR, B.llR, [1, -0.32, 0.02], [1, -0.22 + 0.05 * w, -0.04]);
  r.limb(B.ulL, B.llL, [0.93, -0.12, 0.36], [0.66, -0.74, -0.12]);
  r.foot(B.ftL, 35);
  r.foot(B.ftR, 45);
  // elbow out under her, fist up against her head. The other arm lies along her hip
  r.limb(B.uaR, B.laR, [-0.72, -0.68, 0.14], [0.3, 0.95, 0.08]);
  r.limb(B.uaL, B.laL, [0.72, 0.02, 0.45], [0.86, -0.5 + 0.04 * Math.sin(t * 2), 0.12]);
  r.rot(B.head, 0, 0, 1, -22 + 3 * Math.sin(t * 0.8));
  r.rot(B.head, 0, 1, 0, 8 + 6 * Math.sin(t * 0.55));
  r.off.y = 0.035 * Math.sin(t * 1.4);
  r.solve(dt, 10, false);
  r.hrn.position.set(0, -0.02, 0).applyQuaternion(r.c[B.head]).add(r.p[B.head]);
  r.hrn.quaternion.copy(r.c[B.head]);
  for (const m of r.wg) {
    const s = 0.62 + 0.03 * Math.sin(t * 1.7);
    m.position.set(m.sd * 0.06, 0.12, -0.12).applyQuaternion(r.c[B.chest]).add(r.p[B.chest]);
    m.quaternion.copy(r.c[B.chest]).multiply(qa.setFromAxisAngle(Y_, m.sd * (24 + 5 * Math.sin(t * 1.7)) * D2R));
    m.scale.set(m.sd * s, s, s);
  }
  if (r.tm || r.cl) r.tails(dt, DL.p, _yq.setFromAxisAngle(UP, r.root.rotation.y), CAM.position);
}
// ---------------------------------------------------------------- training: every gun on the floor, bodies to hit, and a course against the clock
class Dummy extends Human {
  constructor(p) {
    super(p, "hollow", 1.12);
    this.head("h_hollow", 1.12);
    this.hp = this.mx = 320;
    this.home = p.clone();
    this.drop = 0;
    this.whole = 0;
    this.see = true;
  }
  tick(dt) {
    this.base(dt);
    if (this.dead) {
      this.dying(dt);
      return this.corpse(dt);
    }
    if (G.time - (this.lh || -9) > 2.5) this.hp = Math.min(this.mx, this.hp + dt * 200);
    if (this.stun <= 0) {
      this.face(dt, 5);
      const T = this.home.clone();
      if (this.mv) T.x += Math.sin(this.t * this.mv) * 4;
      const x = T.x - this.pos.x,
        z = T.z - this.pos.z,
        k = 1 - Math.exp(-dt * 8);
      this.vel.x += (clamp(x * 4, -8, 8) - this.vel.x) * k;
      this.vel.z += (clamp(z * 4, -8, 8) - this.vel.z) * k;
    }
    this.phys(dt);
    if (this.dead) return false;
    this.rig.zero();
    this.move(this.rig, dt);
    this.done(dt);
    return false;
  }
  onHit(d) {
    this.lh = G.time;
  }
}
MAPS.gym = {
  n: "The Gym",
  sky: "blood",
  spawn: [0, -6, 0],
  moon: [0, 0.8, 1],
  sp: [
    [-6, 10],
    [0, 12],
    [6, 10],
    [-9, 14],
    [9, 14],
  ],
  build() {
    slab();
    bound(-34, 34, -34, 34);
    floorT("tar", -34, 34, -34, 34, 8, 3);
    for (const s of [1, -1]) {
      box(s > 0 ? 34 : -35.4, 0, -35.4, 1.4, 17, 70.8, "stone", { m: 3 });
      box(-34, 0, s > 0 ? 34 : -35.4, 68, 17, 1.4, "stone", { m: 3 });
      for (let i = -3; i < 4; i++) face("rose", s > 0 ? "w" : "e", s * 34, i * 9, 10, 4, 4, { str: 1, em: 1.1 });
    }
    for (const [x, z] of [
      [0, 0],
      [-14, -14],
      [14, 14],
      [-14, 14],
      [14, -14],
      [27, 0],
      [-27, 0],
      [0, 27],
      [0, -27],
    ])
      glow(x, 6, z, 24, [1.5, 1.05, 0.8]);
    // the mat the bodies stand on
    box(-13, 0, 7, 26, 0.25, 11, "redw", { m: 3, top: "canvas", mt: 8 });
    // the course runs round the outside. 1: under the bars
    for (const z of [-20, -14]) {
      box(20, 1.25, z, 14, 2.6, 0.7, "metal", { m: 2 });
      box(19.6, 0, z - 0.2, 0.5, 3.9, 1.1, "metal", { m: 2 });
    }
    // 2: up the steps, then along the wall over nothing
    box(20, 0, -7, 14, 1.3, 3, "stone", { m: 2 });
    box(20, 0, -4, 14, 2.7, 4, "stone", { m: 2 });
    box(20, 0, 14, 14, 2.7, 6, "stone", { m: 2 });
    box(19, 0, -4, 1, 9, 24, "brick", { m: 3 });
    // 3: the long rail home
    for (const x of [18, 0, -18]) {
      box(x - 0.15, 0, 27.85, 0.3, x > 9 ? 3.8 : 5, 0.3, "metal", { m: 1, nc: 1 });
    }
    bar([22, 3.7, 20], [18, 4, 28], 0.09);
    bar([18, 4, 28], [-18, 5, 28], 0.09);
    bar([-18, 5, 28], [-27, 5, 20], 0.09);
    // 4: hooks and low walls to the line
    for (const z of [12, 3]) chain(-27, 5.6, z, 17);
    box(-34, 0, -8, 13, 1.1, 0.8, "stone", { m: 2 });
    box(-34, 0, -14, 13, 1.1, 0.8, "stone", { m: 2 });
    box(-21, 0, -20, 0.8, 5, 26, "brick", { m: 3 });
    // things to play on in the middle
    cable([-20.6, 5, -18], [19.4, 8.6, -2], 1.2);
    bar([-9, 1.1, -14], [9, 1.1, -14], 0.09);
    for (const x of [-9, 9]) box(x - 0.1, 0, -14.1, 0.2, 1.1, 0.2, "metal", { nc: 1 });
    // racks
    box(-19, 0, -31.5, 38, 0.3, 11, "plank", { m: 3 });
  },
};
const TRAIN = {
  gates: [
    [27, 1.1, -26],
    [27, 1.1, -16.7],
    [27, 4.2, -2],
    [21.6, 5, 7],
    [27, 4.2, 17],
    [0, 5.6, 28],
    [-25, 6, 22],
    [-27, 1.4, -4],
    [-27, 1.2, -27],
  ],
  on: 0,
  begin() {
    HD.hitT = HD.bt = 0;
    $("bn").className = "";
    loadMap(SC, "gym");
    RD.on = true;
    RD.boss = false;
    RD.t = 60;
    RD.n = 1;
    RD.r = 0;
    setTwist("none");
    W.red = 0;
    place();
    this.on = 1;
    this.t = 0;
    this.i = 0;
    this.run = 0;
    this.hist = [];
    this.d0 = 0;
    this.pads = [];
    const n = GK.length,
      pad = (k, x, z, bl) => {
        const m = bl ? (BLADES[k].sw ? prop(BLADES[k].sw) : prop("i_fist")) : prop(GUNS[k].m || k),
          q = new T3.Box3().setFromObject(m),
          c = q.getCenter(V3()),
          s = q.getSize(V3()),
          g = new T3.Group();
        m.position.copy(c).negate();
        g.add(m);
        g.scale.setScalar((bl ? 1.25 : 1.05) / Math.max(s.x, s.y, s.z, 0.01));
        g.position.set(x, 1.15, z);
        if (bl) m.rotation.x = 0.5;
        SC.add(g);
        this.pads.push({ k, x, z, g, bl });
      };
    GK.forEach((k, i) => pad(k, -17.4 + (i % 14) * 2.68, i < 14 ? -23.5 : -26.6));
    BK.forEach((k, i) => pad(k, -17.4 + i * (34.8 / (BK.length - 1)), -29.6, 1));
    HD.title("The Gym");
    HD.round();
    this.bodies();
    AU.music("music2");
    $("trn").classList.add("on");
    HD.toast("Walk into a weapon. The red ring starts the clock");
  },
  bodies() {
    for (const [x, z, mv] of [
      [-9, 12, 0],
      [-3, 14, 0.9],
      [4, 11, 0],
      [9, 15, 1.7],
    ]) {
      const e = new Dummy(V3(x, 0.3, z));
      e.mv = mv;
      e.kd = "dummy";
      EN.push(e);
    }
  },
  fresh() {
    P.hp = hpMax();
  },
  back() {
    resetP();
    place();
  },
  end() {
    if (!this.on) return;
    this.on = 0;
    for (const p of this.pads) SC.remove(p.g);
    this.pads = [];
    $("trn").classList.remove("on");
  },
  tick(dt) {
    RD.t = 60;
    P.hp = Math.min(hpMax(), P.hp + dt * 20);
    P.sig = Math.max(0, P.sig - dt * 2);
    // bodies come back
    if (EN.filter((e) => !e.dead).length < 4 && (this.rs = (this.rs || 1.2) - dt) <= 0) {
      this.rs = 1.2;
      const L = EN.filter((e) => !e.dead).map((e) => e.home.x),
        q = [
          [-9, 12, 0],
          [-3, 14, 0.9],
          [4, 11, 0],
          [9, 15, 1.7],
        ].find((q) => !L.includes(q[0]));
      if (q) {
        const e = new Dummy(V3(q[0], 0.3, q[1]));
        e.mv = q[2];
        e.kd = "dummy";
        EN.push(e);
        ink(e.c(), 14, 3);
      }
    }
    // weapons on the floor
    for (const p of this.pads) {
      p.g.rotation.y += dt * 1.3;
      p.g.position.y = 1.15 + 0.07 * Math.sin(G.time * 2 + p.x);
      const d = Math.hypot(P.pos.x - p.x, P.pos.z - p.z),
        got = p.bl ? ME.blade === p.k : P.guns.includes(p.k);
      p.g.visible = !got;
      if (d < 0.95 && !got && P.pos.y < 2 && this.lp !== p) {
        this.lp = p;
        this.take(p);
      }
      if (d > 1.3 && this.lp === p) this.lp = null;
    }
    this.course(dt);
    // damage a second, over the last three
    this.hist.push([G.time, stats.dmg]);
    while (this.hist.length > 2 && this.hist[0][0] < G.time - 3) this.hist.shift();
    const h = this.hist,
      dps = Math.round((h[h.length - 1][1] - h[0][1]) / 3),
      best = SAVE.get("course", 0),
      T = $("trn");
    T.firstChild.textContent = this.run ? this.fmt(this.t) : this.last ? this.fmt(this.last) : "";
    T.lastChild.textContent = this.run
      ? this.i + " / " + this.gates.length + (best ? "   Best " + this.fmt(best) : "")
      : dps > 0
        ? dps + " damage a second"
        : best
          ? "Best " + this.fmt(best)
          : "";
  },
  fmt: (t) => t.toFixed(2),
  take(p) {
    if (p.bl) {
      const g = [...P.guns],
        i = P.gi;
      setGirl(kitOf({ g: ME.i, o: ME.o, b: p.k, guns: g, c: ME.c }));
      setGun(i);
    } else {
      P.guns[P.gi] = p.k;
      setGun(P.gi);
      P.am[P.gi] = GN.mag;
    }
    AU.play("sheath", 0.6, 1.2);
    HD.power(p.bl ? BLADES[p.k].sn : GUNS[p.k].n);
  },
  course(dt) {
    const g = this.gates,
      q = g[this.i % g.length];
    if (this.run) this.t += dt;
    const c = V3(...q),
      n = V3(...(g[this.i + 1] || g[this.i - 1])),
      k = 0.5 + 0.5 * Math.sin(G.time * 5);
    // the ring you want next, and a line to the one after
    const f = V3().subVectors(CAM.position, c).normalize(),
      s = V3().crossVectors(UP, f).normalize(),
      R_ = 1.7;
    for (let a = 0; a < 20; a++) {
      const A0 = (a / 20) * 6.283,
        A1 = ((a + 1) / 20) * 6.283,
        P_ = (A) => c.clone().addScaledVector(s, Math.cos(A) * R_).setY(c.y + Math.sin(A) * R_);
      beam(QO, P_(A0), P_(A1), 0.09, 1, 0.08 + 0.2 * k, 0.12, 0.09);
    }
    if (this.run && this.i + 1 < g.length) beam(QA, c, c.clone().lerp(n, 0.25), 0.05, 0.8, 0.1, 0.12, 0.01);
    if (chest().distanceTo(c) < 2.3) {
      if (this.i === 0) {
        this.run = 1;
        this.t = 0;
        this.last = 0;
      }
      this.i++;
      AU.play("bell", 0.5, 1.1 + this.i * 0.07);
      ring(c, 2.6, [1, 0.2, 0.25], 0.35, 0);
      if (this.i >= g.length) {
        const b = SAVE.get("course", 0),
          nw = !b || this.t < b;
        if (nw) SAVE.set("course", +this.t.toFixed(2));
        this.last = this.t;
        this.run = this.i = 0;
        HD.banner(nw ? "New best" : "Done", "clear");
        AU.play("finish", 0.8);
      }
    }
    // gave up: back at the start ring with the clock running is a new run
    if (this.run && this.t > 90) this.run = this.i = 0;
  },
};
