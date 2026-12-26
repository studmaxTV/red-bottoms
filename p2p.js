// p2p.js: rooms without Claude. Players connect straight to each other (WebRTC, through PeerJS).
// Whoever opens a room also answers for its code: they tell newcomers who is here, and pass messages along
// for any two players whose home networks refuse to talk directly. If they leave, another player takes the code over.
"use strict";
const P2P = {
  KEEP: 1000,
  GONE: 9000,
  WAIT: 24000,
  CAP: (n) => (/-[wt]/.test(n) ? 4 : /-d/.test(n) ? 2 : 8),
  rid: () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => "abcdefghijklmnopqrstuvwxyz234567"[b & 31]).join(""),
  // browsers slow a hidden tab's timers to a crawl, and people tab out to send the link. A worker's clock keeps time
  clock(f, ms) {
    let w, t;
    try {
      const u = URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0)," + ms + ")"]));
      w = new Worker(u);
      w.onmessage = f;
    } catch {
      t = setInterval(f, ms);
    }
    return {
      stop() {
        w && w.terminate();
        clearInterval(t);
      },
    };
  },
  // a local matchmaker, for the tests only
  cfg() {
    const q = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).get("peer");
    return q
      ? {
          host: "127.0.0.1",
          port: +q,
          path: "/",
          secure: false,
          config: P2P.RELAY.length ? { iceServers: P2P.RELAY, iceTransportPolicy: "relay" } : { iceServers: [] },
        }
      : { config: { iceServers: [...P2P.RELAY, { urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }] } };
  },
  // a relay carries the match when two home routers refuse to talk directly. PeerJS's own free one was shut down, so put one here: {urls,username,credential}
  // the login comes from the helper named in relay.js, so it is never in the game's own files. No answer in 4 seconds: play without one
  RELAY: [],
  async relay() {
    const L = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).get("relay"),
      u = L ? "http://127.0.0.1:" + +L + "/" : typeof RELAY_HELPER === "string" ? RELAY_HELPER : "";
    if (!u || (this.RELAY.length && Date.now() < this.till)) return;
    const c = new AbortController(),
      t = setTimeout(() => c.abort(), 4000);
    try {
      const r = await fetch(u, { signal: c.signal, cache: "no-store" });
      if (!r.ok) throw 0;
      const j = await r.json();
      this.RELAY = (Array.isArray(j.iceServers) ? j.iceServers : []).filter((s) => s && s.urls && s.username && s.credential).slice(0, 3);
      this.till = Date.now() + 36e5;
    } catch {
      this.RELAY = [];
    }
    clearTimeout(t);
  },
  peer(id, taken) {
    return new Promise((ok, no) => {
      const p = new Peer(id, this.cfg());
      let up = 0;
      const t = setTimeout(() => {
        if (!up) {
          p.destroy();
          no(Error("timeout"));
        }
      }, 12000);
      p.on("open", () => {
        clearTimeout(t);
        if (!up) {
          up = 1;
          ok(p);
        }
      });
      p.on("error", (e) => {
        if (!up && e.type !== "peer-unavailable") {
          up = 1;
          clearTimeout(t);
          p.destroy();
          no(e);
        } else if (up && e.type === "unavailable-id" && taken) {
          p.destroy();
          taken();
        }
      });
      // losing the matchmaker does not touch a running match, it only stops new people finding it
      p.on("disconnected", () => {
        if (up && !p.destroyed)
          setTimeout(() => {
            try {
              if (!p.destroyed && p.disconnected) p.reconnect();
            } catch {}
          }, 800);
      });
    });
  },
  dial(p, id, ms = 9000, metadata) {
    return new Promise((ok, no) => {
      const c = p.connect(id, { serialization: "json", reliable: false, metadata });
      if (!c) return no(Error("offline"));
      let done = 0;
      const end = (f, v) => {
          if (done) return;
          done = 1;
          clearTimeout(t);
          p.off("error", er);
          f(v);
        },
        bad = (e) => {
          end(no, e);
          try {
            c.close();
          } catch {}
        },
        er = (e) => {
          if (e.type === "peer-unavailable" && String(e.message).includes(id)) bad(e);
        },
        t = setTimeout(() => bad(Error("timeout")), ms);
      p.on("error", er);
      c.on("open", () => end(ok, c));
      c.on("error", bad);
      c.on("close", () => end(no, Error("closed")));
    });
  },
};
class P2PRoom {
  constructor(name) {
    this.name = name;
    this.id = P2P.rid();
    this.hubId = "redbottoms-" + name;
    this.M = new Map();
    this.hs = [];
    this.bye = [];
    this.links = new Map();
    this.dl = new Map();
    this.seq = 0;
    this.me = {};
    this.seen = {};
    this.hb = 0;
    this.list = [];
    this.first = false;
    this.M.set(this.id, this.row(this.id, {}, true));
  }
  row(id, presence, me = false) {
    return { peer: id, sameTab: me, isMe: me, presence, updatedAt: Date.now() };
  }
  pid(id) {
    return "rbp-" + id;
  }
  async open() {
    await P2P.relay();
    this.p = await P2P.peer(this.pid(this.id));
    this.p.on("connection", (c) => this.link(c, String(c.peer).slice(4)));
    try {
      await this.enter();
    } catch (e) {
      this.shut();
      throw e;
    }
    this.t = P2P.clock(() => {
      this.beat();
      if (++this.hb % 5 === 0)
        for (const p of [this.p, this.hub])
          try {
            p && !p.destroyed && !p.disconnected && p.socket.send({ type: "HEARTBEAT" });
          } catch {}
    }, P2P.KEEP);
    this.onHide = () => this.leave();
    addEventListener("pagehide", this.onHide);
    return this;
  }
  // take the code if it is free, otherwise knock on whoever holds it. A code can stay taken for a minute after a crash, so keep trying a while
  async enter() {
    const end = Date.now() + P2P.WAIT;
    let last;
    while (!this.shutd && Date.now() < end) {
      try {
        this.hub = await P2P.peer(this.hubId, () => this.dethroned());
        if (this.shutd) {
          this.hub.destroy();
          return;
        }
        this.first = !this.joined;
        this.host();
        return;
      } catch (e) {
        last = e;
        if (e.type !== "unavailable-id") throw e;
        this.seenHub = 1;
      }
      try {
        await this.knock();
        return;
      } catch (e) {
        last = e;
        if (e.code === "limit_reached") throw e;
      }
      await new Promise((r) => setTimeout(r, 900 + Math.random() * 900));
    }
    if (last && last.message === "timeout" && this.seenHub) {
      const e = Error("blocked");
      e.code = "blocked";
      throw e;
    }
    throw last || Error("timeout");
  }
  // ---- answering for the room
  host() {
    this.joined = 1;
    this.kids = new Map();
    this.up = null;
    this.hub.on("connection", (c) => {
      const id = String(c.metadata || "");
      if (!/^[a-z2-7]{12}$/.test(id) || c.peer !== this.pid(id)) {
        c.on("open", () => c.close());
        return;
      }
      c.on("open", () => {
        if (!this.kids.has(id) && this.kids.size + 1 >= P2P.CAP(this.name)) {
          c.send({ full: 1 });
          setTimeout(() => c.close(), 600);
          return;
        }
        const old = this.kids.get(id);
        this.kids.set(id, c);
        if (old && old !== c) old.close();
        this.tell();
      });
      c.on("data", (d) => {
        if (this.kids.get(id) !== c || !d || typeof d !== "object") return;
        c.at = Date.now();
        if (Array.isArray(d.to) && d.i === id) {
          for (const t of d.to.slice(0, 8)) {
            if (t === this.id) this.take(d, id);
            else {
              const k = this.kids.get(t);
              if (k) this.put(k, { i: d.i, n: d.n, p: d.p, bye: d.bye });
            }
          }
        }
      });
      const off = () => {
        if (this.kids.get(id) === c) {
          this.kids.delete(id);
          this.tell();
        }
      };
      c.on("close", off);
      c.on("error", off);
      c.at = Date.now();
    });
    this.tell();
  }
  tell() {
    this.list = [this.id, ...this.kids.keys()];
    for (const c of this.kids.values()) if (c.open) c.send({ L: this.list });
    this.mesh();
  }
  // the matchmaker dropped us and somebody else now answers for this code: join them instead of sitting in a second copy of the room
  dethroned() {
    if (this.shutd) return;
    const h = this.hub,
      k = this.kids;
    this.hub = null;
    this.kids = new Map();
    for (const c of k.values()) c.close();
    h && h.destroy();
    this.again();
  }
  // ---- being a guest
  async knock() {
    const c = await P2P.dial(this.p, this.hubId, 9000, this.id);
    await new Promise((ok, no) => {
      const t = setTimeout(() => {
        c.close();
        no(Error("timeout"));
      }, 6000);
      c.on("data", (d) => {
        if (!d || typeof d !== "object") return;
        if (d.full) {
          clearTimeout(t);
          const e = Error("full");
          e.code = "limit_reached";
          no(e);
          return;
        }
        if (Array.isArray(d.L)) {
          clearTimeout(t);
          this.list = d.L.filter((x) => typeof x === "string" && /^[a-z2-7]{12}$/.test(x)).slice(0, 8);
          this.upAt = Date.now();
          ok();
          this.mesh();
        } else {
          this.upAt = Date.now();
          this.take(d, d.i);
        }
      });
      c.on("close", () => {
        clearTimeout(t);
        no(Error("closed"));
      });
    });
    this.up = c;
    this.joined = 1;
    const lost = () => {
      if (this.up !== c || this.shutd) return;
      this.up = null;
      this.again();
    };
    c.on("close", lost);
    c.on("error", lost);
  }
  async again() {
    if (this.busy || this.shutd) return;
    this.busy = 1;
    while (!this.shutd && !this.up && !(this.hub && !this.hub.destroyed)) {
      await new Promise((r) => setTimeout(r, 300 + Math.random() * 1500));
      try {
        await this.enter();
      } catch (e) {
        if (e.code === "limit_reached") break;
        if (this.M.size < 2 && e.type !== "unavailable-id" && !navigator.onLine) {
          this.fail();
          break;
        }
      }
    }
    this.busy = 0;
  }
  fail() {
    for (const f of this.bye) f && f();
  }
  // ---- a direct line to every other player. The lower id dials, so two players never dial each other at once
  mesh() {
    for (const id of this.list) {
      if (id === this.id || this.id > id) continue;
      const l = this.links.get(id);
      if (l && l.open) continue;
      const k = this.dl.get(id) || { n: 0, at: 0 };
      if (k.on || Date.now() < k.at || k.n > 4) continue;
      k.on = 1;
      k.n++;
      this.dl.set(id, k);
      P2P.dial(this.p, this.pid(id), 12000)
        .then(
          (c) => {
            this.link(c, id);
          },
          () => {},
        )
        .finally(() => {
          k.on = 0;
          k.at = Date.now() + 4000 * k.n;
        });
    }
  }
  link(c, id) {
    if (!/^[a-z2-7]{12}$/.test(id) || id === this.id) {
      c.close();
      return;
    }
    const set = () => {
      const o = this.links.get(id);
      this.links.set(id, c);
      if (o && o !== c) o.close();
      this.put(c, this.msg());
    };
    if (c.open) set();
    else c.on("open", set);
    c.on("data", (d) => {
      if (this.links.get(id) === c) this.take(d, id);
    });
    const off = () => {
      if (this.links.get(id) === c) this.links.delete(id);
    };
    c.on("close", off);
    c.on("error", off);
  }
  // ---- messages: everything a player says is their whole state, so only the newest one matters
  msg() {
    return { i: this.id, n: ++this.seq, p: this.me };
  }
  put(c, m) {
    try {
      const b = c.dataChannel && c.dataChannel.bufferedAmount;
      if (c.open && !(b > 60000)) c.send(m);
    } catch {}
  }
  take(d, from) {
    if (!d || typeof d !== "object" || d.i !== from || from === this.id || typeof from !== "string" || !/^[a-z2-7]{12}$/.test(from)) return;
    if (d.bye) {
      this.seen[from] = 1 / 0;
      this.lose(from);
      if (this.up && from === this.list[0]) {
        const u = this.up;
        this.up = null;
        u.close();
        this.again();
      }
      return;
    }
    if (!d.p || typeof d.p !== "object" || !Number.isFinite(d.n) || d.n <= (this.seen[from] || 0)) return;
    if (!this.M.has(from) && this.M.size >= P2P.CAP(this.name)) return;
    this.seen[from] = d.n;
    this.M.set(from, this.row(from, d.p));
    this.fire();
  }
  lose(id) {
    if (this.M.delete(id)) this.fire();
  }
  fire() {
    const peers = this.peers();
    for (const h of this.hs) h({ peers });
  }
  say(bye) {
    const m = this.msg(),
      far = [];
    if (bye) {
      m.bye = 1;
      delete m.p;
    }
    for (const id of new Set([...this.list, ...this.links.keys(), ...this.M.keys()])) {
      if (id === this.id) continue;
      const l = this.links.get(id);
      if (l && l.open) this.put(l, m);
      else if (this.list.includes(id)) far.push(id);
    }
    if (!far.length) return;
    if (this.hub) {
      for (const id of far) {
        const k = this.kids.get(id);
        if (k) this.put(k, m);
      }
    } else if (this.up) this.put(this.up, { ...m, to: far });
  }
  beat() {
    const now = Date.now();
    if (now - (this.said || 0) > P2P.KEEP * 0.8) this.say();
    for (const [id, v] of this.M) if (id !== this.id && now - v.updatedAt > P2P.GONE) this.lose(id);
    if (this.hub) {
      let ch = 0;
      for (const [id, c] of this.kids)
        if (now - Math.max(c.at || 0, (this.M.get(id) || {}).updatedAt || 0) > P2P.GONE * 2) {
          this.kids.delete(id);
          c.close();
          ch = 1;
        }
      ch ? this.tell() : this.mesh();
    } else {
      const h = this.list[0],
        heard = Math.max(this.upAt || 0, (this.M.get(h) || {}).updatedAt || 0);
      if (this.up && now - heard > P2P.GONE) {
        const u = this.up;
        this.up = null;
        u.close();
        this.again();
      }
      this.mesh();
    }
  }
  // ---- what the game uses
  peers() {
    return [...this.M.values()];
  }
  presence(p) {
    const n = { ...this.me, ...p };
    for (const k in n) if (n[k] === null) delete n[k];
    this.me = n;
    const r = this.M.get(this.id);
    r.presence = n;
    r.updatedAt = this.said = Date.now();
    this.say();
    return Promise.resolve();
  }
  onPeers(h, bye) {
    this.hs.push(h);
    this.bye.push(bye);
    setTimeout(() => h({ peers: this.peers() }), 0);
    return () => {
      this.hs = this.hs.filter((x) => x !== h);
      this.bye = this.bye.filter((x) => x !== bye);
    };
  }
  connected() {
    return !this.shutd;
  }
  direct() {
    return [...this.links.values()].filter((c) => c.open).length;
  }
  async leave() {
    if (this.shutd) return;
    this.say(1);
    this.shutd = 1;
    this.hs = [];
    this.bye = [];
    this.t && this.t.stop();
    removeEventListener("pagehide", this.onHide);
    setTimeout(() => this.shut(), document.visibilityState === "hidden" ? 0 : 150);
  }
  shut() {
    this.shutd = 1;
    this.t && this.t.stop();
    this.hub && this.hub.destroy();
    this.p && this.p.destroy();
  }
}
// the door: nothing is shared until somebody opens or joins a room by its code, so strangers never see who is playing
const p2pDoor = () => {
  const me = { peer: "me", sameTab: true, isMe: true, presence: {}, updatedAt: 0 };
  return {
    name: "door",
    peers: () => [me],
    presence: () => Promise.resolve(),
    onPeers: () => () => {},
    connected: () => true,
    async leave() {},
    join: (n) => new P2PRoom(n).open(),
  };
};
const inviteUrl = (c) => location.origin + location.pathname + "?room=" + c;
