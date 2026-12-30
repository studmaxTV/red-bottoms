// botfix.js: train map enemy fixes, kill credit for self-deaths, Eclipse Keep orb. Loaded after every other script.
"use strict";
(() => {
  const CREDIT_T = 5; // seconds: a self-death goes to the last enemy who hurt you within this time
  const STUCK_T = 2.5; // seconds without moving before a wedged or lost enemy is put back on the floor
  const ORB = { map: "keep", c: [0, 14.6, 0], r: 3.5, dmg: 20, kb: 21, up: 8, cd: 0.8 };

  // ---------------------------------------------------------------- stuck enemies on the train
  // 1. On maps with a pool, an enemy whose path says "leap across" but that is in the air (or wedged, not on the ground)
  //    returned from go() without steering and without counting its stuck time, so it never moved and never blinked out.
  const go0 = Foe.prototype.go;
  Foe.prototype.go = function (dt, sp, near_, far) {
    if (!(W.pool !== null && !this.ground && !(this.leap > 0))) return go0.call(this, dt, sp, near_, far);
    // same as go(), except the leap branch only ends the call when the leap really starts
    sp *= AGG() > 1 ? 1 + (AGG() - 1) * 0.4 : 1;
    const dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, l = Math.hypot(dx, dz) || 1, dy = P.pos.y - this.pos.y;
    let wx = dx / l, wz = dz / l, climb = false;
    this.nt -= dt;
    if (this.nt <= 0) {
      this.nt = 0.12;
      if (this.ground || this.node < 0 || this.wall || this.bonk) this.node = navAt(this.pos, 0.9);
      this.bonk = 0;
      this.see = los(this.c(), chest());
    }
    const N = NV.L[this.node], d = this.node >= 0 ? NV.d[this.node] : 1e9;
    let direct = this.see && Math.abs(dy) < 1.4 && l < 14 && !(W.pool !== null && d > l * 1.5);
    if (!direct && N && NV.nxt[this.node] >= 0) {
      let n = NV.nxt[this.node], T = NV.L[n];
      for (let k = 0; k < 2; k++) {
        const m = NV.nxt[n];
        if (m >= 0 && Math.abs(NV.L[m].y - T.y) < 0.1 && Math.abs(T.y - N.y) < 0.1 && Math.hypot(NV.L[m].x - N.x, NV.L[m].z - N.z) < 3) { n = m; T = NV.L[m]; } else break;
      }
      const ax = T.x - this.pos.x, az = T.z - this.pos.z, al = Math.hypot(ax, az) || 1, up = T.y - this.pos.y;
      wx = ax / al; wz = az / al;
      if (up > 0.6) {
        climb = true;
        if (al < 1.25 || this.wall) this.vel.y = Math.max(this.vel.y, 9);
        if (al < 1.6 && up > 0.9 && Math.abs(T.x - N.x) + Math.abs(T.z - N.z) < 1.5) {
          const X = N.x - (T.x - N.x) * 0.08 - this.pos.x, Z = N.z - (T.z - N.z) * 0.08 - this.pos.z;
          wx = clamp(X * 1.5, -1, 1); wz = clamp(Z * 1.5, -1, 1);
        }
      }
    } else if (direct && far) {
      if (l < near_) { wx = -wx; wz = -wz; }
      else if (l < far) { const a = wx; wx = -wz * this.side; wz = a * this.side; }
    } else if (direct && !far && l > 3 && !this.st) {
      const k = clamp((l - 2.5) / 9, 0, 0.55) * Math.sin(this.t * 1.7 + this.ph);
      const a = wx; wx += -wz * k; wz += a * k;
    }
    if (this.wall && !climb) {
      const n = this.wall;
      if (this.ground && n.top - this.pos.y < 1.7 && n.top - this.pos.y > 0.4) this.vel.y = 8;
      else {
        const s = this.side, a = -n.z * s, b = n.x * s;
        if (a * wx + b * wz < -0.2) this.side *= -1;
        wx = wx * 0.4 + a * 0.8; wz = wz * 0.4 + b * 0.8;
      }
    }
    for (const e of EN)
      if (e !== this && !e.dead && !e.big) {
        const x = this.pos.x - e.pos.x, z = this.pos.z - e.pos.z, q = x * x + z * z;
        if (q < 1.6 && q > 1e-4 && Math.abs(e.pos.y - this.pos.y) < 1.5) { wx += (x / q) * 0.45; wz += (z / q) * 0.45; }
      }
    const k = 1 - Math.exp(-dt * (climb ? 14 : 2.5));
    this.vel.x += (wx * sp - this.vel.x) * k;
    this.vel.z += (wz * sp - this.vel.z) * k;
    if (d < this.best - 1 || direct) { this.best = direct ? 1e9 : d; this.bt = 0; }
    else {
      if (P.air < 0.8) this.bt += dt;
      if (this.bt > 2 && !this.see && l > 5) this.blink(7, 15);
    }
  };

  // 2. Last resort: an enemy that has not moved for STUCK_T seconds and is not fighting up close is put on the
  //    nearest floor spot of the nav map that is not the spot it is wedged in. Short move, no random teleport.
  const safeNode = (e) => {
    let best = -1, bd = 1e9;
    for (let i = 0; i < NV.L.length; i++) {
      const L = NV.L[i];
      if (W.pool !== null && L.y < W.pool + 0.5) continue;
      const dd = Math.hypot(L.x - e.pos.x, L.z - e.pos.z) + Math.abs(L.y - e.pos.y) * 0.5;
      if (dd < 0.9 || dd > 9) continue;
      if (dd < bd) { bd = dd; best = i; }
    }
    return best;
  };
  const watch = (e, dt) => {
    if (e.dead || e.pup || e.pinned || e.net) return;
    const s = e.bfS || (e.bfS = { p: e.pos.clone(), t: 0 });
    if (e.pos.distanceTo(s.p) > 0.5) { s.p.copy(e.pos); s.t = 0; return; }
    s.t += dt;
    if (s.t < STUCK_T) return;
    const dp = Math.hypot(P.pos.x - e.pos.x, P.pos.z - e.pos.z);
    if (dp < 3.5 && Math.abs(P.pos.y - e.pos.y) < 2.5) return; // close to you: standing and fighting is fine
    if (e.wind > 0 || e.str > 0) return;
    s.t = 0;
    const n = safeNode(e);
    if (n < 0) return;
    const L = NV.L[n];
    ink(e.c(), 10, 2);
    e.pos.set(L.x, L.y + 0.05, L.z);
    e.vel.set(0, 0, 0);
    e.node = -1; e.best = 1e9; e.bt = 0; e.leap = 0;
    s.p.copy(e.pos);
    window.BF_RESCUES = (window.BF_RESCUES || 0) + 1;
  };

  // ---------------------------------------------------------------- floor hazard: off the train, enemies die like you do
  const poolKill = (e) => {
    if (!(W.M && W.M.left) || W.pool === null || e.dead || e.boss) return false;
    if (e.pos.y < W.pool + 0.3) {
      e.hp = 0;
      e.die(V3(0, 1, 0), { ex: 1 });
      window.BF_POOLKILLS = (window.BF_POOLKILLS || 0) + 1;
      return true;
    }
    return false;
  };

  // The old pool blink happens inside phys(), before the check below, so a foe that drops into the gap is caught here instead.
  const blink0 = Foe.prototype.blink;
  Foe.prototype.blink = function (a, b, quiet) {
    if (W.M && W.M.left && W.pool !== null && !this.boss && !this.dead && (this.pos.y < W.pool + 0.3 || this.pos.y < -8)) {
      this.hp = 0;
      this.die(V3(0, 1, 0), { ex: 1 });
      window.BF_POOLKILLS = (window.BF_POOLKILLS || 0) + 1;
      return;
    }
    return blink0.call(this, a, b, quiet);
  };

  const phys0 = Foe.prototype.phys;
  Foe.prototype.phys = function (dt) {
    phys0.call(this, dt);
    if (this.dead) return;
    if (poolKill(this)) return;
    watch(this, dt);
  };

  // ---------------------------------------------------------------- kill credit: last enemy who hurt you
  const idOf = (s) => (s && typeof s === "object" && s.id && (s.net || s instanceof Bot) ? s.id : typeof s === "string" && s ? s : "");
  const hurtP0 = hurtP;
  hurtP = function (d, from, o = {}) {
    const ok = hurtP0(d, from, o);
    if (ok && d > 0) {
      const id = idOf(o.src);
      if (id && id !== NET.id()) { P.bfBy = id; P.bfByT = G.time; }
    }
    return ok;
  };
  const credit = (victim, cur) => {
    if (cur) return cur;
    if (victim.bfBy && G.time - victim.bfByT <= CREDIT_T) return victim.bfBy;
    return cur;
  };
  const score0 = RD.score;
  RD.score = function (src, ...rest) {
    let s = src;
    if (!s && P.bfBy && G.time - P.bfByT <= CREDIT_T) {
      const id = P.bfBy;
      s = { net: 1, id, nm: id === NET.id() ? "" : ((NET.G.get(id) || {}).nm || (BOTS.L.find((b) => b.id === id) || {}).nm || "") };
      if (!s.nm) s = { net: 1, id };
    }
    P.bfBy = null;
    return score0.call(this, s, ...rest);
  };
  if (typeof Bot !== "undefined") {
    const bh0 = Bot.prototype.hurt;
    Bot.prototype.hurt = function (from, dm, f) {
      const was = this.alive;
      const r = bh0.call(this, from, dm, f);
      if (r && was && from && from !== this.id && dm > 0 && !(f & 8)) { this.bfBy = from; this.bfByT = G.time; }
      if (was && !this.alive) {
        // the death message was already sent by the original; nothing to do here
      }
      return r;
    };
  }

  // ---------------------------------------------------------------- Eclipse Keep: the eclipse orb over the throne
  const orbHit = (e, isP) => {
    if ((e.bfOrb || 0) > G.time) return;
    const cx = e.pos.x, cy = e.pos.y + (e.h || 1.7) * 0.5, cz = e.pos.z;
    let dx = cx - ORB.c[0], dy = cy - ORB.c[1], dz = cz - ORB.c[2];
    const dist = Math.hypot(dx, dy, dz);
    const rr = ORB.r + (e.r || 0.4);
    if (dist > rr) return;
    if (dist < 1e-3) { dx = 0; dy = 1; dz = 0; } else { dx /= dist; dy /= dist; dz /= dist; }
    e.bfOrb = G.time + ORB.cd;
    e.vel.x = dx * ORB.kb; e.vel.z = dz * ORB.kb; e.vel.y = Math.max(e.vel.y, 0) + ORB.up + Math.max(0, dy) * 4;
    e.ground = false;
    if (isP) { e.rail = null; e.air = 1; e.airT = 0; }
    flash(V3(cx, cy, cz), [2.4, 0.5, 0.3], 5, 0.12);
    ring(V3(cx, cy, cz), 1.6, [1, 0.25, 0.15], 0.3, 0);
    AU.play("thud", 0.9, 0.8, e.pos);
    if (isP) { const inv = P.inv; P.inv = 0; hurtP(ORB.dmg, null, { raw: 1 }); if (P.alive) P.inv = Math.max(P.inv, Math.min(inv, 0.2)); }
    else if (e instanceof Bot) { const inv = e.inv; e.inv = 0; e.hurt("", ORB.dmg, 0); e.inv = Math.min(e.inv, inv); }
    else if (!e.boss && !e.dead) { e.hp -= ORB.dmg; e.fl = 1; if (e.hp <= 0) e.die(V3(dx, dy, dz), { ex: 1 }); }
  };
  const wt0 = worldTick;
  worldTick = function (dt) {
    wt0(dt);
    if (state !== "play" || W.map !== ORB.map) return;
    if (P.alive) orbHit(P, true);
    for (const e of EN) if (!e.dead && !e.pup) orbHit(e, false);
    if (typeof BOTS !== "undefined" && BOTS.L) for (const b of BOTS.L) if (b.alive) orbHit(b, false);
  };
})();
