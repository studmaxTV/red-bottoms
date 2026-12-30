// tint.js: every piece has its own two colours. Primary is what most of the piece is made of, secondary is its trim: metal, straps, soles, gems.
// "As made" keeps the art as it was drawn, dyed with the two outfit colours like before
"use strict";
const CP_OWN = ["top", "bottom", "outer", "gloves", "shoes", "mask", "extra", "extra2", "head", "hair", "paint"];
// pieces nobody can pick any more. They keep their place in the lists, because saved codes point at positions
const CP_GONE = { mask: ["rounds", "slims"], hair: ["blunt", "fwave", "shaved", "crop", "bun", "nun", "nunb"], top: ["halter", "slip", "latex", "ringsuit", "fishtop", "lacesuit", "tank", "braces"] };
const cpGone = (k, o) => !!(o && (o.gone || (CP_GONE[k] && CP_GONE[k].includes(o.k))));
// called at the end of the list of slots: two colours per piece, then her lips. New ones only ever go behind these
const cpOwnSlots = () => {
  const opts = [{ k: "made", n: "As made", c: "" }, ...CP_PAL.cloth.map(([n, c]) => ({ k: n.toLowerCase().replace(/ /g, ""), n, c }))];
  return [...CP_OWN.flatMap((k) => [1, 2].map((i) => ({ k: k + "_" + i, n: i > 1 ? "Secondary" : "Primary", t: "own", of: k, opts }))), { k: "lips_1", n: "Lips", t: "own", of: "lips", opts }];
};
// what a piece looks like "as made" when its picture is drawn in plain grey: [main, trim]. null leaves it to the outfit colours
const _sv = "#a9adba", _bn = "#c9bd9f", _gd = "#c8912c", _bk = "#1b191d", _rd = "#9c0f1a";
const CP_MADE = {
  wings: { pixel: ["#94060f", "#ff1a2c"], torn: ["#33203a", "#a3968a"], bone: ["#d8cdb0", "#8c0f18"], angel: ["#34313c", "#e01020"] },
  mask: { muzzle: [_bk, _sv], veil: [_sv, _rd], bonejaw: [_bn, "#5a1418"], lacemask: [_bk, _rd], blademask: [_sv, _rd], studhalf: [_bk, _sv], ovals: [_gd, _rd], skullface: [_bn, _rd], batwing: [_bk, _rd], visor: ["#101014", _rd], bonehand: [_bn, _rd], blindfold: ["#b9af9f", _rd] },
  extra: { oni: [_bn, _bk], halo: [_sv, _gd], fingers: [_bn, null], wire: [_sv, _rd], pins: [_bn, _rd], crest: [_bn, null], royal: [_sv, "#4a2a18"], bladecrown: [_sv, _bk], thorns: [_sv, _rd], halfmask: ["#d8d2c6", _rd] },
  extra2: { cross: [_sv, null], iron: [_sv, _bk], fan: [_bn, null], spikes: [_sv, _bk], spine: [_bn, null], hands: [_bn, null], chain: [_sv, null], tanks: ["#6f737c", _rd], choker: [_bk, _rd], pearls: ["#dedad5", null], spikechoker: [_bk, _sv], bladechains: [_sv, _sv], pearlspike: ["#dedad5", _sv], cuban: [_gd, _rd], razors: [_sv, _sv], chainrig: [_sv, _sv], barbwrap: [_sv, _rd], razorcollar: [_bk, _sv], razorarms: [_sv, _sv] },
};
const cpOwn = (s, k, i) => {
  const q = CP.slots.find((a) => a.k === k + "_" + i),
    o = q && q.opts[s[q.k] | 0];
  if (o && o.c) return cpHex(o.c);
  // metal, bone and gems come in their own colours until she picks others
  const m = CP_MADE[k], z = m && CP.slots.find((a) => a.k === k), d = z && m[(z.opts[s[k] | 0] || {}).k], c = d && d[i - 1];
  return c ? cpHex(c) : null;
};
const cpLum = (r, g, b) => r * 0.3 + g * 0.55 + b * 0.15;
// colour T in the light the old texel had. f: how bright it was next to the rest of its kind
const cpLit = (T, f, k) => (f < 1 ? T[k] * (0.1 + 0.9 * f) : Math.min(255, T[k] + (Math.min(f, 3) - 1) * (T[k] * 0.4 + 16)));
// how bright the three kinds of texel are in one picture, and how much of it each takes: 1 main dye, 2 second dye, 0 painted as is
function cpMean(t) {
  if (t.mn) return t.mn;
  const S = [0, 0, 0],
    N = [0, 0, 0],
    { c, m } = t;
  let ink = 0,
    n = 0;
  for (let i = 0; i < c.length; i += 8) {
    if (c[i + 3] < 100) continue;
    n++;
    const l = cpLum(c[i], c[i + 1], c[i + 2]),
      k = m[i] > 128 ? 1 : m[i + 1] > 128 ? 2 : 0;
    if (!k && l < 28) ink++;
    S[k] += l;
    N[k]++;
  }
  const dyed = n && (N[1] + N[2]) / n > 0.3;
  if (dyed) {
    // on dyed cloth the black lines are seams and shadows, not a colour
    S[0] = 0;
    N[0] = 0;
    for (let i = 0; i < c.length; i += 8) {
      const l = cpLum(c[i], c[i + 1], c[i + 2]);
      if (c[i + 3] >= 100 && m[i] <= 128 && m[i + 1] <= 128 && l >= 28) (S[0] += l), N[0]++;
    }
  }
  const a = N.map((v, k) => (v ? Math.max(S[k] / v, 5) : 100));
  // without a second colour the brightest, or else the darkest, marks take it
  let hi = 0,
    lo = 0;
  for (let i = 0; i < c.length; i += 8) {
    if (c[i + 3] < 100) continue;
    const f = cpLum(c[i], c[i + 1], c[i + 2]) / a[m[i] > 128 ? 1 : m[i + 1] > 128 ? 2 : 0];
    if (f > 1.45) hi++;
    else if (f < 0.55) lo++;
  }
  return (t.mn = { a, s: N.map((v) => v / (n || 1)), dyed, hi: hi / (n || 1), lo: lo / (n || 1), n });
}
// which part of a piece is its main colour and which is its trim
function cpAreas(D, id) {
  if (/^wings/.test(id)) return { one: true, two: true };
  const p = cpPart(D, id);
  if (!p) return { one: false, two: false };
  if (p.ar) return p.ar;
  const hairy = /^hair/.test(id) && !/^hair(8|9|10)$/.test(id),
    A_ = [0, 0, 0],
    q = [];
  let all = 0;
  if (p.n) {
    const n = p.pal.length / 5,
      w = new Float64Array(n),
      P = p.P;
    for (let i = 0; i < p.I.length; i += 3) {
      const a = p.I[i] * 3,
        b = p.I[i + 1] * 3,
        c = p.I[i + 2] * 3,
        x1 = P[b] - P[a],
        y1 = P[b + 1] - P[a + 1],
        z1 = P[b + 2] - P[a + 2],
        x2 = P[c] - P[a],
        y2 = P[c + 1] - P[a + 1],
        z2 = P[c + 2] - P[a + 2];
      w[p.c[p.I[i]]] += Math.hypot(y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2);
    }
    all = w.reduce((a, b) => a + b, 0) || 1;
    for (let i = 0; i < n; i++) {
      const t = p.pal[i * 5],
        r = [p.pal[i * 5 + 1], p.pal[i * 5 + 2], p.pal[i * 5 + 3]],
        e = { i, t, w: w[i] / all, r, l: cpLum(...r), sat: (Math.max(...r) - Math.min(...r)) / Math.max(...r, 1), red: r[0] > 60 && r[1] < r[0] * 0.3 };
      if (t > 251) {
        e.kind = t === 254 ? 1 : t === 253 ? 2 : 0;
        A_[e.kind] += e.w;
      } else {
        const u = cpMean(cpTile(D, p.ti[t]));
        e.u = u;
        e.kind = u.dyed ? 3 : 0;
        // the body of an undyed picture is one material: its average colour
        if (!u.dyed) {
          e.l = u.a[0];
          e.sat = e.red = 0;
          const { c } = cpTile(D, p.ti[t]);
          let R_ = 0,
            G_ = 0,
            B_ = 0;
          for (let j = 0; j < c.length; j += 16) if (c[j + 3] > 100) (R_ += c[j]), (G_ += c[j + 1]), (B_ += c[j + 2]);
          e.r = [R_, G_, B_].map((v) => (v * 16) / c.length);
          e.sat = (Math.max(...e.r) - Math.min(...e.r)) / Math.max(...e.r, 1);
          e.red = e.r[1] < e.r[0] * 0.3 && e.r[0] > 40;
        }
        for (let k = 0; k < 3; k++) A_[k] += e.w * (u.dyed || !k ? (u.dyed ? u.s[k] : 1) : 0);
      }
      q.push(e);
    }
  }
  // eyes, teeth and lashes belong to the face, not to what she wears on it
  if (/^head/.test(id)) for (let i = q.length - 1; i >= 0; i--) if (q[i].t < 3) q[i].skip = 1;
  const Q = q.filter((e) => !e.skip);
  const mc = new Uint8Array(q.length),
    fam = (e) => (e.red ? "r" : e.l < 40 ? "k" : e.sat < 0.18 ? "m" : e.sat > 0.5 && e.l > 90 ? "g" : "b"),
    dyed = A_[1] + A_[2] > 0.25;
  let d1 = 1,
    d2 = 2,
    one = false,
    two = false;
  if (hairy) {
    d1 = 0;
    d2 = 2;
    for (const e of Q) mc[e.i] = e.kind === 2 || (e.kind === 0 && e.t > 252) ? 2 : 0;
    two = A_[2] > 0.002 || Q.some((e) => e.kind === 0 && e.t > 252 && e.w > 0.002);
  } else if (dyed) {
    // whichever dye covers more is the main colour
    if (A_[2] > A_[1] * 1.15) (d1 = 2), (d2 = 1);
    if (Math.min(A_[1], A_[2]) < 0.004) d1 = d2 = 1;
    for (const e of Q) mc[e.i] = e.kind === 1 ? d1 : e.kind === 2 ? d2 : e.kind === 3 ? 2 : fam(e) === "k" ? (e.w > 0.03 ? 1 : 0) : 2;
    one = true;
    two = (d1 !== d2 && Math.min(A_[1], A_[2]) > 0.012) || Q.some((e) => e.kind === 0 && mc[e.i] === 2 && e.w > 0.006) || Q.some((e) => e.kind === 3 && e.w * e.u.s[0] > 0.02);
  } else if (Q.length) {
    const F = {};
    for (const e of Q) {
      const f = e.kind === 1 ? "1" : e.kind === 2 ? "2" : fam(e);
      e.f = f;
      F[f] = (F[f] || 0) + e.w;
    }
    const L = Object.keys(F).sort((a, b) => F[b] - F[a]),
      top = L[0];
    // small black bits are pupils, holes and gaps: they stay black
    for (const e of Q) mc[e.i] = e.f === top ? 1 : e.f === "k" && F.k < 0.05 ? 0 : 2;
    one = true;
    two = Q.some((e) => mc[e.i] === 2 && e.w > 0.004);
    d1 = top === "2" ? 2 : 1;
    d2 = top === "2" ? 1 : 2;
  }
  // how bright each class is on the whole, so a dark strap beside a light one stays darker
  const M = [0, 0, 0],
    MW = [0, 0, 0];
  for (const e of Q) if (e.t > 252 && mc[e.i]) (M[mc[e.i]] += e.l * e.w), (MW[mc[e.i]] += e.w);
  const k = new Float32Array(q.length).fill(1);
  for (const e of Q) if (e.t > 252 && mc[e.i]) k[e.i] = clamp(Math.pow((e.l + 6) / (M[mc[e.i]] / MW[mc[e.i]] + 6), 0.4), 0.55, 1.35);
  let tip = null,
    mark = 0;
  const wee = /^mask/.test(id) && two && !dyed && MW[2] < 0.01; // one small gem is not enough of a second colour for a veil
  if ((!two || wee) && !hairy && p.n) {
    const so = Q.reduce((a, e) => a + (e.t > 252 ? e.w : 0), 0);
    if (so > 0.5) {
      // one material only: its far ends take the second colour, like dipped points
      const r = new Float32Array(p.n),
        head = /^(extra|extra_\d+|extra\d|mask\d+|head\d+)$/.test(id) && !/^extra2\d+$/.test(id),
        cy = head ? 1.53 : /^gloves/.test(id) ? 1.4 : 1.3;
      for (let i = 0; i < p.n; i++) r[i] = wee ? -p.P[i * 3 + 1] : Math.hypot(p.P[i * 3], p.P[i * 3 + 1] - cy, p.P[i * 3 + 2] - 0.02);
      const z = [...r].sort((a, b) => a - b),
        lo = z[(z.length * 0.1) | 0],
        hi = z[(z.length * 0.97) | 0];
      tip = r.map((v) => {
        const t = clamp(((v - lo) / (hi - lo || 1) - 0.45) / 0.35, 0, 1);
        return t * t * (3 - 2 * t);
      });
      two = two || hi - lo > 0.004;
    } else {
      let hi = 0,
        lo = 0;
      for (const e of Q) if (e.u) (hi += e.u.hi * e.w), (lo += e.u.lo * e.w);
      mark = hi > 0.02 ? 1 : lo > 0.03 ? -1 : hi > 0.004 ? 1 : lo > 0.004 ? -1 : 0;
      two = !!mark;
    }
  }
  // what is painted on her skin: stockings, lace, face paint
  let ovs = 0;
  if (/^head/.test(id) && !Q.length) one = two = false;
  if (p.ov && !hairy && !/^head/.test(id)) {
    const t = cpTile(D, p.ov[0]),
      u = cpMean(t);
    if (!p.n) {
      one = u.n > 0;
      let b = 0;
      for (let i = 0; i < t.c.length; i += 8) if (t.c[i + 3] > 100 && cpLum(t.c[i], t.c[i + 1], t.c[i + 2]) > 105) b++;
      b /= u.n || 1;
      if (u.dyed && Math.min(u.s[1], u.s[2]) > 0.02) (two = true), ([d1, d2] = u.s[2] > u.s[1] ? [2, 1] : [1, 2]);
      else if (b > 0.05 && b < 0.95) two = !!(ovs = 1);
      else two = false;
    } else if (u.dyed && !hairy) {
      if (d1 === d2 && Math.min(u.s[1], u.s[2]) > 0.05) (d2 = 2), (d1 = 1), (two = true), (tip = null), (mark = 0);
      else if (d1 === d2 && u.s[2] > u.s[1]) two = two || false;
    }
  }
  return (p.ar = { d: [0, d1, d2], mc, k, tip, mark, ovs, one, two });
}
// dye one picture. o1, o2: her own colours or null, T1, T2: the outfit colours, c0: the class of what was painted as is
function cpDye(t, o, ar, c0, own, T1, T2, hair) {
  const { c, m } = t,
    u = cpMean(t),
    T = [null, T1, T2],
    cl = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
  for (let i = 0; i < c.length; i += 4) {
    const w1 = m[i] / 255,
      w2 = m[i + 1] / 255,
      W_ = [Math.max(0, 1 - w1 - w2), w1, w2],
      l = cpLum(c[i], c[i + 1], c[i + 2]),
      g = c[i] * 0.0078431,
      f = g > 1 ? 1 + (g - 1) * 0.4 : g;
    let r = 0,
      gg = 0,
      b = 0;
    for (let j = 0; j < 3; j++) {
      const w = W_[j];
      if (w < 0.004) continue;
      let q = j ? ar.d[j] : c0;
      if (hair && j === 1) q = 0;
      if (!j && u.dyed && l < 28) q = 0;
      const v = l / u.a[j];
      let O = q && own[q],
        x = O ? cpLit(O, v, 0) : j ? cl(T[j][0] * f) : c[i],
        y = O ? cpLit(O, v, 1) : j ? cl(T[j][1] * f) : c[i + 1],
        z = O ? cpLit(O, v, 2) : j ? cl(T[j][2] * f) : c[i + 2];
      if (ar.mark && own[2] && q === 1) {
        const k = ar.mark > 0 ? clamp((v - 1.2) / 0.35, 0, 1) : clamp((0.72 - v) / 0.25, 0, 1),
          e = ar.mark > 0 ? v * 0.75 : 0.8;
        x += (cpLit(own[2], e, 0) - x) * k;
        y += (cpLit(own[2], e, 1) - y) * k;
        z += (cpLit(own[2], e, 2) - z) * k;
      }
      r += x * w;
      gg += y * w;
      b += z * w;
    }
    o[i] = r;
    o[i + 1] = gg;
    o[i + 2] = b;
  }
}
// the same for what is painted on her skin. Returns a picture to lay over it
function cpDyeOv(t, ar, own, T1, T2, dy) {
  const o = new Uint8ClampedArray(t.c.length),
    u = cpMean(t);
  if (dy && u.dyed) cpDye(t, o, ar, 2, own, T1, T2);
  else
    for (let i = 0; i < o.length; i += 4) {
      const l = cpLum(t.c[i], t.c[i + 1], t.c[i + 2]),
        k = ar.ovs ? clamp((l - 85) / 40, 0, 1) : 0;
      for (let z = 0; z < 3; z++) {
        const a = own[1] ? cpLit(own[1], ar.ovs ? 0.8 + l / 200 : l / u.a[0], z) : t.c[i + z],
          b = own[2] && ar.ovs ? cpLit(own[2], l / 185, z) : t.c[i + z];
        o[i + z] = a + (b - a) * k;
      }
    }
  for (let i = 3; i < o.length; i += 4) o[i] = t.c[i];
  return o;
}
