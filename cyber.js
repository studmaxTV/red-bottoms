// cyber.js: the name. It gets signed in blood, by something sharp, and the light on it is not steady
"use strict";
{
  // the wear on the headings
  document.body.insertAdjacentHTML(
    "beforeend",
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="worn" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".05 .11" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".34 .42" numOctaves="3" seed="9" result="g"/><feColorMatrix in="g" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -8 0 0 0 5.5" result="h"/><feComposite in="d" in2="h" operator="in"/></filter></svg>',
  );
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches,
    L = [],
    hash = (x, y) => {
      const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return s - Math.floor(s);
    },
    ns = (x, y) => {
      const i = Math.floor(x),
        j = Math.floor(y),
        u = x - i,
        v = y - j,
        a = u * u * (3 - 2 * u),
        b = v * v * (3 - 2 * v);
      return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
    },
    cv = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  function build(o) {
    const fs = parseFloat(getComputedStyle(o.e).fontSize),
      dpr = Math.min(2, devicePixelRatio || 1),
      F = fs * dpr,
      t = o.e.dataset.t,
      m = cv(8, 8).getContext("2d");
    m.font = `${F}px Sign, cursive`;
    const b = m.measureText(t),
      pad = Math.ceil(F * 0.24),
      tw = Math.ceil(b.actualBoundingBoxLeft + b.actualBoundingBoxRight),
      up = Math.ceil(b.actualBoundingBoxAscent),
      dn = Math.ceil(b.actualBoundingBoxDescent),
      w = tw + pad * 2 + Math.ceil(F * 0.16),
      h = up + dn + pad * 2 + Math.ceil(F * 0.2),
      X = pad + b.actualBoundingBoxLeft,
      Y = pad + up,
      c = cv(w, h),
      x = c.getContext("2d", { willReadFrequently: true });
    x.font = m.font;
    x.fillStyle = "#fff";
    x.strokeStyle = "#fff";
    x.lineWidth = F * 0.008;
    x.lineJoin = "round";
    x.fillText(t, X, Y);
    x.strokeText(t, X, Y);
    // the flourish: out of the last letter, back under the name like the arch of a shoe, and down into a heel
    const y0 = Y + F * 0.13,
      xe = pad + tw,
      k = (P, q) => {
        x.beginPath();
        x.moveTo(...P[0]);
        x.bezierCurveTo(...P[1], ...P[2], ...P[3]);
        x.bezierCurveTo(...q[0], ...q[1], ...P[0]);
        x.fill();
      };
    k([[xe + F * 0.08, Y - F * 0.1], [xe - F * 0.2, y0 + F * 0.1], [X + tw * 0.45, y0 - F * 0.12], [X + tw * 0.13, y0 + F * 0.03]], [[X + tw * 0.45, y0 - F * 0.075], [xe - F * 0.2, y0 + F * 0.15]]);
    x.beginPath();
    x.moveTo(X + tw * 0.125, y0 + F * 0.012);
    x.lineTo(X + tw * 0.165, y0 + F * 0.008);
    x.lineTo(X + tw * 0.135, y0 + F * 0.3);
    x.lineTo(X + tw * 0.13, y0 + F * 0.3);
    x.fill();
    // blood does not hold a clean edge: push every pixel about, eat holes, let a few places run
    const S = x.getImageData(0, 0, w, h),
      D = x.createImageData(w, h),
      a = F * 0.02,
      run = Array.from({ length: w }, (_, i) => Math.max(0, ns(i / (F * 0.035), 3) - 0.8) * F * 1.1);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const u = i / (F * 0.05),
          v = j / (F * 0.05),
          sx = Math.round(i + (ns(u, v) - 0.5) * a + (ns(u * 4, v * 4) - 0.5) * a * 0.9),
          sy = Math.round(j + (ns(u + 40, v + 9) - 0.5) * a + (ns(u * 4 + 7, v * 4) - 0.5) * a * 0.9);
        let q = sx >= 0 && sy >= 0 && sx < w && sy < h ? S.data[(sy * w + sx) * 4 + 3] / 255 : 0;
        if (q < 0.5 && run[i] > 1)
          for (let r = 1; r < run[i]; r += 2)
            if (j - r >= 0 && S.data[((j - r) * w + i) * 4 + 3] > 200) {
              q = 0.85 * (1 - r / run[i]) + 0.1;
              break;
            }
        const e = ns(i / (F * 0.012), j / (F * 0.012)) * 0.6 + ns(i / (F * 0.05) + 9, j / (F * 0.03)) * 0.4;
        q *= Math.min(1, Math.max(0.12, (e - 0.2) * 5));
        const n = ns(i / (F * 0.12), j / (F * 0.12)),
          p = (j * w + i) * 4;
        D.data[p] = 150 + n * 80;
        D.data[p + 1] = 8 + n * 14;
        D.data[p + 2] = 18 + n * 16;
        D.data[p + 3] = q * 255;
      }
    x.putImageData(D, 0, 0);
    Object.assign(o, { im: c, w, h, F, pad, t0: performance.now() });
    o.c.width = w;
    o.c.height = h;
    o.c.style.cssText = `width:${w / dpr}px;height:${h / dpr}px;left:${-pad / dpr}px;top:${-pad / dpr}px`;
    o.e.style.width = tw / dpr + "px";
    o.e.style.height = (up + dn + F * 0.16) / dpr + "px";
    // the stroke is slanted, so the edge of the writing is too
    o.mask = cv(w, h);
  }
  function draw(o, now) {
    const x = o.c.getContext("2d"),
      { w, h, F, im } = o,
      s = now / 1000,
      u = RM ? 1 : Math.min(1, (now - o.t0) / 1500),
      e = 1 - (1 - u) ** 2;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = "copy";
    x.globalAlpha = 1;
    x.fillStyle = "#0000";
    x.fillRect(0, 0, 1, 1);
    x.globalCompositeOperation = "source-over";
    let src = im;
    if (u < 1) {
      const m = o.mask.getContext("2d"),
        X = -h * 0.5 + e * (w + h);
      m.globalCompositeOperation = "copy";
      m.fillStyle = "#fff";
      m.beginPath();
      m.moveTo(-h, 0), m.lineTo(X + h * 0.4, 0), m.lineTo(X - h * 0.1, h), m.lineTo(-h, h), m.fill();
      m.globalCompositeOperation = "source-in";
      m.drawImage(im, 0, 0);
      src = o.mask;
    }
    const f = Math.floor(s * 14),
      bad = !RM && hash(f, 2) > 0.955,
      dim = RM ? 1 : 0.9 + 0.1 * ns(s * 2.2, 1) - (hash(Math.floor(s * 22), 5) > 0.97 ? 0.35 : 0);
    // something else signed it too, a little to the side
    x.globalAlpha = 0.22 * dim;
    x.drawImage(src, Math.sin(s * 0.6) * F * 0.018 + F * 0.012, Math.cos(s * 0.43) * F * 0.012 - F * 0.01);
    x.globalAlpha = dim;
    x.shadowColor = "#6d0610";
    x.shadowBlur = F * 0.09;
    if (!bad) x.drawImage(src, 0, 0);
    else
      for (let y = 0; y < h; ) {
        const n = Math.ceil(F * (0.02 + hash(y, f) * 0.12));
        x.drawImage(src, 0, y, w, n, (hash(f, y) - 0.5) * F * 0.09, y, w, n);
        y += n;
      }
    x.shadowBlur = 0;
  }
  let last = 0;
  function tick(t) {
    requestAnimationFrame(tick);
    if (t - last < 40) return;
    last = t;
    for (const o of L) {
      if (!o.e.isConnected || !o.e.offsetParent) {
        o.off = 1;
        continue;
      }
      const k = parseFloat(getComputedStyle(o.e).fontSize) + o.e.dataset.t + Math.min(2, devicePixelRatio || 1);
      if (o.key !== k) (build(o), (o.key = k));
      else if (RM && o.done) continue;
      draw(o, performance.now());
      o.done = 1;
    }
  }
  const go = () => {
    for (const e of document.querySelectorAll(".ttl")) {
      e.dataset.t = e.textContent;
      const c = document.createElement("canvas");
      c.setAttribute("aria-hidden", "true");
      e.append(c);
      L.push({ e, c });
    }
    requestAnimationFrame(tick);
  };
  const rdy = () => document.fonts.load("40px Sign").then(go, go);
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", () => setTimeout(rdy)) : rdy();
}
