// sfx.js: which sound belongs to which weapon. If a new sound isn't on the sheet, the old one plays
"use strict";
const snd = (n, old) => (AU.m && AU.m[n] ? n : old);
const SFX_G = { dpblick: "pblick" },
  SFX_R = {
    revolver: "revolver", handcannon: "revolver", flare: "break", shotgun: "break", coachgun: "break", bellgun: "break",
    rifle: "rifle", dmr: "rifle", nailer: "rifle", sweeper: "drum", drumblick: "drum", lmg: "belt", gatling: "belt",
    sniper: "bolt", cannon: "pistol", lever: "lever", stake: "bow", bonebow: "bow", harpoon: "bow", jackgun: "crank", organ: "rocket", eyegun: "flesh",
  },
  SFX_H = {
    sickle: "slice", katana: "slice", armblade: "slice", gscythe: "slice", cross: "heavy", cleaver: "chop", kunai: "stab", rapier: "stab", micstand: "heavy", stakes: "stab",
    chainsaw: "saw", bonesaw: "saw", flail: "spike", nailbat: "spike", tomb: "stone", mhook: "hook", fists: "fist",
  };
// gun k firing, gun k reloading, blade k swinging, blade k landing
const gunSnd = (k) => snd("g_" + (SFX_G[k] || k), GUNS[k].fx),
  relSnd = (k) => snd("r_" + (SFX_R[k] || "pistol"), "reload"),
  bladeSnd = (k, old) => snd("b_" + (k === "micstand" ? "gscythe" : k), old),
  cutSnd = (k, old) => snd("h_" + SFX_H[k], old),
  burstSnd = () => snd(Math.random() < 0.5 ? "burst1" : "burst2", "gore");
function playRel(k, t, at) {
  const n = relSnd(k);
  AU.play(n, 0.6, n === "reload" ? 0.72 / t : clamp(AU.m[n][1] / t, 0.75, 1.5), at);
}
// ---------------------------------------------------------------- every shot and every swing a little different
// Each weapon has a few takes, every take is a stack of sounds: [name, loudness, speed, how much later]. N: its new sound, O: its old one
const _N = [["N", 1, 1]], _O = [["O", 1, 1]], _NO = [["N", 0.75, 1], ["O", 0.5, 1]];
const GMIX = {
  "": [_N, _O, _NO, [["O", 0.8, 1.05], ["N", 0.4, 0.96]]],
  sniper: [_O, [["O", 1, 0.95]]],
  cannon: [[["O", 0.95, 1], ["boom", 0.28, 1.25]], [["O", 1, 0.93]]],
  pblick: [[["pblick", 0.9, 1]], [["pblick", 0.9, 1.07]], [["blick", 0.75, 1.08]]],
  dpblick: [[["pblick", 0.85, 0.97]], [["blick", 0.8, 1.05]], [["pblick", 0.7, 1.05], ["blick", 0.35, 0.95]]],
  rifle: [[["N", 0.8, 0.95], ["O", 0.6, 0.86]], [["O", 0.9, 0.9], ["revolver", 0.28, 0.9]], [["N", 0.9, 1], ["revolver", 0.25, 0.8]]],
  dmr: [[["O", 0.9, 0.92], ["cannon", 0.22, 1.35]], [["N", 0.45, 0.95], ["O", 0.75, 0.95]]],
  smg: [_N], lmg: [_N], sweeper: [_N], coachgun: [_N],
  shotgun: [_NO, [["O", 0.9, 0.95], ["N", 0.45, 1]]],
  flare: [[["hf1", 0.95, 1]], [["hf2", 0.95, 1]]],
  organ: [[["mass", 1, 1]], [["mass", 1, 0.96]]],
  bellgun: [[["ring1", 1, 1]], [["ring1", 1, 0.94]]],
  jackgun: [[["N", 0.8, 0.9], ["boom", 0.42, 0.95]], [["O", 0.7, 0.8], ["cannon", 0.55, 0.85]]],
  handcannon: [[["O", 0.9, 0.95]], [["O", 0.8, 1], ["N", 0.3, 0.9]]],
  drumblick: [[["drum1", 1.15, 1]], [["drum2", 1.15, 1]]],
  lever: [[["N", 0.62, 1]], [["N", 0.4, 1], ["O", 0.42, 0.95]]],
  bonebow: [[["stake", 0.42, 1.35], ["whoosh", 0.42, 1.5, 0.02]], [["stake", 0.42, 1.24], ["whoosh", 0.38, 1.7, 0.02]]],
  nailer: [[["N", 0.62, 1]], [["N", 0.6, 1.06]]],
  eyegun: [[["O", 0.7, 0.9], ["N", 0.35, 1]], [["O", 0.7, 0.8]]],
};
const BMIX = {
  "": [_N, [["N", 0.8, 0.95], ["O", 0.35, 1]]],
  mhook: [[["O", 1, 0.95]], [["slash1", 0.95, 1.08]]], // her newer sound plays when they go back on her hips (play.js)
  cross: [[["slash3", 0.95, 0.52], ["N", 0.5, 0.8], ["boom", 0.16, 0.6, 0.12]], [["slash3", 0.9, 0.46], ["whoosh", 0.6, 0.55]]],
  micstand: [[["slash3", 0.95, 0.55], ["whoosh", 0.55, 0.6], ["clang", 0.1, 0.6, 0.08]], [["slash3", 0.9, 0.5], ["N", 0.45, 0.75]]],
  gscythe: [[["N", 0.8, 0.85], ["slash3", 0.6, 0.6]], [["slash3", 0.8, 0.56], ["slice", 0.25, 0.8]]],
  flail: [[["whoosh", 0.95, 0.5], ["slash3", 0.6, 0.5], ["N", 0.3, 1]], [["whoosh", 0.9, 0.44, 0.03], ["chain", 0.22, 0.9]]],
  // quiet, then all of it: the air starts to move before the stone does
  tomb: [[["whoosh", 0.4, 0.34], ["whoosh", 0.85, 0.52, 0.1], ["slash3", 0.9, 0.4, 0.17], ["N", 0.45, 0.85, 0.19]], [["whoosh", 0.45, 0.32], ["whoosh", 0.85, 0.46, 0.11], ["slash3", 0.95, 0.44, 0.18]]],
  bonesaw: [[["slash2", 0.8, 0.85], ["clang", 0.16, 1.5], ["saw", 0.14, 1.5]], [["N", 0.4, 0.9], ["slice", 0.45, 1.1], ["clang", 0.12, 1.7]]],
  nailbat: [[["whoosh", 0.45, 0.62], ["slash2", 0.85, 0.62, 0.05]], [["whoosh", 0.5, 0.56], ["slash3", 0.75, 0.7, 0.05]]],
  cleaver: [[["slash1", 0.75, 0.9], ["slice", 0.28, 1.15]], [["slash2", 0.75, 0.95], ["N", 0.25, 1]]],
  chainsaw: [[["saw", 0.55, 0.85], ["N", 0.45, 1], ["slash3", 0.4, 0.6]], [["saw", 0.55, 1.05], ["slash3", 0.5, 0.55, 0.05]]],
};
const _mxl = {};
function mixPlay(T, n, o, v, at, sp = 1) {
  // never the same take twice in a row
  let i = Math.floor(Math.random() * T.length);
  if (T.length > 1 && _mxl[n] === i) i = (i + 1) % T.length;
  _mxl[n] = i;
  for (const [k, g, r, d] of T[i]) {
    const q = k === "N" ? n : k === "O" ? o : k, go = () => AU.play(q, v * g, r * sp, at);
    d ? setTimeout(go, d * 1000) : go();
  }
}
const gunFire = (k, v, at) => mixPlay(GMIX[k] || GMIX[""], gunSnd(k), GUNS[k].fx, v, at);
// big: the hard hit of a set of moves
const bladeSwing = (k, old, v, at, sp = 1) => mixPlay(BMIX[k] || BMIX[""], bladeSnd(k, old), old, v, at, sp);
