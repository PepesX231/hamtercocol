"use client";
import { useEffect, useRef, useState } from "react";
import { START } from "@/lib/pathway";
import { Arrow } from "./Arrow";
import { InView } from "./InView";

// Two camps of the same weight, two cards of the same size (owner, 3 ม.ค.: "2 อันนี้น่าจะสำคัญพอๆกัน"). Each is a short trailer of games by our own students behind one big word that never moves:
// "สร้างเกม" = Save The (real)World by Pun, กร, อัด, ปลื้ม: the robot, the arena, the sword goes up before the red gate. "Roblox" = the two heroes of The Last Host (เข้ารอบชิง NSC) in their neon gate, Slap Shot in between.
// The words are in the pictures, so that the sword and the heads pass before them; the h3 keeps them for readers. dev/hero3d/camp.sh makes camp/poster* and camp/roblox*.
// On a phone the cards are one row that slides sideways: the next one shows its edge, the row nudges once, an arrow moves it.
// Facts: hamsterhub.co/aib and lib/pathway.ts; the Roblox camp is one week, 11 to 17 ม.ค. (เก้น, 3 ม.ค.). Prices 190 and 990: the owner, 1 and 3 ม.ค. 2570.
const art = "/hamtercocol/next/home26/camp/";
export function Camps() {
  const row = useRef<HTMLDivElement>(null), [end, setEnd] = useState(false);
  const nudge = useRef(0), calm = () => { clearTimeout(nudge.current); row.current!.style.scrollSnapType = ""; }; // a finger or the arrow ends the nudge
  const go = () => { const r = row.current!; calm(); r.scrollTo({ left: end ? 0 : r.scrollWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  useEffect(() => {
    const r = row.current!, see = () => setEnd(r.scrollLeft > (r.scrollWidth - r.clientWidth) / 2 && r.scrollWidth > r.clientWidth + 4);
    r.addEventListener("scroll", see, { passive: true }); r.addEventListener("touchstart", calm, { passive: true });
    // once, when it is in full view: a small nudge that says there is more to the side
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); if (r.scrollWidth < r.clientWidth + 4 || r.scrollLeft || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      nudge.current = window.setTimeout(() => { if (r.scrollLeft) return; r.style.scrollSnapType = "none"; r.scrollTo({ left: 64, behavior: "smooth" }); nudge.current = window.setTimeout(() => { if (r.scrollLeft < 90) r.scrollTo({ left: 0, behavior: "smooth" }); nudge.current = window.setTimeout(() => { r.style.scrollSnapType = ""; }, 500); }, 520); }, 700); }, { threshold: .8 });
    io.observe(r); return () => { io.disconnect(); clearTimeout(nudge.current); r.removeEventListener("scroll", see); r.removeEventListener("touchstart", calm); };
  }, []);
  return (
    <div className="hh-rail">
    <div className="hh-camps" ref={row}>
      <a data-float="" className="hh-camp hh-camp-game" href="https://www.hamsterhub.co/aib">
        <picture><source media="(min-width:1240px)" srcSet={art + "poster.webp"} /><img src={art + "poster-m.webp"} alt="" loading="lazy" decoding="async" /></picture>
        <InView src={art + "poster.mp4"} phone={art + "poster-m.mp4"} />
        <small>Path of AI Battlefield</small>
        <h3><b>สร้างเกม</b>ใน 2 สัปดาห์</h3>
        <p>ไม่เคยทำเกมก็มาได้</p>
        <p className="hh-camp-price">190 บาท <span className="nw">28 ธ.ค. ถึง 8 ม.ค.</span></p>
        <span className="hh-camp-out" aria-hidden="true">ดูแคมป์<svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" /></svg></span>
      </a>
      <a data-float="" className="hh-camp hh-camp-rbx" href={START("roblox")}>
        <picture><source media="(min-width:1240px)" srcSet={art + "roblox.webp"} /><img src={art + "roblox-m.webp"} alt="" loading="lazy" decoding="async" /></picture>
        <InView src={art + "roblox.mp4"} phone={art + "roblox-m.mp4"} />
        <small>Roblox Studio</small>
        <h3><b>Roblox</b>ทำเกมใน 1 สัปดาห์</h3>
        <p>ชวนเพื่อนเข้ามาเล่นได้จริง</p>
        <p className="hh-camp-price">990 บาท <span className="nw">11 ถึง 17 ม.ค.</span></p>
        <span className="hh-camp-out" aria-hidden="true">ดูแคมป์<svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" /></svg></span>
      </a>
    </div>
    <button type="button" className="hh-rail-go" data-end={end || undefined} aria-label={end ? "กลับไปแคมป์สร้างเกม" : "ดูแคมป์ถัดไป"} onClick={go}><Arrow back={end} /></button>
    </div>
  );
}
