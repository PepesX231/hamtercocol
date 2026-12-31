"use client";
import { useEffect, useRef, useState } from "react";

// Mo's whole story in a window, with sound. It opens only when the visitor presses 2026 Success Story (31 ธ.ค., เก้น: Mo's clip takes the place of the thank-you clip there).
const ART = "/hamtercocol/next/home26/";
export function NewYear() {
  const box = useRef<HTMLDialogElement>(null), film = useRef<HTMLVideoElement>(null), [open, setOpen] = useState(false);
  useEffect(() => { const ask = () => setOpen(true); addEventListener("hh-newyear", ask); return () => removeEventListener("hh-newyear", ask); }, []);
  useEffect(() => { if (open) { box.current!.showModal(); film.current!.play().catch(() => {}); } }, [open]);
  return (
    <dialog ref={box} className="hh-newyear" aria-label="Success Story เรื่องของโม" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) box.current!.close(); }}>
      {open && <div>
        <video ref={film} src={ART + "mo-960.mp4"} poster={ART + "world/mo.webp"} controls playsInline aria-label="เรื่องของโม" />
        <button type="button" className="hh-newyear-x" autoFocus aria-label="ปิด" onClick={() => box.current!.close()}>×</button>
      </div>}
    </dialog>
  );
}
