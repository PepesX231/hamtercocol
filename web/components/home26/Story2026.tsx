"use client";
import { useEffect, useRef, useState } from "react";

// The team's thank-you clip for 2026 (vertical, Thai captions burned in). It plays muted while on screen; the button starts it over with sound.
const SRC = "/hamtercocol/next/home26/story2026";
export function Story2026() {
  const ref = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false), [near, setNear] = useState(false);
  useEffect(() => {
    const v = ref.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const load = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); load.disconnect(); } }, { rootMargin: "500px" });
    const play = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !still) v.play().catch(() => {});
      else if (!e.isIntersecting) { v.pause(); v.muted = true; setSound(false); }
    }, { threshold: 0.3 });
    load.observe(v); play.observe(v);
    return () => { load.disconnect(); play.disconnect(); };
  }, [near]);
  const toggle = () => {
    const v = ref.current!, on = v.muted;
    v.muted = !on;
    if (on) { v.currentTime = 0; v.play().catch(() => {}); }
    setSound(on);
  };
  return (
    <section className="hh-story" aria-labelledby="hh-success-title">
      <div className="hh-story-film">
        <video ref={ref} src={near ? SRC + ".mp4" : undefined} poster={near ? SRC + ".webp" : undefined} muted loop playsInline preload={near ? "auto" : "none"} aria-label="คลิปขอบคุณสำหรับทุกอย่างในปี 2026 ของ Hamster Hub" />
        <button type="button" onClick={toggle}>{sound ? "ปิดเสียง" : "เปิดเสียง"}</button>
      </div>
      <div className="hh-story-text">
        <h2 id="hh-success-title">2026 Success Story</h2>
        <h3>เหล่าเด็กชาว Hamster สู่ผลงานระดับเทพ</h3>
        <p>จากการฝึกทำเกมกับเพื่อน ๆ สู่การแข่งขันกับรุ่นพี่มหาลัยและการคว้ารางวัลหลายรายการ</p>
      </div>
    </section>
  );
}
