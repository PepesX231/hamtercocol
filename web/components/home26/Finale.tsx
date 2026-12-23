"use client";
import { useEffect, useRef } from "react";
import { START } from "@/lib/pathway";
import { img, LINE_URL } from "@/lib/site";
import { beam } from "./beam";

// The ending (owner, 23 ธ.ค.: one line, landing as one, and nobody scrolls past it before it has played): it plays by itself like the last shot of a film, it is not tied to the scroll wheel. When the visitor gets near,
// the lights of the whole page go out, the page glides into the scene and holds still for the 2.6 seconds it takes, a line of light opens on the horizon, the sun comes up, the light breaks out,
// and the words land. No pictures: the hamster, the light and the words. The letters stand in the light too (beam.ts), so they throw shadows.
const clamp = (v: number) => Math.min(1, Math.max(0, v)), out = (v: number) => 1 - (1 - clamp(v)) ** 3;
const back = (v: number) => { const x = clamp(v) - 1; return 1 + 2.2 * x ** 3 + 1.2 * x ** 2; }; // a little too far, then home
// the two impact frames, as in anime: for a sixth of a second the picture is only ink and speed lines (team lead, 24 ธ.ค.: "it has no peak")
const LINES = "M76.3 49.4L159.9 45.7L160.0 49.7ZM75.4 51.8L159.9 55.7L159.6 59.8ZM90.5 59.5L157.8 72.1L156.4 78.0ZM84.5 59.6L156.4 78.0L155.5 81.2ZM74.6 59.4L153.2 88.0L152.1 90.8ZM86.5 71.2L146.7 102.4L143.5 107.9ZM73.1 66.3L141.0 111.8L138.9 114.7ZM80.7 75.8L136.4 118.1L132.1 123.2ZM67.8 68.9L127.3 128.3L123.5 131.9ZM71.9 77.5L119.7 135.1L117.5 136.8ZM64.5 71.6L114.2 139.3L108.3 143.3ZM66.1 82.3L100.5 147.7L97.4 149.2ZM62.9 84.2L91.9 151.7L85.5 154.1ZM59.3 83.9L81.0 155.5L77.0 156.6ZM56.3 82.9L71.9 157.8L69.3 158.3ZM54.8 91.6L63.5 159.2L61.5 159.4ZM51.4 87.8L55.7 159.9L52.3 160.0ZM46.5 84.2L40.8 159.6L37.1 159.2ZM43.4 77.5L26.3 157.4L22.3 156.4ZM39.9 86.5L22.2 156.4L19.0 155.5ZM35.0 87.5L10.8 152.8L7.4 151.4ZM29.1 88.6L-1.3 147.3L-3.3 146.2ZM34.7 74.7L-5.2 145.1L-10.5 141.9ZM31.3 72.4L-19.2 135.5L-22.0 133.2ZM26.5 74.7L-25.0 130.4L-26.5 129.1ZM15.8 77.2L-33.8 121.2L-38.3 115.6ZM12.0 74.4L-42.1 110.2L-43.1 108.6ZM10.5 72.0L-44.6 106.2L-47.6 100.8ZM8.8 67.4L-50.3 95.3L-52.3 90.4ZM20.6 58.1L-55.7 80.6L-56.4 77.9ZM23.5 55.4L-57.4 73.9L-58.2 70.0ZM18.8 51.9L-59.7 57.6L-59.8 55.8ZM22.3 51.0L-59.8 57.1L-60.0 50.9ZM19.7 47.4L-59.7 41.6L-59.5 39.3ZM17.6 42.2L-57.3 25.8L-56.6 23.0ZM25.6 43.5L-56.7 23.1L-56.0 20.5ZM24.9 39.2L-51.4 7.4L-50.6 5.6ZM24.0 36.1L-48.8 1.5L-45.2 -5.0ZM19.8 31.1L-44.9 -5.7L-41.6 -10.9ZM14.4 21.2L-36.9 -17.4L-34.1 -20.9ZM26.2 27.1L-30.0 -25.4L-28.7 -26.9ZM31.2 27.3L-22.9 -32.4L-17.7 -36.7ZM31.3 20.4L-9.5 -42.5L-7.8 -43.6ZM35.7 24.4L-5.0 -45.2L-2.5 -46.7ZM32.6 10.5L4.6 -50.2L6.9 -51.2ZM35.6 8.0L12.0 -53.2L16.7 -54.8ZM44.9 17.5L29.4 -58.1L36.2 -59.1ZM46.5 8.8L37.6 -59.3L43.6 -59.8ZM50.0 24.0L48.5 -60.0L51.4 -60.0ZM55.6 6.6L60.5 -59.5L67.5 -58.6ZM57.0 12.2L66.9 -58.7L73.2 -57.5ZM62.6 10.0L80.8 -55.6L85.4 -54.1ZM65.4 14.1L91.8 -51.7L94.9 -50.4ZM72.6 11.0L104.2 -45.7L106.0 -44.6ZM76.5 13.4L112.2 -40.7L116.8 -37.4ZM76.5 15.2L115.6 -38.3L117.6 -36.8ZM78.4 23.7L129.9 -25.6L131.4 -24.0ZM78.7 25.1L131.5 -23.9L134.8 -20.1ZM87.4 26.1L141.8 -10.6L143.5 -8.0ZM88.2 27.6L144.4 -6.5L145.3 -4.9ZM74.8 40.6L151.7 8.0L153.9 14.0ZM91.7 38.4L155.3 18.1L156.6 22.8ZM78.0 45.3L158.0 29.1L158.9 34.6ZM93.3 45.1L158.9 34.7L159.6 40.8Z";
const DARK = 0.5; // seconds until the page is dark

export function Finale() {
  const root = useRef<HTMLElement>(null), dim = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = root.current!, q = (s: string) => el.querySelector<HTMLElement>(s)!, sun = q(".h26-sunat"), ham = q(".h26-hero2"), words = [...el.querySelectorAll<HTMLElement>("h2 span")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, light = beam(cv.current!), html = document.documentElement;
    let raf = 0, on = false, start = 0, seen = false, last = 0, mx = 0, tx = 0, size = "", hold = 0, from = 0;
    // the letters as a picture for the shader, at the places where they stand on the page
    const letters = () => {
      const t = document.createElement("canvas"), k = 0.5; t.width = Math.ceil(el.clientWidth * k); t.height = Math.ceil(el.clientHeight * k); const c = t.getContext("2d")!; c.scale(k, k); c.fillStyle = "#fff";
      words.forEach((w) => { let x = 0, y = 0; for (let e: HTMLElement | null = w.querySelector("i"); e && e !== el; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; } c.font = getComputedStyle(w).font; c.fillText(w.textContent!, x, y); });
      light?.letters(t);
    };
    document.fonts.ready.then(() => { size = ""; wake(); });
    // while it plays the page stands still; one turn of the wheel upwards lets go
    const HOLD = 2600, free = () => { hold = 0; };
    const keep = (now: number) => {
      const t = now - hold; if (t > HOLD) free(); const goal = scrollY + el.getBoundingClientRect().top - 60, y = from + (goal - from) * (t < 750 ? 1 - (1 - t / 750) ** 3 : 1);
      if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: "instant" });
    };
    const wheel = (e: WheelEvent) => { if (!hold) return; if (e.deltaY < 0) free(); else e.preventDefault(); }, touch = (e: TouchEvent) => { if (hold && e.cancelable) e.preventDefault(); };
    const step = (now: number) => {
      if (hold) keep(now);
      raf = 0; const t = calm ? 9 : (now - start) / 1000; mx += (tx - mx) * 0.06;
      if (on && t > DARK && now - last > 26) {
        last = now; el.setAttribute("data-night", ""); const W = el.clientWidth, H = el.clientHeight; if (size !== `${W},${H}`) { size = `${W},${H}`; letters(); }
        const g = back((t - 1.15) / 1.15), w = ham.offsetWidth; el.style.setProperty("--mx", mx.toFixed(3)); el.style.setProperty("--lit", clamp((t - 1.1) / 0.8).toFixed(3));
        light?.draw({ w: W, h: H, x: sun.offsetLeft + mx * W * 0.03, y: sun.offsetTop, fx: ham.offsetLeft + w * 0.4 - mx * 12, fy: ham.offsetTop + ham.offsetHeight * 0.975, half: w * 0.2, g, line: out((t - DARK) / 0.8) * 1.3, rise: 1 - out((t - 0.8) / 1), flash: calm ? 0 : Math.max(0, 1 - Math.abs(t - 1.5) / 0.45), word: clamp((t - 1.8) / 0.6), t: calm ? 0 : now / 1000 });
      }
      if (on && (seen || hold) && !calm) raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
    // lights out when the scene has come up far enough, lights on again when the visitor goes back up
    const look = () => {
      const top = el.getBoundingClientRect().top / innerHeight;
      if (!on && top < 0.66) { on = true; start = performance.now(); el.setAttribute("data-play", ""); if (!calm && top > -0.2) { hold = start; from = scrollY; } }
      else if (on && top > 0.8) { on = false; free(); el.removeAttribute("data-play"); el.removeAttribute("data-night"); }
      dim.current!.toggleAttribute("data-on", on); html.classList.toggle("nv-dk", on); if (on) wake();
      // the header takes the very colour of the scene, so there is no edge between them (the old styles are layered !important: only an inline one wins)
      const nav = document.querySelector<HTMLElement>("header.nav"); if (on) nav?.style.setProperty("background", "#0b0710", "important"); else nav?.style.removeProperty("background");
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; el.toggleAttribute("data-live", seen); if (seen) wake(); }); io.observe(el);
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") tx = e.clientX / innerWidth - 0.5; };
    addEventListener("scroll", look, { passive: true }); addEventListener("wheel", wheel, { passive: false }); addEventListener("touchmove", touch, { passive: false }); addEventListener("resize", wake); el.addEventListener("pointermove", move); look();
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("scroll", look); removeEventListener("wheel", wheel); removeEventListener("touchmove", touch); removeEventListener("resize", wake); el.removeEventListener("pointermove", move); html.classList.remove("nv-dk"); };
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
        <div className="h26-impact" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d={LINES} /></svg><img src={img("h26-back.webp")} alt="" /></div>
        <h2><span><i />ทุกความฝัน</span><span><i />มีวันแรก</span></h2>
        <div className="h26-go"><a className="h26-btn" href={START("free")}>เริ่มชิ้นแรก ฟรี</a><a className="h26-btn h26-line" href={LINE_URL} target="_blank" rel="noopener">ทัก LINE ถามทีม</a></div>
      </section>
    </>
  );
}
