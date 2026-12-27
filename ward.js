// ward.js: how later wardrobes join the first one. ward_a.js and ward_b.js bring the pieces and the outfits
"use strict";
// new options go behind the old ones: a saved girl is a row of positions in these lists
const wardAdd = (slot, o) => CP.slots.find((q) => q.k === slot).opts.push(...o.split("|").map((s) => ((s = s.split(":")), { k: s[0], n: s[1] })));
// an outfit of a girl. i: 0 is the first one she has (id: ribs, ribs_2, ribs_3 ...). A new number has to be the next one. The order of these numbers never changes, other players see them
const WARD_N = [];
const wardFit = (k, i, n, r) => ((CP_BAKED[i ? k + "_" + (i + 1) : k] = r), WARD_N.push([k, i, n]));
// called once the names are there
const wardNames = () => { for (const [k, i, n] of WARD_N) A.outfits[k] && (A.outfits[k][i] = n); };
// what a girl wears until somebody picks something else
const OUT0 = { ribs: 3, vesper: 2, mask: 4, riot: 3, knox: 1, spine: 4, fang: 1, ash: 1, encore: 1 };
const out0 = (g) => OUT0[GIRLS[g].k] || 0;
// classes that still wear the old first outfit change into the new one, once
if (!SAVE.get("out0", 0)) {
  for (const c of CLS) if (!c.o && !c.c) c.o = out0(c.g);
  SAVE.set("out0", 1);
  saveCls();
}
