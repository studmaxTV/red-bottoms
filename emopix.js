// emopix.js: little blocks that come off her: tears, the puddle they make, and a heart
"use strict";
const PIXS = [];
let PIXG = null;
const PIXM = {};
const pixMesh = (c, s) => { PIXG = PIXG || new T3.BoxGeometry(1, 1, 1); PIXM[c] = PIXM[c] || new T3.MeshBasicMaterial({ color: c }); const m = new T3.Mesh(PIXG, PIXM[c]); m.scale.setScalar(s); return m; };
function pixAdd(o) {
  if (PIXS.length > 260) pixDrop(PIXS.shift());
  o.t = 0;
  SC.add(o.m);
  PIXS.push(o);
  return o;
}
const pixDrop = (o) => { SC.remove(o.m); if (o.own) o.own.pud = 0; };
// 7 wide, 6 high
const PIXH = ["0110110", "1211111", "1111111", "0111110", "0011100", "0001000"];
function pixHeart() {
  const g = new T3.Group();
  PIXH.forEach((l, y) => [...l].forEach((c, x) => { if (c === "0") return; const m = pixMesh(c === "2" ? 0xffd9dc : y > 2 ? 0x9c0c1c : 0xe01830, 0.0355); m.position.set((x - 3) * 0.035, (2.5 - y) * 0.035, 0); g.add(m); }));
  return g;
}
const _px = V3(), _pn = V3();
// called for every girl that is doing one, with the beat she is on
function emoPix(r, e, b) {
  const q = r.pxs || (r.pxs = { e: null, b: 0 });
  if (q.e !== e || b < q.b) (q.e = e), (q.b = b), (q.n = 0), (q.h = 0);
  const x = b % e.len, d = b - q.b;
  q.b = b;
  if (!r.mesh.visible || d > 1) return;
  r.root.updateMatrixWorld();
  if (e.heart && !q.h && b >= e.heart && b < e.heart + 1 && r.hn) {
    q.h = 1;
    r.hand(B.haR, _px, 1.2);
    _px.y += 0.07;
    _pn.set(0, 0.24, 0.1).applyQuaternion(r.root.quaternion);
    const m = pixHeart();
    m.position.copy(r.root.localToWorld(_px));
    m.scale.setScalar(0.15);
    pixAdd({ k: "heart", m, v: _pn.clone(), yaw: r.root.rotation.y, l: 2.6 });
  }
  if (e.tears && x < e.tears) {
    // both eyes, one after the other, quicker the longer it goes on
    q.n += d * (4 + (x / e.tears) * 6);
    while (q.n >= 1) {
      q.n -= 1;
      const s = (q.s = q.s ? 0 : 1), sd = s ? -1 : 1;
      emFace(r, sd * (0.034 + 0.012 * Math.random()), 0.004, _px, _pn);
      _px.addScaledVector(_pn, 0.02);
      const loc = _px.clone().sub(r.p[B.head]).applyQuaternion(r.c[B.head].clone().conjugate()), wide = Math.random() < 0.35;
      pixAdd({ k: "tear", r, sd, loc, wide, m: pixMesh(Math.random() < 0.3 ? 0xffffff : 0x7fd4ff, 0.03 + 0.014 * Math.random()), v: V3(), l: 4, f: 0, run: wide ? 0 : 0.28, gy: r.root.position.y });
    }
  }
}
function pixPuddle(o) {
  const r = o.r, n = (r.pud = (r.pud || 0) + 1);
  // squares on a grid, the wet spot gets wider the more she cries
  const g = 0.055, R = Math.min(0.34, 0.09 + n * 0.012), a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * R, m = pixMesh(Math.random() < 0.2 ? 0xe6f8ff : 0x4fb0ee, 1);
  if (n > 90) return pixDrop({ m });
  _pn.set(0, 0, 0.24).applyQuaternion(r.root.quaternion).add(r.root.position);
  m.scale.set(g * 0.98, 0.006, g * 0.98);
  m.position.set(Math.round((_pn.x + Math.sin(a) * d) / g) * g, o.gy + 0.006 + 0.002 * Math.random(), Math.round((_pn.z + Math.cos(a) * d) / g) * g);
  pixAdd({ k: "pud", m, l: 7, own: r, s: g });
}
function pixStep(dt) {
  for (let i = PIXS.length - 1; i >= 0; i--) {
    const o = PIXS[i], m = o.m;
    o.t += dt;
    if (o.k === "tear") {
      if (o.t < o.run && o.r.root.parent) {
        // down the cheek first, in steps
        const y = Math.floor((o.t / o.run) * 5) / 5;
        _px.copy(o.loc); _px.y -= 0.075 * y; _px.z -= 0.012 * y;
        _px.applyQuaternion(o.r.c[B.head]).add(o.r.p[B.head]);
        o.r.root.localToWorld(_px);
        m.position.copy(_px);
        m.quaternion.copy(o.r.root.quaternion);
      } else {
        if (!o.f) {
          o.f = 1;
          if (o.wide) m.position.copy(o.r.root.localToWorld(_px.copy(o.loc).applyQuaternion(o.r.c[B.head]).add(o.r.p[B.head])));
          o.v.set(o.sd * (o.wide ? 0.75 + Math.random() * 0.5 : 0.12), o.wide ? 1.5 + Math.random() * 0.5 : 0, (o.wide ? 0.5 : 0.45) + Math.random() * 0.15).applyQuaternion(o.r.root.quaternion);
        }
        o.v.y -= 7.5 * dt;
        m.position.addScaledVector(o.v, dt);
        if (m.position.y < o.gy + 0.02) {
          pixPuddle(o);
          pixAdd({ k: "bit", m: pixMesh(0xdff4ff, 0.02), v: V3((Math.random() - 0.5) * 0.9, 1 + Math.random() * 0.5, (Math.random() - 0.5) * 0.9), l: 0.26 }).m.position.copy(m.position);
          o.t = 99;
        }
      }
    } else if (o.k === "bit") {
      o.v.y -= 8 * dt;
      m.position.addScaledVector(o.v, dt);
    } else if (o.k === "pud") {
      const w = clamp(o.t / 0.12, 0, 1) * clamp((o.l - o.t) / 1.2, 0, 1);
      m.scale.set(o.s * Math.max(0.01, w), 0.006, o.s * Math.max(0.01, w));
    } else if (o.k === "heart") {
      const u = o.t / o.l;
      o.v.multiplyScalar(Math.exp(-dt * 0.55));
      m.position.addScaledVector(o.v, dt);
      m.position.x += Math.cos(o.yaw) * Math.sin(o.t * 3.2) * 0.13 * dt;
      m.position.z -= Math.sin(o.yaw) * Math.sin(o.t * 3.2) * 0.13 * dt;
      // it beats while it floats
      m.scale.setScalar((0.15 + 0.65 * sst(clamp(o.t / 0.45, 0, 1))) * (1 + 0.13 * Math.max(0, Math.sin(o.t * 9.6))));
      m.rotation.y = o.yaw + 0.35 * Math.sin(o.t * 1.9);
      if (u >= 1) for (const c of [...m.children]) { const s = c.getWorldPosition(V3()), n = pixAdd({ k: "bit", m: pixMesh(0xe01830, 0.024), v: V3((Math.random() - 0.5) * 1.3, 0.3 + Math.random() * 1.1, (Math.random() - 0.5) * 1.3), l: 0.5 }); n.m.position.copy(s); }
    }
    if (o.t >= o.l) { const j = PIXS.indexOf(o); if (j >= 0) PIXS.splice(j, 1); pixDrop(o); }
  }
}
