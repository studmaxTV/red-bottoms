// emotes.js: her hands really reach for things, the floor crawl, and the emotes with their wheel
"use strict";
// ---------------------------------------------------------------- one arm to a spot in her own space
const _aH = V3(), _aL = V3(), _aP = V3(), _aK = V3(), _aQ = new T3.Quaternion(), _aV = V3();
// w: 0 keeps the pose she already has, 1 is all the way there
function armTo(r, right, to, w = 1, px = 0, py = -0.7, pz = -0.7) {
  const u = right ? B.uaR : B.uaL, l = u + 1, a = r.len[u], b = r.len[l] * 0.85;
  _aH.copy(r.p[u]);
  _aL.subVectors(to, _aH);
  const d = clamp(_aL.length(), (a + b) * 0.36, (a + b) * 0.995);
  _aL.normalize();
  _aP.set(px + (right ? -0.6 : 0.6), py, pz).normalize();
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
// ---------------------------------------------------------------- emotes. All of these are drawn for this game, step by step
const eS = Math.sin, eC = Math.cos, PI2 = Math.PI * 2;
// a quick swing that rests at both ends
const eQ = (x) => { const s = eS(x); return Math.sign(s) * Math.pow(Math.abs(s), 0.55); };
const _eh = V3(), _ea = V3(), _ep = V3();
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
const armL = (r, a, b) => r.limb(B.uaL, B.laL, a, b), armR = (r, a, b) => r.limb(B.uaR, B.laR, a, b);
// b: beats since it began
const EMO = [
  // ---- on the move
  { id: "ninja", n: "Shadow run", g: 0, sp: 14.5, bpm: 0, f(r, b, m) {
    if (!m.sp) { hips(r, 0, -0.2); r.rot(B.root, 1, 0, 0, 24); r.rot(B.head, 1, 0, 0, -22); step_(r, 0, 0.14, 0, 0.32, 10); step_(r, 1, -0.16, 0, -0.34, -25, 24); }
    else { POSE.gait(r, m.ph, m.sp, m.mx, m.mz, { sc: m.S, arms: 0, lean: 30, look: 0 }); r.rot(B.head, 1, 0, 0, -26); }
    const w = 0.05 * eS(m.t * 21);
    armL(r, [0.4, 0.28 + w, -1], [0.22, 0.2 + w, -1]); armR(r, [-0.4, 0.28 - w, -1], [-0.22, 0.2 - w, -1]);
  } },
  { id: "strut", n: "Runway", g: 0, sp: 3.4, bpm: 112, f(r, b) {
    const q = b * Math.PI, s = eS(q);
    hips(r, 0.055 * s, -0.03 + 0.02 * eC(q * 2)); r.rot(B.root, 0, 0, 1, 9 * s); r.rot(B.root, 0, 1, 0, 14 * eC(q)); r.rot(B.spine, 0, 0, 1, -13 * s); r.rot(B.chest, 0, 1, 0, -20 * eC(q)); r.rot(B.head, 0, 0, 1, 5 * s); r.rot(B.head, 1, 0, 0, -7);
    step_(r, 0, -0.01, 0.1 * Math.max(0, -s), 0.3 * eC(q), 4, 16 * Math.max(0, -s)); step_(r, 1, 0.01, 0.1 * Math.max(0, s), -0.3 * eC(q), -4, 16 * Math.max(0, s));
    armL(r, [0.95, -0.7, -0.35], [-0.95, -0.45, 0.35]); armR(r, [-0.35, -1, -0.5 * eC(q)], [-0.5, -0.75, 0.25 - 0.3 * eC(q)]);
  } },
  { id: "glide", n: "Moonwalk", g: 0, sp: 3.0, back: 1, bpm: 116, f(r, b) {
    const u = ((b / 2) % 1 + 1) % 1, leg = (o) => { const v = (u + o) % 1; return v < 0.5 ? [lerp(0.27, -0.27, v * 2), 0] : [lerp(-0.27, 0.27, sst(v * 2 - 1)), 1]; }, A = leg(0), C = leg(0.5), h = eS(b * Math.PI);
    hips(r, 0, -0.09); r.rot(B.root, 1, 0, 0, 9); r.rot(B.chest, 0, 1, 0, 12 * h); r.rot(B.head, 1, 0, 0, 10 + 9 * Math.abs(h));
    step_(r, 0, 0.1, 0, A[0], 5, A[1] ? 38 * eS(Math.PI * ((u % 1) * 2 - 1)) : 0); step_(r, 1, -0.1, 0, C[0], -5, C[1] ? 38 * Math.abs(eS(Math.PI * (((u + 0.5) % 1) * 2 - 1))) : 0);
    armL(r, [0.3, -1, 0.35 * h], [0.1, -0.8, 0.4 + 0.3 * h]); armR(r, [-0.42, -0.35, 0.35], [0.45, 0.95, 0.35]);
  } },
  { id: "skip", n: "Skipping", g: 0, sp: 6.5, bpm: 138, f(r, b) {
    const q = b * Math.PI, s = eS(q), hop = Math.abs(eS(q));
    hips(r, 0, 0.13 * hop - 0.03); r.rot(B.root, 1, 0, 0, 5); r.rot(B.chest, 0, 1, 0, 16 * s); r.rot(B.head, 0, 0, 1, 11 * s);
    const L = Math.max(0, s), R = Math.max(0, -s);
    step_(r, 0, 0.09, 0.42 * L + 0.1 * hop, 0.3 * L - 0.12 * R, 0, 10 + 20 * R); step_(r, 1, -0.09, 0.42 * R + 0.1 * hop, 0.3 * R - 0.12 * L, 0, 10 + 20 * L);
    armL(r, [0.7, -0.75, -0.75 * s], [0.45, -0.25, 0.2 - 0.75 * s]); armR(r, [-0.7, -0.75, 0.75 * s], [-0.45, -0.25, 0.2 + 0.75 * s]);
  } },
  // ---- toxic
  { id: "loser", n: "Hold this L", g: 1, bpm: 150, L: 1, f(r, b) {
    const q = b * Math.PI, s = eQ(q), hop = Math.abs(eS(q));
    hips(r, 0.07 * s, 0.07 * hop - 0.05); r.rot(B.root, 0, 0, 1, -7 * s); r.rot(B.spine, 0, 0, 1, 10 * s); r.rot(B.head, 0, 0, 1, 9 * s); r.rot(B.head, 1, 0, 0, -8);
    const L = Math.max(0, -s), R = Math.max(0, s);
    step_(r, 0, 0.08 + 0.42 * L, 0.05 * hop + 0.26 * L, 0.08 + 0.16 * L, 20, -10 * L); step_(r, 1, -0.08 - 0.42 * R, 0.05 * hop + 0.26 * R, 0.08 + 0.16 * R, -20, -10 * R);
    armTo(r, 1, _rt.copy(r.p[B.head]).add(_ep.set(-0.17, 0.0, 0.14)), 1, -1, -0.1, 0.2);
    armL(r, [0.75, -0.75, 0.1], [0.25 + 0.55 * s, -0.55, 0.75]);
  } },
  { id: "clap", n: "Slow clap", g: 1, bpm: 76, f(r, b) {
    const c = b % 1, o = c < 0.16 ? 0 : Math.min(1, (c - 0.16) * 2.2) * (c > 0.8 ? 1 - (c - 0.8) * 5 : 1);
    POSE.stand(r, b); r.rot(B.root, 0, 0, 1, 3); r.rot(B.head, 0, 0, 1, 11); r.rot(B.head, 1, 0, 0, 3 + 5 * (c < 0.25 ? 1 : 0));
    armL(r, [0.42, -0.7, 0.55], [-0.52 + 0.5 * o, 0.5, 0.75]); armR(r, [-0.42, -0.7, 0.55], [0.52 - 0.5 * o, 0.42, 0.75]);
  } },
  { id: "laugh", n: "Laugh at you", g: 1, bpm: 170, snd: "laugh", f(r, b) {
    const s = Math.abs(eS(b * Math.PI)), w = eS(b * 0.55);
    hips(r, 0, -0.07 + 0.025 * s); r.rot(B.root, 1, 0, 0, 16 + 14 * w); r.rot(B.spine, 1, 0, 0, 9 * s); r.rot(B.head, 1, 0, 0, -18 * s - 16 * w);
    step_(r, 0, 0.17, 0, 0.09, 16); step_(r, 1, -0.17, 0, -0.04, -20);
    armTo(r, 0, _rt.copy(r.p[0]).add(_ep.set(0.1, 0.16, 0.2)), 1, 0.6, -0.3, -0.4); armR(r, [-0.25, -0.35, 0.95], [-0.15, -0.05 + 0.1 * s, 1]);
  } },
  { id: "bye", n: "Kiss and bye", g: 1, bpm: 84, f(r, b) {
    const c = (b % 6) / 6, K = c < 0.34, u = clamp((c - 0.34) / 0.16, 0, 1), wv = c > 0.55 ? eS(b * Math.PI * 4) : 0;
    POSE.stand(r, b); hips(r, 0.05, -0.03); r.rot(B.root, 0, 0, 1, 6); r.rot(B.head, 0, 0, 1, -9 * u); r.rot(B.head, 1, 0, 0, K ? 6 : -5);
    if (K) armTo(r, 1, _rt.copy(r.p[B.head]).add(_ep.set(-0.01, 0.03, 0.16)), 1, -0.8, -0.6, 0);
    else armR(r, [-0.55, -0.1 + 0.25 * (1 - u), 0.6], [-0.28 + 0.5 * wv, lerp(0.2, 1, c > 0.55 ? 1 : 0), lerp(1, 0.3, c > 0.55 ? 1 : 0)]);
    armTo(r, 0, _rt.copy(r.p[0]).add(_ep.set(0.2, 0.05, 0.04)), 1, 1, 0, -0.5);
  } },
  // ---- dances
  { id: "passinho", n: "Passinho", g: 2, bpm: 132, beat: "funk", f(r, b) {
    // eight counts of quick feet: cross, open, heel out, cross the other way, then a low swivel
    const c = ((b * 2) % 16 + 16) % 16, i = c | 0, e = sst(Math.min(1, (c - i) * 1.9)), P_ = PASS, A = P_[i], C = P_[(i + 1) % 16], m = (k) => lerp(A[k], C[k], e), lift = eS(e * Math.PI) * 0.07, s = eS(b * Math.PI * 2), h = eS(b * Math.PI);
    hips(r, m(6), -0.13 + 0.045 * Math.abs(s) + m(7)); r.rot(B.root, 1, 0, 0, 13); r.rot(B.root, 0, 1, 0, m(8)); r.rot(B.root, 0, 0, 1, -7 * h); r.rot(B.spine, 0, 0, 1, 9 * h); r.rot(B.chest, 0, 1, 0, -m(8) * 0.9); r.rot(B.head, 1, 0, 0, -6 + 5 * s); r.rot(B.head, 0, 0, 1, 6 * h);
    step_(r, 0, m(0), A[0] !== C[0] || A[1] !== C[1] ? lift : 0, m(1), m(2), Math.max(0, 14 * s)); step_(r, 1, m(3), A[3] !== C[3] || A[4] !== C[4] ? lift : 0, m(4), m(5), Math.max(0, -14 * s));
    armL(r, [0.62, -0.72, 0.15 - 0.3 * h], [0.15 - 0.35 * s, 0.1 + 0.35 * h, 0.85]); armR(r, [-0.62, -0.72, 0.15 + 0.3 * h], [-0.15 - 0.35 * s, 0.1 - 0.35 * h, 0.85]);
  } },
  { id: "shuffle", n: "Shuffle", g: 2, bpm: 128, beat: "house", f(r, b) {
    const u = ((b % 2) + 2) % 2, k = u % 1, side = u < 1, up = k < 0.5 ? eS(k * PI2) : 0, sl = k < 0.5 ? 0 : sst(k * 2 - 1), h = eS(b * Math.PI);
    hips(r, 0, -0.1 + 0.05 * up); r.rot(B.root, 1, 0, 0, 10); r.rot(B.chest, 0, 1, 0, 16 * h); r.rot(B.head, 1, 0, 0, -8);
    const lift = [0.36 * up, lerp(0.04, 0.24, 1 - sl)], stay = [0, lerp(0.05, -0.28, sl)], F = side ? [lift, stay] : [stay, lift];
    step_(r, 0, 0.1, F[0][0], F[0][1], 6, 12 * up); step_(r, 1, -0.1, F[1][0], F[1][1], -6, 12 * up);
    armL(r, [0.5, -0.8, 0.4 * h], [0.05, 0.25 + 0.3 * h, 0.9]); armR(r, [-0.5, -0.8, -0.4 * h], [-0.05, 0.25 - 0.3 * h, 0.9]);
  } },
  { id: "vogue", n: "Vogue", g: 2, bpm: 120, beat: "house", f(r, b) {
    const i = (((b | 0) % 8) + 8) % 8, V = VOG[i], N = VOG[(i + 1) % 8], e = sst(clamp(((b % 1) - 0.62) / 0.38, 0, 1)), m = (a, c) => a.map((q, j) => lerp(q, c[j], e));
    hips(r, lerp(V[4], N[4], e), lerp(V[5], N[5], e)); r.rot(B.root, 0, 0, 1, lerp(V[6], N[6], e)); r.rot(B.spine, 0, 0, 1, -lerp(V[6], N[6], e) * 1.5); r.rot(B.head, 0, 1, 0, lerp(V[7], N[7], e)); r.rot(B.head, 1, 0, 0, -9);
    armL(r, m(V[0], N[0]), m(V[1], N[1])); armR(r, m(V[2], N[2]), m(V[3], N[3]));
    step_(r, 0, 0.2, 0, 0.1, 30); step_(r, 1, -0.17, 0, -0.06, -34, 16);
  } },
  { id: "wind", n: "Body roll", g: 2, bpm: 96, beat: "slow", f(r, b) {
    const q = b * Math.PI, w = (o) => eS(q - o), x = eS(q * 0.5);
    hips(r, 0.09 * x, -0.1 - 0.03 * w(0.4), 0.05 * w(1.6)); r.rot(B.root, 1, 0, 0, -14 * w(1.6)); r.rot(B.root, 0, 0, 1, 9 * x); r.rot(B.spine, 1, 0, 0, 16 * w(0.8)); r.rot(B.spine, 0, 0, 1, -11 * x); r.rot(B.chest, 1, 0, 0, -18 * w(0)); r.rot(B.head, 1, 0, 0, 15 * w(-0.6));
    step_(r, 0, 0.19, 0, 0.03, 20); step_(r, 1, -0.19, 0, 0, -20);
    armL(r, [0.6, 0.5 + 0.2 * w(0), 0.1], [-0.5, 0.85, 0.05]); armR(r, [-0.45, -0.75, 0.2], [0.3, -0.35 + 0.3 * w(1), 0.7]);
  } },
];
// passinho: left x z yaw, right x z yaw, hips x y, turn
const PASS = [
  [0.16, 0.0, 18, -0.16, 0.0, -18, 0, 0, 0], [-0.07, 0.14, -12, -0.1, -0.08, -18, -0.03, 0, -14], [0.24, 0.04, 30, -0.1, -0.02, -10, 0.04, 0, 6], [0.12, 0.26, 28, -0.12, -0.02, -18, 0.0, -0.03, 14],
  [0.16, 0.0, 18, -0.16, 0.0, -18, 0, 0, 0], [0.1, -0.08, 18, 0.07, 0.14, 12, 0.03, 0, 14], [0.1, -0.02, 10, -0.24, 0.04, -30, -0.04, 0, -6], [0.12, -0.02, 18, -0.12, 0.26, -28, 0.0, -0.03, -14],
  [0.2, 0.0, 46, -0.2, 0.0, -46, 0, -0.06, 0], [0.2, 0.0, -30, -0.2, 0.0, 30, 0, -0.09, 0], [0.24, 0.0, 46, -0.24, 0.0, -46, 0.03, -0.06, 10], [0.24, 0.0, -30, -0.24, 0.0, 30, -0.03, -0.09, -10],
  [-0.04, 0.2, 0, -0.08, -0.12, -20, 0, -0.02, -18], [0.2, 0.02, 25, 0.04, 0.2, 0, 0, -0.02, 18], [0.08, -0.12, 20, 0.04, 0.2, 0, 0, -0.02, 18], [0.22, 0.05, 32, -0.22, 0.05, -32, 0, -0.05, 0],
];
// vogue: left upper, left fore, right upper, right fore, hips x y, tilt, head
const VOG = [
  [[0.9, 0.5, 0], [-0.7, 0.8, 0], [-0.8, -0.6, 0], [0.8, -0.5, 0.3], 0.07, -0.05, 9, -22], [[0.9, 0.05, 0.1], [0.05, 1, 0.1], [-0.9, 0.05, 0.1], [-0.05, -1, 0.1], -0.05, -0.07, -7, 22],
  [[0.4, 0.95, 0], [-0.8, 0.5, 0], [-0.4, 0.95, 0], [0.8, 0.5, 0], 0.06, -0.04, 8, 0], [[0.7, -0.3, 0.7], [-1, 0.3, 0.2], [-0.7, -0.3, 0.7], [1, 0.55, 0.2], 0, -0.13, 0, -12],
  [[0.8, -0.6, 0], [-0.8, -0.5, 0.3], [-0.9, 0.5, 0], [0.7, 0.8, 0], -0.07, -0.05, -9, 22], [[0.9, 0.05, 0.1], [0.05, -1, 0.1], [-0.9, 0.05, 0.1], [-0.05, 1, 0.1], 0.05, -0.07, 7, -22],
  [[0.95, 0.2, 0.2], [0.95, 0.3, 0.1], [-0.6, -0.5, 0.5], [0.9, 0.7, 0.3], 0.06, -0.1, 11, 34], [[0.35, 0.9, 0.2], [-0.35, 0.95, -0.3], [-0.8, -0.6, 0], [0.8, -0.4, 0.3], -0.05, -0.05, -8, 10],
];
const EMOB = (e, t) => t * ((e.bpm || 120) / 60);
// draws one on any body: yours and everybody else's. m: { t, sp, mx, mz, ph, S }
function emoPose(r, i, m) {
  const e = EMO[i] || EMO[0];
  r.tag = "emo" + i;
  r.tagA = "";
  r.ff = 1;
  r.fa = 0.95;
  e.f(r, EMOB(e, m.t), m);
  if (!r.gait) r.pl = 0;
  emoL(r, e.L);
}
// a red L burning on her forehead
function emoL(r, on) {
  if (on && !r.Lm) {
    const g = new T3.Group(), M = new T3.MeshBasicMaterial({ color: 0xff1c33 }), K = new T3.MeshBasicMaterial({ color: 0x0a0407 }), bx = (w, h, x, y, z, q) => { const c = new T3.Mesh(new T3.BoxGeometry(w, h, 0.02), q); c.position.set(x, y, z); g.add(c); };
    bx(0.075, 0.23, -0.05, 0.035, 0, K); bx(0.17, 0.075, 0.0, -0.05, 0, K); bx(0.045, 0.2, -0.05, 0.035, 0.012, M); bx(0.14, 0.045, 0.0, -0.05, 0.012, M);
    r.Lm = g;
    r.root.add(g);
  }
  if (r.Lm) {
    r.Lm.visible = !!on;
    if (on) {
      r.Lm.position.set(0.0, 0.075, 0.155).applyQuaternion(r.c[B.head]).add(r.p[B.head]);
      r.Lm.quaternion.copy(r.c[B.head]);
    }
  }
}
// drums, so a dance has something to land on
const EBEAT = { funk: "x..x..x.x..x.x..", house: "x.o.x.o.x.o.x.oo", slow: "x...o..xx...o..." };
function emoBeat(p, e, at) {
  const q = Math.floor(EMOB(e, p.t) * 2);
  if (q === p.q) return;
  p.q = q;
  const k = e.beat ? EBEAT[e.beat][((q % 16) + 16) % 16] : e.id === "clap" && q % 2 === 0 ? "c" : ".";
  if (k === "x") AU.play("thud", 0.42, 1.25, at);
  else if (k === "o") AU.play("tick", 0.6, 0.9, at);
  else if (k === "c") AU.play("punch", 0.3, 1.9, at);
}
// ---------------------------------------------------------------- the wheel: hold the key, push the mouse, let go
const EMOTE = {
  on: 0, x: 0, y: 0, i: 0, last: SAVE.get("emo", 8),
  build() {
    const w = document.createElement("div");
    w.id = "emw";
    const R = 42, G_ = ["On the move", "Toxic", "Dances"];
    w.innerHTML = `<div class="r">${EMO.map((e, i) => { const a = (i + 0.5) * 30 * D2R; return `<button type="button" data-i="${i}" class="g${e.g}" style="left:${(50 + R * Math.sin(a)).toFixed(2)}%;top:${(50 - R * Math.cos(a)).toFixed(2)}%">${e.n}</button>`; }).join("")}<div class="c"><span></span><b></b></div></div>`;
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
    const i = Math.floor((((Math.atan2(this.x, -this.y) / D2R) % 360) + 360) % 360 / 30);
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
    SAVE.set("emo", i);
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
    emoBeat(e, E_);
  },
};
