"use client";
import { useEffect, useRef, useState } from "react";

// Mo's whole story in a window, with sound, and when it ends the team's New Year film goes on by itself (owner, 1 ม.ค.). It opens only when the visitor presses 2026 Success Story (31 ธ.ค., เก้น: Mo's clip takes the place of the thank-you clip there).
const ART = "/hamtercocol/next/home26/";
export function NewYear() {
  const box = useRef<HTMLDialogElement>(null), film = useRef<HTMLVideoElement>(null), [open, setOpen] = useState(false), [next, setNext] = useState(false);
  useEffect(() => { const ask = () => setOpen(true); addEventListener("hh-newyear", ask); return () => removeEventListener("hh-newyear", ask); }, []);
  useEffect(() => { if (!open) return; if (!box.current!.open) box.current!.showModal(); film.current!.play().catch(() => {}); }, [open, next]);
  return (
    <dialog ref={box} className="hh-newyear" data-tall={next || undefined} aria-label="Success Story เรื่องของโม" onClose={() => { setOpen(false); setNext(false); }} onClick={(e) => { if (e.target === e.currentTarget) box.current!.close(); }}>
      {open && <div>
        <video ref={film} src={ART + (next ? "story2026.mp4" : "mo-960.mp4")} poster={next ? undefined : ART + "world/mo.webp"} controls playsInline aria-label={next ? "สวัสดีปีใหม่จาก Hamster Hub" : "เรื่องของโม"} onEnded={() => setNext(true)} />
        <button type="button" className="hh-newyear-x" autoFocus aria-label="ปิด" onClick={() => box.current!.close()}>×</button>
      </div>}
    </dialog>
  );
}
