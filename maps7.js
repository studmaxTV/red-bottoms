// maps7.js: the last pass over every map, in finished (stretched) metres. FIXM[k] runs after the map is built and before the floor plan is made.
// Things that looked solid and were not, and taller walls where a map used to end in a low one.
const FIXM = {};
{
  // solid, nothing to see: the picture is already there
  const solid = (x0, y0, z0, x1, y1, z1, o = {}) => W.col.push({ x0: Math.min(x0, x1), y0, z0: Math.min(z0, z1), x1: Math.max(x0, x1), y1, z1: Math.max(z0, z1), nog: 1, thin: Math.min(Math.abs(x1 - x0), Math.abs(z1 - z0)) < 0.45, ...o });
  const stem = (x, z, y0, y1, r = 0.3) => solid(x - r, y0, z - r, x + r, y1, z + r);

  FIXM.church = () => {
    // the organ pipes, in steps like the pipes themselves
    solid(-9.2, 2, 21.55, 9.2, 8, 22.4);
    solid(-6, 8, 21.55, 6, 11, 22.4);
    solid(-3.2, 11, 21.55, 3.2, 14.5, 22.4);
    solid(-1, 14.5, 21.55, 1, 18, 22.4);
    for (const s of [1, -1]) for (const x of [9.4, 11.1, 12.8, 14.5]) stem(s * x, 22.9, 6, 24, 0.1);
    for (const s of [1, -1]) stem(s * 6.4, 8.9, 0, 3, 0.12);
  };
  FIXM.thorn = () => {
    // the gable of the house, step by step
    for (let i = 0; i < 6; i++) solid(-5.6 + i * 0.95, 17 + i * 0.65, 30.95, 5.6 - i * 0.95, 17.65 + i * 0.65, 32.3);
    for (const [x, z, y0, y1] of [[-37.4, -24, 0, 5], [-37.1, 17.1, 0, 5], [-11.5, -28.4, 0, 5], [33.6, -34.8, 0, 5], [-33.8, -34.9, 0, 5], [17.6, 21.35, 0, 4], [33.6, 21.35, 0, 4]]) stem(x, z, y0, y1);
    // a garden wall behind the hedge: tall enough to end the garden, low enough for the moon
    const o = { m: 3, cell: 5, tint: [0.62, 0.7, 0.78] };
    for (const s of [1, -1]) {
      box(s > 0 ? 39.5 : -40.7, 0, -39.4, 1.2, 11, 73, "stone", o);
      box(s > 0 ? 5.6 : -40.7, 0, -39.4, 35.1, 11, 1.2, "stone", o);
      for (let i = 0; i < 9; i++) box(s > 0 ? 39.2 : -41, 0, -36 + i * 8, 1.8, 12.2, 1.8, "stone", o);
      for (let i = 0; i < 4; i++) box((s > 0 ? 9 : -10.8) + s * i * 8.6, 0, -39.7, 1.8, 12.2, 1.8, "stone", o);
    }
  };
  FIXM.lowride = () => {
    // the houses at the far end of the street
    solid(-7.3, 0, 35.3, 11.8, 20, 38);
  };
  FIXM.shoes = () => {
    // the sides and the back of the two giant heels
    for (const s of [1, -1]) for (const z of [1, -1]) {
      for (const x of [7.5, 9.95]) solid(s * x - 0.08, 4.4, z * 14.4, s * x + 0.08, 6.6, z * 12.2);
      solid(s * 7.5, 5, z * 14.42 - 0.08, s * 9.95, 6.2, z * 14.42 + 0.08);
    }
  };
  FIXM.vein = () => {
    // the great ribs, where they stand upright
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) solid(s * 12.25, 5.5, -10.3 + i * 5, s * 13.4, 11, -9.2 + i * 5);
  };
  FIXM.arena = () => {
    for (const x of [1, -1]) for (const z of [1, -1]) stem(x * 22.45, z * 19.9, 5.6, 9, 0.12), stem(x * 19.9, z * 22.45, 5.6, 9, 0.12);
  };
  FIXM.block = () => {
    PRK.hang(SPREAD.block, 1 + (SPREAD.block - 1) * 0.5);
    // these houses lean: the wall you see comes out over the fire escape further than the wall that stopped you
    solid(46.75, 10.5, -42.2, 47.5, 14.6, -21.1);
    solid(46.65, 14.2, 5.3, 47.5, 18.1, 29);
    solid(-47.1, 7, 4, -47.5, 11, 27.7);
    solid(-46.75, 11, 4, -47.5, 21.6, 27.7);
    solid(-49.1, 14.2, -42, -50.2, 18, -30);
  };
  FIXM.cross = () => {
    for (const x of [1, -1]) for (const z of [1, -1]) stem(x * 4.4, z * 4.4, 22.1, 25, 0.4);
  };
  FIXM.shrine = () => {
    for (const s of [1, -1]) stem(s * 9.6, 2.4, 0, 3, 0.15);
  };
  FIXM.pent = () => {
    // the roof used to end in a hand rail and thin air
    const o = { m: 2.4, cell: 5, tint: [0.5, 0.42, 0.56] }, H = 3.4;
    for (const s of [1, -1]) {
      box(s > 0 ? 31.05 : -32.05, -1, -32.05, 1, H + 1, 64.1, "stone", o);
      box(-31.05, -1, s > 0 ? 31.05 : -32.05, 62.1, H + 1, 1, "stone", o);
      for (let i = -3; i <= 3; i++) for (const w of [0, 1]) {
        const a = i * 10, x = w ? s * 31.55 : a, z = w ? a : s * 31.55;
        box(x - 0.8, -1, z - 0.8, 1.6, H + 1.9, 1.6, "stone", o);
        cone(x, H + 0.9, z, 0.7, 1.5, 4, "_w", { tint: [0.12, 0.08, 0.14] });
      }
    }
  };
  // seen from both sides: thin wood, sheet metal, pipes
  Object.entries({ shrine: ["redw"], pent: ["h_leo", "h_velv", "h_velvet"], church: ["a_pipe"], chapel: ["metal"], meat: ["metal"], thorn: ["dark"], block: ["metal"] }).forEach(([k, v]) => (MAPS[k].two = v));

  // the gym had lines, but none that never ends
  FIXM.gym = () => {
    const n = 48, L = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * 6.2832, c = Math.cos(a), s = Math.sin(a), q = (v) => Math.sign(v) * Math.abs(v) ** 0.55;
      L.push([q(c) * 16.6, 3.4 - 2.2 * Math.max(0, -s) ** 3 + 0.7 * Math.max(0, s), 5 + q(s) * 16.5]);
    }
    tubeq(L, 0.1, "_w", { tint: [0.62, 0.05, 0.08] }, 6);
    rail(L);
    W.rails[W.rails.length - 1].legs = 1;
    for (const i of [3, 9, 15, 21, 27, 33, 39, 45]) box(L[i][0] - 0.12, 0, L[i][2] - 0.12, 0.24, L[i][1], 0.24, "metal", { nc: 1, m: 1 });
  };
}
