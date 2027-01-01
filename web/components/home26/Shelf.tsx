"use client";
import { useEffect, useRef, useState } from "react";
import { START } from "@/lib/pathway";
import { img } from "@/lib/site";
import { Arrow } from "./Arrow";

// Universities: seniors' covers standing like portfolios, the visitor's own orange one in the middle and it stays there until somebody moves it (owner, 31 ธ.ค.: "มันต้องขึ้นอันนี้ค้างไว้ เด็ก69"), a real senior on both sides.
// Only as many covers stand there as fit whole: none is cut by the edge of the screen (fit).
// posters in an order that mixes the universities
const WALL = [6, 13, 11, 9, 14, 5, 7, 1, 0, 16, 2, 12, 8, 15, 4, 10, 17, 3];
// What the posters say in small print, large enough to read (เก้น, 1 ม.ค.: "รูปรุ่นพี่ที่ติดมหาลัยอ่านยาก ติดคณะอะไรก็ไปเล็กๆ อยู่ขวาล่าง"): university, seal, name, course. A cover further back shows only its university, the face and the seal, all of them inside the part that can be seen.
const UNI = { k: ["สจล.", "kmitl", "#a8481f"], c: ["จุฬาฯ", "cu", "#cf4f86"], a: ["เกษตร", "ku", "#0b6a50"], m: ["มหิดล", "mu", "#1c3f94"] } as const;
const COM = "วิทยาการ คอมพิวเตอร์", ENG = "วิศวกรรม คอมพิวเตอร์", CEDT = "วิศวกรรมคอมพิวเตอร์ และเทคโนโลยีดิจิทัล";
const WHO: [keyof typeof UNI, string, string][] = [["k", "", ""], ["k", "ปลื้ม", "สถิติประยุกต์และ การวิเคราะห์ข้อมูล"], ["k", "มินนี่", "เทคโนโลยีสิ่งแวดล้อม และการจัดการอย่างยั่งยืน"], ["k", "ดา", ENG], ["k", "เบสท์", COM], ["k", "แมนยู", COM], ["c", "ต้นกล้า", CEDT], ["c", "ไอซ์", CEDT], ["c", "เฟิร์ส", CEDT], ["c", "มิคกี้", CEDT], ["c", "จุ๊บ", CEDT],
  ["a", "จุนกิ", COM], ["a", "ปังย่า", COM], ["m", "อาร์ม", ENG], ["m", "มิก", ENG], ["m", "เช", ENG], ["m", "ปิ่นโต", ENG], ["m", "ไอซ์", ENG]];
const art = (n: string) => `/hamtercocol/next/home26/shelf/${n}.webp`;
export function Shelf() {
  const [at, setAt] = useState(8), [fit, setFit] = useState(1), drag = useRef(0), box = useRef<HTMLDivElement>(null), big = useRef<HTMLDialogElement>(null), [open, setOpen] = useState(0);
  const N = WALL.length, go = (n: number) => setAt(((n % N) + N) % N);
  useEffect(() => { // the covers open out from the middle when they come into view
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { box.current!.dataset.go = ""; io.disconnect(); } }, { threshold: 0.35 });
    io.observe(box.current!);
    // how far each further cover reaches, measured from the places in premiere.css
    const ro = new ResizeObserver(([e]) => { const w = e.contentRect.width, b = (box.current!.firstElementChild as HTMLElement).offsetWidth; setFit(Math.max(1, Math.min(8, Math.floor(innerWidth <= 860 ? (innerWidth / 2 / b - .5) / .28 : (Math.min(innerWidth, w * 1.2) / 2 / b - .93) / .36)))); });
    ro.observe(box.current!); return () => { io.disconnect(); ro.disconnect(); };
  }, []);
  return (
    <>
      <div className="h26-shelf" ref={box} onPointerDown={(e) => { drag.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - drag.current; if (Math.abs(d) > 40) go(at - Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / 120))); }}>
        {WALL.map((n, i) => {
          // the covers stand in a ring, so there is always a full row on both sides
          const d = ((i - at + N + N / 2) % N) - N / 2, s = { "--d": d, "--s": Math.sign(d), "--a": Math.abs(d), zIndex: 30 - Math.abs(d) } as React.CSSProperties;
          const [u, name, course] = WHO[n], [uni, seal, color] = UNI[u];
          return n
            ? <button key={n} type="button" className="h26-book" data-end={Math.abs(d) > fit || undefined} style={{ ...s, background: color }} aria-label={`${name} ${course} ${uni}`} aria-current={!d || undefined} data-near={Math.abs(d) === 1 ? (d > 0 ? "r" : "l") : undefined} onClick={(e) => { if (d) go(i); else if (!e.detail || Math.abs(e.clientX - drag.current) < 10) { setOpen(n); big.current?.showModal(); } }}><img className="bk-who" src={art(`s${n}`)} width={375} height={192} alt="" loading="lazy" draggable={false} /><span><b>{uni}</b><strong data-long={course.length > 40 || undefined}>{course.split(" ").map((w, j) => <i key={j}>{w}</i>)}</strong><small>{name}</small></span><img className="bk-seal" data-u={u} src={art(seal)} alt="" loading="lazy" draggable={false} /></button>
            : <a key="own" className="h26-book h26-own" data-end={Math.abs(d) > fit || undefined} style={s} href={START("free")} aria-current={!d || undefined} draggable={false} onClick={(e) => { if (d) { e.preventDefault(); go(i); } }}><b>PORTFOLIO</b><img src={img("cs-uni.webp")} alt="" draggable={false} /><strong>เด็ก 69</strong></a>;
        })}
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
