// allies.js: teammates made of code for Campaign and co-op, 0 to 8 of them. They follow you and shoot what comes.
// Enemies go for you, not for them, so they cannot be hurt. In co-op each player sees only their own
"use strict";
// Campaign takes three at the most, co-op eight
const ALLY = { L: [], map: "", max: (m) => (m === "coop" ? 8 : 3), n: (m) => Math.min(ALLY.max(m), clamp(+SAVE.get("allies", 0) || 0, 0, 8) | 0) };
{
  class Ally extends Human {
    constructor(p, cfg, i) {
      super(p, skinOf(cfg));
      this.cfg = cfg;
      this.i = i;
      this.gkk = (cfg.guns.filter((g) => GUNS[g] && !GUNS[g].proj)[0]) || "revolver";
      arm(this.rig, this.gkk, cfg);
      this.rig.setTails(tlOf(cfg));
      this.ex = [...this.rig.gun, this.rig.sw, this.rig.sw2, this.rig.tm].filter(Boolean);
      this.gn = GUNS[this.gkk];
      this.hp = this.mx = 1;
      this.cd = rnd(0.5, 1.5);
      this.rig.mat.uniforms.uRim.value.set(0.05, 0.3, 0.7);
    }
    tick(dt) {
      this.base(dt);
      // the nearest one she can see
      let foe = null, best = 34;
      this.lookT = (this.lookT || 0) - dt;
      const eye = this.c();
      for (const e of EN) {
        if (e.dead || e.pop > 0.25) continue;
        const d = e.pos.distanceTo(this.pos);
        if (d < best && los(eye, e.c())) { best = d; foe = e; }
      }
      // her place in the half ring behind you
      const a = P.yaw + Math.PI + (this.i - (ALLY.L.length - 1) / 2) * 0.55, R = 2.6 + (this.i % 2) * 1.2;
      const tx = P.pos.x + Math.sin(a) * R, tz = P.pos.z + Math.cos(a) * R;
      const x = tx - this.pos.x, z = tz - this.pos.z, far = Math.hypot(x, z), k = 1 - Math.exp(-dt * 8);
      // left behind: she turns up at your side
      if (far > 24 || Math.abs(P.pos.y - this.pos.y) > 8 || this.pos.y < -8) { this.pos.copy(P.pos); this.vel.set(0, 0, 0); }
      const sp = far < 0.6 ? 0 : Math.min(10, far * 3);
      this.vel.x += (((x / (far || 1)) * sp) - this.vel.x) * k;
      this.vel.z += (((z / (far || 1)) * sp) - this.vel.z) * k;
      if (this.ground && (P.pos.y - this.pos.y > 1.2 || (far > 3 && Math.hypot(this.vel.x, this.vel.z) < 1.5)) && (this.jc = (this.jc || 0) - dt) <= 0) { this.vel.y = 11; this.ground = false; this.jc = 0.8; }
      const want = foe ? Math.atan2(foe.pos.x - this.pos.x, foe.pos.z - this.pos.z) : sp > 1 ? Math.atan2(x, z) : P.yaw;
      this.yaw += Math.atan2(Math.sin(want - this.yaw), Math.cos(want - this.yaw)) * (1 - Math.exp(-dt * 10));
      this.phys(dt);
      const r = this.rig;
      r.zero();
      r.place(this.pos.x, this.pos.z, this.yaw, this.sc);
      this.move(r, dt);
      let pitch = 0;
      if (foe) {
        const c = foe.c();
        pitch = Math.atan2(c.y - eye.y, Math.hypot(c.x - eye.x, c.z - eye.z));
        if (this.cd <= 0 && state === "play" && !window.COUNT?.on && !window.INTRO_?.on) {
          this.cd = rnd(0.35, 0.55);
          const dir = c.clone().sub(eye).normalize();
          // a quarter of what you would do, so it is still your fight
          if (Math.random() < 0.7) foe.hit(32, dir, { gun: 1, ally: 1, p: c });
          beam(QA, eye.clone().addScaledVector(dir, 0.8), c, 0.04, 1, 0.3, 0.1, 0.03);
          flash(eye.clone().addScaledVector(dir, 0.8), [0.6, 0.8, 1.8], 6, 0.07);
          AU.play(gunSnd(this.rig.gk), 0.3, 1, this.pos);
          r.recR = 0.2;
        }
      }
      r.tagA = "aim";
      POSE[this.gn.pose](r, pitch, 1, r.recR || 0, 0);
      this.done(dt, 22);
      placeWeapons(r, pitch, 1, false, false);
      return false;
    }
    dying() {}
  }

  ALLY.clear = () => { for (const a of ALLY.L) a.remove(); ALLY.L = []; };
  ALLY.tick = (dt) => {
    const on = (RD.mode === "waves" || RD.mode === "coop") && state !== "menu" && state !== "over";
    const n = on ? ALLY.n(RD.mode) : 0;
    if (ALLY.map !== W.map) { ALLY.clear(); ALLY.map = W.map; }
    if (ALLY.L.length > n) ALLY.clear();
    while (ALLY.L.length < n) {
      const L = PLAYABLE().filter(ready);
      if (!L.length) break;
      const i = ALLY.L.length, p = P.pos.clone();
      ALLY.L.push(new Ally(p, L[(i * 5 + 3) % L.length], i));
    }
    for (const a of ALLY.L) a.tick(dt);
  };
}
