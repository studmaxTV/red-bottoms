// emomus.js: the music of the emotes. One small loop per emote (emu/<id>.mp3), loaded the first time somebody does it.
// emu/emu.json says per loop: bpm, beats in the loop, pre (seconds in front of beat 0), dur (length of the file), once
"use strict";
const EMU = {
  V: new Map(), B: {}, n: 0, T: null, own: 0,
  FADE: 0.08, FAR: 30, MAX: 3,
  table() {
    return this.tp || (this.tp = fetch("emu/emu.json").then((r) => { if (!r.ok) throw Error(r.status); return r.json(); }).then((j) => (this.T = j)).catch((e) => { this.T = {}; console.log("emote music", e.message); }));
  },
  // B[id]: a buffer, 0 while it is on its way, -1 if there is none (then the plain old drums play)
  async load(id) {
    if (this.B[id] !== undefined || !AU.ctx) return;
    this.B[id] = 0;
    try {
      await this.table();
      const m = this.T[id];
      if (!m) return void (this.B[id] = -1);
      const r = await fetch("emu/" + id + (m.ext || ".mp3"));
      if (!r.ok) throw Error(r.status);
      const a = await r.arrayBuffer(), b = await new Promise((o, n) => AU.ctx.decodeAudioData(a, o, n));
      // some browsers keep the empty bit an mp3 starts with: 1105 samples
      m.off = m.pre + (b.duration > m.dur + 0.02 ? 1105 / 44100 : 0);
      m.len = Math.min((m.beats * 60) / m.bpm, b.duration - m.off);
      this.B[id] = b;
    } catch (e) {
      this.B[id] = -1;
      console.log("emote music", id, e.message);
    }
  },
  // the way to the speakers: past the game's own music, which steps back while somebody dances
  bus() {
    if (this.g) return this.g;
    const c = AU.ctx;
    this.g = c.createGain();
    this.g.gain.value = opt.mus;
    this.g.connect(AU.lp);
    this.dk = c.createGain();
    AU.mg.disconnect();
    AU.mg.connect(this.dk).connect(AU.lp);
    return this.g;
  },
  // every tick of an emote. p: its clock { t }, at: where she is, null if it is you. True: the music has it, no extra drums
  on(p, e, at) {
    if (!AU.ctx) return false;
    const b = this.B[e.id];
    if (b === undefined) this.load(e.id);
    if (b === -1) return false;
    if (!b || AU.ctx.state !== "running") return true;
    let v = this.V.get(p);
    if (v && (v.id !== e.id || p.t < v.pt - 0.2)) { this.stop(p); v = null; }
    const now = AU.ctx.currentTime, m = this.T[e.id], q = m.bpm / 60;
    let k = (e.bpm || 120) / m.bpm;
    if (k < 0.85 || k > 1.18) k = 0;
    const g = this.gain(at);
    if (!v) {
      if (g < 0.01 || (m.once && p.t * q > m.beats - 0.2) || (at && [...this.V.values()].filter((x) => x.at).length >= this.MAX)) return true;
      v = this.start(p, e.id, b, m, k || 1, at);
    }
    v.seen = this.n;
    v.wall = performance.now();
    v.pt = p.t;
    if (v.end) return true;
    // where the loop is against where the dance is, in seconds. Small slips are pulled back by speed, big ones jump
    v.pos += (now - v.last) * v.rate;
    v.last = now;
    if (k) {
      const L = m.once ? 1e9 : m.len;
      let er = p.t * k + v.lat * k - v.pos;
      er -= Math.round(er / L) * L;
      v.er += (er - v.er) * 0.08;
      if (Math.abs(v.er) > 0.22) { this.stop(p); return true; }
      const r = k * (1 + (Math.abs(v.er) > 0.012 ? clamp(v.er * 0.5, -0.04, 0.04) : 0));
      if (Math.abs(r - v.rate) > 0.0015) v.s.playbackRate.value = v.rate = r;
    }
    if (at && this.n % 4 === 0) {
      v.v.gain.setTargetAtTime(g, now, 0.06);
      if (v.p) v.p.pan.setTargetAtTime(this.pan(at), now, 0.08);
    }
    v.g = g;
    return true;
  },
  gain(at) {
    return at ? clamp(1.05 - at.distanceTo(CAM.position) / this.FAR, 0, 1) ** 1.6 * 0.75 : 1;
  },
  pan(at) {
    return clamp(((at.x - CAM.position.x) * CAM.matrixWorld.elements[0] + (at.z - CAM.position.z) * CAM.matrixWorld.elements[2]) / 14, -0.7, 0.7);
  },
  start(p, id, b, m, k, at) {
    const c = AU.ctx, s = c.createBufferSource(), v = c.createGain(), f = c.createGain(), t = c.currentTime;
    s.buffer = b;
    if (!m.once) { s.loop = true; s.loopStart = m.off; s.loopEnd = m.off + m.len; }
    // what you hear left a moment ago: start that much further in
    const lat = clamp(c.outputLatency || c.baseLatency || 0, 0, 0.12);
    let pos = (p.t + lat) * k;
    if (!m.once) pos %= m.len;
    s.playbackRate.value = k;
    f.gain.setValueAtTime(p.t < 0.05 ? 0.4 : 0, t);
    f.gain.linearRampToValueAtTime(1, t + this.FADE);
    const g = this.gain(at);
    v.gain.value = g;
    s.connect(f).connect(v);
    const x = { id, s, f, v, at, g, lat, pos, last: t, rate: k, er: 0, n0: this.n };
    if (at && c.createStereoPanner) {
      x.p = c.createStereoPanner();
      x.p.pan.value = this.pan(at);
      v.connect(x.p).connect(this.bus());
    } else v.connect(this.bus());
    s.start(t, m.off + pos);
    s.onended = () => { x.end = 1; v.disconnect(); if (x.p) x.p.disconnect(); };
    this.V.set(p, x);
    if (!this.iv) this.iv = setInterval(() => this.watch(), 120);
    this.duck();
    return x;
  },
  stop(p) {
    const v = this.V.get(p);
    if (!v) return;
    this.V.delete(p);
    const t = AU.ctx.currentTime, d = this.T[v.id].once ? 0.35 : this.FADE;
    v.f.gain.cancelScheduledValues(t);
    v.f.gain.setValueAtTime(Math.min(1, v.f.gain.value), t);
    v.f.gain.linearRampToValueAtTime(0, t + d);
    try { v.s.stop(t + d + 0.02); } catch (e) {}
    this.duck();
  },
  duck() {
    if (!this.dk) return;
    let g = 0;
    for (const v of this.V.values()) if (!v.end) g = Math.max(g, v.g);
    const to = 1 - 0.9 * Math.min(1, g * 1.4);
    if (Math.abs(to - (this.dv ?? 1)) < 0.02) return;
    this.dv = to;
    this.dk.gain.setTargetAtTime(to, AU.ctx.currentTime, to < 0.99 ? 0.06 : 0.35);
  },
  // every tick of the game: whoever was not dancing this tick has stopped
  step() {
    this.n++;
    if (!this.V.size) return;
    if (P.emo) this.own = P.emo;
    for (const [p, v] of this.V) if (v.at ? v.seen < this.n - 12 : p !== P.emo) this.stop(p);
    if (this.n % 6 === 0) this.duck();
    if (this.g && Math.abs(this.g.gain.value - opt.mus) > 0.004) this.g.gain.setTargetAtTime(opt.mus, AU.ctx.currentTime, 0.03);
  },
  // the game itself can stand still: pause, a menu, another tab
  watch() {
    for (const [p, v] of this.V) if (performance.now() - v.wall > 400 || state !== "play") this.stop(p);
    if (!this.V.size) { clearInterval(this.iv); this.iv = 0; }
  },
  // the wheel is open and she rests on one: fetch it already
  warm(id) {
    clearTimeout(this.wt);
    this.wt = setTimeout(() => this.load(id), 90);
  },
};
