"use client";
import { useEffect, useRef, useState } from "react";

// The two films of 2026 in one window (owner, 1 ม.ค.: after the first nobody knew there was a second, and closed it): the film large, both of them in sight beside it, the one that plays marked, the other one press away. When a film ends the next goes on by itself.
// It opens only when the visitor presses 2026 Success Story (31 ธ.ค., เก้น: Mo's clip takes the place of the thank-you clip there).
const ART = "/hamtercocol/next/home26/";
const FILMS = [
  { src: "mo-720.mp4", phone: "mo-540.mp4", pic: "world/mo.webp", name: "เรื่องของโม", time: "2:33" },
  { src: "story2026.mp4", pic: "world/ny.webp", name: "สวัสดีปีใหม่จากพวกเรา", time: "0:55", tall: true },
];
export function NewYear() {
  const box = useRef<HTMLDialogElement>(null), film = useRef<HTMLVideoElement>(null), [open, setOpen] = useState(false), [at, setAt] = useState(0), [over, setOver] = useState(false);
  useEffect(() => { const ask = () => { setAt(0); setOver(false); setOpen(true); }; addEventListener("hh-newyear", ask); return () => removeEventListener("hh-newyear", ask); }, []);
  useEffect(() => { if (!open) return; if (!box.current!.open) box.current!.showModal(); film.current!.play().catch(() => {}); }, [open, at]);
  const shut = () => box.current!.close(), play = (i: number) => { setOver(false); if (i === at) { film.current!.currentTime = 0; film.current!.play().catch(() => {}); } else setAt(i); };
  return (
    <dialog ref={box} className="hh-newyear" data-tall={FILMS[at].tall || undefined} aria-label="2026 Success Story" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) shut(); }}>
      {open && <div>
        <video key={at} ref={film} src={ART + (innerWidth < 700 && FILMS[at].phone || FILMS[at].src)} poster={ART + FILMS[at].pic} controls playsInline aria-label={FILMS[at].name} onPlay={() => setOver(false)} onEnded={() => { if (at + 1 < FILMS.length) setAt(at + 1); else setOver(true); }} />
        <aside>
          <h2>2026 Success Story</h2>
          <ol>{FILMS.map((f, i) => <li key={f.src}><button type="button" aria-current={i === at || undefined} onClick={() => play(i)}>
            <span><img src={ART + f.pic} alt="" /><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4 20 12 7 20Z" fill="currentColor" /></svg></span>
            <b>{f.name}</b><small>{i === at ? (over ? "ดูอีกครั้ง" : "กำลังเล่น") : i === at + 1 ? `ถัดไป · ${f.time}` : f.time}</small>
          </button></li>)}</ol>
        </aside>
        <button type="button" className="hh-newyear-x" aria-label="ปิด" onClick={shut}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg></button>
      </div>}
    </dialog>
  );
}
