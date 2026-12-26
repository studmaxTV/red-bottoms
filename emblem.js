// the power emblems (emblem.css has the look). A power is known by the name of its move, so a girl who borrows one shows the right picture
const EMB = {
  ks: ["ribs", "vesper", "mask", "riot", "knox", "spine", "fang", "encore", "ash"],
  key(g) {
    const o = GP().find((q) => q.sig === g.sig),
      k = (o && this.ks.includes(o.k) && o.k) || g.pw || g.k;
    return this.ks.includes(k) ? k : "ribs";
  },
  url: (f) => `url("${new URL(fv(`emb/${f}.webp`), document.baseURI).href}")`,
  // go: turning (loads its strip). Without it only the shared sheet of first pictures is used
  el(k, go) {
    const e = el("i", "emb"),
      f = (c) => e.appendChild(el("i", c));
    e.setAttribute("aria-hidden", "true");
    f("emf");
    e.style.setProperty("--er", (f("emr").style.backgroundImage = f("eml").style.backgroundImage = this.url("ring")));
    f("emo").append(el("i"));
    this.put(e, k, go);
    return e;
  },
  put(e, k, go) {
    const o = e.querySelector(".emo").firstChild;
    if (e._k === k + !!go) return;
    e._k = k + !!go;
    const n = this.ks.indexOf(k);
    const still = () => {
      o.className = "st";
      o.style.backgroundImage = this.url("all");
      o.style.transform = `translateX(${(-100 / 9) * n}%)`;
    };
    still();
    e.classList.remove("go");
    if (!go) return;
    // the still picture stays until the strip is there
    const im = new Image(),
      t = e._k;
    im.onload = () => {
      if (e._k !== t) return;
      o.className = o.style.transform = "";
      o.style.backgroundImage = this.url(k);
      e.classList.add("go");
    };
    im.src = fv(`emb/${k}.webp`);
  },
  // the badge in a fight, and the button on a phone
  hud(g) {
    const k = this.key(g);
    for (const b of [$("sg"), $("tsg")]) {
      const e = b.querySelector(".emb");
      e ? this.put(e, k, 1) : b.replaceChildren(this.el(k, 1));
    }
  },
  fill(p) {
    for (const b of [$("sg"), $("tsg")]) b.style.setProperty("--p", p * 360 + "deg");
  },
  use() {
    for (const b of [$("sg"), $("tsg")]) {
      const e = b.querySelector(".emb");
      if (!e) continue;
      e.classList.remove("use");
      void e.offsetWidth;
      e.classList.add("use");
      clearTimeout(e._t);
      e._t = setTimeout(() => e.classList.remove("use"), 520);
    }
  },
};
