// rides.js: two maps that are rides. Hell's Ferris (a wheel over lava that climbs) and Screaming Loop (a coaster track over slime, and the trains do not brake).
// Everything that moves is worked out from the shared clock, so all players see the same thing.
"use strict";
{
  const TAU = Math.PI * 2, RED = [1.35, 0.08, 0.13], IRON = [0.24, 0.19, 0.29], BONE = [1.15, 1.0, 0.85], GOLD = [1.5, 0.95, 0.35];
  const sm = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, mod = (a, b) => ((a % b) + b) % b;
  const last = () => W.rails[W.rails.length - 1];
  const tube = (P_, r, tint, m = 5, o = {}) => tubeq(P_, r, "_w", { tint, ...o }, m);
  const line = (P_, tint = RED, r = 0.08) => { tube(P_, r, tint); rail(P_); return Object.assign(last(), { held: 1, ck: 1 }); };
  const rnd3 = (n, k) => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  // alone, the ride starts when you get there. In a room it follows the clock everybody shares
  let T0 = 0;
  const rel = (t) => (ONL() ? t : t - T0);

  // ------------------------------------------------------------------ what is down there: thick, and it boils in rings
  const pit = (y, dark, mid, hot) => {
    const geo = new T3.PlaneGeometry(1200, 1200).rotateX(-Math.PI / 2);
    const mat = new T3.ShaderMaterial({
      uniforms: { uT: G.uni.uT, uFog: G.uni.uFog, uFogD: G.uni.uFogD, cA: { value: new T3.Vector3(...dark) }, cB: { value: new T3.Vector3(...mid) }, cC: { value: new T3.Vector3(...hot) } },
      vertexShader: "varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
      fragmentShader: `precision highp float;uniform float uT,uFogD;uniform vec3 uFog,cA,cB,cC;varying vec3 vW;
      vec2 h(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i).x,h(i+vec2(1,0)).x,f.x),mix(h(i+vec2(0,1)).x,h(i+vec2(1,1)).x,f.x),f.y);}
      float rings(vec2 p,float s){float o=0.;p*=s;vec2 c=floor(p);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 q=c+vec2(i,j),r=h(q);float a=fract(uT*(.16+.14*r.x)+r.y),d=length(p-q-.25-.5*r),R=a*.62;o=max(o,(1.-smoothstep(.035,.075,abs(d-R)))*(1.-a)*step(.12,a));o=max(o,(1.-smoothstep(.05,.09,d))*step(a,.12));}return o;}
      void main(){vec2 p=vW.xz;float a=n(p*.06+vec2(uT*.05,-uT*.03))+.5*n(p*.17-uT*.07);a=floor(a*5.)/5.;vec3 c=mix(cA,cB,clamp(a*.75-.1,0.,1.));
      float k=max(rings(p,.16),rings(p+31.7,.37)*.75);c=mix(c,cC,k);
      float f=1.-exp(-pow(length(vW-cameraPosition)*max(uFogD,.006)*.6,2.));gl_FragColor=vec4(mix(c,mix(uFog,cA,.55),clamp(f,0.,.95)),1.);}`,
    });
    const m = new T3.Mesh(geo, mat); m.position.y = y; m.own = 1; m.frustumCulled = false; W.obj.add(m);
    return m;
  };

  // ------------------------------------------------------------------ the people, far off all the way round. fire: they burn when it reaches them
  const crowd = (R0, y0, rows, { D = 3, U = 2.3, fire = null } = {}) => {
    const n = 48, L = [], F = [], pt = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
    for (let i = 0; i < rows; i++) {
      const r = R0 + i * D, y = y0 + i * U, e = r + D;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * TAU, b = ((k + 1) / n) * TAU, o = { cell: 9, tint: [0.8, 0.62, 0.78] };
        q4("dark", pt(a, r, y - U), pt(b, r, y - U), pt(b, r, y), pt(a, r, y), 2, 0.8, o);
        q4("conc", pt(a, r, y), pt(b, r, y), pt(b, e, y), pt(a, e, y), 2, 1, o);
        if (i === rows - 1) q4("dark", pt(a, e, y), pt(b, e, y), pt(b, e, y + 5), pt(a, e, y + 5), 2, 1.5, o);
      }
      const N = Math.floor((TAU * r) / 1.45);
      for (let k = 0; k < N; k++) { if (sr() < 0.08) continue; const a = ((k + sr(-0.2, 0.2)) / N) * TAU, q = r + 1.3 + sr(-0.3, 0.3), x = Math.cos(a) * q, z = Math.sin(a) * q; L.push([x, y, z, Math.atan2(-x, -z), sr(1.1, 1.35)]); }
      if (fire) for (let k = 0; k < 64; k++) { const a = ((k + sr()) / 64) * TAU; F.push([a, r + 1.1, y, sr(2.6, 5), sr()]); }
    }
    // masts with a light on top, so the edge of it reads
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU, r = R0 + rows * D + 0.4, y = y0 + rows * U, p = pt(a, r, y); tube([p, pt(a, r, y + 11)], 0.28, IRON, 5, { cell: 9 }); cone(p[0], y + 11, p[2], 0.6, 1.6, 6, "_w", { tint: RED }); W.halo.push([p[0], y + 11.4, p[2], [1.1, 0.5, 0.25]]); }
    MPLUS.crowdOf(L, { far: 1 });
    if (!fire) return;
    const g = new T3.PlaneGeometry(1, 1).translate(0, 0.5, 0), sd = new Float32Array(F.length * 2);
    F.forEach((f, i) => { sd[i * 2] = f[4]; sd[i * 2 + 1] = f[2]; });
    g.setAttribute("sd", new T3.InstancedBufferAttribute(sd, 2));
    const mat = new T3.ShaderMaterial({
      side: T3.DoubleSide, uniforms: { uT: G.uni.uT, uL: fire },
      vertexShader: `attribute vec2 sd;uniform float uL;varying vec2 v;varying float s,k;void main(){v=uv;s=sd.x;k=smoothstep(-3.6,-.6,uL-sd.y);vec4 p=vec4(position,1.);p.y*=k;p=instanceMatrix*p;p.y+=max(0.,uL-sd.y)-.3;gl_Position=projectionMatrix*modelViewMatrix*p;}`,
      fragmentShader: `precision highp float;uniform float uT;varying vec2 v;varying float s,k;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){if(k<.03)discard;float t=uT*2.6+s*40.;vec2 p=v;p.x+=(n(vec2(p.y*3.,t*.5))-.5)*.5*p.y;float w=(1.-p.y)*(.55+.45*n(vec2(s*9.,t*.4)))-abs(p.x-.5)*1.7+(n(vec2(p.x*5.+s*7.,p.y*4.-t*1.6))-.5)*.62;if(w<.06)discard;gl_FragColor=vec4(w>.46?vec3(1.,.86,.45):w>.24?vec3(1.,.42,.06):vec3(.72,.07,.04),1.);}`,
    });
    const m = new T3.InstancedMesh(g, mat, F.length), M4 = new T3.Matrix4(), Q = new T3.Quaternion();
    F.forEach(([a, r, y, h], i) => { const x = Math.cos(a) * r, z = Math.sin(a) * r; m.setMatrixAt(i, M4.compose(V3(x, y, z), Q.setFromAxisAngle(UP, Math.atan2(-x, -z)), V3(h * 0.95, h, 1))); });
    m.frustumCulled = false; m.own = 1; W.obj.add(m);
  };

  // ------------------------------------------------------------------ it spits. A ring where it is about to come up, then it flies to a spot and bursts
  const spit = (N, PR, from, to, level, col, dm) => {
    const WA = 1.5, FL = 1.35, A_ = [];
    for (let i = 0; i < N; i++) {
      const b = new T3.Mesh(new T3.IcosahedronGeometry(0.62, 1), new T3.MeshBasicMaterial({ color: new T3.Color(...col) })), r = new T3.Mesh(new T3.RingGeometry(0.72, 1, 28).rotateX(-Math.PI / 2), new T3.MeshBasicMaterial({ color: new T3.Color(...col), side: T3.DoubleSide }));
      b.own = r.own = 1; b.visible = r.visible = false; W.obj.add(b, r); A_.push({ b, r, n: -1 });
    }
    const S = V3(), E = V3(), D = V3();
    W.h3.fx.push((t, dt) => {
      const u0 = rel(t);
      A_.forEach((q, i) => {
        const w = u0 + (i * PR) / N, n = Math.floor(w / PR), u = w - n * PR;
        q.r.visible = q.b.visible = false;
        if (u0 < 6 || u > WA + FL + 0.3) return;
        S.set(...from(rnd3(n, i), rnd3(n, i + 9))); S.y = level();
        if (u < WA) { q.r.visible = true; q.r.position.copy(S).y += 0.12; q.r.scale.setScalar(0.5 + 2.4 * (u / WA) + 0.2 * Math.sin(u * 22)); return; }
        E.set(...to(rnd3(n, i + 20), rnd3(n, i + 31)));
        const f = (u - WA) / FL;
        if (f < 1) {
          const g = 15, vy = (E.y - S.y) / FL + 0.5 * g * FL, s = f * FL;
          q.b.visible = true; q.b.position.set(lerp(S.x, E.x, f), S.y + vy * s - 0.5 * g * s * s, lerp(S.z, E.z, f)); q.b.rotation.set(t * 5, t * 4, 0); q.b.scale.setScalar(1 + 0.18 * Math.sin(t * 25));
          if (Math.random() < 0.5) parts.push({ p: q.b.position.clone(), v: V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)), t: 0, l: 0.45, s: 0.13, c: col, g: 8 });
        } else if (q.n !== n) {
          q.n = n;
          if (state !== "play") return;
          ring(E.clone(), 2.6, col, 0.35); spray(E.clone(), 14, { v: 7, l: 0.6, s: 0.12, c: col, g: 14 }); AU.play("boom", 0.45, 1.5, E.clone());
          for (const e of P.alive ? [P, ...EN] : EN) {
            if (e.dead || e.net || e.boss) continue;
            D.copy(e.pos); D.y += 0.9; D.sub(E); const l = D.length();
            if (l > 2.5) continue;
            D.y = 0; D.normalize();
            if (e === P) { if (!hurtP(dm, E.clone())) continue; if (P.rail) { P.rail = null; P.railCd = 0.4; } P.vel.x += D.x * 11; P.vel.z += D.z * 11; P.vel.y = Math.max(P.vel.y, 7); P.ground = false; P.air = 1; }
            else if (e.hit) { e.vel.x += D.x * 9; e.vel.z += D.z * 9; e.vel.y = 6; e.hit(dm * 1.5, D.clone(), { p: e.c() }); }
          }
        }
      });
    });
  };

  // ================================================================== Hell's Ferris
  {
    const CY = 6.6, R = 13, TURN = 42, LO = -5.4, HI = 4.7, CYC = 100, Z = 4.7, lv = { value: LO };
    const level = (t) => { const u = mod(rel(t), CYC); return u < 14 ? LO : u < 64 ? lerp(LO, HI, sm((u - 14) / 50)) : u < 80 ? HI : lerp(HI, LO, sm((u - 80) / 20)); };
    MAPS.ferris = {
      n: "Hell's Ferris", sky: "night", top: 28, spawn: [-4.6, 0, Math.PI / 2], moon: [0.35, 0.5, 1], duel: 1,
      sp: [[-4.6, 0], [4.6, 0], [-2.2, 2.4], [2.2, -2.4], [2.2, 2.4], [-2.2, -2.4], [-5, 2.6], [5, -2.6]],
      build() {
        K4.start(); T0 = mclk(); lv.value = LO; W.pool = LO;
        const sea = pit(LO, [0.13, 0.008, 0.02], [0.55, 0.02, 0.04], [1.0, 0.4, 0.14]);
        for (const [x, y, z, r, c] of [[0, -5, 0, 24, [1.7, 0.4, 0.25]], [-10, -3, 9, 18, [1.3, 0.3, 0.2]], [10, -3, -9, 18, [1.3, 0.3, 0.2]], [0, 12, 8, 24, [0.95, 0.8, 1.0]], [0, 12, -8, 24, [0.95, 0.8, 1.0]]]) glow(x, y, z, r, c);
        bound(-23, 23, -15, 15);
        // the hub: the only floor that stays where it is
        box(-6.6, 5.4, -3.8, 13.2, 0.5, 7.6, "metal", { m: 2, top: "cob" });
        for (const s of [1, -1]) {
          for (const x of [-6.2, 6.2]) { box(x - 0.3, 5.9, s * 3.4 - 0.3, 0.6, 2.3, 0.6, "metal", { m: 1 }); cone(x, 8.2, s * 3.4, 0.5, 0.8, 4, "_w", { tint: RED }); W.halo.push([x, 9.2, s * 3.4, [1.3, 0.6, 0.25]]); }
          // the legs stand outside the wheel
          for (const x of [-1, 1]) { tube([[x * 0.5, CY, s * 5.5], [x * 8.5, -9, s * 6.6]], [0.42, 0.55], IRON, 6); tube([[x * 3.3, 1.1, s * 5.9], [x * 5.6, -3.4, s * 6.2]], 0.3, RED, 5); }
          tube([[-4.4, -1.1, s * 6], [4.4, -1.1, s * 6]], 0.22, IRON); tube([[0, CY, s * 3.7], [0, CY, s * 5.8]], 0.5, [0.55, 0.3, 0.14], 10);
          // the upper half of both rims can be ridden. It is round, so the line stays while the wheel goes
          for (const [r, a0, a1] of [[R + 0.28, 28, 152], [9.2, 32, 148]]) { const P_ = []; for (let i = 0; i <= 40; i++) { const a = (lerp(a0, a1, i / 40) * Math.PI) / 180; P_.push([Math.cos(a) * r, CY + Math.sin(a) * r, s * Z]); } rail(P_); Object.assign(last(), { held: 1, ck: 1 }); }
        }
        // two low blocks to get behind
        for (const s of [1, -1]) box(s * 1.9 - 0.9, 5.9, s * 1.5 - 0.5, 1.8, 1.15, 1, "plank", { m: 1.4, tint: [1, 0.6, 0.6] });
        for (const s of [1, -1]) K4.pad(s * 5.1, 5.9, s * -1.2, 25, [s * 4.5, 0], 1);
        // the wheel
        mover((t, m) => { m.p.set(0, CY, 0); m.rz = mod((t * TAU) / TURN, TAU); }, () => {
          const hoop = (r, z, q, c, m) => { const P_ = []; for (let i = 0; i <= 56; i++) { const a = (i / 56) * TAU; P_.push([Math.cos(a) * r, Math.sin(a) * r, z]); } tube(P_, q, c, m); };
          for (const s of [1, -1]) {
            hoop(R, s * Z, 0.24, BONE, 6); hoop(9.2, s * Z, 0.12, RED, 5);
            for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, c = Math.cos(a), d = Math.sin(a); if (!(i % 2)) tube([[c * 0.8, d * 0.8, s * 5], [c * R, d * R, s * Z]], 0.15, IRON); else tube([[Math.cos(a - 0.196) * 9.2, Math.sin(a - 0.196) * 9.2, s * Z], [c * R, d * R, s * Z], [Math.cos(a + 0.196) * 9.2, Math.sin(a + 0.196) * 9.2, s * Z]], 0.08, IRON, 4); }
            // light bulbs
            for (let i = 0; i < 40; i++) { const a = ((i + 0.5) / 40) * TAU; cone(Math.cos(a) * R, Math.sin(a) * R - 0.12, s * (Z + 0.26), 0.13, 0.26, 5, "_w", { tint: i % 2 ? [3, 2, 0.8] : [3, 0.35, 0.3], em: 1.6, r1: 0.13 }); }
          }
        }, { per: TURN });
        // eight cars. They hang level the whole way round
        for (let i = 0; i < 8; i++) {
          mover((t, m) => { const a = mod((t * TAU) / TURN + (i * TAU) / 8, TAU); m.p.set(Math.cos(a) * R, CY + Math.sin(a) * R - 1.7, 0); }, () => {
            box(-2.3, -0.3, -3.7, 4.6, 0.3, 7.4, "metal", { m: 1.6, top: "plank", tint: [1.1, 0.75, 0.7] });
            box(-2.4, 3.1, -3.8, 4.8, 0.22, 7.6, "plank", { m: 1.6, tint: i % 2 ? [1.7, 0.2, 0.25] : [1.6, 1.35, 1.1] });
            for (const s of [1, -1]) {
              for (const x of [-2.15, 2.15]) tube([[x, 0, s * 3.55], [x, 3.1, s * 3.55]], 0.09, IRON);
              tube([[0, 0, s * 3.6], [0, 3.1, s * 3.6]], 0.13, GOLD); tube([[0, 1.7, s * 3.5], [0, 1.7, s * Z]], 0.2, GOLD, 7);
              box(-2.15, 0, s * 3.62 - 0.08, 4.3, 0.85, 0.16, "metal", { m: 1, tint: [1.5, 0.3, 0.35] });
              line([[s * 2.36, 0.08, -3.7], [s * 2.36, 0.08, 3.7]], RED, 0.07); line([[s * 2.46, 3.36, -3.8], [s * 2.46, 3.36, 3.8]], GOLD, 0.06);
            }
            // a hook under every floor
            tube([[0, -0.3, 0], [0, -1.3, 0]], 0.06, IRON, 4); tube([[-0.2, -1.55, 0], [0, -1.3, 0], [0.2, -1.55, 0], [0, -1.8, 0], [-0.2, -1.6, 0]], 0.05, GOLD, 4);
            W.chains.push({ x: 0, y: -1.6, z: 0, cd: 0 });
            W.halo.push([0, 2.7, 0, [1.2, 0.55, 0.3]]);
          }, { per: TURN });
        }
        crowd(38, -4.2, 6, { fire: lv });
        W.h3.fx.push((t) => { const y = level(t); lv.value = y; W.pool = y; sea.position.y = y; });
        spit(4, 6.4, (a, b) => [lerp(-15, 15, a), 0, (b < 0.5 ? -1 : 1) * lerp(7, 12, Math.abs(b * 2 - 1))], (a, b) => (b < 0.45 ? [lerp(-5.5, 5.5, a), 6.7, lerp(-3, 3, b / 0.45)] : [lerp(-12, 12, a), lerp(8, 18, (b - 0.45) / 0.55), 0]), () => lv.value, [2.6, 0.55, 0.12], 14);
      },
    };
  }

  // ================================================================== Screaming Loop
  {
    const N = 220, HW = 2.7, SL = -1.6, C = [], LEN = [0];
    const at = (s) => [26 * Math.sin(s), 7 + 4.2 * Math.cos(s) + 1.2 * Math.cos(3 * s), 17 * Math.sin(2 * s)];
    for (let i = 0; i <= N; i++) { C.push(at((i / N) * TAU)); if (i) LEN.push(LEN[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1], C[i][2] - C[i - 1][2])); }
    const ALL = LEN[N];
    // a place on the track, by how far along it is. l: to the side, h: above the boards
    const nrm = C.map((_, i) => { const a = C[i ? i - 1 : N - 1], b = C[i < N ? i + 1 : 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]); return [-(b[2] - a[2]) / l, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
    const off = (i, l, h) => [C[i][0] + nrm[i][0] * l, C[i][1] + h, C[i][2] + nrm[i][1] * l];
    const go = (d) => { d = mod(d, ALL); let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; LEN[m] <= d ? (a = m) : (b = m); } const f = (d - LEN[a]) / (LEN[b] - LEN[a]), p = C[a], q = C[b]; return { x: lerp(p[0], q[0], f), y: lerp(p[1], q[1], f), z: lerp(p[2], q[2], f), nx: lerp(nrm[a][0], nrm[b][0], f), nz: lerp(nrm[a][1], nrm[b][1], f), sl: lerp(nrm[a][2], nrm[b][2], f) }; };
    // the floor: height and distance to the middle on a half metre net, one net for the high half and one for the low half, because they cross
    let NET_ = null;
    const nets = () => {
      if (NET_) return NET_;
      const S = 0.5, X = 30, Zz = 21, nx = (X * 2) / S + 1, nz = (Zz * 2) / S + 1;
      return (NET_ = [0, 1].map((low) => {
        const d = new Float32Array(nx * nz).fill(99), y = new Float32Array(nx * nz), I_ = [];
        for (let i = 0; i < N; i++) { const c = Math.cos(((i + 0.5) / N) * TAU); if (low ? c < 0.03 : c > -0.03) I_.push(i); }
        for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
          const px = a * S - X, pz = b * S - Zz, k = a * nz + b;
          for (const i of I_) { const p = C[i], q = C[i + 1], ux = q[0] - p[0], uz = q[2] - p[2], f = clamp(((px - p[0]) * ux + (pz - p[2]) * uz) / (ux * ux + uz * uz), 0, 1), D = Math.hypot(px - p[0] - ux * f, pz - p[2] - uz * f); if (D < d[k]) (d[k] = D), (y[k] = lerp(p[1], q[1], f)); }
        }
        const get = (A) => (x, z) => { const u = clamp((x + X) / S, 0, nx - 1.001), v = clamp((z + Zz) / S, 0, nz - 1.001), a = u | 0, b = v | 0, f = u - a, g = v - b, k = a * nz + b; return lerp(lerp(A[k], A[k + 1], g), lerp(A[k + nz], A[k + nz + 1], g), f); };
        return { d: get(d), y: get(y) };
      }));
    };
    MAPS.coaster = {
      n: "Screaming Loop", sky: "night", top: 26, spawn: [13, -14.72, -1.2], moon: [-0.4, 0.45, 1], duel: 1,
      sp: [100, 118, 136, 154, 206, 224, 242, 260].map((g) => { const p = at((g * Math.PI) / 180); return [p[0], p[2]]; }),
      build() {
        K4.start(); T0 = mclk(); W.pool = SL;
        pit(SL, [0.012, 0.09, 0.03], [0.04, 0.34, 0.07], [0.72, 1.0, 0.22]);
        for (let i = 0; i < 8; i++) { const p = go((i / 8) * ALL); glow(p.x, p.y + 6, p.z, 17, [1.25, 0.95, 1.05]); }
        for (const x of [-15, 15]) glow(x, -1, 0, 24, [0.35, 1.3, 0.4]);
        bound(-33, 33, -25, 25);
        for (const q of nets()) W.ramps.push({ a: "w", nr: 1, x0: -29.5, x1: 29.5, z0: -20.5, z1: 20.5, y0: 0, y1: 0, b: 0, f: q.y, in: (x, z) => q.d(x, z) < HW });
        // boards, side beams, sleepers and the two rails the trains run on
        for (let i = 0; i < N; i++) {
          const o = { tint: i % 2 ? [1.05, 0.7, 0.72] : [0.85, 0.55, 0.6] }, e = { tint: [0.7, 0.55, 0.75] };
          q4("plank", off(i, HW, 0), off(i + 1, HW, 0), off(i + 1, -HW, 0), off(i, -HW, 0), 1, 3, o);
          q4("plank", off(i, -HW, -0.4), off(i + 1, -HW, -0.4), off(i + 1, HW, -0.4), off(i, HW, -0.4), 1, 3, { tint: [0.35, 0.22, 0.3] });
          for (const s of [1, -1]) { const A_ = [off(i, s * HW, -0.4), off(i + 1, s * HW, -0.4), off(i + 1, s * HW, 0), off(i, s * HW, 0)]; q4("metal", ...(s > 0 ? A_ : [A_[1], A_[0], A_[3], A_[2]]), 1, 0.4, e); }
          if (!(i % 2)) tube([off(i, -1.75, 0.05), off(i, 1.75, 0.05)], 0.07, IRON, 4);
          if (!(i % 6)) for (const s of [1, -1]) { const p = off(i, s * (HW + 0.06), -0.18); cone(p[0], p[1] - 0.1, p[2], 0.12, 0.22, 5, "_w", { tint: s > 0 ? [3, 0.35, 0.3] : [3, 2, 0.8], em: 1.6, r1: 0.12 }); }
        }
        for (const [l, c] of [[1.25, BONE], [-1.25, BONE]]) { const P_ = C.map((_, i) => off(i, l, 0.17)); P_[N] = P_[0].slice(); tube(P_, 0.09, c); rail(P_); Object.assign(last(), { held: 1, ck: 1, zloop: 1 }); }
        // thin legs with a cross between them, and none where they would stand on the track below
        for (let i = 0; i < N; i += 7) {
          if (C.some((q, j) => q[1] < C[i][1] - 3 && Math.hypot(q[0] - C[i][0], q[2] - C[i][2]) < 6.4)) continue;
          const y = C[i][1] - 0.4, a = off(i, 2.3, -0.4), b = off(i, -2.3, -0.4), a2 = off(i, 3.1, 0), b2 = off(i, -3.1, 0);
          tube([a, [a2[0], SL - 1, a2[2]]], 0.17, IRON); tube([b, [b2[0], SL - 1, b2[2]]], 0.17, IRON);
          if (y > 2) for (let h = SL; h < y - 1.5; h += 3.6) { const f = (v) => clamp((v - SL) / (y - SL), 0, 1), k = Math.min(y, h + 3.4), p = (u, w, v) => [lerp(w[0], u[0], f(v)), v, lerp(w[2], u[2], f(v))]; tube([p(a, a2, h), p(b, b2, k)], 0.08, RED, 4); tube([p(b, b2, h), p(a, a2, k)], 0.08, RED, 4); }
        }
        // two towers outside, two in the loops, slim enough to see past
        const TW_ = [[0, -20.5, 17], [0, 20.5, 17], [-16, 0, 15], [16, 0, 15]];
        for (const [x, z, h] of TW_) { cyl(x, -3, z, 0.85, h + 3, 10, "brick", { uw: 1, vh: 5 }); cone(x, h, z, 1.5, 3, 10, "_w", { tint: RED }); W.col.push({ x0: x - 0.7, y0: -3, z0: z - 0.7, x1: x + 0.7, y1: h, z1: z + 0.7 }); W.halo.push([x, h + 3.2, z, [1.3, 0.6, 0.25]]); }
        const cat = (a, b, d) => { const P_ = []; for (let i = 0; i <= 18; i++) { const f = i / 18; P_.push([lerp(a[0], b[0], f), lerp(a[2], b[2], f) - d * 4 * f * (1 - f), lerp(a[1], b[1], f)]); } return P_; };
        for (const o of [0, 1]) for (const n of [2, 3]) line(cat([TW_[o][0], TW_[o][1], 16.4], [TW_[n][0], TW_[n][1], 14.6], 1.6), GOLD, 0.06);
        // the trains. They start slow and never stop getting faster; in a room they catch their breath every two minutes
        const V0 = 7.5, V1 = 17, RT = 100, run = (t) => { let u = rel(t), c = 0; if (ONL()) (c = Math.floor(u / 120)), (u -= c * 120); const F = (q) => (q < 0 ? V0 * q : q < RT ? V0 * q + ((V1 - V0) * q * q) / (2 * RT) : V0 * RT + ((V1 - V0) * RT) / 2 + V1 * (q - RT)); return mod(c * mod(F(120), ALL) + F(u), ALL); };
        for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) {
          const m = { b: [K4.bx(-1.2, 0.1, -1.2, 2.4, 1.25, 2.4, { nog: 1 })], per: ALL / V0, ns: 420, kick: 19, dm: 22, ek: 14 };
          m.g = K4.part([0, 0, 0], () => {
            const nose = j === 0, c = k ? [1.5, 1.2, 0.95] : [1.6, 0.14, 0.2], o = { nc: 1, m: 1.2, tint: c }, z0 = -1.55, z1 = nose ? 1.1 : 1.55;
            box(-1.1, 0.3, z0, 2.2, 0.28, z1 - z0, "_w", { nc: 1, tint: IRON });
            for (const s of [1, -1]) { box(s > 0 ? 0.96 : -1.1, 0.5, z0, 0.14, 0.75, z1 - z0, "_w", o); box(s > 0 ? 0.94 : -1.14, 1.22, z0, 0.2, 0.1, z1 - z0, "_w", { nc: 1, tint: GOLD }); for (const z of [-1, 0.9]) tube([[s * 1.1, 0.3, z], [s * 1.38, 0.3, z]], 0.29, IRON, 10); }
            for (const z of [-1.5, 0]) { box(-0.95, 0.55, z, 1.9, 0.3, 0.7, "_w", { nc: 1, tint: [0.25, 0.05, 0.1] }); box(-0.95, 0.55, z - 0.02, 1.9, 1, 0.2, "_w", { nc: 1, tint: [0.35, 0.07, 0.13] }); tube([[-0.9, 1.15, z + 0.75], [0.9, 1.15, z + 0.75]], 0.05, GOLD, 4); }
            if (nose) {
              // a face on the front: a snout, horns, and two lamps
              tubeq([[0, 0.72, 1], [0, 0.74, 1.7], [0, 0.6, 2.3]], [0.98, 0.8, 0.3], "_w", { tint: c }, 10);
              for (const s of [1, -1]) { tubeq([[s * 0.6, 1.3, 1.2], [s * 1.0, 1.75, 1.3], [s * 0.95, 2.1, 1.75]], [0.14, 0.1, 0.01], "_w", { tint: BONE }, 5); cone(s * 0.45, 0.78, 2.02, 0.2, 0.26, 7, "_w", { tint: [3, 2.4, 1.2], em: 2, r1: 0.2 }); }
              for (let i = 0; i < 7; i++) cone((i - 3) * 0.16, 0.2, 2.1 - Math.abs(i - 3) * 0.08, 0.01, 0.24, 4, "_w", { tint: BONE, r1: 0.07 });
            } else box(-1.1, 0.5, 1.41, 2.2, 0.75, 0.14, "_w", o);
          });
          m.g.rotation.order = "YXZ";
          m.f = (t) => { const p = go(run(t) + (k * ALL) / 2 - j * 3.7); return [p.x, p.y + 0.17, p.z, Math.atan2(p.nz, -p.nx), -Math.atan(p.sl)]; };
          const q = K4.mover(m);
          if (!j) { let cd = 0; q.on = (t) => { const d = Math.hypot(q.o[0] - P.pos.x, q.o[1] - P.pos.y, q.o[2] - P.pos.z); if (d < 15 && t > cd && state === "play") { cd = t + 5; AU.play("growl", 0.75, 2.1, V3(...q.o)); } if (t < cd - 6) cd = 0; }; }
        }
        crowd(44, -0.4, 5);
        spit(4, 6.4, (a, b) => [(b < 0.5 ? -1 : 1) * lerp(8, 20, a), 0, lerp(-7, 7, (b * 2) % 1)], (a) => { const p = go(a * ALL); return [p.x, p.y + 0.8, p.z]; }, () => SL, [0.75, 2.2, 0.3], 13);
      },
    };
  }
  MAPK.push("ferris", "coaster");
}
