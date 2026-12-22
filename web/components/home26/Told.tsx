"use client";
import { useRef, useState } from "react";
import { img } from "@/lib/site";

// น้องไอดิน's award. Words: his own clip (img/story-nsc.mp4) and the team's showcase slide (REVOICE, 4 months); the award: lib/works.ts.
// The picture turns into the clip, with sound, on a tap.
export function Told() {
  const v = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  return (
    <figure>
      <span className="h26-told" data-on={on || undefined}>
        <img src={img("win-idin.webp")} alt="น้องไอดินถือถ้วยและเกียรติบัตรพระราชทาน ชนะเลิศ NSC 2025" />
        <video ref={v} src={img("story-nsc.mp4")} preload="none" playsInline controls={on} aria-label="คลิปน้องไอดินเล่าเรื่องตัวเอง" onEnded={() => setOn(false)} />
      </span>
      <figcaption>
        <strong>จากตัวถ่วง สู่ที่ 1 ของประเทศ</strong>
        <span>น้องไอดิน ทำแอปช่วยคนพูดลำบากฝึกพูด ชนะเลิศ NSC 2025</span>
        <button className="h26-btn" type="button" onClick={() => { setOn(true); v.current?.play().catch(() => {}); }}>ฟังไอดินเล่าเอง</button>
      </figcaption>
    </figure>
  );
}
