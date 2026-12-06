"use client";

import { useEffect, useRef, useState } from "react";
import { img } from "@/lib/site";
import { KICK } from "@/lib/map";

/*
 * AI KICKSTARTER 3 banner (owner 6 ธ.ค.: the newest activity needs a new banner; Portfolio Camp ended 6 ธ.ค.).
 * Built on what banner research agrees on: one message (ทำผลงานเกมหรือเว็บใน 3 วัน), a clear order (headline, then the
 * real work as proof, then the button), few words, the button says what happens and uses the camp page's own words, and it
 * is drawn in the camp's paper-collage look so it reads as part of the page rather than an ad (NN/g banner blindness).
 * One moving idea only: the word in the headline and the matching picture swap together (เกม ⇄ เว็บ).
 * Pictures are real work from the camp page (COMMAND SELECT and friends' games, Hamster Hub camp sites).
 */
const WORDS = ["เกม", "เว็บ"] as const;

export function KickBanner() {
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!seen || held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((k) => (k + 1) % WORDS.length), 2800);
    return () => window.clearInterval(t);
  }, [seen, held]);

  return (
    <div ref={box} className="kk" data-pick={WORDS[i] === "เกม" ? "game" : "web"} data-seen={seen || undefined}>
      <div className="kk-copy">
        <p className="kk-name" aria-label={KICK.name}>
          {"AI KICKSTARTER".split("").map((c, k) => (c === " " ? <i key={k} /> : <b key={k} aria-hidden="true">{c}</b>))}
          <b className="kk-3" aria-hidden="true">3</b>
        </p>
        <h2 id="join-h" className="kk-h">
          ทำผลงาน
          <span className="kk-w" aria-label="เกม หรือ เว็บ">
            {WORDS.map((w, k) => <span key={w} aria-hidden="true" data-on={k === i || undefined}>{w}</span>)}
          </span>
          <br />ใน 3 วัน
        </h2>
        <p className="kk-when"><span>{KICK.when}</span><span>{KICK.where}</span></p>
        <div className="kk-cta">
          <a className="cp-btn" href={KICK.apply} target="_blank" rel="noopener">
            <span className="cp-btn-t">สมัครค่าย</span>
            <span className="cp-btn-p">{KICK.price}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
          </a>
          <a className="kk-more" href={KICK.page} target="_blank" rel="noopener">ดูรายละเอียดค่าย</a>
        </div>
      </div>

      <div className="kk-art" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
        <button type="button" className="kk-pic kk-game" onClick={() => setI(0)} aria-pressed={i === 0}>
          <span className="kk-tag">สายเกม</span>
          <img src={img("kk-game.webp")} alt="ผลงานเกมจริงของน้อง เช่น COMMAND SELECT และ DRACO ORBIS" />
        </button>
        <span className="kk-or" aria-hidden="true">หรือ</span>
        <button type="button" className="kk-pic kk-web" onClick={() => setI(1)} aria-pressed={i === 1}>
          <span className="kk-tag">สายเว็บ</span>
          <img src={img("kk-web.webp")} alt="ผลงานเว็บจริง เช่น เว็บค่ายของ Hamster Hub" />
        </button>
      </div>
    </div>
  );
}
