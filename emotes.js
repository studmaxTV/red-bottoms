// emotes.js: her hands really reach for things, the floor crawl, and the emotes with their wheel
"use strict";
// ---------------------------------------------------------------- one arm to a spot in her own space
const _aH = V3(), _aL = V3(), _aP = V3(), _aK = V3(), _aQ = new T3.Quaternion(), _aV = V3();
// w: 0 keeps the pose she already has, 1 is all the way there
// full: the wrist goes there, otherwise the palm
function armTo(r, right, to, w = 1, px = 0, py = -0.7, pz = -0.7, full = 0) {
  const u = right ? B.uaR : B.uaL, l = u + 1, a = r.len[u], b = r.len[l] * (full ? 1 : 0.85);
  _aH.copy(r.p[u]);
  _aL.subVectors(to, _aH);
  const d = clamp(_aL.length(), (a + b) * 0.36, (a + b) * 0.995);
  _aL.normalize();
  _aP.set(full ? px : px + (right ? -0.6 : 0.6), py, pz).normalize();
  _aP.addScaledVector(_aL, -_aP.dot(_aL)).normalize();
  const c = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
  _aK.copy(_aL).multiplyScalar(c).addScaledVector(_aP, Math.sqrt(1 - c * c));
  const kx = _aK.x, ky = _aK.y, kz = _aK.z;
  _aV.copy(_aL).multiplyScalar(d).addScaledVector(_aK, -a).normalize();
  const vx = _aV.x, vy = _aV.y, vz = _aV.z;
  const go = () => (r.aim(u, kx, ky, kz), r.aim(l, vx, vy, vz));
  w >= 1 ? go() : r.blend(w, go);
}
const _rt = V3();
// where the sword's grip waits on her back, and where a gun hangs
const backAt = (r, m, o) => {
  const up = 0.08 + Math.max(0, r.bl - 0.95) * 0.62;
  return o.set((0.14 + (up - 0.08) * 0.55) * m, up, -0.17 - (r.big - 1) * 0.06).applyQuaternion(r.c[B.chest]).add(r.p[B.chest]);
};
const hipAt = (r, i, o) => o.set(i ? 0.2 : -0.2, -0.02, -0.02).applyQuaternion(r.c[0]).add(r.p[0]);
// ---------------------------------------------------------------- flat on the floor. u: how stretched out she is, 1 is a dive
const PRONE = [B.root, B.chest, B.laR, B.laL, B.llL, B.llR];
POSE.prone = (r, ph, mv, u = 0) => {
  const a = Math.sin(ph) * mv * (1 - u), c = Math.cos(ph) * mv * (1 - u);
  r.rot(B.root, 1, 0, 0, 84);
  r.rot(B.root, 0, 1, 0, a * 9);
  r.rot(B.spine, 1, 0, 0, -9);
  r.rot(B.chest, 1, 0, 0, -13);
  r.rot(B.head, 1, 0, 0, -46);
  const L = 0.35 + 0.45 * u, h = (s) => Math.max(0, s) * 0.16;
  // elbows walk her forward, one side at a time
  r.limb(B.uaL, B.laL, [0.75 - 0.5 * u, -0.12 + h(c), 0.45 + a * 0.5 + u], [-0.3 + 0.3 * u, -0.1 + h(c), 0.9 + L]);
  r.limb(B.uaR, B.laR, [-0.75 + 0.5 * u, -0.12 + h(-c), 0.45 - a * 0.5 + u], [0.3 - 0.3 * u, -0.1 + h(-c), 0.9 + L]);
  const kn = (s) => (0.5 + 0.5 * s) * mv * (1 - u);
  r.limb(B.ulL, B.llL, [0.16 + 0.85 * kn(-a), -0.02, -1 + 0.75 * kn(-a)], [0.06 + 0.1 * kn(-a), 0.02 + 0.3 * u, -1]);
  r.limb(B.ulR, B.llR, [-0.16 - 0.85 * kn(a), -0.02, -1 + 0.75 * kn(a)], [-0.06 - 0.1 * kn(a), 0.02 + 0.3 * u, -1]);
  r.foot(B.ftL, 74, 0);
  r.foot(B.ftR, 74, 0);
  r.sup = PRONE;
  r.pl = 0;
};
// ---------------------------------------------------------------- emotes. Drawn for this game, keyframe by keyframe
// A key says where hips, spine, head, hands and feet are at that beat. Every channel runs through the keys on its own curve, and the
// body does not arrive all at once: hips first, then chest, arms, wrists, head. That lag is what makes it look alive
const eS = Math.sin, eC = Math.cos, PI2 = Math.PI * 2;
const _eh = V3(), _ea = V3(), _ep = V3(), _ev = V3(), _ew = V3(), _eq = new T3.Quaternion();
// put a foot down: x to her left, y off the floor, z forward, in metres
function step_(r, f, x, y, z, yaw = 0, pitch = 0) {
  const ul = f ? B.ulR : B.ulL, U = r.U;
  _eh.copy(r.h[ul]).sub(r.h[0]).applyQuaternion(r.q[0]).add(r.h[0]).add(r.off);
  const k = 0.13 * Math.max(0, eS(pitch * D2R));
  _ea.set(x * U, r.h[ul + 2].y + (y + k) * U, z * U);
  _ep.set((f ? -0.18 : 0.18) + eS(yaw * D2R) * 0.9, 0, 1);
  r.q[ul].copy(r.q[0]);
  r.q[ul + 1].copy(r.q[0]);
  legTo(r, r.q, f, _eh, _ea, _ep);
  r.foot(ul + 2, pitch, yaw);
}
const hips = (r, x, y, z = 0) => r.off.set(x * r.U, y * r.U, z * r.U);
// channels: name, how many numbers, how many beats late
const ECH = [["h", 3, 0], ["r", 3, 0.02], ["s", 3, 0.07], ["n", 3, 0.13], ["L", 3, 0.09], ["R", 3, 0.09], ["a", 5, 0], ["b", 5, 0], ["Ly", 3, 0.15], ["Ln", 3, 0.15], ["Ry", 3, 0.15], ["Rn", 3, 0.15], ["Lw", 1, 0.1], ["Rw", 1, 0.1]];
const EB0 = { h: [0, -0.03, 0], r: [0, 0, 0], s: [0, 0, 0], n: [0, 0, 0], L: [0.25, -0.27, 0.1], R: [-0.25, -0.27, 0.1], a: [0.11, 0, 0.03, 10, 0], b: [-0.11, 0, -0.03, -14, 0], Ly: [0, -1, 0.2], Ln: [1, 0, 0], Ry: [0, -1, 0.2], Rn: [-1, 0, 0], Lw: [0], Rw: [0] };
// keys -> curves that never overshoot, so a held pose really holds
function ebake(len, base, keys) {
  const cur = { ...EB0, ...base };
  if (base.Ly) cur.Lw = [1];
  if (base.Ry) cur.Rw = [1];
  const K = keys.map(([t, k]) => { for (const c in k) cur[c] = k[c]; if (k.Ly) cur.Lw = [1]; if (k.Ry) cur.Rw = [1]; if (k.Ly === 0) (cur.Lw = [0]), (cur.Ly = EB0.Ly); if (k.Ry === 0) (cur.Rw = [0]), (cur.Ry = EB0.Ry); return [t, { ...cur }]; });
  const n = K.length, out = { len, C: [], F: [K.map((q) => [q[0], q[1].fL || "relax"]), K.map((q) => [q[0], q[1].fR || "relax"])] };
  for (const [c, w, lag] of ECH) for (let j = 0; j < w; j++) {
    const v = K.map((q) => q[1][c][j] || 0), t = K.map((q) => q[0]), D = [], M = [];
    if (v.every((x) => x === v[0])) { out.C.push({ v0: v[0] }); continue; }
    for (let i = 0; i < n; i++) D.push((v[(i + 1) % n] - v[i]) / ((i + 1 < n ? t[i + 1] : t[0] + len) - t[i] || 1e-6));
    for (let i = 0; i < n; i++) { const a = D[(i + n - 1) % n], b = D[i]; M.push(a * b <= 0 ? 0 : (2 * a * b) / (a + b)); }
    out.C.push({ t, v, M, lag });
  }
  return out;
}
const _ec = [];
function ecurve(T_, b) {
  const { len, C } = T_;
  for (let i = 0; i < C.length; i++) {
    const c = C[i];
    if (c.v0 !== undefined) { _ec[i] = c.v0; continue; }
    const n = c.t.length;
    let x = (((b - c.lag) % len) + len) % len;
    if (x < c.t[0]) x += len;
    let j = n - 1;
    while (j > 0 && c.t[j] > x) j--;
    const k = (j + 1) % n, d = (k ? c.t[k] : c.t[0] + len) - c.t[j], u = (x - c.t[j]) / d, u2 = u * u, u3 = u2 * u;
    _ec[i] = (2 * u3 - 3 * u2 + 1) * c.v[j] + (u3 - 2 * u2 + u) * d * c.M[j] + (3 * u2 - 2 * u3) * c.v[k] + (u3 - u2) * d * c.M[k];
  }
  return _ec;
}
const efing = (F_, len, b) => { const x = ((b % len) + len) % len; let s = F_[F_.length - 1][1]; for (const q of F_) if (q[0] <= x) s = q[1]; return s; };
// the other side of the same move
const emir = (k) => {
  const o = {}, X = (a) => a && [-a[0], ...a.slice(1)], R3 = (a) => [a[0], -a[1], -a[2]], Ft = (a) => [-a[0], a[1], a[2], -a[3] || 0, a[4] || 0], sw = { L: "R", R: "L", Ly: "Ry", Ry: "Ly", Ln: "Rn", Rn: "Ln", a: "b", b: "a", fL: "fR", fR: "fL" };
  for (const c in k) o[sw[c] || c] = c === "h" ? X(k[c]) : /^[rsn]$/.test(c) ? R3(k[c]) : /^[ab]$/.test(c) ? Ft(k[c]) : /^f/.test(c) ? k[c] : k[c] === 0 ? 0 : X(k[c]);
  return o;
};
// first half, then the same thing on the other side
const ehalf = (half, keys) => [...keys, ...keys.map(([t, k]) => [t + half, emir(k)])];
function ekey(r, e, b, m, legs = 1) {
  const T_ = e.T || (e.T = ebake(e.len, e.base || {}, e.K())), c = ecurve(T_, b), live = 0.6 * eS(b * 1.1), U = r.U;
  const bn = e.bn ? -Math.abs(eS(b * Math.PI * (e.bs || 1))) * e.bn : 0, sh = e.sk ? e.sk(b) : 0;
  hips(r, c[0], c[1] + bn, c[2]);
  r.rot(B.root, 1, 0, 0, c[3]); r.rot(B.root, 0, 0, 1, c[5]); r.rot(B.root, 0, 1, 0, c[4]);
  // the spine bends over its whole length
  for (const [q, w] of [[B.spine, 0.45], [B.chest, 0.55]]) { r.rot(q, 1, 0, 0, (c[6] + live + sh) * w); r.rot(q, 0, 0, 1, c[8] * w); r.rot(q, 0, 1, 0, c[7] * w); }
  for (const [q, w] of [[B.neck, 0.35], [B.head, 0.65]]) { r.rot(q, 1, 0, 0, (c[9] - sh * 0.7) * w); r.rot(q, 0, 0, 1, c[11] * w); r.rot(q, 0, 1, 0, c[10] * w); }
  if (legs) { step_(r, 0, c[18], c[19], c[20], c[21], c[22]); step_(r, 1, c[23], c[24], c[25], c[26], c[27]); }
  r.fg = [0, 1].map((s) => {
    const o = s ? 15 : 12, q = s ? B.haR : B.haL, w = c[s ? 41 : 40], y = s ? 34 : 28;
    _ev.set(c[o] * U, c[o + 1] * U, c[o + 2] * U).applyQuaternion(r.c[B.chest]).add(r.p[B.chest]);
    const pl = (s ? e.pR : e.pL) || [s ? -0.35 : 0.35, -0.75, -0.55];
    armTo(r, s, _ev, 1, pl[0], pl[1], pl[2], 1);
    const G_ = { f: efing(T_.F[s], T_.len, b - 0.12) };
    if (w > 0.02) {
      // asked for, over what the forearm would do by itself
      _ew.copy(r.rd[q]).applyQuaternion(r.c[q]).normalize();
      G_.y = V3(c[y], c[y + 1], c[y + 2]).normalize().multiplyScalar(w).addScaledVector(_ew, 1 - w);
      G_.n = V3(c[y + 3], c[y + 4], c[y + 5]).normalize();
      _ew.set(s ? -0.5 : 0.5, 0.83, 0.33).applyQuaternion(r.c[q]);
      G_.n.multiplyScalar(w).addScaledVector(_ew, 1 - w);
      G_.y.applyQuaternion(_eq.identity().slerp(r.c[B.chest], 0.5));
    }
    return G_;
  });
}
const EMO = [
  // ---- on the move
  { id: "ninja", n: "Shadow run", g: 0, sp: 14.5, bpm: 0, f(r, b, m) {
    if (!m.sp) { hips(r, 0, -0.2); r.rot(B.root, 1, 0, 0, 24); r.rot(B.head, 1, 0, 0, -22); step_(r, 0, 0.14, 0, 0.32, 10); step_(r, 1, -0.16, 0, -0.34, -25, 24); }
    else { POSE.gait(r, m.ph, m.sp, m.mx, m.mz, { sc: m.S, arms: 0, lean: 30, look: 0 }); r.rot(B.head, 1, 0, 0, -26); }
    const w = 0.05 * eS(m.t * 21), q = m.sp ? 0.07 * eS(m.ph) : 0.03 * eS(m.t * 3);
    r.limb(B.uaL, B.laL, [0.42, 0.26 + w + q, -1], [0.2, 0.22 + w, -1]); r.limb(B.uaR, B.laR, [-0.42, 0.26 - w - q, -1], [-0.2, 0.22 - w, -1]);
    r.fg = [{ f: "flat" }, { f: "flat" }];
  } },
  { id: "strut", n: "Runway", g: 0, sp: 3.4, bpm: 112, len: 2, legs: 0, pL: [1, 0.1, -0.6], K: () => [
    [0, { h: [0.075, -0.035, 0], r: [-3, 16, 10], s: [-7, -26, -15], n: [-5, 12, 7], L: [0.27, -0.2, 0.04], Ly: [-0.5, -0.6, 0.4], Ln: [0.7, -0.3, 0.6], fL: "flat", R: [-0.31, -0.24, -0.14], fR: "soft" }],
    [0.5, { h: [0.0, 0.005, 0], r: [-3, 0, 0], s: [-8, 0, 0], n: [-6, 0, 0], R: [-0.36, -0.27, 0.06] }],
    [1, { h: [-0.075, -0.035, 0], r: [-3, -16, -10], s: [-7, 26, 15], n: [-5, -12, -7], R: [-0.3, -0.2, 0.26], fR: "open" }],
    [1.5, { h: [0.0, 0.005, 0], r: [-3, 0, 0], s: [-8, 0, 0], n: [-6, 0, 0], R: [-0.35, -0.27, 0.08], fR: "soft" }],
  ], f(r, b) {
    ekey(r, this, b, 0, 0);
    const q = b * Math.PI, s = eS(q);
    step_(r, 0, -0.015, 0.11 * Math.max(0, -s), 0.32 * eC(q), 4, 20 * Math.max(0, -s)); step_(r, 1, 0.015, 0.11 * Math.max(0, s), -0.32 * eC(q), -4, 20 * Math.max(0, s));
  } },
  { id: "glide", n: "Moonwalk", g: 0, sp: 3.0, back: 1, bpm: 116, len: 4, legs: 0, K: () => [
    [0, { h: [0.02, -0.09, 0], r: [7, 8, 2], s: [5, -14, -4], n: [12, 6, 0], L: [0.24, -0.25, 0.2], fL: "soft", R: [-0.09, 0.45, 0.22], Ry: [0.75, 0.25, 0.2], Rn: [-0.2, 0.55, 0.75], fR: "pinch" }],
    [1, { h: [-0.02, -0.075, 0], r: [7, -8, -2], s: [5, 14, 4], n: [18, -6, 0], L: [0.27, -0.27, -0.08] }],
    [2, { h: [0.02, -0.09, 0], r: [7, 8, 2], s: [5, -14, -4], n: [12, 10, 5], L: [0.24, -0.25, 0.2] }],
    [3, { h: [-0.02, -0.075, 0], r: [7, -8, -2], s: [5, 14, 4], n: [22, -10, -5], L: [0.27, -0.27, -0.08] }],
  ], f(r, b) {
    ekey(r, this, b, 0, 0);
    const u = (((b / 2) % 1) + 1) % 1, leg = (o) => { const v = (u + o) % 1; return v < 0.5 ? [lerp(0.27, -0.27, sst(v * 2) * 0.5 + v), 0] : [lerp(-0.27, 0.27, sst(v * 2 - 1)), eS((v * 2 - 1) * Math.PI)]; }, A = leg(0), C = leg(0.5);
    step_(r, 0, 0.1, 0, A[0], 5, 40 * A[1]); step_(r, 1, -0.1, 0, C[0], -5, 40 * C[1]);
  } },
  { id: "griddy", n: "Griddy", g: 0, sp: 5.2, bpm: 146, beat: "funk", len: 12, K: () => {
    // a skip on every beat: one heel digs in front while the other foot hops, both arms swing through together
    const K = [], see = { Ly: [0.12, 1, 0.02], Ry: [-0.12, 1, 0.02], Ln: [0.3, 0.05, -0.95], Rn: [-0.3, 0.05, -0.95], fL: "ring", fR: "ring" };
    for (let i = 0; i < 12; i++) {
      const o = i % 2, s_ = o ? -1 : 1, g = i > 7, fw = o ? 1 : 0;
      const dig = [0.12 * s_, 0.015, 0.33, 20 * s_, -30], sup = [-0.1 * s_, 0, -0.03, -12 * s_, 0], look = i < 10 ? 1 : -1;
      const arms = g ? { L: [0.088, 0.325, 0.2], R: [-0.088, 0.325, 0.2], ...see } : { L: fw ? [0.2, 0.06, 0.34] : [0.3, -0.22, -0.2], R: fw ? [-0.2, 0.06, 0.34] : [-0.3, -0.22, -0.2], Ly: 0, Ry: 0, fL: fw ? "fist" : "soft", fR: fw ? "fist" : "soft" };
      const lift = (y) => (o ? { a: [0.1, y, 0.02, 8, 26], b: [-0.11, 0.09, 0.14, -14, -8] } : { b: [-0.1, y, 0.02, -8, 26], a: [0.11, 0.09, 0.14, 14, -8] });
      K.push([i, { h: [-0.05 * s_, -0.11, -0.02], r: [g ? 3 : 7, 9 * s_, -5 * s_], s: [g ? 3 : fw ? 12 : 1, -13 * s_, 9 * s_], n: g ? [-5, 26 * look, 7 * s_] : [fw ? -12 : -3, 6 * s_, -8 * s_], a: o ? sup : dig, b: o ? dig : sup, ...arms }]);
      // the hop between two taps
      K.push([i + 0.5, { h: [0, 0.02, 0.01], ...lift(0.055), ...(i === 7 ? { L: [0.27, 0.2, 0.3], R: [-0.27, 0.2, 0.3], fL: "open", fR: "open", ...{ Ly: see.Ly, Ry: see.Ry, Ln: see.Ln, Rn: see.Rn } } : i === 11 ? { L: [0.27, 0.14, 0.26], R: [-0.27, 0.14, 0.26], Ly: 0, Ry: 0, fL: "open", fR: "open" } : {}) }]);
    }
    return K;
  } },
  // ---- toxic
  { id: "loser", n: "Hold this L", g: 1, bpm: 152, len: 4, pR: [-1, 0.05, 0.1], base: { R: [-0.065, 0.45, 0.2], Ry: [0.02, 1, 0.02], Rn: [0, 0.05, -1], fR: "ell" }, K: () => {
    const a = { h: [0.085, -0.075, 0], r: [2, 9, -9], s: [-2, -8, 15], n: [-6, 6, 9], a: [0.09, 0, 0.02, 10, 0], b: [-0.5, 0.33, 0.14, -30, -16], L: [0.36, -0.06, 0.24], fL: "fist" }, j = { h: [0, 0.075, 0], r: [4, 0, 0], s: [3, 0, 0], n: [-12, 0, 0], a: [0.08, 0.075, 0.0, 10, 26], b: [-0.08, 0.075, 0.0, -10, 26] }, q = emir(a);
    delete q.R; delete q.fR;
    return [[0, a], [0.14, { h: [0.085, -0.1, 0] }], [0.55, { ...j, L: [0.26, -0.2, 0.2] }], [1, { ...q, L: [0.33, -0.27, 0.02] }], [1.14, { h: [-0.085, -0.1, 0] }], [1.55, { ...j, L: [0.3, -0.24, 0.12] }], [2, { ...a, L: [0.38, 0.02, 0.2], n: [-10, 12, 14] }], [2.14, { h: [0.085, -0.1, 0] }], [2.55, { ...j, L: [0.26, -0.2, 0.2] }], [3, { ...q, L: [0.33, -0.27, 0.02], n: [-10, -12, -14] }], [3.14, { h: [-0.085, -0.1, 0] }], [3.55, { ...j, L: [0.32, -0.2, 0.14] }]];
  } },
  { id: "laugh", n: "Laugh at you", g: 1, bpm: 118, len: 10, snd: "laugh", sk: (b) => 3.6 * eS(b * PI2 * 2.5) * (0.55 + 0.45 * eS(b * 0.9)), pR: [-0.6, -0.5, -0.3], K: () => [
    [0, { h: [0, -0.03, -0.03], r: [-5, 8, 0], s: [-8, 8, 3], n: [-12, -6, 6], L: [0.07, -0.13, 0.19], Ly: [-0.9, -0.1, 0.1], Ln: [0.2, 0.1, 1], fL: "flat", R: [-0.12, 0.17, 0.45], Ry: [0.1, 0.05, 1], Rn: [-0.35, 0.9, 0], fR: "point", a: [0.14, 0, 0.06, 16, 0], b: [-0.15, 0, -0.05, -24, 0] }],
    [1.2, { s: [-15, 10, 2], n: [-24, -4, 9], R: [-0.14, 0.23, 0.42] }], [1.9, { s: [-9, 8, 3], n: [-10, -8, 4], R: [-0.11, 0.14, 0.46] }],
    [2.6, { s: [-17, 6, -3], n: [-28, 2, -6], R: [-0.16, 0.24, 0.4] }],
    [3.6, { h: [0, -0.15, -0.12], r: [30, 0, 0], s: [30, -4, 4], n: [14, 0, 5], R: [-0.17, -0.43, 0.22], Ry: [0.15, -0.8, 0.5], Rn: [-0.2, 0.5, 0.85], fR: "flat" }],
    [4.1, { R: [-0.25, -0.2, 0.36], fR: "open", h: [0, -0.13, -0.1] }], [4.5, { R: [-0.17, -0.43, 0.22], fR: "flat", h: [0, -0.17, -0.13], n: [20, 8, -4] }], [5, { R: [-0.24, -0.22, 0.35], fR: "open", h: [0, -0.14, -0.1] }], [5.4, { R: [-0.17, -0.43, 0.22], fR: "flat", h: [0, -0.17, -0.13], n: [12, -10, 6] }],
    [6.8, { h: [0.03, -0.03, 0], r: [-2, -6, 3], s: [-6, -4, -3], n: [2, 8, -9], R: [-0.05, 0.43, 0.2], Ry: [0.45, 0.85, 0], Rn: [-0.35, 0, 0.9], fR: "point", L: [0.06, -0.1, 0.2] }],
    [7.5, { R: [-0.12, 0.41, 0.19], n: [4, 10, -10] }], [8.1, { n: [0, -12, 4], R: [-0.24, 0.2, 0.3], fR: "soft" }], [8.7, { n: [2, 12, -4] }], [9.2, { n: [-4, -8, 5], R: [-0.2, 0.12, 0.38] }],
  ] },
  { id: "clap", n: "Slow clap", g: 1, bpm: 78, len: 4, K: () => {
    const hit = { L: [0.045, 0.0, 0.31], R: [-0.045, 0.045, 0.32], fL: "flat", fR: "flat" }, op = { L: [0.14, -0.06, 0.29], R: [-0.24, 0.16, 0.25], fL: "soft", fR: "soft" }, P_ = { Ly: [-0.35, 0.45, 0.8], Ln: [0.75, -0.6, 0.2], Ry: [0.45, 0.4, 0.8], Rn: [-0.75, 0.6, 0.2] };
    return [[0, { ...hit, ...P_, h: [0.05, -0.03, 0], r: [0, 6, 5], s: [2, -6, -7], n: [6, 4, 10], a: [0.12, 0, 0.02, 8, 0], b: [-0.15, 0, 0.05, -30, 0] }], [0.1, hit], [0.5, { ...op, n: [1, 6, 12] }], [0.82, op], [1, { ...hit, n: [7, 2, 10] }], [1.1, hit], [1.5, { ...op, n: [1, -4, 6], h: [0.055, -0.035, 0] }], [1.82, op], [2, { ...hit, n: [7, -6, 6] }], [2.1, hit], [2.55, { ...op, R: [-0.27, 0.2, 0.22], n: [-3, 10, 13], s: [-3, -8, -8] }], [2.9, { n: [-2, -10, 12] }], [3.25, { n: [-3, 10, 13] }], [3.75, { ...op, n: [0, 4, 11], s: [0, -6, -7] }]];
  } },
  { id: "violin", n: "Tiny violin", g: 1, bpm: 92, len: 8, tune: 1, pR: [-1, -0.2, -0.2], K: () => {
    const K = [];
    for (let i = 0; i < 8; i++) {
      const o = i % 2, w = eS(i * 0.785);
      K.push([i, { h: [0.05 * w, -0.05, 0], r: [2, 10 * w, 5 * w], s: [7 + 3 * o, -10 * w, -8 * w], n: [12, 14, 15 + 5 * w], L: [0.1, 0.24, 0.27], Ly: [-0.35, 0.75, 0.5], Ln: [0.75, 0.1, 0.5], fL: "pinch", R: o ? [-0.13, 0.22, 0.34] : [0.035, 0.28, 0.33], Ry: [0.75, 0.15 + 0.2 * o, 0.4], Rn: [-0.1, 0.95, 0.1], fR: "pinch", a: [0.1, 0, 0.05, 14, 0], b: [-0.12, 0, -0.03, -20, 10 * o] }]);
    }
    return K;
  } },
  { id: "tomato", n: "Boo", g: 1, bpm: 104, len: 4, pR: [-0.9, 0.1, -0.5], toss: 1.62, K: () => [
    [0, { h: [0, -0.04, 0], r: [0, 0, 0], s: [3, 0, 0], n: [6, 0, 0], L: [0.22, -0.2, 0.2], R: [-0.16, -0.02, 0.33], Ry: [0.1, 0.1, 1], Rn: [0, -1, 0.1], fL: "soft", fR: "cup", a: [0.12, 0, 0.1, 6, 0], b: [-0.14, 0, -0.08, -36, 0] }],
    [0.3, { R: [-0.17, 0.1, 0.33], n: [-4, 0, 0] }], [0.55, { R: [-0.16, -0.04, 0.32], n: [6, 0, 0] }],
    [1.3, { h: [-0.07, -0.08, -0.1], r: [-6, -34, -4], s: [-12, -30, -6], n: [-2, 50, 0], R: [-0.32, 0.38, -0.13], Ry: [-0.2, 0.7, -0.6], Rn: [0, 0.5, 0.8], L: [0.2, 0.2, 0.38], fL: "open", a: [0.13, 0.16, 0.16, 4, -8] }],
    [1.66, { h: [0.06, -0.09, 0.13], r: [12, 26, 4], s: [16, 26, 6], n: [-8, -34, 0], R: [-0.1, 0.32, 0.42], Ry: [0, 0.1, 1], Rn: [0, 1, 0.2], fR: "open", L: [0.27, -0.2, -0.06], a: [0.12, 0, 0.34, 4, 0], b: [-0.14, 0, -0.14, -36, 30] }],
    [2, { h: [0.07, -0.12, 0.15], r: [18, 36, 6], s: [24, 30, 8], n: [-20, -44, 0], R: [0.12, -0.18, 0.36], Ry: [0.4, -0.6, 0.6], fR: "soft" }],
    [2.7, { h: [0.02, -0.03, 0.04], r: [0, 4, 0], s: [-4, 6, 3], n: [-6, -4, 8], R: [-0.26, 0.0, 0.2], Ry: 0, L: [0.27, -0.2, 0.04], a: [0.12, 0, 0.1, 6, 0], b: [-0.14, 0, -0.08, -36, 0] }],
    [3.3, { n: [-4, -12, -6], R: [-0.3, 0.02, 0.14], fR: "open", h: [-0.03, -0.03, 0], s: [-3, -4, -5] }],
  ] },
  { id: "tpose", n: "Assert dominance", g: 1, bpm: 60, len: 8, base: { L: [0.62, 0.21, 0.02], R: [-0.62, 0.21, 0.02], Ly: [1, 0, 0], Ry: [-1, 0, 0], Ln: [0, 1, 0], Rn: [0, 1, 0], fL: "flat", fR: "flat", a: [0.09, 0, 0, 4, 0], b: [-0.09, 0, 0, -4, 0], h: [0, 0.0, 0] }, pL: [0, 0, -1], pR: [0, 0, -1], K: () => [
    [0, { n: [0, 0, 0], h: [0, 0, 0] }], [2, { n: [-9, 0, 0], h: [0, 0.3, 0], a: [0.05, 0.3, 0, 4, 34], b: [-0.05, 0.3, 0, -4, 34] }], [4, { n: [9, 0, 0], h: [0, 0.36, 0], a: [0.05, 0.36, 0, 4, 40], b: [-0.05, 0.36, 0, -4, 40] }], [6, { n: [6, 0, 0], h: [0, 0.3, 0], a: [0.05, 0.3, 0, 4, 34], b: [-0.05, 0.3, 0, -4, 34] }],
  ] },
  { id: "cry", n: "Cry about it", g: 1, bpm: 126, len: 8, pL: [0.9, -0.5, 0], pR: [-0.9, -0.5, 0], K: () => {
    const e = (x, s) => [s * 0.075, 0.43 + x, 0.2], K = [];
    for (let i = 0; i < 6; i++) { const o = i % 2; K.push([i, { h: [o ? 0.03 : -0.03, o ? -0.1 : -0.06, 0], r: [4, o ? 5 : -5, o ? 4 : -4], s: [13, o ? -7 : 7, o ? -9 : 9], n: [14, o ? 9 : -9, o ? 9 : -9], L: e(o ? 0.025 : -0.02, 1), R: e(o ? -0.02 : 0.025, -1), Ly: [-0.55, 0.6, o ? 0.3 : -0.1], Ry: [0.55, 0.6, o ? -0.1 : 0.3], Ln: [0.5, 0.3, 0.8], Rn: [-0.5, 0.3, 0.8], fL: "fist", fR: "fist", a: [0.09, 0, 0.03, -12, o ? 14 : 0], b: [-0.09, 0, 0.0, 12, o ? 0 : 14] }]); }
    // and then she drops the act
    K.push([6.3, { h: [0.05, -0.03, 0.02], r: [0, 4, 5], s: [2, -6, -8], n: [-4, 0, 13], L: [0.24, -0.1, 0.22], R: [-0.24, -0.1, 0.22], Ly: [0.5, 0.35, 0.6], Ry: [-0.5, 0.35, 0.6], Ln: [0.1, -0.9, 0.3], Rn: [-0.1, -0.9, 0.3], fL: "open", fR: "open", a: [0.13, 0, 0.03, 14, 0], b: [-0.13, 0, 0, -24, 0] }], [7.3, { n: [-6, 6, 16], h: [0.055, -0.035, 0.02], L: [0.25, -0.08, 0.23], R: [-0.25, -0.08, 0.23] }]);
    return K;
  } },
  { id: "bye", n: "Kiss and bye", g: 1, bpm: 92, len: 8, pR: [-0.9, -0.5, 0], pL: [1, 0.1, -0.5], base: { L: [0.25, -0.19, 0.05], Ly: [-0.5, -0.6, 0.4], Ln: [0.7, -0.3, 0.6], fL: "flat" }, K: () => {
    const w = (t, s) => [t, { R: [-0.3 + 0.03 * s, 0.4, 0.24], Ry: [0.42 * s, 1, 0.1], Rn: [0, -0.1, -1], fR: "open", n: [-4, 5 * s, 9 - 3 * s] }];
    return [[0, { h: [0.05, -0.03, 0], r: [0, 7, 6], s: [0, -8, -8], n: [2, 0, 8], R: [-0.2, 0.05, 0.28], Ry: [0.4, 0.6, 0.4], Rn: [-0.4, 0, 0.9], fR: "soft", a: [0.12, 0, 0, 8, 0], b: [-0.13, 0, 0.09, -26, 0] }], [0.9, { R: [-0.035, 0.36, 0.225], Ry: [0.35, 0.9, -0.05], Rn: [-0.2, 0, 1], fR: "flat", n: [9, 4, -4], s: [5, -4, -5] }], [1.5, { n: [11, 4, -5] }],
      [2.2, { R: [-0.09, 0.27, 0.45], Ry: [0, 0.35, 1], Rn: [0, -1, 0.25], fR: "flat", n: [-9, -3, 9], s: [-3, 7, -4], h: [0.03, -0.02, 0.05] }], [3, { R: [-0.12, 0.24, 0.46], fR: "open", n: [-11, -4, 10] }],
      [3.9, w(0, 0)[1]], w(4.4, 1), w(4.85, -1), w(5.3, 1), w(5.75, -1), w(6.2, 1), [7, { R: [-0.25, 0.1, 0.24], Ry: 0, fR: "soft", n: [0, 0, 8], h: [0.05, -0.03, 0], s: [0, -8, -8] }]];
  } },
  // ---- dances
  { id: "passinho", n: "Passinho", g: 2, bpm: 132, beat: "funk", len: 8, bn: 0.05, bs: 2, K: () => {
    const K = [], P_ = PASS;
    for (let i = 0; i < 16; i++) {
      const q = P_[i], o = P_[(i + 15) % 16], s = i % 2 ? -1 : 1, v = i % 4 < 2 ? 1 : -1, mv = (j) => (Math.hypot(q[j] - o[j], q[j + 1] - o[j + 1]) > 0.05 ? 1 : 0);
      // each foot comes up on the way and lands on the beat
      K.push([i / 2, { h: [q[6] - 0.03 * v, -0.11 + q[7], 0.02 * s], r: [10, q[8] * 1.2, -6 * v], s: [9 - 4 * s, -q[8] * 1.7, 12 * v], n: [-9 + 7 * s, q[8], -8 * v], a: [q[0], 0, q[1], q[2], q[1] > 0.1 ? -14 : 0], b: [q[3], 0, q[4], q[5], q[4] > 0.1 ? -14 : 0],
        L: i > 7 && i < 12 ? [0.1 + 0.05 * s, 0.05, 0.3] : [0.29 - 0.04 * v, -0.06 + 0.14 * v * s, 0.25 + 0.1 * v], R: i > 11 ? [-0.06, 0.02 + 0.05 * s, 0.24] : [-0.29 - 0.04 * v, -0.06 - 0.14 * v * s, 0.25 - 0.1 * v], fL: i > 7 && i < 12 ? "point" : "soft", fR: i > 11 ? "flat" : "soft" }]);
      const n = P_[(i + 1) % 16], la = Math.hypot(n[0] - q[0], n[1] - q[1]) > 0.05 ? 0.085 : 0, lb = Math.hypot(n[3] - q[3], n[4] - q[4]) > 0.05 ? 0.085 : 0, mid = (j) => (q[j] + n[j]) / 2;
      K.push([i / 2 + 0.25, { a: [mid(0) + (la ? 0.03 : 0), la, mid(1), mid(2), la * 260], b: [mid(3) - (lb ? 0.03 : 0), lb, mid(4), mid(5), lb * 260] }]);
    }
    return K;
  } },
  { id: "shuffle", n: "Shuffle", g: 2, bpm: 128, beat: "house", len: 4, bn: 0.03, bs: 2, K: () => ehalf(1, [
    [0, { h: [0.03, -0.1, 0.02], r: [9, 9, -3], s: [6, -17, 6], n: [-9, 7, -3], a: [0.1, 0, 0.17, 8, 0], b: [-0.1, 0, -0.2, -10, 22], L: [0.24, -0.02, 0.02], R: [-0.14, 0.12, 0.34], fL: "fist", fR: "fist" }],
    [0.28, { h: [0.03, -0.03, 0], a: [0.1, 0, 0.05, 8, 0], b: [-0.1, 0.24, 0.02, -8, 20], r: [6, 0, 0] }],
    [0.55, { h: [0.02, -0.04, 0], s: [2, 6, -4], n: [-4, -4, 3], a: [0.1, 0, -0.08, 8, 8], b: [-0.1, 0.38, 0.27, -8, 4], L: [0.18, 0.1, 0.24], R: [-0.2, 0.04, 0.2] }],
  ]).concat([[2, {}]]).filter((q) => q[0] < 2), len2: 2 },
  { id: "vogue", n: "Vogue", g: 2, bpm: 122, beat: "house", len: 8, pL: [0.8, 0.2, -0.4], pR: [-0.8, 0.2, -0.4], K: () => {
    const V_ = [
      { h: [0.08, -0.05, 0], r: [0, 10, 9], s: [-4, -12, -15], n: [-8, -26, 6], L: [0.1, 0.6, 0.06], Ly: [-0.95, 0.2, 0], Ln: [0.1, 1, 0.2], R: [-0.26, -0.18, 0.05], Ry: [0.5, -0.6, 0.4], Rn: [-0.7, -0.3, 0.6], fL: "flat", fR: "flat" },
      { h: [-0.07, -0.09, 0], r: [4, -14, -8], s: [0, 16, 13], n: [-6, 24, -5], L: [0.38, 0.28, 0.14], Ly: [0.1, 1, 0], Ln: [0.2, 0, -1], R: [-0.38, 0.0, 0.14], Ry: [-0.1, -1, 0.1], Rn: [-0.3, 0.1, 1], fL: "open", fR: "open" },
      { h: [0, -0.05, 0], r: [0, 0, 0], s: [-8, 0, 0], n: [-10, 0, 0], L: [0.13, 0.55, 0.1], Ly: [-0.9, 0.35, 0.1], Ln: [0.3, 0.8, 0.5], R: [-0.13, 0.55, 0.1], Ry: [0.9, 0.35, 0.1], Rn: [-0.3, 0.8, 0.5], fL: "flat", fR: "flat" },
      { h: [0, -0.2, -0.02], r: [8, 0, 0], s: [4, 0, 0], n: [-8, -14, 0], L: [0.17, 0.33, 0.25], Ly: [-0.6, 0.8, 0], Ln: [0, 0, 1], R: [-0.17, 0.2, 0.26], Ry: [0.95, 0.1, 0], Rn: [0, 0, 1], fL: "flat", fR: "flat" },
    ], F_ = { a: [0.21, 0, 0.1, 30, 0], b: [-0.18, 0, -0.06, -34, 20] }, K = [];
    // snap into it, then breathe in it
    [...V_, ...V_.map(emir)].forEach((v, i) => { K.push([i, { ...F_, ...v }]); K.push([i + 0.55, { h: [v.h[0] * 1.12, v.h[1] - 0.012, v.h[2]], n: [v.n[0] - 2, v.n[1] * 1.15, v.n[2]] }]); });
    return K;
  } },
  { id: "wind", n: "Body roll", g: 2, bpm: 98, beat: "slow", len: 4, pL: [1, 0.2, -0.2], K: () => ehalf(2, [
    [0, { h: [0.07, -0.08, -0.05], r: [16, 8, 7], s: [-20, -6, -10], n: [-14, 6, 8], L: [0.13, 0.52, 0.0], Ly: [-0.7, 0.3, -0.5], Ln: [0.3, 0.6, 0.6], fL: "soft", R: [-0.1, 0.06, 0.24], Ry: [0.75, 0.1, 0.1], Rn: [-0.1, 0, 1], fR: "flat", a: [0.2, 0, 0.03, 20, 0], b: [-0.19, 0, 0.0, -22, 12] }],
    [0.5, { h: [0.085, -0.12, 0.03], r: [2, 10, 9], s: [6, -8, -13], n: [6, 4, 9], R: [-0.09, -0.1, 0.24] }],
    [1, { h: [0.06, -0.11, 0.08], r: [-14, 6, 6], s: [22, -4, -8], n: [16, 0, 5], L: [0.1, 0.5, 0.03], R: [-0.11, -0.24, 0.21], Ry: [0.5, -0.7, 0.1] }],
    [1.5, { h: [0.0, -0.06, 0.02], r: [-4, 0, 0], s: [4, 0, 0], n: [-4, 0, 0], L: [0.22, 0.3, 0.2], R: [-0.22, 0.1, 0.24], fL: "open", fR: "open" }],
  ]) },
];
for (const e of EMO) if (e.len2) e.len = e.len2;
// passinho: left x z yaw, right x z yaw, hips x y, turn. Cross, open, heel out, cross the other way, then low swivels
const PASS = [
  [0.16, 0.0, 18, -0.16, 0.0, -18, 0, 0, 0], [-0.07, 0.14, -12, -0.1, -0.08, -18, -0.03, 0, -14], [0.24, 0.04, 30, -0.1, -0.02, -10, 0.04, 0, 6], [0.12, 0.26, 28, -0.12, -0.02, -18, 0.0, -0.03, 14],
  [0.16, 0.0, 18, -0.16, 0.0, -18, 0, 0, 0], [0.1, -0.08, 18, 0.07, 0.14, 12, 0.03, 0, 14], [0.1, -0.02, 10, -0.24, 0.04, -30, -0.04, 0, -6], [0.12, -0.02, 18, -0.12, 0.26, -28, 0.0, -0.03, -14],
  [0.2, 0.0, 46, -0.2, 0.0, -46, 0, -0.06, 0], [0.2, 0.0, -30, -0.2, 0.0, 30, 0, -0.09, 0], [0.24, 0.0, 46, -0.24, 0.0, -46, 0.03, -0.06, 10], [0.24, 0.0, -30, -0.24, 0.0, 30, -0.03, -0.09, -10],
  [-0.04, 0.2, 0, -0.08, -0.12, -20, 0, -0.02, -18], [0.2, 0.02, 25, 0.04, 0.2, 0, 0, -0.02, 18], [0.08, -0.12, 20, 0.04, 0.2, 0, 0, -0.02, 18], [0.22, 0.05, 32, -0.22, 0.05, -32, 0, -0.05, 0],
];
const EMOB = (e, t) => t * ((e.bpm || 120) / 60);
// draws one on any body: yours and everybody else's. m: { t, sp, mx, mz, ph, S }
function emoPose(r, i, m) {
  const e = EMO[i] || EMO[0], b = EMOB(e, m.t);
  r.tag = "emo" + i;
  r.tagA = "";
  r.ff = 1;
  r.fa = 1;
  r.abs = 1;
  e.f ? e.f(r, b, m) : ekey(r, e, b, m);
  if (!r.gait) r.pl = 0;
  emoProp(r, e, b);
}
// the tomato in her hand
let TOMG = null;
function emoProp(r, e, b) {
  const on = e && e.toss && ((b % e.len) + e.len) % e.len < e.toss;
  if (on && !r.Tm) {
    TOMG = TOMG || new T3.SphereGeometry(0.045, 8, 6);
    r.Tm = new T3.Mesh(TOMG, new T3.MeshBasicMaterial({ color: 0xc8141e }));
    const l = new T3.Mesh(new T3.ConeGeometry(0.026, 0.02, 5), new T3.MeshBasicMaterial({ color: 0x2f7a2c }));
    l.position.y = 0.045;
    r.Tm.add(l);
    r.root.add(r.Tm);
  }
  if (r.Tm) {
    r.Tm.visible = !!on;
    if (on) {
      r.hand(B.haR, r.Tm.position, 0.95);
      r.Tm.position.y += 0.035;
    }
  }
}
function emoOff(r) {
  r.fg = null;
  if (r.Tm) r.Tm.visible = false;
}
// drums, so a dance has something to land on, and what the others do on a certain beat
const EBEAT = { funk: "x..x..x.x..x.x..", house: "x.o.x.o.x.o.x.oo", slow: "x...o..xx...o..." };
// the saddest little tune: a note, a slide down, all of it her own
const ETUNE = [[0, 659], [1, 622], [2, 587], [3, 494], [4, 523], [5, 494], [6, 440], [7, 330]];
function emoNote(f, d, at) {
  const c = AU.ctx;
  if (!c || !opt.sfx || c.state !== "running") return;
  const far = at ? clamp(1 - at.distanceTo(CAM.position) / 30, 0, 1) : 1, o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(), v = c.createOscillator(), vg = c.createGain(), t = c.currentTime;
  o.type = "sawtooth";
  o.frequency.setValueAtTime(f * 1.02, t);
  o.frequency.exponentialRampToValueAtTime(f, t + 0.09);
  v.frequency.value = 5.8;
  vg.gain.value = f * 0.011;
  v.connect(vg).connect(o.frequency);
  l.type = "lowpass";
  l.frequency.value = 2300;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.055 * opt.sfx * far, t + 0.07);
  g.gain.linearRampToValueAtTime(0, t + d);
  o.connect(l).connect(g).connect(c.destination);
  o.start(t);
  v.start(t);
  o.stop(t + d + 0.02);
  v.stop(t + d + 0.02);
}
// p: { t, q }. r and pos: whose body it is, at: where the sound comes from if it is somebody else
function emoBeat(p, e, at, r, yaw) {
  const b = EMOB(e, p.t), q = Math.floor(b * 2);
  if (e.toss && r) {
    const n = Math.floor((b - e.toss) / e.len);
    if (p.th !== undefined && n > p.th) {
      const a = r.hand(B.haR, V3(), 1).applyMatrix4(r.root.matrixWorld);
      parts.push({ p: a, v: V3(eS(yaw) * 15, 3.4, eC(yaw) * 15), t: 0, l: 0.85, s: 0.09, c: [0.8, 0.08, 0.1], g: 11 });
      for (let i = 0; i < 5; i++) parts.push({ p: a.clone(), v: V3(eS(yaw) * rnd(9, 14) + rnd(-1, 1), rnd(2, 4), eC(yaw) * rnd(9, 14) + rnd(-1, 1)), t: 0, l: 0.5, s: 0.02, c: [0.8, 0.1, 0.1], g: 12 });
      AU.play("whoosh", 0.4, 1.25, at);
      later(0.75, () => AU.play("meat", 0.4, 1.3, at));
    }
    p.th = n;
  }
  if (q === p.q) return;
  p.q = q;
  if (e.tune && q % 2 === 0) { const n = ETUNE[(((q / 2) % 8) + 8) % 8]; emoNote(n[1] * 1.5, n[0] === 7 ? 1.1 : 0.62, at); }
  const k = e.beat ? EBEAT[e.beat][((q % 16) + 16) % 16] : e.id === "clap" && q % 2 === 0 && ((q / 2) % 4 + 4) % 4 < 3 ? "c" : ".";
  if (k === "x") AU.play("thud", 0.42, 1.25, at);
  else if (k === "o") AU.play("tick", 0.6, 0.9, at);
  else if (k === "c") AU.play("punch", 0.3, 1.9, at);
}
// ---------------------------------------------------------------- the wheel: hold the key, push the mouse, let go
const EMOTE = {
  on: 0, x: 0, y: 0, i: 0, last: Math.min(15, SAVE.get("emo2", 4)),
  build() {
    const w = document.createElement("div");
    w.id = "emw";
    const R = 42, G_ = ["On the move", "Toxic", "Dances"];
    w.innerHTML = `<div class="r">${EMO.map((e, i) => { const a = (i + 0.5) * (360 / EMO.length) * D2R; return `<button type="button" data-i="${i}" class="g${e.g}" style="left:${(50 + R * Math.sin(a)).toFixed(2)}%;top:${(50 - R * Math.cos(a)).toFixed(2)}%">${e.n}</button>`; }).join("")}<div class="c"><span></span><b></b></div></div>`;
    document.body.append(w);
    this.el = w;
    this.G_ = G_;
    for (const b of w.querySelectorAll("button")) b.addEventListener(TOUCH ? "touchstart" : "click", (ev) => { ev.preventDefault(); this.i = +b.dataset.i; this.close(1); });
  },
  open() {
    if (this.on || state !== "play" || !P.alive || DU || REPLAY.on || LIVE.on) return;
    if (!this.el) this.build();
    this.on = 1;
    this.x = this.y = 0;
    this.i = this.last;
    this.t = performance.now();
    this.el.className = "on";
    document.body.classList.add("emo");
    this.draw();
    AU.play("ui", 0.4);
  },
  move(dx, dy) {
    this.x += dx;
    this.y += dy;
    const l = Math.hypot(this.x, this.y);
    if (l > 130) { this.x *= 130 / l; this.y *= 130 / l; }
    if (l < 34) return;
    const i = Math.floor((((Math.atan2(this.x, -this.y) / D2R) % 360) + 360) % 360 / (360 / EMO.length));
    if (i !== this.i) { this.i = i; this.draw(); AU.play("tick", 0.3, 1.3); }
  },
  draw() {
    this.el.querySelectorAll("button").forEach((b, i) => b.classList.toggle("on", i === this.i));
    this.el.querySelector(".c span").textContent = this.G_[EMO[this.i].g];
    this.el.querySelector(".c b").textContent = EMO[this.i].n;
  },
  close(go) {
    if (!this.on) return;
    this.on = 0;
    this.el.className = "";
    document.body.classList.remove("emo");
    if (go && state === "play") this.play(this.i);
  },
  play(i) {
    if (!P.alive || !P.ground || P.rail || P.grab || P.sigA || DU || P.stunT > 0) return;
    this.last = i;
    SAVE.set("emo2", i);
    P.emo = { i, t: 0, q: -1 };
    P.slash = null;
    P.slide = 0;
    P.aimT = 0;
    P.rel = 0;
    if (EMO[i].snd) AU.play(EMO[i].snd, 0.5);
  },
  // anything that belongs to the fight ends it
  tick(dt, w) {
    const e = P.emo;
    if (!e) return;
    const E_ = EMO[e.i];
    if (I.fire || P.slash || P.dashT > 0 || I.block || I.zoom || P.slide > 0 || P.sigA || P.grab || P.rail || P.stunT > 0 || !P.alive || DU || (!P.ground && P.air > 0.25) || (P.hurtT ?? -9) > G.time - 0.1 || (!E_.sp && w.lengthSq() > 0.1 && e.t > 0.15)) {
      P.emo = null;
      return;
    }
    e.t += dt;
    emoBeat(e, E_, null, RG, P.byaw);
  },
};
