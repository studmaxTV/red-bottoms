// tops.js: the tops (shirts) get crisper folds, seams and edges, closer to the outer layers.
// Only the colour tiles of the tops are touched, after they are read from the sheets. Prints and logos are left alone.
"use strict";
(() => {
  const SKIP = new Set([480]); // the KS logo on the Kirasuta baby tee
  const box = (src, w, h, r) => {
    const tmp = new Float32Array(w * h),
      out = new Float32Array(w * h),
      n = 2 * r + 1;
    for (let y = 0; y < h; y++) {
      let s = 0;
      for (let d = -r; d <= r; d++) s += src[y * w + Math.min(w - 1, Math.max(0, d))];
      for (let x = 0; x < w; x++) {
        tmp[y * w + x] = s / n;
        s += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let d = -r; d <= r; d++) s += tmp[Math.min(h - 1, Math.max(0, d)) * w + x];
      for (let y = 0; y < h; y++) {
        out[y * w + x] = s / n;
        s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
      }
    }
    return out;
  };
  const crisp = (t, o) => {
    const { w, h } = t,
      c = t.c,
      N = w * h,
      lum = new Float32Array(N);
    for (let i = 0; i < N; i++) lum[i] = (c[i * 4] + c[i * 4 + 1] + c[i * 4 + 2]) / 3;
    const sm = box(box(box(lum, w, h, o.pre), w, h, o.pre), w, h, o.pre);
    const base = box(box(box(sm, w, h, o.big), w, h, o.big), w, h, o.big);
    const near = box(box(box(sm, w, h, 3), w, h, 3), w, h, 3);
    const vals = [];
    for (let i = 0; i < N; i += 3) if (c[i * 4 + 3] > 107) vals.push(lum[i]);
    vals.sort((a, b) => a - b);
    const mid = vals.length ? vals[vals.length >> 1] : 128;
    for (let i = 0; i < N; i++) {
      if (c[i * 4 + 3] < 8) continue;
      let v = base[i] + (sm[i] - base[i]) * o.fold;
      v -= Math.max(0, near[i] - sm[i]) * o.line;
      v = mid + (v - mid) * o.contrast;
      const d = v - lum[i];
      for (let k = 0; k < 3; k++) c[i * 4 + k] = Math.max(0, Math.min(255, c[i * 4 + k] + d));
    }
  };
  const OPT = { pre: 2, big: 9, fold: 1.9, line: 2.4, contrast: 1.28 };
  const done = new WeakSet();
  const run = (D) => {
    if (D.topsCrisp) return;
    D.topsCrisp = 1;
    const slot = CP.slots.find((s) => s.k === "top");
    const seen = new Set();
    slot.opts.forEach((q, i) => {
      const id = D.g.parts[cpId("top", i)] ? cpId("top", i) : "top@" + q.k;
      const p = cpPart(D, id);
      if (!p || !p.ti) return;
      for (const ti of p.ti) {
        if (SKIP.has(ti) || seen.has(ti)) continue;
        seen.add(ti);
        const t = cpTile(D, ti);
        if (!t || done.has(t)) continue;
        done.add(t);
        crisp(t, OPT);
      }
    });
  };
  const files0 = cpFiles;
  cpFiles = () => files0().then((D) => (run(D), D));
})();
