// motion.js: only how she looks, not how she plays. Load it last.
// 1. jump: she drives one knee up and swings opposite arms, gathers at the top and opens her feet for the floor. Before, both arms stood straight up the whole way
// 2. gun: chest, shoulder and arm bring it up together, it settles, and a shot runs back through her. Before, only the arm snapped up
"use strict";
{
  const flip = (o) => {
      const r = {}, x = (a) => a.map((v, i) => (i % 3 ? v : -v));
      for (const k in o) r[k] = o[k];
      r.lL = x(o.lR); r.lR = x(o.lL); r.aL = x(o.aR); r.aR = x(o.aL); r.fL = o.fR; r.fR = o.fL;
      r.sy = -o.sy; r.cy = -o.cy; r.rz = -o.rz;
      return r;
    },
    up = { rx: 6, rz: 2, lL: [0.12, 0.12, 1, 0.05, -0.95, -0.22], lR: [-0.05, -1, -0.26, -0.03, -0.94, -0.36], fL: 26, fR: 62, aL: [0.42, -0.72, -0.62, 0.22, -0.55, 0.45], aR: [-0.3, -0.35, 0.88, 0.12, 0.72, 0.68], sx: 6, sy: -10, cx: 4, cy: -12, hx: -10 },
    top = { rx: 8, rz: 0, lL: [0.16, -0.12, 0.98, 0.05, -0.92, -0.42], lR: [-0.16, -0.72, 0.5, -0.05, -0.62, -0.88], fL: 34, fR: 52, aL: [0.72, -0.52, -0.1, 0.42, 0.02, 0.8], aR: [-0.7, -0.4, 0.35, -0.3, 0.3, 0.8], sx: 14, sy: 4, cx: 8, cy: 4, hx: -4 },
    open = { rx: 2, rz: 0, lL: [0.15, -0.82, 0.55, 0.05, -1, -0.08], lR: [-0.15, -0.96, 0.02, -0.05, -0.8, -0.58], fL: 20, fR: 44, aL: [0.85, -0.12, -0.1, 0.62, 0.42, 0.45], aR: [-0.86, 0.0, -0.2, -0.6, 0.45, 0.4], sx: 6, sy: 0, cx: 2, cy: 0, hx: 8 },
    far = { rx: -6, rz: 0, lL: [0.18, -0.86, 0.5, 0.08, -0.95, -0.28], lR: [-0.16, -1, -0.08, -0.08, -0.8, -0.62], fL: 24, fR: 46, aL: [0.85, 0.45, -0.2, 0.55, 0.75, 0.25], aR: [-0.88, 0.32, -0.12, -0.62, 0.7, 0.3], sx: 2, sy: 0, cx: 0, cy: 0, hx: 16 },
    A = clip([[0, up], [0.34, top], [0.56, open], [1, far]]),
    M = clip([[0, flip(up)], [0.34, flip(top)], [0.56, flip(open)], [1, flip(far)]]);
  AIRS[0] = A; AIRS[1] = M; AIRS[2] = A; AIRS[3] = M;
  // jumping on the spot had a layer of its own that threw both arms up
  ADIR.u = clip([[0, top], [1, top]]);

  for (const n of ["pistol", "gun2h", "dual", "rifle"]) {
    const f = POSE[n];
    if (!f) continue;
    POSE[n] = function (r, y, z, k, k2) {
      if (r !== RG || fpv()) return f.call(this, r, y, z, k, k2);
      const t = (G.time - (P.aup ?? -9)) / 0.26,
        e = sst(clamp(t, 0, 1)),
        s = t < 2.4 ? Math.sin(clamp((t - 0.75) / 1.6, 0, 1) * Math.PI) * 0.07 : 0, // goes a little past the line and settles
        b = 0.012 * Math.sin(G.time * 2.3), // she breathes
        q = Math.min(0.5, k + (k2 || 0) * 0.5);
      r.rot(B.spine, 1, 0, 0, 5 * e - 16 * q);
      r.rot(B.spine, 0, 1, 0, -12 * (1 - e) + 6 * e);
      r.rot(B.chest, 1, 0, 0, 7 * (1 - e) - 12 * q);
      r.rot(B.chest, 0, 1, 0, 14 * q);
      f.call(this, r, y - 0.95 * (1 - e) + s + b, z * (0.72 + 0.28 * e), k * 0.7, (k2 || 0) * 0.7);
      r.rot(B.head, 0, 0, 1, -4 * e);
    };
  }
}
