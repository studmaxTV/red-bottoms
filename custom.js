// custom.js: a girl put together by the player. Every piece comes from the 24 outfits, built on one body (build/parts.py)
"use strict";
// lists only ever grow at the end: a saved code is a row of positions in them
const CP_PAL = {
  cloth: [
    ["Soot", "#1b191d"],
    ["Coal", "#2d2a30"],
    ["Ash", "#575250"],
    ["Bone", "#9c917a"],
    ["Old linen", "#b9af9f"],
    ["Dried blood", "#400c11"],
    ["Open vein", "#73101a"],
    ["Rust", "#5e2e1d"],
    ["Hide", "#43301f"],
    ["Moss", "#2e3423"],
    ["Bile", "#5d5828"],
    ["Bruise", "#38223f"],
    ["Midnight", "#1b2136"],
    ["Drowned", "#1b3634"],
    ["Dead rose", "#704049"],
    ["Silver", "#a3a7b4"],
    ["Gold", "#c8912c"],
    ["White", "#dedad5"],
    ["Hot red", "#d80f1e"],
    ["Pink", "#ec5a9c"],
    ["Purple", "#7629c9"],
    ["Acid green", "#97dc18"],
    ["Ice blue", "#8ed3f0"],
    ["Pitch black", "#08070a"],
  ],
  skin: [
    ["Porcelain", "#e6d3c8"],
    ["Fair", "#d9b6a0"],
    ["Warm", "#c89a78"],
    ["Olive", "#b18d64"],
    ["Tan", "#9d6e4a"],
    ["Brown", "#7e5236"],
    ["Deep", "#5d3b28"],
    ["Ebony", "#41291d"],
    ["Bone", "#dcd6c4"],
    ["Grey", "#9f9b97"],
    ["Ash", "#716d70"],
    ["Drowned", "#8197a8"],
    ["Rot", "#8b9279"],
    ["Blood", "#86201f"],
    ["Paper white", "#f2efec"],
    ["Pitch", "#141217"],
    ["Devil red", "#c4141c"],
    ["Bubblegum", "#e8709f"],
    ["Bruise", "#5b3a72"],
    ["Violet", "#7d3fd0"],
    ["Midnight", "#22305e"],
    ["Cobalt", "#2456c8"],
    ["Ice", "#a4d8ea"],
    ["Teal", "#1f7f7a"],
    ["Toxic green", "#6fc42a"],
    ["Swamp", "#3f5a35"],
    ["Sulphur", "#d9c93a"],
    ["Pumpkin", "#d9671c"],
    ["Gold", "#c99a3a"],
    ["Silver", "#b4b8c4"],
    ["Rust", "#8a4526"],
    ["Mauve", "#a98096"],
  ],
  hair: [
    ["Black", "#1c1a1f"],
    ["Raven blue", "#232a40"],
    ["Dark brown", "#3a261c"],
    ["Auburn", "#5c2718"],
    ["Copper", "#8f4a22"],
    ["Blood", "#6c0f16"],
    ["Ash blonde", "#a08c68"],
    ["Bone white", "#cfc9bd"],
    ["Grey", "#7f7b80"],
    ["Bruise", "#4a2a57"],
    ["Rot green", "#48552f"],
    ["Dead rose", "#8d4d59"],
    ["White", "#e2ddd6"],
    ["Hot red", "#c4101d"],
    ["Pink", "#e0609a"],
    ["Purple", "#6c2ab4"],
    ["Acid green", "#8cc51e"],
    ["Ice blue", "#8cc6e2"],
  ],
};
const CP = (() => {
  const P = (k, n, o) => ({
      k,
      n,
      t: "part",
      opts: o.split("|").map((s) => {
        const i = s.indexOf(":");
        return { k: s.slice(0, i), n: s.slice(i + 1) };
      }),
    }),
    C = (k, n, a) => ({ k, n, t: "color", opts: a.map(([q, c]) => ({ k: q.toLowerCase().replace(/ /g, ""), n: q, c })) }),
    c1 = C("c1", "Main colour", CP_PAL.cloth),
    c2 = C("c2", "Second colour", CP_PAL.cloth),
    sk = C("skin", "Skin", CP_PAL.skin),
    hc = C("hairc", "Hair colour", CP_PAL.hair);
  return {
    slots: [
      P(
        "head",
        "Face",
        "hollow:Hollow|priest:Priestess|stitch:Sewn shut|grin:Torn grin|brute:Bruiser|paper:Black tears|patch:Eye patch|gas:Gas mask|lace:Lace veil|blank:Clean face",
      ),
      P(
        "hair",
        "Hair",
        "side:Long, swept|blunt:Long, blunt fringe|part:Long, parted|tail:Ponytail|bun:Braided bun|bob:Bob and pigtails|crop:Cropped|shaved:Shaved|nun:Nun, bloody linen|nunb:Nun, all black|veil:Widow veil|fwave:Finger waves|peek:Peekaboo waves|twins:High twin tails|braids:Two braids|hawk:Mohawk|hime:Blunt princess cut|buns:Space buns|drills:Ringlets|locs:Long locs|whip:High braid",
      ),
      hc,
      sk,
      P("paint", "Paint", "none:Clean|ink:Running ink|mouth:Fed|war:War stripes|skull:Skull|mark:Marked|half:Half dipped|vein:Black veins|rot:Rot"),
      P(
        "top",
        "Top",
        "wraps:Bandages|tank:Torn tank|vest:Laced vest|cage:Rib corset|bones:Painted bones|laced:Mourning gown|puff:Widow bodice|habit:Bloody habit|kimono:Torn kimono|crop:Fight top|plate:Breastplate|lamel:War lacquer|grown:Grown skin|flayed:Flayed|strait:Straitjacket|rubber:Rubber harness|corset:Boned corset|bustier:Lace bustier|slip:Satin slip|latex:Latex bodysuit|harness:Strap harness|fishtop:Fishnet and lace bra|halter:Plunge halter|shoulder:Off the shoulder|braces:Shirt and braces|keyhole:Keyhole sweater|ribcage:Bone-rib corset|navel:Cut to the navel|cropslip:Cropped hoodie, lace slip|ringsuit:Ring cut bodysuit|bladebra:Spiked bra and chains|lacesuit:Black lace bodysuit",
      ),
      P(
        "outer",
        "Outer layer",
        "none:Nothing|coat:Long coat|count:High collar|robe:Prize robe|bite:Biting jacket|inq:Inquisitor|plague:Plague coat|cape:Order cape|plates:Iron plates|boards:Lacquer boards|apron:Butcher apron|fur:Fur coat|trench:Trench coat|tails:Tailcoat|moto:Cropped leather jacket|negligee:Sheer robe|hornyoke:Horned collar|ripper:Torn leather coat|gunfur:Fur collar gunslinger|bomber:Fur hood bomber|pinned:Slashed pinstripe|marrow:Bone coat|sidecape:Long black cape|pimp:Pimp robe|oxblood:Red leather, big collar|spiker:Spiked biker|furisode:Blood kimono|silk:Silk pajama shirt",
      ),
      P(
        "bottom",
        "Bottom",
        "stitch:Stitched trousers|bones:Bone trousers|teeth:Tooth stripe|strap:Strapped leather|cargo:Pouch trousers|hakama:Hakama|grown:Grown skin|habit:Habit and apron|lace:Lace high low|widow:Widow skirt|shroud:Shroud|husk:Husk skirt|shorts:Fight shorts|grave:Grave skirts|short:Torn short skirt|garter:Garters and stockings|slit:Slit gown|pencil:Pencil skirt|latexmini:Latex mini|fishnets:Fishnets and hot pants|lacegown:Black lace gown|laceleg:Laced latex leggings|showgirl:High cut and seams|mermaid:Mermaid gown|cancan:Can-can skirt|medals:Medallion belts and tails|chaps:Chaps and bullet belt|stripes:Striped, two studded belts|flares:Buckled leather flares|silkpants:Silk pajama pants",
      ),
      P(
        "gloves",
        "Hands",
        "none:Bare hands|bone:Bone hands|black:Black hands|lace:Lace arms|wrap:Bandaged fists|rubber:Butcher gloves|gaunt:Gauntlets|box:Spiked gloves|opera:Opera gloves|latexg:Latex to the shoulder|netg:Fishnet arms|cuffs:Diamond cuffs|talon:Armored arm|chainarm:Chain wrapped arms|razorarm:Razor blade cuffs|clawarm:Claw gauntlets|wirearm:Barbed wire arms|bangles:Silver bangles",
      ),
      P(
        "shoes",
        "Boots",
        "laced:Corset boots, laced behind|needle:Needle ankle boots, low|spiked:Spiked knee boots, medium|straps:Bondage boots, over the knee|ankle:Platform ankle boots|butcher:Slaughter boots|fight:Ring boots|bone:Dagger heels and chains|iron:Iron greaves|red:Patent, three straps|pumps:Red soles|latexhigh:Latex thigh boots|lacehigh:Laced thigh boots|strappy:Ankle strap stilettos|cage:Cage heels|greave:Buckled thigh boots, one greave|sixstrap:Six strap boots|slouch:Slouch thigh boots|cuffed:Cuffed pirate boots",
      ),
      P(
        "extra",
        "Head piece",
        "none:Nothing|horns:Broken horns|ram:Swept horns|oni:Horned band|halo:Halo of nails|fingers:Crown of fingers|wire:Barbed wire|crown:Black crown|crest:Bone crest|pins:Bone pins|ushanka:Ushanka|widebrim:Wide brim|beret:Beret|devilhorns:Devil horns|royal:Butcher's knife|cocktail:Cocktail hat and veil|cowboy:Cowboy hat|tophat:Top hat|peaked:Peaked cap|fedora:Fedora|catears:Latex cat ears|bunny:Bent bunny ears|plumes:Showgirl plumes|halfmask:Cracked half mask|cowl:Monk hood|bladecrown:Crown of blades|thorns:Thorn tiara",
      ),
      P(
        "extra2",
        "Neck and back",
        "none:Nothing|cross:Chain and cross|beads:Prayer beads|iron:Iron collar|fan:Rib collar|spikes:Shoulder spikes|spine:Outer spine|hands:Gripping skeleton hands|chain:Chain and hook|tanks:Back tanks|choker:Velvet choker|pearls:Pearls|spikechoker:Spiked choker and cross|bladechains:Layered chains and blades|pearlspike:Pearls and spikes|cuban:Gold cuban chain|razors:Razor blade necklace|chainrig:Chain harness|barbwrap:Barbed wire bondage|razorcollar:Razor blade collar|razorarms:Razor chains on both arms",
      ),
      c1,
      c2,
      { k: "blood", n: "Blood", t: "step", opts: ["Clean", "Spots", "Splashed", "Soaked", "Drenched"].map((n, i) => ({ k: "b" + i, n })) },
      P("mask", "Face wear", "none:Nothing|muzzle:Spiked leather muzzle|veil:Chain veil|bonejaw:Bone jaw|lacemask:Black lace mask|blademask:Silver blade mask|studhalf:Studded half mask|ovals:Tinted oval glasses|skullface:Skull face plate|batwing:Batwing mask|visor:Glass visor|bonehand:Skeleton hand on the jaw|blindfold:Blood blindfold"),
    ],
    colors: { hairc: CP_PAL.hair.map((a) => a[1]), skin: CP_PAL.skin.map((a) => a[1]), c1: CP_PAL.cloth.map((a) => a[1]), c2: CP_PAL.cloth.map((a) => a[1]) },
  };
})();
CP.n0 = CP.slots.length; // what a code had before every piece got its own colours: a girl who uses none still has that short code
CP.slots.push(...cpOwnSlots());
// wings came later than the colours, so they stand behind them (wings.js)
{
  const own = CP.slots[CP.slots.length - 1].opts;
  CP.slots.push(
    { k: "wings", n: "Wings", t: "part", opts: [["none", "Nothing"], ["pixel", "Pixel devil wings"], ["torn", "Torn wings"], ["bone", "Bone wings"], ["angel", "Angel gone wrong"]].map(([k, n]) => ({ k, n })) },
    ...[1, 2].map((i) => ({ k: "wings_" + i, n: i > 1 ? "Secondary" : "Primary", t: "own", of: "wings", opts: own })),
  );
}
const cpOpt = (s, k) => {
    const q = CP.slots.find((a) => a.k === k);
    return q.opts[s[k]];
  },
  cpI = (k, o) =>
    Math.max(
      0,
      CP.slots.find((a) => a.k === k).opts.findIndex((a) => a.k === o),
    );
var cpFix = (s) => {
  const o = {};
  for (const q of CP.slots) {
    const v = s && s[q.k];
    o[q.k] = Number.isInteger(v) && v >= 0 && v < q.opts.length ? v : 0;
  }
  return o;
};
// one letter for each choice: 0-9, a-z, and A-Z for lists longer than 36
const CP_AZ = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const cpCode = (s) => {
  const f = cpFix(s);
  const c = CP.slots.map((q) => CP_AZ[f[q.k]]).join("");
  const ai = CP.slots.findIndex((q) => q.k === "apron");
  let tail = c.slice(CP.n0).replace(/0+$/, "");
  // codes written since the apron became its own piece start with b and always say whether she wears it
  if (ai > CP.n0) tail = tail.padEnd(ai - CP.n0 + 1, "0");
  return (ai > CP.n0 ? "b" : "a") + c.slice(0, CP.n0) + tail;
};
var cpParse = (c) => {
  if (typeof c !== "string" || c.length > CP.slots.length + 1 || c.length < 16 || !/^[ab][0-9a-zA-Z]+$/.test(c)) return null;
  const o = {};
  // codes saved before a slot existed are shorter: she wears nothing there
  for (let i = 0; i < CP.slots.length; i++) {
    const v = i + 1 < c.length ? CP_AZ.indexOf(c[i + 1]) : 0;
    if (!(v < CP.slots[i].opts.length)) return null;
    o[CP.slots[i].k] = v;
  }
  return o;
};
const cpText = (s) => {
  s = cpFix(s);
  return ["head", "outer", "top", "bottom"]
    .map((k) => cpOpt(s, k))
    .filter((o) => o.k !== "none")
    .map((o, i) => (i ? o.n.toLowerCase() : o.n))
    .join(", ");
};
const cpMake = (o) => {
  const s = {};
  for (const q of CP.slots) s[q.k] = o[q.k] === undefined ? 0 : typeof o[q.k] === "number" ? o[q.k] : cpI(q.k, o[q.k]);
  return s;
};
const CPRESETS = [
  [
    "Sister Rust",
    { head: "stitch", hair: "nun", skin: "grey", top: "habit", bottom: "habit", shoes: "laced", extra2: "cross", c1: "soot", c2: "bone", blood: 3 },
  ],
  [
    "The Landlady",
    {
      head: "priest",
      hair: "blunt",
      skin: "porcelain",
      top: "laced",
      outer: "coat",
      bottom: "strap",
      gloves: "black",
      shoes: "straps",
      c1: "soot",
      c2: "driedblood",
      blood: 1,
    },
  ],
  [
    "Last Rites",
    {
      head: "hollow",
      hair: "tail",
      hairc: "bonewhite",
      skin: "deep",
      paint: "skull",
      top: "cage",
      outer: "count",
      bottom: "bones",
      gloves: "bone",
      shoes: "bone",
      c1: "coal",
      c2: "driedblood",
      blood: 1,
    },
  ],
  [
    "Meat Season",
    {
      head: "grin",
      hair: "part",
      hairc: "auburn",
      skin: "fair",
      paint: "mouth",
      top: "tank",
      outer: "apron",
      bottom: "stitch",
      gloves: "rubber",
      shoes: "butcher",
      extra2: "chain",
      c1: "hide",
      c2: "ash",
      blood: 4,
    },
  ],
  [
    "Queen of Nails",
    {
      head: "paper",
      hair: "bun",
      skin: "bone",
      top: "puff",
      bottom: "grave",
      gloves: "lace",
      shoes: "needle",
      extra: "halo",
      extra2: "beads",
      c1: "soot",
      c2: "ash",
      blood: 1,
    },
  ],
  [
    "Undercard",
    {
      head: "brute",
      hair: "tail",
      skin: "brown",
      paint: "war",
      top: "crop",
      outer: "robe",
      bottom: "shorts",
      gloves: "box",
      shoes: "fight",
      c1: "driedblood",
      c2: "soot",
      blood: 2,
    },
  ],
  [
    "Ronin Ash",
    {
      head: "patch",
      hair: "side",
      hairc: "bonewhite",
      skin: "warm",
      top: "wraps",
      outer: "boards",
      bottom: "hakama",
      gloves: "wrap",
      shoes: "ankle",
      c1: "coal",
      c2: "openvein",
      blood: 2,
    },
  ],
  [
    "Quarantine",
    {
      head: "gas",
      hair: "bob",
      skin: "ash",
      top: "rubber",
      outer: "plague",
      bottom: "cargo",
      gloves: "rubber",
      shoes: "butcher",
      c1: "hide",
      c2: "rust",
      blood: 1,
    },
  ],
  [
    "Marrow",
    {
      head: "paper",
      hair: "shaved",
      skin: "blood",
      paint: "vein",
      top: "flayed",
      bottom: "grown",
      gloves: "gaunt",
      shoes: "bone",
      extra: "crest",
      extra2: "spine",
      c1: "driedblood",
      c2: "bone",
      blood: 3,
    },
  ],
  [
    "Kept Woman",
    {
      head: "blank",
      hair: "crop",
      hairc: "ashblonde",
      skin: "olive",
      paint: "mark",
      top: "strait",
      bottom: "widow",
      gloves: "none",
      shoes: "laced",
      extra: "wire",
      extra2: "iron",
      c1: "oldlinen",
      c2: "rust",
      blood: 3,
    },
  ],
  [
    "Widow Maker",
    {
      head: "lace",
      hair: "veil",
      skin: "ebony",
      top: "puff",
      bottom: "lace",
      gloves: "lace",
      shoes: "red",
      extra2: "cross",
      c1: "midnight",
      c2: "bone",
      blood: 0,
    },
  ],
  [
    "Red Harvest",
    {
      head: "hollow",
      hair: "blunt",
      hairc: "blood",
      skin: "drowned",
      paint: "ink",
      top: "kimono",
      bottom: "short",
      gloves: "bone",
      shoes: "spiked",
      extra: "pins",
      c1: "openvein",
      c2: "bone",
      blood: 2,
    },
  ],
  [
    "Iron Maiden",
    {
      head: "brute",
      hair: "nunb",
      skin: "tan",
      top: "plate",
      outer: "plates",
      bottom: "strap",
      gloves: "gaunt",
      shoes: "iron",
      extra: "crown",
      c1: "coal",
      c2: "ash",
      blood: 2,
    },
  ],
  [
    "Something Borrowed",
    {
      head: "stitch",
      hair: "veil",
      skin: "grey",
      paint: "rot",
      top: "laced",
      bottom: "shroud",
      gloves: "wrap",
      shoes: "laced",
      extra2: "hands",
      c1: "oldlinen",
      c2: "deadrose",
      blood: 4,
    },
  ],
  [
    "Black Mass",
    {
      head: "priest",
      hair: "part",
      hairc: "ravenblue",
      skin: "porcelain",
      paint: "half",
      top: "grown",
      outer: "inq",
      bottom: "teeth",
      gloves: "black",
      shoes: "needle",
      extra: "ram",
      c1: "soot",
      c2: "driedblood",
      blood: 1,
    },
  ],
  [
    "Hive Mother",
    {
      head: "paper",
      hair: "side",
      skin: "rot",
      top: "grown",
      outer: "bite",
      bottom: "husk",
      gloves: "gaunt",
      shoes: "straps",
      extra: "ram",
      extra2: "none",
      c1: "moss",
      c2: "bone",
      blood: 1,
    },
  ],
  ["Moscow Rules", {"head": "priest", "hair": "hime", "hairc": "bonewhite", "skin": "porcelain", "top": "corset", "outer": "fur", "bottom": "garter", "gloves": "opera", "shoes": "latexhigh", "extra": "ushanka", "c1": "soot", "c2": "openvein", "blood": 1}],
  ["The Big Sleep", {"head": "blank", "hair": "peek", "hairc": "copper", "skin": "fair", "top": "bustier", "outer": "trench", "bottom": "garter", "gloves": "black", "shoes": "pumps", "extra": "fedora", "c1": "hide", "c2": "soot", "blood": 0}],
  ["Femme Fatale", {"head": "priest", "hair": "fwave", "skin": "olive", "top": "halter", "bottom": "slit", "gloves": "opera", "shoes": "pumps", "extra": "widebrim", "extra2": "pearls", "c1": "openvein", "c2": "soot", "blood": 0}],
  ["Widow's Night Off", {"head": "blank", "hair": "blunt", "skin": "porcelain", "top": "slip", "outer": "negligee", "bottom": "garter", "gloves": "lace", "shoes": "strappy", "extra": "cocktail", "extra2": "choker", "c1": "soot", "c2": "driedblood", "blood": 1}],
  ["Last Showgirl", {"head": "paper", "hair": "tail", "hairc": "blood", "skin": "brown", "top": "harness", "bottom": "showgirl", "gloves": "cuffs", "shoes": "pumps", "extra": "plumes", "c1": "openvein", "c2": "bone", "blood": 2}],
  ["Bent Rabbit", {"head": "grin", "hair": "crop", "hairc": "ashblonde", "skin": "fair", "top": "corset", "bottom": "fishnets", "gloves": "none", "shoes": "cage", "extra": "bunny", "extra2": "choker", "c1": "soot", "c2": "openvein", "blood": 3}],
  ["Dead Man's Hand", {"head": "patch", "hair": "braids", "hairc": "auburn", "skin": "tan", "top": "braces", "bottom": "laceleg", "gloves": "black", "shoes": "lacehigh", "extra": "cowboy", "c1": "hide", "c2": "driedblood", "blood": 2}],
  ["Ringmistress", {"head": "grin", "hair": "drills", "hairc": "blood", "skin": "deep", "top": "bustier", "outer": "tails", "bottom": "showgirl", "gloves": "opera", "shoes": "latexhigh", "extra": "tophat", "c1": "soot", "c2": "openvein", "blood": 1}],
  ["Commissar", {"head": "brute", "hair": "whip", "hairc": "black", "skin": "porcelain", "top": "latex", "bottom": "laceleg", "gloves": "latexg", "shoes": "latexhigh", "extra": "peaked", "c1": "soot", "c2": "openvein", "blood": 0}],
  ["Queenpin", {"head": "lace", "hair": "locs", "skin": "ebony", "top": "shoulder", "outer": "fur", "bottom": "mermaid", "gloves": "latexg", "shoes": "pumps", "extra": "royal", "extra2": "pearls", "c1": "bruise", "c2": "bone", "blood": 0}],
].map(([n, o]) => {
  const s = cpMake(o);
  return { n, s, c: cpCode(s) };
});
const cpRandom = () => {
  const s = {};
  for (const q of CP.slots) {
    const L = q.opts.map((_, i) => i).filter((i) => !cpGone(q.k, q.opts[i]));
    // most pieces keep the outfit colours, a few get one of their own
    s[q.k] = q.t === "own" && (/^(head|hair|paint|lips|wings)_/.test(q.k) || Math.random() < 0.82) ? 0 : pick(L);
  }
  const no = (k, p) => {
    if (Math.random() < p) s[k] = 0;
  };
  no("paint", 0.45);
  no("outer", 0.35);
  no("extra", 0.45);
  no("extra2", 0.45);
  no("mask", 0.55);
  no("wings", 0.8);
  no("hprint", 0.75);
  no("gloves", 0.1);
  if (Math.random() < 0.7) s.skin = (Math.random() * 8) | 0;
  if (Math.random() < 0.6) s.c1 = pick([0, 0, 1, 1, 5, 6, 11, 12]);
  const nun = ["nun", "nunb", "veil"].includes(cpOpt(s, "hair").k);
  // half the time she is dressed from the later rack, so the pieces belong together
  if (Math.random() < 0.5) {
    const N = { hair: 11, top: 16, bottom: 15, gloves: 8, shoes: 10 };
    for (const k in N)
      if (k !== "hair" || !nun) {
        const v = N[k] + ((Math.random() * (CP.slots.find((q) => q.k === k).opts.length - N[k])) | 0);
        if (!cpGone(k, CP.slots.find((q) => q.k === k).opts[v])) s[k] = v;
      }
    if (s.outer && Math.random() < 0.6) s.outer = 11 + ((Math.random() * (CP.slots.find((q) => q.k === "outer").opts.length - 11)) | 0);
  }
  if (nun && s.extra && !["halo"].includes(cpOpt(s, "extra").k)) s.extra = 0;
  return s;
};
// ---------------------------------------------------------------- the shared files, fetched the first time somebody needs them
let CPD = null;
var cpFiles = () =>
  CPD ||
  (CPD = Promise.all([getJ("cp_g.json"), cpImg("cp_c.webp"), cpImg("cp_m.webp"), ...["cp2", ...(cpFiles.more || [])].flatMap((p) => [getJ(p + "_g.json"), cpImg(p + "_c.webp"), cpImg(p + "_m.webp")])])
    .then((L) => {
      // the first wardrobe, then every later one stitched on behind it (source/wardrobe.py)
      const g = L[0],
        sh = [[0, L[1], L[2]]];
      for (let i = 3; i < L.length; i += 3) {
        const q = L[i],
          n = g.tiles.length;
        sh.unshift([n, L[i + 1], L[i + 2]]);
        g.tiles.push(...q.tiles);
        Object.assign(g.parts, q.parts);
        for (const u in q.hdx) if (g.parts[u]) Object.assign(g.parts[u].hd || (g.parts[u].hd = {}), q.hdx[u]);
      }
      return (cpFiles.d = { g, sh, parts: {}, tiles: {} });
    })
    .catch((e) => {
      CPD = null;
      throw e;
    }));
const cpImg = (f) =>
  again((n) => new Promise((ok, no) => {
    const i = new Image(),
      w = setTimeout(() => no(Error(f)), 60000);
    i.onload = () => (clearTimeout(w), ok(i));
    i.onerror = () => (clearTimeout(w), no(Error(f)));
    i.src = tryUrl(f, n);
  }));
let cpCv = null;
function cpTile(D, i) {
  if (D.tiles[i]) return D.tiles[i];
  const [x, y, w, h] = D.g.tiles[i];
  if (!cpCv) {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    cpCv = c.getContext("2d", { willReadFrequently: true });
  }
  // grow the sheet to fit: a hair cap is 848 tall, and what falls off the edge comes back see-through
  if (w > cpCv.canvas.width || h > cpCv.canvas.height) {
    cpCv.canvas.width = Math.max(w, cpCv.canvas.width);
    cpCv.canvas.height = Math.max(h, cpCv.canvas.height);
  }
  const rd = (im) => {
    cpCv.clearRect(0, 0, w, h);
    cpCv.drawImage(im, x, y, w, h, 0, 0, w, h);
    return cpCv.getImageData(0, 0, w, h).data;
  };
  const s = D.sh.find((q) => i >= q[0]);
  return (D.tiles[i] = { w, h, c: rd(s[1]), m: rd(s[2]) });
}
function cpPart(D, k) {
  if (D.parts[k]) return D.parts[k];
  const q = D.g.parts[k];
  if (!q) return null;
  const o = { ov: q.ov, shaft: q.shaft, hat: q.hat, out: q.out, waist: q.waist };
  if (q.n) {
    const p = b64(q.p, Int16Array),
      P = new Float32Array(p.length);
    for (let i = 0; i < p.length; i++) P[i] = p[i] / 16000;
    Object.assign(o, {
      n: q.n,
      P,
      N: cpNor(b64(q.nm, Int8Array)),
      U: cpUV(b64(q.u, Uint8Array)),
      c: b64(q.c, Uint8Array),
      pal: q.pal,
      b: b64(q.b, Uint8Array),
      I: cpIx(q.i, q.tg),
      tg: q.tg,
      ti: q.ti,
      tk: q.tk,
      hd: q.hd || {},
    });
  }
  if (q.dj) {
    o.dj = b64(q.dj, Uint16Array);
    o.dv = b64(q.dv, Int16Array);
  }
  if (k === "hair3") cpNoTail(o); // the ponytail that swings hangs there instead
  if (k === "top29") cpNeckRing(o);
  return (D.parts[k] = o);
}
// the ring suit's roll neck stood off her throat like a hoop, right under the chin: it goes on the edge of the cloth, close to the neck
function cpNeckRing(o) {
  const T = [], S_ = new Set(), P = o.P;
  let a = 0;
  for (const [t, n] of o.tg) {
    for (let j = a * 3; j < (a + n) * 3; j++) {
      const i = o.I[j] * 3, near = P[i + 1] > 1.34 && Math.abs(P[i]) < 0.13;
      if (t === "fr" && P[i + 1] > 1.385 && near) S_.add(o.I[j]);
      if (t === "sh" && j % 3 === 0) T.push([0, 1, 2].map((d) => o.I[j + d] * 3));
    }
    a += n;
  }
  const L = [...S_].map((i) => ({ i, x: P[i * 3], y: P[i * 3 + 1], z: P[i * 3 + 2] - 0.025 }));
  if (!L.length) return;
  const Y = 1.394, R = new T3.Ray(V3(0, Y, 0.012), V3()), p = V3(), A_ = V3(), B_ = V3(), C_ = V3();
  const at = (w) => {
    let m = 0;
    for (const y of [Y, Y - 0.012]) {
      R.origin.y = y; R.direction.set(Math.sin(w), 0, Math.cos(w));
      for (const [i, j, k] of T) {
        if (Math.max(P[i + 1], P[j + 1], P[k + 1]) < y || Math.min(P[i + 1], P[j + 1], P[k + 1]) > y) continue;
        if (R.intersectTriangle(A_.fromArray(P, i), B_.fromArray(P, j), C_.fromArray(P, k), false, p)) { const d = Math.hypot(p.x, p.z - 0.012); if (d < 0.085) m = Math.max(m, d); }
      }
    }
    return m;
  };
  const my = L.reduce((s, q) => s + q.y, 0) / L.length, N = 24, W = Array.from({ length: N }, (_, i) => at((i / N) * 6.2832)), g = W.filter((x) => x > 0.02), md = g.sort((x, y) => x - y)[g.length >> 1] || 0.052;
  for (let i = 0; i < N; i++) if (!(W[i] > 0.02)) W[i] = md;
  const cx = (Math.max(...L.map((q) => q.x)) + Math.min(...L.map((q) => q.x))) / 2, cz = (Math.max(...L.map((q) => q.z)) + Math.min(...L.map((q) => q.z))) / 2, mr = L.reduce((s, q) => s + Math.hypot(q.x - cx, q.z - cz), 0) / L.length;
  for (const q of L) {
    const w = ((Math.atan2(q.x - cx, q.z - cz) / 6.2832 + 1) % 1) * N, u = Math.floor(w), f = w - u, r = W[u % N] * (1 - f) + W[(u + 1) % N] * f + 0.004 + clamp(Math.hypot(q.x - cx, q.z - cz) - mr, -0.011, 0.011) * 0.5, t = (w / N) * 6.2832;
    P[q.i * 3] = Math.sin(t) * r; P[q.i * 3 + 1] = Y + clamp(q.y - my, -0.011, 0.011) * 0.9; P[q.i * 3 + 2] = 0.012 + Math.cos(t) * r;
  }
}
const cpNor = (a) => {
  const n = a.length / 2,
    o = new Int8Array(n * 3);
  for (let i = 0; i < n; i++) {
    let x = a[i * 2] / 127,
      y = a[i * 2 + 1] / 127;
    const z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) {
      const t = x;
      x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1);
      y = (1 - Math.abs(t)) * (y >= 0 ? 1 : -1);
    }
    const l = 127 / Math.hypot(x, y, z);
    o[i * 3] = x * l;
    o[i * 3 + 1] = y * l;
    o[i * 3 + 2] = z * l;
  }
  return o;
};
const cpUV = (a) => {
  const n = a.length / 3,
    o = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    o[i * 2] = (a[i * 3] | ((a[i * 3 + 1] & 15) << 8)) / 4095;
    o[i * 2 + 1] = ((a[i * 3 + 1] >> 4) | (a[i * 3 + 2] << 4)) / 4095;
  }
  return o;
};
const cpIx = (s, tg) => {
  const a = b64(s, Uint8Array),
    o = new Uint16Array(tg.reduce((n, t) => n + t[1], 0) * 3);
  let h = 0,
    j = 0;
  for (let i = 0; i < a.length;) {
    const d = a[i++];
    if (d < 255) o[j++] = h - d;
    else {
      o[j++] = a[i] | (a[i + 1] << 8);
      i += 2;
    }
    if (!d) h++;
  }
  return o;
};
const cpHex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const CP_MB = [0, 1, 2, 3, 4, 11, 12, 13, 14, 15, 16, 5, 6, 7, 8, 9, 10]; // the same bone on her other side
// what a coat does to the clothes under it
const CP_OUT = {
  coat: { drop: ["slv", "col"], in: 1 },
  count: { drop: ["col"], puff: 1, in: 1 },
  robe: { drop: ["slv", "col"], in: 1 },
  bite: { drop: ["slv", "col"], in: 1 },
  inq: { drop: ["slv", "col"], in: 1 },
  plague: { drop: ["slv", "col"], in: 1 },
  cape: { drop: ["col"], puff: 1 },
  plates: { drop: [], puff: 1 },
  boards: { drop: [], puff: 1 },
  apron: { drop: ["cage", "blt"], in: 1 },
};
// head pieces past the ninth would read like "extra2", so they get a dash
const cpId = (k, i) => (k === "extra" && i > 9 ? "extra_" + i : k + i);
const cpNap = () => new Promise((r) => setTimeout(r, 0));
// long hair hangs down the outside of whatever is on her back: over the collar, then down, never in behind it
function cpDrape(out) {
  const h = out.find((e) => e.l.k === "hair" && e.c && !/^lace/.test(e.l.id)),
    nx = 28,
    ny = 40,
    st = 0.02,
    y1 = 1.53,
    Z = new Float32Array(nx * ny).fill(9);
  if (!h) return;
  for (const e of out) {
    if (e.l.k !== "top" && e.l.k !== "outer" && e.l.k !== "bottom") continue;
    for (let i = 0; i < e.keep.length; i += 3) {
      const [a, b, c] = [e.keep[i] * 3, e.keep[i + 1] * 3, e.keep[i + 2] * 3],
        P = e.P;
      for (let u = 0; u <= 3; u++)
        for (let v = 0; v <= 3 - u; v++) {
          const f = u / 3,
            g = v / 3,
            k = 1 - f - g,
            x = Math.floor((P[a] * k + P[b] * f + P[c] * g) / st) + nx / 2,
            y = Math.floor((y1 - (P[a + 1] * k + P[b + 1] * f + P[c + 1] * g)) / st),
            z = P[a + 2] * k + P[b + 2] * f + P[c + 2] * g;
          if (x >= 0 && x < nx && y >= 0 && y < ny && z < Z[y * nx + x]) Z[y * nx + x] = z;
        }
    }
  }
  for (let y = 1; y < ny; y++) for (let x = 0; x < nx; x++) Z[y * nx + x] = Math.min(Z[y * nx + x], Z[(y - 1) * nx + x] + st * 0.3);
  const P = h.P;
  for (let i = 0; i < h.l.p.n; i++) {
    const j = i * 3;
    if (h.mp[i] < 0 || P[j + 1] > y1 - st || P[j + 2] > 0.03 || Math.abs(P[j]) > 0.15) continue;
    const x = P[j] / st + nx / 2 - 0.5,
      y = (y1 - P[j + 1]) / st - 0.5,
      x0 = clamp(Math.floor(x), 1, nx - 3),
      y0 = clamp(Math.floor(y), 0, ny - 2);
    let m = 9;
    for (let u = -1; u < 3; u++) m = Math.min(m, Z[y0 * nx + x0 + u], Z[(y0 + 1) * nx + x0 + u]);
    if (m > 8) continue;
    // the lock keeps its thickness: it is moved, not flattened
    const w = clamp((y1 - st - P[j + 1]) / 0.05, 0, 1) * clamp((0.03 - P[j + 2]) / 0.04, 0, 1),
      z = m - 0.014 + (P[j + 2] + 0.06) * 0.12;
    if (P[j + 2] > z) P[j + 2] += (z - P[j + 2]) * w;
  }
}
// lifts the loose vertices of one piece off the pieces under it. pick: whose vertices move, tag: which of them, from: what they must clear
function cpClear(out, pick, tag, from, gap, lo, hi) {
  const C_ = 0.06,
    H = new Map(),
    Q = [],
    key = (x, y, z) => (Math.floor(x / C_) + 64) * 16384 + (Math.floor(y / C_) + 64) * 128 + Math.floor(z / C_) + 64;
  const mv = out.filter((e) => pick(e) && e.c);
  if (!mv.length) return;
  for (const e of out) {
    if (!from(e)) continue;
    const N = e.l.p.N;
    for (let m = 0; m < (e.mir ? 2 : 1); m++)
      for (let i = 0; i < e.l.p.n; i++) {
        if (e.mp[i] < 0) continue;
        const s = m ? -1 : 1,
          x = e.P[i * 3] * s,
          y = e.P[i * 3 + 1],
          z = e.P[i * 3 + 2],
          l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1,
          a = (N[i * 3] * s) / l,
          b = N[i * 3 + 1] / l,
          c = N[i * 3 + 2] / l;
        if (y < lo - 0.06 || y > hi + 0.06) continue;
        // only the outside of the cloth counts, not its lining
        if (e.mir ? a * (x - Math.sign(x) * 0.13) + c * (z - 0.04) < 0 : a * x + c * (z - 0.02) + b * 0.06 < 0) continue;
        const k = key(x, y, z),
          q = H.get(k);
        q ? q.push(Q.length) : H.set(k, [Q.length]);
        Q.push([x, y, z, a, b, c]);
      }
  }
  if (!Q.length) return;
  for (const e of mv) {
    const S = new Set(),
      p = e.l.p;
    let a = 0;
    for (const [t, n] of p.tg) {
      if (tag(t)) for (let i = a * 3; i < (a + n) * 3; i++) if (e.mp[p.I[i]] >= 0) S.add(p.I[i]);
      a += n;
    }
    for (const i of S) {
      const j = i * 3;
      if (e.P[j + 1] < lo || e.P[j + 1] > hi) continue;
      for (let it = 0, sum = 0; it < 3 && sum < 0.07; it++) {
        const x = e.P[j],
          y = e.P[j + 1],
          z = e.P[j + 2];
        let bd = 0.0064,
          w = null;
        for (let u = -1; u < 2; u++)
          for (let v = -1; v < 2; v++)
            for (let r = -1; r < 2; r++) {
              const c = H.get(key(x + u * C_, y + v * C_, z + r * C_));
              if (c)
                for (const o of c) {
                  const q = Q[o],
                    d = (x - q[0]) ** 2 + (y - q[1]) ** 2 + (z - q[2]) ** 2;
                  if (d < bd) (bd = d), (w = q);
                }
            }
        if (!w) break;
        const h = (x - w[0]) * w[3] + (y - w[1]) * w[4] + (z - w[2]) * w[5];
        if (h >= gap) break;
        const f = Math.min(gap - h, 0.07 - sum);
        sum += f;
        e.P[j] += w[3] * f;
        e.P[j + 1] += w[4] * f * 0.6;
        e.P[j + 2] += w[5] * f;
      }
    }
  }
}
// Many skirts and coat tails came out of the modeller with her right half squeezed into the leg. The left half is good: the right one gets its shape
function cpEven(p) {
  if (p.even !== undefined) return;
  p.even = 0;
  const T = [], P = p.P;
  let a = 0;
  for (const [t, n] of p.tg) { if (t === "skt" || t === "tail") for (let i = a * 3; i < (a + n) * 3; i++) T.push(p.I[i]); a += n; }
  if (!T.length) return;
  // sheet by sheet: only those that go round her from one side to the other. A strip of fur down one edge says nothing
  const up = new Map(T.map((v) => [v, v])), root = (v) => { while (up.get(v) !== v) v = up.get(v); return v; }, X = new Map();
  for (let i = 0; i < T.length; i += 3) { up.set(root(T[i + 1]), root(T[i])); up.set(root(T[i + 2]), root(T[i])); }
  for (const v of up.keys()) { const q = X.get(root(v)) || X.set(root(v), [0, 0, []]).get(root(v)); q[0] = Math.max(q[0], P[v * 3]); q[1] = Math.max(q[1], -P[v * 3]); }
  for (const v of T) X.get(root(v))[2].push(v);
  const L = [...X.values()].filter((q) => q[0] > 0.1 && q[1] > 0.03), done = new Set();
  if (L.length) for (const q of L) cpEven1(p, q[2], done);
  else cpEven1(p, T, done);
}
function cpEven1(p, T, done) {
  const cz = 0.0, NY = 26, DY = 0.04, NA = 19, P = p.P;
  let a = 0;
  const mL = new Float32Array(NY), mR = new Float32Array(NY), sL = new Float32Array(NY).fill(9), sR = new Float32Array(NY).fill(9), // how far out it is, and how far in where it goes round the outside of her leg
    lo = new Float32Array(NY * NA).fill(9), hi = new Float32Array(NY * NA), M = 5;
  for (let i = 0; i < T.length; i += 3) for (let f = 0; f <= M; f++) for (let g = 0; g <= M - f; g++) {
    const s = f / M, r = g / M, h = 1 - s - r, [A_, B_, C_] = [T[i] * 3, T[i + 1] * 3, T[i + 2] * 3], x = P[A_] * h + P[B_] * s + P[C_] * r, y = P[A_ + 1] * h + P[B_ + 1] * s + P[C_ + 1] * r, z = P[A_ + 2] * h + P[B_ + 2] * s + P[C_ + 2] * r - cz, j = clamp(Math.floor(y / DY), 0, NY - 1);
    if (Math.abs(z) < Math.abs(x) * 0.47) { const S_ = x < 0 ? sR : sL; S_[j] = Math.min(S_[j], Math.abs(x)); }
    if (x < 0) { mR[j] = Math.max(mR[j], -x); if (x < -0.012) continue; }
    mL[j] = Math.max(mL[j], x);
    const q = j * NA + Math.round((Math.atan2(Math.abs(x), z) / Math.PI) * (NA - 1)), R = Math.hypot(x, z);
    lo[q] = Math.min(lo[q], R); hi[q] = Math.max(hi[q], R);
  }
  for (let j = 0; j < NY; j++) if (sL[j] < 9 && sR[j] < 9) (mL[j] = sL[j]), (mR[j] = sR[j]);
  let bad = 0, all = 0;
  for (let j = 0; j < 23; j++) if (mL[j] > 0.1 && mR[j]) { all++; if (mR[j] < 0.17 && mR[j] < mL[j] * 0.84) bad++; }
  if (!all || bad < all * 0.5) return;
  p.even = 1;
  // where the left half has a hole the nearest cloth beside or above it counts
  const at = (j, k, o) => { for (let e = 0; e < 7; e++) for (const [u, v] of [[0, e], [0, -e], [e > 3 ? 1 : 9, 0], [e > 3 ? -1 : 9, 0]]) { const J = j + u, K = k + v; if (J >= 0 && J < NY && K >= 0 && K < NA && hi[J * NA + K]) { o[0] = lo[J * NA + K]; o[1] = hi[J * NA + K]; return 1; } } return 0; };
  const S = new Set(T), was = new Map(), mv = new Map(), o = [0, 0], fy = (y, m) => { const v = clamp(y / DY - 0.5, 0, NY - 1.001), j = v | 0, g = v - j, u = m[j] || m[j + 1], w = m[j + 1] || m[j]; return u + (w - u) * g; };
  for (const i of S) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2] - cz;
    if (x > -0.002) continue;
    const X = x * Math.max(1, fy(y, mL) / (fy(y, mR) || 1)), an = Math.atan2(-X, z), v = clamp(y / DY - 0.5, 0, NY - 1.001), k = (an / Math.PI) * (NA - 1), j0 = v | 0, k0 = Math.min(k | 0, NA - 2);
    let r = 0, w = 0, dd = 0;
    for (const [J, K, q] of [[j0, k0, (1 - v + j0) * (1 - k + k0)], [j0, k0 + 1, (1 - v + j0) * (k - k0)], [j0 + 1, k0, (v - j0) * (1 - k + k0)], [j0 + 1, k0 + 1, (v - j0) * (k - k0)]]) if (q > 0 && at(J, K, o)) { const d = o[1] - o[0]; r += q * (o[0] + o[1]) / 2; dd += q * (d > 0.004 && d < 0.03 ? d / 2 : 0); w += q; }
    if (!w) continue;
    was.set(i, [x, y, z + cz]);
    mv.set(i, [-Math.sin(an) * (r / w) - x, Math.cos(an) * (r / w) - z, an, dd / w]);
  }
  for (const [i, d] of mv) (P[i * 3] += d[0]), (P[i * 3 + 2] += d[1]);
  // a coat with a lining is two sheets, one in the other: the left half says which is which
  const up = new Map([...S].map((v) => [v, v])), root = (v) => { while (up.get(v) !== v) v = up.get(v); return v; }, out_ = new Map();
  for (let i = 0; i < T.length; i += 3) { up.set(root(T[i + 1]), root(T[i])); up.set(root(T[i + 2]), root(T[i])); }
  for (const i of S) if (!mv.has(i)) { const x = P[i * 3], z = P[i * 3 + 2] - cz, q = clamp(Math.floor(P[i * 3 + 1] / DY), 0, NY - 1) * NA + Math.round((Math.atan2(Math.abs(x), z) / Math.PI) * (NA - 1)); if (hi[q]) out_.set(root(i), (out_.get(root(i)) || 0) + Math.hypot(x, z) - (lo[q] + hi[q]) / 2); }
  if (new Set([...S].map(root)).size > 1) for (const [i, d] of mv) if (d[3]) { const q = (out_.get(root(i)) || 0) < 0 ? -d[3] : d[3], x = -Math.sin(d[2]) * q, z = Math.cos(d[2]) * q; P[i * 3] += x; P[i * 3 + 2] += z; d[0] += x; d[1] += z; }
  let side = 0;
  const face = (i) => { const [A_, B_, C_] = [T[i] * 3, T[i + 1] * 3, T[i + 2] * 3], e = [0, 1, 2].map((k) => P[B_ + k] - P[A_ + k]), f = [0, 1, 2].map((k) => P[C_ + k] - P[A_ + k]); return [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; };
  for (let i = 0; i < T.length; i += 3) { const c = face(i); for (const v of [T[i], T[i + 1], T[i + 2]]) if (!mv.has(v)) side += Math.sign(c[0] * p.N[v * 3] + c[1] * p.N[v * 3 + 1] + c[2] * p.N[v * 3 + 2]); }
  // what is sewn on it goes with it
  a = 0;
  for (const [t, n] of p.tg) {
    if (t === "fr" || t === "cage" || t === "blt") for (let i = a * 3; i < (a + n) * 3; i++) {
      const v = p.I[i], x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
      if (S.has(v) || done.has(v) || x > 0 || y > 1) continue;
      done.add(v);
      let b = 0.0009, w = -1;
      for (const [k, q] of was) { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2; if (d < b) (b = d), (w = k); }
      if (w >= 0) (P[v * 3] += mv.get(w)[0]), (P[v * 3 + 2] += mv.get(w)[1]);
    }
    a += n;
  }
  // its light: new normals for what was moved, on the side they were
  const F = new Map();
  for (let i = 0; i < T.length; i += 3) { const c = face(i); for (const v of [T[i], T[i + 1], T[i + 2]]) { const k = Math.round(P[v * 3] * 2000) + "," + Math.round(P[v * 3 + 1] * 2000) + "," + Math.round(P[v * 3 + 2] * 2000), q = F.get(k) || F.set(k, [0, 0, 0]).get(k); for (let d = 0; d < 3; d++) q[d] += c[d]; } }
  for (const i of mv.keys()) { const q = F.get(Math.round(P[i * 3] * 2000) + "," + Math.round(P[i * 3 + 1] * 2000) + "," + Math.round(P[i * 3 + 2] * 2000)), l = (side < 0 ? -127 : 127) / (Math.hypot(...q) || 1); if (Math.hypot(...q) > 1e-9) for (let d = 0; d < 3; d++) p.N[i * 3 + d] = q[d] * l; }
}
// trim that is sewn on something loose (fur, buttons, lace, a chain on the hem) swings with it
function cpTrim1(p, T_, P) {
  const C_ = 0.075, H = new Map(), key = (x, y, z) => (Math.floor(x / C_) + 64) * 16384 + (Math.floor(y / C_) + 64) * 128 + Math.floor(z / C_) + 64, add = (x, y, z) => { const k = key(x, y, z), q = H.get(k); q ? q.push(x, y, z) : H.set(k, [x, y, z]); };
  let a = 0, any = 0;
  for (const [t, n] of p.tg) {
    if (t === "skt" || t === "tail") for (let i = a * 3; i < (a + n) * 3; i += 3) {
      const [u, v, w] = [p.I[i] * 3, p.I[i + 1] * 3, p.I[i + 2] * 3];
      any = 1;
      for (let f = 0; f <= 3; f++) for (let g = 0; g <= 3 - f; g++) { const s = f / 3, r = g / 3, h = 1 - s - r; add(P[u] * h + P[v] * s + P[w] * r, P[u + 1] * h + P[v + 1] * s + P[w + 1] * r, P[u + 2] * h + P[v + 2] * s + P[w + 2] * r); }
    }
    a += n;
  }
  if (!any) return;
  // bits that hang together (by place) go together: a strip of fur is not half loose
  const V_ = [], up = new Map(), at = new Map(), root = (v) => { while (up.get(v) !== v) v = up.get(v); return v; }, C = new Map();
  a = 0;
  for (const [t, n] of p.tg) {
    if (t === "fr" || t === "cage" || t === "blt") for (let i = a * 3; i < (a + n) * 3; i += 3) {
      const q = [0, 1, 2].map((k) => { const v = p.I[i + k], s = Math.round(P[v * 3] * 1000) + "," + Math.round(P[v * 3 + 1] * 1000) + "," + Math.round(P[v * 3 + 2] * 1000); at.has(s) || at.set(s, v); if (!up.has(v)) { up.set(v, v); up.set(v, root(at.get(s))); V_.push(v); } return root(v); });
      up.set(root(q[1]), root(q[0])); up.set(root(q[2]), root(q[0]));
    }
    a += n;
  }
  for (const v of V_) {
    const b = p.b[v * 3 + 2] > 127 ? p.b[v * 3] : p.b[v * 3 + 1], X = P[v * 3], Y = P[v * 3 + 1], Z = P[v * 3 + 2], r = root(v);
    if (T_[v] || Y > 1.02 || (b > 4 && b < 8) || (b > 10 && b < 14)) continue;
    let ok = 0, nr = 0;
    for (let f = -1; f < 2 && !ok; f++) for (let g = -1; g < 2 && !ok; g++) for (let h = -1; h < 2 && !ok; h++) { const q = H.get(key(X + f * C_, Y + g * C_, Z + h * C_)); if (q) for (let j = 0; j < q.length; j += 3) { const d = (q[j] - X) ** 2 + (q[j + 1] - Y) ** 2 + (q[j + 2] - Z) ** 2; if (d < 0.0056) nr = 1; if (d < 0.0016) { ok = 1; break; } } }
    const c = C.get(r) || C.set(r, { n: 0, k: 0, m: 0, y0: 9, y1: 0, v: [] }).get(r);
    c.n++; c.k += ok; c.m += nr; c.y0 = Math.min(c.y0, Y); c.y1 = Math.max(c.y1, Y); c.v.push(v);
    if (ok) T_[v] = 1;
  }
  for (const c of C.values()) if (c.k > c.n * 0.25 || (c.m > c.n * 0.4 && c.y1 - c.y0 > 0.35)) for (const v of c.v) T_[v] = 1;
}
// only: just the piece in that slot, off the body (tools/items.mjs makes the menu pictures with it)
async function cpBuild(D, s, only) {
  const kO = cpOpt(s, "outer").k,
    kH = cpOpt(s, "head").k,
    kT = cpOpt(s, "top").k,
    kR = cpOpt(s, "hair").k,
    oP = s.outer && cpPart(D, cpId("outer", s.outer)),
    O = CP_OUT[kO] || (oP && oP.out) || undefined,
    TK = (cpPart(D, "bottom" + s.bottom) || {}).waist, // tops are tucked into these
    kE = cpOpt(s, "extra").k,
    LID = CP_LID[kE],
    HOOD = LID === "hood",
    HT = s.extra && !LID ? (cpPart(D, cpId("extra", s.extra)) || {}).hat : null,
    rgb = (k) => cpHex(cpOpt(s, k).c),
    m1 = rgb("c1"),
    m2 = rgb("c2"),
    L = [];
  for (const k of ["body", "bottom", "top", "gloves", "shoes", "hair", "outer", "head", "extra", "extra2", "mask"]) {
    if (only && k !== only && (k !== "body" || !/^(head|hair|paint|top|bottom|gloves|shoes)$/.test(only))) continue;
    const id = k === "body" ? "body0" : cpId(k, s[k]),
      p = cpPart(D, id);
    if (p && p.n && (k === "bottom" || k === "outer")) cpEven(p);
    if (p && p.n) L.push({ k, id, p, t1: k === "body" ? rgb("skin") : k === "hair" && !/^nun|veil/.test(kR) ? rgb("hairc") : m1, t2: m2 });
  }
  // the Bloody Habit apron, its own accessory (apron.js), over the top and the outer layer
  if (s.apron && (!only || only === "apron")) {
    const p = cpPart(D, "apron" + s.apron);
    if (p && p.n) L.push({ k: "apron", id: "apron" + s.apron, p, t1: m1, t2: m2 });
  }
  // baby hairs along the edge of every style, but not under a nun's linen or on a shaved head
  if (!only && !/^(nunb?|veil|shaved|hawk|gas)$/.test(kR) && kH !== "gas") {
    const p = cpPart(D, "lace0");
    if (p) L.splice(L.findIndex((l) => l.k === "hair") + 1, 0, { k: "hair", id: "lace0", p, t1: rgb("hairc"), t2: m2 });
  }
  if (HOOD && !only) {
    const n = typeof CP_HELM !== "undefined" && CP_HELM.has(kE) ? 0 : (CP_FALL[kR] ?? 3), // ward_d.js: no lock hangs out of a helmet
      p = n && cpPart(D, "lace" + n);
    for (let i = L.length - 1; i >= 0; i--) if (L[i].k === "hair" && !/^nun/.test(kR)) L.splice(i, 1);
    if (p) L.push({ k: "hair", id: "lace" + n, p, t1: rgb("hairc"), t2: m2 });
  }
  // her own colours for single pieces (tint.js)
  for (const l of L)
    if (l.k !== "body" && !/^lace/.test(l.id) && CP_OWN.includes(l.k)) {
      const o = [null, cpOwn(s, l.k, 1), cpOwn(s, l.k, 2)];
      if (o[1] || o[2]) (l.own = o), (l.ar = cpAreas(D, l.id));
    }
  // ---- one picture: skin first (with everything painted on it), then each piece's cloth, dyed and bloodied
  const TL = [],
    W = 1024;
  for (const l of L)
    l.at = l.p.ti.map((i) => {
      const t = cpTile(D, i),
        e = { t, l, skin: l.k === "body", hair: 0 };
      if (!l.own) TL.push(e);
      return e;
    });
  // one picture can be main colour on one part and trim on another: a copy for each
  for (const l of L)
    if (l.own) {
      l.atc = {};
      for (let i = 0; i < l.ar.mc.length; i++) {
        const t = l.p.pal[i * 5],
          c = l.ar.mc[i];
        if (t > 250 || l.atc[t + "_" + c]) continue;
        TL.push((l.atc[t + "_" + c] = { t: l.at[t].t, l, hair: kR === "veil" && l.k === "hair" && l.p.tk[t] === "ha" ? 1 : 0, c0: c }));
      }
    }
  if (kR === "veil")
    for (const l of L)
      if (l.k === "hair" && !l.own)
        l.at.forEach((e, i) => {
          if (l.p.tk[i] === "ha") e.hair = 1;
        });
  const sol = L.map((l) => ({ t: { w: 12, h: 4 }, l, sol: 1 }));
  TL.push(...sol);
  TL.sort((a, b) => b.t.h - a.t.h);
  let x = 0,
    y = 0,
    row = 0;
  for (const e of TL) {
    const w = e.t.w + 2,
      h = e.t.h + 2;
    if (x + w > W) {
      x = 0;
      y += row;
      row = 0;
    }
    e.x = x + 1;
    e.y = y + 1;
    x += w;
    row = Math.max(row, h);
  }
  const Hh = Math.ceil((y + row) / 4) * 4,
    px = new Uint8Array(W * Hh * 4),
    am = [0, 0.34, 0.52, 0.7, 0.92][s.blood],
    hr = rgb("hairc");
  const cl = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
  for (const e of TL) {
    const { w, h } = e.t,
      T1 = e.hair ? hr : e.l.t1,
      T2 = e.l.t2;
    if (e.sol) {
      for (let j = -1; j <= h; j++)
        for (let i = -1; i <= w; i++) {
          const c = i < 4 ? [255, 255, 255] : i < 8 ? T1.map((v) => cl(v * 1.6)) : T2.map((v) => cl(v * 1.6)),
            q = ((e.y + j) * W + e.x + i) * 4;
          px[q] = c[0];
          px[q + 1] = c[1];
          px[q + 2] = c[2];
          px[q + 3] = 255;
        }
      continue;
    }
    let { c, m } = e.t;
    const ov = [];
    if (e.skin)
      for (const [k, i] of [
        ["bottom", s.bottom],
        ["shoes", s.shoes],
        ["top", s.top],
        ["gloves", s.gloves],
        ["hair", s.hair],
        ["head", s.head],
        ["extra", s.extra],
      ]) {
        if (only && k !== only) continue;
        const p = cpPart(D, cpId(k, i));
        // hair needs roots: paint the scalp under it, so no skin shows through a parting or a bun
        const q = k === "hair" && p && !only ? cpPart(D, "lace0") || (p.ov ? p : cpPart(D, "hair7")) : p;
        if (!q || !q.ov) continue;
        const wo = CP_OWN.includes(k) && !/^(head|hair)$/.test(k) ? [null, cpOwn(s, k, 1), cpOwn(s, k, 2)] : null;
        let t = cpTile(D, q.ov[0]),
          dy = q.ov[3];
        if (wo && (wo[1] || wo[2])) (t = { w: t.w, h: t.h, m: t.m, c: cpDyeOv(t, cpAreas(D, cpId(k, i)), wo, m1, m2, dy) }), (dy = 0);
        ov.push([t, q.ov[1], q.ov[2], dy, q !== p ? (/^(shaved|hawk)$/.test(kR) ? 0.95 : 1) : 0]);
      }
    const o = new Uint8Array(w * h * 4);
    for (let i = 0, n = w * h * 4; i < n; i += 4) {
      const w1 = m[i] / 255,
        w2 = m[i + 1] / 255,
        w0 = Math.max(0, 1 - w1 - w2),
        g = c[i] * 0.0078431,
        f = g > 1 ? 1 + (g - 1) * 0.4 : g;
      for (let k = 0; k < 3; k++) o[i + k] = cl(c[i + k] * w0 + (w1 * T1[k] + w2 * T2[k]) * f);
      o[i + 3] = c[i + 3] > 107 && !(only && e.skin && only !== "head") ? 255 : 0;
    }
    if (e.l.own && !e.skin) cpDye(e.t, o, e.l.ar, e.c0, e.l.own, T1, T2, e.hair);
    for (const [t, ox, oy, dy, root] of ov)
      for (let j = 0; j < t.h; j++) {
        let a = ((oy + j) * w + ox) * 4,
          q = j * t.w * 4;
        for (let i = 0; i < t.w; i++, a += 4, q += 4) {
          const k = t.c[q + 3] / 255;
          if (k < 0.02) continue;
          if (only && k > 0.3) o[a + 3] = 255;
          if (root) {
            // a shaved head keeps its stubble: thin, and never the same twice
            const kr = root < 1 ? k * root * (0.72 + 0.28 * Math.sin(i * 12.9 + j * 78.2)) : Math.min(1, k * 1.25);
            for (let z = 0; z < 3; z++) o[a + z] += (hr[z] * 0.7 - o[a + z]) * kr;
            continue;
          }
          if (dy) {
            // stockings, lace and net take the dye like any other cloth
            const w1 = t.m[q] / 255,
              w2 = t.m[q + 1] / 255,
              w0 = Math.max(0, 1 - w1 - w2);
            for (let z = 0; z < 3; z++) o[a + z] += (cl(t.c[q + z] * (w0 + (w1 * m1[z] + w2 * m2[z]) * 0.0078431)) - o[a + z]) * k;
          } else for (let z = 0; z < 3; z++) o[a + z] += (t.c[q + z] - o[a + z]) * k;
        }
      }
    if (am)
      for (let i = 0, n = w * h * 4; i < n; i += 4) {
        const b = m[i + 2] / 255 - (1 - am);
        if (b <= 0) continue;
        const k = Math.min(1, b * 9) * 0.95,
          d = Math.min(1, b * 2.6),
          v = 0.75 + (0.5 * c[i]) / 255;
        o[i] += ((42 + 34 * d) * v - o[i]) * k;
        o[i + 1] += ((4 + 1 * d) * v - o[i + 1]) * k;
        o[i + 2] += ((7 + 3 * d) * v - o[i + 2]) * k;
      }
    for (let j = -1; j <= h; j++) {
      const jj = clamp(j, 0, h - 1);
      for (let i = -1; i <= w; i++) {
        const a = (jj * w + clamp(i, 0, w - 1)) * 4,
          q = ((e.y + j) * W + e.x + i) * 4;
        px[q] = o[a];
        px[q + 1] = o[a + 1];
        px[q + 2] = o[a + 2];
        px[q + 3] = o[a + 3];
      }
    }
  }
  const tex = new T3.DataTexture(px, W, Hh, T3.RGBAFormat);
  tex.magFilter = T3.NearestFilter;
  tex.minFilter = T3.NearestMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  await cpNap();
  // ---- shapes. Whatever lies under something else is cut away, and what is left near an edge is drawn in a little
  const bit = (a, i) => (a[i >> 3] >> (i & 7)) & 1,
    lay = L.map((l) => l.p),
    out = [];
  let tail = null;
  const tagR = (p, f) => {
    let a = 0;
    for (const [t, n] of p.tg) {
      f(t, a, a + n);
      a += n;
    }
  };
  const cz = -0.0137;
  if (O) {
    const l = L.find((l) => l.k === "outer");
    tagR(l.p, (t, a, b) => {
      if (t !== "tail") return;
      tail = tail || new Float32Array(72 * 26).fill(9);
      const v = (i) => {
        const j = l.p.I[i] * 3;
        return [l.p.P[j], l.p.P[j + 1], l.p.P[j + 2]];
      };
      for (let i = a; i < b; i++) {
        const A_ = v(i * 3),
          B_ = v(i * 3 + 1),
          C_ = v(i * 3 + 2);
        for (let u = 0; u <= 6; u++)
          for (let w = 0; w <= 6 - u; w++) {
            const f = u / 6,
              g = w / 6,
              h = 1 - f - g,
              X = A_[0] * h + B_[0] * f + C_[0] * g,
              Y = A_[1] * h + B_[1] * f + C_[1] * g,
              Z = A_[2] * h + B_[2] * f + C_[2] * g - cz,
              q = clamp((Y / 0.04) | 0, 0, 25) * 72 + ((((Math.atan2(X, Z) / 6.28319 + 1) * 72) | 0) % 72),
              r = Math.hypot(X, Z);
            if (r < tail[q]) tail[q] = r;
          }
      }
    });
  }
  let nv = 0,
    ni = 0;
  const skinless = [];
  const low = L.some((l) => l.id === "top29"); // its roll neck ends well under her chin
  const fMask = typeof CP_FMASK === "undefined" ? 0 : CP_FMASK[cpOpt(s, "mask").k]; // ward_d.js
  // an eye patch, threads or teeth do not stick out of a mask that covers them
  const noFace = fMask && cpOpt(s, "mask").k !== "cagemask" && (kH === "patch" || (/^(stitch|grin)$/.test(kH) && cpOpt(s, "mask").k !== "brokendoll"));
  const noBrow = !only && typeof FP_BROW !== "undefined" && FP_BROW.test(cpOpt(s, "paint").k); // facepaint.js
  L.forEach((l, li) => {
    const p = l.p,
      n = p.n,
      P = p.P.slice(),
      hide = new Uint8Array(n),
      near = new Uint8Array(n);
    if (l.k === "body") {
      const f = cpPart(D, "head" + s.head);
      if (f && f.dj) for (let i = 0; i < f.dj.length; i++) for (let k = 0; k < 3; k++) P[f.dj[i] * 3 + k] += f.dv[i * 3 + k] / 16000;
    }
    for (const u of L) {
      const h = u.p.hd[l.id];
      if (!h || (TK && u.k === "top" && l.k === "bottom")) continue;
      const a = h[0] ? (h.a = h.a || b64(h[0], Uint8Array)) : null,
        c = h[1] ? (h.c = h.c || b64(h[1], Uint8Array)) : null,
        // a leg is never cut away under something that swings open
        sw = u.p.tg.some((t) => t[0] === "skt" || t[0] === "tail");
      for (let i = 0; i < n; i++) {
        if (a && bit(a, i) && !(sw && p.P[i * 3 + 1] < 0.86) && !(u.k === "top" && l.k === "body" && p.P[i * 3 + 1] > (low ? 1.37 : 1.415))) hide[i] = 1;
        if (c && bit(c, i)) near[i] = 1;
      }
    }
    const d = l.k === "body" ? 0.005 : 0.0042,
      lift = /^lace[1-3]/.test(l.id) ? 0 : { bottom: 0.006, top: 0.0075, outer: 0.014, apron: 0.019, gloves: 0.0045, shoes: 0.0085, hair: 0.004 }[l.k] || 0;
    // cloth sits on her, not in her
    if (lift) for (let i = 0; i < n * 3; i++) P[i] += (p.N[i] / 127) * lift;
    for (let i = 0; i < n; i++) if (near[i]) for (let k = 0; k < 3; k++) P[i * 3 + k] -= (p.N[i * 3 + k] / 127) * d;
    // some of the older styles start lower on her forehead: the baby hairs go down with them, and out, because the forehead does
    if (l.id === "lace0") {
      const dy = { crop: 0.016, tail: 0.006, bun: 0.006 }[kR] || 0;
      for (let i = 0; dy && i < n; i++) {
        const X = P[i * 3],
          Z = P[i * 3 + 2] - 0.05,
          r = Math.hypot(X, Z);
        P[i * 3 + 1] -= dy;
        P[i * 3] += (X / r) * dy * 0.45;
        P[i * 3 + 2] += (Z / r) * dy * 0.45;
      }
    }
    // a catsuit was cut from her whole skin, up to under her chin: it ends half way up her neck, close to it
    const chin = new Uint8Array(l.k === "top" ? n : 0), top_ = l.id === "top29" ? 1.396 : 1.428;
    if (l.k === "top")
      tagR(p, (t, a, b) => {
        if (t !== "sh" && t !== "fr") return;
        for (let i = a * 3; i < b * 3; i++) {
          const j = p.I[i], X = P[j * 3], Y = P[j * 3 + 1], Z = P[j * 3 + 2] - 0.025, r = Math.hypot(X, Z), m = t === "fr" ? 0.069 : 0.063;
          // in front of her throat nothing stands out like a shelf
          if (Y > 1.4 && Y < 1.45 && Z > 0 && r > m && r < (t === "fr" ? 0.1 : 0.14) && !chin[j]) (P[j * 3] = (X / r) * m), (P[j * 3 + 2] = (Z / r) * m + 0.025);
          if (t === "fr" || chin[j] || Y < top_ || r > 0.14) continue;
          chin[j] = 1;
          P[j * 3 + 1] = top_;
          if (r > 0.061) (P[j * 3] = (X / r) * 0.061), (P[j * 3 + 2] = (Z / r) * 0.061 + 0.025);
        }
      });
    // the ushanka sat a size too big on her
    if (l.k === "extra" && kE === "ushanka")
      for (let i = 0; i < n; i++) (P[i * 3] *= 0.92), (P[i * 3 + 1] = 1.61 + (P[i * 3 + 1] - 1.61) * 0.93 - 0.006), (P[i * 3 + 2] = 0.012 + (P[i * 3 + 2] - 0.012) * 0.92);
    // skirts stay inside a coat
    if (tail && l.k === "bottom")
      tagR(p, (t, a, b) => {
        if (t !== "skt" && t !== "fr") return;
        const S = new Set(p.I.subarray(a * 3, b * 3));
        for (const i of S) {
          const X = P[i * 3],
            Y = P[i * 3 + 1],
            Z = P[i * 3 + 2] - cz,
            r = Math.hypot(X, Z),
            A_ = (((Math.atan2(X, Z) / 6.28319 + 1) * 72) | 0) % 72,
            q = clamp((Y / 0.04) | 0, 0, 25);
          let m = 9;
          for (let u = -1; u < 2; u++) for (let v = 0; v < 2; v++) m = Math.min(m, tail[clamp(q + v, 0, 25) * 72 + ((A_ + u + 72) % 72)]);
          m -= 0.014;
          if (m < 8 && r > m) {
            const f = Math.max(m, 0.05) / r;
            P[i * 3] = X * f;
            P[i * 3 + 2] = Z * f + cz;
          }
        }
      });
    if (l.k === "extra2" && O && (O.in || kO === "cape") && cpOpt(s, "extra2").k !== "iron") {
      const e = kO === "cape" ? 0.018 : 0.011;
      for (let i = 0; i < n; i++) {
        const X = P[i * 3],
          Z = P[i * 3 + 2] - cz,
          r = Math.hypot(X, Z) || 1;
        P[i * 3] += (X / r) * e;
        P[i * 3 + 2] += (Z / r) * e;
      }
    }
    if (LID === "open" && l.k === "hair" && !/^(buns|bun|hawk|whip)$/.test(kR)) cpPress(P, n, 0.013, 0.12);
    // hair goes up inside a hat: what is above the band is tucked in, and nothing pokes through the crown
    let tuck = null;
    if (HT && l.k === "hair") {
      tuck = new Uint8Array(n);
      const [hy, hs, hz, rx, rz] = HT;
      for (let i = 0; i < n; i++) {
        const X = P[i * 3],
          Y = P[i * 3 + 1],
          Z = P[i * 3 + 2] - hz,
          up = Y - hy - hs * Z;
        if (up > 0.012) tuck[i] = 1;
        // and below the band it swells out slowly, so nothing comes through a brim
        if (up > -0.05) {
          const e = Math.hypot(X / rx, Z / rz) / (0.95 + Math.max(0, -0.004 - up) * 5);
          if (e > 1) {
            P[i * 3] = X / e;
            P[i * 3 + 2] = Z / e + hz;
          }
          if (up > 0.03) P[i * 3 + 1] = Y - (up - 0.03);
        }
      }
    }
    // a veil is worn alone: whatever hair was drawn with it stays off
    const bare = kR === "veil" && l.k === "hair" && p.tk ? (v) => p.tk[p.pal[p.c[v] * 5]] === "ha" || (P[v * 3 + 2] > 0.052 && P[v * 3 + 1] < 1.69 && Math.abs(P[v * 3]) < 0.1) : null;
    const keep = [],
      kn = [],
      both = []; // a part tagged "one" is worn on her left side only
    // a chain round her neck shows in front, not through the shoulders of a jacket
    const under = l.k === "extra2" && cpOpt(s, "extra2").k === "cross" && /^(oxblood|moto|spiker|fur|gunfur)$/.test(kO);
    tagR(p, (t, a, b) => {
      if (O && l.k === "top" && (O.drop.includes(t) || (O.puff && t === "slv" && kT === "puff"))) return;
      if (O && l.k === "bottom" && t === "pch" && tail) return;
      if (s.gloves && cpOpt(s, "gloves").k === "box" && l.k === "top" && t === "slv" && kT !== "puff") return;
      for (let i = a * 3; i < b * 3; i += 3) {
        const u = p.I[i],
          v = p.I[i + 1],
          w = p.I[i + 2];
        if (hide[u] && hide[v] && hide[w]) continue;
        if (bare && (bare(u) || bare(v) || bare(w))) continue;
        if (chin.length && chin[u] && chin[v] && chin[w]) continue;
        if (t === "kn" && !only) {
          kn.push(u, v, w); // what sits on the hand itself goes with the real hand (hands.js), not with the fist that is sculpted on the body
          continue;
        }
        if (TK && l.k === "top" && P[u * 3 + 1] < TK && P[v * 3 + 1] < TK && P[w * 3 + 1] < TK) continue;
        if (tuck && tuck[u] && tuck[v] && tuck[w]) continue;
        if (l.k === "hair" && (kH === "gas" || kH === "lace" || fMask) && t === "hair") {
          const X = (P[u * 3] + P[v * 3] + P[w * 3]) / 3,
            Y = (P[u * 3 + 1] + P[v * 3 + 1] + P[w * 3 + 1]) / 3,
            Z = (P[u * 3 + 2] + P[v * 3 + 2] + P[w * 3 + 2]) / 3;
          if (Math.abs(X) < 0.088 && Z > CP_EYE[1] && Y < CP_EYE[0] + (fMask || (kH === "gas" ? 0.04 : 0.055))) continue;
        }
        if (noFace && l.k === "head" && p.pal[p.c[u] * 5] > 2) continue;
        if (noBrow && l.k === "head" && p.tk[p.pal[p.c[u] * 5]] === "br") continue;
        if (under && P[u * 3 + 1] > 1.2 && (Math.max(Math.abs(P[u * 3]), Math.abs(P[v * 3]), Math.abs(P[w * 3])) > 0.085 || P[u * 3 + 2] < 0.04)) continue;
        keep.push(u, v, w);
        if (t !== "one") both.push(u, v, w);
      }
    });
    const mir = l.k === "shoes" || l.k === "gloves",
      mp = new Int32Array(n).fill(-1);
    let c = 0;
    for (const i of keep) if (mp[i] < 0) mp[i] = c++;
    out.push({ l, P, mp, c, keep, both, mir, li, kn });
    nv += c * (mir ? 2 : 1);
    ni += keep.length + (mir ? both.length : 0);
  });
  if (!only) {
    LAYR.dress(out, s, D.g.parts.body0.bones);
    ni = out.reduce((n, e) => n + e.keep.length + (e.mir ? e.both.length : 0), 0);
    if (typeof window !== "undefined" && window.cpShow) window._lay = { out, bones: D.g.parts.body0.bones };
    // hair lies on what she wears, not in it, and a skirt hangs outside her boots
    cpClear(out, (e) => e.l.k === "hair", (t) => t === "hair", (e) => /^(top|outer|bottom)$/.test(e.l.k), 0.013, 0.72, 1.5);
    cpDrape(out);
    cpClear(out, (e) => e.l.k === "bottom", (t) => t === "skt" || t === "fr", (e) => e.l.k === "shoes", 0.022, 0, 0.95);
    cpClear(out, (e) => e.l.k === "outer", (t) => t === "tail", (e) => e.l.k === "shoes", 0.02, 0, 0.95);
    // coat tails and capes hang outside whatever is round her hips
    cpClear(out, (e) => e.l.k === "outer", (t) => t === "tail", (e) => e.l.k === "bottom" || e.l.k === "body", kO === "cape" ? 0.026 : 0.014, 0.35, 0.97);
    // and a coat hangs outside the skirt under it
    if (out.some((e) => e.l.k === "bottom" && e.l.p.tg.some((t) => t[0] === "skt"))) cpClear(out, (e) => e.l.k === "outer", (t) => t === "tail", (e) => e.l.k === "bottom", 0.016, 0, 0.97);
  }
  const g = new T3.BufferGeometry(),
    VP = new Float32Array(nv * 3),
    VN = new Int8Array(nv * 3),
    VC = new Uint8Array(nv * 4),
    VU = new Uint16Array(nv * 2),
    BI = new Uint8Array(nv * 2),
    BW = new Uint8Array(nv * 2),
    TG = new Uint8Array(nv), // what hangs loose: 1 skirts and coat tails, 2 hair
    LY = new Uint8Array(nv), // how much room (mm) it keeps from her legs: a coat lies over the skirt
    two = out.some((e) => e.l.k === "bottom" && e.l.p.tg.some((t) => t[0] === "skt")), // a skirt under a coat: the coat keeps well off it
    SV = new Uint8Array(nv), // a wide sleeve that hangs from her arm: 1 the left one, 2 the right one
    IX = nv < 65536 ? new Uint16Array(ni) : new Uint32Array(ni);
  // a tight closed dress is lined: what is of her thigh above the knee is dark under it, so nothing pale flashes through when she runs
  const hoops = L.some((l) => l.k === "bottom" && l.id === cpId("bottom", CP.slots.find((z) => z.k === "bottom").opts.findIndex((z) => z.k === "cagehoop")));
  const lined = L.some((l) => l.k === "bottom" && l.id === cpId("bottom", CP.slots.find((z) => z.k === "bottom").opts.findIndex((z) => z.k === "mermaid"))), kneeY = D.g.parts.body0.bones[B.llL].h[1];
  let o = 0,
    q = 0;
  for (const e of out)
    for (let m = 0; m < (e.mir ? 2 : 1); m++) {
      const p = e.l.p,
        sg = m ? -1 : 1;
      if (!e.loose) {
        const T_ = (e.loose = new Uint8Array(p.n));
        tagR(p, (t, a, b) => {
          const z = e.l.k === "hair" ? 2 : t === "skt" || t === "tail" ? 1 : 0;
          if (z) for (let i = a * 3; i < b * 3; i++) T_[p.I[i]] = z;
        });
        if (e.l.k === "bottom" || e.l.k === "outer") cpTrim1(p, T_, e.P);
        if ((e.l.k === "top" || e.l.k === "outer") && typeof clBag === "function") e.bag = clBag(p, e.P, D.g.parts.body0.bones);
      }
      for (let i = 0; i < p.n; i++) {
        const j = e.mp[i];
        if (j < 0) continue;
        const v = o + j,
          c = p.c[i] * 5 + 1;
        TG[v] = e.loose[i];
        if (e.bag) SV[v] = e.bag[i];
        LY[v] = e.l.k !== "outer" ? (hoops ? 26 : 11) : two ? 30 : 20;
        VP[v * 3] = e.P[i * 3] * sg;
        VP[v * 3 + 1] = e.P[i * 3 + 1];
        VP[v * 3 + 2] = e.P[i * 3 + 2];
        VN[v * 3] = p.N[i * 3] * sg;
        VN[v * 3 + 1] = p.N[i * 3 + 1];
        VN[v * 3 + 2] = p.N[i * 3 + 2];
        for (let k = 0; k < 4; k++) VC[v * 4 + k] = p.pal[c + k];
        const t = p.pal[c - 1],
          own = e.l.own,
          mc = own ? e.l.ar.mc[p.c[i]] : 0;
        let u, w;
        // 252: her own skin. An open shoe brings a foot that stands the way its heel makes it stand
        const sk = t === 252 && TL.find((z) => z.skin);
        if (sk) {
          u = sk.x + 0.5 + p.U[i * 2] * (sk.t.w - 1);
          w = sk.y + 0.5 + p.U[i * 2 + 1] * (sk.t.h - 1);
        } else if (own && t > 250 && (own[mc] || (mc && e.l.ar.tip && own[2]))) {
          // solid parts carry their colour in the points themselves
          const s_ = sol[e.li],
            T_ = t === 254 ? e.l.t1 : t === 253 ? e.l.t2 : null,
            tp = e.l.ar.tip && own[2] ? e.l.ar.tip[i] : 0;
          u = s_.x + 2;
          w = s_.y + 2;
          for (let k = 0; k < 3; k++) {
            const a = own[mc] ? own[mc][k] * e.l.ar.k[p.c[i]] : T_ ? (T_[k] * 1.6 * p.pal[c + k]) / 255 : p.pal[c + k];
            VC[v * 4 + k] = Math.min(255, a + (tp ? (own[2][k] - a) * tp : 0));
          }
        } else if (t > 250) {
          const s_ = sol[e.li];
          u = s_.x + (255 - t) * 4 + 2;
          w = s_.y + 2;
        } else {
          const a = own ? e.l.atc[t + "_" + mc] : e.l.at[t];
          u = a.x + 0.5 + p.U[i * 2] * (a.t.w - 1);
          w = a.y + 0.5 + p.U[i * 2 + 1] * (a.t.h - 1);
        }
        VU[v * 2] = (u / W) * 65535;
        VU[v * 2 + 1] = (w / Hh) * 65535;
        if (lined && e.l.k === "body" && (p.b[i * 3] === B.ulL || p.b[i * 3] === B.ulR) && e.P[i * 3 + 1] > kneeY - 0.02) for (let k = 0; k < 3; k++) VC[v * 4 + k] *= 0.13;
        const b0 = p.b[i * 3],
          b1 = p.b[i * 3 + 1];
        BI[v * 2] = m ? CP_MB[b0] : b0;
        BI[v * 2 + 1] = m ? CP_MB[b1] : b1;
        BW[v * 2] = p.b[i * 3 + 2];
        BW[v * 2 + 1] = 255 - p.b[i * 3 + 2];
      }
      const K = m ? e.both : e.keep;
      for (let i = 0; i < K.length; i += 3) {
        IX[q++] = o + e.mp[K[i]];
        IX[q++] = o + e.mp[K[i + (m ? 2 : 1)]];
        IX[q++] = o + e.mp[K[i + (m ? 1 : 2)]];
      }
      o += e.c;
    }
  for (const e of out)
    if (e.kn.length) {
      // where it lies at rest on her left hand. The bones are the hand's own: 0 palm, then three for each finger, then the thumb
      const p = e.l.p,
        n = e.kn.length,
        H_ = (g.kn = { p: new Float32Array(n * 3), n: new Float32Array(n * 3), c: new Uint8Array(n * 4), u: new Float32Array(n * 2), bi: new Float32Array(n * 2), bw: new Float32Array(n * 2) });
      e.kn.forEach((i, j) => {
        const c = p.c[i] * 5,
          t = p.pal[c];
        for (let k = 0; k < 3; k++) (H_.p[j * 3 + k] = e.P[i * 3 + k]), (H_.n[j * 3 + k] = p.N[i * 3 + k] / 127);
        for (let k = 0; k < 4; k++) H_.c[j * 4 + k] = p.pal[c + 1 + k];
        const a = t > 250 ? sol[e.li] : e.l.at[t];
        H_.u[j * 2] = (t > 250 ? a.x + (255 - t) * 4 + 2 : a.x + 0.5 + p.U[i * 2] * (a.t.w - 1)) / W;
        H_.u[j * 2 + 1] = (t > 250 ? a.y + 2 : a.y + 0.5 + p.U[i * 2 + 1] * (a.t.h - 1)) / Hh;
        for (let k = 0; k < 2; k++) (H_.bi[j * 2 + k] = p.b[i * 3 + k]), (H_.bw[j * 2 + k] = k ? 1 - p.b[i * 3 + 2] / 255 : p.b[i * 3 + 2] / 255);
      });
    }
  const at = (n, a, k, z) => g.setAttribute(n, new T3.BufferAttribute(a, k, z));
  at("position", VP, 3);
  at("normal", VN, 3, true);
  at("acol", VC, 4, true);
  at("uv", VU, 2, true);
  at("bi", BI, 2);
  at("bw", BW, 2, true);
  g.setIndex(new T3.BufferAttribute(IX, 1));
  let lo = 9;
  for (let i = 1; i < VP.length; i += 3) if (VP[i] < lo) lo = VP[i];
  g.lo = lo;
  g.tag = TG;
  g.lay = LY;
  g.slv = SV.some((v) => v) ? SV : null;
  g.computeBoundingSphere();
  if (!only && typeof addLips === "function") {
    const q = LIP_MASK[cpOpt(s, "mask").k];
    const lo_ = LIP_HEAD[kH] && cpOwn(s, "lips", 1);
    if (q !== 0) addLips(g, lo_ ? lipOwn(lo_, rgb("skin")) : LIP_HEAD[kH], out[0].c, q);
  }
  const fp = !only && s.paint && typeof faceMap === "function" ? faceMap(g, s, out[0]) : null; // facepaint.js
  if (!only) fixHands(g, D.g.parts.body0.bones, "~");
  const hp = s.hprint ? cpOpt(s, "hprint").k : "", hl = rgb("hairc");
  return { tex, g, bones: D.g.parts.body0.bones, fp, hp, hl: Math.max(0.03, ((hl[0] * 0.3 + hl[1] * 0.59 + hl[2] * 0.11) / 255) * 0.8) };
}
const CP_EYE = [1.536, 0.083],
  cpWait = {},
  cpAge = [];
function loadCustom(s) {
  const spec = typeof s === "string" ? cpParse(s) : s && cpFix(s);
  if (!spec) return Promise.reject(Error("bad code"));
  const k = "~" + cpCode(spec);
  if (A[k]) {
    const i = cpAge.indexOf(k);
    if (i >= 0) cpAge.push(...cpAge.splice(i, 1));
    return Promise.resolve(A[k]);
  }
  return (
    cpWait[k] ||
    (cpWait[k] = cpFiles()
      .then((D) => cpBuild(D, spec))
      .then((a) => {
        delete cpWait[k];
        A[k] = a;
        cpAge.push(k);
        cpTrim(k);
        return a;
      })
      .catch((e) => {
        delete cpWait[k];
        throw e;
      }))
  );
}
// trying on clothes makes a lot of girls; forget the ones nobody is wearing
function cpTrim(cur) {
  for (let i = 0; i < cpAge.length && cpAge.length > 12;) {
    const k = cpAge[i];
    if (k === cur || (RG && RG.k === k) || EN.some((e) => (e.rig && e.rig.k === k) || (e.cfg && e.cfg.c && "~" + e.cfg.c === k))) {
      i++;
      continue;
    }
    cpAge.splice(i, 1);
    A[k].g.dispose();
    A[k].tex.dispose();
    delete A[k];
    for (const q in _parts)
      if (q.startsWith(k)) {
        _parts[q].dispose();
        delete _parts[q];
      }
  }
}
// what is tied up high and swings on its own. Long loose hair needs nothing here: it moves with cloth.js
const CP_TL = { tail: 4, twins: 2, bob: 2 };
const cpTails = (c) => {
  const s = cpParse(c),
    k = s && CP_TL[cpOpt(s, "hair").k];
  if (!s || k === undefined || CP_LID[cpOpt(s, "extra").k] === "hood") return [];
  const h = cpHex(cpOpt(s, "hairc").c).map((v) => (v / 255) * 1.05);
  // they start at the tie of her own style
  const u = cpOpt(s, "hair").k === "twins" ? [0.86, 0.046, 0] : [1, 0, 0];
  return GIRLS[k].tl.filter((t) => t.b === HD_).map((t) => ({ ...t, c: h, o: [t.o[0] * u[0], t.o[1] + u[1], t.o[2]] }));
};
// what another player says she is wearing: checked, and not allowed to change faster than we can sew
const cpNetL = new Map(),
  cpNet = (id, c) => {
    c = cpParse(c) ? c : "";
    const o = cpNetL.get(id),
      t = Date.now();
    if (o && o.c !== c && t - o.t < 2500) return o.c;
    if (!o || o.c !== c) {
      if (cpNetL.size > 200) cpNetL.clear();
      cpNetL.set(id, { c, t });
    }
    return c;
  };

// girls of our own who are sewn from the same pieces, once, and kept
const CP_BAKED = {
  ash_3: { head: "patch", hair: "side", hairc: "bonewhite", skin: "fair", top: "cropslip", outer: "trench", bottom: "shroud", gloves: "wrap", shoes: "slouch", extra2: "beads", c1: "oldlinen", c2: "driedblood", blood: 3, outer_1: "bone" },
  ash_2: { head: "patch", hair: "tail", hairc: "bonewhite", skin: "fair", top: "lamel", outer: "boards", bottom: "medals", gloves: "gaunt", shoes: "iron", extra: "oni", mask: "bonejaw", c1: "soot", c2: "openvein", blood: 1 },
  ash: { head: "patch", hair: "side", hairc: "bonewhite", skin: "fair", top: "wraps", outer: "furisode", bottom: "hakama", gloves: "wrap", shoes: "ankle", c1: "soot", c2: "driedblood", blood: 2 },
  fang_3: { head: "grin", hair: "part", skin: "porcelain", top: "fishtop", outer: "bite", bottom: "flares", gloves: "razorarm", shoes: "spiked", extra: "fedora", extra2: "razors", c1: "soot", c2: "bone", blood: 1 },
  fang_2: { head: "grin", hair: "bun", skin: "porcelain", top: "slip", outer: "furisode", bottom: "garter", gloves: "bangles", shoes: "strappy", extra: "pins", c1: "openvein", c2: "bone", blood: 1 },
  fang: { head: "grin", hair: "part", skin: "porcelain", top: "bustier", outer: "spiker", bottom: "stripes", gloves: "black", shoes: "needle", extra2: "fan", c1: "soot", c2: "driedblood", blood: 2 },
  spine_3: { head: "paper", hair: "part", skin: "porcelain", top: "grown", outer: "hornyoke", bottom: "mermaid", gloves: "latexg", shoes: "needle", extra: "ram", extra2: "hands", c1: "coal", c2: "bruise", blood: 0, bottom_1: "soot" },
  spine_2: { head: "paper", hair: "part", skin: "porcelain", top: "flayed", outer: "none", bottom: "chaps", gloves: "clawarm", shoes: "greave", extra: "crest", extra2: "spikes", c1: "driedblood", c2: "openvein", blood: 2 },
  spine: { head: "paper", hair: "part", skin: "porcelain", top: "ringsuit", outer: "none", bottom: "grown", gloves: "talon", shoes: "bone", extra: "bladecrown", extra2: "spine", c1: "soot", c2: "soot", blood: 0 },
  knox_3: { head: "brute", hair: "tail", skin: "fair", top: "plate", outer: "spiker", bottom: "laceleg", gloves: "gaunt", shoes: "iron", extra: "horns", extra2: "spikechoker", c1: "coal", c2: "driedblood", blood: 1 },
  knox_2: { head: "brute", hair: "tail", skin: "fair", top: "crop", outer: "pimp", bottom: "silkpants", gloves: "chainarm", shoes: "fight", extra: "horns", extra2: "cuban", c1: "openvein", c2: "gold", blood: 1, bottom_1: "soot", top_1: "soot" },
  knox: { head: "brute", hair: "tail", skin: "fair", top: "crop", outer: "none", bottom: "shorts", gloves: "box", shoes: "fight", extra: "horns", extra2: "chainrig", c1: "openvein", c2: "soot", blood: 2 },
  riot_3: { head: "stitch", hair: "nunb", skin: "grey", top: "bladebra", outer: "sidecape", bottom: "slit", gloves: "wirearm", shoes: "needle", extra: "halo", extra2: "cross", c1: "soot", c2: "driedblood", blood: 1 },
  riot_2: { head: "stitch", hair: "nunb", skin: "grey", top: "rubber", outer: "ripper", bottom: "latexmini", gloves: "clawarm", shoes: "cuffed", extra2: "chain", c1: "driedblood", c2: "soot", blood: 3, outer_1: "driedblood" },
  riot: { head: "stitch", hair: "nun", skin: "grey", top: "habit", outer: "apron", bottom: "garter", gloves: "rubber", shoes: "latexhigh", extra2: "cross", c1: "soot", c2: "bone", blood: 3, outer_1: "oldlinen", shoes_1: "openvein" },
  mask_3: { head: "gas", hair: "crop", skin: "fair", top: "strait", outer: "none", bottom: "fishnets", gloves: "none", shoes: "straps", extra2: "chainrig", c1: "bone", c2: "soot", blood: 2, shoes_1: "soot", bottom_1: "soot" },
  mask_2: { head: "gas", hair: "crop", skin: "fair", top: "latex", outer: "plague", bottom: "latexmini", gloves: "rubber", shoes: "sixstrap", extra: "widebrim", c1: "coal", c2: "driedblood", blood: 2 },
  mask: { head: "gas", hair: "crop", skin: "fair", top: "harness", outer: "bomber", bottom: "chaps", gloves: "black", shoes: "straps", extra2: "tanks", c1: "soot", c2: "rust", blood: 2 },
  vesper_3: { head: "priest", hair: "blunt", skin: "porcelain", top: "ringsuit", outer: "oxblood", bottom: "latexmini", gloves: "latexg", shoes: "latexhigh", extra: "peaked", extra2: "cross", c1: "soot", c2: "driedblood", blood: 1, outer_1: "openvein" },
  vesper_2: { head: "lace", hair: "blunt", skin: "porcelain", top: "corset", outer: "negligee", bottom: "mermaid", gloves: "opera", shoes: "strappy", extra: "cocktail", extra2: "choker", mask: "veil", c1: "soot", c2: "midnight", blood: 0 },
  vesper: { head: "priest", hair: "blunt", skin: "porcelain", top: "keyhole", outer: "count", bottom: "slit", gloves: "lace", shoes: "laced", extra2: "cross", c1: "soot", c2: "driedblood", blood: 1 },
  ribs_3: { head: "hollow", hair: "side", skin: "porcelain", top: "bones", outer: "marrow", bottom: "chaps", gloves: "bone", shoes: "bone", c1: "soot", c2: "bone", blood: 1, shoes_2: "silver" },
  ribs_2: { head: "hollow", hair: "bun", skin: "porcelain", top: "bustier", outer: "negligee", bottom: "lacegown", gloves: "netg", shoes: "strappy", extra: "bladecrown", extra2: "pearlspike", c1: "soot", c2: "bruise", blood: 1 },
  ribs: { head: "hollow", hair: "side", skin: "porcelain", top: "ribcage", outer: "moto", bottom: "laceleg", gloves: "cuffs", shoes: "pumps", extra2: "choker", c1: "soot", c2: "openvein", blood: 1, outer_1: "driedblood" },
  encore: { head: "priest", hair: "twins", hairc: "blood", skin: "fair", top: "latex", outer: "none", bottom: "cancan", gloves: "latexg", shoes: "lacehigh", extra: "bunny", extra2: "choker", c1: "soot", c2: "openvein", blood: 1, extra_1: "soot" },
  encore_2: { head: "priest", hair: "twins", hairc: "blood", skin: "fair", top: "corset", outer: "tails", bottom: "showgirl", gloves: "cuffs", shoes: "latexhigh", extra: "tophat", extra2: "pearls", c1: "openvein", c2: "soot", blood: 0 },
  encore_3: { head: "priest", hair: "twins", hairc: "blood", skin: "fair", top: "ringsuit", outer: "fur", bottom: "fishnets", gloves: "opera", shoes: "cage", extra: "halo", extra2: "bladechains", c1: "soot", c2: "bone", blood: 1, outer_1: "white" },
  ribs_4: { head: "hollow", hair: "side", skin: "porcelain", top: "ribcage", outer: "hornyoke", bottom: "slit", gloves: "talon", shoes: "greave", extra: "halo", c1: "oldlinen", c2: "openvein", blood: 0, bottom_1: "white", top_1: "soot" },
  vesper_4: { head: "priest", hair: "hime", skin: "porcelain", top: "ribcage", outer: "ripper", bottom: "garter", gloves: "clawarm", shoes: "greave", extra: "widebrim", extra2: "razors", c1: "soot", c2: "driedblood", blood: 0 },
  spine_4: { head: "paper", hair: "part", skin: "porcelain", top: "harness", outer: "sidecape", bottom: "medals", gloves: "wirearm", shoes: "cage", extra: "devilhorns", extra2: "choker", c1: "soot", c2: "openvein", blood: 0, outer_1: "openvein" },
  mask_4: { head: "hollow", hair: "bob", skin: "fair", top: "bladebra", outer: "moto", bottom: "cargo", gloves: "chainarm", shoes: "ankle", extra2: "spikechoker", c1: "soot", c2: "rust", blood: 1, outer_1: "hide" },
  ash_4: { head: "blank", hair: "side", hairc: "bonewhite", skin: "warm", top: "bladebra", outer: "trench", bottom: "hakama", gloves: "talon", shoes: "sixstrap", extra2: "cuban", c1: "coal", c2: "openvein", blood: 2, extra2_1: "silver" },
  ribs_5: { head: "hollow", hair: "side", skin: "porcelain", top: "navel", outer: "gunfur", bottom: "laceleg", shoes: "sixstrap", c1: "soot", c2: "openvein", blood: 0 },
  vesper_5: { head: "priest", hair: "blunt", skin: "porcelain", top: "navel", outer: "sidecape", bottom: "garter", gloves: "opera", shoes: "slouch", extra: "cowl", mask: "veil", c1: "soot", c2: "openvein", blood: 0 },
  spine_5: { head: "paper", hair: "buns", skin: "porcelain", top: "lacesuit", outer: "furisode", bottom: "garter", gloves: "none", shoes: "lacehigh", extra2: "pearlspike", mask: "bonejaw", c1: "soot", c2: "openvein", blood: 1 },
  mask_5: { head: "hollow", hair: "bob", skin: "fair", top: "bustier", outer: "bomber", bottom: "stripes", gloves: "wrap", shoes: "sixstrap", c1: "driedblood", c2: "soot", blood: 0 },
  ash_5: { head: "blank", hair: "side", hairc: "bonewhite", skin: "warm", top: "bladebra", outer: "spiker", bottom: "garter", gloves: "none", shoes: "cuffed", extra2: "spikechoker", mask: "blademask", c1: "soot", c2: "openvein", blood: 1 },
  riot_4: { head: "stitch", hair: "nunb", skin: "grey", top: "navel", outer: "ripper", bottom: "showgirl", gloves: "opera", shoes: "cuffed", extra2: "bladechains", mask: "muzzle", c1: "soot", c2: "openvein", blood: 2 },
  knox_4: { head: "brute", hair: "tail", skin: "brown", top: "crop", outer: "bomber", bottom: "flares", gloves: "box", shoes: "fight", c1: "soot", c2: "openvein", blood: 1 },
  fang_4: { head: "grin", hair: "part", hairc: "auburn", skin: "fair", top: "bustier", outer: "gunfur", bottom: "stripes", gloves: "black", shoes: "cuffed", extra2: "choker", c1: "driedblood", c2: "soot", blood: 1 },
  encore_4: { head: "priest", hair: "twins", hairc: "blood", skin: "fair", top: "bladebra", outer: "pimp", bottom: "showgirl", gloves: "none", shoes: "latexhigh", extra2: "cuban", mask: "ovals", c1: "soot", c2: "openvein", blood: 0 },
};
const cpBake = (k) => cpFiles().then((D) => cpBuild(D, cpFix(cpMake(CP_BAKED[k])))).then((a) => (A[k] = a));
