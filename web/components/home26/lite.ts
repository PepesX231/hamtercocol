// Every phone is measured by itself (owner, 2 ม.ค.: "ยังแล็ค ค้างๆ"): one that cannot keep up loses what only decorates (the koi, the water in the headline, the moving light; premiere.css, Life.tsx, wave.ts read html[data-lite]).
// The words, the pictures, the films and everything to press stay. What was found is kept for the next visit.
// "?lag" in the address shows on the phone itself what was measured, to be sent back as a screenshot.
const KEY = "hh-lite-1", html = () => document.documentElement;
export const isLite = () => html().hasAttribute("data-lite");
export function lite() {
  if (!matchMedia("(pointer: coarse)").matches) return () => {};
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }, show = location.search.includes("lag"), set = () => { if (isLite()) return; html().setAttribute("data-lite", ""); try { localStorage.setItem(KEY, "1"); } catch {} dispatchEvent(new Event("hh:lite")); };
  let kept = false; try { kept = !show && localStorage.getItem(KEY) === "1"; } catch {}
  if (kept || (nav.deviceMemory ?? 8) <= 2 || nav.connection?.saveData) set();
  let raf = 0, last = 0, moved = -1e9; const t0 = performance.now(), sum = { rest: [0, 0, 0], move: [0, 0, 0] }, stuck: string[] = []; // time, pictures, time lost in gaps over 60 ms
  const roll = () => { moved = performance.now(); }; addEventListener("scroll", roll, { passive: true });
  const where = () => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest(".hs,.hh-live-events,.hh-camps,.hh-year,.mp-map,.hh-firsts,#h26-uni,.h26-fin"); return e ? (e.id || e.className.split(" ")[0]) : "-"; };
  const box = show ? document.body.appendChild(document.createElement("pre")) : null; if (box) box.style.cssText = "position:fixed;z-index:2147483647;left:0;right:0;bottom:0;margin:0;padding:8px 10px;max-height:46vh;overflow:auto;background:#000d;color:#fff;font:12px/1.45 monospace;white-space:pre-wrap";
  const fps = (s: number[]) => s[0] ? Math.round(s[1] / s[0] * 1000) : 0;
  const tell = () => { if (box) box.textContent = `นิ่ง ${fps(sum.rest)} ภาพ/วิ · เลื่อน ${fps(sum.move)} ภาพ/วิ · เปิด ${(t0 / 1000).toFixed(1)} วิ · โหมดเบา ${isLite() ? "เปิด" : "ปิด"}\nค้าง: ${stuck.slice(-14).join("  ") || "ไม่มี"}\n${innerWidth}x${innerHeight} @${devicePixelRatio} · cpu ${navigator.hardwareConcurrency} · ram ${nav.deviceMemory ?? "?"}\n${navigator.userAgent}`; };
  let told = 0;
  const step = (n: number) => {
    const d = n - last; last = n;
    if (d < 4000 && !document.hidden) { const s = n - moved < 200 ? sum.move : sum.rest; s[0] += d; s[1]++; if (d > 60) s[2] += d; if (show && d > 140) stuck.push(`${where()}:${Math.round(d)}`); }
    if (show && n - told > 1000) { told = n; tell(); }
    if (!isLite() && (sum.rest[0] > 2500 && (fps(sum.rest) < 40 || sum.rest[2] > sum.rest[0] * .25) || sum.move[0] > 1200 && (fps(sum.move) < 42 || sum.move[2] > sum.move[0] * .22))) set();
    if (!show && (isLite() || n - t0 > 25000)) { raf = 0; return; } raf = requestAnimationFrame(step);
  };
  const go = setTimeout(() => { last = performance.now(); raf = requestAnimationFrame(step); }, document.documentElement.classList.contains("hh-phone") && !show ? 6000 : 900); // the tear itself, and what is painted right after it, is not counted
  return () => { clearTimeout(go); cancelAnimationFrame(raf); removeEventListener("scroll", roll); box?.remove(); };
}
