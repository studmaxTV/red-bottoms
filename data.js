// data.js: settings, keys, guns, girls, audio
"use strict";
const $ = (i) => document.getElementById(i),
  TOUCH = matchMedia("(pointer:coarse)").matches && !matchMedia("(any-pointer:fine)").matches;
const SAVE = {
  get(k, d) {
    try {
      const v = localStorage.getItem("rb_" + k);
      return v === null ? d : JSON.parse(v);
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem("rb_" + k, JSON.stringify(v));
    } catch {}
  },
};
const opt = {
  sx: SAVE.get("sx", SAVE.get("sens", 1)),
  sy: SAVE.get("sy", SAVE.get("sens", 1)),
  mus: SAVE.get("mus", 0.55),
  sfx: SAVE.get("sfx", 0.8),
  px: SAVE.get("px3", TOUCH ? 340 : 440),
  fov: SAVE.get("fov", 92),
  fp: SAVE.get("fp", 0),
  diff: SAVE.get("diff", 1),
  shake: SAVE.get("shake", 0.8),
  aid: SAVE.get("aid", 1),
  flip: 1,
  nums: SAVE.get("nums", 1),
  blur: SAVE.get("blur", 1),
  hint: SAVE.get("hint", 1),
  fd: SAVE.get("fd", 1),
  sads: SAVE.get("sads", 1),
  sscp: SAVE.get("sscp", 1),
};
// ---------------------------------------------------------------- keys: every action can be moved
// name, key, small words under it, fixed: shooting and aiming never move
const ACT = [
  ["fwd", "Forward", "KeyW"],
  ["back", "Back", "KeyS"],
  ["left", "Left", "KeyA"],
  ["right", "Right", "KeyD"],
  ["fire", "Shoot", "Mouse0", "Always left click", 1],
  ["zoom", "Aim", "Mouse2", "Always right click", 1],
  ["jump", "Jump", "Space"],
  ["dash", "Dash", "ShiftLeft"],
  ["slide", "Dive", "ControlLeft", "Slide. From high up: slam. Hanging: head down"],
  ["grab", "Hook", "KeyF", "Grinds rails. Press again to flip"],
  ["slash", "Slash", "Mouse3", "Two cuts a second"],
  ["block", "Block", "Mouse1", "Just in time sends it back, hold to guard"],
  ["up", "Launch", "KeyQ", "Kicks them up. Nobody there: backflip"],
  ["sig", "Ability", "KeyE"],
  ["fin", "Finisher", "KeyX"],
  ["rel", "Reload", "KeyR"],
  ["g1", "Gun 1", "WheelUp"],
  ["g2", "Gun 2", "WheelDown"],
  ["swap", "Next gun", ""],
  ["swapb", "Previous gun", ""],
  ["view", "Camera", "KeyC", "First or third person"],
  ["emote", "Emotes", "KeyB", "Hold, point, let go"],
];
const BIND = Object.assign(Object.fromEntries(ACT.map((a) => [a[0], a[2]])), SAVE.get("bind", {}));
// the wheel used to be one key; now each way it turns is its own
{
  let old = 0;
  for (const k in BIND) if (BIND[k] === "Wheel") ((BIND[k] = "WheelUp"), (old = 1));
  if (BIND.swap === "WheelDown" || (old && BIND.swap !== "WheelUp")) BIND.swapb = "";
}
// sprinting is automatic now, so its key became the dash
if (BIND.sprint) {
  if (BIND.sprint !== "ShiftLeft" && !SAVE.get("bind", {}).dash) BIND.dash = BIND.sprint;
  delete BIND.sprint;
}
if (BIND.block === BIND.grab) BIND.block = "KeyG";
// new standard keys: whatever somebody still had on the old standard moves along, what they chose themselves stays
if (SAVE.get("bver", 0) < 2) {
  const was = { zoom: "Mouse1", slash: "Mouse2", block: "KeyG", g1: "Digit1", g2: "Digit2", swap: "WheelUp", swapb: "WheelDown" };
  for (const a of ACT) if (was[a[0]] && BIND[a[0]] === was[a[0]]) BIND[a[0]] = a[2];
  SAVE.set("bver", 2);
  if (Object.keys(SAVE.get("bind", {})).length) SAVE.set("bind", BIND);
}
// parry went to the middle button and slash to mouse 4. Only for people who never touched either
if (SAVE.get("bver", 0) < 3) {
  if (BIND.slash === "Mouse1" && BIND.block === "Mouse3") {
    BIND.slash = "Mouse3";
    BIND.block = "Mouse1";
    if (Object.keys(SAVE.get("bind", {})).length) SAVE.set("bind", BIND);
  }
  SAVE.set("bver", 3);
}
// one key, one action. Shoot and aim come first
{
  const used = {};
  for (const a of ACT) if (a[4]) (BIND[a[0]] = a[2]), (used[a[2]] = 1);
  for (const a of ACT) {
    if (a[4] || !BIND[a[0]]) continue;
    if (used[BIND[a[0]]]) BIND[a[0]] = used[a[2]] ? "" : a[2];
    if (BIND[a[0]]) used[BIND[a[0]]] = 1;
  }
}
let KMAP = {};
const remap = () => {
  KMAP = {};
  for (const a of ACT) if (BIND[a[0]]) KMAP[BIND[a[0]]] = a[0];
};
remap();
const keyId = (k) => k.replace(/^(Shift|Control|Alt|Meta)Right$/, "$1Left");
const keyName = (k) =>
  !k
    ? "None"
    : {
        Mouse0: "Left click",
        Mouse1: "Middle click",
        Mouse2: "Right click",
        Mouse3: "Mouse 4",
        Mouse4: "Mouse 5",
        WheelUp: "Scroll up",
        WheelDown: "Scroll down",
        Space: "Space",
        ShiftLeft: "Shift",
        ControlLeft: "Ctrl",
        AltLeft: "Alt",
        MetaLeft: "Cmd",
        Escape: "Esc",
        Backquote: "`",
        Minus: "-",
        Equal: "=",
        BracketLeft: "[",
        BracketRight: "]",
        Semicolon: ";",
        Quote: "'",
        Comma: ",",
        Period: ".",
        Slash: "/",
        Backslash: "\\",
        CapsLock: "Caps",
      }[k] || k.replace(/^Key|^Digit|^Arrow/, "").replace("Numpad", "Num ");
// ---------------------------------------------------------------- guns. ch: crosshair shape, mg: how much a near miss is forgiven, kk: how hard it climbs
const GUNS = {
  revolver: {
    n: "Twin six-irons",
    pose: "dual",
    dmg: 42,
    rof: 0.145,
    mag: 12,
    spr: 0.004,
    fx: "revolver",
    col: [1, 0.35, 0.2],
    kick: 0.1,
    sh: 0.05,
    mz: 0.38,
    mg: 1,
    kk: 0.5,
    ch: "cross",
    b: [3, 3, 4],
    t: "Quick and dead accurate",
  },
  blick: {
    n: "Black blick",
    pose: "pistol",
    dmg: 18,
    rof: 0.05,
    mag: 33,
    spr: 0.017,
    fx: "blick",
    col: [1, 0.7, 0.3],
    kick: 0.085,
    sh: 0.03,
    mz: 0.23,
    mg: 1.1,
    kk: 0.9,
    ch: "tri",
    b: [3, 5, 2],
    t: "The switch is on. Hold it down",
  },
  pblick: {
    n: "Pink blick",
    pose: "pistol",
    dmg: 23,
    rof: 0.034,
    mag: 32,
    spr: 0.009,
    burst: 4,
    gap: 0.17,
    fx: "pblick",
    col: [1, 0.35, 0.75],
    kick: 0.06,
    sh: 0.025,
    mz: 0.23,
    mg: 1.1,
    kk: 0.55,
    spd: 1.1,
    ch: "four",
    b: [3, 4, 4],
    t: "Four at a time. You run faster",
  },
  pbblick: {
    n: "Peanut butter blick",
    pose: "pistol",
    dmg: 21,
    rof: 0.088,
    mag: 24,
    spr: 0.006,
    fx: "pbblick",
    col: [1, 0.6, 0.2],
    kick: 0.1,
    sh: 0.04,
    mz: 0.27,
    mg: 1.2,
    kk: 0.6,
    stick: 5,
    ch: "drip",
    b: [4, 3, 4],
    t: "Rounds stick. Five on one body and they pop",
  },
  dpblick: {
    n: "Twin pink blicks",
    m: "pblick",
    pose: "dual",
    dmg: 15,
    rof: 0.026,
    mag: 66,
    spr: 0.042,
    fx: "pblick",
    col: [1, 0.35, 0.75],
    kick: 0.07,
    sh: 0.028,
    mz: 0.23,
    mg: 0.9,
    kk: 0.7,
    ch: "box",
    b: [2, 5, 1],
    t: "Twice the pink, half the aim",
  },
  rifle: {
    n: "Railed carbine",
    pose: "rifle",
    dmg: 19,
    rof: 0.074,
    mag: 40,
    spr: 0.01,
    fx: "rifle",
    col: [1, 0.7, 0.3],
    kick: 0.05,
    sh: 0.026,
    mz: 0.66,
    mg: 1,
    kk: 0.35,
    ch: "tee",
    b: [3, 4, 4],
    t: "Steady at any distance",
  },
  dmr: {
    n: "Rib cracker",
    pose: "rifle",
    dmg: 58,
    rof: 0.165,
    mag: 14,
    spr: 0.001,
    fx: "dmr",
    col: [1, 0.9, 0.7],
    kick: 0.16,
    sh: 0.07,
    mz: 0.8,
    mg: 0.8,
    kk: 0.8,
    hs: 2.2,
    ch: "dot",
    b: [4, 3, 5],
    t: "Click fast, hit heads",
  },
  lmg: {
    n: "The choir",
    pose: "gun2h",
    dmg: 20,
    rof: 0.056,
    mag: 120,
    spr: 0.034,
    tight: 0.01,
    fx: "lmg",
    col: [1, 0.5, 0.2],
    kick: 0.06,
    sh: 0.034,
    mz: 0.78,
    mg: 1,
    kk: 0.25,
    spd: 0.9,
    ch: "wide",
    b: [3, 5, 3],
    t: "Gets tighter the longer it sings",
  },
  smg: {
    n: "Chatter teeth",
    pose: "dual",
    dmg: 12,
    rof: 0.04,
    mag: 72,
    spr: 0.034,
    fx: "smg",
    col: [1, 0.5, 0.4],
    kick: 0.05,
    sh: 0.02,
    mz: 0.32,
    mg: 1.1,
    kk: 0.3,
    spd: 1.12,
    ch: "box",
    b: [2, 5, 2],
    t: "You run faster holding these",
  },
  shotgun: {
    n: "Gold sawed-off",
    pose: "gun2h",
    dmg: 16,
    rof: 0.46,
    mag: 6,
    spr: 0.066,
    pel: 10,
    fx: "shotgun",
    col: [1, 0.35, 0.6],
    kick: 0.3,
    sh: 0.16,
    mz: 0.44,
    push: 1.5,
    mg: 0.5,
    kk: 1.6,
    ch: "ring",
    b: [5, 2, 1],
    t: "Up close it deletes people",
  },
  sweeper: {
    n: "Street sweeper",
    pose: "gun2h",
    dmg: 11,
    rof: 0.2,
    mag: 12,
    spr: 0.058,
    pel: 7,
    fx: "sweeper",
    col: [1, 0.5, 0.15],
    kick: 0.2,
    sh: 0.09,
    mz: 0.53,
    push: 0.8,
    mg: 0.5,
    kk: 0.9,
    ch: "ring",
    b: [4, 4, 1],
    t: "Twelve shells. Do not let go",
  },
  cannon: {
    n: "Cross cannon",
    pose: "gun2h",
    dmg: 118,
    rof: 0.4,
    mag: 6,
    spr: 0.001,
    fx: "cannon",
    col: [0.9, 0.9, 1],
    kick: 0.3,
    sh: 0.16,
    mz: 0.47,
    pierce: 1,
    push: 7,
    mg: 0.9,
    kk: 1.4,
    ch: "circle",
    b: [4, 2, 4],
    t: "Goes through everyone",
  },
  sniper: {
    n: "Widow",
    pose: "rifle",
    dmg: 150,
    rof: 0.58,
    mag: 5,
    spr: 0.0,
    fx: "sniper",
    col: [1, 0.15, 0.2],
    kick: 0.32,
    sh: 0.14,
    mz: 1.16,
    pierce: 1,
    scope: 1,
    hs: 2.4,
    push: 9,
    mg: 0.75,
    kk: 1.6,
    ch: "long",
    b: [5, 2, 5],
    t: "Fires the instant you click. Aim for more damage",
  },
  stake: {
    n: "Stake thrower",
    pose: "rifle",
    dmg: 98,
    rof: 0.46,
    mag: 6,
    spr: 0.0,
    fx: "stake",
    col: [0.9, 0.9, 1],
    kick: 0.22,
    sh: 0.08,
    mz: 0.62,
    proj: "stake",
    mg: 1,
    kk: 0.8,
    ch: "chev",
    b: [4, 3, 3],
    t: "Nails them to the wall",
  },
  jackgun: {
    n: "Jack in the box",
    pose: "gun2h",
    dmg: 205,
    rof: 0.95,
    mag: 3,
    spr: 0.0,
    fx: "spring",
    col: [1, 0.4, 0.1],
    kick: 0.46,
    sh: 0.2,
    mz: 0.4,
    proj: "jack",
    mg: 1,
    kk: 1,
    ch: "arc",
    b: [5, 1, 2],
    t: "Three cranks, then boom. Launches you too",
  },
};
const GUNS_NEW = {
  handcannon: {
    n: "Heirloom",
    pose: "pistol",
    dmg: 92,
    rof: 0.35,
    mag: 5,
    spr: 0.002,
    fx: "cannon",
    col: [1, 0.75, 0.3],
    kick: 0.34,
    sh: 0.15,
    mz: 0.38,
    push: 4,
    hs: 2.2,
    mg: 0.8,
    kk: 1.7,
    ch: "circle",
    b: [5, 2, 4],
    t: "Five gold rounds. Aim for the head",
  }, // dps 263, ttk .35, one headshot 202
  drumblick: {
    n: "Chrome drum",
    pose: "pistol",
    dmg: 16,
    rof: 0.052,
    mag: 60,
    spr: 0.026,
    fx: "blick",
    col: [0.85, 0.9, 1],
    kick: 0.075,
    sh: 0.03,
    mz: 0.23,
    mg: 1.1,
    kk: 0.75,
    ch: "tri",
    b: [3, 5, 2],
    t: "Sixty rounds before you have to think",
  }, // dps 308, ttk .31
  coachgun: {
    n: "Two triggers",
    pose: "pistol",
    dmg: 15,
    rof: 0.1,
    mag: 2,
    spr: 0.082,
    pel: 11,
    burst: 2,
    gap: 0.2,
    fx: "shotgun",
    col: [1, 0.45, 0.2],
    kick: 0.4,
    sh: 0.2,
    mz: 0.3,
    push: 1.3,
    mg: 0.45,
    kk: 2.1,
    ch: "ring",
    b: [5, 1, 1],
    t: "One click empties both barrels",
  }, // 330 a pull, one pull each 1.0s, dps 330(r), ttk .10 in touching range
  lever: {
    n: "Undertaker",
    pose: "rifle",
    dmg: 76,
    rof: 0.3,
    mag: 9,
    spr: 0.002,
    fx: "dmr",
    col: [1, 0.8, 0.45],
    kick: 0.2,
    sh: 0.08,
    mz: 0.76,
    hs: 2,
    push: 1.5,
    mg: 0.9,
    kk: 1,
    ch: "dot",
    b: [4, 2, 5],
    t: "Slow, loud and right on the mark",
  }, // dps 253, ttk .30
  bonebow: {
    n: "Wishbone",
    pose: "rifle",
    dmg: 46,
    rof: 0.19,
    mag: 12,
    spr: 0,
    fx: "stake",
    col: [0.9, 0.9, 1],
    kick: 0.11,
    sh: 0.04,
    mz: 0.56,
    proj: "stake",
    pm: "boltp",
    pv: 170,
    mg: 1.1,
    kk: 0.4,
    spd: 1.05,
    ch: "chev",
    b: [3, 4, 3],
    t: "Twelve quick bolts. They pin too",
  }, // dps 242, ttk .38 + flight
  nailer: {
    n: "Coffin nails",
    pose: "pistol",
    dmg: 12,
    rof: 0.056,
    mag: 48,
    spr: 0.013,
    fx: "smg",
    col: [1, 0.55, 0.35],
    kick: 0.045,
    sh: 0.02,
    mz: 0.34,
    mg: 1.1,
    kk: 0.35,
    stick: 8,
    ch: "cruc",
    b: [3, 5, 3],
    t: "Nails stay in. Eight on one body and they pop",
  }, // dps 214 + pop 88 per 8 = 410, ttk .45 (pop at .39)
  gatling: {
    n: "Pallbearer",
    pose: "gun2h",
    dmg: 14,
    rof: 0.036,
    mag: 200,
    spr: 0.085,
    tight: 0.034,
    fx: "lmg",
    col: [1, 0.6, 0.25],
    kick: 0.045,
    sh: 0.03,
    mz: 0.84,
    mg: 1,
    kk: 0.2,
    spd: 0.76,
    ch: "wide",
    b: [4, 5, 2],
    t: "You walk slow. They stop walking",
  }, // dps 389, ttk .25, wild for the first second
  eyegun: {
    n: "Evil eye",
    pose: "gun2h",
    dmg: 72,
    rof: 0.44,
    mag: 6,
    spr: 0,
    fx: "spring",
    col: [1, 0.12, 0.1],
    kick: 0.22,
    sh: 0.08,
    mz: 0.4,
    proj: "eye",
    mg: 1,
    kk: 0.8,
    ch: "arc",
    b: [3, 2, 4],
    t: "It bounces, and it looks for the next one",
  }, // dps 164 on one, up to 5 bodies a shot
  bellgun: {
    n: "Dead ringer",
    pose: "gun2h",
    dmg: 10,
    rof: 0.52,
    mag: 8,
    spr: 0.12,
    pel: 12,
    fx: "bell",
    col: [1, 0.85, 0.55],
    kick: 0.3,
    sh: 0.14,
    mz: 0.4,
    push: 2.4,
    mg: 0.5,
    kk: 1,
    ch: "ring",
    b: [3, 2, 1],
    t: "Hurts a little, throws them a long way",
  }, // dps 230 all pellets, ttk .52, 28 m/s shove up close
  organ: {
    n: "Midnight mass",
    pose: "gun2h",
    dmg: 70,
    rof: 0.1,
    mag: 8,
    spr: 0,
    burst: 4,
    gap: 0.95,
    fx: "cannon",
    col: [1, 0.5, 0.2],
    kick: 0.16,
    sh: 0.1,
    mz: 0.68,
    proj: "rocket",
    mg: 0.8,
    kk: 0.7,
    spd: 0.88,
    ch: "box",
    b: [5, 2, 3],
    t: "Four rockets, a breath, four more",
  }, // 270 a volley each 1.35s, dps 200 + splash, ttk .10
  flare: {
    n: "Twin hellfires",
    pose: "dual",
    dmg: 92,
    rof: 0.23,
    mag: 10,
    spr: 0,
    fx: "shotgun",
    col: [1, 0.5, 0.15],
    kick: 0.18,
    sh: 0.06,
    mz: 0.24,
    proj: "flare",
    mg: 1.1,
    kk: 0.6,
    ch: "cross",
    b: [3, 3, 3],
    t: "Small fires, one from each hand",
  }, // dps 200 + splash, ttk .46
  harpoon: {
    n: "Whaler",
    pose: "rifle",
    dmg: 205,
    rof: 0.85,
    mag: 2,
    spr: 0,
    fx: "stake",
    col: [0.85, 0.9, 1],
    kick: 0.36,
    sh: 0.16,
    mz: 0.92,
    proj: "stake",
    pm: "harpp",
    pv: 230,
    tap: 1,
    mg: 1,
    kk: 1.6,
    ch: "long",
    b: [5, 1, 4],
    t: "Two harpoons. One is always enough",
  },
}; // dps 228(r), ttk one hit
Object.assign(GUNS, GUNS_NEW);
// one gun, several looks: the guns that were only a weaker copy of another one are styles of it now. A style keeps its model, its hold, its sound and
// its colour, and shoots exactly like the gun it belongs to. Take a line out here and that gun is its own again
const STYLES = {
  revolver: ["handcannon"],
  blick: ["drumblick"],
  dpblick: ["smg"],
  nailer: ["pbblick"],
  dmr: ["rifle", "lever"],
  lmg: ["gatling"],
  sweeper: ["bellgun"],
  harpoon: ["stake", "bonebow"],
  flare: ["organ", "jackgun", "eyegun"],
};
for (const b in STYLES)
  for (const s of STYLES[b]) {
    const o = GUNS[s];
    GUNS[s] = { ...GUNS[b], n: o.n, pose: o.pose, m: o.m, mz: o.mz, col: o.col, fx: o.fx, pm: GUNS[b].proj === "stake" ? o.pm || "spikep" : undefined, style: b, t: "A style of " + GUNS[b].n + ". Shoots the same" };
  }
const gunBase = (k) => (GUNS[k] && GUNS[k].style) || k;
// the strongest thing every girl can carry: two guns for two distances and a blade that suits what she does
const BEST = {
  ribs: ["dpblick", "coachgun", "katana"],
  vesper: ["harpoon", "dpblick", "cross"],
  mask: ["coachgun", "sniper", "kunai"],
  riot: ["coachgun", "dpblick", "tomb"],
  knox: ["flare", "coachgun", "fists"],
  spine: ["dmr", "dpblick", "micstand"],
  fang: ["dpblick", "coachgun", "kunai"],
  ash: ["sniper", "coachgun", "katana"],
  encore: ["lmg", "coachgun", "micstand"],
};
const GK = Object.keys(GUNS),
  HD_ = B.head,
  CH_ = B.chest;
const hair = (c, l, w, A, x = {}) => A.map(([o, d, k = 1]) => ({ b: HD_, o, d, l: l * k, w, c, ...x }));
// combo steps: [pose, seconds, damage, reach, shove, hits]
// ---------------------------------------------------------------- blades. combo steps: [pose, seconds, damage, reach, shove, hits]. st: hurt, speed, reach out of 5
const BLADES = {
  sickle: {
    sn: "Twin sickles",
    bt: "Fastest blades in the game",
    st: [2, 5, 2],
    sw: "sickle",
    two: 1,
    bl: 0.55,
    combo: [
      [0, 0.21, 30, 2.7, 2],
      [1, 0.21, 30, 2.7, 2],
      [0, 0.19, 30, 2.7, 2],
      [1, 0.19, 30, 2.7, 2],
      [4, 0.36, 36, 3.1, 8, 2],
    ],
  },
  cross: {
    sn: "Crucifix greatsword",
    bt: "Slow, huge swings",
    st: [5, 1, 5],
    sw: "cross",
    bl: 1,
    combo: [
      [0, 0.42, 88, 3.7, 6],
      [1, 0.42, 88, 3.7, 6],
      [2, 0.54, 155, 3.8, 11],
    ],
  },
  kunai: {
    sn: "Wire kunai",
    bt: "Lunges the furthest",
    st: [2, 5, 3],
    sw: "kunai",
    bl: 0.55,
    lunge: 1.45,
    combo: [
      [1, 0.2, 34, 2.8, 2],
      [0, 0.2, 34, 2.8, 2],
      [5, 0.26, 62, 3.4, 7],
    ],
  },
  chainsaw: {
    sn: "Chainsaw",
    bt: "The last hit keeps cutting",
    st: [4, 2, 3],
    sw: "chainsaw",
    bl: 0.95,
    combo: [
      [0, 0.31, 48, 2.9, 4],
      [1, 0.31, 48, 2.9, 4],
      [5, 0.7, 20, 3.0, 1, 7],
    ],
  },
  fists: {
    sn: "Fists",
    bt: "Jabs in close, no blade needed",
    st: [2, 5, 1],
    sw: null,
    fist: 1,
    two: 1,
    bl: 0.2,
    combo: [
      [5, 0.105, 23, 2.3, 1],
      [5, 0.105, 23, 2.3, 1],
      [5, 0.105, 23, 2.3, 1],
      [0, 0.15, 40, 2.6, 5],
      [3, 0.22, 80, 2.6, 10],
    ],
  },
  armblade: {
    sn: "Arm blades",
    bt: "Long reach on both arms",
    st: [3, 4, 4],
    sw: "armblade",
    two: 1,
    arm: 1,
    bl: 0.95,
    combo: [
      [0, 0.24, 38, 3.2, 3],
      [1, 0.24, 38, 3.2, 3],
      [2, 0.3, 64, 3.4, 6],
      [4, 0.38, 40, 3.4, 8, 2],
    ],
  },
  cleaver: {
    sn: "Twin cleavers",
    bt: "Heavy chops, quick hands",
    st: [4, 4, 2],
    sw: "cleaver",
    two: 1,
    bl: 0.5,
    combo: [
      [2, 0.23, 42, 2.7, 2],
      [0, 0.21, 36, 2.7, 2],
      [1, 0.21, 36, 2.7, 2],
      [2, 0.3, 72, 2.9, 8],
    ],
  },
  katana: {
    sn: "Katana",
    bt: "Long and clean",
    st: [4, 3, 5],
    sw: "katana",
    bl: 1.05,
    lunge: 1.2,
    combo: [
      [0, 0.25, 52, 3.6, 3],
      [1, 0.25, 52, 3.6, 3],
      [3, 0.27, 56, 3.5, 4],
      [2, 0.34, 104, 3.7, 9],
    ],
  },
};
const GIRLS = [
  {
    k: "ribs",
    n: "Ribs",
    blade: "sickle",
    guns: ["revolver", "smg"],
    sig: "Bone storm",
    sd: "Spin through a crowd and cut everything in reach",
    d: "Fastest blades in the game",
    col: [1, 0.2, 0.25],
    fl: [0.55, 0.03, 0.1],
    tl: [],
  },
  {
    k: "vesper",
    n: "Vesper",
    blade: "cross",
    guns: ["cannon", "stake"],
    sig: "Judgement",
    sd: "Leap up, then drop the cross on everyone below",
    d: "Slow, huge swings",
    col: [0.95, 0.9, 1],
    fl: [0.28, 0.16, 0.62],
    tl: [],
  },
  {
    k: "mask",
    n: "Mask",
    blade: "kunai",
    guns: ["rifle", "sniper"],
    sig: "Blink strike",
    sd: "Throw the knife, appear where it lands",
    d: "In your face, then gone",
    col: [0.75, 0.8, 1],
    fl: [0.05, 0.22, 0.6],
    tl: [1, -1].flatMap((s) =>
      hair(
        [0.03, 0.03, 0.04],
        0.78,
        0.055,
        [
          [
            [s * 0.125, 0.085, -0.045],
            [s * 0.6, -0.8, -0.2],
          ],
          [[s * 0.12, 0.075, -0.055], [s * 0.35, -0.9, -0.5], 0.9],
          [[s * 0.13, 0.075, -0.03], [s * 0.7, -0.9, 0.1], 0.85],
        ],
        { n: 6 },
      ),
    ),
  },
  {
    k: "riot",
    n: "Mercy",
    blade: "chainsaw",
    guns: ["shotgun", "sweeper"],
    sig: "Meat hook",
    sd: "Hook up to three of them, reel them in, saw them all",
    d: "Loud, close and messy",
    col: [1, 0.35, 0.7],
    fl: [0.75, 0.3, 0.02],
    tl: [],
  },
  {
    k: "knox",
    n: "Knox",
    blade: "fists",
    guns: ["blick", "cannon"],
    sig: "Haymaker",
    sd: "One punch. They fly, and hit whoever is behind them",
    d: "Jabs in close, no blade needed",
    col: [1, 0.15, 0.12],
    fl: [0.62, 0.02, 0.03],
    tl: hair(
      [0.03, 0.03, 0.04],
      0.92,
      0.05,
      [
        [
          [0, 0.094, -0.106],
          [0, -0.1, -1],
        ],
        [[0.018, 0.086, -0.106], [0.25, -0.3, -1], 0.9],
        [[-0.018, 0.086, -0.106], [-0.25, -0.3, -1], 0.9],
        [[0, 0.072, -0.106], [0, -0.5, -1], 0.8],
      ],
      { n: 6 },
    ),
  },
  {
    k: "spine",
    n: "Spine",
    blade: "armblade",
    guns: ["dmr", "stake"],
    sig: "Crown of thorns",
    sd: "Spikes burst out and nail everyone around you",
    d: "Long reach on both arms",
    col: [0.8, 0.85, 1],
    fl: [0.16, 0.18, 0.24],
    tl: [],
  },
  {
    k: "fang",
    n: "Grin",
    blade: "cleaver",
    guns: ["dpblick", "shotgun"],
    sig: "Feast",
    sd: "Pounce, bite, heal",
    d: "Smiles with her whole face",
    col: [1, 0.75, 0.35],
    fl: [0.05, 0.32, 0.3],
    tl: [],
  },
  {
    k: "ash",
    n: "Ash",
    blade: "katana",
    guns: ["sniper", "pbblick"],
    sig: "Thousand cuts",
    sd: "Marks six of them. She is already behind the last one",
    d: "One eye, long blade",
    col: [0.95, 0.95, 1],
    fl: [0.42, 0.42, 0.52],
    tl: [
      ...hair(
        [0.44, 0.42, 0.46],
        1.15,
        0.055,
        [
          [
            [0, 0.1, -0.1],
            [0, -0.5, -1],
          ],
          [[0.05, 0.07, -0.09], [0.3, -0.5, -1], 0.95],
          [[-0.05, 0.07, -0.09], [-0.3, -0.5, -1], 0.95],
          [[0.07, 0.02, -0.08], [0.35, -0.8, -0.7], 0.8],
          [[-0.07, 0.02, -0.08], [-0.35, -0.8, -0.7], 0.8],
        ],
        { n: 7 },
      ),
    ],
  },
];
// ---------------------------------------------------------------- the eight men. pw: whose power code runs
const GUYS_NEW = [
  {
    k: "morrow",
    n: "Morrow",
    blade: "tomb",
    guns: ["lever", "gatling"],
    pw: "vesper",
    sig: "Six feet",
    sd: "Leap up, then come down on everyone below like a coffin lid",
    d: "He measured you before you came in",
    col: [0.85, 0.82, 0.72],
    fl: [0.34, 0.32, 0.4],
    m: 1,
    tl: hair(
      [0.24, 0.014, 0.024],
      0.62,
      0.03,
      [
        [
          [0.022, 0.105, -0.125],
          [0.1, -0.7, -0.8],
        ],
        [[-0.02, 0.105, -0.125], [-0.1, -0.7, -0.8], 0.82],
      ],
      { fl: 1 },
    ),
  },
  {
    k: "creed",
    n: "Creed",
    blade: "flail",
    guns: ["organ", "bellgun"],
    pw: "spine",
    sig: "Last rites",
    sd: "Bursts outward and nails everyone around him",
    d: "They threw him out. He kept the candles",
    col: [1, 0.62, 0.25],
    fl: [0.7, 0.24, 0.03],
    m: 1,
    tl: [],
  },
  {
    k: "gristle",
    n: "Gristle",
    blade: "mhook",
    guns: ["sweeper", "coachgun"],
    pw: "knox",
    sig: "Dead weight",
    sd: "One punch. They fly, and hit whoever is behind them",
    d: "Never clocked out of the kill floor",
    col: [1, 0.45, 0.35],
    fl: [0.62, 0.05, 0.04],
    m: 1,
    tl: [],
  },
  {
    k: "tether",
    n: "Tether",
    blade: "stakes",
    guns: ["revolver", "harpoon"],
    pw: "riot",
    sig: "Long drop",
    sd: "Ropes up to three of them, reels them in, cuts them all",
    d: "They hanged him. He climbed down",
    col: [0.95, 0.78, 0.5],
    fl: [0.4, 0.26, 0.08],
    m: 1,
    tl: [],
  },
  {
    k: "pelt",
    n: "Pelt",
    blade: "armblade",
    guns: ["shotgun", "bonebow"],
    pw: "fang",
    sig: "Skinned",
    sd: "Pounce, bite, heal",
    d: "He wears what he kills",
    col: [1, 0.72, 0.25],
    fl: [0.45, 0.22, 0.05],
    m: 1,
    tl: [],
  },
  {
    k: "char",
    n: "Char",
    blade: "nailbat",
    guns: ["flare", "drumblick"],
    pw: "ribs",
    sig: "Burnout",
    sd: "Spin through a crowd and cut everything in reach",
    d: "The crash took his face. He is still burning",
    col: [1, 0.42, 0.1],
    fl: [0.8, 0.24, 0.02],
    m: 1,
    tl: [],
  },
  {
    k: "leech",
    n: "Leech",
    blade: "bonesaw",
    guns: ["nailer", "eyegun"],
    pw: "mask",
    sig: "House call",
    sd: "Throw the scalpel, appear where it lands",
    d: "A surgeon who never lost his appetite",
    col: [0.88, 0.92, 0.35],
    fl: [0.34, 0.4, 0.04],
    m: 1,
    tl: [],
  },
  {
    k: "velvet",
    n: "Velvet",
    blade: "rapier",
    guns: ["handcannon", "sniper"],
    pw: "ash",
    sig: "Curtain call",
    sd: "Marks six of them. He is already behind the last one",
    d: "Lovely manners. Half a face",
    col: [1, 0.12, 0.18],
    fl: [0.5, 0.02, 0.06],
    m: 1,
    tl: [],
  },
];
GIRLS.push(...GUYS_NEW);
// the ninth girl. Her place in the list is after the men, so old saves and rooms keep their numbers
GIRLS.push({
  k: "encore", n: "Dirge", blade: "micstand", guns: ["bellgun", "lmg"], pw: "spine", sig: "Feedback",
  sd: "One scream. It hits everyone who can hear it", d: "She died on stage. The crowd asked for more", col: [1, 0.12, 0.2], fl: [0.6, 0.02, 0.05],
  tl: [1, -1].flatMap((s) =>
    hair([0.3, 0.018, 0.035], 1.25, 0.075, [
      [[s * 0.112, 0.13, -0.048], [s * 0.6, -0.7, -0.4]],
      [[s * 0.106, 0.122, -0.06], [s * 0.3, -0.8, -0.7], 0.92],
      [[s * 0.118, 0.116, -0.034], [s * 0.8, -0.8, 0.0], 0.8],
    ], { n: 7 }),
  ),
});
GIRLS.forEach((g, i) => {
  Object.assign(g, BLADES[g.blade] || {});
  g.i = i;
  g.o = 0;
});
// ---------------------------------------------------------------- classes: a girl, what she wears, two guns and a blade
const BLADES_NEW = {
  gscythe: {
    sn: "Grave scythe",
    bt: "Widest cut there is, slow to start",
    st: [4, 2, 5],
    sw: "gscythe",
    bl: 1.1,
    combo: [
      [0, 0.38, 70, 3.9, 5],
      [1, 0.38, 70, 3.9, 5],
      [4, 0.46, 52, 4.0, 9, 2],
    ],
  }, // 200, hits all round
  bonesaw: {
    sn: "Bone saw",
    bt: "Every third cut keeps sawing",
    st: [3, 4, 2],
    sw: "bonesaw",
    bl: 0.75,
    combo: [
      [0, 0.22, 36, 2.9, 2],
      [1, 0.22, 36, 2.9, 2],
      [5, 0.46, 18, 2.9, 1, 5],
    ],
  }, // 180
  flail: {
    sn: "Morning star",
    bt: "Swings wide and swings again",
    st: [4, 3, 4],
    sw: "flail",
    bl: 0.9,
    combo: [
      [0, 0.38, 70, 3.4, 7],
      [1, 0.38, 70, 3.4, 7],
      [4, 0.52, 50, 3.5, 11, 2],
    ],
  }, // 189
  nailbat: {
    sn: "Barbed bat",
    bt: "Sends them across the room",
    st: [3, 3, 3],
    sw: "nailbat",
    bl: 0.88,
    combo: [
      [0, 0.28, 50, 3.1, 9],
      [1, 0.28, 50, 3.1, 9],
      [3, 0.36, 84, 3.2, 16],
    ],
  }, // 200, most shove
  tomb: {
    sn: "Tombstone",
    bt: "One hit is the whole argument",
    st: [5, 1, 3],
    sw: "tomb",
    bl: 1,
    combo: [
      [2, 0.52, 124, 3.4, 9],
      [0, 0.56, 120, 3.5, 9],
      [2, 0.62, 165, 3.6, 15],
    ],
  }, // 258, slowest
  rapier: {
    sn: "Needle",
    bt: "Quick thrusts from far off",
    st: [3, 5, 5],
    sw: "rapier",
    bl: 1.15,
    lunge: 1.35,
    // thrust, a flick up, a deep thrust, a cut across the wrists, down from above, and everything behind the last one
    combo: [
      [5, 0.2, 38, 3.7, 2],
      [3, 0.22, 34, 3.5, 2],
      [5, 0.18, 36, 3.8, 2],
      [1, 0.23, 38, 3.5, 3],
      [2, 0.22, 36, 3.5, 2],
      [5, 0.34, 80, 4.1, 7],
    ],
  }, // 200, narrow
  stakes: {
    sn: "Twin stakes",
    bt: "Fast stabs, one for each hand",
    st: [3, 5, 1],
    sw: "stakes",
    two: 1,
    bl: 0.45,
    lunge: 1.15,
    combo: [
      [5, 0.16, 28, 2.5, 1.5],
      [5, 0.16, 28, 2.5, 1.5],
      [0, 0.18, 30, 2.6, 2],
      [1, 0.18, 30, 2.6, 2],
      [2, 0.28, 70, 2.7, 8],
    ],
  }, // 194, shortest
  mhook: {
    sn: "Butcher hooks",
    bt: "Drags them in for the next one",
    st: [3, 4, 2],
    sw: "mhook",
    two: 1,
    bl: 0.45,
    combo: [
      [0, 0.21, 36, 2.8, -3],
      [1, 0.21, 36, 2.8, -3],
      [3, 0.25, 44, 2.8, -2],
      [4, 0.36, 38, 3.0, 9, 2],
    ],
  },
  micstand: {
    sn: "Dirge's stand",
    bt: "Long, loud, and the feet are sharp",
    st: [3, 3, 5],
    sw: "micstand",
    bl: 1.35,
    combo: [
      [0, 0.34, 65, 4.1, 4],
      [1, 0.34, 65, 4.1, 4],
      [3, 0.36, 70, 4.3, 6],
      [4, 0.5, 92, 4.2, 11, 2],
    ],
  },
}; // 187, negative shove pulls
// the heavy ones are stupidly big. [how much bigger the model is]. They reach further for it, and swing no slower
const HUGE = { cross: 1.75, tomb: 1.7, gscythe: 1.5, flail: 1.55, nailbat: 1.5, chainsaw: 1.45, cleaver: 1.35 };
Object.assign(BLADES, BLADES_NEW);
for (const k in HUGE) {
  BLADES[k].big = HUGE[k];
  BLADES[k].combo.forEach((c) => (c[3] = +(c[3] * (1 + (HUGE[k] - 1) * 0.42)).toFixed(2)));
}
// two cuts a second is the most there is, so the quick little ones bite harder
for (const k in BLADES) BLADES[k].combo.forEach((c) => (c[5] || 1) < 3 && (c[2] = Math.round(c[2] * (c[2] <= 36 ? 1.5 : c[2] <= 66 ? 1.2 : 1))));
GIRLS.forEach((g) => Object.assign(g, BLADES[g.blade]));
const BK = Object.keys(BLADES),
  okCls = (c) => c && GIRLS[c.g] && BLADES[c.b] && Array.isArray(c.guns) && c.guns.length === 2 && c.guns.every((k) => GUNS[k]);
const CLS = (() => {
  const s0 = SAVE.get("classes", []),
    s = Array.isArray(s0) ? s0 : [],
    n = ["Bad habit", "Black mass", "Last breath", "Mercy kill", "Blood money", "Slow burn", "Kiss of death"];
  return n.map((t, i) => {
    const g = GIRLS[i];
    return okCls(s[i]) ? { ...s[i], n: typeof s[i].n === "string" && s[i].n && !/^(First|Second|Third|Fourth|Fifth|Sixth|Last) sin$/.test(s[i].n) ? s[i].n : t, o: s[i].o | 0 } : { n: t, g: i, o: 0, guns: BEST[g.k] ? BEST[g.k].slice(0, 2) : [...g.guns], b: BEST[g.k] ? BEST[g.k][2] : g.blade };
  });
})();
let CI = clamp(SAVE.get("ci", 1) | 0, 0, CLS.length - 1);
const saveCls = () => {
  SAVE.set("classes", CLS);
  SAVE.set("ci", CI);
};
// long hair is part of the body and moves by itself (cloth.js). Only what is tied up high hangs on chains of its own: ponytails and twin tails
// tied hair only swings on a girl whose hair is tied, and not under a hood
const looseTie = (id) => { const b = CP_BAKED[id]; return !b || (/^(tail|twins|bob)$/.test(b.hair) && CP_LID[b.extra] !== "hood"); };
const tlOf = (c) => (c.c && A["~" + c.c] ? cpTails(c.c) : !looseTie(skinId(c)) ? [] : c.tl); // long loose hair moves with cloth.js: no second set of tails over it
// only the girls can be played. Anything old or odd that points at a man becomes one of the girls
const PLAYABLE = () => GIRLS.filter((g) => !g.m),
  girlI = (i) => (GIRLS[i] && !GIRLS[i].m ? i : PLAYABLE()[(((i | 0) % PLAYABLE().length) + PLAYABLE().length) % PLAYABLE().length].i);
for (const c of CLS) c.g = girlI(c.g);
const kitOf = (c0) => ((c) => ({
  ...GIRLS[c.g],
  ...{ two: 0, arm: 0, fist: 0, lunge: 0, big: 0 },
  ...BLADES[c.b],
  blade: c.b,
  i: c.g,
  o: c.o | 0,
  guns: [...c.guns],
  c: cpParse(c.c) ? c.c : undefined,
}))({ ...c0, g: girlI(c0.g) });
// outfit files: name.json is the first look, name_2 and name_3 the others. Extra looks load when somebody wears them
const skinId = (c) => (c.c ? "~" + c.c : c.o ? c.k + "_" + (c.o + 1) : c.k),
  skinOf = (c) => (A[skinId(c)] ? skinId(c) : A[c.k] ? c.k : "ribs"),
  nLook = (k) => (A.outfits && A.outfits[k] ? A.outfits[k].length : 3),
  ready = (g) => g.k !== ME.k && A[g.k];
// ---------------------------------------------------------------- audio
const AU = {
  ctx: null,
  async init() {
    if (this.ctx) {
      this.ctx.resume();
      return;
    }
    const c = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
    this.out = c.createDynamicsCompressor();
    this.out.threshold.value = -12;
    this.out.ratio.value = 5;
    this.lp = c.createBiquadFilter();
    this.lp.type = "lowpass";
    this.lp.frequency.value = 18000;
    this.lp.connect(this.out);
    this.out.connect(c.destination);
    this.sg = c.createGain();
    this.mg = c.createGain();
    this.sg.connect(this.lp);
    this.mg.connect(this.lp);
    this.vol();
    c.resume();
    try {
      const j = await (await fetch("audio.json?v=125")).json();
      this.dec = (f) =>
        fetch(f)
          .then((r) => r.arrayBuffer())
          .then((a) => new Promise((o, n) => c.decodeAudioData(a, o, n)));
      this.m = j.fx;
      this.loop = j.loop;
      const [a, b] = await Promise.all([this.dec("fx.mp3?v=125"), this.dec("fx2.mp3?v=125").catch(() => null)]);
      this.fx = a;
      if (b && j.fx2) {
        // the second sheet goes behind the first, so everything still plays from one buffer
        const r = a.sampleRate, f = c.createBuffer(a.numberOfChannels, a.length + b.length, r);
        for (let i = 0; i < a.numberOfChannels; i++) {
          f.copyToChannel(a.getChannelData(i), i, 0);
          f.copyToChannel(b.getChannelData(Math.min(i, b.numberOfChannels - 1)), i, a.length);
        }
        for (const k in j.fx2) this.m[k] = [j.fx2[k][0] + a.length / r, j.fx2[k][1]];
        this.fx = f;
      }
      if (this.want) this.music(this.want);
    } catch (e) {
      console.log("audio", e.message);
    }
  },
  tr: {},
  async music(k) {
    this.want = k;
    if (!this.loop || this.cur === k) return;
    this.cur = k;
    try {
      const b = this.tr[k] || (this.tr[k] = await this.dec(k + ".mp3?v=125"));
      if (this.want !== k) return;
      if (this.src) this.src.stop();
      const s = (this.src = this.ctx.createBufferSource());
      s.buffer = b;
      s.loop = true;
      [s.loopStart, s.loopEnd] = this.loop[k];
      s.connect(this.mg);
      s.start(0, s.loopStart);
    } catch (e) {
      console.log("music", e.message);
    }
  },
  rate(r) {
    if (this.src) this.src.playbackRate.setTargetAtTime(r, this.ctx.currentTime, 0.25);
  },
  muff(f) {
    if (this.lp) this.lp.frequency.setTargetAtTime(f, this.ctx.currentTime, 0.05);
  },
  vol() {
    if (this.ctx) {
      this.sg.gain.value = opt.sfx;
      this.mg.gain.value = opt.mus * 0.5;
    }
  },
  // a sound that runs for as long as something does: rails, the saw
  lps: {},
  hold(k, g, r = 1) {
    if (!this.fx || !this.m[k]) return;
    let q = this.lps[k];
    if (g > 0) {
      if (!q) {
        const s = this.ctx.createBufferSource(),
          v = this.ctx.createGain();
        s.buffer = this.fx;
        s.loop = true;
        s.loopStart = this.m[k][0] + 0.02;
        s.loopEnd = this.m[k][0] + this.m[k][1] - 0.02;
        v.gain.value = 0;
        s.connect(v).connect(this.sg);
        s.start(0, s.loopStart);
        q = this.lps[k] = { s, v };
      }
      q.v.gain.setTargetAtTime(g, this.ctx.currentTime, 0.03);
      q.s.playbackRate.setTargetAtTime(r, this.ctx.currentTime, 0.05);
    } else if (q) {
      q.v.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      q.s.stop(this.ctx.currentTime + 0.3);
      delete this.lps[k];
    }
  },
  play(k, g = 1, r = 1, at) {
    if (!this.fx || !this.m[k]) return;
    const c = this.ctx,
      s = c.createBufferSource(),
      v = c.createGain();
    s.buffer = this.fx;
    s.playbackRate.value = r * rnd(0.96, 1.04);
    let pan = 0;
    if (at) {
      const d = at.distanceTo(P.pos);
      // other people's guns sit under yours, and a crowd of them does not add up to a wall of noise
      const gun = /^(g_|bolt$|smg$|shotgun$)/.test(k),
        q = this.lst || (this.lst = {}),
        n = c.currentTime - (q[k] ?? -9);
      q[k] = c.currentTime;
      g *= clamp(1.15 - d / 46, 0, 1) ** 1.4 * (gun ? 0.4 : 0.75) * (n < 0.09 ? 0.5 : 1);
      pan = clamp(
        V3()
          .subVectors(at, P.pos)
          .dot(V3(-Math.cos(P.yaw), 0, Math.sin(P.yaw))) / 14,
        -0.8,
        0.8,
      );
    }
    if (g < 0.01) return;
    v.gain.value = g;
    s.connect(v);
    if (c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = pan;
      v.connect(p).connect(this.sg);
    } else v.connect(this.sg);
    s.start(0, this.m[k][0], this.m[k][1]);
  },
};
