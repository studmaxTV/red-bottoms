// corners.js: four corners round whatever you are about to choose, on every menu. Red stays for what is already chosen
"use strict";
{
  document.head.insertAdjacentHTML("beforeend", `<style>
#cnr{position:fixed;left:0;top:0;z-index:60;pointer-events:none;display:none}#cnr i{position:absolute;width:var(--l);height:var(--l);border:0 solid #f6e2dc;filter:drop-shadow(0 0 1px #000) drop-shadow(0 0 1px #000)}
#cnr i:nth-child(1){left:0;top:0;border-width:3px 0 0 3px}#cnr i:nth-child(2){right:0;top:0;border-width:3px 3px 0 0}#cnr i:nth-child(3){left:0;bottom:0;border-width:0 0 3px 3px}#cnr i:nth-child(4){right:0;bottom:0;border-width:0 3px 3px 0}
.sig .scr .ls button:is(:hover,:focus):not(.on){background:none!important;color:#fff!important}
.sig .scr button:is(:hover,:focus):not(.bk),.sig .scr button:is(:hover,:focus-visible):not(.bk){outline:0!important}
.sig .scr button:is(:hover,:focus):not(.on,.sel,.bk,.big,.sm,[aria-pressed=true]){box-shadow:none!important}
.sig .scr :is(.chips,#crw,#msb) button:is(:hover,:focus):not(.on){background:#2a0406!important;color:#fff!important}
.sig .scr :is(.bk,#no):is(:hover,:focus){background:#2a0406!important;color:#fff!important;box-shadow:inset 0 0 0 2px var(--rd)!important}
.sig :is(#gg,#gl,#gsk,#pkl) button:is(:hover,:focus,:focus-visible):not(.on,.sel),.sig #gl .sel:is(:focus,:focus-visible){box-shadow:none!important}
.sig .scr .sg-cards .on:focus,.sig #gg button.on:focus{box-shadow:none!important}
.sig .scr :is(input:not([type=range]),select):focus{outline:0!important}
</style>`);
  const e = document.createElement("div");
  e.id = "cnr";
  e.setAttribute("aria-hidden", "true");
  e.innerHTML = "<i></i><i></i><i></i><i></i>";
  document.body.append(e);
  const Q = "button,input,select,[tabindex]", at = [0, 0, 0, 0], still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let hov = null, was = null, mouse = 0, t0 = 0, shown = 0;
  addEventListener("pointermove", (v) => { if (v.pointerType !== "mouse" || !(v.movementX || v.movementY)) return; mouse = 1; hov = v.target.closest ? v.target.closest(Q) : null; }, { passive: true });
  addEventListener("keydown", () => { mouse = 0; }, true);
  const ok = (b, s) => b && b.isConnected && !b.disabled && s.contains(b) && b.offsetParent !== null;
  // cut off by a list that scrolls? Then it does not get corners
  const seen = (b, r) => {
    for (let p = b.parentElement; p && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p);
      if (!/(auto|scroll|hidden)/.test(o.overflowY + o.overflowX)) continue;
      const q = p.getBoundingClientRect(), y = (r.top + r.bottom) / 2, x = (r.left + r.right) / 2;
      if (y < q.top || y > q.bottom || x < q.left || x > q.right) return false;
    }
    return true;
  };
  const off = () => { if (shown) (e.style.display = "none"), (shown = 0); was = null; };
  const tick = (t) => {
    requestAnimationFrame(tick);
    const s = UI.cur && !/^(hud|touch)$/.test(UI.cur) && $(UI.cur);
    if (!s) return off();
    const a = document.activeElement, b = mouse && ok(hov, s) ? hov : ok(a, s) && a.matches(Q) ? a : null;
    if (!b || (TOUCH && !b.matches("input,select"))) return off();
    const r = b.getBoundingClientRect();
    if (r.width < 4 || !seen(b, r)) return off();
    const fresh = !shown || !was || !was.isConnected;
    if (b !== was) (was = b), (t0 = t);
    // it snaps in from a little further out, then breathes
    const g = 5 + (still ? 0 : 7 * Math.exp(-(t - t0) / 60) + 1.2 * Math.sin(t / 260)), to = [Math.max(2, r.left - g), Math.max(2, r.top - g), Math.min(innerWidth - 2, r.right + g), Math.min(innerHeight - 2, r.bottom + g)], k = fresh || still ? 1 : 0.45;
    for (let i = 0; i < 4; i++) at[i] += (to[i] - at[i]) * k;
    const w = at[2] - at[0], h = at[3] - at[1];
    e.style.cssText = `display:block;transform:translate(${at[0].toFixed(1)}px,${at[1].toFixed(1)}px);width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;--l:${Math.round(clamp(Math.min(w, h) * 0.3, 8, 26))}px`;
    shown = 1;
  };
  requestAnimationFrame(tick);
}
