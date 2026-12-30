// more.js: the second wave of enemies
"use strict";
const flatD = (e) => {
  const d = V3().subVectors(P.pos, e.pos);
  d.l = Math.hypot(d.x, d.z) || 1;
  return d;
};
// MAW: a flower that learned to chew. Rooted, long reach, spits seeds
// the back of its head. The jaws were two open shells. Each one now runs on to the stem from its own edge, with its own skin, and moves with it
const MAWB = {};
function mawBack(jaw, k) {
  const m = new T3.Mesh(MAWB[k] || (MAWB[k] = mawBackG(jaw.geometry, k === "maw")), jaw.material);
  m.frustumCulled = false;
  jaw.add(m);
}
function mawBackG(src, top) {
  const p = src.attributes.position, nr = src.attributes.normal, A = src.attributes.acol, U = src.attributes.uv, P = [], N = [], K = [], T = [], I = [];
  // the open edge of the shell, right half, from the corner of the mouth to the middle. The left half is its mirror
  const E = top ? [[0.46, -0.05, 0.1], [0.45, 0.08, 0.1], [0.39, 0.21, 0.1], [0.29, 0.31, 0.1], [0.16, 0.38, 0.1], [0.15, 0.38, 0.16], [0.11, 0.38, 0.2], [0.06, 0.38, 0.23], [0, 0.38, 0.24]]
    : [[0.44, 0.02, 0.1], [0.42, -0.09, 0.1], [0.32, -0.18, 0.1], [0.17, -0.24, 0.1], [0.16, -0.24, 0.16], [0.12, -0.24, 0.21], [0.07, -0.24, 0.24], [0, -0.24, 0.26]];
  const near = ([x, y, z], skin) => {
    let b = 0, bd = 9;
    for (let i = 0; i < p.count; i++) {
      if (skin !== (A.getX(i) - A.getY(i) > 0.45)) continue;
      const d = Math.hypot(p.getX(i) - x, p.getY(i) - y, p.getZ(i) - z);
      if (d < bd) (bd = d), (b = i);
    }
    return b;
  };
  const L = [...E, ...E.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])], R = top ? 0.36 : 0.35, cy = 0.02;
  // f < 0 closes the flat hole in the shell first, then it rounds off to the stem
  const at = (c, f, k) => {
    const h = Math.max(0, f), up = 0.025 * clamp(1 - Math.abs(c.x) / 0.16, 0, 1) * (f < 0 ? 0 : 1), z = f < 0 ? c.z : 0.1;
    return V3(c.x * k * Math.cos(h), cy + (c.y - cy + Math.sign(c.y - cy) * up) * k * Math.cos(h), 0.02 + (z - 0.02) * Math.cos(h) - R * k * Math.sin(h));
  };
  const push = (v, n, c, u) => { P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); K.push(...c); T.push(U.getX(u), U.getY(u)); };
  const NV = 12;
  for (const skin of [true, false]) {
    const o = P.length / 3, k = skin ? 1 : 0.92;
    L.forEach((e, j) => {
      const i = near(e, true), q = near(e, skin), c = V3().fromBufferAttribute(p, i), n0 = V3().fromBufferAttribute(nr, i).normalize();
      if (n0.x * c.x + n0.y * (c.y - cy) < 0) n0.negate();
      const n1 = V3(c.x / 0.21, (c.y - cy) / 0.13, 0).normalize();
      for (let v = 0; v <= NV; v++) {
        const f = v ? ((v - 1) / (NV - 1)) * Math.PI * 0.5 : -1, h = Math.max(0, f), n = n0.clone().lerp(n1, clamp(h / 0.7, 0, 1)).normalize().multiplyScalar(Math.cos(h)).add(V3(0, 0, -Math.sin(h))).normalize();
        // starts as exactly the jaw's colour, gets darker and veined on the way to the stem
        const s = Math.sin(h), d = skin ? 1 - 0.42 * s * s - (j % 2 ? 0.22 * s * (1 - s * 0.7) : 0) : 1;
        push(at(c, f, k), skin ? n : n.negate(), [A.getX(q) * d, A.getY(q) * d, A.getZ(q) * d, A.getW(q)], q);
      }
    });
    for (let j = 0; j < L.length - 1; j++) for (let v = 0; v < NV; v++) { const a = o + j * (NV + 1) + v, b = a + NV + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  // the pale warts go on over the back
  let w = 0;
  for (let i = 0; i < A.count; i++) if (Math.min(A.getX(i), A.getY(i), A.getZ(i)) > Math.min(A.getX(w), A.getY(w), A.getZ(w))) w = i;
  for (const [j, f, q] of top ? [[2, 0.35, 0.052], [5, 0.75, 0.045], [9, 0.4, 0.056], [12, 0.8, 0.05], [14, 0.3, 0.046]] : [[1, 0.6, 0.046], [4, 0.55, 0.05], [10, 0.7, 0.052], [12, 0.35, 0.044]]) {
    const c = V3().fromBufferAttribute(p, near(L[j], true)), v = at(c, f, 1), n = v.clone().sub(V3(0, cy, 0.02)).normalize(), a = V3(0, 1, 0).cross(n).normalize(), b = n.clone().cross(a), o = P.length / 3;
    for (let r = 0; r <= 3; r++) for (let u = 0; u <= 8; u++) {
      const g = (r / 3) * Math.PI * 0.5, h = (u / 8) * Math.PI * 2, x = Math.cos(g) * Math.cos(h), y = Math.cos(g) * Math.sin(h), z = Math.sin(g);
      push(v.clone().addScaledVector(a, x * q).addScaledVector(b, y * q).addScaledVector(n, z * q * 0.6 - 0.006), V3().addScaledVector(a, x).addScaledVector(b, y).addScaledVector(n, z).normalize(), [A.getX(w), A.getY(w), A.getZ(w), A.getW(w)], w);
    }
    for (let r = 0; r < 3; r++) for (let u = 0; u < 8; u++) { const s = o + r * 9 + u, t = s + 9; I.push(s, s + 1, t, s + 1, t + 1, t); }
  }
  // the shader turns the light around on back faces, so every triangle has to face the way its skin does
  const X = V3(), Y = V3(), Z = V3(), Q = V3();
  for (let t = 0; t < I.length; t += 3) {
    X.fromArray(P, I[t] * 3); Y.fromArray(P, I[t + 1] * 3).sub(X); Z.fromArray(P, I[t + 2] * 3).sub(X);
    Q.set(0, 0, 0);
    for (let k = 0; k < 3; k++) for (const a of ["x", "y", "z"]) Q[a] += N[I[t + k] * 3 + "xyz".indexOf(a)];
    if (Y.cross(Z).dot(Q) < 0) [I[t + 1], I[t + 2]] = [I[t + 2], I[t + 1]];
  }
  const g = new T3.BufferGeometry();
  g.setAttribute("position", new T3.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new T3.Float32BufferAttribute(N, 3));
  g.setAttribute("acol", new T3.Float32BufferAttribute(K, 4));
  g.setAttribute("uv", new T3.Float32BufferAttribute(T, 2));
  g.setIndex(I);
  return g;
}
class Maw extends Foe {
  constructor(p) {
    super(p);
    this.big = 1;
    this.r = 0.62;
    this.h = 1.6;
    this.hp = this.mx = 120 * DIF();
    this.drop = 0.5;
    this.g = new T3.Group();
    SC.add(this.g);
    this.up = prop("maw");
    this.lo = prop("mawl");
    this.hd = new T3.Group();
    mawBack(this.up, "maw");
    mawBack(this.lo, "mawl");
    this.hd.add(this.up, this.lo);
    this.g.add(this.hd);
    this.lv = [0, 1, 2, 3, 4].map((i) => {
      const m = prop("leaf");
      m.rotation.set(-0.5, i * 1.257, 0, "YXZ");
      this.g.add(m);
      return m;
    });
    this.hp3 = V3(p.x, p.y + 1.7, p.z);
    this.hv = V3();
    this.op = 0.2;
    this.hd.scale.setScalar(1.5);
    this.jt = rnd(6, 10);
  }
  c() {
    return this.hp3.clone();
  }
  S() {
    return [[this.hp3.y - this.pos.y, this.r, 1]];
  }
  balls() {
    const o = [[this.hp3.x, this.hp3.y, this.hp3.z, this.r, 1]];
    for (const f of [0.3, 0.65]) o.push([lerp(this.pos.x, this.hp3.x, f), lerp(this.pos.y, this.hp3.y, f), lerp(this.pos.z, this.hp3.z, f), 0.24, 0]);
    return o;
  }
  canClash() {
    return this.bite > 0.1;
  }
  unwind() {
    this.bite = 0;
    this.cd = 1.1;
  }
  onHit(d, dir) {
    this.hv.addScaledVector(dir, 5);
  }
  tick(dt) {
    this.base(dt);
    const ms = [this.up, this.lo, ...this.lv].map((m) => m.material.uniforms);
    if (this.dead) {
      this.dt += dt;
      this.hp3.y = Math.max(this.pos.y + 0.2, this.hp3.y - dt * 4);
      this.hd.position.copy(this.hp3).sub(this.pos);
      this.hd.rotation.z += dt * 5;
      for (const u of ms) u.uDis.value = clamp((this.dt - 0.3) / 0.5, 0, 1);
      return this.dt > 0.85;
    }
    this.stun = 0;
    const d = V3().subVectors(chest(), this.pos),
      l = Math.hypot(d.x, d.z) || 1;
    this.face(dt, 8);
    this.see = los(this.hp3, chest());
    this.jt -= dt;
    // too far away: it dives under the floor and grows somewhere nearer
    if (this.jt < 0 && (l > 13 || !this.see)) {
      this.jt = rnd(3, 6);
      this.blink(4, 9);
      this.hp3.copy(this.pos).setY(this.pos.y + 0.3);
      this.pop = 0.35;
    }
    const w = this.pos
      .clone()
      .add(V3(Math.sin(this.t * 1.3) * 0.4, 2.0 + 0.2 * Math.sin(this.t * 2), Math.cos(this.t * 1.1) * 0.4))
      .addScaledVector(d.clone().setY(0).normalize(), 0.6);
    let k = 7,
      op = 0.25 + 0.18 * Math.sin(this.t * 3);
    if (this.pup) {
      this.face(dt);
      if (this.nh) w.copy(this.pos).add(this.nh);
      k = 20;
      op = this.bite > 0.22 || this.wind > 0 ? 1.1 : this.bite > 0 ? 0 : op;
      this.phys(dt);
    } else if (this.bite > 0) {
      this.bite -= dt;
      k = 26;
      op = this.bite > 0.22 ? 1.1 : 0;
      const q = chest().sub(this.pos).clampLength(0, 6.2);
      w.copy(this.pos).add(q);
      if (!this.did && this.hp3.distanceTo(chest()) < 1.25) {
        this.did = 1;
        if (P.slash && P.slash.t < P.slash.d * 0.6 && facing(this.hp3) > 0.1) clash(this);
        else {
          hurtP(18, this.pos, { push: 6 });
          AU.play("bite", 0.8, 0.9, this.pos);
        }
      }
      if (this.bite <= 0) this.cd = rnd(0.9, 1.7);
    } else if (this.wind > 0) {
      this.wind -= dt;
      op = 1.1;
      k = 12;
      w.addScaledVector(d.clone().normalize(), -1.2);
      w.y += 0.5;
      if (this.wind <= 0) {
        if (l < 6.4) {
          this.bite = 0.42;
          this.did = 0;
          AU.play("growl", 0.5, 1.6, this.pos);
        } else {
          for (let i = -1; i < 2; i++) {
            const a = i * 0.1,
              v = chest()
                .addScaledVector(P.vel, (l / 24) * 0.6)
                .sub(this.hp3)
                .normalize()
                .multiplyScalar(24),
              c = Math.cos(a),
              s = Math.sin(a);
            bolt(this.hp3, V3(v.x * c + v.z * s, v.y, v.z * c - v.x * s), 9, { src: this, c: [0.5, 1, 0.15], s: 0.12 });
          }
          AU.play("bolt", 0.6, 1.4, this.pos);
          this.cd = rnd(1.2, 2.2);
        }
      }
    } else if (this.cd < 0 && this.see && l < 24) this.wind = l < 6.4 ? 0.36 : 0.5;
    this.hv.addScaledVector(w.sub(this.hp3), k * k * 0.5 * dt).multiplyScalar(Math.exp(-dt * k * 1.1));
    this.hp3.addScaledVector(this.hv, dt);
    this.op = lerp(this.op, op, 1 - Math.exp(-dt * 22));
    this.g.position.copy(this.pos);
    this.hd.position.copy(this.hp3).sub(this.pos);
    this.hd.lookAt(eyeOn(this));
    this.up.rotation.x = -this.op * 0.55;
    this.lo.rotation.x = this.op * 0.75;
    let a = this.pos.clone().setY(this.pos.y + 0.05);
    const mid = this.pos
      .clone()
      .lerp(this.hp3, 0.5)
      .add(V3(Math.sin(this.t * 2) * 0.3, 0.5, Math.cos(this.t * 1.7) * 0.3));
    for (let i = 1; i <= 8; i++) {
      const f = i / 8,
        b = V3()
          .copy(this.pos)
          .multiplyScalar((1 - f) ** 2)
          .addScaledVector(mid, 2 * f * (1 - f))
          .addScaledVector(this.hp3, f * f);
      beam(QO, a, b, 0.13 - 0.05 * f, 0.08, 0.22, 0.05, 0.13 - 0.05 * f - 0.006, 0.2);
      if (i % 2) beam(QO, b, b.clone().add(V3(Math.sin(i * 2) * 0.22, 0.1, Math.cos(i * 2) * 0.22)), 0.04, 0.5, 0.03, 0.05, 0.004, 0.2);
      a = b;
    }
    const f = this.fl * 0.8,
      ds = clamp(this.pop / 0.35, 0, 1);
    for (const u of ms) {
      u.uFlash.value.setRGB(f, f * 0.1, f * 0.1);
      u.uDis.value = ds;
    }
    return false;
  }
}
// RATTLE: falls to bits, gets back up. Keep hitting the pile
class Rattle extends Human {
  constructor(p) {
    super(p, "hollow", 1.12);
    this.hp = this.mx = 70 * DIF();
    this.head("h_bone", 1.15);
    this.rig.mat.uniforms.uTint.value.setRGB(2.6, 2.4, 2.0);
    this.rig.mat.uniforms.uRim.value.set(0.2, 0.18, 0.16);
    this.wp = this.hold("scythe");
    this.wp.scale.setScalar(0.72);
    this.life = 2;
    this.down = 0;
    this.whole = 1;
  }
  die(dir, o) {
    if (this.life > 0 && !(o.ex || o.fin || (o.head && this.life < 2))) {
      this.life--;
      this.hp = this.mx * 0.6;
      this.down = 1.5;
      this.stun = 0;
      this.str = this.wind = 0;
      AU.play("gore", 0.5, 1.7, this.pos);
      AU.play("chain", 0.6, 1.3, this.pos);
      spray(this.c(), 16, { v: 6, l: 0.9, s: 0.06, c: [0.85, 0.8, 0.68], g: 16, str: 1 });
      style("Knocked apart", 30);
      return;
    }
    this.whole = 0;
    super.die(dir, o);
  }
  canClash() {
    return this.str > 0 || (this.wind > 0 && this.wind < 0.16);
  }
  unwind() {
    this.wind = this.str = 0;
    this.cd = 0.8;
  }
  tick(dt) {
    this.base(dt);
    if (this.dead) {
      this.dying(dt);
      return this.corpse(dt);
    }
    const d = flatD(this),
      l = d.l,
      r = this.rig;
    if (this.down > 0) {
      this.down -= dt;
      this.vel.x = this.vel.z = 0;
      this.phys(dt);
      const u = this.down > 1.2 ? sst((1.5 - this.down) / 0.3) : this.down < 0.45 ? sst(this.down / 0.45) : 1;
      r.zero();
      r.off.y = -0.8 * u;
      r.rot(B.root, 1, 0, 0, 70 * u);
      r.rot(B.chest, 0, 0, 1, 60 * u);
      r.rot(B.head, 0, 1, 0, 140 * u);
      r.limb(B.uaL, B.laL, [1, -0.4 * u, 0.3], [0.8, -0.8 * u, -0.6]);
      r.limb(B.uaR, B.laR, [-1, -0.4 * u, 0.1], [-0.6, -0.8 * u, 0.7]);
      r.limb(B.ulL, B.llL, [0.9 * u + 0.1, -1 + u, 0.8 * u], [-0.6 * u, -1 + u, -0.6]);
      r.limb(B.ulR, B.llR, [-0.9 * u - 0.1, -1 + u, 0.5 * u], [0.8 * u, -1 + u, 0.5]);
      this.gnd = false;
      this.done(dt, 20);
      this.put();
      return false;
    }
    this.face(dt, 13);
    if (this.stun <= 0 && this.pop <= 0) {
      if (this.str > 0) {
        this.str -= dt;
        if (!this.did && this.str < 0.24 && l < 2.9 && Math.abs(d.y) < 2) {
          if (P.slash && P.slash.t < P.slash.d * 0.6 && facing(this.pos) > 0.2) clash(this);
          else {
            this.did = 1;
            hurtP(16, this.pos);
          }
        }
        if (this.str <= 0) {
          this.cd = rnd(0.4, 0.9);
          this.did = 0;
        }
      } else if (this.wind > 0) {
        this.wind -= dt;
        this.vel.x *= 1 - dt * 8;
        this.vel.z *= 1 - dt * 8;
        if (this.wind <= 0) {
          this.str = 0.34;
          this.did = 0;
          const k = Math.max(11, l * 3);
          this.vel.set((d.x / l) * k, 2, (d.z / l) * k);
          AU.play("slash2", 0.6, 0.9, this.pos);
        }
      } else {
        this.go(dt, 8.2);
        if (this.cd < 0 && l < 4.8 && Math.abs(d.y) < 3 && this.see && busy() < slots()) this.wind = 0.3;
      }
    }
    this.phys(dt);
    if (this.dead) return false;
    r.zero();
    this.move(r, dt, 10);
    if (this.stun <= 0) {
      if (this.str > 0) meleePose(r, 0, 1 - this.str / 0.34, 0, 0, 0);
      else if (this.wind > 0) {
        r.limb(B.uaR, B.laR, [-0.8, 0.6, -0.5], [-0.5, 1, -0.2]);
        r.blade.set(-0.5, 0.8, -0.5).normalize();
      } else {
        r.limb(B.uaR, B.laR, [-0.4, -0.7, 0.4], [-0.1, 0.1, 1]);
        r.blade.set(-0.3, 0.9, 0.3).normalize();
      }
    }
    r.rot(B.head, 0, 0, 1, 14 * Math.sin(this.t * 7));
    this.done(dt);
    this.put();
    return false;
  }
  put() {
    const r = this.rig;
    r.hand(B.haR, this.wp.position, 0.85);
    this.wp.quaternion.setFromUnitVectors(Y_, this.str > 0 || this.wind > 0 ? r.blade : t1.set(-0.3, 0.9, 0.35).normalize());
  }
}
// HEXER: keeps her distance, throws curling fire, drops circles under your feet
class Hexer extends Human {
  constructor(p) {
    super(p, "silencer", 1.08);
    this.hp = this.mx = 95 * DIF();
    this.head("h_hex", 1.12);
    this.wp = this.hold("wand");
    this.wp.scale.setScalar(1.1);
    this.rig.mat.uniforms.uRim.value.set(0.1, 0.35, 0.28);
    this.drop = 0.5;
    this.md = 0;
  }
  onHit() {
    if (Math.random() < 0.35 && this.stun <= 0) {
      const s = (this.side *= -1),
        d = flatD(this);
      this.vel.set((-d.z / d.l) * s * 13, 4, (d.x / d.l) * s * 13);
      ink(this.c(), 8, 3);
    }
  }
  tick(dt) {
    this.base(dt);
    if (this.dead) {
      this.dying(dt);
      return this.corpse(dt);
    }
    const d = flatD(this),
      l = d.l,
      r = this.rig;
    this.face(dt, 10);
    if (this.stun <= 0 && this.pop <= 0) {
      if (this.wind > 0) {
        this.wind -= dt;
        this.vel.x *= 1 - dt * 7;
        this.vel.z *= 1 - dt * 7;
        if (Math.random() < 0.6) parts.push({ p: this.tip(), v: V3(rnd(-1, 1), rnd(1), rnd(-1, 1)), t: 0, l: 0.3, s: 0.09, c: [0.2, 1, 0.6], g: -3, add: 1 });
        if (this.wind <= 0) {
          if (this.md) {
            for (let i = 0; i < 3; i++) {
              const q = V3(P.pos.x + P.vel.x * 0.35 * i + rnd(-1, 1) * i, P.pos.y + 1, P.pos.z + P.vel.z * 0.35 * i + rnd(-1, 1) * i);
              q.y = floorY(q);
              ring(q, 2.1, [0.2, 1, 0.55], 0.8);
              later(0.75 + i * 0.08, () => {
                flash(q, [0.4, 2, 1.1], 8, 0.25);
                spray(q, 16, { v: 9, l: 0.5, s: 0.13, c: [0.2, 1, 0.55], add: 1, dir: UP, cone: 0.4, g: 3 });
                AU.play("bolt", 0.7, 0.6, q);
                if (Math.hypot(P.pos.x - q.x, P.pos.z - q.z) < 2.1 && P.pos.y - q.y < 1.6 && P.pos.y > q.y - 1) hurtP(15, q, { up: 9 });
              });
            }
            this.cd = rnd(1.8, 2.8);
          } else {
            for (let i = -1; i < 2; i++) {
              const a = i * 0.35,
                v = chest().sub(this.tip()).normalize().multiplyScalar(19),
                c = Math.cos(a),
                s = Math.sin(a);
              bolt(this.tip(), V3(v.x * c + v.z * s, v.y + 1.5, v.z * c - v.x * s), 10, { src: this, c: [0.2, 1, 0.55], s: 0.14, home: 26 });
            }
            AU.play("charge", 0.35, 1.8, this.pos);
            this.cd = rnd(1.3, 2.2);
          }
        }
      } else {
        this.go(dt, 6.6, 9, 19);
        if (this.cd < 0 && l < 30 && this.see && busy() < slots() + 1) {
          this.md = Math.random() < 0.4 ? 1 : 0;
          this.wind = 0.55;
        }
      }
    }
    this.phys(dt);
    if (this.dead) return false;
    r.zero();
    this.move(r, dt, 4);
    const y = clamp(d.y / l, -1, 1);
    if (this.stun <= 0 && !this.pinned) {
      if (this.wind > 0) {
        r.limb(B.uaR, B.laR, [-0.3, 1, 0.2], [-0.1, 1, 0.4]);
        r.limb(B.uaL, B.laL, [0.8, 0.3, 0.4], [0.4, 0.9, 0.3]);
      } else {
        r.limb(B.uaR, B.laR, [-0.3, -0.3 + y, 0.9], [-0.05, 0.2 + y, 1]);
        r.limb(B.uaL, B.laL, [0.4, -0.8, 0.3], [0.2, -0.2, 0.9]);
      }
    }
    this.done(dt);
    r.hand(B.haR, this.wp.position, 0.85);
    this.wp.quaternion.setFromUnitVectors(
      Y_,
      t1
        .copy(r.rd[B.laR])
        .applyQuaternion(r.c[B.laR])
        .add(t2.set(0, 0.5, 0))
        .normalize(),
    );
    return false;
  }
  tip() {
    const r = this.rig;
    return r
      .hand(B.haR, V3(), 1)
      .add(t1.set(0, 0.5, 0.1))
      .multiplyScalar(this.sc)
      .applyAxisAngle(UP, this.yaw)
      .add(this.pos);
  }
}
// STRAY: cat ears, stolen gun, never stands still
class Stray extends Human {
  constructor(p) {
    super(p, "hollow", 1.05);
    this.hp = this.mx = 66 * DIF();
    this.head("h_cat", 1.12);
    this.rig.mat.uniforms.uTint.value.setRGB(0.9, 0.75, 1.3);
    this.rig.mat.uniforms.uRim.value.set(0.5, 0.08, 0.24);
    this.wp = this.hold("smg");
    this.drop = 0.45;
    this.dj = 1;
  }
  tick(dt) {
    this.base(dt);
    if (this.dead) {
      this.dying(dt);
      return this.corpse(dt);
    }
    const d = flatD(this),
      l = d.l,
      r = this.rig;
    this.face(dt, 14);
    if (this.ground) this.dj = 1;
    if (this.stun <= 0 && this.pop <= 0) {
      this.go(dt, 10.4, 5, 13);
      if (Math.random() < dt * 1.4) this.side *= -1;
      if ((this.ground || this.dj > 0) && Math.random() < dt * 1.6) {
        if (!this.ground) this.dj = 0;
        this.vel.y = 9.5;
        this.fp = 0;
        this.sp = 0.55;
      }
      if (this.b > 0) {
        if ((this.bt2 -= dt) < 0) {
          this.bt2 = 0.075;
          this.b--;
          const o = this.muz(),
            v = chest()
              .addScaledVector(P.vel, (l / 38) * 0.6)
              .sub(o)
              .normalize()
              .add(V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(0.045))
              .multiplyScalar(38);
          bolt(o, v, 5, { src: this, c: [1, 0.2, 0.7], s: 0.07 });
          AU.play("smg", 0.4, 1.1, this.pos);
          flash(o, [1.6, 0.4, 1], 5, 0.05);
          if (!this.b) this.cd = rnd(0.8, 1.5);
        }
      } else if (this.cd < 0 && l < 26 && this.see && busy() < slots() + 2) {
        this.b = 7;
        this.bt2 = 0.2;
      }
    }
    this.phys(dt);
    if (this.dead) return false;
    r.zero();
    if (this.sp > 0 && !this.ground && this.stun <= 0) {
      this.sp -= dt;
      const c = Math.cos(this.yaw),
        s = Math.sin(this.yaw),
        v = Math.hypot(this.vel.x, this.vel.z) || 1;
      POSE.trick(r, this.side > 0 ? 0 : 3, 1 - this.sp / 0.55, (this.vel.x * c - this.vel.z * s) / v, 1);
      this.gnd = false;
    } else {
      this.sp = 0;
      this.move(r, dt, 8);
      if (this.stun <= 0 && !this.pinned) POSE.gun1(r, clamp(d.y / l, -1, 1), 1, 0, 0);
    }
    this.done(dt);
    r.hand(B.haR, this.wp.position, 0.85);
    this.wp.quaternion.setFromUnitVectors(Z, t1.set(0, clamp(d.y / l, -1, 1), 1).normalize());
    return false;
  }
  muz() {
    return this.pos.clone().add(V3(Math.sin(this.yaw) * 0.8, 1.32 * this.sc, Math.cos(this.yaw) * 0.8));
  }
}
// THORN: a skull in a cage of spikes. It rolls. Do not touch it, shoot it
class Thorn extends Foe {
  constructor(p) {
    super(p);
    this.big = 1;
    this.small = 1;
    this.r = 0.72;
    this.h = 1.3;
    this.hp = this.mx = 150 * DIF();
    this.g = new T3.Group();
    this.m = prop("thorn");
    this.m.scale.setScalar(1.35);
    this.g.add(this.m);
    SC.add(this.g);
    this.drop = 0.5;
    this.roll = 0;
    this.sp = [];
  }
  c() {
    return this.pos.clone().setY(this.pos.y + 0.75);
  }
  S() {
    return [[0.75, this.r, 0]];
  }
  onHit(d, dir, o) {
    if (o.mel && this.roll <= 0) {
      this.vel.addScaledVector(dir, 7);
      this.vel.y = 4;
    }
  }
  tick(dt) {
    this.base(dt);
    const u = this.m.material.uniforms;
    if (this.dead) {
      this.dt += dt;
      this.vel.y -= 16 * dt;
      this.pos.addScaledVector(this.vel, dt * 0.4);
      this.g.position.copy(this.c());
      this.m.scale.multiplyScalar(1 + dt);
      u.uDis.value = clamp(this.dt / 0.4, 0, 1);
      return this.dt > 0.45;
    }
    const d = flatD(this),
      l = d.l;
    this.stun = 0;
    if (this.pup);
    else if (this.roll > 0) {
      this.roll -= dt;
      const k = 1 - Math.exp(-dt * 1.6);
      this.vel.x += ((d.x / l) * 19 - this.vel.x) * k;
      this.vel.z += ((d.z / l) * 19 - this.vel.z) * k;
      if (this.wall) {
        this.vel.x = this.wall.x * 9;
        this.vel.z = this.wall.z * 9;
        this.vel.y = 6;
        AU.play("thud", 0.7, 0.8, this.pos);
        FXV.shake += 0.04;
      }
      if (!this.did && this.c().distanceTo(chest()) < 1.6) {
        this.did = 1;
        hurtP(20, this.pos, { push: 12, up: 8 });
        this.roll = 0;
      }
      if (Math.random() < 0.4) sparks(this.pos.clone().setY(this.pos.y + 0.1), 2);
      if (this.roll <= 0) this.cd = rnd(1, 1.8);
    } else if (this.wind > 0) {
      this.wind -= dt;
      this.vel.x *= 1 - dt * 8;
      this.vel.z *= 1 - dt * 8;
      this.g.rotation.y += dt * 24;
      if (this.wind <= 0) {
        if (this.md) {
          const n = 12;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * 6.283;
            bolt(this.c(), V3(Math.cos(a) * 22, clamp((d.y / l) * 22, -10, 12) + rnd(-1, 1), Math.sin(a) * 22), 11, {
              src: this,
              mk: "thornsp",
              ms: 1.4,
              r: 0.25,
              c: [1, 0.9, 0.7],
            });
          }
          AU.play("thorns", 0.6, 1.2, this.pos);
          this.cd = rnd(1.4, 2.2);
        } else {
          this.roll = 1.9;
          this.did = 0;
          AU.play("growl", 0.6, 1.2, this.pos);
        }
      }
    } else {
      this.go(dt, 4.6);
      if (this.cd < 0 && l < 20 && this.see) {
        this.md = l < 9 && Math.random() < 0.5 ? 1 : 0;
        this.wind = 0.5;
      }
    }
    this.phys(dt);
    if (this.dead) return false;
    const v = Math.hypot(this.vel.x, this.vel.z);
    this.g.position.copy(this.c());
    if (v > 0.5 && this.wind <= 0) {
      const ax = V3(this.vel.z, 0, -this.vel.x).normalize();
      this.g.quaternion.premultiply(qa.setFromAxisAngle(ax, (v * dt) / 0.75));
    }
    this.m.scale.setScalar(1.35 * (this.wind > 0 ? 1 + 0.1 * Math.sin(this.t * 50) : 1));
    const f = this.fl * 0.8;
    u.uFlash.value.setRGB(f + (this.wind > 0 ? 0.2 : 0), f * 0.1, f * 0.1);
    u.uDis.value = clamp(this.pop / 0.35, 0, 1);
    return false;
  }
}
// THE QUEEN OF THORNS: she wears the garden
class Queen extends Human {
  constructor(p) {
    super(p, "spine", 1.7);
    this.hp = this.mx = 3600 * DIF();
    this.boss = "The Queen of Thorns";
    this.r = 0.7;
    this.heavy = 1;
    this.duel = 1;
    this.skill = [0.5, 0.72, 0.9][opt.diff];
    this.drop = 0;
    this.cd = 1.2;
    this.md = 0;
    this.rig.mat.uniforms.uTint.value.setRGB(1.5, 0.5, 0.6);
    this.rig.mat.uniforms.uRim.value.set(0.5, 0.04, 0.1);
    this.rig.setTails(
      [1, -1, 0.5, -0.5]
        .flatMap((s) => [{ b: B.chest, o: [s * 0.12, 0.1, -0.1], d: [s * 1.2, 0.6, -1], l: 1.7, w: 0.05, n: 7, c: [0.1, 0.02, 0.03], g: 4, st: 40, sh: 0.4 }])
        .concat(
          hair(
            [0.35, 0.01, 0.03],
            1.2,
            0.07,
            [
              [
                [0, 0.08, -0.1],
                [0, -0.6, -1],
              ],
              [
                [0.07, 0.05, -0.08],
                [0.4, -0.7, -0.8],
              ],
              [
                [-0.07, 0.05, -0.08],
                [-0.4, -0.7, -0.8],
              ],
            ],
            { n: 7 },
          ),
        ),
    );
    this.ab = [1, -1].map(() => this.hold("armblade"));
    for (const a of this.ab) a.scale.setScalar(1.15);
    AU.play("laugh", 1, 1.5);
    AU.play("bell", 1, 0.6);
  }
  c() {
    return V3(this.pos.x, this.pos.y + 1.65, this.pos.z);
  }
  canClash() {
    return this.sl && this.sl.t > -0.12 && this.sl.t < this.sl.d * 0.6;
  }
  unwind() {
    this.sl = null;
    this.cd = 0.5;
  }
  tick(dt) {
    this.base(dt);
    if (this.dead) {
      this.dying(dt);
      return this.corpse(dt);
    }
    const r = this.rig;
    if (DU && DU.e === this) {
      r.zero();
      POSE.air(r, -2);
      meleePose(r, DU.i % 2, clamp((DU.sw / 0.42) * 0.7, 0.05, 1), 0, 1, DU.i % 2);
      this.gnd = false;
      this.fin(dt, 1);
      return false;
    }
    const d = flatD(this),
      l = d.l,
      low = this.hp < this.mx * 0.5;
    this.face(dt, 10);
    if (this.stun <= 0 && this.pop <= 0) {
      if (this.sl) {
        const s = this.sl;
        s.t += dt;
        this.vel.x *= 1 - dt * 3;
        this.vel.z *= 1 - dt * 3;
        if (s.t > s.d * 0.2 && !s.hit && s.t < s.d * 0.62 && l < 4 && Math.abs(d.y) < 3.4) {
          s.hit = 1;
          if (P.slash && P.slash.t < P.slash.d * 0.65 && facing(this.pos) > 0.1) clash(this);
          else hurtP(20, this.pos, { push: 8, up: 4 });
        }
        if (this.sl && s.t >= s.d) {
          if (s.n < (low ? 4 : 2) && l < 10) {
            this.sl = { n: s.n + 1, t: -0.1, d: 0.34 };
            const k = Math.min(20, l * 4.5);
            this.vel.x = (d.x / l) * k;
            this.vel.z = (d.z / l) * k;
            if (d.y > 1.5) this.vel.y = Math.min(13, d.y * 4);
            AU.play("slash2", 0.8, 0.8, this.pos);
          } else {
            this.sl = null;
            this.cd = rnd(0.6, 1.1);
          }
        }
      } else if (this.wind > 0) {
        this.wind -= dt;
        this.vel.x *= 1 - dt * 7;
        this.vel.z *= 1 - dt * 7;
        if (this.wind <= 0) {
          if (this.md === 1) {
            const n = low ? 9 : 6,
              f = V3(d.x / l, 0, d.z / l);
            for (let i = 0; i < n; i++)
              later(i * 0.07, () => {
                const q = this.pos.clone().addScaledVector(f, 2 + i * 2.1);
                q.y += 1;
                q.y = floorY(q);
                ring(q, 1.4, [1, 0.1, 0.15], 0.3);
                later(0.22, () => {
                  const m = prop("spikep");
                  m.position.copy(q);
                  m.quaternion.setFromUnitVectors(Z, UP);
                  m.scale.set(4, 4, 4);
                  SC.add(m);
                  gibs.push({ m, v: V3(0, 7, 0), w: V3(), t: 3, clean: 1 });
                  AU.play("thorns", 0.35, 1, q);
                  if (Math.hypot(P.pos.x - q.x, P.pos.z - q.z) < 1.5 && P.pos.y - q.y < 2.4) hurtP(17, q, { up: 11 });
                });
              });
            this.cd = rnd(0.8, 1.5);
          } else if (this.md === 2) {
            for (let j = 0; j < (low ? 3 : 2); j++)
              later(j * 0.28, () => {
                if (this.dead) return;
                const o = this.c(),
                  n = 16;
                for (let i = 0; i < n; i++) {
                  const a = (i / n) * 6.283 + j * 0.2;
                  bolt(o, V3(Math.cos(a) * 21, (j - 1) * 3 + clamp((d.y / l) * 20, -8, 10), Math.sin(a) * 21), 11, {
                    src: this,
                    mk: "thornsp",
                    ms: 1.7,
                    r: 0.28,
                    c: [1, 0.4, 0.3],
                  });
                }
                AU.play("thorns", 0.7, 1, this.pos);
              });
            this.cd = rnd(1.2, 2);
          } else {
            for (let i = 0; i < (low ? 3 : 2); i++) spawn(pick(["maw", "thorn", "rattle"]));
            AU.play("laugh", 0.7, 1.6, this.pos);
            this.cd = 1;
          }
        }
      } else {
        this.go(dt, low ? 9.6 : 7.8);
        if (this.cd < 0) {
          this.md = (this.md + 1) % 4;
          if (this.md === 3 && EN.length > 5) this.md = 0;
          if (this.md === 0) {
            if (l > 7) {
              this.blink(2, 5, 1);
              AU.play("blink", 1, 0.8, this.pos);
            }
            this.sl = { n: 0, t: -0.32, d: 0.34 };
          } else {
            this.wind = 0.5;
            AU.play("charge", 0.4, 1.1, this.pos);
          }
        }
      }
    }
    this.phys(dt);
    if (this.dead) return false;
    r.zero();
    this.move(r, dt, 6);
    if (this.stun <= 0) {
      if (this.sl) meleePose(r, [0, 1, 2, 0, 4][this.sl.n % 5], clamp(this.sl.t / this.sl.d, 0.08, 1), 0, 1, this.sl.n % 2);
      else if (this.wind > 0) {
        r.limb(B.uaR, B.laR, [-0.9, 0.5, 0.1], [-0.5, 1, 0.1]);
        r.limb(B.uaL, B.laL, [0.9, 0.5, 0.1], [0.5, 1, 0.1]);
      } else {
        r.limb(B.uaR, B.laR, [-0.7, -0.6, 0.2], [-0.6, -0.5, 0.7]);
        r.limb(B.uaL, B.laL, [0.7, -0.6, 0.2], [0.6, -0.5, 0.7]);
      }
      if (this.swat > 0) swing(r, -1, 1, 1 - this.swat / 0.25);
    }
    this.fin(dt, this.sl && this.sl.t > 0);
    return false;
  }
  fin(dt, sw) {
    const r = this.rig;
    this.done(dt, 17);
    this.ab.forEach((m, i) => {
      const h = i ? B.haL : B.haR,
        l = i ? B.laL : B.laR;
      if (sw || DU) {
        r.hand(h, m.position, 0.85);
        m.quaternion.setFromUnitVectors(Y_, i ? r.blade2 : r.blade);
      } else {
        r.hand(l, m.position, 0.75);
        m.quaternion.setFromUnitVectors(Y_, t1.copy(r.rd[l]).applyQuaternion(r.c[l]).negate());
      }
    });
    r.sw = this.ab[0];
    r.sw2 = this.ab[1];
    r.bl = 1.1;
    r.hist = r.hist || [];
    r.hist2 = r.hist2 || [];
    trail(r, !!sw, [1, 0.1, 0.15]);
  }
}
const MORE = { maw: Maw, rattle: Rattle, hexer: Hexer, stray: Stray, thorn: Thorn, queen: Queen };
