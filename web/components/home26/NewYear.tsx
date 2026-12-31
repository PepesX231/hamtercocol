"use client";
import { useEffect, useRef, useState } from "react";
import { afterLoader } from "@/lib/afterLoader";

// The team's New Year clip as a pop-up when the page opens (review 30 ธ.ค.; the same clip also stands in 2026 Success Story, Story2026.tsx). Once per visit, silent until
// the visitor asks for sound, and it stops coming after the New Year.
const SRC = "/hamtercocol/next/home26/story2026", UNTIL = Date.parse("2027-01-16T00:00:00+07:00"), KEY = "hh-newyear-2027";
export function NewYear() {
  const box = useRef<HTMLDialogElement>(null), film = useRef<HTMLVideoElement>(null), [open, setOpen] = useState(false), [sound, setSound] = useState(false);
  useEffect(() => {
    if (Date.now() > UNTIL || new URLSearchParams(location.search).has("to")) return;
    try { if (sessionStorage.getItem(KEY)) return; } catch {}
    let timer = 0;
    const off = afterLoader(() => { timer = window.setTimeout(() => {
      if (scrollY > innerHeight * .5 || document.querySelector("dialog[open]")) return; // already reading or watching: leave them alone
      try { sessionStorage.setItem(KEY, "1"); } catch {}
      setOpen(true);
    }, 1200); });
    return () => { off(); clearTimeout(timer); };
  }, []);
  useEffect(() => {
    if (!open) return;
    box.current!.showModal();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) film.current!.play().catch(() => {});
  }, [open]);
  const hear = () => { const v = film.current!; v.muted = sound; if (!sound) v.play().catch(() => {}); setSound(!sound); };
  return (
    <dialog ref={box} className="hh-newyear" aria-label="สวัสดีปีใหม่จาก Hamster Hub" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) box.current!.close(); }}>
      {open && <div>
        <video ref={film} src={SRC + ".mp4"} poster={SRC + ".webp"} muted loop playsInline aria-label="คลิปสวัสดีปีใหม่และขอบคุณสำหรับปี 2026" />
        <button type="button" className="hh-newyear-sound" onClick={hear}>{sound ? "ปิดเสียง" : "เปิดเสียง"}</button>
        <button type="button" className="hh-newyear-x" autoFocus aria-label="ปิด" onClick={() => box.current!.close()}>×</button>
      </div>}
    </dialog>
  );
}
