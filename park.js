// park.js: what stands on the ground of the Block. A square between houses at night: benches along the paths, tables on the grass, a playground
// that works, bins, bikes, a bus stop. Everything here can be stood on, hidden behind or bounced off, and none of it can be walked through
"use strict";
const PRK = {
  // a point of a thing at x, z that is turned by quarter turns
  R: (x, z, q) => (a, y, b) => { const c = [1, 0, -1, 0][q & 3], s = [0, 1, 0, -1][q & 3]; return [x + a * c + b * s, y, z - a * s + b * c]; },
  col(p, a0, y0, b0, a1, y1, b1, o = {}) { const u = p(a0, y0, b0), v = p(a1, y1, b1); W.col.push({ x0: Math.min(u[0], v[0]), y0, z0: Math.min(u[2], v[2]), x1: Math.max(u[0], v[0]), y1, z1: Math.max(u[2], v[2]), ...o }); },
  // planks between two points of a turned thing
  slab(p, a0, y0, b0, a1, y1, b1, tex, o) { const u = p(a0, y0, b0), v = p(a1, y1, b1); box(Math.min(u[0], v[0]), y0, Math.min(u[2], v[2]), Math.abs(u[0] - v[0]), y1 - y0, Math.abs(u[2] - v[2]), tex, { nc: 1, m: 1.2, u: 1, ...o }); },
  IR: [0.1, 0.08, 0.14], RE: [0.85, 0.05, 0.1], BN: [1.25, 1.15, 1.0], WD: [0.95, 0.6, 0.55],
  // iron legs with a curl, three planks to sit on and two to lean on. She faces +b
  bench(x, z, q) {
    const p = this.R(x, z, q);
    for (const s of [-1.05, 1.05]) { tubeq([p(s, 0, 0.3), p(s, 0.42, 0.34), p(s, 0.62, 0.42), p(s, 0.6, 0.12), p(s, 0.44, -0.16), p(s, 0.95, -0.34)], 0.045, "_w", { tint: this.IR }, 5); tubeq([p(s, 0, -0.34), p(s, 0.44, -0.16)], 0.045, "_w", { tint: this.IR }, 5); }
    for (const b of [-0.12, 0.08, 0.28]) this.slab(p, -1.2, 0.42, b - 0.08, 1.2, 0.48, b + 0.08, "plank", { tint: this.WD });
    for (const y of [0.62, 0.82]) this.slab(p, -1.2, y, -0.32, 1.2, y + 0.13, -0.26, "plank", { tint: this.WD });
    this.col(p, -1.2, 0, -0.36, 1.2, 0.5, 0.38); this.col(p, -1.2, 0.5, -0.36, 1.2, 0.98, -0.22, { thin: 1 });
  },
  bin(x, z) { cyl(x, 0, z, 0.3, 0.85, 9, "metal", { r1: 0.34 }); cone(x, 0.85, z, 0.38, 0.2, 9, "_w", { r1: 0.12, tint: this.IR }); W.col.push({ x0: x - 0.3, y0: 0, z0: z - 0.3, x1: x + 0.3, y1: 0.95, z1: z + 0.3 }); },
  // a stone box with a hedge in it
  hedge(x0, z0, w, d) { box(x0, 0, z0, w, 0.42, d, "conc", { m: 1.4 }); box(x0 + 0.12, 0.42, z0 + 0.12, w - 0.24, 0.75, d - 0.24, "hedge", { m: 1.4 }); },
  table(x, z, q) {
    const p = this.R(x, z, q);
    this.slab(p, -1.1, 0.78, -0.42, 1.1, 0.86, 0.42, "plank", { tint: this.WD }); for (const s of [1, -1]) { this.slab(p, -1.1, 0.44, s * 0.86 - 0.16, 1.1, 0.5, s * 0.86 + 0.16, "plank", { tint: this.WD }); tubeq([p(s * 0.8, 0, -0.95), p(s * 0.8, 0.8, -0.2), p(s * 0.8, 0.8, 0.2), p(s * 0.8, 0, 0.95)], 0.05, "_w", { tint: this.IR }, 5); tubeq([p(s * 0.8, 0.42, -0.95), p(s * 0.8, 0.42, 0.95)], 0.04, "_w", { tint: this.IR }, 4); }
    this.col(p, -1.1, 0, -0.42, 1.1, 0.86, 0.42); for (const s of [1, -1]) this.col(p, -1.1, 0, s * 0.86 - 0.16, 1.1, 0.5, s * 0.86 + 0.16);
  },
  // the bar over the swings is a rail, and the seats swing in the wind
  swings(x, z, q, n = 3) {
    const p = this.R(x, z, q), L = n * 0.95, H = 3.1;
    for (const s of [1, -1]) { for (const b of [1, -1]) tubeq([p(s * (L + 0.25), 0, b * 1.15), p(s * L, H, 0)], 0.08, "_w", { tint: this.RE }, 6); this.col(p, s * (L + 0.1) - 0.2, 0, -0.75, s * (L + 0.1) + 0.2, 2.2, 0.75); }
    const a = p(-L, H, 0), c = p(L, H, 0); bar(a, c, 0.085, this.RE); W.rails[W.rails.length - 1].legs = 1;
    for (let i = 0; i < n; i++) (W.pkS = W.pkS || []).push({ p: p((i - (n - 1) / 2) * 1.8, H, 0), q, k: i * 1.7, h: 2.55 });
  },
  // sit on one end and the other goes up. Here one end is always up
  seesaw(x, z, q) {
    const p = this.R(x, z, q); cone(x, 0, z, 0.34, 0.62, 6, "_w", { tint: this.IR, r1: 0.12 });
    tubeq([p(-1.9, 0.98, 0), p(1.9, 0.26, 0)], 0.1, "_w", { tint: this.BN }, 4);
    for (const s of [1, -1]) { const y = 0.62 - s * 0.32; tubeq([p(s * 1.35, y, -0.2), p(s * 1.35, y + 0.34, -0.2), p(s * 1.35, y + 0.34, 0.2), p(s * 1.35, y, 0.2)], 0.035, "_w", { tint: this.RE }, 4); this.slab(p, s * 1.72 - 0.2, y - 0.06, -0.2, s * 1.72 + 0.2, y + 0.04, 0.2, "_w", { tint: this.RE }); }
    this.col(p, -1.95, 0, -0.18, 0, 0.92, 0.18, { thin: 1 }); this.col(p, 0, 0, -0.18, 1.95, 0.6, 0.18, { thin: 1 });
  },
  // a horse on a spring: it throws you
  spring(x, z, q, t) {
    const p = this.R(x, z, q); for (let i = 0; i < 4; i++) cyl(x, 0.06 + i * 0.1, z, 0.17, 0.05, 8, "_w", { tint: this.IR });
    tubeq([p(0, 0.55, -0.55), p(0, 0.62, 0), p(0, 0.72, 0.4), p(0, 1.1, 0.62), p(0, 1.06, 0.86)], [0.12, 0.22, 0.2, 0.16, 0.08], "_w", { tint: t }, 7); tubeq([p(-0.26, 0.98, 0.5), p(0.26, 0.98, 0.5)], 0.03, "_w", { tint: this.IR }, 4);
    this.col(p, -0.3, 0, -0.5, 0.3, 0.8, 0.7, { bn: 1.05, nog: 1 });
  },
  sand(x0, z0, w, d) {
    for (const [a, b, c, e] of [[x0, z0, w, 0.26], [x0, z0 + d - 0.26, w, 0.26], [x0, z0, 0.26, d], [x0 + w - 0.26, z0, 0.26, d]]) box(a, 0, b, c, 0.3, e, "plank", { m: 1.2, tint: this.WD });
    quad("_w", [x0 + 0.2, 0.08, z0 + d - 0.2], [w - 0.4, 0, 0], [0, 0, -(d - 0.4)], [0, 1, 0], 1, 1, { tint: [0.62, 0.5, 0.42] });
    cone(x0 + w * 0.3, 0.08, z0 + d * 0.4, 0.4, 0.34, 7, "_w", { tint: [0.72, 0.6, 0.5], r1: 0.28 }); cone(x0 + w * 0.68, 0.08, z0 + d * 0.62, 0.55, 0.26, 8, "_w", { tint: [0.68, 0.55, 0.46], r1: 0.05 });
  },
  bikes(x, z, q, n = 4) { const p = this.R(x, z, q); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.8; tubeq([p(a, 0, -0.35), p(a, 0.72, -0.35), p(a, 0.85, 0), p(a, 0.72, 0.35), p(a, 0, 0.35)], 0.045, "_w", { tint: this.BN }, 5); this.col(p, a - 0.06, 0, -0.38, a + 0.06, 0.85, 0.38, { thin: 1 }); } },
  // glass at your back, a roof to land on, a seat
  stop(x, z, q) {
    const p = this.R(x, z, q); for (const a of [-2, 2]) for (const b of [-0.6, 0.6]) tubeq([p(a, 0, b), p(a, 2.5, b)], 0.06, "_w", { tint: this.IR }, 5);
    this.slab(p, -2.25, 2.5, -0.85, 2.25, 2.64, 0.95, "metal", { m: 1.4 }); this.col(p, -2.25, 2.5, -0.85, 2.25, 2.64, 0.95);
    this.slab(p, -2, 0.35, -0.64, 2, 2.2, -0.6, "_w", { tint: [0.32, 0.26, 0.52] }); this.col(p, -2.05, 0, -0.7, 2.05, 2.5, -0.55, { thin: 1 });
    this.slab(p, -1.5, 0.42, -0.45, 1.5, 0.5, -0.05, "plank", { tint: this.WD }); this.col(p, -1.5, 0, -0.45, 1.5, 0.5, -0.05);
    this.slab(p, -1.9, 2.3, 0.86, 1.9, 2.46, 0.92, "_w", { tint: [1.8, 0.5, 0.3], em: 1.3 }); W.halo.push([...p(0, 2.2, 0.6), [1.2, 0.5, 0.3]]);
  },
  hydrant(x, z) { cyl(x, 0, z, 0.17, 0.6, 8, "_w", { tint: this.RE }); cone(x, 0.6, z, 0.2, 0.2, 8, "_w", { tint: this.RE, r1: 0.05 }); tubeq([[x - 0.27, 0.42, z], [x + 0.27, 0.42, z]], 0.07, "_w", { tint: this.RE }, 6); W.col.push({ x0: x - 0.2, y0: 0, z0: z - 0.2, x1: x + 0.2, y1: 0.78, z1: z + 0.2 }); },
  dump(x, z, w, d) { box(x, 0.12, z, w, 1.15, d, "metal", { m: 1.2 }); box(x - 0.05, 1.27, z - 0.05, w + 0.1, 0.12, d + 0.1, "_w", { tint: this.IR, cell: 4 }); },
  // all of it, in the map's own metres before it is stretched
  block() {
    W.pkS = [];
    // along the path from the shops to the gatehouse, both sides, looking at the path
    for (const z of [-30.2, -23, -13.5]) this.bench(5, z, 3);
    this.bench(-5, -30.2, 1); this.bin(5, -28.2); this.bin(-5, -28.2); this.bin(5, -15.5);
    for (const s of [1, -1]) { this.bench(s * 5, 24.2, s > 0 ? 3 : 1); this.bin(s * 5, 26); this.bench(s * 17, 4.1, 2); this.bench(s * 25, 4.1, 2); this.bin(s * 21, 4.2); }
    // grass by the east court: two tables, and the hedge that keeps the street out
    this.table(8, -21, 1); this.table(8, -10.5, 1);
    this.hedge(5.2, -32.8, 14, 1); this.hedge(-13.6, -32.8, 8.4, 1); for (const s of [1, -1]) this.hedge(s > 0 ? 30.6 : -37.4, -32.8, 6.8, 1);
    // the playground: in the corner by the wall, on soft tiles
    this.swings(-33.4, -20.6, 1, 3); this.seesaw(-30.6, -8, 0); this.spring(-20.4, -22.4, 1, [0.9, 0.06, 0.1]); this.spring(-18.4, -22.4, 1, [0.35, 0.2, 0.75]); this.sand(-26.4, -23.8, 4.4, 3.4);
    this.bench(-26, -5.6, 2); this.bench(-34.6, -12.4, 1); this.bin(-23.8, -5.6);
    // side streets: what stands against a wall in a side street, and nothing in the way
    for (const s of [1, -1]) {
      const Q = s > 0 ? 3 : 1;
      this.dump(s > 0 ? 34.1 : -35.7, 5, 1.6, 2.8); this.bikes(s * 34.8, 16.5, 1, 4); this.dump(s > 0 ? 34.1 : -35.7, 26, 1.6, 2.8); this.hydrant(s * 32, 11.2); this.bench(s * 31.9, 20.6, Q ^ 2);
      this.bench(s * 27.4, 32, 0); this.hedge(s > 0 ? 21 : -26, 34.6, 5, 0.9);
      this.stop(s * 14, -34, 2);
    }
    this.hydrant(-6, -34.4); this.hydrant(22, -34.4);
  },
  // the seats of the swings, hung after the map has been stretched
  hang(K, Y) {
    if (!W.pkS || !W.pkS.length) return;
    const S = W.pkS.map((s) => ({ ...s, p: [s.p[0] * K, s.p[1] * Y, s.p[2] * K], h: s.h * Y })), H = W.h3 && W.h3.o === W.obj ? W.h3 : (W.h3 = { k: W.map, o: W.obj, mv3: [], pads: [], slow: [], fx: [], n: 0 });
    W.pkS = null;
    const q = W.q; W.q = {};
    for (const b of [-0.3, 0.3]) tubeq([[b, 0, 0], [b, -1, 0]], 0.02, "_w", { tint: this.BN }, 3);
    box(-0.36, -1.03, -0.15, 0.72, 0.05, 0.3, "_w", { tint: this.RE, nc: 1, u: 1 });
    const Q = W.q; W.q = q;
    for (const s of S) {
      s.g = new T3.Group(); bake(Q, s.g); s.g.position.set(...s.p); s.g.rotation.order = "YXZ"; s.g.scale.y = s.h; W.obj.add(s.g); s.a = 0; s.v = 0;
    }
    H.fx.push((t, dt) => {
      for (const s of S) {
        // she walks into a seat: it swings away
        const y = s.p[1] - s.h, d = Math.hypot(P.pos.x - s.p[0], P.pos.z - s.p[2]);
        const nx = s.q & 1 ? 1 : 0, nz = s.q & 1 ? 0 : 1;
        if (d < 0.8 && P.pos.y < y + 0.6 && P.pos.y > y - 1.6) s.v += (P.vel.x * nx + P.vel.z * nz) * dt * 1.4;
        s.v += (-9 / s.h * Math.sin(s.a - 0.09 * Math.sin(t * 1.1 + s.k)) - s.v * 0.5) * dt; s.a = clamp(s.a + s.v * dt, -1.2, 1.2);
        s.g.rotation.set(-s.a, s.q & 1 ? Math.PI / 2 : 0, 0);
      }
    });
  },
};
