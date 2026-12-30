// maps2.js: things that move, things that hold other things up, real eyes, and twelve more maps
"use strict";
// ---------------------------------------------------------------- one clock for everybody. In a room, the player with the lowest id keeps the time
const CLK = { s: {}, v: 0, code: "" };
function clockFrom(id, t) {
  if (!Number.isFinite(t)) return;
  if (CLK.code !== NET.code) {
    CLK.code = NET.code;
    CLK.s = {};
  }
  const d = t - Date.now(), // always late by the trip, so the biggest one is the truest
    o = CLK.s[id];
  CLK.s[id] = o === undefined || Math.abs(d - o) > 4000 ? d : Math.max(o, d);
}
function mclk() {
  if (!ONL()) return G.time + 100;
  const me = NET.me || "~",
    k = Object.keys(CLK.s)
      .filter((i) => NET.G.has(i) && i < me)
      .sort()[0],
    w = k ? CLK.s[k] : 0;
  CLK.v = Math.abs(w - CLK.v) > 1500 ? w : lerp(CLK.v, w, 0.02);
  return ((Date.now() + CLK.v) / 1000) % 86400;
}
// ---------------------------------------------------------------- movers. build() draws around 0,0,0; at(t,m) says where that point is now
function mover(at, build, o = {}) {
  const K = ["q", "col", "rails", "halo", "lamps", "chains", "hang", "obj"],
    old = K.map((k) => W[k]),
    m = { p: V3(), d: V3(), o: V3(), g: new T3.Group(), at, spin: 0, dr: 0, ry: 0, rx: 0, rz: 0, col: [], rl: [], ch: [], ...o },
    per = o.per || 60;
  at(0, m);
  const p0 = m.p.clone();
  Object.assign(W, { q: {}, col: [], rails: [], halo: [], chains: [], hang: null, obj: m.g });
  W.lamps = old[4].map((l) => ({ ...l, x: l.x - p0.x, y: l.y - p0.y, z: l.z - p0.z }));
  W.inM = 1;
  build(m);
  W.inM = 0;
  bake(W.q, m.g);
  m.col = W.col;
  m.rl = W.rails;
  m.ch = W.chains;
  K.forEach((k, i) => (W[k] = old[i]));
  const s = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
  for (let i = 0; i <= 120; i++) {
    at((per * i) / 120, m);
    s[0] = Math.min(s[0], m.p.x);
    s[1] = Math.max(s[1], m.p.x);
    s[2] = Math.min(s[2], m.p.y);
    s[3] = Math.max(s[3], m.p.y);
    s[4] = Math.min(s[4], m.p.z);
    s[5] = Math.max(s[5], m.p.z);
  }
  for (const b of m.col) {
    b.mv = m;
    b.l = [b.x0, b.y0, b.z0, b.x1, b.y1, b.z1];
    b.sw = { x0: b.x0 + s[0] - 0.3, x1: b.x1 + s[1] + 0.3, z0: b.z0 + s[4] - 0.3, z1: b.z1 + s[5] + 0.3 };
    W.col.push(b);
  }
  for (const r of m.rl) {
    r.mv = m;
    r.l = r.p.map((v) => v.clone());
    r.lb = [...r.b];
    W.rails.push(r);
  }
  for (const c of m.ch) {
    c.l = [c.x, c.y, c.z];
    W.chains.push(c);
  }
  W.obj.add(m.g);
  W.mov.push(m);
  moveTo(m, mclk(), 1);
  return m;
}
function moveTo(m, t, first) {
  m.o.copy(m.p);
  const r0 = m.ry;
  m.at(t, m);
  m.d.subVectors(m.p, m.o);
  m.dr = m.ry - r0;
  if (first || m.d.lengthSq() > 4 || Math.abs(m.dr) > 0.3) {
    m.d.set(0, 0, 0);
    m.dr = 0;
  }
  m.g.position.copy(m.p);
  m.g.rotation.set(m.rx, m.ry, m.rz);
  const { x, y, z } = m.p;
  for (const b of m.col) {
    const l = b.l;
    b.x0 = l[0] + x;
    b.y0 = l[1] + y;
    b.z0 = l[2] + z;
    b.x1 = l[3] + x;
    b.y1 = l[4] + y;
    b.z1 = l[5] + z;
  }
  for (const r of m.rl) {
    // a turning thing takes its lines round with it
    if (m.turn) {
      const b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      r.p.forEach((v, i) => {
        v.copy(r.l[i]).applyEuler(m.g.rotation).add(m.p);
        b[0] = Math.min(b[0], v.x - 1.2); b[1] = Math.max(b[1], v.x + 1.2);
        b[2] = Math.min(b[2], v.z - 1.2); b[3] = Math.max(b[3], v.z + 1.2);
        b[4] = Math.min(b[4], v.y - 1.2); b[5] = Math.max(b[5], v.y + 1.3);
      });
      r.b = b;
      continue;
    }
    r.p.forEach((v, i) => v.copy(r.l[i]).add(m.p));
    const q = r.lb;
    r.b = [q[0] + x, q[1] + x, q[2] + z, q[3] + z, q[4] + y, q[5] + y];
  }
  for (const c of m.ch) {
    c.x = c.l[0] + x;
    c.y = c.l[1] + y;
    c.z = c.l[2] + z;
  }
}
// whoever stands on a moving thing goes where it goes
function ride(e, dt) {
  const b = e.on,
    m = b.mv;
  if (m) {
    e.pos.x += m.d.x;
    e.pos.z += m.d.z;
    // on its top, not one step ahead of it: that cost her the floor every other frame on the way up
    e.pos.y = Math.abs(b.y1 - e.pos.y) < 0.8 ? b.y1 : e.pos.y + m.d.y;
    if (m.dr) {
      const x = e.pos.x - m.p.x,
        z = e.pos.z - m.p.z,
        c = Math.cos(m.dr),
        s = Math.sin(m.dr);
      e.pos.x = m.p.x + x * c + z * s;
      e.pos.z = m.p.z - x * s + z * c;
    }
  }
  if (b.belt) {
    // the men keep their feet better than you, or they would walk on the spot for ever
    const k = e === P ? 1 : 0.45;
    e.pos.x += b.belt[0] * dt * k;
    e.pos.z += b.belt[1] * dt * k;
    e.blt = b.belt; // it still has you when you step off
  }
}
function movers(dt) {
  if (!W.M) return;
  const t = mclk();
  for (const m of W.mov) moveTo(m, t);
  for (const e of W.eyes) e.tick(dt);
  for (const b of W.belts || []) b.m.material.uniforms.map.value.offset.y = -((t * b.v) % 1);
  // most nights it is only the moon
  const M = W.M,
    c = M.ecl ? 80 : 270,
    u = (t + M.n.length * 17) % c,
    on = M.ecl ? 15 : 11,
    k = W.sky.material.uniforms.ec;
  k.value = clamp(k.value + (u < on ? 1 : -1) * dt * 0.45, 0, 1);
}
// ---------------------------------------------------------------- eyes: a wet ball in a socket, with lids heavy enough to be tired
let EYT = null;
function eyeSkin() {
  const c = cvs(256, 128, (x, w, h) => {
    const q = x.createRadialGradient(64, 64, 10, 64, 64, 74);
    q.addColorStop(0, "#d9c7ad");
    q.addColorStop(0.55, "#b99a83");
    q.addColorStop(1, "#6d2a26");
    x.fillStyle = "#6d2a26";
    x.fillRect(0, 0, w, h);
    x.fillStyle = q;
    x.fillRect(0, 0, 128, 128);
    // veins crawl in from the edge
    for (let i = 0; i < 46; i++) {
      const a = sr(6.28);
      let r = 70,
        b = a;
      x.strokeStyle = sp(["#8f1218", "#a51f20", "#6d0a12"]);
      x.lineWidth = sr(0.5, 1.7);
      x.beginPath();
      x.moveTo(64 + Math.cos(b) * r, 64 + Math.sin(b) * r);
      const n = 4 + sr(5);
      for (let k = 0; k < n; k++) {
        r -= sr(3, 7);
        b += sr(-0.16, 0.16);
        x.lineTo(64 + Math.cos(b) * r, 64 + Math.sin(b) * r);
      }
      x.stroke();
    }
    const g = x.createRadialGradient(64, 64, 5, 64, 64, 25);
    g.addColorStop(0, "#e07b1c");
    g.addColorStop(0.45, "#a3230f");
    g.addColorStop(0.8, "#4d0709");
    g.addColorStop(1, "#120204");
    x.fillStyle = g;
    x.beginPath();
    x.arc(64, 64, 25, 0, 7);
    x.fill();
    for (let i = 0; i < 70; i++) {
      const a = (i / 70) * 6.283 + sr(0.05);
      x.strokeStyle = sp(["rgba(255,190,90,.35)", "rgba(20,0,0,.45)", "rgba(255,90,30,.3)"]);
      x.lineWidth = 0.8;
      x.beginPath();
      x.moveTo(64 + Math.cos(a) * 8, 64 + Math.sin(a) * 8);
      x.lineTo(64 + Math.cos(a) * sr(16, 24), 64 + Math.sin(a) * sr(16, 24));
      x.stroke();
    }
    x.fillStyle = "#030001";
    x.beginPath();
    x.ellipse(64, 64, 4.6, 17, 0, 0, 7);
    x.fill();
  });
  const t = new T3.CanvasTexture(c);
  t.magFilter = T3.NearestFilter;
  return t;
}
const acol = (g, r, a, q = 1.2) => {
  const n = g.attributes.position.count,
    c = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    c[i * 4] = r[0];
    c[i * 4 + 1] = r[1];
    c[i * 4 + 2] = r[2];
    c[i * 4 + 3] = a;
  }
  g.setAttribute("acol", new T3.BufferAttribute(c, 4));
  return g;
};
function eye3(f, wall, c, y, r, tex = "stone") {
  EYT = EYT || eyeSkin();
  const g = new T3.Group(),
    ya = { n: 0, s: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[f];
  g.position.set(f === "e" || f === "w" ? wall : c, y, f === "e" || f === "w" ? c : wall);
  g.rotation.y = ya;
  g.scale.set(1.32, 1, 1);
  const M = (geo, map, tint, sh, o = {}) => {
      const m = new T3.Mesh(acol(geo, tint, sh), ps2(map, o));
      m.own = 1;
      g.add(m);
      return m;
    },
    ball = new T3.SphereGeometry(r, 28, 20);
  // look down +z: flat-map the iris on the front
  {
    const p = ball.attributes.position,
      u = ball.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i) / r,
        Y = p.getY(i) / r,
        Z = p.getZ(i) / r,
        a = Math.min(1, Math.acos(clamp(Z, -1, 1)) / 1.24),
        l = Math.hypot(X, Y) || 1;
      u.setXY(i, Z < -0.25 ? 0.9 : 0.25 + (X / l) * a * 0.245, Z < -0.25 ? 0.5 : 0.5 + (Y / l) * a * 0.49);
    }
  }
  const b = M(ball, EYT, [0.84, 0.8, 0.8], 0.5);
  b.position.z = -r * 0.34;
  b.material.uniforms.uShine.value = 1;
  const flesh = W.tex.flesh,
    rock = W.tex[tex] || W.tex.stone,
    dome = (up) => {
      const q = new T3.SphereGeometry(r * 1.07, 26, 7, 0, 6.2832, up ? 0 : 1.5708, 1.5708);
      const m = M(q, rock, [1.05, 0.74, 0.78], 0);
      m.position.z = -r * 0.34;
      return m;
    },
    U = dome(1),
    D = dome(0);
  // wet red rims that ride on the lids
  for (const [L, s] of [
    [U, 1],
    [D, -1],
  ]) {
    const t = M(new T3.TorusGeometry(r * 1.07, r * 0.055, 6, 30), flesh, [1.1, 0.5, 0.5], 0.45);
    t.rotation.x = Math.PI / 2;
    g.remove(t);
    L.add(t);
    for (let i = 0; i < 2; i++) {
      const w = M(new T3.TorusGeometry(r * (1.07 - 0.05 * i), r * 0.035, 5, 26), rock, [0.4, 0.28, 0.3], 0);
      g.remove(w);
      w.rotation.x = Math.PI / 2;
      w.position.y = s * r * (0.2 + 0.2 * i);
      w.scale.setScalar(Math.cos(0.2 + 0.2 * i));
      L.add(w);
    }
  }
  // the socket: broken blocks of the wall itself, pushed out from behind
  const n = 15;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283,
      q = new T3.BoxGeometry(r * sr(0.46, 0.6), r * sr(0.34, 0.5), r * sr(0.5, 0.8)),
      m = M(q, rock, [0.95, 0.9, 1], 0);
    m.position.set(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2, r * 0.08);
    m.rotation.set(sr(-0.12, 0.12), sr(-0.12, 0.12), a + Math.PI / 2 + sr(-0.1, 0.1));
  }
  const back = M(new T3.CircleGeometry(r * 1.2, 24), null, [0.05, 0.005, 0.01], 0);
  back.position.z = 0.05;
  W.obj.add(g);
  const e = {
    g,
    r,
    an: 0,
    hits: 0,
    fl: 0,
    // somebody shot it. It flinches, then it is wide open, red, and only looks at you. Again and again: it screams
    mad(p, d) {
      const first = this.an <= 0;
      this.an = 7;
      this.fl = 0.22;
      this.s = this.c = 0;
      this.hits = first ? 1 : this.hits + 1;
      spray(p, 12, { v: 5, l: 0.8, s: 0.12, c: [0.7, 0.01, 0.03], g: 12 });
      if (first) AU.play("growl", 1, 0.55, p);
      else AU.play("gore", 0.6, 0.8, p);
      if (this.hits % 6 === 0) {
        AU.play("scream", 1, 0.5, p);
        FXV.shake += 0.5;
        ring(p.clone(), 7, [1.6, 0.05, 0.08], 0.5);
        const n = V3(P.pos.x - g.position.x, P.pos.y + 1 - g.position.y, P.pos.z - g.position.z).normalize();
        spray(p, 40, { v: 14, l: 1.2, s: 0.2, c: [0.75, 0.01, 0.03], g: 9, d: n });
        style("It noticed you", 40);
      }
    },
    t: 5 + sr(16),
    c: 0,
    s: 0,
    yaw: 0,
    pit: 0,
    ty: 0,
    tp: 0,
    lk: 0,
    tick(dt) {
      this.an -= dt;
      this.fl -= dt;
      const m = (this.mk = lerp(this.mk || 0, this.an > 0 ? 1 : 0, 1 - Math.exp(-dt * (this.an > 0 ? 14 : 1.2))));
      b.material.uniforms.uTint.value.setRGB(1 + 0.9 * m, 1 - 0.62 * m, 1 - 0.62 * m);
      b.position.set(m * rnd(-0.03, 0.03) * r, m * rnd(-0.03, 0.03) * r, -r * (0.34 - 0.16 * m));
      if (this.an > 0) (this.t = Math.max(this.t, 3)), (this.lk = Math.min(this.lk, 0.03));
      this.t -= dt;
      if (this.t < 0 && !this.s) {
        this.s = 1;
        this.c = 0;
      }
      // down slow, rest, up slower
      if (this.s === 1 && (this.c += dt / 0.55) >= 1.25) this.s = 2;
      if (this.s === 2 && (this.c -= dt / 1.3) <= 0) {
        this.c = this.s = 0;
        this.t = 16 + Math.random() * 24;
      }
      this.lk -= dt;
      if (this.lk < 0) {
        this.lk = 0.5 + Math.random() * 2.2;
        const v = g.worldToLocal(P.pos.clone().setY(P.pos.y + 1));
        v.x *= 1.32;
        this.ty = clamp(Math.atan2(v.x, Math.max(0.5, v.z)), -0.62, 0.62);
        this.tp = clamp(-Math.atan2(v.y, Math.hypot(v.x, v.z)), -0.3, 0.42);
      }
      const k = 1 - Math.exp(-dt * (7 + 14 * m));
      this.yaw += (this.ty - this.yaw) * k;
      this.pit += (this.tp - this.pit) * k;
      b.rotation.set(this.pit, this.yaw, 0, "YXZ");
      const c = this.fl > 0 ? 1 : sst(Math.min(1, this.c));
      U.rotation.x = lerp(-0.62 - 0.3 * m + this.pit * 0.35, 0.16, c);
      D.rotation.x = lerp(0.42 + 0.24 * m + this.pit * 0.25, 0.14, c);
    },
  };
  e.tick(0);
  W.eyes.push(e);
}
// ---------------------------------------------------------------- after a map is built: hold everything up, close the gaps, find the edges
const IRON = [0.2, 0.17, 0.26];
const solid = (x, y, z, r = 0) =>
  near(x, z).some((b) => !b.edge && x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r && y > b.y0 - r && y < b.y1 + r) ||
  W.ramps.some((q) => inR(q, x, z) && y < rampY(q, x, z) + r && y > rampY(q, x, z) - 0.8);
const down = (x, y, z) => {
  const h = ray(V3(x, y, z), V3(0, -1, 0), 60),
    f = y - h.t;
  return h.t >= 59.9 ? (W.pool !== null ? W.pool - 0.3 : null) : W.pool !== null && f < W.pool ? W.pool - 0.3 : f;
};
const post = (x, y0, z, y1, r = 0.11) => {
  tubeq(
    [
      [x, y0, z],
      [x, y1, z],
    ],
    [r * 1.25, r],
    "_w",
    { tint: IRON },
    6,
  );
  cone(x, y1, z, r * 1.7, 0.34, 6, "_w", { tint: IRON });
  if (y1 - y0 > 2 && !W.M.lite) cyl(x, y0, z, r * 2.2, 0.22, 6, "_w", { tint: IRON });
  W.col.push({ x0: x - r, y0, z0: z - r, x1: x + r, y1: y1 + 0.1, z1: z + r, thin: 1, nog: 1 });
};
function gallows(x, y, z, use) {
  const T = y + 3.9;
  let best = null,
    bs = 1e9;
  for (const rd of [2.7, 3.5, 4.6, 6, 7.5])
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 + 0.2,
        bx = x + Math.cos(a) * rd,
        bz = z + Math.sin(a) * rd;
      if (bx < W.b[0] + 0.5 || bx > W.b[1] - 0.5 || bz < W.b[2] + 0.5 || bz > W.b[3] - 0.5) continue;
      if (solid(bx, T - 0.2, bz, 0.2)) {
        // a wall that high is better than any pole
        const s = rd - 3;
        if (s < bs) {
          bs = s;
          best = [bx, null, bz];
        }
        continue;
      }
      const f = down(bx, T, bz);
      if (f === null) continue;
      let s = rd + (T - f) * 0.35 + (W.pool !== null && f < W.pool ? 5 : 0);
      if (W.M.sp.some((q) => Math.hypot(q[0] - bx, q[1] - bz) < 1.6)) s += 8;
      if (W.rails.some((r) => bx > r.b[0] - 0.2 && bx < r.b[1] + 0.2 && bz > r.b[2] - 0.2 && bz < r.b[3] + 0.2 && T > r.b[4] && r.p.some((v) => Math.hypot(v.x - bx, v.z - bz) < 1.8)))
        s += 9;
      if (s < bs) {
        bs = s;
        best = [bx, f, bz];
      }
    }
  if (!best) return null;
  const [bx, f, bz] = best,
    dx = (x - bx) / Math.hypot(x - bx, z - bz),
    dz = (z - bz) / Math.hypot(x - bx, z - bz);
  if (f !== null) {
    post(bx, f, bz, T + 0.5, 0.13);
    W.col[W.col.length - 1].gal = 1;
  }
  tubeq(
    [
      [bx - dx * 0.4, T, bz - dz * 0.4],
      [x, T + 0.12, z],
      [x + dx * 0.35, T + 0.42, z + dz * 0.35],
      [x + dx * 0.1, T + 0.62, z + dz * 0.1],
    ],
    [0.12, 0.09, 0.06, 0.03],
    "_w",
    { tint: IRON },
    5,
  );
  if (f !== null)
    tubeq(
      [
        [bx, T - 1.5, bz],
        [bx + dx * 1.4, T, bz + dz * 1.4],
      ],
      0.06,
      "_w",
      { tint: IRON },
      4,
    );
  return T + 0.1;
}
const heldUp = (v, r = 0.5) => solid(v.x, v.y, v.z, r);
function finish(M) {
  const B = W.b;
  W.top = M.top || 32;
  // roofs on the far side of the border are only scenery
  W.ramps = W.ramps.filter((r) => r.a !== "c" || (r.x1 > B[0] && r.x0 < B[1] && r.z1 > B[2] && r.z0 < B[3]));
  grid();
  // hooks
  const H = W.hang;
  W.hang = null;
  const beams = new Set();
  for (const [x, y, z, top, use] of H) {
    let t = null;
    const up = ray(V3(x, y + 0.6, z), V3(0, 1, 0), 24);
    if (up.hit && up.hit.b && !up.hit.b.edge && up.hit.b.y0 !== undefined) t = y + 0.6 + up.t;
    else if (M.hang) {
      t = M.hang[2];
      if (y > t - 1) continue;
      if (!beams.has(z)) {
        beams.add(z);
        box(M.hang[0], t, z - 0.14, M.hang[1] - M.hang[0], 0.34, 0.28, M.hang[3] || "wood", { m: 1.4, cell: 5 });
        W.col[W.col.length - 1].nog = 1;
      }
    } else if (use) t = gallows(x, y, z, use);
    if (t !== null) chain(x, y, z, t, use);
  }
  grid();
  // wires: a post at any end that is only holding on to the air
  for (const r of [...W.rails]) {
    if (r.mv || r.edge || r.held || r.legs) continue;
    for (const e of [0, 1]) {
      const v = r.p[e ? r.p.length - 1 : 0],
        w = r.p[e ? r.p.length - 2 : 1],
        dx = v.x - w.x,
        dz = v.z - w.z,
        l = Math.hypot(dx, dz) || 1;
      if (heldUp(v, 0.42)) continue;
      const x = v.x + (dx / l) * 0.12,
        z = v.z + (dz / l) * 0.12,
        f = down(x, v.y + 0.05, z);
      if (f === null) continue;
      post(x, f, z, v.y + 0.35, v.y - f > 3 ? 0.13 : 0.09);
      grid();
    }
  }
  // a sliver of wall inside the border is a place to stand that nobody meant
  for (const b of [...W.col]) {
    if (b.edge || b.mv || b.y1 < 2.5) continue;
    const x0 = Math.max(b.x0, B[0]),
      x1 = Math.min(b.x1, B[1]),
      z0 = Math.max(b.z0, B[2]),
      z1 = Math.min(b.z1, B[3]);
    if (x1 <= x0 || z1 <= z0) continue;
    if (((b.x0 < B[0] || b.x1 > B[1]) && x1 - x0 < 1.7) || ((b.z0 < B[2] || b.z1 > B[3]) && z1 - z0 < 1.7)) W.col.push({ x0, x1, z0, z1, y0: b.y1, y1: 80, edge: 1 });
  }
  grid();
  edges();
}
function edges() {
  const S = [],
    B = W.b,
    free = (x, y, z) => !near(x, z).some((b) => !b.mv && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y > b.y0 && y < b.y1) && !W.ramps.some((q) => inR(q, x, z) && y < rampY(q, x, z) + 0.1 && y > q.b - 0.1);
  const run = (ax, c, a0, a1, y, out) => {
    // walk the edge and keep the stretches with a real drop beside them
    let s = null,
      la = 0;
    const n = Math.floor((a1 - a0) / 0.5),
      good = (a) => {
        const P_ = (o, h) => (ax ? [a, y + h, c + o] : [c + o, y + h, a]);
        return (
          free(...P_(out * -0.12, 0.35)) &&
          free(...P_(out * -0.12, 1.1)) &&
          free(...P_(out * 0.5, 0.3)) &&
          free(...P_(out * 0.5, -0.4)) &&
          (ax ? a > B[0] + 0.7 && a < B[1] - 0.7 && c > B[2] + 0.5 && c < B[3] - 0.5 : a > B[2] + 0.7 && a < B[3] - 0.7 && c > B[0] + 0.5 && c < B[1] - 0.5)
        );
      },
      // from a good spot towards a bad one: the last place that still counts, so a line ends exactly where its edge does
      last = (g, b) => {
        for (let k = 0; k < 5; k++) {
          const m = (g + b) / 2;
          good(m) ? (g = m) : (b = m);
        }
        return g;
      };
    for (let i = 0; i <= n + 2; i++) {
      const a = Math.min(a1 - 0.05, a0 + 0.05 + i * 0.5),
        ok = i <= n + 1 && good(a);
      if (ok && s === null) s = i ? last(a, la) : a;
      if (!ok && s !== null) {
        const e = i > n + 1 ? la : last(la, a);
        if (e - s >= 1.5) S.push({ ax, c, a: s, b: e, y });
        s = null;
      }
      la = a;
    }
  };
  for (const b of [...W.col]) {
    if (b.edge || b.mv || b.nog || b.thin || b.y1 < 0.55 || b.y1 > W.top - 2.5 || b.y1 - b.y0 < 0.18) continue;
    const w = b.x1 - b.x0,
      d = b.z1 - b.z0;
    if (Math.max(w, d) < 1.7) continue;
    if (Math.min(w, d) < 0.7) {
      if (Math.min(w, d) < 0.12) continue;
      if (w > d) run(1, (b.z0 + b.z1) / 2, b.x0, b.x1, b.y1, -0.7 * 1);
      else run(0, (b.x0 + b.x1) / 2, b.z0, b.z1, b.y1, -0.7);
      continue;
    }
    if (d > 1.7) {
      run(0, b.x0 + 0.06, b.z0, b.z1, b.y1, -1);
      run(0, b.x1 - 0.06, b.z0, b.z1, b.y1, 1);
    }
    if (w > 1.7) {
      run(1, b.z0 + 0.06, b.x0, b.x1, b.y1, -1);
      run(1, b.z1 - 0.06, b.x0, b.x1, b.y1, 1);
    }
  }
  S.sort((p, q) => p.ax - q.ax || p.y - q.y || p.c - q.c || p.a - q.a);
  const O = [];
  for (const s of S) {
    const l = O[O.length - 1];
    if (l && l.ax === s.ax && Math.abs(l.y - s.y) < 0.05 && Math.abs(l.c - s.c) < 0.12 && s.a < l.b + 0.16) l.b = Math.max(l.b, s.b);
    else O.push({ ...s });
  }
  const cars = W.col.filter((b) => b.t === "car");
  const put = (a, b) => {
    // do not double up on a rail somebody already drew there
    const m = V3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    if (W.rails.some((r) => !r.edge && r.p.length === 2 && Math.abs(r.p[0].y - a[1]) < 0.6 && railNear(r, m)[0] < 0.6)) return;
    // the edge of a car can be ridden too, but nobody draws a red frame round a car
    if (!cars.some((c) => m.x > c.x0 - 0.1 && m.x < c.x1 + 0.1 && m.z > c.z0 - 0.1 && m.z < c.z1 + 0.1 && Math.abs(m.y - c.y1) < 0.3)) tubeq([a, b], 0.05, "_w", { tint: [0.85, 0.1, 0.13] }, 3);
    rail([a, b]);
    W.rails[W.rails.length - 1].edge = 1;
  };
  for (const s of O) put(...(s.ax ? [[s.a, s.y + 0.05, s.c], [s.b, s.y + 0.05, s.c]] : [[s.c, s.y + 0.05, s.a], [s.c, s.y + 0.05, s.b]]));
  // roofs: the ridge and the gutters
  for (const r of W.ramps) {
    if (r.dm) continue; // a hill has no gutter
    if (r.a === "c") {
      // the gutter of a pointed roof goes all the way round
      const P = [];
      for (let i = 0; i <= r.n; i++) { const a = ((i % r.n) / r.n) * 6.2832 + (r.n === 4 ? 0.7854 : 0); P.push([r.cx + Math.cos(a) * r.R, r.y0 + 0.06, r.cz + Math.sin(a) * r.R]); }
      const m = V3((P[0][0] + P[1][0]) / 2, P[0][1], (P[0][2] + P[1][2]) / 2);
      if (r.R < 1.8 || r.y0 > W.top - 2 || W.rails.some((q) => Math.abs(q.p[0].y - m.y) < 0.8 && railNear(q, m)[0] < 0.7)) continue;
      tubeq(P, 0.05, "_w", { tint: [0.85, 0.1, 0.13] }, 3);
      rail(P);
      W.rails[W.rails.length - 1].edge = 1;
      continue;
    }
    if (r.b < 2.4 || Math.abs(r.y1 - r.y0) < 1 || r.nr) continue;
    const L = r.a === "x" ? r.z1 - r.z0 : r.x1 - r.x0;
    if (L < 3) continue;
    for (const [c, y] of r.a === "x" ? [[r.x0, r.y0], [r.x1, r.y1]] : [[r.z0, r.y0], [r.z1, r.y1]]) {
      const hi = y > Math.min(r.y0, r.y1) + 0.1;
      if (hi && r.a === "x" ? c === r.x0 : hi && c === r.z0) continue; // each ridge once
      const m = 0.25;
      r.a === "x" ? put([c, y + 0.1, r.z0 + m], [c, y + 0.1, r.z1 - m]) : put([r.x0 + m, y + 0.1, c], [r.x1 - m, y + 0.1, c]);
    }
  }
}
// every wire end that touches nothing. Tests call this; it should always be empty
const loose = () =>
  W.rails.flatMap((r, i) => (r.mv || r.edge || r.held || r.legs ? [] : [r.p[0], r.p[r.p.length - 1]].filter((v) => !heldUp(v, 0.55)).map((v) => [i, ...v.toArray().map((q) => +q.toFixed(1))])));
// ---------------------------------------------------------------- more ink: textures for the new maps, same pens as the old ones
function tex2(T) {
  const word = (txt, bg, fg, w = 256, h = 64, up) =>
    cvs(w, h, (x) => {
      x.fillStyle = bg;
      x.fillRect(0, 0, w, h);
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillStyle = fg;
      x.strokeStyle = fg;
      if (up) {
        const n = txt.length,
          s = (h - 16) / n;
        x.font = `900 ${Math.min(w * 0.78, s * 1.05) | 0}px Impact,sans-serif`;
        [...txt].forEach((c, i) => x.fillText(c, w / 2, 8 + s * (i + 0.54), w - 14));
      } else {
        x.font = `900 ${(h * 0.68) | 0}px Impact,sans-serif`;
        x.fillText(txt, w / 2, h * 0.54, w - 22);
      }
      x.lineWidth = 3;
      x.strokeRect(4, 4, w - 8, h - 8);
    });
  T.w1 = word("SIN DONUTS", "#1a0410", "#ff7ab0");
  T.w2 = word("LAST WASH", "#06101c", "#7ad8ff");
  T.w3 = word("SAINT TIRES", "#140a02", "#ffc93a");
  T.w4 = word("MIDNIGHT NAILS", "#120418", "#ff5ad0");
  T.w5 = word("PAWN & PRAY", "#0c1204", "#c8ff5a");
  T.w6 = word("THE SHOE HOUSE", "#1a0206", "#ff3348");
  T.w7 = word("FRESH", "#1c0206", "#ffe2c8");
  T.w8 = word("CLUB PERDITION", "#12020c", "#ff3aa0");
  T.v1 = word("MURUMA", "#1a0208", "#ff3348", 64, 256, 1);
  T.v2 = word("VEXXI", "#04101a", "#5ae0ff", 64, 256, 1);
  T.v3 = word("HUSH", "#14041a", "#d07aff", 64, 256, 1);
  T.v4 = word("NOKO 9", "#160c02", "#ffb43a", 64, 256, 1);
  T.v5 = word("ZURA", "#021410", "#5affb0", 64, 256, 1);
  T.v6 = word("OKAMO", "#1a0410", "#ff7ab0", 64, 256, 1);
  T.check = cvs(64, 64, (x, w, h) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        x.fillStyle = (i + j) % 2 ? "#1a1018" : "#d8c6c0";
        x.fillRect(i * 16, j * 16, 16, 16);
      }
    speck(x, w, h, 90, ["rgba(0,0,0,.25)", "rgba(120,20,40,.25)"], 3);
    for (let i = 0; i < 64; i += 16) {
      il(x, 0, i, 64, i, 1.5);
      il(x, i, 0, i, 64, 1.5);
    }
  });
  T.marb = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#5d2433";
    x.fillRect(0, 0, w, h);
    speck(x, w, h, 90, ["#6c2c3e", "#4e1c2a"], 6);
    x.strokeStyle = "#a86a74";
    x.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      let a = sr(64),
        b = sr(64);
      x.beginPath();
      x.moveTo(a, b);
      for (let k = 0; k < 5; k++) x.lineTo((a += sr(-14, 14)), (b += sr(-14, 14)));
      x.stroke();
    }
    il(x, 0, 0, 64, 0, 3);
    il(x, 0, 0, 0, 64, 3);
  });
  T.shelf = cvs(128, 64, (x, w, h) => {
    // rows of little heels on lit shelves
    x.fillStyle = "#1c0a12";
    x.fillRect(0, 0, w, h);
    for (let r = 0; r < 2; r++) {
      x.fillStyle = "#ffc98a";
      x.fillRect(2, r * 32 + 4, 124, 24);
      x.fillStyle = "#e88a5a";
      x.fillRect(2, r * 32 + 18, 124, 10);
      for (let i = 0; i < 6; i++) {
        const a = 6 + i * 20,
          b = r * 32 + 27;
        x.fillStyle = sp(["#12060a", "#b4101e", "#12060a", "#7a0a3a"]);
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a + 1, b - 15);
        x.quadraticCurveTo(a + 5, b - 13, a + 9, b - 5);
        x.lineTo(a + 15, b - 2);
        x.lineTo(a + 15, b);
        x.lineTo(a + 8, b);
        x.lineTo(a + 3, b - 9);
        x.lineTo(a + 2, b);
        x.fill();
      }
      il(x, 0, r * 32 + 30, 128, r * 32 + 30, 4);
    }
    il(x, 0, 0, 0, 64, 4);
  });
  T.wtile = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#a9a2a6";
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        x.fillStyle = sp(["#b5aeb0", "#a69ea2", "#bdb6b6", "#968c92"]);
        x.fillRect(i * 16 + 1, j * 16 + 1, 14, 14);
      }
    x.fillStyle = "#8a0a14";
    for (let i = 0; i < 7; i++) {
      const a = sr(64) | 0,
        b = sr(40) | 0;
      x.fillRect(a, b, 2, 4 + sr(20));
      x.beginPath();
      x.arc(a + 1, b, sr(1, 4), 0, 7);
      x.fill();
    }
    for (let i = 0; i < 64; i += 16) {
      il(x, 0, i, 64, i, 1);
      il(x, i, 0, i, 64, 1);
    }
  });
  T.belt = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#191420";
    x.fillRect(0, 0, w, h);
    x.strokeStyle = "#b01022";
    x.lineWidth = 6;
    for (const y of [16, 48]) {
      x.beginPath();
      x.moveTo(8, y + 9);
      x.lineTo(32, y - 9);
      x.lineTo(56, y + 9);
      x.stroke();
    }
    for (let i = 0; i < 64; i += 8) il(x, 0, i, 64, i, 1.5);
  });
  T.rose2 = cvs(128, 128, (x, w, h) => {
    x.fillStyle = "#0c0a14";
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      x.strokeStyle = sp(["#1c1a30", "#262440", "#141222", "#322a4a"]);
      x.lineWidth = 2.5;
      const a = sr(w),
        b = sr(h);
      x.beginPath();
      x.moveTo(a, b);
      x.quadraticCurveTo(a + sr(-10, 10), b - 6, a + sr(-12, 12), b - sr(6, 14));
      x.stroke();
    }
    for (let i = 0; i < 15; i++) {
      const a = 10 + sr(w - 20),
        b = 10 + sr(h - 20),
        R = sr(5, 9),
        c = sr() < 0.3 ? ["#ff1f3d", "#7a0614"] : ["#4a1330", "#14040e"];
      x.fillStyle = INK;
      x.beginPath();
      x.arc(a, b, R + 1.5, 0, 7);
      x.fill();
      x.fillStyle = c[1];
      x.beginPath();
      x.arc(a, b, R, 0, 7);
      x.fill();
      x.strokeStyle = c[0];
      x.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) {
        x.beginPath();
        x.arc(a, b, R * (0.3 + k * 0.28), k * 2 + sr(2), k * 2 + 4.2);
        x.stroke();
      }
    }
  });
  T.brass = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#7a4a1c";
    x.fillRect(0, 0, w, h);
    speck(x, w, h, 200, ["#8c5824", "#653a14", "#a06a2c"], 4);
    il(x, 0, 0, 64, 0, 3);
    x.fillStyle = "#d8a04a";
    x.fillRect(0, 3, 64, 2);
    for (const a of [10, 32, 54]) {
      x.fillStyle = INK;
      x.beginPath();
      x.arc(a, 32, 4, 0, 7);
      x.fill();
      x.fillStyle = "#c08a3c";
      x.beginPath();
      x.arc(a - 1, 31, 2, 0, 7);
      x.fill();
    }
  });
  T.clock_c = cvs(256, 256, (x) => {
    x.fillStyle = INK;
    x.beginPath();
    x.arc(128, 128, 126, 0, 7);
    x.fill();
    x.fillStyle = "#ffcf6a";
    x.beginPath();
    x.arc(128, 128, 114, 0, 7);
    x.fill();
    x.fillStyle = "#e8932a";
    x.beginPath();
    x.arc(128, 128, 114, 0.6, 3.4);
    x.fill();
    x.strokeStyle = INK;
    x.lineWidth = 5;
    x.beginPath();
    x.arc(128, 128, 82, 0, 7);
    x.stroke();
    for (let i = 0; i < 12; i++) {
      x.save();
      x.translate(128, 128);
      x.rotate((i * Math.PI) / 6);
      x.fillStyle = INK;
      for (let k = 0; k < 1 + (i % 3); k++) x.fillRect(-4 + (k - (i % 3) / 2) * 11, -112, 6, 28);
      x.restore();
    }
    x.fillStyle = "#7d0716";
    x.beginPath();
    x.arc(128, 128, 14, 0, 7);
    x.fill();
  });
  T.train = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#3a1220";
    x.fillRect(0, 0, w, h);
    speck(x, w, h, 90, ["#461826", "#2e0d18"], 4);
    x.fillStyle = "#c08a3c";
    x.fillRect(0, 6, 64, 3);
    x.fillRect(0, 52, 64, 3);
    il(x, 0, 0, 64, 0, 3);
    il(x, 0, 32, 64, 32, 1);
    il(x, 0, 0, 0, 64, 3);
    for (const a of [8, 24, 40, 56]) {
      x.fillStyle = INK;
      x.fillRect(a, 12, 2, 2);
      x.fillRect(a, 46, 2, 2);
    }
  });
  T.water = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#c81a5a";
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      x.strokeStyle = sp(["#ff5a9a", "#ffb0c8", "#8a0a3a"]);
      x.lineWidth = 2;
      const a = sr(64),
        b = sr(64);
      x.beginPath();
      x.moveTo(a, b);
      x.quadraticCurveTo(a + 8, b - 5, a + 16, b);
      x.stroke();
    }
  });
  T.sand = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#3c1a1c";
    x.fillRect(0, 0, w, h);
    speck(x, w, h, 420, ["#4a2224", "#301214", "#5a0a12"], 4);
    for (let i = 0; i < 4; i++) {
      x.fillStyle = "#6d0814";
      x.beginPath();
      x.ellipse(sr(64), sr(64), sr(3, 9), sr(2, 5), sr(3), 0, 7);
      x.fill();
    }
  });
  T.palm = T.moss;
}
Object.assign(SKY, {
  grave: { top: [0.03, 0.04, 0.12], hor: [0.24, 0.14, 0.34], sky: [0.34, 0.34, 0.58], gnd: [0.12, 0.1, 0.18], sun: [0.62, 0.6, 0.86], fog: [0.1, 0.07, 0.17], fd: 0.011 },
  violet: { top: [0.13, 0.04, 0.24], hor: [0.62, 0.2, 0.62], sky: [0.42, 0.36, 0.72], gnd: [0.14, 0.1, 0.24], sun: [0.7, 0.62, 0.9], fog: [0.24, 0.1, 0.34], fd: 0.01 },
  smog: { top: [0.08, 0.04, 0.2], hor: [0.78, 0.26, 0.4], sky: [0.38, 0.29, 0.54], gnd: [0.17, 0.1, 0.17], sun: [0.75, 0.5, 0.6], fog: [0.27, 0.1, 0.24], fd: 0.009 },
  drown: { top: [0.02, 0.03, 0.09], hor: [0.3, 0.06, 0.16], sky: [0.27, 0.27, 0.46], gnd: [0.16, 0.05, 0.09], sun: [0.55, 0.52, 0.74], fog: [0.12, 0.04, 0.1], fd: 0.012 },
  inside: { top: [0.05, 0.01, 0.04], hor: [0.3, 0.05, 0.12], sky: [0.42, 0.28, 0.36], gnd: [0.18, 0.09, 0.12], sun: [0.55, 0.4, 0.42], fog: [0.14, 0.03, 0.07], fd: 0.01 },
});
// ---------------------------------------------------------------- a bigger kit
const C_IRON = { tint: IRON },
  GOLD = [1.5, 0.95, 0.35];
// steps you can run up, solid underneath
const stair = (x0, x1, z0, z1, a, y0, y1, t = "stone", base = 0) => {
  W.ramps.push({ x0, x1, z0, z1, a, y0: y0 + 0.05, y1: y1 + (y1 > y0 ? 0 : 0.05), b: base - 0.1 });
  const L = a === "x" ? x1 - x0 : z1 - z0,
    n = Math.max(4, Math.round(L / 0.62));
  for (let i = 0; i < n; i++) {
    const h = lerp(y0, y1, (i + 0.5) / n),
      b = base; // solid all the way down: nothing to see through and nothing to walk under
    if (h - b < 0.05) continue;
    a === "x" ? box(x0 + (L * i) / n, b, z0, L / n, h - b, z1 - z0, t, { nc: 1, cell: 9, m: 2 }) : box(x0, b, z0 + (L * i) / n, x1 - x0, h - b, L / n, t, { nc: 1, cell: 9, m: 2 });
  }
};
// a house with a roof you can run and slide on, leaning if it feels like it
function hut(x, z, w, d, h, ax, rh, t, l = 0, y0 = 0, roof = "tile") {
  WARP = (p) => {
    const k = Math.max(0, p.y - y0);
    p.x += Math.sin(k * 0.22 + x) * l * k * 0.05;
    p.z += Math.cos(k * 0.2 + z) * l * k * 0.03;
  };
  box(x, y0, z, w, h, d, t, { m: 3, cell: 2.6 });
  if (h > 3) for (let y = 1; y + 1.6 < h; y += 2.9) windowsAt(x, z, w, d, y0 + y);
  const o = 0.45,
    X0 = x - o,
    X1 = x + w + o,
    Z0 = z - o,
    Z1 = z + d + o,
    cx = x + w / 2,
    cz = z + d / 2,
    y = y0 + h,
    T = y + rh,
    // the walls lean, so the roof you stand on leans with them
    ex = Math.sin(h * 0.22 + x) * l * h * 0.05,
    ez = Math.cos(h * 0.2 + z) * l * h * 0.03,
    rx = Math.sin((h + rh) * 0.22 + x) * l * (h + rh) * 0.05,
    rz = Math.cos((h + rh) * 0.2 + z) * l * (h + rh) * 0.03,
    gable = (P) => GAB.push(P);
  if (ax === "x") {
    q4(roof, [X0, y, Z1], [X1, y, Z1], [X1, T, cz], [X0, T, cz], w / 2.4, d / 4);
    q4(roof, [X1, y, Z0], [X0, y, Z0], [X0, T, cz], [X1, T, cz], w / 2.4, d / 4);
    q4(t, [x + w, y, z + d], [x + w, y, z], [x + w, T, cz], [x + w, T, cz], d / 3, rh / 3);
    q4(t, [x, y, z], [x, y, z + d], [x, T, cz], [x, T, cz], d / 3, rh / 3);
    W.ramps.push({ x0: X0 + ex, x1: X1 + ex, z0: Z0 + ez, z1: cz + rz, a: "z", y0: y, y1: T, b: y }, { x0: X0 + ex, x1: X1 + ex, z0: cz + rz, z1: Z1 + ez, a: "z", y0: T, y1: y, b: y });
    for (const a of [X0 + 0.06, X1 - 0.06]) gable([[a + ex, y + 0.08, Z0 + ez], [a + rx, T + 0.08, cz + rz], [a + ex, y + 0.08, Z1 + ez]]);
  } else {
    q4(roof, [X1, y, Z1], [X1, y, Z0], [cx, T, Z0], [cx, T, Z1], d / 2.4, w / 4);
    q4(roof, [X0, y, Z0], [X0, y, Z1], [cx, T, Z1], [cx, T, Z0], d / 2.4, w / 4);
    q4(t, [x, y, z + d], [x + w, y, z + d], [cx, T, z + d], [cx, T, z + d], w / 3, rh / 3);
    q4(t, [x + w, y, z], [x, y, z], [cx, T, z], [cx, T, z], w / 3, rh / 3);
    W.ramps.push({ x0: X0 + ex, x1: cx + rx, z0: Z0 + ez, z1: Z1 + ez, a: "x", y0: y, y1: T, b: y }, { x0: cx + rx, x1: X1 + ex, z0: Z0 + ez, z1: Z1 + ez, a: "x", y0: T, y1: y, b: y });
    for (const a of [Z0 + 0.06, Z1 - 0.06]) gable([[X0 + ex, y + 0.08, a + ez], [cx + rx, T + 0.08, a + rz], [X1 + ex, y + 0.08, a + ez]]);
  }
  WARP = null;
  // the sloping edges at both ends: up one side, over the top, down the other
  for (const P of GAB.splice(0)) {
    tubeq(P, 0.06, "_w", { tint: [0.85, 0.1, 0.13] }, 3);
    rail(P);
    W.rails[W.rails.length - 1].edge = 1;
  }
}
const GAB = [];
const windowsAt = (x, z, w, d, y) => {
  for (const s of "nsew") {
    const ns = s === "n" || s === "s",
      L = ns ? w : d,
      a = ns ? x : z,
      wl = s === "n" ? z + d : s === "s" ? z : s === "e" ? x + w : x,
      n = Math.max(1, Math.floor(L / 3));
    for (let i = 0; i < n; i++) {
      if (sr() < 0.16) continue;
      const t = wn();
      face(sr() < 0.4 ? (t === "win" ? "winA" : "winAL") : t, s, wl, a + (L / n) * (i + 0.5) + sr(-0.2, 0.2), y + sr(-0.2, 0.2), sr(1.1, 1.7), sr(1.4, 2));
    }
  }
};
// skin a row of cross-sections: shoes, boats, coffins, cars
const loft = (R, tex, o = {}) => {
  for (let i = 0; i < R.length - 1; i++)
    for (let j = 0; j < R[i].length - 1; j++) q4(tex, R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j], o.uw || 1, o.vh || 1, o);
};
const skyline = (r, y0 = 0, h0 = 8, h1 = 20, ts = ["brick2", "dark"]) => {
  for (let i = 0; i < 28; i++) {
    const s = i % 4,
      a = sr(-r, r),
      h = sr(h0, h1),
      w = sr(7, 11),
      q = s === 0 ? [a, r + sr(4)] : s === 1 ? [a, -r - 11 - sr(4)] : s === 2 ? [-r - 11 - sr(4), a] : [r + sr(4), a];
    box(q[0], y0, q[1], w, h, w, sp(ts), { m: 3, cell: 7, nc: 1 });
    windows(q[0], q[1], w, w, h + y0, Math.max(y0 + 2, 1), 3, s === 0 ? "s" : s === 1 ? "n" : s === 2 ? "e" : "w", 1);
    if (i % 3) cone(q[0] + w / 2, y0 + h - 0.2, q[1] + w / 2, w * 0.78, sr(5, 9), 4, "tile", { lx: sr(-2, 2), uw: 2, vh: 4 });
  }
};
const brazier = (x, y, z, s = 1) => {
  cone(x, y, z, 0.3 * s, 0.9 * s, 6, "_w", { r1: 0.12 * s, ...C_IRON });
  cone(x, y + 0.9 * s, z, 0.14 * s, 0.4 * s, 7, "_w", { r1: 0.5 * s, ...C_IRON });
  cone(x, y + 1.25 * s, z, 0.4 * s, 0.75 * s, 5, "_w", { tint: [2.2, 0.8, 0.2], em: 1.5, lx: 0.05 });
  W.col.push({ x0: x - 0.3 * s, y0: y, z0: z - 0.3 * s, x1: x + 0.3 * s, y1: y + 1.25 * s, z1: z + 0.3 * s, thin: 1 });
  W.halo.push([x, y + 1.6 * s, z, [1.6, 0.6, 0.18]]);
};
const coffinAt = (x, y, z, yaw, s = 1.15) => {
  still("coffin", x, y, z, yaw, s);
  const al = Math.abs(Math.cos(yaw)) > 0.7,
    a = al ? 0.5 : 1.2,
    c = al ? 1.2 : 0.5;
  W.col.push({ x0: x - a * s, y0: y, z0: z - c * s, x1: x + a * s, y1: y + 0.62 * s, z1: z + c * s });
};
// a car that bounces and carries whoever is standing on it
function lowrider(k, x, z, yaw, hop, f) {
  const al = Math.abs(Math.sin(yaw)) > 0.7;
  mover(
    f ||
      ((t, m) => {
        const u = (t * 0.9 + x * 0.13 + z * 0.07) % 4,
          s = u < 2.4 ? Math.abs(Math.sin(u * 3.927)) : 0;
        m.p.set(x, s * hop, z);
        m.rx = 0;
        m.k = s;
      }),
    (m) => {
      const g = new T3.Group(),
        b = prop("car_" + k);
      g.add(b);
      g.rotation.y = yaw;
      for (const s of [1, -1])
        for (const q of [-1.72, 1.72]) {
          const w = prop("wheel_" + k);
          w.position.set(s * 0.96, 0.31, q);
          if (s > 0) w.rotation.y = Math.PI;
          g.add(w);
        }
      W.obj.add(g);
      const a = al ? 2.75 : 1.02,
        c = al ? 1.02 : 2.75,
        rx = al ? 1.05 : 0.72,
        rz = al ? 0.72 : 1.05;
      W.col.push({ x0: -a, y0: 0, z0: -c, x1: a, y1: 0.98, z1: c, bn: 0.9 }, { x0: -rx, y0: 0.98, z0: -rz, x1: rx, y1: 1.45, z1: rz, bn: 0.9 });
    },
    { per: 40 },
  );
}
// a heel the size of a truck. The sole is a ramp
function bigHeel(x, z, dir, s = 1, tint = [0.16, 0.12, 0.17], sole = [1.5, 0.05, 0.09]) {
  // dir: 1 means the toe points to +z
  const L = 9 * s,
    H = 4.6 * s,
    Z = (u) => z + dir * (u - 0.5) * L,
    foot = (u) => (u < 0.62 ? H * Math.pow(Math.cos((u / 0.62) * 1.5708), 1.25) + 0.12 : 0.12),
    wd = (u) => s * (u < 0.15 ? 0.95 + u * 1.2 : u < 0.72 ? 1.13 + (u - 0.15) * 0.75 : Math.max(0.12, 1.56 * Math.sqrt(1 - ((u - 0.72) / 0.29) ** 2))),
    n = 16,
    A_ = [],
    B_ = [],
    C1 = [],
    C2 = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      y = foot(u),
      w = wd(u),
      q = Z(u),
      k = u < 0.2 ? 2.1 * s : u < 0.62 ? 0.32 * s : lerp(0.5, 0.42, (u - 0.62) / 0.38) * s;
    A_.push([[x - w, y, q], [x + w, y, q]]);
    B_.push([[x + w * 0.96, y - 0.16, q], [x - w * 0.96, y - 0.16, q]]);
    const sw = (g) => [
      [x + g * w, y - 0.14, q],
      [x + g * w * 1.02, y + k * 0.6, q],
      [x + g * w * (u < 0.2 ? 0.92 : 0.8), y + k, q],
    ];
    C1.push(sw(1));
    C2.push(sw(-1));
  }
  loft(A_, "_w", { tint: [0.62, 0.34, 0.3] });
  loft(B_, "_w", { tint: sole });
  loft(C1, "_w", { tint });
  loft(C2, "_w", { tint });
  // toe cap
  const T_ = [];
  for (let i = 0; i <= 6; i++) {
    const u = 0.76 + (0.24 * i) / 6,
      w = wd(u),
      h = 0.95 * s * Math.sqrt(Math.max(0, 1 - ((u - 0.76) / 0.25) ** 2)) + 0.14;
    T_.push([-1, -0.72, 0, 0.72, 1].map((g) => [x + g * w, 0.1 + h * Math.sqrt(1 - g * g * 0.98), Z(u)]));
  }
  loft(T_, "_w", { tint });
  // back of the shoe and the stiletto
  const w0 = wd(0);
  q4("_w", [x - w0, H - 0.1, Z(0)], [x + w0, H - 0.1, Z(0)], [x + w0 * 0.92, H + 2.2 * s, Z(0)], [x - w0 * 0.92, H + 2.2 * s, Z(0)], 1, 1, { tint });
  tubeq([[x, H, Z(0.07)], [x, H * 0.5, Z(0.045)], [x, 0.3, Z(0.05)], [x, 0, Z(0.05)]], [0.62 * s, 0.3 * s, 0.16 * s, 0.2 * s], "_w", { tint: sole }, 7);
  W.col.push({ x0: x - 0.3 * s, y0: 0, z0: Z(0.05) - 0.3 * s, x1: x + 0.3 * s, y1: H - 0.4, z1: Z(0.05) + 0.3 * s, thin: 1 });
  // the way up, in straight pieces that follow the arch
  const P_ = [0, 0.14, 0.3, 0.46, 0.62];
  for (let i = 0; i < 4; i++) {
    const a = Z(P_[i]),
      b = Z(P_[i + 1]),
      ya = foot(P_[i]) + 0.02,
      yb = foot(P_[i + 1]) + 0.02,
      w = wd(P_[i]);
    W.ramps.push(dir > 0 ? { x0: x - w, x1: x + w, z0: a, z1: b, a: "z", y0: ya, y1: yb, b: Math.min(ya, yb) - 0.4, nr: 1 } : { x0: x - w, x1: x + w, z0: b, z1: a, a: "z", y0: yb, y1: ya, b: Math.min(ya, yb) - 0.4, nr: 1 });
  }
  for (const g of [1, -1]) rail([0, 0.14, 0.3, 0.46, 0.62].map((u) => [x + g * wd(u), foot(u) + (u < 0.2 ? 2.1 : 0.32) * s * (u < 0.2 ? 0.96 : 1), Z(u)])), (W.rails[W.rails.length - 1].edge = 1);
}
// a flat gear lying on its back, turning. You can ride it
function gear(x, y, z, r, v, h = 0.7, teeth = 14) {
  mover(
    (t, m) => {
      m.p.set(x, y, z);
      m.ry = (t * v) % 6.28318;
    },
    () => {
      cyl(0, 0, 0, r, h, 20, "brass", { uw: 0.7, vh: 1 });
      const n = 20;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832,
          b = ((i + 1) / n) * 6.2832;
        for (const [r0, r1, yy, tx] of [[0, r * 0.3, h, "metal"], [r * 0.3, r, h, "brass"]]) q4(tx, [Math.cos(b) * r1, yy, Math.sin(b) * r1], [Math.cos(a) * r1, yy, Math.sin(a) * r1], [Math.cos(a) * r0, yy, Math.sin(a) * r0], [Math.cos(b) * r0, yy, Math.sin(b) * r0], 1, 1.4);
        q4("dark", [Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(b) * r, 0, Math.sin(b) * r], [0, 0, 0], [0, 0, 0]);
      }
      for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * 6.2832,
          c = Math.cos(a),
          s = Math.sin(a),
          w = (r * 3.14) / teeth / 2,
          P_ = (q, g, yy) => [c * q - s * g, yy, s * q + c * g],
          o = r + 0.62;
        q4("brass", P_(r - 0.1, w, h), P_(o, w * 0.7, h), P_(o, -w * 0.7, h), P_(r - 0.1, -w, h));
        q4("brass", P_(o, w * 0.7, 0), P_(o, -w * 0.7, 0), P_(o, -w * 0.7, h), P_(o, w * 0.7, h));
        q4("brass", P_(r, w, 0), P_(o, w * 0.7, 0), P_(o, w * 0.7, h), P_(r, w, h));
        q4("brass", P_(o, -w * 0.7, 0), P_(r, -w, 0), P_(r, -w, h), P_(o, -w * 0.7, h));
      }
      // three boxes make a good enough circle
      for (const [a, b] of [[0.94, 0.38], [0.72, 0.72], [0.38, 0.94]]) W.col.push({ x0: -r * a, y0: 0, z0: -r * b, x1: r * a, y1: h, z1: r * b, nog: 1 });
    },
    { per: 1 },
  );
}
// the same gear standing up, for walls. Nothing to stand on, so nothing to collide with
function wallGear(x, y, z, r, v, ax, teeth = 14) {
  mover(
    (t, m) => {
      m.p.set(x, y, z);
      m[ax] = (t * v) % 6.28318;
    },
    () => {
      const P_ = (a, q, d) => (ax === "rx" ? [d, Math.cos(a) * q, Math.sin(a) * q] : [Math.cos(a) * q, Math.sin(a) * q, d]);
      for (let i = 0; i < teeth * 2; i++) {
        const a = (i / teeth / 2) * 6.2832,
          b = ((i + 1) / teeth / 2) * 6.2832,
          o = i % 2 ? r : r * 1.14;
        for (const d of [0.2, -0.2]) q4("brass", P_(a, r * 0.66, d), P_(a, o, d), P_(b, o, d), P_(b, r * 0.66, d), 1, 1);
        q4("brass", P_(a, o, -0.2), P_(b, o, -0.2), P_(b, o, 0.2), P_(a, o, 0.2));
        q4("brass", P_(a, r * 0.66, -0.2), P_(b, r * 0.66, -0.2), P_(b, r * 0.66, 0.2), P_(a, r * 0.66, 0.2));
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.2832;
        tubeq([P_(a, 0, 0), P_(a, r * 0.7, 0)], r * 0.07, "brass", {}, 4);
      }
      tubeq([P_(0, 0, -0.5), P_(0, 0, 0.5)], r * 0.16, "metal", {}, 7);
    },
    { per: 1 },
  );
}
const bell = (x, y, z, s) => {
  cone(x, y, z, 1.1 * s, 0.35 * s, 10, "brass", { r1: 0.86 * s });
  cone(x, y + 0.35 * s, z, 0.86 * s, 0.9 * s, 10, "brass", { r1: 0.6 * s });
  cone(x, y + 1.25 * s, z, 0.6 * s, 0.35 * s, 10, "brass", { r1: 0.15 * s });
  cone(x, y - 0.25 * s, z, 0.2 * s, 0.5 * s, 6, "metal", { r1: 0.12 * s });
};
const awning = (x, y, z, w, d, t = Redd) => {
  // z side is the wall; slopes away by d
  const n = Math.round(w / 0.9);
  for (let i = 0; i < n; i++) {
    const a = x + (w * i) / n,
      b = x + (w * (i + 1)) / n,
      c = i % 2 ? t : [1.2, 1.05, 0.95];
    q4("_w", [a, y, z + d], [b, y, z + d], [b, y + 0.8, z], [a, y + 0.8, z], 1, 1, { tint: c });
    q4("_w", [a, y - 0.35, z + d], [b, y - 0.35, z + d], [b, y, z + d], [a, y, z + d], 1, 1, { tint: c });
  }
  W.ramps.push(d > 0 ? { x0: x, x1: x + w, z0: z, z1: z + d, a: "z", y0: y + 0.8, y1: y, b: y, nr: 1 } : { x0: x, x1: x + w, z0: z + d, z1: z, a: "z", y0: y, y1: y + 0.8, b: y, nr: 1 });
};
const palm = (x, z, h) => {
  const l = sr(-0.8, 0.8);
  tubeq([[x, 0, z], [x + l * 0.3, h * 0.5, z], [x + l, h, z]], [0.24, 0.17, 0.13], "wood", {}, 6);
  W.col.push({ x0: x - 0.2, y0: 0, z0: z - 0.2, x1: x + 0.2, y1: h * 0.6, z1: z + 0.2, thin: 1 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.28 + sr(0.3),
      c = Math.cos(a),
      s = Math.sin(a),
      P_ = (r, y, g) => [x + l + c * r - s * g, h + y, z + s * r + c * g];
    q4("_w", P_(0, 0, -0.1), P_(1.5, 0.5, -0.36), P_(1.5, 0.5, 0.36), P_(0, 0, 0.1), 1, 1, { tint: [0.1, 0.16, 0.16] });
    q4("_w", P_(1.5, 0.5, -0.36), P_(3, -1, -0.05), P_(3, -1, 0.05), P_(1.5, 0.5, 0.36), 1, 1, { tint: [0.07, 0.12, 0.13] });
  }
};
