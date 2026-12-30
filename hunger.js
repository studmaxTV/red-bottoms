// hunger.js: The Games as a mode of its own. One life a round, bare fists, and everything else lies in the arena. The last one standing takes the round.
// Offline: Story, Hunger Games, against bots. Online: a room code that starts with H. Any other mode on the same map plays as it always did: own weapons, nothing on the floor.
"use strict";
const HGO = () => RD.mode === "brawl" && NET.code[0] === "H",
  hungry = () => W.map === "games" && (HGO() || (RD.mode === "duel" && !!RD.hg));
const HGR = { rest: 0, grace: 4, low: 0, open: 0, solo: 0, own: null, out: 0 };
{
  // ---------------------------------------------------------------- what she comes in with
  const bare = (c) => Object.assign(kitOf({ g: c.i, o: c.o, b: "fists", guns: c.guns, c: c.c }), { hg: 1 });
  HGR.strip = () => {
    if (!ME.hg) HGR.own = ME;
    setGirl(bare(HGR.own || ME));
    P.empty = true;
    P.hgn = 0;
  };
  HGR.back = () => {
    P.hgn = 0;
    P.empty = false;
    if (ME.hg && HGR.own) setGirl(HGR.own);
    HGR.own = null;
  };
  const begin0 = begin, spawn0 = spawn, respawn0 = respawn, cam0 = camera;
  begin = function () { HGR.back(); HGR.open = 1; Object.assign(HGR, { rest: 0, grace: 5, low: 0, solo: 0, out: 0 }); try { return begin0.apply(this, arguments); } finally { HGR.open = 0; } };
  // the ones you fight come in with fists too
  spawn = function (k, cfg) {
    if (k !== "duelist" || !hungry()) return spawn0.apply(this, arguments);
    const c = cfg || pick(PLAYABLE().filter(ready)), g = GIRLS.findIndex((q) => q.k === c.k);
    return spawn0.call(this, k, g < 0 ? c : { ...c, two: 0, arm: 0, lunge: 0, big: 0, sw: null, ...BLADES.fists, blade: "fists" });
  };
  // ---------------------------------------------------------------- online: out is out until the round is over
  respawn = function () {
    if (HGO() && !P.alive && !HGR.open) { REPLAY.stop(); if (!HGR.out) { HGR.out = 1; HD.toast("You are out. Next round starts when one is left"); } return; }
    HGR.out = 0;
    return respawn0.apply(this, arguments);
  };
  // empty handed from the first moment, the countdown included
  const bareNow = () => { if (hungry() && P.alive) { ARENA.born = P.born; ARENA.map = W.map; HGR.strip(); } };
  const resp1 = respawn, duel1 = duelRound;
  respawn = function () { const r = resp1.apply(this, arguments); bareNow(); return r; };
  duelRound = function () { const r = duel1.apply(this, arguments); bareNow(); return r; };
  const start0 = NET.start, round0 = NET.round, map0 = NET.map;
  NET.map = function (gn) { return this.code[0] === "H" ? "games" : map0.call(this, gn); };
  NET.start = function () { HGR.open = 1; Object.assign(HGR, { rest: 0, grace: 5, low: 0 }); try { return start0.apply(this, arguments); } finally { HGR.open = 0; } };
  NET.round = function (dt) {
    if (HGO()) HGR.tick(dt);
    return round0.apply(this, arguments);
  };
  const fresh = () => {
    HGR.open = 1;
    Object.assign(HGR, { rest: 0, grace: 5, low: 0, solo: 0 });
    for (const p of W.loot || []) p.off = 0;
    respawn();
    for (const b of BOTS.L) b.spawn();
    HGR.open = 0;
    if (window.COUNT && COUNT.start) COUNT.start(); // 3, 2, 1 before every round
    HD.title("Last one standing");
    AU.play("bell", 0.8);
  };
  HGR.tick = (dt) => {
    if (NET.over > 0) return;
    if (HGR.rest > 0) { if ((HGR.rest -= dt) <= 0) fresh(); return; }
    const G_ = [...NET.G.values()], up = G_.filter((g) => !g.off), n = up.length + (P.alive ? 1 : 0);
    if (!G_.length) { HGR.solo = P.alive ? 0 : HGR.solo + dt; if (HGR.solo > 2) fresh(); return; }
    if ((HGR.grace -= dt) > 0) return;
    HGR.low = n < 2 ? HGR.low + dt : 0;
    if (HGR.low < 0.7) return;
    HGR.rest = 4;
    if (P.alive) NET.k++;
    for (const b of BOTS.L) if (b.alive) b.k++;
    HD.banner(P.alive ? "You are the last one standing" : up[0] ? up[0].nm + " is the last one standing" : "Nobody is left", "boss");
    AU.play("finish", 0.7);
  };
  // out, and still in the room: from above, on whoever is left
  camera = function (raw) {
    // nothing found yet: nothing in the corner of the screen either
    for (const [id, no] of [["g1p", ME.hg && P.empty], ["g1n", ME.hg && P.empty], ["am", ME.hg && P.empty], ["mg", ME.hg && P.empty], ["g2p", ME.hg && (P.empty || (P.hgn || 0) < 2)]]) { const e = $(id), v = no ? "hidden" : ""; if (e && e.style.visibility !== v) e.style.visibility = v; }
    const r = cam0.apply(this, arguments);
    if (state !== "play" || !HGO() || P.alive || REPLAY.on || !HGR.out) return r;
    const g = [...NET.G.values()].find((q) => !q.off), a = G.time * 0.12, o = g ? g.pos : V3();
    CAM.position.set(clamp(o.x + Math.cos(a) * 13, -54, 54), o.y + 11, clamp(o.z + Math.sin(a) * 13, -54, 54));
    CAM.lookAt(o.x, o.y + 1, o.z);
    CAM.updateMatrixWorld();
    return r;
  };
  // ---------------------------------------------------------------- where an unarmed one runs: the nearest thing on her own floor that she can see a way to
  HGR.goal = (e, kind) => {
    let best = null, d = 34;
    for (const p of W.loot || []) {
      if (p.kind !== kind || p.off > 0 || p.spin || Math.abs(p.y - 1 - e.pos.y) > 1.3) continue;
      const l = Math.hypot(p.x - e.pos.x, p.z - e.pos.z);
      if (l < d && los(V3(e.pos.x, e.pos.y + 1.3, e.pos.z), V3(p.x, p.y + 0.3, p.z))) (d = l), (best = p);
    }
    return best;
  };
  const bspawn = Bot.prototype.spawn, btick = Bot.prototype.tick, bwalk = Bot.prototype.walk;
  Bot.prototype.spawn = function () {
    const r = bspawn.apply(this, arguments);
    if (hungry()) (this.g0 = this.g0 || this.g), (this.g = { ...this.g0, arm: 0, sw: null, ...BLADES.fists, blade: "fists" }), (this.noGun = 1), (this.ap = 0);
    else { if (this.g0) this.g = this.g0; this.noGun = 0; }
    return r;
  };
  Bot.prototype.tick = function (dt) {
    if (HGO() && !this.alive) return;
    if (this.noGun) (this.md = 1), (this.mT = 1), (this.cd = Math.max(this.cd || 0, 0.3));
    return btick.apply(this, arguments);
  };
  // a gun close by comes before a fist fight across the yard
  const blook = Bot.prototype.look;
  Bot.prototype.look = function () {
    const q = blook.apply(this, arguments);
    if (this.noGun && q && q.pos.distanceTo(this.pos) > 5 && HGR.goal(this, "gun")) this.see = false;
    return q;
  };
  Bot.prototype.walk = function (dt, q, dx, dz, l) {
    if (this.noGun) {
      if ((this.wT = (this.wT || 0) - dt) <= 0) (this.wT = 0.5), (this.wP = HGR.goal(this, "gun"));
      const p = this.wP;
      if (p && !(p.off > 0)) { const x = p.x - this.pos.x, z = p.z - this.pos.z, k = Math.hypot(x, z) || 1; return [x / k, z / k]; }
    }
    return bwalk.apply(this, arguments);
  };
}
