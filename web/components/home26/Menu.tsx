"use client";
import { useEffect } from "react";
import "@/app/bar.css";

// The trial pages' menu words (พี่ไอดิน, 23 ธ.ค.): short English ones. The shared header comes from LegacyRuntime a moment after the page
// opens, so its words are changed here, on these pages only. LINE leaves the bar ; it stays in the footer and the closing.
const WORDS: [string, string][] = [[".drawer a:nth-child(1)", "Activity"], [".nv-w span, .drawer a:nth-child(2)", "Projects"], [".nv-b span, .drawer a:nth-child(3)", "About"]];
// The menu takes the colour of whatever is under it (owner, 30 ธ.ค.): html[data-bar] carries the name of the
// place; since 31 ธ.ค. only the opened phone menu uses its colour, the bar itself has no ground. Only the section crossing the bar's middle counts.
const BARS: [string, string][] = [[".hs", "sky"], [".hh-offers", "sea"], [".hh-land", "paper"], [".hh-dusk i", "dusk"], [".h26-fin", "night"], ["main.hh-edition footer, body > footer", "paper"]];
// still: a page on cream paper all the way down, the bar stands on the same paper
export function Menu({ still = false }: { still?: boolean }) {
  useEffect(() => {
    const t = setInterval(() => {
      const nav = document.querySelector("body > header.nav");
      if (!nav) return;
      clearInterval(t);
      nav.querySelectorAll('.lbtn, .drawer a[href*="line.me"]').forEach((e) => e.remove());
      WORDS.forEach(([q, w]) => nav.querySelectorAll(q).forEach((e) => { e.textContent = w; }));
      // under the mouse every letter of Activity rolls over to the same letter in the accent colour; it used to turn into another word, in Thai (owner, 3 ม.ค.)
      const roll = nav.querySelector<HTMLElement>(".nv-a .roll"); if (roll) { roll.parentElement!.setAttribute("aria-label", "Activity"); roll.className = "nv-roll"; roll.innerHTML = [..."Activity"].map((c, i) => `<b aria-hidden="true" data-c="${c}" style="--i:${i}">${c}</b>`).join(""); }
      // Activity stands last (owner, 1 ม.ค.), only the way in comes after it
      for (const [a, q] of [[nav.querySelector(".nv-a"), ".nv-q"], [nav.querySelector(".drawer a:nth-child(1)"), '.drawer a[href*="hamsterquest"]']] as const) { const after = nav.querySelector(q); if (a && after) after.after(a); }
    }, 60);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (still) { const h = document.documentElement; h.dataset.bar = "sky"; h.dataset.barStill = ""; return () => { delete h.dataset.bar; delete h.dataset.barStill; }; }
    const html = document.documentElement, fin = document.querySelector(".h26-fin");
    let io: IntersectionObserver | undefined, now = "sky"; const under = new Set<Element>();
    const paint = () => { html.dataset.bar = html.classList.contains("nv-dk") || now === "dusk" ? "night" : now === "night" && !fin?.hasAttribute("data-night") ? "paper" : now; };
    const watch = () => {
      io?.disconnect(); under.clear();
      io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) under.add(e.target); else under.delete(e.target); }); BARS.forEach(([q, b]) => { if ([...under].some((u) => u.matches(q))) now = b; }); paint(); }, { rootMargin: `-30px 0px ${31 - innerHeight}px 0px` });
      BARS.forEach(([q]) => { const el = document.querySelector(q); if (el) io!.observe(el); });
    };
    watch(); addEventListener("resize", watch);
    const late = setTimeout(watch, 4000); // the footer comes with the old page's code
    const mo = new MutationObserver(paint); if (fin) mo.observe(fin, { attributes: true, attributeFilter: ["data-night"] });
    mo.observe(html, { attributes: true, attributeFilter: ["class"] }); // the closing scene darkens the page through html.nv-dk
    return () => { io?.disconnect(); mo.disconnect(); clearTimeout(late); removeEventListener("resize", watch); delete html.dataset.bar; };
  }, [still]);
  // Out of the way while reading on, back at the first move up.
  useEffect(() => {
    const html = document.documentElement; let last = scrollY;
    const f = () => { const y = scrollY; if (Math.abs(y - last) < 6) return; html.toggleAttribute("data-away", y > last && y > 90); last = y; };
    addEventListener("scroll", f, { passive: true });
    return () => { removeEventListener("scroll", f); html.removeAttribute("data-away"); };
  }, []);
  return null;
}
