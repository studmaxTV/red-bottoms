// emodance.js: the dances. Real ones, danced our own way. Names say which; emobeat.js says how fast.
// a: her left foot, b: her right one, [side, up, front, turned out, heel up (minus: toes up)] in metres. Hands are measured from her chest
"use strict";
// every foot that goes somewhere else comes up on the way and is down on the beat
function dsteps(K, F, st, keys) {
  F.forEach((q, i) => {
    const n = F[(i + 1) % F.length], go = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]) > 0.04 && !(a[1] > 0.05 || b[1] > 0.05), mid = (a, b, s) => { const g = go(a, b); return [(a[0] + b[0]) / 2 + (g ? 0.025 * s : 0), g ? 0.07 : (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, (a[3] + b[3]) / 2, g ? 20 : (a[4] + b[4]) / 2]; };
    K.push([i * st, { a: q[0], b: q[1], ...keys(i, q) }], [(i + 0.5) * st, { a: mid(q[0], n[0], 1), b: mid(q[1], n[1], -1), ...(keys(i + 0.5, q) || {}) }]);
  });
  return K;
}
const dflip = (q) => { const m = (f) => [-f[0], f[1], f[2], -f[3], f[4]]; return [m(q[1]), m(q[0])]; };
// walking along: a foot that is on the floor stays there while she goes on over it, and comes back under her in the air.
// on: beats it is down, per: beats until it is down again
const dstay = (b, on, per) => { const x = ((b % per) + per) % per; return x < on ? 0.5 - x / on : -0.5 + sst((x - on) / (per - on)); };
const DANCE = {
  griddy: { id: "griddy", beat: "funk", n: "Griddy", g: 0, st: 1, sp: 1.9, kn: 0.04, K: () => {
    // a skip on every beat: the heel digs in straight ahead of her while the other foot hops. Knees go up to the front, never out
    const K = [], see = { Ly: [0.12, 1, 0.02], Ry: [-0.12, 1, 0.02], Ln: [0.3, 0.05, -0.95], Rn: [-0.3, 0.05, -0.95], fL: "ring", fR: "ring", L: [0.095, 0.3, 0.24], R: [-0.095, 0.3, 0.24] };
    for (let i = 0; i < 16; i++) {
      const o = i % 2, s_ = o ? -1 : 1, g = i > 7 && i < 12, br = i > 11, look = i < 10 ? 1 : -1;
      const dig = [0.085 * s_, 0.01, 0.33, 0, -34], sup = [-0.085 * s_, 0, -0.05, 0, 0], a = g ? see : { fL: "soft", fR: br ? "flat" : "soft", Ly: 0, Ry: 0 };
      const up = (f) => [0.085 * (f ? -1 : 1), 0.3, 0.17, 0, 16], hop = (f) => [0.085 * (f ? -1 : 1), 0.055, -0.03, 0, 20];
      K.push([i, { h: [-0.035 * s_, g ? -0.14 : -0.17, -0.05], r: [g ? 8 : 14, 7 * s_, -4 * s_], s: g ? [6, -9 * s_, 7 * s_] : br ? [2, -14, 8 * s_] : [18, -10 * s_, 8 * s_], n: g ? [-10, 15 * look, 7 * s_] : br ? [-6, 20, 10] : [-20, 5 * s_, -8 * s_], a: o ? sup : dig, b: o ? dig : sup, ...a, ...(br ? { L: [0.3, -0.16, 0.12] } : {}) }]);
      // in between she is in the air and the next knee is already up
      K.push([i + 0.5, { h: [0, -0.02, 0], r: [g ? 3 : 5, 0, 0], s: [g ? 2 : br ? -2 : 6, br ? -12 : 0, 0], n: g ? [-4, 15 * look, 0] : br ? [-10, 18, 6] : [-9, 0, 0], a: o ? up(0) : hop(0), b: o ? hop(1) : up(1) }]);
    }
    return K;
  }, hd(r, s, b, H, G_) {
    const x = ((b % 16) + 16) % 16, m = s ? -1 : 1;
    // the last bar is hers: two flicks of dirt off the shoulder, then the arm drops back into the swing
    if (s && x > 11.6 && x < 15.4) {
      const w = sst(clamp((x - 11.6) / 0.5, 0, 1)) * (1 - sst(clamp((x - 14.9) / 0.5, 0, 1))), f = (x * 1) % 1, k = sst(clamp(f / 0.35, 0, 1)) * (1 - sst(clamp((f - 0.55) / 0.45, 0, 1)));
      H.v.set(lerp(0.14, 0.27, k), lerp(0.25, 0.2, k), lerp(0.17, 0.2, k)).multiplyScalar(r.U).applyQuaternion(r.c[B.chest]).add(r.p[B.chest]);
      H.y.set(0.85, 0.25 - 0.5 * k, 0.1).applyQuaternion(r.c[B.chest]); H.n.set(0.1, 0.55, 0.8).applyQuaternion(r.c[B.chest]);
      return w;
    }
    // the goggles sit right on her eyes
    const gw = sst(clamp((x - 7.4) / 0.6, 0, 1)) * (1 - sst(clamp((x - 11.4) / 0.5, 0, 1)));
    if (gw > 0) {
      const k = hsc(r, s);
      emFace(r, m * 0.036, 0.034, H.v, H.n);
      H.y.set(m * 0.42, 0.88, 0.22).applyQuaternion(r.c[B.head]).normalize();
      H.n.set(m * 0.62, -0.3, 0.72).applyQuaternion(r.c[B.head]).normalize();
      // the ring is between finger and thumb, so the hand itself stays beside the face
      H.v.addScaledVector(H.y, -0.075 * k).addScaledVector(H.n, 0.02 * k).addScaledVector(_eh.set(m, 0, 0.1).applyQuaternion(r.c[B.head]), 0.045 * k);
      H.p = [m, -0.35, -0.1];
      return gw;
    }
    // both arms are one long pendulum. The shoulder leads, the elbow comes after it, the hand last
    const w = x < 7.2 ? 1 : x < 8 ? 1 - sst((x - 7.2) / 0.8) : x < (s ? 15.3 : 11.4) ? 0 : sst(clamp((x - (s ? 15.3 : 11.4)) / 0.7, 0, 1));
    if (w <= 0) return 0;
    const p = Math.PI * b - 0.25 - (s ? 0 : 0.2), sw = eC(p) + 0.12 * eC(2 * p - 0.6), u = (-6 + 46 * sw) * D2R, l = u + (34 + 24 * eC(p - 0.75)) * D2R, h = l + 26 * eC(p - 1.35) * D2R, d = (a, o, q) => q.set(m * o, -eC(a), eS(a)).normalize().applyQuaternion(r.c[B.chest]), f = s ? B.uaR : B.uaL;
    H.v.copy(r.p[f]).addScaledVector(d(u, 0.34, H.y), r.len[f]).addScaledVector(d(l, 0.12, H.y), r.len[f + 1]);
    d(h, 0.02, H.y);
    H.n.set(m * 0.85, 0.1, 0.35).applyQuaternion(r.c[B.chest]);
    return w;
  }, trv: (b) => { const z = dstay(b + 0.09, 0.38, 1) * 0.38; return [z, z]; }, pL: [0.7, -0.4, -0.9], pR: [-0.7, -0.4, -0.9] },
  // ---- he runs, he goes nowhere, he is having the time of his life. She can go places with it
  jog: { id: "jog", beat: "funk", n: "Party jog", g: 0, st: 1, sp: 1.8, kn: 0.12, pL: [0.9, -0.2, -0.7], pR: [-0.9, -0.2, -0.7], K: () => {
    const K = [];
    for (let i = 0; i < 16; i++) {
      const o = i % 2, s_ = o ? -1 : 1, big = i % 8 > 3, m = i > 7 ? -1 : 1, f = (l, y, z, p) => [l ? 0.1 : -0.1, y, z, l ? 6 : -6, p];
      const dn = f(!o, 0, 0.03, 0), up = f(o, 0.23, -0.17, 46), t2 = f(!o, 0.02, -0.04, 26), kn = f(o, 0.2, 0.13, 6), p = 0.07 * s_;
      // fists pump in front of her ribs, elbows out. Then one arm goes straight out over the crowd and the other keeps the time
      const far = [0.13 * m, 0.33 + 0.03 * s_, 0.52], near = [-0.2 * m, 0.02 + 0.05 * s_, 0.2], L = big ? (m > 0 ? far : [0.2, near[1], 0.2]) : [0.17, 0.03 + p, 0.25], R = big ? (m > 0 ? near : far) : [-0.17, 0.03 - p, 0.25];
      K.push([i, { h: [0.045 * s_, -0.1, -0.02], r: [-4, 8 * s_ + (big ? 14 * m : 0), 5 * s_], s: [big ? 6 : -3, -12 * s_, -9 * s_], n: [big ? 2 : 6, big ? -10 * m : 10 * s_, 9 * s_], a: o ? up : dn, b: o ? dn : up, L, R, fL: "fist", fR: "fist" }]);
      K.push([i + 0.5, { h: [0.01 * s_, -0.025, 0], s: [big ? 1 : -8, 0, 0], n: [big ? -4 : -5, 0, 0], a: o ? kn : t2, b: o ? t2 : kn, L: [L[0], L[1] + 0.045, L[2]], R: [R[0], R[1] + 0.045, R[2]] }]);
    }
    return K;
  }, trv: (b) => { const q = (o) => dstay(b + 0.09 - o, 0.42, 2) * 0.42; return [q(0), q(1)]; } },
  // ---- passinho: the feet never stop, one place for every half beat. Upstairs she is not even trying
  passinho: { id: "passinho", beat: "funk", n: "Passinho", g: 2, st: 0.5, K: () => {
    const N = [[0.13, 0, 0, 14, 0], [-0.13, 0, 0, -14, 0]],
      // cross in front, open, heel out, home
      A_ = [[[-0.07, 0, 0.15, -10, 0], [-0.13, 0, -0.05, -24, 18]], [[-0.05, 0, 0.12, 0, 0], [-0.27, 0, 0.0, -30, 0]], [[0.21, 0.01, 0.19, 34, -30], [-0.12, 0, -0.03, -14, 0]], N],
      // heels and toes: knees knock together, fall open
      B_ = [[[0.17, 0, 0.02, -28, 14], [-0.17, 0, 0.02, 28, 14]], [[0.2, 0, 0.02, 44, 0], [-0.2, 0, 0.02, -44, 0]]],
      // low kick, back behind the other one, change
      C = [[[0.1, 0.17, 0.36, 8, -6], [-0.11, 0, -0.04, -14, 0]], [[-0.05, 0, -0.17, 20, 26], [-0.12, 0, 0.03, -16, 0]], [[0.06, 0, -0.1, 18, 8], [-0.22, 0, 0.05, -30, 0]], [[0.14, 0, 0.0, 16, 0], [-0.12, 0, 0.02, -14, 0]]];
    const m = (L) => L.map(dflip), F = [...A_, ...m(A_), ...B_, ...B_, ...B_, B_[0], N, ...C, ...m(C), ...m(A_), ...B_, [[0.22, 0, 0.05, 40, 0], [-0.07, 0.3, 0.16, 10, 12]], N];
    const roof = { L: [0.05, 0.27, 0.26], R: [-0.3, -0.24, 0.1] }, low = { L: [0.3, -0.24, 0.1], R: [-0.05, 0.27, 0.26] };
    return dsteps([], F, 0.5, (i) => {
      const half = i % 1 > 0, z = Math.floor(i / 2), s = z % 2 ? -1 : 1, bar = Math.floor(i / 8), t = i % 2 < 1 ? 1 : -1;
      if (half) return { h: [0.02 * s, bar === 1 ? -0.13 : -0.05, 0] };
      const q = { h: [0.035 * s, bar === 1 ? -0.17 : -0.105, 0], r: [9, 10 * s, -5 * s], s: [6, -15 * s, 9 * s], n: [-8 + 4 * t, 8 * s, -7 * s], fL: "soft", fR: "soft", Ly: 0, Ry: 0 };
      // one forearm up in front of her face, the other hangs loose; the shoulder answers every step
      if (bar === 0) Object.assign(q, i < 4 ? roof : low);
      // hands on the thighs, looking up from down there
      else if (bar === 1) Object.assign(q, { r: [16, 0, 4 * t], s: [15, 6 * t, -5 * t], n: [-26, 12 * t, 0], L: [0.24 - 0.05 * t, -0.2, 0.28], R: [-0.24 - 0.05 * t, -0.2, 0.28] });
      // chopping the air the other way round from the feet
      else if (bar === 2) Object.assign(q, { L: [0.2, 0.05 + 0.13 * t, 0.28 + 0.05 * t], R: [-0.2, 0.05 - 0.13 * t, 0.28 - 0.05 * t], fL: "flat", fR: "flat" });
      else Object.assign(q, i < 28 ? low : i < 30 ? { L: [0.36, 0.06, 0.16], R: [-0.36, 0.06, 0.16] } : { L: [0.2, 0.34, 0.22], R: [-0.2, 0.34, 0.22], fL: "point", fR: "point" });
      return q;
    });
  }, pL: [0.8, -0.5, -0.5], pR: [-0.8, -0.5, -0.5] },
  // ---- the smeeze: step across, pull the knee, let it swing. Loose hips, long arms
  smeeze: { id: "smeeze", beat: "funk", n: "Smeeze", g: 2, st: 1, kn: 0.1, pL: [0.8, -0.4, -0.6], pR: [-0.8, -0.4, -0.6], K: () => {
    const K = [];
    const set = (t, m, v) => {
      const P_ = (d, k) => K.push([t + d, m < 0 ? emir(k) : k]);
      const out = v === 2 ? [0.42, 0.48, 0.16] : [0.46, 0.18, 0.2], dn = [-0.26, -0.25, 0.1], fp = v ? "point" : "soft";
      // the left foot goes over the right one, hips turn after it
      P_(0, { h: [-0.05, -0.12, 0], r: [6, -20, 5], s: [5, 26, -8], n: [2, -8, 7], a: [-0.13, 0, 0.13, -14, 0], b: [-0.08, 0, -0.07, -20, 14], L: [0.0, -0.04, 0.3], R: [-0.3, -0.12, -0.06], fL: "soft", fR: "soft" });
      P_(0.25, { h: [-0.055, -0.15, 0.01] });
      // pull the knee up out of the cross, high, and drop it to the outside
      P_(0.62, { h: [-0.06, -0.035, 0], r: [2, 4, -5], s: [-2, 0, 6], n: [-6, 6, -4], a: [0.1, 0.36, 0.17, 16, 18], b: [-0.09, 0, -0.02, -10, 0], L: [0.24, 0.12, 0.24], R: dn });
      P_(1, { h: [0.03, -0.115, 0], r: [6, 14, -7], s: [4, -16, 11], n: [4, 12, 6], a: [0.21, 0, 0.05, 28, 0], b: [-0.1, 0, -0.04, -12, 10], L: out, R: dn, fL: fp });
      P_(1.25, { h: [0.045, -0.14, 0] });
      P_(1.6, { h: [0.02, -0.04, 0], r: [2, 2, 2], s: [0, 2, 0], n: [-4, 4, 0], a: [0.13, 0, 0.04, 14, 0], b: [-0.12, 0.13, 0.03, -6, 26], L: [0.3, -0.06, 0.2] });
    };
    set(0, 1, 0); set(2, -1, 0); set(4, 1, 1); set(6, -1, 1);
    // heels in, heels out, sinking: the ghost in the legs
    for (let i = 0; i < 8; i++) { const o = i % 2, d = i < 4 ? i : 7 - i, s = o ? -1 : 1; K.push([8 + i / 2, { h: [0.05 * s, -0.1 - 0.035 * d, 0], r: [10, 0, 6 * s], s: [6, -14 * s, -12 * s], n: [-10, 10 * s, 8 * s], a: [0.16, 0, 0.03, o ? 40 : -24, o ? 0 : 16], b: [-0.16, 0, 0.0, o ? 24 : -40, o ? 16 : 0], L: o ? [0.34, 0.03, 0.2] : [0.12, 0.1, 0.32], R: o ? [-0.12, 0.1, 0.32] : [-0.34, 0.03, 0.2], fL: "soft", fR: "soft" }]); }
    set(12, 1, 2); set(14, -1, 2);
    return K;
  } },
  // ---- arms across, arms across, then look at these
  flex: { id: "flex", beat: "slow", n: "Flex", g: 2, pL: [1, 0.15, -0.35], pR: [-1, 0.15, -0.35], K: () => {
    const K = [], F_ = { a: [0.2, 0, 0.05, 24, 0], b: [-0.2, 0, -0.03, -24, 0] };
    // one fist crosses low in front of her, the other one sits back on the hip. Shoulders roll over
    const sw = (t, m, k = 1) => { const o = { h: [0.05 * k, -0.1, 0], r: [3, 12 * k, 5], s: [6, 18 * k, -11 * k], n: [6, -14, 10], L: [0.27, -0.16, 0.05], R: [0.07, -0.09, 0.27], fL: "fist", fR: "fist", ...F_ }, w = (d, q) => K.push([t + d, m < 0 ? emir(q) : q]); w(0, o); w(0.5, { ...o, h: [0.065 * k, -0.135, 0.01], n: [10, -14, 12] }); w(1.1, { ...o, h: [0.03, -0.06, 0], s: [0, 5, -3], n: [-4, -8, 6], L: [0.31, -0.06, 0.16], R: [-0.17, -0.04, 0.27] }); };
    sw(0, 1); sw(1.5, -1); sw(3, 1, 1.15); sw(4.5, -1, 1.15);
    // one arm first
    K.push([6.3, { h: [-0.05, -0.09, -0.01], r: [-2, -14, -5], s: [-6, -14, 10], n: [-4, -26, -8], R: [-0.36, 0.38, 0.06], L: [0.1, -0.1, 0.26] }], [7.1, { h: [-0.06, -0.11, -0.01], R: [-0.33, 0.41, 0.05], n: [-6, -30, -10] }]);
    // cross them in front of the face and up, both. Four hits
    K.push([7.55, { h: [0, -0.07, 0.02], r: [5, 0, 0], s: [8, 0, 0], n: [8, 0, 0], L: [-0.03, 0.2, 0.32], R: [0.03, 0.24, 0.32] }]);
    for (let i = 0; i < 4; i++) { const m = i % 2 ? -1 : 1, up = { L: [0.25, 0.52, 0.05], R: [-0.25, 0.52, 0.05] }; K.push([8 + i * 2, { h: [0.055 * m, -0.13, 0], r: [-3, 5 * m, 5 * m], s: [-9, -4 * m, -11 * m], n: [2, 7 * m, 9 * m], ...up, a: [0.2, 0, 0.05, 24, 0], b: [-0.2, 0, -0.03, -24, 0] }], [8.55 + i * 2, { h: [0.06 * m, -0.145, 0], L: [0.225, 0.5, 0.07], R: [-0.225, 0.5, 0.07], n: [7, 6 * m, 11 * m] }]); if (i < 3) K.push([9.2 + i * 2, { h: [0.02 * m, -0.045, 0], s: [-3, 0, 0], L: [0.27, 0.57, 0.04], R: [-0.27, 0.57, 0.04], n: [-6, 0, 0], a: m > 0 ? [0.2, 0, 0.05, 24, 0] : [0.19, 0.05, 0.05, 24, 20], b: m > 0 ? [-0.19, 0.05, -0.03, -24, 20] : [-0.2, 0, -0.03, -24, 0] }]); }
    K.push([15.35, { h: [0, -0.06, 0], r: [0, 0, 0], s: [2, 0, 0], n: [-6, 0, 0], L: [0.12, 0.16, 0.32], R: [-0.14, 0.12, 0.33] }]);
    return K;
  } },
  // ---- running man, then the T-step out to the side and back
  shuffle: { id: "shuffle", beat: "house", n: "Shuffle", g: 2, st: 0.5, kn: 0.08, pL: [0.7, -0.6, -0.8], pR: [-0.7, -0.6, -0.8], tn: (b) => { const x = ((b % 8) + 8) % 8; return 38 * (sst(clamp(x / 0.5 + 0.5, 0, 1)) - sst(clamp((x - 3.6) / 0.5, 0, 1)) + sst(clamp((x - 7.75) / 0.5, 0, 1))); }, K: () => {
    const K = [], fi = { fL: "fist", fR: "fist" };
    // on the beat one foot lands flat in front and the other one has slid back. In between the back knee comes up and the front foot is pulled home under her
    for (let i = 0; i < 4; i++) {
      const o = i % 2, s_ = o ? -1 : 1, X = 0.075, f = [X * s_, 0, 0.23, 0, 0], g = [-X * s_, 0, -0.25, 0, 30], pull = [X * s_, 0, 0.0, 0, 0], kn = [-X * s_, 0.42, 0.2, 0, 14];
      K.push([i, { h: [0, -0.12, 0.0], r: [10, -9 * s_, 0], s: [5, 18 * s_, 0], n: [-10, -8 * s_, 0], a: o ? g : f, b: o ? f : g, L: o ? [0.18, 0.06, 0.33] : [0.27, -0.16, -0.08], R: o ? [-0.27, -0.16, -0.08] : [-0.18, 0.06, 0.33], ...fi }]);
      K.push([i + 0.5, { h: [0, -0.045, 0.0], r: [4, 4 * s_, 0], s: [2, -8 * s_, 0], n: [-4, 0, 0], a: o ? kn : pull, b: o ? pull : kn, L: [0.23, -0.04, 0.2], R: [-0.23, -0.04, 0.2] }]);
    }
    // heel, toe, heel, toe: the standing foot walks sideways on its own, the other one kicks out and taps in
    for (let i = 0; i < 8; i++) {
      const m = i < 4 ? 1 : -1, j = i % 4, o = j % 2, x = i < 4 ? j / 3 : 1 - j / 3, cx = -0.11 + 0.22 * x, st = [cx - 0.0 * m, 0, 0, o ? 34 : -30, o ? 0 : 12];
      const free = o ? [cx + 0.09 * m, 0.03, 0.07, 6 * m, 24] : [cx + 0.42 * m, 0.17, 0.07, 26 * m, -8];
      const lean = { h: [cx * 0.86 + (o ? 0.02 : -0.03) * m, o ? -0.1 : -0.075, 0], r: [4, 0, o ? 2 * m : 8 * m], s: [3, 0, o ? -3 * m : -10 * m], n: [-4, 14 * m, o ? 0 : -6 * m] };
      K.push([4 + i / 2, { ...lean, a: m > 0 ? free : st, b: m > 0 ? st : free, L: o ? [0.18, 0.04, 0.3] : [0.42, 0.1, 0.12], R: o ? [-0.18, 0.04, 0.3] : [-0.42, 0.1, 0.12], ...fi }]);
    }
    return K;
  } },
  // ---- one long wave: her chest leaves first, the ribs follow, then the belly, and the hips take it down
  wind: { id: "wind", beat: "slow", n: "Body roll", g: 2, pL: [1, -0.1, -0.35], pR: [-1, -0.1, -0.35], tn: (b) => 26 * eS((b / 8) * PI2 + 0.5), K: () => ehalf(4, [
    [0, { h: [0.03, -0.05, -0.07], r: [0, 0, 5], s: [0, 0, -6], n: [-4, 6, 6], L: [0.2, 0.25, 0.2], fL: "soft", R: [-0.2, 0.1, 0.2], fR: "soft", a: [0.17, 0, 0.1, 18, 0], b: [-0.17, 0, -0.07, -24, 12] }],
    [1, { h: [0.05, -0.09, -0.03], r: [0, 0, 8], s: [0, 0, -11], n: [2, 4, 9] }],
    [2, { h: [0.05, -0.16, 0.12], r: [0, 0, 6], s: [0, 0, -8], n: [8, 0, 4] }],
    [3, { h: [0.01, -0.13, 0.06], r: [0, 0, 1], s: [0, 0, -1], n: [0, -4, 0] }],
  ]), wv(b) { const f = (b / 4) * PI2, c = (l) => -eC(f - l); return [15 * c(2.8) - 1, 16 * c(1.5) - 4, 22 * c(0.25) - 7, -14 * c(0.25) - 5 * c(1.5) + 4]; }, hd(r, s, b, H) {
    // both hands ride the wave: on her chest when it leaves, down over the ribs and the belly, out over the hips. Then up again through the air.
    // Every second time one of them takes the long way, up her neck and into her hair
    const q = ((b % 8) + 8) % 8, x = (q % 4) / 4, sec = q >= 4, dn = x < 0.6, u = dn ? x / 0.6 : sst((x - 0.6) / 0.4), p = dn ? u : 1 - u, n = DWP.length - 1, i = Math.min(n - 1, Math.floor(p * n)), f = p * n - i, v = (j) => { const g = (k) => DWP[clamp(k, 0, n)][j], p0 = g(i - 1), a = g(i), c = g(i + 1), p3 = g(i + 2); return a + 0.5 * f * (c - p0 + f * (2 * p0 - 5 * a + 4 * c - p3 + f * (3 * (a - c) + p3 - p0))); }, fl = dn ? 0 : eS(u * Math.PI);
    emSkin(r, v(0), (s ? -1 : 1) * (v(1) + 26 * fl), H.v, H.n);
    onSkin(r, s, H, 0.02 + 0.15 * fl, [v(2), v(3), 0.04]);
    const hair = !sec === !!s ? sst(clamp((q % 4 - 2.5) / 0.7, 0, 1)) * (1 - sst(clamp((q % 4 - 3.55) / 0.45, 0, 1))) : 0;
    if (hair > 0) { const m = s ? -1 : 1; _eh.set(m * 0.12, 0.09, 0.0).applyQuaternion(r.c[B.head]).add(r.p[B.head]); H.v.lerp(_eh, hair); H.y.lerp(_eh.set(-m * 0.3, 0.85, -0.45), hair).normalize(); H.n.lerp(_eh.set(m, 0.2, 0.1), hair).normalize(); }
    return 1;
  } },
};
// down her body: height, angle from the front, fingers inward, fingers up
const DWP = [[1.28, 36, 0.8, 0.6], [1.21, 38, 0.92, 0.4], [1.12, 34, 0.97, 0.2], [1.04, 34, 0.97, -0.1], [0.96, 48, 0.8, -0.55], [0.87, 62, 0.4, -0.92]];
