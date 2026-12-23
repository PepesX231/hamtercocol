"use client";
import { useEffect, useRef } from "react";
import { START } from "@/lib/pathway";
import { img } from "@/lib/site";
import { goTo } from "./goTo";

// First screen: who Hamster Hub is, not one kind of kid. The picture says it: a giant school book, and kids building real things out of it
// (generated art, 24 ธ.ค., the owner allowed it; the kids' real works start right below). Its cream is the page's own, so it has no edge.
export function Hero() {
  const pic = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const to = new URLSearchParams(location.search).get("to"); // ?to=<section>: the course page's back link
    const late = to ? [300, 1500].map((ms) => setTimeout(() => goTo(to, false), ms)) : [];
    // the book turns a little towards the pointer, like something lying on a real desk
    let raf = 0; const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = (e: PointerEvent) => { if (calm || raf || e.pointerType !== "mouse" || scrollY > innerHeight) return; raf = requestAnimationFrame(() => { raf = 0; pic.current?.style.setProperty("transform", `rotateY(${((e.clientX / innerWidth - 0.5) * 7).toFixed(2)}deg) rotateX(${((0.5 - e.clientY / innerHeight) * 5).toFixed(2)}deg)`); }); };
    addEventListener("pointermove", move);
    return () => { late.forEach(clearTimeout); cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);
  return (
    <section className="h26-hero">
      <h1><span>เปลี่ยนการศึกษาไทย</span> <span>ให้เด็กได้สร้างของจริง</span></h1>
      <p>เกม เว็บ แอป IoT ฝีมือน้องเอง</p>
      <div className="h26-go"><a className="h26-btn" href={START("free")}>ลองฟรี</a><button type="button" className="h26-btn h26-alt" onClick={() => goTo("h26-courses")}>ดูเส้นทาง</button></div>
      <div className="h26-open"><div ref={pic}><img src={img("h26-book.webp")} alt="หนังสือเรียนเล่มยักษ์ มีแฮมสเตอร์ตัวเล็กๆ ช่วยกันสร้างเกม เว็บ แอป และหุ่นยนต์ขึ้นมาจากหน้ากระดาษ" fetchPriority="high" /></div></div>
    </section>
  );
}
