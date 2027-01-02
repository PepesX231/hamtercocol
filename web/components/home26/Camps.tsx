"use client";
import { useEffect, useRef, useState } from "react";
import { START } from "@/lib/pathway";
import { Arrow } from "./Arrow";
import { InView } from "./InView";

// Two product cards (owner, 30 ธ.ค.). The game card: the robot stands in front of its own game being played (owner, 31 ธ.ค.: only the clip behind it, no console or other
// decoration, and words on plain ground, never on the picture). camp/play.mp4 = the fight in Save The (real)World by Pun, กร, อัด, ปลื้ม, from hero.mp4 of the camp's page; robot.webp = dev/hero3d/robot.py.
// The web camp follows his ref pin.it/8vcSYy8Fl: white, one huge black word cut by the edges, a parcel and the shop itself on a phone (dev/hero3d/shop; the two blurred shapes went on 1 ม.ค.).
// On a phone the cards are one row that slides sideways: the next one shows its edge, the row nudges once, an arrow moves it.
// Facts: hamsterhub.co/aib and lib/pathway.ts (the web camp has no class dates yet). Prices 190 and 590: the owner, 1 ม.ค. 2570.
const art = "/hamtercocol/next/home26/camp/";
export function Camps() {
  const row = useRef<HTMLDivElement>(null), [end, setEnd] = useState(false);
  const go = () => { const r = row.current!; r.scrollTo({ left: end ? 0 : r.scrollWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  useEffect(() => {
    const r = row.current!, see = () => setEnd(r.scrollLeft > (r.scrollWidth - r.clientWidth) / 2 && r.scrollWidth > r.clientWidth + 4);
    r.addEventListener("scroll", see, { passive: true });
    let t = 0; // once, when it is in full view: a small nudge that says there is more to the side
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); if (r.scrollWidth < r.clientWidth + 4 || r.scrollLeft || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      t = window.setTimeout(() => { if (r.scrollLeft) return; r.style.scrollSnapType = "none"; r.scrollTo({ left: 64, behavior: "smooth" }); t = window.setTimeout(() => { if (r.scrollLeft < 90) r.scrollTo({ left: 0, behavior: "smooth" }); t = window.setTimeout(() => { r.style.scrollSnapType = ""; }, 500); }, 520); }, 700); }, { threshold: .8 });
    io.observe(r); return () => { io.disconnect(); clearTimeout(t); r.removeEventListener("scroll", see); };
  }, []);
  return (
    <div className="hh-rail">
    <div className="hh-camps" ref={row}>
      <a data-float="" className="hh-camp hh-camp-game" href="https://www.hamsterhub.co/aib">
        <InView src={art + "play.mp4"} phone={art + "play-m.mp4"} poster={art + "play.webp"} />
        <picture><source type="image/avif" srcSet={art + "robot-2.avif"} /><img className="hh-robot" src={art + "robot-2.webp"} alt="" loading="lazy" width={903} height={675} /></picture>
        <small>Path of AI Battlefield</small>
        <h3>สร้างเกมใน 2 สัปดาห์</h3>
        <p>ไม่เคยทำเกมก็มาได้</p>
        <p className="hh-camp-price">190 บาท <span className="nw">28 ธ.ค. ถึง 8 ม.ค.</span></p>
        <span className="hh-camp-out" aria-hidden="true">ดูแคมป์<svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" /></svg></span>
      </a>
      <a data-float="" className="hh-camp hh-camp-web" href={START("web")}>
        <h3><b>ร้าน</b>ออนไลน์<span>ของตัวเอง</span></h3>
        <p className="hh-camp-price">590 บาท</p>
        <span className="hh-camp-out" aria-hidden="true">ดูแคมป์<svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" /></svg></span>
        {(["orange", "phone"] as const).map((n) => <i key={n} className={"hh-shop-" + n}><img src={art + n + ".webp"} alt="" loading="lazy" /></i>)}
      </a>
    </div>
    <button type="button" className="hh-rail-go" data-end={end || undefined} aria-label={end ? "กลับไปแคมป์สร้างเกม" : "ดูแคมป์ถัดไป"} onClick={go}><Arrow back={end} /></button>
    </div>
  );
}
