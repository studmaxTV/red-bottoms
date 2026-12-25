// encore.js: what Feedback looks and sounds like. The hits come from the same code as Crown of thorns, so it works in every mode
"use strict";
{
  const base = sigTick;
  sigTick = function (dt) {
    const s = P.sigA,
      mine = s && ME.k === "encore" && s.k === "spine",
      was = mine && s.ph,
      n = PR.length;
    base(dt);
    if (!mine || was || !s.ph) return;
    // no spikes: the shots are sound, so only the rings are seen
    for (let i = n; i < PR.length; i++) if (PR[i].m) PR[i].m.visible = false;
    const o = chest();
    for (let i = 0; i < 4; i++) later(i * 0.07, () => ring(o, 5 + i * 4.5, i % 2 ? [0.95, 0.9, 0.8] : [1, 0.08, 0.16], 0.45, i % 2));
    AU.play("bell", 0.9, 2.1);
    AU.play("bell", 0.6, 0.5);
    FXV.gl = 1;
  };
}
