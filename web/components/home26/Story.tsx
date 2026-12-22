"use client";
import { useRef, useState } from "react";
import { img } from "@/lib/site";

// น้องไอดิน's story opens the competition part. Words: his own clip (img/story-nsc.mp4) and the team's showcase slide
// (s-showcase1: REVOICE, 4 months); the award: lib/works.ts. The picture turns into the clip, with sound, on a tap.
export function Story() {
  const v = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  return (
    <div className="h26-story">
      <div>
        <h2><span>เคยเป็นตัวถ่วง</span> <span>ตอนนี้ที่ 1 ของประเทศ</span></h2>
        <p>น้องไอดินใช้เวลา 4 เดือน ทำแอปช่วยคนที่พูดลำบากฝึกพูด แล้วพาไปแข่ง NSC 2025 งานแข่งเขียนโปรแกรมระดับประเทศ</p>
        {!on && <button className="h26-btn" type="button" onClick={() => { setOn(true); v.current?.play().catch(() => {}); }}>ฟังไอดินเล่าเอง</button>}
      </div>
      <div className="h26-story-m" data-on={on || undefined}>
        <img src={img("win-idin.webp")} alt="น้องไอดินถือถ้วยและเกียรติบัตรพระราชทาน ชนะเลิศ NSC 2025" loading="lazy" />
        <video ref={v} src={img("story-nsc.mp4")} preload="none" playsInline controls={on} aria-label="คลิปน้องไอดินเล่าเรื่องตัวเอง" onEnded={() => setOn(false)} />
      </div>
    </div>
  );
}
