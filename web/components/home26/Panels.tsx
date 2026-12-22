"use client";

import { useState } from "react";
import { AutoVideo } from "@/components/AutoVideo";
import { img } from "@/lib/site";

// How a Pathway works, one word per step (พี่ไอดิน's Miro: free trial Path > quests in HamsQuest > the Path's maker checks > the work is used).
// Four pictures side by side; the one you point at or tap opens wide and tells the rest. Phones: all four open, one under the other.
const STEPS = [
  { w: "ลอง", d: "เริ่มจาก Path ทดลองใน HamsQuest เรียนฟรี", pic: "h26-town.webp", alt: "ตัวละครเดินอยู่ในเมืองของ HamsQuest" },
  { w: "ทำ", d: "รับเควสทีละด่าน ลงมือทำเอง ติดตรงไหนถามเทรนเนอร์ได้", pic: "w-hmap.webp", clip: "h26-phcmap.mp4", alt: "แผนที่ด่านใน PHC Map" },
  { w: "ตรวจ", d: "คนที่สร้าง Path ตรวจให้ ยังไม่ผ่านก็แก้แล้วส่งใหม่", pic: "h26-quest.webp", clip: "h26-quest.mp4", alt: "น้องพิมพ์คำตอบแล้วกดส่งในด่าน" },
  { w: "โชว์", d: "เอาผลงานไปแข่ง ยื่นมหาลัย หรือทำขาย", pic: "win-booth.webp", alt: "คนมาลองเล่นเกม RE//SLASH ของน้องดินสอที่บูทในงานเกม" },
];

export function Panels() {
  const [at, setAt] = useState(3);
  return (
    <ol className="h26-panels">
      {STEPS.map((s, i) => (
        <li key={s.w} data-on={i === at || undefined}>
          <button type="button" aria-pressed={i === at} onClick={() => setAt(i)} onFocus={() => setAt(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setAt(i); }}>
            {s.clip ? <AutoVideo src={img(s.clip)} poster={img(s.pic)} aria-label={s.alt} data-id={s.w} /> : <img src={img(s.pic)} alt={s.alt} loading="lazy" />}
            <span><strong>{s.w}</strong><em>{s.d}</em></span>
          </button>
        </li>
      ))}
    </ol>
  );
}
