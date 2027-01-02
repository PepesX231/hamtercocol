"use client";
import { say } from "@/lib/back";
import { useEffect, useRef, useState } from "react";

// The two films of 2026 in one window (owner, 1 ม.ค.: after the first nobody knew there was a second, and closed it): the film large, both of them in sight beside it, the one that plays marked, the other one press away. When a film ends the next goes on by itself.
// It opens only when the visitor presses 2026 Success Story (31 ธ.ค., เก้น: Mo's clip takes the place of the thank-you clip there).
const ART = "/hamtercocol/next/home26/";
// Mo's film is told as a game and shows his level all the way; the same levels stand under it and lead to their place in the film (owner, 2 ม.ค.: "ทำ UI ให้มันเท่ๆ"). Words and numbers are the film's own.
const LEVELS: [number, string, string][] = [[3.6, "1", "เด็กกากา"], [26.5, "10", "ชาวค่าย"], [34.6, "40", "เด็กทำเกม"], [41, "70", "สายพอร์ต"], [92.5, "97", "ร่างทอง!"], [101.6, "99", "นิสิตวิศวะคอมฯ"], [140.6, "1", "สายสตาร์ทอัพ"]], END = 153;
const FILMS = [
  { src: "mo-720.mp4", phone: "mo-540.mp4", pic: "world/mo.webp", name: "เรื่องของโม", time: "2:33" },
  { src: "story2026.mp4", pic: "world/ny.webp", name: "สวัสดีปีใหม่จากพวกเรา", time: "0:55", tall: true },
];
export function NewYear() {
  const box = useRef<HTMLDialogElement>(null), film = useRef<HTMLVideoElement>(null), [open, setOpen] = useState(false), [at, setAt] = useState(0), [over, setOver] = useState(false), [lv, setLv] = useState(0), bar = useRef<HTMLDivElement>(null);
  useEffect(() => { const ask = () => { setAt(0); setOver(false); setOpen(true); }; addEventListener("hh-newyear", ask); return () => removeEventListener("hh-newyear", ask); }, []);
  useEffect(() => say("film", open ? 1 : 0, () => box.current?.close()), [open]);
  useEffect(() => { if (!open) return; if (!box.current!.open) box.current!.showModal(); film.current!.play().catch(() => {}); }, [open, at]);
  const tick = () => { const t = film.current!.currentTime, n = Math.max(0, LEVELS.findLastIndex(([s]) => t >= s - .15)); setLv(n); const a = n ? LEVELS[n][0] : 0, b = LEVELS[n + 1]?.[0] ?? END; bar.current?.style.setProperty("--at", ((n + Math.min(1, Math.max(0, (t - a) / (b - a)))) / LEVELS.length).toFixed(4)); };
  const shut = () => box.current!.close(), play = (i: number) => { setOver(false); if (i === at) { film.current!.currentTime = 0; film.current!.play().catch(() => {}); } else setAt(i); };
  return (
    <dialog ref={box} className="hh-newyear" data-tall={FILMS[at].tall || undefined} aria-label="2026 Success Story" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) shut(); }}>
      {open && <div>
        <video key={at} ref={film} src={ART + (innerWidth < 700 && FILMS[at].phone || FILMS[at].src)} poster={ART + FILMS[at].pic} controls playsInline aria-label={FILMS[at].name} onPlay={() => setOver(false)} onTimeUpdate={at ? undefined : tick} onSeeking={at ? undefined : tick} onEnded={() => { if (at + 1 < FILMS.length) setAt(at + 1); else setOver(true); }} />
        <aside>
          <h2>2026 Success Story</h2>
          <ol>{FILMS.map((f, i) => <li key={f.src}><button type="button" aria-current={i === at || undefined} onClick={() => play(i)}>
            <span><img src={ART + f.pic} alt="" /><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4 20 12 7 20Z" fill="currentColor" /></svg></span>
            <b>{f.name}</b><small>{i === at ? (over ? "ดูอีกครั้ง" : "กำลังเล่น") : i === at + 1 ? `ถัดไป · ${f.time}` : f.time}</small>
          </button></li>)}</ol>
        </aside>
        {at === 0 && <div className="ny-lv" ref={bar}><i aria-hidden="true" />{LEVELS.map(([t, n, name], i) => <button key={t} type="button" aria-current={i === lv || undefined} data-past={i < lv || undefined} aria-label={`ดูตอน LV.${n} ${name}`} onClick={() => { const v = film.current!; v.currentTime = t; v.play().catch(() => {}); }}><b data-new={i === 6 || undefined}><small>LV.</small>{n}{i === 6 && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1.8 3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6l-6.3 3.6 1.5-7.1L1.8 9.2 9 8.4z" /></svg>}</b><span>{name}</span></button>)}</div>}
        <button type="button" className="hh-newyear-x" aria-label="ปิด" onClick={shut}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg></button>
      </div>}
    </dialog>
  );
}
