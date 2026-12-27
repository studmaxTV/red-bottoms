// ward_a.js: Ribs, Vesper, Mask and Mercy
"use strict";
(cpFiles.more = cpFiles.more || []).push("cp3"); // sewn by w831.py
wardAdd("top", "opencage:Open rib cage|sternum:Breastbone over black|gasbib:Rubber crop and hoses|asylum:Belted straitjacket|sister:Black habit, white bib");
wardAdd("outer", "bonekimono:Bone kimono|widowkimono:Spider lily kimono, off the shoulder|smokekimono:Short smoke kimono|splitkimono:Kimono in two halves|keepercoat:Bone keeper coat|mantle:Mantle and long cape|puffer:Quilted puffer|furnace:Burnt half coat|bloodapron:Bloody butcher apron");
wardAdd("bottom", "cagehoop:Bare crinoline|ossuary:Trousers, belt of bones|ratshorts:Cargo shorts, thigh rigs|sisterskirt:Habit skirt, split sides");
wardAdd("extra", "nunveil:Nun veil, bloody linen|nunveilb:Nun veil, all black|deephood:Deep pointed hood");
wardAdd("mask", "furnaceplate:Welding plate");
// a nun's veil lies over her collar and her shoulders, whatever she wears, and none of her own hair shows under it
const VL_A = 48, VL_Y = 0.015, VL_0 = 1.62, VL_N = 44, VL_Z = 0.045;
function cpVeil(out) {
  const v = out.find((e) => e.l.k === "extra" && e.l.p.tg.some((t) => t[0] === "veil"));
  if (!v) return;
  for (const e of out) if (/^lace[1-3]$/.test(e.l.id)) for (let i = 0; i < e.P.length; i += 3) (e.P[i] = 0), (e.P[i + 1] = 1.55), (e.P[i + 2] = 0.05);
  // how far out her clothes stand, for each direction and height
  const R = new Float32Array(VL_A * VL_N), at = (a, y) => y * VL_A + ((a + VL_A) % VL_A);
  for (const e of out) {
    if (!/^(top|outer)$/.test(e.l.k)) continue;
    const P = e.P, K = e.keep;
    for (let i = 0; i < K.length; i += 3) for (let u = 0; u <= 4; u++) for (let w = 0; w <= 4 - u; w++) {
      const f = u / 4, g = w / 4, h = 1 - f - g, q = [0, 1, 2].map((k) => P[K[i] * 3 + k] * h + P[K[i + 1] * 3 + k] * f + P[K[i + 2] * 3 + k] * g), y = Math.round((VL_0 - q[1]) / VL_Y);
      if (y < 0 || y >= VL_N || Math.abs(q[0]) > 0.19) continue;
      const j = at(Math.round((Math.atan2(q[0], q[2] - VL_Z) / 6.28319 + 1) * VL_A), y), r = Math.hypot(q[0], q[2] - VL_Z);
      if (r > R[j]) R[j] = r;
    }
  }
  // cloth hangs: under a rim it falls in slowly, above it it slopes up to her head
  const H = new Float32Array(R.length);
  for (let y = 0; y < VL_N; y++) for (let a = 0; a < VL_A; a++) H[at(a, y)] = Math.max(R[at(a, y)], R[at(a - 1, y)], R[at(a + 1, y)], y ? H[at(a, y - 1)] - 0.004 : 0);
  for (let y = VL_N - 2; y >= 0; y--) for (let a = 0; a < VL_A; a++) H[at(a, y)] = Math.max(H[at(a, y)], H[at(a, y + 1)] - 0.02);
  const S = H.map((_, i) => { const a = i % VL_A, y = (i / VL_A) | 0; let s = 0; for (let u = -2; u < 3; u++) s += H[at(a + u, y)] * (3 - Math.abs(u)); return Math.max(s / 9, H[i] - 0.004); });
  const p = v.l.p, V = v.P;
  let o = 0;
  const T = new Set();
  for (const [t, n] of p.tg) { if (t === "veil") for (let i = o * 3; i < (o + n) * 3; i++) T.add(p.I[i]); o += n; }
  for (const i of T) {
    const X = V[i * 3], Z = V[i * 3 + 2] - VL_Z, y = (VL_0 - V[i * 3 + 1]) / VL_Y, r = Math.hypot(X, Z);
    if (y < 0 || y > VL_N - 1.01 || r < 0.01) continue;
    const a = (Math.atan2(X, Z) / 6.28319 + 1) * VL_A, a0 = Math.floor(a), y0 = Math.floor(y), f = a - a0, g = y - y0,
      m = (S[at(a0, y0)] * (1 - f) + S[at(a0 + 1, y0)] * f) * (1 - g) + (S[at(a0, y0 + 1)] * (1 - f) + S[at(a0 + 1, y0 + 1)] * f) * g + (p.N[i * 3] * X + p.N[i * 3 + 2] * Z < 0 ? 0.008 : 0.016);
    if (r < m) (V[i * 3] = (X / r) * m), (V[i * 3 + 2] = (Z / r) * m + VL_Z);
  }
}
const cpDrapeA = cpDrape;
cpDrape = function (out) {
  cpDrapeA(out);
  cpVeil(out);
};
// ---------------------------------------------------------------- Ribs
wardFit("ribs", 0, "Open cage", { head: "hollow", hair: "side", skin: "porcelain", top: "opencage", outer: "none", bottom: "cagehoop", gloves: "opera", shoes: "needle", extra2: "choker", c1: "soot", c2: "openvein", blood: 0 });
wardFit("ribs", 1, "Grave gown", { head: "hollow", hair: "whip", skin: "porcelain", top: "bustier", outer: "negligee", bottom: "lacegown", gloves: "netg", shoes: "strappy", extra: "bladecrown", extra2: "pearlspike", c1: "soot", c2: "bruise", blood: 1 });
wardFit("ribs", 2, "Bone keeper", { head: "hollow", hair: "side", skin: "porcelain", top: "sternum", outer: "keepercoat", bottom: "ossuary", gloves: "bone", shoes: "needle", c1: "soot", c2: "driedblood", blood: 0 });
wardFit("ribs", 5, "Bone kimono", { head: "hollow", hair: "whip", skin: "porcelain", top: "slip", outer: "bonekimono", bottom: "garter", gloves: "none", shoes: "lacehigh", extra: "pins", c1: "soot", c2: "bone", blood: 0 });
// ---------------------------------------------------------------- Vesper
wardFit("vesper", 4, "Black hood", { head: "priest", hair: "blunt", skin: "porcelain", top: "navel", outer: "mantle", bottom: "garter", gloves: "opera", shoes: "latexhigh", extra: "deephood", c1: "soot", c2: "openvein", blood: 0 });
wardFit("vesper", 5, "Spider lily", { head: "priest", hair: "buns", skin: "porcelain", top: "bustier", outer: "widowkimono", bottom: "garter", gloves: "none", shoes: "latexhigh", extra: "pins", extra2: "choker", c1: "bruise", c2: "openvein", blood: 0, shoes_1: "soot" });
// ---------------------------------------------------------------- Mask
wardFit("mask", 0, "Gas rat", { head: "gas", hair: "bob", skin: "warm", top: "gasbib", outer: "puffer", bottom: "ratshorts", gloves: "black", shoes: "straps", extra2: "tanks", c1: "soot", c2: "ash", blood: 0, outer_1: "bile", outer_2: "soot", bottom_1: "hide", extra2_1: "coal" });
wardFit("mask", 1, "Plague doctor", { head: "gas", hair: "bob", skin: "warm", top: "latex", outer: "plague", bottom: "latexmini", gloves: "rubber", shoes: "sixstrap", extra: "widebrim", c1: "coal", c2: "driedblood", blood: 2 });
wardFit("mask", 2, "Straitjacket", { head: "gas", hair: "bob", skin: "warm", top: "asylum", outer: "none", bottom: "fishnets", gloves: "none", shoes: "straps", c1: "oldlinen", c2: "soot", blood: 0, shoes_1: "soot", bottom_1: "soot" });
wardFit("mask", 3, "Furnace", { head: "blank", hair: "bob", skin: "warm", top: "bustier", outer: "furnace", bottom: "laceleg", gloves: "wrap", shoes: "greave", mask: "furnaceplate", c1: "hide", c2: "soot", blood: 0, top_1: "soot", bottom_1: "soot", shoes_1: "soot" });
wardFit("mask", 4, "Night shift", { head: "gas", hair: "bob", skin: "warm", top: "bustier", outer: "bomber", bottom: "stripes", gloves: "wrap", shoes: "sixstrap", c1: "driedblood", c2: "soot", blood: 0 });
wardFit("mask", 5, "Smoke kimono", { head: "gas", hair: "bob", skin: "warm", top: "bustier", outer: "smokekimono", bottom: "garter", gloves: "wrap", shoes: "straps", c1: "drowned", c2: "soot", blood: 0 });
// ---------------------------------------------------------------- Mercy
wardFit("riot", 0, "Butcher nun", { head: "stitch", hair: "part", skin: "grey", top: "sister", outer: "bloodapron", bottom: "sisterskirt", gloves: "rubber", shoes: "latexhigh", extra: "nunveil", c1: "soot", c2: "openvein", blood: 0, shoes_1: "openvein" });
wardFit("riot", 1, "Slaughterhouse", { head: "stitch", hair: "part", skin: "grey", top: "rubber", outer: "ripper", bottom: "latexmini", gloves: "clawarm", shoes: "cuffed", extra: "nunveilb", extra2: "chain", c1: "driedblood", c2: "soot", blood: 3, outer_1: "driedblood", extra_1: "soot" });
wardFit("riot", 2, "Nail saint", { head: "stitch", hair: "part", skin: "grey", top: "bladebra", outer: "sidecape", bottom: "slit", gloves: "wirearm", shoes: "needle", extra: "nunveilb", extra2: "cross", c1: "soot", c2: "driedblood", blood: 1 });
wardFit("riot", 3, "Last sermon", { head: "stitch", hair: "part", skin: "grey", top: "navel", outer: "ripper", bottom: "showgirl", gloves: "opera", shoes: "cuffed", extra: "nunveilb", extra2: "bladechains", mask: "muzzle", c1: "soot", c2: "openvein", blood: 2 });
wardFit("riot", 4, "Split kimono", { head: "stitch", hair: "part", skin: "grey", top: "slip", outer: "splitkimono", bottom: "garter", gloves: "none", shoes: "latexhigh", extra: "nunveilb", c1: "soot", c2: "oldlinen", blood: 0 });
