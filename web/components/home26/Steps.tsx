"use client";
import { useState } from "react";
import { STEP_ART } from "@/lib/stepArt";

// One game grows on one stage; the visitor picks the step (nothing plays by itself).
const STEPS = [
  ["กิจกรรม 3 วัน", "ลองทำ และรู้พื้นฐาน"], ["ทำผลงานตัวเอง", "ทำตามภารกิจทีละขั้นในคอร์ส"],
  ["ตรวจงานให้ผ่านเกณฑ์", "รู้ว่าควรแก้ตรงไหน"], ["เอาผลงานไปใช้", "แข่ง ยื่นมหาลัย หรือทำขาย"],
];
export function Steps() {
  const [at, setAt] = useState(0);
  return (
    <div className="h26-steps">
      <ol>{STEPS.map(([t, d], i) => (
        <li key={t}><button type="button" aria-pressed={i === at} onClick={() => setAt(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setAt(i); }}><i>{i + 1}</i><span><strong>{t}</strong><small>{d}</small></span></button></li>
      ))}</ol>
      <div className="h26-stage" key={at} dangerouslySetInnerHTML={{ __html: STEP_ART[at] }} />
    </div>
  );
}
