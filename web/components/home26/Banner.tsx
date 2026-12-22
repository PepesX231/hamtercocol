"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { START } from "@/lib/pathway";
import { img } from "@/lib/site";
import { goTo } from "./goTo";

// The shortcut banner (พี่ไอดิน's outline, first line: "Shortcut Banner คล้าย Apple"): one message, one picture, one button at a time;
// the words underneath choose a banner, and each banner's button goes to its part of the page. It moves on by itself until someone takes over.
// Pictures of works are real. [file, left %, top %, width %, turn deg, depth, phone left %, phone top %, phone width %]
const P = (k: string) => `/hamtercocol/map-app/projects/${k}/poster-m.webp`;
const WORKS: [string, number, number, number, number, number, number, number, number][] = [
  [img("afo-lasthost.mp4"), 1.5, 5, 18, -6, 1.2, -4, 40, 40],
  [P("easytax"), 6, 40, 15, 4, 0.7, 66, 60, 38],
  [img("h26-apocalypis.mp4"), 1, 70, 19, -3, 1.1, -5, 82, 42],
  [img("p-iot.webp"), 25, 60, 7.4, -8, 1.5, 6, 57, 14],
  [img("hole-stressstrike.mp4"), 80.5, 5, 18, 5, 1.2, 64, 41, 40],
  [P("ban-penguin"), 79, 40, 14.5, -4, 0.7, 0, 0, 0],
  [img("p-app.webp"), 64.5, 62, 13, 7, 1.5, 70, 77, 27],
  [img("work-slash-speed.webp"), 80, 70, 18.5, 3, 1.1, 0, 0, 0],
];
const TABS: [string, string][] = [["เริ่มเรียน", "h26-courses"], ["งานแข่ง", "h26-compete"], ["มหาลัย", "h26-uni"], ["ผลงานเด่น", "h26-real"]];

export function Banner() {
  const root = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0), [mine, setMine] = useState(false), [go, setGo] = useState(false);
  const burst = () => {
    const el = root.current!, h = el.querySelector(".h26-ham img")!.getBoundingClientRect(), cx = h.left + h.width / 2, cy = h.top + h.height * 0.55;
    el.querySelectorAll<HTMLElement>(".h26-w").forEach((w, i) => {
      const r = w.getBoundingClientRect(), dx = cx - r.left - r.width / 2, dy = cy - r.top - r.height / 2;
      w.firstElementChild!.animate([{ transform: `translate(${dx}px,${dy}px) scale(.05) rotate(${dx > 0 ? 90 : -90}deg)`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: "none", opacity: 1 }],
        { duration: 900, delay: (i * 5 % 8) * 60, easing: "cubic-bezier(.18,1.2,.35,1)", fill: "backwards" });
    });
  };
  useEffect(() => {
    const el = root.current!, calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const to = new URLSearchParams(location.search).get("to"); // ?to=<section>: the course page's back link
    const late = to ? [300, 1500].map((ms) => setTimeout(() => goTo(to, false), ms)) : [];
    const vids = [...el.querySelectorAll("video")];
    const io = new IntersectionObserver(([e]) => { el.toggleAttribute("data-away", !e.isIntersecting); vids.forEach((v) => (e.isIntersecting && !calm ? v.play().catch(() => {}) : v.pause())); });
    io.observe(el);
    // wait for the loading screen to open
    const t0 = Date.now(), t = setInterval(() => { const l = document.getElementById("hhL"); if (l && getComputedStyle(l).display !== "none" && !l.style.maskImage && Date.now() - t0 < 9000) return; clearInterval(t); setGo(true); if (!calm) burst(); }, 60);
    let raf = 0;
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse" || raf || calm) return; raf = requestAnimationFrame(() => { raf = 0; el.style.setProperty("--mx", `${(e.clientX / innerWidth - 0.5) * -22}px`); el.style.setProperty("--my", `${(e.clientY / innerHeight - 0.5) * -16}px`); }); };
    el.addEventListener("pointermove", move);
    return () => { late.forEach(clearTimeout); clearInterval(t); cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener("pointermove", move); };
  }, []);
  useEffect(() => {
    if (mine || !go || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => { if (!root.current!.hasAttribute("data-away") && !document.hidden) setAt((n) => (n + 1) % TABS.length); }, at ? 5000 : 7000);
    return () => clearTimeout(t);
  }, [at, mine, go]);
  const pick = (n: number) => { setMine(true); setAt((n + TABS.length) % TABS.length); };
  const x0 = useRef(0);
  const slide = (n: number, body: ReactNode, cls = "h26-side") => <div className={`h26-bn ${cls}`} data-on={at === n || undefined} inert={at !== n} role="group" aria-label={TABS[n][0]}>{body}</div>;
  const words = (n: number, h: [string, string], p: string, cta: string) => (
    <div><h2><span>{h[0]}</span> <span>{h[1]}</span></h2><p>{p}</p><button type="button" className="h26-btn" onClick={() => goTo(TABS[n][1])}>{cta}</button></div>
  );
  return (
    <section className="h26-banner" ref={root} data-go={go || undefined} onTouchStart={(e) => { x0.current = e.touches[0].clientX; }} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - x0.current; if (Math.abs(d) > 60) pick(at - Math.sign(d)); }}>
      <div className="h26-bns">
        {slide(0, <>
          <div className="h26-ws" role="img" aria-label="ผลงานจริงของน้องๆ เกม เว็บ แอป และอุปกรณ์ IoT">
            {WORKS.map(([src, x, y, w, r, z, px, py, pw]) => (
              <div key={src} className="h26-w" data-cut={src.includes("/p-") || undefined} data-pc={!pw || undefined} style={{ "--x": `${x}%`, "--y": `${y}%`, "--w": `${w}%`, "--r": `${r}deg`, "--z": z, "--px": `${px}%`, "--py": `${py}%`, "--pw": `${pw}%` } as React.CSSProperties}>
                <span>{src.endsWith("mp4") ? <video src={src} muted loop playsInline preload="auto" /> : <img src={src} alt="" />}</span>
              </div>
            ))}
          </div>
          <h1><span>จากเด็กที่ชอบเล่น</span> <span>เป็นเด็กที่สร้างได้</span></h1>
          <p>สอนทำเกม เว็บ แอป IoT จนมีผลงานของตัวเอง</p>
          <div className="h26-go"><a className="h26-btn" href={START("free")}>ลองฟรี</a><button type="button" className="h26-btn h26-alt" onClick={() => goTo("h26-courses")}>ดูเส้นทาง</button></div>
          <button className="h26-ham" type="button" aria-label="กดให้ผลงานพุ่งออกมาอีก" onClick={burst}><img src={img("n-gamer.webp")} alt="" /></button>
        </>, "h26-first")}
        {slide(1, <>{words(1, ["แข่งจริง", "ได้รางวัลจริง"], "เด็กของเราขึ้นรับรางวัลมาแล้วหลายเวที", "ดูงานแข่ง")}<img src={img("win-bbl-1.webp")} alt="น้องๆ ขึ้นเวทีรับป้าย Winner งาน AI & Robotics Hackathon 2026" /></>)}
        {slide(2, <>{words(2, ["ติดมหาลัย", "ด้วยผลงานตัวเอง"], "จุฬาฯ มหิดล ลาดกระบัง เกษตรฯ", "ดูรุ่นพี่")}<div className="h26-fan">{[13, 6, 1, 11].map((n) => <img key={n} src={img(`dek69-${n}.webp`)} alt={`รุ่นพี่ที่ติดมหาลัย คนที่ ${n}`} />)}</div></>)}
        {slide(3, <>{words(3, ["เกมของเด็ก", "ได้เงิน 2 แสน"], "น้องฟาร์ ชนะเวที depa 2026", "ดูผลงานเด่น")}<video className="h26-big" src={img("h26-apocalypis.mp4")} poster={img("h26-apocalypis.webp")} muted loop playsInline preload="none" aria-label="คลิปเกม Apocalypis Building ของน้องฟาร์" /></>)}
      </div>
      <div className="h26-tabs">{TABS.map(([t], i) => <button key={t} type="button" aria-pressed={i === at} onClick={() => pick(i)}>{t}</button>)}</div>
    </section>
  );
}
