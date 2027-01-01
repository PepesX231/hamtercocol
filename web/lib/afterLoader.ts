// Runs fn once the loading screen has left. Nothing behind it can be seen, and moving things there made the loading itself slower.
// A phone has no loading screen on the home page: there it waits until the paper of the first screen has torn.
export const phone = () => document.documentElement.classList.contains("hh-phone");
export function afterLoader(fn: () => void) {
  if (phone() && document.querySelector(".hs:not([data-torn])")) { addEventListener("hh:torn", fn, { once: true }); return () => removeEventListener("hh:torn", fn); }
  if (!document.getElementById("hhL") || (window as unknown as { __hhSkip?: number }).__hhSkip) { fn(); return () => {}; }
  addEventListener("hh:loaded", fn, { once: true });
  return () => removeEventListener("hh:loaded", fn);
}
