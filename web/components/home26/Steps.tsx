"use client";

import { useEffect, useRef, useState } from "react";
import { AutoVideo } from "@/components/AutoVideo";
import { img } from "@/lib/site";

// How a kid grows here, step by step (พี่ไอดิน's clip, 28:57: three days first, then missions, checked against criteria).
// Wide screens: the five steps stay on the left while the pictures scroll past; phones: each step has its picture under it.
// The criteria are SAMPLES until the team sends the real list.
const CHECKS = ["เปิดเล่นได้จริง ไม่ค้าง", "เพื่อนลองแล้วเล่นเป็น", "น้องเล่าได้ว่าทำยังไง"];
const STEPS = [
  { t: "ลองทำก่อน 3 วัน", d: "เราจะได้รู้ว่าน้องชอบอะไร และพื้นฐานอยู่ตรงไหน" },
  { t: "รับภารกิจทีละด่าน", d: "เห็นทางทั้งหมดบนแผนที่ ผ่านด่านนี้แล้วค่อยไปด่านต่อไป" },
  { t: "ลงมือทำเอง", d: "อ่านโจทย์ ดูผลที่ต้องทำให้ได้ แล้วพิมพ์โค้ดเอง" },
  { t: "ตรวจตามเกณฑ์", d: "ข้อไหนยังไม่ผ่าน ก็แก้แล้วส่งใหม่" },
  { t: "ได้ผลงานไปใช้จริง", d: "ส่งแข่ง ยื่นมหาลัย หรือทำขาย" },
];

function Picture({ n }: { n: number }) {
  if (n === 0) return <img src={img("photo-class.webp")} alt="น้องๆ นั่งล้อมฟังรุ่นพี่ในห้องทำงาน" loading="lazy" />;
  if (n === 1) return <><AutoVideo src={img("h26-phcmap.mp4")} poster={img("w-hmap.webp")} aria-label="ตัวละครเดินไปตามด่านบนแผนที่เกาะ" /><small>ภาพจาก PHC Map บทเรียนเขียนโปรแกรมของเรา</small></>;
  if (n === 2) return <><AutoVideo src={img("h26-quest.mp4")} poster={img("h26-quest.webp")} aria-label="โจทย์ในด่าน เปิดดูผลที่ต้องได้ แล้วพิมพ์โค้ดตอบ" /><small>โจทย์จริงใน PHC Map</small></>;
  if (n === 3) return (
    <>
      <div className="h26-check">
        <img src={img("gp-timekeeper.webp")} alt="ภาพจากเกม Time Keeper" loading="lazy" />
        <ul>{CHECKS.map((c) => <li key={c}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5.5 5.5L20 7" /></svg>{c}</li>)}</ul>
      </div>
      <small><span className="smp">ตัวอย่างเกณฑ์</span> ภาพจากเกม Time Keeper ของพี่มิคกี้</small>
    </>
  );
  return (
    <div className="h26-went">
      <figure><img src={img("h26-timekeeper.webp")} alt="พี่มิคกี้กับเกม Time Keeper" loading="lazy" /><figcaption><strong>ส่งแข่ง ได้ที่ 3 NSC 2025</strong></figcaption></figure>
      <figure><img src={img("dek69-9.webp")} alt="พี่มิคกี้ ติดวิศวะคอมฯ CEDT จุฬาฯ" loading="lazy" /><figcaption><strong>ติดวิศวะคอมฯ จุฬาฯ</strong></figcaption></figure>
    </div>
  );
}

export function Steps() {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const items = [...el.querySelectorAll<HTMLElement>(".h26-step")];
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setAt(items.indexOf(e.target as HTMLElement)); }), { rootMargin: "-48% 0px -48% 0px" });
    const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) (e.target as HTMLElement).dataset.seen = ""; }), { threshold: 0.45 });
    items.forEach((i) => { io.observe(i); seen.observe(i); });
    return () => { io.disconnect(); seen.disconnect(); };
  }, []);
  const go = (i: number) => box.current?.querySelectorAll(".h26-step")[i]?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <div className="h26-steps" ref={box}>
      <div className="h26-steps-l" aria-hidden="true">
        {STEPS.map((s, i) => <button key={s.t} type="button" tabIndex={-1} data-on={i === at || undefined} onClick={() => go(i)}><b>{i + 1}</b><strong>{s.t}</strong><span><i>{s.d}</i></span></button>)}
      </div>
      <ol>
        {STEPS.map((s, i) => <li key={s.t} className="h26-step"><h3><b>{i + 1}</b>{s.t}</h3><p>{s.d}</p><div className="h26-step-m"><Picture n={i} /></div></li>)}
      </ol>
    </div>
  );
}
