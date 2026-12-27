// hang.js: hanging under a rail. Two short blades hook on like claws, a long one is laid over the rail like a bar and held at both ends,
// bare hands hold the rail itself. And head down: her heels lock over the rail, both hands are free, she shoots upside down
"use strict";
const HANGM = { hands: 0, pair: 1, bar: 2, feet: 3 };
// how she hangs with what she has. bl: how long the blade is
const hangHow = (r, two, bl, feet) => (feet ? 3 : !r.sw || r.fist || r.ab || r.brkn ? 0 : two || bl < 0.6 ? 1 : 2);
const _hgX = V3(1, 0, 0), _hgD = V3();
// aim: she has a gun up. ph: the swing in degrees, b: leaning
function hangPose(r, m, t, ph, b, aim, sc) {
  const H_ = HG / sc;
  r.hgm = m;
  if (m === 3) {
    // head down. Her legs go straight up, ankles crossed over the rail, a heel on either side of it
    const s = ph * 0.35 + 5 * Math.sin(t * 2.1);
    r.rot(B.head, 1, 0, 0, aim ? 14 : -10);
    r.rot(B.chest, 1, 0, 0, aim ? -8 : -16);
    r.rot(B.spine, 1, 0, 0, aim ? -6 : -10);
    r.rot(B.root, 0, 0, 1, 180);
    r.rot(B.root, 1, 0, 0, -s);
    r.rot(B.root, 0, 0, 1, b * 0.6 + 2 * Math.sin(t * 1.7));
    r.limb(B.ulL, B.llL, [-0.1, 1, 0.34], [0.2, 1, -0.3]);
    r.limb(B.ulR, B.llR, [0.12, 1, 0.12], [-0.2, 1, -0.12]);
    for (const [f, x, z] of [[B.ftL, 0.75, 0.2], [B.ftR, -0.75, -0.2]]) r.aim(f, x, 0.2, z);
    // arms: hanging down past her head, or the pose of the gun
    if (!aim) {
      r.limb(B.uaL, B.laL, [-0.5, -1, 0.2 + 0.12 * Math.sin(t * 2.1)], [-0.12, -1, 0.35]);
      r.limb(B.uaR, B.laR, [0.5, -1, 0.05 + 0.12 * Math.sin(t * 2.4)], [0.16, -1, 0.3]);
    }
    r.pin = { b: B.llR, k: 0.98, v: [0, H_ - 0.03, 0], r: 60 };
    r.fa = r.ff = 0;
    return;
  }
  POSE.hang(r, t, ph, b);
  r.hook = m ? 1 : 2;
  if (m === 2) {
    // the bar: hands apart, elbows a little bent, the weapon lies across the rail over her head
    r.limb(B.uaR, B.laR, [-0.62, 1, 0.12], [-0.02, 1, 0.1]);
    if (!aim) r.limb(B.uaL, B.laL, [0.62, 1, 0.12], [0.02, 1, 0.1]);
    r.pin = { b: B.haR, v: [-0.33, H_, 0], r: 60 };
  } else if (m === 1) {
    r.limb(B.uaR, B.laR, [-0.3, 1, 0.06], [0.0, 1, 0.08]);
    if (!aim) r.limb(B.uaL, B.laL, [0.3, 1, 0.06], [0.0, 1, 0.08]);
    r.pin = { b: B.haR, v: [-0.2, H_, 0], r: 60 };
  } else {
    if (!aim) r.limb(B.uaL, B.laL, [0.2, 1, 0.06], [0.02, 1, 0.04]);
    r.pin = { b: B.haR, v: [-0.08, H_, 0], r: 60 };
  }
  if (!aim) r.hgun = 1;
}
// where the blades are while she hangs. right: the main one
function hangBlade(r, s, h, right) {
  const m = r.hgm;
  r.hand(h, s.position, 0.92);
  if (m === 2) {
    // straight across, whatever she does under it. It goes over the rail, her hands are just below
    s.position.y += 0.05;
    s.quaternion.setFromUnitVectors(Y_, _hgD.set(1, 0.03, 0).normalize());
    const g = typeof GRIP !== "undefined" && GRIP[r.swk];
    if (g) s.position.x -= 0.12;
  } else s.quaternion.setFromUnitVectors(Y_, _hgD.set(right ? 0.16 : -0.16, 1, 0.02).normalize());
}
