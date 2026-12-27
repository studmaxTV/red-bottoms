// ward_c.js: party clothes. The cheer squad, latex, the gremlin, the big fur hood and the street
"use strict";
wardAdd("top", "cheer:Killer cheer halter|babytee:Kirasuta baby tee");
wardAdd("bottom", "cheerskirt:Pleated cheer skirt|camojorts:Baggy camo cargo shorts");
wardAdd("shoes", "warmers:Sneakers and leg warmers|glitter:Glitter high tops");
wardAdd("extra", "trucker:Trucker cap");
// the pieces lie in cp5 under slot@key and their pictures count from 0, so it does not matter who added what before.
// Once the files are in, both get the number they really have. A piece is found by its key in the list of its slot
(cpFiles.more = cpFiles.more || []).push("cp5");
{
  const name = "cp5", was = Object.getOwnPropertyDescriptor(cpFiles, "d"), real = (id) => { const [k, o] = id.split("@"); return o ? cpId(k, CP.slots.find((q) => q.k === k).opts.findIndex((q) => q.k === o)) : id; };
  let D = null;
  const fit = (d) => {
    const { g, sh } = d, at = sh[sh.length - 3 - cpFiles.more.indexOf(name)][0]; // the newest sheet comes first, the last two are the shipped ones
    for (const id of Object.keys(g.parts)) {
      const p = g.parts[id], n = p.w5 && real(id);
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
wardFit("encore", 5, "Killer cheer", { head: "priest", hair: "twins", hairc: "blood", skin: "fair", top: "cheer", outer: "none", bottom: "cheerskirt", gloves: "none", shoes: "warmers", extra: "none", extra2: "none", c1: "soot", c2: "hotred", blood: 1 });
wardFit("mask", 6, "Off duty", { head: "gas", hair: "part", hairc: "ashblonde", skin: "fair", top: "babytee", outer: "none", bottom: "camojorts", gloves: "none", shoes: "glitter", extra: "trucker", extra2: "none", c1: "hotred", c2: "soot", blood: 0, extra_1: "iceblue", shoes_1: "midnight" });
