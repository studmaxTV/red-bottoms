// ward_d.js: masks and helmets
"use strict";
wardAdd("mask", "gasmask:Gas mask|brokendoll:Broken porcelain|weeping:Weeping mask|chromegrin:Chrome smile|zipmask:Zipped leather mask|cagemask:Rusted cage|fencer:Fencing mesh|fangjaw:Fanged bone jaw|beak:Plague beak|ironmaw:Iron maw");
wardAdd("extra", "knighthelm:Spiked knight helm|hornhelm:Horned bone helm|trenchhelm:Painted steel helmet|skullhelm:Blood skull helmet|warcrown:War crown and mail");
// a helmet goes over everything: her own hair is put away under it
const CP_HELM = new Set(["knighthelm", "hornhelm", "trenchhelm", "skullhelm", "warcrown"]);
for (const k of CP_HELM) CP_LID[k] = "hood";
Object.assign(CP_MADE.extra, { knighthelm: ["#8d909c", "#5a1218"], hornhelm: ["#d0c3a2", "#3a2620"], trenchhelm: ["#4a4c3c", "#b01220"], skullhelm: ["#141216", "#dccfb2"], warcrown: ["#7d808c", "#c0902e"] });
// off the rack, but they keep their places: the welding plate, and the gas mask that was a face
CP_GONE.mask.push("furnaceplate");
CP_GONE.head = [...(CP_GONE.head || []), "gas"];
Object.assign(CP_MADE.mask, { brokendoll: ["#ebe2da", "#b5122a"], weeping: ["#e6dfd2", "#17131a"], chromegrin: ["#a4a8b4", "#c9ccd6"], zipmask: ["#1f1b20", "#a9adba"], cagemask: ["#6b5648", "#8a3f1e"], fencer: ["#4a4b56", "#b01220"], fangjaw: ["#d3c6a6", "#7a1018"], beak: ["#3a2a22", "#a9875a"], ironmaw: ["#6a6668", "#7a4326"] });
// masks over her whole face: how far above her eyes a lock of hair may still hang in front of them (custom.js)
const CP_FMASK = { gasmask: 0.04, weeping: 0.068, chromegrin: 0.066, zipmask: 0.07, brokendoll: 0.066, cagemask: 0.05, fencer: 0.066, beak: 0.03 };
// in these pieces only what was made to be dyed takes a dye: glass, embers, straps and holes keep their own colour
{
  const was = cpAreas;
  cpAreas = (D, id) => {
    const p = cpPart(D, id), n = p && !p.ar && p.n && D.g.parts[id].w6, a = was(D, id);
    if (n) for (let i = 0; i < a.mc.length; i++) if (p.pal[i * 5] === 255 || p.pal[i * 5] < 250) a.mc[i] = 0;
    return a;
  };
}
// the pieces lie in cp6 under slot@key and their pictures count from 0, so it does not matter who added what before.
// Once the files are in, both get the number they really have. A piece is found by its key in the list of its slot
(cpFiles.more = cpFiles.more || []).push("cp6");
{
  const name = "cp6", was = Object.getOwnPropertyDescriptor(cpFiles, "d"), real = (id) => { const [k, o] = id.split("@"); return o ? cpId(k, CP.slots.find((q) => q.k === k).opts.findIndex((q) => q.k === o)) : id; };
  let D = null;
  const fit = (d) => {
    const { g, sh } = d, at = sh[sh.length - 3 - cpFiles.more.indexOf(name)][0]; // the newest sheet comes first, the last two are the shipped ones
    for (const id of Object.keys(g.parts)) {
      const p = g.parts[id], n = p.w6 && real(id);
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
