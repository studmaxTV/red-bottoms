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
  e.style.background = `url("skn/${k}.webp?v=137") ${(i / (SKINS.length - 1)) * 100}% 50% / ${SKINS.length * 100}% 100% no-repeat`;
}
function pic(e, k, sk) {
  const no = !(GUNS[k] || BLADES[k]);
  e.classList.toggle("no", no);
  if (no) return e;
  const id = sk || skinOn(k),
    put = (u) => (e.style.background = 'url("' + u + '") center/contain no-repeat');
  e._pc = k + "~" + id;
  if (!SK_GL[id]) put("wpn/" + k + ".webp");
  else cell(k, id).then((u) => e._pc === k + "~" + id && put(u));
  return e;
}
// one picture cut out of the ready-made strip. Painting the model fresh took a sixth of a second, in the middle of a fight
const CELLS = new Map(),
  STRIPS = new Map();
function cell(k, id) {
  const q = k + "~" + id;
  if (!CELLS.has(q)) {
    if (!STRIPS.has(k)) {
      const m = new Image();
      m.src = `skn/${k}.webp?v=137`;
      STRIPS.set(k, m.decode().then(() => m));
    }
    CELLS.set(
      q,
      STRIPS.get(k)
        .then((m) => {
          const W = m.width / SKINS.length;
          return cvs(W, m.height, (x) => x.drawImage(m, -W * SKI[id], 0)).toDataURL();
        })
        .catch(() => (CELLS.delete(q), STRIPS.delete(k), "wpn/" + k + ".webp")),
    );
  }
  return CELLS.get(q);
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
const list = (c) => [...$(SIG.on && c === "gal" && CMPV.st === 2 ? "sg-cmp" : c).querySelectorAll("button,input")].filter((e) => e.offsetParent && !e.disabled),
  first = (c) => {
    const L = list(c);
    return c === "gal"
      ? $("gl").querySelector(".sel") || L[0]
      : c === "mine"
        ? $("mnv")
        : c === "classes" && !$("cll").offsetParent
          ? $("gg").querySelector(".on") || $("gg").firstChild
          : L.find((e) => e.classList.contains("on")) || L.find((e) => e.closest(".ls")) || L[0];
  },
  typing = (e) => e && (e.tagName === "SELECT" || (e.tagName === "INPUT" && e.type !== "range"));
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
    b.scrollIntoView({ block: b.closest("#gl") ? "center" : "nearest" });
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
  if (UI.cur === "mine" && MINE.nav(e)) {
    eat();
    return;
  }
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
  if (UI.cur === "gal" && k === "Escape" && SIG.on && CMPV.off()) {
    eat();
    return;
  }
  if (UI.cur === "gal" && !e.repeat && ARM.key(k)) {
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
    if (SIG.on && b && b.closest("#gl,#pkl,#ob,#sg-cmp")) return; // here a click chooses, passing over it does not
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
    if ((UI.cur === "classes" || UI.cur === "gal" || UI.cur === "mine") && !e.target.closest("button,input,.rug,.pnl,#mbr")) dg = e.clientX;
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
  if (typeof HGR !== "undefined" && HGR.back) HGR.back(); // your own blade again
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
      MHL = SIG.on ? new BHeel(c, { cell: innerHeight < 520 ? 2 : Math.max(3, Math.round(innerHeight / 290)) }) : new Holo(c, { color: "#ff2433" });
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
// the ones you made yourself: every class can wear any of them
const HERS = {
  L: (SAVE.get("hers", []) || []).filter((h) => h && typeof h.c === "string"),
  max: 12,
  put() { SAVE.set("hers", this.L); },
  at(code) { return this.L.findIndex((h) => h.c === code); },
  // a girl from before there was a list
  old() {
    let n = 0;
    for (const c of CLS) if (c.cc && this.at(c.cc) < 0 && this.L.length < this.max) n = this.L.push({ c: c.cc, g: c.cg | 0, n: c.cn || "", ph: c.pk === c.cc ? c.ph : "" });
    if (n) this.put();
  },
  wear(h) {
    const c = CLS[CI];
    c.c = c.cc = h.c;
    c.g = c.cg = h.g | 0;
    c.cn = h.n;
    c.o = 0;
    if (h.ph) (c.ph = h.ph), (c.pk = h.c);
    else delete c.pk;
  },
  drop(i) {
    const h = this.L.splice(i, 1)[0];
    for (const c of CLS) if (c.cc === h.c) for (const k of ["c", "cc", "cg", "cn", "ph", "pk"]) delete c[k];
    this.put();
    saveCls();
  },
};
const GP = () => (typeof PLAYABLE === "function" ? PLAYABLE() : GIRLS.filter((g) => !g.m));
function pickGirl(i) {
  const c = CLS[CI];
  c.o = i < 0 ? 0 : out0(i);
  if (i < 0) {
    if (!HERS.L[-i - 1]) return MINE.open(1);
    HERS.wear(HERS.L[-i - 1]);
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
      b.style.backgroundImage = `url(faces/${g.k}.webp?v=144)`;
      SIG.put(b, `faces/${g.k}.webp?v=144?v=144`, 56, 56, 0);
      b.append(el("b", "", g.n));
      b.classList.toggle("on", !c.c && c.g === i);
      b.setAttribute("aria-label", g.n);
      b.onclick = () => pickGirl(i);
      return b;
    }),
  );
  if (ownOk()) {
    HERS.old();
    HERS.L.forEach((h, j) => {
      const b = el("button"),
        n = h.n || NONAME,
        q = { cc: h.c, cg: h.g, ph: h.ph, pk: h.ph ? h.c : "" };
      b.append(el("b", "", n));
      b.setAttribute("aria-label", n);
      MINE.face(q, (u) => {
        if (h.ph !== q.ph && q.ph) (h.ph = q.ph), HERS.put();
        b.style.backgroundImage = `url(${u})`;
        SIG.put(b, u, 56, 56, 0);
      });
      b.classList.toggle("on", c.c === h.c);
      b.onclick = () => pickGirl(-1 - j);
      $("gg").append(b);
    });
    if (HERS.L.length < HERS.max) {
      const b = el("button", "nw");
      b.append(el("b", "", "New girl"));
      b.setAttribute("aria-label", "Make a new girl");
      b.onclick = () => MINE.open(1);
      $("gg").append(b);
    }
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
      ? [["Change her", () => MINE.open(), 1, -1]]
      : Array.from({ length: nLook(k) }, (_, i) => [
          lookName(k, i),
          () => {
            c.o = i;
            wearNow();
            AU.play("reload", 0.4);
          },
          i === (c.o | 0),
          i,
        ]);
  // hers first, the one she wears by default
  if (!own && out0(c.g) && o[out0(c.g)]) o.unshift(...o.splice(out0(c.g), 1));
  w.replaceChildren(
    ...o.map(([t, go, on, n]) => {
      const b = el("button"),
        q = el("i");
      if (n < 0) q.append(el("em", "", "+"));
      else q.style.backgroundImage = `url(faces/fit_${k}_${n}.webp)`;
      b.append(q, el("b", "", t));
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
  {
    const e = $("pwl").querySelector(".emb");
    e ? EMB.put(e, EMB.key(ME), 1) : $("pwl").prepend(EMB.el(EMB.key(ME), 1));
  }
  $("pwd").textContent = ME.sd;
  const c = CLS[CI];
  girlWall();
  outfits(c);
  if ($("gst").parentNode === $("classes")) {
    ARM.brw = 0;
    UI.slot = -1;
    ARM.strip();
  }
  $("cmk").textContent = "Make a new girl";
  {
    let b = $("cbest");
    if (!b) $("pwl").after((b = Object.assign(el("button", "sm"), { id: "cbest" })));
    const k = GIRLS[c.g].k, B_ = BEST[k], on = B_ && c.guns[0] === B_[0] && c.guns[1] === B_[1] && c.b === B_[2];
    b.style.display = B_ ? "" : "none";
    b.disabled = !!on;
    b.textContent = on ? "Strongest weapons on" : "Give her the strongest weapons";
    b.onclick = () => {
      [c.guns[0], c.guns[1], c.b] = B_;
      wearNow();
      AU.play("reload", 0.5);
    };
  }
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
const rk_ = (a, sh) => "Sort: " + (a.rk.length ? a.rk.map((i) => sh[i][0]).join(" + ") : "type");
const ARM = {
  sel: "",
  pin: "",
  rk: [],
  kind: "",
  brw: 0,
  pg: 0,
  fam: "blood",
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
          (g.pel ? clamp(1.55 - d / 18, 0.25, 1) : /^(dpblick|blick|nailer)$/.test(gunBase(k)) ? clamp(1.45 - d / 45, 0.5, 1) : 1) *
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
        t += this.tk(slGap(c[1]));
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
    const f = gunBase(k);
    return gunBase(c.guns[0]) === f ? 0 : gunBase(c.guns[1]) === f ? 1 : c.b === k ? 2 : -1;
  },
  now() {
    return this.brw ? "" : UI.slot > 1 ? CLS[CI].b : CLS[CI].guns[UI.slot];
  },
  key(k) {
    if (this.brw && k === "KeyC") return false;
    if (k === "KeyC") this.cmp();
    else if (/^Digit[123]$/.test(k) && !this.brw) this.slot(+k[5] - 1);
    else return false;
    return true;
  },
  cmp() {
    if (this.brw) {
      if (this.pg) return this.all();
      this.mul = this.mul ? null : new Set([this.sel]);
      AU.play("tick", 0.3, 1.3);
      this.mark();
      return this.tell(this.sel);
    }
    if (SIG.on) return CMPV.hold();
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
    if (SIG.on) {
      const o = el("button", "sg-sort", rk_(this, sh));
      o._c = "sort";
      o.setAttribute("aria-expanded", $("grk").classList.contains("open"));
      o.onclick = () => ($("grk").classList.toggle("open"), this.chips());
      $("gfl").append(o);
    }
    if (f) {
      const b = [...$("gfl").children, ...$("grk").children].find((q) => q._c === f);
      b && b.focus({ preventScroll: true });
    }
  },
  tile(k = this.sel) {
    return [...$("gl").querySelectorAll("button")].find((b) => b._k === k);
  },
  slot(s, stay) {
    if (SIG.on) CMPV.off();
    if (this.brw && this.pg) this.page(0);
    if (s !== UI.slot) {
      if (s > 1 !== UI.slot > 1) {
        this.mul = this.mul ? new Set() : null;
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
    if (this.brw) return this.page(1);
    if (this.now() === k) {
      if (!TOUCH) back();
      return;
    }
    if (s < 2) {
      if (gunBase(c.guns[1 - s]) === gunBase(k)) c.guns[1 - s] = gunBase(c.guns[s]) === gunBase(k) ? c.guns.find((q) => gunBase(q) !== gunBase(k)) || (k === "sniper" ? "dmr" : "sniper") : c.guns[s];
      c.guns[s] = k;
    } else c.b = k;
    wearNow(s);
    this.sw = 0.35;
    this.strip();
    this.mark();
    this.tell(k);
    AU.init();
    s < 2 ? gunFire(k, 0.6) : bladeSwing(k, "slash1", 0.6);
  },
  // ---- top: whose class it is and everything she carries
  // beside a weapon on the class page: up and down through the skins you have
  skw(e, k) {
    const w = el("div", "wsl"),
      q = el("div", "skc"),
      nm = el("span"),
      go = (d) => {
        const L = SKINS.filter((s) => typeof BOX === "undefined" || BOX.has(k, s.id)),
          s = L[(Math.max(0, L.findIndex((x) => x.id === skinOn(k))) + d + L.length) % L.length];
        setSkin(k, s.id);
        AU.play("tick", 0.35, d > 0 ? 1.4 : 1.1);
        pic(e.querySelector(".pic"), k);
        nm.textContent = s.id === "none" ? "Factory" : s.n;
        w.classList.add("sh");
        clearTimeout(w._t);
        w._t = setTimeout(() => w.classList.remove("sh"), 1600);
      },
      b = (l, c, d) => {
        const x = el("button", c);
        x.setAttribute("aria-label", l + " skin for " + this.name(k));
        x.onclick = () => go(d);
        return x;
      };
    q.append(b("Previous", "", -1), b("Next", "sdn", 1));
    w.append(q, e, nm);
    return w;
  },
  strip() {
    const c = CLS[CI],
      b = this.brw;
    this.strip.cl = !b && $("gst").parentNode === $("classes");
    $("gst").classList.toggle("brw", !!b);
    $("gtt").textContent = b ? "Skins" : c.n;
    $("gcp").style.display = $("gcx").style.display = b ? "none" : "";
    $("gld").replaceChildren(
      ...(b
        ? [
            ["Guns", Object.keys(GUNS).filter((k) => !GUNS[k].style).length, 0],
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
            if (!i && c.c) MINE.face(c, (u) => (p.style.backgroundImage = `url(${u})`));
            else if (!i) p.style.backgroundImage = `url(faces/${GIRLS[c.g].k}.webp?v=144?v=144)`;
            if (SIG.on && !i) SIG.put(p, `faces/${GIRLS[c.g].k}.webp?v=144?v=144`, 56, 56, 0);
            e.append(p, el("span", "cap", n), el("b", "", i ? this.name(k) : herName()));
            if (SIG.on && i) e.append(el("i", "claw c" + i));
            e.classList.toggle("on", on);
            if (on) e.setAttribute("aria-current", "true");
            e.onclick = () => (UI.cur === "classes" ? i && gallery(i - 1) : i ? this.slot(i - 1) : leaveGallery(0));
            return i && this.strip.cl ? this.skw(e, k) : e;
          })),
    );
  },
  // ---- the wall: by kind, or ranked by what you asked for, with those numbers on every tile
  grid() {
    const S = STAT[this.set()],
      sh = SHORT[this.set()],
      rk = this.rk,
      K = Object.keys(this.tbl()).filter((k) => !(GUNS[k] && GUNS[k].style) && (!this.kind || this.role(k) === this.kind)),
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
        b.onclick = (e) => {
          const was = b._w;
          b._w = 0;
          if (SIG.on && CMPV.st === 1) return k === this.pin ? 0 : CMPV.show(this.pin, k);
          if (this.brw && this.mul) {
            this.mul.has(k) ? this.mul.delete(k) : this.mul.add(k);
            AU.play("tick", 0.3, this.mul.has(k) ? 1.5 : 0.9);
            this.skl = "";
            this.tell(k);
            return this.mark();
          }
          if ((TOUCH || (SIG.on && e.detail)) && !was) return;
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
        // in the armory a kind is a button: it selects everything of that kind, or lets it all go again
        if (this.brw) {
          h._L = L;
          h.className = "pick";
          h.tabIndex = 0;
          h.setAttribute("role", "checkbox");
          h.append(el("em", ""));
          h.onclick = () => {
            this.mul = this.mul || new Set();
            const all = L.every((k) => this.mul.has(k));
            for (const k of L) all ? this.mul.delete(k) : this.mul.add(k);
            AU.play("tick", 0.35, all ? 0.9 : 1.5);
            this.skl = "";
            this.mark();
            this.tell(all ? this.sel : L[0]);
          };
          h.onkeydown = (e) => {
            if (e.key === "Enter" || e.key === " ") e.preventDefault(), e.stopPropagation(), h.onclick();
          };
        }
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
  // the armory has two pages: pick a weapon, then dress it
  page(n) {
    if (this.pg === n) return;
    clearTimeout(this.lkT);
    if (!n) for (const m of this.ms || []) skinMat(m, skinOn(this.sel));
    this.pg = n;
    clearInterval(this.cyT);
    this.lkd = "";
    if (n && this.mul && this.mul.size) {
      if (!this.mul.has(this.sel)) this.sel = [...this.mul][0];
      // several weapons: they take turns in front of the wall, each in the skin you are looking at
      if (this.mul.size > 1) this.cyT = setInterval(() => (UI.cur === "gal" && this.pg ? (performance.now() - (this.cyA || 0) > 6000 && this.turn(1)) : clearInterval(this.cyT)), 1900);
    }
    if (n) this.fam = (SKINS.find((s) => s.id === skinOn(this.sel)) || {}).g || "blood";
    if (!n) this.mul = null;
    this.skl = "";
    $("gsh").classList.toggle("dr", !!n);
    $("gpn").classList.toggle("dr", !!n);
    this.strip();
    this.chips();
    this.mark();
    this.tell(this.sel);
    const q = n ? $("gsk").querySelector(".on") || $("gsk").querySelector(".sk1") : this.tile();
    if (q && !TOUCH) q.focus({ preventScroll: true });
    if (n) $("gsk").scrollTop = 0;
  },
  // the next of the selected weapons
  turn(d) {
    const T = [...(this.mul || [])];
    if (T.length < 2) return;
    const id = this.lkd;
    this.sel = T[(T.indexOf(this.sel) + d + T.length) % T.length];
    UI.turn = 0;
    this.tell(this.sel);
    if (id) this.look(id);
  },
  // which of them is on show, with arrows
  cyc() {
    let e = $("gcy");
    const T = this.brw && this.pg && this.mul && this.mul.size > 1 ? [...this.mul] : null;
    if (!e) {
      if (!T) return;
      e = el("div");
      e.id = "gcy";
      const b = (t, l, d) => {
        const q = el("button", "", t);
        q.setAttribute("aria-label", l);
        q.onclick = () => ((this.cyA = performance.now()), AU.play("tick", 0.3, 1.3), this.turn(d));
        return q;
      };
      e.append(b("\u2039", "Previous weapon", -1), el("b"), b("\u203a", "Next weapon", 1));
      $("gpn").prepend(e);
    }
    e.style.display = T ? "" : "none";
    if (T) e.children[1].textContent = this.name(this.sel) + "  " + (T.indexOf(this.sel) + 1) + " / " + T.length;
  },
  wearIt(id, T) {
    for (const q of T) setSkin(q, id);
    AU.play("reload", 0.5);
    this.lk = this.skl = "";
    for (const t of $("gl").querySelectorAll("button")) if (T.includes(t._k)) pic(t.firstChild, t._k);
    this.skins(this.sel);
  },
  walls() {
    return [...$("gl").querySelectorAll("button")].map((b) => b._k);
  },
  // how a skin looks before you put it on: on the model in front of you, back again when you look away
  look(id) {
    const s = SKINS.find((q) => q.id === id) || SKINS[0];
    this.lkd = this.mul && this.mul.size > 1 && id !== skinOn(this.sel) ? id : "";
    $("gdn").textContent = s.id === "none" ? "Factory" : s.n;
    $("gdt").textContent = s.t || "";
    clearTimeout(this.lkT);
    this.lkT = setTimeout(() => {
      if (UI.cur === "gal" && this.brw) for (const m of this.ms || []) skinMat(m, this.pg ? id : skinOn(this.sel));
    }, 70);
  },
  skins(k) {
    this.cyc();
    // the wall of skins stays as it is while the weapons take turns
    if (this.pg && this.mul && this.mul.size > 1) k = [...this.mul][0];
    const on = skinOn(k),
      f = $("gsk").contains(document.activeElement);
    $("gsh").classList.toggle("sk", !!this.brw);
    if (!this.brw) {
      this.pg = 0;
      $("gpn").classList.remove("dr");
      $("gsh").classList.remove("dr");
      return;
    }
    if (!this.pg) return;
    const id = k + this.fam + on + (this.mul ? this.mul.size : 0);
    if (this.skl === id) return;
    this.skl = id;
    const tabs = el("div", "fm"),
      L = SKINS.filter((s) => s.g === this.fam),
      wear = (s) => {
        const T = this.mul && this.mul.size ? [...this.mul] : [k];
        this.wearIt(s, T);
        this.look(s);
      };
    tabs.append(
      ...FAMS.map(([g, n]) => {
        const e = el("button", g === this.fam ? "on" : "", n);
        e.setAttribute("aria-pressed", g === this.fam);
        e.onclick = () => {
          this.fam = g;
          AU.play("tick", 0.3, 1.3);
          this.skins(k);
          $("gsk").scrollTop = 0;
          const q = [...$("gsk").querySelectorAll(".fm button")].find((x) => x.classList.contains("on"));
          if (q && !TOUCH) q.focus({ preventScroll: true });
        };
        return e;
      }),
    );
    $("gsk").replaceChildren(
      tabs,
      ...[SKINS[0], ...L].map((s) => {
        const e = el("button", "sk1" + (s.id === on ? " on" : "")),
          pc = el("i", "skp");
        e._s = s.id;
        sheet(pc, k, s.id);
        e.append(pc, el("b", "", s.n));
        e.setAttribute("aria-pressed", s.id === on);
        e.onmouseenter = e.onfocus = () => this.look(s.id);
        e.onclick = () => wear(s.id);
        return e;
      }),
    );
    $("gsk").onmouseleave = () => this.look(skinOn(this.sel));
    const q = $("gsk").querySelector(".sk1.on") || $("gsk").querySelector(".sk1");
    if (f && q) q.focus({ preventScroll: true });
  },
  // every gun, or every blade, in what this one is wearing
  all() {
    this.wearIt(skinOn(this.sel), Object.keys(this.tbl()));
    $("gcm").textContent = "Done, all of them";
  },
  mark() {
    const c = CLS[CI];
    for (const h of $("gl").querySelectorAll("h3.pick")) {
      const n = h._L.filter((k) => this.mul && this.mul.has(k)).length;
      h.classList.toggle("on", n === h._L.length);
      h.setAttribute("aria-checked", n === h._L.length ? "true" : n ? "mixed" : "false");
      h.lastChild.textContent = n === h._L.length ? "All selected" : n ? n + " of " + h._L.length : "Select all";
    }
    for (const b of $("gl").querySelectorAll("button")) {
      const s = this.brw ? -1 : this.slotOf(c, b._k);
      b.classList.toggle("on", s >= 0);
      b.classList.toggle("now", !this.brw && s === UI.slot);
      b.children[2].textContent = b._k === this.pin ? "Compare" : this.brw && this.mul && this.mul.has(b._k) ? "Selected" : s >= 0 ? SLOT[s] : "";
      b.classList.toggle("pkd", !!(this.brw && this.mul && this.mul.has(b._k)));
    }
  },
  // ---- the looks of one gun, next to each other. They all shoot the same
  styles(k) {
    let w = $("gsty");
    if (!w) $("gdt").after((w = Object.assign(el("div"), { id: "gsty" })));
    const b = gunBase(k), L = STYLES[b] && GUNS[k] ? [b, ...STYLES[b]] : [];
    w.style.display = L.length ? "" : "none";
    w.replaceChildren(
      ...L.map((q) => {
        const e = el("button", q === k ? "on" : "");
        e.append(pic(el("i", "pic"), q), el("span", "", GUNS[q].n));
        e.onclick = () => {
          if (q === this.sel) return this.brw ? 0 : this.take();
          const c = CLS[CI], s = UI.slot, worn = !this.brw && s < 2 && gunBase(c.guns[s]) === b;
          this.tell(q);
          if (worn) this.take();
          else AU.play("tick", 0.3, 1.3);
        };
        return e;
      }),
    );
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
    for (const b of $("gl").querySelectorAll("button")) b.classList.toggle("sel", b._k === gunBase(k));
    this.skins(k);
    this.styles(k);
    const c = CLS[CI],
      s = this.slotOf(c, k),
      here = !this.brw && s === UI.slot && this.now() === k;
    $("gdk").textContent = ro[1] + (s >= 0 && !this.brw ? ", " + (here ? "in " : "already in ") + SLOT[s] : "");
    $("gdn").textContent = this.name(k);
    $("gdt").textContent = this.line(k);
    if (this.brw) {
      const w = SKINS.find((q) => q.id === skinOn(k)) || SKINS[0];
      if (this.pg) {
        $("gdk").textContent = this.mul && this.mul.size > 1 ? this.mul.size + (UI.slot > 1 ? " blades" : " guns") : this.name(k);
        this.look(w.id);
      } else $("gdk").textContent = w.id === "none" ? ro[1] : "Wearing " + w.n;
    }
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
    $("gtk").style.display = this.brw && this.pg ? "none" : "";
    $("gtk").textContent = this.brw ? (this.mul ? "Skin for " + this.mul.size : "Change skin") : UI.slot > 1 ? (here ? "Blade in hand" : "Take this blade") : here ? "In " + SLOT[UI.slot] : "Put in " + SLOT[UI.slot];
    $("gtk").classList.toggle("has", here);
    $("gtk").disabled = !!(this.brw && this.mul && !this.mul.size);
    $("gcm").textContent = this.brw ? (this.pg ? (UI.slot > 1 ? "Wear it on every blade" : "Wear it on every gun") : this.mul ? "Stop selecting" : "Select") : this.pin === k ? "Stop comparing" : "Compare";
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
    g.rotation.set(0.1, Math.PI / 2 + UI.turn + (SIG.on && !still ? 0.5 * Math.sin(G.time * 0.55) : 0), 0, "YXZ");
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
const stage = () => (UI.cur === "box" && state === "menu" ? BOX.scene() : UI.cur === "gal" && state === "menu" ? ARM.scene() : SC);
const herName = () => {
  const c = CLS[CI];
  return c.c && ME.c !== undefined ? c.cn || NONAME : ME.n;
};
function gallery(s, brw = 0) {
  ARM.brw = brw;
  ARM.pg = 0;
  ARM.mul = null;
  for (const q of ["gsh", "gpn"]) $(q).classList.remove("dr");
  ARM.pin = "";
  ARM.sel = "";
  ARM.rk = [];
  ARM.kind = "";
  UI.turn = 0;
  UI.slot = -1;
  UI.hold = s;
  show(["gal"]);
  ARM.slot(s);
}
const FAMS = [["blood", "Blood"], ["horror", "Horror"], ["rich", "Rich"], ["colour", "Colours"]];
const pickGun = (s) => gallery(s),
  pickBlade = () => gallery(2);
function leaveGallery(f) {
  if (ARM.brw && ARM.pg) return ARM.page(0);
  UI.turn = 0;
  if (SIG.on) CMPV.off();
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
const NONAME = "Nameless"; // the girl you make, until you name her
// the same clothes as pieces, so the creator opens on what she is wearing: face, hair, hair colour, skin, top, outer, bottom, hands, boots, head piece, neck, cloth 1, cloth 2, blood
const WEARS = {
  ribs: "hollow side black porcelain cage none stitch black laced none none soot driedblood 2",
  ribs_2: "hollow bun black porcelain vest none grave lace laced fingers none soot driedblood 1",
  ribs_3: "hollow side black porcelain bones coat bones bone bone none none soot driedblood 1",
  vesper: "priest blunt black porcelain laced count lace none laced none cross soot driedblood 1",
  vesper_2: "lace blunt black porcelain puff none widow lace needle crown none soot midnight 1",
  vesper_3: "priest blunt black porcelain laced inq strap none needle none none soot driedblood 1",
  mask: "gas crop black fair vest none cargo black straps none tanks soot rust 2",
  mask_2: "gas crop black fair vest plague cargo rubber butcher none none coal driedblood 2",
  mask_3: "gas crop black fair strait none stitch none laced none none bone soot 2",
  riot: "stitch nun black grey habit none habit none butcher none none soot bone 3",
  riot_2: "stitch nunb black grey rubber apron stitch rubber butcher none none soot driedblood 3",
  riot_3: "stitch nunb black grey laced cape shroud none needle halo cross soot driedblood 1",
  knox: "brute tail black fair crop none shorts box fight horns none driedblood soot 2",
  knox_2: "brute tail black fair crop robe teeth wrap fight horns none soot driedblood 1",
  knox_3: "brute tail black fair plate plates shorts gaunt iron horns none coal soot 1",
  spine: "paper shaved black porcelain grown none grown black bone halo spikes soot soot 0",
  spine_2: "paper shaved black porcelain flayed none grown black bone crest spine driedblood driedblood 2",
  spine_3: "paper shaved black porcelain grown none husk black bone ram hands coal soot 0",
  fang: "grin part black porcelain vest none strap black needle none fan soot driedblood 2",
  fang_2: "grin bun black porcelain kimono none short none ankle pins none driedblood bone 1",
  fang_3: "grin part black porcelain tank bite teeth black spiked none none soot bone 1",
  ash: "patch side bonewhite fair wraps none hakama none ankle none none soot driedblood 2",
  ash_2: "patch tail bonewhite fair lamel boards strap none iron oni none soot driedblood 1",
  ash_3: "patch side bonewhite fair wraps none shroud wrap ankle none none oldlinen driedblood 3",
};
const wornSpec = (c) => {
  const k = skinId(c),
    b = typeof CP_BAKED !== "undefined" && CP_BAKED[k],
    w = (WEARS[k] || WEARS[GIRLS[c.g].k] || WEARS.ribs).split(" ");
  if (b) return cpFix(cpMake(b));
  const o = {};
  ["head", "hair", "hairc", "skin", "top", "outer", "bottom", "gloves", "shoes", "extra", "extra2", "c1", "c2"].forEach((q, i) => (o[q] = w[i]));
  o.blood = +w[13];
  return cpFix(cpMake(o));
};
// which slot sits under which word. A slot nobody listed lands under Extras by itself
const MGRP = [["Hair", "hair", "hprint"], ["Face", "head", "paint"], ["Skin", "skin"], ["Shirt", "top"], ["Outerwear", "outer"], ["Bottoms", "bottom"], ["Heels", "shoes"], ["Accessories", "gloves", "mask", "extra", "extra2", "wings"], ["Abilities", "power"]],
  // what a power does, in words. By the girl whose power code runs
  MPOW = {
    ribs: "Spin with your blade for a full second. Everyone close to you is cut over and over. Use it in the middle of a crowd.",
    vesper: "Leap high, then slam down. Everyone under you is hit. Use it from a jump, on a group.",
    mask: "Throw a knife and you appear where it lands. Use it to catch a runner, or to get out.",
    riot: "Hooks grab up to three of them and drag them to you, then you cut them all. Use it on people who keep their distance.",
    knox: "One huge punch. They fly, and knock over whoever is behind them. Use it up close.",
    spine: "Hits everyone around you, in a full circle. No aiming. Use it when you are surrounded.",
    fang: "Jump on one of them, bite, and get health back. Use it when you are hurt.",
    encore: "One scream in every direction. It hits everyone around you, even behind you. Use it when they close in.",
    ash: "Marks up to six of them and cuts them all in one flash. Use it on a spread out group.",
  },
  // where the camera looks for each: [height of the middle, how much height to show]
  MSEE = { head: [1.62, 0.5], paint: [1.62, 0.5], hair: [1.5, 0.86], skin: [1.3, 1.1], top: [1.25, 0.95], outer: [1.0, 1.6], bottom: [0.62, 1.3], gloves: [1.08, 1.1], shoes: [0.3, 0.8], extra: [1.7, 0.74], mask: [1.6, 0.5], extra2: [1.35, 0.95] };
MSEE.mask = [1.61, 0.58];
MSEE.wings = [1.12, 2.0];
MSEE.hprint = [1.4, 1.05];
MSEE.power = MSEE.c1 = MSEE.c2 = [0.97, 2.1];
const FACE = [1.61, 0.5],
  BODY = [1.0, 2.14];
const MINE = {
  spec: null,
  g: 0,
  cn: "",
  at: "hair",
  ct: 0,
  dir: 1,
  hist: [],
  run: 0,
  far: 0,
  hk: 1,
  busy: 0,
  want: "",
  rn: 0,
  rt: 0,
  draft: {},
  zm: 1, // mouse wheel or pinch: how much closer than the usual view
  pn: 0, // and how far up or down she was dragged
  open(nw) {
    if (!ownOk()) return;
    const c = CLS[CI],
      d = nw ? 0 : this.draft[CI];
    // which of the saved ones this is. -1: a new one
    this.id = nw ? -1 : d ? d.id : c.c ? HERS.at(c.c) : -1;
    if (this.id < 0 && HERS.L.length >= HERS.max) this.id = c.c ? Math.max(0, HERS.at(c.c)) : 0;
    $("mdl").style.display = this.id < 0 ? "none" : "";
    $("mdl").textContent = "Delete";
    $("mdl")._s = 0;
    this.hist = [];
    this.run = this.far = 0;
    this.g = d ? d.g : c.g;
    this.cn = d ? d.cn : nw ? "" : c.cn || "";
    this.spec = d ? cpFix(d.spec) : (c.c && cpParse(c.c)) || wornSpec(c);
    this.at = "hair";
    this.ct = 0;
    this.zm = 1;
    this.pn = 0;
    UI.turn = 0;
    show(["mine"]);
    this.bar();
    this.head();
    this.apply();
    if (!TOUCH) $("mnv").focus({ preventScroll: true });
  },
  say(t) {
    $("mst").textContent = t;
  },
  // ---- the slots, read from the lists in custom.js
  slots() {
    const nm = { gloves: "Arms", mask: "Mask", extra: "Extra", extra2: "Neck and back" };
    return [...CP.slots.filter((s) => s.k !== "hairc" && s.t !== "own").map((s) => (nm[s.k] ? { ...s, n: nm[s.k] } : s)), { k: "power", n: "Ability", t: "power", opts: GP().map((g) => ({ n: g.sig, d: g.sd })) }];
  },
  slot(k = this.at) {
    return this.slots().find((s) => s.k === k) || this.slots()[0];
  },
  groups() {
    const S = this.slots(),
      known = MGRP.flatMap((g) => g.slice(1));
    return MGRP.map(([n, ...k], i) => [n, [...k.map((q) => S.find((s) => s.k === q)).filter(Boolean), ...(i === MGRP.length - 1 ? S.filter((s) => !known.includes(s.k) && !/^(c1|c2|blood)$/.test(s.k)) : [])]]).filter((g) => g[1].length);
  },
  val(s) {
    return s.k === "power" ? GP().indexOf(GIRLS[this.g]) : this.spec[s.k] | 0;
  },
  // the colours that belong to a slot
  tones(s) {
    if (s.t !== "part") return [];
    const o = s.opts[this.val(s)] || {},
      a = cpFiles.d && o.k !== "none" ? cpAreas(cpFiles.d, cpId(s.k, this.val(s))) : { one: o.k !== "none", two: o.k !== "none" },
      k = [];
    if (s.k === "hair" && !/^nunb?$/.test(o.k)) k.push("hairc");
    if (a.one) k.push(s.k + "_1");
    if (a.two) k.push(s.k + "_2");
    if (s.k === "head" && LIP_HEAD[o.k]) k.push("lips_1");
    return k.map((q) => CP.slots.find((a) => a.k === q)).filter(Boolean);
  },
  // the pieces you can pick: what was taken off the rack is skipped, unless she already wears it
  live(s) {
    const v = this.val(s);
    return s.opts.map((_, i) => i).filter((i) => i === v || !cpGone(s.k, s.opts[i]));
  },
  // the piece d places further on
  near(s, d) {
    const L = this.live(s);
    return L[(L.indexOf(this.val(s)) + d + L.length * 2) % L.length];
  },
  // ---- closer and further: the wheel over her, or two fingers
  zoom(f) {
    const h = (MSEE[this.at] || MSEE.power)[1];
    this.zm = clamp(this.zm * f, 0.26 / h, Math.max(1, 2.3 / h));
    if (this.zm > 0.97 && this.zm < 1.03) this.zm = 1;
  },
  view() {
    const [y, h] = (!this.far && !this.run && MSEE[this.at]) || MSEE.power,
      z = this.far || this.run ? Math.min(1, this.zm) : this.zm,
      v = h * z;
    this.pn = clamp(this.pn, 0.02 - y, 1.8 - y);
    // the further out, the more the middle of her is in the middle
    return [lerp(y + this.pn, 0.97, z > 1 && 2.1 > h ? clamp((v - h) / (2.1 - h), 0, 1) : 0), v];
  },
  // ---- keys: A D the piece, W S the slot, Q E the colour. Held down they speed up
  held(rep) {
    const t = performance.now();
    if (!rep) this.rn = 0;
    else if (t - this.rt < Math.max(55, 200 - this.rn * 16)) return false;
    this.rn++;
    this.rt = t;
    return true;
  },
  nav(e) {
    const k = e.code,
      d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[k],
      v = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 }[k],
      c = { KeyQ: -1, KeyE: 1 }[k];
    if (d) this.held(e.repeat) && this.step(d);
    else if (v) this.held(e.repeat) && this.move(v);
    else if (c) this.held(e.repeat) && this.tone(c);
    else if (k === "KeyZ") this.undo();
    else if (k === "KeyR") e.repeat || this.random();
    else if (k === "KeyT") e.repeat || this.side();
    else if (k === "Enter" && document.activeElement === $("mnv")) $("msv").focus();
    else return false;
    return true;
  },
  move(d) {
    const L = this.groups().flatMap((g) => g[1]);
    this.go(L[(L.findIndex((s) => s.k === this.at) + d + L.length) % L.length].k);
  },
  go(k) {
    this.nm = 0;
    this.at = k;
    this.ct = 0;
    this.far = this.pn = 0;
    this.zm = 1;
    $("mfl").setAttribute("aria-pressed", "false");
    if (/^(head|paint|hair|extra|mask)$/.test(k)) UI.turn = 0;
    if (k === "hprint") UI.turn = 2.5;
    this.bar();
    AU.play("tick", 0.22, 1.5);
  },
  step(d) {
    const s = this.slot();
    this.dir = d;
    this.set(s, this.near(s, d));
  },
  tone(d) {
    const s = this.slot(),
      q = this.tones(s)[this.ct] || (s.t === "color" ? s : null);
    if (q) this.set(q, (this.val(q) + d + q.opts.length) % q.opts.length);
  },
  side() {
    const n = this.tones(this.slot()).length;
    this.ct = n ? (this.ct + 1) % n : 0;
    this.mark();
  },
  set(s, i) {
    if (this.val(s) === i) return;
    this.snap(s.k);
    if (s.k === "power") this.g = GIRLS.indexOf(GP()[i]);
    else this.spec[s.k] = i;
    this.mark();
    this.apply();
    AU.play("tick", 0.3, 1.2);
  },
  // flicking through one slot is one step back, not thirty
  snap(k) {
    const t = performance.now(),
      h = this.hist[this.hist.length - 1];
    if (!(k && h && h.k === k && t - h.t < 900)) this.hist.push({ spec: { ...this.spec }, g: this.g, cn: this.cn, k, t });
    else h.t = t;
    if (this.hist.length > 60) this.hist.shift();
    $("mun").disabled = false;
  },
  undo() {
    const h = this.hist.pop();
    if (!h) return;
    Object.assign(this, { spec: h.spec, g: h.g, cn: h.cn });
    this.after();
    AU.play("ui", 0.5);
  },
  random() {
    this.snap();
    this.spec = cpFix(cpRandom());
    this.after();
    AU.play("reload", 0.5);
  },
  after() {
    this.head();
    this.mark();
    this.apply();
  },
  // ---- dress the girl on the stage. One outfit is sewn at a time, she keeps the old one until the new one is done, and only the newest wish counts
  apply() {
    this.want = cpCode(this.spec);
    this.draft[CI] = { spec: { ...this.spec }, g: this.g, cn: this.cn, id: this.id };
    $("mbr").classList.toggle("wt", !A["~" + this.want]);
    clearTimeout(this.tp);
    clearTimeout(this.ta);
    // while a key is held, wait for a pause: sewing would make the bar stutter
    if (A["~" + this.want]) this.pump();
    else this.ta = setTimeout(() => this.pump(), this.rn > 3 ? 110 : 0);
  },
  async pump() {
    if (this.busy) return;
    this.busy = 1;
    try {
      for (let c = ""; c !== this.want && UI.cur === "mine"; ) {
        c = this.want;
        await loadCustom(c);
        if (c !== this.want || UI.cur !== "mine") continue;
        const t = UI.turn;
        setGirl(kitOf({ ...CLS[CI], g: this.g, c }));
        resetP();
        P.yaw = P.byaw = Math.PI;
        UI.turn = t;
        this.tint();
        this.say("");
        this.mark();
      }
      $("mbr").classList.remove("wt");
    } catch {
      this.say("That piece would not load. Try another.");
    }
    this.busy = 0;
    clearTimeout(this.tp);
    this.tp = setTimeout(() => this.rest(), 140);
  },
  // a quiet moment: her portrait, then the piece that comes next, sewn ahead
  rest() {
    if (UI.cur !== "mine" || this.busy) return;
    const c = this.want,
      s = this.slot();
    if (A["~" + c]) this.shoot(c, FACE, $("mfc"));
    if (s.k === "power") return;
    const q = cpCode({ ...this.spec, [s.k]: this.near(s, this.dir) });
    this.tp = setTimeout(() => UI.cur === "mine" && !this.busy && c === this.want && loadCustom(q).catch(() => {}), 60);
  },
  tint() {
    document.documentElement.style.setProperty("--fl", `rgb(${ME.fl.map((v) => Math.round(Math.min(1, v * 1.15) ** 0.8 * 255)).join()})`);
  },
  head() {
    $("mnm").textContent = this.cn || NONAME;
    $("mto").textContent = CLS[CI].n;
    $("mun").disabled = !this.hist.length;
  },
  // ---- the bar: built when the slot changes, only updated when the piece does
  bar() {
    const G_ = this.groups(),
      g = G_.find((q) => q[1].some((s) => s.k === this.at)) || G_[0],
      s = this.slot(),
      nb = el("button", this.nm ? "on" : "", "Name");
    nb.onclick = () => ((this.nm = 1), this.bar());
    if (this.nm) nb.setAttribute("aria-current", "true");
    $("mgr").replaceChildren(
      ...G_.map((q) => {
        const b = el("button", q === g && !this.nm ? "on" : "", q[0]);
        b.onclick = () => this.go(q[1][0].k);
        if (q === g && !this.nm) b.setAttribute("aria-current", "true");
        return b;
      }),
      nb,
    );
    $("mbr").classList.remove("nb");
    if (this.nm) return this.nameBox();
    $("msb").replaceChildren(
      ...g[1].map((q) => {
        const on = q.k === s.k,
          b = el(g[1].length > 1 ? "button" : "span", on ? "on" : "", q.n);
        if (on) b.append(el("i"));
        b.onclick = () => on || this.go(q.k);
        return b;
      }),
    );
    $("mbr").classList.toggle("im", s.t === "part");
    $("mbr").classList.toggle("pw", s.k === "power");
    this.say("");
    this.powers(s);
    this.mark();
  },
  // her name is a part like any other: pick it, type it
  nameBox() {
    const i = el("input", "mnmi");
    i.maxLength = 14;
    i.value = this.cn || "";
    i.placeholder = NONAME;
    i.setAttribute("aria-label", "Her name");
    let first = 1;
    i.oninput = () => {
      if (first) this.snap();
      first = 0;
      const v = i.value.replace(/\s+/g, " ").trim().slice(0, 14);
      this.cn = v === NONAME ? "" : v;
      this.draft[CI] = { spec: { ...this.spec }, g: this.g, cn: this.cn, id: this.id };
      this.head();
    };
    i.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === "Enter" || e.key === "Escape") i.blur();
    };
    $("mbr").classList.remove("im");
    $("mbr").classList.add("pw", "nb");
    $("msb").replaceChildren(el("span", "on", "Name"));
    this.say("");
    $("mpw").replaceChildren(i);
    if (!TOUCH) i.focus();
  },
  // the powers are few, so they are all on the table: name, what it does, when to use it
  powers(s) {
    $("mpw").replaceChildren();
    if (s.k !== "power") return;
    $("mpw").append(el("p", "mpw-h", `Every girl has one ability. ${TOUCH ? "Tap the ability button" : `Press ${keyName(BIND.sig)}`} in a fight to use it, then wait ${sigCD} seconds. Any ability works with any outfit.`));
    s.opts.forEach((o, i) => {
      const b = el("button", "mpw-b"),
        g = GP()[i];
      b.append(EMB.el(EMB.key(g)), el("b", "", o.n), el("span", "", MPOW[g.k] || MPOW[g.pw] || o.d));
      b.onclick = () => this.set(s, i);
      $("mpw").append(b);
    });
  },
  // one plain picture per piece, itm/<slot>_<piece>.webp. No file, no picture: the name is enough
  pic(e, s, i) {
    const o = s.opts[i],
      u = s.t === "part" && o.k !== "none" ? fv(`itm/${s.k}_${o.k}.webp`) : "";
    if (e._u === u) return;
    e._u = u;
    e.style.visibility = "hidden";
    if (!u) return;
    e.onload = () => (e.style.visibility = "");
    e.src = u;
  },
  mark() {
    const s = this.slot(),
      i = this.val(s),
      o = s.opts[i] || s.opts[0],
      L = this.live(s),
      T = s.t === "color" ? [s] : this.tones(s);
    this.ct = Math.min(this.ct, Math.max(0, T.length - 1));
    $("mnn").textContent = o.n;
    $("msb").querySelector(".on i").textContent = L.indexOf(i) + 1 + " of " + L.length;
    $("mnv").setAttribute("aria-valuetext", `${s.n} ${L.indexOf(i) + 1} of ${L.length}, ${o.n}`);
    const nt = s.t === "color" ? 0 : L.length;
    if ($("mtk").children.length !== nt) $("mtk").replaceChildren(...L.slice(0, nt).map(() => el("i")));
    [...$("mtk").children].forEach((e, j) => (e.className = L[j] === i ? "on" : ""));
    this.pic($("mi0"), s, this.near(s, -1));
    this.pic($("mi1"), s, i);
    this.pic($("mi2"), s, this.near(s, 1));
    [...$("mpw").querySelectorAll(".mpw-b")].forEach((b, j) => (b.classList.toggle("on", j === i), b.setAttribute("aria-pressed", j === i), EMB.put(b.firstChild, EMB.key(GP()[j]), j === i)));
    this.colours(T);
  },
  // one row of swatches per colour the piece has, all in sight. "As made" comes first and keeps the piece as it was drawn
  colours(T) {
    const box = $("mco"),
      key = T.map((t) => t.k).join();
    if (box._k !== key) {
      box._k = key;
      box.replaceChildren(
        ...T.map((t, j) => {
          const r = el("div", "mcr"),
            h = el("p", "mcn", t.n),
            w = el("div", "mcs");
          h.append(el("i"));
          w.append(
            ...t.opts.map((c, i) => {
              const b = el("button", c.c ? "" : "mcm", c.c ? "" : c.n);
              if (c.c) b.style.setProperty("--c", c.c);
              b.title = c.n;
              b.tabIndex = -1;
              b.setAttribute("aria-label", t.n + ", " + c.n);
              b.onclick = () => ((this.ct = j), this.set(t, i), this.mark());
              return b;
            }),
          );
          r.append(h, w);
          return r;
        }),
      );
    }
    [...box.children].forEach((r, j) => {
      const v = this.val(T[j]);
      r.classList.toggle("on", j === this.ct && T.length > 1);
      r.querySelector("i").textContent = T[j].opts[v].n;
      [...r.lastChild.children].forEach((b, i) => b.classList.toggle("on", i === v));
    });
  },
  shoot(code, V, z, gk, pz) {
    const key = gk || "~" + code;
    if (!A[key]) return;
    const S = this.TS || (this.TS = Object.assign(new T3.Scene(), { background: new T3.Color(0.1, 0.028, 0.036) })),
      r = new Rig(key),
      cam = this.TC || (this.TC = new T3.PerspectiveCamera(24, 1, 0.06, 60));
    S.add(r.root);
    r.setTails(tlOf(gk ? { ...GIRLS.find((g) => g.k === gk), o: 0 } : kitOf({ ...CLS[CI], g: this.g, c: code })));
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
    for (let i = 0; i < (V === BODY ? 60 : 24); i++) {
      r.zero();
      if (V === BODY) girlPose(r, pz || "ribs", 0.4, 0);
      else {
      POSE.stand(r, 0.4, 1.1);
      r.limb(B.uaR, B.laR, [-0.5, -0.86, 0.12], [-0.22, -0.72, 0.66]);
      r.limb(B.uaL, B.laL, [0.45, -0.9, -0.05], [0.3, -0.8, 0.4]);
      }
      r.solve(1 / 60, 30);
      if (r.tm || r.cl) r.tails(1 / 60, r.root.position, rootQ, cam.position);
    }
    if (r.hn) handsTick(r, false);
    aim(r.p[B.head].y / 1.637);
    V === BODY ? r.mat.uniforms.uRim.value.setRGB(0.3, 0.17, 0.2) : r.mat.uniforms.uRim.value.setRGB(0.12, 0.09, 0.11);
    r.mat.uniforms.uGlow.value = 0;
    const L = G.uni.uSunD.value,
      l0 = L.clone();
    L.set(0.55, 0.62, 0.55).normalize();
    const c = R.domElement,
      k = Math.min(c.width, c.height),
      w = (k * z.width) / z.height,
      x = z.getContext("2d"),
      snap = () => (PO.render(S, cam), x.drawImage(c, (c.width - w) / 2, (c.height - k) / 2, w, k, 0, 0, z.width, z.height));
    if (V === BODY) {
      // cut her out: the same picture on black and on green, what changed is not her
      const bg = S.background.clone();
      S.background.setRGB(0, 1, 0);
      snap();
      const q = x.getImageData(0, 0, z.width, z.height).data;
      S.background.setRGB(0, 0, 0);
      snap();
      const m = x.getImageData(0, 0, z.width, z.height), d = m.data;
      let mx = 1;
      for (let i = 1; i < d.length; i += 4) mx = Math.max(mx, q[i] - d[i]);
      for (let i = 0; i < d.length; i += 4) d[i + 3] = 255 * (1 - clamp(((q[i + 1] - d[i + 1]) / mx) * 1.15, 0, 1));
      x.putImageData(m, 0, 0);
      S.background.copy(bg);
    } else snap();
    L.copy(l0);
    S.remove(r.root);
    if (r.tm) S.remove(r.tm);
    r.dispose();
  },
  save() {
    const c = CLS[CI],
      code = cpCode(this.spec),
      z = $("mfc");
    const was = HERS.L[this.id], o = was ? was.c : "", h = was || { };
    if (!was) HERS.L.push(h);
    h.c = code;
    h.g = this.g;
    h.n = this.cn;
    h.ph = "";
    HERS.wear(h);
    if (A["~" + code]) this.shoot(code, FACE, z);
    this.keep(c, z);
    if (c.pk === code) h.ph = c.ph;
    HERS.put();
    // every other class that wears her gets the new version
    for (const q of CLS) if (o && q !== c && q.cc === o) { const on = q.c === o; q.cc = code; q.cn = h.n; q.cg = h.g; if (on) (q.c = code), (q.g = h.g); q.ph = h.ph; q.pk = h.ph ? code : ""; }
    delete this.draft[CI];
    saveCls();
    AU.play("deal", 0.7);
    this.leave();
  },
  leave() {
    UI.turn = 0;
    UI.keep = "";
    this.run = 0;
    wearNow();
    show(["classes"]);
    card();
    if (!TOUCH && $("cmk").offsetParent) $("cmk").focus();
  },
  // her portrait, kept with the class: ph the picture, pk the clothes it was taken in
  keep(c, z) {
    if (!A["~" + c.cc]) {
      delete c.pk;
      return;
    }
    const s = cvs(144, 144, (x) => x.drawImage(z, 0, 0, 144, 144));
    c.ph = s.toDataURL("image/webp", 0.82);
    c.pk = c.cc;
  },
  // all of her, head to heel, for the class cards. One at a time, so opening the pause screen never stutters
  FB: new Map(),
  fq: Promise.resolve(),
  full(c, put) {
    const gk = c.c ? "" : GIRLS[c.g].k, id = gk || c.cc, h = this.FB.get(id);
    if (gk) return put(`faces/${gk}_b.webp?v=144`);
    if (h) return put(h);
    this.fq = this.fq
      .then(() => loadCustom(c.cc))
      .then(() => new Promise((f) => setTimeout(f, 60)))
      .then(() => {
        if (!this.FB.has(id)) {
          const z = document.createElement("canvas");
          z.width = 250;
          z.height = 440;
          this.shoot(c.cc, BODY, z, "", poseOf(c));
          this.FB.set(id, z.toDataURL("image/webp", 0.86));
        }
        put(this.FB.get(id));
      })
      .catch(() => {});
  },
  face(c, put) {
    if (c.ph && c.pk === c.cc) return put(c.ph);
    loadCustom(c.cc)
      .then(() => {
        if (!(c.ph && c.pk === c.cc)) {
          const z = document.createElement("canvas");
          z.width = z.height = 288;
          this.shoot(c.cc, FACE, z);
          this.keep(c, z);
          saveCls();
        }
        put(c.ph);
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
  },
};
function wireMine() {
  $("cmk").style.display = ownOk() ? "" : "none";
  $("cmk").onclick = () => MINE.open(1);
  $("mdl").onclick = () => {
    const b = $("mdl");
    if (!b._s) return (b._s = 1), (b.textContent = "Really delete?");
    HERS.drop(MINE.id);
    delete MINE.draft[CI];
    MINE.leave();
  };
  if (!ownOk()) return;
  $("mbk").onclick = () => MINE.leave();
  $("mra").onclick = () => MINE.random();
  $("mun").onclick = () => MINE.undo();
  $("msv").onclick = () => MINE.save();
  $("mrn").onclick = () =>
    rename(
      $("mrn"),
      MINE.cn || NONAME,
      (v) => {
        MINE.snap();
        MINE.cn = v === NONAME ? "" : v;
      },
      () => MINE.after(),
    );
  const tog = (k, b) => {
    MINE[k] = MINE[k] ? 0 : 1;
    b.setAttribute("aria-pressed", !!MINE[k]);
    if (k === "run" && !MINE.run) (resetP(), (P.yaw = P.byaw = Math.PI));
  };
  $("mfl").onclick = (e) => tog("far", e.currentTarget);
  $("mru").onclick = (e) => tog("run", e.currentTarget);
  // arrows: press, or hold to run through them
  for (const [id, d] of [["mpv", -1], ["mnx", 1]]) {
    const b = $(id);
    let t = 0;
    const end = () => (clearTimeout(t), (MINE.rn = 0)),
      tick = (w) =>
        (t = setTimeout(() => {
          MINE.rn++;
          MINE.step(d);
          tick(Math.max(60, 190 - MINE.rn * 14));
        }, w));
    b.onpointerdown = (e) => {
      if (e.button) return;
      MINE.rn = 0;
      MINE.step(d);
      clearTimeout(t);
      tick(360);
    };
    b.onpointerup = b.onpointerleave = b.onpointercancel = end;
    b.oncontextmenu = (e) => e.preventDefault();
    b.onclick = (e) => e.detail || MINE.step(d);
  }
  // the ticks: tap one, or drag along them
  const tk = $("mtk"),
    at = (e) => {
      const r = tk.getBoundingClientRect(),
        s = MINE.slot();
      const L = MINE.live(s);
      MINE.set(s, L[clamp(Math.floor(((e.clientX - r.left) / r.width) * L.length), 0, L.length - 1)]);
    };
  tk.onpointerdown = (e) => (tk.setPointerCapture(e.pointerId), (MINE.rn = 0), at(e));
  tk.onpointermove = (e) => tk.hasPointerCapture(e.pointerId) && ((MINE.rn = 9), at(e));
  // the wheel over her brings the camera closer to the part you are working on. Over the panel it does nothing
  const onHer = (e) => UI.cur === "mine" && !(e.target.closest && e.target.closest("button,input,#mbr,#mgr,#mac"));
  addEventListener("wheel", (e) => onHer(e) && MINE.zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * 0.0016)), { passive: true });
  // two fingers: pinch. One finger or the mouse: turn her (ui.js top), and up or down when you are close
  const pt = new Map();
  let gap = 0;
  addEventListener("pointerdown", (e) => {
    if (onHer(e)) pt.set(e.pointerId, [e.clientX, e.clientY]);
    gap = 0;
  });
  addEventListener("pointermove", (e) => {
    const o = pt.get(e.pointerId);
    if (!o) return;
    const dy = e.clientY - o[1];
    o[0] = e.clientX;
    o[1] = e.clientY;
    if (pt.size === 2) {
      const [a, b] = [...pt.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (gap) MINE.zoom(clamp(gap / d, 0.8, 1.25));
      gap = d;
    } else if (MINE.zm < 1) MINE.pn += (dy / innerHeight) * MINE.view()[1] * 1.5;
  });
  for (const q of ["pointerup", "pointercancel"]) addEventListener(q, (e) => (pt.delete(e.pointerId), (gap = 0)));
}
// ---------------------------------------------------------------- duel: where
function pickMap(ai) {
  ai = ai === 1;
  if (SIG.on) return MPICK.open(ai ? "duel" : "duo");
  $("pkt").textContent = ai ? "Duel the Ai" : "1v1";
  $("pkx").onclick = ai ? openStory : openOnline;
  $("pkl").classList.toggle("few", MAPL().length < 11);
  const see = (k) => {
    $("mpp").style.background = `url(map_${k || "any"}.webp?v=141) center/cover no-repeat, #1c0206 url(map_any.webp?v=141) center/cover no-repeat`;
  };
  $("pkl").replaceChildren(
    ...[{ k: "", n: "Any map" }, ...MAPL().map((k) => ({ k, n: MAPS[k].n }))].map((q) => {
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
    ["X", "sx", 0.1, 5, 0.01, 1],
    ["Y", "sy", 0.1, 5, 0.01, 1],
    ["Aiming speed", "sads", 0.1, 3, 0.01, 1],
    ["Scope speed", "sscp", 0.1, 3, 0.01, 1],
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
  for (const e of $("ob").querySelectorAll("button,input")) e._dr && e._dr();
  $("ob").scrollTop = 0;
  if (SIG.on) SGO.dr(SGO.at);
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
      b.setAttribute("aria-label", a[4] ? a[1] + ": " + keyName(a[2]) : "Change " + a[1]);
      b.disabled = !!a[4];
      b.onclick = () => {
        if (REB === a[0] || a[4]) return;
        setTimeout(() => {
          REB = a[0];
          drawBinds();
        }, 0);
      };
      const t = el("span", "", a[1]);
      if (a[3]) t.append(el("small", "", a[3]));
      d.append(t, b);
      return d;
    }),
  );
  if (f) {
    const q = [...$("kbl").querySelectorAll("button")].find((b) => b._a === f);
    q && q.focus();
  }
}
function openKeys() {
  if (SIG.on) {
    openOptions();
    SGO.dr(SGO.P.length - 1);
    return;
  }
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
  if (OHL || SIG.on) return;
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
  if (SIG.on) $("sg-ogo").disabled = !ok;
  heelWait(1);
  st.classList.toggle("wt", !ok && NET.state === "wait");
  st.textContent = ok
    ? UI.inv
      ? (UI.inv[0] === "D" ? "You are invited to a 1v1" : UI.inv[0] === "W" ? "You are invited to co-op" : UI.inv[0] === "T" ? "You are invited to a 2v2" : UI.inv[0] === "G" ? "You are invited to a gun game" : UI.inv[0] === "H" ? "You are invited to The Games" : "You are invited to an FFA") + ". Put your name in, then press Join."
      : "The invite link gets copied for you."
    : NET.state === "wait"
      ? "Connecting"
      : "This browser can\u2019t play online. Try Chrome, Edge, Firefox or Safari. Story still works.";
  if (UI.inv && ok) {
    $("ocd").value = UI.inv;
    if (!TOUCH) $("ojn").focus();
  } else if (ok && !TOUCH && !typing(document.activeElement) && !$("online").contains(document.activeElement)) $(SIG.on ? "sg-ogo" : "odu").focus();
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
    (typeof co === "string" ? co : co ? "W" : "ABCEFJKMNPQRSUVXYZ"[(Math.random() * 18) | 0]) + Array.from({ length: 3 }, () => CODE[(Math.random() * CODE.length) | 0]).join("");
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
    otm: () => goOnline(newCode("T"), 1),
    ogg: () => goOnline(newCode("G"), 1),
    ohg: () => goOnline(newCode("H"), 1),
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
  if (SIG.on) sigWire();
}
// ---------------------------------------------------------------- hits: a drawn Japanese word instead of a number
// b soft hit, B heavy hit: marks.webp. In red and black, marks3.webp: h head, s blade, k kill, H killed by the head. [x, y, w, h] on the sheet
const MARKS = {
    // red and black: the same words on marks3.webp
    h: [[2, 2, 344, 113], [350, 2, 216, 106], [570, 2, 214, 103], [788, 2, 227, 93]],
    k: [[2, 2, 344, 113], [350, 2, 216, 106], [788, 2, 227, 93]],
    H: [[2, 2, 344, 113], [570, 2, 214, 103]],
    s: [[2, 415, 229, 90], [235, 415, 216, 87], [455, 415, 216, 85], [675, 415, 190, 85]],
    B: [[2, 298, 344, 113], [350, 298, 216, 106], [570, 298, 214, 103], [788, 298, 227, 93]],
    b: [[2, 415, 229, 90], [235, 415, 216, 87], [455, 415, 216, 85], [675, 415, 190, 85], [869, 415, 117, 85], [2, 509, 185, 82]],
  },
  MARKZ = { b: 0.29, B: 0.36, h: 0.38, s: 0.31, k: 0.42, H: 0.46 },
  markL = {};
new Image().src = "marks3.webp";
function hitWord(n) {
  if (!n.ko && n.e && n.e.dead) {
    n.ko = 1;
    n.t = G.time;
  }
  const k = n.ko ? (n.h ? "H" : "k") : n.h ? "h" : n.sl ? "s" : n.d > 75 ? "B" : "b",
    red = k !== "b" && k !== "B" && k !== "s";
  if (n.k !== k) {
    n.k = k;
    n.t1 = G.time;
    n.r0 = n.r;
    const L = MARKS[k];
    let i = (Math.random() * L.length) | 0;
    if (L.length > 1 && i === markL[k]) i = (i + 1) % L.length;
    markL[k] = i;
    const c = L[i],
      s = n.el.style;
    s.width = c[2] + "px";
    s.height = c[3] + "px";
    s.margin = `${-c[3] / 2}px 0 0 ${-c[2] / 2}px`;
    s.backgroundImage = red ? "url(marks3.webp)" : "";
    s.backgroundPosition = `${-c[0]}px ${-c[1]}px`;
  }
  const a = G.time - n.t1,
    z = MARKZ[k] * clamp(innerHeight / 760, 0.55, 1.4);
  // blood does not float in: it hits the glass, digs in too deep, shakes and stays
  if (red) {
    n.r = n.r0 * 0.6 + 7 * Math.exp(-a * 16) * Math.sin(a * 95);
    return (z * (a < 0.06 ? 1.7 - (a / 0.06) * 0.84 : 1 - 0.14 * Math.exp(-(a - 0.06) * 20) * Math.cos((a - 0.06) * 42))).toFixed(3);
  }
  // slams in too big, tilts, settles
  return (z * (1 + 1.1 * Math.exp(-a * 24))).toFixed(3);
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
    W_ = pt
      ? {
          menu: [0.5, 4.5, 0.9, 1.42, 50, 0.14],
          dif: [0.5, 3.2, 1.3, 1.0, 36, 0.2],
          classes: [0.5, 4.9, 1.0, 0.42, 46, 0],
          mine: [0.5, 4.6, 1, 0.9, 36, 0],
        }
      : {
          menu: [0.72, 3.2, 0.62, 1.36, 50, 0.5],
          classes: [wide ? 0.355 : 0.24, 3.75, 1.0, 0.93, 36, 0],
          dif: [0.5, 3.1, 1.3, 1.19, 36, 0.3],
          mine: [0.5, 3.75, 1, 0.9, 36, 0],
        },
    t = W_[s] || W_.menu;
  if (s === "classes" && SIG.on) {
    // all of her, between what she carries and who she is
    const L_ = pt ? 0 : $("gst").getBoundingClientRect().right,
      R_ = pt ? innerWidth : $("cpn").getBoundingClientRect().left,
      B_ = pt ? $("cpn").getBoundingClientRect().top : innerHeight,
      T = pt ? $("gst").getBoundingClientRect().bottom : 0,
      V = 2.16 / Math.max(0.2, (B_ - T) / innerHeight);
    t[0] = SIG.mid = (L_ + R_) / 2 / innerWidth;
    t[4] = 24;
    t[1] = V / 2 / Math.tan(12 * D2R);
    t[3] = 0.95 - (0.5 - (T + B_) / 2 / innerHeight) * V;
    t[2] = t[3] + 0.12;
  } else if (s === "classes") {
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
  if (s === "mine") {
    // the part you are working on, in the middle of what the bar leaves free
    if (pt) $("mine").style.setProperty("--mh", $("mbr").offsetHeight + "px");
    const H_ = innerHeight,
      T = pt ? $("mwh").getBoundingClientRect().bottom + 4 : H_ * 0.03,
      B_ = pt ? $("mgr").getBoundingClientRect().top - 8 : H_ * 0.97,
      [y, h] = MINE.view(),
      V = (h * (pt ? 1 : 1.3)) / Math.max(0.2, (B_ - T) / H_);
    // she stands in the middle of what the list and the wardrobe leave free
    if (!pt) t[0] = SIG.mid = ($("mgr").getBoundingClientRect().right + $("mbr").getBoundingClientRect().left) / 2 / innerWidth;
    t[1] = V / 2 / Math.tan(18 * D2R);
    t[3] = y * MINE.hk - (0.5 - (T + B_) / 2 / H_) * V;
    t[2] = t[3] + 0.05;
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
  // on the block picture you see her face and nothing may pass in front of it: hands down, no tricks
  const calm = SIG.on && !cl;
  if (!cl && !calm && menuIdle(r, dt)) return deck(r, dt, false);
  if (cl || calm) idleOff(r), (r.mi = null);
  const gp = cl && !mi ? girlPose(r, poseOf(CLS[CI]), G.time, 1, bl && !ME.fist) : null;
  if (!gp) r.glam = null;
  if (!gp) POSE.stand(r, G.time), r.fg === _glF && (r.fg = null);
  if (!gp) r.rot(B.head, 0, 1, 0, cl ? 0 : calm ? -4 + 7 * Math.sin(G.time * 0.37) : -6);
  if (calm) r.rot(B.head, 1, 0, 0, 3 * Math.sin(G.time * 0.29 + 1));
  const up = !calm && (k === "rifle" || k === "dual");
  if (gp && !(bl && ME.fist));
  else if (bl) {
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
    if (calm) r.limb(B.uaR, B.laR, [-0.36, -0.93, -0.05], [-0.16, -0.96, 0.2]);
    else if (cl && !mi) r.limb(B.uaR, B.laR, [-0.42, -0.5, 0.7], [-0.25, -0.05, 1]);
    else r.limb(B.uaR, B.laR, [-0.5, -0.86, 0.12], [-0.22, -0.72, 0.66]);
    r.limb(B.uaL, B.laL, [0.45, -0.9, -0.15], [0.35, -0.6, 0.5]);
  }
  // another girl or another weapon: she is already standing there, nothing swings into place
  const pk = gp ? CI + r.k + poseOf(CLS[CI]) + UI.hold + r.gk + ME.blade : "";
  if (pk && r.glK !== pk) (r.glK = pk), (r.glN = 3);
  if (!pk) r.glK = "";
  if (r.glN > 0) r.glN--, settle(r, 12);
  else r.solve(dt, 12);
  if (r.warm) settle(r, 12);
  // a little light of her own while you dress her
  {
    const g = r.mat.uniforms.uGlow;
    if (r.g0 === undefined) r.g0 = g.value;
    g.value = r.g0 + (mi ? 0.2 : cl ? 0.16 : 0);
  }
  rootQ.setFromAxisAngle(UP, yaw);
  if (r.tm) r.tm.visible = true;
  if (r.tm || r.cl) r.tails(dt, P.pos, rootQ, CAM.position);
  r.tw = 0;
  r.noW = mi || calm; // trying on clothes: empty hands, so they hang loose instead of holding a gun nobody sees
  r.glH = gp && !bl ? 1 : 0;
  placeWeapons(r, up ? 1 : cl ? -0.1 : -0.62, up ? 0.14 : cl ? 1 : 0.78, bl, false);
  r.glH = 0;
  if (!bl && up && !gp && r.gun[1]) {
    r.hand(B.haL, r.gun[1].position, 0.85);
    r.gun[1].quaternion.setFromUnitVectors(Z, t1.set(0.1, -0.7, 0.7).normalize());
  }
  deck(r, dt, false);
  if (mi) MINE.pose(dt);
}
