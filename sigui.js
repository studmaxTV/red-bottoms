// sigui.js: what the signal menus do, on top of ui.js. The map picker, comparing two weapons, options in tabs, opening a room.
// Nothing in here runs without the signal look
"use strict";
// ---------------------------------------------------------------- pick a map, see it, then press start
const MPICK = {
  mode: "duel", at: 0, L: [], want: "", wt: 0, ok: 0, t: 0,
  T: {
    story: ["Campaign", "Start", () => openStory()],
    duel: ["Duel", "Start", () => openStory()],
    train: ["Training", "Start", () => openStory()],
    duo: ["1v1", "Open the room", () => openOnline()],
    coop: ["Co-op", "Open the room", () => openCoop()],
    hunger: ["Hunger Games", "Start", () => openStory()],
    ffa: ["Free for all", "Open the room", () => openOnline()],
    team: ["2v2", "Open the room", () => openOnline()],
    gun: ["Gun game", "Open the room", () => openOnline()],
    hung: ["The Games", "Open the room", () => openOnline()],
  },
  open(m) {
    this.mode = m;
    const st = STAGES.map((s, i) => ({ k: s.m, n: MAPS[s.m].n, s: i, t: i ? "Skip ahead to stage " + (i + 1) : "From the beginning" })),
      all = MAPL().map((k) => ({ k, n: MAPS[k].n, t: "" }));
    this.L = m === "story" || m === "coop" ? st : m === "train" ? [{ k: "gym", n: "The gym", t: "Dummies, every gun, and a clock if you want one" }] : /^(ffa|team|gun)$/.test(m) ? all : [{ k: "", n: "Any map", t: "Let the devil pick" }, ...all];
    if (m === "hung") this.L = [{ k: "games", n: "The Games", t: "One life a round, bare fists. Find your weapons in the arena" }];
    if (m === "hunger") this.L = [{ k: "games", n: "The Games", t: "Against bots. Bare fists: weapons and heals lie in the arena" }];
    this.at = 0;
    this.want = "";
    this.ok = 0;
    const T = this.T[m];
    $("pkt").textContent = T[0];
    $("pkx").onclick = T[2];
    $("sg-mgo").textContent = T[1];
    // how many she is up against in Duel the AI
    let db = $("sg-dbot");
    if (!db) {
      db = Object.assign(el("button", ""), { id: "sg-dbot", onclick: () => { const h = MPICK.mode === "hunger"; SAVE.set(h ? "hgbots" : "duelbots", (duelBots(h) % 8) + 1); db.textContent = "Opponents: " + duelBots(h); AU.play("tick", 0.22, 1.5); } });
      $("sg-mgo").before(db);
    }
    db.textContent = "Opponents: " + duelBots(m === "hunger");
    db.style.display = m === "duel" || m === "hunger" ? "" : "none";
    let ab = $("sg-ally");
    if (!ab) {
      ab = Object.assign(el("button", ""), { id: "sg-ally", onclick: () => { const q = ab.dataset.m; SAVE.set("allies", (ALLY.n(q) + 1) % (ALLY.max(q) + 1)); ab.textContent = "Teammate bots: " + ALLY.n(q); AU.play("tick", 0.22, 1.5); } });
      $("sg-mgo").before(ab);
    }
    ab.dataset.m = m;
    ab.textContent = "Teammate bots: " + ALLY.n(m);
    ab.style.display = m === "story" || m === "coop" ? "" : "none";
    $("pkl").className = "sg-box sg-g" + (this.L.length < 9 ? " few" : "") + (this.L.length < 2 ? " one" : "");
    $("pkl").replaceChildren(
      ...this.L.map((q, i) => {
        const b = el("button"), p = el("i");
        // the picture as it is: squeezing it into big pixels made it look cheap
        p.style.cssText = `background:#1c0206 url(mpc_${q.k || "any"}.webp?v=159) center/cover no-repeat;image-rendering:auto`;
        b.append(p, el("b", "", (q.s === undefined ? "" : q.s + 1 + ". ") + q.n));
        b.setAttribute("aria-label", q.n);
        b.onfocus = () => this.sel(i);
        b.onclick = (e) => { this.sel(i); if (!e.detail) $("sg-mgo").focus(); };
        b.ondblclick = () => this.go();
        return b;
      }),
    );
    show(["picker"]);
    this.at = -1;
    this.sel(0);
  },
  sel(i) {
    if (i === this.at) return;
    this.at = i;
    const q = this.L[i];
    [...$("pkl").children].forEach((b, j) => { b.classList.toggle("on", j === i); b.setAttribute("aria-pressed", j === i); });
    $("sg-mnm").textContent = q.n;
    $("sg-mtx").textContent = q.t || "";
    const p = $("sg-mpic");
    // straight to the real map. Only "any map" has nothing to fly through
    p.style.backgroundImage = q.k ? "none" : "url(mpc_any.webp?v=159)";
    p.classList.toggle("gone", !!q.k && this.ok2 === 1);
    this.ok2 = q.k ? 1 : 0;
    this.want = q.k;
    this.ok = 0;
    this.wt = 0.06;
    AU.play("tick", 0.22, 1.5);
  },
  // the real map, once you rest on it for a moment. She steps out of the picture, the camera drifts
  fly(raw) {
    if (!this.want) return;
    if (!this.ok) {
      if ((this.wt -= raw) > 0) return;
      if (W.map !== this.want) { try { loadMap(SC, this.want); } catch (e) { console.log("map", e.message); this.want = ""; return; } }
      this.ok = 1;
      this.t = 0;
      // stand where the view is longest
      const s = W.M.spawn, o = V3(s[0], 3.4, s[1]);
      let b = 0, bd = -1;
      for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, d = V3(Math.sin(a), 0.02, Math.cos(a)), l = ray(o, d, 60).t, to = Math.cos(a - Math.atan2(-s[0], -s[1])) * 9; if (l + to > bd) (bd = l + to), (b = a); }
      this.o = o; this.a = b; this.d = clamp(bd * 0.22, 2, 9);
      setTimeout(() => this.ok && $("sg-mpic").classList.add("gone"), 60);
      return;
    }
    this.t += raw;
    const t = matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : this.t, a = this.a + Math.sin(t * 0.16) * 0.42, k = 0.5 - 0.5 * Math.cos(t * 0.11);
    CAM.clearViewOffset();
    CAM.position.set(this.o.x + Math.sin(this.a) * this.d * k, this.o.y + 0.5 * Math.sin(t * 0.23), this.o.z + Math.cos(this.a) * this.d * k);
    CAM.fov = 66; CAM.aspect = innerWidth / innerHeight;
    CAM.lookAt(CAM.position.x + Math.sin(a) * 10, CAM.position.y + 0.4 + Math.sin(t * 0.13), CAM.position.z + Math.cos(a) * 10);
    // the thing you look at sits right of the list
    if (innerWidth > innerHeight && !this.bake) CAM.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.17, 0, innerWidth, innerHeight);
    CAM.updateProjectionMatrix(); CAM.updateMatrixWorld();
    SIG.hide(() => PO.render(SC, CAM), 0, 1);
    CAM.clearViewOffset();
  },
  async go() {
    const q = this.L[this.at], m = this.mode;
    window.__s = 0;
    this.want = ""; CAM.clearViewOffset();
    if (m === "story") { window.__s = q.s; return begin("waves"); }
    if (m === "train") return begin("train");
    if (m === "duel") { RD.pm = q.k; RD.hg = false; return begin("duel"); }
    if (m === "hunger") { RD.pm = "games"; RD.hg = true; return begin("duel"); }
    if (m === "duo") return startDuo(q.k);
    await openOnline();
    if (!NET.base) return;
    if (m === "coop") { window.__s = q.s; return goOnline(newCode(1), 1); }
    if (m === "hung") return goOnline(newCode("H"), 1);
    // which map a free for all starts on is worked out from the code, so look for a code that lands on this one
    const K = { team: "T", gun: "G" }[m];
    let c = newCode(K), was = NET.code;
    for (let i = 0; i < 4000; i++) { NET.code = c; if (NET.map(0) === q.k) break; c = newCode(K); }
    NET.code = was;
    goOnline(c, 1);
  },
};
// ---------------------------------------------------------------- two weapons side by side
const CMPV = {
  st: 0, // 1: one is held, waiting for the other. 2: both on the table
  hold() {
    if (this.st) return this.off();
    ARM.pin = ARM.sel;
    this.st = 1;
    this.say();
    AU.play("ui", 0.5);
    ARM.mark();
    ARM.tell(ARM.sel);
  },
  say() {
    const b = $("sg-vsb");
    b.classList.toggle("on", this.st === 1);
    $("gal").classList.toggle("sg-pk", this.st === 1);
    if (this.st === 1) b.replaceChildren(el("b", "", ARM.name(ARM.pin)), el("span", "", "against what? Pick another one"), Object.assign(el("button", "", "Cancel"), { onclick: () => this.off() }));
  },
  off() {
    if (!this.st) return false;
    this.st = 0;
    ARM.pin = "";
    $("sg-cmp").classList.remove("on");
    this.say();
    if (UI.cur === "gal") { ARM.mark(); ARM.tell(ARM.sel); const t = ARM.tile(); if (t && !TOUCH) t.focus({ preventScroll: true }); }
    return true;
  },
  show(a, b) {
    this.st = 2;
    this.say();
    const S = STAT[ARM.set()], A_ = ARM.stats(a), B_ = ARM.stats(b), o = $("sg-cmp"), nw = ARM.now();
    let wa = 0, wb = 0;
    const rows = S.map((q) => {
      const x = A_[q[0]], y = B_[q[0]], d = x == null || y == null ? (x == null) - (y == null) : +(x - y).toFixed(q[4]) * q[3], r = el("div", "r"), df = x == null || y == null ? "" : String(Math.abs(+(x - y).toFixed(q[4]))) + q[2],
        c = (k, v, w) => { const e = el("div", w > 0 ? "w" : w < 0 ? "l" : ""), i = el("i"); i.style.setProperty("--v", clamp(ARM.bar(k, q), 0.02, 1)); e.append(el("b", "", ARM.fmt(v, q)), el("em", "", w > 0 && df ? "+" + df + " better".slice(0, 0) : ""), i); return e; };
      if (d > 0) wa++; if (d < 0) wb++;
      r.append(c(a, x, d), el("span", "", q[1]), c(b, y, -d));
      if (d) r.setAttribute("aria-label", `${q[1]}: ${ARM.name(d > 0 ? a : b)} is better`);
      return r;
    });
    const head = (k, n) => {
      const e = el("div", "h"), t = el("button", "big", nw === k ? "Carried now" : "Take it");
      t.disabled = nw === k;
      t.onclick = () => { this.off(); ARM.sel = k; ARM.take(); ARM.grid(); };
      e.append(pic(el("i", "pic"), k), el("h2", "", ARM.name(k)), el("p", "", n + (n === 1 ? " number better" : " numbers better")));
      if (!ARM.brw) e.append(t);
      return e;
    }, V = el("div", "vs"), T = el("div", "t");
    V.append(Object.assign(el("i", "can on"), {}));
    T.append(...rows);
    const x = el("div", "x"), n = Object.assign(el("button", "sm", "Pick another"), { onclick: () => { this.st = 1; o.classList.remove("on"); ARM.pin = a; this.say(); ARM.mark(); } }), z = Object.assign(el("button", "bk", "Done"), { onclick: () => this.off() });
    x.append(z, n);
    o.replaceChildren(head(a, wa), V, head(b, wb), T, x);
    o.classList.add("on");
    AU.play("reload", 0.5);
    if (!TOUCH) z.focus({ preventScroll: true });
  },
};
// ---------------------------------------------------------------- options: four short pages
const SGO = {
  at: 0,
  // name, saved as, least, most, step, how many times bigger it reads, what follows it, what it falls back to
  P: [
    ["Aim", ["X", "sx", 0.1, 5, 0.01, 1, "", 1], ["Y", "sy", 0.1, 5, 0.01, 1, "", 1], ["Aiming speed", "sads", 0.1, 3, 0.01, 1, "", 1], ["Scope speed", "sscp", 0.1, 3, 0.01, 1, "", 1, "Turn the mouse wheel while you aim to zoom. Every gun keeps its own."], ["Field of view", "fov", 70, 115, 1, 1, "\u00b0", 92], ["Aim help", "aid", 0, 1.6, 0.1, 100, "%", 0, "Story and co-op only. 1v1 and FFA are the same for everyone."]],
    ["Play", ["Difficulty", "diff", ["Easy", "Normal", "Sinister"]], ["View", "fp", ["Third person", "First person"]], ["Hook key also dashes", "fd", ["Off", "On"]], ["Hit words", "nums", ["Off", "On"]], ["Grab marker", "hint", ["Off", "On"]]],
    ["Sound", ["Music", "mus", 0, 1, 0.05, 100, "%", 0.5], ["Sounds", "sfx", 0, 1, 0.05, 100, "%", 0.8]],
    ["Picture", ["Sharpness", "px3", 180, 600, 20, 1, " lines", 440], ["Screen shake", "shake", 0, 1.5, 0.1, 100, "%", 1]],
    ["Keybinds"],
  ],
  row([t, k, a, z, st, m, un, df, no]) {
    const o = k === "px3" ? "px" : k, d = el("div", "o"),
      set = (v) => { opt[o] = v; SAVE.set(k, v); AU.vol(); if (o === "px") resize(); if (o === "fp") HD.view(); };
    d.append(el("span", "", t));
    if (Array.isArray(a)) {
      // every choice on the table: press the one you want
      const w = el("div", "sg-seg"), dr = () => [...w.children].forEach((b, i) => { const on = i === clamp(Math.round(+opt[o] || 0), 0, a.length - 1); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      w.append(...a.map((n, i) => { const b = el("button", "", n); b._dr = dr; b.onclick = () => { set(i); dr(); AU.play("tick", 0.22, 1.5); }; return b; }));
      d.append(w);
      return d;
    }
    const i = el("input"), n = el("input"), w = el("label", "sg-num"), val = () => (opt[o] == null || !Number.isFinite(+opt[o]) ? df : +opt[o]),
      sh = () => { i.value = val(); i.style.setProperty("--v", clamp((val() - a) / (z - a), 0, 1) * 100 + "%"); if (document.activeElement !== n) n.value = +(val() * m).toFixed(m > 1 ? 0 : 3); };
    Object.assign(i, { type: "range", min: a, max: z, step: st });
    Object.assign(n, { type: "text", inputMode: "decimal", maxLength: 6, autocomplete: "off" });
    i.setAttribute("aria-label", t);
    n.setAttribute("aria-label", t + ", typed");
    i._dr = n._dr = sh;
    i.oninput = () => { set(+i.value); sh(); };
    // anything inside the range counts, even finer than the steps of the bar
    n.oninput = () => { const v = parseFloat(n.value.replace(",", ".")) / m; if (v >= a && v <= z) { set(v); sh(); } };
    n.onfocus = () => n.select();
    n.onblur = () => { const v = parseFloat(n.value.replace(",", ".")) / m; if (Number.isFinite(v)) set(clamp(v, a, z)); sh(); };
    n.onkeydown = (e) => { if (e.key === "Enter" || e.key === "Escape") n.blur(); e.stopPropagation(); };
    w.append(n, el("i", "", un));
    d.append(i, w);
    d.classList.add("n");
    if (no) d.append(el("small", "", no));
    return d;
  },
  build() {
    const tb = el("nav", "sg-tabs"), pg = el("div", "sg-pg"),
      dr = (i) => { this.at = i; [...tb.children].forEach((b, j) => { b.classList.toggle("on", i === j); b.setAttribute("aria-pressed", i === j); }); if (this.P[i][0] === "Keybinds") {
        // the keys live here now, with their own way back to how they were
        REB = null;
        pg.replaceChildren($("kbl"), $("kbr"));
        drawBinds();
      } else pg.replaceChildren(...this.P[i].slice(1).map((r) => this.row(r)));
      $("opts").classList.toggle("kt", this.P[i][0] === "Keybinds"); for (const e of pg.querySelectorAll("button,input")) e._dr && e._dr(); };
    tb.append(...this.P.map((p, i) => Object.assign(el("button", "", p[0]), { onclick: () => { dr(i); AU.play("tick", 0.22, 1.5); }, _dr() {} })));
    $("ob").replaceChildren(tb, pg);
    this.dr = dr;
    dr(0);
  },
};
// ---------------------------------------------------------------- online: choose what to play, then open a room or walk into one
const SGN = {
  m: "coop",
  ids: { duo: "odu", team: "otm", ffa: "omk", gun: "omk", hung: "ohg" },
  pick(m) {
    this.m = m;
    if ($("sg-bot")) $("sg-bot").style.visibility = /ffa|team|gun|hung/.test(m) ? "" : "hidden";
    for (const [k, id] of Object.entries(this.ids)) { const on = id === this.ids[m]; $(id).classList.toggle("on", on); $(id).setAttribute("aria-pressed", on); }
    for (const e of $("omk").querySelectorAll("[data-k]")) e.classList.toggle("no", /ffa|gun/.test(m) && e.dataset.k !== m);
  },
  // a cursor you can see: a red block that sits on the letter you are about to type
  cur(i) {
    const w = el("span", "sg-in"), c = el("i"), at = () => c.style.setProperty("--n", Math.min(i.selectionStart || 0, i.maxLength - 1));
    i.before(w);
    w.append(i, c);
    for (const e of ["input", "focus", "keyup", "click", "select"]) i.addEventListener(e, at);
    w.style.setProperty("--m", i.maxLength);
  },
  build() {
    const b = $("online").querySelector(".bt2"), nm = b.querySelector('label[for="onm"]'), cd = b.querySelector('label[for="ocd"]'), jn = $("ojn"), h = el("div", "sg-host sg-box"), j = el("div", "sg-join sg-box");
    nm.firstChild.textContent = "Your name";
    cd.firstChild.textContent = "Got a code?";
    for (const [id, t, p] of [["ocw", "Co-op", "4 players"], ["odu", "1v1", "First to 5"], ["otm", "2v2", "Teams"], ["omk", "", "8 players"], ["ohg", "The Games", "Last one standing"]]) $(id).replaceChildren(el("i", "can on"), el("b", "", t), el("span", "", p));
    // one card for two: click the one you want, or the card again to change over
    $("omk").querySelector("b").replaceChildren(...["ffa", "gun"].map((k, i) => { const s = el("em", "", i ? "Gun game" : "FFA"); s.dataset.k = k; return s; }));
    $("omk").querySelector("em").after(" / ");
    for (const id of ["ocw", "ogg"]) $(id).hidden = true;
    $("orow").className = "sg-cards sg-box";
    const go_ = Object.assign(el("button", "big", "Pick the map"), { id: "sg-ogo", onclick: () => MPICK.open(this.m) });
    const bo = Object.assign(el("button", "", BOTS.label()), { id: "sg-bot", onclick: () => { BOTS.next(); bo.textContent = BOTS.label(); AU.play("tick", 0.22, 1.5); } });
    h.append(nm, bo, go_);
    j.append(cd, jn);
    b.prepend(h, j);
    b.prepend($("orow"));
    this.cur($("onm"));
    this.cur($("ocd"));
    for (const [k, id] of Object.entries(this.ids)) $(id).onclick = () => { this.pick(k); AU.play("tick", 0.22, 1.5); };
    $("omk").onclick = (e) => { this.pick((e.target.dataset && e.target.dataset.k) || (this.m === "ffa" ? "gun" : "ffa")); AU.play("tick", 0.22, 1.5); };
    this.pick("duo");
  },
};
// co-op has a page of its own under Story: your name, open a room, or a friend's code
function coopPage(on) {
  $("online").classList.toggle("co", on);
  $("online").querySelector("h2").textContent = on ? "Co-op" : "Online";
  $("ox").onclick = on ? openStory : toMenu;
  if (on) SGN.pick("coop");
  else if (SGN.m === "coop") SGN.pick("duo");
}
function openCoop() { coopPage(true); return openOnline(); }
function sigWire() {
  document.body.classList.add("sg");
  $("picker").insertAdjacentHTML("afterbegin", '<div id="sg-mpic"></div><div id="sg-msh"></div>');
  $("picker").insertAdjacentHTML("beforeend", '<div id="sg-mft"><div><h2 id="sg-mnm"></h2><p id="sg-mtx"></p></div><button id="sg-mgo" class="big"></button></div>');
  $("gal").insertAdjacentHTML("beforeend", '<div id="sg-vsb" role="status"></div><div id="sg-cmp" role="dialog" aria-label="Side by side"></div>');
  $("sg-mgo").onclick = () => MPICK.go();
  SGO.build();
  SGN.build();
  $("sca").onclick = () => MPICK.open("story");
  $("str").onclick = () => { window.__s = 0; begin("train"); };
  $("dco").onclick = openCoop;
  $("go3").onclick = () => { coopPage(false); openOnline(); };
  $("shg").onclick = () => MPICK.open("hunger");
  $("ojn").onclick = () => { window.__s = 0; goOnline($("ocd").value); };
}
