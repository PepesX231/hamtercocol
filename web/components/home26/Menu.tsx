"use client";
import { useEffect } from "react";

// The trial pages' menu words (พี่ไอดิน, 23 ธ.ค.): short English ones. The shared header comes from LegacyRuntime a moment after the page
// opens, so its words are changed here, on these pages only. LINE leaves the bar ; it stays in the footer and the closing.
const WORDS: [string, string][] = [[".nv-a .roll > span:first-child, .drawer a:nth-child(1)", "Activity"], [".nv-w span, .drawer a:nth-child(2)", "Award"], [".nv-b span, .drawer a:nth-child(3)", "About"]];
// The bar takes the colour of whatever is under it (owner, 30 ธ.ค.): clear over the sky, dark glass over the water and the night, warm
// glass over the paper. html[data-bar] carries the name, premiere.css paints it. Only the section crossing the bar's middle counts.
const BARS: [string, string][] = [[".hs", "sky"], [".hh-offers", "deep"], [".hh-story", "paper"], ["#h26-uni", "paper"], ["#tgs", "paper"], [".hh-map-scroll", "paper"], [".h26-fin", "night"], ["main.hh-edition footer, body > footer", "paper"]];
export function Menu() {
  useEffect(() => {
    const t = setInterval(() => {
      const nav = document.querySelector("body > header.nav");
      if (!nav) return;
      clearInterval(t);
      nav.querySelectorAll('.lbtn, .drawer a[href*="line.me"]').forEach((e) => e.remove());
      WORDS.forEach(([q, w]) => nav.querySelectorAll(q).forEach((e) => { e.textContent = w; }));
    }, 60);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const html = document.documentElement, fin = document.querySelector(".h26-fin");
    let io: IntersectionObserver | undefined, now = "sky";
    const paint = () => { html.dataset.bar = html.classList.contains("nv-dk") ? "night" : now === "night" && !fin?.hasAttribute("data-night") ? "paper" : now; };
    const watch = () => {
      io?.disconnect();
      io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) now = BARS.find(([q]) => e.target.matches(q))![1]; }); paint(); }, { rootMargin: `-30px 0px ${31 - innerHeight}px 0px` });
      BARS.forEach(([q]) => { const el = document.querySelector(q); if (el) io!.observe(el); });
    };
    watch(); addEventListener("resize", watch);
    const late = setTimeout(watch, 4000); // the footer comes with the old page's code
    const mo = new MutationObserver(paint); if (fin) mo.observe(fin, { attributes: true, attributeFilter: ["data-night"] });
    mo.observe(html, { attributes: true, attributeFilter: ["class"] }); // the closing scene darkens the page through html.nv-dk
    return () => { io?.disconnect(); mo.disconnect(); clearTimeout(late); removeEventListener("resize", watch); delete html.dataset.bar; };
  }, []);
  return null;
}
