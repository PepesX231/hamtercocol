"use client";
import { useEffect, useRef, useState } from "react";
import { START } from "@/lib/pathway";
import { img } from "@/lib/site";
import { Arrow } from "./Arrow";
import { Ham } from "@/components/home26/Life";

// Universities: seniors' covers standing like portfolios, a real senior in the middle first (31 ธ.ค.: students and parents both looked for a face), the visitor's own orange one right beside.
// posters in an order that mixes the universities
const WALL = [6, 13, 1, 11, 9, 14, 5, 7, 0, 16, 2, 12, 8, 15, 4, 10, 17, 3];
export function Shelf() {
  const [at, setAt] = useState(9), drag = useRef(0), box = useRef<HTMLDivElement>(null), big = useRef<HTMLDialogElement>(null), [open, setOpen] = useState(0);
  const N = WALL.length, go = (n: number) => setAt(((n % N) + N) % N);
  useEffect(() => { // the covers open out from the middle when they come into view
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { box.current!.dataset.go = ""; io.disconnect(); } }, { threshold: 0.35 });
    io.observe(box.current!); return () => io.disconnect();
  }, []);
  return (
    <>
      <div className="h26-shelf" ref={box} onPointerDown={(e) => { drag.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - drag.current; if (Math.abs(d) > 40) go(at - Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / 120))); }}>
        {WALL.map((n, i) => {
          // the covers stand in a ring, so there is always a full row on both sides
          const d = ((i - at + N + N / 2) % N) - N / 2, s = { "--d": d, "--s": Math.sign(d), "--a": Math.abs(d), zIndex: 30 - Math.abs(d) } as React.CSSProperties;
          return n
            ? <button key={n} type="button" className="h26-book" data-end={Math.abs(d) > 7 || undefined} style={s} aria-label={`รุ่นพี่ที่ติดมหาลัย คนที่ ${n}`} aria-current={!d || undefined} onClick={(e) => { if (d) go(i); else if (!e.detail || Math.abs(e.clientX - drag.current) < 10) { setOpen(n); big.current?.showModal(); } }}><img src={img(`dek69-${n}.webp`)} alt="" loading="lazy" draggable={false} /></button>
            : <a key="own" className="h26-book h26-own" data-end={Math.abs(d) > 7 || undefined} style={s} href={START("free")} aria-current={!d || undefined} draggable={false} onClick={(e) => { if (d) { e.preventDefault(); go(i); } }}><b>PORTFOLIO</b><img src={img("cs-uni.webp")} alt="" draggable={false} /><strong>เด็ก 69</strong></a>;
        })}
        <Ham key={"ham" + at} who="grad" />
      </div>
      {/* the cover in the middle opens large, so the faculty and the name can be read */}
      <dialog ref={big} className="hh-cover" aria-label="รุ่นพี่ที่ติดมหาลัย" onClick={() => big.current?.close()} onClose={() => { setOpen(0); (document.activeElement as HTMLElement | null)?.blur(); }}>
        {open > 0 && <img src={img(`dek69-${open}.webp`)} alt="" />}
        <button type="button" autoFocus aria-label="ปิด">×</button>
      </dialog>
      <div className="h26-arrows">
        <button type="button" aria-label="ก่อนหน้า" onClick={() => go(at - 1)}><Arrow back /></button>
        <button type="button" aria-label="ถัดไป" onClick={() => go(at + 1)}><Arrow /></button>
      </div>
    </>
  );
}
