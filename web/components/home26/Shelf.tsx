"use client";
import { useEffect, useRef, useState } from "react";
import { START } from "@/lib/pathway";
import { img } from "@/lib/site";
import { Arrow } from "./Arrow";

// Universities: seniors' covers standing like portfolios, and the one in the middle is still blank: the visitor's own.
// posters in an order that mixes the universities
const WALL = [6, 13, 1, 11, 14, 5, 3, 9, 0, 16, 2, 12, 8, 15, 4, 10, 17, 7];
// what the cover in the middle says, big and always in the same letters: the university first, then the faculty, then who (the covers' own words are small and differ).
// From the covers themselves (new.html had the same list); the works of two of them: lib/works.ts and the team's showcase.
const U = { k: "พระจอมเกล้าลาดกระบัง", c: "จุฬาฯ", u: "เกษตรศาสตร์", m: "มหิดล" }, CS = "วิทยาการคอมพิวเตอร์", CE = "วิศวกรรมคอมพิวเตอร์", CD = "วิศวะคอมและเทคโนโลยีดิจิทัล (CEDT)";
const WHO: [keyof typeof U, string, string][] = [["k", "สถิติประยุกต์ฯ", "น้องปลื้ม"], ["k", "เทคโนโลยีสิ่งแวดล้อมฯ", "น้องมินนี่"], ["k", "วิศวะคอม และวิทย์คอม", "น้องดา คนทำเกม LYNO"], ["k", CS, "น้องเบสท์"], ["k", CS, "น้องแมนยู"], ["c", CD, "น้องต้นกล้า"], ["c", CD, "น้องไอซ์"], ["c", CD, "น้องเฟิร์ส"],
  ["c", CD, "พี่มิคกี้ คนทำเกมที่ได้ที่ 3 ของประเทศ"], ["c", CD, "พี่จุ๊บ"], ["u", CS, "น้องจุนกิ"], ["u", `${CS} ศรีราชา`, "น้องปังย่า"], ["m", CE, "น้องอาร์ม"], ["m", CE, "น้องมิก"], ["m", CE, "น้องเช"], ["m", CE, "น้องปิ่นโต"], ["m", CE, "น้องไอซ์"]];
const OWN = WALL.indexOf(0);
export function Shelf() {
  const [at, setAt] = useState(OWN - 2), own = useRef(false), drag = useRef(0), box = useRef<HTMLDivElement>(null);
  const go = (n: number) => { own.current = true; setAt(Math.max(0, Math.min(WALL.length - 1, n))); };
  useEffect(() => { // the covers open out from the middle when they come into view
    const t: number[] = []; // two stories first, then the visitor's own blank cover; it stops as soon as somebody takes over
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { box.current!.dataset.go = ""; io.disconnect(); [2600, 5200].forEach((ms, k) => t.push(window.setTimeout(() => { if (!own.current) setAt(OWN - 1 + k); }, ms))); } }, { threshold: 0.35 });
    io.observe(box.current!); return () => { io.disconnect(); t.forEach(clearTimeout); };
  }, []);
  return (
    <>
      <div className="h26-shelf" ref={box} onPointerDown={(e) => { drag.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - drag.current; if (Math.abs(d) > 40) go(at - Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / 120))); }}>
        {WALL.map((n, i) => {
          const d = i - at, s = { "--d": d, "--s": Math.sign(d), "--a": Math.abs(d), zIndex: 30 - Math.abs(d) } as React.CSSProperties;
          return n
            ? <button key={n} type="button" className="h26-book" style={s} aria-label={`รุ่นพี่ที่ติดมหาลัย คนที่ ${n}`} aria-current={!d || undefined} onClick={() => go(i)}><img src={img(`dek69-${n}.webp`)} alt="" loading="lazy" draggable={false} /></button>
            : <a key="own" className="h26-book h26-own" style={s} href={START("free")} aria-current={!d || undefined} draggable={false} onClick={(e) => { if (d) { e.preventDefault(); go(i); } }}><b>PORTFOLIO</b><img src={img("cs-uni.webp")} alt="" draggable={false} /><strong>ของน้อง</strong></a>;
        })}
      </div>
      <p className="h26-who" key={at}>{WALL[at] ? <><strong>{U[WHO[WALL[at] - 1][0]]}</strong><span>{WHO[WALL[at] - 1][1]}</span><small>{WHO[WALL[at] - 1][2]}</small></> : <><strong>เล่มต่อไป</strong><span>ของน้อง</span><small>เริ่มหน้าแรก ฟรี</small></>}</p>
      <div className="h26-arrows">
        <button type="button" aria-label="ก่อนหน้า" disabled={!at} onClick={() => go(at - 1)}><Arrow back /></button>
        <button type="button" aria-label="ถัดไป" disabled={at === WALL.length - 1} onClick={() => go(at + 1)}><Arrow /></button>
      </div>
    </>
  );
}
