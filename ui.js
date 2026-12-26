// ui.js: every menu. Lists, classes, weapon pictures, options, keys, rooms, the menu camera
"use strict";
const UI = { F: {}, cur: "", hold: 0, slot: 0, turn: 0, spin: 0, from: "menu", c: null };
const SCR = ["menu", "dif", "classes", "gal", "mine", "picker", "online", "opts", "keysp", "pause", "live", "over", "deal", "hud", "touch"],
  STAGE = ["menu", "dif", "classes", "gal", "mine", "online", "picker"];
const el = (t, c, x) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (x !== undefined) e.textContent = x;
  return e;
};
// weapon pictures: wpn/<gun or blade>.webp, drawn from the real models. With a skin on, skins.js draws it
const armsReady = Promise.resolve();
// one cell of a weapon's skin strip
function sheet(e, k, id) {
  const i = Math.max(0, SKINS.findIndex((s) => s.id === id));
  e.style.background = `url("skn/${k}.webp?v=72") ${(i / (SKINS.length - 1)) * 100}% 50% / ${SKINS.length * 100}% 100% no-repeat`;
}
function pic(e, k, sk) {
  const no = !(GUNS[k] || BLADES[k]);
  e.classList.toggle("no", no);
  if (no) return e;
  e.style.background = 'url("' + skinPic(k, sk || skinOn(k)) + '") center/contain no-repeat';
  return e;
}
// ---------------------------------------------------------------- which screen is up, and what is chosen on it
function show(s) {
  if (s.includes("classes")) $("classes").prepend($("gst"));
  else if (s.includes("gal")) $("gal").prepend($("gst"));
  for (const k of SCR) $(k).classList.toggle("on", s.includes(k));
  const c = s.filter((k) => k !== "hud" && k !== "touch").pop() || "",
    was = UI.cur;
  UI.cur = c;
  document.body.className = (STAGE.includes(c) ? "mn " : "") + "s-" + c;
  menuHeel();
  if (c !== "online" && OHL) heelWait(0);
  if ((c === "gal") !== !!UI.hi) {
    UI.hi = c === "gal";
    CAM.clearViewOffset();
    resize();
  }
  if (c && !TOUCH && c !== was) {
    const q = UI.keep === c && UI.F[c] && UI.F[c].offsetParent ? UI.F[c] : first(c);
    UI.keep = "";
    q && q.focus({ preventScroll: true });
  }
}
const list = (c) => [...$(c).querySelectorAll("button,input")].filter((e) => e.offsetParent && !e.disabled),
  first = (c) => {
    const L = list(c);
    return c === "gal"
      ? $("gl").querySelector(".sel") || L[0]
      : c === "mine"
        ? $("mop").querySelector(".on") || L[0]
        : c === "classes" && !$("cll").offsetParent
          ? $("gg").querySelector(".on") || $("gg").firstChild
          : L.find((e) => e.classList.contains("on")) || L.find((e) => e.closest(".ls")) || L[0];
  },
  typing = (e) => e && e.tagName === "INPUT" && e.type !== "range";
// a line of plain words under the list says what the chosen one is
function tell(e) {
  const t = e && e.dataset && e.dataset.t,
    b = t && e.closest(".bd");
  if (!b) return;
  const o = b.querySelector(".tx");
  if (o && !(b.id === "online" && (UI.joining || UI.inv || !NET.base || NET.dead))) o.textContent = t;
}
// arrow keys go to the nearest thing on that side
function go(dx, dy) {
  const L = list(UI.cur),
    a = document.activeElement;
  if (!L.includes(a)) {
    const f = first(UI.cur);
    f && f.focus();
    return;
  }
  const R_ = (e) => e.getBoundingClientRect(),
    p = R_(a),
    gap = (a0, a1, b0, b1) => Math.max(0, b0 - a1, a0 - b1),
    cx = (p.left + p.right) / 2,
    cy = (p.top + p.bottom) / 2;
  let b = null,
    bd = 1e9,
    far = null,
    fd = 1e9;
  for (const e of L) {
    if (e === a) continue;
    const q = R_(e);
    if (dx && (dx > 0 ? q.left < p.right - 6 : q.right > p.left + 6)) continue;
    const ex = (q.left + q.right) / 2,
      ey = (q.top + q.bottom) / 2,
      m = dx ? (ex - cx) * dx : (ey - cy) * dy,
      s = dx ? gap(p.top, p.bottom, q.top, q.bottom) * 3 + Math.abs(ey - cy) * 0.3 : gap(p.left, p.right, q.left, q.right) * 3 + Math.abs(ex - cx) * 0.3;
    if (m > 6 && m + s < bd) {
      bd = m + s;
      b = e;
    }
    if (dy && m < -6 && m + s * 3 < fd) {
      fd = m + s * 3;
      far = e;
    }
  }
  b = b || far;
  if (b) {
    b.focus();
    b.scrollIntoView({ block: b.closest("#gl,#mop") ? "center" : "nearest" });
    AU.play("tick", 0.22, 1.5);
  }
}
function back() {
  const b = $(UI.cur) && $(UI.cur).querySelector(".bk");
  if (b) b.click();
  else if (state === "over") menu();
}
function menuKey() {}
function navKey(e) {
  if (REB || (state === "play" && !LIVE.on) || state === "load" || !UI.cur || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.code,
    a = document.activeElement;
  if (typing(a)) {
    if (k === "Escape") a.blur();
    return;
  }
  const D = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }[k],
    eat = () => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
  if (D) {
    if (D[0] && a && a.type === "range") {
      if (k[0] === "K") {
        a.value = +a.value + D[0] * a.step;
        a.dispatchEvent(new Event("input"));
        eat();
      }
      return;
    }
    eat();
    if (D[0] && a && a._lr) a._lr(D[0]);
    else go(...D);
    return;
  }
  if ((UI.cur === "gal" && !e.repeat && ARM.key(k)) || (UI.cur === "mine" && !e.repeat && MINE.key(k))) {
    eat();
    return;
  }
  if (k === "Enter" && (!a || !list(UI.cur).includes(a))) {
    const f = first(UI.cur);
    if (f) {
      eat();
      f.click();
    }
    return;
  }
  if (k === "Escape" && state !== "deal") {
    if (state === "pause" && UI.cur === "pause") return;
    eat();
    back();
  }
}
function bindUi() {
  addEventListener("keydown", navKey, true);
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !(e.movementX || e.movementY) || !UI.cur || typing(document.activeElement)) return;
    const b = e.target.closest && e.target.closest("button,input[type=range]");
    clearTimeout(UI.hov);
    if (b && b !== document.activeElement && $(UI.cur).contains(b)) {
      if (b.closest("#gl")) UI.hov = setTimeout(() => b.offsetParent && b.focus({ preventScroll: true }), 70);
      else b.focus({ preventScroll: true });
    }
  });
  addEventListener("focusin", (e) => {
    tell(e.target);
    UI.F[UI.cur] = e.target;
  });
  const wake = () => {
    AU.init();
    if (state === "menu") AU.music("music");
  };
  addEventListener("pointerdown", wake, { once: true });
  addEventListener("keydown", wake, { once: true });
  // turn her by hand
  let dg = null;
  addEventListener("pointerdown", (e) => {
    if ((UI.cur === "classes" || UI.cur === "gal" || UI.cur === "mine") && !e.target.closest("button,input,.rug,.pnl")) dg = e.clientX;
  });
  addEventListener("pointermove", (e) => {
    if (dg === null) return;
    UI.turn += (e.clientX - dg) * 0.011;
    dg = e.clientX;
  });
  for (const q of ["pointerup", "pointercancel"]) addEventListener(q, () => (dg = null));
  const c = cvs(128, 128, (x) => {
    const d = x.createImageData(128, 128);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random() * 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = Math.random() * 150;
    }
    x.putImageData(d, 0, 0);
  });
  $("grain").style.background = "url(" + c.toDataURL() + ")";
}
const toMenu = () => {
  UI.keep = "menu";
  show(["menu"]);
  card();
};
// ---------------------------------------------------------------- the wire heel over the name, only while the main menu is up
let MHL = null;
function menuHeel() {
  const on = UI.cur === "menu" && !window.LHL && typeof Holo === "function",
    c = $("hl");
  c.classList.toggle("on", on);
  if (!on) {
    if (MHL) MHL.pause();
    return;
  }
  // the drawing lies on the scene itself, over the empty space the page keeps above the name
  const q = $("hls").getBoundingClientRect();
  c.style.cssText = `left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px`;
  try {
    if (!MHL) {
      MHL = new Holo(c, { color: "#ff2433" });
      MHL.show("Red Bottoms", { callouts: [] });
    }
    MHL.resume();
  } catch (e) {
    console.log("heel", e.message);
  }
}
// ---------------------------------------------------------------- story: campaign, a duel with the AI, training
function openStory() {
  const b = SAVE.get("best2", 0);
  $("best").textContent = b ? "Your best: " + b.toLocaleString() : "";
  hard();
  show(["dif"]);
}
const openWaves = openStory;
function hard(v) {
  if (v !== undefined) {
    opt.diff = v;
    SAVE.set("diff", v);
    AU.play("tick", 0.22, 1.5);
  }
  for (const e of $("dif").querySelectorAll("[data-v]")) {
    const on = +e.dataset.v === opt.diff;
    e.classList.toggle("on", on);
    e.setAttribute("aria-pressed", on);
  }
}
// ---------------------------------------------------------------- classes
const LOOK = ["First look", "Second look", "Third look"],
  lookName = (k, o) => {
    const a = A.outfits && A.outfits[k];
    return (a && a[o] && String(a[o].n || a[o])) || LOOK[o];
  };
function openClasses() {
  UI.hold = 0;
  UI.turn = 0;
  show(["classes"]);
  card();
}
function wearNow(slot = 0) {
  wear(CI);
  resetP();
  P.yaw = P.byaw = Math.PI;
  UI.hold = slot;
  if (slot < 2) setGun(slot);
  card();
}
function pickClass(i) {
  CI = (i + CLS.length) % CLS.length;
  UI.turn = 0;
  wearNow();
  AU.play("reload", 0.4);
}
// ---- every girl on one wall. Hers, once made, sits last
const GP = () => (typeof PLAYABLE === "function" ? PLAYABLE() : GIRLS.filter((g) => !g.m));
function pickGirl(i) {
  const c = CLS[CI];
  c.o = 0;
  if (i < 0) {
    if (!c.cc || !ownOk()) {
      MINE.open();
      return;
    }
    c.c = c.cc;
    c.g = c.cg | 0;
  } else {
    delete c.c;
    c.g = i;
  }
  UI.turn = 0;
  wearNow();
  AU.play("reload", 0.5);
}
function girlWall() {
  const c = CLS[CI],
    f = [...$("gg").children].indexOf(document.activeElement);
  $("gg").replaceChildren(
    ...GP().map((g) => {
      const b = el("button"),
        i = GIRLS.indexOf(g);
      b.style.backgroundImage = `url(faces/${g.k}.webp)`;
      b.append(el("b", "", g.n));
      b.classList.toggle("on", !c.c && c.g === i);
      b.setAttribute("aria-label", g.n);
      b.onclick = () => pickGirl(i);
      return b;
    }),
  );
  if (ownOk()) {
    const b = el("button"),
      n = c.cc ? c.cn || "Yours" : "Yours";
    b.append(el("b", "", n));
    if (c.cc) MINE.face(c, (u) => (b.style.backgroundImage = `url(${u})`));
    b.classList.toggle("on", !!c.c);
    b.onclick = () => pickGirl(-1);
    $("gg").append(b);
  }
  if (f >= 0) $("gg").children[Math.min(f, $("gg").children.length - 1)].focus({ preventScroll: true });
}
function dressNext(d) {
  const c = CLS[CI];
  if (c.c && ownOk()) {
    MINE.open();
    return;
  }
  const L = nLook(GIRLS[c.g].k);
  c.o = ((c.o | 0) + d + L) % L;
  wearNow();
  AU.play("reload", 0.4);
}
function rename(b, v0, put, then) {
  if (b.previousSibling && b.previousSibling.className === "nmi") return;
  const i = el("input", "nmi"),
    c = CLS[CI];
  i.maxLength = 14;
  i.value = put ? v0 : c.n;
  i.setAttribute("aria-label", put ? "Her name" : "Class name");
  b.before(i);
  b.style.display = "none";
  i.focus();
  i.select();
  let done = 0;
  const end = (ok) => {
    if (done) return;
    done = 1;
    const v = i.value.replace(/\s+/g, " ").trim().slice(0, 14);
    if (ok && v) {
      if (put) put(v);
      else {
        c.n = v;
        saveCls();
      }
    }
    i.remove();
    b.style.display = "";
    if (then) then();
    else card();
    if (!TOUCH) b.focus();
  };
  i.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === "Escape") {
      e.preventDefault();
      end(e.key === "Enter");
    }
    e.stopPropagation();
  };
  i.onblur = () => end(1);
}
function buildClasses() {
  $("cll").replaceChildren(
    ...CLS.map((c, i) => {
      const b = el("button");
      b.onclick = () => (i === CI ? 0 : pickClass(i));
      return b;
    }),
  );
}
// every outfit this fighter owns, one press each
function outfits(c) {
  const w = $("crw"),
    L = [...w.children],
    f = L.indexOf(document.activeElement),
    own = c.c && ownOk(),
    k = GIRLS[c.g].k,
    o = own
      ? [["Made by you", () => MINE.open(), 1]]
      : Array.from({ length: nLook(k) }, (_, i) => [
          lookName(k, i),
          () => {
            c.o = i;
            wearNow();
            AU.play("reload", 0.4);
          },
          i === (c.o | 0),
        ]);
  w.replaceChildren(
    ...o.map(([t, go, on]) => {
      const b = el("button", "", t);
      b.onclick = go;
      if (on) {
        b.className = "on";
        b.setAttribute("aria-current", "true");
      }
      return b;
    }),
  );
  if (f >= 0) w.children[Math.min(f, o.length - 1)].focus({ preventScroll: true });
}
function card() {
  [...$("cll").children].forEach((b, i) => {
    b.textContent = CLS[i].n;
    b.classList.toggle("on", i === CI);
  });
  $("gn").textContent = herName();
  $("pwn").textContent = ME.sig;
  $("pwd").textContent = ME.sd;
  const c = CLS[CI];
  girlWall();
  outfits(c);
  if ($("gst").parentNode === $("classes")) {
    ARM.brw = 0;
    UI.slot = -1;
    ARM.strip();
  }
  $("cmk").textContent = c.c ? "Change your own" : "Make your own";
  document.documentElement.style.setProperty("--fl", `rgb(${ME.fl.map((v) => Math.round(Math.min(1, v * 1.15) ** 0.8 * 255)).join()})`);
}
// ---------------------------------------------------------------- the armory: every number is worked out from GUNS and BLADES with the game's own clock
const STAT = {
  gun: [
    ["dmg", "Damage a shot", "", 1, 0],
    ["dps", "Damage a second", "", 1, 0],
    ["head", "Headshot", "", 1, 0],
    ["rate", "Shots a second", "", 1, 1],
    ["mag", "Magazine", "", 1, 0],
    ["rel", "Reload", " s", -1, 2],
    ["spr", "Spread", "°", -1, 1],
    ["rng", "Good up to", " m", 1, 0],
    ["spd", "Run speed", "%", 1, 0],
  ],
  blade: [
    ["dmg", "Hardest hit", "", 1, 0],
    ["sum", "Whole combo", "", 1, 0],
    ["dps", "Damage a second", "", 1, 0],
    ["rate", "Cuts a second", "", 1, 1],
    ["rch", "Reach", " m", 1, 1],
    ["kb", "Shove", "", 1, 0],
    ["lun", "Lunges from", " m", 1, 1],
  ],
};
const ROLE = {
  gun: [
    ["pis", "Pistols and blicks", "Quick hands, close to middle"],
    ["rif", "Rifles", "Middle to far"],
    ["clo", "Up close", "Point blank, walk right in"],
    ["hvy", "Heavy", "Big hits, big magazines"],
    ["odd", "Odd ones", "Things that fly, bounce and burn"],
  ],
  blade: [
    ["fst", "Fast", "In and out"],
    ["lng", "Long", "Keeps them at arm\u2019s length"],
    ["hvy", "Heavy", "Slow, and it ends things"],
    ["two", "One in each hand", "Never stops cutting"],
  ],
};
// the same numbers in few words: [chip, what follows the number on a tile]
const SHORT = {
  gun: [["Damage", " dmg"], ["Damage a second", " a sec"], ["Headshot", " head"], ["Fire rate", " shots/s"], ["Magazine", " mag"], ["Reload", ""], ["Accuracy", ""], ["Range", ""], ["Run speed", ""]],
  blade: [["Hardest hit", " hit"], ["Combo", " combo"], ["Damage a second", " a sec"], ["Cut speed", " cuts/s"], ["Reach", ""], ["Shove", " shove"], ["Lunge", ""]],
};
const SLOT = ["Gun 1", "Gun 2", "Blade"];
const ARM = {
  sel: "",
  pin: "",
  rk: [],
  kind: "",
  brw: 0,
  memo: {},
  u: 0,
  w: 0,
  sw: 0,
  set: () => (UI.slot > 1 ? "blade" : "gun"),
  tbl: () => (UI.slot > 1 ? BLADES : GUNS),
  name: (k) => (GUNS[k] ? GUNS[k].n : BLADES[k].sn),
  line: (k) => (GUNS[k] ? GUNS[k].t : BLADES[k].bt),
  role(k) {
    const g = GUNS[k];
    if (g) return /^(cannon|organ)$/.test(k) ? "hvy" : g.proj ? "odd" : g.pel ? "clo" : g.mag > 90 ? "hvy" : g.pose === "rifle" ? "rif" : "pis";
    const b = BLADES[k],
      c = b.combo[0];
    return b.two ? "two" : c[1] >= 0.42 ? "hvy" : c[3] >= 3.5 ? "lng" : c[1] >= 0.27 ? "hvy" : "fst";
  },
  // how many 1/60 s steps until a timer runs out, counted the way the game counts it
  tk(t) {
    let n = 0;
    while (t > 0 && n < 999) {
      t -= H;
      n++;
    }
    return n;
  },
  stats(k) {
    if (this.memo[k]) return this.memo[k];
    const g = GUNS[k],
      r = {};
    if (g) {
      const n = g.pel || 1,
        J = g.proj && PJ[g.proj],
        blast = (J && J.bl) || g.proj === "jack";
      r.dmg = g.dmg * n;
      r.head = blast ? null : r.dmg * (g.proj ? (g.proj === "eye" ? 1.6 : 1.8) : g.hs || 1.8);
      const o = GN;
      GN = g;
      let rl;
      try {
        rl = relT();
      } finally {
        GN = o;
      }
      r.rel = rl;
      const a = this.tk(g.rof),
        b = this.tk(g.gap || 0);
      let t = 0,
        q = 0,
        d = a;
      for (let i = 0; i < g.mag; i++) {
        d = a;
        if (g.burst) {
          if (q <= 0) q = g.burst;
          if (--q <= 0) d = b;
        }
        if (i < g.mag - 1) t += d;
      }
      r.rate = 60 * (g.burst ? g.burst / ((g.burst - 1) * a + b) : 1 / a);
      r.dps = (r.dmg * g.mag + (g.stick ? 88 * Math.floor(g.mag / g.stick) : 0)) / ((t + Math.max(d, Math.min(d, this.tk(0.2)) + this.tk(rl))) * H);
      r.mag = g.mag;
      const s = g.tight === undefined ? g.spr : (g.spr + g.tight) / 2;
      r.spr = Math.atan(s) / D2R;
      r.spd = 100 * (g.spd || 1);
      if (g.proj) r.rng = Math.min(120, g.proj === "jack" ? 30 * 1.22 : J ? J.v * (J.bl ? 3 : 5) : 120);
      else {
        let d = 1;
        while (
          d < 120 &&
          (g.pel ? clamp(1.55 - d / 18, 0.25, 1) : /^(smg|dpblick|blick|drumblick|nailer)$/.test(k) ? clamp(1.45 - d / 45, 0.5, 1) : 1) *
            Math.min(1, (0.4 / Math.max(1e-6, s * d)) ** 2) >=
            0.5
        )
          d++;
        r.rng = d;
      }
    } else {
      const b = BLADES[k];
      let t = 0,
        n = 0;
      r.dmg = r.sum = r.rch = r.kb = 0;
      b.combo.forEach((c, i) => {
        const h = c[5] || 1,
          last = i === b.combo.length - 1;
        r.dmg = Math.max(r.dmg, c[2]);
        r.sum += c[2] * h;
        r.rch = Math.max(r.rch, c[3]);
        const kb = c[4] * (last && h < 3 ? 1.3 : 1);
        if (Math.abs(kb) > Math.abs(r.kb)) r.kb = kb;
        n += h;
        t += this.tk(c[1] * Math.max(0.55, h > 1 ? 0.16 + (0.79 * (h - 1)) / h : 0));
      });
      r.dps = r.sum / (t * H);
      r.rate = n / (t * H);
      r.lun = 5.6 * (b.lunge || 1);
    }
    return (this.memo[k] = r);
  },
  // a full bar is the best weapon of the same kind
  bar(k, s) {
    const v = this.stats(k)[s[0]];
    if (v == null) return 0;
    const m = Object.keys(this.tbl())
      .filter((q) => this.role(q) === this.role(k))
      .map((q) => this.stats(q)[s[0]])
      .filter((q) => q != null);
    if (s[3] > 0) return v / Math.max(...m);
    const e = s[0] === "spr" ? 0.5 : 0;
    return (Math.min(...m) + e) / (v + e);
  },
  fmt: (v, s) => (v == null ? "No bonus" : (s[0] === "rng" && v >= 120 ? "120+" : String(+v.toFixed(s[4]))) + s[2]),
  also(k) {
    const g = GUNS[k],
      o = [];
    if (!g) return "Combo: " + BLADES[k].combo.map((c) => (c[5] > 1 ? c[2] + "\u00d7" + c[5] : c[2])).join(", ");
    if (g.pel) o.push(g.pel + " pellets of " + g.dmg);
    if (g.burst) o.push(g.burst + " at a time");
    if (g.stick) o.push("+88 when " + g.stick + " stick");
    if (g.pierce) o.push("goes through bodies");
    if (g.scope) o.push("scope, +35% zoomed");
    if (g.tight !== undefined) o.push("tightens as it fires");
    if (g.proj === "stake") o.push("pins to walls");
    if (g.proj === "eye") o.push("bounces five times");
    if ((g.proj && PJ[g.proj] && PJ[g.proj].bl) || g.proj === "jack") o.push("blast hits everyone near");
    if (g.push > 2) o.push("shoves");
    const t = o.join(", ");
    return t ? t[0].toUpperCase() + t.slice(1) : "";
  },
  slotOf(c, k) {
    return c.guns[0] === k ? 0 : c.guns[1] === k ? 1 : c.b === k ? 2 : -1;
  },
  now() {
    return this.brw ? "" : UI.slot > 1 ? CLS[CI].b : CLS[CI].guns[UI.slot];
  },
  key(k) {
    if (k === "KeyC") this.cmp();
    else if (/^Digit[123]$/.test(k) && !this.brw) this.slot(+k[5] - 1);
    else return false;
    return true;
  },
  cmp() {
    this.pin = this.pin === this.sel ? "" : this.sel;
    AU.play("ui", 0.5);
    this.mark();
    this.tell(this.sel);
  },
  // rank by one number, or by two at once
  rank(i) {
    this.rk = this.rk.includes(i) ? this.rk.filter((q) => q !== i) : [...this.rk, i].slice(-2);
    AU.play("tick", 0.22, 1.5);
    this.grid();
  },
  chips() {
    const S = STAT[this.set()],
      sh = SHORT[this.set()],
      f = document.activeElement && document.activeElement._c,
      mk = (id, t, on, go) => {
        const b = el("button", on ? "on" : "", t);
        b._c = id;
        b.setAttribute("aria-pressed", on);
        b.onclick = go;
        return b;
      };
    $("gfl").replaceChildren(
      el("span", "cap", "Show"),
      mk("k", "All", !this.kind, () => ((this.kind = ""), this.grid())),
      ...ROLE[this.set()].map(([r, n]) => mk("k" + r, n, this.kind === r, () => ((this.kind = this.kind === r ? "" : r), this.grid()))),
    );
    $("grk").style.display = this.brw ? "none" : "";
    $("grk").replaceChildren(el("span", "cap", "Rank by"), ...S.map((s, i) => mk("r" + i, sh[i][0], this.rk.includes(i), () => this.rank(i))));
    if (f) {
      const b = [...$("gfl").children, ...$("grk").children].find((q) => q._c === f);
      b && b.focus({ preventScroll: true });
    }
  },
  tile(k = this.sel) {
    return [...$("gl").querySelectorAll("button")].find((b) => b._k === k);
  },
  slot(s, stay) {
    if (s !== UI.slot) {
      if (s > 1 !== UI.slot > 1) {
        this.rk = [];
        this.kind = "";
        this.pin = "";
        this.sel = "";
      }
      UI.slot = s;
    }
    if (!this.brw) wearNow(s);
    this.sel = this.now() || (this.sel && this.tbl()[this.sel] && this.sel) || Object.keys(this.tbl())[0];
    this.strip();
    this.grid();
    if (UI.cur === "gal" && !TOUCH && !stay) this.tile().focus({ preventScroll: true });
  },
  take() {
    const k = this.sel,
      c = CLS[CI],
      s = UI.slot;
    if (this.brw) {
      this.tell(k);
      const q = $("gsk").querySelector(".on");
      if (q && !TOUCH) q.focus({ preventScroll: true });
      return;
    }
    if (this.now() === k) {
      if (!TOUCH) back();
      return;
    }
    if (s < 2) {
      if (c.guns[1 - s] === k) c.guns[1 - s] = c.guns[s];
      c.guns[s] = k;
    } else c.b = k;
    wearNow(s);
    this.sw = 0.35;
    this.strip();
    this.mark();
    this.tell(k);
    AU.init();
    AU.play(s < 2 ? gunSnd(k) : bladeSnd(k, "slash1"), 0.6);
  },
  // ---- top: whose class it is and everything she carries
  strip() {
    const c = CLS[CI],
      b = this.brw;
    $("gst").classList.toggle("brw", !!b);
    $("gtt").textContent = b ? "Armory" : c.n;
    $("gcp").style.display = $("gcx").style.display = b ? "none" : "";
    $("gld").replaceChildren(
      ...(b
        ? [
            ["Guns", Object.keys(GUNS).length, 0],
            ["Blades", Object.keys(BLADES).length, 2],
          ].map(([n, q, s]) => {
            const e = el("button", "tab");
            e.append(el("b", "", n), el("span", "cap", q));
            e.classList.toggle("on", UI.slot > 1 === s > 1);
            e.onclick = () => this.slot(s);
            return e;
          })
        : ["Fighter", ...SLOT].map((n, i) => {
            const e = el("button"),
              k = i === 0 ? "" : i < 3 ? c.guns[i - 1] : c.b,
              on = i - 1 === UI.slot;
            const p = i ? pic(el("i", "pic"), k) : el("i", "fc");
            if (!i && c.c) MINE.face({ cc: c.c }, (u) => (p.style.backgroundImage = `url(${u})`));
            else if (!i) p.style.backgroundImage = `url(faces/${GIRLS[c.g].k}.webp)`;
            e.append(p, el("span", "cap", n), el("b", "", i ? this.name(k) : herName()));
            e.classList.toggle("on", on);
            if (on) e.setAttribute("aria-current", "true");
            e.onclick = () => (UI.cur === "classes" ? i && gallery(i - 1) : i ? this.slot(i - 1) : leaveGallery(0));
            return e;
          })),
    );
  },
  // ---- the wall: by kind, or ranked by what you asked for, with those numbers on every tile
  grid() {
    const S = STAT[this.set()],
      sh = SHORT[this.set()],
      rk = this.rk,
      K = Object.keys(this.tbl()).filter((k) => !this.kind || this.role(k) === this.kind),
      num = (k, i) => {
        const v = this.stats(k)[S[i][0]];
        return v == null ? "none" : this.fmt(v, S[i]) + sh[i][1];
      },
      mk = (k) => {
        const b = el("button");
        b._k = k;
        b.append(pic(el("i", "pic"), k), el("b", "", this.name(k)), el("u"));
        if (rk.length) b.append(el("s", "", rk.map((i) => num(k, i)).join("  \u00b7  ")));
        b.onfocus = () => this.tell(k);
        b.onclick = () => {
          const was = b._w;
          b._w = 0;
          if (TOUCH && !was) return;
          this.take();
        };
        b.onpointerdown = () => {
          b._w = this.sel === k;
        };
        return b;
      },
      o = [];
    if (rk.length) {
      // each number becomes a share of the best on the wall, so two of them can be added up fairly
      const all = Object.keys(this.tbl()),
        part = (k, i) => {
          const [q, , , d] = S[i],
            v = this.stats(k)[q];
          if (v == null) return 0;
          const m = all.map((x) => this.stats(x)[q]).filter((x) => x != null);
          return d > 0 ? v / Math.max(...m) : (Math.min(...m) + 0.05) / (v + 0.05);
        },
        v = (k) => rk.reduce((a, i) => a + part(k, i), 0);
      const h = el("h3");
      h.append(el("b", "", rk.map((i) => S[i][1]).join(" and ").replace(/ and (.)/, (m, c) => " and " + c.toLowerCase())), el("span", "", rk.length > 1 ? "Best at both first" : "Best first"));
      o.push(h, ...K.sort((a, b) => v(b) - v(a)).map(mk));
    } else
      for (const [r, n, d] of ROLE[this.set()]) {
        const L = K.filter((k) => this.role(k) === r);
        if (!L.length) continue;
        const h = el("h3");
        h.append(el("b", "", n), el("span", "", d));
        o.push(h, ...L.map(mk));
      }
    this.chips();
    $("gl").replaceChildren(...o);
    if (K.length && !K.includes(this.sel)) this.sel = K[0];
    this.mark();
    this.tell(this.sel);
    const t = this.tile(),
      L = $("gl");
    L.scrollTop = 0;
    if (t && UI.cur === "gal" && !rk.length) t.scrollIntoView({ block: "nearest" });
  },
  // ---- the armory: what this weapon wears
  skins(k) {
    const has = typeof SKINS !== "undefined" && typeof skinOn === "function",
      on = has ? skinOn(k) || (SKINS[0] && SKINS[0].id) : "",
      f = $("gsk").contains(document.activeElement),
      Q = [],
      n = (this.skn = (this.skn || 0) + 1);
    $("gsh").classList.toggle("sk", !!this.brw);
    if (!this.brw) return;
    if (has && this.skl === k && this.skE && this.skE.on === on && $("gsk").childElementCount) return;
    this.skE = { on };
    const say = el("p", "", has ? (SKINS.find((s) => s.id === on) || {}).t || "" : "No skins in this build yet.");
    $("gsk").replaceChildren(
      ...(has
        ? [
            (() => {
              const b = el("button", "all"),
                nm = (SKINS.find((s) => s.id === on) || {}).n || "";
              b.append(el("b", "", "Put " + nm + " on every weapon"));
              b.onclick = () => {
                for (const w of [...Object.keys(GUNS), ...Object.keys(BLADES)]) setSkin(w, on);
                AU.play("reload", 0.7);
                b.firstChild.textContent = nm + " is on everything";
                for (const t of $("gl").querySelectorAll("button")) t.firstChild.style.backgroundImage = `url("skn/${t._k}.webp?v=72")`, sheet(t.firstChild, t._k, on);
              };
              return b;
            })(),
          ]
        : []),
      ...(has ? SKINS : []).map((s) => {
        const b = el("button", s.id === on ? "on" : ""),
          pc = el("i", "skp");
        b.append(pc, el("b", "", s.n));
        Q.push([pc, s.id]);
        b.setAttribute("aria-pressed", s.id === on);
        b.onmouseenter = b.onfocus = () => (say.textContent = s.t || "");
        b.onclick = () => {
          setSkin(k, s.id);
          AU.play("reload", 0.5);
          this.lk = "";
          this.skins(k);
          for (const t of $("gl").querySelectorAll("button")) if (t._k === k) pic(t.firstChild, k);
        };
        return b;
      }),
      say,
    );
    const q = $("gsk").querySelector(".on");
    if (f && q) q.focus({ preventScroll: true });
    // every skin of a weapon is one small picture strip, made ahead of time: nothing to wait for
    for (const [e, id] of Q) sheet(e, k, id);
    this.skl = k;
  },
  mark() {
    const c = CLS[CI];
    for (const b of $("gl").querySelectorAll("button")) {
      const s = this.brw ? -1 : this.slotOf(c, b._k);
      b.classList.toggle("on", s >= 0);
      b.classList.toggle("now", !this.brw && s === UI.slot);
      b.children[2].textContent = b._k === this.pin ? "Compare" : s >= 0 ? SLOT[s] : "";
    }
  },
  // ---- the one in your hand
  tell(k) {
    if (!this.tbl()[k]) return;
    const S = STAT[this.set()],
      R0 = this.pin && this.pin !== k ? this.pin : this.now() && this.now() !== k ? this.now() : "",
      a = this.stats(k),
      z = R0 ? this.stats(R0) : null,
      ro = ROLE[this.set()].find((r) => r[0] === this.role(k));
    if (this.sel !== k) {
      this.sel = k;
      UI.turn = 0;
    }
    for (const b of $("gl").querySelectorAll("button")) b.classList.toggle("sel", b._k === k);
    this.skins(k);
    const c = CLS[CI],
      s = this.slotOf(c, k),
      here = !this.brw && s === UI.slot;
    $("gdk").textContent = ro[1] + (s >= 0 && !this.brw ? ", " + (here ? "in " : "already in ") + SLOT[s] : "");
    $("gdn").textContent = this.name(k);
    $("gdt").textContent = this.line(k);
    $("gda").textContent = this.also(k);
    pic($("gdp"), k);
    $("gvs").replaceChildren(
      ...(z
        ? [el("span", "", "Against " + this.name(R0)), el("span", "up", "better"), el("span", "dn", "worse")]
        : [el("span", "", "A full bar is the best of " + ro[1].toLowerCase())]),
    );
    $("gds").replaceChildren(
      ...S.map((q) => {
        const v = a[q[0]],
          r = el("div", "sr"),
          i = el("i");
        i.style.setProperty("--v", clamp(this.bar(k, q), 0, 1));
        r.append(el("span", "", q[1]), i, el("b", "", this.fmt(v, q)));
        const e = el("em");
        if (z) {
          const w = z[q[0]],
            d = v == null || w == null ? 0 : +(v - w).toFixed(q[4]);
          if (d) {
            const up = d * q[3] > 0;
            e.className = up ? "up" : "dn";
            e.textContent = (d > 0 ? "+" : "\u2212") + Math.abs(d);
            e.setAttribute("aria-label", (up ? "better by " : "worse by ") + Math.abs(d));
          } else e.textContent = "same";
        }
        r.append(e);
        return r;
      }),
    );
    $("gds").classList.toggle("vs", !!z);
    const U = CLS.map((q, i) => [i, q.n, this.slotOf(q, k)]).filter((q) => q[2] >= 0);
    $("gca").replaceChildren(
      ...CLS.map((q, i) => {
        const e = el("i", "can" + (U.some((x) => x[0] === i) ? " on" : ""));
        e.title = q.n;
        return e;
      }),
    );
    $("gus").textContent = U.length ? U.map((q) => q[1] + " (" + SLOT[q[2]].toLowerCase() + ")").join(", ") : "No class carries it yet";
    $("gtk").style.display = this.brw ? "none" : "";
    $("gtk").textContent = UI.slot > 1 ? (here ? "Blade in hand" : "Take this blade") : here ? "In " + SLOT[UI.slot] : "Put in " + SLOT[UI.slot];
    $("gtk").classList.toggle("has", here);
    $("gcm").textContent = this.pin === k ? "Stop comparing" : "Compare";
  },
  // ---- the real model, hung on a chain in front of the rug
  scene() {
    if (this.sc) return this.sc;
    const S = (this.sc = new T3.Scene()),
      plain = (g, c) => {
        const n = g.attributes.position.count,
          a = new Float32Array(n * 4);
        for (let i = 0; i < n; i++) a.set(c, i * 4);
        g.setAttribute("acol", new T3.BufferAttribute(a, 4));
        return g;
      };
    const w = cvs(1024, 1024, (x) => {
        x.fillStyle = "#130b0d";
        x.fillRect(0, 0, 1024, 1024);
        for (let i = 0; i < 9; i++) {
          const X = i * 114;
          x.fillStyle = i & 1 ? "#1a0f10" : "#150c0e";
          x.fillRect(X, 0, 111, 1024);
          x.strokeStyle = "#0a0506";
          for (let j = 0; j < 7; j++) {
            x.lineWidth = 1 + (j % 3);
            x.beginPath();
            let a = X + 8 + j * 15;
            x.moveTo(a, 0);
            for (let y = 0; y <= 1024; y += 64) x.lineTo(a + 5 * Math.sin(y * 0.01 + i * 7 + j), y);
            x.stroke();
          }
        }
      }),
      t = ctex(w, false);
    this.wall = new T3.Mesh(new T3.PlaneGeometry(12, 12), new T3.MeshBasicMaterial({ map: t, color: 0xb4a6ac }));
    this.wall.position.z = -2.2;
    S.add(this.wall);
    const im = new Image();
    im.onload = () => {
      const x = w.getContext("2d");
      x.save();
      x.translate(512, 512);
      x.shadowColor = "#000";
      x.shadowBlur = 30;
      x.drawImage(im, -215, -215, 430, 430);
      x.restore();
      const g = x.createRadialGradient(512, 512, 20, 512, 512, 330);
      g.addColorStop(0, "#0a040730");
      g.addColorStop(0.45, "#0a0407a0");
      g.addColorStop(1, "#0a0407ee");
      x.fillStyle = g;
      x.fillRect(0, 0, 1024, 1024);
      t.needsUpdate = true;
    };
    im.src = "ui_rug.webp";
    const m = ps2(null),
      ln = new T3.Group();
    m.uniforms.uRim.value.setRGB(0.12, 0.1, 0.12);
    for (let i = 0; i < 16; i++) {
      const q = new T3.Mesh(plain(new T3.TorusGeometry(0.036, 0.011, 5, 9), [0.2, 0.18, 0.2, 0.75]), m);
      q.scale.y = 1.45;
      q.position.y = 0.1 + i * 0.082;
      q.rotation.y = i & 1 ? 1.57 : 0;
      q.frustumCulled = false;
      ln.add(q);
    }
    const hk = new T3.Mesh(plain(new T3.TorusGeometry(0.05, 0.013, 5, 12, 4.4), [0.24, 0.21, 0.22, 0.8]), m);
    hk.rotation.z = -2.2;
    hk.position.y = 0.03;
    ln.add(hk);
    this.ch = ln;
    this.hg = new T3.Group();
    this.hg.position.y = 1.4;
    this.hg.add(ln);
    this.gun = new T3.Group();
    this.hg.add(this.gun);
    S.add(this.hg);
    return S;
  },
  load(k) {
    const S = this.scene();
    for (const m of this.ms || []) m.material.dispose();
    this.gun.clear();
    this.ms = [];
    const g = GUNS[k],
      b = BLADES[k],
      mk = g ? g.m || k : b.sw || "i_fist";
    this.lk = k;
    if (!A.p2[mk] && !A.props.g[mk]) {
      $("gdp").classList.add("show");
      return;
    }
    $("gdp").classList.remove("show");
    const two = g ? g.pose === "dual" : !!b.two,
      geo_ = A.p2[mk] || A.props.g[mk];
    geo_.computeBoundingBox();
    const bx = geo_.boundingBox,
      c = bx.getCenter(V3()),
      sz = bx.getSize(V3()),
      t = this.gun;
    for (let i = 0; i < (two ? 2 : 1); i++) {
      const m = prop(mk),
        u = m.material.uniforms;
      u.uRim.value.setRGB(0.24, 0.15, 0.17);
      u.uGlow.value = 0.34;
      m.position.copy(c).negate();
      const q = new T3.Group();
      q.add(m);
      if (!g && mk !== "i_fist") q.rotation.x = Math.PI / 2;
      const L = g ? sz.z : sz.y,
        h = g ? sz.y : sz.z;
      if (two)
        q.position.set(
          i ? -Math.max(0.05, sz.x * 0.7) : Math.max(0.05, sz.x * 0.7),
          (i ? -0.5 : 0.5) * (g ? h * 0.62 : Math.max(h * 0.8, 0.16)),
          (i ? -1 : 1) * (g ? L * 0.22 : L * 0.08),
        );
      t.add(q);
      this.ms.push(m);
    }
    t.rotation.set(0, 0, 0);
    t.position.set(0, 0, 0);
    t.scale.setScalar(1);
    t.updateMatrixWorld(true);
    t.parent.updateMatrixWorld(true);
    const B_ = new T3.Box3();
    for (const q of t.children) {
      q.updateMatrixWorld(true);
      B_.union(new T3.Box3().setFromObject(q));
    }
    const s = B_.getSize(V3());
    this.dim = { r: Math.hypot(s.x, s.z) / 2, h: s.y, t: g ? 0.1 : 0.34 };
  },
  cam(dt) {
    if (this.lk !== this.sel) this.load(this.sel);
    const q = $("g3d").getBoundingClientRect(),
      W_ = innerWidth,
      H_ = innerHeight,
      still = matchMedia("(prefers-reduced-motion:reduce)").matches,
      D = 6,
      vh = 2 * D * Math.tan(12 * D2R),
      px = vh / H_,
      tiny = q.height < 96;
    if (this.tiny !== tiny || this.tk0 !== this.lk) {
      this.tiny = tiny;
      this.tk0 = this.lk;
      this.scene();
      $("gdp").classList.toggle("show", tiny || !this.ms.length);
      this.hg.visible = !tiny;
    }
    if (!still) this.sw *= Math.exp(-dt * 1.6);
    const d = this.dim || { r: 0.5, h: 0.4, t: 0 },
      s = Math.min((q.width * px * 0.47) / Math.max(0.05, d.r), (q.height * px * 0.62) / Math.max(0.05, d.h + d.r * 2 * Math.sin(d.t))),
      sw = still ? 0 : 0.02 * Math.sin(G.time * 1.1) + this.sw * Math.sin(G.time * 9) * 0.3,
      g = this.gun;
    g.rotation.set(0.1, Math.PI / 2 + UI.turn, 0, "YXZ");
    g.rotation.order = "YXZ";
    this.hg.rotation.z = sw;
    g.scale.setScalar(s);
    const top = d.h * 0.5 * s;
    g.position.y = -1.4;
    this.ch.position.y = -1.4 + top;
    this.ch.scale.setScalar(Math.max(0.5, q.height * px));
    CAM.position.set(0, 0.1, D);
    CAM.lookAt(0, q.height * px * 0.06, 0);
    CAM.fov = 24;
    CAM.aspect = W_ / H_;
    CAM.setViewOffset(W_, H_, W_ / 2 - (q.left + q.width / 2), H_ / 2 - (q.top + q.height / 2), W_, H_);
    CAM.updateMatrixWorld();
  },
};
const stage = () => (UI.cur === "gal" && state === "menu" ? ARM.scene() : SC);
const herName = () => {
  const c = CLS[CI];
  return c.c && ME.c !== undefined ? c.cn || "Your own" : ME.n;
};
function gallery(s, brw = 0) {
  ARM.brw = brw;
  ARM.pin = "";
  ARM.sel = "";
  ARM.rk = [];
  ARM.kind = "";
  UI.turn = 0;
  UI.rest = 0;
  UI.slot = -1;
  UI.hold = s;
  show(["gal"]);
  ARM.slot(s);
}
const pickGun = (s) => gallery(s),
  pickBlade = () => gallery(2);
function leaveGallery(f) {
  UI.turn = 0;
  UI.rest = 2;
  if (ARM.brw) {
    resetP();
    toMenu();
    $("go6").focus();
    return;
  }
  const s = f === 0 ? -1 : UI.slot;
  wearNow();
  show(["classes"]);
  card();
  if (!TOUCH) $("gld").children[s + 1].focus();
}
// ---------------------------------------------------------------- make your own girl. Parts and colours come from custom.js; without that file this screen never shows
const ownOk = () => typeof CP !== "undefined" && typeof loadCustom === "function" && typeof cpCode === "function" && CP.slots.length > 0;
const MINE = {
  spec: null,
  g: 0,
  cn: "",
  to: 0,
  at: "ready",
  hist: [],
  run: 0,
  zm: 0,
  tz: 0,
  fy: 0.93,
  hk: 1,
  n: 0,
  draft: {},
  open() {
    if (!ownOk()) return;
    const c = CLS[CI],
      d = this.draft[CI];
    this.to = CI;
    this.hist = [];
    this.run = 0;
    this.g = d ? d.g : c.g;
    this.cn = d ? d.cn : c.cn || "";
    this.spec = cpFix(
      d ? d.spec : (c.c && cpParse(c.c)) || (c.cc && cpParse(c.cc)) || (typeof CPRESETS !== "undefined" && CPRESETS[CI % CPRESETS.length].s) || cpRandom(),
    );
    UI.turn = 0;
    UI.rest = 3;
    this.at = "ready";
    $("mid1").classList.add("on");
    $("mid2").classList.remove("on");
    this.focus();
    this.head();
    this.slots();
    this.opts();
    show(["mine"]);
    this.apply();
    this.say("");
  },
  say(t) {
    $("mst").textContent = t;
  },
  key(k) {
    if (k === "KeyZ") this.undo();
    else if (k === "KeyR") this.random();
    else return false;
    return true;
  },
  snap() {
    this.hist.push({ spec: { ...this.spec }, g: this.g, cn: this.cn });
    if (this.hist.length > 60) this.hist.shift();
    $("mun").disabled = false;
  },
  undo() {
    const h = this.hist.pop();
    if (!h) return;
    Object.assign(this, h);
    this.after();
    this.thumbs();
    AU.play("ui", 0.5);
  },
  random() {
    this.snap();
    this.spec = cpFix(cpRandom());
    this.after();
    this.thumbs();
    UI.rest = 0;
    AU.play("reload", 0.5);
  },
  after() {
    this.head();
    this.slots();
    this.mark();
    this.apply();
  },
  pick(k, i) {
    if (k === "power") {
      if (this.g === i) return;
      this.snap();
      this.g = i;
    } else if (k === "ready") {
      this.snap();
      this.spec = cpFix(CPRESETS[i].s);
    } else {
      if (this.spec[k] === i) return;
      this.snap();
      this.spec[k] = i;
    }
    this.after();
    if (k !== "power" && k !== this.at) this.thumbs();
    AU.play("reload", 0.4);
  },
  list() {
    return [
      ...(typeof CPRESETS !== "undefined" ? [{ k: "ready", n: "Ready made", t: "part", opts: CPRESETS }] : []),
      ...CP.slots,
      { k: "power", n: "Power", t: "power", opts: GP().map((g) => ({ n: g.sig, d: g.sd })) },
    ];
  },
  val(s) {
    return s.k === "power" ? this.g : s.k === "ready" ? s.opts.findIndex((p) => cpCode(p.s) === cpCode(this.spec)) : this.spec[s.k] | 0;
  },
  // dress the girl on the stage. Only the newest change counts
  apply() {
    const n = ++this.n,
      code = cpCode(this.spec),
      c = { ...CLS[CI], g: this.g, c: code };
    this.draft[CI] = { spec: { ...this.spec }, g: this.g, cn: this.cn };
    let slow = setTimeout(() => n === this.n && this.say("Dressing her"), 250);
    loadCustom(code)
      .then(() => {
        clearTimeout(slow);
        if (n !== this.n || UI.cur !== "mine") return;
        const t = UI.turn;
        setGirl(kitOf(c));
        resetP();
        P.yaw = P.byaw = Math.PI;
        UI.turn = t;
        this.say("");
        this.tint();
      })
      .catch(() => {
        clearTimeout(slow);
        if (n === this.n) this.say("Those clothes would not load. Try another.");
      });
  },
  tint() {
    document.documentElement.style.setProperty("--fl", `rgb(${ME.fl.map((v) => Math.round(Math.min(1, v * 1.15) ** 0.8 * 255)).join()})`);
  },
  head() {
    $("mnm").textContent = this.cn || "Your own";
    $("mtx").textContent = typeof cpText === "function" ? cpText(this.spec) : "";
    $("mto").textContent = CLS[this.to].n;
    $("mun").disabled = !this.hist.length;
  },
  slots() {
    const f = document.activeElement && document.activeElement._s,
      box = $("msl"),
      y = box.scrollTop,
      x = box.scrollLeft;
    box.replaceChildren(
      ...this.list().map((s) => {
        const b = el("button"),
          o = s.opts[this.val(s)];
        b._s = s.k;
        b.append(el("b", "", s.n), s.t === "color" && o ? Object.assign(el("i", "sw"), { style: "--c:" + o.c }) : el("span", "", o ? o.n : "Mixed"));
        b.classList.toggle("on", s.k === this.at);
        b.onclick = () => {
          this.at = s.k;
          this.focus();
          this.slots();
          this.opts();
        };
        return b;
      }),
    );
    box.scrollTop = y;
    box.scrollLeft = x;
    const on = box.querySelector(".on");
    if (on && box.offsetParent) on.scrollIntoView({ block: "nearest", inline: "nearest" });
    const q = [...box.children].find((b) => b._s === f);
    if (q) q.focus({ preventScroll: true });
  },
  // look where the change happens
  focus() {
    const k = this.at,
      h = /^(head|hair|hairc|paint|extra|skin)$/.test(k),
      f = k === "shoes";
    this.fy = h ? 1.64 : f ? 0.2 : k === "bottom" ? 0.62 : /^(top|outer|gloves|extra2)$/.test(k) ? 1.18 : 0.93;
    if (UI.cur === "mine") {
      if (h) UI.turn = 0;
      UI.rest = h ? 1e9 : 3;
    }
    this.tz = h ? 0.8 : f ? 0.62 : /^(top|outer|gloves|extra2|bottom)$/.test(k) ? 0.42 : 0;
  },
  opts() {
    const s = this.list().find((q) => q.k === this.at) || this.list()[0],
      o = $("mop");
    o.className = s.t === "color" ? "co" : s.t === "step" ? "st" : s.t === "power" ? "po" : "";
    $("mon").textContent = s.n;
    o.replaceChildren(
      ...s.opts.map((q, i) => {
        const b = el("button");
        b._i = i;
        if (s.t === "color") b.append(Object.assign(el("i", "sw"), { style: "--c:" + q.c }));
        if (s.t === "part") {
          const c = el("canvas");
          c.width = c.height = 136;
          c.className = "th";
          b.append(c);
        }
        if (s.t === "step") b.append(Object.assign(el("i", "bl"), { style: "--v:" + (s.opts.length > 1 ? i / (s.opts.length - 1) : 0) }));
        b.append(el("b", "", q.n));
        if (q.d) b.append(el("span", "", q.d));
        b.onclick = () => this.pick(s.k, i);
        return b;
      }),
    );
    o.scrollTop = 0;
    this.mark();
    const n = o.querySelector(".on");
    n && n.scrollIntoView({ block: "nearest" });
    this.thumbs();
  },
  // small pictures of every choice, on her as she is now. Sewn one at a time so the page never stalls
  TH: new Map(),
  VIEW: {
    ready: [1.42, 0.96],
    head: [1.67, 0.42],
    paint: [1.67, 0.42],
    hair: [1.62, 0.66],
    extra: [1.76, 0.62],
    extra2: [1.42, 0.86],
    top: [1.28, 0.92],
    outer: [1.1, 1.34],
    bottom: [0.62, 1.24],
    gloves: [1.02, 0.92],
    shoes: [0.27, 0.82],
  },
  thumbs() {
    clearTimeout(this.tt);
    const k = this.at,
      V = this.VIEW[k];
    if (!V) return;
    const base = k === "ready" ? "" : cpCode({ ...this.spec, [k]: 0 }),
      go = () => {
        if (UI.cur !== "mine" || this.at !== k || document.hidden) return;
        const box = $("mop"),
          y0 = box.scrollTop - 40,
          y1 = y0 + box.clientHeight + 80,
          b = [...box.children].find((b) => {
            const c = b.firstChild;
            if (!c || c.className !== "th" || c._f === base) return false;
            const y = b.offsetTop - box.offsetTop;
            return y + b.offsetHeight > y0 && y < y1;
          });
        if (!b) {
          box.onscroll = () => {
            clearTimeout(this.tt);
            this.tt = setTimeout(go, 120);
          };
          return;
        }
        const c = b.firstChild,
          id = k + b._i + base,
          put = (z) => {
            c._f = base;
            c.getContext("2d").drawImage(z, 0, 0);
            c.classList.add("ok");
          },
          hit = this.TH.get(id);
        if (hit) {
          put(hit);
          go();
          return;
        }
        const code = cpCode(k === "ready" ? CPRESETS[b._i].s : { ...this.spec, [k]: b._i });
        loadCustom(code)
          .then(() => {
            if (UI.cur !== "mine") return;
            const z = document.createElement("canvas");
            z.width = z.height = 136;
            this.shoot(code, V, z);
            if (this.TH.size > 160) this.TH.clear();
            this.TH.set(id, z);
            if (c.isConnected) put(z);
          })
          .catch(() => {
            c._f = base;
          })
          .finally(() => {
            this.tt = setTimeout(go, 60);
          });
      };
    this.tt = setTimeout(go, 260);
  },
  shoot(code, V, z) {
    if (!A["~" + code]) return;
    const S = this.TS || (this.TS = Object.assign(new T3.Scene(), { background: new T3.Color(0.1, 0.028, 0.036) })),
      r = new Rig("~" + code),
      cam = this.TC || (this.TC = new T3.PerspectiveCamera(24, 1, 0.06, 60));
    S.add(r.root);
    r.setTails(tlOf(kitOf({ ...CLS[CI], g: this.g, c: code })));
    cam.aspect = innerWidth / innerHeight;
    const D = (V[1] / (2 * Math.tan(12 * D2R))) * Math.max(1, 1 / cam.aspect);
    const aim = (k) => {
      const y = V[0] * k;
      cam.position.set(Math.sin(0.42) * D, y + 0.04 * D, Math.cos(0.42) * D);
      cam.lookAt(0, y, 0);
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
    };
    aim(1);
    rootQ.identity();
    for (let i = 0; i < 24; i++) {
      r.zero();
      POSE.stand(r, 0.4, 1.1);
      r.limb(B.uaR, B.laR, [-0.5, -0.86, 0.12], [-0.22, -0.72, 0.66]);
      r.limb(B.uaL, B.laL, [0.45, -0.9, -0.05], [0.3, -0.8, 0.4]);
      r.solve(1 / 60, 30);
      if (r.tm) r.tails(1 / 60, r.root.position, rootQ, cam.position);
    }
    aim(r.p[B.head].y / 1.637);
    r.mat.uniforms.uRim.value.setRGB(0.12, 0.09, 0.11);
    r.mat.uniforms.uGlow.value = 0;
    const L = G.uni.uSunD.value,
      l0 = L.clone();
    L.set(0.55, 0.62, 0.55).normalize();
    PO.render(S, cam);
    L.copy(l0);
    const c = R.domElement,
      k = Math.min(c.width, c.height);
    z.getContext("2d").drawImage(c, (c.width - k) / 2, (c.height - k) / 2, k, k, 0, 0, z.width, z.height);
    S.remove(r.root);
    if (r.tm) S.remove(r.tm);
    r.dispose();
  },
  mark() {
    const s = this.list().find((q) => q.k === this.at),
      v = s ? this.val(s) : -1;
    for (const b of $("mop").children) {
      b.classList.toggle("on", b._i === v);
      b.setAttribute("aria-pressed", b._i === v);
    }
  },
  save() {
    const c = CLS[this.to],
      code = cpCode(this.spec);
    c.c = c.cc = code;
    c.g = c.cg = this.g;
    c.cn = this.cn;
    delete this.draft[CI];
    delete this.draft[this.to];
    CI = this.to;
    saveCls();
    AU.play("deal", 0.7);
    this.leave();
  },
  leave() {
    UI.turn = 0;
    UI.rest = 2;
    UI.keep = "";
    wearNow();
    show(["classes"]);
    card();
    if (!TOUCH && $("cmk").offsetParent) $("cmk").focus();
  },
  // a small picture of her for the wall
  FC: {},
  face(c, put) {
    const k = c.cc;
    if (this.FC[k]) return put(this.FC[k]);
    loadCustom(k)
      .then(() => {
        const z = document.createElement("canvas");
        z.width = z.height = 160;
        this.shoot(k, [1.6, 0.52], z);
        put((this.FC[k] = z.toDataURL("image/webp", 0.85)));
      })
      .catch(() => {});
  },
  // the girl on the stage runs with the same motion as in the fight
  pose(dt) {
    const r = RG;
    if (this.run) {
      const y = Math.PI + UI.turn,
        v = 13.6;
      P.yaw = P.byaw = y;
      P.ground = true;
      P.slide = 0;
      P.sprint = 1;
      P.aimT = 0;
      P.pit = 0;
      P.vel.set(Math.sin(y) * v, 0, Math.cos(y) * v);
      const o = P.pos.clone();
      P.stepPh = Math.floor((P.ph || 0) / Math.PI);
      try {
        animP(dt, V3(Math.sin(y), 0, Math.cos(y)), v);
      } finally {
        P.vel.set(0, 0, 0);
        P.pos.copy(o);
      }
      r.root.position.copy(P.pos);
      r.root.rotation.set(0, y, 0);
    }
    for (const m of [...r.gun, r.sw, r.sw2]) if (m) m.visible = false;
    this.hk = lerp(this.hk, this.run ? 1 : clamp(r.p[B.head].y / 1.637, 0.85, 1.15), 1 - Math.exp(-dt * 6));
    this.zm = lerp(this.zm, this.tz, 1 - Math.exp(-dt * 6));
  },
};
function wireMine() {
  $("cmk").style.display = ownOk() ? "" : "none";
  $("cmk").onclick = () => MINE.open();
  if (!ownOk()) return;
  $("mbk").onclick = () => MINE.leave();
  $("mra").onclick = () => MINE.random();
  $("mun").onclick = () => MINE.undo();
  $("msv").onclick = () => MINE.save();
  $("mrn").onclick = () =>
    rename(
      $("mrn"),
      MINE.cn || "Your own",
      (v) => {
        MINE.snap();
        MINE.cn = v === "Your own" ? "" : v;
      },
      () => MINE.after(),
    );
  const to = (d) => {
    MINE.to = (MINE.to + d + CLS.length) % CLS.length;
    MINE.head();
    AU.play("tick", 0.22, 1.5);
  };
  $("mtl").onclick = () => to(-1);
  $("mtr").onclick = () => to(1);
  const gait = (n) => {
    MINE.run = n;
    $("mid1").classList.toggle("on", !n);
    $("mid2").classList.toggle("on", !!n);
    if (!n) (resetP(), (P.yaw = P.byaw = Math.PI));
  };
  $("mid1").onclick = () => gait(0);
  $("mid2").onclick = () => gait(1);
  const zo = (d) => (MINE.tz = clamp(MINE.tz + d, 0, 1));
  $("mzi").onclick = () => zo(0.25);
  $("mzo").onclick = () => zo(-0.25);
  addEventListener(
    "wheel",
    (e) => {
      if (UI.cur === "mine" && !e.target.closest(".pnl")) zo(-Math.sign(e.deltaY) * 0.12);
    },
    { passive: true },
  );
  const T = new Map();
  let d0 = 0;
  $("mine").addEventListener("pointerdown", (e) => {
    if (!e.target.closest(".pnl,button")) T.set(e.pointerId, [e.clientX, e.clientY]);
    d0 = 0;
  });
  $("mine").addEventListener("pointermove", (e) => {
    if (!T.has(e.pointerId)) return;
    T.set(e.pointerId, [e.clientX, e.clientY]);
    if (T.size === 2) {
      const [a, b] = [...T.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (d0) zo((d - d0) / 260);
      d0 = d;
      UI.rest = 2;
    }
  });
  for (const q of ["pointerup", "pointercancel"])
    addEventListener(q, (e) => {
      T.delete(e.pointerId);
      d0 = 0;
    });
}
// ---------------------------------------------------------------- duel: where
function pickMap(ai) {
  ai = ai === 1;
  $("pkt").textContent = ai ? "Duel the AI" : "1v1";
  $("pkx").onclick = ai ? openStory : openOnline;
  $("pkl").classList.toggle("few", MAPK.length < 11);
  const see = (k) => {
    $("mpp").style.background = `url(map_${k || "any"}.webp) center/cover no-repeat, #1c0206 url(map_any.webp) center/cover no-repeat`;
  };
  $("pkl").replaceChildren(
    ...[{ k: "", n: "Any map" }, ...MAPK.map((k) => ({ k, n: MAPS[k].n }))].map((q) => {
      const b = el("button", "", q.n);
      b.onfocus = () => see(q.k);
      b.onclick = () => {
        if (!ai) return startDuo(q.k);
        RD.pm = q.k;
        begin("duel");
      };
      return b;
    }),
  );
  see("");
  show(["picker"]);
}
// a duel is a room for two. The code itself says it is a duel (D) and which map, so a friend only needs the link
async function startDuo(k) {
  const i = k ? MAPK.indexOf(k) : MAPK.length + ((Math.random() * (CODE.length - MAPK.length)) | 0),
    r = () => CODE[(Math.random() * CODE.length) | 0];
  await openOnline();
  if (NET.base) goOnline("D" + CODE[i] + r() + r(), 1);
}
// ---------------------------------------------------------------- options: a line you slide or a line you flick through
const OPT = [
  [
    "Play",
    ["Difficulty", "diff", ["Easy", "Normal", "Sinister"]],
    ["View", "fp", ["Third person", "First person"]],
    ["X sensitivity", "sx", 0.1, 5, 0.01, 1],
    ["Y sensitivity", "sy", 0.1, 5, 0.01, 1],
    ["Hook key also dashes", "fd", ["Off", "On"]],
    ["Field of view", "fov", 70, 115, 1, 1],
    ["Aim help", "aid", 0, 1.6, 0.1, 0, "Story and co-op only. 1v1 and FFA are the same for everyone."],
  ],
  ["Sound", ["Music", "mus", 0, 1, 0.05], ["Sounds", "sfx", 0, 1, 0.05]],
  [
    "Picture",
    ["Sharpness", "px3", 180, 600, 20],
    ["Screen shake", "shake", 0, 1.5, 0.1],
    ["Hit words", "nums", ["Off", "On"]],
    ["Grab marker", "hint", ["Off", "On"]],
  ],
];
function buildOptions() {
  const row = ([t, k, a, z, st, ty, no]) => {
      const o = k === "px3" ? "px" : k,
        d = el("div", "o"),
        set = (v) => {
          opt[o] = v;
          SAVE.set(k, v);
          AU.vol();
          if (o === "px") resize();
          if (o === "fp") HD.view();
        };
      d.append(el("span", "", t));
      if (Array.isArray(a)) {
        const b = el("button", "v"),
          sp = el("span"),
          dr = () => {
            sp.textContent = a[clamp(Math.round(opt[o] || 0), 0, a.length - 1)];
            b.setAttribute("aria-label", t + ": " + sp.textContent);
          },
          ch = (q) => {
            set((Math.round(opt[o] || 0) + q + a.length) % a.length);
            dr();
            AU.play("tick", 0.22, 1.5);
          };
        b._lr = ch;
        b.onclick = (e) => {
          const r = b.getBoundingClientRect();
          ch(e.clientX && e.clientX < r.left + r.width * 0.35 ? -1 : 1);
        };
        b.append(sp);
        b._dr = dr;
        d.append(b);
      } else {
        const i = el("input");
        Object.assign(i, { type: "range", min: a, max: z, step: st });
        i.setAttribute("aria-label", t);
        i._dr = () => {
          i.value = opt[o] == null ? 1 : opt[o];
          i.style.setProperty("--v", ((i.value - a) / (z - a)) * 100 + "%");
        };
        i.oninput = () => {
          set(+i.value);
          i._dr();
        };
        d.append(i);
        // type it in: anything inside the range counts, even finer than the slider steps
        if (ty) {
          const n = el("input");
          Object.assign(n, { type: "number", min: a, max: z, step: "any", inputMode: "decimal" });
          n.setAttribute("aria-label", t + ", typed");
          d.classList.add("n");
          const sh = () => (n.value = +(+opt[o]).toFixed(3));
          i.addEventListener("input", sh);
          n._dr = sh;
          n.oninput = () => {
            const v = parseFloat(n.value);
            if (!(v >= a && v <= z)) return;
            set(v);
            i._dr();
          };
          n.onchange = () => {
            const v = parseFloat(n.value);
            if (Number.isFinite(v)) set(clamp(v, a, z));
            i._dr();
            sh();
          };
          n.onkeydown = (e) => {
            if (e.key === "Enter") n.blur();
            e.stopPropagation();
          };
          d.append(n);
        }
      }
      if (no) d.append(el("small", "", no));
      return d;
    },
    grp = (g) => {
      const f = document.createDocumentFragment();
      f.append(el("h3", "", g[0]), ...g.slice(1).map(row));
      return f;
    },
    l = el("div"),
    r = el("div");
  l.append(grp(OPT[0]));
  r.append(grp(OPT[1]), grp(OPT[2]));
  $("ob").replaceChildren(l, r);
}
const root = () => (LIVE.on ? "live" : state === "pause" ? "pause" : "menu");
function openOptions() {
  for (const e of $("ob").querySelectorAll("button,input")) e._dr();
  $("ob").scrollTop = 0;
  show(["opts"]);
}
// ---- keys
function drawBinds() {
  const f = document.activeElement && document.activeElement._a;
  $("kbl").replaceChildren(
    ...ACT.map((a) => {
      const d = el("div"),
        b = el("button", REB === a[0] ? "wait" : "", REB === a[0] ? "Press a key" : keyName(BIND[a[0]]));
      b._a = a[0];
      b.setAttribute("aria-label", "Change " + a[1]);
      b.onclick = () => {
        if (REB === a[0]) return;
        setTimeout(() => {
          REB = a[0];
          drawBinds();
        }, 0);
      };
      d.append(el("span", "", a[1]), b);
      return d;
    }),
  );
  if (f) {
    const q = [...$("kbl").querySelectorAll("button")].find((b) => b._a === f);
    q && q.focus();
  }
}
function openKeys() {
  UI.back = UI.cur === "opts" ? "opts" : root();
  REB = null;
  drawBinds();
  $("kbl").scrollTop = 0;
  show(["keysp"]);
}
function closeKeys() {
  REB = null;
  UI.keep = UI.back;
  if (UI.back === "opts") openOptions();
  else show(LIVE.on ? ["hud", "live"] : [root()]);
}
// ---------------------------------------------------------------- online lobby
// the wire heel turns while you wait for somebody
let OHL = null;
function heelWait(on) {
  const b = $("ohl");
  b.classList.toggle("on", !!on && typeof Holo === "function");
  if (!on || typeof Holo !== "function") {
    if (OHL) {
      OHL.destroy();
      OHL = null;
    }
    b.replaceChildren();
    return;
  }
  if (OHL) return;
  const c = el("canvas");
  b.append(c);
  try {
    OHL = new Holo(c, { color: "#ff2433" });
    OHL.show("Red Bottoms", { callouts: [] });
  } catch (e) {
    OHL = null;
    heelWait(0);
  }
}
function drawLobby() {
  if (!$("online").classList.contains("on")) return;
  const st = $("ost"),
    ok = NET.base && !NET.dead;
  for (const b of [...$("orow").children, $("ojn")]) b.disabled = !ok;
  heelWait(1);
  st.classList.toggle("wt", !ok && NET.state === "wait");
  st.textContent = ok
    ? UI.inv
      ? (UI.inv[0] === "D" ? "You are invited to a 1v1" : UI.inv[0] === "W" ? "You are invited to co-op" : "You are invited to an FFA") + ". Put your name in, then press Join."
      : "Pick one to open a room. The invite link is copied for you, so just send it."
    : NET.state === "wait"
      ? "Connecting"
      : "This browser can\u2019t play online. Try Chrome, Edge, Firefox or Safari. Story still works.";
  if (UI.inv && ok) {
    $("ocd").value = UI.inv;
    if (!TOUCH) $("ojn").focus();
  } else if (ok && !TOUCH && !typing(document.activeElement) && !$("online").contains(document.activeElement)) $("ocw").focus();
}
async function openOnline() {
  AU.init();
  $("onm").value = NET.nm;
  show(["online"]);
  NET.state = NET.base ? "ok" : "wait";
  drawLobby();
  await NET.open();
  NET.state = "ok";
  drawLobby();
}
async function goOnline(code, mine) {
  code = String(code || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 4);
  if (code.length < 4) {
    $("ost").textContent = "A room code has four letters or numbers.";
    return;
  }
  NET.nm = cleanName($("onm").value);
  if (NET.nm === "Someone") NET.nm = ME.n;
  SAVE.set("name", NET.nm);
  if (UI.joining) return;
  UI.joining = 1;
  const cp =
    mine && navigator.clipboard
      ? navigator.clipboard.writeText(inviteUrl(code)).then(
          () => 1,
          () => 0,
        )
      : 0;
  for (const b of [...$("orow").children, $("ojn")]) b.disabled = true;
  $("ost").textContent = mine ? "Opening room " + code : "Looking for room " + code;
  $("ost").classList.add("wt");
  heelWait(1);
  try {
    await NET.join(code);
  } catch (e) {
    $("ost").textContent =
      e && e.code === "limit_reached"
        ? code[0] === "D"
          ? "That 1v1 already has two players."
          : "That room is full. Try another."
        : e && e.code === "blocked"
          ? "Found the room, but your network and your friend\u2019s would not connect. Try a phone hotspot, or have the other person open the room."
          : "Could not reach the matchmaker. Check your internet and try again.";
    return;
  } finally {
    UI.joining = 0;
    for (const b of [...$("orow").children, $("ojn")]) b.disabled = false;
    $("ost").classList.remove("wt");
  }
  UI.inv = "";
  begin(code[0] === "W" ? "coop" : "brawl");
  if (NET.room && NET.room.first) HD.toast((await cp) ? "Invite link copied. Send it to a friend" : "Press Esc to copy the invite link");
}
// the link friends open: phones get the share sheet, everything else the clipboard
async function invite(e) {
  const b = (e && e.currentTarget) || $("inv"),
    u = inviteUrl(NET.code),
    say = (t) => {
      b.textContent = t;
      clearTimeout(UI.it);
      UI.it = setTimeout(() => (b.textContent = "Copy invite link"), 2500);
    };
  if (TOUCH && navigator.share) {
    try {
      await navigator.share({ title: TITLE, text: "Room " + NET.code, url: u });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(u);
    say("Link copied");
  } catch {
    const o = $(LIVE.on ? "lvs" : "rst");
    o.textContent = u;
    o.style.userSelect = "text";
  }
}
// a code that starts with W is a co-op room, so a friend only needs the code
const CODE = "ABCDEFGHJKMNPQRSTUVWXYZ23456789",
  newCode = (co) =>
    (co ? "W" : "ABCEFGHJKMNPQRSTUVXYZ"[(Math.random() * 21) | 0]) + Array.from({ length: 3 }, () => CODE[(Math.random() * CODE.length) | 0]).join("");
// fullscreen also lets the page keep Ctrl+W, so holding Control to slide can't close the tab
async function full() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    await navigator.keyboard?.lock?.();
  } catch {}
}
function wire() {
  buildClasses();
  buildOptions();
  bindUi();
  wireMine();
  const gb = document.querySelector("#touch [data-b=grab]");
  if (gb && !ACT.some((a) => a[0] === "grab")) gb.style.display = "none";
  armsReady.then(() => {
    card();
    last.g1 = last.g2 = "";
  });
  const on = (m) => {
    for (const k in m) $(k).onclick = m[k];
  };
  on({
    go: openStory,
    sca: () => begin("waves"),
    sdu: () => pickMap(1),
    str: () => begin("train"),
    go3: openOnline,
    go4: openClasses,
    go5: openOptions,
    go6: () => gallery(0, 1),
    gtk: () => ARM.take(),
    gcm: () => ARM.cmp(),
    gcp: () => {
      pickClass(CI - 1);
      if (UI.cur === "gal") ARM.slot(UI.slot, 1);
    },
    gcx: () => {
      pickClass(CI + 1);
      if (UI.cur === "gal") ARM.slot(UI.slot, 1);
    },
    op2: openOptions,
    kb: openKeys,
    kb2: openKeys,
    kbx: closeKeys,
    kbr: () => {
      for (const a of ACT) BIND[a[0]] = a[2];
      SAVE.set("bind", BIND);
      remap();
      REB = null;
      drawBinds();
    },
    ox: toMenu,
    cbk: toMenu,
    gbk: leaveGallery,
    inv: invite,
    omk: () => goOnline(newCode(), 1),
    ocw: () => goOnline(newCode(1), 1),
    odu: () => pickMap(),
    dco: openOnline,
    ojn: () => goOnline($("ocd").value),
    crn: () => rename($("crn")),
    rs: resume,
    qt: menu,
    ag: () => begin(RD.mode),
    mn: menu,
    pz: () => state === "play" && pause(),
    amb: () => (I.rel = 1),
    no: () => take(-1),
    fin: () => (I.fin = 1),
    fs: full,
    fs2: full,
  });
  // the way into fullscreen leaves once you are in, and comes back when you are out
  const fsb = () => {
    const no = !document.documentElement.requestFullscreen || !!document.fullscreenElement;
    for (const k of ["fs", "fs2"]) $(k).style.display = no ? "none" : "";
  };
  fsb();
  document.addEventListener("fullscreenchange", fsb);
  for (const e of $("dif").querySelectorAll("[data-v]"))
    e.onclick = () => hard(+e.dataset.v);
  $("dif").querySelector(".bk").onclick = toMenu;
  LIVE.wire();
  $("opts").querySelector(".bk").onclick = () => {
    if (root() !== "menu") {
      UI.keep = root();
      show(LIVE.on ? ["hud", "live"] : ["pause"]);
    } else toMenu();
  };
  $("ocd").onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === "Enter") goOnline($("ocd").value);
  };
  $("onm").onkeydown = (e) => e.stopPropagation();
}
// ---------------------------------------------------------------- hits: a drawn Japanese word instead of a number (Suda's marks.webp)
// b soft hit, B heavy hit, h head, s blade, k kill: [x, y, w, h] on the sheet
const MARKS = {
    h: [[589, 2, 237, 131], [830, 2, 135, 127], [2, 167, 134, 127], [140, 167, 236, 126], [380, 167, 232, 126]],
    k: [[2, 2, 203, 161]],
    s: [[209, 2, 186, 154], [399, 2, 186, 145]],
    B: [[2, 298, 344, 113], [350, 298, 216, 106], [570, 298, 214, 103], [788, 298, 227, 93]],
    b: [[2, 415, 229, 90], [235, 415, 216, 87], [455, 415, 216, 85], [675, 415, 190, 85], [869, 415, 117, 85], [2, 509, 185, 82]],
  },
  MARKZ = { b: 0.46, B: 0.6, h: 0.72, s: 0.62, k: 0.95 },
  markL = {};
function hitWord(n) {
  if (!n.ko && n.e && n.e.dead) {
    n.ko = 1;
    n.t = G.time;
  }
  const k = n.ko ? "k" : n.sl ? "s" : n.h ? "h" : n.d > 75 ? "B" : "b";
  if (n.k !== k) {
    n.k = k;
    n.t1 = G.time;
    const L = MARKS[k];
    let i = (Math.random() * L.length) | 0;
    if (L.length > 1 && i === markL[k]) i = (i + 1) % L.length;
    markL[k] = i;
    const c = L[i],
      s = n.el.style;
    s.width = c[2] + "px";
    s.height = c[3] + "px";
    s.margin = `${-c[3] / 2}px 0 0 ${-c[2] / 2}px`;
    s.backgroundPosition = `${-c[0]}px ${-c[1]}px`;
  }
  // slams in too big, tilts, settles
  const a = G.time - n.t1;
  return (MARKZ[k] * clamp(innerHeight / 760, 0.55, 1.4) * (1 + 1.1 * Math.exp(-a * 24))).toFixed(3);
}
// ---------------------------------------------------------------- the girl on the stage
// fx: where she stands across the picture, d: how far, y/ly: eye and aim height, o: which side we look from
function menuCam(dt, pt) {
  if (state === "deal") {
    const f = V3(Math.sin(DL.a), 0, Math.cos(DL.a));
    CAM.position
      .copy(P.pos)
      .addScaledVector(f, -0.75)
      .setY(P.pos.y + 1.5);
    CAM.lookAt(DL.p.x, DL.p.y + (pt ? 1.3 : 1.42), DL.p.z);
    CAM.fov = pt ? 66 : 50;
    CAM.updateProjectionMatrix();
    CAM.updateMatrixWorld();
    return;
  }
  if (UI.cur === "gal") {
    ARM.cam(dt);
    return;
  }
  CAM.aspect = innerWidth / innerHeight;
  const wide = innerWidth > 1100 && innerHeight > 600,
    s = UI.cur,
    mz = MINE.zm,
    mf = (a, b) => lerp(a, b, mz),
    W_ = pt
      ? {
          menu: [0.5, 4.5, 0.9, 1.42, 50, 0.14],
          dif: [0.5, 3.2, 1.3, 1.0, 36, 0.2],
          classes: [0.5, 4.9, 1.0, 0.42, 46, 0],
          mine: [0.5, mf(4.6, 1.6), mf(1.0, MINE.fy * MINE.hk + 0.02), mf(0.3, MINE.fy * MINE.hk - 0.42), 46, 0],
        }
      : {
          menu: [0.72, 3.2, 0.62, 1.36, 50, 0.5],
          classes: [wide ? 0.355 : 0.24, 3.75, 1.0, 0.93, 36, 0],
          dif: [0.5, 3.1, 1.3, 1.19, 36, 0.3],
          mine: [wide ? 0.27 : 0.23, mf(3.75, 1.25), mf(1.0, MINE.fy * MINE.hk + 0.04), mf(0.93, MINE.fy * MINE.hk), 36, 0],
        },
    t = W_[s] || W_.menu;
  if (s === "classes") {
    const q = $("cpn").getBoundingClientRect(),
      H_ = innerHeight,
      T = $("gst").getBoundingClientRect().bottom + 4,
      B_ = pt ? q.top : H_ - 6,
      f = pt ? 0.849 : 0.65;
    if (!pt) t[0] = q.left / innerWidth / 2;
    if (B_ - T > 90) {
      const V = 2.2 / ((B_ - T) / H_), // how much height the whole picture must show
        d = pt ? 4.9 : V / f,
        l = 0.93 - (0.5 - (T + B_) / 2 / H_) * V;
      if (pt) t[4] = (2 * Math.atan(V / 2 / d)) / D2R;
      t[1] = d;
      t[2] = l + (pt ? 0.12 : 0.06);
      t[3] = l;
    }
  }
  const c = (UI.c = UI.c || [...t]),
    k = matchMedia("(prefers-reduced-motion:reduce)").matches ? 1 : 1 - Math.exp(-dt * 7);
  for (let i = 0; i < 6; i++) c[i] = lerp(c[i], t[i], k);
  const z = P.pos,
    a = c[5],
    bx = -Math.sin(a),
    bz = -Math.cos(a),
    h = (0.5 - c[0]) * 2 * Math.tan(c[4] * 0.5 * D2R) * CAM.aspect * c[1],
    rx = bz,
    rz = -bx,
    y = z.y + c[2] + Math.sin(G.time * 0.5) * 0.02;
  CAM.position.set(z.x + bx * c[1] + rx * h, y, z.z + bz * c[1] + rz * h);
  CAM.lookAt(z.x + rx * h, z.y + c[3], z.z + rz * h);
  CAM.fov = c[4];
  CAM.updateProjectionMatrix();
  CAM.updateMatrixWorld();
}
function menuPose(dt) {
  const r = RG,
    k = GN.pose,
    mi = UI.cur === "mine",
    cl = mi || UI.cur === "classes" || UI.cur === "gal",
    bl = cl && !mi && UI.hold === 2;
  if (cl && UI.cur !== "gal") {
    // she faces you, and turns only when you drag her
  } else UI.turn = lerp(wrapA(UI.turn), 0, 1 - Math.exp(-dt * 6));
  const yaw = Math.PI + UI.turn + (UI.c ? UI.c[5] : 0);
  r.root.rotation.set(0, yaw, 0);
  r.root.scale.setScalar(1);
  r.root.visible = r.mesh.visible = true;
  r.root.position.copy(P.pos);
  r.zero();
  POSE.stand(r, G.time);
  r.rot(B.head, 0, 1, 0, cl ? 0 : -6);
  const up = k === "rifle" || k === "dual";
  if (bl) {
    if (ME.fist) {
      r.limb(B.uaR, B.laR, [-0.42, -0.6, 0.5], [0.12, 0.75, 0.62]);
      r.limb(B.uaL, B.laL, [0.42, -0.6, 0.5], [-0.12, 0.75, 0.62]);
    } else {
      r.limb(B.uaR, B.laR, [-0.46, -0.72, 0.42], [-0.2, 0.3, 0.9]);
      if (ME.two) r.limb(B.uaL, B.laL, [0.46, -0.72, 0.42], [0.2, 0.3, 0.9]);
      else r.limb(B.uaL, B.laL, [0.45, -0.9, -0.15], [0.35, -0.6, 0.5]);
      r.blade.set(-0.24, 1, 0.05).normalize();
      r.blade2.set(0.24, 1, 0.05).normalize();
    }
  } else if (up && !mi) {
    r.limb(B.uaR, B.laR, [-0.46, -0.7, 0.2], [-0.16, 1, 0.26]);
    r.limb(B.uaL, B.laL, [0.5, -0.85, 0.1], [0.2, -0.75, 0.6]);
  } else {
    if (cl && !mi) r.limb(B.uaR, B.laR, [-0.42, -0.5, 0.7], [-0.25, -0.05, 1]);
    else r.limb(B.uaR, B.laR, [-0.5, -0.86, 0.12], [-0.22, -0.72, 0.66]);
    r.limb(B.uaL, B.laL, [0.45, -0.9, -0.15], [0.35, -0.6, 0.5]);
  }
  r.solve(dt, 12);
  if (r.warm) settle(r, 12);
  // a little light of her own while you dress her
  {
    const g = r.mat.uniforms.uGlow;
    if (r.g0 === undefined) r.g0 = g.value;
    g.value = r.g0 + (mi ? 0.42 : cl ? 0.16 : 0);
  }
  rootQ.setFromAxisAngle(UP, yaw);
  if (r.tm) {
    r.tm.visible = true;
    r.tails(dt, P.pos, rootQ, CAM.position);
  }
  r.tw = 0;
  placeWeapons(r, up ? 1 : cl ? -0.1 : -0.62, up ? 0.14 : cl ? 1 : 0.78, bl, false);
  if (!bl && up && r.gun[1]) {
    r.hand(B.haL, r.gun[1].position, 0.85);
    r.gun[1].quaternion.setFromUnitVectors(Z, t1.set(0.1, -0.7, 0.7).normalize());
  }
  deck(r, dt, false);
  if (mi) MINE.pose(dt);
}
