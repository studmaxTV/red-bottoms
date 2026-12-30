// loops.js: load after maps-plus.js.
// 1 Dead Cargo: a stair of containers winds up out of the yard and never ends. High in the red haze one turn looks like the next, and there
//   the game takes you down exactly one turn without a seam. Let go and you fall back into the yard
// 2 Main Event: the stands shove you back into the fight, and over them runs a prison: two floors of cells, red eyes, one line that never ends
"use strict";
const LOOPS = { T: 10, hi: 62 };
{
  const TAU = Math.PI * 2, RED = [1.3, 0.09, 0.13], IRON = [0.24, 0.19, 0.27], BONE = [1.05, 0.94, 0.8];
  const last = () => W.rails[W.rails.length - 1], K6 = window.K6;
  const after = (k, fn) => { const old = MAPS[k].build; MAPS[k].build = function () { old.call(this); const s = _s; fn(); _s = s; }; };
  const h3 = () => (W.h3 && W.h3.o === W.obj ? W.h3 : (W.h3 = { k: W.map, o: W.obj, mv3: [], pads: [], slow: [], fx: [], n: 0 }));

  // ================================================================ Dead Cargo
  {
    const CT = [[0.86, 0.05, 0.08], [0.17, 0.13, 0.17], [1.0, 0.92, 0.84], [0.42, 0.03, 0.06], [0.34, 0.28, 0.34]];
    const Y0 = 16.2, H_ = 2.7, W_ = 2.7, L_ = 7, C = 17.5, E = 18.85, TURNS = 9, UP_ = 0.5, T = LOOPS.T; // 20 boxes a turn, half a metre each
    Object.assign(MAPS.freeway, { top: 140, air: 140 });
    after("freeway", () => {
      const S = h3();
      for (let j = 0; j < 20 * TURNS; j++) {
        const s = Math.floor(j / 5) % 4, a = -E + ((j % 5) + 0.5) * L_, y = Y0 + j * UP_, x = [C, -a, -C, a][s], z = [a, C, -a, -C][s], w = s % 2 ? L_ : W_, d = s % 2 ? W_ : L_;
        // the same twenty colours on every turn, or the seam would show. Only the far end goes dark
        const dim = j > 20 * (TURNS - 2) ? 1 - (j - 20 * (TURNS - 2)) / 44 : 1, tint = CT[[0, 1, 3, 2, 4, 0, 3, 1, 0, 4, 2, 1, 0, 3, 4, 1, 0, 2, 3, 1][j % 20]].map((v) => v * dim);
        box(x - w / 2, y, z - d / 2, w, H_, d, "k_cont", { m: 2.7, tint, cell: 2.7, u: 1 });
        W.col[W.col.length - 1].nog = 1;
        const f = s % 2 ? ["w", "e"] : ["n", "s"];
        for (const g of [0, 1]) { const e = f[g], v = { e: x + w / 2, w: x - w / 2, n: z + d / 2, s: z - d / 2 }[e]; face("k_door", e, v, s % 2 ? z : x, y, W_, H_, { tint, off: -0.03 }); }
      }
      // behind the stair they stand on top of each other without a gap, four to a turn, so the tower is closed all round and the seam stays hidden
      {
        const h = T / 4, IN_ = E + 0.05, OUT = IN_ + 2.7, n = 6, l = (IN_ + OUT) / n, top = Y0 + TURNS * T + h * 2;
        for (let r = 0; Y0 + r * h < top - 0.1; r++) for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) {
          const y = Y0 + r * h, q = (r % 4) * 7 + i * 3 + s * 5, o = [0, 0.16, 0.05, 0.24, 0.1][q % 5]; // some stand a little further back
          const k = y > Y0 + (TURNS - 2) * T ? Math.max(0.12, 1 - (y - Y0 - (TURNS - 2) * T) / 22) : 1, tint = CT[[0, 1, 4, 3, 0, 1, 2, 3, 1, 0, 4][q % 11]].map((v) => v * 0.8 * k);
          const a0 = -IN_ + i * l, a1 = a0 + l - 0.04, d0 = IN_ + o, d1 = OUT, R = [[d0, a0, d1, a1], [-a1, d0, -a0, d1], [-d1, -a1, -d0, -a0], [a0, -d1, a1, -d0]][s];
          box(R[0], y, R[1], R[2] - R[0], h - 0.03, R[3] - R[1], "k_cont", { m: 2.7, tint, cell: 2.7, u: 1, nc: 1 });
        }
        for (const [x0, z0, x1, z1] of [[IN_, -OUT, OUT, OUT], [-OUT, -OUT, -IN_, OUT], [-IN_, IN_, IN_, OUT], [-IN_, -OUT, IN_, -IN_]]) W.col.push({ x0, x1, y0: Y0, y1: top, z0, z1, nog: 1 });
      }
      // four cables hold it all
      for (const a of [1, -1]) for (const b of [1, -1]) tubeq([[a * 21.9, 12.6, b * 21.9], [a * 21.9, Y0 + TURNS * T, b * 21.9]], 0.07, "_w", { tint: IRON }, 4);
      // the line: from the corner stack, under the crane's arms, up into the stair, and then round its inside for ever
      const q = 15.8, r = 2.2, N = 96, R = [], per = 8 * (q - r) + TAU * r;
      const at = (t) => { // t in turns, 0 is the corner where the first box begins (x+, z-)
        const y = Y0 + H_ + 0.62 + t * T; let u = (t - Math.floor(t)) * per;
        for (let k = 0; k < 4; k++) {
          const l = 2 * (q - r), arc = (TAU / 4) * r, c = Math.cos((k * TAU) / 4), s = Math.sin((k * TAU) / 4), P_ = (x, z) => [x * c - z * s, y, x * s + z * c];
          if (u < l) return P_(q, -(q - r) + u); u -= l;
          if (u < arc) { const g = u / r; return P_(q - r + Math.cos(g) * r, q - r + Math.sin(g) * r); } u -= arc;
        }
        return [q, y, -(q - r)];
      };
      const lead = K6.smooth([[-14.4, 8.75, 17.2], [-13.6, 9, 12], [-13.4, 9.8, 0], [-13.4, 10.6, -10], [-10.5, 11.2, -13.2], [0, 12.2, -13.4], [8.5, 14.6, -13.4], [12.8, 16.4, -11], [13.6, 18, -3], at(0.17)], 110);
      for (const p of lead) R.push(p);
      const t0 = 0.17;
      LOOPS.n0 = R.length;
      for (let i = 1; i / N < TURNS - 0.6; i++) R.push(at(t0 + i / N));
      tubeq(R, 0.1, "_w", { tint: RED }, 5); rail(R);
      const h = last(); Object.assign(h, { held: 1, ck: 1, spiral: 1 });
      LOOPS.rail = h; LOOPS.turn = h.L[LOOPS.n0 + 2 * N] - h.L[LOOPS.n0 + N];
      // and two throwers in the yard for whoever is in a hurry
      for (const [x, z, v, d] of LOOPS.pad) K4.pad(x, 0.02, z, v, d, 1.2, [1.6, 0.12, 0.1]);
      S.fx.push(() => { G.uni.uFogD.value = lerp(W.sk.fd, 0.06, sst(clamp((CAM.position.y - 22) / 24, 0, 1))); });
    });
    LOOPS.pad = [[14.6, -9.5, 37.8, [0.95, 0]], [-14.6, 9.5, 42, [-0.9, 0]]]; // where, how hard, which way
    // one turn down. Everything that remembers where she was comes along, so nothing on the screen moves
    const drop = (n) => {
      const d = -T * n;
      for (const v of [P.pos, P.op, P.rp, cs.pv, cs.at, CAM.position]) if (v) v.y += d;
      if (P.rail) { P.rail.s -= LOOPS.turn * n; if (P.rail.oy !== undefined) P.rail.oy += d; }
      for (const L of [parts, tracers, lights]) for (const q of L) for (const k of ["p", "a", "b"]) if (q[k] && q[k].isVector3 && q[k].y > 30) q[k].y += d;
      for (const e of EN) if (!e.net && !e.dead && e.pos.y > 40) { e.pos.y += d; if (e.op) e.op.y += d; }
      if (P.tr && P.tr.isVector3) P.tr.y += d;
      LOOPS.laps = (LOOPS.laps || 0) + n;
    };
    const up0 = updP;
    updP = function (dt) {
      const r = up0.apply(this, arguments);
      if (W.map === "freeway" && state === "play" && P.alive && P.pos.y > LOOPS.hi && !P.grab && !DU && !EXEC.x && (!P.rail || P.rail.r === LOOPS.rail)) {
        // with somebody close in the stair you both stay on the same turn as long as there is stair left
        const near = [...EN, ...NET.G.values()].some((e) => !e.dead && !e.off && e.net && e.pos.y > 30 && e.pos.distanceTo(P.pos) < 24);
        if (!near || P.pos.y > 92) drop(Math.ceil((P.pos.y - LOOPS.hi) / T));
      }
      return r;
    };
  }

  // ================================================================ Main Event
  {
    MAPS.ring.hang = [-23.6, 23.6, 15.5, "metal"];
    after("ring", () => {
      const S = h3(), F1 = 8.9, F2 = 11.9, TOP = 14.9, B = 20.4, n = 20, pitch = (B * 2) / n, IN = [], bar_ = { tint: [0.34, 0.27, 0.36] };
      for (let k = 0; k < 4; k++) {
        const c = Math.round(Math.cos((k * TAU) / 4)), s = Math.round(Math.sin((k * TAU) / 4)), R = (x, y, z) => [x * c - z * s, y, x * s + z * c];
        // a box given on the side z = -B .. , turned to its own side
        const bx = (x0, y0, z0, x1, y1, z1, tex, o) => { const a = R(x0, y0, z0), b = R(x1, y1, z1); box(Math.min(a[0], b[0]), y0, Math.min(a[2], b[2]), Math.abs(a[0] - b[0]), y1 - y0, Math.abs(a[2] - b[2]), tex, o); };
        const nog = () => { W.col[W.col.length - 1].nog = 1; };
        bx(-B, F1, -23.62, B, TOP, -23.3, "dark", { m: 3, nc: 1, tint: [0.35, 0.2, 0.26] });
        for (const y of [F1, F2]) {
          bx(-23.6, y - 0.25, -23.6, 18.6, y, y === F1 ? -18.6 : -19.6, "dark", { m: 2, top: "grate", mt: 1.2 }); nog();
          bx(-23.6, y - 0.3, y === F1 ? -18.72 : -19.72, 18.6, y + 0.05, y === F1 ? -18.6 : -19.6, "_w", { tint: [0.5, 0.03, 0.06], nc: 1 });
        }
        bx(-23.6, TOP, -23.6, B, TOP + 0.3, -B + 0.1, "dark", { m: 2 }); nog();
        // nobody walks through the bars, in or out
        { const a = R(-B, F1, -23.6), b = R(B, TOP, -B - 0.05); W.col.push({ x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: F1, y1: TOP, z0: Math.min(a[2], b[2]), z1: Math.max(a[2], b[2]), nog: 1 }); }
        bx(-23.6, F1, -23.6, -B, TOP, -B, "dark", { m: 3 }); nog();
        for (const y of [F1, F2]) {
          const h = (y === F1 ? F2 - 0.3 : TOP) - y;
          for (let i = 0; i <= n; i++) bx(-B + i * pitch - 0.09, y, -23.3, -B + i * pitch + 0.09, y + h, -B - 0.02, "dark", { m: 2, nc: 1, tint: [0.7, 0.45, 0.55] });
          for (let i = 0; i < n * 6; i++) { if (i % 6 === 0) continue; const x = -B + (i * pitch) / 6; tubeq([R(x, y, -B), R(x, y + h, -B)], 0.035, "_w", bar_, 4); }
          for (const g of [0.95, h - 0.35]) tubeq([R(-B, y + g, -B), R(B, y + g, -B)], 0.045, "_w", bar_, 4);
          for (let i = 0; i < n; i++) for (const o of sr() < 0.45 ? [-0.45, 0.45] : [sr(-0.4, 0.4)]) {
            const p = R(-B + (i + 0.5) * pitch + o, y, -B - 0.62 - sr(0, 0.12));
            IN.push([p[0], y, p[2], Math.atan2(-Math.round(R(0, 0, -1)[0]), -Math.round(R(0, 0, -1)[2])) + sr(-0.12, 0.12), sr(0.98, 1.12)]);
          }
          // a red lamp over every fifth door
          for (let i = 2; i < n; i += 5) { const p = R(-B + (i + 0.5) * pitch, y + h - 0.16, -B + 0.12); cone(p[0], p[1], p[2], 0.12, 0.16, 6, "_w", { tint: [2.4, 0.12, 0.1], em: 1.6, r1: 0.05 }); }
        }
        { const p = R(0, 0, -19); glow(p[0], F1 + 1.6, p[2], 13, [1.1, 0.05, 0.08]); }
      }
      MPLUS.crowdOf(IN, { cell: 1 }); LOOPS.cells = IN.length;
      // and more people, or there were holes: one more row between the stands and the cells, and on top of the cells eight rows that climb outwards all round
      {
        const U_ = [], seat = (r, y, gap, skip, o) => {
          for (let k = 0; k < 4; k++) {
            const u = (k * TAU) / 4, n = Math.floor((r * 2) / gap);
            for (let j = 0; j < n; j++) {
              if (sr() < skip) continue;
              const x = -r + (j + 0.5) * ((r * 2) / n) + sr(-0.14, 0.14), z = -r + sr(-0.12, 0.12), X = x * Math.cos(u) - z * Math.sin(u), Z = x * Math.sin(u) + z * Math.cos(u);
              U_.push([X, y, Z, Math.atan2(-X, -Z) + sr(-0.2, 0.2), sr(0.95, 1.12) * o]);
            }
          }
        };
        seat(23.05, 6.62, 0.8, 0.02, 0.92);
        const N = 8, r0 = 20.5, D = 1.7, R0 = TOP + 0.3, UPY = 1.6;
        for (let i = 0; i < N; i++) {
          const a = r0 + i * D, e = a + D, y = R0 + i * UPY, o = { m: 3, top: "conc", nc: 1, tint: [0.75, 0.6, 0.68] };
          if (i) for (const s of [1, -1]) { box(-e, y - UPY - 0.3, s > 0 ? a : -e, e * 2, UPY + 0.3, D, "dark", o); box(s > 0 ? a : -e, y - UPY - 0.3, -a, D, UPY + 0.3, a * 2, "dark", o); }
          seat(a + (i ? 0.75 : 0.95), y, 0.92 + i * 0.03, 0.05, 1.08);
        }
        // a red lip along the front, and a wall behind the last row
        const e = r0 + N * D, y = R0 + (N - 1) * UPY;
        for (const s of [1, -1]) { box(-e - 0.5, y - 1.5, s > 0 ? e : -e - 0.5, e * 2 + 1, 5, 0.5, "dark", { m: 3, nc: 1 }); box(s > 0 ? e : -e - 0.5, y - 1.5, -e, 0.5, 5, e * 2, "dark", { m: 3, nc: 1 }); }
        const q = 20.35; tubeq([[-q, TOP + 0.36, -q], [q, TOP + 0.36, -q], [q, TOP + 0.36, q], [-q, TOP + 0.36, q], [-q, TOP + 0.36, -q]], 0.07, "_w", { tint: RED }, 4);
        MPLUS.crowdOf(U_, { far: 1 }); LOOPS.high = U_.length;
      }
      // the lines: the lip of the lower floor, the lip of the upper one, and one between them that climbs and dives past every cell
      const sq = (q, c, y, m = 16) => { const P_ = []; for (let k = 0; k < 4; k++) { const u = (k * TAU) / 4, R = (x, z) => [x * Math.cos(u) - z * Math.sin(u), 0, x * Math.sin(u) + z * Math.cos(u)]; for (let j = 0; j < m; j++) P_.push(R(lerp(-(q - c), q - c, j / m), -q)); for (let j = 0; j < 8; j++) { const g = (j / 8) * (TAU / 4) - TAU / 4; P_.push(R(q - c + Math.cos(g) * c, -(q - c) + Math.sin(g) * c)); } } P_.forEach((p, i) => (p[1] = y(i / P_.length))); P_.push(P_[0].slice()); return P_; };
      for (const [q, c, y, t] of [[18.5, 1.6, () => F1 + 0.1, BONE], [19.5, 1.6, () => F2 + 0.1, BONE], [16.6, 3.2, (u) => 10.9 - 1.9 * Math.cos(u * TAU * 4), RED]]) {
        const P_ = sq(q, c, y); tubeq(P_, 0.085, "_w", { tint: t }, 5); rail(P_); Object.assign(last(), { held: 1, ck: 1, zloop: 1, jail: 1 });
        if (t === RED) for (let i = 0; i < P_.length - 1; i += 6) { const p = P_[i], l = Math.max(Math.abs(p[0]), Math.abs(p[2])), g = 19.6 / l; tubeq([p, [p[0] * g, Math.max(p[1] + 0.6, F2 - 0.1), p[2] * g]], 0.035, "_w", { tint: IRON }, 4); }
      }
      // the way up: a thrower in each corner of the floor, and four lines from the lights
      for (const a of [1, -1]) for (const b of [1, -1]) K4.pad(a * LOOPS.pad2[0], 0.02, b * LOOPS.pad2[0], LOOPS.pad2[1], [a * LOOPS.pad2[2], b * LOOPS.pad2[2]], 0.85, [1.6, 0.06, 0.1]);
      for (const s of [1, -1]) for (const L of [[[s * 8, 10.34, 0], [s * 18.4, F1 + 0.35, 0]], [[0, 10.34, s * 6], [0, F1 + 0.35, s * 18.4]]]) { const P_ = [L[0], L[0].map((v, i) => (v + L[1][i]) / 2 - (i === 1 ? 0.25 : 0)), L[1]]; tubeq(P_, 0.06, "_w", { tint: IRON }, 4); rail(P_); last().held = 1; }
    });
    LOOPS.pad2 = [13, 26.6, 7];
    // the people in the stands do not want you there. A moment on their row and they throw you back
    const wt = worldTick;
    let bang = 0, can = 0;
    const push = (p, dt) => {
      const m = Math.max(Math.abs(p.pos.x), Math.abs(p.pos.z));
      // up on the cells it is their place as well
      if (m > 20 && p.pos.y > 14.9 && p.ground && (p.shv || 0) < G.time) { const l = Math.hypot(p.pos.x, p.pos.z); p.vel.x = (-p.pos.x / l) * 13; p.vel.z = (-p.pos.z / l) * 13; p.vel.y = 5; p.ground = false; p.air = 1; p.shv = G.time + 1; AU.play("roar", 0.35, 1.2, p.pos); return; }
      if (m < 14.1 || p.pos.y < 0.9 || p.pos.y > 6.4 || p.rail || p.grab || (p.shv || 0) > G.time) { p.shvT = 0; return; }
      let best = null, bd = 1.25;
      for (const f of MPLUS.fans) { const d = Math.hypot(f[0] - p.pos.x, f[2] - p.pos.z); if (d < bd && Math.abs(f[1] - p.pos.y) < 1) { bd = d; best = f; } }
      if (!best || (p.shvT = (p.shvT || 0) + dt) < 0.3) return;
      const l = Math.hypot(p.pos.x, p.pos.z) || 1;
      p.vel.x = (-p.pos.x / l) * 14; p.vel.z = (-p.pos.z / l) * 14; p.vel.y = 6.5;
      p.ground = false; p.air = 1; p.shv = G.time + 1.1; p.shvT = 0;
      LOOPS.shoves = (LOOPS.shoves || 0) + 1;
      AU.play("punch", 0.55, 0.8, p.pos); AU.play("roar", 0.35, 1.2, p.pos);
      if (p === P) FXV.shake += 0.18;
    };
    worldTick = function (dt) {
      wt.apply(this, arguments);
      if (W.map !== "ring" || state !== "play") return;
      if (P.alive && !(window.COUNT && COUNT.on)) push(P, dt);
      for (const e of EN) if (!e.dead && !e.net && !e.boss && e.vel) push(e, dt);
      // somebody always throws something into the ring
      if ((can -= dt) < 0 && MPLUS.fans && parts.length < 300) {
        can = rnd(0.25, 0.8);
        const f = pick(MPLUS.fans), l = Math.hypot(f[0], f[2]), v = rnd(0.75, 1.05), t = 1.25;
        parts.push({ p: V3(f[0], f[1] + 1.9, f[2]), v: V3((-f[0] * v) / t, 7.5, (-f[2] * v) / t), t: 0, l: 1.7, s: 0.07, c: pick([[0.8, 0.7, 0.55], [0.7, 0.05, 0.08], [0.25, 0.4, 0.2]]), g: 13, str: 1 });
      }
      // bars ring when you go past
      const m = Math.max(Math.abs(P.pos.x), Math.abs(P.pos.z));
      if ((bang -= dt) < 0 && P.alive && P.pos.y > 7.6 && P.pos.y < 14.6 && m > 14.5) { bang = rnd(0.35, 0.8); AU.play(Math.random() < 0.25 ? "growl" : "clang", 0.3, rnd(0.6, 0.85), P.pos); }
    };
  }
}
