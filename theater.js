// theater.js: every online match and every duel is written down while you play it. Afterwards you walk around inside it: stop it, slow it, fly, or stay on one player.
// A frame is [seconds, map clock, how many, then for each: who, and the same 20 numbers a player sends]. The last six stay in this browser
"use strict";
SCR.push("films");
STAGE.push("films");
SIG.DIM.films = 1;
const THEATER = {
  KEEP: 6, GAP: 0.05, MAX: 900, SP: [0.1, 0.25, 0.5, 1, 2, 4],
  R: null, on: 0, mem: [],
  // ---------------------------------------------------------------- writing it down
  rec(dt) {
    const du = RD.mode === "duel";
    if (!du && !(RD.mode === "brawl" && NET.room)) return void (this.R && this.done());
    const key = RD.mode + W.map + (du ? "" : NET.code + NET.gn);
    if (this.R && this.R.key !== key) this.done();
    if (!this.R) this.R = { key, map: W.map, mode: du ? "Duel" : modeName(), when: Date.now(), t: 0, a: 1, c0: mclk(), who: [], ix: new Map(), al: [], kills: [], F: new Float32Array(65536), n: 0, fr: 0 };
    const r = this.R;
    r.t += dt;
    if ((r.a += dt) < this.GAP || r.t > this.MAX) return;
    r.a = 0;
    const L = [["me", ME, NET.nm || ME.n, NET.pack(), skinNet(), NET.tm]];
    if (du) for (const e of EN) { if (e instanceof Rival) L.push(["foe", e.cfg, e.cfg.n, this.row(e), "", 0]); }
    else for (const g of NET.G.values()) L.push([g.id, g.cfg, g.nm, g.S_, g.skw || "", g.tm]);
    if (r.n + 3 + L.length * 21 > r.F.length) { const f = new Float32Array(r.F.length * 2); f.set(r.F); r.F = f; }
    const F = r.F;
    F[r.n++] = r.t; F[r.n++] = mclk() - r.c0; F[r.n++] = L.length;
    for (const [id, c, nm, S, w, tm] of L) {
      let i = r.ix.get(id);
      const look = [c.i, c.o | 0, c.blade, c.c || ""].join();
      if (i === undefined || r.who[i].look !== look) { i = r.who.length; r.ix.set(id, i); r.who.push({ look, id, g: Number.isFinite(c.i) ? c.i : GIRLS.findIndex((q) => q.k === c.k), o: c.o | 0, b: Math.max(0, BK.indexOf(c.blade)), c: c.c || "", nm, w, tm: tm || 0 }); }
      const q = r.who[i];
      if (nm) q.nm = nm;
      if (w) q.w = w;
      const al = !!(S[12] & 8);
      if (r.al[i] && !al) r.kills.push([r.t, i]);
      r.al[i] = al;
      F[r.n++] = i;
      for (let k = 0; k < 20; k++) F[r.n++] = +S[k] || 0;
    }
    r.fr++;
  },
  // the one you duel does not send anything, so read it off her
  row(e) {
    const w = e.sl && e.sl.t >= 0 ? e.sl : null, a = !e.dead, A_ = e.dash > 0 ? 2 : e.sd_ > 0 && e.ground ? 1 : e.wr ? 3 : e.tk && !e.ground ? 5 : 0, d = chest().sub(e.c()), pit = Math.atan2(d.y, Math.hypot(d.x, d.z));
    return [e.pos.x, e.pos.y, e.pos.z, wrapA(e.yaw), a ? pit : 0, e.vel.x, e.vel.y, e.vel.z, A_, A_ === 5 ? clamp(e.tk.t / e.tk.d, 0, 1) : A_ === 3 ? (e.wr.nx * -Math.cos(e.yaw) + e.wr.nz * Math.sin(e.yaw) > 0 ? 1 : -1) : 0, w ? w.n : -1, w ? clamp(w.t / w.d, 0, 1) : 0,
      (e.ground ? 1 : 0) | (e.gd > 0 ? 2 : 0) | (e.see && !w ? 4 : 0) | (a ? 8 : 0) | (e.rl > 0 ? 32 : 0), clamp((e.hp / e.mx) * 100, 0, 100), e.shots | 0, Math.max(0, GK.indexOf(e.gkk)), wrapA(e.yaw), A_ === 5 ? e.tk.n : 0, 0, 100];
  },
  done() {
    const r = this.R;
    this.R = null;
    if (!r || r.t < 12 || r.who.length < 2) return;
    const m = { id: r.when, map: r.map, mode: r.mode, len: r.t, c0: r.c0, who: r.who, kills: r.kills };
    this.put(m, r.F.slice(0, r.n));
  },
  // ---------------------------------------------------------------- keeping it
  db() {
    return this.db_ || (this.db_ = new Promise((ok, no) => {
      const q = indexedDB.open("rb-theater", 1);
      q.onupgradeneeded = () => { q.result.createObjectStore("info", { keyPath: "id" }); q.result.createObjectStore("film"); };
      q.onsuccess = () => ok(q.result);
      q.onerror = () => no(q.error);
    }));
  },
  async tx(mode, f) {
    const d = await this.db();
    return new Promise((ok, no) => { const t = d.transaction(["info", "film"], mode), q = f(t.objectStore("info"), t.objectStore("film")); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); });
  },
  async put(m, F) {
    this.mem.unshift({ m, F });
    this.mem.length = Math.min(this.mem.length, this.KEEP);
    try {
      await this.tx("readwrite", (i, f) => (i.put(m), f.put(F, m.id)));
      const L = (await this.tx("readonly", (i) => i.getAll())).sort((a, b) => b.id - a.id);
      for (const q of L.slice(this.KEEP)) await this.del(q.id);
    } catch (e) { console.log("theater", e && e.message); }
    if (UI.cur === "films") this.list();
  },
  async del(id) {
    this.mem = this.mem.filter((q) => q.m.id !== id);
    try { await this.tx("readwrite", (i, f) => (i.delete(id), f.delete(id))); } catch {}
  },
  async all() {
    let L = [];
    try { L = await this.tx("readonly", (i) => i.getAll()); } catch {}
    for (const q of this.mem) if (!L.some((m) => m.id === q.m.id)) L.push(q.m);
    return L.filter((m) => MAPS[m.map]).sort((a, b) => b.id - a.id);
  },
  clock: (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0"),
  open() { show(["films"]); this.list(); },
  async list() {
    const L = await this.all();
    $("flm").replaceChildren(...L.map((m) => {
      const e = el("div", "fl"), b = el("button"), p = el("i"), x = el("button", "sm", "Delete"), n = new Set(m.who.map((q) => q.id)).size, d = new Date(m.id);
      p.style.backgroundImage = `url(mpc_${m.map}.webp?v=127)`;
      b.append(p, el("b", "", MAPS[m.map].n), el("span", "", m.mode + ", " + this.clock(m.len) + ", " + n + " players"), el("span", "", d.toLocaleDateString([], { day: "numeric", month: "short" }) + " " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })));
      b.onclick = () => this.play(m);
      x.setAttribute("aria-label", "Delete " + MAPS[m.map].n);
      x.onclick = async () => { if (!x._s) return (x._s = 1), (x.textContent = "Really delete?"); await this.del(m.id); this.list(); };
      e.append(b, x);
      return e;
    }));
    $("flx").textContent = L.length ? "The last " + this.KEEP + " matches stay in this browser." : "Nothing here yet. Play an online match or a duel, then come back and watch it.";
    if (!TOUCH && L.length) $("flm").querySelector("button").focus({ preventScroll: true });
  },
  // ---------------------------------------------------------------- watching it
  async play(m) {
    if (this.on || this.ld) return;
    this.ld = 1;
    let F = (this.mem.find((q) => q.m.id === m.id) || {}).F;
    try { if (!F) F = await this.tx("readonly", (i, f) => f.get(m.id)); } catch {}
    this.ld = 0;
    if (!F || !F.length || state !== "menu") return void ($("flx").textContent = "This one is damaged and cannot be played.");
    const at = [];
    for (let i = 0; i < F.length; i += 3 + F[i + 2] * 21) at.push(i);
    Object.assign(this, { m, F, at, t: 0, i: 0, run: 1, sp: 1, G: [], fol: null, ui: 1, yaw: 0, pit: -0.15, v: V3(), dist: 4.2, fsp: 9, held: {}, piv: null, clk: m.c0 });
    clearWorld();
    P.hp = 100;
    this.hid = [];
    if (W.map !== m.map) loadMap(SC, m.map);
    state = "theater";
    this.on = 1;
    show([]);
    document.body.classList.add("thr");
    $("thr").classList.add("on");
    const s = W.M.spawn;
    this.pos = V3(s[0], 4, s[1]);
    this.seek(0);
    // start on yourself
    this.follow(m.who.findIndex((q) => q.id === "me"));
    $("thk").replaceChildren(...m.kills.map(([t]) => { const e = el("i"); e.style.left = (t / m.len) * 100 + "%"; return e; }));
    this.bar();
    if (AU.ctx) AU.music("music3");
  },
  quit() {
    if (!this.on) return;
    this.on = 0;
    for (const g of this.G) if (g) g.remove(), g.tag.remove();
    for (const g of this.G) { const i = EN.indexOf(g); if (i >= 0) EN.splice(i, 1); }
    for (const o of this.hid) o.visible = true;
    this.G = []; this.F = this.at = null;
    $("thr").classList.remove("on");
    document.body.classList.remove("thr");
    menu();
    this.open();
  },
  who(i) {
    if (this.G[i]) return this.G[i];
    const q = this.m.who[i], s = [0, -50, 0, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 100], g = new Ghost("t" + i, girlI(q.g), s, q.o, q.b, q.c || "");
    g.tag.remove();
    if (q.w) skinHear(g, q.w);
    g.off = 1;
    EN.push(g);
    return (this.G[i] = g);
  },
  // the two rows around this moment, for everybody
  rows(set) {
    const { F, at, t } = this, N = at.length;
    while (this.i > 0 && F[at[this.i]] > t) this.i--;
    while (this.i < N - 2 && F[at[this.i + 1]] <= t) this.i++;
    const a = at[this.i], b = at[Math.min(N - 1, this.i + 1)], ta = F[a], tb = F[b], d = Math.max(0.02, tb - ta), k = clamp((t - ta) / d, 0, 1), now = performance.now() - 95, get = (o, w) => { for (let j = 0, p = o + 3; j < F[o + 2]; j++, p += 21) if (F[p] === w) return F.subarray(p + 1, p + 21); };
    this.clk = this.m.c0 + lerp(F[a + 1], F[b + 1], k);
    for (let w = 0; w < this.m.who.length; w++) {
      const A_ = get(a, w), B_ = get(b, w) || A_;
      if (!A_) { const g = this.G[w]; if (g) { const s = [...g.S_]; s[12] = 16; s[13] = 0; g.off = 1; g.buf = [[now - 50, s], [now, s]]; } continue; }
      const g = this.who(w);
      g.buf = [[now - k * d * 1000, A_], [now + (1 - k) * d * 1000, B_]];
      if (set) {
        g.shot = B_[14]; g.sh = 0;
        g.off = A_[12] & 8 && B_[12] & 8 && !(A_[12] & 16) ? 0 : 1;
        g.rig.hid.fill(g.off);
        g.pos.set(A_[0], A_[1], A_[2]);
        g.byaw = g.yaw = A_[16];
      }
    }
  },
  seek(t) {
    this.t = clamp(t, 0, this.m.len - 0.02);
    for (const q of gibs) SC.remove(q.m);
    for (const d of decals) SC.remove(d);
    gibs.length = decals.length = parts.length = tracers.length = lights.length = rings.length = 0;
    this.rows(1);
    this.nud = 1;
    this.bar();
  },
  // its own clock: small steps when it is slow, so slow motion stays smooth. Returns whether anything moved
  frame(raw) {
    const go = this.run ? raw * this.sp : 0;
    if (!go && !this.nud) return 0;
    let left = go || 1 / 60;
    if (this.run && this.t >= this.m.len - 0.03) (this.run = 0), this.bar();
    QO.k = QA.k = 0;
    while (left > 1e-5) {
      const dt = Math.min(1 / 60, left);
      left -= dt;
      if (go) this.t = Math.min(this.m.len - 0.02, this.t + dt);
      G.time += dt;
      G.uni.uT.value = G.time;
      QO.k = QA.k = 0;
      try {
        worldTick(dt);
        this.rows(0);
        for (const g of this.G) if (g) g.tick(dt);
        fxTick(dt);
      } catch (e) { console.error(e); left = 0; }
    }
    this.nud = 0;
    const u = this.t / this.m.len;
    $("thp").style.width = u * 100 + "%";
    $("tht").textContent = this.clock(this.t) + " / " + this.clock(this.m.len);
    return 1;
  },
  follow(i) {
    const n = this.m.who.length;
    if (i === null || i < 0) { this.fol = null; return this.bar(); }
    this.fol = ((i % n) + n) % n;
    this.piv = null;
    const g = this.G[this.fol];
    if (g) (this.yaw = g.buf.length ? g.buf[0][1][3] : g.S_[3]), (this.pit = -0.12);
    this.bar();
  },
  // only the ones on the field right now
  next(k) {
    const n = this.m.who.length;
    let i = this.fol ?? (k > 0 ? -1 : 0);
    for (let j = 0; j < n; j++) { i = (((i + k) % n) + n) % n; if (this.G[i] && !(this.G[i].S_[12] & 16)) return this.follow(i); }
  },
  kill(k) {
    const L = this.m.kills.map((q) => q[0]), t = k > 0 ? L.find((x) => x - 1.6 > this.t + 0.2) : [...L].reverse().find((x) => x - 1.6 < this.t - 0.6);
    if (t !== undefined) this.seek(t - 1.6), (this.run = 1), this.bar();
  },
  speed(k) { this.sp = this.SP[clamp(this.SP.indexOf(this.sp) + k, 0, this.SP.length - 1)]; this.bar(); },
  toggle() { if (!this.run && this.t >= this.m.len - 0.05) this.seek(0); this.run = this.run ? 0 : 1; this.bar(); },
  bar() {
    if (!this.m) return;
    $("thg").textContent = this.run ? "Pause" : "Play";
    $("ths").textContent = this.sp + "x";
    $("thw").textContent = this.fol === null ? "Free camera" : this.m.who[this.fol].nm || "Someone";
    $("thr").classList.toggle("no", !this.ui);
    $("tht").textContent = this.clock(this.t) + " / " + this.clock(this.m.len);
    $("thp").style.width = (this.t / this.m.len) * 100 + "%";
  },
  turn(x, y) { this.yaw -= x; this.pit = clamp(this.pit - y, -1.5, 1.5); },
  cam(dt) {
    const H_ = this.held, f = V3(Math.sin(this.yaw) * Math.cos(this.pit), Math.sin(this.pit), Math.cos(this.yaw) * Math.cos(this.pit)), r = V3(-Math.cos(this.yaw), 0, Math.sin(this.yaw)), g = this.fol === null ? null : this.G[this.fol];
    const x = (H_.KeyD ? 1 : 0) - (H_.KeyA ? 1 : 0), z = (H_.KeyW ? 1 : 0) - (H_.KeyS ? 1 : 0), y = (H_.KeyE ? 1 : 0) - (H_.KeyQ ? 1 : 0);
    if (g) {
      const w = g.pos.clone().setY(g.pos.y + 1.4);
      if (!this.piv || this.piv.distanceToSquared(w) > 60) this.piv = w.clone();
      this.piv.lerp(w, 1 - Math.exp(-dt * (this.run ? 14 : 30)));
      const d = Math.max(0.6, Math.min(this.dist, ray(this.piv, f.clone().negate(), this.dist + 0.35, 1).t - 0.3));
      this.pos.copy(this.piv).addScaledVector(r, Math.min(0.4, d * 0.1)).addScaledVector(f, -d);
      if (x || z || y) this.follow(null);
    } else {
      const s = this.fsp * (H_.ShiftLeft || H_.ShiftRight ? 3 : 1), v = f.clone().multiplyScalar(z).addScaledVector(r, x);
      v.y += y;
      if (v.lengthSq() > 0) v.normalize().multiplyScalar(s);
      this.v.lerp(v, 1 - Math.exp(-dt * 8));
      this.pos.addScaledVector(this.v, dt);
      this.pos.set(clamp(this.pos.x, -120, 120), clamp(this.pos.y, 0.2 + (W.M.pit || 0), 70), clamp(this.pos.z, -120, 120));
    }
    CAM.up.set(0, 1, 0);
    CAM.clearViewOffset();
    CAM.position.copy(this.pos);
    CAM.lookAt(t1.copy(this.pos).add(f));
    CAM.aspect = innerWidth / innerHeight;
    CAM.fov = CAM.aspect < 1 ? 78 : 62;
    CAM.updateProjectionMatrix();
    CAM.updateMatrixWorld();
    cs.at = (cs.at || V3()).copy(CAM.position);
    // your ears are where the camera is, and your own body is not here
    P.pos.copy(this.pos); P.op.copy(this.pos);
    for (const o of SIG.hers()) if (o.visible) (o.visible = false), this.hid.push(o);
    FXV.spd = FXV.mx = FXV.my = FXV.flip = FXV.shake = FXV.hurt = FXV.ab = FXV.stop = FXV.slowT = 0;
  },
  // ---------------------------------------------------------------- keys and mouse, all of them, while it is on
  key(e) {
    if (!this.on) return;
    e.stopImmediatePropagation();
    if (e.ctrlKey || e.metaKey) return;
    const k = e.code, d = e.type === "keydown";
    if (/^(F\d+)$/.test(k)) return;
    e.preventDefault();
    if (/^(Key[WASDQE]|Shift\w+)$/.test(k)) return void (this.held[k] = d);
    if (!d) return;
    if (k === "ArrowLeft") return this.seek(this.t - 5);
    if (k === "ArrowRight") return this.seek(this.t + 5);
    if (k === "Comma" || k === "Period") return (this.run = 0), this.seek(this.t + (k === "Comma" ? -0.05 : 0.05));
    if (e.repeat) return;
    ({ Space: () => this.toggle(), ArrowUp: () => this.speed(1), ArrowDown: () => this.speed(-1), Tab: () => this.next(e.shiftKey ? -1 : 1), KeyF: () => (this.fol === null ? this.next(1) : this.follow(null)), KeyK: () => this.kill(1), KeyJ: () => this.kill(-1), KeyH: () => ((this.ui ^= 1), this.bar()), Escape: () => (this.ui ? this.quit() : ((this.ui = 1), this.bar())) })[k]?.();
  },
};
{
  $("opts").insertAdjacentHTML("beforebegin", `<section id="films" class="scr bd"><div class="hd2"><button class="bk">Back</button><h2>Theater</h2></div><p id="flx"></p><div id="flm"></div></section>`);
  document.body.insertAdjacentHTML("beforeend", `<div id="thr"><div id="thv"></div><div id="thb"><div id="thl" role="slider" aria-label="Time"><i id="thp"></i><div id="thk"></div></div><div class="rw"><button id="thg"></button><button id="thj">Last kill</button><button id="thn">Next kill</button><button id="ths" aria-label="Speed"></button><button id="thw" aria-label="Who to follow"></button><button id="thf">Fly</button><button id="thh">Hide</button><button id="thq">Leave</button><span id="tht"></span></div><p>${TOUCH ? "Drag to look, pinch to move" : "WASD to fly, E and Q for up and down, Shift is faster. Mouse to look, wheel for distance. Space stops, up and down change the speed, left and right jump, Tab next player, K next kill, H hides this."}</p></div></div>`);
  document.head.insertAdjacentHTML("beforeend", `<style>
#films{font-size:clamp(14px,min(1.12vw,1.95vh),34px)}#flx{position:absolute;left:6.5vw;top:15vh;margin:0}#flm{position:absolute;left:6.5vw;right:6.5vw;top:22vh;bottom:4vh;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(16em,1fr));gap:1.2em;align-content:start;padding:4px}
.fl>button:first-child{display:block;width:100%;text-align:left;background:#000;border:0;padding:0 0 .4em;color:var(--bone);font:400 max(16px,1.1em)/1.25 T5,monospace}.fl i{display:block;aspect-ratio:16/9;background:#1c0206 center/cover;margin-bottom:.4em}.fl b{display:block;font:400 1.7em/1 Jq,serif}.fl span{display:block;color:var(--mut)}.fl>button:first-child:is(:hover,:focus){box-shadow:0 0 0 3px var(--rd)}.fl .sm{background:none;border-width:0 0 2px;font:400 16px/1 T5,monospace}
#thr{display:none;position:fixed;inset:0;z-index:30}#thr.on{display:block}#thv{position:absolute;inset:0;touch-action:none}#thb{position:absolute;left:0;right:0;bottom:0;padding:14px 2vw 12px;background:linear-gradient(#0000,#000c 45%);color:var(--bone);font:400 18px/1.2 T5,monospace}.no #thb{display:none}
#thl{position:relative;height:26px;cursor:pointer;touch-action:none}#thl::before{content:"";position:absolute;left:0;right:0;top:11px;height:4px;background:#5a040a}#thp{position:absolute;left:0;top:11px;height:4px;background:#ff1d25;pointer-events:none}#thk i{position:absolute;top:6px;width:2px;height:14px;background:#eed8d0;opacity:.7;pointer-events:none}
#thb .rw{display:flex;flex-wrap:wrap;gap:6px;align-items:center}#thb button{min-height:40px;padding:0 .7em;background:#000;border:0;box-shadow:inset 0 0 0 2px #5a040a;color:var(--bone);font:400 20px/1 var(--dt)}#thb button:hover{background:var(--rd,#d00a10);color:#000}#thw{min-width:9em}#ths{min-width:4em}#tht{margin-left:auto}#thb p{margin:8px 0 0;color:#c99a94;font-size:16px}
.thr :is(#hud,#touch,#tags,#sigc,#rpl,#trn){display:none!important}
@media(max-width:700px){#thb button{font-size:17px;padding:0 .5em}#thb p{display:none}}
</style>`);
  $("go6").insertAdjacentHTML("afterend", `<button id="go8">Theater</button>`);
  const T = THEATER, on = (i, f) => ($(i).onclick = (e) => { f(e); e.currentTarget && e.currentTarget.blur(); });
  on("go8", () => T.open());
  $("films").querySelector(".bk").onclick = () => toMenu();
  on("thg", () => T.toggle()); on("thj", () => T.kill(-1)); on("thn", () => T.kill(1)); on("thw", () => T.next(1)); on("thf", () => T.follow(null)); on("thq", () => T.quit());
  on("ths", () => { T.sp = T.SP[(T.SP.indexOf(T.sp) + 1) % T.SP.length]; T.bar(); });
  on("thh", () => { T.ui = 0; T.bar(); });
  for (const n of ["keydown", "keyup"]) window.addEventListener(n, (e) => T.key(e), true);
  addEventListener("blur", () => (T.held = {}));
  // the line: press or drag
  const L = $("thl"), at = (e) => { const b = L.getBoundingClientRect(); T.seek(clamp((e.clientX - b.left) / b.width, 0, 1) * T.m.len); };
  L.onpointerdown = (e) => { L.setPointerCapture(e.pointerId); L._d = 1; at(e); };
  L.onpointermove = (e) => L._d && at(e);
  L.onpointerup = L.onpointercancel = () => (L._d = 0);
  // looking: drag, or click once and the mouse is caught
  const V = $("thv"), Q = new Map(), sens = () => 0.0032;
  let mv = 0, pin = 0;
  V.onpointerdown = (e) => { V.setPointerCapture(e.pointerId); Q.set(e.pointerId, [e.clientX, e.clientY]); mv = 0; pin = 0; };
  V.onpointermove = (e) => {
    if (document.pointerLockElement) return;
    const q = Q.get(e.pointerId);
    if (!q) return;
    const x = e.clientX - q[0], y = e.clientY - q[1];
    mv += Math.abs(x) + Math.abs(y);
    Q.set(e.pointerId, [e.clientX, e.clientY]);
    if (Q.size > 1) {
      const [a, b] = [...Q.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pin) T.wheel((pin - d) * 0.03);
      pin = d;
    } else T.turn(x * sens() * 1.4, y * sens() * 1.4);
  };
  V.onpointerup = V.onpointercancel = (e) => {
    Q.delete(e.pointerId);
    pin = 0;
    if (mv > 6 || e.type !== "pointerup") return;
    if (TOUCH) { T.ui ^= 1; T.bar(); }
    else if (!document.pointerLockElement) try { const p = V.requestPointerLock(); p && p.catch && p.catch(() => {}); } catch {}
  };
  T.wheel = (k) => {
    if (T.fol !== null) T.dist = clamp(T.dist + k, 1.2, 16);
    else T.pos.add(V3(Math.sin(T.yaw) * Math.cos(T.pit), Math.sin(T.pit), Math.cos(T.yaw) * Math.cos(T.pit)).multiplyScalar(-k * 1.4));
  };
  addEventListener("mousemove", (e) => T.on && document.pointerLockElement === V && T.turn(e.movementX * sens() * 0.7, e.movementY * sens() * 0.7));
  $("thr").addEventListener("wheel", (e) => T.wheel(Math.sign(e.deltaY) * 0.7), { passive: true });
  // the moving parts of a map stand where they stood
  const clk0 = mclk;
  mclk = function () { return THEATER.on ? THEATER.clk : clk0(); };
}
