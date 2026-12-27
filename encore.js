// encore.js: what Feedback looks and sounds like. The hits come from the same code as Crown of thorns, so it works in every mode
"use strict";
{
  const base = sigTick;
  sigTick = function (dt) {
    const s = P.sigA,
      mine = s && ME.k === "encore" && s.k === "spine",
      was = mine && s.ph,
      n = PR.length;
    base(dt);
    if (!mine || was || !s.ph) return;
    // no spikes: the shots are sound, so only the rings are seen
    for (let i = n; i < PR.length; i++) if (PR[i].m) PR[i].m.visible = false;
    const o = chest();
    for (let i = 0; i < 4; i++) later(i * 0.07, () => ring(o, 5 + i * 4.5, i % 2 ? [0.95, 0.9, 0.8] : [1, 0.08, 0.16], 0.45, i % 2));
    // whoever hears it can be seen through walls for a while
    for (const e of EN) if (!e.dead && (e.c().distanceTo(o) < 5 || (e.c().distanceTo(o) < 22 && los(o, e.c())))) RUNG.mark(e);
    AU.play("bell", 0.9, 2.1);
    AU.play("bell", 0.6, 0.5);
    FXV.gl = 1;
  };
}

// ---------------------------------------------------------------- her stand: a microphone at the top, a long blade beside it, three sharp feet
function micStand() {
  const P = [],
    N = [],
    C = [],
    I_ = [],
    add = (g, c, m) => {
      if (m) g.applyMatrix4(m);
      const o = P.length / 3,
        ix = g.index ? g.index.array : null,
        n = g.attributes.position.count;
      P.push(...g.attributes.position.array);
      N.push(...g.attributes.normal.array);
      for (let i = 0; i < n; i++) C.push(...c);
      if (ix) for (const i of ix) I_.push(o + i);
      else for (let i = 0; i < n; i++) I_.push(o + i);
      g.dispose();
    },
    at = (x, y, z, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]) => new T3.Matrix4().compose(V3(x, y, z), new T3.Quaternion().setFromEuler(new T3.Euler(rx, ry, rz)), V3(...s)),
    ST = [0.62, 0.6, 0.66, 0.85],
    DK = [0.05, 0.045, 0.055, 0.6],
    RD = [0.6, 0.02, 0.05, 0.4],
    BN = [0.82, 0.76, 0.66, 0.3];
  add(new T3.CylinderGeometry(0.014, 0.017, 1.5, 8), DK, at(0, 0.3, 0));
  add(new T3.CylinderGeometry(0.023, 0.023, 0.34, 8), RD, at(0, 0.02, 0));
  for (const y of [-0.16, 0.2, 0.62, 1.0]) add(new T3.CylinderGeometry(0.028, 0.028, 0.03, 8), ST, at(0, y, 0));
  // the microphone
  add(new T3.CylinderGeometry(0.036, 0.022, 0.17, 10), DK, at(0, 1.12, 0));
  add(new T3.TorusGeometry(0.04, 0.009, 6, 14), RD, at(0, 1.205, 0, Math.PI / 2));
  add(new T3.IcosahedronGeometry(0.058, 1), ST, at(0, 1.25, 0, 0, 0, 0, [1, 1.12, 1]));
  // the blade: a long hook that starts at the pole and leans past the microphone
  const L = [[0.03, 0.42], [0.1, 0.62], [0.15, 0.86], [0.165, 1.12], [0.13, 1.38], [0.02, 1.62]],
    wd = [0.03, 0.075, 0.09, 0.085, 0.06, 0.0],
    g = new T3.BufferGeometry(),
    v = [];
  for (let i = 0; i < L.length - 1; i++) {
    const [z0, y0] = L[i],
      [z1, y1] = L[i + 1],
      a = [[0, y0, z0], [0, y1, z1], [0, y1, z1 - wd[i + 1]], [0, y0, z0 - wd[i]]],
      t = 0.009;
    for (const s of [1, -1]) {
      const m0 = [s * t, y0, z0 - wd[i] * 0.6],
        m1 = [s * t * (i === L.length - 2 ? 0.1 : 1), y1, z1 - wd[i + 1] * 0.6];
      for (const q of [[a[0], a[1], m1, m0], [m0, m1, a[2], a[3]]]) v.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]);
    }
  }
  g.setAttribute("position", new T3.BufferAttribute(new Float32Array(v), 3));
  g.computeVertexNormals();
  add(g, [0.8, 0.78, 0.84, 0.9]);
  add(new T3.BoxGeometry(0.03, 0.05, 0.09), RD, at(0, 0.46, 0.0));
  // three feet folded into spikes
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    add(new T3.ConeGeometry(0.02, 0.36, 4), BN, at(Math.sin(a) * 0.075, -0.56, Math.cos(a) * 0.075, Math.PI - Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35));
  }
  // the lead, wound round the pole and torn off
  const pt = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40,
      a = u * 26;
    pt.push(V3(Math.sin(a) * (0.026 + (u < 0.1 ? 0.05 * (1 - u * 10) : 0)), 0.98 - u * 1.25, Math.cos(a) * 0.026));
  }
  add(new T3.TubeGeometry(new T3.CatmullRomCurve3(pt), 80, 0.0065, 4), RD);
  const o = new T3.BufferGeometry(),
    n = P.length / 3;
  o.setAttribute("position", new T3.BufferAttribute(new Float32Array(P), 3));
  o.setAttribute("normal", new T3.BufferAttribute(new Float32Array(N), 3));
  o.setAttribute("acol", new T3.BufferAttribute(new Float32Array(C), 4));
  o.setAttribute("uv", new T3.BufferAttribute(new Float32Array(n * 2).fill(0.5), 2));
  o.setIndex(I_);
  o.computeBoundingSphere();
  return o;
}
{
  const p0 = loadAll;
  loadAll = async function (f) {
    const r = await p0(f);
    A.p2.micstand = micStand();
    return r;
  };
}
