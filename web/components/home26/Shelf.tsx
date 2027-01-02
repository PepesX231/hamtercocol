"use client";
import { useEffect, useRef, useState } from "react";
import { START } from "@/lib/pathway";
import { Arrow } from "./Arrow";
import { Grad } from "./Grad";

// Universities: seniors' covers standing like portfolios, the visitor's own orange one in the middle and it stays there until somebody moves it (owner, 31 ธ.ค.: "มันต้องขึ้นอันนี้ค้างไว้ เด็ก69"), a real senior on both sides.
// The row runs on past both edges of the screen (owner, 1 ม.ค.: "ให้มันสุดขอบซ้ายและขวาเลย"); those nobody sees are put away (fit).
// 5 (แมนยู) left the wall (เก้น, 3 ม.ค.)
// posters in an order that mixes the universities
const WALL = [6, 13, 11, 9, 14, 7, 1, 0, 16, 2, 12, 8, 15, 4, 10, 17, 3];
// A cover (เก้น, 3 ม.ค.: "ให้มันดู Pro กว่านี้"): the senior large on the pale paper of his university, its seal printed on the paper itself, the words on a foot of its colour. The portraits p1..p17: dev/shelf/cover.py.
// What the posters say in small print, large enough to read (เก้น, 1 ม.ค.: "รูปรุ่นพี่ที่ติดมหาลัยอ่านยาก ติดคณะอะไรก็ไปเล็กๆ อยู่ขวาล่าง"): university, seal, name, course. A cover further back shows only its university, the face and the seal, all of them inside the part that can be seen.
const UNI = { k: ["สจล.", "kmitl", "#98380f", "#fdeee2"], c: ["จุฬาฯ", "cu", "#b5346c", "#fdeaf1"], a: ["เกษตร", "ku", "#0a5844", "#e6f3ec"], m: ["มหิดล", "mu", "#18337c", "#e8edf9"] } as const;
const COM = "วิทยาการ คอมพิวเตอร์", ENG = "วิศวกรรม คอมพิวเตอร์", CEDT = "วิศวกรรมคอมพิวเตอร์ และเทคโนโลยีดิจิทัล";
const WHO: [keyof typeof UNI, string, string][] = [["k", "", ""], ["k", "ปลื้ม", "สถิติประยุกต์และ การวิเคราะห์ข้อมูล"], ["k", "มินนี่", "เทคโนโลยีสิ่งแวดล้อม และการจัดการอย่างยั่งยืน"], ["k", "ดา", ENG], ["k", "เบสท์", COM], ["k", "", ""], ["c", "ต้นกล้า", CEDT], ["c", "ไอซ์", CEDT], ["c", "เฟิร์ส", CEDT], ["c", "มิคกี้", CEDT], ["c", "จุ๊บ", CEDT],
  ["a", "จุนกิ", COM], ["a", "ปังย่า", COM], ["m", "อาร์ม", ENG], ["m", "มิก", ENG], ["m", "เช", ENG], ["m", "ปิ่นโต", ENG], ["m", "ไอซ์", ENG]];
const art = (n: string) => `/hamtercocol/next/home26/shelf/${n}.webp`;
export function Shelf() {
  const [at, setAt] = useState(7), [fit, setFit] = useState(1), drag = useRef(0), box = useRef<HTMLDivElement>(null), [open, setOpen] = useState(0);
  const N = WALL.length, H = N >> 1, go = (n: number) => setAt(((n % N) + N) % N);
  useEffect(() => { // the covers open out from the middle when they come into view
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { box.current!.dataset.go = ""; io.disconnect(); } }, { threshold: 0.35 });
    io.observe(box.current!);
    // how far each further cover reaches, measured from the places in premiere.css
    const ro = new ResizeObserver(() => { const b = (box.current!.firstElementChild as HTMLElement).offsetWidth; setFit(Math.min(8, Math.ceil(innerWidth / 2 / b / (innerWidth <= 860 ? .28 : .5)))); });
    ro.observe(box.current!); return () => { io.disconnect(); ro.disconnect(); };
  }, []);
  return (
    <>
      <div className="h26-shelf" ref={box} onPointerDown={(e) => { drag.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - drag.current; if (Math.abs(d) > 40) go(at - Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / 120))); }}>
        {WALL.map((n, i) => {
          // the covers stand in a ring, so there is always a full row on both sides
          const d = ((i - at + N + H) % N) - H, s = { "--d": d, "--s": Math.sign(d), "--a": Math.abs(d), zIndex: 30 - Math.abs(d) } as React.CSSProperties;
          const [u, name, course] = WHO[n], [uni, seal, color, paper] = UNI[u];
          return n
            ? <button key={n} type="button" className="h26-book" data-end={Math.abs(d) > fit || undefined} style={{ ...s, background: color, "--paper": paper } as React.CSSProperties} aria-label={`${name} ${course} ${uni}`} aria-current={!d || undefined} data-near={Math.abs(d) === 1 ? (d > 0 ? "r" : "l") : undefined} onClick={(e) => { if (!e.detail || Math.abs(e.clientX - drag.current) < 10) { go(i); setOpen(n); } }}><img className="bk-who" src={art(`p${n}`)} width={480} height={330} alt="" loading="lazy" draggable={false} /><span><b>{uni}</b><strong data-long={course.length > 40 || undefined}>{course.split(" ").map((w, j) => <i key={j}>{w}</i>)}</strong><small>{name}</small></span><img className="bk-seal" data-u={u} src={art(seal)} alt="" loading="lazy" draggable={false} /></button>
            : <a key="own" className="h26-book h26-own" data-end={Math.abs(d) > fit || undefined} style={s} href={START("free")} aria-current={!d || undefined} data-near={Math.abs(d) === 1 ? (d > 0 ? "r" : "l") : undefined} draggable={false} onClick={(e) => { if (d) { e.preventDefault(); go(i); } }}><img src={art("own").replace("webp", "svg")} alt="" draggable={false} /><span><b>เด็ก 69</b><small>PORTFOLIO</small></span></a>;
        })}
      </div>
      {/* the cover in the middle opens: the senior's own page (Grad.tsx). The shelf goes along with the one that is shown */}
      <Grad n={open} name={WHO[open][1]} uni={UNI[WHO[open][0]][0]} seal={UNI[WHO[open][0]][1]} color={UNI[WHO[open][0]][2]} onClose={() => { setOpen(0); (document.activeElement as HTMLElement | null)?.blur(); }}
        onStep={(d) => { let i = WALL.indexOf(open); do i = (i + d + N) % N; while (!WALL[i]); setAt(i); setOpen(WALL[i]); }} />
      <div className="h26-arrows">
        <button type="button" aria-label="ก่อนหน้า" onClick={() => go(at - 1)}><Arrow back /></button>
        <button type="button" aria-label="ถัดไป" onClick={() => go(at + 1)}><Arrow /></button>
      </div>
    </>
  );
}
