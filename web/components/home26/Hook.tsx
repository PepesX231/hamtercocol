"use client";
import { useEffect, useRef } from "react";
import { START } from "@/lib/pathway";
import { img } from "@/lib/site";
import { goTo } from "./goTo";

// The hook (owner, 24 ธ.ค.): a kid who plays, and everything Hub kids have made bursting out of the same controller.
// Press the hamster and it bursts again. Every picture is a real work. [file, left %, top %, width vw, turn deg, depth, phone left %, phone top %, phone width vw]
const P = (k: string) => `/hamtercocol/map-app/projects/${k}/poster-m.webp`;
const WORKS: [string, number, number, number, number, number, number, number, number][] = [
  [img("afo-lasthost.mp4"), 2, 7, 18, -7, 1.3, -6, 45, 40],
  [P("easytax"), 9, 39, 15, 5, 0.7, 70, 58, 34],
  [img("h26-apocalypis.mp4"), 1.5, 66, 20, -4, 1.1, -8, 76, 42],
  [img("p-iot.webp"), 26, 55, 8.4, -9, 1.6, 9, 59, 15],
  [img("hole-stressstrike.mp4"), 80, 6, 18, 6, 1.2, 65, 43, 40],
  [P("ban-penguin"), 76, 37, 14, -5, 0.7, 0, 0, 0],
  [img("p-app.webp"), 64, 57, 14, 8, 1.6, 66, 77, 30],
  [img("work-slash-speed.webp"), 79, 66, 19.5, 4, 1.1, 0, 0, 0],
];
export function Hook() {
  const root = useRef<HTMLElement>(null);
  const burst = () => {
    const el = root.current!, h = el.querySelector(".h26-ham img")!.getBoundingClientRect(), cx = h.left + h.width / 2, cy = h.top + h.height * 0.55;
    el.querySelectorAll<HTMLElement>(".h26-w").forEach((w, i) => {
      const r = w.getBoundingClientRect(), dx = cx - r.left - r.width / 2, dy = cy - r.top - r.height / 2;
      w.firstElementChild!.animate([{ transform: `translate(${dx}px,${dy}px) scale(.05) rotate(${dx > 0 ? 200 : -200}deg)`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: "none", opacity: 1 }],
        { duration: 950, delay: (i * 5 % 8) * 60, easing: "cubic-bezier(.18,1.25,.35,1)", fill: "backwards" });
    });
    el.querySelector(".h26-ham img")!.animate([{ scale: "1" }, { scale: "1.08 .9" }, { scale: ".96 1.06" }, { scale: "1" }], { duration: 480, easing: "ease-out" });
  };
  useEffect(() => {
    const el = root.current!, calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const to = new URLSearchParams(location.search).get("to"); // ?to=<section>: the course page's back link
    const late = to ? [300, 1500].map((ms) => setTimeout(() => goTo(to, false), ms)) : [];
    const vids = [...el.querySelectorAll("video")];
    const io = new IntersectionObserver(([e]) => { el.toggleAttribute("data-away", !e.isIntersecting); vids.forEach((v) => (e.isIntersecting && !calm ? v.play().catch(() => {}) : v.pause())); });
    io.observe(el);
    const show = () => { el.dataset.go = ""; if (!calm) burst(); };
    // wait for the loading screen to open
    const t0 = Date.now(), t = setInterval(() => { const l = document.getElementById("hhL"); if (l && getComputedStyle(l).display !== "none" && !l.style.maskImage && Date.now() - t0 < 9000) return; clearInterval(t); show(); }, 60);
    let raf = 0;
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse" || raf || calm) return; raf = requestAnimationFrame(() => { raf = 0; el.style.setProperty("--mx", `${(e.clientX / innerWidth - 0.5) * -26}px`); el.style.setProperty("--my", `${(e.clientY / innerHeight - 0.5) * -18}px`); }); };
    el.addEventListener("pointermove", move);
    return () => { late.forEach(clearTimeout); clearInterval(t); cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener("pointermove", move); };
  }, []);
  return (
    <section className="h26-hook" ref={root}>
      <div className="h26-ws" role="img" aria-label="ผลงานจริงของน้องๆ เกม เว็บ แอป และเครื่อง">
        {WORKS.map(([src, x, y, w, r, z, px, py, pw]) => (
          <div key={src} className="h26-w" data-cut={src.includes("/p-") || undefined} data-pc={!pw || undefined} style={{ "--x": `${x}%`, "--y": `${y}%`, "--w": `${w}vw`, "--r": `${r}deg`, "--z": z, "--px": `${px}%`, "--py": `${py}%`, "--pw": `${pw}vw` } as React.CSSProperties}>
            <span>{src.endsWith("mp4") ? <video src={src} muted loop playsInline preload="auto" /> : <img src={src} alt="" />}</span>
          </div>
        ))}
      </div>
      <h1><span>เล่นมาเยอะแล้ว</span> <span>สร้างเองบ้าง</span></h1>
      <a className="h26-btn" href={START("free")}>ลองฟรี</a>
      <button className="h26-ham" type="button" aria-label="กดแฮมสเตอร์" onClick={burst}><img src={img("n-gamer.webp")} alt="" /></button>
    </section>
  );
}
