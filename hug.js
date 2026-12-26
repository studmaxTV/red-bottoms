// hug.js: what she wears on her head is made on the bare skull. Here it is moved out, evenly, to sit on whatever hair she has
"use strict";
// extra: horned band, barbed wire, butcher's knife, plumes, crown of blades, thorn tiara (their ids in the wardrobe files)
const HUG = new Set(["extra3", "extra6", "extra_14", "extra_22", "extra_25", "extra_26"]);
const HUG_C = [0, 1.545, 0.045], HUG_A = 36, HUG_E = 14, HUG_E0 = -0.35, HUG_DE = (Math.PI / 2 - HUG_E0) / (HUG_E - 1);
// how far out a surface reaches in every direction from the middle of her head
function hugReach(P, I, ok, far) {
  const R = new Float32Array(HUG_A * HUG_E);
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3;
    if (!ok(P[a], P[a + 1]) && !ok(P[b], P[b + 1]) && !ok(P[c], P[c + 1])) continue;
    for (let u = 0; u <= 5; u++)
      for (let v = 0; v <= 5 - u; v++) {
        const f = u / 5, g = v / 5, h = 1 - f - g,
          x = P[a] * h + P[b] * f + P[c] * g - HUG_C[0], y = P[a + 1] * h + P[b + 1] * f + P[c + 1] * g - HUG_C[1], z = P[a + 2] * h + P[b + 2] * f + P[c + 2] * g - HUG_C[2],
          r = Math.hypot(x, y, z), e = Math.round((Math.asin(y / (r || 1)) - HUG_E0) / HUG_DE);
        if (e < 0 || r > far) continue;
        const q = e * HUG_A + ((Math.round((Math.atan2(x, z) / 6.28319 + 1) * HUG_A)) % HUG_A);
        if (r > R[q]) R[q] = r;
      }
  }
  return R;
}
function cpHug(out) {
  const h = out.find((e) => e.l.k === "hair" && e.c), x = out.find((e) => HUG.has(e.l.id)), b = out.find((e) => e.l.k === "body");
  if (!h || !x || !b) return;
  const up = (X, Y) => Y > 1.5 && Math.abs(X) < 0.15,
    R0 = hugReach(b.P, b.l.p.I, up, 0.16), R1 = hugReach(h.P, h.keep, up, 0.165); // farther out is a tail, a bun or a crest: she wears it round those
  let D = R1.map((r, i) => (r && R0[i] ? Math.min(0.05, Math.max(0, r - R0[i] + 0.002)) : 0));
  const at = (e, a) => D[clamp(e, 0, HUG_E - 1) * HUG_A + ((a + HUG_A) % HUG_A)];
  const pass = (f) => (D = D.map((_, i) => f((i / HUG_A) | 0, i % HUG_A)));
  pass((e, a) => { let m = 0; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) m = Math.max(m, at(e + u, a + v)); return m; });
  for (let k = 0; k < 3; k++) pass((e, a) => (at(e, a) * 4 + at(e, a - 1) + at(e, a + 1) + at(e - 1, a) + at(e + 1, a)) / 8);
  const P = x.P;
  for (let i = 0; i < P.length; i += 3) {
    const X = P[i] - HUG_C[0], Y = P[i + 1] - HUG_C[1], Z = P[i + 2] - HUG_C[2], r = Math.hypot(X, Y, Z) || 1,
      e = clamp((Math.asin(Y / r) - HUG_E0) / HUG_DE, 0, HUG_E - 1.001), a = (Math.atan2(X, Z) / 6.28319 + 1) * HUG_A, e0 = e | 0, a0 = Math.floor(a), f = e - e0, g = a - a0,
      d = (at(e0, a0) * (1 - g) + at(e0, a0 + 1) * g) * (1 - f) + (at(e0 + 1, a0) * (1 - g) + at(e0 + 1, a0 + 1) * g) * f;
    P[i] += (X / r) * d;
    P[i + 1] += (Y / r) * d;
    P[i + 2] += (Z / r) * d;
  }
}
// neck and back pieces are made on bare skin too: lift them by the thickness of the top and coat that lie under them. Not the iron collar (extra23): it is stiff and stands clear by itself
function cpLift(out) {
  const x = out.find((e) => e.l.k === "extra2" && e.c && e.l.id !== "extra23"), b = out.find((e) => e.l.k === "body"), S = 0.03, M = new Map(), key = (x, y, z) => (Math.floor(x / S) + 64) * 16384 + (Math.floor(y / S) + 4) * 128 + Math.floor(z / S) + 64;
  if (!x || !b) return;
  const n = b.l.p.n, B = b.P, N = b.l.p.N, put = (m, k, v) => (m.get(k) || m.set(k, []).get(k)).push(v);
  let H = new Float32Array(n), any = 0;
  for (const e of out) {
    if (!/^(top|outer)$/.test(e.l.k)) continue;
    const P = e.P, I = e.keep;
    for (let i = 0; i < I.length; i += 3)
      for (let u = 0; u <= 3; u++)
        for (let v = 0; v <= 3 - u; v++) {
          const f = u / 3, g = v / 3, h = 1 - f - g, q = [0, 1, 2].map((k) => P[I[i] * 3 + k] * h + P[I[i + 1] * 3 + k] * f + P[I[i + 2] * 3 + k] * g);
          if (q[1] > 0.88) put(M, key(...q), q);
        }
  }
  const T = new Map();
  for (let i = 0; i < n; i++) {
    const X = B[i * 3], Y = B[i * 3 + 1], Z = B[i * 3 + 2];
    if (Y < 0.85) continue;
    put(T, key(X, Y, Z), i);
    if (Y > 1.45) continue;
    for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let w = -1; w < 2; w++)
      for (const q of M.get(key(X + u * S, Y + v * S, Z + w * S)) || []) {
        const dx = q[0] - X, dy = q[1] - Y, dz = q[2] - Z, h = (dx * N[i * 3] + dy * N[i * 3 + 1] + dz * N[i * 3 + 2]) / 127;
        // a collar that stands away from her neck is not under the piece
        if (h > H[i] && h < 0.036 && dx * dx + dy * dy + dz * dz - h * h < 0.0003) H[i] = any = h;
      }
  }
  if (!any) return;
  const near = (X, Y, Z, f) => { for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let w = -1; w < 2; w++) for (const i of T.get(key(X + u * S, Y + v * S, Z + w * S)) || []) f(i, (X - B[i * 3]) ** 2 + (Y - B[i * 3 + 1]) ** 2 + (Z - B[i * 3 + 2]) ** 2); };
  for (let k = 0; k < 2; k++) {
    const G = H.slice();
    for (let i = 0; i < n; i++) if (B[i * 3 + 1] > 0.85) { let s = 0, t = 0; near(B[i * 3], B[i * 3 + 1], B[i * 3 + 2], (j, d) => { const w = 1 / (d + 0.0002); s += w * H[j]; t += w; }); if (t) G[i] = s / t; }
    H = G;
  }
  const back = [];
  for (let i = 0; i < n; i++) if (Math.abs(B[i * 3]) < 0.1 && B[i * 3 + 1] > 1.05 && B[i * 3 + 1] < 1.32 && N[i * 3 + 2] < -60) back.push(H[i]);
  const far = back.length ? Math.max(...back) : 0, P = x.P; // tanks and tips that stand well clear of her back all move alike
  for (let i = 0; i < P.length; i += 3) {
    let s = 0, t = 0, a = 0, b_ = 0, c = 0;
    near(P[i], P[i + 1], P[i + 2], (j, d) => { const w = 1 / (d + 0.0001) ** 2; t += w; s += w * H[j]; a += w * N[j * 3]; b_ += w * N[j * 3 + 1]; c += w * N[j * 3 + 2]; });
    if (!t) { if (P[i + 2] < -0.05) P[i + 2] -= far; continue; }
    const l = Math.hypot(a, b_, c) || 1, h = s / t;
    P[i] += (a / l) * h; P[i + 1] += (b_ / l) * h; P[i + 2] += (c / l) * h;
  }
}
// custom.js calls cpDrape once the hair has settled on her clothes: the head piece goes on right after
const cpDrape0 = cpDrape;
cpDrape = function (out) {
  cpDrape0(out);
  cpHug(out);
  cpLift(out);
};
