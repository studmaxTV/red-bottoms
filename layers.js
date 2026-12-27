// layers.js: what goes over what on her arms and legs. Boots always go over trousers, gloves over sleeves, a coat over both, and armour over
// everything. Each limb is measured like a tube (how far down, which way round, how far out). What lies under is laid inside what lies over it,
// and what nobody can see any more is not drawn at all
"use strict";
const LAYR = {
  ST: 0.01, NA: 36, NT: 110,
  // gloves that are armour: they go over a coat sleeve too, unless the sleeve hangs wide
  ARMOUR: /^(gaunt|clawarm|talon|punch|box|razorarm|paws)$/,
  leg: [B.ulL, B.llL, B.ftL], arm: [B.uaL, B.laL, B.haL],
  rod(bones, w) { return this[w].map((b) => bones[b].h).concat([bones[this[w][2]].t]); },
  // where a point is on her left limb: along, round, out
  at(R, x, y, z, o) {
    let best = 9e9, t0 = 0;
    for (let i = 0; i < 3; i++) {
      const a = R[i], b = R[i + 1], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      let k = ((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (L * L);
      const c = clamp(k, i ? 0 : -0.5, i < 2 ? 1 : 2), px = a[0] + ux * c, py = a[1] + uy * c, pz = a[2] + uz * c, dx = x - px, dy = y - py, dz = z - pz, d = dx * dx + dy * dy + dz * dz;
      if (d < best) {
        best = d;
        o.t = t0 + c * L; o.r = Math.sqrt(d); o.x = px; o.y = py; o.z = pz;
        // round the rod: the side away from her, and the front
        const n = Math.hypot(ux, uy) || 1, sx = -uy / n, sy = ux / n;
        o.a = Math.atan2(dz, dx * sx + dy * sy);
      }
      t0 += L;
    }
    return o;
  },
  mine(p, i, w) { const m = p.b[i * 3 + 2] >= 128 ? 0 : 1; return p.b[i * 3 + m]; },
  // the outside of a piece on one limb. s: 1 left, -1 right
  map(e, R, w, s, tags) {
    const M = new Float32Array(this.NT * this.NA), p = e.l.p, id = new Set(this[w].map((b) => b + (s > 0 || e.mir ? 0 : w === "leg" ? B.ulR - B.ulL : B.uaR - B.uaL))), q = {};
    let a = 0;
    const K = new Set(e.keep.filter((_, i) => i % 3 === 0));
    for (const [t, n] of p.tg) {
      if (!tags || tags(t)) for (let i = a * 3; i < (a + n) * 3; i += 3) {
        const V = [p.I[i], p.I[i + 1], p.I[i + 2]];
        if (V.some((v) => e.mp[v] < 0 || !id.has(this.mine(p, v)))) continue;
        const f = e.mir ? 1 : s, G = V.map((v) => [e.P[v * 3] * f, e.P[v * 3 + 1], e.P[v * 3 + 2]]);
        const N = clamp(Math.ceil(Math.max(Math.hypot(G[0][0] - G[1][0], G[0][1] - G[1][1], G[0][2] - G[1][2]), Math.hypot(G[0][0] - G[2][0], G[0][1] - G[2][1], G[0][2] - G[2][2])) / 0.006), 1, 14);
        for (let u = 0; u <= N; u++) for (let v = 0; v <= N - u; v++) {
          const b = u / N, c = v / N, h = 1 - b - c;
          this.at(R, G[0][0] * h + G[1][0] * b + G[2][0] * c, G[0][1] * h + G[1][1] * b + G[2][1] * c, G[0][2] * h + G[1][2] * b + G[2][2] * c, q);
          const k = this.k(q); if (k >= 0 && q.r > M[k]) M[k] = q.r;
        }
      }
      a += n;
    }
    return M;
  },
  k(q) { const y = Math.floor(q.t / this.ST) + 5; return y < 0 || y >= this.NT ? -1 : y * this.NA + (((Math.floor(((q.a + Math.PI) / 6.283185) * this.NA) % this.NA) + this.NA) % this.NA); },
  full(M) { const F = new Float32Array(this.NT); for (let y = 0; y < this.NT; y++) { let n = 0; for (let x = 0; x < this.NA; x++) if (M[y * this.NA + x]) n++; F[y] = n / this.NA; } return F; },
  // lays piece u inside piece o. tu, to: which of their parts
  under(u, o, bones, w, gap, tu, to, skin, low) {
    if (!u || !o || !u.c || !o.c) return;
    const R = this.rod(bones, w), NA = this.NA, NT = this.NT, id = new Set(this[w]), id2 = new Set(this[w].map((b) => b + (w === "leg" ? B.ulR - B.ulL : B.uaR - B.uaL))), p = u.l.p, gone = new Uint8Array(p.n), q = {};
    for (const s of u.mir ? [1] : [1, -1]) {
      const M = this.map(o, R, w, s, to), F = this.full(M), S = skin && this.map(skin, R, w, s);
      let y0 = NT, y1 = -1;
      for (let y = 0; y < NT; y++) if (F[y] > 0.7) (y0 = Math.min(y0, y)), (y1 = y);
      if (y1 < 0) continue;
      if (w === "leg") {
        // low shoes are not boots: the trouser leg falls over them. So does a leg that is much wider than the boot
        const ank = Math.hypot(R[1][0] - R[0][0], R[1][1] - R[0][1], R[1][2] - R[0][2]) + Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1], R[2][2] - R[1][2]);
        const U = this.map(u, R, w, s, tu); let n = 0, m = 0, k = 0;
        for (let y = y0; y < Math.min(y1, y0 + 5); y++) for (let x = 0; x < NA; x++) { const a = U[y * NA + x], b = M[y * NA + x]; if (a && b) (n++, m += a - b); }
        for (let y = y0; y < y1; y++) for (let x = 0; x < NA; x++) if (U[y * NA + x]) k = y - y0;
        if (low || (n && m / n > 0.02 && (y0 - 5 + k) * this.ST < ank - 0.12)) { u.over = 1; continue; }
      }
      const lim = (x, y) => { let m = 9; for (let d = -1; d < 2; d++) for (let v = -1; v < 2; v++) { const z = y + v; if (z < y0 || z > y1) continue; const r = M[z * NA + ((x + d + NA) % NA)]; if (r) m = Math.min(m, r); } return m; };
      const seen = new Set(); let a = 0;
      for (const [t, n] of p.tg) { if (!tu || tu(t)) for (let i = a * 3; i < (a + n) * 3; i++) seen.add(p.I[i]); a += n; }
      for (const i of seen) {
        const b = this.mine(p, i), j = i * 3;
        if (u.mp[i] < 0 || !(id.has(b) || id2.has(b)) || (!u.mir && !(s > 0 ? id : id2).has(b))) continue;
        const f = u.mir ? 1 : s;
        this.at(R, u.P[j] * f, u.P[j + 1], u.P[j + 2], q);
        const k = this.k(q); if (k < 0) continue;
        const y = Math.floor(k / NA), x = k % NA;
        let m;
        if (y >= y0 && y <= y1) {
          m = lim(x, y) - gap;
          // deep inside and closed all round: not drawn. On her feet nothing of it is left
          const deep = Math.min(y - y0, w === "leg" ? 99 : y1 - y);
          if (deep >= 1 && F[y] > 0.9) gone[i] = 1;
        } else {
          // past the edge it swells out again, like cloth pushed into a boot
          const d = y < y0 ? y0 - y : y - y1;
          if (w === "leg" && y > y1) { gone[i] = 1; continue; }
          if (d > 14) continue;
          m = lim(x, y < y0 ? y0 : y1) - gap + Math.max(0, d - 2) * this.ST * (0.6 + d * 0.09);
        }
        if (m > 8) continue;
        if (S && S[k]) m = Math.max(m, S[k] + 0.0015);
        if (q.r <= m) continue;
        const c = m / q.r;
        u.P[j] = (q.x + (u.P[j] * f - q.x) * c) * f; u.P[j + 1] = q.y + (u.P[j + 1] - q.y) * c; u.P[j + 2] = q.z + (u.P[j + 2] - q.z) * c;
      }
    }
    const cut = (L) => { let n = 0; for (let i = 0; i < L.length; i += 3) if (!(gone[L[i]] && gone[L[i + 1]] && gone[L[i + 2]])) { L[n++] = L[i]; L[n++] = L[i + 1]; L[n++] = L[i + 2]; } L.length = n; };
    cut(u.keep); if (u.mir) cut(u.both);
  },
  // a sleeve that hangs wide goes over everything on her arm
  wide(o, bones) {
    const R = this.rod(bones, "arm"), M = this.map(o, R, "arm", 1), F = this.full(M);
    let n = 0, m = 0;
    for (let y = 12; y < this.NT; y++) if (F[y] > 0.6) for (let x = 0; x < this.NA; x++) if (M[y * this.NA + x]) (n++, m += M[y * this.NA + x]);
    return n && m / n > 0.078;
  },
  dress(out, s, bones) {
    const g = (k) => out.find((e) => e.l.k === k && !/^lace/.test(e.l.id)), body = g("body"), bo = g("bottom"), sh = g("shoes"), to = g("top"), gl = g("gloves"), ou = g("outer");
    const cloth = (t) => t === "sh" || t === "fl" || t === "fr" || t === "blt" || t === "pch", slv = (t) => t !== "tail" && t !== "skt";
    this.under(bo, sh, bones, "leg", 0.003, cloth, null, body, /^(pumps|strappy)$/.test(cpOpt(s, "shoes").k));
    if (bo && bo.over) cpClear(out, (e) => e === bo, cloth, (e) => e === sh || e === body, 0.011, 0, 0.95);
    this.under(to, sh, bones, "leg", 0.003, cloth, null, body);
    const arm = gl && this.ARMOUR.test(cpOpt(s, "gloves").k);
    this.under(to, gl, bones, "arm", 0.003, slv, null, body);
    if (arm && ou && !this.wide(ou, bones)) this.under(ou, gl, bones, "arm", 0.003, slv, null, body);
    else this.under(gl, ou, bones, "arm", 0.003, null, slv, body);
    this.under(to, ou, bones, "arm", 0.004, slv, slv, body);
  },
};
