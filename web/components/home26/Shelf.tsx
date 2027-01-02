"use client";
import { useEffect, useRef, useState } from "react";
import { START } from "@/lib/pathway";
import { Arrow } from "./Arrow";
import { Grad } from "./Grad";

// Universities: all the seniors' portfolios at once, two rows of them from edge to edge, the visitor's own orange one large in the middle (owner, 3 ม.ค.: "ทำให้ดูเหมือนกดได้ เท่ๆ เฟี้ยว ดูเยอะแบบมีคนติดเยอะ";
// 31 ธ.ค.: "มันต้องขึ้นอันนี้ค้างไว้ เด็ก69"). Only real seniors: sixteen of them. One press opens a senior's page; the one pointed at comes out of the row. On a phone they are a wall, four across, all of them on one screen.
// 5 (แมนยู) left the wall (เก้น, 3 ม.ค.). WALL = the order the pages are turned in; left block, then right block, each [upper row, lower row] from the outside in
// no two of one university beside or above each other, neither in the two rows nor in the phone's wall of four across
const LEFT = [[10, 14, 4, 8], [17, 7, 11, 13]], RIGHT = [[2, 9, 12, 16], [15, 1, 6, 3]];
const WALL = [...LEFT.flat(), ...RIGHT.flat()];
// What the posters say in small print, large enough to read (เก้น, 1 ม.ค.: "รูปรุ่นพี่ที่ติดมหาลัยอ่านยาก ติดคณะอะไรก็ไปเล็กๆ อยู่ขวาล่าง"): university, seal, name, course. A cover further back shows only its university, the face and the seal, all of them inside the part that can be seen.
const UNI = { k: ["สจล.", "kmitl", "#a8481f"], c: ["จุฬาฯ", "cu", "#cf4f86"], a: ["เกษตร", "ku", "#0b6a50"], m: ["มหิดล", "mu", "#1c3f94"] } as const;
const COM = "วิทยาการ คอมพิวเตอร์", ENG = "วิศวกรรม คอมพิวเตอร์", CEDT = "วิศวกรรมคอมพิวเตอร์ และเทคโนโลยีดิจิทัล";
const WHO: [keyof typeof UNI, string, string][] = [["k", "", ""], ["k", "ปลื้ม", "สถิติประยุกต์และ การวิเคราะห์ข้อมูล"], ["k", "มินนี่", "เทคโนโลยีสิ่งแวดล้อม และการจัดการอย่างยั่งยืน"], ["k", "ดา", ENG], ["k", "เบสท์", COM], ["k", "", ""], ["c", "ต้นกล้า", CEDT], ["c", "ไอซ์", CEDT], ["c", "เฟิร์ส", CEDT], ["c", "มิคกี้", CEDT], ["c", "จุ๊บ", CEDT],
  ["a", "จุนกิ", COM], ["a", "ปังย่า", COM], ["m", "อาร์ม", ENG], ["m", "มิก", ENG], ["m", "เช", ENG], ["m", "ปิ่นโต", ENG], ["m", "ไอซ์", ENG]];
const art = (n: string) => `/hamtercocol/next/home26/shelf/${n}.webp`;
const TILT = [-1.6, 1.1, -.7, 1.8, .9, -1.3, 1.5, -.9];
export function Shelf() {
  const box = useRef<HTMLDivElement>(null), [open, setOpen] = useState(0);
  useEffect(() => { // the covers land one after another when they come into view
    const el = box.current!; 
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.go = ""; io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el); return () => io.disconnect();
  }, []);
  const cover = (n: number, side: number, row: number, i: number) => {
    const [u, name, course] = WHO[n], [uni, seal, color] = UNI[u], c = side < 0 ? 3 - i : i; // c = how many covers away from the middle
    return <button key={n} type="button" className="srw-c" style={{ "--c": color, "--r": `${TILT[(i + row * 3 + (side > 0 ? 5 : 0)) % 8]}deg`, "--col": c, "--row": row, "--side": side, "--i": c * 2 + row } as React.CSSProperties} aria-label={`${name} ${course} ${uni}`} onClick={() => setOpen(n)}>
      <img className="srw-who" data-n={n} src={art(`s${n}`)} width={375} height={192} alt="" loading="lazy" draggable={false} /><span><b>{uni}</b><small>{name}</small></span><img className="srw-seal" data-u={u} src={art(seal)} alt="" loading="lazy" draggable={false} /><i aria-hidden="true"><Arrow /></i></button>;
  };
  return (
    <>
      <div className="srw" ref={box}>
        <div className="srw-in">
          {LEFT.map((row, r) => row.map((n, i) => cover(n, -1, r, i)))}
          <a className="srw-own" href={START("free")} draggable={false}><b>PORTFOLIO</b><img src={art("own").replace("webp", "svg")} alt="" draggable={false} /><strong>เด็ก 69</strong><i aria-hidden="true"><Arrow /></i></a>
          {RIGHT.map((row, r) => row.map((n, i) => cover(n, 1, r, i)))}
        </div>
      </div>
      {/* the senior's own page (Grad.tsx) */}
      <Grad n={open} name={WHO[open][1]} uni={UNI[WHO[open][0]][0]} seal={UNI[WHO[open][0]][1]} color={UNI[WHO[open][0]][2]} onClose={() => { setOpen(0); (document.activeElement as HTMLElement | null)?.blur(); }}
        onStep={(d) => setOpen(WALL[(WALL.indexOf(open) + d + WALL.length) % WALL.length])} />
    </>
  );
}
