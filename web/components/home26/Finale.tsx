"use client";
import { useEffect, useRef } from "react";
import { START } from "@/lib/pathway";
import { KINDS, PINS, mid } from "@/lib/pins";
import { img, LINE_URL } from "@/lib/site";
import { beam } from "./beam";

// The ending (owner's sketch + the VIP poster, 25 ธ.ค. รอบ 7): the page dims like a cinema, light breaks out of one far point, a small hamster stands
// in front of it with a long shadow towards us, and kids' real works light up beside the way one by one. s = screens scrolled since the scene was pinned.
const WORKS = ["RE//SLASH", "Smart Parkin'", "Giggles Map"].map((n) => PINS.find((p) => p.name === n)!);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function Finale() {
  const root = useRef<HTMLElement>(null), dim = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = root.current!, stage = el.querySelector<HTMLElement>(".h26-stagef")!, sun = el.querySelector<HTMLElement>(".h26-sunat")!, ham = el.querySelector<HTMLElement>(".h26-hero2")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, light = beam(cv.current!);
    let raf = 0, g = 0, mx = 0, tx = 0, seen = false, last = 0;
    const step = (now: number) => {
      raf = 0; const H = stage.clientHeight, s = calm ? 9 : (60 - el.getBoundingClientRect().top) / H, dark = clamp(((calm ? 1 - (el.getBoundingClientRect().top - 60) / H - 0.1 : s + 0.95)) / 0.55), want = clamp((s + 0.35) / 0.75);
      dim.current!.style.opacity = dark.toFixed(3); dim.current!.style.visibility = s > 0.02 && !calm ? "hidden" : "visible"; // once pinned, the scene covers the screen by itself
      document.documentElement.classList.toggle("nv-dk", dark > 0.5);
      g += (want - g) * (calm ? 1 : 0.12); mx += (tx - mx) * 0.06; stage.style.setProperty("--g", g.toFixed(3)); stage.style.setProperty("--mx", mx.toFixed(3));
      stage.toggleAttribute("data-night", dark === 1);
      el.querySelectorAll<HTMLElement>("[data-at]").forEach((e) => e.toggleAttribute("data-on", s > Number(e.dataset.at)));
      if (dark === 1 && now - last > 30) { // half the frames are enough for slow light
        last = now; const w = ham.offsetWidth;
        light?.({ w: stage.clientWidth, h: H, x: sun.offsetLeft, y: sun.offsetTop, fx: ham.offsetLeft + w * 0.4, fy: ham.offsetTop + ham.offsetHeight * 0.975, half: w * 0.2, g, t: calm ? 0 : now / 1000 });
      }
      if (seen && !calm) raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; stage.toggleAttribute("data-live", seen); wake(); }); io.observe(el);
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") tx = e.clientX / innerWidth - 0.5; };
    addEventListener("scroll", wake, { passive: true }); addEventListener("resize", wake); el.addEventListener("pointermove", move);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("scroll", wake); removeEventListener("resize", wake); el.removeEventListener("pointermove", move); document.documentElement.classList.remove("nv-dk"); };
  }, []);
  return (
    <>
      <div className="h26-dim" ref={dim} aria-hidden="true" />
      <section className="h26-fin" ref={root}>
        <div className="h26-stagef">
          <canvas ref={cv} aria-hidden="true" />
          <span className="h26-sunat" aria-hidden="true" />
          {WORKS.map((w, i) => (
            <figure key={w.name} className={`h26-lit h26-lit${i + 1}`} data-at={0.42 + i * 0.17}>
              <img src={mid(w)} alt="" loading="lazy" /><figcaption><strong>{w.name}</strong> <span>{w.kind === "iot" ? "สิ่งประดิษฐ์" : KINDS.find((k) => k.id === w.kind)!.word}ของน้อง{w.by}</span></figcaption>
            </figure>
          ))}
          <div className="h26-hero2" role="img" aria-label="แฮมสเตอร์หันหลัง ผ้าพันคอปลิว มองไปที่แสง">
            <img src={img("h26-back.webp")} alt="" /><img src={img("h26-back.webp")} alt="" />
          </div>
          <div className="h26-hope2" data-at={0.12}>
            <h2><span>น้องไปได้ไกล</span> <span>กว่าที่คิด</span></h2>
            <div className="h26-go"><a className="h26-btn" href={START("free")}>เริ่มชิ้นแรก ฟรี</a><a className="h26-btn h26-line" href={LINE_URL} target="_blank" rel="noopener">ทัก LINE ถามทีม</a></div>
          </div>
        </div>
      </section>
    </>
  );
}
