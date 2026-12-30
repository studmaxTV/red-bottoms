// hud.js: HUD refresh. Centered announcements, hold-Tab scoreboard, death taunt. No gameplay changes.
"use strict";
(() => {
  // ---- centered big announcements: banners (incl. "You win"), titles, the waiting message.
  // A countdown added later gets the same look by adding the class "announce-mid".
  for (const id of ["bn", "mt", "wtg"]) { const e = document.getElementById(id); if (e) e.classList.add("announce-mid"); }

  // ---- hold Tab: scoreboard
  const sb = document.createElement("div");
  sb.id = "sb";
  sb.setAttribute("role", "status");
  document.body.append(sb);
  const tabTaken = () => (typeof BIND !== "undefined" && Object.values(BIND).includes("Tab"));
  const kd = (k, d) => (d > 0 ? (k / d).toFixed(2) : k.toFixed(2));
  const isBot = (id, nm) => /^bot/i.test(String(id || "")) || /\sbot$/i.test(String(nm || ""));
  function rows() {
    const L = [];
    const brawl = RD.mode === "brawl", coop = typeof COOP === "function" && COOP();
    if (RD.mode === "duel" && RD.foe) {
      // an AI duel is counted in rounds, and the opponent is not in the online player list
      const me = RD.me | 0, them = RD.them | 0;
      L.push({ n: (typeof NET !== "undefined" && NET.nm) || ME.n, k: me, d: them, s: me, me: 1, bot: 0 });
      L.push({ n: RD.foe.n, k: them, d: me, s: them, me: 0, bot: 1 });
      L.sort((a, b) => b.k - a.k || a.d - b.d);
    } else if ((brawl || coop) && typeof NET !== "undefined") {
      L.push({ n: NET.nm || ME.n, k: NET.k | 0, d: NET.d | 0, s: NET.k | 0, me: 1, bot: 0 });
      for (const [id, g] of NET.G) {
        if (coop && !g.co) continue;
        L.push({ n: g.nm || "Someone", k: g.k | 0, d: g.d | 0, s: g.k | 0, me: 0, bot: g.bot || isBot(id, g.nm) ? 1 : 0 });
      }
      // bots the host runs live in BOTS.L until they show up in the player list
      if (typeof BOTS !== "undefined" && BOTS.L) for (const b of BOTS.L) if (!L.some((q) => q.n === b.nm)) L.push({ n: b.nm || "Bot", k: b.k | 0, d: b.d | 0, s: b.k | 0, me: 0, bot: 1 });
      L.sort((a, b) => b.k - a.k || a.d - b.d);
    } else {
      L.push({ n: (typeof NET !== "undefined" && NET.nm) || ME.n, k: stats.kills | 0, d: stats.deaths | 0, s: stats.score | 0, me: 1, bot: 0 });
    }
    return L;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function drawBoard() {
    const L = rows();
    const mode = RD.mode === "brawl" ? "Match" : typeof COOP === "function" && COOP() ? "Co-op" : RD.mode === "train" ? "Training" : RD.mode === "duel" ? "Duel, rounds" : "Score";
    sb.innerHTML = "<h3>Scoreboard<small>" + esc(mode) + "</small></h3><table><tr><th>#</th><th>Name</th><th>Type</th><th>Kills</th><th>Deaths</th><th>K/D</th><th>Score</th></tr>" +
      L.map((q, i) => '<tr class="' + (q.me ? "me" : "") + '"><td>' + (i + 1) + '</td><td class="nm">' + esc(q.n) + (q.me ? " (you)" : "") + '</td><td class="bot">' + (q.bot ? "bot" : "") + "</td><td>" + q.k + "</td><td>" + q.d + "</td><td>" + kd(q.k, q.d) + "</td><td>" + q.s + "</td></tr>").join("") +
      "</table>";
  }
  let sbOn = false;
  function showBoard(on) {
    sbOn = on;
    sb.classList.toggle("on", on);
    if (on) drawBoard();
  }
  addEventListener("keydown", (e) => {
    if (e.code !== "Tab" || e.ctrlKey || e.altKey || e.metaKey) return;
    if (typeof REB !== "undefined" && REB) return;
    if (tabTaken()) return;
    if (state !== "play" || !$("hud").classList.contains("on")) return;
    e.preventDefault();
    if (!sbOn) showBoard(true);
  }, true);
  addEventListener("keyup", (e) => {
    if (e.code !== "Tab") return;
    if (sbOn) { e.preventDefault(); showBoard(false); }
  }, true);
  addEventListener("blur", () => sbOn && showBoard(false));
  setInterval(() => {
    if (!sbOn) return;
    if (state !== "play" || !$("hud").classList.contains("on")) return showBoard(false);
    drawBoard();
  }, 250);

  // ---- kill messages. Display only
  const ta = document.createElement("div");
  ta.id = "taunt";
  ta.innerHTML = "<b></b><span></span>";
  const sl = document.createElement("div");
  sl.id = "slain";
  document.body.append(ta, sl);
  const LINES = ["Too slow.", "Did that hurt?", "Sit down.", "Maybe next time.", "That one was easy.", "Try again, champ."];
  const MID = 2600, LOW = 3200; // ms in the middle, then ms at the bottom
  let ti = Math.floor(Math.random() * LINES.length), t1 = 0, t2 = 0, t3 = 0;
  const nice = (nm) => String(nm).replace(/\s+bot$/i, "bot");
  window.hudTaunt = (nm) => {
    if (!nm) return;
    // the old small "X got you" banner would repeat the taunt in the middle, so hide it
    const bn = document.getElementById("bn"); if (bn && / got you$/.test(bn.textContent.trim())) bn.className = bn.className.replace(/\bon\b/, "").trim();
    clearTimeout(t1); clearTimeout(t2);
    ta.querySelector("b").textContent = nice(nm) + " got you";
    ta.querySelector("span").textContent = LINES[ti++ % LINES.length];
    ta.className = "on";
    t1 = setTimeout(() => { ta.querySelector("b").textContent = "Killed by " + nice(nm); ta.className = "on low"; }, MID);
    t2 = setTimeout(() => (ta.className = "low"), MID + LOW);
  };
  window.hudKilled = (nm) => {
    if (!nm) return;
    clearTimeout(t3);
    sl.innerHTML = "You killed <i>" + esc(nice(nm)) + "</i>";
    sl.className = "on";
    t3 = setTimeout(() => (sl.className = ""), 3000);
  };
  if (typeof RD !== "undefined" && RD.score) {
    const old = RD.score;
    RD.score = function (src) {
      const r = old.apply(this, arguments);
      if (src && src.nm) hudTaunt(src.nm);
      return r;
    };
  }
  // online and bot kills arrive as a "You got X" banner: send it to the bottom instead of the middle
  if (typeof HD !== "undefined" && HD.banner) {
    const old = HD.banner;
    HD.banner = function (t) {
      if (typeof t === "string" && t.startsWith("You got ")) return hudKilled(t.slice(8));
      return old.apply(this, arguments);
    };
  }
  // an AI duel reports neither, so watch the rounds
  let wm = 0, wt = 0;
  setInterval(() => {
    if (typeof RD === "undefined") return;
    if (state === "menu") { ta.className = ""; sl.className = ""; }
    const me = RD.me | 0, them = RD.them | 0;
    if (RD.mode === "duel" && RD.foe) {
      if (me > wm) hudKilled(RD.foe.n);
    }
    wm = me; wt = them;
  }, 60);
  // back on your feet, or a new round: whatever was still up goes away
  if (typeof resetP === "function") {
    const reset0 = resetP;
    resetP = function () {
      const r = reset0.apply(this, arguments);
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3);
      ta.className = sl.className = "";
      return r;
    };
  }
  // count your own deaths in every mode (display only)
  let wasAlive = true;
  setInterval(() => {
    if (typeof P === "undefined") return;
    if (wasAlive && !P.alive && state === "play") stats.deaths = (stats.deaths | 0) + 1;
    // in an ai duel the message comes when you go down, not when the next round is already on
    if (wasAlive && !P.alive && state === "play" && RD.mode === "duel" && RD.foe) hudTaunt(RD.foe.n);
    wasAlive = !!P.alive;
  }, 60);
})();
