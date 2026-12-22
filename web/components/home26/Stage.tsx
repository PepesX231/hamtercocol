"use client";
import { useEffect, useRef, useState } from "react";
import { img } from "@/lib/site";

// Competitions: the result is the headline, the photo from that stage is the picture. Point at (or tap) a result to see its stage.
// It moves on by itself until someone takes over. Facts: HANDOFF section 6.
const WON: [string, string, string, string][] = [
  ["ที่ 1 ประเทศ", "NSC 2025", "win-idin.webp", "น้องไอดินกับถ้วยและใบประกาศ NSC 2025"],
  ["แชมป์ทำเกม AI", "Hackathon 2026", "win-bbl-1.webp", "น้องๆ ขึ้นเวทีรับป้าย Winner งาน AI & Robotics Hackathon 2026 ของธนาคารกรุงเทพ และ MIT Media Lab"],
  ["Rising Star", "depa", "win-depa.webp", "น้องๆ รับรางวัล Rising Star Student บนเวที Game Talent Showcase 5"],
  ["ที่ 3", "Hackathon 2026", "win-bbl-3.webp", "น้องๆ ขึ้นเวทีรับป้าย 2nd Runner-up งาน AI & Robotics Hackathon 2026"],
  ["Thailand Game Show", "ไปโชว์เกม", "afo-potato.mp4", "คลิปเกม Potatogame ของน้องธาม"],
];
export function Stage() {
  const root = useRef<HTMLDivElement>(null), clip = useRef<HTMLVideoElement>(null);
  const [at, setAt] = useState(0), [talk, setTalk] = useState(false), [mine, setMine] = useState(false);
  useEffect(() => {
    if (mine || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.4 }); io.observe(root.current!);
    const t = setInterval(() => { if (seen && !document.hidden) setAt((n) => (n + 1) % WON.length); }, 2800);
    return () => { io.disconnect(); clearInterval(t); };
  }, [mine]);
  useEffect(() => { root.current!.querySelectorAll<HTMLVideoElement>("[data-film]").forEach((v) => (WON[at][2] === v.dataset.film ? v.play().catch(() => {}) : v.pause())); if (at) { clip.current?.pause(); setTalk(false); } }, [at]);
  const pick = (i: number) => { setMine(true); setAt(i); };
  return (
    <div className="h26-stage" ref={root}>
      <h2>ขึ้นเวทีจริง</h2>
      <ol>{WON.map(([t, d], i) => <li key={t}><button type="button" aria-pressed={i === at} onClick={() => pick(i)} onPointerMove={(e) => { if (e.pointerType === "mouse" && i !== at && (e.movementX || e.movementY)) pick(i); }}><strong>{t}</strong><span>{d}</span></button></li>)}</ol>
      <div className="h26-shots">
        {WON.map(([t, , src, alt], i) => (
          <figure key={t} data-pic={src.split(".")[0]} data-on={i === at || undefined} aria-hidden={i !== at}>
            {src.endsWith("mp4") ? <video src={img(src)} data-film={src} poster={img(src.replace("mp4", "webp"))} muted loop playsInline preload="none" aria-label={alt} /> : <img src={img(src)} alt={alt} loading="lazy" />}
            {!i && <>
              <video ref={clip} className="h26-talk" src={img("story-nsc.mp4")} hidden={!talk} controls playsInline preload="none" onEnded={() => setTalk(false)} />
              {!talk && <button type="button" className="h26-play" tabIndex={i === at ? 0 : -1} onClick={() => { setMine(true); setTalk(true); clip.current?.play().catch(() => {}); }}>ฟังไอดินเล่า</button>}
            </>}
          </figure>
        ))}
      </div>
    </div>
  );
}
