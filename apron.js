// apron.js: the Bloody Habit apron is its own accessory (Accessories > Extra), worn over any outfit.
// The apron was painted onto the Bloody habit top (top7, tile 50, green in the mask). Here the top gets a copy of that
// tile with the apron painted out, and the apron becomes a thin shell of the same cloth that only shows the apron.
"use strict";
(() => {
  // new slot at the very end, so every saved code keeps its letters
  CP.slots.push(
    { k: "apron", n: "Apron", t: "part", opts: [{ k: "none", n: "Nothing" }, { k: "habit", n: "Bloody Habit apron" }] },
    ...[1, 2].map((i) => ({ k: "apron_" + i, n: i > 1 ? "Secondary" : "Primary", t: "own", of: "apron", opts: CP.slots.find((q) => q.k === "top_1").opts })),
  );
  CP_OWN.push("apron");
  const AP = CP.slots.length - 3; // where the apron letter sits in a code
  const habitTop = CP.slots.find((q) => q.k === "top").opts.findIndex((o) => o.k === "habit");
  // a girl saved before the apron was separate (code starts with a) keeps it on when she wears the Bloody habit
  const parse0 = cpParse;
  cpParse = (c) => {
    const o = parse0(c);
    if (o && typeof c === "string" && c[0] === "a" && o.top === habitTop) o.apron = 1;
    return o;
  };
  const fix0 = cpFix;
  cpFix = (s) => {
    const o = fix0(s);
    if (s && s.apron === undefined && o.top === habitTop) o.apron = 1;
    return o;
  };
  for (const p of CPRESETS) {
    if (p.s.top === habitTop) p.s.apron = 1;
    p.c = cpCode(p.s);
  }
  if (typeof CP_BAKED !== "undefined") for (const k in CP_BAKED) if (CP_BAKED[k].top === "habit" && CP_BAKED[k].apron === undefined) CP_BAKED[k].apron = "habit";

  const split = (D) => {
    if (D.apronSplit) return;
    D.apronSplit = 1;
    const src = cpPart(D, "top7");
    if (!src || !src.n) return;
    const li = src.ti.indexOf(50);
    if (li < 0) return;
    const t = cpTile(D, 50),
      { w, h } = t;
    // the apron: green in the mask, plus the dark outline drawn around it
    let grow = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) if (t.m[i * 4 + 1] > 110) grow[i] = 1;
    for (let s = 0; s < 7; s++) {
      const nx = grow.slice();
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (grow[i] || t.c[i * 4] > 92) continue;
          if ((x && grow[i - 1]) || (x < w - 1 && grow[i + 1]) || (y && grow[i - w]) || (y < h - 1 && grow[i + w])) nx[i] = 1;
        }
      grow = nx;
    }
    // the apron keeps its own outline; the cloth under it is repainted from the habit cloth around it
    const apronGrow = grow.slice();
    const dil = (a) => {
      const nx = a.slice();
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (a[i]) continue;
          if ((x && a[i - 1]) || (x < w - 1 && a[i + 1]) || (y && a[i - w]) || (y < h - 1 && a[i + w])) nx[i] = 1;
        }
      return nx;
    };
    for (let s = 0; s < 4; s++) grow = dil(grow);
    const clothC = new Uint8ClampedArray(t.c),
      clothM = new Uint8ClampedArray(t.m);
    // low-frequency shading, filled smoothly across the hole
    const blur = (src, r) => {
      const tmp = new Float32Array(w * h * 4),
        out = new Float32Array(w * h * 4);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          for (let k = 0; k < 4; k++) {
            let s = 0,
              n = 0;
            for (let d = -r; d <= r; d++) {
              const xx = Math.min(w - 1, Math.max(0, x + d));
              s += src[(y * w + xx) * 4 + k];
              n++;
            }
            tmp[(y * w + x) * 4 + k] = s / n;
          }
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          for (let k = 0; k < 4; k++) {
            let s = 0,
              n = 0;
            for (let d = -r; d <= r; d++) {
              const yy = Math.min(h - 1, Math.max(0, y + d));
              s += tmp[(yy * w + x) * 4 + k];
              n++;
            }
            out[(y * w + x) * 4 + k] = s / n;
          }
      return out;
    };
    const lowC = blur(t.c, 4),
      lowM = blur(t.m, 3);
    const fillLow = (low) => {
      const f = new Float32Array(low);
      let sr = 0,
        sg = 0,
        sb = 0,
        sa = 0,
        n = 0;
      for (let i = 0; i < w * h; i++)
        if (!grow[i]) {
          sr += low[i * 4];
          sg += low[i * 4 + 1];
          sb += low[i * 4 + 2];
          sa += low[i * 4 + 3];
          n++;
        }
      const mean = [sr / n, sg / n, sb / n, sa / n];
      for (let i = 0; i < w * h; i++) if (grow[i]) for (let k = 0; k < 4; k++) f[i * 4 + k] = mean[k];
      // coarse passes first, then fine ones
      for (const [step, iters] of [
        [8, 80],
        [4, 80],
        [2, 60],
        [1, 120],
      ]) {
        for (let it = 0; it < iters; it++)
          for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
              const i = y * w + x;
              if (!grow[i]) continue;
              for (let k = 0; k < 4; k++) {
                let s = 0,
                  c = 0;
                if (x >= step) (s += f[(i - step) * 4 + k]), c++;
                if (x + step < w) (s += f[(i + step) * 4 + k]), c++;
                if (y >= step) (s += f[(i - step * w) * 4 + k]), c++;
                if (y + step < h) (s += f[(i + step * w) * 4 + k]), c++;
                if (c) f[i * 4 + k] = s / c;
              }
            }
      }
      return f;
    };
    const fC = fillLow(lowC),
      fM = fillLow(lowM);
    const cloth = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) cloth[i] = !grow[i] && t.m[i * 4] > 230 && t.m[i * 4 + 1] < 30 && t.c[i * 4] > 100 ? 1 : 0;
    for (let y = 0; y < h; y++) {
      let h0 = -1,
        h1 = -1;
      for (let x = 0; x < w; x++)
        if (grow[y * w + x]) {
          if (h0 < 0) h0 = x;
          h1 = x;
        }
      if (h0 < 0) continue;
      const left = [],
        right = [];
      for (let x = 0; x < h0; x++) if (cloth[y * w + x]) left.push(x);
      for (let x = h1 + 1; x < w; x++) if (cloth[y * w + x]) right.push(x);
      const any = [];
      for (let x = 0; x < w; x++) if (!grow[y * w + x]) any.push(x);
      for (let x = h0; x <= h1; x++) {
        const i = y * w + x;
        if (!grow[i]) continue;
        let best = null;
        if (left.length) {
          const edge = left[left.length - 1],
            lo = left[0],
            hi = left[left.length - 1];
          let sx = 2 * edge - x;
          for (let q = 0; q < 8 && (sx < lo || sx > hi); q++) {
            if (sx < lo) sx = lo + (lo - sx);
            if (sx > hi) sx = hi - (sx - hi);
          }
          best = [x - edge, Math.round(sx)];
        }
        if (right.length) {
          const edge = right[0],
            lo = right[0],
            hi = right[right.length - 1];
          let sx = 2 * edge - x;
          for (let q = 0; q < 8 && (sx < lo || sx > hi); q++) {
            if (sx > hi) sx = hi - (sx - hi);
            if (sx < lo) sx = lo + (lo - sx);
          }
          if (!best || edge - x < best[0]) best = [edge - x, Math.round(sx)];
        }
        let sx = best ? best[1] : x;
        sx = Math.max(0, Math.min(w - 1, sx));
        if (!cloth[y * w + sx]) {
          const pool = left.concat(right);
          const use = pool.length ? pool : any;
          if (use.length) sx = use.reduce((a, b) => (Math.abs(b - sx) < Math.abs(a - sx) ? b : a), use[0]);
        }
        const j = y * w + sx;
        for (let k = 0; k < 4; k++) {
          clothC[i * 4 + k] = fC[i * 4 + k] + (t.c[j * 4 + k] - lowC[j * 4 + k]);
          clothM[i * 4 + k] = fM[i * 4 + k] + (t.m[j * 4 + k] - lowM[j * 4 + k]);
        }
      }
    }

    const aprC = new Uint8ClampedArray(t.c);
    for (let i = 0; i < w * h; i++) if (!apronGrow[i]) aprC[i * 4 + 3] = 0;
    const nT = D.g.tiles.length;
    D.g.tiles.push([0, 0, w, h], [0, 0, w, h]);
    D.tiles[nT] = { w, h, c: clothC, m: clothM };
    D.tiles[nT + 1] = { w, h, c: aprC, m: new Uint8Array(t.m) };
    // the top without its apron
    src.ti = src.ti.slice();
    src.ti[li] = nT;
    // the apron: the habit's own cloth, pushed out a hair, cut down to the apron
    const P = new Float32Array(src.P.length),
      N = src.N;
    for (let i = 0; i < src.n; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = src.P[i * 3 + k] + (N[i * 3 + k] / 127) * 0.004;
    const ti = src.ti.slice();
    ti[li] = nT + 1;
    D.parts.apron1 = { n: src.n, P, N, U: src.U, c: src.c, pal: src.pal, b: src.b, I: src.I, tg: src.tg, ti, tk: src.tk, hd: src.hd };
  };
  const files0 = cpFiles;
  cpFiles = () => files0().then((D) => (split(D), D));
})();
