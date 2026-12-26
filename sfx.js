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
