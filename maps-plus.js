// maps-plus.js: three wishes for the maps. Load it after maps.js ... maps7.js, world.js, dragon.js and train.js. It changes nothing in those files.
// 1 Dead Cargo: no crate, plate or swinging box in a line on or round the crane
// 2 Main Event: one stand all the way round, every lip one line without an end, and a crowd on it
// 3 the dragon flies in Midnight Cross, Hell Penthouse, Thorn Garden, The Block, The Vein and Eclipse Keep
"use strict";
const MPLUS = { paths: {} };
{
  const TAU = Math.PI * 2, RED = [1.3, 0.09, 0.13], IRON = [0.24, 0.19, 0.27], BONE = [1.05, 0.94, 0.8];
  const last = () => W.rails[W.rails.length - 1];
  const after = (k, fn) => { const old = MAPS[k].build; MAPS[k].build = function () { old.call(this); const s = _s; fn(); _s = s; }; };
  const fix = (k, fn) => { const old = FIXM[k]; FIXM[k] = () => { old && old(); fn(); }; };
  // take triangles out again before they are baked. no(x, y, z): is this corner part of what has to go? All three have to be
  const cut = (tex, no) => {
    for (const t of tex) {
      const q = W.q[t];
      if (!q) continue;
      const p = q.p, bad = (i) => no(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]), I_ = [];
      for (let i = 0; i < q.i.length; i += 3) if (!(bad(q.i[i]) && bad(q.i[i + 1]) && bad(q.i[i + 2]))) I_.push(q.i[i], q.i[i + 1], q.i[i + 2]);
      q.i = I_;
    }
  };

  // ================================================================ Dead Cargo
  {
    const old = MAPS.freeway.build;
    MAPS.freeway.build = function () {
      // the two crates on the iron deck stood in the line that goes round the crane: smaller, and clear of it
      const box0 = box;
      box = (x, y, z, w, h, d, t, o) => {
        if (t === "plank" && y === 3.2 && w === 1.2 && Math.abs(Math.abs(x + 0.6) - 4.3) < 0.01) { const g = Math.sign(x); return box0(g * 3.72 - 0.45, y, g * 3.72 - 0.45, 0.9, 0.9, 0.9, t, o); }
        return box0(x, y, z, w, h, d, t, o);
      };
      try { old.call(this); } finally { box = box0; }
      // the line that winds up the crane went through the corner of the plate under the cab. Now it swings wide there and comes in over the plate
      const C = W.rails.filter((r) => !r.edge && r.len > 25 && r.p.every((v) => Math.abs(Math.hypot(v.x, v.z) - 4.15) < 0.12));
      if (C.length) {
        const S = C.flatMap((r) => r.p);
        W.rails = W.rails.filter((r) => !C.includes(r));
        cut(["_w"], (x, y, z) => Math.abs(Math.hypot(x, z) - 4.15) < 0.3 && y > 4.3 && S.some((v) => Math.abs(v.y - y) < 0.5 && Math.hypot(v.x - x, v.z - z) < 0.55));
        const P_ = [], N = 34;
        for (let i = 0; i <= N; i++) {
          const f = i / N, a = 0.4 + f * 1.75 * TAU, r = 4.5 + 1.15 * sst(clamp((f - 0.58) / 0.13, 0, 1)) - 2.75 * sst(clamp((f - 0.92) / 0.08, 0, 1));
          P_.push([Math.cos(a) * r, lerp(4.6, 13.5, f), Math.sin(a) * r]);
        }
        K6.ride_(K6.smooth(P_, 170), 0.1, RED, 5);
      }
      // the box on the hook went round the yard, straight through the four heavy chains. It hangs from one arm of the crane now and rolls out and back along it
      const m = W.mov[W.mov.length - 1];
      if (m && m.per === 40) {
        m.at = (t, o) => { const a = (t * TAU) / 40; o.p.set(0, 8.5 + 0.12 * Math.sin(a * 3), 11.4 + 4.6 * Math.cos(a)); };
        for (const b of m.col) b.sw = { x0: b.l[0] - 0.3, x1: b.l[3] + 0.3, z0: b.l[2] + 6.5, z1: b.l[5] + 16.3 };
        moveTo(m, mclk(), 1);
        for (const s of [1, -1]) tubeq([[s * 0.5, 15.28, 6.6], [s * 0.5, 15.28, 16.2]], 0.05, "_w", { tint: IRON }, 4);
      }
    };
  }
  // the lines along the edges are found by the game itself. Where one of them runs on into the next box it ends there now
  const trim = () => {
    const out = [];
    for (const r of W.rails) {
      if (!r.edge || r.mv || r.dyn || r.len < 1) { out.push(r); continue; }
      const n = Math.max(2, Math.ceil(r.len / 0.12)), ok = (s) => {
        const p = railP(r, s, V3());
        return !near(p.x, p.z).some((b) => !b.edge && !b.mv && !b.mv3 && p.x > b.x0 - 0.3 && p.x < b.x1 + 0.3 && p.z > b.z0 - 0.3 && p.z < b.z1 + 0.3 && p.y + 1.55 > b.y0 && p.y + 0.3 < b.y1);
      };
      let a = null, whole = 1;
      const S = [];
      for (let i = 0; i <= n; i++) { const g = ok((i / n) * r.len); if (!g) whole = 0; if (g && a === null) a = i; if ((!g || i === n) && a !== null) { S.push([a / n, (g ? i : i - 1) / n]); a = null; } }
      if (whole) { out.push(r); continue; }
      for (const [u, v] of S) {
        if ((v - u) * r.len < 1.4) continue;
        const P_ = [railP(r, u * r.len, V3())]; r.p.forEach((q, i) => { if (r.L[i] > u * r.len + 0.05 && r.L[i] < v * r.len - 0.05) P_.push(q.clone()); }); P_.push(railP(r, v * r.len, V3()));
        const K = W.rails; W.rails = []; rail(P_.map((q) => q.toArray())); out.push(Object.assign(last(), { edge: 1 })); W.rails = K;
      }
    }
    W.rails = out;
  };
  { const f = finish; finish = function (M) { f(M); if (W.map === "freeway" || W.map === "ring") trim(); }; }

  // ================================================================ Main Event
  // everybody who paid to be here. Four kinds of people, one draw call each; they move in the shader, on the clock that everybody shares
  // o.cell: the ones behind bars. They wait at the back with red eyes and come to the bars when you pass
  const PP = { value: V3(0, -99, 0) }; // where you are
  const crowd = (L, o = {}) => {
    const kinds = [], BK = [0.05, 0.035, 0.055], RD = [0.42, 0.02, 0.04], BO = [0.66, 0.56, 0.44], SK = [0.4, 0.24, 0.19], SK2 = [0.17, 0.09, 0.075], GO = [0.62, 0.36, 0.1], HR = [0.02, 0.012, 0.02];
    const body = (coat, shirt, skin, hair, arm, prop) => {
      const p = [], c = [], g = [];
      const add = (geo, col, a = 0) => {
        const q = geo.index ? geo.toNonIndexed() : geo; q.computeVertexNormals();
        const N = q.attributes.normal, X = q.attributes.position;
        for (let i = 0; i < X.count; i++) {
          // light comes from the ring in front of them and a little from above, in steps like ink. The rest stays dark
          const l = 0.26 + 1.05 * Math.max(0, N.getZ(i) * 0.8 + N.getY(i) * 0.5), k = Math.floor(l * 4 + 0.5) / 4;
          p.push(X.getX(i), X.getY(i), X.getZ(i)); c.push(col[0] * k + 0.008, col[1] * k, col[2] * k); g.push(a);
        }
      };
      const limb = (a, b, r0, r1, col, w, n = 4) => { const A = V3(...a), d = V3(...b).sub(A), l = d.length(), q = new T3.CylinderGeometry(r1, r0, l, n, 1, true).translate(0, l / 2, 0); q.applyQuaternion(new T3.Quaternion().setFromUnitVectors(UP, d.normalize())); q.translate(...a); add(q, col, w); };
      for (const s of [1, -1]) limb([s * 0.13, 0, 0], [s * 0.1, 0.85, 0], 0.1, 0.13, BK, 0);
      add(new T3.CylinderGeometry(0.27, 0.2, 0.68, 7, 1).scale(1, 1, 0.68).translate(0, 1.13, 0), coat);
      add(new T3.PlaneGeometry(0.17, 0.52).translate(0, 1.16, 0.192), shirt);
      limb([0, 1.44, 0], [0, 1.58, 0.01], 0.075, 0.07, skin, 0);
      add(new T3.SphereGeometry(0.145, 6, 5).scale(0.88, 1.12, 1).translate(0, 1.7, 0.02), skin);
      add(new T3.BoxGeometry(0.21, 0.05, 0.05).translate(0, 1.725, 0.138), HR);
      add(new T3.SphereGeometry(0.168, 6, 4, 0, TAU, 0, 1.75).rotateX(-0.42).scale(0.95, 1.08, 1).translate(0, 1.73, -0.01), hair);
      arm.forEach(([a, b], i) => { const s = i ? -1 : 1, w = b[1] > 1.6 ? 1 : 0.25; limb([s * 0.27, 1.4, 0], [s * a[0], a[1], a[2]], 0.085, 0.07, coat, w * 0.5); limb([s * a[0], a[1], a[2]], [s * b[0], b[1], b[2]], 0.068, 0.045, w === 1 ? coat : skin, w); add(new T3.SphereGeometry(0.072, 4, 3).translate(s * b[0], b[1] + 0.03, b[2]), skin, w); });
      prop && prop(add);
      const q = new T3.BufferGeometry(); q.setAttribute("position", new T3.Float32BufferAttribute(p, 3)); q.setAttribute("color", new T3.Float32BufferAttribute(c, 3)); q.setAttribute("aw", new T3.Float32BufferAttribute(g, 1));
      return q;
    };
    const up = [[0.42, 1.62, 0.06], [0.34, 1.98, 0.12]], up2 = [[0.4, 1.52, 0.14], [0.2, 1.84, 0.26]], fold = [[0.36, 1.14, 0.08], [0.02, 1.2, 0.27]], yell = [[0.4, 1.3, 0.2], [0.13, 1.6, 0.24]];
    kinds.push(body(BK, RD, SK, HR, [up, up]), body(RD, BK, SK2, HR, [up, fold]), body(BK, BO, SK, [0.3, 0.02, 0.035], [yell, yell]),
      // a card on two hands: a red heel on bone
      body([0.1, 0.05, 0.06], GO, SK2, HR, [up2, up2], (add) => {
        const s = (P_) => { const h = new T3.Shape(); P_.forEach((q, i) => (i ? h.lineTo(...q) : h.moveTo(...q))); return new T3.ShapeGeometry(h).translate(0, 2.18, 0.3); };
        add(new T3.BoxGeometry(0.82, 0.54, 0.03).translate(0, 2.18, 0.27), BO, 1);
        add(s([[-0.3, 0.17], [-0.17, 0.19], [0.02, 0.0], [0.3, -0.17], [0.02, -0.17], [-0.12, -0.02], [-0.2, 0.0], [-0.22, -0.18], [-0.26, -0.18], [-0.27, 0.02]]), [0.75, 0.015, 0.035], 1);
      }));
    if (o.far) {
      // the ones high up are small on the screen: same people, few corners, no legs behind the row in front
      const far = (coat, shirt, skin, hair, arms, card) => {
        const p = [], c = [], g = [], tri = (P_, col, w, l) => P_.forEach((v) => { p.push(...v); c.push(col[0] * l + 0.008, col[1] * l, col[2] * l); g.push(w); });
        const quad = (a, b, d, e, col, w = 0, l = 1) => { tri([a, b, d], col, w, l); tri([a, d, e], col, w, l); };
        const ring_ = (n, y0, r0, y1, r1, zc, col, kz) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, q = (t, r, y) => [Math.sin(t) * r, y, zc + Math.cos(t) * r * kz], l = 0.3 + 0.9 * Math.max(0, Math.cos((a + b) / 2)); quad(q(a, r0, y0), q(b, r0, y0), q(b, r1, y1), q(a, r1, y1), col, 0, l); } };
        ring_(5, 0.55, 0.2, 1.46, 0.27, 0, coat, 0.68); quad([-0.09, 0.9, 0.2], [0.09, 0.9, 0.2], [0.09, 1.42, 0.2], [-0.09, 1.42, 0.2], shirt);
        ring_(5, 1.5, 0.08, 1.7, 0.135, 0.02, skin, 1); ring_(5, 1.7, 0.15, 1.88, 0.05, 0, hair, 1);
        for (const s of [1, -1]) { const [e, h] = arms[s > 0 ? 0 : 1], w = h[1] > 1.6 ? 1 : 0.25; quad([s * 0.2, 1.42, 0.04], [s * 0.33, 1.34, 0.04], [s * (e[0] + 0.06), e[1], e[2]], [s * (e[0] - 0.06), e[1], e[2]], coat, w * 0.5, 0.8); quad([s * (e[0] - 0.05), e[1], e[2]], [s * (e[0] + 0.05), e[1], e[2]], [s * (h[0] + 0.05), h[1] + 0.06, h[2]], [s * (h[0] - 0.05), h[1] + 0.06, h[2]], skin, w, 1); }
        if (card) { quad([-0.4, 1.92, 0.28], [0.4, 1.92, 0.28], [0.4, 2.44, 0.28], [-0.4, 2.44, 0.28], BO, 1); tri([[-0.28, 2.32, 0.3], [0.28, 2.02, 0.3], [0.02, 2.02, 0.3]], [0.75, 0.015, 0.035], 1, 1); tri([[-0.28, 2.32, 0.3], [-0.2, 2.02, 0.3], [-0.26, 2.02, 0.3]], [0.75, 0.015, 0.035], 1, 1); }
        const q = new T3.BufferGeometry(); q.setAttribute("position", new T3.Float32BufferAttribute(p, 3)); q.setAttribute("color", new T3.Float32BufferAttribute(c, 3)); q.setAttribute("aw", new T3.Float32BufferAttribute(g, 1));
        return q;
      };
      kinds.splice(0, 4, far(BK, RD, SK, HR, [up, up]), far([0.5, 0.025, 0.045], BK, SK2, HR, [up, fold]), far([0.13, 0.08, 0.11], BO, SK, [0.3, 0.02, 0.035], [yell, up]), far([0.1, 0.05, 0.06], GO, SK2, HR, [up2, up2], 1));
    }
    if (o.cell) {
      kinds.length = 0;
      const DK = [0.05, 0.02, 0.03], SU = [0.2, 0.035, 0.045], PALE = [0.16, 0.09, 0.09];
      const eyes = (add) => { for (const s of [1, -1]) { const g = new T3.SphereGeometry(0.05, 6, 4).scale(1.25, 0.8, 0.8).translate(s * 0.062, 1.735, 0.15), q = g.toNonIndexed(); add(q, [0, 0, 0]); } };
      const reach = [[0.34, 1.42, 0.34], [0.3, 1.5, 0.72]], grip = [[0.42, 1.25, 0.2], [0.34, 1.62, 0.34]], low = [[0.4, 1.16, 0.05], [0.42, 0.84, 0.16]];
      for (const a of [[reach, grip], [grip, grip], [low, reach]]) kinds.push(body(SU, DK, PALE, DK, a, eyes));
      for (const g of kinds) {
        // the eyes are the only thing in there with a light of its own
        const X = g.attributes.position, c = g.attributes.color;
        for (let i = 0; i < X.count; i++) if (X.getZ(i) > 0.105 && X.getY(i) > 1.69 && X.getY(i) < 1.78 && Math.abs(X.getX(i)) < 0.13 && c.getY(i) < 0.001) c.setXYZ(i, 3.2, 0.1, 0.08);
      }
    }
    const M4 = new T3.Matrix4(), Q_ = new T3.Quaternion(), T_ = { value: 0 }, of = kinds.map(() => []);
    L.forEach((p, i) => { const k = (i * 7 + ((i * i) >> 3)) % 13; of[o.cell ? k % 3 : k < 4 ? 0 : k < 7 ? 1 : k < 12 ? 2 : 3].push(p); });
    kinds.forEach((g, k) => {
      const mat = new T3.MeshBasicMaterial({ vertexColors: true, side: T3.DoubleSide });
      mat.onBeforeCompile = (s) => {
        s.uniforms.zT = T_; s.uniforms.zP = PP;
        s.vertexShader = "attribute float aw;uniform float zT;uniform vec3 zP;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
          vec3 zi=instanceMatrix[3].xyz;float zp=fract(sin(dot(zi.xz,vec2(12.9898,78.233)))*43758.5453),zd=distance(zi+vec3(0.,1.,0.),zP),zn=1.-smoothstep(${o.cell ? "3.,9." : "1.6,5."},zd);
          ${o.cell
            // they rock in the dark. Near you they throw themselves at the bars and shake them
            ? `float za=zT*(1.3+zp*1.2+zn*0.)+zp*6.283,zb=zT*(9.+zp*4.);
          transformed.x+=sin(za)*.05*transformed.y+zn*sin(zb)*.03*transformed.y;
          transformed.z+=mix(-.75-.25*zp,.12,zn)+zn*abs(sin(zb*.5))*.07*transformed.y;
          if(color.r>2.){vec3 ec=vec3(sign(position.x)*.062,1.735,.15);transformed+=(position-ec)*clamp((distance(zi,cameraPosition)-5.)/7.,0.,2.6);}
          transformed.y+=aw*zn*sin(zb+1.)*.08;transformed.z+=aw*zn*(.1+.12*sin(zb));`
            // fists, all of them leaning in. A wave of shouting runs round the hall, and next to you they get worse
            : `float zw=6.6+zp*3.2+zn*0.,za=zT*zw+zp*6.283,zc=.5+.5*sin(zT*.9-atan(zi.z,zi.x)*2.),ze=.35+.65*max(zc,zn);
          transformed.y+=pow(abs(sin(za*.5)),1.4)*(.03+.17*ze)*step(.3,zp);transformed.x+=sin(za*.5)*.05*transformed.y;
          transformed.z+=transformed.y*transformed.y*(.05+.05*sin(za)*ze+.12*zn);
          transformed.x+=aw*sin(za)*.1;transformed.y+=aw*(sin(za+1.)*.17*ze+ze*.06);transformed.z+=aw*(.14+.2*sin(za+1.))*ze;`}
          transformed*=step(1.15,distance(zi+vec3(0.,1.3,0.),cameraPosition));`); // nobody stands inside the lens
      };
      // one lot for each side of the hall, so the sides behind you cost nothing
      for (let side = 0; side < 4; side++) {
        const S = of[k].filter(([x, , z]) => (Math.abs(x) > Math.abs(z) ? (x > 0 ? 0 : 1) : z > 0 ? 2 : 3) === side);
        if (!S.length) continue;
        const m = new T3.InstancedMesh(g, mat, S.length);
        S.forEach(([x, y, z, a, s], i) => { m.setMatrixAt(i, M4.compose(V3(x, y, z), Q_.setFromAxisAngle(UP, a), V3(s, s, s))); m.setColorAt(i, new T3.Color().setScalar(o.cell ? 1 : 0.7 + ((i * 37) % 11) * 0.055)); });
        m.computeBoundingSphere(); m.boundingSphere.radius += 1.5; m.own = side === 0 ? 1 : 0; W.obj.add(m);
      }
    });
    wyH3().fx.push((t) => { T_.value = t % 3600; if (P.alive && state === "play") PP.value.copy(P.pos).setY(P.pos.y + 1); else PP.value.set(0, -99, 0); });
  };
  MPLUS.crowdOf = crowd;
  after("ring", () => {
    // the old stands were four loose blocks with a hole in every corner, and their lines ran into each other's walls
    const zone = (x, y, z) => { const a = Math.max(Math.abs(x), Math.abs(z)); return a > 13.85 && a < 23.62 && y < 6.35 && y > -0.05; };
    cut(["dark", "conc", "crowd"], zone);
    cut(["_w"], (x, y, z) => zone(x, y, z) && y < 5.4 && y > 0.9);
    W.col = W.col.filter((b) => !(b.y0 === 0 && b.y1 < 5 && Math.max(Math.abs(b.x0 + b.x1), Math.abs(b.z0 + b.z1)) / 2 > 14));
    W.rails = W.rails.filter((r) => !(r.p[0].y < 5.2 && Math.max(Math.abs(r.p[0].x), Math.abs(r.p[0].z)) > 13.7));
    const L = [];
    for (let i = 0; i < 4; i++) {
      const a = 14 + i * 2.4, h = 1.1 + i * 1.25, D = 2.4, e = a + D, o = { m: 3, top: "conc" };
      for (const s of [1, -1]) { box(-e, 0, s > 0 ? a : -e, e * 2, h, D, "dark", o); box(s > 0 ? a : -e, 0, -a, D, h, a * 2, "dark", o); }
      // the front lip of a row: one line all the way round, soft in the corners, and it never ends
      const P_ = [], q = a + 0.06, c = 2.3, y = h + 0.08, tint = i % 2 ? [1.3, 0.06, 0.12] : BONE;
      for (let k = 0; k < 4; k++) {
        const u = (k * TAU) / 4, R = (x, z) => [x * Math.cos(u) - z * Math.sin(u), y, x * Math.sin(u) + z * Math.cos(u)];
        for (let j = 0; j < 8; j++) P_.push(R(lerp(-(q - c), q - c, j / 8), -q));
        for (let j = 0; j < 8; j++) { const g = (j / 8) * (TAU / 4) - TAU / 4; P_.push(R(q - c + Math.cos(g) * c, -(q - c) + Math.sin(g) * c)); }
        // two little feet under the bend, where it leaves the lip
        const lo = i ? h - 1.25 : 0;
        for (const j of [2.7, 5.3]) { const g = (j / 8) * (TAU / 4) - TAU / 4, v = R(q - c + Math.cos(g) * c, -(q - c) + Math.sin(g) * c); tubeq([[v[0], lo, v[2]], [v[0], y - 0.03, v[2]]], 0.045, "_w", { tint: IRON }, 4); }
      }
      P_.push(P_[0].slice());
      tubeq(P_, 0.08, "_w", { tint }, 5); rail(P_); Object.assign(last(), { held: 1, ck: 1, zloop: 1 });
      // two ranks on every row, shoulder to shoulder, the front one with gaps. The lip itself stays free
      for (const [back, gap, skip] of [[1.92, 0.86, 0.04], [1.2, 0.98, i ? 0.36 : 0.5]]) for (let k = 0; k < 4; k++) {
        const u = (k * TAU) / 4, w = a + back, n = Math.floor((w * 2) / gap);
        for (let j = 0; j < n; j++) {
          if (sr() < skip) continue;
          const x = -w + (j + 0.5) * ((w * 2) / n) + sr(-0.16, 0.16), z = -w + sr(-0.14, 0.14);
          const X = x * Math.cos(u) - z * Math.sin(u), Z = x * Math.sin(u) + z * Math.cos(u);
          L.push([X, h, Z, Math.atan2(-X, -Z) + sr(-0.2, 0.2), sr(0.94, 1.12)]);
        }
      }
    }
    MPLUS.fans = L;
    crowd(L); MPLUS.crowd = L.length;
    // the top rope: four lines with a post in every corner between them. Now one, and it turns on the inside of the post
    W.rails = W.rails.filter((r) => !(Math.abs(r.p[0].y - 2.85) < 0.01 && r.len > 13 && r.len < 15));
    const R_ = [], e = 7.14, c = 6.35;
    for (let k = 0; k < 4; k++) { const u = (k * TAU) / 4, R = (x, z) => [x * Math.cos(u) - z * Math.sin(u), 2.85, x * Math.sin(u) + z * Math.cos(u)]; R_.push(R(-c, -e), R(0, -e), R(c, -e), R(c + 0.42, -(c + 0.42))); tubeq([R(c, -e), R(c + 0.42, -(c + 0.42)), R(e, -c)], 0.045, "_w", { tint: [1.4, 1.4, 1.4] }, 4); }
    R_.push(R_[0].slice()); rail(R_); Object.assign(last(), { held: 1, ck: 1, zloop: 1 });
  });

  // ================================================================ the dragon. Each path is closed, in finished metres, and was measured against everything that stands in its map
  const fly = (k, o) => { MPLUS.paths[k] = o; fix(k, () => WYRM.make(o)); };
//PATHS
  fly("cross", { v: 8.5, len: 0.27, R: 1.3, path: [[2.4,12.6,-45.2],[5.9,16.8,-29.9],[-9.8,24.9,-14.1],[-13.4,16.1,9.3],[-10,13.8,17.8],[-9,11.1,39.2],[7.2,15.7,49.6],[27.6,22.8,51.3],[43.9,20.3,49.1],[51.5,12.3,15.2],[44.2,9.1,9],[22.5,15.8,8.8],[3.9,17.8,-11.8],[-12.2,15.5,-12.5],[-26.4,15.9,2.3],[-41.8,12.3,2],[-49.1,13.6,-8.1],[-49.3,13.9,-32.3],[-37.3,18.2,-49.5],[-11.8,14.1,-50.2]] });
  fly("pent", { v: 8, len: 0.36, R: 1.05, path: [[2.8,11.6,-28.6],[-17.1,11.1,-21.8],[-24.3,12.1,-4.8],[-25.8,12,7.7],[-27.8,9.5,13.8],[-27.2,10,25.5],[20.7,17.1,26.1],[19.6,12.5,7.9],[20.4,12.7,4],[27.7,12.5,-10],[22,16.7,-20.9],[-9.6,13.8,-16.3],[-11.2,10.4,-5.8],[-1.9,10.5,1.3],[9.1,10,-2.9],[13.6,10.6,-12.1],[11.4,10.8,-24.2]] });
  fly("thorn", { v: 7.5, len: 0.38, R: 1.2, path: [[1.7,13.3,-31.4],[-23.1,11.4,-29.8],[-32.6,13.9,-12.2],[-30.3,14.7,14.1],[-10.7,9.8,15.1],[-8,5.2,3.4],[-23.3,10,-8],[-21.6,10.9,-19.7],[-9.2,8.4,-23.6],[5.4,5.5,-3.8],[9.8,6.2,7],[15.7,7.9,9.2],[24.6,14.1,4.4],[28.7,14.1,-1.9],[26.4,13.6,-15.5],[20.3,10.6,-23.4],[14.8,10.6,-26]] });
  fly("block", { v: 8.5, len: 0.25, R: 1.3, path: [[-37.8,16.4,-48.6],[-0.7,10.7,-51.4],[25.1,12.5,-48.8],[41,13.7,-39.7],[42.2,22.3,-24.6],[11.3,21.3,0.7],[-12.1,9.3,-7.6],[-28.1,10.7,-6.7],[-36.4,16.4,2.7],[-31.6,17,21.6],[-20.8,16.7,34.8],[0.3,13.5,34.7],[17.1,16.7,34.7],[39.7,20.8,20.4],[41.3,18.3,5.2],[29.5,16.5,-6.1],[11,16,-20.4],[-1.9,11.9,-19.2],[-20.3,17.1,-13],[-42.5,7,-31.6]] });
  fly("vein", { v: 8.5, len: 0.34, R: 1.3, path: [[-2.7,22.5,-18.8],[19.4,13.5,-18.7],[25.8,8,-8.2],[28.5,11.4,5.2],[21.9,10.9,18.6],[12.4,9.6,26.2],[-5.4,9.3,29.1],[-18.8,10.6,21],[-29.3,10.8,5.5],[-26.4,13.8,-4.8],[-12.4,19.8,-8.8],[-0.4,22.6,-0.3],[13.3,18,4.6],[26.5,19.4,-0.7],[33.5,11,-17],[24.4,12.6,-31.4],[3.8,9.7,-40.1],[-10.9,12.1,-34.1],[-12.5,16.8,-26.5]] });
  fly("keep", { v: 8, len: 0.35, R: 1.15, path: [[-0.8,10.5,-29.1],[-14.1,12,-25.5],[-21.6,11.9,-18.4],[-28.3,12.6,0.9],[-18.1,12.5,18.8],[-3.6,13.4,17.7],[9.9,13.8,13.5],[16.1,16.2,3.5],[8.1,14.2,-12.9],[-9.1,14.7,-11.7],[-14.5,15.8,-2.7],[-16.3,15.3,8.6],[-12.9,19.9,16.5],[1.9,22.9,22.2],[16.3,15.4,23.2],[21.9,12,15.1],[24.2,12.5,-1.2],[22.1,11.7,-16.9],[17.5,12.1,-25.3]] });
}
