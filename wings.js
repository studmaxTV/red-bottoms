// wings.js: wings made of little cubes, like a drawing in pixels that somebody cut out of a block. They grow out of her shoulder blades.
// Both wings and their loose drops are one mesh with one material (the same light and ink as the rest of her), carried by a small skeleton:
// for each wing an arm, four fingers that open and shut like a fan, and a stump that reaches into her back. Only for show: nothing in the game asks about them
"use strict";
const WG_C = 0.042, // one cube
  WG_W = [8, 11], // the wrist, in cubes from her shoulder blade. The fingers turn round it
  WG_T = [[26, -1], [19, -10], [11, -17], [3, -21]], // where the fingers end
  WG_A = WG_T.map(([x, y]) => Math.atan2(y - WG_W[1], x - WG_W[0])),
  WG_AN = [-0.16, -0.62, -1.08, -1.5], // feathers fan out wider than fingers
  WG_AR = Math.atan2(WG_W[1], WG_W[0]),
  WG_LR = Math.hypot(...WG_W) * WG_C,
  WG_F = [-1.27, -1.4, -1.53, -1.66], // where the fingers point when it is shut
  WG_NB = 6, // bones in one wing: arm, four fingers, stump. After both wings come the drops
  WG_ND = 4,
  WG_K = ["none", "pixel", "torn", "bone", "angel"];
const wgH = (x, y, s = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
// ---------------------------------------------------------------- drawing one wing on squared paper. kind: 0 skin, 1 skin in shadow, 2 bone, 3 bone in the light, 4 bone in shadow
function wingCells(type, sd) {
  const M = new Map(), [wx, wy] = WG_W, broke = type === "torn" && sd < 0;
  const put = (x, y, k, h, z = 0, f = null, over = 1) => {
    x = Math.round(x); y = Math.round(y);
    const q = x + "," + y;
    if (!over && M.has(q)) return;
    M.set(q, { x, y, k, h, z, f });
  };
  const line = (a, b, fn) => { const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))); for (let i = 0; i <= n; i++) fn(lerp(a[0], b[0], i / (n || 1)), lerp(a[1], b[1], i / (n || 1)), i, n); };
  const inside = (P_, x, y) => { let c = false; for (let i = 0, j = P_.length - 1; i < P_.length; j = i++) if (P_[i][1] > y !== P_[j][1] > y && x < ((P_[j][0] - P_[i][0]) * (y - P_[i][1])) / (P_[j][1] - P_[i][1]) + P_[i][0]) c = !c; return c; };
  const arm = () => { line([0, 0], WG_W, (x, y) => { put(x + 1, y - 0.3, 4, 1.2); put(x, y, 2, 1.2); put(x, y + 1, 3, 1.2); }); };
  if (type === "pixel" || type === "torn") {
    const arc = (a, b, d) => { const o = [], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = wx - mx, dy = wy - my, l = Math.hypot(dx, dy); for (let i = 0; i <= 8; i++) { const u = i / 8, k = 4 * u * (1 - u) * d; o.push([lerp(a[0], b[0], u) + (dx / l) * k, lerp(a[1], b[1], u) + (dy / l) * k]); } return o; };
    const [t1, t2, t3, t4] = WG_T, d = type === "torn" ? 6 : 3.4,
      P_ = [[0, 0], [wx - 1, wy + 0.5], [wx + 1.5, wy + 1], [wx + 9, wy - 4], ...arc(t1, t2, d), ...arc(t2, t3, d), ...arc(t3, t4, d), ...arc(t4, [0, -3], 2.4)];
    const hole = (x, y) => type === "torn" && [[16, -1, 3.4], [10, -7, 2.9], [5, -10, 2.4], [20, -5, 2.2], [4, 0, 1.5], [12, 2, 1.6]].some(([a, b, r]) => Math.hypot(x - a, (y - b) * 0.75) + wgH(x, y, 3) * 1.1 < r * (broke ? 1.35 : 1));
    for (let y = -26; y < 15; y++) for (let x = -1; x < 30; x++) {
      if (!inside(P_, x + 0.01, y + 0.01) || hole(x, y)) continue;
      const a = Math.atan2(y - wy, x - wx);
      if (broke && a > WG_A[1] + 0.12 && Math.hypot(x - wx, y - wy) > 7.5 + wgH(x, y, 5) * 3) continue;
      // light near the wrist, falling into shadow in a chequered pattern
      const far = Math.hypot(x - wx, y - wy) / 30, c = (x + y) & 1, k = far < 0.2 ? (c && x & 1 ? 1 : 0) : far < 0.62 ? (c ? 1 : 0) : c || (x & 1 && wgH(x, y, 8) < 0.6) ? 1 : 0;
      put(x, y, k, k ? 0.32 : 0.5);
    }
    // the ragged hem and what runs off it
    const low = new Map();
    for (const c of M.values()) if (!M.has(c.x + "," + (c.y - 1))) low.set(c.x, Math.min(low.get(c.x) ?? 99, c.y));
    for (const [x, y] of low) {
      if (x < 1) continue;
      const h = wgH(x, 7, sd > 0 ? 1 : 2), n = h > 0.76 ? 4 : h > 0.5 ? 2 : h > 0.3 ? 1 : 0, m = type === "torn" ? n + (h > 0.4 ? 3 : 0) : n;
      const F_ = M.get(x + "," + y);
      for (let i = 0; i < m; i++) put(x, y - 1 - i, i === m - 1 ? 2 : (x + y + i) & 1 ? 1 : 0, i === m - 1 ? 0.5 : 0.4, 0, F_);
      if (n > 2) put(x, y - m - 2, 2, 0.42, 0, F_); // one has just let go
    }
    WG_T.forEach((t, i) => {
      const cut = broke && i === 0 ? 0.42 : broke && i === 2 ? 0.7 : 1, e = [lerp(wx, t[0], cut), lerp(wy, t[1], cut)];
      line(WG_W, e, (x, y, j, n) => { put(x, y, i || j & 1 ? 2 : 3, 1); if (!i) put(x, y + 1, 3, 1); else if (j < n * 0.45) put(x - 1, y, 4, 0.9); });
      if (cut < 1 && !i) {
        // snapped: the splinter stands up, the rest of the finger hangs by a thread
        put(e[0] + 1, e[1] + 1, 3, 0.8); put(e[0] + 1, e[1] + 2, 3, 0.6); put(e[0] + 2, e[1], 3, 0.6);
        line([e[0] + 1, e[1] - 2], [e[0] + 3, e[1] - 14], (x, y, j, n) => { put(x, y, j & 1 ? 2 : 3, 0.8); if (j > 1 && j < n - 1 && wgH(j, 2, 9) < 0.75) put(x - 1, y, j & 1, 0.4); if (j > 3 && j < n - 3 && wgH(j, 5, 9) < 0.45) put(x - 2, y - 1, 1, 0.35); });
      }
    });
    arm();
    // the claw on the wrist
    if (!broke) { put(wx, wy + 2, 3, 0.9); put(wx + 1, wy + 2, 2, 0.9); put(wx, wy + 3, 3, 0.7); put(wx - 1, wy + 4, 3, 0.5); }
  } else if (type === "bone") {
    const knob = (x, y, k = 2) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (Math.abs(a) + Math.abs(b) < 2 ) put(x + a, y + b, b > 0 ? 3 : k, 1.35); };
    const E = [[29, 1], [22, -11], [13, -20], [3, -24]];
    E.forEach((t, i) => {
      const dx = t[0] - wx, dy = t[1] - wy, L = Math.hypot(dx, dy), bow = [2.2, 2, 1.2, -1.2][i], at = (u) => [wx + dx * u - (dy / L) * bow * Math.sin(u * 3.14), wy + dy * u + (dx / L) * bow * Math.sin(u * 3.14)];
      let p = at(0);
      for (let s = 1; s <= 12; s++) {
        const q = at(s / 12);
        line(p, q, (x, y) => { put(x, y, s > 10 ? 0 : s % 4 === 1 ? 4 : i ? 3 : 2, s > 10 ? 0.55 : 0.85); if (s < 8 && !i) put(x, y + 1, 3, 0.85); if (s < 3 && i) put(x - 1, y, 2, 0.8); });
        p = q;
      }
      // the joints, and a thorn that grows out of each
      for (const u of [0.36, 0.68]) {
        const [x, y] = at(u), n = i ? 3 : 4, sx = i < 2 ? 0.6 : 0.95, sy = i ? 0.45 : 1;
        knob(x, y, 4);
        for (let j = 2; j < 2 + n; j++) put(x + sx * j, y + sy * j, j > n ? 0 : 3, 0.8 - j * 0.09);
      }
      // the hook at the end
      put(t[0] - 1, t[1] - 1, 0, 0.5); put(t[0] - 1, t[1] - 2, 0, 0.4);
    });
    arm();
    // a row of spikes along the arm, one long one on the wrist
    for (let j = 1; j < 4; j++) { const x = wx * j * 0.25, y = wy * j * 0.25; for (let u = 1; u < 4; u++) put(x - u * 0.7, y + 1 + u, u > 2 ? 0 : 3, 0.8 - u * 0.12); }
    for (let u = 0; u < 7; u++) put(wx + 1 - u * 0.35, wy + 2 + u, u > 4 ? 0 : 3, 1.1 - u * 0.12);
    knob(wx, wy);
  } else {
    // feathers. Each one hangs stiffly on the finger nearest to it, so they slide over each other when it shuts
    const H_ = [17, 14], at = (a) => ({ x: wx + Math.cos(a) * 9, y: wy + Math.sin(a) * 9 }), feather = (x, y, a, n, w, z, tip, seed) => {
      const f = at(a), c = Math.cos(a), s = Math.sin(a), e = n - (wgH(seed, 1, 6) < 0.25 ? 4 : 0), base = seed & 1 ? 0 : 5;
      for (let i = 0; i <= e * 2; i++) for (let j = 0; j < w * 2; j++) {
        const u = i / 2, v = j / 2 - w / 2 + 0.25;
        // a long narrow point, and a nick in the vane here and there
        if (Math.abs(v) > Math.max(0.3, (w / 2) * Math.min(1, (e - u) * 0.24)) || (u > n * 0.45 && u < e - 4 && v < 0.5 - w / 2 && wgH(Math.floor(u / 2), seed, 11) < 0.2)) continue;
        put(x + c * u - s * v, y + s * u + c * v, tip && u > e - tip - (Math.round(x + c * u) & 1) ? (v < -0.4 ? 4 : v > 0.4 ? 3 : 2) : v < 0.5 - w / 2 ? 1 : base, 0.42, z, f);
      }
    };
    for (let i = 0; i < 5; i++) if (!(sd < 0 && i === 2)) { const u = i / 4; feather(lerp(1, wx, u), lerp(-1, wy - 1, u), lerp(-1.8, -1.56, u), lerp(12, 21, u), 3, (i & 1) * 0.6, 3, i); } // the short ones along the arm. One is missing
    for (let i = 6; i >= 0; i--) { const u = i / 6; feather(lerp(wx + 1, H_[0], u), lerp(wy, H_[1], u), lerp(-1.38, -0.12, u), lerp(24, 14, u) - (i === 4 && sd > 0 ? 6 : 0), 3, (i & 1) * 0.6, 5 + (i & 1), 21 + i); }
    // down over the roots of the long ones
    for (let i = 0; i < 8; i++) { const u = i / 7, k = u < 0.5, x = k ? lerp(1, wx, u * 2) : lerp(wx, H_[0], u * 2 - 1), y = k ? lerp(0, wy, u * 2) : lerp(wy, H_[1], u * 2 - 1); feather(x, y, lerp(-1.75, -0.5, u), 6 + (i & 1), 3, 1.2, 0, 40 + i); }
    line([0, 0], WG_W, (x, y) => { put(x + 1, y, 1, 1.2, 0.6); put(x, y, 5, 1.2, 0.6); put(x, y + 1, 0, 1.2, 0.6); });
    const hf = at(WG_AN[0]);
    line(WG_W, H_, (x, y) => { put(x, y, 5, 1.1, 0.6, hf); put(x, y + 1, 0, 1.1, 0.6, hf); });
    put(H_[0] + 1, H_[1], 0, 0.9, 0.6, hf); put(H_[0] + 1, H_[1] + 1, 0, 0.8, 0.6, hf);
  }
  // which bones carry a cube: the fingers on both sides of it
  const A_ = type === "angel" ? WG_AN : WG_A;
  for (const c of M.values()) {
    const s = c.f || c, a = Math.atan2(s.y - wy, s.x - wx), r = Math.hypot(s.x - wx, s.y - wy);
    const onArm = !c.f && Math.abs(s.x * Math.sin(WG_AR) - s.y * Math.cos(WG_AR)) < 1.9 && s.y < wy + 1 && s.x < wx + 0.6;
    if (onArm || r < 1.5 || (!c.f && s.y > wy && s.x < wx + 3)) (c.a = c.b = 0), (c.w = 1);
    else if (a >= A_[0] - 1e-6) (c.a = c.b = 1), (c.w = 1);
    else {
      let i = 0;
      while (i < 3 && a < A_[i + 1]) i++;
      const to = i < 3 ? A_[i + 1] : WG_AR - Math.PI;
      c.a = i + 1; c.b = i < 3 ? i + 2 : c.f ? 4 : 0;
      c.w = 1 - clamp((A_[i] - a) / (A_[i] - to), 0, 1);
    }
  }
  return M;
}
// ---------------------------------------------------------------- the cubes
const WG_G = {}, WG_COL = new Map();
let WG_TX = null;
function wingShape(type) {
  if (WG_G[type]) return WG_G[type];
  const P_ = [], N_ = [], U_ = [], K_ = [], BI = [], BW = [], IX = [], C = WG_C;
  const quad = (v, n, k, b, m) => {
    const o = P_.length / 3;
    for (let i = 0; i < 4; i++) { P_.push(v[i][0] * m, v[i][1], v[i][2]); N_.push(n[0] * m * 127, n[1] * 127, n[2] * 127); U_.push(i === 1 || i === 2 ? 1 : 0, i > 1 ? 0 : 1); K_.push(k); BI.push(b[0], b[1]); BW.push(b[2], 1 - b[2]); }
    m > 0 ? IX.push(o, o + 1, o + 2, o, o + 2, o + 3) : IX.push(o, o + 2, o + 1, o, o + 3, o + 2);
  };
  // sides: which of the six are drawn: +z -z +x -x +y -y
  const cube = (x, y, z0, z1, h, k, b, m, S = 63) => {
    const a = x - h, c = x + h, d = y - h, e = y + h;
    if (S & 1) quad([[a, d, z1], [c, d, z1], [c, e, z1], [a, e, z1]], [0, 0, 1], k, b, m);
    if (S & 2) quad([[c, d, z0], [a, d, z0], [a, e, z0], [c, e, z0]], [0, 0, -1], k, b, m);
    if (S & 4) quad([[c, d, z1], [c, d, z0], [c, e, z0], [c, e, z1]], [1, 0, 0], k, b, m);
    if (S & 8) quad([[a, d, z0], [a, d, z1], [a, e, z1], [a, e, z0]], [-1, 0, 0], k, b, m);
    if (S & 16) quad([[a, e, z1], [c, e, z1], [c, e, z0], [a, e, z0]], [0, 1, 0], k, b, m);
    if (S & 32) quad([[a, d, z0], [c, d, z0], [c, d, z1], [a, d, z1]], [0, -1, 0], k, b, m);
  };
  for (const m of [1, -1]) {
    const M = wingCells(type, m), B0 = m > 0 ? 0 : WG_NB;
    // it bends away behind her, in steps of half a cube
    for (const c of M.values()) { const z = -Math.round(Math.max(0, c.x - 5) ** 2 * 0.013) * 0.5 - c.z; c.z0 = (z - c.h) * C; c.z1 = (z + c.h) * C; }
    for (const c of M.values()) {
      let S = 3;
      [[1, 0, 4], [-1, 0, 8], [0, 1, 16], [0, -1, 32]].forEach(([u, v, s]) => { const q = M.get(c.x + u + "," + (c.y + v)); if (!q || q.z0 > c.z0 + 1e-4 || q.z1 < c.z1 - 1e-4 || !!q.f !== !!c.f) S |= s; });
      cube(c.x * C, c.y * C, c.z0, c.z1, C / 2, c.k, [B0 + c.a, B0 + c.b, c.w], m, S);
    }
    // the stump
    for (let i = 0; i < 3; i++) for (const [x, y] of [[0, 0], [1, 0], [0, 1], [0, -1]]) cube(x * C, y * C, i * C, (i + 1) * C, C / 2, type === "angel" ? 1 : i & 1 ? 4 : 2, [B0 + 5, B0 + 5, 1], m);
  }
  for (let i = 0; i < WG_ND; i++) cube(0, 0, -C * 0.4, C * 0.4, C * 0.4, 2, [WG_NB * 2 + i, WG_NB * 2 + i, 1], 1);
  const at = (a, n, z) => new T3.BufferAttribute(a, n, z);
  return (WG_G[type] = { position: at(new Float32Array(P_), 3), normal: at(new Int8Array(N_), 3, true), uv: at(new Float32Array(U_), 2), bi: at(new Uint8Array(BI), 2), bw: at(new Float32Array(BW), 2), ix: at(new (P_.length / 3 < 65536 ? Uint16Array : Uint32Array)(IX), 1), K: K_ });
}
// c1: skin or feathers, c2: bones and drops. One set of colours is kept for as long as somebody wears it
function wingGeo(type, c1, c2) {
  const id = type + c1 + "|" + c2;
  let e = WG_COL.get(id);
  if (!e) {
    const S = wingShape(type), n = S.K.length, a = new Uint8Array(n * 4), g = new T3.BufferGeometry();
    const m = (c, f, w = 0) => c.map((v) => clamp((v + (255 - v) * w) * f, 0, 255)),
      own = type === "bone" ? [m(c2, 1), m(c2, 0.5), m(c1, 0.86), m(c1, 1, 0.12), m(c1, 0.55), m(c1, 0.7)] : [m(c1, 1), m(c1, 0.24), m(c2, 1), m(c2, 1, 0.13), m(c2, 0.5), m(c1, 0.66)];
    for (let i = 0; i < n; i++) { const k = S.K[i], c = own[k]; a[i * 4] = c[0]; a[i * 4 + 1] = c[1]; a[i * 4 + 2] = c[2]; a[i * 4 + 3] = k > 1 && k < 5 ? 36 : 10; }
    for (const k of ["position", "normal", "uv", "bi", "bw"]) g.setAttribute(k, S[k]);
    g.setAttribute("acol", new T3.BufferAttribute(a, 4, true));
    g.setIndex(S.ix);
    WG_COL.set(id, (e = { g, n: 0, id }));
  }
  e.n++;
  return e;
}
function wingTex() {
  if (WG_TX) return WG_TX;
  // every face of a cube has a light edge and a dark one, that is what makes it read as a pixel
  const n = 8, d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = x === n - 1 || y === n - 1 ? 70 : x === 0 || y === 0 ? 255 : 218; d.set([v, v, v, 255], (y * n + x) * 4); }
  WG_TX = new T3.DataTexture(d, n, n, T3.RGBAFormat);
  WG_TX.magFilter = T3.NearestFilter; WG_TX.minFilter = T3.NearestMipmapLinearFilter; WG_TX.generateMipmaps = true; WG_TX.needsUpdate = true;
  return WG_TX;
}
// ---------------------------------------------------------------- where they sit: outside whatever hangs down her back. Measured once for a body
function wingRoom(r) {
  const g = A[r.k].g;
  if (g.wg) return g.wg;
  const P_ = g.attributes.position.array, bi = g.attributes.bi.array, bw = g.attributes.bw.array, Y = new Float32Array(30).fill(-0.06); // from the knee to over her head, 5 cm each
  for (let i = 0, n = P_.length / 3; i < n; i++) {
    const b = bw[i * 2] >= bw[i * 2 + 1] ? bi[i * 2] : bi[i * 2 + 1], x = Math.abs(P_[i * 3]), y = P_[i * 3 + 1];
    if ((b > 4 && b < 8) || (b > 10 && b < 14) || x > 0.36 || (y > 1.48 && x < 0.07)) continue;
    const j = Math.floor((y - 0.4) / 0.05);
    if (j >= 0 && j < 30) Y[j] = Math.min(Y[j], P_[i * 3 + 2]);
  }
  let z = 0, p = 0;
  for (let j = 14; j < 25; j++) z = Math.min(z, Y[j]);
  z = Math.max(z, -0.3) - 0.035;
  for (let j = 7; j < 18; j++) p = Math.max(p, Math.atan2(z - Y[j] + 0.03, 1.6 - (0.425 + j * 0.05)));
  if (p > 0.38) (z -= (p - 0.38) * 0.5), (p = 0.38);
  return (g.wg = { z, p, y: 1.3 });
}
// ---------------------------------------------------------------- on her back
function wingsOn(r) {
  if (r.k[0] !== "~") return;
  const s = cpParse(r.k.slice(1)), t = s && WG_K[s.wings];
  if (!t || t === "none") return;
  const e = wingGeo(t, cpOwn(s, "wings", 1), cpOwn(s, "wings", 2)), m = new T3.Mesh(e.g, ps2(wingTex(), { skin: 1 }));
  // the light on her is the light on them
  for (const k of ["uFlash", "uTint"]) m.material.uniforms[k] = r.mat.uniforms[k];
  m.frustumCulled = false;
  r.root.add(m);
  r.wm = m;
  const sd = () => ({ o: 0, vo: 0, t: 0, vt: 0, f: 0, vf: 0, y: 0, vy: 0, c: 0, vc: 0 });
  r.wgs = { e, t, k: t, T: -1, ok: 0, L: sd(), R: sd(), px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0, lo: 0, bt: 9, zo: 0, hit: 0, ht: -9, sp: 0, sd: Math.random() * 9, dn: 2, D: Array.from({ length: WG_ND }, () => ({ p: V3(), v: V3(), t: 9 })) };
  const u = r.root.updateMatrixWorld;
  r.root.updateMatrixWorld = function (f) { u.call(this, f); wingTick(r); };
}
function wingsOff(r) {
  if (!r.wm) return;
  r.wm.material.dispose();
  const e = r.wgs.e;
  r.wm = null;
  if (--e.n > 0 || WG_COL.size < 12) return;
  // the cubes themselves are shared by everybody, only the colours go
  WG_COL.delete(e.id);
  for (const k of ["position", "normal", "uv", "bi", "bw"]) e.g.deleteAttribute(k);
  e.g.setIndex(null);
  e.g.dispose();
}
const _wA = new T3.Matrix4(), _wB = new T3.Matrix4(), _wC = new T3.Matrix4(), _wD = new T3.Matrix4(), _wR = new T3.Matrix4(), _wv = V3(), _wg = { o: 0, f: 0, y: 0, p: 0, oL: 0, oR: 0 };
const wgSpr = (s, a, v, to, w, z, h) => { s[v] += ((to - s[a]) * w * w - 2 * z * w * s[v]) * h; s[a] += s[v] * h; };
const wgT = (m, x, y, z) => m.multiply(_wR.makeTranslation(x, y, z));
// what she is doing says how they are held. o: how open, f: raised (degrees), y: swept back (degrees), p: fingers tipped back (degrees), oL oR: for one side only
function wingWant(r, w, G_) {
  const g = r.tag || "", v = w.sp, me = r === RG, fight = state === "play", air = /^(air|sv|sf|s9|s5|stun0)/.test(g) || (me && fight && !P.ground && !/^(wall|climb|grind|hang|grab|r|dash)/.test(g));
  G_.o = 0.02 + 0.03 * Math.sin(w.T * 1.6 + w.sd); G_.f = 1.5 * Math.sin(w.T * 1.6 + w.sd + 0.6); G_.y = 38; G_.p = 0; G_.oL = G_.oR = 1;
  if (!fight && me && UI.cur === "mine" && MINE.at === "wings" && !MINE.run) { G_.o = 0.9 + 0.05 * Math.sin(w.T * 1.3); G_.f = 5 * Math.sin(w.T * 1.3 + 0.7); G_.y = 16; }
  else if (/^(dash|s2$)/.test(g) || (me && fight && P.dashT > 0)) { G_.o = 0.05; G_.f = -14; G_.y = 78; G_.p = 26; }
  else if (/^(floor|s1$)/.test(g)) { G_.o = 0.3; G_.f = 16; G_.y = 74; G_.p = 14; }
  else if (/^(wall|s3$)/.test(g)) { G_.o = 0.95; G_.f = 10 + 7 * Math.sin(w.T * 13); G_.y = 26; r.wq > 0 ? (G_.oL = 0.12) : (G_.oR = 0.12); }
  else if (/^(climb|s4$)/.test(g)) { G_.o = 0.55; G_.f = 12 + 12 * Math.sin(w.T * 15); G_.y = 46; }
  else if (/^(grind|rt|s6$|s12$)/.test(g)) { G_.o = 0.72; G_.f = 8 + 5 * Math.sin(w.T * 5); G_.y = 30; }
  else if (/^(roll|rflip|s8$)/.test(g)) { G_.o = 0; G_.y = 60; }
  else if (air) {
    // up: closed a little against the wind. Down: wide open, riding on it
    const d = clamp((2 - w.vy) / 7, 0, 1);
    G_.o = lerp(0.8, 1, d); G_.f = lerp(-6, 17, d) + d * 2.5 * Math.sin(w.T * 9); G_.y = lerp(30, 17, d); G_.p = -4 * d;
  } else if (/^cut/.test(g)) { G_.o = 0.2; G_.y = 46; }
  else if (/^hard/.test(g)) { G_.o = 0.5; G_.f = 14; G_.y = 40; }
  else if (/^skid/.test(g)) { G_.o = 0.42; G_.f = 10; G_.y = 24; }
  else if (!/^emo/.test(g)) { const q = clamp((v - 3) / 10, 0, 1); G_.o += 0.05 * q; G_.p = 13 * q; G_.y += 10 * q; }
  // a beat: up, then hard down
  if (w.bt < 0.5) { const b = w.bt; G_.o = 1; G_.oL = G_.oR = 1; G_.y = b < 0.1 ? 12 : 22; G_.f = b < 0.1 ? 44 : b < 0.27 ? -36 : 8; }
  // yours, while you shoot: half shut, so they never stand between you and what you aim at
  if (me && fight && (P.aimT > 0 || P.zm > 0.1) && G_.o > 0.3) { G_.oL = Math.min(G_.oL, 0.42); G_.oR = Math.min(G_.oR, 0.3); G_.y = Math.max(G_.y, 34); G_.f = Math.min(G_.f, 8); }
  if (w.hit > 0) { G_.o = Math.max(G_.o, 0.34) * (0.75 + 0.25 * Math.sin(w.hit * 90)); G_.f += 14; }
}
function wingTick(r) {
  const w = r.wgs, m = r.wm;
  if (!m) return;
  const me = r === RG, U_ = m.material.uniforms;
  m.visible = r.mesh.visible && !r.hid[B.chest] && !(me && fpv());
  if (!m.visible || !r.root.visible) { w.ok = 0; return; }
  const T = G.time + (typeof acc === "number" ? acc : 0), e = r.root.matrixWorld.elements, sc = r.root.scale.x || 1, dt = w.ok ? Math.min(T - w.T, 0.05) : 0, room = wingRoom(r);
  if (w.ok && dt <= 0) { if (T < w.T - 1) w.T = T; return; }
  w.T = T;
  // how fast she goes, seen from the world
  const x = e[12], y = e[13], z = e[14];
  if (dt) {
    const dx = x - w.px, dy = y - w.py, dz = z - w.pz;
    if (dx * dx + dy * dy + dz * dz > 4) w.vx = w.vy = w.vz = w.lo = 0;
    else {
      const k = 1 - Math.exp(-dt * 30);
      w.vx += (dx / dt - w.vx) * k; w.vy += (dy / dt - w.vy) * k; w.vz += (dz / dt - w.vz) * k;
    }
    if (me && state !== "play") w.vy = 0;
    // a jump: she suddenly goes up
    w.bt += dt;
    w.lo = Math.min(w.lo + dt * 26, w.vy);
    if (w.vy - w.lo > 3 && w.vy > 3 && w.bt > 0.3) { w.bt = 0; w.lo = w.vy; }
    w.sp = Math.hypot(w.vx, w.vz);
    w.hit -= dt;
    const h = me ? P.hurtT ?? -9 : r.mat.uniforms.uFlash.value.r > 0.45 ? 1 : 0;
    if (me ? h > w.ht && G.time - h < 0.3 : h && !w.ht) { w.hit = 0.26; w.L.vo += 5; w.R.vo += 4; w.L.vf += 260; w.R.vf += 200; }
    w.ht = h;
  } else w.lo = w.vy = 0;
  w.px = x; w.py = y; w.pz = z;
  const G_ = _wg;
  wingWant(r, w, G_);
  // a big blade lies flat on her back: they stand outside it for as long as it is there
  const K = CARRY[r.swk] || CARRY0, bl = r.sw && r.sw.visible && !r.noW && !r.ab && !r.fist && !K.hip && !K.sh && (r.dk || 0) < 0.6 ? Math.min(0, r.h[B.chest].z - backOf(r).c - 2 * K.o - 0.055 - room.z) : 0;
  w.zo += (bl - w.zo) * (dt ? 1 - Math.exp(-dt * 9) : 1);
  const open = Math.max(w.L.o, w.R.o);
  U_.uDis.value = r.mat.uniforms.uDis.value;
  // less of her own glow, or the pattern drowns in it
  U_.uGlow.value = r.mat.uniforms.uGlow.value * 0.3;
  U_.uRim.value.copy(r.mat.uniforms.uRim.value).multiplyScalar(0.45);
  U_.uAlpha.value = r.mat.uniforms.uAlpha.value;
  const BN = U_.bones.value, ch = r.mat.uniforms.bones.value[B.chest], n = Math.max(1, Math.ceil(dt * 120)), h = dt / n, cl = Math.cos(-WG_AR), W0 = WG_W[0] * WG_C, W1 = WG_W[1] * WG_C, z0 = room.z + w.zo, A_ = w.k === "angel" ? WG_AN : WG_A;
  // turning: the outer one opens to catch the air
  const side = clamp((w.vx * e[0] + w.vz * e[2]) / (sc * 60), -0.12, 0.12);
  for (let q = 0; q < 2; q++) {
    const s = q ? w.R : w.L, to = clamp(G_.o, 0, 1) * (q ? G_.oR : G_.oL) + (G_.o > 0.2 ? 0 : Math.max(0, q ? side : -side)), shut = G_.o < 0.15;
    if (!w.ok) { s.o = s.t = to; s.f = G_.f; s.y = G_.y; s.c = G_.p; s.vo = s.vt = s.vf = s.vy = s.vc = 0; }
    for (let i = 0; i < n && dt; i++) {
      wgSpr(s, "o", "vo", to, G_.y > 76 ? 52 : G_.y > 70 ? 30 : shut ? 13 : 19, 0.72, h);
      wgSpr(s, "t", "vt", s.o, G_.y > 76 ? 60 : 30, 0.62, h); // the tips come after the arm
      wgSpr(s, "f", "vf", G_.f, w.bt < 0.5 ? 30 : 16, 0.6, h);
      wgSpr(s, "y", "vy", G_.y, G_.y > 70 ? 30 : 15, 0.75, h);
      wgSpr(s, "c", "vc", G_.p - s.vf * 0.035, 20, 0.55, h); // and the air bends them the other way
    }
    const o = clamp(s.o, -0.03, 1.03), t = clamp(s.t, -0.05, 1.05), u = sst(clamp(o, 0, 1)), b0 = q * WG_NB, mir = q ? -1 : 1;
    // her shoulder blade, how it is swept and raised. The right wing is the left one in a mirror
    _wA.copy(ch);
    wgT(_wA, 0.07 * mir, room.y, z0);
    _wA.multiply(_wR.makeRotationY(s.y * D2R * mir)).multiply(_wR.makeRotationZ(s.f * D2R * mir * lerp(0.35, 1, u)));
    // the arm: short and steep when it is shut
    const wfx = lerp(0.125, W0, o), wfy = lerp(0.3, W1, o), al = Math.atan2(wfy, wfx), as = Math.hypot(wfx, wfy) / WG_LR, fs = lerp(0.8, 1, o);
    _wB.copy(_wA).multiply(_wR.makeRotationZ((al - WG_AR) * mir)).multiply(_wR.makeScale(as, as, lerp(0.8, 1, o)));
    BN[b0].copy(_wB);
    // shut, they hang clear of what she wears
    const pit = room.p * (1 - u) * 1.02;
    for (let i = 0; i < 4; i++) {
      const k = lerp(o, t, 0.4 + i * -0.1 + 0.6 * (i === 0)), a = lerp(WG_F[i], A_[i], k) - A_[i], bend = (s.c * D2R * (0.7 + 0.15 * (3 - i))) * lerp(0.6, 1, u);
      _wC.copy(_wA);
      wgT(_wC, wfx * mir, wfy, -(3 - i) * 0.02 * (1 - u));
      _wC.multiply(_wR.makeRotationX(pit + bend * (1 - u))).multiply(_wR.makeRotationY(bend * u * mir)).multiply(_wR.makeRotationZ(a * mir)).multiply(_wR.makeScale(fs, fs, lerp(0.7, 1, u)));
      wgT(_wC, -W0 * mir, -W1, 0);
      BN[b0 + 1 + i].copy(_wC);
    }
    // the stump, from the wing into her back
    _wD.copy(ch);
    wgT(_wD, 0.07 * mir, room.y, z0 - 0.02);
    _wD.multiply(_wR.makeScale(1, 1, Math.max(0.3, (-0.05 - z0) / (3 * WG_C))));
    BN[b0 + 5].copy(_wD);
  }
  // loose drops
  if (w.k === "bone") for (let i = 0; i < WG_ND; i++) BN[WG_NB * 2 + i].makeScale(0, 0, 0);
  else {
    let inv = 0;
    if (dt && (w.dn -= dt * (w.hit > 0 ? 9 : open > 0.5 ? 1.6 : 0.8)) < 0) {
      w.dn = 1 + Math.random() * 1.8;
      const d = w.D.find((q) => q.t > 1);
      if (d) {
        const f = (Math.random() * 4) | 0, q = Math.random() < 0.5 ? 0 : 1;
        d.p.set(WG_T[f][0] * WG_C * (q ? -1 : 1), (WG_T[f][1] - 1) * WG_C, 0).applyMatrix4(BN[q * WG_NB + 1 + f]).applyMatrix4(r.root.matrixWorld);
        d.v.set(w.vx * 0.4, Math.min(w.vy, 2) * 0.3, w.vz * 0.4);
        d.t = 0;
      }
    }
    for (let i = 0; i < WG_ND; i++) {
      const d = w.D[i], M_ = BN[WG_NB * 2 + i];
      if (d.t > 1) { M_.makeScale(0, 0, 0); continue; }
      d.t += dt / 0.9;
      d.v.y -= (w.k === "angel" ? 3 : 12) * dt;
      d.p.addScaledVector(d.v, dt);
      if (!inv) inv = _wD.copy(r.root.matrixWorld).invert();
      const k = clamp((1 - d.t) * 4, 0, 1);
      M_.copy(_wD).multiply(_wR.makeTranslation(d.p.x, d.p.y, d.p.z)).multiply(_wR.makeScale(k * sc, k * sc, k * sc));
    }
  }
  w.ok = 1;
}
// which side the wall is on: only the pose knows
{
  const w0 = POSE.wall;
  POSE.wall = function (r, ph, q, ...a) { r.wq = q; return w0.call(this, r, ph, q, ...a); };
}
