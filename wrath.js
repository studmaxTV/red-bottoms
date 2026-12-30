// wrath.js: the eyes in the walls and the dragon answer when you shoot them. They breathe in, spit one ball of fire, and it comes after you.
// It turns slowly: dash, jump or run across it when it is near and it loses you. You can parry it like any other shot. Only your own game sees it
"use strict";
const WRATH = {
  L: [], cd: new Map(),
  busy(k) { return (this.cd.get(k) || -9) > G.time - 2.6 && this.cd.get(k) <= G.time; },
  ok: () => state === "play" && P.alive && !window.COUNT?.on && !window.INTRO_?.on,
  // at(v): where it comes from, now
  rouse(k, at, red) {
    if (!this.ok() || this.busy(k)) return;
    this.cd.set(k, G.time);
    this.L.push({ at, t: 0.65, red, o: W.obj });
    AU.play("growl", 1, red ? 0.8 : 0.5, at(V3()));
  },
  eye(y) { this.rouse(y, (v) => v.set(0, 0, y.r * 0.9).applyQuaternion(y.g.quaternion).add(y.g.position), 1); },
  dragon(w) { this.rouse(w, (v) => v.set(0, -0.7, 3.4 * w.R * 1.18).applyQuaternion(w.head.quaternion).add(w.head.position), 0); },
  wy: () => (W.h3 && W.h3.o === W.obj && W.h3.wy && W.h3.wy.sp ? W.h3.wy : null),
  // how far along a line the dragon is, or the old distance
  shot(o, d, t) {
    const w = this.wy();
    if (!w) return t;
    const S = w.sp, n = w.NR;
    let b = t;
    const go = (x, y, z, r) => {
      const vx = x - o.x, vy = y - o.y, vz = z - o.z, k = vx * d.x + vy * d.y + vz * d.z;
      if (k < 0 || k - r > b) return;
      const q = vx * vx + vy * vy + vz * vz - k * k;
      if (q < r * r) b = Math.min(b, Math.max(0.1, k - Math.sqrt(r * r - q)));
    };
    for (let i = 0; i <= n; i++) go(S[i * 3], S[i * 3 + 1], S[i * 3 + 2], w.r(i / n));
    const h = w.head.position;
    go(h.x, h.y, h.z, 1.7 * w.R);
    if (b < t) {
      const p = o.clone().addScaledVector(d, b);
      sparks(p, 6, d.clone().negate(), [1, 0.7, 0.25]);
      this.dragon(w);
    }
    return b;
  },
  step(dt) {
    // what flies slowly hits them too: harpoons, flares
    const w = this.wy();
    for (const q of PR) {
      if (!q.p || q.wr) continue;
      for (const y of W.eyes) if (y.mad && y.g.position.distanceTo(q.p) < y.r * 1.5) { q.wr = 1; y.mad(q.p.clone(), q.v.clone().normalize()); this.eye(y); }
      if (w) for (let i = 0; i <= w.NR; i += 2) if ((w.sp[i * 3] - q.p.x) ** 2 + (w.sp[i * 3 + 1] - q.p.y) ** 2 + (w.sp[i * 3 + 2] - q.p.z) ** 2 < (w.r(i / w.NR) + 0.8) ** 2) { q.wr = 1; this.dragon(w); break; }
    }
    for (let i = this.L.length - 1; i >= 0; i--) {
      const q = this.L[i], p = q.at(V3());
      if (q.o !== W.obj || !this.ok()) { this.L.splice(i, 1); continue; }
      q.t -= dt;
      // breathing in: light gathers
      const k = 1 - q.t / 0.65, a = rnd(6.28), e = rnd(-1, 1), R = 1.6 * (1 - k) + 0.5;
      parts.push({ p: V3(p.x + Math.cos(a) * R, p.y + e * R, p.z + Math.sin(a) * R), v: V3(-Math.cos(a) * 3, -e * 3, -Math.sin(a) * 3), t: 0, l: 0.25, s: 0.12, c: q.red ? [1, 0.08, 0.1] : [1, 0.55, 0.12], g: 0, add: 1 });
      if (q.t > 0) continue;
      this.L.splice(i, 1);
      const v = chest().sub(p).normalize().multiplyScalar(17);
      BL.push({ p, v, dmg: 30, foe: true, t: 0, l: 7, r: 0.5, s: 0.42, c: q.red ? [1, 0.05, 0.1] : [1, 0.5, 0.1], fire: 1, wrath: 1 });
      AU.play("cannon", 0.8, 0.6, p);
      flash(p, q.red ? [3, 0.3, 0.3] : [3, 1.5, 0.4], 14, 0.25);
      ring(p.clone(), 2.6, q.red ? [1.4, 0.1, 0.1] : [1.4, 0.7, 0.2], 0.35);
    }
    for (const b of BL) {
      if (!b.wrath || !b.foe || b.lost) continue;
      const to = chest().sub(b.p), l = to.length(), L = b.v.length(), an = b.v.angleTo(to);
      // out of its sight, too long on the way, or a dash when it is close: it flies on without you
      if (b.t > 4.5 || (b.t > 0.4 && an > 1.05) || (P.dashT > 0 && l < 9 && l > 1.4)) { b.lost = 1; continue; }
      const turn = Math.min(an, 1.5 * dt);
      if (an > 1e-3) { const ax = b.v.clone().cross(to); if (ax.lengthSq() > 1e-6) b.v.applyAxisAngle(ax.normalize(), turn); }
      b.v.setLength(L);
    }
  },
};
{
  const f = updB;
  updB = function (dt) { WRATH.step(dt); return f.apply(this, arguments); };
}
