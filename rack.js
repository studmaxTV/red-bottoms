// rack.js: the girl maker's wardrobe. Every piece hangs in sight, sorted by kind, in a panel that never changes its size
"use strict";
const RACK = {
  // what is not named here is new and hangs in front
  kinds: {
    top: [["Bare and strapped", "harness bladebra cage ribcage wraps crop bustier"], ["Corsets and bodices", "corset laced vest puff keyhole navel cropslip"], ["Skin tight", "latex ringsuit lacesuit fishtop halter slip"], ["Cloth", "tank shoulder braces kimono habit"], ["Armor and restraint", "plate lamel strait rubber"], ["Not quite clothes", "bones grown flayed"]],
    outer: [["", "none"], ["Robes and kimonos", "furisode robe negligee silk pimp"], ["Long coats", "coat ripper trench tails gunfur fur inq plague marrow"], ["Jackets", "moto oxblood spiker bomber pinned bite"], ["Capes and collars", "sidecape cape count hornyoke"], ["Armor", "plates boards apron"]],
    bottom: [["Barely there", "garter showgirl fishnets shorts latexmini short"], ["Trousers", "laceleg stripes flares chaps stitch strap cargo teeth bones silkpants hakama"], ["Gowns and long skirts", "slit lacegown mermaid medals cancan pencil lace widow grave shroud habit husk"], ["Not quite clothes", "grown"]],
    shoes: [["Heels", "pumps strappy needle bone cage red"], ["Thigh high", "latexhigh lacehigh straps greave sixstrap slouch"], ["Boots", "laced spiked ankle cuffed fight butcher iron"]],
    gloves: [["", "none"], ["Gloves", "opera latexg lace netg black rubber box wrap"], ["Claws and metal", "clawarm talon gaunt bone razorarm chainarm wirearm"], ["Jewels", "cuffs bangles"]],
    hair: [["Long", "side part partlong hime peek locs drills veil"], ["Tied up", "tail whip twins braids buns bob"], ["Short and shaved", "hawk"]],
    extra: [["", "none"], ["Horns and crowns", "horns ram oni devilhorns crown warcrown bladecrown thorns halo fingers wire crest pins"], ["Helmets", "knighthelm hornhelm skullhelm trenchhelm"], ["Hats and hoods", "nunveil nunveilb deephood cowl widebrim peaked tophat fedora cowboy beret ushanka cocktail plumes"], ["Ears and odd things", "catears bunny halfmask royal"]],
    extra2: [["", "none"], ["Neck", "choker spikechoker razorcollar iron pearls pearlspike cuban beads cross razors bladechains fan"], ["Back and shoulders", "spikes spine tanks hands chain"], ["All over", "chainrig barbwrap razorarms"]],
  },
  sorted(s, L) {
    const K = this.kinds[s.k];
    if (!K) return [["", L]];
    const at = K.map(([n, k]) => [n, k.split(" ").map((q) => L.find((i) => s.opts[i].k === q)).filter((i) => i !== undefined)]),
      had = new Set(at.flatMap((q) => q[1])),
      old = L.filter((i) => cpGone(s.k, s.opts[i])),
      nw = L.filter((i) => !had.has(i) && !old.includes(i)).reverse();
    if (old.length) at.unshift(["On her now", old]);
    if (nw.length) at.splice(at[0][0] ? 0 : 1, 0, ["New", nw]);
    return at.filter((q) => q[1].length);
  },
  cols: () => Math.max(1, getComputedStyle($("mgd")).gridTemplateColumns.split(" ").length),
  // the pieces of this slot. Built when the slot changes, after that only the marks move
  show(s) {
    const g = $("mgd");
    if (s.k === "power") return void (g.replaceChildren(), (this.k = ""));
    const L = MINE.live(s), key = s.k + L.join();
    if (this.k !== key) {
      this.k = key;
      const flat = s.t !== "part", o = [];
      g.className = s.t;
      for (const [n, I] of flat ? [["", L]] : this.sorted(s, L)) {
        if (n) o.push(el("h4", "", n));
        for (const i of I) {
          const q = s.opts[i], b = el("button"), c = q.c;
          b._i = i;
          if (c) b.append(Object.assign(el("i", "sw"), { style: "--c:" + c }));
          else if (!flat && q.k !== "none") {
            const m = el("img");
            m.alt = "";
            m.loading = "lazy";
            m.onerror = () => (m.style.visibility = "hidden");
            m.src = fv(`itm/${s.k}_${q.k}.webp`);
            b.append(m);
          }
          b.append(el("b", "", q.n));
          b.onclick = () => MINE.set(s, i);
          o.push(b);
        }
      }
      g.replaceChildren(...o);
      g.scrollTop = 0;
      this.v = -1;
    }
    const v = MINE.val(s);
    if (this.v === v) return;
    const fc = this.v < 0 || g.contains(document.activeElement);
    this.v = v;
    for (const b of g.querySelectorAll("button")) {
      const on = b._i === v;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
      if (!on) continue;
      const a = b.offsetTop - g.offsetTop, h = g.clientHeight;
      if (a < g.scrollTop + 30 || a + b.offsetHeight > g.scrollTop + h) g.scrollTop = a - h / 2 + b.offsetHeight / 2;
      if (fc && !TOUCH && UI.cur === "mine") b.focus({ preventScroll: true });
    }
  },
};
{
  const g = el("div");
  g.id = "mgd";
  $("mrw").before(g);
  $("mnv").focus = (o) => { const b = $("mgd").querySelector(".on") || $("mpw").querySelector("button"); b && b.focus(o); };
  const live0 = MINE.live, mark0 = MINE.mark, nav0 = MINE.nav, col0 = MINE.colours;
  // left and right walk through them the way they hang
  MINE.live = function (s) {
    const L = live0.call(this, s);
    return s.t === "part" && RACK.kinds[s.k] ? RACK.sorted(s, L).flatMap((q) => q[1]) : L;
  };
  MINE.mark = function () {
    mark0.call(this);
    RACK.show(this.slot());
  };
  MINE.colours = function (T) { col0.call(this, this.slot().t === "color" ? [] : T); };
  // up and down go to the row above or below; past the end comes the next kind of piece
  MINE.nav = function (e) {
    const v = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 }[e.code], s = this.slot();
    if (!v || s.k === "power" || this.nm) return nav0.call(this, e);
    if (!this.held(e.repeat)) return true;
    const B = [...$("mgd").querySelectorAll("button")], c = B.find((b) => b._i === this.val(s));
    if (!c) return this.move(v), true;
    // the nearest one in the next row that way
    let best = null, d = 1e9;
    for (const b of B) {
      const y = (b.offsetTop - c.offsetTop) * v;
      if (y < 4) continue;
      const q = y * 10 + Math.abs(b.offsetLeft - c.offsetLeft);
      if (q < d) (d = q), (best = b);
    }
    best ? this.set(s, best._i) : e.repeat || this.move(v);
    return true;
  };
}

// The Bloody Habit apron is listed under Accessories > Extra, not as its own tab.
{
  const show0 = RACK.show;
  RACK.show = function (s) {
    show0.call(this, s);
    const g = $("mgd");
    if (s.k !== "extra") {
      g.querySelectorAll("[data-apron]").forEach((b) => b.remove());
      return;
    }
    const ap = CP.slots.find((q) => q.k === "apron");
    if (!ap) return;
    if (!g.querySelector("[data-apron]")) {
      g.append(el("h4", "", "Apron"));
      g.lastChild.setAttribute("data-apron", "h");
      ap.opts.forEach((q, i) => {
        const b = el("button");
        b._i = -1;
        b.dataset.apron = String(i);
        if (q.k !== "none") {
          const m = el("img");
          m.alt = "";
          m.loading = "lazy";
          m.onerror = () => (m.style.visibility = "hidden");
          m.src = fv("itm/top_habit.webp");
          b.append(m);
        }
        b.append(el("b", "", q.k === "none" ? "No apron" : q.n));
        b.onclick = () => {
          if ((MINE.spec.apron | 0) === i) return;
          MINE.snap("apron");
          MINE.spec.apron = i;
          MINE.mark();
          MINE.apply();
          AU.play("tick", 0.3, 1.2);
        };
        g.append(b);
      });
    }
    const v = MINE.spec.apron | 0;
    for (const b of g.querySelectorAll("button[data-apron]")) {
      const on = +b.dataset.apron === v;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    }
  };
  const col0 = MINE.colours;
  MINE.colours = function (T) {
    if (this.slot().k === "extra" && (this.spec.apron | 0)) {
      const more = [1, 2].map((i) => CP.slots.find((q) => q.k === "apron_" + i)).filter(Boolean);
      T = [...T, ...more];
    }
    col0.call(this, T);
  };
}
