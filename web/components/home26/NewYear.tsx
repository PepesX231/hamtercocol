"use client";
import { useEffect, useRef, useState } from "react";

// The team's New Year clip in a window, with sound. It opens only when the visitor presses 2026 Success Story (owner, 31 ธ.ค.: it came up by itself when the
// page opened and people did not know what it was).
const SRC = "/hamtercocol/next/home26/story2026";
export function NewYear() {
  const box = useRef<HTMLDialogElement>(null), film = useRef<HTMLVideoElement>(null), [open, setOpen] = useState(false), [sound, setSound] = useState(false), loud = useRef(false);
  useEffect(() => {
    const ask = () => { loud.current = true; setSound(true); setOpen(true); };
    addEventListener("hh-newyear", ask); return () => removeEventListener("hh-newyear", ask);
  }, []);
  useEffect(() => {
    if (!open) return;
    box.current!.showModal(); film.current!.muted = !loud.current;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) film.current!.play().catch(() => {}); else if (loud.current) film.current!.play().catch(() => {});
  }, [open]);
  const hear = () => { const v = film.current!; v.muted = sound; if (!sound) v.play().catch(() => {}); setSound(!sound); };
  return (
    <dialog ref={box} className="hh-newyear" aria-label="สวัสดีปีใหม่จาก Hamster Hub" onClose={() => { setOpen(false); setSound(false); loud.current = false; }} onClick={(e) => { if (e.target === e.currentTarget) box.current!.close(); }}>
      {open && <div>
        <video ref={film} src={SRC + ".mp4"} poster={SRC + ".webp"} muted loop playsInline aria-label="คลิปสวัสดีปีใหม่และขอบคุณสำหรับปี 2026" />
        <button type="button" className="hh-newyear-sound" onClick={hear}>{sound ? "ปิดเสียง" : "เปิดเสียง"}</button>
        <button type="button" className="hh-newyear-x" autoFocus aria-label="ปิด" onClick={() => box.current!.close()}>×</button>
      </div>}
    </dialog>
  );
}
