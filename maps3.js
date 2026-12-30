// maps3.js: the twelve new maps
"use strict";
Object.assign(MAPS, {
  // ---------------------------------------------------------------- a pit, cages, chains. Everybody upstairs paid to watch
  arena: {
    n: "Red Arena",
    sky: "red",
    spawn: [0, -11, 0],
    moon: [0, 0.6, 1],
    top: 20,
    hang: [-15.6, 15.6, 11.8, "metal"],
    build() {
      slab();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.283 + 0.39;
        glow(Math.cos(a) * 15.5, 5, Math.sin(a) * 15.5, 15, [1.5, 0.14, 0.12]);
      }
      glow(0, 7, 0, 15, [1.2, 0.3, 0.2]);
      floorT("sand", -16, 16, -16, 16, 4, 4);
      // two rings of stone around the pit
      const ring_ = (r, w, h, t, top) => {
        box(-r - w, 0, -r - w, 2 * (r + w), h, w, t, { m: 3, top });
        box(-r - w, 0, r, 2 * (r + w), h, w, t, { m: 3, top });
        box(-r - w, 0, -r, w, h, 2 * r, t, { m: 3, top });
        box(r, 0, -r, w, h, 2 * r, t, { m: 3, top });
      };
      ring_(14, 7, 3.2, "dark", "stone");
      ring_(21, 5, 5.6, "dark", "stone");
      ring_(26, 5, 15, "dark", "dark");
      // cut corners, so the pit reads round
      for (const s of [1, -1])
        for (const q of [1, -1]) {
          box(s > 0 ? 10.5 : -14, 0, q > 0 ? 10.5 : -14, 3.5, 3.2, 3.5, "dark", { m: 3, top: "stone" });
          box(s > 0 ? 17.6 : -21, 3.2, q > 0 ? 17.6 : -21, 3.4, 2.4, 3.4, "dark", { m: 3, top: "stone" });
        }
      // ways out of the pit
      for (const s of [1, -1]) {
        s > 0 ? stair(-2.4, 2.4, 8, 14, "z", 0, 3.2) : stair(-2.4, 2.4, -14, -8, "z", 3.2, 0);
        s > 0 ? stair(17, 21, -2, 2, "x", 3.2, 5.6, "stone", 3.2) : stair(-21, -17, -2, 2, "x", 5.6, 3.2, "stone", 3.2);
      }
      // the crowd
      for (const s of [1, -1]) {
        for (const [y, h] of [[5.6, 1.6], [7.4, 1.6]]) {
          quad("crowd", s > 0 ? [25.9 - (y > 6 ? 0 : 0.8), y, 21] : [-25.9 + (y > 6 ? 0 : 0.8), y, -21], [0, 0, s > 0 ? -42 : 42], [0, h, 0], [s > 0 ? -1 : 1, 0, 0], 16, 1, { cell: 8, em: 1.5 });
          quad("crowd", s > 0 ? [21, y, 25.9 - (y > 6 ? 0 : 0.8)] : [-21, y, -25.9 + (y > 6 ? 0 : 0.8)], [s > 0 ? -42 : 42, 0, 0], [0, h, 0], [0, 0, s > 0 ? -1 : 1], 16, 1, { cell: 8, em: 1.5 });
        }
        for (let i = -2; i < 3; i++) {
          face("glass", s > 0 ? "w" : "e", s * 26, i * 9, 9.6, 2.6, 4.6, { em: 1.2 });
          face("glass", s > 0 ? "s" : "n", s * 26, i * 9, 9.6, 2.6, 4.6, { em: 1.2 });
        }
        eye3(s > 0 ? "s" : "n", s * 14, s * 8, 1.7, 0.62, "dark");
      }
      // barred gates in the pit wall
      for (const s of [1, -1]) for (const z of [-6, 6]) face("gate", s > 0 ? "w" : "e", s * 14, z, 0, 2.6, 3, { off: 0.03 });
      // the block in the middle, where it ends
      cyl(0, 0, 0, 2.6, 1.1, 10, "stone", { uw: 0.7, vh: 0.6 });
      // the red top has the ten sides of the block under it, a hand in from the edge
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * 6.2832, b = ((i + 1) / 10) * 6.2832, R_ = 2.32;
        q4("rug", [Math.cos(b) * R_, 1.12, Math.sin(b) * R_], [Math.cos(a) * R_, 1.12, Math.sin(a) * R_], [0, 1.12, 0], [0, 1.12, 0], 0.6, 1);
      }
      W.col.push({ x0: -2.3, y0: 0, z0: -2.3, x1: 2.3, y1: 1.1, z1: 2.3, nog: 1 });
      rimRail(0, 1.1, 0, 2.54, 10);
      // four towers hold the iron ring the cages hang from
      const Y = 11.5;
      for (const x of [-15.6, 15.6])
        for (const z of [-15.6, 15.6]) {
          pillar(x, z, 0.7, Y - 3.2 + 0.4, "stone", 3.2);
        }
      for (const s of [1, -1]) {
        bar([-15.6, Y + 0.5, s * 15.6], [15.6, Y + 0.5, s * 15.6], 0.14, IRON);
        bar([s * 15.6, Y + 0.5, -15.6], [s * 15.6, Y + 0.5, 15.6], 0.14, IRON);
        cable([-15.6, Y + 0.2, s * 15.6], [15.6, Y + 0.2, -s * 15.6], 2.4, s > 0 ? 1 : 0);
      }
      // cages: up and down, always. Stand on the lid
      for (let i = 0; i < 4; i++) {
        const x = [-8.5, 8.5, 8.5, -8.5][i],
          z = [-3, -3, 3, 3][i] * 1.4;
        box(x - 0.15, Y + 0.2, -15.6, 0.3, 0.3, 31.2, "metal", { m: 1, nc: 1 });
        // every beam up there can be ridden, and two more cross them
        if (i < 2) {
          rail([[x, Y + 0.54, -15.4], [x, Y + 0.54, 15.4]]);
          box(-15.6, Y + 0.2, x - 0.15, 31.2, 0.3, 0.3, "metal", { m: 1, nc: 1 });
          rail([[-15.4, Y + 0.54, x], [15.4, Y + 0.54, x]]);
        }
        mover(
          (t, m) => {
            m.p.set(x + 0.4 * Math.sin(t * 0.5 + i), 3.4 + 2.2 * Math.sin(t * 0.42 + i * 1.57), z);
            m.rz = 0.04 * Math.sin(t * 0.9 + i);
          },
          () => {
            box(-1.5, 0, -1.5, 3, 0.18, 3, "metal", { m: 1 });
            box(-1.5, 2.3, -1.5, 3, 0.18, 3, "metal", { m: 1 });
            for (const a of [-1.42, -0.5, 0.5, 1.42]) for (const b of [-1.42, 1.42]) for (const f of [0, 1]) tubeq(f ? [[a, 0.1, b], [a, 2.4, b]] : [[b, 0.1, a], [b, 2.4, a]], 0.045, "_w", C_IRON, 4);
            for (let k = 0; k < 11; k++) tubeq([[-0.07, 2.5 + k * 0.62, 0], [0.07, 3.0 + k * 0.62, 0]], 0.05, "_w", { tint: [0.9, 0.05, 0.09] }, 3);
          },
          { per: 200 },
        );
      }
      for (const [x, z] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) brazier(x * 1.62, 3.2, z * 1.62, 1.2);
      for (const [x, y, z] of [[0, 7, -7], [0, 7, 7], [-12, 8, 0], [12, 8, 0]]) chain(x, y, z, 20);
      for (const [x, z] of [[-7, -9], [8, 9]]) {
        box(x - 1.4, 0, z - 0.4, 2.8, 1.1, 0.8, "wood", { m: 1.3 });
        still("tomb", x + 2, 0.2, z, 0.4, 1);
      }
      bound(-25.4, 25.4, -25.4, 25.4);
    },
    sp: [[0, -11], [0, 11], [-11, 0], [11, 0], [-18, -8], [18, 8], [-18, 14], [18, -14], [8, -18], [-8, 18], [23.4, 6], [-23.4, -6]],
    cams: [[0, 3, -12.4, 0, 3.5, 6], [-20, 11, -20, 4, 1, 4], [19, 5.4, 8, -8, 4, -4]],
  },
  // ---------------------------------------------------------------- LA after midnight. The cars dance
  lowride: {
    n: "Low Rider Boulevard",
    sky: "smog",
    spawn: [0, -28, 0],
    moon: [0.2, 0.34, 1],
    build() {
      slab();
      for (let i = 0; i < 6; i++) for (const s of [1, -1]) glow(s * 9.4, 4.4, -26 + i * 10.5, 13, [1.3, 0.74, 0.26]);
      const N = [[1.5, 0.35, 0.8], [0.4, 0.9, 1.5], [1.5, 0.9, 0.25], [1.3, 0.25, 1], [0.8, 1.3, 0.3]];
      floorT("road", -8, 8, -40, 40, 8, 6);
      for (const s of [1, -1]) box(s > 0 ? 8 : -12, 0, -40, 4, 0.18, 80, "conc", { m: 2.5, cell: 4 });
      for (let z = -38; z < 38; z += 6) quad("_w", [-0.1, 0.02, z + 3], [0.2, 0, 0], [0, 0, -3], [0, 1, 0], 1, 1, { tint: [1.5, 1.05, 0.2], cell: 9 });
      for (const z of [-3, 3]) for (let i = 0; i < 8; i++) quad("_w", [-7 + i * 1.9, 0.022, z + 1.2], [0.9, 0, 0], [0, 0, -2.4], [0, 1, 0], 1, 1, { tint: [1.3, 1.25, 1.2], cell: 9 });
      // shops down both sides. All the roofs join up
      const sh = [[-40, 12, 5.4, "w1", "brick"], [-28, 11, 4.4, "w2", "brickB"], [-17, 12, 6.4, "w5", "brick2"], [5, 11, 4.8, "w4", "brickB"], [16, 12, 6, "w3", "brick"], [28, 12, 5, "s4", "brick2"]];
      for (const s of [1, -1])
        sh.forEach(([z, d, h0, sg, t], i) => {
          const h = s > 0 ? h0 : 11.2 - h0,
            f = s > 0 ? "w" : "e",
            X = s * 12;
          box(s > 0 ? 12 : -21, 0, z, 9, h, d, t, { m: 3, top: "tar", mt: 4 });
          box(s > 0 ? 12 : -12.35, h, z, 0.35, 0.8, d, t, { m: 3 });
          face("shut", f, X, z + d * 0.25, 0.1, d * 0.32, 2.6);
          face("winL", f, X, z + d * 0.7, 0.6, d * 0.34, 2, { str: 1 });
          face(s > 0 ? sg : sh[(i + 3) % 6][3], f, X - s * 0.06, z + d / 2, h - 1.75, Math.min(8, d - 2), 1.7, { em: 1.45 });
          glow(s * 10.5, h - 0.8, z + d / 2, 9, N[(i + (s > 0 ? 0 : 2)) % 5]);
          box(s > 0 ? 10.6 : -12, 2.85, z + 0.6, 1.4, 0.14, d - 1.2, "metal", { cell: 6, m: 1.4 });
          if (i % 2) {
            box(s * 17 - 1, h, z + d / 2 - 1, 2, 1.3, 2, "metal", { m: 1.2 });
          }
        });
      // the cross street
      for (const s of [1, -1]) {
        floorT("road", s > 0 ? 12 : -22, s > 0 ? 22 : -12, -5, 5, 5, 6);
        box(s > 0 ? 21 : -24, 0, -5, 3, 8, 10, "brick2", { m: 3 });
        face("graf", s > 0 ? "w" : "e", s * 21, 0, 1, 8, 3);
        stair(s > 0 ? 13 : -20, s > 0 ? 20 : -13, s > 0 ? 2.4 : -5, s > 0 ? 5 : -2.4, "x", s > 0 ? 0 : 4.8, s > 0 ? 4.8 : 0, "metal");
        // back walls and the skyline
        box(s > 0 ? 21 : -23, 0, -40, 2, 11, 35, "brick2", { m: 3, cell: 5 });
        box(s > 0 ? 21 : -23, 0, 5, 2, 11, 35, "brick2", { m: 3, cell: 5 });
      }
      // the donut everybody meets under
      for (const x of [13.4, 19.6]) box(x, 5.4, -33.6, 0.24, 2, 0.24, "metal", { cell: 9, nog: 1 });
      const dn = [];
      for (let i = 0; i <= 14; i++) dn.push([16.5 + Math.cos((i / 14) * 6.283) * 2.3, 10.2 + Math.sin((i / 14) * 6.283) * 2.3, -33.5]);
      tubeq(dn, 0.95, "_w", { tint: [1.5, 0.55, 0.85] }, 9);
      box(13.2, 7.3, -34, 6.6, 0.3, 1, "metal", { m: 1 });
      // an overpass at each end closes the street
      for (const s of [1, -1]) {
        const z = s > 0 ? 34 : -38;
        box(-12, 6, z, 24, 1, 5, "conc", { m: 3, top: "road", mt: 5 });
        for (const x of [-8.6, 7.4]) box(x, 0, z + 1.6, 1.2, 6, 1.4, "conc", { m: 2 });
        box(-22, 0, s > 0 ? 39 : -41, 44, 13, 2, "dark", { m: 3, cell: 5 });
        quad("_w", s > 0 ? [7.4, 0, 38.9] : [-7.4, 0, -38.9], [s > 0 ? -14.8 : 14.8, 0, 0], [0, 5.4, 0], [0, 0, -s], 1, 1, { tint: [0.02, 0.01, 0.03], em: 1 });
      }
      skyline(34, 0, 12, 24);
      // parked and showing off
      lowrider("purple", -6.4, -20, 0, 0.75);
      lowrider("blue", 6.4, -10, Math.PI, 0.65);
      lowrider("green", -6.4, 9, 0, 0.8);
      lowrider("purple", 6.4, 19, Math.PI, 0.7);
      lowrider("blue", -6.4, 25, 0, 0.6);
      lowrider("green", 16.8, -1.6, Math.PI / 2, 0.7);
      // and two that cruise. Hop on
      for (const [k, x, d, o] of [["blue", 2.6, 1, 0], ["green", -2.6, -1, 21]])
        lowrider(k, x, 0, d > 0 ? 0 : Math.PI, 0, (t, m) => {
          const u = ((((t + o) * 4.2) % 100) + 100) % 100;
          m.p.set(x, 0.12 * Math.abs(Math.sin(t * 3.4)), d * (u - 50));
          m.rx = 0;
        });
      for (let i = 0; i < 6; i++) for (const s of [1, -1]) (i + (s > 0 ? 0 : 1)) % 2 ? lamp(s * 9.1, -26 + i * 10.5, -s, [1.3, 0.78, 0.22], 4.6) : palm(s * 9.4, -26 + i * 10.5, 8 + sr(2.5));
      // power lines, pole to pole, over everything
      for (const s of [1, -1]) {
        for (const z of [-30, -9, 12, 31]) {
          post(s * 11.6, 0, z, 10.2, 0.14);
          tubeq([[s * 11.6 - 1.1, 9.5, z], [s * 11.6 + 1.1, 9.5, z]], 0.09, "_w", C_IRON, 4);
        }
        for (const [a, b] of [[-30, -9], [-9, 12], [12, 31]]) cable([s * 11.6 - s, 9.6, a], [s * 11.6 - s, 9.6, b], 0.9, 0);
      }
      cable([-10.6, 9.4, -9], [10.6, 9.4, -9], 1.6, 1);
      cable([-10.6, 9.4, 12], [10.6, 9.4, 12], 1.6, 1);
      for (const [x, y, z] of [[0, 6.6, -19], [0, 6.6, 1], [0, 6.6, 22]]) chain(x, y, z, 20);
      for (const [x, z] of [[10, -15], [-10.4, 4], [10.4, 27]]) box(x - 0.6, 0.18, z - 1.2, 1.2, 0.8, 2.4, "wood", { m: 1.2 });
      bound(-20.8, 20.8, -37.6, 37.6);
    },
    sp: [[4.4, -30], [4.4, 30], [-10, -24], [10, 14], [-10, 16], [10, -20], [18, 0], [-18, 0], [-17, -23], [17, 22], [4.4, -14], [-4.4, 13]],
    cams: [[0, 2.4, -30, 0, 3.4, 0], [-19, 9, 6, 6, 1, -10], [10, 7.6, 30, -6, 1, 4]],
  },
  // ---------------------------------------------------------------- the town that leans, a gorge through the middle, and far too much moon
  hollow: {
    n: "Purple Hollow",
    sky: "violet",
    spawn: [0, -26, 0],
    moon: [0.05, 0.36, 1],
    mz: 2,
    build() {
      W.pool = -7.4;
      const L = [[-7, -20], [8, -25], [-22, -11], [22, -12], [-6, 9], [7, 22], [-22, 16], [21, 12]];
      L.forEach(([x, z], i) => glow(x + (i % 2 ? -1.2 : 1.2), 4.6, z, 14, [1.4, 0.95, 0.24]));
      for (const x of [-20, 0, 20]) glow(x, -5, 0, 14, [0.75, 0.12, 0.95]);
      for (let i = -40; i < 40; i += 20) quad("pool", [i, -7.6, 8], [20, 0, 0], [0, 0, -16], [0, 1, 0], 6, 5, { cell: 4, em: 0.6, tint: [0.75, 0.35, 1.3] });
      // two banks
      box(-40, -9, -44, 80, 9, 39, "stone", { m: 4, top: "cob", mt: 4, cell: 3.4 });
      box(-40, -9, 5, 80, 9, 39, "stone", { m: 4, top: "cob", mt: 4, cell: 3.4 });
      // south side
      hut(-28, -34, 10, 10, 6.4, "x", 3.4, "brickB", 0.7);
      hut(13, -36, 11, 11, 7.6, "z", 4, "brickB", -0.6);
      hut(-29, -20, 9, 12, 7.8, "z", 3.8, "brick", 0.8);
      hut(20, -21, 10, 13, 5.8, "x", 3.4, "brickB", -0.7);
      hut(-14, -17, 7, 8, 4.8, "x", 2.8, "brick", 0.5);
      // north side, up the great stairs
      box(-13, 0, 24, 26, 4.2, 16, "stone", { m: 3, top: "cob", mt: 4 });
      stair(-5, 5, 16.6, 24, "z", 0, 4.2);
      hut(-12, 30, 9, 9, 6, "z", 3.6, "brickB", 0.5, 4.2);
      hut(4, 31, 8.6, 8.6, 5, "x", 3.2, "brick", -0.5, 4.2);
      hut(-30, 20, 11, 12, 7, "x", 3.8, "brickB", 0.6);
      hut(18, 18, 11, 13, 8.2, "z", 4, "brickB", -0.6);
      hut(-31, 7, 9, 8, 5, "z", 3, "brick", 0.7);
      hut(13, 7.4, 8, 7, 5.2, "x", 3, "brick", -0.6);
      // the leaning tower on the edge of the gorge
      for (const [x, z, r, h, l] of [[-16, 12, 2.4, 14, 1.4], [9.6, -9.4, 1.9, 10, -1], [30, -4, 2.2, 12, -0.8]]) {
        cyl(x, z > 5 || z < -5 ? 0 : -9, z, r, h + (z > 5 || z < -5 ? 0 : 9), 9, "brickB", { uw: 0.7, vh: h / 3 });
        W.col.push({ x0: x - r * 0.86, y0: -9, z0: z - r * 0.86, x1: x + r * 0.86, y1: h, z1: z + r * 0.86, rd: 1 });
        cone(x, h - 0.2, z, r * 1.6, 7, 9, "tile", { lx: l, uw: 0.6, vh: 3 });
        for (const y of [3, 6.6, 10]) if (y < h - 1.6) for (const f of ["s", "n", "e", "w"]) face("winAL", f, f === "s" ? z - r : f === "n" ? z + r : f === "e" ? x + r : x - r, f === "s" || f === "n" ? x : z, y, 1, 1.6);
        for (let i = 0; i < 9; i++) cone(x + Math.cos(i * 0.698) * r, h * 0.62, z + Math.sin(i * 0.698) * r, 0.3, 0.5, 4, "stone");
      }
      // crooked bridges
      const br = (x, w, a) => {
        const n = 8;
        for (let i = 0; i < n; i++) {
          const z = -5.2 + (10.4 * i) / n,
            y = Math.sin(((i + 0.5) / n) * 3.1416) * a;
          box(x - w / 2 + Math.sin(i * 1.7) * 0.16, y - 0.35, z, w, 0.36, 10.4 / n + 0.02, "plank", { m: 2, cell: 9 });
        }
        for (const s of [1, -1]) {
          const P_ = [];
          for (let i = 0; i <= n; i++) P_.push([x + s * (w / 2), Math.sin((i / n) * 3.1416) * a + 1.05, -5.2 + (10.4 * i) / n]);
          tubeq(P_, 0.08, "_w", C_IRON, 5);
          rail(P_);
          for (let i = 0; i <= n; i += 2) box(P_[i][0] - 0.06, P_[i][1] - 1.1, P_[i][2] - 0.06, 0.12, 1.2, 0.12, "_w", { ...C_IRON, cell: 9, nog: 1 });
        }
      };
      br(-24, 3.4, 0.5);
      br(0, 4.6, 1.1);
      br(23, 3.4, 0.6);
      cable([-14, 10.2, -28], [-16, 11, 9.6], 2.6, 1);
      cable([20.4, 6.6, -9], [18, 9, 19], 2, 1);
      cable([-20, 8.4, -14], [9.6, 8.4, -11], 2.2, 1);
      cable([9.6, 9, -7.5], [2, 9.8, 32], 3, 1);
      cable([-19, 7.8, 24], [-13.4, 12, 13], 0.8);
      L.forEach(([x, z], i) => lamp(x, z, i % 2 ? -1 : 1));
      for (const [x, z] of [[-11, -28], [28, -28], [12, 26], [-34, 30], [31, 9]]) tree(x, z, 9, (x * 31 + z * 77 + 9999) | 0 || 5);
      for (const [x, z, w, d] of [[2.4, -18, 2.6, 1.2], [-10, 6.4, 1.4, 2.8], [-3, -11, 1.2, 2.8], [9.6, 16, 2.6, 1.2]]) box(x, 0, z, w, 1.15, d, "wood", { m: 1.3 });
      for (const [x, y, z] of [[-12, 4.4, 0], [12, 4.4, 0], [0, 6.5, -14], [0, 8, 13]]) chain(x, y, z, 24);
      skyline(44, -2, 10, 20, ["brick2", "dark", "brick2"]);
      bound(-33, 33, -36, 38);
    },
    sp: [[0, -28], [-9, -24], [18, -9], [-22, -7], [0, 9], [-22, 12], [26, 14], [0, 27], [-10, 20], [10, -12], [12, 20], [-2, -8]],
    cams: [[-3, 2.6, -29, 2, 6, 10], [-33, 13, -8, 4, 0, 8], [24, 12, -30, -6, 1, 6]],
  },
  // ---------------------------------------------------------------- the dead are not staying put
  yard: {
    n: "Coffin Yard",
    sky: "grave",
    spawn: [0, -27, 0],
    moon: [-0.12, 0.42, 1],
    mz: 1.2,
    build() {
      slab();
      for (const [x, z] of [[-9, -18], [9, -18], [-9, 0], [9, 0], [-9, 18], [9, 18]]) glow(x, 2.6, z, 12, [1.4, 0.7, 0.24]);
      for (const [x, z] of [[-20, -10], [20, 10], [20, -22], [-20, 22], [0, 7]]) glow(x, 5, z, 15, [0.45, 0.5, 1.15]);
      glow(0, 4, 27, 13, [1.4, 0.08, 0.12]);
      floorT("moss", -32, 32, -34, 34, 8, 4);
      floorT("cob", -3, 3, -34, 22, 6, 3, 0.02);
      floorT("cob", -26, 26, -3, 3, 6, 3, 0.03);
      // crypts: solid, gabled, close enough to jump
      const crypt = (x, z, ax, h = 3.6) => {
        const w = ax === "x" ? 8 : 6,
          d = ax === "x" ? 6 : 8;
        box(x - w / 2 - 0.4, 0, z - d / 2 - 0.4, w + 0.8, 0.45, d + 0.8, "stone", { m: 2 });
        hut(x - w / 2, z - d / 2, w, d, h, ax, 2.2, "stone", 0, 0, "dark");
        const f = ax === "x" ? (x > 0 ? "w" : "e") : z > 0 ? "s" : "n";
        face("gate", f, f === "w" ? x - w / 2 : f === "e" ? x + w / 2 : f === "s" ? z - d / 2 : z + d / 2, f === "w" || f === "e" ? z : x, 0.45, 1.9, 2.7, { off: 0.03 });
        for (const s of [1, -1]) {
          const px = f === "w" || f === "e" ? (f === "w" ? x - w / 2 : x + w / 2) : x + s * 1.5,
            pz = f === "w" || f === "e" ? z + s * 1.5 : f === "s" ? z - d / 2 : z + d / 2;
          face("winA", f, f === "w" || f === "e" ? px : pz, f === "w" || f === "e" ? pz : px, 1.3, 0.7, 1.4);
        }
        cross(ax === "x" ? (x > 0 ? x - w / 2 : x + w / 2) : x, ax === "x" ? z : z > 0 ? z - d / 2 : z + d / 2, 1.7, 0, h + 2.1);
      };
      crypt(-15, -20, "x");
      crypt(15, -20, "x", 4.2);
      crypt(-15, 12, "x", 4.4);
      crypt(15, 12, "x");
      crypt(-24, -4, "z", 4);
      crypt(24, -5, "z", 3.4);
      crypt(-23, 26, "z");
      crypt(23, 26, "z", 4.2);
      // the big one at the end, two steps up, open at the front
      box(-9, 0, 21, 18, 1, 12, "stone", { m: 3 });
      stair(-3, 3, 18.6, 21.05, "z", 0, 1);
      for (const x of [-7.6, -3.2, 3.2, 7.6]) pillar(x, 22.4, 0.5, 5.4, "stone", 1);
      for (const s of [1, -1]) box(s > 0 ? 7.6 : -9, 1, 23.6, 1.4, 5.4, 9.4, "stone", { m: 3 });
      box(-9, 1, 31.6, 18, 5.4, 1.4, "stone", { m: 3 });
      box(-9.6, 6.4, 20.6, 19.2, 0.6, 13, "stone", { m: 3, top: "dark" });
      hut(-6, 24, 12, 8, 1.6, "x", 3, "stone", 0, 7, "dark");
      face("rose", "s", 31.6, 0, 1.9, 3.8, 3.8, { str: 1, off: 0.03 });
      for (const x of [-5, 5]) candles(x, 1, 29.8, 1.2);
      coffinAt(0, 1, 28.4, Math.PI / 2, 1.4);
      eye3("n", -31.9, 0, 5, 1.6, "stone");
      // coffins with somewhere to be
      const fl = (f) =>
        mover(
          f,
          () => {
            const m = still("coffin", 0, 0, 0, 0, 1.9);
            m.position.y = 0;
            W.col.push({ x0: -1, y0: 0, z0: -2.2, x1: 1, y1: 1.16, z1: 2.2 });
            for (const q of [1, -1]) tubeq([[q * 0.5, 0, q], [q * 0.7, -0.9, q * 1.1], [q * 0.4, -1.7, q * 0.9]], [0.07, 0.05, 0.02], "_w", { tint: Redd }, 3);
          },
          { per: 260 },
        );
      for (let i = 0; i < 4; i++) fl((t, m) => m.p.set(Math.cos(t * 0.16 + i * 1.571) * 9.5, 4 + 1.1 * Math.sin(t * 0.55 + i * 2), Math.sin(t * 0.16 + i * 1.571) * 9.5));
      for (const s of [1, -1]) for (let i = 0; i < 2; i++) fl((t, m) => m.p.set(s * 19.5, 6 + 0.8 * Math.sin(t * 0.6 + i * 3 + s), -6 + i * 12 + 6 * Math.sin(t * 0.22 + i * 3.14 + s)));
      fl((t, m) => m.p.set(10 * Math.sin(t * 0.2), 5.4 + 0.5 * Math.sin(t * 0.7), -14));
      // graves in crooked rows
      for (let i = 0; i < 26; i++) {
        const x = [-6, 6, -11, 11, -28, 28][i % 6] + sr(-0.8, 0.8),
          z = -30 + ((i * 7.3) % 46);
        if (Math.abs(z) < 4.5 || (Math.abs(x) > 9 && Math.abs(x) < 13 && ((z > -25 && z < -15) || z > 7))) continue;
        i % 4 ? grave(x, z, sr(-0.14, 0.14)) : cross(x, z, sr(2.2, 3.4), sr(-0.16, 0.16));
      }
      for (const [x, z] of [[-9, -18], [9, -18], [-9, 0], [9, 0], [-9, 18], [9, 18]]) candles(x, 0, z, 1.3);
      for (const [x, z, r] of [[-6.6, -9, 0.3], [7, 8, 1.2], [18, -12, 1.5]]) coffinAt(x, 0, z, r, 1.2);
      for (const [x, z] of [[-28, -28], [28, -29], [-29, 10], [29, 14], [-10, 30], [12, 31]]) tree(x, z, 10, (x * 31 + z * 77 + 9999) | 0 || 5);
      // iron all the way around
      for (const s of [1, -1]) {
        quad("fence", s > 0 ? [31, 0, 32] : [-31, 0, -32], [0, 0, -s * 64], [0, 3, 0], [-s, 0, 0], 32, 1, { cell: 6 });
        quad("fence", s > 0 ? [-31, 0, 33] : [31, 0, -32], [s * 62, 0, 0], [0, 3, 0], [0, 0, -s], 31, 1, { cell: 6 });
      }
      box(-4, 0, -34.6, 8, 8, 2.6, "stone", { m: 3 });
      cable([-11, 5.6, -20], [11, 6.2, -20], 1, 1);
      cable([-11, 6.4, 12], [11, 5.6, 12], 1.2, 1);
      cable([-24, 6, 0.4], [-19, 6.4, 12], 0.4);
      cable([24, 5.4, -0.6], [19, 4, 12], 0.3);
      for (const [x, y, z] of [[0, 7, 0], [-15, 8.5, -4], [15, 8.5, 3], [0, 6.6, -24]]) chain(x, y, z, 22);
      bound(-30.8, 30.8, -31.8, 32.8);
    },
    sp: [[0, -28], [-6, -14], [6, -14], [-28, -14], [28, -16], [-28, 18], [28, 20], [0, 16], [-6, 5], [6, -5], [-15, -11], [15, 4], [0, 25]],
    cams: [[0, 2.4, -29, 0, 4, 6], [-27, 11, -26, 2, 2, 4], [12, 9, 20, -8, 3, -10]],
  },
  // ---------------------------------------------------------------- a shop that only sells one thing, and it is bigger than you
  shoes: {
    n: "The Shoe House",
    sky: "inside",
    spawn: [0, -19, 0],
    moon: [0, 0.8, 1],
    top: 13.4,
    hang: [-19, 19, 13, "metal"],
    build() {
      slab();
      for (const s of [1, -1]) for (let i = 0; i < 4; i++) glow(s * 16, 4, -15 + i * 10, 11, [1.4, 0.75, 0.42]);
      glow(0, 9, -9, 16, [1.3, 0.6, 0.5]);
      glow(0, 9, 9, 16, [1.3, 0.6, 0.5]);
      glow(0, 4, 21, 11, [1.5, 0.2, 0.3]);
      floorT("check", -20, 20, -24, 24, 4, 4);
      // the runway
      box(-2.6, 0, -13, 5.2, 0.9, 28, "marb", { m: 2, top: "rug", mt: 2.6 });
      for (const s of [1, -1]) for (let i = 0; i < 9; i++) cone(s * 2.75, 0.25, -12 + i * 3.2, 0.16, 0.3, 5, "_w", { tint: [2, 1.6, 1], em: 1.6 });
      stair(-2.6, 2.6, -15.5, -13, "z", 0, 0.9, "marb");
      stair(-2.6, 2.6, 15, 17.5, "z", 0.9, 0, "marb");
      // four walls of stock, and a balcony to look down from
      for (const s of [1, -1]) {
        box(s > 0 ? 19 : -21, 0, -25, 2, 14, 50, "marb", { m: 3, cell: 4 });
        box(-19, 0, s > 0 ? 23 : -25, 38, 14, 2, "marb", { m: 3, cell: 4 });
        for (let i = 0; i < 5; i++) {
          face("shelf", s > 0 ? "w" : "e", s * 19, -18 + i * 9, 0.7, 7, 3.4, { em: 1.05 });
          face("shelf", s > 0 ? "w" : "e", s * 19, -18 + i * 9, 6.4, 7, 3.4, { em: 1.05 });
          if (i < 4) {
            face("shelf", s > 0 ? "s" : "n", s * 23, -13.5 + i * 9, 6.4, 7, 3.4, { em: 1.05 });
            for (const y of [0, 5]) tubeq([[s * 18.8, y, -13.5 + i * 9], [s * 18.8, y + 4.6, -13.5 + i * 9]], 0.16, "_w", { tint: GOLD }, 5);
          }
        }
        box(s > 0 ? 14.6 : -19, 5, -23, 4.4, 0.4, 46, "marb", { m: 2 });
        box(-14.6, 5, s > 0 ? 19 : -23, 29.2, 0.4, 4, "marb", { m: 2 });
        for (let i = 0; i < 6; i++) pillar(s * 14.9, -20 + i * 8, 0.3, 5, "marb");
        for (const x of [-9, 0, 9]) if (x || s > 0) pillar(x, s * 19.4, 0.3, 5, "marb");
        bar([s * 14.6, 6.4, -18.8], [s * 14.6, 6.4, 18.8], 0.07, GOLD);
        bar([-14.4, 6.4, s * 19], [14.4, 6.4, s * 19], 0.07, GOLD);
        for (let z = -18; z < 19; z += 2) tubeq([[s * 14.6, 5.4, z], [s * 14.6, 6.4, z]], 0.035, "_w", { tint: GOLD }, 3);
        for (let x = -14; x < 15; x += 2) tubeq([[x, 5.4, s * 19], [x, 6.4, s * 19]], 0.035, "_w", { tint: GOLD }, 3);
      }
      face("w6", "s", 23, 0, 1.4, 9, 2.3, { em: 1.5 });
      face("w6", "n", -23, 0, 10.4, 11, 2.7, { em: 1.5 });
      face("door", "n", -23, 0, 0, 4, 4);
      // heels as ramps: the back of each one meets the balcony
      bigHeel(-8.7, -9.5, 1, 1.1);
      bigHeel(8.7, -9.5, 1, 1.1, [0.9, 0.05, 0.1], [0.1, 0.02, 0.04]);
      bigHeel(-8.7, 9.5, -1, 1.1, [0.95, 0.42, 0.6], [1.5, 0.05, 0.09]);
      bigHeel(8.7, 9.5, -1, 1.1);
      for (const s of [1, -1]) for (const q of [1, -1]) box(s > 0 ? 7.3 : -10.1, 4.55, q > 0 ? 14 : -19, 2.8, 0.45, 5, "plank", { m: 2 });
      // boxes by the wall, stacked by somebody in a hurry
      for (const [x, z, h] of [[12.4, -15, 1.1], [12.8, 1, 1.4], [-13, 2, 1.1], [-12.6, 16, 1.5], [12.4, 15, 1], [-12.8, -17, 1.2]]) {
        box(x - 1.4, 0, z - 0.8, 2.8, h, 1.6, "_w", { tint: [0.8, 0.05, 0.1], cell: 4 });
        box(x - 1.45, h, z - 0.85, 2.9, 0.3, 1.7, "_w", { tint: [0.13, 0.08, 0.1], cell: 4 });
      }
      for (const z of [-4, 4]) for (const s of [1, -1]) box(s * 5.4 - 0.9, 0, z - 0.9, 1.8, 0.7, 1.8, "rug", { m: 1.4 });
      // chandeliers. They hold
      for (const [x, z] of [[0, -8.5], [0, 8.5]]) {
        const y = 8.6;
        for (let i = 0; i < 10; i++) {
          const a = i * 0.6283,
            b = (i + 1) * 0.6283;
          tubeq([[x + Math.cos(a) * 2.2, y, z + Math.sin(a) * 2.2], [x + Math.cos(b) * 2.2, y, z + Math.sin(b) * 2.2]], 0.08, "_w", { tint: GOLD }, 4);
          tubeq([[x + Math.cos(a) * 2.2, y, z + Math.sin(a) * 2.2], [x, y + 2.6, z]], 0.03, "_w", { tint: GOLD }, 3);
          cone(x + Math.cos(a) * 2.2, y + 0.05, z + Math.sin(a) * 2.2, 0.13, 0.5, 4, "_w", { tint: [2, 1.4, 0.7], em: 1.6 });
          cone(x + Math.cos(a) * 1.3, y - 0.1, z + Math.sin(a) * 1.3, 0.09, -0.7, 4, "_w", { tint: [1.5, 1.2, 1.2], em: 1.2 });
        }
        W.halo.push([x, y, z, [1.6, 1, 0.5]]);
        tubeq([[x, y + 2.6, z], [x, 13.1, z]], 0.05, "_w", { tint: GOLD }, 4);
        box(-19, 13, z - 0.14, 38, 0.34, 0.28, "metal", { m: 1.4, cell: 5 });
        W.col[W.col.length - 1].nog = 1;
        rail(Array.from({ length: 11 }, (_, i) => [x + Math.cos(i * 0.6283) * 2.2, y + 0.1, z + Math.sin(i * 0.6283) * 2.2]));
        W.rails[W.rails.length - 1].edge = 1;
      }
      cable([-14.6, 8.6, -19], [14.6, 8.6, 19], 1.8, 1);
      cable([14.6, 8.6, -19], [-14.6, 8.6, 19], 2.4, 1);
      for (const x of [-14.6, 14.6]) for (const z of [-19, 19]) post(x, 5.4, z, 9, 0.1);
      for (const [x, y, z] of [[-10.5, 8.4, 0], [10.5, 8.4, 0], [0, 6.4, 0]]) chain(x, y, z, 13);
      bound(-18.9, 18.9, -22.9, 22.9);
    },
    sp: [[0, -19], [0, 20], [-12, -4], [12, -5], [-12, 8], [12, 6], [-17, 0], [17, 0], [6, -20], [-6, 19], [0, 0], [5, 2]],
    cams: [[0, 2.6, -21, 0, 4, 4], [-17, 11, -20, 4, 2, 4], [12.8, 3.4, 19.5, -6, 3, 0]],
  },
  // ---------------------------------------------------------------- everything here is on a hook or a belt
  meat: {
    n: "Meat Market",
    sky: "inside",
    spawn: [0, -21, 0],
    moon: [0.2, 0.7, 1],
    top: 12.4,
    hang: [-23, 23, 12, "metal"],
    build() {
      slab();
      for (const s of [1, -1]) for (let i = 0; i < 4; i++) glow(s * 12, 6.4, -18 + i * 12, 13, i % 2 ? [1.3, 0.12, 0.12] : [1.15, 1, 0.85]);
      glow(0, 3, 0, 11, [1.4, 0.1, 0.12]);
      floorT("wtile", -24, 24, -26, 26, 4, 3);
      for (const s of [1, -1]) {
        box(s > 0 ? 23 : -25, 0, -27, 2, 13, 54, "wtile", { m: 3, cell: 4 });
        box(-23, 0, s > 0 ? 25 : -27, 46, 13, 2, "wtile", { m: 3, cell: 4 });
        for (let i = 0; i < 4; i++) face("winB", s > 0 ? "w" : "e", s * 23, -18 + i * 12, 7.4, 6, 2.6, { str: 1 });
        face(s > 0 ? "w7" : "w5", s > 0 ? "s" : "n", s * 25, 0, 7.4, 9, 2.4, { em: 1.4 });
        face("shut", s > 0 ? "s" : "n", s * 25, -14, 0, 6, 4);
        face("gate", s > 0 ? "s" : "n", s * 25, 13, 0, 4, 4.4);
      }
      // belts. They run in a square and they do not care about you
      const belt = (x, z, w, d, vx, vz) => {
        box(x, 0, z, w, 0.85, d, "metal", { m: 1.4, top: "metal" });
        W.col[W.col.length - 1].belt = [vx, vz];
        const v = Math.abs(vx) + Math.abs(vz),
          along = vx ? w : d;
        // its own mesh, so the chevrons can crawl
        const q = { p: [], n: [], c: [], u: [], i: [] },
          sv = W.q;
        W.q = { belt: q };
        const a = [x + 0.12, 0.87, z + 0.12],
          b = [x + w - 0.12, 0.87, z + 0.12],
          c = [x + w - 0.12, 0.87, z + d - 0.12],
          e = [x + 0.12, 0.87, z + d - 0.12],
          O = vz > 0 ? [b, a, e, c] : vz < 0 ? [e, c, b, a] : vx > 0 ? [a, e, c, b] : [c, b, a, e];
        q4("belt", ...O, 1, along / 2.2);
        W.q = sv;
        const tx = W.tex.belt.clone();
        tx.needsUpdate = true;
        const m = mk(q, tx, { side: T3.DoubleSide });
        m.own = 1;
        W.obj.add(m);
        (W.belts = W.belts || []).push({ m, v: v / 2.2 });
      };
      W.belts = [];
      belt(-14, -13, 2.6, 26, 0, 9.5);
      belt(11.4, -13, 2.6, 26, 0, -9.5);
      belt(-11.4, 10.4, 22.8, 2.6, 9.5, 0);
      belt(-11.4, -13, 22.8, 2.6, -9.5, 0);
      // catwalk
      for (const s of [1, -1]) {
        box(s > 0 ? 17.6 : -21.4, 4.6, s > 0 ? -15 : -22, 3.8, 0.25, 37, "metal", { m: 1.6 });
        for (let z = s > 0 ? -14 : -21; z < (s > 0 ? 23 : 15); z += 7) box(s * 19.5 - 0.15, 0, z - 0.15, 0.3, 4.6, 0.3, "metal", { m: 1, cell: 9, nog: 1 });
        bar([s * 17.6, 5.9, s > 0 ? -14.8 : -21.8], [s * 17.6, 5.9, s > 0 ? 21.8 : 14.8], 0.06, [1.3, 0.9, 0.2]);
        for (let z = s > 0 ? -14.6 : -21; z < (s > 0 ? 22 : 15); z += 2.4) tubeq([[s * 17.6, 4.8, z], [s * 17.6, 5.9, z]], 0.04, "_w", { tint: [1.1, 0.75, 0.2] }, 3);
        stair(s > 0 ? 17.6 : -21.4, s > 0 ? 21.4 : -17.6, s > 0 ? -22 - 2.6 : 15, s > 0 ? -15 : 24.6, "z", s > 0 ? 0 : 4.8, s > 0 ? 4.8 : 0, "metal");
      }
      box(-17.6, 4.6, -1.6, 35.2, 0.25, 3.2, "metal", { m: 1.6 });
      for (const x of [-5.6, 5.6]) for (const z of [-1.4, 1.1]) box(x, 0, z, 0.3, 4.6, 0.3, "metal", { m: 1, cell: 9, nog: 1 });
      // the line: a loop of track, and what hangs from it
      const RX = 8.4,
        RZ = 7.2,
        LY = 9.4,
        per = 4 * (RX + RZ),
        at = (u) => {
          u = ((u % per) + per) % per;
          return u < 2 * RX ? [-RX + u, -RZ] : u < 2 * RX + 2 * RZ ? [RX, -RZ + u - 2 * RX] : u < 4 * RX + 2 * RZ ? [RX - (u - 2 * RX - 2 * RZ), RZ] : [-RX, RZ - (u - 4 * RX - 2 * RZ)];
        };
      for (const s of [1, -1]) {
        bar([-RX, LY, s * RZ], [RX, LY, s * RZ], 0.13, IRON);
        bar([s * RX, LY, -RZ], [s * RX, LY, RZ], 0.13, IRON);
        for (const z of [-RZ, RZ]) box(s * RX - 0.1, LY, z - 0.1, 0.2, 2.8, 0.2, "metal", { cell: 9, nog: 1 });
        box(-23, 12, s * RZ - 0.14, 46, 0.34, 0.28, "metal", { m: 1.4, cell: 5, nc: 1 });
      }
      for (let i = 0; i < 12; i++) {
        const hook = i % 3 === 0;
        mover(
          (t, m) => {
            const [x, z] = at(t * 2.4 + (i * per) / 12);
            m.p.set(x, LY, z);
            m.rx = 0.06 * Math.sin(t * 1.7 + i);
            m.rz = 0.06 * Math.sin(t * 1.4 + i * 2);
          },
          () => {
            tubeq([[0, 0, 0], [0, -1.1, 0]], 0.05, "_w", C_IRON, 4);
            if (hook) {
              tubeq([[0, -1.1, 0], [0, -3, 0]], 0.05, "_w", { tint: Redd }, 4);
              tubeq([[0, -2.9, 0], [0.1, -3.4, 0], [0.36, -3.5, 0], [0.5, -3.2, 0]], [0.08, 0.08, 0.05, 0.01], "_w", { tint: [1.4, 0.1, 0.14] }, 5);
              W.chains.push({ x: 0, y: -3.2, z: 0, cd: 0 });
            } else {
              // a side of something
              const s = 0.9 + (i % 4) * 0.1;
              loft(
                [[0, 0.1], [0.5, 0.42], [1.2, 0.36], [2, 0.6], [2.8, 0.66], [3.4, 0.4], [3.7, 0.05]].map(([d, r]) => Array.from({ length: 8 }, (_, k) => [Math.cos(k * 0.8976) * r * s, -1.1 - d * s, Math.sin(k * 0.8976) * r * 0.62 * s])),
                "flesh",
                { uw: 0.3, vh: 0.4 },
              );
              for (let k = 0; k < 5; k++) tubeq([[-0.5 * s, -2.9 - k * 0.26, 0.2], [0, -2.8 - k * 0.26, 0.42 * s], [0.5 * s, -2.9 - k * 0.26, 0.2]], 0.045, "bone", {}, 3);
            }
          },
          { per: per / 2.4 },
        );
      }
      // stalls and blocks
      for (const [x, z, w, d, h] of [[-3, -7.4, 6, 1.6, 1.15], [-3, 5.8, 6, 1.6, 1.15], [-7.6, -3.4, 1.6, 6.8, 1.15], [6, -3.4, 1.6, 6.8, 1.15], [-3, -20, 2.2, 1.4, 1.1], [3, 19, 2.6, 1.4, 1.1]]) box(x, 0, z, w, h, d, "plank", { m: 1.6, top: "flesh", mt: 3 });
      awning(-17, 3.6, 21, 9, -2.6);
      awning(8, 3.6, -21, 9, 2.6);
      box(-17, 0, 20.6, 9, 1.1, 1.2, "wood", { m: 1.6 });
      box(8, 0, -21.8, 9, 1.1, 1.2, "wood", { m: 1.6 });
      box(-17, 0, 22.4, 9, 3.7, 0.5, "plank", { m: 2 });
      box(8, 0, -22.9, 9, 3.7, 0.5, "plank", { m: 2 });
      still("saw", -4, 1.2, 6.6, 0.5, 1.2);
      eye3("s", 25, -4, 4, 1.2, "flesh");
      cable([-17.6, 9.2, -20], [17.6, 9.2, -4], 1.6, 1);
      cable([17.6, 9.2, 20], [-17.6, 9.2, 4], 1.6, 1);
      for (const [x, z] of [[-17.6, -20], [17.6, -4], [17.6, 20], [-17.6, 4]]) post(x, 4.8, z, 9.5, 0.1);
      for (const [x, y, z] of [[0, 7.4, -17], [0, 7.4, 17]]) chain(x, y, z, 12);
      for (const [x, y, z] of [[-20, 8, -8], [20, 8, 8], [-4, 9, -21], [5, 9, 21]]) chain(x, y, z, 12, 0);
      bound(-22.9, 22.9, -24.9, 24.9);
    },
    sp: [[0, -21], [0, 21], [-19.5, -10], [19.5, 10], [-16, 0], [16, 2], [0, -9.6], [0, 9], [-9.6, -18], [10, 17], [20, -20], [-20, 20]],
    cams: [[-2, 3, -23, 3, 4, 6], [-20, 10.4, -20, 4, 1, 4], [15.6, 3, 16, -4, 5, -3]],
  },
});
MAPK.push("arena", "hollow", "yard", "shoes", "meat");
