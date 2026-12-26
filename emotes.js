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
  w >= 1 ? go() : limbMix(r, u, w, go);
}
// change one arm only, w of the way: everything else stays as it is
const _lm = [new T3.Quaternion(), new T3.Quaternion(), new T3.Quaternion()];
function limbMix(r, u, w, f) {
  if (w <= 0) return;
  for (let i = 0; i < 3; i++) _lm[i].copy(r.q[u + i]);
  f(r);
  if (w < 1) for (let i = 0; i < 3; i++) r.q[u + i].slerp(_lm[i], 1 - w);
}
const _rt = V3();
// where a gun hangs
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
// ---- the surface of her body, measured once for every girl: how far out the skin or the cloth is at every height and angle.
// A hand that is meant to touch her goes to that surface, a hand that is not is kept outside of it
const EY0 = 0.78, EDY = 0.02, ENY = 34, ENA = 36, ETN = 12, EFG = 0.006;
function emap(r) {
  const g = A[r.k].g;
  if (g.em) return g.em;
  const U = r.U, P_ = g.attributes.position.array, bi = g.attributes.bi.array, bw = g.attributes.bw.array, ix = g.index.array, on = (i) => (bw[i * 2] >= bw[i * 2 + 1] ? bi[i * 2] : bi[i * 2 + 1]);
  const M = (g.em = { zc: r.h[B.spine].z, T: new Float32Array(ENY * ENA), L: [0, 1].map(() => new Float32Array(ETN * ENA)), F: new Float32Array(41 * 41).fill(-9) }), hd = r.h[B.head], v = V3(), ax = [0, 1].map((f) => V3().subVectors(r.h[f ? B.llR : B.llL], r.h[f ? B.ulR : B.ulL]));
  const pa = (x, z) => ((Math.round((Math.atan2(x, z) / PI2) * ENA) % ENA) + ENA) % ENA, up = (a, i, q) => { if (q > a[i]) a[i] = q; };
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i], b = ix[i + 1], c = ix[i + 2], k = on(a), th = k === B.ulL ? 0 : k === B.ulR ? 1 : -1;
    if (k > 4 && th < 0) continue;
    const e = Math.max(Math.hypot(P_[a * 3] - P_[b * 3], P_[a * 3 + 1] - P_[b * 3 + 1], P_[a * 3 + 2] - P_[b * 3 + 2]), Math.hypot(P_[a * 3] - P_[c * 3], P_[a * 3 + 1] - P_[c * 3 + 1], P_[a * 3 + 2] - P_[c * 3 + 2])), n = clamp(Math.ceil(e / (k === 4 ? 0.006 : 0.014)), 1, 18);
    for (let x = 0; x <= n; x++) for (let y = 0; y <= n - x; y++) {
      const w = n - x - y, X = (j) => (P_[a * 3 + j] * x + P_[b * 3 + j] * y + P_[c * 3 + j] * w) / n;
      v.set(X(0), X(1), X(2));
      if (k === 4) { const h = Math.round((v.x - hd.x) / EFG) + 20, q = Math.round((v.y - hd.y) / EFG) + 20; if (h >= 0 && h < 41 && q >= 0 && q < 41) up(M.F, q * 41 + h, v.z - hd.z); continue; }
      const q = Math.round((v.y / U - EY0) / EDY);
      if (q >= 0 && q < ENY) up(M.T, q * ENA + pa(v.x, v.z - M.zc), Math.hypot(v.x, v.z - M.zc));
      if (th >= 0) { v.sub(r.h[th ? B.ulR : B.ulL]); const t = v.dot(ax[th]) / ax[th].lengthSq(), j = Math.round(t * ETN - 0.5); v.addScaledVector(ax[th], -t); if (j >= 0 && j < ETN) up(M.L[th], j * ENA + pa(v.x, v.z), Math.hypot(v.x, v.z)); }
    }
  }
  // holes take what is next to them
  for (const [a, n] of [[M.T, ENY], [M.L[0], ETN], [M.L[1], ETN]]) for (let z = 0; z < 12; z++) for (let j = 0; j < n; j++) for (let i = 0; i < ENA; i++) if (!a[j * ENA + i]) { const l = a[j * ENA + ((i + ENA - 1) % ENA)], q = a[j * ENA + ((i + 1) % ENA)], u = j ? a[(j - 1) * ENA + i] : 0; a[j * ENA + i] = l && q ? (l + q) / 2 : l || q || u; }
  return M;
}
const egrid = (a, n, y, th) => {
  y = clamp(y, 0, n - 1.001);
  const x = ((((th / PI2) * ENA) % ENA) + ENA) % ENA, i = Math.floor(x), j = Math.floor(y), u = x - i, w = y - j, I = (i + 1) % ENA;
  return lerp(lerp(a[j * ENA + i], a[j * ENA + I], u), lerp(a[(j + 1) * ENA + i], a[(j + 1) * ENA + I], u), w);
};
const _sr = V3(), _sn = V3(), _st = V3(), _su = V3(), _si = V3(), _sq = new T3.Quaternion();
const emBone = (r, y) => { const U = r.U, h = r.h, a = 1 - sst(clamp((y - h[1].y + 0.04 * U) / (0.09 * U), 0, 1)), c = sst(clamp((y - h[2].y + 0.06 * U) / (0.12 * U), 0, 1)), n = sst(clamp((y - h[3].y + 0.05 * U) / (0.1 * U), 0, 1)); return [a, Math.max(0, 1 - a - c), c * (1 - n), n]; };
// height y (for a body one unit tall), angle th from the front to her left, in degrees. P: the spot, N: straight out of it
function emSkin(r, y, th, P_, N_) {
  const M = emap(r), t = th * D2R, q = (y - EY0) / EDY, R_ = egrid(M.T, ENY, q, t), dt_ = (egrid(M.T, ENY, q, t + 0.3) - egrid(M.T, ENY, q, t - 0.3)) / 0.6 / R_, dy = (egrid(M.T, ENY, q + 2, t) - egrid(M.T, ENY, q - 2, t)) / (4 * EDY * r.U), s = eS(t), c = eC(t);
  _sr.set(s * R_, y * r.U, M.zc + c * R_);
  _sn.set(s - c * dt_, -dy * 0.7, c + s * dt_).normalize();
  const W_ = emBone(r, y * r.U);
  P_.set(0, 0, 0); N_.set(0, 0, 0);
  W_.forEach((w, b) => { if (w > 0) { P_.addScaledVector(_st.copy(_sr).sub(r.h[b]).applyQuaternion(r.c[b]).add(r.p[b]), w); N_.addScaledVector(_st.copy(_sn).applyQuaternion(r.c[b]), w); } });
  N_.normalize();
}
// t down the thigh from hip to knee
function emThigh(r, f, t, th, P_, N_) {
  const b = f ? B.ulR : B.ulL, R_ = egrid(emap(r).L[f], ETN, t * ETN - 0.5, th * D2R);
  _sn.set(eS(th * D2R), 0, eC(th * D2R));
  P_.subVectors(r.h[b + 1], r.h[b]).multiplyScalar(t).addScaledVector(_sn, R_).applyQuaternion(r.c[b]).add(r.p[b]);
  N_.copy(_sn).applyQuaternion(r.c[b]);
}
// a spot on her face, metres from the head bone. The lips are 31 mm under it, the eyes 38 mm over it
function emFace(r, x, y, P_, N_) {
  const F_ = emap(r).F, i = clamp(Math.round(x / EFG) + 20, 1, 39), j = clamp(Math.round(y / EFG) + 20, 1, 39), z = Math.max(F_[j * 41 + i], F_[j * 41 + i - 1], F_[j * 41 + i + 1], F_[j * 41 + 41 + i], F_[j * 41 - 41 + i]);
  P_.set(x, y, z < -1 ? 0.12 : z).applyQuaternion(r.c[B.head]).add(r.p[B.head]);
  N_.set(0, 0, 1).applyQuaternion(r.c[B.head]);
}
const hsc = (r, s) => (r.hn ? r.hn[s].m.scale.x : 1.2 * r.U);
// lay the palm on a spot. d: where the fingers point as [towards her middle, up, off the body], gap in metres. H gets the wrist, the fingers and the back of the hand
function onSkin(r, s, H, gap, d, at = 0.055) {
  const k = hsc(r, s), m = s ? 1 : -1;
  _su.set(0, 1, 0).applyQuaternion(r.c[B.chest]);
  _su.addScaledVector(H.n, -_su.dot(H.n)).normalize();
  _si.crossVectors(_su, H.n).multiplyScalar(m);
  H.y.copy(_si).multiplyScalar(d[0]).addScaledVector(_su, d[1]).addScaledVector(H.n, d[2] || 0).normalize();
  H.v.addScaledVector(H.n, gap + 0.0165 * k).addScaledVector(H.y, -at * k);
}
const HPL = [0.8, 0.15, -1], HPR = [-0.8, 0.15, -1];
// the hand that rests on her hip: palm on the bone, elbow back
const hipOn = (r, s, H) => { H.p = s ? HPR : HPL; emSkin(r, 0.93, s ? -76 : 76, H.v, H.n); onSkin(r, s, H, 0.008, [0.72, -0.62]); };
// whatever a key asks for, the hand stays outside of her
function emClear(r, s, v, y) {
  const M = emap(r), k = hsc(r, s), U = r.U;
  for (let z = 0; z < 2; z++) for (const a of [0.0, 0.055, 0.12]) {
    _st.copy(v).addScaledVector(y, a * k);
    let b = B.chest;
    const loc = () => _sr.copy(_st).sub(r.p[b]).applyQuaternion(_sq.copy(r.c[b]).conjugate()).add(r.h[b]);
    loc();
    if (_sr.y < r.h[2].y - 0.03 * U) { b = B.spine; loc(); if (_sr.y < r.h[1].y) { b = B.root; loc(); } }
    if (_sr.y > EY0 * U && _sr.y < 1.36 * U) {
      const x = _sr.x, h = _sr.z - M.zc, q = Math.hypot(x, h) || 1e-3, need = egrid(M.T, ENY, (_sr.y / U - EY0) / EDY, Math.atan2(x, h)) + 0.02 * k;
      if (q < need) v.addScaledVector(_sn.set(x / q, 0, h / q).applyQuaternion(r.c[b]), Math.min(0.12, need - q));
    }
    for (let f = 0; f < 2; f++) {
      const u = f ? B.ulR : B.ulL, D = _su.subVectors(r.h[u + 1], r.h[u]);
      _sr.copy(v).addScaledVector(y, a * k).sub(r.p[u]).applyQuaternion(_sq.copy(r.c[u]).conjugate());
      const t = _sr.dot(D) / D.lengthSq();
      if (t < 0.08 || t > 1) continue;
      _sr.addScaledVector(D, -t);
      const q = Math.hypot(_sr.x, _sr.z) || 1e-3, need = egrid(M.L[f], ETN, t * ETN - 0.5, Math.atan2(_sr.x, _sr.z)) + 0.02 * k;
      if (q < need) v.addScaledVector(_sr.normalize().applyQuaternion(r.c[u]), Math.min(0.12, need - q));
    }
  }
}
const hips = (r, x, y, z = 0) => r.off.set(x * r.U, y * r.U, z * r.U);
// channels: name, how many numbers, how many beats late
const ECH = [["h", 3, 0], ["r", 3, 0.02], ["s", 3, 0.07], ["n", 3, 0.13], ["L", 3, 0.09], ["R", 3, 0.09], ["a", 5, 0], ["b", 5, 0], ["Ly", 3, 0.15], ["Ln", 3, 0.15], ["Ry", 3, 0.15], ["Rn", 3, 0.15], ["Lw", 1, 0.1], ["Rw", 1, 0.1]];
const EB0 = { h: [0, -0.03, 0], r: [0, 0, 0], s: [0, 0, 0], n: [0, 0, 0], L: [0.25, -0.27, 0.1], R: [-0.25, -0.27, 0.1], a: [0.11, 0, 0.03, 10, 0], b: [-0.11, 0, -0.03, -14, 0], Ly: [0, -1, 0.2], Ln: [1, 0, 0], Ry: [0, -1, 0.2], Rn: [-1, 0, 0], Lw: [0], Rw: [0] };
// keys -> curves that never overshoot, so a held pose really holds
function ebake(len, base, keys, once) {
  const cur = { ...EB0, ...base };
  if (base.Ly) cur.Lw = [1];
  if (base.Ry) cur.Rw = [1];
  const K = keys.map(([t, k]) => { for (const c in k) cur[c] = k[c]; if (k.Ly) cur.Lw = [1]; if (k.Ry) cur.Rw = [1]; if (k.Ly === 0) (cur.Lw = [0]), (cur.Ly = EB0.Ly); if (k.Ry === 0) (cur.Rw = [0]), (cur.Ry = EB0.Ry); return [t, { ...cur }]; });
  const n = K.length, out = { len, once, C: [], F: [K.map((q) => [q[0], q[1].fL || "relax"]), K.map((q) => [q[0], q[1].fR || "relax"])] };
  for (const [c, w, lag] of ECH) for (let j = 0; j < w; j++) {
    const v = K.map((q) => q[1][c][j] || 0), t = K.map((q) => q[0]), D = [], M = [];
    if (v.every((x) => x === v[0])) { out.C.push({ v0: v[0] }); continue; }
    for (let i = 0; i < n; i++) D.push((v[(i + 1) % n] - v[i]) / ((i + 1 < n ? t[i + 1] : t[0] + len) - t[i] || 1e-6));
    for (let i = 0; i < n; i++) { const a = D[(i + n - 1) % n], b = D[i]; M.push(a * b <= 0 || (once && (!i || i === n - 1)) ? 0 : (2 * a * b) / (a + b)); }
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
    let x = T_.once ? clamp(b - c.lag, c.t[0], len - 1e-4) : (((b - c.lag) % len) + len) % len;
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
  const T_ = e.T || (e.T = ebake(e.len, e.base || {}, e.K(), e.once)), c = ecurve(T_, b), live = 0.6 * eS(b * 1.1), U = r.U;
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
    const G_ = { f: efing(T_.F[s], T_.len, T_.once ? Math.min(b, T_.len - 0.01) : b - 0.12) }, H_ = ((_hk.p = null), _hk), hw = e.hd ? e.hd(r, s, b, H_, G_) || 0 : 0;
    if (w > 0.02 || hw > 0) {
      // asked for, over what the forearm would do by itself
      _ew.copy(r.rd[q]).applyQuaternion(r.c[q]).normalize();
      G_.y = V3(c[y], c[y + 1], c[y + 2]).normalize().multiplyScalar(w).addScaledVector(_ew, 1 - w);
      G_.n = V3(c[y + 3], c[y + 4], c[y + 5]).normalize();
      _ew.set(s ? -0.5 : 0.5, 0.83, 0.33).applyQuaternion(r.c[q]);
      G_.n.multiplyScalar(w).addScaledVector(_ew, 1 - w);
      G_.y.applyQuaternion(_eq.identity().slerp(r.c[B.chest], 0.5));
      if (hw > 0) (_ev.lerp(H_.v, hw), G_.y.normalize().lerp(H_.y, hw), G_.n.normalize().lerp(H_.n, hw));
    }
    if (hw < 0.6) emClear(r, s, _ev, G_.y ? _ew.copy(G_.y).normalize() : _ew.copy(r.rd[q]).applyQuaternion(r.c[q]).normalize());
    const pp = hw > 0 && H_.p ? H_.p.map((x, i) => lerp(pl[i], x, hw)) : pl;
    armTo(r, s, _ev, 1, pp[0], pp[1], pp[2], 1);
    return G_;
  });
}
const _hk = { v: V3(), y: V3(), n: V3() };
const EMO = [
  // ---- on the move
  { id: "ninja", n: "Shadow run", g: 0, sp: 14.5, bpm: 0, auto: 1, f(r, b, m) {
    if (!m.sp) { hips(r, 0, -0.2); r.rot(B.root, 1, 0, 0, 24); r.rot(B.head, 1, 0, 0, -22); step_(r, 0, 0.14, 0, 0.32, 10); step_(r, 1, -0.16, 0, -0.34, -25, 24); }
    else { POSE.gait(r, m.ph, m.sp, m.mx, m.mz, { sc: m.S, arms: 0, lean: 30, look: 0 }); r.rot(B.head, 1, 0, 0, -26); }
    const w = 0.05 * eS(m.t * 21), q = m.sp ? 0.07 * eS(m.ph) : 0.03 * eS(m.t * 3);
    r.limb(B.uaL, B.laL, [0.42, 0.26 + w + q, -1], [0.2, 0.22 + w, -1]); r.limb(B.uaR, B.laR, [-0.42, 0.26 - w - q, -1], [-0.2, 0.22 - w, -1]);
    r.fg = [{ f: "flat" }, { f: "flat" }];
  } },
  { id: "strut", n: "Runway", g: 0, sp: 2.1, stp: 0.74, bpm: 112, len: 2, legs: 0, pL: [0.8, 0.1, -1], pR: [-0.5, -0.3, -0.8], K: () => [
    [0, { h: [0.045, -0.045, 0], r: [-2, 12, 7], s: [-6, -20, -11], n: [-5, 9, 5], L: [0.27, -0.2, 0.04], fL: "soft", R: [-0.3, -0.27, -0.15], fR: "soft" }],
    [0.5, { h: [0.0, -0.015, 0], r: [-2, 0, 0], s: [-7, 0, 0], n: [-6, 0, 0], R: [-0.33, -0.31, 0.03] }],
    [1, { h: [-0.045, -0.045, 0], r: [-2, -12, -7], s: [-6, 20, 11], n: [-5, -9, -5], R: [-0.27, -0.26, 0.2], fR: "relax" }],
    [1.5, { h: [0.0, -0.015, 0], r: [-2, 0, 0], s: [-7, 0, 0], n: [-6, 0, 0], R: [-0.33, -0.31, 0.05] }],
  ], hd(r, s, b, H) { if (s) return 0; hipOn(r, 0, H); return 1; }, f(r, b, m) {
    b = m.ph / Math.PI;
    ekey(r, this, b, 0, 0);
    // heel first, the foot stays where it lands while she passes over it, then it swings round the other leg
    const leg = (o) => { const v = (((b / 2 + o) % 1) + 1) % 1; if (v < 0.5) return [lerp(0.35, -0.35, v * 2), 0, 0, v < 0.09 ? -14 * (1 - v / 0.09) : v > 0.34 ? 34 * sst((v - 0.34) / 0.16) : 0]; const u = v * 2 - 1; return [lerp(-0.35, 0.35, sst(u) * 0.6 + u * 0.4), 0.075 * eS(u * Math.PI), eS(u * Math.PI), lerp(34, -14, sst(clamp(u * 1.3, 0, 1)))]; }, A_ = leg(0), C = leg(0.5);
    step_(r, 0, 0.066 + 0.06 * A_[2], A_[1], A_[0], 7, A_[3]); step_(r, 1, -0.066 - 0.06 * C[2], C[1], C[0], -7, C[3]);
  } },
  { id: "glide", n: "Moonwalk", g: 0, sp: 2.0, stp: 0.72, back: 1, bpm: 116, len: 4, legs: 0, pL: [0.6, 0, -1], pR: [-0.6, 0, -1], K: () => [
    [0, { h: [0.015, -0.075, 0], r: [2, 6, 1], s: [2, -9, -3], n: [9, 4, 0], L: [0.26, -0.3, 0.1], fL: "soft", R: [-0.27, -0.3, -0.06], fR: "soft" }],
    [1, { h: [-0.015, -0.075, 0], r: [2, -6, -1], s: [2, 9, 3], n: [14, -4, 0], L: [0.27, -0.3, -0.06], R: [-0.26, -0.3, 0.1] }],
    [2, { h: [0.015, -0.075, 0], r: [2, 6, 1], s: [2, -9, -3], n: [9, 8, 4], L: [0.26, -0.3, 0.1], R: [-0.27, -0.3, -0.06] }],
    [3, { h: [-0.015, -0.075, 0], r: [2, -6, -1], s: [2, 9, 3], n: [15, -8, -4], L: [0.27, -0.3, -0.06], R: [-0.26, -0.3, 0.1] }],
  ], f(r, b, m) {
    b = m.ph / Math.PI;
    ekey(r, this, b, 0, 0);
    // one foot flat and sliding away under her, the other up on its toes and not moving on the floor. Then the heel drops and they trade
    const leg = (o) => { const v = (((b / 2 + o) % 1) + 1) % 1; return v < 0.5 ? [lerp(0.3, -0.3, v * 2), v > 0.42 ? sst((v - 0.42) / 0.08) * 0.5 : 0] : [lerp(-0.3, 0.3, v * 2 - 1), v < 0.56 ? 0.5 + 0.5 * sst((v - 0.5) / 0.06) : v > 0.88 ? 1 - sst((v - 0.88) / 0.12) : 1]; }, A_ = leg(0), C = leg(0.5);
    step_(r, 0, 0.1, 0, A_[0], 5, 42 * A_[1]); step_(r, 1, -0.1, 0, C[0], -5, 42 * C[1]);
  } },
  { id: "griddy", n: "Griddy", g: 0, sp: 4.6, bpm: 146, beat: "funk", len: 12, K: () => {
    // a skip on every beat: one heel digs in front while the other foot hops, and she folds down into it
    const K = [], see = { Ly: [0.12, 1, 0.02], Ry: [-0.12, 1, 0.02], Ln: [0.3, 0.05, -0.95], Rn: [-0.3, 0.05, -0.95], fL: "ring", fR: "ring", L: [0.095, 0.3, 0.24], R: [-0.095, 0.3, 0.24] };
    for (let i = 0; i < 12; i++) {
      const o = i % 2, s_ = o ? -1 : 1, g = i > 7, look = i < 10 ? 1 : -1;
      const dig = [0.12 * s_, 0.015, 0.36, 20 * s_, -32], sup = [-0.11 * s_, 0, -0.04, -14 * s_, 0], a = g ? see : { fL: "soft", fR: "soft" };
      const lift = (y) => (o ? { a: [0.1, y, 0.04, 8, 26], b: [-0.12, 0.09, 0.16, -14, -8] } : { b: [-0.1, y, 0.04, -8, 26], a: [0.12, 0.09, 0.16, 14, -8] });
      K.push([i, { h: [-0.05 * s_, g ? -0.17 : -0.2, -0.05], r: [g ? 10 : 15, 8 * s_, -5 * s_], s: [g ? 8 : 19, -11 * s_, 9 * s_], n: g ? [-10, 24 * look, 7 * s_] : [-20, 5 * s_, -8 * s_], a: o ? sup : dig, b: o ? dig : sup, ...a }]);
      K.push([i + 0.5, { h: [0, -0.05, 0], r: [g ? 5 : 7, 0, 0], s: [g ? 3 : 7, 0, 0], n: [g ? -4 : -9, g ? 24 * look : 0, 0], ...lift(0.045) }]);
    }
    return K;
  }, hd(r, s, b, H) {
    // both arms are one long pendulum. The shoulder leads, the elbow comes after it, the hand last
    const x = ((b % 12) + 12) % 12, w = x < 7 ? 1 : x < 8 ? 1 - sst(x - 7) : x < 11 ? 0 : sst(x - 11);
    if (w <= 0) return 0;
    const p = Math.PI * b - 0.25 - (s ? 0 : 0.3), m = s ? -1 : 1, sw = eC(p) + 0.12 * eC(2 * p - 0.6), u = (4 + 47 * sw) * D2R, l = u + (40 + 27 * eC(p - 0.75)) * D2R, h = l + 26 * eC(p - 1.35) * D2R, d = (a, o, q) => q.set(m * o, -eC(a), eS(a)).normalize().applyQuaternion(r.c[B.chest]), f = s ? B.uaR : B.uaL;
    H.v.copy(r.p[f]).addScaledVector(d(u, 0.3, H.y), r.len[f]).addScaledVector(d(l, 0.1, H.y), r.len[f + 1]);
    d(h, 0.02, H.y);
    H.n.set(m * 0.85, 0.1, 0.35).applyQuaternion(r.c[B.chest]);
    return w;
  }, pL: [0.7, -0.4, -0.9], pR: [-0.7, -0.4, -0.9] },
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
    [3.6, { h: [0, -0.17, -0.14], r: [34, 0, 0], s: [32, -4, 4], n: [10, 0, 5], R: [-0.17, -0.3, 0.3], Ry: [0.15, -0.8, 0.5], Rn: [-0.2, 0.5, 0.85], fR: "flat" }],
    [4.1, { h: [0, -0.14, -0.12] }], [4.5, { h: [0, -0.18, -0.15], n: [16, 8, -4] }], [5, { h: [0, -0.15, -0.12] }], [5.4, { h: [0, -0.18, -0.15], n: [8, -10, 6] }],
    [6.8, { h: [0.03, -0.03, 0], r: [-2, -6, 3], s: [-6, -4, -3], n: [2, 8, -9], R: [-0.05, 0.43, 0.2], Ry: [0.45, 0.85, 0], Rn: [-0.35, 0, 0.9], fR: "point", L: [0.06, -0.1, 0.2] }],
    [7.5, { R: [-0.12, 0.41, 0.19], n: [4, 10, -10] }], [8.1, { n: [0, -12, 4], R: [-0.24, 0.2, 0.3], fR: "soft" }], [8.7, { n: [2, 12, -4] }], [9.2, { n: [-4, -8, 5], R: [-0.2, 0.12, 0.38] }],
  ], hd(r, s, b, H) {
    const x = ((b % 10) + 10) % 10;
    // the other arm holds her stomach
    if (!s) { emSkin(r, 1.02, 14, H.v, H.n); onSkin(r, 0, H, 0.006, [0.98, 0.12]); return 1; }
    // three slaps: down on the thigh, right above the knee, and it stays on top of it
    const w = sst(clamp((x - 2.9) / 0.6, 0, 1)) * (1 - sst(clamp((x - 5.6) / 0.7, 0, 1)));
    if (w <= 0) return 0;
    let up = 1;
    for (const t of [3.6, 4.5, 5.4]) up = Math.min(up, x < t ? clamp((t - x) / 0.42, 0, 1) : clamp((x - t - 0.14) / 0.4, 0, 1));
    emThigh(r, 1, 0.8, 4, H.v, H.n);
    onSkin(r, 1, H, 0.004 + 0.17 * sst(up), [0.35, -0.85, 0.25 * up]);
    return w;
  } },
  { id: "clap", n: "Slow clap", g: 1, bpm: 78, len: 4, pL: [0.6, -0.8, -0.5], pR: [-0.8, -0.5, -0.4], K: () => {
    // the left hand waits in the air, palm up. Only the right one moves, and it moves from the wrist
    const hit = { R: [-0.052, -0.012, 0.3], Ry: [0.72, -0.1, 0.62], Rn: [0.05, 1, 0.1] }, op = { R: [-0.075, 0.045, 0.285], Ry: [0.68, 0.42, 0.6], Rn: [-0.35, 0.85, -0.35] }, W_ = { L: [0.06, -0.075, 0.29], Ly: [-0.7, 0.02, 0.66], Ln: [0, -1, 0.05], fL: "flat", fR: "flat" };
    return [[0, { ...W_, ...hit, h: [0.05, -0.03, 0], r: [0, 6, 5], s: [2, -6, -7], n: [6, 4, 10], a: [0.12, 0, 0.02, 8, 0], b: [-0.15, 0, 0.05, -30, 0] }], [0.12, hit], [0.5, { ...op, n: [1, 6, 12] }], [0.8, op], [1, { ...hit, n: [7, 2, 10] }], [1.12, hit], [1.5, { ...op, n: [1, -4, 6], h: [0.055, -0.035, 0] }], [1.8, op], [2, { ...hit, n: [7, -6, 6] }], [2.12, hit], [2.55, { ...op, n: [-3, 10, 13], s: [-3, -8, -8] }], [2.9, { n: [-2, -10, 12] }], [3.25, { n: [-3, 10, 13] }], [3.8, { ...op, n: [0, 4, 11], s: [0, -6, -7] }]];
  } },
  { id: "violin", n: "Tiny violin", g: 1, bpm: 92, len: 8, tune: 1, viol: 1, pL: [0.5, -0.9, 0], pR: [-1, 0.05, -0.2], K: () => {
    // it sits under her chin on the left shoulder. The left hand is out at the neck of it, the right one draws the bow across
    const K = [];
    for (let i = 0; i < 8; i++) {
      const o = i % 2, w = eS(i * 0.785);
      K.push([i, { h: [0.05 * w, -0.05, 0], r: [1, 8 * w, 5 * w], s: [4 + 3 * o, -8 * w, -8 * w], n: [12, 24, 12 + 4 * w], L: [0.225, 0.2, 0.33], Ly: [-0.55, 0.65, -0.1], Ln: [0.5, 0.1, 0.8], fL: "pinch", R: o ? [-0.17, 0.2, 0.32] : [0.035, 0.285, 0.33], Ry: [0.8, 0.12, 0.45], Rn: [-0.1, 0.95, 0.1], fR: "pinch", a: [0.1, 0, 0.05, 14, 0], b: [-0.12, 0, -0.03, -20, 10 * o] }]);
    }
    return K;
  } },
  { id: "tomato", n: "Boo", g: 1, bpm: 104, len: 3.4, once: 1, aim: 1, pR: [-0.9, 0.1, -0.5], toss: 1.62, K: () => [
    [0, { h: [0, -0.04, 0], r: [0, 0, 0], s: [3, 0, 0], n: [6, 0, 0], L: [0.22, -0.2, 0.2], R: [-0.17, 0, 0.32], Ry: [0.1, 0.25, 1], Rn: [0, -1, 0.1], fL: "soft", fR: "cup", a: [0.12, 0, 0.1, 6, 0], b: [-0.14, 0, -0.08, -36, 0] }],
    [0.3, { R: [-0.17, 0.1, 0.33], n: [-4, 0, 0] }], [0.55, { R: [-0.17, -0.02, 0.31], n: [6, 0, 0] }],
    [1.3, { h: [-0.07, -0.08, -0.1], r: [-6, -34, -4], s: [-12, -30, -6], n: [-2, 50, 0], R: [-0.36, 0.34, -0.1], Ry: [-0.1, 1, -0.25], Rn: [-0.1, -0.2, -1], L: [0.2, 0.2, 0.38], fL: "open", a: [0.13, 0.16, 0.16, 4, -8] }],
    [1.66, { h: [0.06, -0.09, 0.13], r: [12, 26, 4], s: [16, 26, 6], n: [-8, -34, 0], R: [-0.1, 0.32, 0.42], Ry: [0, 0.1, 1], Rn: [0, 1, 0.2], fR: "open", L: [0.27, -0.2, -0.06], a: [0.12, 0, 0.34, 4, 0], b: [-0.14, 0, -0.14, -36, 30] }],
    [2, { h: [0.07, -0.12, 0.15], r: [18, 36, 6], s: [24, 30, 8], n: [-20, -44, 0], R: [0.12, -0.12, 0.36], Ry: [0.4, -0.5, 0.7], fR: "soft" }],
    [2.7, { h: [0.02, -0.03, 0.04], r: [0, 4, 0], s: [-4, 6, 3], n: [-6, -4, 8], R: [-0.26, -0.1, 0.18], Ry: 0, L: [0.27, -0.24, 0.05], a: [0.12, 0, 0.1, 6, 0], b: [-0.14, 0, -0.08, -36, 0] }],
    [3.4, { h: [0, -0.03, 0], n: [0, 0, 0], s: [2, 0, 0], r: [0, 0, 0], R: [-0.27, -0.27, 0.1] }],
  ] },
  { id: "boy", n: "Boy", g: 1, bpm: 84, len: 8, pL: [0.5, -0.9, -0.2], pR: [-0.5, -0.9, -0.2], K: () => {
    // both arms out at you, palms up: boy, if you don't
    const K = [], H_ = (x, y, z) => ({ L: [0.17 + x, 0.09 + y, 0.45 + z], R: [-0.17 - x, 0.09 + y, 0.45 + z] });
    for (let i = 0; i < 4; i++) {
      const q = i % 2 ? -1 : 1, t = i * 2;
      K.push([t, { h: [0.02 * q, -0.13, 0.05], r: [15, 4 * q, 2 * q], s: [15, -4 * q, -2 * q], n: [-20, 6 * q, 8 * q], ...H_(0, 0, 0), Ly: [0.05, 0.12, 1], Ry: [-0.05, 0.12, 1], Ln: [0.12, -1, 0.05], Rn: [-0.12, -1, 0.05], fL: "open", fR: "open", a: [0.13, 0, 0.16, 10, 0], b: [-0.14, 0, -0.16, -26, 12] }]);
      K.push([t + 0.35, { h: [0.02 * q, -0.17, 0.08], n: [-15, 6 * q, 9 * q], ...H_(0.01, -0.05, 0.01), Ly: [0.05, -0.02, 1], Ry: [-0.05, -0.02, 1] }]);
      K.push([t + 0.8, { h: [0.02 * q, -0.135, 0.055], n: [-21, 4 * q, 10 * q], ...H_(0.015, 0.012, 0) }]);
      K.push([t + 1.5, { h: [0.0, -0.14, 0.06], n: [-18, -2 * q, 2 * q], ...H_(0.005, -0.005, 0.005) }]);
    }
    return K;
  } },
  { id: "tpose", n: "Assert dominance", g: 1, aura: 1, bpm: 60, len: 8, base: { L: [0.62, 0.21, 0.02], R: [-0.62, 0.21, 0.02], Ly: [1, 0, 0], Ry: [-1, 0, 0], Ln: [0, 1, 0], Rn: [0, 1, 0], fL: "flat", fR: "flat", a: [0.105, 0, 0, 8, 0], b: [-0.105, 0, 0, -8, 0], h: [0, 0.0, 0] }, pL: [0, 0, -1], pR: [0, 0, -1], K: () => [
    [0, { n: [0, 0, 0], h: [0, 0, 0] }], [2, { n: [-9, 0, 0], h: [0, 0.3, 0], a: [0.1, 0.3, 0, 6, 34], b: [-0.1, 0.3, 0, -6, 34] }], [4, { n: [9, 0, 0], h: [0, 0.36, 0], a: [0.1, 0.36, 0, 6, 40], b: [-0.1, 0.36, 0, -6, 40] }], [6, { n: [6, 0, 0], h: [0, 0.3, 0], a: [0.1, 0.3, 0, 6, 34], b: [-0.1, 0.3, 0, -6, 34] }],
  ] },
  { id: "cry", n: "Cry about it", g: 1, bpm: 112, len: 9, pL: [0.8, -0.8, 0], pR: [-0.8, -0.8, 0], sk: (b) => { const x = ((b % 9) + 9) % 9; return x < 6 ? 5 * Math.max(0, eS(b * PI2 * 1.5)) : 0; }, K: () => {
    // boo hoo: head down on one side, lip out, fists turning in her eyes, only the shoulders go. Then she drops the act
    const K = [], F_ = { a: [0.1, 0, 0.03, -9, 0], b: [-0.1, 0, 0.0, 9, 0] };
    for (let i = 0; i < 3; i++) { const q = i % 2 ? -1 : 1; K.push([i * 2, { h: [0.01 * q, -0.07, -0.02], r: [3, 0, 1.5 * q], s: [17, 0, -2 * q], n: [15, 5 * q, 13 * q], L: [0.085, 0.36, 0.24], R: [-0.085, 0.36, 0.24], fL: "fist", fR: "fist", ...F_ }], [i * 2 + 1.5, { h: [0.01 * q, -0.08, -0.02] }]); }
    K.push([6.1, { n: [14, 5, 13] }]);
    K.push([6.8, { h: [0.04, -0.03, 0.02], r: [0, 3, 4], s: [-2, -5, -6], n: [-6, 0, 12], L: [0.27, -0.13, 0.24], R: [-0.27, -0.13, 0.24], Ly: [0.45, 0.12, 0.85], Ry: [-0.45, 0.12, 0.85], Ln: [0.3, -0.95, 0.1], Rn: [-0.3, -0.95, 0.1], fL: "relax", fR: "relax", a: [0.11, 0, 0.03, 8, 0], b: [-0.12, 0, 0, -18, 0] }], [7.3, { L: [0.285, -0.1, 0.25], R: [-0.285, -0.1, 0.25] }], [8.2, { n: [-4, 5, 15], h: [0.045, -0.035, 0.02], L: [0.28, -0.12, 0.25], R: [-0.28, -0.12, 0.25] }]);
    return K;
  }, hd(r, s, b, H) {
    const x = ((b % 9) + 9) % 9, w = x < 6.05 ? 1 : x < 6.5 ? 1 - sst((x - 6.05) / 0.45) : x > 8.45 ? sst((x - 8.45) / 0.55) : 0, m = s ? -1 : 1, k = hsc(r, s);
    if (w <= 0) return 0;
    const t = b * PI2 * 0.75 + (s ? 0.9 : 0), a = 20 * eS(t) * D2R;
    emFace(r, m * (0.045 + 0.005 * eC(t)), 0.036 + 0.005 * eS(t), H.v, H.n);
    H.y.set(-m * (0.42 + eS(a) * 0.9 * m), 0.88, 0.12).applyQuaternion(r.c[B.head]).normalize();
    H.n.set(m * 0.3, 0.1, 0.95).applyQuaternion(r.c[B.head]).normalize();
    // the front of the curled fingers rests on the eye
    H.v.addScaledVector(H.y, -0.078 * k).addScaledVector(H.n, 0.047 * k + 0.004);
    return w;
  } },
  { id: "bye", n: "Kiss and bye", g: 1, bpm: 92, len: 6.6, once: 1, pR: [-0.8, -0.65, -0.1], pL: [0.8, 0.1, -1], base: { fL: "soft" }, K: () => [
    [0, { h: [0.03, -0.03, 0], r: [0, 4, 4], s: [0, -5, -5], n: [2, 0, 5], R: [-0.24, -0.08, 0.24], fR: "soft", a: [0.12, 0, 0, 8, 0], b: [-0.13, 0, 0.09, -26, 0] }],
    // two fingers on her lips, looking at you
    [1.1, { h: [0.06, -0.035, 0], r: [0, 8, 7], s: [4, -8, -9], n: [9, -3, -5], R: [-0.1, 0.22, 0.26], Ry: [0.5, 0.85, 0], Rn: [-0.2, 0, 1], fR: "flat" }],
    [2, { n: [8, -2, -7], h: [0.062, -0.04, 0] }], [2.35, { n: [13, -1, -6], s: [6, -7, -8] }],
    // and she blows it across
    [3.0, { h: [0.0, -0.03, 0.05], r: [3, 0, 0], s: [7, 4, 2], n: [-8, -2, 6], R: [-0.1, 0.25, 0.35], Ry: [0.1, 0.12, 1], Rn: [0.05, -1, 0.15], fR: "flat" }],
    [3.7, { h: [-0.055, -0.035, 0.05], r: [2, -7, -7], s: [3, 9, 9], n: [-10, 0, 11], R: [-0.13, 0.22, 0.44], Ry: [0, 0.02, 1], fR: "open" }], [4.3, { n: [-9, 2, 12], R: [-0.14, 0.2, 0.45] }],
    [5.2, { h: [-0.06, -0.035, 0], r: [0, -8, -7], s: [0, 8, 8], n: [-3, 3, 7], R: [-0.3, -0.12, 0.1], fR: "soft" }],
    [6.6, { h: [-0.05, -0.03, 0], n: [0, 2, 5] }],
  ], hd(r, s, b, H) {
    const hip = s ? sst(clamp((b - 4.45) / 0.9, 0, 1)) : sst(clamp(b / 0.7, 0, 1));
    if (hip > 0) { hipOn(r, s, H); return hip; }
    const w = s ? sst(clamp((b - 0.35) / 0.75, 0, 1)) * (1 - sst(clamp((b - 2.4) / 0.5, 0, 1))) : 0;
    if (w <= 0) return 0;
    const k = hsc(r, 1);
    emFace(r, -0.004, -0.031, H.v, H.n);
    H.y.set(0.5, 0.86, -0.12).applyQuaternion(r.c[B.head]).normalize();
    H.n.set(-0.25, 0.25, 0.95).applyQuaternion(r.c[B.head]).normalize();
    H.v.addScaledVector(H.y, -0.158 * k).addScaledVector(H.n, 0.013 * k + 0.003);
    return w;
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
  { id: "wind", n: "Body roll", g: 2, bpm: 98, beat: "slow", len: 8, pL: [1, -0.1, -0.35], pR: [-1, -0.1, -0.35], K: () => ehalf(4, [
    [0, { h: [0.06, -0.08, -0.05], r: [13, 7, 7], s: [-16, -6, -9], n: [-12, 6, 8], L: [0.2, 0.25, 0.2], fL: "soft", R: [-0.2, 0.1, 0.2], fR: "soft", a: [0.2, 0, 0.03, 20, 0], b: [-0.19, 0, 0.0, -22, 12] }],
    [1, { h: [0.075, -0.12, 0.02], r: [2, 9, 9], s: [5, -8, -12], n: [4, 4, 9] }],
    [2, { h: [0.05, -0.12, 0.06], r: [-11, 5, 6], s: [17, -4, -8], n: [12, 0, 5] }],
    [3, { h: [0.0, -0.06, 0.02], r: [-3, 0, 0], s: [3, 0, 0], n: [-6, -4, 0] }],
  ]), hd(r, s, b, H) {
    // each hand goes down her neck, chest, waist and hip in turn, always just off the skin, and floats back up at arm's length
    const x = ((((b + (s ? 0 : 4)) % 8) + 8) % 8) / 8, dn = x < 0.6, u = dn ? sst(x / 0.6) * 0.65 + (x / 0.6) * 0.35 : sst((x - 0.6) / 0.4), q = dn ? u : 1 - u, n = WPATH.length - 1, i = Math.min(n - 1, Math.floor(q * n)), f = q * n - i, a = WPATH[i], c = WPATH[i + 1], v = (j) => { const p0 = WPATH[Math.max(0, i - 1)][j], p3 = WPATH[Math.min(n, i + 2)][j]; return a[j] + 0.5 * f * (c[j] - p0 + f * (2 * p0 - 5 * a[j] + 4 * c[j] - p3 + f * (3 * (a[j] - c[j]) + p3 - p0))); };
    emSkin(r, v(0), (s ? -1 : 1) * (v(1) + (dn ? 0 : 26 * eS(u * Math.PI))), H.v, H.n);
    onSkin(r, s, H, 0.024 + (dn ? 0 : 0.17 * eS(u * Math.PI)), [v(2), v(3), 0.04]);
    return 1;
  } },
];
// down her body: height, angle from the front, fingers inward, fingers up
const WPATH = [[1.33, 44, 0.45, 0.9], [1.25, 40, 0.75, 0.66], [1.16, 44, 0.95, 0.3], [1.05, 50, 0.95, -0.1], [0.96, 60, 0.8, -0.55], [0.87, 68, 0.45, -0.9]];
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
  const e = EMO[i] || EMO[0], b = e.once ? Math.min(EMOB(e, m.t), e.len) : EMOB(e, m.t);
  r.tag = "emo" + i;
  r.tagA = "";
  r.ff = 1;
  r.fa = 1;
  r.abs = 1;
  e.f ? e.f(r, b, m) : ekey(r, e, b, m);
  // a one time emote melts back into how she stands
  if (e.once) r.blend(sst(clamp((b - e.len + 0.7) / 0.7, 0, 1)) * 0.75, (q) => POSE.stand(q, m.t));
  if (!r.gait) r.pl = 0;
  if (e.aura) auraOn(r);
  emoProp(r, e, b);
}
// how fast the feet go: a walk keeps its feet where they land, on the spot it follows the beat
const emoW = (e, sp, US) => (e.id === "ninja" ? (sp > 0.5 ? gaitW(sp, US) : 0) : e.stp ? (sp > 0.5 ? (sp / (e.stp * US)) * Math.PI : ((e.bpm || 100) / 60) * Math.PI) : 0);
// what she holds: the tomato, the tiny violin
let TOMG = null;
const tomato = () => {
  TOMG = TOMG || [new T3.SphereGeometry(0.045, 8, 6), new T3.ConeGeometry(0.026, 0.02, 5)];
  const m = new T3.Mesh(TOMG[0], new T3.MeshBasicMaterial({ color: 0xc8141e })), l = new T3.Mesh(TOMG[1], new T3.MeshBasicMaterial({ color: 0x2f7a2c }));
  l.position.y = 0.045;
  m.add(l);
  return m;
};
function violin() {
  const g = new T3.Group(), M = (c) => new T3.MeshBasicMaterial({ color: c }), wood = M(0x7a2410), dark = M(0x1a0808), bone = M(0xe8dcc8), add = (q, m, x, y, z, a, b, c) => { const o = new T3.Mesh(q, m); o.position.set(x, y, z); o.scale.set(a, b, c); g.add(o); return o; }, S = new T3.SphereGeometry(1, 9, 6), X = new T3.BoxGeometry(1, 1, 1);
  // along z: the body at 0, the neck runs out to her left hand
  add(S, wood, 0, 0, -0.012, 0.038, 0.012, 0.034); add(S, wood, 0, 0, 0.04, 0.03, 0.012, 0.03);
  add(X, dark, 0, 0.011, 0.075, 0.011, 0.007, 0.12); add(X, dark, 0, 0.004, 0.142, 0.018, 0.012, 0.02); add(X, bone, 0, 0.0135, 0.014, 0.022, 0.006, 0.004);
  return g;
}
function emoProp(r, e, b) {
  const on = e && e.toss && b < e.toss;
  if (on && !r.Tm) r.root.add((r.Tm = tomato()));
  if (r.Tm) {
    r.Tm.visible = !!on;
    if (on) {
      const k = hsc(r, 1), h = r.hn && r.hn[1].m;
      if (h) r.Tm.position.set(0, 0.075, -0.05).multiplyScalar(k).applyQuaternion(h.quaternion).add(h.position);
      else r.hand(B.haR, r.Tm.position, 0.95);
    }
  }
  const vi = !!(e && e.viol);
  if (vi && !r.Vi) {
    r.Vi = violin();
    r.Vb = new T3.Mesh(new T3.BoxGeometry(0.004, 0.005, 0.26), new T3.MeshBasicMaterial({ color: 0xe8dcc8 }));
    r.root.add(r.Vi, r.Vb);
  }
  if (r.Vi) {
    r.Vi.visible = r.Vb.visible = vi && r.mesh.visible;
    if (vi && r.hn) {
      // from her left shoulder out to the fingers of her left hand, and the bow from the right hand over the strings
      const hold = (s, o) => { const h = r.hn[s].m; return o.set(s ? -0.028 : 0.028, 0.095, -0.05).multiplyScalar(h.scale.x).applyQuaternion(h.quaternion).add(h.position); };
      const a = hold(0, _ea), c = _ep.set(0.07, 0.235, 0.15).multiplyScalar(r.U).applyQuaternion(r.c[B.chest]).add(r.p[B.chest]);
      _ev.subVectors(a, c).normalize();
      const k = 1.25;
      r.Vi.scale.setScalar(k);
      r.Vi.position.copy(a).addScaledVector(_ev, -0.115 * k);
      _ew.set(-0.25, 1, 0.1).applyQuaternion(r.c[B.chest]);
      r.Vi.quaternion.setFromRotationMatrix(_hM.makeBasis(_eh.crossVectors(_ew, _ev).normalize(), _ew.crossVectors(_ev, _eh).normalize(), _ev));
      const br = _eh.copy(r.Vi.position).addScaledVector(_ev, 0.03 * k).addScaledVector(_ew, 0.02 * k), h = hold(1, _ea);
      _ev.subVectors(br, h).normalize();
      r.Vb.position.copy(h).addScaledVector(_ev, 0.11);
      r.Vb.quaternion.setFromUnitVectors(Z1_, _ev);
    }
  }
}
function emoOff(r) {
  r.fg = null;
  for (const m of [r.Tm, r.Vi, r.Vb]) if (m) m.visible = false;
}
// ---------------------------------------------------------------- a tomato in the air, and what it leaves on people
const TOMS = [], SPLS = [], WSPL = [];
const spMat = (o) => { const m = ps2(null, o); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4; return m; };
// a splat is a fan of rings with long uneven arms. at(x, y, ring, out): where a point of it lies
function splatGeo(sd, R_, at) {
  const P_ = [], C_ = [], I_ = [], BI = [], BW = [], N = 22, L = [0, 0.34, 0.68, 1], rn = (i) => { const x = Math.sin(sd * 91.7 + i * 47.3) * 43758.5; return x - Math.floor(x); };
  for (let j = 0; j < 4; j++) for (let i = 0; i < (j ? N : 1); i++) {
    const a = (i / N) * PI2, arm = 0.62 + (i % 2 ? 0.12 : 0.38) * rn(i) + (rn(i + 60) > 0.8 ? 0.34 : 0), l = L[j] * (j < 3 ? 0.62 + 0.38 * arm : arm) * R_, x = eC(a) * l, y = eS(a) * l - (j === 3 && eS(a) < -0.5 ? 0.35 * R_ * rn(i + 30) : 0), v = at(x, y, j), k = rn(i * 3 + j * 17);
    P_.push(v[0], v[1], v[2]); BI.push(v[3] || 0, v[4] || 0); BW.push(v[5] ?? 1, v[6] || 0);
    j && j < 3 && k > 0.82 ? C_.push(0.95, 0.45, 0.16, 0.3) : C_.push(0.72 - 0.2 * k * (j / 3), 0.035, 0.03, 0.42);
  }
  const id = (j, i) => (j ? 1 + (j - 1) * N + (i % N) : 0);
  for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { I_.push(id(j, i), id(j + 1, i), id(j + 1, i + 1)); if (j) I_.push(id(j, i), id(j + 1, i + 1), id(j, i + 1)); }
  const g = new T3.BufferGeometry();
  g.setAttribute("position", new T3.Float32BufferAttribute(P_, 3)); g.setAttribute("acol", new T3.Float32BufferAttribute(C_, 4)); g.setAttribute("uv", new T3.Float32BufferAttribute(new Float32Array((P_.length / 3) * 2).fill(0.5), 2)); g.setAttribute("bi", new T3.Float32BufferAttribute(BI, 2)); g.setAttribute("bw", new T3.Float32BufferAttribute(BW, 2));
  g.setIndex(I_); g.computeVertexNormals();
  return g;
}
// wraps it on her skin: every point of the splat is dropped on the body as it was modelled, and moves with the same bones
function splatOn(r, q, n) {
  const a = A[r.k] && A[r.k].g;
  if (!a || !a.attributes.bi) return null;
  const P_ = a.attributes.position.array, bi = a.attributes.bi.array, bw = a.attributes.bw.array, ix = a.index.array, X = V3().crossVectors(Math.abs(n.y) > 0.9 ? V3(0, 0, 1) : UP, n).normalize(), Y = V3().crossVectors(n, X), T_ = [], R_ = 0.17, va = V3(), vb = V3(), vc = V3();
  for (let i = 0; i < ix.length; i += 3) {
    va.fromArray(P_, ix[i] * 3).sub(q); if (va.lengthSq() > 0.2) continue;
    vb.fromArray(P_, ix[i + 1] * 3).sub(q); vc.fromArray(P_, ix[i + 2] * 3).sub(q);
    T_.push([va.dot(X), va.dot(Y), va.dot(n), vb.dot(X), vb.dot(Y), vb.dot(n), vc.dot(X), vc.dot(Y), vc.dot(n), i]);
  }
  let h0 = null;
  const hit = (x, y) => { let b = null; for (const t of T_) { const d = (t[4] - t[7]) * (t[0] - t[6]) + (t[6] - t[3]) * (t[1] - t[7]); if (Math.abs(d) < 1e-9) continue; const u = ((t[4] - t[7]) * (x - t[6]) + (t[6] - t[3]) * (y - t[7])) / d, v = ((t[7] - t[1]) * (x - t[6]) + (t[0] - t[6]) * (y - t[7])) / d, w = 1 - u - v; if (u < 0 || v < 0 || w < 0) continue; const h = t[2] * u + t[5] * v + t[8] * w; if (!b || h > b[0]) b = [h, ix[t[9] + (u > v ? (u > w ? 0 : 2) : v > w ? 1 : 2)]]; } return b; };
  const g = splatGeo(Math.random() * 9, R_, (x, y, j) => {
    let h, k = 1;
    // an arm that hangs over the edge is pulled in until it finds her
    for (let z = 0; z < 7; z++, k -= 0.13) { h = hit(x * k, y * k); if (h && (h0 === null || h[0] > h0 - 0.13)) break; h = null; }
    if (!h) { h = [h0 || 0, 0]; k = 0; const c = hit(0, 0); if (c) h = c; }
    if (h0 === null) h0 = h[0];
    const v = q.clone().addScaledVector(X, x * k).addScaledVector(Y, y * k).addScaledVector(n, h[0] + [0.026, 0.02, 0.012, 0.004][j]), i = h[1], s = bw[i * 2] + bw[i * 2 + 1] || 1;
    return [v.x, v.y, v.z, bi[i * 2], bi[i * 2 + 1], bw[i * 2] / s, bw[i * 2 + 1] / s];
  });
  const m = new T3.Mesh(g, spMat({ skin: 1 }));
  for (const k of ["bones", "uDis", "uAlpha"]) m.material.uniforms[k] = r.mat.uniforms[k];
  m.frustumCulled = false;
  r.mesh.add(m);
  return m;
}
// who: a player or an enemy. q, n: the spot and its way out, in the shape she was modelled in
const rigOf = (e) => (e === P ? RG : e.rig);
function tomHit(e, q, n) {
  const r = rigOf(e), c = e === P ? chest() : e.c();
  AU.play("meat", 0.75, 1.25, e === P ? null : c);
  spray(c, 16, { v: 5, l: 0.7, s: 0.045, c: [0.8, 0.05, 0.05], g: 13 });
  spray(c, 5, { v: 4, l: 0.6, s: 0.03, c: [0.95, 0.5, 0.15], g: 13 });
  if (!r) return;
  let S_ = SPLS.find((x) => x.r === r);
  if (!S_) SPLS.push((S_ = { r, e, m: [], b: r.mat.uniforms.uTint.value.clone(), g: r.mat.uniforms.uGlow.value }));
  S_.t = 0;
  if (S_.m.length > 2) splDrop(S_.m.shift());
  const m = splatOn(r, q, n);
  if (m) S_.m.push(m);
}
const splDrop = (m) => { m.parent && m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); };
// where a hit lands on the body as it was modelled: undo the bone it is on
function tomSpot(r, sc, pos, yaw, p, d) {
  const l = p.clone().sub(pos).applyQuaternion(_eq.setFromAxisAngle(UP, -yaw)).multiplyScalar(1 / sc), n = d.clone().negate().applyQuaternion(_eq);
  let b = B.chest, bd = 9;
  for (const [k, o] of [[B.chest, 0.12], [B.spine, 0.06], [B.root, -0.02], [B.head, 0.06]]) { const x = l.distanceTo(_ev.set(0, o * r.U, 0).applyQuaternion(r.c[k]).add(r.p[k])); if (x < bd) (bd = x), (b = k); }
  _sq.copy(r.c[b]).conjugate();
  return [l.sub(r.p[b]).applyQuaternion(_sq).add(r.h[b]), n.applyQuaternion(_sq)];
}
function tomThrow() {
  const o = RG.hand(B.haR, V3(), 1).applyMatrix4(RG.root.matrixWorld), f = aimDir(V3()), c = CAM.position;
  let t = ray(c, f, 45).t;
  for (const e of tomFoes()) { const h = e.rayHit(c, f, t, 0.2); if (h) t = h.t; }
  const T_ = c.clone().addScaledVector(f, Math.max(t, c.distanceTo(P.pos) + 1.5)), s = clamp(o.distanceTo(T_) / 17, 0.05, 2), v = T_.sub(o).multiplyScalar(1 / s);
  v.y += 4.5 * s;
  tomFly(null, o, v);
  if (NET.room) NET.send("m", 0, [0, r2(o.x), r2(o.y), r2(o.z), r2(v.x), r2(v.y), r2(v.z)]);
}
function tomFly(src, p, v) {
  const m = tomato();
  m.position.copy(p);
  m.scale.setScalar(1.15);
  SC.add(m);
  TOMS.push({ m, p: p.clone(), v: v.clone(), t: 0, src });
  AU.play("whoosh", 0.4, 1.25, src ? p : null);
}
const tomFoes = () => { const L = EN.filter((e) => !e.dead && !e.off && !(e.pop > 0.25)); if (NET.room) for (const g of NET.G.values()) if (!g.off && !L.includes(g)) L.push(g); return L; };
const tomEnd = (T_) => { SC.remove(T_.m); T_.m.material.dispose(); T_.m.children[0].material.dispose(); TOMS.splice(TOMS.indexOf(T_), 1); };
function tomStep(dt) {
  for (const T_ of [...TOMS]) {
    T_.t += dt;
    T_.v.y -= 9 * dt;
    const L = T_.v.length(), d = T_.v.clone().multiplyScalar(1 / L), w = ray(T_.p, d, L * dt);
    let e = null, t = w.t;
    if (!T_.src) for (const q of tomFoes()) { const h = q.rayHit(T_.p, d, t, 0.06); if (h) (t = h.t), (e = q); }
    if (e) {
      const r = e.rig, p = T_.p.clone().addScaledVector(d, t), id = e.net ? e.id : e.eid ? "@" + e.eid : "", s = r ? tomSpot(r, e.sc, e.pos, e.yaw, p, d) : [V3(), V3(0, 0, 1)];
      tomHit(e, s[0], s[1]);
      if (NET.room && id) NET.send("m", 0, [1, id, ...[...s[0].toArray(), ...s[1].toArray()].map((x) => Math.round(x * 1000) / 1000)]);
      tomEnd(T_);
      continue;
    }
    T_.p.addScaledVector(d, Math.min(t, L * dt));
    T_.m.position.copy(T_.p);
    T_.m.rotation.x += dt * 13;
    T_.m.rotation.z += dt * 5;
    if (w.hit || T_.t > 3) {
      if (w.hit) {
        const n = V3().setComponent(w.hit.ax, w.hit.s), m = new T3.Mesh(splatGeo(Math.random() * 9, 0.3, (x, y, j) => [x, y, [0.03, 0.022, 0.014, 0.008][j]]), spMat());
        m.position.copy(T_.p);
        m.quaternion.setFromUnitVectors(Z1_, n);
        SC.add(m);
        WSPL.push({ m, t: 0 });
        if (WSPL.length > 8) splDrop(WSPL.shift().m);
        spray(T_.p.addScaledVector(n, 0.05), 14, { v: 5, l: 0.6, s: 0.045, c: [0.8, 0.05, 0.05], g: 13 });
        AU.play("meat", 0.6, 1.3, T_.p);
      }
      tomEnd(T_);
    }
  }
  for (const q of [...WSPL]) if ((q.t += dt) > 14 || !q.m.parent) { q.m.scale.multiplyScalar(0.94); if (q.t > 15 || !q.m.parent) (splDrop(q.m), WSPL.splice(WSPL.indexOf(q), 1)); }
  for (const S_ of [...SPLS]) {
    S_.t += dt;
    const u = S_.r.mat.uniforms, k = clamp((6.4 - S_.t) / 0.9, 0, 1), gone = rigOf(S_.e) !== S_.r || !S_.r.root.parent || (S_.e === P && !P.alive);
    u.uTint.value.setRGB(S_.b.r * lerp(1, 1.5, k), S_.b.g * lerp(1, 0.2, k), S_.b.b * lerp(1, 0.18, k));
    u.uGlow.value = S_.g + 0.35 * k;
    if (S_.r.tm) S_.r.tm.material.uniforms.uTint.value.copy(u.uTint.value);
    if (k <= 0 || gone) {
      u.uTint.value.copy(S_.b);
      u.uGlow.value = S_.g;
      if (S_.r.tm) S_.r.tm.material.uniforms.uTint.value.setRGB(1, 1, 1);
      S_.m.forEach(splDrop);
      SPLS.splice(SPLS.indexOf(S_), 1);
    }
  }
}
// what other players tell about their tomatoes
function tomHear(g, d) {
  const N = (i, l) => clamp(+d[i] || 0, -l, l);
  if (d[0] === 0) {
    if (G.time - (g.tmT ?? -9) < 1.5) return;
    g.tmT = G.time;
    tomFly(g, V3(N(1, 200), N(2, 120), N(3, 200)), V3(N(4, 40), N(5, 40), N(6, 40)));
  } else if (d[0] === 1) {
    if (G.time - (g.tmH ?? -9) < 1.5) return;
    g.tmH = G.time;
    for (const T_ of [...TOMS]) if (T_.src === g) tomEnd(T_);
    const id = String(d[1]), e = id === NET.id() ? P : id[0] === "@" ? WV.F.get(id.slice(1)) : NET.G.get(id);
    if (!e || e.dead || e.off || (e === P && !P.alive)) return;
    const n = V3(N(5, 1), N(6, 1), N(7, 1));
    if (n.lengthSq() < 0.1) n.set(0, 0, 1);
    tomHit(e, V3(N(2, 3), N(3, 3), N(4, 3)), n.normalize());
  }
}
// ---------------------------------------------------------------- the aura: shells of slow black and red fire standing behind her
const AURAS = [];
const AVS = "uniform float uT,uK,uR;varying vec2 q;void main(){q=uv;vec3 p=position;float a=uv.x*6.2832;p.y*=.25+.75*uK;p.xz*=1.+.1*sin(uT*1.1+uv.y*4.+uR*3.)+.07*sin(a*3.+uT*.7);p.x+=.09*uv.y*sin(uT*.8+uR*5.+uv.y*3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",
  AFS = "precision highp float;uniform float uT,uK,uR,uN,uS,uF;varying vec2 q;float h(vec2 p){p.x=mod(p.x,uN*4.);return fract(sin(dot(p,vec2(12.98,78.23))+uR*7.)*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=vec2(floor(q.x*220.)/220.*uN,floor(q.y*90.)/90.*uS-uT*uF);float v=n(p)*.58+n(vec2(p.x*2.,p.y*1.6-uT*uF*.6)+3.)*.29+n(p*4.+7.)*.13;float e=v+(1.-q.y)*.72-.70-.5*(1.-uK);if(e<0.)discard;vec3 c=e<.035?vec3(.95,.03,.06):e<.09?vec3(.42,0.,.03):e<.2?vec3(.13,0.,.015):vec3(.012,0.,.008);gl_FragColor=vec4(c*(uR<.5?1.:uR<1.5?.62:.36),(e<.09?.92:.78)*min(1.,uK*1.6)*(1.-smoothstep(.75,1.,q.y)*.6));}";
let AGEO = null;
function auraOn(r) {
  let a = r.au;
  if (!a) {
    AGEO = AGEO || [new T3.CylinderGeometry(0.34, 0.5, 2.15, 30, 7, true), new T3.CylinderGeometry(0.5, 0.78, 2.75, 30, 7, true), new T3.CylinderGeometry(0.62, 1.1, 3.3, 30, 7, true), new T3.CylinderGeometry(0.74, 0.62, 0.42, 30, 2, true)].map((g, i) => g.translate(0, [1.07, 1.37, 1.65, 0.2][i], 0));
    a = r.au = { r, k: 0, t: Math.random() * 9, g: new T3.Group(), on: 0, e: 0 };
    // three standing behind her at three depths, only their far side is drawn, and a low one that licks round her feet
    [[0, 3, 3.2, 0.5], [1, 4, 3.4, 0.36], [2, 5, 3.6, 0.25], [0.2, 6, 0.8, 0.45]].forEach(([R_, N, S, F], i) => {
      const m = new T3.Mesh(AGEO[i], new T3.ShaderMaterial({ vertexShader: AVS, fragmentShader: AFS, uniforms: { uT: { value: 0 }, uK: { value: 0 }, uR: { value: R_ }, uN: { value: N }, uS: { value: S }, uF: { value: F } }, transparent: true, depthWrite: false, side: i === 3 ? T3.DoubleSide : T3.BackSide }));
      m.frustumCulled = false;
      m.renderOrder = 3 - i;
      a.g.add(m);
    });
    r.root.add(a.g);
    AURAS.push(a);
    AU.play("flap", 0.35, 0.5, r === RG ? null : r.root.position);
  }
  a.on = 0.1;
}
function auraStep(dt) {
  for (const a of [...AURAS]) {
    a.on -= dt;
    a.t += dt;
    a.k = clamp(a.k + (a.on > 0 ? dt / 1.6 : -dt / 0.7), 0, 1);
    for (const m of a.g.children) (m.material.uniforms.uT.value = a.t), (m.material.uniforms.uK.value = sst(a.k));
    const o = a.r.root.position;
    if ((a.e -= dt) < 0 && a.k > 0.3 && parts.length < 420) {
      a.e = 0.07;
      const w = rnd(PI2), R_ = rnd(0.5, 1.1), dk = Math.random() < 0.45;
      parts.push({ p: V3(o.x + eS(w) * R_, o.y + rnd(0.05, 0.8), o.z + eC(w) * R_), v: V3(-eC(w) * 0.5, rnd(0.8, 1.7), eS(w) * 0.5), t: 0, l: rnd(0.9, 1.6), s: dk ? 0.05 : 0.022, c: dk ? [0.01, 0, 0.01] : [0.9, 0.04, 0.06], g: -0.6, add: dk ? 0 : 1 });
    }
    if ((a.k <= 0 && a.on <= 0) || !a.r.root.parent) {
      a.r.root.remove(a.g);
      for (const m of a.g.children) m.material.dispose();
      a.r.au = null;
      AURAS.splice(AURAS.indexOf(a), 1);
    }
  }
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
  on: 0, x: 0, y: 0, i: 0, last: Math.min(EMO.length - 1, SAVE.get("emo2", 4)),
  build() {
    const w = document.createElement("div");
    w.id = "emw";
    const R = 42, G_ = ["On the move", "Toxic", "Dances"];
    w.innerHTML = `<div class="r">${EMO.map((e, i) => { const a = (i + 0.5) * (360 / EMO.length) * D2R; return `<button type="button" data-i="${i}" class="g${e.g}" style="left:${(50 + R * Math.sin(a)).toFixed(2)}%;top:${(50 - R * Math.cos(a)).toFixed(2)}%">${e.n}</button>`; }).join("")}<div class="c"><span></span><b></b></div></div>`;
    document.body.append(w);
    this.el = w;
    this.G_ = G_;
    for (const b of w.querySelectorAll("button")) b.addEventListener(TOUCH ? "touchstart" : "click", (ev) => { ev.preventDefault(); this.i = +b.dataset.i; this.close(2); });
  },
  open() {
    if (this.on || state !== "play" || !P.alive || DU || REPLAY.on || LIVE.on) return;
    if (!this.el) this.build();
    // the key also ends the one she is doing. A quick tap does only that
    this.end = P.emo ? 1 : 0;
    P.emo = null;
    this.mv = 0;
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
    this.mv = 1;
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
    if (go && state === "play" && !(this.end && go !== 2 && !this.mv && performance.now() - this.t < 260)) this.play(this.i);
  },
  play(i) {
    if (!P.alive || !P.ground || P.rail || P.grab || P.sigA || DU || P.stunT > 0) return;
    if (EMO[i].toss && G.time - (this.tt ?? -9) < 3) return AU.play("tick", 0.4, 0.7);
    this.last = i;
    SAVE.set("emo2", i);
    P.emo = { i, t: 0, q: -1 };
    P.slash = null;
    P.slide = 0;
    P.aimT = 0;
    P.rel = 0;
    if (EMO[i].snd) AU.play(EMO[i].snd, 0.5);
  },
  // some of them walk by themselves. w is where she wants to go, and gets changed here
  drive(w, dt) {
    const e = P.emo, E_ = EMO[e.i];
    if (E_.auto && w.lengthSq() < 0.05) w.set(eS(P.yaw), 0, eC(P.yaw));
    if (E_.back) {
      // backwards from her own point of view. The camera is free: A and D turn her, S goes faster, W brings her forward
      e.fa = (e.fa ?? P.byaw) - I.x * dt * 2.3;
      const to = I.y < -0.1 ? -3 : I.y > 0.1 ? 1.7 : -E_.sp;
      e.v = lerp(e.v ?? 0, to, 1 - Math.exp(-dt * 5));
      e.sp = Math.abs(e.v);
      w.set(eS(e.fa), 0, eC(e.fa)).multiplyScalar(Math.sign(e.v) || 1);
    }
    if (E_.aim && !e.th) e.fa = P.yaw;
  },
  // anything that belongs to the fight ends it
  tick(dt, w) {
    const e = P.emo;
    if (!e) return;
    const E_ = EMO[e.i], go = E_.auto || E_.back;
    if (I.fire || P.slash || P.dashT > 0 || I.block || I.zoom || P.slide > 0 || P.sigA || P.grab || P.rail || P.stunT > 0 || !P.alive || DU || (!P.ground && (P.vel.y > 3 || P.air > (go ? 0.6 : 0.25))) || (P.hurtT ?? -9) > G.time - 0.1 || (!E_.sp && w.lengthSq() > 0.1 && e.t > 0.15)) {
      P.emo = null;
      return;
    }
    e.t += dt;
    if (E_.toss && !e.th && EMOB(E_, e.t) >= E_.toss) {
      e.th = 1;
      this.tt = G.time;
      tomThrow();
    }
    if (E_.once && EMOB(E_, e.t) >= E_.len) {
      P.emo = null;
      return;
    }
    emoBeat(e, E_, null, RG, P.byaw);
  },
  step(dt) {
    tomStep(dt);
    auraStep(dt);
  },
};
