"use client";
import { useEffect, useRef } from "react";
import { START } from "@/lib/pathway";
import { img, LINE_URL } from "@/lib/site";
import { beam } from "./beam";

// The ending (owner, 25 ธ.ค. รอบ 8): it plays by itself like the last shot of a film, it is not tied to the scroll wheel. When the visitor gets near,
// the lights of the whole page go out, the page glides into the scene, a line of light opens on the horizon, the sun comes up, the light breaks out,
// and the words land. No pictures: the hamster, the light and the words. The letters stand in the light too (beam.ts), so they throw shadows.
const clamp = (v: number) => Math.min(1, Math.max(0, v)), out = (v: number) => 1 - (1 - clamp(v)) ** 3;
const back = (v: number) => { const x = clamp(v) - 1; return 1 + 2.2 * x ** 3 + 1.2 * x ** 2; }; // a little too far, then home
const DARK = 0.5; // seconds until the page is dark

export function Finale() {
  const root = useRef<HTMLElement>(null), dim = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = root.current!, q = (s: string) => el.querySelector<HTMLElement>(s)!, sun = q(".h26-sunat"), ham = q(".h26-hero2"), words = [...el.querySelectorAll<HTMLElement>("h2 span")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, light = beam(cv.current!), html = document.documentElement;
    let raf = 0, on = false, start = 0, seen = false, last = 0, mx = 0, tx = 0, glide = false, idle = 0, size = "";
    // the letters as a picture for the shader, at the places where they stand on the page
    const letters = () => {
      const t = document.createElement("canvas"), k = 0.5; t.width = Math.ceil(el.clientWidth * k); t.height = Math.ceil(el.clientHeight * k); const c = t.getContext("2d")!; c.scale(k, k); c.fillStyle = "#fff";
      words.forEach((w) => { let x = 0, y = 0; for (let e: HTMLElement | null = w.querySelector("i"); e && e !== el; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; } c.font = getComputedStyle(w).font; c.fillText(w.textContent!, x, y); });
      light?.letters(t);
    };
    document.fonts.ready.then(() => { size = ""; wake(); });
    const step = (now: number) => {
      raf = 0; const t = calm ? 9 : (now - start) / 1000; mx += (tx - mx) * 0.06;
      if (on && t > DARK && now - last > 26) {
        last = now; el.setAttribute("data-night", ""); const W = el.clientWidth, H = el.clientHeight; if (size !== `${W},${H}`) { size = `${W},${H}`; letters(); }
        const g = back((t - 1.35) / 1.25), w = ham.offsetWidth; el.style.setProperty("--mx", mx.toFixed(3)); el.style.setProperty("--lit", clamp((t - 1.3) / 0.9).toFixed(3));
        light?.draw({ w: W, h: H, x: sun.offsetLeft + mx * W * 0.03, y: sun.offsetTop, fx: ham.offsetLeft + w * 0.4 - mx * 12, fy: ham.offsetTop + ham.offsetHeight * 0.975, half: w * 0.2, g, line: out((t - DARK) / 0.8) * 1.3, rise: 1 - out((t - 0.95) / 1.1), flash: calm ? 0 : Math.max(0, 1 - Math.abs(t - 1.75) / 0.45), word: clamp((t - 2.1) / 0.7), t: calm ? 0 : now / 1000 });
      }
      if (on && seen && !calm) raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
    // lights out when the scene has come up far enough, lights on again when the visitor goes back up
    const look = () => {
      const top = el.getBoundingClientRect().top / innerHeight;
      if (!on && top < 0.66) { on = glide = true; start = performance.now(); el.setAttribute("data-play", ""); }
      else if (on && top > 0.8) { on = glide = false; el.removeAttribute("data-play"); el.removeAttribute("data-night"); }
      dim.current!.toggleAttribute("data-on", on); html.classList.toggle("nv-dk", on); if (on) wake();
      // once the hand rests, the page goes the last part itself; one new turn of the wheel stops it
      clearTimeout(idle); if (glide && !calm) idle = window.setTimeout(() => { glide = false; const y = el.getBoundingClientRect().top - 60; if (y > 4 && y < innerHeight) window.scrollBy({ top: y, behavior: "smooth" }); }, 110);
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; el.toggleAttribute("data-live", seen); if (seen) wake(); }); io.observe(el);
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") tx = e.clientX / innerWidth - 0.5; };
    addEventListener("scroll", look, { passive: true }); addEventListener("resize", wake); el.addEventListener("pointermove", move); look();
    return () => { cancelAnimationFrame(raf); clearTimeout(idle); io.disconnect(); removeEventListener("scroll", look); removeEventListener("resize", wake); el.removeEventListener("pointermove", move); html.classList.remove("nv-dk"); };
  }, []);
  return (
    <>
      <div className="h26-dim" ref={dim} aria-hidden="true" />
      <section className="h26-fin" ref={root}>
        <canvas ref={cv} aria-hidden="true" />
        <span className="h26-sunat" aria-hidden="true" />
        <div className="h26-hero2" role="img" aria-label="แฮมสเตอร์ยืนหันหลัง ผ้าพันคอปลิว มองไปที่แสง">
          <img src={img("h26-back.webp")} alt="" /><img src={img("h26-back.webp")} alt="" />
        </div>
        <h2><span><i />อนาคต</span> <span><i />สร้างเองได้</span></h2>
        <p>น้องไปได้ไกลกว่าที่คิด</p>
        <div className="h26-go"><a className="h26-btn" href={START("free")}>เริ่มชิ้นแรก ฟรี</a><a className="h26-btn h26-line" href={LINE_URL} target="_blank" rel="noopener">ทัก LINE ถามทีม</a></div>
      </section>
    </>
  );
}
