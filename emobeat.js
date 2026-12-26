// emobeat.js: how fast every emote goes. The dance and its music both read this table, so they can not drift apart
"use strict";
// bpm: beats per minute (0: no beat). bar: beats in a bar. len: beats until the dance starts over (a one time emote: until it ends).
// feel: what the music should be like. at: beats that want an accent. Beat 0 is the moment the emote starts (P.emo.t = 0, b = t * bpm / 60)
const EMO_BPM = {
  ninja: { bpm: 0, bar: 4, len: 4, feel: "none" },
  strut: { bpm: 112, bar: 4, len: 2, feel: "runway, hard kick on every heel", at: [0, 1] },
  glide: { bpm: 116, bar: 4, len: 4, feel: "slick funk, finger snaps on 2 and 4", at: [1, 3] },
  griddy: { bpm: 150, bar: 4, len: 16, feel: "bouncy trap, one skip per beat, bells while the goggles are up", at: [0, 8, 12] },
  loser: { bpm: 152, bar: 4, len: 4, feel: "mocking brass, a jump lands on every beat", at: [0, 1, 2, 3] },
  laugh: { bpm: 118, bar: 4, len: 12, feel: "clown villain, low tuba" },
  clap: { bpm: 78, bar: 4, len: 4, feel: "almost empty, only the claps", at: [0, 1, 2] },
  violin: { bpm: 92, bar: 4, len: 8, feel: "solo violin, sad, one bow stroke per beat" },
  tomato: { bpm: 104, bar: 4, len: 3.4, once: 1, feel: "crowd booing, no beat", at: [1.62] },
  boy: { bpm: 84, bar: 4, len: 8, feel: "dry boom bap, a push on every second beat", at: [0, 2, 4, 6] },
  tpose: { bpm: 60, bar: 4, len: 8, feel: "dark choir" },
  cry: { bpm: 112, bar: 4, len: 12, feel: "music box, too sweet, stops dead at 8 when she drops the act", at: [8] },
  bye: { bpm: 92, bar: 4, len: 8, once: 1, feel: "slow velvet, a little bell when the heart leaves her hand", at: [3.2] },
  passinho: { bpm: 130, bar: 4, len: 16, feel: "Brazilian funk: tamborzao, chopped vocal hits, footwork on every half beat", at: [0, 4, 8, 12] },
  shuffle: { bpm: 126, bar: 4, len: 8, feel: "dark house, four on the floor", at: [0, 1, 2, 3] },
  vogue: { bpm: 122, bar: 4, len: 8, feel: "ballroom house, a crash on every pose", at: [0, 1, 2, 3, 4, 5, 6, 7] },
  wind: { bpm: 82, bar: 4, len: 8, feel: "slow, heavy, sexy: deep 808, one long wave through her body every 4 beats, chest on 0, hips drop on 2", at: [0, 2, 4, 6] },
  smeeze: { bpm: 100, bar: 4, len: 16, feel: "Bay Area hyphy: rubber bass, claps on 2 and 4, a cross step on every beat", at: [0, 8] },
  flex: { bpm: 142, bar: 4, len: 16, feel: "drill: sliding 808. Arms swing on 0 to 8, both arms go up and hit on 8, 10, 12, 14", at: [8, 10, 12, 14] },
  jog: { bpm: 142, bar: 4, len: 16, feel: "same family as flex but silly and happy, one step per beat, one arm goes up over the crowd on 4 to 8 and 12 to 16", at: [4, 12] },
};
