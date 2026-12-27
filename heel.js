/* holo.js - vector-CRT wireframe engine for Project Deck. No dependencies, plain script, exposes window.Holo.
   Everything is projected on the CPU into one list of line segments; WebGL2 (or a Canvas 2D fallback) strokes them.
   Solid faces only go to the depth buffer, so lines behind a surface are dimmed instead of dropped. */
(function () {
"use strict";
var PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
function rng(seed) {
  var h = 2166136261, i, s = String(seed);
  for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return function () { h = (h + 0x6D2B79F5) | 0; var t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ------------------------------------------------------------------ mesh */
/* style: sm = weight of smooth edges, mid, cr = hard creases, bd = open borders, sil = silhouette, occ = hides what is behind */
var STY = { sm: .2, mid: .42, cr: .75, bd: .85, sil: 1, occ: true };
function sty(o) { var r = {}, k; for (k in STY) r[k] = STY[k]; for (k in o) r[k] = o[k]; return r; }
var SOLID = sty({}), GHOST = sty({ sm: 0, mid: 0, cr: 0, bd: 0, sil: 0 }), GLASS = sty({ occ: false }), FAINT = sty({ sm: .1, mid: .2, cr: .38, bd: .45, sil: .6 });

function Mesh() { this.v = []; this.f = []; this.e = []; this.d = []; }
Mesh.prototype = {
  add: function (m) {
    var o = this.v.length, i, q;
    for (i = 0; i < m.v.length; i++) this.v.push(m.v[i].slice());
    for (i = 0; i < m.f.length; i++) { q = m.f[i]; this.f.push({ i: q.i.map(function (k) { return k + o; }), t: q.t && q.t.map(function (k) { return k + o; }), s: q.s }); }
    for (i = 0; i < m.e.length; i++) { q = m.e[i]; this.e.push([q[0] + o, q[1] + o, q[2]]); }
    for (i = 0; i < m.d.length; i++) { q = m.d[i]; this.d.push([q[0] + o, q[1], q[2], q[3]]); }
    return this;
  },
  map: function (fn) { for (var i = 0; i < this.v.length; i++) { var p = this.v[i]; this.v[i] = fn(p[0], p[1], p[2]); } return this; },
  mv: function (x, y, z) { return this.map(function (a, b, c) { return [a + x, b + y, c + z]; }); },
  sc: function (x, y, z) { if (y === undefined) y = z = x; return this.map(function (a, b, c) { return [a * x, b * y, c * z]; }); },
  rx: function (r) { var c = cos(r), s = sin(r); return this.map(function (x, y, z) { return [x, y * c - z * s, y * s + z * c]; }); },
  ry: function (r) { var c = cos(r), s = sin(r); return this.map(function (x, y, z) { return [x * c + z * s, y, -x * s + z * c]; }); },
  rz: function (r) { var c = cos(r), s = sin(r); return this.map(function (x, y, z) { return [x * c - y * s, x * s + y * c, z]; }); },
  copy: function () { return new Mesh().add(this); },
  face: function (idx, s, t) { this.f.push({ i: idx, s: s || SOLID, t: t }); return this; },
  line: function (pts, w, close) {
    var o = this.v.length, i, n = pts.length;
    for (i = 0; i < n; i++) this.v.push(pts[i].slice());
    for (i = 0; i < n - 1; i++) this.e.push([o + i, o + i + 1, w === undefined ? .6 : w]);
    if (close) this.e.push([o + n - 1, o, w === undefined ? .6 : w]);
    return this;
  },
  /* r > 0: radius in screen px; r < 0: radius in model units */
  dot: function (p, w, r, hot) { this.v.push(p.slice()); this.d.push([this.v.length - 1, w || .6, r || 1, hot || 0]); return this; },
  /* evenly spaced dots along a polyline */
  dots: function (pts, gap, w, r, hot, close) {
    if (close) pts = pts.concat([pts[0]]); var L = 0, i, seg = [];
    for (i = 0; i < pts.length - 1; i++) { seg.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2])); L += seg[i]; }
    var n = max(1, Math.round(L / gap)), k = 0, at = 0;
    for (i = 0; i < n + (close ? 0 : 1); i++) { var s = L * i / n; while (k < seg.length - 1 && at + seg[k] < s) at += seg[k++]; var t = clamp((s - at) / (seg[k] || 1), 0, 1), a = pts[k], b = pts[k + 1]; this.dot([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], w, r, hot); }
    return this;
  }
};
function mesh() { return new Mesh(); }
/* profile [[r,y],...] turned round the y axis */
function lathe(prof, n, s, a0, a1) {
  var m = mesh(), full = a0 === undefined, i, j, rows = [], k = full ? n : n + 1;
  a0 = a0 || 0; if (full) a1 = TAU;
  for (i = 0; i < prof.length; i++) {
    var r = prof[i][0], row = [];
    if (r < 1e-6) { m.v.push([0, prof[i][1], 0]); for (j = 0; j < k; j++) row.push(m.v.length - 1); }
    else for (j = 0; j < k; j++) { var a = a0 + (a1 - a0) * j / n; m.v.push([r * cos(a), prof[i][1], r * sin(a)]); row.push(m.v.length - 1); }
    rows.push(row);
  }
  for (i = 0; i < rows.length - 1; i++) for (j = 0; j < n; j++) {
    var q = (j + 1) % k, A = rows[i][j], B = rows[i][q], C = rows[i + 1][q], D = rows[i + 1][j], f = [A];
    if (B !== A) f.push(B); f.push(C); if (D !== C) f.push(D);
    if (f.length > 2) m.face(f, s);
  }
  return m;
}
function area2(p) { for (var a = 0, i = 0, n = p.length; i < n; i++) { var q = p[(i + 1) % n]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a; }
function earcut(p) {
  var idx = p.map(function (_, i) { return i; }), out = [], guard = 0;
  function cr(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
  while (idx.length > 3 && guard++ < 999) {
    var ok = false;
    for (var i = 0; i < idx.length; i++) {
      var ia = idx[(i + idx.length - 1) % idx.length], ib = idx[i], ic = idx[(i + 1) % idx.length], a = p[ia], b = p[ib], c = p[ic];
      if (cr(a, b, c) <= 1e-12) continue;
      var inside = false;
      for (var j = 0; j < idx.length; j++) { var k = idx[j]; if (k === ia || k === ib || k === ic) continue; var q = p[k]; if (cr(a, b, q) >= 0 && cr(b, c, q) >= 0 && cr(c, a, q) >= 0) { inside = true; break; } }
      if (inside) continue;
      out.push(ia, ib, ic); idx.splice(i, 1); ok = true; break;
    }
    if (!ok) idx.splice(0, 1);
  }
  if (idx.length === 3) out.push(idx[0], idx[1], idx[2]);
  return out;
}
function inset(p, d) {
  return p.map(function (b, i) {
    var a = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length];
    var x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - b[0], y2 = c[1] - b[1], l1 = Math.hypot(x1, y1) || 1, l2 = Math.hypot(x2, y2) || 1;
    var nx = -y1 / l1 - y2 / l2, ny = x1 / l1 + x2 / l2, l = nx * nx + ny * ny || 1, k = min(2 / l, 1.6);
    return [b[0] + nx * k * d, b[1] + ny * k * d];
  });
}
/* polygon in xy pushed along z, centred, optional bevel */
function extrude(poly, depth, bevel, s) {
  if (area2(poly) < 0) poly = poly.slice().reverse();
  var m = mesh(), n = poly.length, h = depth / 2, rings, i, j, tri = earcut(poly);
  if (bevel) { var q = inset(poly, bevel); rings = [[q, -h], [poly, -h + bevel], [poly, h - bevel], [q, h]]; } else rings = [[poly, -h], [poly, h]];
  rings.forEach(function (r) { r[0].forEach(function (p) { m.v.push([p[0], p[1], r[1]]); }); });
  for (i = 0; i < rings.length - 1; i++) for (j = 0; j < n; j++) { var k = (j + 1) % n; m.face([i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j], s); }
  var L = (rings.length - 1) * n, fr = [], bk = [];
  for (j = 0; j < n; j++) { fr.push(L + j); bk.push(n - 1 - j); }
  m.face(fr, s, tri.map(function (k) { return L + k; }));
  m.face(bk, s, tri);
  return m;
}
/* skin through rings of equal length */
function loft(rings, o) {
  o = o || {}; var m = mesh(), n = rings[0].length, i, j, c = o.open ? n - 1 : n;
  rings.forEach(function (r) { r.forEach(function (p) { m.v.push(p.slice()); }); });
  for (i = 0; i < rings.length - 1; i++) for (j = 0; j < c; j++) { var k = (j + 1) % n; m.face([i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j], o.s); }
  function cap(b, rev) { var f = []; for (var j = 0; j < n; j++) f.push(b + (rev ? n - 1 - j : j)); m.face(f, o.s); }
  if (!o.open && o.cap !== 0) { cap(0, true); cap((rings.length - 1) * n, false); }
  if (o.diag) for (i = 0; i < rings.length - 1; i++) for (j = 0; j < c; j++) m.e.push((i + j) % 2 ? [i * n + j, (i + 1) * n + (j + 1) % n, o.diag] : [i * n + (j + 1) % n, (i + 1) * n + j, o.diag]);
  return m;
}
function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
/* tube along a path; radius is a number, or fn(u) giving r or [ra, rb] */
function sweep(path, rad, n, o) {
  o = o || {}; var rings = [], L = path.length, up = o.up || [0, 1, 0], N = null;
  for (var i = 0; i < L; i++) {
    var a = path[max(0, i - 1)], b = path[min(L - 1, i + 1)], T = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    if (!N) { N = cross(T, up); if (Math.hypot(N[0], N[1], N[2]) < .05) N = cross(T, [1, 0, .01]); N = norm(N); }
    else { var dd = N[0] * T[0] + N[1] * T[1] + N[2] * T[2]; N = norm([N[0] - T[0] * dd, N[1] - T[1] * dd, N[2] - T[2] * dd]); }
    var B = cross(N, T), r = typeof rad === "function" ? rad(i / (L - 1)) : rad, r1 = r.length ? r[0] : r, r2 = r.length ? r[1] : r, ring = [];
    for (var j = 0; j < n; j++) { var t = TAU * j / n, c = cos(t) * r1, s = sin(t) * r2; ring.push([path[i][0] + N[0] * c + B[0] * s, path[i][1] + N[1] * c + B[1] * s, path[i][2] + N[2] * c + B[2] * s]); }
    rings.push(ring);
  }
  return loft(rings, o);
}
/* Catmull-Rom through rows of numbers */
function spline(keys, n) {
  var out = [], L = keys.length - 1;
  for (var i = 0; i <= n; i++) {
    var u = i / n * L, k = min(L - 1, Math.floor(u)), t = u - k, a = keys[max(0, k - 1)], b = keys[k], c = keys[k + 1], d = keys[min(L, k + 2)];
    out.push(b.map(function (_, q) { return .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); }));
  }
  return out;
}
function rrect(w, h, r, n) {
  var p = [], c = [[w / 2 - r, h / 2 - r], [-w / 2 + r, h / 2 - r], [-w / 2 + r, -h / 2 + r], [w / 2 - r, -h / 2 + r]]; n = n || 3;
  for (var k = 0; k < 4; k++) for (var i = 0; i <= n; i++) { var a = PI / 2 * (k + i / n); p.push([c[k][0] + r * cos(a), c[k][1] + r * sin(a)]); }
  return p;
}
function box(w, h, d, b, s) { return extrude([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, b, s); }
function ball(r, n, k, s) { var p = []; for (var i = 0; i <= k; i++) { var a = PI * i / k; p.push([i === 0 || i === k ? 0 : r * sin(a), -r * cos(a)]); } return lathe(p, n, s); }
function arc(r, n, a0, a1, z) { var p = []; if (a0 === undefined) { a0 = 0; a1 = TAU; } for (var i = 0; i <= n; i++) { var a = lerp(a0, a1, i / n); p.push([r * cos(a), r * sin(a), z || 0]); } return p; }

/* a moving piece of a model: its own transform, set by the model's anim() */
function Part(m, o) {
  o = o || {}; this.pos = o.pos || [0, 0, 0]; this.rot = o.rot || [0, 0, 0]; this.scl = 1; this.a = o.a === undefined ? 1 : o.a; this.fit = o.fit !== false; this.hot = o.hot || 0;
  var i, j, V = this.V = new Float32Array(m.v.length * 3), map = new Map(), T = [], self = this;
  for (i = 0; i < m.v.length; i++) { V[i * 3] = m.v[i][0]; V[i * 3 + 1] = m.v[i][1]; V[i * 3 + 2] = m.v[i][2]; }
  this.V0 = V.slice();
  var N = [], nv = m.v.length;
  m.f.forEach(function (f, fi) {
    var n = [0, 0, 0], q = f.i, L = q.length;
    for (j = 0; j < L; j++) { var a = m.v[q[j]], b = m.v[q[(j + 1) % L]]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }
    N.push(norm(n));
    if (f.s.occ) { if (f.t) f.t.forEach(function (k) { T.push(k); }); else for (j = 1; j < L - 1; j++) T.push(q[0], q[j], q[j + 1]); }
    if (f.s === GHOST) return;
    for (j = 0; j < L; j++) {
      var u = q[j], v = q[(j + 1) % L], key = u < v ? u * nv + v : v * nv + u, e = map.get(key);
      if (e) { if (e.g < 0) { e.g = fi; e.flip = e.a === u; } } else map.set(key, { a: u, b: v, f: fi, g: -1, flip: false, s: f.s });
    }
  });
  this.tri = new Uint32Array(T);
  this.F = new Int32Array(m.f.length * 4);
  m.f.forEach(function (f, k) { var q = f.i, L = q.length; self.F.set(L > 3 ? [q[0], q[L >> 1], q[max(1, L >> 2)], q[(L * 3) >> 2]] : [q[0], q[1], q[0], q[2]], k * 4); });
  this.face = new Int8Array(m.f.length);
  var E = [];
  map.forEach(function (e) {
    var w, s = e.s;
    if (e.g < 0) w = s.bd; else { var n = N[e.f], k = N[e.g], c = (n[0] * k[0] + n[1] * k[1] + n[2] * k[2]) * (e.flip ? -1 : 1); w = c > .9995 ? 0 : c > .93 ? s.sm : c > .72 ? s.mid : s.cr; }
    if (w > 0 || (e.g >= 0 && s.sil)) E.push([e.a, e.b, w, e.f, e.g, e.flip ? 1 : 0, e.g < 0 ? 0 : s.sil]);
  });
  m.e.forEach(function (e) { E.push([e[0], e[1], e[2], -1, -1, 0, 0]); });
  this.E = E; this.D = m.d; this.S = new Float32Array(nv * 3);
}

/* ------------------------------------------------------------- renderers */
var STR = 12; /* x0 y0 z0 x1 | y1 z1 halfWidth alpha | hot glow roundcap - */
var VS = "#version 300 es\nprecision highp float;layout(location=0) in vec4 A;layout(location=1) in vec4 B;layout(location=2) in vec4 C;uniform vec2 R;uniform float K,G;out vec2 P;flat out vec4 Q;flat out vec2 W;void main(){vec2 p=A.xy,q=vec2(A.w,B.x),d=q-p;float L=length(d);d=L>1e-4?d/L:vec2(1,0);vec2 n=vec2(-d.y,d.x);float h=max(B.z+G,.36/K),e=h+1./K;int i=gl_VertexID;float s=(i&1)==0?-1.:1.;bool f=i>1;vec2 o=f?q+d*e+n*s*e:p-d*e+n*s*e;P=vec2(f?L+e:-e,s*e);Q=vec4(L,h,B.w,C.z);W=C.xy;float z=L>1e-4?mix(A.z,B.y,P.x/L):A.z;gl_Position=vec4(o.x/R.x*2.-1.,1.-o.y/R.y*2.,z,1);}";
var FS = "#version 300 es\nprecision highp float;in vec2 P;flat in vec4 Q;flat in vec2 W;uniform vec3 C;uniform float K,D,Y;out vec4 O;void main(){float x=P.x<0.?-P.x:max(P.x-Q.x,0.),a;if(Q.w>.5)a=clamp((Q.y-length(vec2(x,P.y)))*K+.5,0.,1.);else a=clamp((Q.y-abs(P.y))*K+.5,0.,1.)*clamp(.5-max(-P.x,P.x-Q.x)*K,0.,1.);a*=Q.z*D*mix(1.,W.y,Y);if(a<.004)discard;vec3 c=W.x<0.?vec3(0):mix(C,pow(C,vec3(.35)),min(W.x*1.6,1.));O=vec4(c*a,a);}";
var VF = "#version 300 es\nprecision highp float;layout(location=0) in vec3 A;uniform vec2 R;void main(){gl_Position=vec4(A.x/R.x*2.-1.,1.-A.y/R.y*2.,A.z,1);}";
var FF = "#version 300 es\nprecision mediump float;out vec4 O;void main(){O=vec4(0);}";
var VT = "#version 300 es\nprecision highp float;layout(location=0) in vec4 A;layout(location=1) in vec4 B;layout(location=2) in vec2 C;uniform vec2 R;out vec2 U;flat out vec2 W;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 p=A.xy+k*A.zw;U=mix(B.xy,B.zw,k);W=C;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0,1);}";
var FT = "#version 300 es\nprecision highp float;in vec2 U;flat in vec2 W;uniform sampler2D T;uniform vec3 C;uniform float Y;out vec4 O;void main(){float a=texture(T,U).a*W.x*mix(1.,.55,Y);vec3 c=W.y<0.?vec3(0):mix(C,pow(C,vec3(.35)),min(W.y*1.6,1.));O=vec4(c*a,a);}";
var VQ = "#version 300 es\nprecision highp float;out vec2 U;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);U=k;gl_Position=vec4(k*2.-1.,0,1);}";
var FB = "#version 300 es\nprecision highp float;in vec2 U;uniform sampler2D T;uniform vec2 S;out vec4 O;void main(){vec3 c=texture(T,U).rgb*.227;c+=(texture(T,U+S*1.385).rgb+texture(T,U-S*1.385).rgb)*.316;c+=(texture(T,U+S*3.231).rgb+texture(T,U-S*3.231).rgb)*.0702;O=vec4(c,1);}";
/* final pass: rgb is added glow, alpha multiplies what is already on screen (scanlines, grain, flicker) */
var FC = "#version 300 es\nprecision highp float;in vec2 U;uniform sampler2D T,V;uniform vec2 R;uniform float t,f;out vec4 O;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}void main(){vec2 p=U*R;float s=.5+.5*cos(p.y*2.0944),c=.5+.5*cos(p.x*2.0944);float g=h(floor(p*1.5)+t);vec3 a=texture(T,U).rgb,b=texture(V,U).rgb;vec3 w=a*.95+b*1.35;w*=(.62+.38*s)*(.8+.2*c)*(.9+.2*g);w=max(w-.012,0.);O=vec4(w*f,(1.-.24*(1.-s))*(.94+.06*g)*f);}";

function GLR(canvas) {
  var gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: true, powerPreference: "high-performance" });
  this.gl = gl; if (!gl) return;
  function prog(v, f) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("holo shader: " + gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map(function (s) { return gl.getShaderInfoLog(s); }).join("|"));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p: p, u: u };
  }
  this.pL = prog(VS, FS); this.pF = prog(VF, FF); this.pT = prog(VT, FT); this.pB = prog(VQ, FB); this.pC = prog(VQ, FC);
  this.bL = gl.createBuffer(); this.bF = gl.createBuffer(); this.bI = gl.createBuffer(); this.bT = gl.createBuffer();
  this.vL = gl.createVertexArray(); this.vF = gl.createVertexArray(); this.vT = gl.createVertexArray(); this.v0 = gl.createVertexArray();
  gl.bindVertexArray(this.vF); gl.bindBuffer(gl.ARRAY_BUFFER, this.bF); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bI);
  gl.bindVertexArray(this.vT); gl.bindBuffer(gl.ARRAY_BUFFER, this.bT);
  [[0, 4, 0], [1, 4, 16], [2, 2, 32]].forEach(function (q) { gl.enableVertexAttribArray(q[0]); gl.vertexAttribPointer(q[0], q[1], gl.FLOAT, false, 40, q[2]); gl.vertexAttribDivisor(q[0], 1); });
  gl.bindVertexArray(null);
  this.tex = gl.createTexture(); this.fb = []; this.canvas = canvas;
}
GLR.prototype = {
  size: function (W, H, K) {
    var gl = this.gl, self = this;
    this.K = K; this.drop();
    this.fb = [[2, 1], [2, 0], [7, 0], [7, 0]].map(function (q) {
      var w = max(8, Math.round(W / q[0])), h = max(8, Math.round(H / q[0])), o = { w: w, h: h, t: gl.createTexture(), f: gl.createFramebuffer() };
      gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); self.par();
      gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0);
      if (q[1]) { o.d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, o.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, o.d); }
      return o;
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  },
  drop: function () { var gl = this.gl; this.fb.forEach(function (f) { gl.deleteFramebuffer(f.f); gl.deleteTexture(f.t); if (f.d) gl.deleteRenderbuffer(f.d); }); this.fb = []; },
  par: function () { var gl = this.gl; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); },
  lines: function (u, from, to, dim) {
    if (to <= from) return; var gl = this.gl, o = from * STR * 4;
    gl.bindVertexArray(this.vL); gl.bindBuffer(gl.ARRAY_BUFFER, this.bL);
    for (var i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, STR * 4, o + i * 16); gl.vertexAttribDivisor(i, 1); }
    gl.uniform1f(u.D, dim); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, to - from);
  },
  scene: function (S, K, glow) {
    var gl = this.gl, u;
    gl.clearColor(0, 0, 0, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    if (S.ni) { gl.colorMask(false, false, false, false); gl.useProgram(this.pF.p); gl.uniform2f(this.pF.u.R, S.W, S.H); gl.bindVertexArray(this.vF); gl.drawElements(gl.TRIANGLES, S.ni, gl.UNSIGNED_INT, 0); gl.colorMask(true, true, true, true); }
    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.pL.p); u = this.pL.u; gl.uniform2f(u.R, S.W, S.H); gl.uniform1f(u.K, K); gl.uniform1f(u.G, glow ? .35 : 0); gl.uniform1f(u.Y, glow ? 1 : 0); gl.uniform3fv(u.C, S.col);
    gl.disable(gl.DEPTH_TEST); this.lines(u, 0, S.n0, 1);
    gl.enable(gl.DEPTH_TEST); if (S.ni) { gl.depthFunc(gl.GREATER); this.lines(u, S.n0, S.n1, S.hid); }
    gl.depthFunc(gl.LEQUAL); this.lines(u, S.n0, S.n1, 1);
    gl.disable(gl.DEPTH_TEST); this.lines(u, S.n1, S.n, 1);
    if (S.nt) { gl.useProgram(this.pT.p); u = this.pT.u; gl.uniform2f(u.R, S.W, S.H); gl.uniform3fv(u.C, S.col); gl.uniform1f(u.Y, glow ? 1 : 0); gl.uniform1i(u.T, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.bindVertexArray(this.vT); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, S.nt); }
  },
  blur: function (src, dst, x, y) {
    var gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, dst.w, dst.h); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform2f(this.pB.u.S, x / src.w, y / src.h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  },
  draw: function (S) {
    var gl = this.gl, f = this.fb, u; if (!f.length || gl.isContextLost()) return;
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bL); gl.bufferData(gl.ARRAY_BUFFER, S.seg.subarray(0, S.n * STR), gl.DYNAMIC_DRAW);
    if (S.ni) { gl.bindBuffer(gl.ARRAY_BUFFER, this.bF); gl.bufferData(gl.ARRAY_BUFFER, S.fv.subarray(0, S.nv * 3), gl.DYNAMIC_DRAW); gl.bindVertexArray(this.vF); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, S.fi.subarray(0, S.ni), gl.DYNAMIC_DRAW); gl.bindVertexArray(null); }
    if (S.nt) { gl.bindBuffer(gl.ARRAY_BUFFER, this.bT); gl.bufferData(gl.ARRAY_BUFFER, S.txt.subarray(0, S.nt * 10), gl.DYNAMIC_DRAW); }
    gl.activeTexture(gl.TEXTURE0);
    if (S.atlas.dirty) { gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, S.atlas.c); this.par(); S.atlas.dirty = false; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, f[0].f); gl.viewport(0, 0, f[0].w, f[0].h); this.scene(S, .5, true);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(this.v0); gl.useProgram(this.pB.p); gl.uniform1i(this.pB.u.T, 0);
    this.blur(f[0], f[1], 1, 0); this.blur(f[1], f[0], 0, 1);
    this.blur(f[0], f[2], 2, 0); this.blur(f[2], f[3], 0, 1); this.blur(f[3], f[2], 1.6, 0); this.blur(f[2], f[3], 0, 1.6);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height); this.scene(S, this.K, false);
    gl.useProgram(this.pC.p); u = this.pC.u; gl.bindVertexArray(this.v0); gl.blendFunc(gl.ONE, gl.SRC_ALPHA);
    gl.uniform1i(u.T, 0); gl.uniform1i(u.V, 1); gl.uniform2f(u.R, S.W, S.H); gl.uniform1f(u.t, S.noise); gl.uniform1f(u.f, S.flick);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, f[3].t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, f[0].t);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null);
  },
  free: function () { var gl = this.gl; this.drop(); [this.pL, this.pF, this.pT, this.pB, this.pC].forEach(function (p) { gl.deleteProgram(p.p); }); [this.bL, this.bF, this.bI, this.bT].forEach(function (b) { gl.deleteBuffer(b); }); [this.vL, this.vF, this.vT, this.v0].forEach(function (b) { gl.deleteVertexArray(b); }); gl.deleteTexture(this.tex); }
};
/* plain canvas version for machines without WebGL2: same lines, cheaper glow, hidden lines dimmed by facing only */
function C2D(canvas) { this.canvas = canvas; this.c = canvas.getContext("2d", { alpha: false }); this.g = document.createElement("canvas"); this.gc = this.g.getContext("2d"); this.flat = true; }
C2D.prototype = {
  size: function (W, H, K) { this.K = K; this.g.width = max(8, W / 5 | 0); this.g.height = max(8, H / 5 | 0); },
  draw: function (S) {
    var c = this.c, K = this.K, i, o, d = S.seg, C = S.col, last = ""; if (!c) return;
    function css(h) { return h < 0 ? "#000" : "rgb(" + [0, 1, 2].map(function (k) { return Math.round(255 * lerp(C[k], Math.pow(C[k], .35), min(1, h * 1.6))); }).join() + ")"; }
    c.setTransform(K, 0, 0, K, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.fillStyle = "#000"; c.fillRect(0, 0, S.W, S.H);
    for (i = 0; i < S.n; i++) {
      o = i * STR; var a = d[o + 7]; if (a < .02) continue;
      var k = css(Math.round(d[o + 8] * 8) / 8); if (k !== last) c.strokeStyle = last = k;
      c.globalAlpha = min(1, a); c.lineWidth = max(.7, d[o + 6] * 2); c.lineCap = d[o + 10] > .5 ? "round" : "butt";
      c.beginPath(); c.moveTo(d[o], d[o + 1]); c.lineTo(d[o + 3] + .01, d[o + 4]); c.stroke();
    }
    c.textBaseline = "alphabetic";
    function words(neg) { for (var i = 0; i < S.tl.length; i++) { var q = S.tl[i]; if (neg && q.h >= 0) continue; c.globalAlpha = q.a; c.fillStyle = css(q.h); c.font = S.atlas.font(q.s); c.fillText(q.c, q.x, q.y); } }
    words(false);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    this.gc.globalCompositeOperation = "copy"; this.gc.drawImage(this.canvas, 0, 0, this.g.width, this.g.height);
    c.globalCompositeOperation = "lighter"; c.globalAlpha = .75; c.drawImage(this.g, 0, 0, this.canvas.width, this.canvas.height);
    c.globalCompositeOperation = "source-over"; c.globalAlpha = .2; c.fillStyle = "#000"; for (i = 0; i < S.H; i += 3) c.fillRect(0, i * K, this.canvas.width, K);
    c.setTransform(K, 0, 0, K, 0, 0); words(true);
    c.globalAlpha = 1;
  },
  free: function () { }
};

/* ------------------------------------------------------------------ text */
function Atlas() { this.c = document.createElement("canvas"); this.c.width = this.c.height = 1024; this.x = this.c.getContext("2d"); this.K = 1; this.fam = "ui-monospace,Consolas,Menlo,monospace"; this.reset(); }
Atlas.prototype = {
  reset: function () { this.map = {}; this.px = 2; this.py = 2; this.rh = 0; this.x.clearRect(0, 0, 1024, 1024); this.dirty = true; },
  font: function (s) { return (this.dot ? "900 " : "700 ") + s + "px " + this.fam; },
  get: function (s, ch) {
    var k = s + ch, g = this.map[k]; if (g) return g;
    var x = this.x, K = this.K, p = s * K; x.font = this.font(p); var adv = x.measureText(ch).width, w = Math.ceil(adv + p * .3) + 2, h = Math.ceil(p * 1.4) + 2;
    if (this.px + w > 1022) { this.px = 2; this.py += this.rh + 1; this.rh = 0; }
    if (this.py + h > 1022) { this.reset(); x.font = this.font(p); }
    x.textBaseline = "alphabetic"; x.fillStyle = "#fff"; var ox = Math.round(p * .15) + 1, oy = Math.round(p * 1.02) + 1;
    x.fillText(ch, this.px + ox, this.py + oy);
    if (this.dot) { x.strokeStyle = "#fff"; x.lineWidth = p * .035; x.strokeText(ch, this.px + ox, this.py + oy); }
    g = this.map[k] = { x: this.px, y: this.py, w: w, h: h, ox: ox, oy: oy, adv: adv / K };
    this.px += w + 1; this.rh = max(this.rh, h); this.dirty = true; return g;
  },
  width: function (s, t) { for (var w = 0, i = 0; i < t.length; i++) w += this.get(s, t[i]).adv; return w; },
  fit: function (s, str, maxw) {
    var t = Array.from(str.slice(0, 200)); if (this.width(s, t) <= maxw) return t;
    var e = this.get(s, "\u2026").adv, w = 0, out = [];
    for (var i = 0; i < t.length; i++) { w += this.get(s, t[i]).adv; if (w + e > maxw) break; out.push(t[i]); }
    while (out.length && out[out.length - 1] === " ") out.pop();
    out.push("\u2026"); return out;
  }
};

/* ---------------------------------------------------------------- engine */
var MODELS = {}, INTRO = 1.25, CURVE = .034;
function hexCol(h) {
  h = String(h || "").trim().replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&");
  var n = parseInt(h.slice(0, 6), 16); if (h.length < 6 || isNaN(n)) n = 0xff5a1f;
  return new Float32Array([(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]);
}
function Holo(canvas, opt) {
  if (!(this instanceof Holo)) return new Holo(canvas, opt);
  opt = opt || {}; var self = this;
  this.canvas = canvas; this.S = { seg: new Float32Array(STR * 6000), txt: new Float32Array(10 * 600), fv: new Float32Array(3 * 6000), fi: new Uint32Array(3 * 12000), col: hexCol(opt.color), n: 0, n0: 0, n1: 0, tl: [], noise: 0, flick: 1, hid: .24 };
  this.S.atlas = this.atlas = new Atlas();
  this.t = 0; this.last = 0; this.ay = this.av = this.ap = 0; this.idle = 9; this.calls = []; this.scanOn = false; this.scanT = 0; this.scanA = 0; this.cache = Object.create(null); this.intro = 0;
  this.paused = false; this.dead = false; this.raf = 0; this.adapt = { n: 0, sum: 0, scale: 1, prev: 0, stop: false };
  this.mq = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  this.still = this.mq.matches;
  this.rend(); this.L = [];
  function on(t, e, f) { if (!t || !t.addEventListener) return; t.addEventListener(e, f); self.L.push(function () { t.removeEventListener(e, f); }); }
  on(this.mq, "change", function () { self.still = self.mq.matches; self.last = 0; self.kick(); });
  on(document, "visibilitychange", function () { self.last = 0; self.kick(); });
  on(canvas, "webglcontextlost", function (e) { e.preventDefault(); self.lost = true; });
  on(canvas, "webglcontextrestored", function () { self.lost = false; self.rend(); self.W = 0; self.size(); });
  var drag = null; canvas.style.touchAction = "none";
  on(canvas, "pointerdown", function (e) { if (e.button) return; drag = { x: e.clientX, y: e.clientY, t: e.timeStamp }; self.drag = true; self.av = 0; try { canvas.setPointerCapture(e.pointerId); } catch (_) { } });
  on(canvas, "pointermove", function (e) {
    if (!drag) return; var dx = (e.clientX - drag.x) / max(200, self.W) * 5, dy = (e.clientY - drag.y) / max(200, self.W) * 4, dt = max(4, e.timeStamp - drag.t) / 1000;
    self.ay += dx; self.ap = clamp(self.ap + dy, -1, 1); self.av = self.still ? 0 : lerp(self.av, clamp(dx / dt, -9, 9), .5); drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp; self.idle = 0; self.kick();
  });
  function up(e) { if (!drag) return; if (e.timeStamp - drag.t > 90) self.av = 0; drag = null; self.drag = false; self.idle = 0; self.kick(); }
  on(canvas, "pointerup", up); on(canvas, "pointercancel", up); on(canvas, "lostpointercapture", up);
  this.ro = new ResizeObserver(function () { self.size(); }); this.ro.observe(canvas);
  if (document.fonts) { var ff = function () { self.fonts(); }; on(document.fonts, "loadingdone", ff); this.fonts(); if (document.fonts.ready) document.fonts.ready.then(ff); }
  this.size(); this.kick();
}
var HP = Holo.prototype;
HP.rend = function () { var r = null; if (!Holo.force2d) try { r = new GLR(this.canvas); if (!r.gl) r = null; } catch (e) { r = null; if (window.console) console.warn(String(e)); } this.R = r || new C2D(this.canvas); };
HP.fonts = function () {
  if (this.dead || this.atlas.dot) return; var self = this, any = false;
  document.fonts.forEach(function (f) { if (/^["']?Doto["']?$/i.test(f.family)) any = true; });
  if (any) document.fonts.load('900 16px "Doto"').then(function (l) { if (!l.length || self.dead || self.atlas.dot) return; self.atlas.dot = true; self.atlas.fam = '"Doto",ui-monospace,Consolas,Menlo,monospace'; self.atlas.reset(); self.lay(); self.kick(); }, function () { });
};
HP.size = function () {
  if (this.dead) return; var c = this.canvas, W = c.clientWidth, H = c.clientHeight; if (!W || !H) return;
  var d = window.devicePixelRatio || 1, K = max(clamp(d, .5, 2) * this.adapt.scale, min(1, d));
  if (W === this.W && H === this.H && K === this.K) return;
  this.W = W; this.H = H; this.K = K; c.width = Math.round(W * K); c.height = Math.round(H * K);
  this.S.W = W; this.S.H = H; this.R.size(W, H, K); this.atlas.K = K; this.atlas.reset(); this.fitView(); this.lay();
  /* resizing clears the canvas, so paint again in the same task */
  this.draw(0); this.kick();
};
HP.kick = function () { var self = this; if (!this.raf && !this.dead && !document.hidden && (!this.paused || this.still)) this.raf = requestAnimationFrame(function (n) { self.raf = 0; self.tick(n); }); };
HP.tick = function (now) {
  if (this.dead || document.hidden) return; var dt = this.last ? (now - this.last) / 1000 : 0; this.last = now;
  if (this.still) { this.draw(0); this.last = 0; return; }
  if (this.paused) return;
  this.tune(dt); this.draw(clamp(dt, 0, .1)); this.kick();
};
/* drop resolution (never below 1x) when frames run long; undo it if that did not help */
HP.tune = function (dt) {
  var a = this.adapt; if (a.stop || dt <= 0 || dt > .4 || this.intro < 1) return; a.sum += dt; if (++a.n < 50) return;
  var m = a.sum / a.n; a.n = a.sum = 0;
  if (a.prev) { if (m > a.prev * .9) { a.scale = a.was; a.stop = true; this.size(); return; } a.prev = 0; }
  if (m > .023 && this.K > 1) { a.prev = m; a.was = a.scale; a.scale *= .75; this.size(); }
};
function ap(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z + M[3], M[4] * x + M[5] * y + M[6] * z + M[7], M[8] * x + M[9] * y + M[10] * z + M[11]]; }
HP.model = function (slug) {
  var m = this.cache[slug]; if (m) return m;
  var own = slug !== "*" && Object.prototype.hasOwnProperty.call(MODELS, slug); m = (own ? MODELS[slug] : MODELS["*"])(slug);
  var r = rng(slug + "!"), lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9], self = this;
  m.hero = m.hero || [.5, .3]; m.view = m.hero; if (m.anim) m.anim(m, m.still || 2, 0);
  m.parts.forEach(function (p) {
    self.xf(p); if (!p.fit) return;
    for (var i = 0; i < p.V.length; i += 3) { var q = ap(p.M, p.V[i], p.V[i + 1], p.V[i + 2]); for (var k = 0; k < 3; k++) { lo[k] = min(lo[k], q[k]); hi[k] = max(hi[k], q[k]); } }
  });
  m.c = m.c || [0, 1, 2].map(function (k) { return (lo[k] + hi[k]) / 2; });
  var ex = [0, 1, 2].map(function (k) { return hi[k] - lo[k] || 1; }); m.R = Math.hypot(ex[0], ex[1], ex[2]) / 2;
  m.parts.forEach(function (p) {
    /* order the draw-in so the shape sweeps in along x, slightly shuffled */
    function ord(i) { var q = ap(p.M, p.V[i * 3], p.V[i * 3 + 1], p.V[i * 3 + 2]); return clamp(.72 * (.62 * (q[0] - lo[0]) / ex[0] + .38 * (hi[1] - q[1]) / ex[1]) + .28 * r(), 0, 1); }
    p.O = p.E.map(function (e) { return ord(e[0]) + (e[2] < .3 ? .12 : 0); }); p.OD = p.D.map(function (d) { return ord(d[0]); });
  });
  m.sway = m.sway === undefined ? .42 : m.sway; this.cache[slug] = m; return m;
};
HP.xf = function (p) {
  var a = p.rot, X = cos(a[0]), x = sin(a[0]), Y = cos(a[1]), y = sin(a[1]), Z = cos(a[2]), z = sin(a[2]), s = p.scl, M = p.M || (p.M = new Float64Array(12));
  M[0] = Z * Y * s; M[1] = (Z * y * x - z * X) * s; M[2] = (Z * y * X + z * x) * s; M[4] = z * Y * s; M[5] = (z * y * x + Z * X) * s; M[6] = (z * y * X - Z * x) * s; M[8] = -y * s; M[9] = Y * x * s; M[10] = Y * X * s;
  M[3] = p.pos[0]; M[7] = p.pos[1]; M[11] = p.pos[2];
};
/* camera: model rotated about its centre, seen from distance D */
HP.cam = function (yaw, pitch) { var m = this.cur, a = cos(yaw), b = sin(yaw), c = cos(pitch), d = sin(pitch); return [a, 0, b, d * b, c, -d * a, -c * b, d, c * a, m.c, m.R * 3.6]; };
function cv(C, q) { var x = q[0] - C[9][0], y = q[1] - C[9][1], z = q[2] - C[9][2]; return [C[0] * x + C[2] * z, C[3] * x + C[4] * y + C[5] * z, C[10] - (C[6] * x + C[7] * y + C[8] * z)]; }
HP.fitView = function () {
  var m = this.cur; if (!m || !this.W) return; var W = this.W, H = this.H, lx = 9e9, hx = -9e9, ly = 9e9, hy = -9e9, k, self = this;
  for (k = -2; k <= 2; k++) {
    var C = this.cam(m.hero[0] + m.sway * k / 2, m.hero[1]);
    m.parts.forEach(function (p) { if (!p.fit) return; for (var i = 0; i < p.V.length; i += 3) { var q = cv(C, ap(p.M, p.V[i], p.V[i + 1], p.V[i + 2])), x = q[0] / q[2], y = q[1] / q[2]; if (x < lx) lx = x; if (x > hx) hx = x; if (y < ly) ly = y; if (y > hy) hy = y; } });
  }
  this.f = min(W * .65 / (hx - lx), H * .8 / (hy - ly)) * (m.zoom || 1);
  this.bw = this.f * (hx - lx); this.bh = this.f * (hy - ly); this.ox = W / 2 - this.f * (lx + hx) / 2; this.oy = H * .485 + this.f * (ly + hy) / 2;
};
HP.show = function (slug, o) {
  if (this.dead) return; o = o || {}; slug = String(slug); var S = this.S, had = this.cur && S.n1 > S.n0 && !o.instant && !this.still;
  if (had) { var c = S.n1 - S.n0, r = rng(slug); this.old = { d: S.seg.slice(S.n0 * STR, S.n1 * STR), n: c, t: 0, r: new Float32Array(c * 3).map(function () { return r() * 2 - 1; }) }; } else this.old = null;
  this.cur = this.model(slug); this.slug = slug; this.mt = 0; this.it = o.instant ? 99 : had ? -.22 : 0; this.intro = 0; this.ay = this.av = this.ap = 0; this.cur.view = this.cur.hero; if (this.cur.anim) this.cur.anim(this.cur, this.cur.still || 2, 0);
  for (var i = 0; i < this.cur.parts.length; i++) this.xf(this.cur.parts[i]);
  this.fitView(); this.calls = []; this.setCallouts(o.callouts || []);
  if (o.instant) this.calls.forEach(function (c) { c.t = 9; });
  this.kick();
};
HP.setCallouts = function (list) {
  if (this.dead) return; var old = this.calls; function s(v) { return v === undefined || v === null ? "" : String(v).replace(/\s+/g, " ").trim(); }
  this.calls = Array.from(list || []).slice(0, 5).map(function (q, i) {
    q = q || {}; var c = { label: s(q.label).toUpperCase(), value: s(q.value), alert: !!q.alert, t: 0, ty: 0 }, p = old[i];
    if (p) { c.t = p.t; c.ty = p.label === c.label && p.value === c.value ? p.ty : 0; } return c;
  }).filter(function (c) { return c.label || c.value; });
  this.lay(); this.kick();
};
HP.scan = function (on) { on = !!on; if (on && !this.scanOn) this.scanT = 0; this.scanOn = on; this.kick(); };
HP.setColor = function (h) { this.S.col = hexCol(h); this.kick(); };
HP.spin = function (d) { if (this.still || this.dead) return; this.av = clamp(this.av + (+d || 0) * 3.4, -15, 15); this.idle = 0; this.kick(); };
HP.pause = function () { this.paused = true; if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; };
HP.resume = function () { this.paused = false; this.last = 0; this.kick(); };
HP.destroy = function () { if (this.dead) return; this.pause(); this.dead = true; this.ro.disconnect(); this.L.forEach(function (f) { f(); }); this.R.free(); this.cache = Object.create(null); };

/* callouts live in a left and a right column, ordered like their anchors, so leaders stay clear of the text */
HP.lay = function () {
  var c = this.calls, m = this.cur, W = this.W, H = this.H, A = this.atlas, self = this; if (!W || !m) return;
  var s1 = this.s1 = clamp(Math.round(W * .0145), 12, 18), s2 = this.s2 = clamp(Math.round(W * .0175), 13, 22), mx = max(10, W * .034), top = max(12, H * .075), bot = H - max(24, H * .1), col = W * .31 - mx * .4;
  this.rowH = s1 + s2 + 11; var gap = max(5, H * .03), room = max(1, Math.floor((bot - top + gap) / (this.rowH + gap))), C = this.cam(m.hero[0], m.hero[1]);
  c.forEach(function (q, i) {
    q.an = m.anchors[i % m.anchors.length]; var p = self.anchor(q.an, C); q.x0 = p[0]; q.y0 = p[1]; q.hide = false;
    q.lt = A.fit(s1, q.label, col); q.vt = A.fit(s2, q.value, col - (q.alert ? 8 : 0)); q.w = max(A.width(s1, q.lt), A.width(s2, q.vt) + (q.alert ? 8 : 0), 24);
  });
  var ord = c.slice().sort(function (a, b) { return a.x0 - b.x0; }), n = ord.length, nl = ord.filter(function (q) { return q.x0 < W / 2; }).length;
  nl = clamp(nl, Math.floor(n / 2), Math.ceil(n / 2));
  [ord.slice(0, nl), ord.slice(nl)].forEach(function (g, side) {
    g.sort(function (a, b) { return a.y0 - b.y0; }); g.forEach(function (q, i) { if (i >= room) q.hide = true; }); g = g.slice(0, room);
    var h = self.rowH, y = top, wide = self.bw > W * .5 && self.bh < H * .62, up = Math.ceil(g.length / 2);
    /* spread a little away from the model's middle, then push apart */
    g.forEach(function (q) { q.y = clamp(H * .47 + (q.y0 - H * .47) * 1.35 - h / 2, top, bot - h); q.side = side; });
    /* a long flat model: use the free space above and below it instead */
    if (wide) g.forEach(function (q, i) { q.y = i < up ? top + i * (h + gap) : bot - h - (g.length - 1 - i) * (h + gap); });
    g.forEach(function (q) { q.y = max(q.y, y); y = q.y + h + gap; });
    y = bot; for (var i = g.length - 1; i >= 0; i--) { g[i].y = min(g[i].y, y - h); y = g[i].y - gap; }
    var ce = side ? W : 0; g.forEach(function (q) { q.x = side ? W - mx - q.w : mx; ce = side ? min(ce, q.x - 10) : max(ce, mx + q.w + 10); }); g.forEach(function (q) { q.ce = ce; });
  });
};
HP.anchor = function (an, C) { var p = an, m = this.cur; if (an.part !== undefined) p = ap(m.parts[an.part].M, an.p[0], an.p[1], an.p[2]); var q = cv(C, p); return [this.ox + this.f * q[0] / q[2], this.oy - this.f * q[1] / q[2]]; };

/* segment writer; bends long lines to the tube's curve */
HP.seg = function (x0, y0, z0, x1, y1, z1, hw, a, hot, glow, cap) {
  var S = this.S, W = S.W / 2, H = S.H / 2, L = abs(x1 - x0) + abs(y1 - y0), n = L > 110 ? min(16, Math.ceil(L / 70)) : 1;
  if ((S.n + n) * STR > S.seg.length) { var b = new Float32Array(S.seg.length * 2); b.set(S.seg); S.seg = b; }
  var d = S.seg, px = 0, py = 0;
  for (var i = 0; i <= n; i++) {
    var t = i / n, x = (x0 + (x1 - x0) * t - W) / W, y = (y0 + (y1 - y0) * t - H) / H, X = W + W * x * (1 - CURVE * min(y * y, 2)), Y = H + H * y * (1 - CURVE * min(x * x, 2));
    if (i) { var o = S.n++ * STR; d[o] = px; d[o + 1] = py; d[o + 2] = z0 + (z1 - z0) * (i - 1) / n; d[o + 3] = X; d[o + 4] = Y; d[o + 5] = z0 + (z1 - z0) * t; d[o + 6] = hw; d[o + 7] = a; d[o + 8] = hot; d[o + 9] = glow; d[o + 10] = n > 1 ? 0 : cap; }
    px = X; py = Y;
  }
};
HP.text = function (chars, n, size, x, y, a, hot) {
  var S = this.S, A = this.atlas, K = this.K, W = S.W / 2, H = S.H / 2;
  for (var i = 0; i < n; i++) {
    var ch = chars[i], g = A.get(size, ch);
    if (ch !== " " && S.nt < 600) {
      var cx = x + g.adv / 2, u = (cx - W) / W, v = (y - H) / H, dx = -W * u * CURVE * v * v, dy = -H * v * CURVE * u * u;
      var gx = Math.round((x + dx) * K) - g.ox, gy = Math.round((y + dy) * K) - g.oy, o = S.nt++ * 10, d = S.txt;
      d[o] = gx / K; d[o + 1] = gy / K; d[o + 2] = g.w / K; d[o + 3] = g.h / K; d[o + 4] = g.x / 1024; d[o + 5] = g.y / 1024; d[o + 6] = (g.x + g.w) / 1024; d[o + 7] = (g.y + g.h) / 1024; d[o + 8] = a; d[o + 9] = hot;
      if (this.R.flat) S.tl.push({ c: ch, x: x + dx, y: y + dy, s: size, a: a, h: hot });
    }
    x += g.adv;
  }
  return x;
};
HP.project = function () {
  var S = this.S, m = this.cur, i, W = S.W, C = this.C, P = this.intro, D = C[10], nr = D * .22, fr = D * 4, za = (fr + nr) / (fr - nr), zb = -2 * nr * fr / (fr - nr), u = clamp(W / 1000, .62, 1.35), R = m.R, f = this.f, bias = R * .012, jit = this.scanA > .01 ? this.sx : -1e4;
  var W2 = W / 2, H2 = S.H / 2, flat = this.R.flat, o0 = C[9][0], o1 = C[9][1], o2 = C[9][2];
  S.nv = S.ni = 0; S.hid = lerp(1, m.hid === undefined ? .2 : m.hid, smooth((P - .55) / .45));
  for (var q = 0; q < m.parts.length; q++) {
    var p = m.parts[q]; if (p.a <= 0) continue; this.xf(p);
    var M = p.M, V = p.V, Q = p.S, n = V.length / 3, base = S.nv, A, B, G, J, e, za0, zb0, dep, d0;
    if ((S.nv + n) * 3 > S.fv.length) { var nb = new Float32Array(S.fv.length * 2 + n * 3); nb.set(S.fv); S.fv = nb; }
    var fv = S.fv;
    for (i = 0; i < n; i++) {
      var a = i * 3, vx = V[a], vy = V[a + 1], vz = V[a + 2], x = M[0] * vx + M[1] * vy + M[2] * vz + M[3] - o0, y = M[4] * vx + M[5] * vy + M[6] * vz + M[7] - o1, z = M[8] * vx + M[9] * vy + M[10] * vz + M[11] - o2;
      var X = C[0] * x + C[2] * z, Y = C[3] * x + C[4] * y + C[5] * z, Z = D - (C[6] * x + C[7] * y + C[8] * z);
      if (Z < nr) { Q[a + 2] = -1; Z = nr; } else Q[a + 2] = Z;
      Q[a] = this.ox + f * X / Z; Q[a + 1] = this.oy - f * Y / Z;
      if (p.tri.length) { var wx = (Q[a] - W2) / W2, wy = (Q[a + 1] - H2) / H2, j = (base + i) * 3; fv[j] = W2 + W2 * wx * (1 - CURVE * min(wy * wy, 2)); fv[j + 1] = H2 + H2 * wy * (1 - CURVE * min(wx * wx, 2)); fv[j + 2] = za + zb / Z; }
    }
    if (p.tri.length && P > .5) {
      S.nv += n; var T = p.tri; if (S.ni + T.length > S.fi.length) { var ni = new Uint32Array(S.fi.length * 2 + T.length); ni.set(S.fi); S.fi = ni; }
      var fi = S.fi, c0 = S.ni; for (i = 0; i < T.length; i++) fi[c0 + i] = T[i] + base; S.ni += T.length;
    }
    var F = p.F, fc = p.face;
    for (i = 0; i < fc.length; i++) { A = F[i * 4] * 3; B = F[i * 4 + 1] * 3; G = F[i * 4 + 2] * 3; J = F[i * 4 + 3] * 3; fc[i] = (Q[B] - Q[A]) * (Q[J + 1] - Q[G + 1]) - (Q[B + 1] - Q[A + 1]) * (Q[J] - Q[G]) > 0 ? 1 : 0; }
    var E = p.E;
    for (i = 0; i < E.length; i++) {
      e = E[i]; var w = e[2], h1 = p.hot;
      if (e[4] >= 0 && e[6] > w && (fc[e[3]] !== fc[e[4]]) !== (e[5] === 1)) w = e[6];
      if (w <= 0) continue;
      A = e[0] * 3; B = e[1] * 3; za0 = Q[A + 2]; zb0 = Q[B + 2]; if (za0 < 0 || zb0 < 0) continue;
      var g = 1; if (P < 1) { g = (P * 1.42 - p.O[i]) / .3; if (g <= 0) continue; if (g < 1) h1 = max(h1, .75 * (1 - g * .6)); else g = 1; }
      var x0 = Q[A], y0 = Q[A + 1], x1 = Q[B], y1 = Q[B + 1]; dep = clamp(1 - ((za0 + zb0) / 2 - (D - R)) / (2 * R), 0, 1); var al = min(1, .27 + .8 * w) * (.6 + .4 * dep) * p.a;
      if (flat && e[4] >= 0 && fc[e[3]] === fc[e[4]] && !fc[e[3]]) al *= .35;
      var hx = abs((x0 + x1) / 2 - jit); if (hx < 46) { var bo = (1 - hx / 46) * this.scanA; al = min(1, al + bo * .5); h1 = max(h1, bo * .35); }
      d0 = za + zb / (za0 - bias); var d1 = za + zb / (zb0 - bias); if (g < 1) { x1 = x0 + (x1 - x0) * g; y1 = y0 + (y1 - y0) * g; d1 = d0 + (d1 - d0) * g; }
      this.seg(x0, y0, d0, x1, y1, d1, (.34 + .56 * w) * u * (.8 + .3 * dep), al, h1 + (w > .9 ? .1 : 0), .35 + .65 * min(1, w), 1);
    }
    for (i = 0; i < p.D.length; i++) {
      e = p.D[i]; A = e[0] * 3; za0 = Q[A + 2]; if (za0 < 0 || e[1] <= 0 || P * 1.3 < p.OD[i]) continue;
      dep = clamp(1 - (za0 - (D - R)) / (2 * R), 0, 1); d0 = za + zb / (za0 - bias); hx = abs(Q[A] - jit); bo = hx < 40 ? (1 - hx / 40) * this.scanA : 0;
      this.seg(Q[A], Q[A + 1], d0, Q[A], Q[A + 1], d0, e[2] < 0 ? -e[2] * f / za0 : e[2] * u * (.75 + .4 * dep), min(1, e[1] * (.45 + .55 * dep) * p.a + bo * .4), max(e[3], p.hot, bo * .4), .5 + .5 * e[1], 1);
    }
  }
};
HP.draw = function (dt) {
  var S = this.S, W = this.W, H = this.H, i, j, k, q, x, y, a, still = this.still; if (!W || this.lost) return;
  var u = clamp(W / 1000, .62, 1.35), m = this.cur;
  this.t += dt; this.mt += dt; this.it += dt; this.idle += dt; if (still) { this.old = null; this.it = 99; }
  S.n = S.n0 = S.n1 = S.nt = S.ni = 0; S.tl.length = 0;
  S.noise = still ? 1 : Math.floor(this.t * 24) % 97; S.flick = still ? 1 : 1 - .018 * (sin(this.t * 61) * sin(this.t * 23.7) + 1) - (sin(this.t * 1.37) > .997 ? .06 : 0);
  /* registration marks */
  var gx = max(5, Math.round(W / 108)), gy = max(3, Math.round(H / 108)), r = 5 * u;
  for (i = 0; i < gx; i++) for (j = 0; j < gy; j++) { x = W * (i + .5) / gx; y = H * (j + .5) / gy; this.seg(x - r, y, 0, x + r, y, 0, .5 * u, .3, 0, .4, 1); this.seg(x, y - r, 0, x, y + r, 0, .5 * u, .3, 0, .4, 1); }
  /* old model falls apart */
  if (this.old) {
    q = this.old; q.t += dt; k = q.t / .42; if (k >= 1) this.old = null; else {
      var d = q.d, e = k * k; for (i = 0; i < q.n; i++) { var o = i * STR, v = 1 - k * (1 + abs(q.r[i * 3 + 2])); if (v <= 0) continue; var ax = d[o], ay = d[o + 1], bx = d[o + 3], by = d[o + 4], cx = (ax + bx) / 2, cy = (ay + by) / 2, mx = cx + (cx - W / 2) * e * .5 + q.r[i * 3] * 70 * e * u, my = cy + q.r[i * 3 + 1] * 60 * e * u + (Math.floor(cy / 9) % 2 ? 1 : -1) * k * 5; this.seg(mx + (ax - cx) * v, my + (ay - cy) * v, 0, mx + (bx - cx) * v, my + (by - cy) * v, 0, d[o + 6], d[o + 7] * (1 - k), .3 * k, 1, 1); }
    }
  }
  S.n0 = S.n;
  /* scan position */
  this.scanT += dt; this.scanA = still ? 0 : clamp(this.scanA + (this.scanOn ? dt * 4 : -dt * 3), 0, 1);
  var st = this.scanT; this.sx = W * (.5 + .4 * sin(st * 1.75 - 1.3)); this.sy = H * (.47 + .33 * sin(st * 1.13 + .6));
  if (m) {
    if (!still) {
      if (!this.drag) { this.ay += this.av * dt; this.av *= Math.exp(-dt * 1.5); if (this.idle > .5 && abs(this.av) < 2.2) { var tg = Math.round(this.ay / TAU) * TAU, w = smooth((this.idle - .5) / 1.5); this.av += ((tg - this.ay) * 5 - this.av * 3.2) * dt * w; this.ap *= Math.exp(-dt * 1.4 * w); } }
    }
    this.intro = clamp(this.it / INTRO, 0, 1);
    var sw = still ? 0 : m.sway * sin(this.mt * .42) * smooth((this.it - INTRO) / 2 + .5);
    if (this.it < INTRO && !still) sw -= .5 * Math.pow(1 - clamp(this.it / INTRO, 0, 1), 2);
    var vy = m.hero[0] + sw + this.ay, vp = clamp(m.hero[1] + (still ? 0 : .035 * sin(this.mt * .31)) + this.ap, -1.4, 1.4); this.C = this.cam(vy, vp); m.view = [vy, vp];
    if (m.anim) m.anim(m, (still ? 0 : this.mt) + (m.still || 2), dt);
    if (this.it > 0) this.project();
    S.n1 = S.n;
    this.callouts(dt);
  } else S.n1 = S.n;
  /* crosshair and progress strip */
  if (this.scanA > .01) {
    a = this.scanA; var sx = this.sx, sy = this.sy, m1 = .045;
    this.seg(sx, H * m1, 0, sx, H * (1 - m1 * 2.4), 0, 1.25 * u, .95 * a, .22, 1, 0); this.seg(W * .035, sy, 0, W * .965, sy, 0, 1.25 * u, .95 * a, .22, 1, 0);
    this.ring(sx, sy, 9 * u, 1, .9 * a, 1);
  }
  if (this.scanA > .01 || (still && this.scanOn)) {
    var ns = 28, sw2 = W * .36 / ns, bx0 = W * .06, byy = H - max(13, H * .055), pr = still ? ns : Math.floor((st % 3.4) / 3 * (ns + 1)), hh = max(3.2, 5.5 * u), al = still ? 1 : this.scanA;
    for (i = 0; i < ns; i++) { x = bx0 + i * sw2 + sw2 * .36; if (i < pr) this.seg(x, byy - hh, 0, x, byy + hh, 0, sw2 * .36, .95 * al, .05, .8, 0); else this.seg(x, byy - .6, 0, x, byy + .6, 0, sw2 * .3, .35 * al, 0, .3, 0); }
  }
  this.R.draw(S);
};
HP.ring = function (x, y, r, w, a, g) { var n = 14, k = Math.ceil(n * clamp(g, 0, 1)); for (var i = 0; i < k; i++) { var p = TAU * i / n - 1.6, q = TAU * (i + 1) / n - 1.6; this.seg(x + r * cos(p), y + r * sin(p), 0, x + r * cos(q), y + r * sin(q), 0, w * .55, a, .1, 1, 1); } };
HP.callouts = function (dt) {
  var c = this.calls, i, q, W = this.W, u = clamp(W / 1000, .72, 1.3), s1 = this.s1, s2 = this.s2, h = this.rowH;
  /* black out what lies under the words before any leader is drawn */
  for (i = 0; i < c.length; i++) { q = c[i]; if (!q.hide && q.t > 0) this.seg(q.x - 4, q.y + h / 2, 0, q.x + q.w + 4, q.y + h / 2, 0, h / 2 + 1, .88 * clamp(q.t * 4 - 1, 0, 1), -1, 1, 0); }
  for (i = 0; i < c.length; i++) {
    q = c[i]; if (q.hide) continue;
    if (this.still) { q.t = 9; q.ty = 9; } else if (this.it > INTRO * .92 + i * .13) q.t += dt; if (q.t <= 0) continue; if (q.t > .3) q.ty += dt; if (q.t >= 9 && this.it >= 90 && q.ty <= dt) q.ty = 9;
    var A = this.anchor(q.an, this.C), ly = q.y + s1 + 4, ex = q.side ? q.x : q.x + q.w, fx = q.side ? q.x + q.w : q.x, g = clamp(q.t / .42, 0, 1), r = 5.5 * u;
    var dx = ex - A[0], dy = ly - A[1], sg = dx < 0 ? -1 : 1, bend = abs(dx) > abs(dy) + 14 ? ex - sg * (abs(dx) - abs(dy)) : ex - sg * min(14, abs(dx) * .3), bx = bend - A[0], bl = Math.hypot(bx, dy) || 1;
    bend = q.side ? min(bend, q.ce) : max(bend, q.ce); bx = bend - A[0]; bl = Math.hypot(bx, dy) || 1;
    /* an anchor that wandered under some words gets no ring, the leader just stops at the column */
    var cov = c.some(function (o) { return !o.hide && A[0] > o.x - r - 6 && A[0] < o.x + o.w + r + 6 && A[1] > o.y - r - 2 && A[1] < o.y + h + r + 2; });
    var pts = [[A[0] + bx / bl * r, A[1] + dy / bl * r], [bend, ly], [ex, ly], [fx, ly]]; if (cov) pts[0] = pts[1] = [q.ce, ly];
    else if (q.side ? A[0] > q.ce : A[0] < q.ce) {
      /* anchor stands inside the text column: go straight up or down to the box, or round through the gutter if other words are in the way */
      var dn = q.y > A[1], ey = dn ? q.y - 2 : q.y + h + 3, ax = A[0], free = ax > q.x && ax < q.x + q.w && !c.some(function (o) { return o !== q && !o.hide && ax > o.x - 6 && ax < o.x + o.w + 6 && o.y < max(ey, A[1]) && o.y + h > min(ey, A[1]); });
      if (free) pts = [[ax, A[1] + (dn ? r : -r)], [ax, ey], null, null]; else pts = [[ax - (q.side ? r : -r), A[1]], [q.ce, A[1]], [q.ce, ly], [fx, ly]];
      if (free) { pts[2] = [ex, ly]; pts[3] = [fx, ly]; pts.jump = 1; }
    }
    if (!cov) this.ring(A[0], A[1], r, 1.1 * u, 1, q.t / .16);
    if (q.alert && !cov) { var pu = this.still ? 0 : .5 + .5 * sin(this.t * 5); this.ring(A[0], A[1], r * (1.7 + pu * .5), .9 * u, .75 * g * (1 - pu * .5), 1); }
    var tot = 0, k, sl = []; for (k = 0; k < 3; k++) { sl.push(Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1])); tot += sl[k]; }
    var go = tot * smooth((q.t - .08) / .4);
    for (k = 0; k < 3 && go > 0; k++) { var fz = min(1, go / (sl[k] || 1)); if (!(pts.jump && k === 1)) this.seg(pts[k][0], pts[k][1], 0, lerp(pts[k][0], pts[k + 1][0], fz), lerp(pts[k][1], pts[k + 1][1], fz), 0, .75 * u, .95, .08, .9, 1); go -= sl[k]; }
    var n = this.still ? 999 : Math.floor(max(0, q.ty) * 42), L1 = q.lt.length, n1 = min(n, L1), n2 = clamp(n - L1, 0, q.vt.length), y1 = q.y + s1 * .82 + 1, y2 = ly + s2 * .82 + 4;
    this.text(q.lt, n1, s1, q.x, y1, .8, 0);
    if (q.alert && q.vt.length) { var bw = q.w * clamp((n - L1) / 4, 0, 1); if (bw > 0) this.seg(q.x, ly + 3 + s2 * .54, 0, q.x + bw, ly + 3 + s2 * .54, 0, s2 * .54 + 1.5, 1, .06, .28, 0); }
    var xe = this.text(q.vt, n2, s2, q.x + (q.alert ? 4 : 0), y2, 1, q.alert ? -1 : .28);
    if (!this.still && n > 0 && n < L1 + q.vt.length + 14 && !(q.alert && n1 >= L1)) { var cx = n1 < L1 ? q.x + this.atlas.width(s1, q.lt.slice(0, n1)) : xe, cy = n1 < L1 ? y1 - s1 * .35 : y2 - s2 * .35; if (cx + 5 < q.x + q.w + 8) this.seg(cx + 2, cy, 0, cx + 5, cy, 0, s1 * .4, .95, .2, 1, 0); }
  }
};

/* ---------------------------------------------------------------- models */
/* each returns { parts, anchors (best first), hero [yaw, pitch], sway, anim(model, t) } */

/* a stiletto that lifts, turns up its red sole, then stamps down. Toe at +x */
MODELS["Red Bottoms"] = function () {
  /* x, sole height, half width, wall height, how open the top is */
  var K = spline([[1.78, .035, .015, .03, 0], [1.72, .03, .05, .075, 0], [1.55, .02, .125, .14, 0], [1.3, .01, .225, .215, 0], [1.02, 0, .305, .29, 0], [.78, .005, .34, .33, .12], [.56, .05, .33, .27, .8], [.3, .19, .285, .2, .97], [.02, .43, .225, .18, 1], [-.28, .73, .185, .21, 1], [-.58, .99, .18, .3, 1], [-.84, 1.13, .2, .42, .99], [-1.04, 1.18, .185, .53, .97], [-1.2, 1.19, .1, .6, .96], [-1.25, 1.19, .03, .61, .96]], 46), s = mesh(), i, j;
  var R = K.map(function (k) { var x = k[0], y = k[1], w = max(.008, k[2]), h = max(.02, k[3]), o = clamp(k[4], 0, 1), half = [[w * .96 * o, y + h], [w * lerp(.6, .99, o), y + h * lerp(.9, .74, o)], [w * lerp(.92, 1.03, o), y + h * .45], [w * 1.0, y + .05], [w * .93, y]], r = half.map(function (p) { return [x, p[1], -p[0]]; }); r.push([x, y - .012, 0]); for (var j = 4; j >= 0; j--) r.push([x, half[j][1], half[j][0]]); return r; });
  s.add(loft(R, { open: true, s: sty({ sm: .1, mid: .2, cr: .4, bd: 1, sil: 1 }) }));
  [3, 7].forEach(function (j) { s.line(R.map(function (r) { return r[j]; }), .7); });
  [4, 6].forEach(function (j) { s.line(R.map(function (r) { return r[j]; }), 1); });
  /* insole stitching, back seam, toe cap */
  [.62, -.62].forEach(function (k) { s.dots(R.slice(20).map(function (r) { return [r[4][0], r[4][1] + .04, r[4][2] * k]; }), .07, .5, 1); });
  for (i = 24; i < 45; i += 3) s.line([[R[i][4][0], R[i][4][1] + .035, R[i][4][2] * .9], [R[i][6][0], R[i][6][1] + .035, R[i][6][2] * .9]], .22);
  s.line([1, 2, 3].map(function (j) { return R[13][j]; }), .45);
  /* heel: swept back at the top, needle thin, steel tip */
  s.add(loft([[1.17, -1.0, .23, .165], [1.06, -1.05, .165, .13], [.88, -1.1, .1, .09], [.6, -1.125, .06, .058], [.2, -1.135, .042, .042], [-.2, -1.14, .032, .032]].map(function (k) { var r = []; for (var j = 0; j < 10; j++) { var a = TAU * j / 10; r.push([k[1] + k[2] * cos(a), k[0], k[3] * sin(a)]); } return r; })));
  s.add(lathe([[0, -.27], [.046, -.27], [.05, -.24], [.05, -.21], [.036, -.19], [.03, -.19]], 12).mv(-1.14, 0, 0));
  /* thin strap round the ankle with spikes and a buckle */
  var A = []; for (i = 0; i <= 36; i++) { var a = TAU * i / 36; A.push([-.93 + .33 * cos(a), 1.79 + .1 * cos(a) - .03, .225 * sin(a)]); }
  s.add(sweep(A, function () { return [.012, .045]; }, 6, { cap: 0, s: sty({ sm: 0, mid: .1, cr: .8, bd: .8, sil: 1 }) }));
  for (i = 0; i < 12; i++) { a = TAU * (i + .5) / 12; if (abs(sin(a)) > .97) continue; s.add(lathe([[.028, 0], [0, .11]], 6).rz(-PI / 2).ry(-a).mv(-.93 + .345 * cos(a), 1.76 + .1 * cos(a), .235 * sin(a))); }
  s.line([[-1.0, 1.68, .245], [-.86, 1.68, .245], [-.86, 1.82, .245], [-1.0, 1.82, .245]], 1, true).line([[-.93, 1.68, .25], [-.93, 1.82, .25]], .8);
  [-1, 1].forEach(function (k) { s.line([[-1.13, 1.66, .1 * k], [-1.17, 1.72, .14 * k]], .9).line([[-1.18, 1.66, .05 * k], [-1.2, 1.72, .08 * k]], .9); });
  /* the red bottom: rows of dots that light up in a sweep */
  var b = mesh(), bx = []; K.forEach(function (k, i) { if (k[2] < .04 || k[0] < -1.18) return; var n = max(1, Math.round(k[2] / .034)); for (j = -n; j <= n; j++) { if (k[0] < -.86 && abs(j / n) < .8) continue; b.dot([k[0], k[1] - .026 + .012 * abs(j / n), j / n * k[2] * .84], .8, 1.5); bx.push(k[0]); } });
  /* floor: rings that burst out under the stamp, and chips flying off */
  var f = mesh(), ring = [], N = 48; for (j = 0; j < 3; j++) for (i = 0; i < N; i++) { f.dot([0, 0, 0], 0, 1.5); ring.push([j, TAU * i / N]); }
  for (i = 0; i < 26; i++) f.dot([0, 0, 0], 0, 2);
  var g = mesh(); for (i = 0; i < 4; i++) g.dots(arc(.75 + i * .42, 72).slice(0, 72).map(function (q) { return [q[0] * 1.25 + .15, -.29, q[1] * .8]; }), .13, .42 - i * .08, 1.1, 0, true);
  var hub = [.95, 0, 0], T = 5.2, sole = [.2, .5, 0];
  function key(u) {
    /* heel lift (z), roll to show the sole (x), height, turn (y) */
    var tap = smooth(u / .45) * (1 - smooth((u - .5) / .1)), up = smooth((u - .95) / .75) * (1 - Math.pow(clamp((u - 3.35) / .3, 0, 1), 2.4)), z = -.42 * tap;
    return { z: z, up: up, tap: tap };
  }
  return {
    parts: [new Part(s), new Part(b), new Part(f, { fit: false }), new Part(g)], hero: [.5, .24], sway: .34, still: .01,
    anchors: [{ part: 0, p: [1.7, .08, .03] }, { part: 0, p: [-.6, 1.79, 0] }, { part: 0, p: [-1.14, .3, .03] }, { part: 0, p: [.78, .3, .1] }, { part: 0, p: [-.1, .56, .2] }],
    anim: function (m, t) {
      var P = m.parts, u = t % T, k = key(u), hit = u < .6 ? -1 : u < 3.65 ? u - .6 : u - 3.65, big = u >= 3.65 ? 1 : .45, q = k.up;
      /* tap turns on the toe; the big move lifts, rolls the sole to the front and drops */
      var rz = k.z + .3 * q, rx = -1.32 * q, ry = -.35 * q + .06 * sin(t * .9) * q, p = q > 0 ? sole : hub, sq = hit >= 0 && hit < .5 ? .05 * big * Math.exp(-hit * 9) * sin(hit * 38) : 0;
      var pt = P[0]; pt.rot = [rx, ry, rz + sq]; pt.pos = [0, 0, 0]; this.x(pt); var w = ap(pt.M, p[0], p[1], p[2]);
      pt.pos = [p[0] - w[0], p[1] - w[1] + .42 * q, p[2] - w[2]]; P[1].rot = pt.rot; P[1].pos = pt.pos;
      /* light runs from toe to heel while the sole shows */
      var D = P[1].D, sw = lerp(1.9, -1.5, clamp((u - 1.35) / 1.0, 0, 1)), i; for (i = 0; i < D.length; i++) { var d = abs(bx[i] - sw), lit = bx[i] > sw ? 1 : .25, h = q > .02 ? Math.exp(-d * d * 26) : 0; D[i][1] = .35 + .6 * lit * q + h * .4; D[i][2] = 1.3 + 1.0 * q * lit + 1.3 * h; D[i][3] = .12 + .75 * h; }
      var V = P[2].V, E = P[2].D, cx = u < 3 ? -1.14 : .1; for (i = 0; i < ring.length; i++) { var r = ring[i], v = hit < 0 ? 1 : clamp((hit - r[0] * .1) / (.55 + .35 * big), 0, 1), rr = (.12 + 2.1 * big * (1 - Math.pow(1 - v, 2.6))), a = r[1]; V[i * 3] = cx + rr * cos(a) * 1.1; V[i * 3 + 1] = -.28 + .1 * big * sin(v * PI) * (1 + sin(a * 7 + r[0])); V[i * 3 + 2] = rr * sin(a) * .8; E[i][1] = v <= 0 || v >= 1 ? 0 : (1 - v) * (1 - r[0] * .2); E[i][2] = 2.2 - v; E[i][3] = .5 * (1 - v); }
      for (j = 0; j < 26; j++) { i = ring.length + j; v = hit < 0 ? 9 : hit; a = j * 2.4; var sp = (.7 + (j * 7 % 10) * .16) * big * 1.5; V[i * 3] = cx + cos(a) * sp * v * 1.1; V[i * 3 + 1] = -.27 + (1.5 + (j * 3 % 7) * .35) * big * v - 4.2 * v * v; V[i * 3 + 2] = sin(a) * sp * v; E[i][1] = V[i * 3 + 1] < -.29 ? 0 : 1 - v * .8; E[i][3] = .4; }
    },
    x: HP.xf
  };
};

MODELS["*"] = MODELS["Red Bottoms"];
Holo.models = Object.keys(MODELS).filter(function (k) { return k !== "*"; });
window.Holo = Holo;
Holo.heel = function () { return MODELS["Red Bottoms"](); };

/* ------------------------------------------------------------------ the same heel, built out of blocks
   Points are scattered over the real mesh once, then every picture drops them into a grid of cells: bone for the leather, red for the sole */
function BHeel(canvas, o) {
  o = o || {}; this.c = canvas; this.x = canvas.getContext("2d"); this.cell = o.cell || 5; this.t = 0; this.last = 0; this.raf = 0; this.paused = true; this.ay = 0; this.av = 0; this.fps = o.fps || 24; this.k0 = 0;
  this.still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; this.sp = []; this.pts = BHeel.pts || (BHeel.pts = BHeel.make());
  var self = this, d = null; canvas.style.touchAction = "none";
  function on(e, f) { canvas.addEventListener(e, f); }
  on("pointerdown", function (e) { d = e.clientX; try { canvas.setPointerCapture(e.pointerId); } catch (_) { } });
  on("pointermove", function (e) { if (d === null) return; self.av = (e.clientX - d) * .35; self.ay += (e.clientX - d) * .011; d = e.clientX; });
  ["pointerup", "pointercancel"].forEach(function (k) { on(k, function () { d = null; }); });
  this.resume();
}
BHeel.make = function () {
  var m = MODELS["Red Bottoms"](), p = m.parts[0], V = p.V, T = p.tri, A = [], sum = 0, i, r = rng("blocks"), P = [];
  function v(k) { return [V[k * 3], V[k * 3 + 1], V[k * 3 + 2]]; }
  for (i = 0; i < T.length; i += 3) {
    var a = v(T[i]), b = v(T[i + 1]), c = v(T[i + 2]), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(n[0], n[1], n[2]);
    if (l < 1e-9) continue; sum += l; A.push([sum, a, u, w, [n[0] / l, n[1] / l, n[2] / l]]);
  }
  var N = 110000, k = 0, SV = m.parts[1].V, low = function (x) { var b = 9, y = 0, i; for (i = 0; i < SV.length; i += 3) if (abs(SV[i] - x) < b) { b = abs(SV[i] - x); y = SV[i + 1]; } return b < .08 ? y : -9; }; r();
  for (i = 0; i < N; i++) {
    var q = sum * (i + r()) / N; while (k < A.length - 1 && A[k][0] < q) k++;
    var e = A[k], s = r(), t = r(); if (s + t > 1) { s = 1 - s; t = 1 - t; }
    var x = e[1][0] + e[2][0] * s + e[3][0] * t, y = e[1][1] + e[2][1] * s + e[3][1] * t, z = e[1][2] + e[2][2] * s + e[3][2] * t, n = e[4], strap = y > 1.6 && x < -.5 && y > 1.5;
    /* the stiletto itself reads from every side: a little thicker than the needle it is drawn from */
    if (y < 1.0 && x < -.9) { var hw = lerp(1.55, 1.15, clamp(y, 0, 1)), hx = lerp(-1.14, -1.09, clamp(y, 0, 1)); x = hx + (x - hx) * hw; z *= hw; }
    /* the spikes on the ankle strap: longer than the drawn ones, so they stay spikes when the picture turns to blocks */
    var spk = 0; if (strap) { var ex = (x + .93) / .33, ez = z / .225, er = Math.hypot(ex, ez); if (er > 1.075) { var up = 1.075 + (er - 1.075) * 1.35; y += (er - 1.075) * .95; x = -.93 + ex / er * up * .33; z = ez / er * up * .225; spk = 1; } }
    /* whatever lies on the bottom of the shoe is the red sole */
    if (!strap && abs(n[1]) > .45 && abs(y - low(x) - .01) < .035) P.push(x, y - .01, z, 0, -1, 0, 1);
    else P.push(x, y, z, n[0], n[1], n[2], spk ? 4 : strap ? 2 : 0);
  }
  /* the sole: its own even sheet of points, just under the foot */
  var S = m.parts[1], D = S.D;
  for (i = 0; i < D.length; i++) { var g = v2(S.V, D[i][0]); for (var j = 0; j < 7; j++) P.push(g[0] + (r() - .5) * .07, g[1] - .012, g[2] + (r() - .5) * .05, 0, -1, 0, 1); }
  function v2(Q, h) { return [Q[h * 3], Q[h * 3 + 1], Q[h * 3 + 2]]; }
  return new Float32Array(P);
};
BHeel.prototype = {
  pause: function () { this.paused = true; cancelAnimationFrame(this.raf); this.raf = 0; },
  resume: function () { if (!this.paused) return; this.paused = false; this.last = 0; this.kick(); },
  destroy: function () { this.pause(); }, show: function () { },
  kick: function () { var s = this; if (!this.raf && !this.paused) this.raf = requestAnimationFrame(function (n) { s.raf = 0; if (s.last && n - s.last < 1000 / s.fps - 3) return s.kick(); var dt = s.last ? min(.1, (n - s.last) / 1000) : .016; s.last = n; s.draw(dt); if (!s.still) s.kick(); }); },
  draw: function (dt) {
    var c = this.c, W = c.clientWidth, H = c.clientHeight, C = this.cell; if (!W || !H) return;
    var w = Math.floor(W / C), h = Math.floor(H / C), x = this.x, n = w * h, i, P = this.pts;
    if (c.width !== w * C || c.height !== h * C) { c.width = w * C; c.height = h * C; }
    if (!this.Z || this.Z.length !== n) { this.Z = new Float32Array(n); this.K = new Float32Array(n); this.M = new Uint8Array(n); }
    this.t += dt; this.av *= Math.exp(-dt * 2); this.ay += this.av * dt * .4;
    var t = this.t, Z = this.Z, K = this.K, M = this.M, ph = t * .5 + 2.3, yaw = this.still ? .5 : ph + this.ay, roll = 0, pit = .27, a = cos(yaw), b = sin(yaw), cr = cos(roll), sr = sin(roll), cp = cos(pit), sp = sin(pit), born = clamp(t / 1.3, 0, 1);
    Z.fill(-9); K.fill(0); M.fill(0);
    var f = min(w / 3.55, h / 3.02), ox = w * .5, oy = h * .565, lx = -.42, ly = .62, lz = .66;
    for (i = 0; i < P.length; i += 7) {
      var X = P[i] - .28, Y = P[i + 1] - .76, zz = P[i + 2], y1 = Y * cr - zz * sr, z1 = Y * sr + zz * cr, x2 = X * a + z1 * b, z2 = -X * b + z1 * a, y3 = y1 * cp - z2 * sp, z3 = y1 * sp + z2 * cp, pr = 7 / (7 - z3), gx = Math.floor(ox + x2 * f * pr), gy = Math.floor(oy - y3 * f * pr);
      if (gx < 0 || gy < 0 || gx >= w || gy >= h) continue; var q = gy * w + gx; if (z3 < Z[q]) continue;
      var nx = P[i + 3], ny = P[i + 4], nz = P[i + 5], n1 = ny * cr - nz * sr, m1 = ny * sr + nz * cr, n2 = nx * a + m1 * b, m2 = -nx * b + m1 * a, n3 = n1 * cp - m2 * sp, m3 = n1 * sp + m2 * cp, tp = P[i + 6];
      if (tp === 1) { if (m3 < .02) continue; } else if (m3 < 0) { n2 = -n2; n3 = -n3; m3 = -m3; if (tp === 0) tp = 3; }
      Z[q] = z3; K[q] = max(0, n2 * lx + n3 * ly + m3 * lz) + .55 * Math.pow(max(0, m3 * .8 + n3 * .55), 14); M[q] = tp + 1;
    }
    x.clearRect(0, 0, c.width, c.height);
    var tick = Math.floor(t * 12), bad = hashf(tick, 3) > .9 ? Math.floor(hashf(tick, 8) * h) : -99, bh = 3 + hashf(tick, 5) * 7, bx = Math.round((hashf(tick, 6) - .5) * 12), scan = (t * .33 % 1.4) * h * 1.2, s = C - 1, r;
    for (var j = 0; j < h; j++) {
      var off = j > bad && j < bad + bh ? bx * C : 0, hot = abs(j - scan) < 1.6;
      for (i = 0; i < w; i++) {
        q = j * w + i; var kd = M[q]; r = hashf(i * 1.7 + 3, j * 2.3 + Math.floor(t * 5 + hashf(i, j) * 9)); if (!kd) continue;
        if (born < 1 && hashf(i, j) > born * 1.1 - (i / w) * .1) continue;
        var l = K[q], e = 0; if (i && !M[q - 1] || !M[q + 1] || j && !M[q - w] || !M[q + w]) e = 1;
        if (kd === 2) x.fillStyle = hot || l > .62 && r < .5 ? "#ff5a50" : r < .12 ? "#8e0710" : r < .55 ? "#f0141c" : "#d00a10";
        else if (kd === 4) { if (r > .5 && !e) continue; x.fillStyle = r < .16 ? "#a50a12" : "#4a0509"; }
        else if (kd === 5) x.fillStyle = l > .45 || r > .7 ? "#fff6f0" : "#c9aaa4";
        else if (kd === 3) x.fillStyle = l > .62 ? "#ff3a3f" : e ? "#8e0710" : "#d00a10";
        else if (hot) x.fillStyle = "#ffffff";
        else if (l < .3) { if (r > .75 && !e) continue; x.fillStyle = e ? "#d00a10" : r < .3 ? "#a50a12" : "#6a060c"; }
        else if (r < .5 - l * .55) x.fillStyle = "#a50a12";
        else x.fillStyle = l > .95 ? "#fff6f0" : l > .62 ? "#eed8d0" : "#bfa29c";
        x.fillRect(i * C + off, j * C, s, s);
        if (kd !== 2 && l > .5 && r > .9 && s > 2) { x.fillStyle = "#8d6f6d"; x.fillRect(i * C + off + s - 1, j * C, 1, s); }
      }
    }
    /* what falls off it, and the cold sparks */
    for (i = 0; i < 34; i++) { var g = this.sp[i]; if (!g || (g[2] -= dt) < 0) { r = Math.random; g = this.sp[i] = [r() * w, r() * h, r() * 1.6, r() < .55 ? ["#1d5cff", "#28c4ff", "#b9e9ff"][Math.floor(r() * 3)] : "#d00a10", (r() - .5) * 3]; } g[0] += g[4] * dt; x.fillStyle = g[3]; if (Math.random() < .8) x.fillRect(Math.floor(g[0]) * C, Math.floor(g[1]) * C, max(1, s - 2), max(1, s - 2)); }
    /* its shadow on the floor: broken red rows */
    x.fillStyle = "#6a060c"; for (i = 0; i < w; i++) for (j = 0; j < 3; j++) { var dx = (i - ox) / (w * .4); if (abs(dx) < 1 - j * .22 && hashf(i, j + 40) > .45 + abs(dx) * .4 && !M[(h - 4 + j) * w + i]) x.fillRect(i * C, (h - 4 + j) * C, s, max(1, s - 2)); }
  }
};
function hashf(a, b) { var s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }
window.BHeel = BHeel;
})();
