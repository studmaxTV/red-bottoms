// maps.js: tiled-box level kit, ink textures, four maps, collision
"use strict";
// the KS mark on any canvas texture: once it has loaded it replaces whatever is there
function ksMark(get, edge, fill, bg) {
  const im = new Image();
  im.onload = () => {
    const tex = get(),
      c = tex.image,
      x = c.getContext("2d"),
      h = c.height * 0.94,
      w = (h * im.width) / im.height,
      dye = (c0) => {
        const q = document.createElement("canvas");
        q.width = im.width;
        q.height = im.height;
        const y = q.getContext("2d");
        y.drawImage(im, 0, 0);
        y.globalCompositeOperation = "source-in";
        y.fillStyle = c0;
        y.fillRect(0, 0, q.width, q.height);
        return q;
      },
      wh = dye(edge);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 1;
    x.shadowBlur = 0;
    x.clearRect(0, 0, c.width, c.height);
    if (bg) {
      x.fillStyle = bg;
      x.fillRect(0, 0, c.width, c.height);
      x.shadowColor = edge;
      x.shadowBlur = 14;
    }
    x.translate(c.width / 2, c.height / 2);
    if (!edge) {
      // sprayed on: haze round it, thick paint, thin spots, and what ran down
      x.rotate(-0.05);
      const h2 = h * 0.8, w2 = w * 0.8, top = -h2 / 2 - h * 0.08, d = dye(fill);
      x.shadowColor = fill; x.shadowBlur = 9; x.globalAlpha = 0.5;
      x.drawImage(d, -w2 / 2, top, w2, h2);
      x.shadowBlur = 0; x.globalAlpha = 1;
      for (const [a, b] of [[0.7, 0], [-0.7, 0], [0, 0.7], [0, 0]]) x.drawImage(d, -w2 / 2 + a, top + b, w2, h2);
      const im2 = x.getImageData(0, 0, c.width, c.height), p = im2.data;
      let q = 7;
      const rn = () => (q = (q * 16807) % 2147483647) / 2147483647;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.fillStyle = fill;
      for (let i = 0; i < 15; i++) {
        const a = Math.floor(rn() * c.width);
        let b = c.height - 1;
        while (b > 0 && p[(b * c.width + a) * 4 + 3] < 200) b--;
        if (b < c.height * 0.35) continue;
        const l = 5 + rn() * c.height * 0.24, r = 0.9 + rn() * 0.9;
        x.fillRect(a - r / 2, b - 2, r, l);
        x.beginPath(); x.arc(a, b - 2 + l, r * 0.95, 0, 7); x.fill();
      }
      for (let i = 0; i < 90; i++) { x.globalAlpha = 0.25 + rn() * 0.5; const a = c.width / 2 + (rn() - 0.5) * w * 1.25, b = c.height / 2 + (rn() - 0.5) * h; x.fillRect(a, b, 1 + rn() * 1.3, 1 + rn() * 1.3); }
      x.globalAlpha = 1;
      tex.needsUpdate = true;
      return;
    }
    if (!bg) x.rotate(-0.05);
    for (let a = 0; a < 8; a++) x.drawImage(wh, -w / 2 + Math.cos(a * 0.785) * 2.4, -h / 2 + Math.sin(a * 0.785) * 2.4, w, h);
    x.shadowBlur = 0;
    x.drawImage(dye(fill), -w / 2, -h / 2, w, h);
    x.setTransform(1, 0, 0, 1, 0, 0);
    tex.needsUpdate = true;
  };
  im.src = "ks.webp?v=71";
}
const W = { col: [], ramps: [], lamps: [], q: {}, obj: null, cars: [], chains: [], tex: null, map: null };
const cvs = (w, h, f) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d");
  f(x, w, h);
  return c;
};
const ctex = (c, rep = true) => {
  const t = new T3.CanvasTexture(c);
  t.flipY = true;
  t.magFilter = T3.NearestFilter;
  t.minFilter = T3.NearestMipmapLinearFilter;
  if (rep) t.wrapS = t.wrapT = T3.RepeatWrapping;
  return t;
};
let _s = 7;
const sr = (a = 1, b) => {
    _s = (_s * 16807) % 2147483647;
    const r = _s / 2147483647;
    return b === undefined ? r * a : a + r * (b - a);
  },
  sp = (a) => a[(sr() * a.length) | 0];
const speck = (x, w, h, n, cs, s = 2) => {
  for (let i = 0; i < n; i++) {
    x.fillStyle = sp(cs);
    x.fillRect(sr(w) | 0, sr(h) | 0, (1 + sr(s)) | 0, (1 + sr(s)) | 0);
  }
};
const INK = "#06030a";
// wobbly ink line
const il = (x, a, b, c, d, w = 2) => {
  x.strokeStyle = INK;
  x.lineWidth = w;
  x.beginPath();
  x.moveTo(a, b);
  const n = 4;
  for (let i = 1; i <= n; i++) {
    const f = i / n;
    x.lineTo(a + (c - a) * f + (i < n ? sr(-1.2, 1.2) : 0), b + (d - b) * f + (i < n ? sr(-1.2, 1.2) : 0));
  }
  x.stroke();
};
function textures() {
  const T = {};
  const brick = (c, m) =>
    cvs(64, 64, (x, w, h) => {
      x.fillStyle = m;
      x.fillRect(0, 0, w, h);
      for (let r = 0; r < 8; r++)
        for (let i = -1; i < 4; i++) {
          const k = sr(0.7, 1.2);
          x.fillStyle = `rgb(${(c[0] * k) | 0},${(c[1] * k) | 0},${(c[2] * k) | 0})`;
          x.fillRect(i * 16 + (r % 2) * 8 + 1, r * 8 + 1, (15 - sr(2)) | 0, 7);
          if (sr() < 0.25) {
            x.fillStyle = "rgba(255,255,255,.10)";
            x.fillRect(i * 16 + (r % 2) * 8 + 2, r * 8 + 1, 9, 1);
          }
          if (sr() < 0.18) {
            x.fillStyle = INK;
            x.fillRect((i * 16 + (r % 2) * 8 + 4 + sr(6)) | 0, r * 8 + 3, 4, 1);
            x.fillRect((i * 16 + (r % 2) * 8 + 6 + sr(4)) | 0, r * 8 + 5, 3, 1);
          }
        }
    });
  T.brick = brick([92, 82, 122], INK);
  T.brick2 = brick([70, 62, 98], INK);
  T.brickB = brick([112, 122, 164], "#0a0814");
  const stone = (c, m) =>
    cvs(64, 64, (x, w, h) => {
      x.fillStyle = m;
      x.fillRect(0, 0, w, h);
      for (let r = 0; r < 4; r++) {
        let a = -sr(12) | 0;
        while (a < 64) {
          const l = (14 + sr(14)) | 0,
            k = sr(0.74, 1.16);
          x.fillStyle = `rgb(${(c[0] * k) | 0},${(c[1] * k) | 0},${(c[2] * k) | 0})`;
          x.fillRect(a + 1, r * 16 + 1, l - 2, 14);
          x.fillStyle = "rgba(255,255,255,.13)";
          x.fillRect(a + 2, r * 16 + 1, l - 5, 1);
          x.fillStyle = "rgba(0,0,0,.28)";
          x.fillRect(a + 1, r * 16 + 12, l - 2, 3);
          if (sr() < 0.4)
            for (let i = 0; i < 3; i++) {
              x.fillStyle = INK;
              x.fillRect(a + 3 + i * 3, r * 16 + 5 + i, 1, 4);
            }
          a += l;
        }
      }
    });
  T.stone = stone([104, 100, 124], INK);
  T.bone = stone([176, 166, 144], "#1a1210");
  T.dark = stone([46, 42, 60], INK);
  T.conc = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#777392";
    x.fillRect(0, 0, w, h);
    speck(x, w, h, 220, ["#6a6684", "#837fa0", "#5e5a76"], 5);
    il(x, 0, 0, 64, 0, 3);
    il(x, 0, 0, 0, 64, 3);
    il(x, 20, 64, 34, 40, 1);
    il(x, 34, 40, 30, 28, 1);
  });
  T.tar = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#2b2738";
    x.fillRect(0, 0, w, h);
    speck(x, w, h, 260, ["#231f2f", "#353047", "#1b1824"], 5);
    for (let i = 0; i < 64; i += 16) il(x, 0, i, 64, i, 1);
  });
  T.tile = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#2a2140";
    x.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++)
      for (let c = -1; c < 9; c++) {
        x.fillStyle = sp(["#33294f", "#2a2142", "#3b3059", "#241c38"]);
        const a = c * 8 + (r % 2) * 4;
        x.fillRect(a, r * 8, 8, 7);
        x.fillStyle = INK;
        x.fillRect(a, r * 8, 1, 8);
        x.fillRect(a, r * 8 + 7 - (c & 1), 8, 1);
      }
  });
  T.cob = cvs(64, 64, (x, w, h) => {
    x.fillStyle = INK;
    x.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++)
      for (let c = -1; c < 8; c++) {
        const k = sr(0.7, 1.15);
        x.fillStyle = `rgb(${(74 * k) | 0},${(70 * k) | 0},${(100 * k) | 0})`;
        x.beginPath();
        x.ellipse(c * 9 + (r % 2) * 4.5 + 4, r * 8 + 4, 3.9, 3.3, sr(-0.3, 0.3), 0, 7);
        x.fill();
      }
  });
  T.metal = cvs(32, 32, (x, w, h) => {
    x.fillStyle = "#4a4760";
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 32; i += 8) il(x, 0, i, 32, i, 1.5);
    x.fillStyle = "rgba(255,255,255,.14)";
    x.fillRect(0, 2, 32, 1);
    speck(x, w, h, 20, ["#5a2233", "#34324a"], 3);
  });
  T.grate = cvs(32, 32, (x) => {
    x.fillStyle = "#0c0914";
    for (let i = 0; i < 32; i += 4) {
      x.fillRect(0, i, 32, 2);
      x.fillRect(i, 0, 1, 32);
    }
  });
  T.fence = cvs(64, 64, (x) => {
    x.fillStyle = "#07050c";
    for (let i = 3; i < 64; i += 8) {
      x.fillRect(i, 8, 2, 56);
      x.beginPath();
      x.moveTo(i - 2, 9);
      x.lineTo(i + 1, 0);
      x.lineTo(i + 4, 9);
      x.fill();
    }
    x.fillRect(0, 14, 64, 3);
    x.fillRect(0, 54, 64, 3);
  });
  T.hedge = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#100c18";
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      x.strokeStyle = sp(["#2b2440", "#1c172b", "#3a3054"]);
      x.lineWidth = 2;
      const a = sr(64),
        b = sr(64);
      x.beginPath();
      x.moveTo(a, b);
      x.quadraticCurveTo(a + sr(-9, 9), b - 8, a + sr(-10, 10), b - 12);
      x.stroke();
    }
  });
  T.hedge2 = T.hedge;
  T.wood = cvs(64, 64, (x, w, h) => {
    for (let i = 0; i < 4; i++) {
      x.fillStyle = sp(["#3a2530", "#44303a", "#31202b"]);
      x.fillRect(0, i * 16, 64, 16);
      il(x, 0, i * 16, 64, i * 16, 2);
      il(x, sr(40), i * 16 + 7, sr(30, 64), i * 16 + 8, 1);
    }
  });
  // crooked windows, yellow light to guide the eye
  const pane = (x, lit, ar, w = 48, h = 48) => {
    x.fillStyle = INK;
    x.beginPath();
    const o = () => sr(-2, 2);
    x.moveTo(4 + o(), h - 3);
    if (ar) {
      x.lineTo(5, 18);
      x.quadraticCurveTo(w / 2, -9, w - 5, 18);
    } else {
      x.lineTo(5 + o(), 4 + o());
      x.lineTo(w - 5 + o(), 4 + o());
    }
    x.lineTo(w - 4 + o(), h - 3);
    x.closePath();
    x.fill();
    x.save();
    x.clip();
    x.translate(w * 0.5, h * 0.5);
    x.scale(0.8, 0.82);
    x.translate(-w * 0.5, -h * 0.5);
    x.beginPath();
    x.moveTo(5, h - 4);
    if (ar) {
      x.lineTo(6, 19);
      x.quadraticCurveTo(w / 2, -6, w - 6, 19);
    } else {
      x.lineTo(6, 5);
      x.lineTo(w - 6, 5);
    }
    x.lineTo(w - 5, h - 4);
    x.closePath();
    x.fillStyle = lit ? lit[0] : "#1a1530";
    x.fill();
    if (lit) {
      x.clip();
      x.fillStyle = lit[1];
      x.fillRect(0, h * 0.55, w, h);
      x.fillRect(0, 0, w * 0.24, h);
    } else {
      x.clip();
      x.strokeStyle = "#4d4680";
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(4, 30);
      x.lineTo(24, 4);
      x.stroke();
    }
    x.restore();
    il(x, w / 2 + o(), 3, w / 2 + o(), h - 3, 3);
    il(x, 4, h * 0.45 + o(), w - 4, h * 0.45 + o(), 3);
  };
  const win = (l, a) => cvs(48, 48, (x) => pane(x, l, a));
  T.win = win();
  T.winL = win(["#ffd95a", "#e8932a"]);
  T.winA = win(null, 1);
  T.winAL = win(["#ffd95a", "#e8932a"], 1);
  T.winB = win(["#8f8cff", "#4a3cae"]);
  T.winP = win(["#ff3a5c", "#a00f2c"]);
  T.slit = T.winA;
  // stained glass, red
  T.glass = cvs(64, 128, (x, w, h) => {
    x.fillStyle = INK;
    x.beginPath();
    x.moveTo(2, 126);
    x.lineTo(2, 44);
    x.quadraticCurveTo(4, 14, 32, 0);
    x.quadraticCurveTo(60, 14, 62, 44);
    x.lineTo(62, 126);
    x.fill();
    x.fillStyle = "#ff1a34";
    x.beginPath();
    x.moveTo(7, 122);
    x.lineTo(7, 46);
    x.quadraticCurveTo(10, 20, 32, 8);
    x.quadraticCurveTo(54, 20, 57, 46);
    x.lineTo(57, 122);
    x.fill();
    x.fillStyle = "#b8001a";
    for (let i = 0; i < 16; i++) x.fillRect(7 + sr(44), 20 + sr(94), 6 + sr(6), 8 + sr(8));
    il(x, 32, 6, 32, 124, 4);
    for (const y of [48, 74, 100]) il(x, 6, y, 58, y, 3);
    for (let y = 48; y < 122; y += 13) {
      il(x, 7, y, 20, y + 13, 1.5);
      il(x, 20, y, 7, y + 13, 1.5);
      il(x, 44, y, 57, y + 13, 1.5);
      il(x, 57, y, 44, y + 13, 1.5);
    }
    x.strokeStyle = INK;
    x.lineWidth = 3;
    for (const [a, b] of [
      [32, 22],
      [24, 34],
      [40, 34],
    ]) {
      x.beginPath();
      x.arc(a, b, 6, 0, 7);
      x.stroke();
    }
  });
  T.rose = cvs(128, 128, (x) => {
    x.fillStyle = INK;
    x.beginPath();
    x.arc(64, 64, 63, 0, 7);
    x.fill();
    x.fillStyle = "#ff1a34";
    x.beginPath();
    x.arc(64, 64, 56, 0, 7);
    x.fill();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      il(x, 64, 64, 64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58, 4);
      x.strokeStyle = INK;
      x.lineWidth = 4;
      x.beginPath();
      x.arc(64 + Math.cos(a + 0.26) * 42, 64 + Math.sin(a + 0.26) * 42, 10, 0, 7);
      x.stroke();
    }
    x.fillStyle = INK;
    x.beginPath();
    x.arc(64, 64, 22, 0, 7);
    x.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      x.fillStyle = i % 2 ? "#ff1a34" : "#ffb08a";
      x.beginPath();
      x.ellipse(64 + Math.cos(a) * 11, 64 + Math.sin(a) * 11, 7, 4, a, 0, 7);
      x.fill();
    }
    x.fillStyle = "#ffd95a";
    x.beginPath();
    x.arc(64, 64, 4, 0, 7);
    x.fill();
  });
  T.door = cvs(64, 64, (x) => {
    x.fillStyle = INK;
    x.fillRect(0, 0, 64, 64);
    x.fillStyle = "#ffd95a";
    x.fillRect(6, 8, 24, 54);
    x.fillRect(34, 8, 24, 54);
    x.fillStyle = "#e8932a";
    x.fillRect(6, 38, 24, 24);
    x.fillRect(34, 38, 24, 24);
    il(x, 6, 36, 58, 34, 3);
    il(x, 18, 8, 18, 62, 2);
    il(x, 46, 8, 46, 62, 2);
  });
  T.gate = cvs(64, 96, (x) => {
    x.fillStyle = INK;
    x.beginPath();
    x.moveTo(0, 96);
    x.lineTo(0, 40);
    x.quadraticCurveTo(4, 8, 32, 0);
    x.quadraticCurveTo(60, 8, 64, 40);
    x.lineTo(64, 96);
    x.fill();
    x.fillStyle = "#3a2530";
    x.beginPath();
    x.moveTo(5, 96);
    x.lineTo(5, 42);
    x.quadraticCurveTo(10, 14, 32, 7);
    x.quadraticCurveTo(54, 14, 59, 42);
    x.lineTo(59, 96);
    x.fill();
    for (let i = 12; i < 60; i += 10) il(x, i, 8, i, 96, 2);
    il(x, 32, 0, 32, 96, 5);
    x.fillStyle = "#8c88a8";
    for (const y of [44, 74]) x.fillRect(5, y, 54, 4);
    x.fillStyle = "#ff1a34";
    x.fillRect(26, 58, 3, 3);
    x.fillRect(36, 58, 3, 3);
  });
  T.shut = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#3b3650";
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 64; i += 8) il(x, 0, i, 64, i, 2);
  });
  // blood-branch flesh: dithered red on black
  T.flesh = cvs(128, 128, (x, w, h) => {
    x.fillStyle = "#160006";
    x.fillRect(0, 0, w, h);
    const br = (a, b, an, l, k) => {
      for (let i = 0; i < l; i++) {
        an += sr(-0.25, 0.25);
        a += Math.cos(an) * 3;
        b += Math.sin(an) * 3;
        const r = k * (1 - i / l) + 0.6;
        for (let q = 0; q < r * 7; q++) {
          const u = a + sr(-r, r) * 1.5,
            v = b + sr(-r, r) * 1.5,
            d = Math.hypot(u - a, v - b) / r;
          x.fillStyle = d < 0.5 ? sp(["#ff5a48", "#e02a2e", "#ffb08a"]) : sp(["#a8101c", "#7a0614", "#50030e"]);
          x.fillRect(((u + w) % w) | 0, ((v + h) % h) | 0, 1, 1);
        }
        if (sr() < 0.05 && k > 2) br(a, b, an + sp([-1, 1]) * 0.8, l * 0.6, k * 0.6);
      }
    };
    for (let i = 0; i < 9; i++) br(sr(w), sr(h), sr(6.28), 34, sr(2.5, 6));
    speck(x, w, h, 900, ["#3a0009", "#5a0410", "#000"], 1);
  });
  T.pool = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#b80016";
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) {
      x.strokeStyle = sp(["#e8102c", "#7a000e", "#ff4a4a"]);
      x.lineWidth = 2;
      const a = sr(64),
        b = sr(64);
      x.beginPath();
      x.moveTo(a, b);
      x.quadraticCurveTo(a + 9, b - 4, a + 18, b);
      x.stroke();
    }
  });
  T.rub = T.tar;
  T.moss = cvs(128, 128, (x, w, h) => {
    x.fillStyle = "#191426";
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      x.strokeStyle = sp(["#2a2340", "#120e1c", "#352c50", "#221c34"]);
      x.lineWidth = 1.5;
      const a = sr(w),
        b = sr(h);
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(a + sr(-3, 3), b - sr(4, 9));
      x.stroke();
    }
  });
  const sign = (txt, bg, fg) =>
    cvs(256, 64, (x) => {
      x.fillStyle = bg;
      x.fillRect(0, 0, 256, 64);
      x.font = "900 44px Impact,sans-serif";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillStyle = fg;
      x.fillText(txt, 128, 35, 236);
      x.strokeStyle = fg;
      x.lineWidth = 3;
      x.strokeRect(5, 5, 246, 54);
    });
  T.s1 = sign("DEVIL'S CUT", "#1a0206", "#ff3348");
  T.s2 = sign("LIQUOR", "#0c0820", "#b9a8ff");
  T.s3 = sign("BARBER", "#160810", "#ffe2c8");
  T.s4 = sign("24 HR", "#140a02", "#ffc93a");
  T.graf = cvs(256, 96, () => {});
  ksMark(() => T.graf, "", "#e00a22");
  T.eye = cvs(128, 96, (x) => {
    x.fillStyle = "#c01020";
    x.beginPath();
    x.moveTo(4, 52);
    x.quadraticCurveTo(64, -14, 124, 46);
    x.quadraticCurveTo(66, 104, 4, 52);
    x.fill();
    x.fillStyle = "#f0e2d8";
    x.beginPath();
    x.moveTo(16, 51);
    x.quadraticCurveTo(64, 2, 114, 47);
    x.quadraticCurveTo(66, 90, 16, 51);
    x.fill();
    x.fillStyle = "#090206";
    x.beginPath();
    x.arc(65, 46, 24, 0, 7);
    x.fill();
    x.fillStyle = "#fff";
    x.fillRect(56, 34, 6, 6);
    x.fillStyle = "#c01020";
    for (let i = 0; i < 7; i++) x.fillRect(22 + i * 14, 60 - Math.abs(3 - i) * 2, 2, 14 + sr(20));
  });
  T.rug = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#8e0716";
    x.fillRect(0, 0, w, h);
    x.strokeStyle = "#d8a23c";
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(32, 6);
    x.lineTo(58, 32);
    x.lineTo(32, 58);
    x.lineTo(6, 32);
    x.closePath();
    x.stroke();
    x.fillStyle = "#4a020a";
    x.beginPath();
    x.moveTo(32, 16);
    x.lineTo(48, 32);
    x.lineTo(32, 48);
    x.lineTo(16, 32);
    x.fill();
    x.fillStyle = "#d8a23c";
    x.beginPath();
    x.arc(32, 32, 5, 0, 7);
    x.fill();
    speck(x, w, h, 160, ["#6e0410", "#a20c1c"], 2);
  });
  T.road = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#2c2838";
    x.fillRect(0, 0, w, h);
    speck(x, w, h, 420, ["#242030", "#383346", "#1c1826"], 3);
    for (let i = 0; i < 3; i++) {
      let a = sr(64),
        b = sr(64);
      for (let k = 0; k < 4; k++) {
        const c = a + sr(-12, 12),
          d = b + sr(-12, 12);
        il(x, a, b, c, d, 1);
        a = c;
        b = d;
      }
    }
  });
  T.plank = cvs(64, 64, (x, w, h) => {
    for (let i = 0; i < 8; i++) {
      x.fillStyle = sp(["#7a4a30", "#6c3f2a", "#885638"]);
      x.fillRect(i * 8, 0, 8, 64);
      il(x, i * 8, 0, i * 8, 64, 1.5);
      il(x, i * 8 + 4, sr(40), i * 8 + 4, sr(20, 64), 1);
    }
  });
  T.redw = cvs(64, 64, (x, w, h) => {
    x.fillStyle = "#b4121c";
    x.fillRect(0, 0, w, h);
    speck(x, w, h, 140, ["#8e0a14", "#c81e26"], 3);
    il(x, 0, 0, 64, 0, 2);
    for (let i = 0; i < 5; i++) il(x, sr(64), 0, sr(64), 64, 1);
  });
  T.shoji = cvs(64, 64, (x) => {
    x.fillStyle = INK;
    x.fillRect(0, 0, 64, 64);
    x.fillStyle = "#ffcf6a";
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        x.fillStyle = (i + j) % 3 ? "#ffcf6a" : "#f2a63c";
        x.fillRect(i * 16 + 2, j * 16 + 2, 13, 13);
      }
  });
  T.canvas = cvs(128, 128, (x, w, h) => {
    x.fillStyle = "#cfc4b4";
    x.fillRect(0, 0, w, h);
    speck(x, w, h, 300, ["#c2b6a4", "#dcd2c4"], 3);
    x.fillStyle = "#8a0a12";
    for (let i = 0; i < 9; i++) {
      x.beginPath();
      x.arc(sr(w), sr(h), sr(1, 6), 0, 7);
      x.fill();
    }
  });
  T.crowd = cvs(128, 64, (x, w, h) => {
    x.fillStyle = "#0a0610";
    x.fillRect(0, 0, w, h);
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 12; i++) {
        const a = i * 11 + r * 5,
          b = 18 + r * 16;
        x.fillStyle = ["#1a1226", "#241833", "#30203f"][r];
        x.beginPath();
        x.arc(a, b, 5, 0, 7);
        x.fill();
        x.fillRect(a - 7, b + 5, 14, 30);
        if (sr() < 0.5) {
          x.fillStyle = "#ff1f3d";
          x.fillRect(a - 3, b - 1, 2, 2);
          x.fillRect(a + 1, b - 1, 2, 2);
        }
      }
  });
  T.ground = cvs(1024, 1024, groundBlock);
  if (typeof tex2 === "function") tex2(T);
  for (const k in T) if (T[k] instanceof HTMLCanvasElement) T[k] = ctex(T[k], k !== "ground");
  T.hedge2 = T.hedge;
  T.slit = T.winA;
  T.rub = T.tar;
  T._w = WHITE;
  return T;
}
function groundBlock(x) {
  const S = 1024 / 100,
    X = (v) => (v + 50) * S,
    Y = (v) => 1024 - (v + 50) * S,
    R = (a, b, c, d) => x.fillRect(X(a), Y(d), (b - a) * S, (d - c) * S);
  x.fillStyle = "#1b1628";
  x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) {
    x.strokeStyle = sp(["#262038", "#14101e", "#2f2846"]);
    x.lineWidth = 1.5;
    const a = sr(1024),
      b = sr(1024);
    x.beginPath();
    x.moveTo(a, b);
    x.lineTo(a + sr(-3, 3), b - sr(3, 8));
    x.stroke();
  }
  x.save();
  x.beginPath();
  const P = (...a) => {
      x.moveTo(X(a[0]), Y(a[1]));
      for (let i = 2; i < a.length; i += 2) x.lineTo(X(a[i]), Y(a[i + 1]));
      x.closePath();
    },
    V = (c, w, a, b) => P(c - w, a, c - w, b, c + w, b, c + w, a),
    H = (c, w, a, b) => P(a, c - w, b, c - w, b, c + w, a, c + w);
  V(0, 2.2, -36, 34);
  H(0, 1.8, -36, 34);
  H(29, 1.8, -34, 34);
  H(-30, 1.5, -36, 34);
  V(29, 1.6, -32, 30);
  V(-29, 1.6, 0, 30);
  P(-7, 31, -7, 35, 7, 35, 7, 31);
  for (const [cx, cz, w, h] of [
    [0, 0, 2.2, 1.8],
    [0, 29, 2.2, 1.8],
    [0, -30, 2.2, 1.5],
  ])
    for (const a of [1, -1])
      for (const b of [1, -1]) {
        x.moveTo(X(cx), Y(cz));
        x.lineTo(X(cx + a * w), Y(cz + b * (h + 5)));
        x.quadraticCurveTo(X(cx + a * w * 1.1), Y(cz + b * h * 1.1), X(cx + a * (w + 5)), Y(cz + b * h));
        x.closePath();
      }
  x.lineWidth = 7;
  x.strokeStyle = INK;
  x.stroke();
  x.clip();
  x.fillStyle = "#6d6888";
  x.fillRect(0, 0, 1024, 1024);
  speck(x, 1024, 1024, 5000, ["#625d7c", "#787296", "#565170"], 6);
  for (let i = -50; i < 50; i += 2.5) {
    il(x, 0, Y(i), 1024, Y(i), 1.5);
    il(x, X(i), 0, X(i), 1024, 1.5);
  }
  for (let i = 0; i < 40; i++) {
    let a = sr(1024),
      b = sr(1024);
    for (let k = 0; k < 4; k++) {
      const c = a + sr(-16, 16),
        d = b + sr(-16, 16);
      il(x, a, b, c, d, 1);
      a = c;
      b = d;
    }
  }
  x.restore();
  x.fillStyle = "#231f31";
  R(-36, -14, -26, -5);
  for (let i = -36; i <= -14; i += 1.2) il(x, X(i), Y(-26), X(i), Y(-5), 1);
  for (let i = -26; i <= -5; i += 1.2) il(x, X(-36), Y(i), X(-14), Y(i), 1);
  x.fillStyle = "#3c3750";
  R(-14, -4, -26, -5);
  x.save();
  x.translate(X(-9), Y(-15));
  x.lineWidth = 4;
  x.strokeStyle = "#f6ece2";
  x.beginPath();
  x.arc(0, 0, 34, 0, 7);
  x.stroke();
  x.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.8 + Math.PI / 2;
    x[i ? "lineTo" : "moveTo"](Math.cos(a) * 32, Math.sin(a) * 32);
  }
  x.closePath();
  x.strokeStyle = "#ff1f3d";
  x.stroke();
  x.restore();
  x.fillStyle = "#191622";
  R(-50, 50, -46, -34);
  speck(x, 1024, 120, 0, ["#000"]);
  x.fillStyle = "#d8b03a";
  for (let i = -50; i < 50; i += 6) R(i, i + 3, -40.2, -39.9);
  x.fillStyle = "#565170";
  R(-50, 50, -34, -33.4);
  R(-50, 50, -46.5, -46);
  x.fillStyle = "#c9c2d6";
  for (let i = 0; i < 7; i++) R(-3 + i * 0.95, -2.45 + i * 0.95, -45.5, -34.5);
}
// ---------------------------------------------------------------- geometry batching with baked, stepped light
function lightAt(p, n, o) {
  const g = G.sky,
    h = n.y * 0.5 + 0.5;
  o.set(lerp(g.gnd[0], g.sky[0], h), lerp(g.gnd[1], g.sky[1], h), lerp(g.gnd[2], g.sky[2], h));
  const s = Math.max(0, n.x * g.sd[0] + n.y * g.sd[1] + n.z * g.sd[2]);
  o.x += g.sun[0] * s;
  o.y += g.sun[1] * s;
  o.z += g.sun[2] * s;
  for (const L of W.lamps) {
    const dx = L.x - p.x,
      dy = L.y - p.y,
      dz = L.z - p.z,
      d = Math.hypot(dx, dy, dz);
    if (d > L.r) continue;
    const a = (1 - d / L.r) ** 2,
      k = Math.max(0, ((dx * n.x + dy * n.y + dz * n.z) / d) * 0.85 + 0.15) * a * 2.6;
    o.x += L.c[0] * k;
    o.y += L.c[1] * k;
    o.z += L.c[2] * k;
  }
  if (n.y < 0.5 && n.y > -0.5) o.multiplyScalar(0.62 + 0.38 * Math.min(1, Math.max(0, p.y) / 1.6));
  return o;
}
let WARP = null;
const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  nrm = (u, v) => {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
      l = Math.hypot(...n) || 1;
    return n.map((q) => q / l);
  };
function quad(tex, a, u, v, n, uw, vh, o = {}) {
  const q = W.q[tex] || (W.q[tex] = { p: [], n: [], c: [], u: [], i: [] }),
    lu = Math.hypot(...u),
    lv = Math.hypot(...v),
    s = o.cell || 2.4,
    nu = Math.max(1, Math.min(14, Math.ceil(lu / s))),
    nv = Math.max(1, Math.min(14, Math.ceil(lv / s))),
    b = q.p.length / 3,
    P = V3(),
    N = V3(...n),
    C = V3(),
    t = o.tint || [1, 1, 1];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const f = i / nu,
        g = j / nv;
      P.set(a[0] + u[0] * f + v[0] * g, a[1] + u[1] * f + v[1] * g, a[2] + u[2] * f + v[2] * g);
      if (o.em) C.set(1, 1, 1).multiplyScalar(o.em);
      else lightAt(P, N, C);
      if (WARP) WARP(P);
      q.p.push(P.x, P.y, P.z);
      q.n.push(...n);
      q.c.push(C.x * t[0], C.y * t[1], C.z * t[2], o.sh || 0);
      q.u.push((o.u0 || 0) + f * uw, (o.v0 || 0) + g * vh);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const k = b + j * (nu + 1) + i;
      q.i.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1);
    }
}
// free quad from four corners (a b c d, counter-clockwise from outside)
const q4 = (tex, a, b, c, d, uw = 1, vh = 1, o = {}) => {
  const n = nrm(vsub(b, a), vsub(d, a)),
    q = W.q[tex] || (W.q[tex] = { p: [], n: [], c: [], u: [], i: [] }),
    k = q.p.length / 3,
    P = V3(),
    N = V3(...n),
    C = V3(),
    t = o.tint || [1, 1, 1];
  [
    [a, 0, 0],
    [b, uw, 0],
    [c, uw, vh],
    [d, 0, vh],
  ].forEach(([p, u, v]) => {
    P.set(...p);
    if (o.em) C.set(1, 1, 1).multiplyScalar(o.em);
    else lightAt(P, N, C);
    if (WARP) WARP(P);
    q.p.push(P.x, P.y, P.z);
    q.n.push(...n);
    q.c.push(C.x * t[0], C.y * t[1], C.z * t[2], 0);
    q.u.push(u, v);
  });
  q.i.push(k, k + 1, k + 2);
  if (c[0] !== d[0] || c[1] !== d[1] || c[2] !== d[2]) q.i.push(k, k + 2, k + 3); // the tip of a cone needs only one
};
function box(x, y, z, w, h, d, tex = "conc", o = {}) {
  const m = o.m || 2,
    tt = o.top || tex,
    mt = o.mt || m;
  if (!o.nc) W.col.push({ x0: x, y0: y, z0: z, x1: x + w, y1: y + h, z1: z + d, t: o.t, nog: o.nog, thin: Math.min(w, d) < 0.45 });
  if (o.ng) return;
  quad(tex, [x, y, z + d], [w, 0, 0], [0, h, 0], [0, 0, 1], w / m, h / m, o);
  quad(tex, [x + w, y, z], [-w, 0, 0], [0, h, 0], [0, 0, -1], w / m, h / m, o);
  quad(tex, [x + w, y, z + d], [0, 0, -d], [0, h, 0], [1, 0, 0], d / m, h / m, o);
  quad(tex, [x, y, z], [0, 0, d], [0, h, 0], [-1, 0, 0], d / m, h / m, o);
  quad(tt, [x, y + h, z + d], [w, 0, 0], [0, 0, -d], [0, 1, 0], w / mt, d / mt, o);
  if (y > 0.3 || o.u) quad(tex, [x, y, z], [w, 0, 0], [0, 0, d], [0, -1, 0], w / m, d / m, o);
}
// window or sign on a wall; windows come out crooked on purpose
function face(tex, f, wall, c, y, w, h, o = {}) {
  const e = 0.04 + (o.off || 0),
    lit = /win.*[LBP]$|door|glass|rose/.test(tex) && tex !== "winA";
  o = { cell: 9, ...o, ...(lit ? { em: o.em || 1.15 } : {}) };
  const k = /win|slit/.test(tex) && !o.str ? 0.12 : 0,
    j = () => sr(-k, k),
    A = [
      [-w / 2 + j(), j()],
      [w / 2 + j(), j()],
      [w / 2 + j(), h + j()],
      [-w / 2 + j(), h + j()],
    ],
    P = ([a, b]) =>
      f === "n" ? [c + a, y + b, wall + e] : f === "s" ? [c - a, y + b, wall - e] : f === "e" ? [wall + e, y + b, c - a] : [wall - e, y + b, c + a];
  q4(tex, P(A[0]), P(A[1]), P(A[2]), P(A[3]), 1, 1, o);
}
const cone = (x, y, z, r, h, n, tex = "tile", o = {}) => {
  // a pointed roof is solid: you can land on it, stand on it and run round it
  if (tex === "tile" && !o.r1 && r > 1.2 && y > 1.5 && !W.inM) W.ramps.push({ a: "c", nr: 1, n, cx: x, cz: z, R: r, h, lx: o.lx || 0, lz: o.lz || 0, y0: y, y1: y + h, b: y, x0: x - r, x1: x + r, z0: z - r, z1: z + r });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832 + (n === 4 ? 0.7854 : 0),
      b = ((i + 1) / n) * 6.2832 + (n === 4 ? 0.7854 : 0),
      lx = o.lx || 0,
      lz = o.lz || 0,
      k = o.r1 || 0;
    q4(
      tex,
      [x + Math.cos(b) * r, y, z + Math.sin(b) * r],
      [x + Math.cos(a) * r, y, z + Math.sin(a) * r],
      [x + lx + Math.cos(a) * k, y + h, z + lz + Math.sin(a) * k],
      [x + lx + Math.cos(b) * k, y + h, z + lz + Math.sin(b) * k],
      o.uw || 1,
      o.vh || 2,
      o,
    );
  }
};
const cyl = (x, y, z, r, h, n, tex, o = {}) => (h > 2.5 && r > 0.5 && n > 5 && (W.rnd = W.rnd || []).push([x, z, r]), 0) || cone(x, y, z, r, h, n, tex, { r1: o.r1 ?? r, ...o });
const tubeq = (P, r, tex, o = {}, m = 5) => {
  if (W.M && W.M.lite && (Array.isArray(r) ? r[0] : r) < 0.15) m = 3; // thin pipes on a big map
  for (let k = 0; k < P.length - 1; k++) {
    const a = V3(...P[k]),
      b = V3(...P[k + 1]),
      d = b.clone().sub(a).normalize(),
      s = V3()
        .crossVectors(d, Math.abs(d.y) < 0.9 ? UP : V3(1, 0, 0))
        .normalize(),
      t = V3().crossVectors(d, s),
      ra = Array.isArray(r) ? r[k] : r,
      rb = Array.isArray(r) ? r[k + 1] : r,
      p = (c, i, R) => {
        const g = (i / m) * 6.2832;
        return [
          c.x + (s.x * Math.cos(g) + t.x * Math.sin(g)) * R,
          c.y + (s.y * Math.cos(g) + t.y * Math.sin(g)) * R,
          c.z + (s.z * Math.cos(g) + t.z * Math.sin(g)) * R,
        ];
      };
    for (let i = 0; i < m; i++) q4(tex, p(a, i + 1, ra), p(a, i, ra), p(b, i, rb), p(b, i + 1, rb), 1, 1, o);
  }
};
function parapet(x, h, z, w, d, t = 0.35, k = 0.5, tex = "conc") {
  box(x, h, z, w, k, t, tex, { cell: 4 });
  box(x, h, z + d - t, w, k, t, tex, { cell: 4 });
  box(x, h, z + t, t, k, d - 2 * t, tex, { cell: 4 });
  box(x + w - t, h, z + t, t, k, d - 2 * t, tex, { cell: 4 });
}
const wn = () => (sr() < 0.42 ? sp(["winL", "winL", "winL", "winL", "winP"]) : "win");
function windows(x, z, w, d, h, y0 = 1, st = 3.1, sides = "nsew", ar = 0) {
  for (let y = y0; y + 1.6 < h; y += st)
    for (const s of sides) {
      const ns = s === "n" || s === "s",
        L = ns ? w : d,
        a = ns ? x : z,
        wl = s === "n" ? z + d : s === "s" ? z : s === "e" ? x + w : x,
        n = Math.max(1, Math.floor(L / 3)),
        g = L / n;
      for (let i = 0; i < n; i++) {
        if (sr() < 0.14) continue;
        const t = wn();
        face(ar ? (t === "win" ? "winA" : "winAL") : t, s, wl, a + g * (i + 0.5) + sr(-0.2, 0.2), y + sr(-0.2, 0.2), sr(1.1, 1.7), sr(1.4, 2));
      }
    }
}
const Ink = [0.02, 0.015, 0.03],
  Bone = [1.5, 1.42, 1.25],
  Redd = [1.35, 0.06, 0.12];
// lamp post that curls over, warm light
function lamp(x, z, s = 1, c = [1.3, 0.78, 0.22], h = 4.6) {
  tubeq(
    [
      [x, 0, z],
      [x + 0.05 * s, h * 0.6, z],
      [x - 0.08 * s, h, z],
      [x + 0.25 * s, h + 0.75, z],
      [x + 0.85 * s, h + 0.95, z],
      [x + 1.25 * s, h + 0.55, z],
      [x + 1.05 * s, h + 0.25, z],
    ],
    [0.13, 0.09, 0.08, 0.075, 0.07, 0.06, 0.04],
    "_w",
    { tint: Ink },
  );
  W.col.push({ x0: x - 0.12, y0: 0, z0: z - 0.12, x1: x + 0.12, y1: h, z1: z + 0.12, thin: 1 });
  const lx = x + 1.2 * s,
    ly = h + 0.0;
  cone(lx, ly, z, 0.26, 0.42, 6, "_w", { tint: [1.6, 1.1, 0.35], em: 1.25 });
  cone(lx, ly + 0.4, z, 0.36, 0.34, 6, "_w", { tint: Ink });
  W.halo.push([lx, ly + 0.18, z, c]);
}
function tree(x, z, h, seed) {
  let s = seed;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647 - 0.5;
  };
  W.col.push({ x0: x - 0.22, y0: 0, z0: z - 0.22, x1: x + 0.22, y1: h * 0.4, z1: z + 0.22, thin: 1 });
  const br = (p, d, L, w, k) => {
    const P = [p.toArray()],
      R = [w];
    let q = p.clone();
    const n = k ? 3 : 4;
    for (let i = 0; i < n; i++) {
      d.x += r() * 0.7;
      d.z += r() * 0.7;
      d.y += r() * 0.3 + 0.05;
      d.normalize();
      q = q.clone().addScaledVector(d, L / n);
      w *= 0.76;
      P.push(q.toArray());
      R.push(w);
    }
    if (k > 1) {
      const t = d.clone();
      for (let i = 0; i < 3; i++) {
        t.applyAxisAngle(V3(r(), 0, 1).normalize(), 1.1);
        q = q.clone().addScaledVector(t, L * 0.14);
        w *= 0.6;
        P.push(q.toArray());
        R.push(w);
      }
    }
    tubeq(P, R, "_w", { tint: [0.12, 0.09, 0.16] }, k ? 3 : 5);
    if (k < 2)
      for (let j = 0; j < (k ? 2 : 4); j++) {
        const e = d.clone();
        e.x += r() * 2;
        e.z += r() * 2;
        e.y = Math.abs(e.y) * 0.6 + 0.2;
        e.normalize();
        br(q, e, L * (0.6 + r() * 0.25), w * 0.8, k + 1);
      }
  };
  br(V3(x, 0, z), V3(0, 1, 0), h * 0.42, h * 0.035, 0);
}
const cross = (x, z, h, lean = 0, y = 0) => {
  WARP = (p) => {
    p.x += (p.y - y) * lean;
  };
  box(x - 0.13, y, z - 0.1, 0.26, h, 0.2, "_w", { tint: [0.3, 0.27, 0.38], cell: 9, nc: 1 });
  box(x - 0.5, y + h * 0.62, z - 0.09, 1.0, 0.24, 0.18, "_w", { tint: [0.3, 0.27, 0.38], cell: 9, nc: 1 });
  WARP = null;
  W.col.push({ x0: x - 0.22, y0: y, z0: z - 0.2, x1: x + 0.22, y1: y + h, z1: z + 0.2, thin: 1 });
};
const grave = (x, z, l = 0) => {
  WARP = (p) => {
    p.x += p.y * l;
  };
  box(x - 0.45, 0, z - 0.12, 0.9, 1.05, 0.24, "stone", { m: 1.4, cell: 9, nc: 1 });
  WARP = null;
  W.col.push({ x0: x - 0.45, y0: 0, z0: z - 0.14, x1: x + 0.45, y1: 1.05, z1: z + 0.14 });
};
// hanging chain with a hook: fly into it to get thrown forward
function chain(x, y, z, top, use = 1) {
  if (W.hang) return void W.hang.push([x, y, z, top, use]);
  const n = Math.max(2, Math.round((top - y) / 0.42));
  for (let i = 0; i < n; i++) {
    const a = y + 0.35 + i * 0.42,
      k = i % 2;
    // a big map hangs a lot of these: flat links do
    if (W.M && W.M.lite) {
      const t = { tint: use ? [0.9, 0.05, 0.09] : [0.22, 0.19, 0.28] }, X = k ? 0.1 : 0, Z = k ? 0 : 0.1;
      for (const g of [1, -1]) q4("_w", [x + X * g, a - 0.04, z + Z * g], [x + X * g * 0.45, a - 0.04, z + Z * g * 0.45], [x + X * g * 0.45, a + 0.4, z + Z * g * 0.45], [x + X * g, a + 0.4, z + Z * g], 1, 1, t);
      continue;
    }
    tubeq(
      k
        ? [
            [x - 0.09, a, z],
            [x - 0.09, a + 0.34, z],
            [x + 0.09, a + 0.34, z],
            [x + 0.09, a, z],
            [x - 0.09, a, z],
          ]
        : [
            [x, a, z - 0.09],
            [x, a + 0.34, z - 0.09],
            [x, a + 0.34, z + 0.09],
            [x, a, z + 0.09],
            [x, a, z - 0.09],
          ],
      0.034,
      "_w",
      { tint: use ? [0.9, 0.05, 0.09] : [0.22, 0.19, 0.28] },
      3,
    );
  }
  if (use) {
    tubeq(
      [
        [x, y + 0.38, z],
        [x, y, z],
        [x + 0.1, y - 0.26, z],
        [x + 0.34, y - 0.34, z],
        [x + 0.5, y - 0.12, z],
        [x + 0.46, y + 0.06, z],
      ],
      [0.05, 0.07, 0.07, 0.065, 0.04, 0.005],
      "_w",
      { tint: [1.3, 0.1, 0.14] },
      5,
    );
    W.chains.push({ x, y: y - 0.1, z, cd: 0 });
  }
}
function carAt(k, x, z, yaw, lift = 0) {
  const g = new T3.Group(),
    b = prop("car_" + k);
  g.add(b);
  g.position.set(x, 0, z);
  g.rotation.y = yaw;
  for (const s of [1, -1])
    for (const q of [-1.72, 1.72]) {
      const w = prop("wheel_" + k);
      w.position.set(s * 0.96, 0.31, q);
      if (s > 0) w.rotation.y = Math.PI;
      g.add(w);
    }
  W.obj.add(g);
  const C_ = { g, b, lift, t: sr(9), k, hop: 0, hv: 0 };
  W.cars.push(C_);
  const al = Math.abs(Math.sin(yaw)) > 0.7,
    L = 2.75,
    H = 1.02,
    a = al ? L : H,
    c = al ? H : L;
  W.col.push({ x0: x - a, y0: 0.0, z0: z - c, x1: x + a, y1: 0.98 + lift * 0.5, z1: z + c, t: "car", bn: 1, car: C_ });
  const rx = al ? 1.05 : 0.72,
    rz = al ? 0.72 : 1.05;
  W.col.push({ x0: x - rx, y0: 0.98, z0: z - rz, x1: x + rx, y1: 1.45 + lift * 0.5, z1: z + rz, t: "car", bn: 1, car: C_ });
}
const still = (k, x, y, z, yaw, s = 1) => {
  const m = prop(k);
  m.position.set(x, y, z);
  m.rotation.y = yaw;
  m.scale.setScalar(s);
  W.obj.add(m);
  return m;
};
const bound = (x0, x1, z0, z1) => {
  for (const [a, b, c, d] of [
    [x0 - 3, z0 - 9, 3, z1 - z0 + 18],
    [x1, z0 - 9, 3, z1 - z0 + 18],
    [x0 - 9, z1, x1 - x0 + 18, 3],
    [x0 - 9, z0 - 3, x1 - x0 + 18, 3],
  ])
    W.col.push({ x0: a, y0: -20, z0: b, x1: a + c, y1: 80, z1: b + d, edge: 1 });
  W.b = [x0, x1, z0, z1];
};
// skies: [top, horizon, glow]
const SKY = {
  blood: {
    top: [0.05, 0.01, 0.03],
    hor: [0.42, 0.05, 0.09],
    sky: [0.38, 0.24, 0.34],
    gnd: [0.15, 0.07, 0.1],
    sun: [0.95, 0.62, 0.58],
    fog: [0.17, 0.03, 0.06],
    fd: 0.01,
  },
  dusk: {
    top: [0.07, 0.05, 0.22],
    hor: [0.85, 0.3, 0.28],
    sky: [0.42, 0.32, 0.5],
    gnd: [0.18, 0.11, 0.17],
    sun: [0.95, 0.62, 0.52],
    fog: [0.34, 0.14, 0.24],
    fd: 0.009,
  },
  night: {
    top: [0.1, 0.055, 0.2],
    hor: [0.36, 0.15, 0.5],
    sky: [0.34, 0.29, 0.56],
    gnd: [0.13, 0.1, 0.2],
    sun: [0.62, 0.56, 0.8],
    fog: [0.16, 0.09, 0.25],
    fd: 0.011,
  },
  red: {
    top: [0.2, 0.01, 0.04],
    hor: [0.72, 0.04, 0.12],
    sky: [0.42, 0.16, 0.24],
    gnd: [0.16, 0.04, 0.07],
    sun: [0.95, 0.42, 0.38],
    fog: [0.3, 0.02, 0.06],
    fd: 0.01,
  },
  crypt: {
    top: [0.015, 0.01, 0.03],
    hor: [0.1, 0.03, 0.1],
    sky: [0.24, 0.2, 0.36],
    gnd: [0.09, 0.06, 0.12],
    sun: [0.5, 0.44, 0.62],
    fog: [0.05, 0.02, 0.07],
    fd: 0.014,
  },
};
const setSky = (k, sd = [-0.45, 0.72, -0.5]) => {
  const s = SKY[k],
    l = Math.hypot(...sd);
  G.sky = { ...s, sd: sd.map((v) => v / l) };
  W.sk = s;
};
const MAPS = {
  block: {
    n: "The Block",
    lite: 1,
    sky: "night",
    spawn: [0, -24, 0],
    moon: [0.25, 0.4, 1],
    build() {
      const Lp = [
        [4.2, -12, -1],
        [-7.4, 21.6, 1],
        [4.2, 26, -1],
        [-3.6, -27, 1],
        [-14.6, -3.2, -1],
        [35.3, -27.4, -1],
        [-35.3, 14, 1],
        [35.3, 14, -1],
        [18, -33, 1],
        [-20, -33, 1],
      ];
      Lp.forEach((l) => W.lamps.push({ x: l[0] + l[2] * 1.2, y: 4.6, z: l[1], r: 15, c: [1.25, 0.72, 0.22] }));
      W.lamps.push(
        { x: 0, y: 3.2, z: 31, r: 11, c: [1.2, 0.75, 0.25] },
        { x: -26, y: 4.5, z: -45.5, r: 15, c: [1.3, 0.1, 0.2] },
        { x: -6, y: 4.5, z: -45.5, r: 12, c: [0.55, 0.45, 1.2] },
        { x: 12, y: 4.5, z: -45.5, r: 12, c: [1.1, 0.9, 0.8] },
        { x: 32, y: 4.5, z: -45.5, r: 12, c: [1.2, 0.85, 0.2] },
      );
      for (let i = -50; i < 50; i += 10)
        for (let j = -50; j < 50; j += 10)
          quad("ground", [i, 0, j + 10], [10, 0, 0], [0, 0, -10], [0, 1, 0], 0.1, -0.1, { cell: 1.7, u0: (i + 50) / 100, v0: (j + 60) / 100 });
      W.col.push({ x0: -60, y0: -2, z0: -60, x1: 60, y1: 0, z1: 60 });
      const court = (x, z, w, d, l) => {
        const h = 9.6;
        WARP = (p) => {
          p.x += Math.sin(p.y * 0.25) * l * p.y * 0.06;
          p.z += p.y * l * 0.018;
        };
        box(x, 0, z, w, h, d, "brick", { top: "tar", mt: 4, m: 3 });
        windows(x, z, w, d, h);
        WARP = null;
        parapet(x, h, z, w, d);
      };
      court(-31, 5, 20, 20, 0.5);
      court(11, 5, 20, 20, -0.6);
      court(11, -24.5, 20, 19, 0.4);
      const tower = (x, z, w, d, fl, sd, l, b = "brick2") => {
        const h = fl * 3 + 0.6;
        WARP = (p) => {
          p.x += Math.sin(p.y * 0.12) * l * p.y * 0.1;
        };
        box(x, 0, z, w, h, d, b, { top: "tar", mt: 4, m: 3, cell: 3 });
        windows(x, z, w, d, h, 1.1, 3, sd);
        WARP = null;
        parapet(x, h, z, w, d);
      };
      tower(-17, 33.5, 34, 12, 6, "sew", 0.5);
      face("door", "s", 33.5, 0, 0.1, 4.2, 3);
      box(-4, 3.1, 31, 8, 0.35, 2.5, "conc");
      for (const x of [-3.8, 3.5]) box(x, 0, 31.2, 0.3, 3.1, 0.3, "conc", { m: 1 });
      tower(-48, -30, 10, 15, 5, "e", 0.6);
      tower(-48, -13, 10, 14, 4, "e", -0.7, "brickB");
      tower(-48, 3, 12, 18, 6, "e", 0.5);
      tower(-48, 23, 12, 20, 5, "e", -0.4, "brickB");
      tower(36, -32, 12, 16, 4, "w", -0.6, "brickB");
      tower(36, -14, 12, 16, 6, "w", 0.5);
      tower(36, 4, 12, 18, 5, "w", -0.5, "brickB");
      tower(36, 24, 12, 20, 6, "w", 0.4);
      const sh = [
        [-34, 16, 5.6, "s1"],
        [-17, 16, 4.8, "s2"],
        [0, 17, 6.2, "s3"],
        [18, 18, 5.2, "s4"],
      ];
      box(-50, 0, -58, 16, 8, 11, "brick", { top: "tar" });
      box(36.4, 0, -58, 14, 8, 11, "brick", { top: "tar" });
      for (const [x, w, h, s] of sh) {
        box(x, 0, -58, w, h, 11, sp(["brick", "brickB"]), { top: "tar", mt: 4 });
        face(s === "s3" || s === "s1" ? "door" : "shut", "n", -47, x + w * 0.28, 0.1, w * (s === "s3" || s === "s1" ? 0.2 : 0.38), 2.7);
        face("winL", "n", -47, x + w * 0.74, 0.6, w * 0.34, 2.1);
        face(s, "n", -46.9, x + w / 2, 3.2, 6.6, 1.5, { em: 1.4 });
      }
      box(-23, 0, -9.2, 8.4, 4.2, 0.5, "conc", { m: 2 });
      face("graf", "s", -9.2, -18.8, 0.7, 7.4, 2.8);
      eye3("e", -38, -20, 7, 1.7, "brick2");
      const esc = (x, z, s) => {
        for (let f = 0; f < 2; f++) {
          const y = 3.0 + f * 3.1;
          box(s > 0 ? x : x - 1.7, y, z - 1.8, 1.7, 0.12, 3.6, "grate", { m: 0.8, cell: 9 });
          const X = s > 0 ? x + 1.7 : x - 1.7;
          quad("fence", [X, y + 0.1, z - 1.8], [0, 0, 3.6], [0, 1, 0], [s, 0, 0], 3, 1, { cell: 9 });
        }
      };
      esc(-11, 14.5, 1);
      esc(11, 10, -1);
      esc(11, -17, -1);
      esc(31, -12, 1);
      esc(31, 17, 1);
      esc(-31, 11, -1);
      for (const [x, z] of [
        [-21, 10],
        [17, 18],
        [16, -19],
      ]) {
        box(x, 9.6, z, 3, 2.6, 3, "brick", { top: "tar" });
        cone(x + 1.5, 12.1, z + 1.5, 2.3, 2.6, 4, "tile", { lx: 0.6 });
        face("door", "s", z, x + 1.5, 9.65, 1.3, 2.2);
        box(x + 4.4, 9.6, z + 3.4, 1.4, 1.1, 1.4, "metal", { m: 1 });
      }
      const px = -27,
        pz = -17,
        Y = [1.5, 1.02, 0.16];
      for (const [a, b] of [
        [0, 0],
        [3, 0],
        [0, 3],
        [3, 3],
        [6, 0],
        [6, 3],
      ])
        box(px + a, 0, pz + b, 0.18, 3.6, 0.18, "_w", { tint: Bone, cell: 9 });
      box(px, 1.7, pz, 6.18, 0.16, 3.18, "grate", { m: 0.6, cell: 3, tint: [2.4, 2.2, 2.8] });
      box(px - 0.1, 3.6, pz - 0.1, 3.4, 0.14, 3.4, "_w", { tint: Redd, cell: 3 });
      cone(px + 1.6, 3.7, pz + 1.6, 2.6, 2.2, 4, "tile", { lx: 0.5 });
      quad("_w", [px + 6.18, 1.8, pz + 1.1], [3.9, -1.6, 0], [0, 0, 1.1], [0.4, 0.9, 0], 1, 1, { tint: Bone, cell: 2 });
      W.ramps.push({ x0: px + 6.1, x1: px + 10.1, z0: pz + 1.1, z1: pz + 2.2, a: "x", y0: 1.86, y1: 0.15, b: 9 });
      for (const z of [pz + 0.1, pz + 2.9]) box(px + 6.2, 3.3, z, 7, 0.12, 0.12, "_w", { tint: Bone, cell: 9 });
      for (let i = 0; i < 9; i++) box(px + 6.6 + i * 0.75, 3.3, pz + 0.1, 0.08, 0.08, 2.9, "_w", { tint: Bone, cell: 9, nc: 1 });
      for (const z of [pz + 0.1, pz + 2.9]) box(px + 13.1, 0, z, 0.14, 3.4, 0.14, "_w", { tint: Bone, cell: 9 });
      const fen = (x, z, w, d) => {
        W.col.push({ x0: x, y0: 0, z0: z, x1: x + Math.max(w, 0.1), y1: 1.25, z1: z + Math.max(d, 0.1), thin: 1 });
        w > d
          ? quad("fence", [x, 0, z], [w, 0, 0], [0, 1.5, 0], [0, 0, 1], w / 1.3, 1, { cell: 3 })
          : quad("fence", [x, 0, z], [0, 0, d], [0, 1.5, 0], [1, 0, 0], d / 1.3, 1, { cell: 3 });
      };
      fen(-36, -26.4, 22, 0.1);
      fen(-36.2, -26.4, 0.1, 21.4);
      fen(-36, -4.7, 12, 0.1);
      fen(4, 2.6, 6.5, 0.1);
      fen(-10.5, 2.6, 6.5, 0.1);
      box(-13.5, 0, -32.6, 9, 1.15, 1.1, "hedge", { m: 1.4 });
      box(5, 0, -32.6, 14, 1.15, 1.1, "hedge", { m: 1.4 });
      box(5.6, 0, -3.6, 2.6, 1.45, 1.5, "metal", { m: 1.2 });
      box(31.6, 0, 1.4, 1.6, 1.45, 2.8, "metal", { m: 1.2 });
      for (const [x, z] of [
        [-6.5, 20.5],
        [5.8, 17.5],
        [7.4, -21],
        [-7.5, -29],
        [-8.8, -1.6],
      ])
        box(x, 0, z, 2.4, 0.95, 0.6, "conc", { m: 1.4 });
      Lp.forEach((l) => lamp(...l));
      for (const [x, z, h] of [
        [-6.6, 24, 8.5],
        [6.8, -9, 9],
        [7, -26, 9.5],
        [-6, -21.5, 8.5],
        [-33.6, 20, 9],
        [33.6, -18, 9.5],
        [-33, 4.5, 8.5],
      ])
        tree(x, z, h, (x * 131 + z * 977 + 99999) | 0 || 5);
      for (const [x, y, z, t] of [
        [8.2, 7.4, 13, 19],
        [-8.2, 7.4, 13, 19],
        [-13, 7, -14, 19],
        [20, 12.4, 0, 24],
        [-20, 12.4, 0, 24],
      ])
        chain(x, y, z, t);
      carAt("blue", -9, -36.6, Math.PI / 2, 0.55);
      carAt("green", 11, -36.6, Math.PI / 2);
      // no gaps to lose somebody in behind the towers: low houses between them, and the map ends at their backs
      for (const [x, w, L] of [[-48, 10, [[-15, 2], [1, 2], [21, 2], [43, 2.6]]], [38, 10.6, [[-16, 2], [2, 2], [22, 2], [44, 1.6]]]])
        for (const [z, d] of L) (box(x, 0, z, w, 4.6, d, "brick", { m: 3, top: "tar", mt: 4 }), box(x < 0 ? x : x + 2, 4.6, z, w - 2, 5, d, "brick2", { m: 3 }));
      for (const s of [1, -1]) {
        // garages behind the courts, flat roofs to run
        const X = (a, w) => (s > 0 ? a : -a - w);
        box(X(20, 14.4), 0, 39.4, 14.4, 3.2, 6.2, s > 0 ? "brickB" : "brick2", { m: 3, top: "tar", mt: 4 });
        for (let i = 0; i < 3; i++) face("shut", "s", 39.4, s * (22.8 + i * 4.5), 0.05, 3, 2.5);
        box(X(28.6, 3), 3.2, 41.4, 3, 1.7, 2.6, "brick", { top: "tar" });
        W.ramps.push({ x0: X(17.4, 2.6), x1: X(17.4, 2.6) + 2.6, z0: 34.4, z1: 40.6, a: "z", y0: 0.05, y1: 3.2, b: -0.1 });
        for (let i = 0; i < 8; i++) box(X(17.4, 2.6), Math.max(0, 0.4 * i - 0.8), 34.4 + i * 0.775, 2.6, Math.min(0.4 * (i + 1), 1.2), 0.775, "conc", { nc: 1, cell: 9 });
        box(X(17.4, 2.6), 0, 40.6, 2.6, 3.2, 4.9, "conc", { m: 2 });
        box(X(25, 5), 0, 35.2, 5, 1.1, 0.8, "conc", { m: 1.4 });
        box(X(21.4, 1), 0, 31.8, 1, 1.15, 3.4, "hedge", { m: 1.4 });
        box(X(31.4, 1), 0, 32.6, 1, 1.15, 3.6, "hedge", { m: 1.4 });
        // the side streets, one long block of low things on each
        box(X(33.4, 0.9), 0, 6.4, 0.9, 1.05, 4, "conc", { m: 1.4 });
        box(X(33.4, 0.9), 0, 18, 0.9, 1.05, 4, "conc", { m: 1.4 });
        box(X(33, 1.5), 0, 25, 1.5, 1.45, 2.8, "metal", { m: 1.2 });
        box(X(23, 4), 0, -2.6, 4, 1.05, 0.9, "conc", { m: 1.4 });
        box(X(15, 0.9), 0, -1.6, 0.9, 1.1, 3.2, "hedge", { m: 1.4 });
        box(X(31.6, 0.9), 0, -3.4, 0.9, 1.1, 3.6, "hedge", { m: 1.4 });
        box(X(38, 4.6), 0, -33.2, 4.6, 1.15, 0.9, "hedge", { m: 1.4 });
      }
      box(31.3, 0, -23, 1.5, 1.45, 2.8, "metal", { m: 1.2 });
      for (const [x, y, z] of [[25, 6.4, 33.4], [-25, 6.4, 33.4], [31.6, 6.4, 12], [-31.6, 6.4, 9.6], [31, 6.4, -9.6], [-36, 6.2, -35], [38.6, 6.2, -36], [-27.6, 6.6, -21.6], [6, 6.2, -34.8], [-14, 6.2, -34.8]]) chain(x, y, z, 19);
      bound(-45.2, 45.2, -52.4, 42.4);
    },
    sp: [
      [0, -30],
      [-20, 0],
      [20, 0],
      [29, 20],
      [-29, 20],
      [0, 30],
      [-31, -28],
      [28, -29],
      [-14, 29],
      [14, 29],
      [-8, -40],
      [14, -40],
      [30, -2],
    ],
  },
  roofs: {
    n: "Crooked Town",
    sky: "night",
    spawn: [0, -27, 0],
    moon: [-0.2, 0.42, 1],
    build() {
      for (let i = -44; i < 44; i += 8) for (let j = -40; j < 44; j += 8) quad("cob", [i, 0, j + 8], [8, 0, 0], [0, 0, -8], [0, 1, 0], 2, 2, { cell: 2 });
      W.col.push({ x0: -60, y0: -2, z0: -60, x1: 60, y1: 0, z1: 60 });
      const L = [
        [-10, -20],
        [10, -16],
        [-11, 4],
        [11, 8],
        [-2, 26],
        [24, -2],
        [-25, -6],
        [24, 24],
        [-26, 22],
        [2, -34],
      ];
      L.forEach(([x, z], i) => W.lamps.push({ x: x + (i % 2 ? -1.2 : 1.2), y: 4.6, z, r: 14, c: [1.35, 0.86, 0.22] }));
      // house: box body, gable roof you can run and slide on
      const house = (x, z, w, d, h, ax, rh, t, l = 0) => {
        WARP = (p) => {
          const k = Math.max(0, p.y);
          p.x += Math.sin(k * 0.22 + x) * l * k * 0.05;
          p.z += Math.cos(k * 0.2 + z) * l * k * 0.03;
        };
        box(x, 0, z, w, h, d, t, { m: 3, cell: 2.6 });
        windows(x, z, w, d, h, 1, 2.9, "nsew", (x + z) & 1);
        const o = 0.45,
          X0 = x - o,
          X1 = x + w + o,
          Z0 = z - o,
          Z1 = z + d + o,
          cx = x + w / 2,
          cz = z + d / 2,
          y = h,
          T = h + rh;
        if (ax === "x") {
          q4("tile", [X0, y, Z1], [X1, y, Z1], [X1, T, cz], [X0, T, cz], w / 2.4, d / 4);
          q4("tile", [X1, y, Z0], [X0, y, Z0], [X0, T, cz], [X1, T, cz], w / 2.4, d / 4);
          q4(t, [x + w, y, z + d], [x + w, y, z], [x + w, T, cz], [x + w, T, cz], d / 3, rh / 3);
          q4(t, [x, y, z], [x, y, z + d], [x, T, cz], [x, T, cz], d / 3, rh / 3);
          W.ramps.push(
            { x0: x - 0.2, x1: x + w + 0.2, z0: z - 0.2, z1: cz, a: "z", y0: h, y1: T, b: h },
            { x0: x - 0.2, x1: x + w + 0.2, z0: cz, z1: z + d + 0.2, a: "z", y0: T, y1: h, b: h },
          );
        } else {
          q4("tile", [X1, y, Z1], [X1, y, Z0], [cx, T, Z0], [cx, T, Z1], d / 2.4, w / 4);
          q4("tile", [X0, y, Z0], [X0, y, Z1], [cx, T, Z1], [cx, T, Z0], d / 2.4, w / 4);
          q4(t, [x, y, z + d], [x + w, y, z + d], [cx, T, z + d], [cx, T, z + d], w / 3, rh / 3);
          q4(t, [x + w, y, z], [x, y, z], [cx, T, z], [cx, T, z], w / 3, rh / 3);
          W.ramps.push(
            { x0: x - 0.2, x1: cx, z0: z - 0.2, z1: z + d + 0.2, a: "x", y0: h, y1: T, b: h },
            { x0: cx, x1: x + w + 0.2, z0: z - 0.2, z1: z + d + 0.2, a: "x", y0: T, y1: h, b: h },
          );
        }
        WARP = null;
      };
      const flat = (x, z, w, d, h, t, l = 0) => {
        WARP = (p) => {
          p.x += Math.sin(p.y * 0.2 + z) * l * p.y * 0.05;
        };
        box(x, 0, z, w, h, d, t, { m: 3, top: "tar", mt: 3 });
        windows(x, z, w, d, h, 1, 2.9, "nsew", 1);
        WARP = null;
        parapet(x, h, z, w, d, 0.3, 0.45, "stone");
      };
      house(-28, -32, 11, 9, 6.5, "x", 3.2, "brickB", 0.6);
      house(14, -31, 9, 12, 5.4, "z", 3, "brick", -0.6);
      flat(-24, -16, 9, 12, 8, "brickB", 0.5);
      house(15, -13, 12, 10, 7.4, "x", 3.6, "brickB", -0.5);
      house(-27, 3, 10, 12, 5.6, "z", 3.2, "brick", 0.7);
      flat(16, 3, 10, 11, 10.4, "brick2", -0.4);
      house(-23, 22, 13, 10, 8.6, "x", 3.8, "brickB", 0.5);
      house(13, 21, 11, 12, 6.4, "z", 3.4, "brick", -0.7);
      // the island in the middle, and the great stairs
      flat(-5.5, -9, 11, 9, 5, "brick2", 0.3);
      box(-6, 0, 12, 12, 3.6, 14, "stone", { m: 3 });
      for (let i = 0; i < 9; i++) box(-3.4, 0, 12 - (i + 1) * 0.62, 6.8, 3.6 * (1 - (i + 1) / 10), 0.62, "stone", { m: 2, nc: 1, cell: 9 });
      W.ramps.push({ x0: -3.4, x1: 3.4, z0: 6.2, z1: 12.1, a: "z", y0: 0.05, y1: 3.65, b: 0 });
      // clock tower
      WARP = (p) => {
        p.x += Math.sin(p.y * 0.09) * 1.2 * Math.min(1, p.y / 14);
      };
      box(-3.2, 3.6, 18, 6.4, 17, 6.4, "brickB", { m: 3 });
      windows(-3.2, 18, 6.4, 6.4, 15, 5, 3.4, "sew", 1);
      cone(0, 20.4, 21.2, 5.6, 10, 6, "tile", { lx: 1.8, uw: 2, vh: 5 });
      face("rose", "s", 18, 0, 15.4, 4.4, 4.4, { str: 1, off: 0.1 });
      WARP = null;
      for (const [x, z, r, h, l] of [
        [-15.5, -22, 1.9, 10, 0.7],
        [12.8, -1.5, 1.7, 12, -0.8],
        [-15, 17, 2, 11, 0.9],
        [28.6, 13, 2, 9, -0.6],
      ]) {
        cyl(x, 0, z, r, h, 8, "brickB", { uw: 0.7, vh: 4 });
        W.col.push({ x0: x - r * 0.86, y0: 0, z0: z - r * 0.86, x1: x + r * 0.86, y1: h, z1: z + r * 0.86, rd: 1 });
        cone(x, h - 0.2, z, r * 1.55, 5.5, 8, "tile", { lx: l, uw: 0.6, vh: 3 });
        for (const y of [3, 6.4]) face("winAL", "s", z - r, x, y, 1, 1.5);
      }
      // back row skyline
      for (let i = 0; i < 30; i++) {
        const s = i % 4,
          a = sr(-40, 40),
          h = sr(8, 17),
          w = sr(7, 11),
          q = s === 0 ? [a, 38 + sr(5)] : s === 1 ? [a, -48 - sr(5)] : s === 2 ? [-46 - sr(6), a] : [36 + sr(6), a];
        box(q[0], 0, q[1], w, h, w, sp(["brick2", "dark"]), { m: 3, cell: 6, nc: 1 });
        windows(q[0], q[1], w, w, h, 2, 3, s === 0 ? "s" : s === 1 ? "n" : s === 2 ? "e" : "w", 1);
        cone(q[0] + w / 2, h - 0.2, q[1] + w / 2, w * 0.78, sr(5, 10), 4, "tile", { lx: sr(-2, 2), uw: 2, vh: 4 });
      }
      L.forEach(([x, z], i) => lamp(x, z, i % 2 ? -1 : 1));
      for (const [x, z, w, d] of [
        [-9, -26, 3, 1.2],
        [7, -24, 1.4, 3],
        [9, 12, 1.4, 2.6],
        [-9.5, -1, 1.4, 3],
        [5, -32, 2.6, 1.2],
      ])
        box(x, 0, z, w, 1.2, d, "wood", { m: 1.3 });
      for (const [x, z] of [
        [-12.4, -30],
        [27, -20],
        [-13, 1],
        [12, 18],
      ])
        tree(x, z, 8, (x * 31 + z * 177 + 9999) | 0 || 5);
      for (const [x, y, z, t] of [
        [0, 8.4, -14, 22],
        [-13, 9.5, -5, 22],
        [11, 12, -19, 22],
        [8, 11, 14, 22],
        [-10, 11, 14, 22],
        [0, 9, 2, 22],
        [20, 13, 17, 22],
      ])
        chain(x, y, z, t);
      for (const [x0, x1, z] of [
        [-15, 16, -4.5],
        [-14, 13, 24],
      ]) {
        const n = 8,
          P = [];
        for (let i = 0; i <= n; i++) {
          const f = i / n;
          P.push([lerp(x0, x1, f), 9.2 - Math.sin(f * 3.14) * 1.1, z]);
        }
        tubeq(P, 0.03, "_w", { tint: Ink }, 3);
        for (let i = 1; i < n; i++)
          q4("_w", [P[i][0] - 0.35, P[i][1], z], [P[i][0] + 0.35, P[i][1], z], [P[i][0] + 0.05, P[i][1] - 0.8, z], [P[i][0] - 0.05, P[i][1] - 0.8, z], 1, 1, {
            tint: i % 2 ? Redd : Ink,
          });
      }
      bound(-34, 34, -38, 37);
    },
    sp: [
      [0, -30],
      [-12, -12],
      [10, -22],
      [-31, -20],
      [30, -6],
      [-31, 14],
      [30, 18],
      [0, 33],
      [-8, 8],
      [9, 3],
      [12, 34],
      [-12, 34],
      [5, -12],
    ],
  },
  church: {}, // Chain Cathedral lives in maps5a.js
  vein: {
    n: "The Vein",
    sky: "red",
    spawn: [0, -22, 0],
    moon: [0, 0.5, 1],
    build() {
      W.pool = -3.2;
      const F = (x, z, w, d, y, t = "flesh") => {
        box(x - w / 2, y - 4, z - d / 2, w, 4, d, t, { m: 5, top: t, mt: 5, cell: 2 });
        for (let i = 0; i < 4; i++) {
          const a = x + sr(-w / 2, w / 2),
            b = z + (i % 2 ? d / 2 : -d / 2);
          cone(a, y - 6.5, b, 0.7, 3, 5, "bone", { r1: 0.35 });
        }
      };
      for (let i = -60; i < 60; i += 20)
        for (let j = -60; j < 60; j += 20) quad("pool", [i, -3.4, j + 20], [20, 0, 0], [0, 0, -20], [0, 1, 0], 6, 6, { cell: 5, em: 0.7 });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * 6.28;
        W.lamps.push({ x: Math.cos(a) * 19, y: -1.5, z: Math.sin(a) * 19, r: 13, c: [1.2, 0.05, 0.08] });
      }
      W.lamps.push({ x: 0, y: 7, z: 0, r: 18, c: [0.9, 0.35, 0.3] });
      F(0, 0, 22, 22, 0);
      F(0, -24, 12, 12, 0.4);
      F(0, 24, 12, 12, 0.4);
      F(-24, 0, 12, 14, 1.2);
      F(24, 0, 12, 14, 1.2);
      F(-20, -20, 9, 9, 2.6);
      F(20, -20, 9, 9, 2.0);
      F(-20, 20, 9, 9, 2.0);
      F(20, 20, 9, 9, 2.8);
      for (const [x, z, w, d, y] of [
        [0, -14.5, 3, 7, 0.1],
        [0, 14.5, 3, 7, 0.1],
        [-14.5, 0, 7, 3, 0.3],
        [14.5, 0, 7, 3, 0.3],
      ])
        box(x - w / 2, y - 0.6, z - d / 2, w, 0.6, d, "bone", { m: 2 });
      // giant ribs growing out of the island
      for (let i = 0; i < 5; i++)
        for (const s of [1, -1]) {
          const z = -8 + i * 4;
          tubeq(
            [
              [s * 9.6, -1, z],
              [s * 11.2, 4, z],
              [s * 10, 8.6, z + 0.3],
              [s * 6.4, 12, z + 0.6],
              [s * 2.6, 13, z + 0.8],
            ],
            [0.75, 0.65, 0.5, 0.36, 0.08],
            "bone",
            {},
            6,
          );
          W.col.push({ x0: s * 10.4 - 0.55, y0: -1, z0: z - 0.5, x1: s * 10.4 + 0.55, y1: 7, z1: z + 0.5, rd: 1 });
        }
      tubeq(
        [
          [0, 14, -12],
          [0.5, 14.4, -4],
          [-0.4, 14.2, 4],
          [0, 13.6, 12],
        ],
        [0.5, 0.9, 0.9, 0.4],
        "bone",
        {},
        6,
      );
      for (const [x, z] of [
        [-4.5, -4.5],
        [4.5, 4.5],
        [4.5, -4.5],
        [-4.5, 4.5],
      ])
        box(x - 0.9, 0, z - 0.9, 1.8, 2.2, 1.8, "bone", { m: 2, top: "flesh" });
      box(-1.8, 0, -1.8, 3.6, 1, 3.6, "bone", { m: 2 });
      for (const [x, z, h, l] of [
        [-22, -3, 4, 0.16],
        [23, 3, 4.4, -0.16],
        [-3, 26, 3.4, 0.1],
        [21, -21, 3, 0.2],
      ])
        cross(x, z, h, l, x * x + z * z > 800 ? 2 : 1);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.28 + 0.2,
          r = 36 + sr(8);
        tubeq(
          [
            [Math.cos(a) * r, -4, Math.sin(a) * r],
            [Math.cos(a) * (r - 1), 6, Math.sin(a) * (r - 1)],
            [Math.cos(a + 0.1) * (r - 5), 12 + sr(6), Math.sin(a + 0.1) * (r - 5)],
            [Math.cos(a + 0.2) * (r - 12), 17 + sr(5), Math.sin(a + 0.2) * (r - 12)],
          ],
          [2, 1.5, 0.9, 0.06],
          i % 2 ? "flesh" : "bone",
          {},
          6,
        );
      }
      for (const [x, y, z] of [
        [-12, 6.5, -12],
        [12, 6.5, -12],
        [-12, 6.5, 12],
        [12, 6.5, 12],
        [0, 8, -17],
        [0, 8, 17],
        [-17, 8, 0],
        [17, 8, 0],
        [0, 7, 0],
      ])
        chain(x, y, z, 24);
      bound(-34, 34, -34, 34);
    },
    sp: [
      [0, -24],
      [0, 24],
      [-24, 0],
      [24, 0],
      [-20, -20],
      [20, -20],
      [-20, 20],
      [20, 20],
      [-6, 8],
      [6, -8],
    ],
  },
};
function mk(q, map, o) {
  const g = new T3.BufferGeometry();
  g.setAttribute("position", new T3.Float32BufferAttribute(q.p, 3));
  g.setAttribute("normal", new T3.Float32BufferAttribute(q.n, 3));
  g.setAttribute("acol", new T3.Float32BufferAttribute(q.c, 4));
  g.setAttribute("uv", new T3.Float32BufferAttribute(q.u, 2));
  g.setIndex(q.i);
  const m = new T3.Mesh(g, ps2(map, { baked: 1, ...o }));
  m.matrixAutoUpdate = false;
  return m;
}
function skyInit(scene) {
  W.sky = new T3.Mesh(
    new T3.SphereGeometry(180, 24, 16),
    new T3.ShaderMaterial({
      side: T3.BackSide,
      depthWrite: false,
      uniforms: {
        top: { value: V3() },
        hor: { value: V3() },
        r: { value: 0 },
        ec: { value: 0 },
        mz: { value: 1 },
        dk: G.uni.uDark,
        t: G.uni.uT,
        md: { value: V3(0, 0.5, 1) },
        m: { value: A.sky },
      },
      vertexShader: "varying vec3 d;void main(){d=position;vec4 c=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=c.xyww;}",
      fragmentShader: `precision highp float;varying vec3 d;uniform float r,t,dk,ec,mz;uniform vec3 top,hor,md;uniform sampler2D m;
 float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.55+n(p*2.1+3.7)*.28+n(p*4.3+9.1)*.17;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.),D=max(dk,ec);vec3 T=mix(top,vec3(.20,.005,.03),r),H=mix(hor,vec3(.80,.03,.10),r);
 float q=smoothstep(0.,.75,y);q=floor(q*7.+n(v.xz*9.)*.7)/7.;vec3 s=mix(H,T,clamp(q,0.,1.));float st=h(floor(v.xz/(y+.4)*70.));s+=step(.988,st)*step(.2,y)*.55*(1.-r);
 vec3 M=normalize(md),mr=normalize(cross(vec3(0.,1.,0.),M)),mu=cross(M,mr);float c=dot(v,M);vec2 p=vec2(-dot(v,mr),dot(v,mu))/max(c,.05);float R=.30*mz+.05*D,rr=length(p)/R;
 // halo in hard steps, like ink wash
 if(c>0.){float g=exp(-max(rr-1.,0.)*1.5);g=floor(g*5.+.5)/5.;s=mix(s,mix(vec3(.80,.62,.50),vec3(.95,.05,.08),max(r,D)),g*.55);}
 if(c>0.&&rr<1.){vec2 u=vec2(.25)+vec2(p.x,-p.y)/R*.2425;vec4 a=textureLod(m,u,0.);vec3 mo=mix(a.rgb,a.rgb*vec3(1.1,.18,.20),r);s=mix(mo,vec3(.012,.0,.01),step(.5,D));}
 // eclipse: a black hole in the sky with a burning rim
 if(D>.02&&c>0.){float an=atan(p.y,p.x),fl=fb(vec2(an*3.+t*.12,rr*1.6-t*.7))+.35*n(vec2(an*9.,t*1.5)),e=max(rr-1.,0.),k=smoothstep(.62*fl+.10,.0,e)*step(1.,rr);vec3 b=mix(vec3(.75,.02,.03),vec3(1.,.78,.45),step(.62,k));s=mix(s,b,step(.22,k)*D);s=mix(s,vec3(1.,.93,.85),step(1.,rr)*step(rr,1.045)*D);}
 // clouds: two warped layers, lit from the moon side
 float az=atan(v.x,v.z);vec2 w=vec2(az*2.2+t*.006,y*7.);w+=vec2(fb(w*1.1+t*.01),fb(w*1.1+5.))*1.5;float cl=fb(w*vec2(1.,1.35)),cv=smoothstep(.0,.05,y)*smoothstep(.74,.30,y),cm=step(.56,cl)*step(.4,cv),c2=step(.63,cl)*step(.4,cv),near=exp(-max(rr-1.,0.)*.9)*step(0.,c);vec3 cc=mix(mix(T*.55,H*.75,.4),mix(vec3(.62,.44,.44),vec3(.70,.04,.07),max(r,D)),near*.65);s=mix(s,cc,cm*.92);s=mix(s,cc*.52,c2);float ed=step(.545,cl)*(1.-step(.56,cl))*step(.4,cv);s=mix(s,vec3(.02,.01,.03),ed*.8);
 // bats
 for(int i=0;i<4;i++){float f=float(i),ax=mod(t*(.045+f*.012)+f*1.7,6.2832)-3.1416,ay=.30+.10*f*.5+.05*sin(t*.7+f*3.);float da=az-ax;da=atan(sin(da),cos(da));vec2 k=vec2(da/.07,(v.y-ay)/.06);k.y/=.55+.45*abs(sin(t*7.+f));if(abs(k.x)<1.&&abs(k.y)<1.){vec4 e=textureLod(m,vec2(.5+f*.125,.5)+vec2(k.x*.5+.5,.5-k.y*.5)*vec2(.123),0.);if(e.a>.4)s=vec3(.015,.008,.02);}}
 // far skyline
 float sy=(v.y+.035)/.17;if(sy>0.&&sy<1.){vec4 e=textureLod(m,vec2(fract(az/6.2832*3.),.998-sy*.246),0.);if(e.a>.4)s=mix(e.rgb,H*.35,.35);}if(v.y<-.03)s=H*.3;
 gl_FragColor=vec4(mix(s,s*.75,dk*.4),1.);}`,
    }),
  );
  W.sky.frustumCulled = false;
  W.sky.renderOrder = 9; // last of the solid things, so it is only worked out where nothing stands in front
  scene.add(W.sky);
}
function bake(Q, to) {
  for (const q in Q) {
    const cut = /crowd|fence|grate|graf|eye|win|glass|rose|gate|_c$/.test(q);
    const m = mk(Q[q], W.tex[q], { side: cut || q === "_w" || q === "tile" || q === "bone" || q === "flesh" || (W.M && W.M.two && W.M.two.includes(q)) ? T3.DoubleSide : T3.FrontSide });
    m.own = 1;
    to.add(m);
  }
}
// room to move: the tight maps get stretched after they are built, before anything is baked
const SPREAD = { block: 1.32, roofs: 1.32, church: 1.26, vein: 1.25, keep: 1.3, shrine: 1.35, chapel: 1.28, hollow: 1.25 };
function spread(M, k) {
  const K = SPREAD[k];
  if (!M.o0) M.o0 = { spawn: [...M.spawn], sp: M.sp && M.sp.map((q) => [...q]), hang: M.hang && [...M.hang] };
  if (!K || W.mov.length) return;
  const Y = 1 + (K - 1) * 0.5;
  M.spawn = [M.o0.spawn[0] * K, M.o0.spawn[1] * K, M.o0.spawn[2]];
  if (M.sp) M.sp = M.o0.sp.map((q) => [q[0] * K, q[1] * K, ...q.slice(2)]);
  if (M.o0.hang) M.hang = [M.o0.hang[0] * K, M.o0.hang[1] * K, M.o0.hang[2] * Y, ...M.o0.hang.slice(3)];
  for (const q in W.q) {
    const p = W.q[q].p;
    for (let i = 0; i < p.length; i += 3) {
      p[i] *= K;
      p[i + 1] *= Y;
      p[i + 2] *= K;
    }
  }
  for (const b of W.col) {
    if (b.thin) {
      const x = ((b.x0 + b.x1) / 2) * (K - 1),
        z = ((b.z0 + b.z1) / 2) * (K - 1);
      if (b.x1 - b.x0 < 0.45) (b.x0 += x), (b.x1 += x);
      else (b.x0 *= K), (b.x1 *= K);
      if (b.z1 - b.z0 < 0.45) (b.z0 += z), (b.z1 += z);
      else (b.z0 *= K), (b.z1 *= K);
    } else for (const n of ["x0", "x1", "z0", "z1"]) b[n] *= K;
    b.y0 *= Y;
    b.y1 *= Y;
  }
  for (const r of W.ramps) {
    for (const n of ["x0", "x1", "z0", "z1", "cx", "cz", "R", "lx", "lz"]) if (r[n] !== undefined) r[n] *= K;
    if (r.h) r.h *= Y;
    for (const n of ["y0", "y1", "b"]) if (r[n] !== undefined) r[n] *= Y;
  }
  const R = W.rails;
  W.rails = [];
  for (const r of R) {
    rail(r.p.map((v) => [v.x * K, v.y * Y, v.z * K]));
    if (r.edge) W.rails[W.rails.length - 1].edge = 1;
    for (const f of ["legs", "held", "ck"]) if (r[f]) W.rails[W.rails.length - 1][f] = 1;
  }
  for (const c of W.rnd || []) for (let j = 0; j < 3; j++) c[j] *= K;
  for (const l of [...W.lamps, ...W.chains]) {
    l.x *= K;
    l.y *= Y;
    l.z *= K;
    if (l.r) l.r *= K;
  }
  for (const l of [W.halo, W.hang || []].flat()) {
    l[0] *= K;
    l[1] *= Y;
    l[2] *= K;
    if (typeof l[3] === "number") l[3] *= Y;
  }
  for (const c of W.obj.children) {
    c.position.set(c.position.x * K, c.position.y * Y, c.position.z * K);
    c.scale.set(c.scale.x * K, c.scale.y * Y, c.scale.z * K);
  }
  if (W.pool !== null) W.pool *= Y;
  W.b = W.b.map((v) => v * K);
}
// a light post is something to swing off
function lampHooks() {
  for (const [x, y, z] of W.halo) if (y > 3 && y < 11 && !W.chains.some((c) => Math.hypot(c.x - x, c.y - y, c.z - z) < 1.5)) W.chains.push({ x, y: y + 0.35, z, cd: 0, lamp: 1 });
}
function loadMap(scene, k) {
  if (!W.tex) W.tex = textures();
  if (!W.sky) skyInit(scene);
  if (W.obj) {
    scene.remove(W.obj);
    W.obj.traverse((m) => {
      if (m.isMesh) {
        if (m.own) m.geometry.dispose();
        m.material.dispose();
      }
    });
  }
  const M = MAPS[k];
  P.drunk = 0;
  _s = k.length * 977 + 7;
  Object.assign(W, { rnd: [], col: [], ramps: [], lamps: [], q: {}, cars: [], chains: [], rails: [], halo: [], mov: [], eyes: [], hang: [], pool: null, map: k, M, obj: new T3.Group() });
  scene.add(W.obj);
  setSky(M.sky);
  M.build();
  RAILS[k] && RAILS[k]();
  spread(M, k);
  M.after && M.after();
  FIXM[k] && FIXM[k]();
  finish(M);
  lampHooks();
  for (const q of W.cars) if (q.b1) q.b1.car = q;
  bake(W.q, W.obj);
  W.q = {};
  const s = W.sk,
    u = G.uni;
  u.uFog.value.setRGB(...s.fog);
  u.uFogD.value = s.fd;
  u.uSky.value.setRGB(...s.sky);
  u.uGnd.value.setRGB(...s.gnd);
  u.uSun.value.setRGB(...s.sun);
  u.uSunD.value.set(...G.sky.sd);
  W.sky.material.uniforms.top.value.set(...s.top);
  W.sky.material.uniforms.hor.value.set(...s.hor);
  W.sky.material.uniforms.md.value.set(...M.moon).normalize();
  W.sky.material.uniforms.ec.value = 0;
  W.sky.material.uniforms.mz.value = M.mz || 1;
  grid();
  navInit();
}
// on a red map she gets a cold edge of light and a little more of her own, so nobody melts into the walls
function pop() {
  const f = W.sk && W.sk.fog, k = f ? clamp((f[0] - Math.max(f[1], f[2]) * 1.3) * 9 + (W.sk.hor[0] > 0.3 ? 0.35 : 0), 0, 1) : 0, on = state === "play" ? 1 : 0;
  G.uni.uPop.value.setRGB(lerp(0.2, 0.5, k) * on, lerp(0.21, 0.62, k) * on, lerp(0.28, 0.88, k) * on);
}
function worldTick(dt) {
  pop();
  for (const c of W.cars) {
    c.t += dt;
    if (c.hop) {
      c.hv = -4;
      c.hop = 0;
    }
    c.hy = c.hy || 0;
    c.hv += (-c.hy * 260 - c.hv * 9) * dt;
    c.hy += c.hv * dt;
    if (!c.lift) c.b.position.y = c.hy;
    else {
      const h = c.lift * (0.35 + 0.65 * Math.abs(Math.sin(c.t * 2.6)) ** 0.6);
      c.b.position.y = h * 0.55 + c.hy;
      c.b.rotation.x = -h * 0.13;
      c.b.rotation.z = h * 0.1;
    }
  }
  for (const c of W.chains) c.cd -= dt;
  movers(dt);
}
// ---------------------------------------------------------------- collision: boxes bucketed on a 4 m grid
const GR = 4,
  GDN = 40;
let GB = [];
const gi = (v) => clamp(Math.floor((v + 80) / GR), 0, GDN - 1);
function grid() {
  GB = Array.from({ length: GDN * GDN }, () => []);
  for (const b of W.col) {
    b.k = 0;
    const s = b.sw || b; // things that move are filed under everywhere they go
    for (let x = gi(s.x0 - 0.7); x <= gi(s.x1 + 0.7); x++) for (let z = gi(s.z0 - 0.7); z <= gi(s.z1 + 0.7); z++) GB[x * GDN + z].push(b);
  }
}
const near = (x, z) => GB[gi(x) * GDN + gi(z)] || [];
let RQ = 1;
function ray(o, d, max, cam) {
  let t = max,
    hit = null;
  RQ++;
  const steps = Math.ceil((max / GR) * 1.5) + 1,
    h = max / steps;
  for (let s = 0; s <= steps; s++) {
    if (s * h - GR * 1.5 > t) break;
    for (const b of near(o.x + d.x * s * h, o.z + d.z * s * h)) {
      if (b.k === RQ || (cam && b.thin)) continue;
      b.k = RQ;
      let a = 0,
        z = t,
        ax = -1,
        ok = true;
      for (let k = 0; k < 3; k++) {
        const O = k === 0 ? o.x : k === 1 ? o.y : o.z,
          D = k === 0 ? d.x : k === 1 ? d.y : d.z,
          lo = k === 0 ? b.x0 : k === 1 ? b.y0 : b.z0,
          hi = k === 0 ? b.x1 : k === 1 ? b.y1 : b.z1;
        if (Math.abs(D) < 1e-7) {
          if (O < lo || O > hi) {
            ok = false;
            break;
          }
          continue;
        }
        let p = (lo - O) / D,
          q = (hi - O) / D;
        if (p > q) {
          const w = p;
          p = q;
          q = w;
        }
        if (p > a) {
          a = p;
          ax = k;
        }
        if (q < z) z = q;
        if (a > z) {
          ok = false;
          break;
        }
      }
      if (ok && ax >= 0 && a < t) {
        t = a;
        hit = { b, ax, s: -(ax === 0 ? Math.sign(d.x) : ax === 1 ? Math.sign(d.y) : Math.sign(d.z)) };
      }
    }
  }
  for (const r of W.ramps) {
    const f = (p) => p.y - rampY(r, p.x, p.z);
    let a = 0;
    const n = Math.ceil(Math.min(t, 60) / 0.5);
    let last = null;
    for (let i = 0; i <= n; i++) {
      const q = i * 0.5;
      const x = o.x + d.x * q,
        z = o.z + d.z * q;
      if (q > t) break;
      if (r.a === "c" ? !inR(r, x, z) : x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1) {
        last = null;
        continue;
      }
      const v = o.y + d.y * q - rampY(r, x, z);
      if (last !== null && last > 0 && v <= 0 && v > (r.a === "c" ? -2.4 : -1.5)) {
        t = q - 0.25;
        hit = { b: r, ax: 1, s: 1 };
        break;
      }
      last = v;
    }
  }
  return { t, hit };
}
// how far up a pointed roof this spot is: 0 at the gutter, 1 at the tip
const coneT = (r, x, z) => {
  let t = 0;
  for (let i = 0; i < (r.lx || r.lz ? 4 : 1); i++) {
    const X = x - r.cx - r.lx * t, Z = z - r.cz - r.lz * t;
    t = 1 - (r.n === 4 ? Math.max(Math.abs(X), Math.abs(Z)) * 1.4142 : Math.hypot(X, Z)) / r.R;
    if (t < 0) return i ? 0 : t;
  }
  return t;
};
const rampY = (r, x, z) =>
  r.a === "c" ? r.y0 + r.h * Math.max(0, coneT(r, x, z)) :
  r.a === "x" ? lerp(r.y0, r.y1, clamp((x - r.x0) / (r.x1 - r.x0), 0, 1)) : lerp(r.y0, r.y1, clamp((z - r.z0) / (r.z1 - r.z0), 0, 1));
const los = (a, b) => {
  const d = V3().subVectors(b, a),
    l = d.length();
  return ray(a, d.multiplyScalar(1 / l), l).t >= l - 0.05;
};
const inR = (r, x, z) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1 && (r.a !== "c" || coneT(r, x, z) > 0);
// a ride, a grab or a throw can leave her a little inside a wall: the shortest way out first, or the long walls send her to their far end
function unstick(e) {
  for (let k = 0; k < 3; k++) {
    let any = 0;
    for (const b of near(e.pos.x, e.pos.z)) {
      if (e.pos.y + e.h <= b.y0 || b.y1 - e.pos.y <= 0.55) continue;
      const a = [e.pos.x - (b.x0 - e.r), b.x1 + e.r - e.pos.x, e.pos.z - (b.z0 - e.r), b.z1 + e.r - e.pos.z],
        m = Math.min(...a);
      if (m <= 0.002 || m > 0.9) continue;
      const i = a.indexOf(m);
      e.pos[i < 2 ? "x" : "z"] += (i % 2 ? 1 : -1) * m;
      any = 1;
    }
    if (!any) return;
  }
}
function moveBody(e, dt) {
  unstick(e);
  const n = Math.max(1, Math.ceil((e.vel.length() * dt) / 0.22)),
    h = dt / n;
  if (e.on && e.ground && (e.on.mv || e.on.belt)) ride(e, dt);
  e.wall = null;
  e.slope = null;
  e.on = null;
  let g = false;
  for (let s = 0; s < n; s++) {
    for (const ax of ["x", "z"]) {
      const old = e.pos[ax];
      e.pos[ax] += e.vel[ax] * h;
      for (const b of near(e.pos.x, e.pos.z)) {
        if (e.pos.y + e.h <= b.y0 || e.pos.y >= b.y1 - 0.001) continue;
        const x0 = b.x0 - e.r,
          x1 = b.x1 + e.r,
          z0 = b.z0 - e.r,
          z1 = b.z1 + e.r;
        if (e.pos.x <= x0 || e.pos.x >= x1 || e.pos.z <= z0 || e.pos.z >= z1) continue;
        const up = b.y1 - e.pos.y;
        if (up <= 0.55 && e.vel.y <= 0.1 && !e.nostep) {
          e.pos.y = b.y1;
          continue;
        }
        const lo = ax === "x" ? x0 : z0,
          hi = ax === "x" ? x1 : z1,
          p = e.pos[ax],
          side = p - lo < hi - p ? -1 : 1;
        e.pos[ax] = side < 0 ? lo : hi;
        if (!e.wall || up > 1.2) e.wall = { x: ax === "x" ? side : 0, z: ax === "z" ? side : 0, top: b.y1, b };
        if (e.vel[ax] * side < 0) e.vel[ax] = 0;
      }
      for (const r of W.ramps)
        if (inR(r, e.pos.x, e.pos.z)) {
          const y = rampY(r, e.pos.x, e.pos.z);
          if (y - e.pos.y > 0.62 && e.pos.y >= r.b - 0.3) {
            e.pos[ax] = old;
            const sd = e.vel[ax] > 0 ? -1 : 1;
            if (!e.wall) e.wall = { x: ax === "x" ? sd : 0, z: ax === "z" ? sd : 0, top: y, b: r };
            e.vel[ax] = 0;
          }
        }
    }
    e.pos.y += e.vel.y * h;
    for (const b of near(e.pos.x, e.pos.z)) {
      if (e.pos.x <= b.x0 - e.r * 0.8 || e.pos.x >= b.x1 + e.r * 0.8 || e.pos.z <= b.z0 - e.r * 0.8 || e.pos.z >= b.z1 + e.r * 0.8) continue;
      if (e.pos.y < b.y1 && e.pos.y > b.y1 - 0.6 && e.vel.y <= 0) {
        e.pos.y = b.y1;
        e.vel.y = 0;
        g = true;
        e.on = b;
      } else if (e.pos.y + e.h > b.y0 && e.pos.y + e.h < b.y0 + 0.6 && e.vel.y > 0) {
        e.pos.y = b.y0 - e.h;
        e.vel.y = 0;
        e.bonk = 1;
      }
    }
    for (const r of W.ramps)
      if (inR(r, e.pos.x, e.pos.z)) {
        const y = rampY(r, e.pos.x, e.pos.z);
        // jumping while you run up a roof: stay on the outside of it
        if (e.vel.y > 1.2 && e.pos.y < y && e.pos.y > y - 0.9 && e.pos.y >= r.b - 0.05 && r.b > 1) e.pos.y = y;
        if (e.pos.y < y + 0.16 && e.pos.y > y - 0.9 && e.vel.y <= 1.2) {
          e.pos.y = y;
          e.vel.y = 0;
          g = true;
          if (r.a === "c") {
            e.slope = [clamp((rampY(r, e.pos.x - 0.2, e.pos.z) - rampY(r, e.pos.x + 0.2, e.pos.z)) / 0.4, -1, 1), clamp((rampY(r, e.pos.x, e.pos.z - 0.2) - rampY(r, e.pos.x, e.pos.z + 0.2)) / 0.4, -1, 1)];
            continue;
          }
          const k = (r.y0 - r.y1) / (r.a === "x" ? r.x1 - r.x0 : r.z1 - r.z0);
          e.slope = r.a === "x" ? [k, 0] : [0, k];
        }
      }
  }
  // off a moving belt you keep its speed
  if (e.blt && !(e.on && e.on.belt)) {
    e.vel.x += e.blt[0] * 0.9;
    e.vel.z += e.blt[1] * 0.9;
    e.blt = null;
  }
  e.ground = g;
}
const keepIn = (e) => {
  const b = W.b,
    r = e.r;
  if (e.pos.y > W.top) {
    e.pos.y = W.top;
    if (e.vel.y > 0) e.vel.y = 0;
  }
  if (e.pos.x < b[0] + r) e.pos.x = b[0] + r;
  else if (e.pos.x > b[1] - r) e.pos.x = b[1] - r;
  if (e.pos.z < b[2] + r) e.pos.z = b[2] + r;
  else if (e.pos.z > b[3] - r) e.pos.z = b[3] - r;
};
const floorY = (p) => {
  const h = ray(V3(p.x, p.y + 0.3, p.z), V3(0, -1, 0), 40);
  return p.y + 0.3 - h.t;
};
// ---------------------------------------------------------------- nav: every walkable surface on a 1 m grid, distance field flooded out from the player
const NV = {};
const DX = [1, -1, 0, 0, 1, 1, -1, -1],
  DZ = [0, 0, 1, -1, 1, -1, 1, -1];
function navInit() {
  const [x0, x1, z0, z1] = W.b,
    nx = Math.ceil(x1 - x0),
    nz = Math.ceil(z1 - z0),
    L = [],
    at = Array(nx * nz);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const x = x0 + i + 0.5,
        z = z0 + j + 0.5,
        B = near(x, z).filter((b) => !b.edge && !b.mv && x > b.x0 - 0.34 && x < b.x1 + 0.34 && z > b.z0 - 0.34 && z < b.z1 + 0.34),
        H = B.map((b) => [b.y1, b]);
      for (const r of W.ramps) if (inR(r, x, z)) H.push([rampY(r, x, z), r]);
      const c = [];
      for (const [y, b] of H) {
        if (W.pool !== null && y < W.pool + 0.5) continue;
        let ok = true,
          ce = 99;
        for (const q of B) {
          if (q === b) continue;
          if (q.y0 < y + 1.75 && q.y1 > y + 0.5) {
            ok = false;
            break;
          }
          if (q.y0 >= y + 1.75) ce = Math.min(ce, q.y0);
        }
        for (const r of W.ramps) if (r !== b && inR(r, x, z) && rampY(r, x, z) > y + 0.5 && y >= r.b - 0.4) ok = false;
        if (!b.a && b.x0 !== undefined && (x < b.x0 + 0.02 || x > b.x1 - 0.02 || z < b.z0 + 0.02 || z > b.z1 - 0.02) && y > 0.3) ok = false;
        if (ok && !c.some((n) => Math.abs(L[n].y - y) < 0.4)) {
          L.push({ x, z, y, ce, i, j });
          c.push(L.length - 1);
        }
      }
      at[i * nz + j] = c;
    }
  // links, stored reversed: who can step into me
  const inn = L.map(() => []);
  L.forEach((a, ia) => {
    for (let d = 0; d < 8; d++) {
      const i = a.i + DX[d],
        j = a.j + DZ[d];
      if (i < 0 || j < 0 || i >= nx || j >= nz) continue;
      if (d > 3) {
        if (!at[(a.i + DX[d]) * nz + a.j].some((n) => Math.abs(L[n].y - a.y) < 0.6) || !at[a.i * nz + a.j + DZ[d]].some((n) => Math.abs(L[n].y - a.y) < 0.6))
          continue;
      }
      for (const ib of at[i * nz + j]) {
        const b = L[ib],
          dh = b.y - a.y;
        let c = d > 3 ? 1.41 : 1;
        if (Math.abs(dh) <= 0.62);
        else if (d > 3) continue;
        else if (dh < 0) {
          if (b.ce < a.y + 1.8 || dh < -14) continue;
          c += 0.3 - dh * 0.12;
        } else {
          if (a.ce < b.y + 1.8 || dh > (W.M.leap || 22)) continue;
          c += 1 + dh * 0.75;
        }
        inn[ib].push(ia, c);
      }
    }
  });
  // pits: let foes leap across gaps on maps with a pool
  if (W.pool !== null)
    L.forEach((a, ia) => {
      for (let d = 0; d < 4; d++) {
        if (at[(a.i + DX[d]) * nz + a.j + DZ[d]]?.length) continue;
        for (let k = 2; k < 12; k++) {
          const i = a.i + DX[d] * k,
            j = a.j + DZ[d] * k;
          if (i < 0 || j < 0 || i >= nx || j >= nz) break;
          const t = at[i * nz + j].find((n) => L[n].y - a.y < 3);
          if (t !== undefined) {
            inn[t].push(ia, k * 1.6 + 2);
            break;
          }
        }
      }
    });
  Object.assign(NV, { L, at, inn, nx, nz, x0, z0, d: new Float32Array(L.length), nxt: new Int32Array(L.length), d2: null, n2: null, job: null, t: 0, from: -1 });
}
function navAt(p, lift = 0.7) {
  const i = Math.floor(p.x - NV.x0),
    j = Math.floor(p.z - NV.z0);
  let b = -1,
    bd = 1e9;
  for (let r = 0; r < 3 && b < 0; r++)
    for (let a = -r; a <= r; a++)
      for (let c = -r; c <= r; c++) {
        if (Math.max(Math.abs(a), Math.abs(c)) !== r) continue;
        const q = i + a,
          w = j + c;
        if (q < 0 || w < 0 || q >= NV.nx || w >= NV.nz) continue;
        for (const n of NV.at[q * NV.nz + w]) {
          const y = NV.L[n].y;
          if (y > p.y + lift) continue;
          const d = p.y - y + r;
          if (d < bd) {
            bd = d;
            b = n;
          }
        }
      }
  return b;
}
// bucketed Dijkstra from the player outward; each node learns its next step
// n: do only this many steps now and carry on next time, so a big map never costs one long frame
function navFlood(p, lim) {
  let S = lim ? NV.job : null;
  if (!S) {
    const s = navAt(p);
    if (s < 0) return;
    if (!NV.d2) (NV.d2 = new Float32Array(NV.L.length)), (NV.n2 = new Int32Array(NV.L.length));
    S = NV.job = { s, D: NV.d2.fill(1e9), X: NV.n2.fill(-1), Q: [], k: 0, m: 0 };
    S.D[s] = 0;
    S.Q[0] = [s];
  }
  const { D, X, Q } = S;
  let left = lim || 1e9;
  const put = (n, d) => {
    const k = (d * 2) | 0;
    (Q[k] || (Q[k] = [])).push(n);
  };
  for (let k = S.k; k < Q.length; k++, S.m = 0) {
    const q = Q[k];
    if (!q) continue;
    for (let m = S.m; m < q.length; m++) {
      if (left-- <= 0) {
        S.k = k;
        S.m = m;
        return;
      }
      const n = q[m],
        d = D[n];
      if (((d * 2) | 0) !== k) continue;
      const I = NV.inn[n];
      for (let i = 0; i < I.length; i += 2) {
        const a = I[i],
          e = d + I[i + 1];
        if (e < D[a] - 1e-4) {
          D[a] = e;
          X[a] = n;
          put(a, e);
        }
      }
    }
  }
  NV.d2 = NV.d;
  NV.n2 = NV.nxt;
  NV.d = D;
  NV.nxt = X;
  NV.from = S.s;
  NV.job = null;
}
