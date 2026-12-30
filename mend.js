// mend.js: runs over a finished map, in stretched metres, before it is baked. Every map gets the same care:
// a railing you can see, lean on and grind where a floor ends over a drop, no slots to get stuck in, no rail through a wall,
// and things to stand between where the floor was bare
"use strict";
const MEND = {
  // ---------------------------------------------------------------- looking at the map
  decks(lo) { return W.col.filter((c) => !c.mv && !c.mv3 && !c.edge && !c.thin && !c.sw && c.y1 > lo && c.y1 < 60 && Math.min(c.x1 - c.x0, c.z1 - c.z0) > 2.2 && (c.x1 - c.x0) * (c.z1 - c.z0) > 9); },
  // the highest floor at a spot that is not above y
  floor(x, z, y) {
    let t = -99;
    for (const c of W.col) if (!c.edge && !c.thin && c.y1 <= y && c.y1 > t && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) t = c.y1;
    for (const r of W.ramps) if (r.a !== "c" && x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) { const v = rampY(r, x, z); if (v <= y && v > t) t = v; }
    return t;
  },
  hit(x0, y0, z0, x1, y1, z1) { return W.col.find((c) => !c.edge && c.x0 < x1 && c.x1 > x0 && c.y0 < y1 && c.y1 > y0 && c.z0 < z1 && c.z1 > z0); },
  // ---------------------------------------------------------------- taking away and moving
  quads(test, fn) {
    for (const k in W.q) {
      const Q = W.q[k];
      for (let v = 0; v < Q.p.length; v += 12) { let ok = 1; for (let i = 0; i < 4 && ok; i++) ok = test(Q.p[v + i * 3], Q.p[v + i * 3 + 1], Q.p[v + i * 3 + 2]); if (ok) for (let i = 0; i < 4; i++) fn(Q.p, v + i * 3); }
    }
  },
  gone: (p, i) => { p[i] = p[i + 2] = 0; p[i + 1] = -90; },
  wipe(x0, y0, z0, x1, y1, z1) {
    const e = 0.06;
    this.quads((x, y, z) => x > x0 - e && x < x1 + e && y > y0 - e && y < y1 + e && z > z0 - e && z < z1 + e, this.gone);
    W.col = W.col.filter((c) => c.edge || !(c.x0 > x0 - e && c.x1 < x1 + e && c.y0 > y0 - 0.3 && c.y1 < y1 + e && c.z0 > z0 - e && c.z1 < z1 + e));
    W.rails = W.rails.filter((r) => !r.p.every((v) => v.x > x0 - e && v.x < x1 + e && v.y > y0 - e && v.y < y1 + 0.4 && v.z > z0 - e && v.z < z1 + e));
  },
  near(r, R) { return (x, y, z) => { for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], b = r.p[i + 1], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = dx * dx + dy * dy + dz * dz || 1, k = clamp(((x - a.x) * dx + (y - a.y) * dy + (z - a.z) * dz) / l, 0, 1); if ((x - a.x - dx * k) ** 2 + (y - a.y - dy * k) ** 2 + (z - a.z - dz * k) ** 2 < R * R) return 1; } return 0; }; },
  // the rail that starts and ends about here
  find(a, b) { const d = (v, q) => Math.hypot(v.x - q[0], v.y - q[1], v.z - q[2]); return W.rails.find((r) => { const p = r.p[0], q = r.p[r.p.length - 1]; return (d(p, a) < 0.9 && d(q, b) < 0.9) || (d(p, b) < 0.9 && d(q, a) < 0.9); }); },
  drop(...L) { for (const [a, b] of L) { const r = this.find(a, b); if (!r) { (W.miss = W.miss || []).push(["rail", a]); continue; } this.quads(this.near(r, 0.22), this.gone); W.rails.splice(W.rails.indexOf(r), 1); } },
  pierce(r, dx = 0, dy = 0, dz = 0) {
    let n = 0; const v = V3();
    for (let s = 1; s < r.len - 1; s += 0.5) { railP(r, s, v); const x = v.x + dx, y = v.y + dy, z = v.z + dz; for (const c of W.col) if (!c.edge && x > c.x0 + 0.05 && x < c.x1 - 0.05 && y > c.y0 + 0.05 && y < c.y1 - 0.12 && z > c.z0 + 0.05 && z < c.z1 - 0.05) { n++; break; } }
    return n;
  },
  unpierce() {
    for (const r of W.rails) {
      if (r.mv || r.edge || r.dyn || r.len > 90) continue;
      if (this.pierce(r) < 2) continue;
      const a = r.p[0], b = r.p[r.p.length - 1], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
      let to = null;
      for (const k of [0.4, 0.8, 1.2, 1.6, 2.2, 3]) { for (const [u, h] of [[k, 0], [-k, 0], [0, k], [k, k], [-k, k]]) if (!this.pierce(r, nx * u, h, nz * u)) { to = [nx * u, h, nz * u]; break; } if (to) break; }
      if (!to) { (W.miss = W.miss || []).push(["pierced", a.x, a.y, a.z]); continue; }
      this.quads(this.near(r, 0.22), (p, i) => { p[i] += to[0]; p[i + 1] += to[1]; p[i + 2] += to[2]; });
      for (const v of r.p) (v.x += to[0]), (v.y += to[1]), (v.z += to[2]);
      r.b[0] += to[0]; r.b[1] += to[0]; r.b[2] += to[2]; r.b[3] += to[2]; r.b[4] += to[1]; r.b[5] += to[1];
    }
  },
  // slots narrower than she is
  slots() {
    const C = W.col.filter((c) => !c.edge && !c.mv && !c.mv3 && !c.sw && c.y1 - c.y0 > 1.2), add = [];
    for (let i = 0; i < C.length; i++) for (let j = 0; j < C.length; j++) {
      const a = C[i], b = C[j], y0 = Math.max(a.y0, b.y0), y1 = Math.min(a.y1, b.y1);
      if (i === j || y1 - y0 < 1.2) continue;
      for (const [u0, u1, w0, w1] of [["x0", "x1", "z0", "z1"], ["z0", "z1", "x0", "x1"]]) {
        const g = b[u0] - a[u1], p = Math.max(a[w0], b[w0]), q = Math.min(a[w1], b[w1]);
        if (g < 0.12 || g > 0.72 || q - p < 0.3) continue;
        const f = { y0, y1, nog: 1, thin: 1 }; f[u0] = a[u1]; f[u1] = b[u0]; f[w0] = p; f[w1] = q;
        if (!C.some((c) => c !== a && c !== b && c.x0 < f.x1 && c.x1 > f.x0 && c.z0 < f.z1 && c.z1 > f.z0 && c.y0 < y1 - 0.2 && c.y1 > y0 + 0.2)) add.push(f);
      }
    }
    W.col.push(...add);
    return add.length;
  },
  // ---------------------------------------------------------------- railings
  STY: {
    stone: { c: [0.62, 0.52, 0.66], n: 0.62, r: 0.1, top: "stone", h: 0.88 },
    iron: { c: [0.07, 0.05, 0.1], n: 0.42, r: 0.028, tip: 1, h: 0.95 },
    red: { c: [0.55, 0.035, 0.06], n: 1.5, r: 0.07, bars: [0.4], h: 0.85, cap: [0.95, 0.6, 0.2] },
    steel: { c: [0.42, 0.44, 0.5], n: 1.6, r: 0.045, bars: [0.32, 0.62], h: 0.95 },
    yellow: { c: [0.95, 0.55, 0.05], n: 1.6, r: 0.045, bars: [0.5], h: 0.95 },
    bone: { c: [0.85, 0.72, 0.6], n: 0.9, r: 0.06, tip: 2, h: 0.85 },
    glass: { c: [0.85, 0.5, 0.16], n: 1.8, r: 0.04, pane: [0.32, 0.1, 0.3], h: 0.92 },
  },
  // from a to b on the floor at y. bare: there is a rail on it already
  fence(ax, az, bx, bz, y, sty, bare) {
    const S = this.STY[sty], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / S.n)), t = { tint: S.c }, at = (u, h) => [lerp(ax, bx, u), y + h, lerp(az, bz, u)], H = S.h, z = Math.abs(bx - ax) < 0.01;
    for (let i = 0; i <= n; i++) {
      const u = i / n, end = i === 0 || i === n;
      if (sty === "stone") { if (end) box(at(u, 0)[0] - 0.16, y, at(u, 0)[2] - 0.16, 0.32, H + 0.12, 0.32, "stone", { nc: 1, m: 1.4 }); else tubeq([at(u, 0.1), at(u, 0.34), at(u, 0.62), at(u, H - 0.1)], [0.06, 0.11, 0.05, 0.08], "_w", t, 6); }
      else if (S.tip === 2) tubeq([at(u, -0.1), at(u, 0.45), at(u, H + (i & 1 ? 0.16 : 0.02))], [0.1, 0.06, 0.012], "_w", t, 5);
      else tubeq([at(u, 0), at(u, S.tip ? H + (end ? 0.16 : 0.1) : H + (S.cap ? 0.12 : 0))], [end && S.tip ? 0.045 : S.r, S.tip ? 0.006 : S.r], "_w", t, 5);
      if (S.cap) cone(...at(u, H + 0.1), 0.1, 0.12, 6, "_w", { tint: S.cap, r1: 0.02 });
      if (S.pane && i < n) { const p = at(u + 0.04 / n, 0.1), q = at((i + 0.96) / n, 0.1); for (const f of [1, -1]) { const a = f > 0 ? p : q, b = f > 0 ? q : p; quad("_w", a, [b[0] - a[0], 0, b[2] - a[2]], [0, H - 0.2, 0], z ? [f, 0, 0] : [0, 0, f], 1, 1, { tint: S.pane }); } }
    }
    for (const h of S.bars || (S.tip === 1 ? [0.12] : [])) tubeq([at(0, h), at(1, h)], S.r * 0.7, "_w", t, 4);
    if (sty === "stone") { const w = z ? [0.26, L] : [L, 0.26], x0 = Math.min(ax, bx) - (z ? 0.13 : 0), z0 = Math.min(az, bz) - (z ? 0 : 0.13); box(x0, y + H - 0.12, z0, w[0], 0.14, w[1], "stone", { nc: 1, m: 1.4 }); box(x0, y, z0, w[0], 0.1, w[1], "stone", { nc: 1, m: 1.4 }); }
    else if (!bare) tubeq([at(0, H), at(1, H)], Math.max(0.045, S.r), "_w", t, 6);
    const k = z ? [0.07, 0] : [0, 0.07];
    W.col.push({ x0: Math.min(ax, bx) - k[0], x1: Math.max(ax, bx) + k[0], y0: y, y1: y + H, z0: Math.min(az, bz) - k[1], z1: Math.max(az, bz) + k[1], thin: 1, nog: 1 });
    if (!bare && L >= (typeof bare === "number" ? bare : 5.5)) {
      const mx = (ax + bx) * 0.5, mz = (az + bz) * 0.5, ry = y + H + 0.05;
      let clash = 0;
      for (const r of W.rails) {
        if (r.edge || r.mv || r.dyn) continue;
        const p = r.p[r.p.length >> 1];
        if (Math.abs(p.y - ry) > 1.1) continue;
        const d = Math.hypot(p.x - mx, p.z - mz);
        if (d > 0.95 && d < 2.2) { clash = 1; break; }
      }
      if (!clash) { rail([at(0, H + 0.05), at(1, H + 0.05)]); W.rails[W.rails.length - 1].legs = 1; }
    }
  },
  // wherever a floor ends over a drop and nothing else is there yet
  rim(sty, o = {}) {
    const lo = o.lo ?? 1.6, min = o.min ?? 1.7, st = 0.4, D = this.decks(lo).filter((c) => c.y1 < (o.hi ?? 40) && (!o.deck || o.deck(c))), F = [], R_ = [...W.rails], C = [...W.col], B = W.b;
    let m = 0;
    for (const c of D) for (const [ax, s] of [["x", 1], ["x", -1], ["z", 1], ["z", -1]]) {
      const u0 = ax === "x" ? c.z0 : c.x0, u1 = ax === "x" ? c.z1 : c.x1, e = (ax === "x" ? (s > 0 ? c.x1 : c.x0) : s > 0 ? c.z1 : c.z0), y = c.y1, n = Math.floor((u1 - u0) / st), P_ = (d, u) => (ax === "x" ? [e + s * d, u] : [u, e + s * d]);
      const ok = (u) => {
        const [ox, oz] = P_(0.6, u), [ix, iz] = P_(-0.35, u), [ex, ez] = P_(-0.12, u);
        if (ox < B[0] || ox > B[1] || oz < B[2] || oz > B[3]) return 0;
        if (o.at && !o.at(ox, y, oz)) return 0;
        if (Math.max(this.floor(ox, oz, y + 0.7), this.floor(ix, iz, y + 0.7) > y + 0.1 ? 99 : -99) > y - min) return 0;
        for (const b of C) if (!b.edge && b.y0 < y + 1.1 && b.y1 > y + 0.12 && ((ex > b.x0 - 0.1 && ex < b.x1 + 0.1 && ez > b.z0 - 0.1 && ez < b.z1 + 0.1) || (ox > b.x0 && ox < b.x1 && oz > b.z0 && oz < b.z1))) return 0;
        for (const b of C) if (b.mv && b.y1 > y - 2 && b.y0 < y + 2 && ox > b.x0 - 1.5 && ox < b.x1 + 1.5 && oz > b.z0 - 1.5 && oz < b.z1 + 1.5) return 0;
        let have = 1;
        for (const r of R_) {
          if (r.edge || r.mv || r.b[0] > ex + 1 || r.b[1] < ex - 1 || r.b[2] > ez + 1 || r.b[3] < ez - 1) continue;
          for (let i = 0; i < r.p.length - 1; i++) {
            const a = r.p[i], b = r.p[i + 1], dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz || 1, k = clamp(((ex - a.x) * dx + (ez - a.z) * dz) / l, 0, 1), d = Math.hypot(ex - a.x - dx * k, ez - a.z - dz * k), h = lerp(a.y, b.y, k) - y;
            if (d > 0.8 || h < -0.2 || h > 1.7) continue;
            const par = Math.abs(ax === "x" ? dz : dx) / Math.sqrt(l) > 0.96;
            if (par && h > 0.6 && d < 0.5) have = 2; else return 0; // a line that comes in here keeps its way free
          }
        }
        return have;
      };
      let a = -1, k = 0;
      const end = (i) => {
        const p = u0 + a * st + 0.1, q = u0 + i * st - 0.1, L = q - p, kind = k; a = -1; k = 0;
        if (L < (o.minL ?? 2.6)) return;
        // ways to jump through
        const g = L > 6.5 ? Math.max(1, Math.round(L / 11)) : 0, w = 2.2, l = (L - g * w) / (g + 1);
        for (let j = 0; j <= g; j++) { const x = p + j * (l + w); F.push([...P_(-0.12, x), ...P_(-0.12, x + l), y, kind === 2]); }
      };
      for (let i = 0; i <= n; i++) { const v = i < n ? ok(u0 + (i + 0.5) * st) : 0; if (v !== k) { if (a >= 0) end(i); if (v) (a = i), (k = v); } }
    }
    for (const f of F) { this.fence(f[0], f[1], f[2], f[3], f[4], sty, f[5]); m++; }
    return m;
  },
  // ---------------------------------------------------------------- things
  // put n things down, but only where there is room: w wide, d deep, on the floor under y
  put(k, L, o = {}) {
    for (const [x, z, q = 0, y = 0.4] of L) {
      const T_ = this.THING[k], [w, d, h] = T_, a = q & 1 ? d / 2 : w / 2, b = q & 1 ? w / 2 : d / 2, f = this.floor(x, z, y + 0.6), M = W.M;
      const bad = f < y - 1.2 || [[1, 1], [1, -1], [-1, 1], [-1, -1]].some(([i, j]) => Math.abs(this.floor(x + i * a * 0.9, z + j * b * 0.9, f + 0.4) - f) > 0.12) || this.hit(x - a - 0.15, f + 0.15, z - b - 0.15, x + a + 0.15, f + Math.max(h, 1.6), z + b + 0.15)
        || [M.spawn && [M.spawn[0], M.spawn[1]], ...(M.sp || [])].some((s) => s && Math.abs(s[0] - x) < a + 0.8 && Math.abs(s[1] - z) < b + 0.8)
        || W.rails.some((r) => !r.edge && r.b[4] < f + 3 && r.p.some((v, i) => { if (!i) return 0; const p = r.p[i - 1]; for (let u = 0; u <= 1; u += 0.1) { const X = lerp(p.x, v.x, u), Y = lerp(p.y, v.y, u), Z = lerp(p.z, v.z, u); if (Math.abs(X - x) < a + 0.5 && Math.abs(Z - z) < b + 0.5 && Y > f - 0.2 && Y < f + h + 1.2) return 1; } return 0; }));
      if (bad) { (W.miss = W.miss || []).push([k, x, z]); continue; }
      const p = PRK.R(x, z, q), P_ = (i, j, l) => { const v = p(i, 0, l); return [v[0], f + j, v[2]]; };
      T_[3](P_, x, f, z, q, o);
    }
  },
  sol(P_, a0, y0, b0, a1, y1, b1, o = {}) { const u = P_(a0, y0, b0), v = P_(a1, y1, b1); W.col.push({ x0: Math.min(u[0], v[0]), y0: u[1], z0: Math.min(u[2], v[2]), x1: Math.max(u[0], v[0]), y1: v[1], z1: Math.max(u[2], v[2]), ...o }); },
  slab(P_, a0, y0, b0, a1, y1, b1, tex, o) { const u = P_(a0, y0, b0), v = P_(a1, y1, b1); box(Math.min(u[0], v[0]), u[1], Math.min(u[2], v[2]), Math.abs(u[0] - v[0]), y1 - y0, Math.abs(u[2] - v[2]), tex, { nc: 1, m: 1.3, ...o }); },
  glow(P_, a, y, b, c = [1.2, 0.35, 0.12]) { W.halo.push([...P_(a, y, b), c]); },
};
{
  const M = MEND, IR = [0.09, 0.07, 0.13], GO = [0.85, 0.5, 0.16], BO = [0.85, 0.74, 0.62], WD = [0.62, 0.36, 0.34], RE = [0.6, 0.03, 0.07], w1 = (tint, em) => (em ? { tint, em } : { tint });
  const fire = (P_, y, k = 1) => { cone(...P_(0, y, 0), 0.2 * k, 0.62 * k, 6, "_w", { tint: [2, 0.5, 0.08], em: 1.4, r1: 0.01 }); cone(...P_(0.06 * k, y, 0.05 * k), 0.1 * k, 0.4 * k, 5, "_w", { tint: [2.4, 1.4, 0.3], em: 1.6, r1: 0.01 }); M.glow(P_, 0, y + 0.35, 0); };
  // name: [wide, deep, high, how it is built]
  M.THING = {
    pew: [3, 0.9, 1.1, (P_) => { for (const s of [-1.45, 1.45]) { M.slab(P_, s - 0.06, 0, -0.42, s + 0.06, 1.15, -0.28, "wood"); M.slab(P_, s - 0.06, 0, -0.42, s + 0.06, 0.62, 0.38, "wood"); cone(...P_(s, 1.15, -0.35), 0.09, 0.2, 5, "_w", { tint: GO, r1: 0.01 }); } M.slab(P_, -1.4, 0.4, -0.3, 1.4, 0.48, 0.32, "wood"); M.slab(P_, -1.4, 0.5, -0.4, 1.4, 1.05, -0.31, "wood"); M.sol(P_, -1.5, 0, -0.42, 1.5, 0.5, 0.36); M.sol(P_, -1.5, 0.5, -0.42, 1.5, 1.08, -0.28, { thin: 1 }); }],
    candles: [0.9, 0.9, 1.9, (P_) => { tubeq([P_(0, 0, 0), P_(0, 1.3, 0)], 0.05, "_w", w1(IR), 6); for (let i = 0; i < 3; i++) { const a = i * 2.1; tubeq([P_(0, 0.2, 0), P_(Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38)], 0.035, "_w", w1(IR), 4); } for (const [a, h] of [[-0.4, 1.35], [-0.2, 1.5], [0, 1.65], [0.2, 1.5], [0.4, 1.35]]) { tubeq([P_(0, 1.2, 0), P_(a, h - 0.12, 0), P_(a, h, 0)], 0.025, "_w", w1(IR), 4); tubeq([P_(a, h, 0), P_(a, h + 0.2, 0)], 0.04, "_w", w1([0.9, 0.8, 0.66]), 5); cone(...P_(a, h + 0.2, 0), 0.03, 0.13, 5, "_w", { tint: [2.4, 1.3, 0.3], em: 1.6, r1: 0.004 }); } M.glow(P_, 0, 1.8, 0); M.sol(P_, -0.16, 0, -0.16, 0.16, 1.6, 0.16, { nog: 1 }); }],
    brazier: [1.1, 1.1, 1.3, (P_) => { for (let i = 0; i < 3; i++) { const a = i * 2.094; tubeq([P_(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5), P_(Math.cos(a) * 0.2, 0.5, Math.sin(a) * 0.2), P_(Math.cos(a) * 0.48, 0.95, Math.sin(a) * 0.48)], 0.045, "_w", w1(IR), 5); } cone(...P_(0, 0.62, 0), 0.22, 0.32, 9, "_w", { tint: IR, r1: 0.5 }); fire(P_, 0.9, 1.4); M.sol(P_, -0.42, 0, -0.42, 0.42, 0.98, 0.42); }],
    urn: [0.9, 0.9, 1.5, (P_) => { M.slab(P_, -0.36, 0, -0.36, 0.36, 0.5, 0.36, "stone"); tubeq([P_(0, 0.5, 0), P_(0, 0.62, 0), P_(0, 0.95, 0), P_(0, 1.15, 0), P_(0, 1.25, 0)], [0.2, 0.12, 0.36, 0.28, 0.38], "_w", w1([0.55, 0.48, 0.6]), 9); for (let i = 0; i < 6; i++) { const a = i * 1.047; tubeq([P_(0, 1.2, 0), P_(Math.cos(a) * 0.3, 1.6, Math.sin(a) * 0.3), P_(Math.cos(a) * 0.55, 1.45, Math.sin(a) * 0.55)], [0.05, 0.03, 0.004], "_w", w1([0.05, 0.16, 0.09]), 4); if (i & 1) cone(...P_(Math.cos(a) * 0.3, 1.58, Math.sin(a) * 0.3), 0.1, 0.12, 6, "_w", { tint: [0.7, 0.03, 0.08], r1: 0.05 }); } M.sol(P_, -0.36, 0, -0.36, 0.36, 1.2, 0.36); }],
    statue: [2, 2, 4, (P_) => { M.slab(P_, -0.95, 0, -0.95, 0.95, 0.5, 0.95, "stone"); M.slab(P_, -0.7, 0.5, -0.7, 0.7, 1.35, 0.7, "stone"); const c = w1([0.42, 0.38, 0.5]); tubeq([P_(0, 1.35, 0), P_(0, 1.9, 0), P_(0, 2.6, 0.03), P_(0, 3.05, 0), P_(0, 3.2, 0)], [0.52, 0.34, 0.24, 0.3, 0.1], "_w", c, 9); tubeq([P_(0, 3.2, 0), P_(0, 3.36, 0.03), P_(0, 3.55, 0.02), P_(0, 3.68, 0)], [0.1, 0.19, 0.18, 0.03], "_w", c, 8); for (const s of [1, -1]) { tubeq([P_(s * 0.26, 3, 0), P_(s * 0.4, 2.55, 0.16), P_(0.02 * s, 2.5, 0.42)], [0.1, 0.08, 0.05], "_w", c, 6); for (let i = 0; i < 4; i++) tubeq([P_(s * 0.12, 2.9, -0.2), P_(s * (0.7 + i * 0.12), 3.5 - i * 0.28, -0.4), P_(s * (1.05 - i * 0.1), 3.1 - i * 0.42, -0.35)], [0.1, 0.12, 0.01], "_w", c, 5); } tubeq([P_(0, 2.75, 0.42), P_(0, 1.4, 0.46)], [0.05, 0.02], "_w", w1(IR), 5); tubeq([P_(-0.2, 2.45, 0.43), P_(0.2, 2.45, 0.43)], 0.035, "_w", w1(IR), 5); M.sol(P_, -0.95, 0, -0.95, 0.95, 0.5, 0.95); M.sol(P_, -0.7, 0.5, -0.7, 0.7, 1.35, 0.7); M.sol(P_, -0.3, 1.35, -0.3, 0.3, 3.6, 0.3, { nog: 1 }); }],
    stall: [3.4, 2, 2.7, (P_) => { for (const a of [-1.6, 1.6]) for (const [b, h] of [[-0.8, 2.5], [0.8, 2.1]]) tubeq([P_(a, 0, b), P_(a, h, b)], 0.055, "_w", w1(WD), 5); for (let i = 0; i < 6; i++) { const a = -1.75 + i * 0.583, A_ = P_(a, 2.6, -0.95), B_ = P_(a + 0.583, 2.6, -0.95), C_ = P_(a + 0.583, 2.05, 1.15), D_ = P_(a, 2.05, 1.15), o = w1(i & 1 ? [0.75, 0.62, 0.55] : RE); q4("_w", D_, C_, B_, A_, 1, 1, o); q4("_w", A_, B_, C_, D_, 1, 1, o); } M.sol(P_, -1.75, 2.12, -0.9, 1.75, 2.36, 1.1, { nog: 1 }); M.slab(P_, -1.6, 0, 0.1, 1.6, 0.85, 0.75, "wood"); M.sol(P_, -1.6, 0, 0.1, 1.6, 0.85, 0.75); for (let i = 0; i < 5; i++) cone(...P_(-1.25 + i * 0.62, 0.85, 0.42), 0.2, 0.24, 7, "_w", { tint: [[0.7, 0.05, 0.07], [0.85, 0.5, 0.12], [0.3, 0.05, 0.3]][i % 3], r1: 0.09 }); cone(...P_(0, 1.75, 0.5), 0.12, 0.22, 6, "_w", { tint: [2, 1, 0.35], em: 1.4, r1: 0.12 }); M.glow(P_, 0, 1.85, 0.5, [1.2, 0.6, 0.25]); }],
    crate: [1.2, 1.2, 1.1, (P_, x, f, z) => { M.slab(P_, -0.55, 0, -0.55, 0.55, 1.05, 0.55, "plank"); for (const a of [-0.57, 0.5]) { M.slab(P_, a, 0, -0.58, a + 0.07, 1.07, -0.5, "_w", w1(IR)); M.slab(P_, a, 0, 0.5, a + 0.07, 1.07, 0.58, "_w", w1(IR)); } M.sol(P_, -0.55, 0, -0.55, 0.55, 1.05, 0.55); }],
    drums: [1.8, 1.2, 1, (P_) => { for (const [a, b, c] of [[-0.45, 0, [0.6, 0.06, 0.06]], [0.32, 0.22, [0.75, 0.45, 0.06]]]) { const v = P_(a, 0, b); for (const [h, r] of [[0, 0.31], [0.3, 0.33], [0.62, 0.33]]) cone(v[0], v[1] + h, v[2], r, 0.32, 10, "_w", { tint: c, r1: r }); M.sol(P_, a - 0.3, 0, b - 0.3, a + 0.3, 0.94, b + 0.3); } }],
    spool: [1.5, 1.5, 0.9, (P_) => { cone(...P_(0, 0, 0), 0.72, 0.1, 14, "plank", { r1: 0.72 }); cone(...P_(0, 0.1, 0), 0.4, 0.62, 12, "_w", { tint: [0.4, 0.04, 0.07], r1: 0.4 }); cone(...P_(0, 0.72, 0), 0.72, 0.1, 14, "plank", { r1: 0.72 }); M.sol(P_, -0.6, 0, -0.6, 0.6, 0.82, 0.6); }],
    lift: [1.6, 3, 2.2, (P_) => { const Y = w1([0.9, 0.5, 0.05]); M.slab(P_, -0.55, 0.25, -1.2, 0.55, 0.85, 0.45, "_w", Y); M.slab(P_, -0.5, 0.85, -1.2, 0.5, 1.2, -0.7, "_w", w1(IR)); for (const a of [-0.5, 0.5]) { tubeq([P_(a, 0.85, -1), P_(a, 2.1, -0.75), P_(a, 2.1, 0.2), P_(a, 0.85, 0.4)], 0.045, "_w", w1(IR), 5); tubeq([P_(a * 0.7, 0, 0.55), P_(a * 0.7, 2.2, 0.55)], 0.06, "_w", w1(IR), 5); M.slab(P_, a * 0.7 - 0.07, 0.06, 0.55, a * 0.7 + 0.07, 0.12, 1.5, "_w", w1([0.4, 0.42, 0.48])); for (const b of [-0.85, 0.2]) tubeq([P_(a * 0.95, 0.28, b), P_(a * 1.3, 0.28, b)], 0.28, "_w", w1([0.04, 0.03, 0.05]), 9); } M.sol(P_, -0.65, 0, -1.2, 0.65, 1.15, 0.6); M.sol(P_, -0.5, 2.02, -0.78, 0.5, 2.15, 0.3, { nog: 1 }); }],
    lounge: [1, 2.2, 0.9, (P_) => { M.slab(P_, -0.42, 0.24, -0.5, 0.42, 0.38, 1, "_w", w1([0.55, 0.03, 0.1])); q4("_w", P_(-0.42, 0.38, -0.5), P_(0.42, 0.38, -0.5), P_(0.42, 0.95, -1), P_(-0.42, 0.95, -1), 1, 1, w1([0.6, 0.03, 0.11])); q4("_w", P_(-0.42, 0.95, -1.03), P_(0.42, 0.95, -1.03), P_(0.42, 0.3, -0.55), P_(-0.42, 0.3, -0.55), 1, 1, w1(GO)); for (const a of [-0.38, 0.38]) for (const b of [-0.85, 0.9]) tubeq([P_(a, 0, b), P_(a, 0.3, b)], 0.035, "_w", w1(GO), 5); M.sol(P_, -0.42, 0, -1, 0.42, 0.4, 1); }],
    booth: [3, 2.2, 1.2, (P_) => { const V = w1([0.4, 0.015, 0.06]); M.slab(P_, -1.4, 0, -1, 1.4, 0.46, -0.35, "_w", V); M.slab(P_, -1.5, 0, -1.08, 1.5, 1.15, -0.95, "_w", V); for (const s of [1, -1]) { M.slab(P_, s > 0 ? 0.85 : -1.5, 0, -0.35, s > 0 ? 1.5 : -0.85, 0.46, 0.7, "_w", V); M.slab(P_, s > 0 ? 1.42 : -1.52, 0, -1, s > 0 ? 1.52 : -1.42, 1.15, 0.72, "_w", V); } for (let i = 0; i < 9; i++) cone(...P_(-1.3 + i * 0.325, 0.85, -0.93), 0.03, 0.03, 5, "_w", { tint: GO }); cone(...P_(0, 0, 0.25), 0.25, 0.06, 10, "_w", { tint: GO }); tubeq([P_(0, 0, 0.25), P_(0, 0.62, 0.25)], 0.04, "_w", w1(GO), 6); cone(...P_(0, 0.62, 0.25), 0.45, 0.05, 14, "_w", { tint: [0.06, 0.03, 0.08], r1: 0.45 }); tubeq([P_(0.1, 0.67, 0.2), P_(0.1, 0.86, 0.2), P_(0.1, 0.98, 0.2)], [0.045, 0.045, 0.015], "_w", w1([0.05, 0.2, 0.1]), 6); M.sol(P_, -1.5, 0, -1.08, 1.5, 0.46, -0.35); M.sol(P_, -1.5, 0.46, -1.08, 1.5, 1.15, -0.92, { thin: 1 }); for (const s of [1, -1]) M.sol(P_, s > 0 ? 0.85 : -1.5, 0, -0.35, s > 0 ? 1.5 : -0.85, 0.46, 0.7); M.sol(P_, -0.4, 0, -0.15, 0.4, 0.68, 0.65, { nog: 1 }); }],
    counter: [4, 1.6, 2.4, (P_) => { M.slab(P_, -1.9, 0, 0, 1.9, 1, 0.6, "_w", w1([0.07, 0.03, 0.09])); M.slab(P_, -2, 1, -0.05, 2, 1.1, 0.72, "_w", w1(GO)); M.slab(P_, -1.85, 0.2, 0.6, 1.85, 0.28, 0.63, "_w", w1([2, 0.15, 0.5], 1.4)); M.sol(P_, -2, 0, -0.05, 2, 1.1, 0.7); for (const y of [1, 1.6, 2.2]) M.slab(P_, -1.8, y, -0.8, 1.8, y + 0.05, -0.5, "_w", w1(GO)); for (let i = 0; i < 22; i++) { const y = i < 11 ? 1.05 : 1.65, a = -1.65 + (i % 11) * 0.33, h = 0.26 + ((i * 7) % 5) * 0.03; tubeq([P_(a, y, -0.65), P_(a, y + h, -0.65), P_(a, y + h + 0.12, -0.65)], [0.05, 0.05, 0.018], "_w", w1([[0.05, 0.22, 0.12], [0.5, 0.03, 0.06], [0.75, 0.42, 0.1], [0.25, 0.08, 0.35]][i % 4]), 5); } M.slab(P_, -1.9, 0, -0.82, 1.9, 2.3, -0.78, "_w", w1([0.2, 0.02, 0.06])); M.sol(P_, -1.9, 0, -0.82, 1.9, 2.3, -0.5); for (const a of [-1.2, 0, 1.2]) { tubeq([P_(a, 0, 1.15), P_(a, 0.68, 1.15)], 0.035, "_w", w1(GO), 5); cone(...P_(a, 0.68, 1.15), 0.2, 0.1, 10, "_w", { tint: RE, r1: 0.2 }); } M.glow(P_, 0, 1.6, 0.4, [1.1, 0.2, 0.5]); }],
    chairs: [3, 0.8, 1, (P_) => { for (let i = 0; i < 4; i++) { const a = -1.12 + i * 0.75; for (const s of [-0.2, 0.2]) { tubeq([P_(a + s, 0, 0.25), P_(a + s, 0.9, -0.25)], 0.022, "_w", w1([0.35, 0.36, 0.42]), 4); tubeq([P_(a + s, 0, -0.25), P_(a + s, 0.45, 0.2)], 0.022, "_w", w1([0.35, 0.36, 0.42]), 4); } M.slab(P_, a - 0.22, 0.43, -0.18, a + 0.22, 0.47, 0.22, "_w", w1([0.08, 0.06, 0.1])); M.slab(P_, a - 0.22, 0.66, -0.25, a + 0.22, 0.9, -0.21, "_w", w1(i % 3 ? [0.08, 0.06, 0.1] : RE)); } M.sol(P_, -1.4, 0, -0.26, 1.4, 0.5, 0.26); }],
    truss: [1.4, 1.4, 6.4, (P_, x, f, z) => { const H = 6.3 - f; for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) tubeq([P_(a, 0, b), P_(a, H, b)], 0.05, "_w", w1([0.3, 0.3, 0.36]), 5); for (let i = 0; i < 6; i++) { const y = (i * H) / 6, y1 = ((i + 1) * H) / 6; tubeq([P_(-0.5, y, 0.5), P_(0.5, y1, 0.5)], 0.025, "_w", w1([0.3, 0.3, 0.36]), 4); tubeq([P_(0.5, y, -0.5), P_(-0.5, y1, -0.5)], 0.025, "_w", w1([0.3, 0.3, 0.36]), 4); tubeq([P_(0.5, y, 0.5), P_(0.5, y1, -0.5)], 0.025, "_w", w1([0.3, 0.3, 0.36]), 4); tubeq([P_(-0.5, y, -0.5), P_(-0.5, y1, 0.5)], 0.025, "_w", w1([0.3, 0.3, 0.36]), 4); } M.slab(P_, -0.65, H - 0.12, -0.65, 0.65, H, 0.65, "metal"); for (const a of [-0.3, 0.3]) cone(...P_(a, H - 0.5, 0.7), 0.16, 0.22, 7, "_w", { tint: [2.2, 1.8, 1.3], em: 1.5, r1: 0.2 }); M.glow(P_, 0, H - 0.4, 0.8, [1.3, 1, 0.7]); M.sol(P_, -0.55, 0, -0.55, 0.55, H, 0.55); }],
    rack: [2.2, 0.8, 1.9, (P_) => { for (const a of [-1, 1]) tubeq([P_(a, 0, 0), P_(a, 1.7, 0)], 0.07, "_w", w1(WD), 6); for (const y of [0.45, 1.45]) tubeq([P_(-1.05, y, 0), P_(1.05, y, 0)], 0.05, "_w", w1(WD), 5); for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4; tubeq([P_(a, 0.05, 0.22), P_(a, 1.75, -0.02)], 0.026, "_w", w1(i & 1 ? WD : IR), 5); if (i & 1) cone(...P_(a, 1.74, -0.02), 0.07, 0.34, 4, "_w", { tint: [0.6, 0.6, 0.68], r1: 0.004 }); else { M.slab(P_, a - 0.04, 0.8, 0.02, a + 0.04, 1.9, 0.05, "_w", w1([0.6, 0.6, 0.68])); M.slab(P_, a - 0.15, 0.76, 0, a + 0.15, 0.81, 0.09, "_w", w1(GO)); } } M.sol(P_, -1.1, 0, -0.15, 1.1, 1.75, 0.25, { thin: 1 }); }],
    fit: [2.6, 1, 0.6, (P_) => { M.slab(P_, -1.25, 0.2, -0.42, 1.25, 0.5, 0.42, "_w", w1([0.55, 0.02, 0.08])); for (let i = 0; i < 6; i++) for (const b of [-0.18, 0.18]) cone(...P_(-1.04 + i * 0.416, 0.5, b), 0.035, 0.025, 6, "_w", { tint: GO }); for (const a of [-1.1, 1.1]) for (const b of [-0.3, 0.3]) tubeq([P_(a, 0.22, b), P_(a, 0, b)], [0.05, 0.02], "_w", w1(GO), 5); M.sol(P_, -1.25, 0, -0.42, 1.25, 0.52, 0.42); }],
    vitrine: [1.4, 1.4, 1.9, (P_) => { M.slab(P_, -0.55, 0, -0.55, 0.55, 0.95, 0.55, "_w", w1([0.05, 0.03, 0.07])); M.slab(P_, -0.6, 0.95, -0.6, 0.6, 1.02, 0.6, "_w", w1(GO)); for (const a of [-0.52, 0.52]) for (const b of [-0.52, 0.52]) tubeq([P_(a, 1, b), P_(a, 1.8, b)], 0.025, "_w", w1(GO), 4); M.slab(P_, -0.55, 1.8, -0.55, 0.55, 1.85, 0.55, "_w", w1(GO)); for (const s of [0.13, -0.13]) { tubeq([P_(s, 1.32, -0.24), P_(s, 1.3, -0.08), P_(s, 1.1, 0.14), P_(s, 1.06, 0.32)], [0.06, 0.055, 0.055, 0.015], "_w", w1([0.04, 0.02, 0.05]), 6); tubeq([P_(s, 1.28, -0.24), P_(s, 1.02, -0.26)], [0.03, 0.01], "_w", w1([0.9, 0.03, 0.07]), 5); } M.glow(P_, 0, 1.6, 0, [1, 0.6, 0.4]); M.sol(P_, -0.6, 0, -0.6, 0.6, 1.85, 0.6); }],
    boxes: [1.6, 1, 1.4, (P_) => { [[-0.4, 0, 0], [0.38, 0, 0.06], [-0.3, 0.32, 0.03], [0.4, 0.32, -0.04], [-0.1, 0.64, 0], [0.05, 0.96, 0.05]].forEach(([a, y, b], i) => { M.slab(P_, a - 0.36, y, b - 0.24, a + 0.36, y + 0.25, b + 0.24, "_w", w1(i % 3 === 1 ? [0.08, 0.05, 0.09] : [0.6, 0.55, 0.52])); M.slab(P_, a - 0.38, y + 0.22, b - 0.26, a + 0.38, y + 0.31, b + 0.26, "_w", w1(RE)); }); M.sol(P_, -0.76, 0, -0.28, 0.76, 0.64, 0.3); M.sol(P_, -0.46, 0.64, -0.26, 0.42, 1.27, 0.3); }],
    block: [2.4, 1.4, 1, (P_) => { M.slab(P_, -1.1, 0.72, -0.6, 1.1, 0.95, 0.6, "plank", { tint: [0.9, 0.62, 0.55] }); for (const a of [-0.95, 0.95]) for (const b of [-0.45, 0.45]) M.slab(P_, a - 0.09, 0, b - 0.09, a + 0.09, 0.72, b + 0.09, "_w", w1([0.4, 0.42, 0.48])); tubeq([P_(-0.6, 1.02, 0.05), P_(-0.1, 1.06, 0.1), P_(0.25, 1.02, 0)], [0.1, 0.2, 0.06], "_w", w1([0.6, 0.1, 0.12]), 7); M.slab(P_, 0.5, 0.95, -0.2, 0.54, 1.35, 0.16, "_w", w1([0.65, 0.66, 0.74])); tubeq([P_(0.52, 1.28, 0.16), P_(0.52, 1.34, 0.46)], 0.035, "_w", w1(IR), 5); M.sol(P_, -1.1, 0, -0.6, 1.1, 0.95, 0.6); }],
    show: [3.4, 1.4, 1.5, (P_) => { M.slab(P_, -1.6, 0, -0.55, 1.6, 0.85, 0.55, "_w", w1([0.72, 0.7, 0.74])); M.slab(P_, -1.62, 0.3, 0.55, 1.62, 0.42, 0.58, "_w", w1([0.8, 0.03, 0.06])); for (const a of [-1.58, 0, 1.58]) tubeq([P_(a, 0.85, 0.5), P_(a, 1.4, 0.1), P_(a, 1.4, -0.5)], 0.03, "_w", w1([0.45, 0.46, 0.52]), 5); M.slab(P_, -1.6, 1.38, -0.55, 1.6, 1.43, 0.12, "_w", w1([0.4, 0.42, 0.5])); for (let i = 0; i < 6; i++) tubeq([P_(-1.3 + i * 0.52, 0.92, 0.1), P_(-1.1 + i * 0.52, 0.98, 0.05), P_(-0.98 + i * 0.52, 0.9, 0)], [0.09, 0.13, 0.05], "_w", w1([[0.6, 0.08, 0.1], [0.75, 0.35, 0.32], [0.4, 0.04, 0.06]][i % 3]), 6); M.sol(P_, -1.62, 0, -0.55, 1.62, 1.43, 0.55); }],
    carcass: [2.4, 0.9, 2.4, (P_) => { for (const a of [-1.1, 1.1]) { tubeq([P_(a, 0.1, -0.35), P_(a, 2.2, 0), P_(a, 0.1, 0.35)], 0.05, "_w", w1([0.42, 0.44, 0.5]), 5); } tubeq([P_(-1.2, 2.2, 0), P_(1.2, 2.2, 0)], 0.055, "_w", w1([0.42, 0.44, 0.5]), 6); for (const a of [-0.6, 0.05, 0.7]) { tubeq([P_(a, 2.2, 0), P_(a, 1.95, 0)], 0.02, "_w", w1(IR), 4); tubeq([P_(a, 1.98, 0), P_(a, 1.6, 0.03), P_(a, 1, 0), P_(a, 0.5, 0.02)], [0.06, 0.2, 0.24, 0.1], "_w", w1([0.55, 0.08, 0.1]), 7); for (let i = 0; i < 4; i++) tubeq([P_(a - 0.16, 1.5 - i * 0.16, 0.17), P_(a, 1.46 - i * 0.16, 0.25), P_(a + 0.16, 1.5 - i * 0.16, 0.17)], 0.018, "_w", w1(BO), 4); } M.sol(P_, -1.2, 0, -0.25, 1.2, 2.25, 0.25, { thin: 1 }); }],
    ribs: [3.4, 1.6, 2.6, (P_) => { for (let i = 0; i < 3; i++) { const b = -0.6 + i * 0.6, h = [2.1, 2.5, 2.2][i]; for (const s of [1, -1]) tubeq([P_(s * 1.45, -0.1, b), P_(s * 1.6, h * 0.45, b), P_(s * 1.1, h * 0.85, b), P_(s * 0.2, h, b)], [0.17, 0.15, 0.11, 0.05], "_w", w1(BO), 6); } tubeq([P_(0, 2.15, -0.8), P_(0, 2.52, 0), P_(0, 2.25, 0.8)], [0.1, 0.16, 0.1], "_w", w1(BO), 6); for (const s of [1, -1]) M.sol(P_, s > 0 ? 1.3 : -1.72, 0, -0.75, s > 0 ? 1.72 : -1.3, 1.5, 0.75); M.sol(P_, -1.2, 2.1, -0.75, 1.2, 2.55, 0.75, { nog: 1 }); }],
    marrow: [1.2, 1.2, 1.1, (P_) => { cone(...P_(0, 0, 0), 0.5, 0.5, 7, "_w", { tint: BO, r1: 0.26 }); for (let i = 0; i < 6; i++) { const a = i * 1.047; tubeq([P_(Math.cos(a) * 0.25, 0.4, Math.sin(a) * 0.25), P_(Math.cos(a) * 0.52, 0.75, Math.sin(a) * 0.52), P_(Math.cos(a) * 0.38, 1.15, Math.sin(a) * 0.38)], [0.1, 0.08, 0.01], "_w", w1(BO), 5); } cone(...P_(0, 0.5, 0), 0.34, 0.4, 8, "_w", { tint: [2, 0.12, 0.12], em: 1.5, r1: 0.1 }); M.glow(P_, 0, 0.9, 0, [1.3, 0.12, 0.12]); M.sol(P_, -0.42, 0, -0.42, 0.42, 0.9, 0.42); }],
    pergola: [5, 3.4, 2.9, (P_) => { for (const a of [-2.3, 2.3]) for (const b of [-1.5, 1.5]) { M.slab(P_, a - 0.13, 0, b - 0.13, a + 0.13, 2.6, b + 0.13, "stone"); M.sol(P_, a - 0.15, 0, b - 0.15, a + 0.15, 2.6, b + 0.15, { nog: 1 }); } for (const b of [-1.5, 1.5]) M.slab(P_, -2.6, 2.6, b - 0.1, 2.6, 2.8, b + 0.1, "wood"); for (let i = 0; i < 8; i++) { const a = -2.4 + i * 0.686; M.slab(P_, a - 0.05, 2.8, -1.8, a + 0.05, 2.95, 1.8, "wood"); } M.sol(P_, -2.6, 2.6, -1.7, 2.6, 2.95, 1.7); for (let i = 0; i < 9; i++) { const a = -2.3 + i * 0.57, s = i & 1 ? 1.5 : -1.5; tubeq([P_(a, 2.8, s), P_(a + 0.15, 2.4, s * 1.06), P_(a + 0.05, 2 - (i % 3) * 0.15, s * 1.04)], [0.05, 0.04, 0.01], "_w", w1([0.05, 0.16, 0.09]), 4); cone(...P_(a + 0.1, 2.38, s * 1.06), 0.09, 0.1, 6, "_w", { tint: [0.7, 0.03, 0.08], r1: 0.04 }); } }],
    seat: [2.4, 0.8, 1, (P_, x, f, z, q) => { for (const s of [-1.05, 1.05]) tubeq([P_(s, 0, 0.3), P_(s, 0.42, 0.34), P_(s, 0.62, 0.42), P_(s, 0.6, 0.12), P_(s, 0.44, -0.16), P_(s, 0.95, -0.34)], 0.045, "_w", w1(IR), 5); for (const b of [-0.12, 0.08, 0.28]) M.slab(P_, -1.2, 0.42, b - 0.08, 1.2, 0.48, b + 0.08, "plank", w1(WD)); for (const y of [0.62, 0.82]) M.slab(P_, -1.2, y, -0.32, 1.2, y + 0.13, -0.26, "plank", w1(WD)); M.sol(P_, -1.2, 0, -0.36, 1.2, 0.5, 0.38); M.sol(P_, -1.2, 0.5, -0.36, 1.2, 0.98, -0.22, { thin: 1 }); }],
    banner: [1.2, 0.8, 3.4, (P_) => { cone(...P_(0, 0, 0), 0.38, 0.14, 8, "_w", { tint: IR, r1: 0.2 }); tubeq([P_(0, 0, 0), P_(0, 3.3, 0)], 0.045, "_w", w1(IR), 5); tubeq([P_(-0.55, 3.05, 0), P_(0.55, 3.05, 0)], 0.035, "_w", w1(GO), 5); cone(...P_(0, 3.3, 0), 0.09, 0.26, 4, "_w", { tint: GO, r1: 0.005 }); for (const s of [1, -1]) { const e = s * 0.03; q4("_w", P_(-0.48 * s, 1.35, e), P_(0.48 * s, 1.35, e), P_(0.48 * s, 3.03, e), P_(-0.48 * s, 3.03, e), 1, 1, w1([0.42, 0.012, 0.03])); q4("_w", P_(-0.48 * s, 1.35, e), P_(0, 1, e), P_(0, 1, e), P_(0.48 * s, 1.35, e), 1, 1, w1([0.42, 0.012, 0.03])); tubeq([P_(0, 1.6, e * 1.5), P_(0, 2.75, e * 1.5)], 0.03, "_w", w1([0.03, 0.01, 0.02]), 4); tubeq([P_(-0.25, 2.4, e * 1.5), P_(0.25, 2.4, e * 1.5)], 0.03, "_w", w1([0.03, 0.01, 0.02]), 4); } M.sol(P_, -0.12, 0, -0.12, 0.12, 3.2, 0.12, { nog: 1 }); }],
  };
  // both sides of a line, or all four corners
  const X2 = (L) => L.flatMap(([x, z, q = 0, y]) => [[x, z, q, y], [-x, z, q & 1 ? q ^ 2 : q, y]]), X4 = (L) => L.flatMap(([x, z, q = 0, y]) => [[x, z, q, y], [-x, z, q & 1 ? q ^ 2 : q, y], [x, -z, q & 1 ? q : q ^ 2, y], [-x, -z, q ^ 2, y]]);
  // ---------------------------------------------------------------- map by map
  M.MAP = {
    shrine() {
      M.rim("red", { lo: 0.9, min: 1.1, hi: 9 });
      for (const s of [1, -1]) M.wipe(s * 27.8 - 0.1, 90, 0, s * 27.8 + 0.1, 91, 1), W.col.push({ x0: s * 27.8 - 0.55, x1: s * 27.8 + 0.55, y0: 2.4, y1: 3.6, z0: -0.7, z1: 0.7 });
      // the sea round the garden: gates standing in the water, islets with a light
      const Y = W.pool ?? -1.5, T = [0.5, 0.03, 0.05];
      for (const [x, z, k] of [[-32, -36, 1], [32, -38, 1.2], [33, 36, 1.1], [-34, 37, 0.9]]) {
        for (const s of [1, -1]) { tubeq([[x + s * 2.4 * k, Y - 1, z], [x + s * 2.15 * k, Y + 5 * k, z]], [0.3 * k, 0.24 * k], "_w", w1(T), 9); solidP(x + s * 2.3 * k, Y - 1, Y + 5 * k, z, 0.3 * k); }
        tubeq([[x - 3.4 * k, Y + 5.45 * k, z], [x - 1.6 * k, Y + 5.1 * k, z], [x + 1.6 * k, Y + 5.1 * k, z], [x + 3.4 * k, Y + 5.45 * k, z]], [0.2 * k, 0.26 * k, 0.26 * k, 0.2 * k], "_w", w1([0.04, 0.02, 0.05]), 6);
        tubeq([[x - 2.7 * k, Y + 4.1 * k, z], [x + 2.7 * k, Y + 4.1 * k, z]], 0.15 * k, "_w", w1(T), 6);
        rail([[x - 3.3 * k, Y + 5.62 * k, z], [x - 1.6 * k, Y + 5.38 * k, z], [x + 1.6 * k, Y + 5.38 * k, z], [x + 3.3 * k, Y + 5.62 * k, z]]); W.rails[W.rails.length - 1].legs = 1;
        W.col.push({ x0: x - 2.7 * k, x1: x + 2.7 * k, y0: Y + 3.95 * k, y1: Y + 4.25 * k, z0: z - 0.15, z1: z + 0.15, thin: 1 });
        for (const [a, b, r] of [[-5 * k, 3, 1.5], [4.6 * k, -3.4, 1.8]]) { const h = 1.25; cone(x + a, Y - 0.6, z + b, r * 1.2, 0.6 + h, 8, "stone", { r1: r, m: 1.4 }); W.col.push({ x0: x + a - r * 0.85, x1: x + a + r * 0.85, y0: Y - 0.6, y1: Y + h, z0: z + b - r * 0.85, z1: z + b + r * 0.85 }); const p = [x + a, z + b]; cone(p[0], Y + h, p[1], 0.24, 0.7, 6, "stone", { r1: 0.16 }); cone(p[0], Y + h + 0.7, p[1], 0.3, 0.36, 6, "_w", { tint: [2, 0.9, 0.3], em: 1.3, r1: 0.3 }); cone(p[0], Y + h + 1.06, p[1], 0.52, 0.3, 6, "stone", { r1: 0.08 }); W.halo.push([p[0], Y + h + 0.9, p[1], [1.2, 0.6, 0.25]]); W.col.push({ x0: p[0] - 0.25, x1: p[0] + 0.25, y0: Y + h, y1: Y + h + 1.3, z0: p[1] - 0.25, z1: p[1] + 0.25, nog: 1 }); }
      }

      // hollow ring walls in the lava: fill them and raise grounded gothic buildings
      {
        const lava = -4.05;
        const big = [[-36.12, -21.6], [34.09, -27.0], [-34.77, 24.3], [36.79, 27.0]];
        for (const [x, z] of big) {
          cyl(x, lava - 1.6, z, 5.7, -1.12 - (lava - 1.6), 8, "stone", { uw: 0.8, vh: 1.4 });
          cyl(x, -1.14, z, 5.9, 0.28, 8, "stone", { uw: 0.8, vh: 0.4 });
          box(x - 3.3, -1.55, z - 2.7, 6.6, 5.09, 5.4, "brick2", { m: 2.2, cell: 2.4, nc: 1 });
          box(x - 3.55, 3.5, z - 2.95, 7.1, 0.28, 5.9, "dark", { m: 2, cell: 3, nc: 1 });
          cone(x, 3.72, z, 4.6, 2.6, 4, "tile", { lx: 0.4, uw: 1.2, vh: 1.6 });
          for (const s of [1, -1]) {
            face("winAL", s > 0 ? "e" : "w", x + s * 3.32, z, 0.4, 1.15, 1.7, { em: 1.25, str: 1 });
            face("winAL", s > 0 ? "s" : "n", z + s * 2.72, x, 0.5, 1.2, 1.8, { em: 1.2, str: 1 });
          }
          box(x - 0.45, 5.9, z - 0.45, 0.9, 1.5, 0.9, "dark", { m: 2, nc: 1 });
        }
        const small = [[-37.0, -33.0], [-27.4, -39.4], [26.0, -35.0], [37.52, -41.4], [27.5, 39.0], [38.06, 32.6], [-38.5, 40.0], [-29.86, 33.6]];
        for (const [x, z] of small) {
          cyl(x, lava - 1.2, z, 1.85, -2.55 - (lava - 1.2), 8, "stone", { uw: 0.7, vh: 1 });
          cyl(x, -2.58, z, 1.95, 0.22, 8, "stone", { uw: 0.6, vh: 0.3 });
          cone(x, -2.92, z, 1.55, 1.45, 4, "tile", { uw: 0.8, vh: 1 });
          box(x - 0.22, -1.78, z - 0.22, 0.44, 0.55, 0.44, "dark", { nc: 1 });
          cone(x, -1.26, z, 0.2, 0.4, 6, "_w", { tint: [2.1, 0.55, 0.16], em: 1.3, r1: 0.06 });
        }
      }
    },
    cross() {
      for (const [x, z] of [[-1.8, -12.1], [4.8, 12.3], [12.1, 10.7], [-12.1, 10.7], [12.1, -10.7], [-12.1, -10.7], [12.9, 4.4], [-12.9, 4.4], [12.9, -4.4], [-12.9, -4.4]]) { const c = W.col.find((c) => !c.edge && c.y1 < 1.7 && c.y0 < 0.3 && x > c.x0 - 0.5 && x < c.x1 + 0.5 && z > c.z0 - 0.5 && z < c.z1 + 0.5 && c.x1 - c.x0 < 5 && c.z1 - c.z0 < 5); if (c) M.wipe(c.x0, c.y0, c.z0, c.x1, c.y1 + 0.05, c.z1); }
      for (const z of [-28, -40.4]) for (const [a, b] of [[30.6, 36.8], [40.6, 47]]) M.wipe(a, 0, z - 0.3, b, 2.2, z + 0.3);
      for (const s of [1, -1]) { W.col.push({ x0: -4.9, x1: 4.9, y0: 20.9, y1: 21.9, z0: s * 4.6 - 0.2, z1: s * 4.6 + 0.2, thin: 1, nog: 1 }, { z0: -4.9, z1: 4.9, y0: 20.9, y1: 21.9, x0: s * 4.6 - 0.2, x1: s * 4.6 + 0.2, thin: 1, nog: 1 }); }
      M.rim("iron", { min: 2.2, hi: 17, minL: 4.0, grindMin: 7.5, deck: (c) => Math.max(c.x1, -c.x0, c.z1, -c.z0) < 52 && Math.min(c.x1 - c.x0, c.z1 - c.z0) >= 3.5 && (c.x1 - c.x0) * (c.z1 - c.z0) >= 20 });
      M.put("stall", [[-49, 5, 1], [-49, -5, 1], [49, 5, 3], [49, -5, 3], [5, 49, 2], [-5, 49, 2], [6, -49.5, 0], [-6, -49.5, 0]]);
      M.put("seat", [[-12, 9, 1], [12, -9, 3], [11, 11, 2], [-11, -11, 0], [27, 27, 0], [35, 27, 0], [27, 36, 2], [36, 36, 2]]); M.put("statue", [[31, 31.5, 0], [38.8, -34.2, 0], [-50, 0, 1], [50, 0, 3]]); M.put("urn", [[33.5, -31, 0], [44, -31, 0], [33.5, -37.6, 0], [44, -37.6, 0]]);
    },
    thorn() {
      for (const x of [-34, -26]) for (const z of [-12, 14]) M.wipe(x - 2.3, 0, z - 0.25, x + 2.3, 5.2, z + 0.25);
      M.rim("stone", { min: 2.2, hi: 12.5, minL: 3.5, grindMin: 7.0, deck: (c) => Math.min(c.x1 - c.x0, c.z1 - c.z0) >= 3.0 && Math.max(c.x1, -c.x0, c.z1, -c.z0) < 35.5 });
      M.put("pergola", [[29, -2, 1, 3]]); M.put("seat", [[24, -10, 1, 3], [34, 6, 3, 3], [24, 6, 1, 3], [34, -10, 3, 3], [-5, -23, 1], [5, -23, 3]]); M.put("urn", [[24, -13.5, 0, 3], [34, -13.5, 0, 3], [24, 10, 0, 3], [34, 10, 0, 3], [-32, -30, 0], [-32, 27, 0], [8, -26, 0], [-8, -26, 0]]); M.put("statue", [[0, -22.5, 0], [-33, -33.5, 0]]);
    },
    keep() {
      M.drop([[29.1, 8.3, 11.8], [7.9, 7, 17.2]], [[-29.1, 8.3, 11.8], [-7.9, 7, 17.2]], [[29.1, 8.3, -11.8], [7.5, 7.8, -19.6]], [[-29.1, 8.3, -11.8], [-7.5, 7.8, -19.6]]);
      M.rim("iron", { min: 2, hi: 15 });
      M.put("brazier", X2([[4.5, -30.5, 0], [4.5, -24, 0]])); M.put("banner", X2([[7, -26.5, 0]])); M.put("rack", X2([[14.5, -20.5, 0]])); M.put("crate", [[-16, -28, 0], [16.4, -29, 1], [-25, 15, 0], [25, 15, 0]]); M.put("seat", X2([[23.5, 6.6, 3]]));
    },
    church() {
      // Fix the 2 pierced balcony loop rails (R4 at y=8.1, R5 at y=15.1) hitting organ pipes at z=22.8..23.0
      for (const r of W.rails) {
        if (r.edge || r.mv || r.len < 200) continue;
        if (M.pierce(r) > 0) {
          const ry = r.p[0].y;
          M.quads((x, y, z) => z > 22.55 && z < 23.25 && Math.abs(y - ry) < 0.25, (p, i) => { p[i + 2] -= 0.45; });
          for (const v of r.p) if (v.z > 22.55) v.z -= 0.45;
          r.b[3] = Math.min(r.b[3], 22.55);
        }
      }
      // Anchor R16 floating end at [9, 4, 14] with a grounded iron stanchion + solid base
      const r16 = M.find([0, 22.1, -22.7], [9, 4, 14]);
      if (r16) {
        const e = r16.p[r16.p.length - 1];
        tubeq([[e.x, 0, e.z], [e.x, e.y, e.z]], [0.1, 0.06], "_w", w1(IR), 6);
        solidP(e.x, 0, e.y, e.z, 0.16);
        r16.legs = 1;
      }
      // Anchor side-wall stair rail upper ends (R7..R12 at x = +-18.3) into the balcony & side wall
      for (const r of W.rails) {
        if (r.edge || r.mv || r.p.length !== 2) continue;
        const a = r.p[0], b = r.p[1];
        if (Math.abs(Math.abs(a.x) - 18.3) < 0.5 && Math.abs(b.y - a.y) > 4) {
          const hi = b.y > a.y ? b : a, sx = Math.sign(hi.x);
          tubeq([[hi.x, hi.y - 1.1, hi.z], [hi.x, hi.y, hi.z]], 0.05, "_w", w1(IR), 5);
          tubeq([[hi.x, hi.y, hi.z], [sx * 20.5, hi.y, hi.z]], 0.05, "_w", w1(IR), 5);
          solidP(hi.x, hi.y - 1.1, hi.y, hi.z, 0.12);
          r.legs = 1;
        }
      }
      M.rim("iron", { min: 2.2, hi: 21.5, minL: 3.2, grindMin: 6.5 });
      M.put("pew", X2([[2.9, -6, 2], [2.9, -8.4, 2], [2.9, 6, 0], [2.9, 8.4, 0], [9.8, -11.5, 2], [9.8, -14, 2], [9.8, 11.5, 0], [9.8, 14, 0], [6.6, -19.5, 2]])); M.put("candles", X2([[1.6, -11.5, 0], [5.2, -11.5, 0], [1.6, 11.5, 0], [5.2, 11.5, 0], [11, -20.5, 0], [4, -21, 0]]));
    },
    chapel() {
      M.drop(
        [[-16.4, 17, 11], [16.4, 17, 11]], [[-16.4, 17, -11], [16.4, 17, -11]],
        [[-16.4, 12.6, -11], [16.4, 12.6, 0]], [[16.4, 12.6, 11], [-16.4, 12.6, 0]],
        // Drop all 8 floating corkscrew spirals (R2..R9)
        [[7.9, 0.9, -13.1], [13.1, 21.6, -15.3]], [[7.9, 0.9, -2.1], [13.1, 21.6, -4.3]],
        [[7.9, 0.9, 8.9], [13.1, 21.6, 6.7]], [[13.8, 7.3, -21], [13.1, 21.6, 17.7]],
        [[-13.8, 7.3, 21], [-13.1, 21.6, -17.7]], [[-7.9, 0.9, -8.9], [-13.1, 21.6, -6.7]],
        [[-7.9, 0.9, 2.1], [-13.1, 21.6, 4.3]], [[-7.9, 0.9, 13.1], [-13.1, 21.6, 15.3]]
      );
      // One clean, smoothed escape spiral (R = 8.4m, 1.0m clear of nave pillars at |x|=9.4, rise 1.45m/quarter-turn) from nave floor to upper balcony lip
      const sp = [[8.4, 0.9, 4.5], [8.4, 1.5, -2.0]];
      const N = 48, R = 8.4, cz = -2.0;
      for (let i = 1; i <= N; i++) {
        const u = i / N, a = u * Math.PI * 4;
        sp.push([Math.cos(a) * R, 1.5 + u * 11.6, cz - Math.sin(a) * R]);
      }
      sp.push([7.2, 13.8, -22.6]);
      tubeq(sp, 0.065, "_w", w1(RE), 6);
      rail(sp);
      W.rails[W.rails.length - 1].legs = 1;
      // Anchor start to nave floor, exit to upper balcony lip, and add iron stanchions along the climb
      tubeq([[8.4, 0, 4.5], [8.4, 0.9, 4.5]], 0.06, "_w", w1(IR), 5);
      solidP(8.4, 0, 0.9, 4.5, 0.14);
      tubeq([[7.2, 13.0, -22.6], [7.2, 13.8, -22.6]], 0.06, "_w", w1(IR), 5);
      solidP(7.2, 13.0, 13.8, -22.6, 0.14);
      for (const idx of [8, 20, 32, 44]) {
        const pt = sp[idx];
        tubeq([[pt[0], 0, pt[2]], [pt[0], pt[1], pt[2]]], 0.045, "_w", w1(IR), 5);
      }
      M.rim("iron", { min: 2.2, hi: 14, minL: 3.0, grindMin: 6.0 });
      M.put("pew", X2([[3.4, -7, 0], [3.4, -9.6, 0], [3.4, -12.2, 0], [3.4, 6.4, 0], [3.4, 9, 0], [5.4, -18.5, 0]])); M.put("candles", X2([[1.4, 17.6, 0], [5.8, -15.4, 0], [10.8, 0, 1], [10.8, 12, 1]]));
    },
    vein() {
      M.rim("bone", { min: 2, hi: 12 });
      for (const [x, z] of [[25, 25], [-25, 25], [25, -25], [-25, -25]]) { M.put("ribs", [[x, z, x * z > 0 ? 0 : 1, 3.2]]); M.put("marrow", [[x + Math.sign(x) * 3.9, z + Math.sign(z) * 3.9, 0, 3.2], [x - Math.sign(x) * 3.9, z + Math.sign(z) * 3.9, 0, 3.2]]); }
      M.put("marrow", X4([[5, 14.5, 0, 2]])); M.put("ribs", [[0, 24, 0, 2], [0, -24, 0, 2]]);
      // the ribs over the pool can be stood on and do not let anybody through
      for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const z = -9.75 + i * 5; for (const [a, b, y, t] of [[11.2, 12.6, 10.6, 12.4], [9.4, 11.4, 12, 13.6]]) solidB(s * a, y, z - 0.45, s * b, t, z + 0.45); }
    },
    freeway() {
      for (const x of [1, -1]) for (const z of [1, -1]) W.col.push({ x0: x * 18.8 - 0.4, x1: x * 18.8 + 0.4, y0: 12.2, y1: 12.6, z0: z * 18.8 - 0.4, z1: z * 18.8 + 0.4, nog: 1 });
      // crane boom arms rotate smoothly 360 deg on the central tower (synced to the orbiting cargo box)
      // anchor central tower spiral (R1) at both ends
      const fsp = M.find([3.8, 4.6, 1.6], [1.6, 13.4, -3.8]);
      if (fsp) {
        const a = fsp.p[0], b = fsp.p[fsp.p.length - 1];
        tubeq([[a.x, 0, a.z], [a.x, a.y, a.z]], 0.07, "_w", w1(IR), 6);
        solidP(a.x, 0, a.y, a.z, 0.16);
        tubeq([[b.x, b.y, b.z], [b.x * 0.5, 12.6, b.z * 0.5]], 0.07, "_w", w1(IR), 6);
        solidP(b.x, 12.6, b.y, b.z, 0.16);
        fsp.legs = 1;
      }
      // anchor diagonal tower cables (R9..R12) into the central tower
      for (const sx of [1, -1]) for (const sz of [1, -1]) {
        const rc = M.find([sx * 4.1, 12.1, sz * 4.1], [sx * 17.7, 8.7, sz * 17.7]);
        if (rc) {
          const a = rc.p[0];
          tubeq([[a.x, a.y, a.z], [sx * 2.2, 12.1, sz * 2.2]], 0.07, "_w", w1(IR), 6);
          solidP(a.x, a.y - 0.5, a.y + 0.1, a.z, 0.16);
          rc.legs = 1;
        }
      }
      M.rim("yellow", { min: 2.4, hi: 9, at: (x, y, z) => y > 3.1 });
      M.put("drums", [[7.6, 1.4, 0], [-7.6, -1.4, 2], [1.6, -8.6, 1], [-1.6, 8.6, 3]]); M.put("lift", [[8.4, -3.4, 0], [-8.4, 3.4, 2]]); M.put("spool", [[4, 8.2, 0], [-4, -8.2, 0], [16.6, 0.4, 0], [-16.6, -0.4, 0]]); M.put("crate", [[7.4, 3.4, 0], [-7.4, -3.4, 0], [3.4, 16.4, 0], [-3.4, -16.4, 0]]);
    },
    pent() {
      M.rim("glass", { min: 2, hi: 11 });
      M.put("lounge", [[19.5, -20, 1], [19.5, -17, 1], [19.5, -14, 1], [-19.5, -20, 3], [-19.5, -17, 3], [-19.5, -14, 3]]); M.put("booth", [[24.5, -21.5, 3], [24.5, -17, 3], [-24.5, -21.5, 1], [-24.5, -17, 1], [-24.5, 14, 1], [-24.5, 24, 1]]); M.put("counter", [[13.5, -24.5, 0], [-13.5, -24.5, 0], [22.6, -11.4, 2]]); M.put("urn", X2([[9.4, -20, 0], [22, 8, 0]]));
    },
    ring() {
      const e = [[12.7, 1, 2.2], [12.7, 1, 9]], sw = (a) => [a[2], a[1], a[0]], L = [];
      for (const s of [1, -1]) for (const t of [1, -1]) { const a = [s * 12.7, 1, t * 2.2], b = [s * 12.7, 1, t * 9]; L.push([a, b], [sw(a), sw(b)]); }
      M.drop(...L);
      for (const s of [1, -1]) for (const t of [1, -1]) { M.fence(s * 11.9, t * 2, s * 11.9, t * 11.9, 0, "steel"); M.fence(t * 2, s * 11.9, t * 11.9, s * 11.9, 0, "steel"); }
      // the lower ropes hold: over them, not through them
      for (const s of [1, -1]) { W.col.push({ x0: -7.1, x1: 7.1, y0: 1.2, y1: 2.8, z0: s * 7.2 - 0.06, z1: s * 7.2 + 0.06, thin: 1, nog: 1 }, { z0: -7.1, z1: 7.1, y0: 1.2, y1: 2.8, x0: s * 7.2 - 0.06, x1: s * 7.2 + 0.06, thin: 1, nog: 1 }); }
      M.rim("steel", { lo: 2, min: 1.5, hi: 6, at: (x, y, z) => Math.abs(x) > 13.9 && Math.abs(z) > 13.9 });
      M.put("truss", X4([[19.8, 19.8, 0]])); M.put("chairs", X4([[10.4, 5, 3], [5, 10.4, 2]]));
    },
    arena() {
      for (const x of [1, -1]) for (const z of [1, -1]) M.drop([[x * 25, 6.7, z * 17.4], [x * 17.4, 6.7, z * 25]]);
      for (const [x, z] of [[-7, -9], [8, 9]]) { const c = W.col.find((c) => !c.edge && c.y1 < 1.7 && x > c.x0 - 0.3 && x < c.x1 + 0.3 && z > c.z0 - 0.3 && z < c.z1 + 0.3 && c.x1 - c.x0 < 5); if (c) M.wipe(c.x0, c.y0, c.z0, c.x1, c.y1 + 0.05, c.z1); }
      M.rim("stone", { min: 2, hi: 6, at: (x, y, z) => Math.abs(Math.abs(x) - Math.abs(z)) < 5.5 });
      M.put("brazier", X4([[4.4, 9, 0]])); M.put("rack", [[0, 13.2, 2], [0, -13.2, 0], [23.6, 0, 3, 5.6], [-23.6, 0, 1, 5.6]]); M.put("seat", X4([[8, 24.4, 2, 5.6], [24.4, 8, 3, 5.6]])); M.put("banner", X4([[14, 24.6, 2, 5.6]]));
    },
    shoes() {
      M.drop([[-14.6, 8.6, -19], [14.6, 8.6, 19]], [[14.6, 8.6, -19], [-14.6, 8.6, 19]]);
      M.rim("glass", { min: 2, hi: 6 });
      M.put("fit", X4([[8.6, 3.4, 1], [12, 7.6, 1]])); M.put("vitrine", X4([[5.4, 8.6, 0], [11.4, 3.2, 0]])); M.put("boxes", X4([[8.7, 10, 0], [13, 11.4, 1]]));
      for (const s of [1, -1]) for (const z of [1, -1]) solidB(s * 7.7, 0, z * 12.4, s * 9.8, 4.4, z * 14.2);
    },
    block() {
      const bsp = M.find([4.3, 15, 18], [0, 22.4, 13.7]);
      if (bsp) {
        const e = bsp.p[bsp.p.length - 1];
        tubeq([[e.x, e.y, e.z], [0, 21.6, 16.2]], 0.08, "_w", w1(IR), 6);
        tubeq([[e.x, 15.0, e.z], [e.x, e.y, e.z]], 0.06, "_w", w1(IR), 5);
        solidP(e.x, 21.6, e.y, e.z, 0.18);
        bsp.legs = 1;
      }
    },
    meat() {
      M.drop([[-17.6, 9.2, -20], [17.6, 9.2, -4]], [[17.6, 9.2, 20], [-17.6, 9.2, 4]], [[9.7, 2.5, 19.4], [16.3, 2.5, 19.4]], [[-16.3, 2.5, -19.4], [-9.7, 2.5, -19.4]]);
      // the hook track runs on to both ends of the hall
      for (const x of [1, -1]) for (const s of [1, -1]) { const a = [x * 8.4, 9.4, s * 7.2], b = [x * 8.4, 9.4, s * 22.8]; tubeq([a, b], 0.08, "_w", w1([0.42, 0.44, 0.5]), 6); rail([a, b]); W.rails[W.rails.length - 1].legs = 1; for (const z of [12, 17, 21.5]) tubeq([[x * 8.4, 9.4, s * z], [x * 8.4, 13, s * z]], 0.03, "_w", w1(IR), 4); }
      M.rim("steel", { min: 2, hi: 6 });
      M.put("block", X4([[4, 9, 0], [11.5, 17, 1]])); M.put("show", [[-4, 18.6, 2], [4.4, 18.6, 2], [-4.4, -18.6, 0], [4, -18.6, 0]]); M.put("carcass", X4([[12, 8, 0]])); M.put("carcass", [[-6, 3.6, 0], [6, -3.6, 0]]);
    },
  };
  const solidB = (x0, y0, z0, x1, y1, z1) => W.col.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0, y1, z0: Math.min(z0, z1), z1: Math.max(z0, z1), nog: 1 }), solidP = (x, y0, y1, z, r) => solidB(x - r, y0, z - r, x + r, y1, z + r);
  M.LAVA_MAPS = { pent: [-3.45, 0.45], keep: [-6.05, 0.45], vein: [-3.65, 0.45], shrine: [-4.05, 0.4], train: [-3.9, 14.0], freeway: [-4.0, 0.45], thorn: [-4.0, 0.4], cross: [-4.0, 0.4], block: [-4.0, 0.4], arena: [-4.0, 0.45], ring: [-4.0, 0.4] };
  M.lava = (y, flowZ = 0.45) => {
    const geo = new T3.PlaneGeometry(1800, 1800, 1, 1);
    geo.rotateX(-Math.PI / 2);
    const mat = new T3.ShaderMaterial({
      uniforms: { uT: G.uni.uT, uFog: G.uni.uFog, uFogD: G.uni.uFogD, uFlow: { value: flowZ } },
      vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `precision highp float;
        uniform float uT, uFogD, uFlow;
        uniform vec3 uFog;
        varying vec3 vW;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float ns(vec2 p){
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        float fbm(vec2 p){
          float v = 0.0, a = 0.5;
          mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
          for(int i = 0; i < 4; i++){ v += a * ns(p); p = m * p * 2.03 + 17.3; a *= 0.5; }
          return v;
        }
        void main(){
          vec2 p = vW.xz * 0.055;
          float t = uT * 0.16;
          vec2 drift = vec2(t * 0.35, t * uFlow);
          vec2 q = vec2(fbm(p + drift), fbm(p - drift * 0.65 + vec2(5.2, 1.3)));
          float n = fbm(p + q * 2.1 + vec2(t * 0.25, -t * 0.18));
          float crack = 1.0 - smoothstep(0.0, 0.16, abs(n - 0.5));
          float river = smoothstep(0.58, 0.82, n);
          float heat = clamp(max(crack * 1.15, river * 0.85) + 0.08 * sin(uT * 1.8 + n * 12.0) * crack, 0.0, 1.0);
          vec3 crust = mix(vec3(0.04, 0.015, 0.025), vec3(0.14, 0.035, 0.045), fbm(p * 2.7 + q));
          vec3 magma = mix(vec3(0.55, 0.03, 0.04), vec3(1.0, 0.28, 0.03), smoothstep(0.15, 0.62, heat));
          magma = mix(magma, vec3(1.0, 0.86, 0.38), smoothstep(0.68, 0.98, heat));
          vec3 col = mix(crust, magma, smoothstep(0.08, 0.92, heat));
          float dist = length(vW - cameraPosition);
          float fogF = 1.0 - exp(-pow(dist * max(uFogD, 0.0055) * 0.52, 2.0));
          vec3 hellFog = mix(uFog, vec3(0.32, 0.04, 0.03), 0.55);
          col = mix(col, hellFog, clamp(fogF, 0.0, 0.96));
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const mesh = new T3.Mesh(geo, mat);
    mesh.position.y = y;
    mesh.own = 1;
    mesh.frustumCulled = false;
    W.obj.add(mesh);
  };
  M.run = (k) => { W.miss = []; if (M.MAP[k]) { M.MAP[k](); M.unpierce(); } if (M.LAVA_MAPS[k]) M.lava(...M.LAVA_MAPS[k]); if (k !== "train" && k !== "block") W.nslot = M.slots(); };
}
