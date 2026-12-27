// ward_b.js: Knox, Spine, Grin, Ash and Dirge
"use strict";
wardAdd("hair", "partlong:Long, over the collar");
wardAdd("gloves", "punch:Punching gloves");
wardAdd("outer", "redrobe:Red robe|blackrobe:Black pimp robe|blaze:Fire kimono|webkimono:Web kimono|rosecollar:Black rose collar|hidecape:Hung hide|fringe:Fringed stage jacket");
wardAdd("top", "champbra:Prizefighter harness|thorncorset:Thorn corset|sinew:Sinew corset|boneshirt:Bone button corset shirt|spikeplate:Spiked breastplate|cagebust:Caged bustier");
wardAdd("bottom", "champ:Title belt and split shorts|rosepetals:Black rose skirt|hideskirt:Skirt of hides|wolfbelt:Wolf pelt and hip straps|train:Stage train and studded belts|ringpants:Satin ring trousers");
wardAdd("shoes", "shinguard:Ring boots and shin guards");
// the pieces lie in cp4 under slot@key and their pictures count from 0, so it does not matter who added what before.
// Once the files are in, both get the number they really have. A piece is found by its key in the list of its slot
(cpFiles.more = cpFiles.more || []).push("cp4");
{
  const name = "cp4", was = Object.getOwnPropertyDescriptor(cpFiles, "d"), real = (id) => { const [k, o] = id.split("@"); return o ? cpId(k, CP.slots.find((q) => q.k === k).opts.findIndex((q) => q.k === o)) : id; };
  let D = null;
  const fit = (d) => {
    const { g, sh } = d, at = sh[sh.length - 3 - cpFiles.more.indexOf(name)][0]; // the newest sheet comes first, the last two are the shipped ones
    for (const id of Object.keys(g.parts)) {
      const p = g.parts[id], n = p.w4 && real(id);
      if (p.hd) for (const u of Object.keys(p.hd)) if (u.includes("@") && real(u) !== u && !/-1$/.test(real(u))) (p.hd[real(u)] = p.hd[u]), delete p.hd[u];
      if (!n) continue;
      if (p.ti) p.ti = p.ti.map((i) => i + at);
      if (p.ov) p.ov = [p.ov[0] + at, ...p.ov.slice(1)];
      delete g.parts[id];
      g.parts[n] = p;
    }
  };
  // cpFiles.d is set once, when everything is loaded and before anybody sews with it
  Object.defineProperty(cpFiles, "d", { configurable: true, enumerable: true, get: () => D, set: (d) => { if (was && was.set) was.set.call(cpFiles, d); fit(d); D = d; } });
}
// ---------------------------------------------------------------- the outfits
// Nox: red punching gloves with everything she owns
{
  const nox = { head: "brute", hair: "tail", skin: "fair", gloves: "punch", shoes: "fight", extra: "horns" };
  wardFit("knox", 0, "Demon prizefighter", { ...nox, top: "champbra", outer: "none", bottom: "champ", shoes: "shinguard", extra2: "none", c1: "openvein", c2: "soot", blood: 2 });
  wardFit("knox", 1, "Blood robe", { ...nox, top: "crop", outer: "redrobe", bottom: "ringpants", extra2: "cuban", c1: "openvein", c2: "driedblood", blood: 1, bottom_1: "soot", top_1: "soot" });
  wardFit("knox", 2, "Pit armor", { ...nox, top: "plate", outer: "plates", bottom: "laceleg", shoes: "iron", extra2: "spikechoker", c1: "soot", c2: "openvein", blood: 1, outer_1: "coal", shoes_1: "coal" });
  wardFit("knox", 3, "Fight money", { ...nox, skin: "brown", top: "champbra", outer: "bomber", bottom: "flares", extra: "none", extra2: "cuban", c1: "soot", c2: "soot", blood: 1, outer_1: "openvein", bottom_2: "gold" });
  wardFit("knox", 4, "Fire kimono", { ...nox, top: "wraps", outer: "blaze", bottom: "fishnets", extra2: "none", c1: "soot", c2: "openvein", blood: 1, top_1: "bone" });
}
wardFit("spine", 0, "Thorn suit", { head: "paper", hair: "part", skin: "porcelain", top: "thorncorset", outer: "rosecollar", bottom: "rosepetals", gloves: "none", shoes: "needle", extra: "thorns", extra2: "none", c1: "soot", c2: "openvein", blood: 0 });
wardFit("spine", 1, "Flayed", { head: "paper", hair: "part", skin: "porcelain", top: "sinew", outer: "hidecape", bottom: "hideskirt", gloves: "latexg", shoes: "sixstrap", extra: "crest", extra2: "none", c1: "soot", c2: "openvein", blood: 1 });
wardFit("fang", 0, "Bone collar", { head: "grin", hair: "part", skin: "porcelain", top: "boneshirt", outer: "spiker", bottom: "stripes", gloves: "black", shoes: "needle", extra2: "fan", c1: "soot", c2: "driedblood", blood: 1 });
wardFit("fang", 3, "Red fur", { head: "grin", hair: "partlong", hairc: "auburn", skin: "fair", top: "ribcage", outer: "gunfur", bottom: "stripes", gloves: "black", shoes: "cuffed", extra2: "choker", c1: "driedblood", c2: "soot", blood: 1 });
wardFit("ash", 3, "Both eyes", { head: "blank", hair: "side", hairc: "bonewhite", skin: "warm", top: "spikeplate", outer: "trench", bottom: "hakama", gloves: "talon", shoes: "sixstrap", extra2: "none", c1: "soot", c2: "openvein", blood: 0, outer_1: "driedblood" });
wardFit("ash", 4, "White wolf", { head: "blank", hair: "side", hairc: "bonewhite", skin: "warm", top: "bladebra", outer: "spiker", bottom: "wolfbelt", gloves: "none", shoes: "cuffed", extra2: "spikechoker", mask: "blademask", c1: "soot", c2: "silver", blood: 0 });
{
  const dirge = { head: "priest", hair: "twins", hairc: "blood", skin: "fair" };
  wardFit("encore", 0, "Last tour", { ...dirge, top: "cagebust", outer: "fringe", bottom: "train", gloves: "none", shoes: "latexhigh", extra: "none", extra2: "none", c1: "soot", c2: "openvein", blood: 0 });
  wardFit("encore", 3, "Pimp robe", { ...dirge, top: "bladebra", outer: "blackrobe", bottom: "showgirl", gloves: "none", shoes: "latexhigh", extra2: "cuban", mask: "ovals", mask_1: "soot", mask_2: "pitchblack", c1: "soot", c2: "openvein", blood: 0 });
  wardFit("encore", 4, "Web kimono", { ...dirge, top: "bustier", outer: "webkimono", bottom: "garter", gloves: "none", shoes: "strappy", extra2: "choker", c1: "soot", c2: "openvein", blood: 0, outer_1: "bone" });
}
