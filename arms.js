// arms.js: the look of every gun and blade. arms.json has the shapes, arms.webp is one pixel sheet of steel, bone, lacquer, screens and lights.
// Same grips, same muzzles and the same names as before, so everything that holds, throws, skins or draws a weapon just gets the new one
"use strict";
{
  const fj = getJ("arms.json"),
    ft = loadTex("arms.webp"),
    p0 = loadAll;
  fj.catch(() => 0);
  ft.catch(() => 0);
  loadAll = async function (f) {
    const [r, j, t] = await Promise.all([p0(f), fj, ft]);
    t.wrapS = T3.RepeatWrapping;
    t.needsUpdate = true;
    for (const k in j) {
      const d = j[k],
        g = geo(d),
        a = g.attributes.uv.array,
        u = new Float32Array(a.length);
      for (let i = 0; i < a.length; i += 2) (u[i] = (a[i] / 65535) * d.us), (u[i + 1] = a[i + 1] / 65535);
      g.setAttribute("uv", new T3.BufferAttribute(u, 2));
      g.tx = t;
      A.p2[k] = g;
    }
    return r;
  };
}
