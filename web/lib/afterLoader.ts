// Runs fn once the loading screen has left. Nothing behind it can be seen, and moving things there made the loading itself slower.
export function afterLoader(fn: () => void) {
  if (!document.getElementById("hhL") || (window as unknown as { __hhSkip?: number }).__hhSkip) { fn(); return () => {}; }
  addEventListener("hh:loaded", fn, { once: true });
  return () => removeEventListener("hh:loaded", fn);
}
