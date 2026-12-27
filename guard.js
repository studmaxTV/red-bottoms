// guard.js: arms never go through her own body. How thick she is comes from the clothes she has on, so a big coat pushes her arms further out
"use strict";
const GU = { S: V3(), E: V3(), W: V3(), H: V3(), M: V3(), N: V3(), O: [V3(), V3(), V3(), V3()], a: V3(), b: V3(), q: new T3.Quaternion(), z: new T3.Quaternion() };
const GU_AR = new Uint8Array(17);
for (const n of ["uaL", "laL", "haL", "uaR", "laR", "haR"]) GU_AR[B[n]] = 1;
// measured once per outfit: half width, front and back of the chest, the waist and the hips, and how fat the sleeves are
function girth(k) {
  const a = A[k], g = a.g;
  if (g.gir) return g.gir;
  const p = g.attributes.position.array, bi = g.attributes.bi.array, bw = g.attributes.bw.array, n = p.length / 3;
  const h = (b) => a.bones[b].h, bone = (i) => (bw[i * 2] >= bw[i * 2 + 1] ? bi[i * 2] : bi[i * 2 + 1]);
  const pct = (v, f, d) => (v.length < 6 ? d : (v.sort((x, y) => x - y), v[Math.floor((v.length - 1) * f)]));
  const Y = [[h(B.chest)[1], h(B.neck)[1] - 0.05, B.chest], [h(B.spine)[1], h(B.chest)[1], B.spine], [h(B.root)[1] - 0.2, h(B.spine)[1], B.root]];
  const R = Y.map(([y0, y1, b]) => {
    const o = h(b), X = [], F = [], K = [];
    for (let i = 0; i < n; i++) {
      const y = p[i * 3 + 1], q = bone(i);
      if (y < y0 || y > y1 || GU_AR[q] || q === B.head || q === B.neck) continue;
      const x = Math.abs(p[i * 3] - o[0]), z = p[i * 3 + 2] - o[2];
      X.push(x);
      if (x < 0.11) (z > 0 ? F : K).push(Math.abs(z));
    }
    return { b, y0: y0 - o[1] - 0.03, y1: y1 - o[1] + 0.03, x: clamp(pct(X, 0.93, 0.14), 0.1, 0.23), f: clamp(pct(F, 0.9, 0.11), 0.07, 0.2), k: clamp(pct(K, 0.9, 0.1), 0.07, 0.2) };
  });
  const D = [], l = a.bones[B.laL], o = V3(...l.h), d = V3(...l.t).sub(o).normalize(), v = V3();
  for (let i = 0; i < n; i++) if (bone(i) === B.laL) (v.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]).sub(o), D.push(v.addScaledVector(d, -v.dot(d)).length()));
  return (g.gir = { R, s: clamp(pct(D, 0.55, 0.04), 0.03, 0.065) });
}
// moves one point (seen from the chest) out of everything it is in. r: how fat the thing at that point is
function pushOut(rig, G_, P_, r) {
  let hit = 0;
  for (let i = 0; i < 3; i++) {
    const e = G_.R[i];
    GU.q.copy(rig.c[e.b]).conjugate();
    const v = GU.a.copy(P_).sub(GU.O[i]).applyQuaternion(GU.q);
    if (v.y < e.y0 - r || v.y > e.y1 + r) continue;
    const X = e.x + r, Z = (v.z > 0 ? e.f : e.k) + r, d = Math.hypot(v.x / X, v.z / Z);
    if (d >= 1) continue;
    // near the top and the bottom it lets go softly
    const s = clamp(Math.min(v.y - e.y0 + r, e.y1 + r - v.y) / 0.05, 0, 1);
    if (d < 0.05) v.z += Z * s;
    else { const m = 1 + (1 / d - 1) * s; v.x *= m; v.z *= m; }
    P_.copy(v.applyQuaternion(rig.c[e.b]).add(GU.O[i]));
    hit = 1;
  }
  // the face
  GU.q.copy(rig.c[B.head]).conjugate();
  const v = GU.a.copy(P_).sub(GU.O[3]).applyQuaternion(GU.q);
  v.y -= 0.085; v.z -= 0.025;
  const X = 0.085 + r, Y = 0.125 + r, Z = 0.105 + r, d = Math.hypot(v.x / X, v.y / Y, v.z / Z);
  if (d < 1) {
    if (d < 0.05) v.z += Z;
    else v.multiplyScalar(1 / d);
    v.y += 0.085; v.z += 0.025;
    P_.copy(v.applyQuaternion(rig.c[B.head]).add(GU.O[3]));
    hit = 1;
  }
  return hit;
}
function armGuard(r) {
  if (r.stiff || !r.mesh.visible || (r === RG && state === "play" && fpv())) return;
  const G_ = girth(r.k), c = r.c, h = r.h, O = GU.O;
  // where everything is, seen from the chest
  O[0].set(0, 0, 0);
  O[1].subVectors(h[B.chest], h[B.spine]).applyQuaternion(c[B.spine]).negate();
  O[2].subVectors(h[B.spine], h[B.root]).applyQuaternion(c[B.root]).negate().add(O[1]);
  O[3].subVectors(h[B.neck], h[B.chest]).applyQuaternion(c[B.chest]);
  O[3].add(GU.a.subVectors(h[B.head], h[B.neck]).applyQuaternion(c[B.neck]));
  for (const u of [B.uaL, B.uaR]) {
    // a hand that holds something in the menu was placed with her body in mind (poses.js)
    if (r.glam && r.glam.x && r.glam.x[u === B.uaR ? 1 : 0]) continue;
    const l = u + 1, w = u + 2, { S, E, W, M, N } = GU;
    S.subVectors(h[u], h[B.chest]).applyQuaternion(c[B.chest]);
    E.subVectors(h[l], h[u]).applyQuaternion(c[u]).add(S);
    M.copy(E);
    if (pushOut(r, G_, M, G_.s * 0.8)) turn(r, u, S, E, M);
    E.subVectors(h[l], h[u]).applyQuaternion(c[u]).add(S);
    // three places on the forearm and the hand, the deepest one decides
    for (let k = 0; k < 2; k++) {
      let far = 0;
      W.subVectors(h[w], h[l]).applyQuaternion(c[l]);
      const L = W.length();
      W.divideScalar(L);
      for (const [f, q] of [[0.5, G_.s], [1, G_.s * 0.8], [1 + 0.1 / L, 0.028]]) {
        M.copy(E).addScaledVector(W, L * f);
        N.copy(M);
        if (!pushOut(r, G_, N, q)) continue;
        const d = N.distanceTo(M) / f;
        if (d > far) (far = d), GU.H.copy(N), GU.b.copy(M);
      }
      if (!far) break;
      turn(r, l, E, GU.b, GU.H);
    }
  }
}
// turn a bone about its root so that what was at a comes to b
function turn(r, i, o, a, b) {
  GU.a.subVectors(a, o).normalize();
  GU.N.subVectors(b, o).normalize();
  GU.z.setFromUnitVectors(GU.a, GU.N);
  for (let j = i; j < (i < B.uaR ? B.uaL : B.uaR) + 3; j++) r.c[j].premultiply(GU.z).normalize();
}
