// games.js: The Games. One arena under a dome, 116 m across, no gaps in the floor. A plaza in the middle and five districts round it:
// the Keep (north), the Shrine (east), the Thorn Garden (south east), the Cargo yard (south west) and the Vein (west).
// Spacing after grok maps/design-bible: decks at 3.6 and 7.2, one walkway joins all five, every open edge has a railing you can ride.
// Rails: 1 the high ring, 2 the low ring round the plaza, 3 a way down from every district, 4 the twin line across the south. Then the dragon
"use strict";
{
  const TAU = Math.PI * 2, A1 = 3.6, A2 = 7.2, H = 58;
  const RED = [1.3, 0.09, 0.13], IRON = [0.24, 0.19, 0.27], BONE = [1.05, 0.9, 0.75], GOLD = [1.4, 0.95, 0.4];
  const sm = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const tube = (P, r, t, m = 5) => tubeq(P, r, "_w", { tint: t }, m);
  const line = (P, t = RED, r = 0.1) => { tube(P, r, t); rail(P); const q = W.rails[W.rails.length - 1]; q.held = 1; return q; };
  // a smooth line through a few points
  const curve = (P, shut, step = 1.3) => {
    const c = new T3.CatmullRomCurve3(P.map((p) => V3(...p)), !!shut, "centripetal"), n = Math.round(c.getLength() / step);
    return c.getSpacedPoints(n).map((v) => [v.x, v.y, v.z]);
  };
  const solid = (x0, y0, z0, x1, y1, z1, o = {}) => W.col.push({ x0, y0, z0, x1, y1, z1, nog: 1, thin: Math.min(x1 - x0, z1 - z0) < 0.45, ...o });
  const pole = (x, y0, z, y1, r = 0.16, t = IRON) => { tube([[x, y0, z], [x, y1, z]], r, t, 6); solid(x - r, y0, z - r, x + r, y1, z + r, { thin: 1 }); };

  let DECKS = [], STAIRS = [];
  // a floor on legs, or a solid block when o.fill. sty is the railing that goes round its open sides
  const deck = (x0, x1, z0, z1, y, sty, tex, o = {}) => {
    const th = o.fill ? y - (o.base || 0) : 0.45;
    box(x0, y - th, z0, x1 - x0, th, z1 - z0, o.side || tex, { m: o.m || 2.6, top: tex, mt: o.mt || 3, cell: 3 });
    DECKS.push({ x0, x1, z0, z1, y, sty });
    if (o.fill || o.bare) return;
    const nx = Math.max(1, Math.round((x1 - x0 - 1) / 8)), nz = Math.max(1, Math.round((z1 - z0 - 1) / 8)), l = o.leg || IRON;
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      if (i > 0 && i < nx && j > 0 && j < nz) continue;
      const x = lerp(x0 + 0.4, x1 - 0.4, i / nx), z = lerp(z0 + 0.4, z1 - 0.4, j / nz), f = o.base || 0;
      if (STAIRS.some((s) => x > s.x0 - 0.6 && x < s.x1 + 0.6 && z > s.z0 - 0.6 && z < s.z1 + 0.6)) continue;
      box(x - 0.28, f, z - 0.28, 0.56, y - th - f, 0.56, o.legT || "metal", { m: 1.4, tint: o.legC });
    }
  };
  // stairs with a rail to ride down each side
  const steps = (x0, x1, z0, z1, a, y0, y1, tex, base = 0) => {
    stair(x0, x1, z0, z1, a, y0, y1, tex, base);
    STAIRS.push({ x0, x1, z0, z1, a, y0, y1 });
    for (const s of [0, 1]) {
      const P = a === "z" ? (u) => [s ? x1 + 0.12 : x0 - 0.12, lerp(y0, y1, u) + 0.92, lerp(z0, z1, u)] : (u) => [lerp(x0, x1, u), lerp(y0, y1, u) + 0.92, s ? z1 + 0.12 : z0 - 0.12];
      line([P(0), P(0.5), P(1)], RED, 0.075);
      for (let i = 0; i <= 4; i++) { const p = P(i / 4); tube([[p[0], p[1] - 0.95, p[2]], p], 0.045, IRON, 4); }
    }
  };
  // every edge that ends over a drop gets a railing, all of it: no holes
  const railings = () => {
    const st = 0.25;
    let n = 0;
    for (const d of DECKS) for (const [ax, s] of [["x", 1], ["x", -1], ["z", 1], ["z", -1]]) {
      const u0 = ax === "x" ? d.z0 : d.x0, u1 = ax === "x" ? d.z1 : d.x1, e = ax === "x" ? (s > 0 ? d.x1 : d.x0) : s > 0 ? d.z1 : d.z0, at = (o, u) => (ax === "x" ? [e + s * o, u] : [u, e + s * o]);
      const open = (u) => {
        const [ox, oz] = at(0.35, u), [ix, iz] = at(-0.25, u);
        // a wall or the side of a staircase there is no drop: a rail along it ran her into the steps
        if (W.col.some((b) => ox > b.x0 && ox < b.x1 && oz > b.z0 && oz < b.z1 && b.y0 < d.y + 0.6 && b.y1 > d.y + 1.2)) return false;
        return MEND.floor(ox, oz, d.y + 0.7) < d.y - 0.7 && MEND.floor(ix, iz, d.y + 3) < d.y + 0.2;
      };
      let a = null;
      const N = Math.round((u1 - u0) / st);
      for (let i = 0; i <= N; i++) {
        const o = i < N && open(u0 + (i + 0.5) * st);
        if (o && a === null) a = u0 + i * st;
        if (!o && a !== null) {
          const b = u0 + i * st;
          if (b - a > 0.4) { MEND.fence(...at(-0.1, a), ...at(-0.1, b), d.y, d.sty, b - a < 3 ? 0 : undefined); n++; }
          a = null;
        }
      }
    }
    return n;
  };
  const hedge = (x0, z0, w, d, h = 2.1) => box(x0, 0, z0, w, h, d, "hedge", { m: 2, top: "hedge", mt: 2, tint: [2, 4.4, 1.6] });
  const wall = (x0, z0, w, d, h, tex = "stone", tint) => box(x0, 0, z0, w, h, d, tex, { m: 2, tint });
  const crate = (x0, z0, w, d, y, h, t) => {
    box(x0, y, z0, w, h, d, "shut", { m: 1.8, top: "metal", mt: 2, tint: t });
    for (const x of [x0, x0 + w - 0.16]) for (const z of [z0, z0 + d - 0.16]) box(x, y, z, 0.16, h, 0.16, "_w", { nc: 1, tint: IRON });
  };

  const C_RED = [1.5, 0.42, 0.42], C_BONE = [1.25, 1.1, 0.95], C_DARK = [0.55, 0.5, 0.62], C_RUST = [1.35, 0.72, 0.4];

  // the light first: the ground is painted with it
  const lights = () => { for (const l of [
    [-10, 2.5, -35, 11, [1.3, 0.7, 0.4]], [10, 2.5, -35, 11, [1.3, 0.7, 0.4]], [-28, 2.5, -35, 12, [1.2, 0.6, 0.4]], [28, 2.5, -35, 12, [1.2, 0.6, 0.4]], [0, 3, -28, 13, [1.2, 0.7, 0.5]],
    [0, 10, -48, 15, [1.5, 0.4, 0.3]],
    [40, 6.5, -7, 13, [1.5, 0.65, 0.25]],
    [40, 6.5, 7, 13, [1.5, 0.65, 0.25]],
    [49, 10, 0, 12, [1.5, 0.6, 0.25]],
    [30, 3, 0, 12, [1.4, 0.4, 0.2]],
    [51, 1.8, 0, 12, [1.2, 0.4, 0.2]],
    [47, 6.6, 43, 13, [0.7, 1.1, 0.5]],
    [17, 6.4, 42, 12, [0.7, 1.1, 0.5]],
    [30, 2.6, 31, 13, [1.1, 0.3, 0.4]],
    [28, 2.2, 53, 11, [0.6, 0.9, 0.5]],
    [50, 10, 50, 11, [1.3, 0.8, 0.4]],
    [8, 3, 46, 11, [0.6, 0.9, 0.5]],
    [-46, 7, 37, 13, [1.5, 0.8, 0.3]],
    [-18, 7, 37, 13, [1.5, 0.8, 0.3]],
    [-33, 2.4, 45, 14, [1.4, 0.5, 0.25]],
    [-36, 7, 52, 12, [1.4, 0.7, 0.3]],
    [-46, 10, 52, 11, [1.4, 0.7, 0.3]],
    [-10, 3, 50, 12, [1.2, 0.4, 0.3]],
    [0, 7, 0, 22, [1.6, 0.8, 0.5]],
    [-17, 5, -17, 13, [1.4, 0.4, 0.35]],
    [-17, 5, 17, 13, [1.4, 0.4, 0.35]],
    [17, 5, -17, 13, [1.4, 0.4, 0.35]],
    [17, 5, 17, 13, [1.4, 0.4, 0.35]],
    [30, 6.5, -41, 13, [1.4, 0.55, 0.25]],
    [47, 10, -45, 12, [1.4, 0.5, 0.2]],
    [28, 2.2, -50, 12, [1.2, 0.25, 0.3]],
    [20, 5, -30, 15, [0.9, 0.8, 1.1]],
    [44, 5, -30, 15, [0.9, 0.8, 1.1]],
    [-42, 6.6, 5, 13, [1.5, 0.25, 0.3]],
    [-46, 1.8, 14, 13, [1.3, 0.15, 0.25]],
    [-28, 3, 14, 11, [1.3, 0.2, 0.28]],
    [34, 5, 16, 14, [1.4, 0.7, 0.35]],
    [-30, 6.5, -41, 13, [1.4, 0.55, 0.25]],
    [-47, 10, -45, 12, [1.4, 0.5, 0.2]],
    [-28, 2.2, -50, 12, [1.2, 0.25, 0.3]],
    [-20, 5, -30, 15, [0.9, 0.8, 1.1]],
    [-44, 5, -30, 15, [0.9, 0.8, 1.1]],
    [-42, 6.6, -5, 13, [1.5, 0.25, 0.3]],
    [-46, 1.8, -14, 13, [1.3, 0.15, 0.25]],
    [-28, 3, -14, 11, [1.3, 0.2, 0.28]],
    [34, 5, -16, 14, [1.4, 0.7, 0.35]],
    [34, 5, 34, 16, [0.8, 1.2, 0.6]],
    [-32, 5, 30, 16, [1.4, 0.75, 0.3]],
  ]) glow(...l); };

  const keep = () => {
    floorT("moss", -57, 57, -57, -22, 6, 4, 0.02, { tint: [1.7, 2.2, 1.2] }); floorT("cob", -13, 13, -44, -22, 5, 4, 0.03);
    // the wall across the north, the seat in its middle, a tower at each end
    steps(-17, -13, -38, -31.8, "z", A1, 0, "stone"); steps(13, 17, -38, -31.8, "z", A1, 0, "stone");
    deck(-42, 42, -44, -38, A1, "stone", "cob", { side: "stone", legT: "stone" });
    deck(-9, 9, -54, -44, A2, "stone", "cob", { fill: 1, side: "dark" });
    for (const s of [1, -1]) {
      const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
      deck(...X(9, 22), -52, -44, A1, "stone", "cob", { fill: 1, side: "stone" });
      steps(...X(9, 15.2), -50.5, -47, "x", s > 0 ? A2 : A1, s > 0 ? A1 : A2, "stone", A1);
      deck(...X(42, 53), -53, -38, A2, "stone", "cob", { fill: 1, side: "dark" });
      steps(...X(35.8, 42), -43.6, -41, "x", s > 0 ? A1 : A2, s > 0 ? A2 : A1, "stone", A1);
      // spires behind, out of play
      for (const [x, z, h] of [[53.6, -55, 12], [40, -55, 9], [11, -56, 14]]) { cyl(s * x, 0, z, 1.5, h, 8, "dark", { uw: 2 }); cone(s * x, h, z, 1.9, 5, 8, "_w", { tint: [0.2, 0.05, 0.09], r1: 0.05 }); solid(s * x - 1.2, 0, z - 1.2, s * x + 1.2, h, z + 1.2); }
     
      face("rose", "s", -43.9, s * 6.6, 4.3, 2.4, 2.4, { str: 1, em: 1.3 });
      wall(s > 0 ? 24 : -31, -29.6, 7, 1.4, 2.1); wall(s > 0 ? 44 : -50, -32, 6, 1.4, 1.35);
    }
   
  };

  const shrine = () => {
    floorT("plank", 22, 57, -22, 22, 5, 4, 0.02);
    steps(45, 49, -16.2, -10, "z", 0, A1, "wood"); steps(45, 49, 10, 16.2, "z", A1, 0, "wood");
    steps(38, 44, -2, 2, "x", A1, A2, "wood", A1);
    deck(32, 55, -10, 10, A1, "red", "plank", { side: "redw", legT: "redw", bare: 0 });
    deck(44, 54, -6, 6, A2, "red", "plank", { side: "redw", legT: "redw", base: A1 });
    // the roof over the high floor
    for (const x of [44.6, 53.4]) for (const z of [-5.4, 5.4]) box(x - 0.2, A2, z - 0.2, 0.4, 4.6, 0.4, "redw", { m: 1 });
    cone(49, A2 + 4.5, 0, 8.6, 3.4, 4, "tile", { uw: 2 });
    // the gate you walk through from the plaza
    for (const z of [-5, 5]) { cyl(27, 0, z, 0.34, 8.8, 10, "redw", { uw: 1 }); solid(26.7, 0, z - 0.3, 27.3, 8.8, z + 0.3); }
    box(26.7, 7.3, -6, 0.6, 0.5, 12, "redw", { m: 1 }); box(26.5, 8.6, -7, 1, 0.6, 14, "redw", { m: 1 });
    for (const [x, z] of [[33, -9], [33, 9], [54, -9], [54, 9]]) { tube([[x, A1, z], [x, A1 + 2.6, z]], 0.07, IRON); W.halo.push([x, A1 + 2.7, z, [1.6, 0.6, 0.2]]); cone(x, A1 + 2.4, z, 0.3, 0.6, 6, "_w", { tint: [1.8, 0.7, 0.25], r1: 0.3, em: 1.4 }); }
   
    wall(26, -18, 1.4, 6, 2.1, "redw"); wall(26, 12, 1.4, 6, 2.1, "redw");
  };

  const garden = () => {
    floorT("moss", 2, 57, 22, 57, 5, 4, 0.02, { tint: [1.3, 2.7, 1.1] });
    steps(50, 54, 33.8, 40, "z", 0, A1, "stone"); steps(31.8, 38, 51, 54.5, "x", 0, A1, "stone");
    steps(15, 19, 29.8, 36, "z", 0, A1, "stone");
    deck(38, 56, 40, 56, A1, "iron", "moss", { fill: 1, side: "stone" });
    deck(12, 22, 36, 48, A1, "iron", "moss", { fill: 1, side: "stone" });
    deck(22, 38, 43, 46, A1, "iron", "cob", { side: "stone", legT: "stone" });
    // a summer house to climb
    deck(46, 54, 46, 54, A2, "iron", "plank", { side: "stone", legT: "stone", base: A1 });
    steps(39.8, 46, 50, 53, "x", A1, A2, "stone", A1);
    // thorns: thick stems that arch over the paths, too high to bump into
    for (const [x, z, a] of [[27, 34, 0], [45, 28, 1], [31, 48.5, 0]]) {
      const P = (u) => { const k = (u - 0.5) * 9, y = 6.4 * Math.sin(u * Math.PI); return a ? [x + k * 0.2, y, z + k] : [x + k, y, z + k * 0.2]; };
      const S = Array.from({ length: 15 }, (_, i) => P(i / 14));
      tube(S, S.map((_, i) => 0.3 - Math.abs(i - 7) * -0.012), [0.12, 0.07, 0.1], 6);
      S.forEach((p, i) => { if (i % 2 && p[1] > 2.4) cone(p[0], p[1] + 0.2, p[2], 0.12, 0.6, 4, "_w", { tint: [0.5, 0.05, 0.1], r1: 0.01 }); });
      for (const p of [S[0], S[14]]) solid(p[0] - 0.35, 0, p[2] - 0.35, p[0] + 0.35, 2, p[2] + 0.35);
    }
    hedge(24, 26, 8, 1.6); hedge(38, 26, 1.6, 7); hedge(6, 27, 1.6, 7, 1.35); hedge(26, 38.5, 7, 1.5); hedge(49, 24.5, 6, 1.6, 1.35); hedge(4, 52, 7, 1.5); hedge(17, 52.5, 8, 1.5, 1.35);
   
  };

  const cargo = () => {
    floorT("tar", -57, 2, 22, 57, 6, 4, 0.02);
    steps(-51, -47, 27.8, 34, "z", 0, A1, "metal"); steps(-20, -16, 27.8, 34, "z", 0, A1, "metal");
    steps(-28, -21.8, 50, 53, "x", A1, 0, "metal");
    const stack = (x0, x1, z0, z1, y, base, tints) => {
      const nx = Math.round((x1 - x0) / 12) || 1, nz = Math.round((z1 - z0) / 3), h = (y - base) / 2;
      let k = 0;
      for (let l = 0; l < 2; l++) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) crate(lerp(x0, x1, i / nx), lerp(z0, z1, j / nz), (x1 - x0) / nx, (z1 - z0) / nz, base + l * h, h, tints[k++ % tints.length]);
      DECKS.push({ x0, x1, z0, z1, y, sty: "yellow" });
    };
    stack(-52, -40, 34, 40, A1, 0, [C_RED, C_DARK, C_BONE]);
    stack(-24, -12, 34, 40, A1, 0, [C_DARK, C_RUST, C_RED]);
    stack(-52, -28, 49, 55, A1, 0, [C_BONE, C_RED, C_DARK, C_RUST, C_DARK]);
    stack(-52, -40, 49, 55, A2, A1, [C_RED, C_RUST, C_DARK]);
    steps(-40, -33.8, 49.6, 52, "x", A2, A1, "metal", A1);
    deck(-40, -24, 36, 39, A1, "yellow", "grate", { side: "metal" });
    // the crane and the box it carries to and fro. You can ride it from one stack to the other
    for (const x of [-55, -10]) { for (const z of [41.6, 47.4]) { box(x - 0.35, 0, z - 0.35, 0.7, 12, 0.7, "metal", { m: 1.4, tint: C_RUST }); } box(x - 0.4, 11.6, 41, 0.8, 0.7, 7, "metal", { m: 1.4, tint: C_RUST }); }
    box(-56, 12.2, 44.05, 47, 0.7, 0.9, "metal", { m: 1.6, tint: C_RUST });
    mover((t, m) => { m.p.set(-33 + 11 * Math.sin((t * TAU) / 20), 0, 44.5); }, () => {
      crate(-3, -1.5, 6, 3, 2.4, 1.8, C_RED);
      for (const x of [-2.6, 2.6]) tube([[x, 4.2, 0], [x * 0.2, 11.8, 0]], 0.04, IRON, 3);
      box(-0.8, 11.7, -0.6, 1.6, 0.5, 1.2, "metal", { nc: 1, m: 1, tint: C_RUST });
    }, { per: 20 });
    crate(-34, 26, 6, 2.6, 0, 1.35, C_BONE); crate(-9, 26, 2.6, 6, 0, 2.2, C_RUST); crate(-8, 50, 6, 2.6, 0, 2.2, C_DARK);
   
    // over the top of the yard and into the garden: the walk between south west and south east
    deck(-12, 12, 37, 40, A1, "steel", "grate", { side: "metal" });
  };

  const vein = () => {
    floorT("flesh", -57, -22, -22, 22, 5, 4, 0.02);
    steps(-39, -35, -14.2, -8, "z", 0, A1, "bone"); steps(-39, -35, 8, 14.2, "z", A1, 0, "bone");
    deck(-52, -31, -8, 8, A1, "bone", "flesh", { side: "flesh", legT: "bone" });
    steps(-31, -24.8, -2, 2, "x", A1, 0, "bone");
    // the ribs, and the spine they carry
    for (const x of [-54, -47, -40.2, -32.5]) {
      const P = Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * Math.PI; return [x + Math.sin(a) * 0.5, 7.8 * Math.sin(a) ** 0.8, -13.4 * Math.cos(a)]; });
      tube(P, P.map((_, i) => 0.2 + 0.2 * Math.abs(i - 10) / 10), BONE, 6);
      for (const s of [1, -1]) solid(x - 0.35, 0, s * 13.3 - 0.45, x + 0.5, 3, s * 13.3 + 0.45);
    }
    for (const s of [1, -1]) {
     
      wall(-29, s > 0 ? 12 : -18, 1.4, 6, 2.1, "flesh"); wall(-54, s > 0 ? 17 : -18.4, 7, 1.4, 1.35, "bone");
    }
  };

  // the walkways between them. With the south one this makes a full lap at 3.6 without touching the ground
  const walks = () => {
    deck(39, 42, -38, -10, A1, "stone", "cob", { side: "stone", legT: "stone" });
    deck(39, 42, 10, 40, A1, "red", "plank", { side: "redw", legT: "redw" });
    deck(-44, -41, 8, 34, A1, "steel", "grate", { side: "metal" });
    deck(-44, -41, -38, -8, A1, "bone", "bone", { side: "bone", legT: "bone" });
  };

  const plaza = () => {
    floorT("cob", -22, 22, -22, 22, 5, 4, 0.02);
   
    for (const [x, z] of [[-17, -17], [17, -17], [-17, 17], [17, 17]])
    // the wheel everybody starts round
    mover((t, m) => { m.p.set(0, 0, 0); m.ry = (t * 0.17) % TAU; }, () => {
      cyl(0, 0, 0, 10, 0.3, 32, "stone", { uw: 4 });
      for (let i = 0; i < 32; i++) { const a = (i / 32) * TAU, b = ((i + 1) / 32) * TAU; q4(i % 2 ? "stone" : "metal", [Math.cos(b) * 10, 0.31, Math.sin(b) * 10], [Math.cos(a) * 10, 0.31, Math.sin(a) * 10], [0, 0.31, 0], [0, 0.31, 0]); }
      for (const [a, b] of [[0.96, 0.28], [0.83, 0.56], [0.7, 0.71], [0.56, 0.83], [0.28, 0.96]]) W.col.push({ x0: -10 * a, y0: 0, z0: -10 * b, x1: 10 * a, y1: 0.3, z1: 10 * b });
    }, { per: TAU / 0.17 });
    box(-2.2, 0.3, -2.2, 4.4, 1, 4.4, "stone", { m: 2, top: "metal" });
    cyl(0, 1.3, 0, 0.5, 12.4, 10, "metal", { uw: 1, r1: 0.3 }); solid(-0.4, 1.3, -0.4, 0.4, 13.7, 0.4);
    W.halo.push([0, 14, 0, [2, 0.25, 0.3]]);
    // two rings that turn and dip round the mast, hung from it by spokes
    for (const [R, y, tilt, sp, top] of [[8.5, 6.4, 1.5, 0.3, 10], [14.5, 9, 1.8, -0.22, 13.5]]) {
      mover((t, m) => { m.p.set(0, 0, 0); m.ry = (t * sp) % TAU; }, () => {
        const P = Array.from({ length: 73 }, (_, i) => { const a = (i / 72) * TAU; return [Math.cos(a) * R, y + tilt * Math.sin(a), Math.sin(a) * R]; });
        line(P, R > 10 ? RED : GOLD, 0.11).ck = 1;
        for (let i = 0; i < 6; i++) tube([P[i * 12], [0, top, 0]], 0.035, IRON, 3);
      }, { per: TAU / Math.abs(sp), turn: 1 });
    }
    // broken walls near every way in, so nobody starts in the open
    for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const B = (x, z, w, d, h, t = "stone") => box(a > 0 ? x : -x - w, 0, b > 0 ? z : -z - d, w, h, d, t, { m: 2 });
      B(12.4, 15.8, 4.6, 1, 3.4); B(15.9, 12.2, 1.1, 3.6, 2.3); B(12.4, 15.6, 1, 1.4, 4.6); B(10.6, 19.8, 1.1, 1.1, 5.4); B(19.8, 5.6, 1.1, 1.1, 5.4);
    }
    // a row of columns with the lintel still on, before the keep and behind the start
    for (const s of [1, -1]) { for (const z of [-24.6, -29.4]) box(s * 6 - 0.55, 0, z - 0.55, 1.1, 5, 1.1, "stone", { m: 1.6 }); box(s * 6 - 0.65, 5, -30, 1.3, 0.7, 6, "stone", { m: 1.6 }); box(s * 6 - 0.4, 0, -28.6, 0.8, 1.35, 3.2, "stone", { m: 1.6 }); }
    for (const s of [1, -1]) { box(s * 9.6 - 1.9, 0, -22.6, 3.8, 2.2, 1, "stone", { m: 2 }); }
    // cover: a tall piece and a low piece each way
    for (let q = 0; q < 4; q++) { const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][q], at = (u, v, w, d, h) => { const x = c * u - s * v, z = s * u + c * v, W_ = c ? w : d, D = c ? d : w; box(x - W_ / 2, 0, z - D / 2, W_, h, D, "stone", { m: 2 }); }; if (q === 1) at(19, 0, 1.3, 4, 1.35); else { at(18.5, 9, 1.3, 3.4, 2.1); at(18.5, -9, 1.3, 3, 1.35); } }
  };

  // rounded square, y from the angle
  const ringP = (h, r, y, zo = 0) => {
    const P = [], a = h - r;
    for (const [cx, cz, q] of [[a, a, 0], [-a, a, 1], [-a, -a, 2], [a, -a, 3]]) for (let i = 0; i <= 14; i++) { const t = (q + i / 14) * (Math.PI / 2), x = cx + Math.cos(t) * r, z = cz + Math.sin(t) * r; P.push([x, 0, z]); }
    P.push([...P[0]]);
    const D = [];
    for (let i = 0; i < P.length - 1; i++) { const A = P[i], B = P[i + 1], n = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[2] - A[2]) / 1.6)); for (let j = 0; j < n; j++) D.push([lerp(A[0], B[0], j / n), 0, lerp(A[2], B[2], j / n)]); }
    D.push([...D[0]]);
    for (const p of D) { p[1] = y((1 + Math.cos(4 * Math.atan2(p[2], p[0]))) / 2); p[2] += zo; }
    return D;
  };
  // the ways in: nothing stands in these
  const LANES = [[-3, 3, -38, -14], [14, 32, -3, 3], [-26, -14, -3, 3], [13, 21, 14, 32], [-22, -14, 14, 30], [-6, 2, 14, 37], [22, 38, -23, -19], [-38, -22, -23, -19], [22, 38, 21, 25], [-38, -22, 21, 25]];
  const lane = (x, z, r) => LANES.some((l) => x > l[0] - r && x < l[1] + r && z > l[2] - r && z < l[3] + r);
  // something to stand under a rail: a post to one side of it with an arm, on whatever floor is there
  const prop_ = (P, every, side) => {
    let l = every / 2;
    for (let i = 1; i < P.length - 1; i++) {
      const a = P[i - 1], b = P[i], c = P[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]);
      l += L;
      if (l < every) continue;
      const dx = (c[0] - a[0]), dz = c[2] - a[2], k = Math.hypot(dx, dz) || 1;
      for (const s of [side, -side]) {
        const x = b[0] - (dz / k) * s * 1.5, z = b[2] + (dx / k) * s * 1.5, f = MEND.floor(x, z, b[1] - 1);
        if (f < -1 || (f < 1 && lane(x, z, 0)) || STAIRS.some((q) => x > q.x0 - 0.8 && x < q.x1 + 0.8 && z > q.z0 - 0.8 && z < q.z1 + 0.8)) continue;
        if (MEND.hit(x - 0.5, f + 0.2, z - 0.5, x + 0.5, b[1] - 0.2, z + 0.5)) continue;
        if (W.rails.some((r) => r.p.some((v) => Math.hypot(v.x - x, v.z - z) < 1.1 && v.y > f && v.y < b[1] + 0.3))) continue;
        pole(x, f, z, b[1] - 0.45, 0.13);
        tube([[x, b[1] - 1.1, z], [b[0], b[1] - 0.12, b[2]]], 0.07, IRON, 4);
        l = 0;
        break;
      }
    }
  };

  const routes = () => {
    // 1 the high ring: over the wall, the shrine, the yard and the ribs. High in the middle of each side, low at the corners
    const hi = ringP(36.5, 15, (k) => lerp(7.3, 10.4, sm(k)));
    line(hi, RED, 0.12).ck = 1; prop_(hi, 13, 1);
    // 2 the low ring, just out from the plaza
    const lo = ringP(23.4, 11, (k) => lerp(2.7, 5.6, sm(k)));
    line(lo, GOLD, 0.1).ck = 1; prop_(lo, 11, -1);
    // 3 a way down out of every district into the plaza. The last metres run flat at the place you land
    const down = (P) => { const q = curve(P); line(q, RED, 0.1); prop_(q, 10, 1); for (const p of [q[0], q[q.length - 1]]) { const f = MEND.floor(p[0], p[2], p[1] - 0.3); if (p[1] - f < 2) tube([[p[0], f, p[2]], p], [0.16, 0.09], IRON, 6); } return q; };
    for (const s of [1, -1]) down([[s * 1.7, 8.1, -44.6], [s * 1.7, 7.9, -40], [s * 1.7, 6.7, -34], [s * 1.7, 3.5, -23.5], [s * 1.7, 1.5, -17], [s * 1.7, 1.2, -13]]);
    down([[44.6, 8.1, -4.4], [40, 7.9, -4.4], [33, 6.6, -4.4], [23.5, 3.4, -4], [17, 1.5, -3.4], [13, 1.2, -3.2]]);
    // the spine of the ribs
    down([[-55, 8.05, 0], [-47, 8.05, 0], [-39.5, 8.05, 0], [-32.5, 8, 0], [-23.5, 3.4, 0.6], [-17, 1.5, 1.2], [-13, 1.2, 1.4]].map((p) => [p[0], p[1], p[2] + 0]));
    down([[-14, 4.6, 38.6], [-14, 4.5, 34], [-13.2, 3.2, 29], [-10, 1.7, 23.4], [-7, 1.2, 17.5], [-5.4, 1.2, 13.4]]);
    down([[13.6, 4.6, 41], [13, 4.5, 35], [12.2, 3.2, 29], [9.4, 1.7, 23.4], [6.8, 1.2, 17.5], [5.4, 1.2, 13.4]]);
    // 4 twin lines across the south, high stack to summer house. 3.3 apart: hop from one to the other
    const twin = [0, 1].map((i) => curve([[-41.5, 8.2, 54 - i * 2.4], [-34, 8.4, 55.4 - i * 3.3], [-10, 6.4, 55.4 - i * 3.3], [10, 6.4, 55.4 - i * 3.3], [30, 8.2, 55 - i * 3.3], [42, 8.5, 53.4 - i * 2.6], [48, 8.4, 53 - i * 2.4]]));
    twin.forEach((t, i) => line(t, i ? GOLD : RED, 0.1));
    for (const x of [-26, -12, 2, 15, 28]) {
      const y = twin[0].reduce((b, p) => (Math.abs(p[0] - x) < Math.abs(b[0] - x) ? p : b))[1], f = Math.max(0, MEND.floor(x, 56.9, y - 1));
      pole(x, f, 56.9, y + 2.9, 0.2);
      tube([[x, y + 2.7, 56.9], [x, y + 2.7, 51.6]], 0.11, IRON, 5);
      for (const z of [55.4, 52.1]) { const p = twin[z > 54 ? 0 : 1].reduce((b, v) => (Math.abs(v[0] - x) < Math.abs(b[0] - x) ? v : b)); tube([[x, y + 2.7, p[2]], [p[0], p[1], p[2]]], 0.04, IRON, 3); }
    }
  };

  // ------------------------------------------------------------------ what grows and lies about, a bit of every map in every district
  const HILLS = [];
  const rise = (x, z) => { let y = 0; for (const r of HILLS) { const t = 1 - Math.hypot(x - r.cx, z - r.cz) / r.R; if (t > 0) y = Math.max(y, r.y0 + r.h * hillT(t)); } return y; };
  const hill = (x, z, R, h, tex, tint) => {
    const n = 20, m = 7, r = { a: "c", nr: 1, n, dm: 1, cx: x, cz: z, R, h, lx: 0, lz: 0, y0: 0, y1: h, b: 0, x0: x - R, x1: x + R, z0: z - R, z1: z + R };
    W.ramps.push(r); HILLS.push(r);
    const P = (i, j) => { const a = (i / n) * TAU, k = 1 - j / m; return [x + Math.cos(a) * R * k, 0.03 + h * hillT(j / m), z + Math.sin(a) * R * k]; };
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) q4(tex, P(i + 1, j), P(i, j), P(i, j + 1), P(i + 1, j + 1), 0.8, 0.6, { tint });
  };
  // a round bush of leaves
  const ball = (x, y, z, r, tex, tint, sq = 0.8) => { const P = [], Q = []; for (let i = 0; i <= 5; i++) { const a = -0.9 + (i / 5) * 2.45; P.push([x, y + r * sq * (Math.sin(a) + 0.8), z]); Q.push(Math.max(0.03, r * Math.cos(a))); } tubeq(P, Q, tex, { tint }, 8); };
  const PINK = [6.5, 3.2, 2.6], MAPLE = [7.5, 2.2, 0.8], LEAF = [2.2, 5.2, 1.6], DEEP = [2.6, 4.4, 1.9];
  // everything takes x, y, z and a chance r()
  const KIT = {
    bush: [1.1, 1.5, (x, y, z, r, o) => { ball(x, y - 0.1, z, 0.95, "hedge", o.leaf || LEAF); ball(x + 0.7, y - 0.1, z + 0.3, 0.6, "hedge", o.leaf || LEAF); if (r() < 0.7) for (let i = 0; i < 4; i++) { const a = r() * TAU; K4.rose(x + Math.cos(a) * 0.75, y + 0.75 + r() * 0.3, z + Math.sin(a) * 0.75, 0.42, o.bloom || [1.5, 0.08, 0.14]); } solid(x - 0.8, y - 1, z - 0.75, x + 1.1, y + 1.2, z + 0.8); }],
    tree: [1.3, 9, (x, y, z, r, o) => {
      const h = 5.5 + r() * 2.5, l = (r() - 0.5) * 1.2, T = [x + l, y + h * 0.62, z + l * 0.6];
      tube([[x, y - 0.3, z], [x + l * 0.2, y + h * 0.3, z], T], [0.36, 0.24, 0.16], [0.2, 0.12, 0.14], 6);
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + r(), d = i ? 1.3 : 0, e = [T[0] + Math.cos(a) * d, T[1] + 0.5 + r() * 1.1, T[2] + Math.sin(a) * d]; tube([[T[0], T[1] - 0.5, T[2]], e], [0.12, 0.05], [0.2, 0.12, 0.14], 4); ball(e[0], e[1] - 0.6, e[2], 1.15 + r() * 0.45, "hedge", o.crown || LEAF, 0.7); }
      solid(x - 0.3, y - 1, z - 0.3, x + 0.3, y + h * 0.6, z + 0.3);
    }],
    dead: [1.2, 7, (x, y, z, r) => tree(x, z, 7.5 + r() * 2, 1 + ((r() * 99999) | 0))],
    rock: [1.2, 1.3, (x, y, z, r, o) => { const s = 0.8 + r() * 0.5; cone(x, y - 0.2, z, s, s * 1.1, 6, "stone", { r1: s * 0.55, lx: 0.15, tint: o.rock }); cone(x + 0.15, y - 0.2 + s * 1.1, z, s * 0.55, 0.12, 6, "stone", { r1: 0.02, tint: o.rock }); cone(x - s, y - 0.2, z + 0.4, s * 0.5, s * 0.6, 5, "stone", { r1: s * 0.2, tint: o.rock }); solid(x - s * 0.8, y - 1, z - s * 0.8, x + s * 0.85, y + s * 0.9, z + s * 0.8); }],
    grave: [0.8, 1.2, (x, y, z, r) => { WARP = (p) => { p.y += y; }; grave(x, z, (r() - 0.5) * 0.2); WARP = null; const c = W.col[W.col.length - 1]; c.y1 += y; }],
    cross: [0.7, 2.4, (x, y, z, r) => cross(x, z, 1.9 + r() * 0.6, 0, y - 0.1)],
    lamp: [1.3, 5.2, (x, y, z, r) => { lamp(x, z, r() < 0.5 ? 1 : -1, [1.3, 0.6, 0.25], 4.2); glow(x, 3.6, z, 9, [1.3, 0.6, 0.3]); }],
    angel: [1.1, 3.4, (x, y, z, r) => { box(x - 0.7, y - 0.5, z - 0.7, 1.4, 1.2, 1.4, "stone", { m: 1.4 }); K4.angel(x, y + 0.7, z, 1, Math.atan2(-x, -z)); solid(x - 0.45, y + 0.7, z - 0.45, x + 0.45, y + 3, z + 0.45); }],
    spike: [0.9, 3.4, (x, y, z, r) => { for (let i = 0; i < 3; i++) { const a = r() * TAU, d = i * 0.45, h = 3 - i * 0.8, l = 0.5; tube([[x + Math.cos(a) * d, y - 0.3, z + Math.sin(a) * d], [x + Math.cos(a) * (d + l * 0.4), y + h * 0.6, z + Math.sin(a) * (d + l * 0.4)], [x + Math.cos(a) * (d + l * 1.4), y + h, z + Math.sin(a) * (d + l * 1.4)]], [0.34, 0.22, 0.02], BONE, 6); } solid(x - 0.4, y - 1, z - 0.4, x + 0.4, y + 2.1, z + 0.4); }],
    stonelamp: [0.8, 2.3, (x, y, z) => { box(x - 0.4, y - 0.3, z - 0.4, 0.8, 0.5, 0.8, "stone", { m: 1, nc: 1 }); cyl(x, y + 0.2, z, 0.18, 0.9, 6, "stone"); box(x - 0.3, y + 1.1, z - 0.3, 0.6, 0.5, 0.6, "_w", { nc: 1, tint: [1.9, 0.95, 0.35] }); cone(x, y + 1.6, z, 0.7, 0.5, 4, "stone"); W.halo.push([x, y + 1.35, z, [1.5, 0.7, 0.25]]); solid(x - 0.4, y - 1, z - 0.4, x + 0.4, y + 2, z + 0.4); }],
    tuft: [0.35, 0.4, (x, y, z, r, o) => { for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * 0.6, h = 0.35 + r() * 0.4, c = Math.cos(a), s = Math.sin(a), X = x + c * d, Z = z + s * d; for (const f of [1, -1]) q4("_w", [X - s * 0.05 * f, y, Z + c * 0.05 * f], [X + s * 0.05 * f, y, Z - c * 0.05 * f], [X + c * 0.18, y + h, Z + s * 0.18], [X + c * 0.18, y + h, Z + s * 0.18], 1, 1, { tint: o.grass || [0.3, 0.55, 0.22] }); } }],
    drums: [1, 1.2, (x, y, z, r) => { for (const [a, b, t] of [[0, 0, [0.8, 0.12, 0.1]], [0.75, 0.2, [0.75, 0.42, 0.1]], [0.3, 0.8, [0.3, 0.3, 0.4]]]) { cyl(x + a, y - 0.1, z + b, 0.36, 1.05, 9, "_w", { tint: t }); cone(x + a, y + 0.95, z + b, 0.36, 0.02, 9, "_w", { tint: t }); } solid(x - 0.36, y - 1, z - 0.36, x + 1.1, y + 0.95, z + 1.15); }],
    car: [2.6, 1.6, (x, y, z, r) => carAt(1 + ((r() * 3) | 0), x, z, r() < 0.5 ? 0 : Math.PI / 2)],
    tyres: [0.8, 1, (x, y, z) => { for (let i = 0; i < 3; i++) { const P = Array.from({ length: 11 }, (_, k) => [x + Math.cos((k / 10) * TAU) * 0.42 + i * 0.05, y + 0.16 + i * 0.3, z + Math.sin((k / 10) * TAU) * 0.42]); tube(P, 0.17, [0.09, 0.08, 0.11], 5); } solid(x - 0.55, y - 1, z - 0.55, x + 0.6, y + 0.9, z + 0.55); }],
  };
  let SEED = 1;
  const rnd_ = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };
  // is there room: nothing in it, no rail to ride into it, no way up or landing behind it
  const room = (x, z, rad, h, y) => {
    if (Math.abs(x) > 55.5 || Math.abs(z) > 55.5 || Math.hypot(x, z) < 15.5 || (rad > 0.3 && lane(x, z, rad * 0.8))) return 0;
    if (STAIRS.some((s) => { const ex = s.a === "x" ? 3 : 0.8, ez = s.a === "z" ? 3 : 0.8; return x > s.x0 - rad - ex && x < s.x1 + rad + ex && z > s.z0 - rad - ez && z < s.z1 + rad + ez; })) return 0;
    if (MAPS.games.sp.some((s) => Math.hypot(s[0] - x, s[1] - z) < rad + 1.6)) return 0;
    if (MEND.hit(x - rad, 0.2, z - rad, x + rad, y + h, z + rad)) return 0;
    for (const r of W.rails) { if (r.edge) continue; if (r.b[0] > x + rad + 1 || r.b[1] < x - rad - 1 || r.b[2] > z + rad + 1 || r.b[3] < z - rad - 1) continue; for (let i = 1; i < r.p.length; i++) for (let u = 0; u < 1; u += 0.25) { const a = r.p[i - 1], b = r.p[i]; if (Math.hypot(lerp(a.x, b.x, u) - x, lerp(a.z, b.z, u) - z) < rad + 0.9 && lerp(a.y, b.y, u) < y + h + 0.4) return 0; } }
    return 1;
  };
  const grounds = () => {
    HILLS.length = 0; SEED = 4711;
    const done = [];
    // rising ground first
    const G_ = [
      ["moss", [1.4, 3.1, 1.1], [[28, 31, 7, 1.5], [46, 31, 6, 1.2], [6, 34, 6.5, 1.3], [30, 50.5, 6, 1.1], [7, 51, 6.5, 1.5]]],
      ["moss", [1.9, 2.5, 1.3], [[-24, -34, 6.5, 1.3], [25, -34, 6, 1.2], [-48, -28, 6, 1.4], [48, -27, 6, 1.4], [0, -36, 5.5, 0.9]]],
      ["moss", [2.2, 2.3, 1.1], [[31, -16, 6.5, 1.4], [32, 17, 6.5, 1.3], [52, 18.5, 4.5, 0.9]]],
      ["flesh", [1.1, 1, 1], [[-29, -13, 5.5, 1.3], [-50, 18, 6, 1.5], [-51, -16, 6, 1.4], [-29, 14, 5.5, 1.2]]],
      ["rub", [1.2, 1.05, 1], [[-33, 28, 6, 1.3], [-8, 47, 5, 1.1], [-54, 44.5, 4, 0.9], [-26, 44.5, 4.5, 0.7]]],
    ];
    for (const [t, c, L] of G_) for (const [x, z, R, h] of L) hill(x, z, R, h, t, c);
    // lanes you can read from anywhere: cobbles out of the plaza into each district
    for (const [a, b, c, d] of [[-3, 3, -31, -22], [22, 32, -3, 3], [-24.8, -22, -3, 3], [13, 21, 22, 29.8], [-22, -14, 22, 27.8]]) floorT("cob", a, b, c, d, 3, 4, 0.05);
    const put = (k, x, z, o) => {
      const [rad, h, fn] = KIT[k], y = rise(x, z);
      if (!room(x, z, k === "tuft" ? 0.2 : rad, k === "tuft" ? 0.2 : h, y)) return 0;
      if (k !== "tuft" && done.some((p) => Math.hypot(p[0] - x, p[1] - z) < p[2] + rad + 1.1)) return 0; // you can always run between two things
      if ((k === "lamp" || k === "car" || k === "dead") && y > 0.12) return 0;
      done.push([x, z, k === "tuft" ? -9 : rad]); fn(x, y, z, rnd_, o); return 1;
    };
    // [area], how many, what, how it looks there
    const S = [
      [[4, 56, 23, 56], { tree: 7, bush: 13, rock: 4, angel: 2, grave: 3, stonelamp: 2, tuft: 34 }, { crown: LEAF }],
      [[-56, 56, -37, -23], { dead: 3, tree: 4, grave: 9, cross: 5, bush: 8, rock: 4, angel: 2, lamp: 4, tuft: 22 }, { crown: DEEP, leaf: DEEP, grass: [0.34, 0.42, 0.4] }],
      [[23, 56, -21, 21], { tree: 8, bush: 6, rock: 5, stonelamp: 6, tuft: 30 }, { crown: MAPLE, leaf: PINK, bloom: [1.6, 1.3, 1.1], grass: [0.6, 0.42, 0.16] }],
      [[-56, -23, -21, 21], { spike: 9, rock: 4, dead: 2, bush: 4, tuft: 26 }, { rock: [1.3, 0.5, 0.5], leaf: [6.5, 1, 1.4], bloom: BONE, grass: [0.75, 0.06, 0.12] }],
      [[-56, 2, 23, 56], { car: 3, drums: 6, tyres: 5, rock: 4, dead: 2, bush: 5, lamp: 4, tuft: 30 }, { grass: [0.45, 0.42, 0.16] }],
      [[-22, 22, -22, 22], { tree: 6, bush: 10, rock: 4, stonelamp: 4, tuft: 14 }, { crown: PINK, leaf: DEEP }],
    ];
    W.grown = {};
    for (const [[x0, x1, z0, z1], K, o] of S) for (const k in K) { let n = 0; for (let t = 0; t < 500 && n < K[k]; t++) n += put(k, lerp(x0, x1, rnd_()), lerp(z0, z1, rnd_()), o); W.grown[k] = (W.grown[k] || 0) + n; if (n < K[k]) (W.short = W.short || []).push(k + n + "/" + K[k]); }
  };

  // the fence: a wall, chain link 15 m up and hot wires, on pylons that lean in
  const fence = () => {
    const HOT = [1.9, 0.16, 0.2];
    for (const [ax, s] of [["x", 1], ["x", -1], ["z", 1], ["z", -1]]) {
      const at = (o, u, y) => (ax === "x" ? [s * o, y, u] : [u, y, s * o]);
      const B = (o, u, w, y, h, d, tex, k) => (ax === "x" ? box(s > 0 ? o : -o - d, y, u, d, h, w, tex, k) : box(u, y, s > 0 ? o : -o - d, w, h, d, tex, k));
      B(57.2, -58.4, 116.8, 0, 2.6, 1.2, "conc", { m: 3, nc: 1, cell: 6 });
      for (let i = 0; i < 14; i++) { const u = -58 + (i * 116) / 14; for (const y of [2.6, 8.8]) q4("fence", at(57.7, u, y), at(57.7, u + 116 / 14, y), at(57.7, u + 116 / 14, y + 6.2), at(57.7, u, y + 6.2), 4, 3); }
      for (const y of [4.6, 7.4, 10.2, 13, 15.1]) tube([at(57.55, -58, y), at(57.55, 0, y), at(57.55, 58, y)], 0.05, HOT, 3);
      for (let i = 0; i <= 14; i++) {
        const u = -58 + (i * 116) / 14;
        B(57, u - 0.35, 0.7, 0, 15.4, 0.8, "metal", { m: 1.6, nc: 1, cell: 5 });
        tube([at(57.3, u, 15.2), at(55.6, u, 17.4)], [0.2, 0.05], IRON, 4);
        if (i % 2) W.halo.push([...at(55.6, u, 17.4), [1.8, 0.2, 0.25]]);
      }
    }
    bound(-57, 57, -57, 57);
  };

  // the dome: a net of light over everything
  const dome = () => {
    const P = [], hex = new T3.IcosahedronGeometry(88, 7), g = new T3.BufferGeometry(), src = hex.getAttribute("position");
    const e = new Set(), key = (v) => v.map((n) => Math.round(n * 10)).join();
    for (let i = 0; i < src.count; i += 3) {
      const T = [0, 1, 2].map((j) => [src.getX(i + j), src.getY(i + j), src.getZ(i + j)]);
      for (let j = 0; j < 3; j++) {
        const a = T[j], b = T[(j + 1) % 3], k = [key(a), key(b)].sort().join("|");
        if (Math.max(a[1], b[1]) < 0 || e.has(k)) continue;
        e.add(k);
        // each thread is a flat strip that faces in
        const n = V3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2).normalize(), d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = n.cross(d).multiplyScalar(0.13);
        const q = [[a, 1], [b, 1], [b, -1], [a, 1], [b, -1], [a, -1]];
        for (const [v, f] of q) P.push(v[0] + s.x * f, v[1] + s.y * f, v[2] + s.z * f);
      }
    }
    hex.dispose();
    g.setAttribute("position", new T3.Float32BufferAttribute(P, 3));
    const m = new T3.Mesh(g, new T3.MeshBasicMaterial({ color: 0xff2a44, transparent: true, opacity: 0.34, side: T3.DoubleSide, depthWrite: false, blending: T3.AdditiveBlending }));
    m.own = 1; m.frustumCulled = false; W.obj.add(m);
    SKYN.dome = m;
  };

  // ------------------------------------------------------------------ who fell: a shot over the arena, then the name up in the sky
  const SKYN = { q: [], cur: null, was: new Map(), dome: null, map: null };
  const nameOf = (e) => e.nm || (e.cfg && e.cfg.n) || (typeof e.boss === "string" && e.boss) || "Unknown";
  const card = (name) => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 320;
    const x = c.getContext("2d"), F = getComputedStyle(document.body).fontFamily;
    x.textAlign = "center"; x.textBaseline = "middle";
    x.strokeStyle = "#ff3048"; x.lineWidth = 5;
    for (const y of [46, 274]) { x.beginPath(); x.moveTo(90, y); x.lineTo(430, y); x.moveTo(594, y); x.lineTo(934, y); x.stroke(); x.beginPath(); x.moveTo(512, y - 24); x.lineTo(536, y); x.lineTo(512, y + 24); x.lineTo(488, y); x.closePath(); x.stroke(); }
    let s = 150; do { x.font = `${s}px ${F}`; s -= 6; } while (x.measureText(name).width > 940 && s > 40);
    x.lineJoin = "round"; x.strokeStyle = "rgba(20,0,6,.92)"; x.lineWidth = 26; x.strokeText(name, 512, 140);
    x.shadowColor = "#ff1030"; x.shadowBlur = 34; x.fillStyle = "#fff1e6"; x.fillText(name, 512, 140);
    x.shadowBlur = 12; x.font = `54px ${F}`; x.shadowBlur = 0; x.lineWidth = 16; x.strokeText("has fallen", 512, 226); x.shadowBlur = 12; x.fillStyle = "#ff6a7a"; x.fillText("has fallen", 512, 226);
    const t = new T3.CanvasTexture(c); t.minFilter = T3.LinearFilter; t.generateMipmaps = false;
    const m = new T3.Mesh(new T3.PlaneGeometry(64, 20), new T3.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, side: T3.DoubleSide }));
    m.renderOrder = 9; m.own = 1; m.frustumCulled = false;
    return m;
  };
  const drop = () => { const m = SKYN.cur; if (!m) return; m.parent && m.parent.remove(m); m.material.map.dispose(); m.material.dispose(); m.geometry.dispose(); SKYN.cur = null; };
  SKYN.fall = (n) => { if (SKYN.q.length < 6) SKYN.q.push(String(n).slice(0, 22)); };
  SKYN.tick = (dt) => {
    if (W.map !== "games") { if (SKYN.cur) drop(); SKYN.q.length = 0; SKYN.was.clear(); return; }
    if (SKYN.map !== W.obj) { SKYN.map = W.obj; drop(); SKYN.q.length = 0; SKYN.was.clear(); }
    // somebody who stood a moment ago and does not now
    const who = new Set(EN);
    if (typeof NET !== "undefined" && NET.G) for (const g of NET.G.values()) who.add(g);
    const seen = (k, up, n) => { const w = SKYN.was.get(k); if (w === true && !up) SKYN.fall(n); SKYN.was.set(k, up); };
    for (const e of who) if (e.nm || (e.cfg && e.cfg.n)) seen(e, !e.dead && !e.off && e.alive !== false, nameOf(e));
    seen(P, !!P.alive, (typeof NET !== "undefined" && NET.nm) || (ME && ME.n) || "You");
    for (const k of SKYN.was.keys()) if (k !== P && !who.has(k)) SKYN.was.delete(k);
    if (SKYN.dome) SKYN.dome.material.opacity = 0.3 + 0.05 * Math.sin(G.time * 0.9) + (SKYN.cur && SKYN.cur.t < 0.6 ? 0.45 * (1 - SKYN.cur.t / 0.6) : 0);
    if (!SKYN.cur && SKYN.q.length) {
      const m = (SKYN.cur = card(SKYN.q.shift()));
      m.t = 0;
      // up where you are looking, above the roofs
      const f = V3(); CAM.getWorldDirection(f); const a = Math.atan2(f.x, f.z);
      m.position.set(CAM.position.x + Math.sin(a) * 62, 40, CAM.position.z + Math.cos(a) * 62);
      const l = Math.hypot(m.position.x, m.position.z); if (l > 66) (m.position.x *= 66 / l), (m.position.z *= 66 / l);
      W.obj.add(m);
      AU.play("boom", 0.9, 0.55);
    }
    const m = SKYN.cur;
    if (m) {
      m.t += dt;
      m.lookAt(CAM.position);
      m.material.opacity = Math.min(1, m.t / 0.5, Math.max(0, (6 - m.t) / 1.2));
      if (m.t > 6 || (SKYN.q.length && m.t > 3.2)) drop();
    }
  };
  const tick0 = ARENA.tick;
  ARENA.tick = (dt) => { tick0(dt); SKYN.tick(dt); };
  ARENA.sky = SKYN;

  Object.assign(MAPS.games, {
    sky: "night",
    top: 60, lite: 1, spawn: [0, -27, 0], moon: [0.3, 0.5, 1],
    // round the arena, never two that see each other straight on
    sp: [[0, -27], [0, 27], [-27, 6], [27, -7], [-33, -30], [33, -27], [-38, 25], [35, 30], [-50, 0, A1], [53, 13], [-2, 48], [30, -53], [-30, -53], [-55, 24]].map((p) => p.slice(0, 2)),
    build() {
      DECKS = []; STAIRS = [];
      W.col.push({ x0: -61, y0: -4, z0: -61, x1: 61, y1: 0, z1: 61 });
      bound(-57, 57, -57, 57);
      lights(); plaza(); keep(); shrine(); garden(); cargo(); vein(); walks();
      ARENA.fences = railings();
      routes(); fence(); grounds();
      const L = ARENA.loot, G1 = GK.slice(-6);
      G1.forEach((k, i) => { const a = (i / G1.length) * TAU; L("gun", Math.cos(a) * 4.6, 1.3, Math.sin(a) * 4.6, k, { spin: 0.17 }); });
      [[0, 8.2, -49], [51, 8.2, 3], [51.5, 8.2, 48], [-46, 8.2, 53], [-46, 4.6, 0], [47, 8.2, -48], [-47, 8.2, -48], [17, 4.6, 42]].forEach((p, i) => L("gun", ...p, GK[(i + 1) % GK.length]));
      [[-28, 1.1, -33], [30, 1.1, 14], [28, 1.1, 30], [-30, 1.1, 32], [-50, 1.1, 11]].forEach((p, i) => L("blade", ...p, BK[i % BK.length]));
      // on the ground, in every district: the first thing you can reach
      [[-9, 1.1, -25.5], [9, 1.1, -25.5], [-20, 1.1, -26], [24, 1.1, -30], [-26, 1.1, 9], [27, 1.1, -9.5], [25, 1.1, 8], [-9, 1.1, 27], [9, 1.1, 26], [-37, 1.1, 24.5], [38, 1.1, 23.6], [-50, 1.1, -27], [50, 1.1, -25], [-6, 1.1, 53.5], [28, 1.1, 53], [-52, 1.1, 12]].forEach((p, i) => L("gun", ...p, GK[(i * 3 + 2) % GK.length]));
      for (const p of [[-18, 4.6, -48], [36, 4.6, 6], [44, 4.6, 48], [-46, 4.6, 37], [-36, 4.6, -5], [0, 4.6, 38.5]]) L("heal", ...p);
      for (const p of [[18, 4.6, -48], [49, 1.1, 0], [30, 4.6, 44.5], [-32, 4.6, 37.5], [-42, 1.1, -26], [0, 1.1, -41]]) L("shield", ...p);
    },
  });
  FIXM.games = () => {
    const M = MEND;
    // things that belong where they stand
    M.put("statue", [[-26, -48], [26, -48], [-35, -26], [36, -30]]); M.put("pew", [[-34, -50], [34, -50], [-34, -47], [34, -47]]); M.put("brazier", [[-9, -31], [9, -31], [-5, -52, 0, A2], [5, -52, 0, A2]]);
    M.put("candles", [[35, -8, 0, A1], [35, 8, 0, A1], [52.6, -4.5, 0, A2]]); M.put("urn", [[24.5, 8], [24.5, -9], [53, -18], [54, 19]]);
    M.put("seat", [[34, 36], [44, 36], [10, 45]]); M.put("urn", [[42, 54.5, 0, A1], [21, 47, 0, A1]]); M.put("pergola", [[31, 41.2]]);
    M.put("drums", [[-36, 31], [-6, 44], [-26, 46.5]]); M.put("lift", [[-12, 30]]); M.put("spool", [[-54, 45], [-4, 31]]); M.put("crate", [[-27, 31], [-1, 53]]);
    M.put("marrow", [[-27, -10], [-54, 8.5], [-51, -6.5, 0, A1]]); M.put("ribs", [[-33, 18.5], [-36, -18.5]]);
    // nothing to pick up may sit inside something: the nearest free spot on the same floor
    for (const p of W.loot || []) {
      const bad = (x, z) => M.hit(x - 0.4, p.y - 0.7, z - 0.4, x + 0.4, p.y + 0.6, z + 0.4) || M.floor(x, z, p.y) < p.y - 1.4;
      if (p.spin || !bad(p.x, p.z)) continue;
      out: for (let r = 0.8; r < 5; r += 0.6) for (let i = 0; i < 12; i++) { const x = p.x + Math.cos((i / 12) * TAU) * r, z = p.z + Math.sin((i / 12) * TAU) * r; if (!bad(x, z)) { p.x = x; p.z = z; break out; } }
    }
    dome();
    // the dragon: between the two rings, high over the ways down, low at the corners where you can hook him
    WYRM.make({ v: 8.5, len: 0.3, R: 1.35, path: [[0, 12.6, -30.5], [18, 9.4, -30], [27.5, 5.6, -27.5], [30.5, 9, -17], [30.5, 12.6, 0], [30.5, 9, 17], [27, 6.2, 27], [17, 9, 30], [0, 12.6, 30], [-17, 9, 30], [-27.5, 6, 27], [-30, 9, 17], [-30, 12.8, 0], [-30, 9, -17], [-27.5, 5.6, -27.5], [-18, 9.4, -30]] });
  };
}
