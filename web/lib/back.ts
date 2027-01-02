// The phone's own "back" goes one step back inside what is open (the map's pages, a senior, the film) instead of leaving the site
// (owner, 3 ม.ค.: "กดกลับแม่งออกมาเลย"). One entry in the history for each step that is open.
// say(who, how many steps are open, what closes the last one): call it whenever that number changes.
let n = 0, want = 0, ours = false, hush = 0, who = "", step: (() => void) | null = null, on = false;
const settle = () => {
  if (ours) return;
  if (want > n) { if (!n) history.scrollRestoration = "manual"; while (n < want) history.pushState({ ...history.state, hhStep: ++n }, ""); }
  else if (want < n) { ours = true; const d = want - n; n = want; history.go(d); }
};
const popped = (e: PopStateEvent) => {
  const at = Number((e.state as { hhStep?: number } | null)?.hhStep ?? 0);
  if (ours) { ours = false; if (!n) history.scrollRestoration = "auto"; settle(); return; }
  n = at; if (!n) history.scrollRestoration = "auto";
  if (want > n) { hush = performance.now() + 1200; step?.(); } else settle();
};
export function say(name: string, steps: number, close: () => void) {
  if (!steps && who !== name) return;
  if (!on) { on = true; addEventListener("popstate", popped); }
  who = name; step = close;
  if (steps > n && performance.now() < hush) { want = steps; return; } // still on its way closing
  hush = steps <= n ? 0 : hush; if (steps === want && n === want) return;
  want = steps; settle();
}
