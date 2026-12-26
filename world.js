// world.js: rails, wires, and five more maps
"use strict";
function rail(P) {
  const p = P.map((q) => V3(...q)),
    L = [0];
  for (let i = 1; i < p.length; i++) L.push(L[i - 1] + p[i].distanceTo(p[i - 1]));
  const b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
  for (const v of p) {
    b[0] = Math.min(b[0], v.x - 1.2);
    b[1] = Math.max(b[1], v.x + 1.2);
    b[2] = Math.min(b[2], v.z - 1.2);
    b[3] = Math.max(b[3], v.z + 1.2);
    b[4] = Math.min(b[4], v.y - 1.2);
    b[5] = Math.max(b[5], v.y + 1.3);
  }
  W.rails.push({ p, L, len: L[L.length - 1], b });
}
const cable = (a, b, sag = 1, flags = 0, w = 0.045) => {
  const n = 10,
    P = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    P.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f) - Math.sin(f * Math.PI) * sag, lerp(a[2], b[2], f)]);
  }
  tubeq(P, w, "_w", { tint: [0.75, 0.05, 0.09] }, 4);
  rail(P);
  if (flags)
    for (let i = 1; i < n; i++) {
      const [x, y, z] = P[i],
        dx = P[i + 1][0] - x,
        dz = P[i + 1][2] - z,
        l = Math.hypot(dx, dz) || 1,
        ux = (dx / l) * 0.3,
        uz = (dz / l) * 0.3;
      q4("_w", [x - ux, y, z - uz], [x + ux, y, z + uz], [x + ux * 0.2, y - 0.7, z + uz * 0.2], [x - ux * 0.2, y - 0.7, z - uz * 0.2], 1, 1, {
        tint: i % 2 ? Redd : Ink,
      });
    }
};
const bar = (a, b, r = 0.09, t = [1.3, 1.2, 1.0]) => {
  tubeq([a, b], r, "_w", { tint: t }, 5);
  rail([a, b]);
};
// grind lines for the first maps. They run after the map is built
const RAILS = {
  block() {
    cable([-11, 10.3, 8], [11, 10.3, 8], 1.6, 1);
    cable([-11, 10.3, 22], [11, 10.3, 22], 2, 1);
    cable([11, 10.3, -8], [-22, 4.9, -9], 1.2);
    cable([26, 10.3, -14], [36, 9.6, 8], 1.4);
    cable([-26, 10.3, 18], [-36, 12, -2], 1.6);
    cable([-36, 9, -10], [-14.6, 5.2, -20], 1.4);
    cable([11, 10.3, -20], [-6, 5.2, -34], 1.6);
    cable([18.5, 10.3, 5], [18.5, 10.3, -5.5], 0.8);
    rail([
      [-36, 1.5, -26.4],
      [-14, 1.5, -26.4],
    ]);
    rail([
      [-36.2, 1.5, -26.2],
      [-36.2, 1.5, -5],
    ]);
    rail([
      [4, 1.5, 2.6],
      [10.5, 1.5, 2.6],
    ]);
    rail([
      [-4, 1.5, 2.6],
      [-10.5, 1.5, 2.6],
    ]);
  },
  roofs() {
    cable([-17, 9.7, -29], [14, 8.7, -26], 1.8, 1);
    cable([-15, 8.7, -12], [-5.3, 5.8, -6], 0.8);
    cable([15, 11.1, -6], [5.5, 5.8, -5], 1);
    cable([16, 11, 8], [3.2, 14, 20], 1.4, 1);
    cable([-17, 8.9, 6], [-3.2, 13, 21], 1.5);
    cable([-10, 12.5, 27], [-3.2, 16, 22], 1);
    cable([24, 10, -3], [20, 11, 3.4], 0.5);
    cable([-20, 9.8, -16], [-22, 9.6, 3], 0.4);
    cable([20, 11, 14], [18, 9.8, 21], 0.6);
    for (const x of [-3.7, 3.7]) bar([x, 4.5, 5.6], [x, 0.95, 12.4]);
  },
  church() {
    for (const s of [1, -1]) cable([s * 13, 7.4, -7.5], [s * 13, 7.4, 38], 0.9);
    cable([-14, 12, 2], [14, 12, 14], 2, 1);
    cable([14, 12, 2], [-14, 12, 14], 2.6, 1);
    cable([-4, 12.9, -9], [-14, 12.4, 25], 2.2);
    cable([4, 12.9, -9], [14, 12.4, 25], 2.2);
    cable([-20, 7.4, -10.4], [-17, 3.6, -28], 0.8);
    cable([20, 7.4, -10.4], [17, 3.6, -28], 0.8);
  },
  vein() {
    cable([-9, 4, -9], [-18, 5.4, -18], 0.8);
    cable([9, 4, -9], [18, 5, -18], 0.8);
    cable([-9, 4, 9], [-18, 5, 18], 0.8);
    cable([9, 4, 9], [18, 5.6, 18], 0.8);
    cable([-20, 5.6, -16], [-24, 4.4, -6], 0.6);
    cable([20, 5, -16], [24, 4.4, -6], 0.6);
    cable([-20, 5, 16], [-24, 4.4, 6], 0.6);
    cable([20, 5.8, 16], [24, 4.4, 6], 0.6);
    cable([-10, 7.2, -8], [10, 7.2, 8], 2);
    cable([0, 3.6, -19], [16, 5, -20], 0.6);
    cable([0, 3.6, 19], [-16, 5, 20], 0.6);
  },
};
const floorT = (tex, x0, x1, z0, z1, s = 8, m = 4, y = 0, o = {}) => {
  for (let i = x0; i < x1; i += s)
    for (let j = z0; j < z1; j += s) {
      const w = Math.min(s, x1 - i),
        d = Math.min(s, z1 - j);
      quad(tex, [i, y, j + d], [w, 0, 0], [0, 0, -d], [0, 1, 0], w / m, d / m, { cell: 2.2, ...o });
    }
};
// the edge of something round: the line follows its real shape, and you can go round it a few times
const rimRail = (x, y, z, r, n) => {
  const P = [], N = n * 3;
  for (let i = 0; i <= N; i++) {
    const a = (i / n) * 6.28318;
    P.push([x + Math.cos(a) * r, y + 0.05, z + Math.sin(a) * r]);
  }
  tubeq(P.slice(0, n + 1), 0.05, "_w", { tint: [0.85, 0.1, 0.13] }, 3);
  rail(P);
  W.rails[W.rails.length - 1].edge = 1;
};
const slab = () => W.col.push({ x0: -90, y0: -2, z0: -90, x1: 90, y1: 0, z1: 90 });
const glow = (x, y, z, r, c) => W.lamps.push({ x, y, z, r, c });
const pillar = (x, z, r, h, t = "stone", y = 0) => {
  cyl(x, y, z, r, h, 8, t, { uw: 0.5, vh: h / 2 });
  cyl(x, y, z, r * 1.35, 0.5, 8, t);
  cyl(x, y + h - 0.5, z, r * 1.35, 0.5, 8, t);
  W.col.push({ x0: x - r * 0.9, y0: y, z0: z - r * 0.9, x1: x + r * 0.9, y1: y + h, z1: z + r * 0.9, rd: 1 });
};
const candles = (x, y, z, s = 1) => {
  still("candel", x, y, z, sr(6), s);
  W.halo.push([x, y + 1.5 * s, z, [1.3, 0.8, 0.3]]);
};
const lantern = (x, y, z, s = 1) => {
  still("lantern", x, y, z, sr(6), s);
  W.halo.push([x, y, z, [1.5, 0.35, 0.12]]);
};
Object.assign(MAPS, {
  keep: {
    n: "Eclipse Keep",
    sky: "blood",
    ecl: 1,
    spawn: [0, -24, 0],
    moon: [0.12, 0.52, 1],
    build() {
      slab();
      for (const [x, z] of [
        [-14, -20],
        [14, -20],
        [-20, 4],
        [20, 4],
        [-10, 22],
        [10, 22],
      ])
        glow(x, 4.4, z, 14, [1.4, 0.62, 0.2]);
      glow(0, 9, 2, 16, [1.3, 0.08, 0.12]);
      glow(0, 3, -33, 12, [1.3, 0.4, 0.2]);
      floorT("cob", -40, 40, -40, 40);
      floorT("rug", -2, 2, -28, -8, 4, 2, 0.02);
      // curtain wall with a walk on top
      for (const s of [1, -1]) {
        box(s > 0 ? 30 : -34, 0, -34, 4, 7, 68, "dark", { m: 3, top: "stone" });
        for (let z = -33; z < 34; z += 3.4) box(s > 0 ? 33.2 : -34, 7, z, 0.8, 1.2, 1.7, "dark", { cell: 9 });
        box(-34, 0, s > 0 ? 30 : -34, 68, 7, 4, "dark", { m: 3, top: "stone" });
        for (let x = -29; x < 30; x += 3.4) box(x, 7, s > 0 ? 33.2 : -34, 1.7, 1.2, 0.8, "dark", { cell: 9 });
        for (let i = -2; i < 3; i++) {
          face("winAL", s > 0 ? "w" : "e", s > 0 ? 30 : -30, i * 11 + 3, 2.4, 1.5, 2.8);
          face("winAL", s > 0 ? "s" : "n", s > 0 ? 30 : -30, i * 11 + 3, 2.4, 1.5, 2.8);
        }
      }
      for (const x of [-32, 32])
        for (const z of [-32, 32]) {
          cyl(x, 0, z, 5, 15, 10, "dark", { uw: 0.6, vh: 5 });
          W.col.push({ x0: x - 4.6, y0: 0, z0: z - 4.6, x1: x + 4.6, y1: 15, z1: z + 4.6 });
          cone(x, 14.8, z, 6.4, 11, 8, "tile", { lx: sr(-2, 2), uw: 0.8, vh: 5 });
          face("rose", z > 0 ? "s" : "n", z > 0 ? z - 4.8 : z + 4.8, x * 0.93, 8, 3.4, 3.4, { str: 1 });
        }
      // the keep: three floors you can go round, over and through
      for (const x of [-8, 5.5]) for (const z of [-6, 7.5]) box(x, 0, z, 2.5, 5.2, 2.5, "stone", { m: 3 });
      box(-8, 5.2, -6, 16, 0.7, 16, "stone", { m: 3 });
      for (const [x, z] of [
        [-8, -6],
        [6.4, -6],
        [-8, 8.4],
        [6.4, 8.4],
      ])
        box(x, 5.9, z, 1.6, 1.3, 1.6, "stone", { m: 2 });
      box(-4, 5.9, -2, 8, 5.6, 8, "dark", { m: 3, top: "stone" });
      for (const f of ["n", "s", "e", "w"])
        face("glass", f, f === "n" ? 6 : f === "s" ? -2 : 4 * (f === "e" ? 1 : -1), f === "n" || f === "s" ? 0 : 2, 6.3, 2.2, 4.6, { em: 1.25 });
      for (const [x, z] of [
        [-4, -2],
        [2.8, -2],
        [-4, 4.8],
        [2.8, 4.8],
      ]) {
        box(x, 11.5, z, 1.2, 1.6, 1.2, "dark", { cell: 9 });
        cone(x + 0.6, 13, z + 0.6, 1, 4, 4, "tile");
      }
      // stairs to the walls and bridges to the keep
      const st = (x0, x1, z0, z1, a, y0, y1) => {
        W.ramps.push({ x0, x1, z0, z1, a, y0, y1, b: Math.min(y0, y1) - 0.1 });
        const n = 12,
          L = a === "x" ? x1 - x0 : z1 - z0;
        for (let i = 0; i < n; i++) {
          const h = lerp(y0, y1, (i + 0.5) / n),
            b = Math.max(0, h - 1.2);
          a === "x"
            ? box(x0 + (L * i) / n, b, z0, L / n, h - b, z1 - z0, "stone", { nc: 1, cell: 9, m: 2 })
            : box(x0, b, z0 + (L * i) / n, x1 - x0, h - b, L / n, "stone", { nc: 1, cell: 9, m: 2 });
        }
      };
      st(-30, -26, -24, -8, "z", 0.05, 7);
      st(26, 30, 8, 24, "z", 7, 0.05);
      st(-8, -1, -12.5, -9, "x", 0.05, 3);
      box(-1, 2.7, -12.5, 3.5, 0.3, 3.5, "stone", { m: 2 });
      st(2.5, 8, -12.5, -9, "x", 3, 5.9);
      box(5.5, 5.6, -9, 2.5, 0.3, 3, "stone", { m: 2 });
      box(-30, 5.6, 1, 22, 0.35, 2.4, "plank", { m: 2 });
      box(8, 5.6, 1, 22, 0.35, 2.4, "plank", { m: 2 });
      box(-1.2, 5.6, 10, 2.4, 0.35, 20, "plank", { m: 2 });
      for (const s of [1, -1]) {
        bar([s * 8, 7, 0.9], [s * 30, 8, 0.9], 0.06);
        bar([s * 8, 7, 3.5], [s * 30, 8, 3.5], 0.06);
        cable([s * 4, 12.4, 2], [s * 28, 9.4, -28], 2, 1);
        cable([s * 4, 12.4, 2], [s * 28, 9.4, 28], 2, 1);
      }
      cable([-1.3, 7, 10], [-1.3, 7.6, 30], 0.1);
      cable([1.3, 7, 10], [1.3, 7.6, 30], 0.1);
      cable([-20, 8.6, -30.5], [20, 8.6, -30.5], 1.2, 1);
      face("gate", "n", -30, 0, 0, 7, 6.5, { off: 0.06 });
      for (const x of [-4.4, 4.4]) candles(x, 0, -26, 1.4);
      for (const [x, z] of [
        [-14, -20],
        [14, -20],
        [-20, 4],
        [20, 4],
        [-10, 22],
        [10, 22],
      ])
        lamp(x + (x > 0 ? 1.2 : -1.2), z, x > 0 ? -1 : 1);
      for (const [x, z, w, d, h] of [
        [-16, -12, 3, 1.4, 1.2],
        [15, -13, 1.4, 3.4, 1.3],
        [-18, 14, 3.4, 1.4, 1.2],
        [17, 16, 1.4, 3, 1.2],
        [-12, -24, 1.4, 2.6, 1.1],
        [11, -25, 2.8, 1.3, 1.1],
      ])
        box(x, 0, z, w, h, d, "stone", { m: 2 });
      for (const [x, z, l] of [
        [-22, -14, 0.1],
        [-24, 16, -0.1],
        [23, -12, 0.1],
        [13, 24, -0.12],
      ])
        cross(x, z, 3.6, l);
      for (const [x, z] of [
        [-22, 24],
        [23, -23],
        [22, 20],
      ])
        tree(x, z, 9, (x * 31 + z * 77 + 9999) | 0 || 5);
      for (const [x, y, z] of [
        [-13, 9, -10],
        [13, 9, -10],
        [0, 14, -10],
        [-15, 10, 14],
        [15, 10, 14],
      ])
        chain(x, y, z, 26);
      bound(-33.6, 33.6, -33.6, 33.6);
    },
    sp: [
      [0, -26],
      [-24, -26],
      [24, -26],
      [-24, 20],
      [24, -4],
      [0, 26],
      [-14, 8],
      [14, 8],
      [-12, -16],
      [12, -16],
      [0, 0],
    ],
  },
  chapel: {
    n: "Red Chapel",
    sky: "blood",
    duel: 1,
    top: 13.6,
    hang: [-13, 13, 12.3],
    spawn: [0, -15, 0],
    moon: [0, 0.32, 1],
    build() {
      slab();
      for (const s of [1, -1]) for (let i = 0; i < 4; i++) glow(s * 11.5, 5, -13 + i * 9, 11, [1.35, 0.1, 0.12]);
      glow(0, 5, 19, 14, [1.4, 0.8, 0.35]);
      glow(0, 8, 0, 14, [1.1, 0.7, 0.35]);
      glow(0, 3, -17, 9, [1.3, 0.8, 0.35]);
      floorT("stone", -14, 14, -20, 22, 4, 2.4);
      floorT("rug", -2.5, 2.5, -19, 14, 2.5, 2.5, 0.02);
      for (const s of [1, -1]) {
        box(s > 0 ? 13 : -15, 0, -20, 2, 13, 42, "stone", { m: 3 });
        for (let i = 0; i < 4; i++) {
          const z = -14.5 + i * 9;
          face("glass", s > 0 ? "w" : "e", s * 13, z, 1.4, 4, 8.6, { em: 1.3 });
          q4("_w", [s * 12.6, 0.035, z - 1.8], [s * 12.6, 0.035, z + 1.8], [s * 5, 0.035, z + 2.6], [s * 5, 0.035, z - 2.6], 1, 1, {
            tint: [0.8, 0.02, 0.06],
            em: 0.55,
          });
        }
        for (let i = 0; i < 4; i++) pillar(s * 8.4, -10 + i * 8.6, 0.62, 12.4);
        const g = s > 0 ? 9.6 : -13;
        box(g, 5, -14, 3.4, 0.35, 30, "plank", { m: 2 });
        bar([s * 9.6, 6.35, -13.5], [s * 9.6, 6.35, 15.5], 0.07, [1.3, 0.9, 0.3]);
        for (let z = -13; z < 16; z += 1.8) box(s * 9.6 - 0.05, 5.35, z, 0.1, 1, 0.1, "_w", { tint: Ink, cell: 9, nc: 1 });
        // steps up to the gallery
        W.ramps.push({ x0: s > 0 ? 9.6 : -13, x1: s > 0 ? 13 : -9.6, z0: -20, z1: -13.9, a: "z", y0: 0.05, y1: 5.35, b: -0.1 });
        for (let i = 0; i < 9; i++) {
          const h = 0.6 * (i + 0.5);
          box(s > 0 ? 9.6 : -13, Math.max(0, h - 1.4), -20 + i * 0.68, 3.4, Math.min(h, 1.4), 0.68, "stone", { nc: 1, cell: 9, m: 2 });
        }
      }
      box(-15, 0, -22, 30, 13, 2, "stone", { m: 3 });
      face("gate", "n", -20, 0, 0, 5, 6.2, { off: 0.05 });
      box(-15, 0, 20, 30, 13, 2, "stone", { m: 3 });
      face("rose", "s", 20, 0, 4.6, 7.6, 7.6, { str: 1, off: 0.05, em: 1.3 });
      for (const x of [-9.2, 9.2]) face("glass", "s", 20, x, 1.4, 3.4, 8.6, { em: 1.3 });
      box(-6, 0, 14.5, 12, 0.5, 5.5, "stone", { m: 2 });
      box(-2.4, 0.5, 17, 4.8, 1.1, 1.6, "bone", { m: 2, top: "rug" });
      for (const x of [-4.6, 4.6]) candles(x, 0.5, 17.6, 1.2);
      for (const s of [1, -1]) for (const z of [-16, 1, 9]) candles(s * 6.6, 0, z, 1);
      for (let i = 0; i < 3; i++)
        for (const s of [1, -1]) {
          const z = -8 + i * 6;
          box(s > 0 ? 3.6 : -6.4, 0, z, 2.8, 0.55, 0.8, "plank", { m: 1.4 });
          box(s > 0 ? 3.6 : -6.4, 0.55, z - 0.1, 2.8, 0.75, 0.16, "plank", { m: 1.4 });
        }
      for (const z of [-8, 1, 10]) {
        tubeq(
          [
            [-13, 12.6, z],
            [-6, 15.6, z],
            [0, 16.8, z],
            [6, 15.6, z],
            [13, 12.6, z],
          ],
          [0.4, 0.32, 0.3, 0.32, 0.4],
          "bone",
          {},
          5,
        );
      }
      cable([-13, 10, -15], [13, 10, -2], 1.6, 1);
      cable([13, 10, 4], [-13, 10, 16], 1.6, 1);
      for (const [x, y, z] of [
        [0, 7.4, -10],
        [0, 8.4, 2],
        [0, 7.4, 12],
      ])
        chain(x, y, z, 16);
      bound(-13.2, 13.2, -20.2, 20.2);
    },
    sp: [
      [0, 16],
      [-6, 8],
      [6, 8],
      [-11, 2],
      [11, 2],
      [0, 2],
      [0, -16],
    ],
  },
  freeway: {
    n: "Freeway 71",
    sky: "dusk",
    spawn: [-3, -44, 0],
    moon: [-0.35, 0.2, 1],
    build() {
      slab();
      for (let i = 0; i < 8; i++) {
        glow(i % 2 ? -12 : 12, 6, -44 + i * 13, 17, [1.35, 0.72, 0.24]);
      }
      for (const z of [-30, -2, 26]) glow(0, 1.6, z, 10, [1.2, 0.1, 0.1]);
      floorT("road", -16, 16, -52, 52, 8, 6);
      floorT("moss", -30, -16, -52, 52, 7, 3);
      floorT("moss", 16, 30, -52, 52, 7, 3);
      for (const x of [-11.2, -6.4, 6.4, 11.2])
        for (let z = -50; z < 50; z += 6)
          quad("_w", [x - 0.09, 0.025, z + 2.6], [0.18, 0, 0], [0, 0, -2.6], [0, 1, 0], 1, 1, { tint: [1.5, 1.4, 1.3], cell: 9 });
      for (const x of [-15.4, -1.6, 1.4, 15.2]) quad("_w", [x, 0.025, 52], [0.2, 0, 0], [0, 0, -104], [0, 1, 0], 1, 1, { tint: [1.4, 0.95, 0.2], cell: 6 });
      // guard rails, all of them grindable
      const gr = (x, a, b) => {
        box(x - 0.07, 0.45, a, 0.14, 0.42, b - a, "metal", { m: 1.2, cell: 5 });
        for (let z = a + 0.4; z < b; z += 3) box(x - 0.08, 0, z, 0.16, 0.6, 0.16, "metal", { nc: 1, cell: 9 });
        rail([
          [x, 0.88, a + 0.2],
          [x, 0.88, b - 0.2],
        ]);
      };
      for (const x of [-16, 16]) {
        gr(x, -52, -12);
        gr(x, 8, 52);
      }
      box(-0.5, 0, -52, 1, 1.1, 40, "conc", { m: 2 });
      box(-0.5, 0, -6, 1, 1.1, 58, "conc", { m: 2 });
      rail([
        [0, 1.12, -51],
        [0, 1.12, -12.4],
      ]);
      rail([
        [0, 1.12, -1.2],
        [0, 1.12, 51],
      ]);
      // overpass across the whole thing
      for (const s of [1, -1])
        for (const z of [-10, 4]) {
          box(s > 0 ? 17 : -19.4, 0, z, 2.4, 6, 2.4, "conc", { m: 3 });
        }
      box(-1.4, 0, -4.2, 2.8, 6, 2.6, "conc", { m: 3 });
      box(-30, 6, -11, 60, 1, 18, "conc", { m: 3, top: "road", mt: 6 });
      for (const z of [-11, 6.7]) {
        box(-30, 7, z, 60, 0.9, 0.3, "conc", { m: 2 });
        rail([
          [-29, 7.92, z + 0.15],
          [29, 7.92, z + 0.15],
        ]);
      }
      for (const s of [1, -1]) {
        W.ramps.push({
          x0: s > 0 ? 20 : -30,
          x1: s > 0 ? 30 : -20,
          z0: s > 0 ? 7 : -35,
          z1: s > 0 ? 31 : -11,
          a: "z",
          y0: s > 0 ? 7 : 0.05,
          y1: s > 0 ? 0.05 : 7,
          b: -0.1,
        });
        const x0 = s > 0 ? 20 : -30,
          z0 = s > 0 ? 7 : -35;
        q4("road", [x0, s > 0 ? 7 : 0, z0], [x0, s > 0 ? 0 : 7, z0 + 24], [x0 + 10, s > 0 ? 0 : 7, z0 + 24], [x0 + 10, s > 0 ? 7 : 0, z0], 4, 2);
        for (const x of [x0, x0 + 10]) q4("conc", [x, 0, z0], [x, 0, z0 + 24], [x, s > 0 ? 0.01 : 7, z0 + 24], [x, s > 0 ? 7 : 0.01, z0], 8, 2);
      }
      // traffic that never moved again
      carAt("blue", -9, -34, 0, 0.5);
      carAt("purple", -3.6, -22, Math.PI + 0.0);
      carAt("green", 9, -26, Math.PI);
      carAt("blue", 4, -40, 0);
      carAt("green", -13.4, 16, 0);
      carAt("purple", -8.6, 30, Math.PI, 0.5);
      carAt("blue", 9, 18, 0);
      carAt("green", 3.8, 34, Math.PI, 0.5);
      carAt("purple", 13.4, 42, 0);
      carAt("blue", -4, 44, Math.PI);
      carAt("green", -12, -46, 0);
      const truck = (x, z, t) => {
        box(x - 1.35, 0.9, z - 5, 2.7, 3.1, 10, t, { m: 3, top: "metal" });
        box(x - 1.2, 0.35, z - 6.9, 2.4, 2.4, 1.8, "metal", { m: 2 });
        box(x - 1.2, 0.0, z - 4.6, 2.4, 0.9, 1.2, "dark", { cell: 9 });
        box(x - 1.2, 0, z + 3, 2.4, 0.9, 1.2, "dark", { cell: 9 });
        face("winB", "s", z - 6.9, x, 1.3, 2, 1.1, { str: 1 });
      };
      truck(9.2, -2 + 6, "brickB");
      truck(-9.2, -14, "brick2");
      truck(12.6, 28, "redw");
      // signs overhead: walk on them, hang off them
      for (const [z, a, b] of [
        [-28, "s1", "s4"],
        [30, "s2", "s3"],
      ]) {
        for (const x of [-17.4, 17.4]) box(x - 0.2, 0, z - 0.2, 0.4, 8.4, 0.4, "metal", { m: 1 });
        box(-17.4, 8.2, z - 0.25, 34.8, 0.3, 0.5, "metal", { m: 1 });
        rail([
          [-17, 8.52, z],
          [17, 8.52, z],
        ]);
        face(a, "s", z - 0.3, -7, 5.7, 8, 2.4, { em: 1.3 });
        face(b, "s", z - 0.3, 7, 5.7, 8, 2.4, { em: 1.3 });
        face(b, "n", z + 0.3, -7, 5.7, 8, 2.4, { em: 1.3 });
        face(a, "n", z + 0.3, 7, 5.7, 8, 2.4, { em: 1.3 });
      }
      for (let i = 0; i < 8; i++) lamp(i % 2 ? -16.8 : 16.8, -44 + i * 13, i % 2 ? 1 : -1, [1.3, 0.78, 0.22], 6);
      for (const s of [1, -1])
        for (let i = 0; i < 9; i++) box(s > 0 ? 30 : -38, 0, -54 + i * 12, 8, sr(9, 22), 11, sp(["brick2", "dark", "brick"]), { m: 3, cell: 6, nc: 1 });
      for (const s of [1, -1]) for (let i = 0; i < 9; i++) windows(s > 0 ? 30 : -38, -54 + i * 12, 8, 11, 9, 1.5, 3, s > 0 ? "w" : "e");
      box(-40, 0, 52, 80, 14, 3, "dark", { m: 3, cell: 6 });
      box(-40, 0, -55, 80, 14, 3, "dark", { m: 3, cell: 6 });
      eye3("s", 52, -9, 7, 2.2, "dark");
      face("graf", "s", 52, 8, 3, 11, 4.4);
      eye3("n", -52, 9, 7, 2.2, "dark");
      cable([-17, 8.4, -28], [-14, 8, -11], 0.7);
      cable([17, 8.4, -28], [14, 8, -11], 0.7);
      cable([-17, 8.4, 30], [-14, 8, 7], 1);
      cable([17, 8.4, 30], [14, 8, 7], 1);
      for (const [x, y, z] of [
        [0, 8, -20],
        [0, 8, 18],
        [-10, 9, 38],
        [10, 9, -38],
      ])
        chain(x, y, z, 22);
      bound(-29.6, 29.6, -51.8, 51.8);
    },
    sp: [
      [-5, -46],
      [6, -34],
      [-6, -26],
      [5, -14],
      [-5, 12],
      [5, 22],
      [-5, 36],
      [6, 46],
      [-22, -40],
      [22, 40],
      [-22, 20],
      [22, -20],
      [4, -2],
    ],
  },
  shrine: {
    n: "Lantern Shrine",
    sky: "night",
    duel: 1,
    spawn: [0, -13, 0],
    moon: [0.0, 0.3, 1],
    build() {
      W.pool = -3.4;
      for (const s of [1, -1]) for (let i = 0; i < 4; i++) glow(s * 10.5, 3.8, -12 + i * 8, 10, [1.5, 0.38, 0.14]);
      glow(0, 5, 17, 14, [1.4, 0.7, 0.25]);
      for (let i = 0; i < 6; i++) glow(Math.cos(i) * 22, -2, Math.sin(i) * 22, 12, [0.9, 0.05, 0.1]);
      floorT("pool", -40, 40, -40, 40, 20, 4, -3.5, { cell: 5, em: 0.6 });
      box(-11, -5, -16, 22, 5, 32, "redw", { m: 3, top: "plank", mt: 3 });
      box(-9, -5, 16, 18, 5.8, 9, "redw", { m: 3, top: "plank", mt: 3 });
      box(-3, -5, -26, 6, 5, 10, "redw", { m: 3, top: "plank", mt: 2 });
      // the hall at the back
      for (const x of [-7.4, -2.6, 2.6, 7.4]) pillar(x, 18, 0.34, 5.4, "redw", 0.8);
      box(-8.6, 0.8, 23.4, 17.2, 5.4, 0.5, "redw", { m: 3 });
      for (let i = 0; i < 4; i++) face("shoji", "s", 23.4, -6 + i * 4, 1.2, 3.4, 4.2, { em: 1.1, str: 1 });
      const roof = (y, w, z0, z1, h) => {
        const cz = (z0 + z1) / 2;
        q4("tile", [w, y, z0], [-w, y, z0], [-w * 0.8, y + h, cz], [w * 0.8, y + h, cz], 8, 3);
        q4("tile", [-w, y, z1], [w, y, z1], [w * 0.8, y + h, cz], [-w * 0.8, y + h, cz], 8, 3);
        q4("tile", [w, y, z1], [w, y, z0], [w * 0.8, y + h, cz], [w * 0.8, y + h, cz], 4, 3);
        q4("tile", [-w, y, z0], [-w, y, z1], [-w * 0.8, y + h, cz], [-w * 0.8, y + h, cz], 4, 3);
        W.ramps.push({ x0: -w, x1: w, z0, z1: cz, a: "z", y0: y, y1: y + h, b: y }, { x0: -w, x1: w, z0: cz, z1, a: "z", y0: y + h, y1: y, b: y });
        for (const s of [1, -1])
          for (const z of [z0, z1])
            tubeq(
              [
                [s * w * 0.95, y, z],
                [s * (w + 0.9), y + 0.25, z],
                [s * (w + 1.5), y + 1, z],
              ],
              [0.18, 0.13, 0.03],
              "_w",
              { tint: Redd },
              5,
            );
        bar([-w * 0.8, y + h + 0.12, cz], [w * 0.8, y + h + 0.12, cz], 0.14, Redd);
      };
      roof(6.2, 10.4, 15.4, 25.6, 2.8);
      // red gates down the middle
      const torii = (z, w, h) => {
        for (const s of [1, -1]) {
          tubeq(
            [
              [s * w, 0, z],
              [s * w * 0.96, h, z],
            ],
            [0.32, 0.26],
            "redw",
            {},
            7,
          );
          W.col.push({ x0: s * w - 0.3, y0: 0, z0: z - 0.3, x1: s * w + 0.3, y1: h, z1: z + 0.3 });
        }
        box(-w - 0.9, h - 1.1, z - 0.16, 2 * w + 1.8, 0.36, 0.32, "redw", { m: 2 });
        tubeq(
          [
            [-w - 1.7, h + 0.5, z],
            [-w * 0.5, h + 0.12, z],
            [w * 0.5, h + 0.12, z],
            [w + 1.7, h + 0.5, z],
          ],
          0.27,
          "_w",
          { tint: Redd },
          6,
        );
        rail([
          [-w - 1.5, h + 0.72, z],
          [-w * 0.5, h + 0.4, z],
          [w * 0.5, h + 0.4, z],
          [w + 1.5, h + 0.72, z],
        ]);
        W.col.push({ x0: -w - 0.8, y0: h - 0.1, z0: z - 0.2, x1: w + 0.8, y1: h + 0.35, z1: z + 0.2 });
      };
      torii(-15, 5, 6);
      torii(-3, 6.4, 7);
      torii(9, 5, 6);
      for (const s of [1, -1]) {
        bar([s * 11, 1.0, -15.6], [s * 11, 1.0, -2], 0.08, Redd);
        bar([s * 11, 1.0, 2], [s * 11, 1.0, 15.6], 0.08, Redd);
        for (let z = -15.5; z < 16; z += 2.2) if (Math.abs(z) > 2) box(s * 11 - 0.09, 0, z - 0.09, 0.18, 1, 0.18, "redw", { nc: 1, cell: 9 });
        for (let i = 0; i < 4; i++) {
          const z = -12 + i * 8;
          box(s * 9.9 - 0.12, 0, z - 0.12, 0.24, 4.4, 0.24, "redw", { cell: 9 });
          box(s * 9.9 - (s > 0 ? 0.9 : 0), 4.2, z - 0.07, 0.9, 0.14, 0.14, "redw", { cell: 9, nc: 1 });
          lantern(s * 9.1, 3.5, z, 1.5);
        }
        // side platforms over the blood
        box(s > 0 ? 17 : -23, -5, -6, 6, 6.2, 12, "redw", { m: 3, top: "plank", mt: 3 });
        box(s > 0 ? 11 : -17, -0.4, -1.4, 6, 0.4, 2.8, "plank", { m: 2 });
        W.ramps.push({ x0: s > 0 ? 14 : -17, x1: s > 0 ? 17 : -14, z0: -1.4, z1: 1.4, a: "x", y0: s > 0 ? 0.05 : 1.2, y1: s > 0 ? 1.2 : 0.05, b: -0.1 });
        lantern(s * 20, 4.6, 5, 2);
        box(s * 20 - 0.1, 1.2, 5.4, 0.2, 3.8, 0.2, "redw", { cell: 9 });
        cable([s * 20, 5, 5.4], [s * 10, 6.4, 15.6], 0.8, 1);
        cable([s * 20, 5, -5], [s * 6.4, 7.2, -3], 0.9, 1);
        lantern(s * 4.4, 5.4, 17.2, 1.6);
      }
      for (let i = 0; i < 9; i++) lantern(-8 + i * 2, 5.6, 15.6, 0.9);
      for (const [x, z] of [
        [-26, 18],
        [27, 20],
        [-27, -16],
        [25, -20],
      ]) {
        cone(x, -6, z, 5, 5, 7, "dark", { r1: 3 });
        tree(x, z, 10, (x * 31 + z * 77 + 9999) | 0 || 5);
      }
      for (const [x, y, z] of [
        [-14, 6, -10],
        [14, 6, -10],
        [0, 9.5, 3],
      ])
        chain(x, y, z, 24);
      bound(-30, 30, -28, 27);
    },
    sp: [
      [0, 12],
      [-6, 6],
      [6, 6],
      [0, 20],
      [-20, 0],
      [20, 0],
      [-7, -8],
      [7, -8],
    ],
  },
  ring: {
    n: "Main Event",
    sky: "crypt",
    duel: 1,
    hang: [-23.6, 23.6, 13.4, "metal"],
    spawn: [0, -5.5, 0],
    moon: [0, 0.8, 1],
    build() {
      slab();
      glow(0, 9, 0, 15, [0.95, 0.85, 0.74]);
      for (const s of [1, -1]) {
        glow(s * 13, 3.4, 0, 12, [1.3, 0.08, 0.14]);
        glow(0, 3.4, s * 13, 12, [1.3, 0.08, 0.14]);
      }
      floorT("tar", -22, 22, -22, 22, 4, 3);
      // the ring: canvas throws you, ropes carry you
      box(-7.5, 0, -7.5, 15, 1.3, 15, "redw", { m: 3, ng: 0, top: "canvas", mt: 8 });
      W.col[W.col.length - 1].bn = 0.92;
      for (const x of [-7.2, 7.2])
        for (const z of [-7.2, 7.2]) {
          cyl(x, 1.3, z, 0.2, 1.9, 7, "metal");
          W.col.push({ x0: x - 0.24, y0: 0, z0: z - 0.24, x1: x + 0.24, y1: 3.25, z1: z + 0.24, thin: 1, bn: 1.05 });
          box(x - 0.3, 1.9, z - 0.3, 0.6, 1, 0.6, "redw", { cell: 9, nc: 1 });
        }
      for (const [y, t] of [
        [1.9, [1.4, 1.4, 1.4]],
        [2.35, [1.5, 0.05, 0.1]],
        [2.8, [1.4, 1.4, 1.4]],
      ])
        for (const s of [1, -1]) {
          tubeq(
            [
              [-7.1, y, s * 7.2],
              [0, y - 0.05, s * 7.2],
              [7.1, y, s * 7.2],
            ],
            0.045,
            "_w",
            { tint: t },
            5,
          );
          tubeq(
            [
              [s * 7.2, y, -7.1],
              [s * 7.2, y - 0.05, 0],
              [s * 7.2, y, 7.1],
            ],
            0.045,
            "_w",
            { tint: t },
            5,
          );
        }
      for (const s of [1, -1]) {
        rail([
          [-7, 2.85, s * 7.2],
          [7, 2.85, s * 7.2],
        ]);
        rail([
          [s * 7.2, 2.85, -7],
          [s * 7.2, 2.85, 7],
        ]);
      }
      // stands, three steps each side, full of people who paid for blood
      for (let i = 0; i < 4; i++) {
        const a = 14 + i * 2.4,
          h = 1.1 + i * 1.25;
        for (const s of [1, -1]) {
          box(s > 0 ? a : -a - 2.4, 0, -20, 2.4, h, 40, "dark", { m: 3, top: "conc" });
          box(-14, 0, s > 0 ? a : -a - 2.4, 28, h, 2.4, "dark", { m: 3, top: "conc" });
          // the front lip of every row is a rail
          bar(s > 0 ? [a + 0.06, h + 0.08, -19.8] : [-a - 0.06, h + 0.08, -19.8], s > 0 ? [a + 0.06, h + 0.08, 19.8] : [-a - 0.06, h + 0.08, 19.8], 0.07, i % 2 ? [1.3, 0.06, 0.12] : [0.9, 0.86, 0.8]);
          bar([-13.8, h + 0.08, s * (a + 0.06)], [13.8, h + 0.08, s * (a + 0.06)], 0.07, i % 2 ? [1.3, 0.06, 0.12] : [0.9, 0.86, 0.8]);
          if (i) {
            quad("crowd", s > 0 ? [a + 0.9, h, 20] : [-a - 0.9, h, -20], [0, 0, s > 0 ? -40 : 40], [0, 1.5, 0], [s > 0 ? -1 : 1, 0, 0], 14, 1, {
              cell: 9,
              em: 0.75,
            });
            quad("crowd", s > 0 ? [14, h, a + 0.9] : [-14, h, -a - 0.9], [s > 0 ? -28 : 28, 0, 0], [0, 1.5, 0], [0, 0, s > 0 ? -1 : 1], 10, 1, {
              cell: 9,
              em: 0.75,
            });
          }
        }
      }
      for (const s of [1, -1]) {
        box(s > 0 ? 23.6 : -25, 0, -24, 1.4, 16, 48, "dark", { m: 3 });
        box(-24, 0, s > 0 ? 23.6 : -25, 48, 16, 1.4, "dark", { m: 3 });
        for (let i = -2; i < 3; i++) {
          face("rose", s > 0 ? "w" : "e", s * 23.6, i * 8.5, 7.6, 4, 4, { str: 1, em: 1.1 });
          face(i % 2 ? "s1" : "graf", s > 0 ? "s" : "n", s * 23.6, i * 8.5, 8, 7, 2.4, { em: 1.2 });
        }
      }
      // lighting rig overhead
      for (const s of [1, -1]) {
        box(-9, 10, s * 6 - 0.15, 18, 0.3, 0.3, "metal", { m: 1 });
        box(s * 8 - 0.15, 10, -6, 0.3, 0.3, 12, "metal", { m: 1 });
        rail([
          [-8.8, 10.34, s * 6],
          [8.8, 10.34, s * 6],
        ]);
        rail([
          [s * 8, 10.34, -6],
          [s * 8, 10.34, 6],
        ]);
        for (let i = -2; i < 3; i++) {
          cone(i * 3.4, 9.5, s * 6, 0.45, 0.5, 6, "_w", { tint: Ink });
          cone(i * 3.4, 9.45, s * 6, 0.36, 0.1, 6, "_w", { tint: [2, 1.9, 1.6], em: 1.6 });
        }
      }
      for (const x of [-8.6, 8.6]) for (const z of [-8.6, 8.6]) cable([x * 0.93, 10.2, z * 0.7], [x * 2.3, 6.4, z * 2.3], 1);
      for (const [x, y, z] of [
        [-10.5, 6, 0],
        [10.5, 6, 0],
        [0, 6, -10.5],
        [0, 6, 10.5],
      ])
        chain(x, y, z, 14);
      for (const [x, z] of [
        [-10.6, -10.6],
        [10.6, -10.6],
        [-10.6, 10.6],
        [10.6, 10.6],
      ]) {
        cyl(x, 0, z, 0.55, 1.1, 9, "metal");
        W.col.push({ x0: x - 0.55, y0: 0, z0: z - 0.55, x1: x + 0.55, y1: 1.1, z1: z + 0.55, bn: 1.1 });
      }
      bound(-24, 24, -24, 24);
    },
    sp: [
      [0, 5],
      [5, 0],
      [-5, 0],
      [0, 11],
      [-11, 0],
      [11, 0],
      [0, -11],
    ],
  },
});
const MAPK = ["block", "roofs", "church", "vein", "keep", "freeway", "chapel", "shrine", "ring"];
