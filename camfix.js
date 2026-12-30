// camfix.js: the camera looks at what is really drawn, not only at the boxes you bump into.
// After a map is built every still, solid triangle is filed in a 2 m grid. Big ones stop the camera like a wall.
// Thin ones (wires, bars, chains, props) only push it when it would stand inside them, so a wire passing by does not make it jump
"use strict";
{
  const C = 2, T = { p: null, big: null, n: 0, g: new Map(), k: null, q: 0 };
  window.CAMT = T;
  const key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512), fl = (v) => Math.floor(v / C);
  const build = () => {
    const P_ = [], B_ = [], v = [V3(), V3(), V3()], e = V3(), f = V3();
    T.g = new Map(); T.n = 0;
    W.obj.updateMatrixWorld(true);
    const skip = new Set(W.mov.map((m) => m.g));
    const walk = (o) => {
      if (skip.has(o) || !o.visible) return;
      const m = o.material, g = o.geometry;
      if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && m && !Array.isArray(m) && !m.transparent && m.depthWrite !== false && g && g.attributes.position) {
        const a = g.attributes.position, ix = g.index, n = ix ? ix.count : a.count;
        for (let i = 0; i + 2 < n; i += 3) {
          for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(a, ix ? ix.getX(i + j) : i + j).applyMatrix4(o.matrixWorld);
          e.subVectors(v[1], v[0]); f.subVectors(v[2], v[0]);
          const l = Math.max(e.length(), f.length(), v[1].distanceTo(v[2])), ar = e.cross(f).length();
          if (!(ar > 1e-5) || l > 120) continue;
          const id = T.n++;
          for (const q of v) P_.push(q.x, q.y, q.z);
          B_.push(ar / l > 0.35 ? 1 : 0);
          const lo = [0, 1, 2].map((k) => Math.min(v[0].getComponent(k), v[1].getComponent(k), v[2].getComponent(k))), hi = [0, 1, 2].map((k) => Math.max(v[0].getComponent(k), v[1].getComponent(k), v[2].getComponent(k)));
          // a floor of a whole map goes under one roof: only the cells its plane really passes through
          const N = e.normalize(), d = N.dot(v[0]), h = (C / 2) * (Math.abs(N.x) + Math.abs(N.y) + Math.abs(N.z)) + 0.01;
          for (let x = fl(lo[0]); x <= fl(hi[0]); x++) for (let y = fl(lo[1]); y <= fl(hi[1]); y++) for (let z = fl(lo[2]); z <= fl(hi[2]); z++) {
            if (Math.abs(N.x * (x + 0.5) * C + N.y * (y + 0.5) * C + N.z * (z + 0.5) * C - d) > h) continue;
            const k = key(x, y, z), c = T.g.get(k);
            c ? c.push(id) : T.g.set(k, [id]);
          }
        }
      }
      for (const c of o.children) walk(c);
    };
    walk(W.obj);
    T.p = new Float32Array(P_); T.big = new Uint8Array(B_); T.k = new Uint32Array(T.n); T.q = 0;
  };
  const cells = (x0, y0, z0, x1, y1, z1, fn) => {
    T.q++;
    for (let x = fl(x0); x <= fl(x1); x++) for (let y = fl(y0); y <= fl(y1); y++) for (let z = fl(z0); z <= fl(z1); z++) {
      const c = T.g.get(key(x, y, z));
      if (c) for (const i of c) if (T.k[i] !== T.q) { T.k[i] = T.q; if (fn(i)) return true; }
    }
    return false;
  };
  // the nearest big triangle on a line
  T.ray = (o, d, max) => {
    if (!T.p) return max;
    let t = max;
    const p = T.p, X = o.x + d.x * max, Y = o.y + d.y * max, Z = o.z + d.z * max;
    cells(Math.min(o.x, X), Math.min(o.y, Y), Math.min(o.z, Z), Math.max(o.x, X), Math.max(o.y, Y), Math.max(o.z, Z), (i) => {
      if (!T.big[i]) return;
      const a = i * 9, ex = p[a + 3] - p[a], ey = p[a + 4] - p[a + 1], ez = p[a + 5] - p[a + 2], fx = p[a + 6] - p[a], fy = p[a + 7] - p[a + 1], fz = p[a + 8] - p[a + 2],
        hx = d.y * fz - d.z * fy, hy = d.z * fx - d.x * fz, hz = d.x * fy - d.y * fx, D = ex * hx + ey * hy + ez * hz;
      if (Math.abs(D) < 1e-7) return;
      const sx = o.x - p[a], sy = o.y - p[a + 1], sz = o.z - p[a + 2], u = (sx * hx + sy * hy + sz * hz) / D;
      if (u < 0 || u > 1) return;
      const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, w = (d.x * qx + d.y * qy + d.z * qz) / D;
      if (w < 0 || u + w > 1) return;
      const s = (fx * qx + fy * qy + fz * qz) / D;
      if (s > 0.02 && s < t) t = s;
    });
    return t;
  };
  // does anything drawn come within r of this spot
  const A_ = V3(), B_ = V3(), C_ = V3(), N_ = V3(), tri = new T3.Triangle(A_, B_, C_);
  T.touch = (c, r) => !!T.p && cells(c.x - r, c.y - r, c.z - r, c.x + r, c.y + r, c.z + r, (i) => {
    const p = T.p, a = i * 9;
    A_.set(p[a], p[a + 1], p[a + 2]); B_.set(p[a + 3], p[a + 4], p[a + 5]); C_.set(p[a + 6], p[a + 7], p[a + 8]);
    return tri.closestPointToPoint(c, N_).distanceToSquared(c) < r * r;
  });
  // the furthest place not beyond d where the lens is free
  const S_ = V3(), R_ = 0.14;
  T.fit = (pv, f, d) => {
    for (let k = d; k > 0; k -= 0.05) if (!T.touch(S_.copy(pv).addScaledVector(f, -k), R_)) return k;
    return T.touch(pv, R_ * 0.6) ? -1 : 0;
  };
  const ray0 = ray;
  ray = function (o, d, max, cam) {
    const r = ray0(o, d, max, cam);
    if (cam && max < 9) { const t = T.ray(o, d, r.t); if (t < r.t) r.t = t; }
    return r;
  };
  const load0 = loadMap;
  loadMap = function () {
    T.p = null;
    const r = load0.apply(this, arguments);
    const t0 = performance.now();
    try { build(); } catch (e) { T.p = null; console.error(e); }
    T.ms = performance.now() - t0;
    return r;
  };
}
