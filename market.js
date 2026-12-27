// market.js: login, coins and the skin market. The other half is market-worker.js, which runs on Cloudflare and has the last word on everything.
// Logged in, the shoebox lives on the server: BOX.d is only a copy of what it said. Logged out, everything works as before, in this browser.
// Coins are game coins. There is no way to buy them or to cash them out.
"use strict";
const MARKET_HELPER = "https://red-bottoms-market.kirasuta.workers.dev/";
// the server is not up yet: nobody sees the market until this is true
const MARKET_ON = false || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
SCR.push("acc", "mkt");
const MK = {
  url: /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? SAVE.get("mkurl", "") || MARKET_HELPER : MARKET_HELPER,
  tok: "", me: null, busy: 0, tab: "buy", mode: "in", q: { skin: "", gun: "", sort: "cheap", page: 0 }, un: SAVE.get("mkun", 0) | 0, at: 0, rid: "", rn: 0, ask: 0, code: "", list: null,
  async call(what, body, tok) {
    let r, j;
    try {
      r = await fetch(this.url + what, { method: "POST", headers: { "Content-Type": "application/json", ...(tok || this.tok ? { Authorization: "Bearer " + (tok || this.tok) } : {}) }, body: JSON.stringify(body || {}), signal: AbortSignal.timeout(12000) });
      j = await r.json();
    } catch (e) { throw new Error("No answer from the market. Try again in a moment."); }
    if (!r.ok) {
      if (r.status === 401 && this.me && what !== "erase") this.out(1);
      throw new Error((j && j.error) || "That did not work");
    }
    return j;
  },
  // the password never leaves this page. What goes out is made from it, slowly, so nobody can turn it back
  async key(name, pw) {
    const e = new TextEncoder(), k = await crypto.subtle.importKey("raw", e.encode(pw.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
    const b = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: e.encode("red-bottoms:" + name.toLowerCase()), iterations: 310000 }, k, 256);
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  },
  // what the server said goes into the shoebox
  take(s) {
    this.me = s;
    const d = { n: s.boxes, p: s.pts, loose: {}, on: {} };
    for (const i of s.items) if (BOX.is(i.skin) && i.price == null) {
      if (!i.gun) d.loose[i.skin] = (d.loose[i.skin] || 0) + 1;
      else if (GUNS[i.gun] || BLADES[i.gun]) (d.on[i.gun] || (d.on[i.gun] = [])).push(i.skin);
    }
    this.swap(d);
  },
  swap(d) {
    BOX.d = d;
    let bad = 0;
    for (const k in SKW) if (!BOX.has(k, SKW[k])) setSkin(k, ""), (bad = 1);
    BOX.label();
    this.label();
  },
  in(tok, s) {
    if (!this.me) SAVE.set("box", BOX.d);
    this.tok = tok;
    SAVE.set("mktok", tok);
    this.un = 0;
    SAVE.set("mkun", 0);
    this.at = performance.now();
    this.take(s);
  },
  out(lost) {
    this.tok = "";
    this.me = null;
    SAVE.set("mktok", "");
    this.swap(BOX.load());
    if (lost) this.say_ = "You were logged out. Log in again.";
  },
  label() { if ($("go9")) $("go9").textContent = this.me ? "Market (" + this.me.coins + ")" : "Market"; },
  // kills of this browser go up in one lump. The server decides how many it believes
  async up() {
    if (!this.me || this.busy_ || (!this.un && !this.rn)) return;
    this.busy_ = 1;
    if (!this.rn) (this.rn = Math.min(5000, this.un)), (this.rid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36));
    const n = this.rn, had = this.me.boxes;
    try {
      const s = await this.call("play", { pts: n, id: this.rid });
      this.un = Math.max(0, this.un - n);
      this.rn = 0;
      SAVE.set("mkun", this.un);
      this.take(s);
      if (s.boxes > had && state !== "menu") HD.feed("You earned a shoebox"), AU.play("bell", 0.7, 1.3);
    } catch (e) { /* the lump stays and goes up again later */ }
    this.busy_ = 0;
    this.at = performance.now();
  },
  // which piece does this skin come from: sell the ones that can be sold last
  item(id, f) { return this.me.items.filter((i) => i.skin === id && !i.gun && i.price == null && (!f || f(i))).sort((a, b) => b.keep - a.keep)[0]; },
  async run(f, id) {
    if (this.busy) return;
    this.busy = 1;
    this.msg("");
    document.body.classList.add("mkw");
    try { await f(); } catch (e) { this.msg(e.message); AU.play("tick", 0.4, 0.7); }
    this.busy = 0;
    document.body.classList.remove("mkw");
  },
  msg(t, ok) { for (const i of ["acm", "mkm"]) { $(i).textContent = t; $(i).classList.toggle("ok", !!ok); } },
  // ---------------------------------------------------------------- login
  open() { if (!this.me) return this.acc("in"); this.tab === "me" && (this.tab = "buy"); show(["mkt"]); this.draw(); this.find(); },
  acc(m) {
    this.mode = m;
    show(["acc"]);
    const T = { in: ["Log in", "For your skins, your coins and the market.", "Log in"], new: ["New account", "The skins you unlocked here come with you, but only new ones can be sold.", "Make it"], forgot: ["New password", "Use the code you got on the first day.", "Change it"], code: ["Write this down", "It is the only way back in if you forget the password. Nobody can look it up for you.", "I have it"] }[m];
    $("ach").textContent = T[0]; $("act").textContent = T[1]; $("acg").textContent = T[2];
    $("acc").dataset.m = m;
    $("acw").textContent = m === "code" ? this.code : "";
    $("acp").autocomplete = m === "in" ? "current-password" : "new-password";
    $("acp").value = $("acr").value = $("acc2").value = "";
    $("acb").replaceChildren(...(m === "code" ? [] : (m === "in" ? [["Make an account", "new"], ["Forgot the password", "forgot"]] : [["I have an account", "in"]]).map(([t, k]) => { const b = el("button", "", t); b.type = "button"; b.onclick = () => { this.msg(""); this.acc(k); }; return b; })));
    if (this.say_) this.msg(this.say_), (this.say_ = "");
    if (!TOUCH) (m === "code" ? $("acg") : $("acn").value ? $("acp") : $("acn")).focus();
  },
  go() {
    const m = this.mode, n = $("acn").value.trim(), p = $("acp").value;
    if (m === "code") { this.code = ""; this.msg(""); return this.open(); }
    if (!/^[A-Za-z0-9_-]{3,14}$/.test(n)) return this.msg("A name is 3 to 14 letters, numbers, - or _");
    if (m !== "in" && p.length < 8) return this.msg("The password needs 8 letters or more");
    if (m !== "in" && p !== $("acr").value) return this.msg("The two passwords are not the same");
    return this.run(async () => {
      const key = await this.key(n, p);
      const old = [];
      if (m === "new") {
        const d = BOX.load();
        for (const s in d.loose) for (let i = 0; i < Math.min(9, d.loose[s]); i++) old.push({ skin: s, gun: null });
        for (const k in d.on) for (const s of d.on[k]) old.push({ skin: s, gun: k });
      }
      const r = await this.call({ in: "login", new: "register", forgot: "reset" }[m], { name: n, key, old, code: $("acc2").value });
      this.in(r.token, r.me);
      $("acp").value = $("acr").value = $("acc2").value = "";
      AU.play("finish", 0.5, 1.2);
      if (r.code) return (this.code = r.code), this.acc("code");
      this.open();
    });
  },
  // ---------------------------------------------------------------- the market
  find(more) {
    if (!more) this.q.page = 0;
    const n = (this.fn = (this.fn || 0) + 1);
    this.call("market", this.q).then((r) => { if (n === this.fn) (this.list = r), this.draw(); }, (e) => { if (n === this.fn) this.msg(e.message); });
  },
  nm: (k) => { const q = GUNS[k] || BLADES[k] || {}; return q.n || q.sn || k; },
  card(i, go) {
    const e = el("div", "mk1"), p = el("i", "skp"), q = SKINS.find((s) => s.id === i.skin);
    if (!q) return e;
    sheet(p, i.gun || (this.q.gun && (GUNS[this.q.gun] || BLADES[this.q.gun]) ? this.q.gun : "rifle"), i.skin);
    e.append(p, el("b", "", q.n), el("span", "", i.gun ? "On " + this.nm(i.gun) + " for good" : "Goes on any weapon"));
    if (i.seller) e.append(el("span", "mks", "from " + i.seller));
    for (const [t, f, dis] of go) { const b = el("button", "", t); b.onclick = f; b.disabled = !!dis; e.append(b); }
    return e;
  },
  sure(k, f) { return () => { if (this.ask === k) { this.ask = 0; return f(); } this.ask = k; this.draw(); }; },
  draw() {
    if (UI.cur !== "mkt" || !this.me) return;
    const M = this.me, A = document.activeElement, G_ = $("mkg"), top = G_.scrollTop, keep = G_.contains(A) || $("mkf").contains(A) ? A.textContent : "";
    $("mkc").textContent = M.name + ", " + M.coins + (M.coins === 1 ? " coin" : " coins");
    for (const b of $("mkt").querySelectorAll("[data-t]")) b.setAttribute("aria-pressed", b.dataset.t === this.tab);
    $("mkf").hidden = this.tab !== "buy";
    const R = [];
    if (this.tab === "buy") {
      const L = this.list;
      if (!L) R.push(el("p", "", "Looking..."));
      else {
        for (const i of L.list) R.push(this.card(i, i.seller === M.name ? [["Yours, " + i.price, () => {}, 1]] : [[this.ask === i.id ? "Sure? " + i.price : "Buy for " + i.price, this.sure(i.id, () => this.buy(i)), M.coins < i.price]]));
        if (!L.list.length) R.push(el("p", "", this.q.skin || this.q.gun ? "Nobody sells that right now." : "Nothing for sale yet. Be the first."));
        if (this.q.page || L.more) {
          const n = el("nav", "ls");
          for (const [t, d, on] of [["Back", -1, this.q.page], ["More", 1, L.more]]) if (on) { const b = el("button", "", t); b.onclick = () => { this.q.page += d; G_.scrollTop = 0; this.find(1); }; n.append(b); }
          R.push(n);
        }
      }
    } else if (this.tab === "mine") {
      for (const i of M.items) {
        if (i.price != null) R.push(this.card(i, [["For sale, " + i.price + ". Take back", () => this.do_("unsell", { id: i.id }, "It is yours again.")]]));
        else if (i.keep) { const c = this.card(i, []); c.append(el("span", "mks", "Can't be sold")); R.push(c); }
        else {
          const c = this.card(i, []), f = el("form", "mkp"), n = el("input"), b = el("button", "", "Sell");
          n.type = "number"; n.min = 10; n.max = 100000; n.step = 1; n.inputMode = "numeric"; n.placeholder = (this.list && this.list.last[i.skin]) || 300; n.setAttribute("aria-label", "Price in coins"); n.value = (this.pr || (this.pr = {}))[i.id] || "";
          n.oninput = () => { this.pr[i.id] = n.value; };
          f.onsubmit = (e) => { e.preventDefault(); this.do_("sell", { id: i.id, price: Math.floor(+(n.value || n.placeholder)) }, "It is up. You get " + (100 - M.fee) + " of every 100 coins."); };
          f.append(n, b); c.append(f); R.push(c);
        }
      }
      if (!M.items.length) R.push(el("p", "", "No skins yet. Open a shoebox."));
      if (M.sold.length) { const u = el("div", "mkl"); u.append(el("b", "", "Sold")); for (const s of M.sold) { const q = SKINS.find((x) => x.id === s.skin); u.append(el("span", "", (q ? q.n : s.skin) + ", +" + s.got)); } R.push(u); }
    } else {
      const n = el("nav", "ls mka"), add = (t, f, d) => { const b = el("button", "", t); b.onclick = f; b.disabled = !!d; n.append(b); };
      add(this.ask === "box" ? "Sure? " + M.boxprice + " coins" : "Buy a shoebox, " + M.boxprice + " coins", this.sure("box", () => this.do_("box", {}, "One more box.")), M.coins < M.boxprice);
      add("Open the shoebox (" + M.boxes + ")", () => BOX.open());
      add("Log out", () => { this.call("logout").catch(() => {}); this.out(); toMenu(); });
      add("Delete my account", () => this.kill());
      R.push(el("p", "", "A kill gives 1 coin, online 3, in a duel 6. Up to 900 a day. Coins are only for this game, they can't be bought or cashed out."), n);
      if (this.dl) {
        const f = el("form", "mkp"), i = el("input"), b = el("button", "", "Delete it for good");
        i.style.minWidth = "11em";
        i.type = "password"; i.autocomplete = "current-password"; i.setAttribute("aria-label", "Password"); i.placeholder = "password";
        f.onsubmit = (e) => { e.preventDefault(); this.run(async () => { await this.call("erase", { key: await this.key(M.name, i.value) }); this.dl = 0; this.out(); this.acc("in"); this.msg("The account is gone.", 1); }); };
        f.append(i, b); R.push(el("p", "", "Skins and coins go with it. There is no way back."), f);
      }
    }
    G_.replaceChildren(...R);
    G_.scrollTop = top;
    if (keep) { const b = [...$("mkt").querySelectorAll("button")].find((x) => x.textContent === keep) || (this.ask && [...G_.querySelectorAll("button")].find((x) => x.textContent.startsWith("Sure?"))); if (b) b.focus({ preventScroll: true }); }
  },
  kill() { this.dl = !this.dl; this.draw(); if (this.dl) $("mkg").querySelector("input").focus(); },
  do_(what, b, t) { return this.run(async () => { this.take(await this.call(what, b)); AU.play("sheath", 0.6, 1); this.draw(); this.msg(t, 1); }); },
  buy(i) { return this.run(async () => { try { this.take(await this.call("buy", { id: i.id, price: i.price })); AU.play("finish", 0.6, 1.2); this.msg("It is yours. Find it in My skins.", 1); } finally { this.find(1); this.draw(); } }); },
};
// ---------------------------------------------------------------- the shoebox asks the server when somebody is logged in
{
  BOX.load = ((d0) => () => {
    const s = SAVE.get("box", null) || d0, o = { n: clamp(s.n | 0, 0, 999), p: clamp(s.p | 0, 0, 74), loose: {}, on: {} };
    for (const q of BOXS) if (s.loose && s.loose[q.id] > 0) o.loose[q.id] = s.loose[q.id] | 0;
    for (const k in s.on || {}) if ((GUNS[k] || BLADES[k]) && Array.isArray(s.on[k])) o.on[k] = s.on[k].filter((i) => BOX.is(i));
    return o;
  })({ n: 1, p: 0, loose: {}, on: {} });
  const save0 = BOX.save, count0 = BOX.count, tear0 = BOX.tear, put0 = BOX.put, draw0 = BOX.draw;
  BOX.save = function () { if (!MK.me && !MK.tok) save0.call(this); else this.label(); };
  BOX.count = function () {
    if (!MK.tok) return count0.call(this);
    const k = stats.kills;
    if (k <= this.seen || RD.mode === "train") this.seen = k;
    else {
      MK.un += (k - this.seen) * (RD.mode === "brawl" ? 3 : RD.mode === "duel" ? 6 : 1);
      this.seen = k;
      SAVE.set("mkun", MK.un);
    }
    if (MK.un && performance.now() - MK.at > 90000) (MK.at = performance.now()), MK.up();
  };
  BOX.tear = function () {
    if (!MK.tok) return tear0.call(this);
    if (this.d.n < 1 || this.st === "opening") return;
    return MK.run(async () => {
      const s = await MK.call("open");
      MK.take(s);
      const r = this.roll;
      // the server rolled already, this only shows it
      this.roll = () => s.opened.skin;
      this.d.n++;
      this.d.loose[s.opened.skin]--;
      tear0.call(this);
      this.roll = r;
    }).then(() => this.err());
  };
  BOX.put = function () {
    if (!MK.tok) return put0.call(this);
    const k = this.gun, id = this.skin, i = MK.me && MK.item(id);
    if (!k || !i || this.has(k, id)) return;
    return MK.run(async () => {
      const s = await MK.call("put", { id: i.id, gun: k });
      put0.call(this);
      MK.take(s);
      this.draw();
    }).then(() => this.err());
  };
  BOX.err = function () { const t = $("mkm").textContent; if (t && UI.cur === "box") $("bxp").textContent = t; };
  BOX.draw = function () {
    draw0.call(this);
    if (this.st !== "idle" || !MARKET_ON) return;
    const b = el("button", "", "Market");
    b.onclick = () => MK.open();
    $("bxa").append(b);
  };
  $("opts").insertAdjacentHTML("beforebegin", `<section id="acc" class="scr"><div class="hd2"><button class="bk">Back</button><h2>Market</h2></div><form id="acf"><h2 id="ach"></h2><p id="act"></p><p id="acw"></p><label class="f">Name<input id="acn" name="username" maxlength="14" autocomplete="username" autocapitalize="off" spellcheck="false"></label><label class="f o">Code<input id="acc2" maxlength="24" autocomplete="off" spellcheck="false"></label><label class="f">Password<input id="acp" name="password" type="password" maxlength="100"></label><label class="f r">Password again<input id="acr" type="password" maxlength="100" autocomplete="new-password"></label><p id="acm" role="status"></p><nav class="ls"><button id="acg" type="submit"></button><span id="acb"></span></nav></form></section>
<section id="mkt" class="scr"><div class="hd2"><button class="bk">Back</button><h2>Market</h2></div><p id="mkc"></p><nav id="mkn"><button data-t="buy">Buy</button><button data-t="mine">My skins</button><button data-t="me">Account</button></nav><div id="mkf"><select id="mfs" aria-label="Skin"></select><select id="mfg" aria-label="Weapon"></select><select id="mfo" aria-label="Order"><option value="cheap">Cheapest</option><option value="dear">Dearest</option><option value="fresh">Newest</option></select></div><p id="mkm" role="status"></p><div id="mkg"></div></section>`);
  const opt = (s, L) => { for (const [v, t] of L) { const o = el("option", "", t); o.value = v; $(s).append(o); } };
  opt("mfs", [["", "Every skin"], ...BOXS.map((q) => [q.id, q.n])]);
  opt("mfg", [["", "Every weapon"], ["any", "Not used yet"], ...[...Object.keys(GUNS), ...Object.keys(BLADES)].map((k) => [k, MK.nm(k)])]);
  for (const [i, k] of [["mfs", "skin"], ["mfg", "gun"], ["mfo", "sort"]]) $(i).onchange = () => { MK.q[k] = $(i).value; MK.ask = 0; MK.find(); };
  for (const b of $("mkn").children) b.onclick = () => { MK.tab = b.dataset.t; MK.ask = MK.dl = 0; MK.msg(""); $("mkg").scrollTop = 0; MK.draw(); if (MK.tab !== "me") MK.find(); };
  $("acf").onsubmit = (e) => { e.preventDefault(); MK.go(); };
  $("acc").querySelector(".bk").onclick = () => { MK.msg(""); if (MK.mode === "code") return MK.go(); toMenu(); };
  $("mkt").querySelector(".bk").onclick = () => { MK.ask = MK.dl = 0; MK.msg(""); toMenu(); };
  // typing a name must not move her around
  for (const i of ["acc", "mkt"]) for (const t of ["keydown", "keyup"]) $(i).addEventListener(t, (e) => { if (/^(INPUT|SELECT)$/.test(e.target.tagName) && e.key !== "Escape") e.stopPropagation(); });
  $("go7").insertAdjacentHTML("afterend", `<button id="go9">Market</button>`);
  $("go9").hidden = !MARKET_ON;
  if (!MARKET_ON) $("go9").style.display = "none";
  $("go9").onclick = () => MK.open();
  document.head.insertAdjacentHTML("beforeend", `<style>
#acc.on{background:linear-gradient(90deg,#080002f2 45%,#08000200 85%)}#mkt.on{background:#080002e0}
#acc,#mkt{font-size:clamp(14px,min(1.12vw,1.95vh),34px)}#acf{position:absolute;left:6.5vw;top:19vh;width:min(26em,86vw)}#acf p{margin:0 0 .8em}#ach{font-size:3em!important;line-height:1!important;margin:0 0 .3em}#acf .f{display:block;margin:0 0 .8em}
#acf input,#mkt input,#mkt select{display:block;width:100%;box-sizing:border-box;background:#1c0305;border:0;border-bottom:3px solid var(--rd);color:var(--bone);font:400 max(16px,1.15em)/1.2 T5,monospace;padding:.45em .5em;border-radius:0}#acf input:focus,#mkt :is(input,select):focus{outline:3px solid var(--bone);outline-offset:0}
#acc:not([data-m=forgot]) .o,#acc[data-m=in] .r,#acc[data-m=code] .f{display:none}#acw{font:700 1.7em/1.3 Consolas,Menlo,monospace;letter-spacing:.04em;background:#1c0305;padding:.35em .5em;color:var(--bone);user-select:text;-webkit-user-select:text}#acw:empty{display:none}#acm,#mkm{min-height:1.3em;color:#ff5a5f}#acm.ok,#mkm.ok{color:var(--bone)}#acb{display:contents}
#mkc{position:absolute;right:6.5vw;top:5vh;margin:0;font-size:1.3em}#mkn{position:absolute;left:6.5vw;top:14vh;display:flex;gap:.6em}#mkn button,.mk1 button,.mkp button{background:#1c0305;border:0;color:var(--bone);font:400 max(16px,1.1em)/1.1 T5,monospace;padding:.5em .8em;cursor:pointer}#mkn button[aria-pressed=true]{background:var(--rd)}#mkt button:is(:hover,:focus-visible):not(:disabled){box-shadow:inset 0 0 0 3px var(--bone)}
#mkf{position:absolute;right:6.5vw;top:14vh;display:flex;gap:.6em}#mkf[hidden]{display:none}#mkt select{width:auto;max-width:15em}#mkm{position:absolute;left:6.5vw;top:20.5vh;margin:0}#mkg{position:absolute;left:6.5vw;right:6.5vw;top:25vh;bottom:4vh;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(13em,1fr));gap:1em;align-content:start;padding:4px}#mkg>p,#mkg>nav,.mkl{grid-column:1/-1;margin:0;max-width:36em}
.mk1{background:#1c0305;padding:.6em;display:flex;flex-direction:column;gap:.25em;font:400 max(15px,1em)/1.15 T5,monospace;color:var(--bone)}.mk1 .skp{display:block;width:100%;aspect-ratio:2}.mk1 b{font-weight:400;font-size:1.15em}.mk1 .mks{opacity:.75}.mk1 button{background:var(--rd);margin-top:auto}.mk1 button:disabled{background:#3a0a0e;opacity:.75;cursor:default}
.mkp{display:flex;gap:.4em;margin-top:auto;max-width:30em}.mkp input{flex:1;width:auto!important;min-width:3em;background:#0a0103!important}.mkp button{background:var(--rd)}.mkl{display:flex;flex-direction:column;gap:.2em}.mkw #mkt button,.mkw #acg,.mkw #bxa button{opacity:.6}
@media(min-aspect-ratio:1/1){.sig #menu .ls button{font-size:min(1.32em,3.5vh);padding:.1em .4em .13em}}
@media(max-aspect-ratio:1/1){#acc.on{background:#080002e6}#acf{top:14vh}#mkc{top:13.5vh;left:6.5vw;right:auto}#mkn{top:17.5vh}#mkf{left:6.5vw;right:6.5vw;top:23.5vh}#mkt select{flex:1;min-width:0}#mkm{top:29vh}#mkg{top:32.5vh;grid-template-columns:repeat(auto-fill,minmax(10em,1fr))}}
@media(max-height:480px){#acc.on{background:#080002e6}#acf{top:15vh;display:grid;grid-template-columns:1fr 1fr;gap:0 1.5em;width:min(44em,86vw)}#acf>:is(h2,p,nav){grid-column:1/-1}#ach{font-size:2em!important}#mkm{top:25vh}#mkg{top:31vh}}
</style>`);
  // stay logged in
  const t = SAVE.get("mktok", "");
  if (MARKET_ON && /^[0-9a-f]{64}$/.test(t)) {
    // until the server answers, the last copy counts. Nothing can be sold or opened with it
    MK.tok = t;
    const s = SAVE.get("mkme", null);
    if (s && Array.isArray(s.items)) MK.take(s);
    MK.call("me").then((r) => { MK.take(r); MK.up(); }, () => {});
  }
  const take0 = MK.take;
  MK.take = function (s) { take0.call(this, s); SAVE.set("mkme", s); };
  const out0 = MK.out;
  MK.out = function (l) { SAVE.set("mkme", null); out0.call(this, l); };
}
