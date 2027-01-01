// A phone left lying open must not go on working for nobody: it gets warm and its battery runs out (owner, 1 ม.ค.). After a while without a
// touch html[data-doze] is set: the light on the sea and the button hold still (premiere.css), the koi stop (Life.tsx). The first touch or scroll wakes all of it.
export const WHILE = 20000;
export function doze() {
  if (!matchMedia("(pointer: coarse)").matches) return () => {};
  const html = document.documentElement; let t = 0, set = 0;
  const wake = () => { const now = performance.now(); if (now - set < 1000 && t) return; set = now; html.removeAttribute("data-doze"); clearTimeout(t); t = window.setTimeout(() => html.setAttribute("data-doze", ""), WHILE); };
  const on = ["scroll", "touchstart", "pointerdown"] as const; on.forEach((e) => addEventListener(e, wake, { passive: true })); wake();
  return () => { clearTimeout(t); on.forEach((e) => removeEventListener(e, wake)); html.removeAttribute("data-doze"); };
}
