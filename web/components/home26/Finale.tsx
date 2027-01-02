"use client";
import { useEffect, useRef } from "react";
import { Arrow } from "./Arrow";
import { goTo } from "./goTo";
import { img, LINE_URL } from "@/lib/site";
import { beam } from "./beam";

// The ending (owner, 23 ธ.ค.: one line, landing as one, and nobody scrolls past it before it has played): it plays by itself like the last shot of a film, it is not tied to the scroll wheel. When the visitor gets near,
// the lights of the whole page go out, the page glides into the scene and holds still for the 2.6 seconds it takes, a line of light opens on the horizon, the sun comes up, the light breaks out,
// "Anyone can do" rises, then "Anything" is thrown out of the sun and the light flares with it (2 s; premiere.css .h26-en). No pictures: the hamster, the light and the words. The letters stand in the light too (beam.ts), so they throw shadows.
const clamp = (v: number) => Math.min(1, Math.max(0, v)), out = (v: number) => 1 - (1 - clamp(v)) ** 3;
const back = (v: number) => { const x = clamp(v) - 1; return 1 + 2.2 * x ** 3 + 1.2 * x ** 2; }; // a little too far, then home
const DARK = 0.5; // seconds until the page is dark

// On a touch screen the page is never held: a listener that may stop a touch makes every scroll of the whole page wait for the code (owner, 1 ม.ค.: "แล็คมากๆ").
export function Finale({ autoScroll: hold0 = true }: { autoScroll?: boolean }) {
  const root = useRef<HTMLElement>(null), dim = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const thumb = matchMedia("(pointer: coarse)").matches, autoScroll = hold0 && !thumb;
    const el = root.current!, q = (s: string) => el.querySelector<HTMLElement>(s)!, sun = q(".h26-sunat"), ham = q(".h26-hero2");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, light = beam(cv.current!), html = document.documentElement;
    let raf = 0, on = false, start = 0, seen = false, last = 0, mx = 0, tx = 0, size = "", was = "", hold = 0, from = 0;
    // the letters as a picture for the shader, at the places where they stand on the page
    const letters = () => {
      const k = Math.min(1, 860 / el.clientWidth), sheet = () => { const t = document.createElement("canvas"); t.width = Math.ceil(el.clientWidth * k); t.height = Math.ceil(el.clientHeight * k); return [t, t.getContext("2d")!] as const; };
      // the light that goes through the words: every letter drawn out along the line to the sun, away from it (long) and back to it (faint), so it all hangs together. Each pass doubles the length: seven make 128 steps. Worked out once; the shader only reads it
      const X = sun.offsetLeft * k, Y = sun.offsetTop * k, drag = (t: HTMLCanvasElement, step: number, fade: number) => {
        let a = t; for (let n = 0, z = step, f = fade; n < 7; n++, z *= z, f *= f) { const [b, c] = sheet(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 1 / (1 + f); c.drawImage(a, 0, 0); c.globalAlpha = f / (1 + f); c.setTransform(z, 0, 0, z, X - X * z, Y - Y * z); c.drawImage(a, 0, 0); a = b; } return a; };
      const ink = () => { const [t, c] = sheet(), line = q(".h26-en"), o = el.getBoundingClientRect(), r = document.createRange(), run = line.getAnimations({ subtree: true }), was = run.map((a) => a.currentTime); run.forEach((a) => { a.currentTime = 1e5; }); /* where the letters end up, not where they fly just now */ c.scale(k, k); c.fillStyle = "#0f0";
        line.querySelectorAll("span").forEach((w) => { c.font = getComputedStyle(w).font; const y = w.querySelector("i")!.getBoundingClientRect().bottom - o.top, n = [...w.childNodes].find((e) => e.nodeType === 3)!; [...n.textContent!].forEach((ch, i) => { r.setStart(n, i); r.setEnd(n, i + 1); c.fillText(ch, r.getBoundingClientRect().left - o.left, y); }); }); run.forEach((a, i) => { a.currentTime = was[i]; }); return t; };
      const [t, c] = sheet(); c.fillStyle = "#000"; c.fillRect(0, 0, t.width, t.height); c.globalCompositeOperation = "lighter"; const w = ink(); c.drawImage(drag(w, 1.0045, .972), 0, 0); c.globalAlpha = .7; c.drawImage(drag(w, 1 / 1.006, .984), 0, 0); 
      // red: a soft shade round the words, so that no beam runs bright behind a letter (เก้น, 3 ม.ค.: "อ่านยากชิบ"). Blurred by drawing it small, and large again
      const [s, sc] = sheet(), tiny = (n: number) => { const b = document.createElement("canvas"); b.width = Math.ceil(t.width / n); b.height = Math.ceil(t.height / n); const x = b.getContext("2d")!; x.imageSmoothingQuality = "high"; return [b, x] as const; };
      let a = w; for (const n of [3, 9, 27, 48]) { const [b, x] = tiny(n); x.drawImage(a, 0, 0, b.width, b.height); a = b; }
      sc.imageSmoothingQuality = "high"; sc.drawImage(a, 0, 0, t.width, t.height); sc.globalCompositeOperation = "source-in"; sc.fillStyle = "#f00"; sc.fillRect(0, 0, t.width, t.height);
      c.globalAlpha = 1; for (let i = 0; i < 3; i++) c.drawImage(s, 0, 0); light?.letters(t);
    };
    document.fonts.ready.then(() => { size = ""; wake(); });
    // while it plays the page stands still; release both directions together when the shot finishes
    const HOLD = 2600, free = () => { hold = 0; removeEventListener("wheel", wheel); };
    const keep = (now: number) => {
      const t = now - hold; if (t > HOLD) free(); const goal = scrollY + el.getBoundingClientRect().top - 60, y = from + (goal - from) * (t < 750 ? 1 - (1 - t / 750) ** 3 : 1);
      if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: "instant" });
    };
    const wheel = (e: WheelEvent) => { if (hold && !e.ctrlKey && e.cancelable) e.preventDefault(); };
    const step = (now: number) => {
      if (hold) keep(now);
      raf = 0; const t = calm ? 9 : (now - start) / 1000; mx += (tx - mx) * 0.06;
      if (on && t > DARK && now - last > (thumb ? 45 : 26)) {
        last = now; el.setAttribute("data-night", ""); const W = el.clientWidth, H = el.clientHeight; if (size !== `${W},${H}`) { size = `${W},${H}`; letters(); }
        const g = back((t - 1.15) / 1.15), w = ham.offsetWidth; const lit = clamp((t - 1.1) / 0.8).toFixed(3); if (!thumb) el.style.setProperty("--mx", mx.toFixed(3)); if (lit !== was) { was = lit; el.style.setProperty("--lit", lit); el.toggleAttribute("data-lit", lit === "1.000"); }
        light?.draw({ w: W, h: H, x: sun.offsetLeft + mx * W * 0.03, y: sun.offsetTop, fx: ham.offsetLeft + w * 0.4 - mx * 12, fy: ham.offsetTop + ham.offsetHeight * 0.975, half: w * 0.2, g, line: out((t - DARK) / 0.8) * 1.3, rise: 1 - out((t - 0.8) / 1), flash: Math.max(t > 2 ? .36 : 0, calm ? 0 : 1 - Math.abs(t - 1.5) / 0.45, 1.5 * (t < 2 ? 1 - (2 - t) / .1 : 1 - (t - 2) / .6)), word: clamp((t - 1.8) / 0.6), t: calm ? 0 : now / 1000 });
      }
      if (on && (seen || hold) && !calm && !(thumb && t > 4)) raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
    // lights out when the scene has come up far enough, lights on again when the visitor goes back up
    let returnTimer = 0;
    const settleMap = () => {
      const before = document.getElementById("h26-uni"); // the section right above this one
      if (!before || hold || !on || el.getBoundingClientRect().top <= 64) return;
      scrollTo({ top: Math.min(scrollY, scrollY + before.getBoundingClientRect().bottom - innerHeight - 2), behavior: "smooth" });
    };
    const look = () => {
      const top = el.getBoundingClientRect().top / innerHeight;
      if (!on && top < (autoScroll ? 1 : 0.98)) { on = true; start = performance.now() - (autoScroll ? 0 : 620); el.setAttribute("data-play", ""); if (autoScroll && !calm && top > -0.2) { hold = start; from = scrollY; addEventListener("wheel", wheel, { passive: false }); } }
      else if (on && !hold && top >= (autoScroll ? 1 : 1.03)) { on = false; free(); el.removeAttribute("data-play"); el.removeAttribute("data-night"); }
      clearTimeout(returnTimer);
      if (autoScroll && on && !hold && !calm && top * innerHeight > 64)
        returnTimer = window.setTimeout(settleMap, 120);
      const dimPage = on && (autoScroll || top < 0.42);
      dim.current!.toggleAttribute("data-on", dimPage); html.classList.toggle("nv-dk", dimPage); if (on) wake();
      // the header takes the very colour of the scene, so there is no edge between them (the old styles are layered !important: only an inline one wins)
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; el.toggleAttribute("data-live", seen); if (seen) wake(); }); io.observe(el);
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") tx = e.clientX / innerWidth - 0.5; };
    addEventListener("scroll", look, { passive: true }); addEventListener("resize", wake); el.addEventListener("pointermove", move); look();
    return () => { clearTimeout(returnTimer); cancelAnimationFrame(raf); io.disconnect(); removeEventListener("scroll", look); removeEventListener("wheel", wheel); removeEventListener("resize", wake); el.removeEventListener("pointermove", move); html.classList.remove("nv-dk"); };
  }, [hold0]);
  return (
    <>
      <div className="h26-dim" ref={dim} aria-hidden="true" />
      <section className="h26-fin" ref={root}>
        <canvas ref={cv} aria-hidden="true" />
        <span className="h26-sunat" aria-hidden="true" />
        <div className="h26-hero2" role="img" aria-label="แฮมสเตอร์ยืนหันหลัง ผ้าพันคอปลิว มองไปที่แสง">
          <img src={"/hamtercocol/next/home26/back.svg"} alt="" /><img src={"/hamtercocol/next/home26/back.svg"} alt="" />
        </div>
        <p className="h26-en" role="heading" aria-level={2} lang="en" aria-label="Anyone can do anything">{["Anyone", "can do", "Anything"].map((w) => <span key={w}><i />{w} </span>)}</p>
        <div className="h26-go"><button type="button" className="h26-btn" onClick={()=>goTo("h26-courses", false)}>เริ่มเส้นทางของน้อง<Arrow /></button><a className="h26-btn h26-line" href={LINE_URL} target="_blank" rel="noopener">ทัก LINE</a></div>
      </section>
    </>
  );
}
