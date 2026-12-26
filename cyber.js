// cyber.js: the name, drawn the way the heel is: a red wireframe with depth, a scan running through it, points of light on the corners
"use strict";
{
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches,
    L = [];
  function build(o) {
    const cs = getComputedStyle(o.e),
      fs = parseFloat(cs.fontSize),
      dpr = Math.min(2, devicePixelRatio || 1),
      pad = fs * 0.5,
      font = `${fs}px Krona, sans-serif`,
      t = o.e.dataset.t.toUpperCase(),
      m = document.createElement("canvas").getContext("2d");
    m.font = font;
    const w = Math.ceil(m.measureText(t).width + pad * 2 + fs * 0.4),
      h = Math.ceil(fs * 1.25 + pad * 2);
    Object.assign(o, { fs, w, h, pad, dpr, key: fs + t + dpr });
    o.c.width = w * dpr;
    o.c.height = h * dpr;
    o.c.style.cssText = `width:${w}px;height:${h}px;left:${-pad}px;top:${-pad}px`;
    const lay = (f) => {
      const c = document.createElement("canvas");
      c.width = w * dpr;
      c.height = h * dpr;
      const x = c.getContext("2d");
      x.scale(dpr, dpr);
      x.font = font;
      x.textBaseline = "alphabetic";
      x.lineJoin = "round";
      f(x);
      return c;
    };
    const X = pad,
      Y = pad + fs * 1.0,
      N = 7,
      dx = fs * 0.026,
      dy = -fs * 0.02;
    // the back of the letters, stepping away
    o.back = lay((x) => {
      for (let i = N; i > 0; i--) {
        x.strokeStyle = `rgba(255,35,64,${0.1 + 0.32 * (1 - i / N)})`;
        x.lineWidth = i === N ? 1.1 : 0.6;
        x.strokeText(t, X + dx * i, Y + dy * i);
      }
      x.globalCompositeOperation = "destination-out";
      x.fillText(t, X, Y);
    });
    // the skin: a net of fine lines, only inside the letters
    o.net = lay((x) => {
      x.strokeStyle = "rgba(255,60,86,.85)";
      x.lineWidth = 0.7;
      x.beginPath();
      for (let y = Y - fs; y < Y + fs * 0.2; y += Math.max(3, fs * 0.06)) x.moveTo(0, y), x.lineTo(w, y);
      for (let a = -h; a < w; a += Math.max(4, fs * 0.085)) x.moveTo(a, Y + fs * 0.2), x.quadraticCurveTo(a + fs * 0.16, Y - fs * 0.4, a + fs * 0.1, Y - fs);
      x.stroke();
      x.globalCompositeOperation = "destination-in";
      x.fillText(t, X, Y);
    });
    o.edge = lay((x) => {
      x.shadowColor = "#ff2340";
      x.shadowBlur = fs * 0.16 * dpr;
      x.strokeStyle = "#ff4058";
      x.lineWidth = Math.max(1.4, fs * 0.03);
      x.strokeText(t, X, Y);
      x.strokeText(t, X, Y);
      x.shadowBlur = 0;
      x.strokeStyle = "#ffd3d9";
      x.lineWidth = Math.max(0.8, fs * 0.012);
      x.strokeText(t, X, Y);
    });
    o.hot = lay((x) => {
      x.fillStyle = "#ffe4e8";
      x.fillText(t, X, Y);
    });
    o.tmp = lay(() => {});
  }
  function draw(o, s) {
    const x = o.c.getContext("2d"),
      W = o.c.width,
      H_ = o.c.height,
      u = RM ? 0.4 : (s * 0.22) % 1.5,
      sx = (u * 1.25 - 0.12) * W,
      bw = o.fs * 0.9 * o.dpr;
    x.clearRect(0, 0, W, H_);
    x.globalAlpha = 1;
    x.drawImage(o.back, Math.sin(s * 0.7) * 2 * o.dpr, 0);
    x.globalAlpha = 0.8 + 0.12 * Math.sin(s * 3.1);
    x.drawImage(o.net, 0, 0);
    x.globalAlpha = Math.sin(s * 41) > 0.985 ? 0.55 : 1;
    x.drawImage(o.edge, 0, 0);
    // the scan: the letters go solid where it passes
    const q = o.tmp.getContext("2d");
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalCompositeOperation = "copy";
    const g = q.createLinearGradient(sx - bw, 0, sx, 0);
    g.addColorStop(0, "rgba(255,35,64,0)");
    g.addColorStop(0.75, "rgba(255,35,64,.5)");
    g.addColorStop(1, "rgba(255,225,230,.95)");
    q.fillStyle = g;
    q.fillRect(sx - bw, 0, bw, H_);
    q.globalCompositeOperation = "destination-in";
    q.drawImage(o.hot, 0, 0);
    x.globalAlpha = 1;
    x.drawImage(o.tmp, 0, 0);
    if (sx > 0 && sx < W) {
      x.fillStyle = "rgba(255,60,84,.75)";
      x.fillRect(sx, H_ * 0.12, Math.max(1, o.dpr), H_ * 0.76);
    }
  }
  let last = 0;
  function tick(t) {
    requestAnimationFrame(tick);
    if (t - last < 32) return;
    last = t;
    for (const o of L) {
      if (!o.e.isConnected || !o.e.offsetParent) continue;
      const k = parseFloat(getComputedStyle(o.e).fontSize) + o.e.dataset.t.toUpperCase() + Math.min(2, devicePixelRatio || 1);
      if (o.key !== k) build(o);
      else if (RM && o.done) continue;
      draw(o, t / 1000);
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
  const rdy = () => document.fonts.load("40px Krona").then(go, go);
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", () => setTimeout(rdy)) : rdy();
}
