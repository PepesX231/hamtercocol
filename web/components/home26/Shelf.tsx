"use client";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "./Arrow";

// Universities: the seniors as a team line-up (owner, 3 ม.ค. 22:50: "ดูไม่ต่างจากเดิมเลย ลองไปหา ref. ใน pin"): tall leaning panels in the colour of each university, shoulder to shoulder, past both edges of the screen ("ให้มันสุดขอบซ้ายและขวาเลย").
// The seal large, the face large, the name of the university large. The visitor's own orange panel stands in the middle until somebody moves the row (owner, 31 ธ.ค.: "มันต้องขึ้นอันนี้ค้างไว้ เด็ก69").
// A panel that is pressed comes to the middle and opens there, with name and course. Nothing here leads to another page or window (owner, same message: "ไม่ต้องมีกดไปอีกหน้าละนะ").
// 5 (แมนยู) left the wall (เก้น, 3 ม.ค.). The order mixes the universities
const WALL = [6, 13, 11, 9, 14, 7, 1, 0, 16, 2, 12, 8, 15, 4, 10, 17, 3];
// name, seal, colour. Portraits p1..p17: dev/shelf/cover.py
const UNI = { k: ["สจล.", "kmitl", "#a33d0d"], c: ["จุฬาฯ", "cu", "#c23571"], a: ["เกษตร", "ku", "#0a6650"], m: ["มหิดล", "mu", "#1a3c8c"] } as const;
const COM = "วิทยาการ คอมพิวเตอร์", ENG = "วิศวกรรม คอมพิวเตอร์", CEDT = "วิศวกรรมคอมพิวเตอร์ และเทคโนโลยีดิจิทัล";
const WHO: [keyof typeof UNI, string, string][] = [["k", "", ""], ["k", "ปลื้ม", "สถิติประยุกต์และ การวิเคราะห์ข้อมูล"], ["k", "มินนี่", "เทคโนโลยีสิ่งแวดล้อม และการจัดการอย่างยั่งยืน"], ["k", "ดา", ENG], ["k", "เบสท์", COM], ["k", "", ""], ["c", "ต้นกล้า", CEDT], ["c", "ไอซ์", CEDT], ["c", "เฟิร์ส", CEDT], ["c", "มิคกี้", CEDT], ["c", "จุ๊บ", CEDT],
  ["a", "จุนกิ", COM], ["a", "ปังย่า", COM], ["m", "อาร์ม", ENG], ["m", "มิก", ENG], ["m", "เช", ENG], ["m", "ปิ่นโต", ENG], ["m", "ไอซ์", ENG]];
const art = (n: string) => `/hamtercocol/next/home26/shelf/${n}.webp`;
export function Shelf() {
  const [at, setAt] = useState(7), [fit, setFit] = useState(1), drag = useRef(0), box = useRef<HTMLDivElement>(null);
  const N = WALL.length, H = N >> 1, go = (n: number) => setAt(((n % N) + N) % N);
  useEffect(() => { // the panels rise one after the other, from the middle outwards, when the row comes into view
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { box.current!.dataset.go = ""; io.disconnect(); } }, { threshold: 0.3 });
    io.observe(box.current!);
    // how many fit on one side: those nobody sees are put away
    const ro = new ResizeObserver(() => { const c = getComputedStyle(box.current!), w = (k: string) => parseFloat(c.getPropertyValue(k)); setFit(Math.min(H, Math.ceil((innerWidth - w("--wide")) / 2 / w("--slim") + .6) || H)); });
    ro.observe(box.current!); return () => { io.disconnect(); ro.disconnect(); };
  }, [H]);
  return (
    <>
      <div className="hl" ref={box} onPointerDown={(e) => { drag.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - drag.current; if (Math.abs(d) > 40) go(at - Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / 150))); }}>
        {WALL.map((n, i) => {
          // they stand in a ring, so there is always a full row on both sides
          const d = ((i - at + N + H) % N) - H, [u, name, course] = WHO[n], [uni, seal, color] = UNI[u];
          return (
            <button key={n} type="button" className={n ? "hl-p" : "hl-p hl-own"} data-end={Math.abs(d) > fit || undefined} aria-current={!d || undefined} aria-label={n ? `${name} ${course} ${uni}` : "เด็ก 69"}
              style={{ "--d": d, "--s": Math.sign(d), "--a": Math.abs(d), ...(n ? { "--c": color } : {}) } as React.CSSProperties} onClick={(e) => { if (!e.detail || Math.abs(e.clientX - drag.current) < 10) go(i); }}>
              <span className="hl-in">
                {n ? <><img className="hl-seal" data-u={u} src={art(seal)} alt="" loading="lazy" draggable={false} /><img className="hl-who" src={art(`p${n}`)} width={480} height={330} alt="" loading="lazy" draggable={false} />
                  <span className="hl-say"><b>{uni}</b><strong>{name}</strong><small>{course.split(" ").map((w, j) => <i key={j}>{w}</i>)}</small></span></>
                : <><img className="hl-ham" src={art("own").replace("webp", "svg")} alt="" draggable={false} /><span className="hl-say"><b>เด็ก 69</b><strong>PORTFOLIO</strong></span></>}
              </span>
            </button>
          );
        })}
      </div>
      <div className="h26-arrows">
        <button type="button" aria-label="ก่อนหน้า" onClick={() => go(at - 1)}><Arrow back /></button>
        <button type="button" aria-label="ถัดไป" onClick={() => go(at + 1)}><Arrow /></button>
      </div>
    </>
  );
}
