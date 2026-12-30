// rooms.js: the two room kinds that are more than everybody for themselves. A code that starts with G is a gun game, one that starts with T is 2v2.
// Nobody is in charge of a room, so everything here comes out the same on every screen without asking
"use strict";
const GUNG = () => RD.mode === "brawl" && NET.code[0] === "G",
  TEAM = () => RD.mode === "brawl" && NET.code[0] === "T",
  modeName = () => ({ D: "1v1", T: "2v2", G: "Gun game", H: "The Games" })[NET.code[0]] || "FFA";
// ---------------------------------------------------------------- gun game: every kill hands you the next gun. The same row for everybody, a new one every match
const RUNGS = [
  ["smg", "drumblick"], ["shotgun", "coachgun"], ["rifle", "nailer"], ["blick", "pblick", "pbblick"], ["sweeper", "gatling"],
  ["lmg", "organ"], ["revolver", "dpblick"], ["dmr", "lever"], ["jackgun", "flare", "cannon"], ["handcannon", "sniper", "bonebow"],
];
function ladder() {
  const k = NET.code + NET.gn;
  if (NET.lad && NET.lad.k === k) return NET.lad;
  let h = 7;
  for (const c of k) h = (h * 31 + c.charCodeAt(0)) % 99991;
  const R = lcg(h + 1);
  R();
  return (NET.lad = Object.assign(RUNGS.map((l) => l[Math.floor(R() * l.length)]), { k }));
}
// in her hands: the gun she is on. The small picture next to it is the one that comes after
function gunRung() {
  if (!GUNG() || !P.alive || state === "load") return;
  const L = ladder(), i = clamp(NET.k, 0, L.length - 1), a = L[i], b = L[Math.min(i + 1, L.length - 1)];
  if (P.guns[0] === a && P.guns[1] === b && P.gi === 0) return;
  P.guns = [a, b];
  setGun(0);
  P.am = P.guns.map((g) => GUNS[g].mag);
  if (NET.k > 0) {
    HD.power(i === L.length - 1 ? "Last gun: " + GUNS[a].n : GUNS[a].n);
    AU.play("sheath", 0.6, 1.2);
  }
}
// ---------------------------------------------------------------- 2v2: whoever comes in goes to the smaller side
const foeOf = (g) => !TEAM() || !NET.tm || !g.tm || g.tm !== NET.tm;
// a friend is not in the list of things that can be hit
function sideOf(g) {
  const i = EN.indexOf(g), f = foeOf(g);
  if (f && i < 0) EN.push(g);
  else if (!f && i >= 0) EN.splice(i, 1);
  g.tag.classList.toggle("mt", !f);
}
function teamTick() {
  if (!TEAM()) return void (NET.tm = 0);
  const now = Date.now(), G_ = [...NET.G.values()], n = (t) => G_.filter((g) => g.tm === t).length;
  if (!NET.tm) {
    // listen first, then choose
    if (now - NET.t0 < 1500) return;
    NET.tm = n(1) <= n(2) ? 1 : 2;
    NET.tmAt = now;
  } else {
    // two came in at the same moment and chose the same side: the one with the higher name goes over
    if (now - NET.tmAt < 1500 || n(NET.tm) + 1 - n(3 - NET.tm) < 2 || G_.some((g) => !g.tm || (g.tm === NET.tm && g.id > NET.id()))) return;
    NET.tm = 3 - NET.tm;
    NET.tmAt = now;
    NET.k = 0;
  }
  G_.forEach(sideOf);
  if (P.alive && !DU) respawn();
}
const teamSum = (t) => (NET.tm === t ? NET.k : 0) + [...NET.G.values()].reduce((s, g) => s + (g.tm === t && g.gn === NET.gn ? g.k : 0), 0);
// the board on the left: both sides added up, everybody under their own
function roomBoard() {
  const by = (a, b) => b.k - a.k, G_ = [...NET.G.values()].map((g) => ({ n: g.nm || "Someone", k: g.k, tm: g.tm })), me = { n: NET.nm || ME.n, k: NET.k, me: 1, tm: NET.tm };
  if (!TEAM() || !NET.tm) return [me, ...G_].sort(by);
  const L = [me, ...G_], o = 3 - NET.tm;
  return [{ n: "Your side", k: teamSum(NET.tm), hd: 1, me: 1 }, ...L.filter((q) => q.tm === NET.tm).sort(by), { n: "Their side", k: teamSum(o), hd: 1 }, ...L.filter((q) => q.tm !== NET.tm).sort(by)];
}
// who has won, if anybody
function roomWon() {
  if (TEAM()) {
    if (!NET.tm) return null;
    return teamSum(NET.tm) >= WINS() ? { nm: "Your side", me: 1, t: "Your side wins" } : teamSum(3 - NET.tm) >= WINS() ? { t: "Their side wins" } : null;
  }
  let w = NET.k >= WINS() ? { me: 1, t: "You win" } : null;
  for (const g of NET.G.values()) if (g.gn === NET.gn && g.k >= WINS()) w = { t: g.nm + " wins" };
  return w;
}
