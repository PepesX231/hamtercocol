"use client";
import { useRef, useState } from "react";
import { img } from "@/lib/site";

// How a kid feels about it, in his own words: the line is said (and written) in น้องไอดิน's clip, img/story-nsc.mp4. Small on purpose
// (พี่ไอดิน's outline: "ส่วนเสริม ไม่ต้องเด่น"). The still is the frame where he says it; it plays, with sound, on a tap.
export function Voice() {
  const v = useRef<HTMLVideoElement>(null), [on, setOn] = useState(false);
  const play = () => { setOn(true); v.current?.play().catch(() => {}); };
  return (
    <div className="h26-voice">
      <div className="h26-vid" data-on={on || undefined}>
        <video ref={v} src={img("story-nsc.mp4")} poster={img("h26-idin.webp")} preload="none" playsInline controls={on} aria-label="คลิปน้องไอดินเล่าว่า ผมเคยเป็นตัวถ่วงมาก่อน" onEnded={() => { setOn(false); v.current?.load(); }} />
      </div>
      <div><h2><span className="nw">ตอนนี้</span> <span className="nw">ที่ 1 ของประเทศ</span></h2><p>น้องไอดิน ชนะเลิศ NSC 2025</p>{!on && <button type="button" className="h26-btn" onClick={play}>ฟังน้องเล่า</button>}</div>
    </div>
  );
}
