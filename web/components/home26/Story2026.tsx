"use client";
import { useEffect, useRef, useState } from "react";

// The team's thank-you clip for 2026 (vertical, Thai captions burned in). It plays with sound as soon as it is on screen (owner). A browser
// refuses sound until the visitor has touched the page once; until then it plays silent and the first tap, click or key turns the sound on.
const SRC = "/hamtercocol/next/home26/story2026";
export function Story2026() {
  const ref = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false), off = useRef(false), seen = useRef(false), [near, setNear] = useState(false);
  useEffect(() => {
    const v = ref.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const load = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); load.disconnect(); } }, { rootMargin: "500px" });
    const play = new IntersectionObserver(([e]) => {
      seen.current = e.isIntersecting;
      if (!e.isIntersecting) v.pause(); else if (!still) start();
    }, { threshold: 0.4 });
    const start = () => {
      v.muted = off.current; setSound(!v.muted);
      v.play().catch(err => { if (err.name !== "NotAllowedError") return; v.muted = true; setSound(false); v.play().catch(() => {}); });
    };
    const touched = (e: Event) => { if (seen.current && !still && v.muted && !off.current && !(e.target as Element).closest?.(".hh-story-film button")) start(); };
    const kinds = ["pointerup", "keydown"];
    load.observe(v); if (near) play.observe(v); kinds.forEach(k => document.addEventListener(k, touched));
    return () => { load.disconnect(); play.disconnect(); kinds.forEach(k => document.removeEventListener(k, touched)); };
  }, [near]);
  const toggle = () => {
    const v = ref.current!, on = v.muted;
    v.muted = !on; off.current = !on;
    if (on) v.play().catch(() => {});
    setSound(on);
  };
  return (
    <section className="hh-story" aria-labelledby="hh-success-title">
      <h2 id="hh-success-title"><b>2026</b> <span>Success <br />Story</span></h2>
      <div className="hh-story-film" data-float="">
        <video ref={ref} src={near ? SRC + ".mp4" : undefined} poster={near ? SRC + ".webp" : undefined} muted loop playsInline preload={near ? "auto" : "none"} aria-label="คลิปขอบคุณสำหรับทุกอย่างในปี 2026 ของ Hamster Hub" />
        <button type="button" onClick={toggle} aria-label={sound ? "ปิดเสียง" : "เปิดเสียง"}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor" /><path d={sound ? "M16.5 8a5.5 5.5 0 0 1 0 8M19 5a10 10 0 0 1 0 14" : "m16.5 9.5 5 5m0-5-5 5"} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        </button>
      </div>
    </section>
  );
}
