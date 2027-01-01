"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BANDS, NAMES, RATIO } from "@/lib/mapStill";

// The map on a phone (owner, 2 ม.ค.: "มือถือยังแล็ค ค้างๆ"): building the live 3D map stopped a slow phone for two seconds and its drawing surface stayed in memory for the whole visit.
// So a phone gets the same map as pictures (dev/map-still/bake.js): it falls in bands from north to south, the numbers come up, and nothing works any more after that.
// The live map is fetched when somebody presses it, and opens at the very place that was pressed (MapStage.tsx).
export const wantsStill = () => matchMedia("(pointer: coarse)").matches && innerWidth < 700 && !location.search.includes("livemap");
const ART = "/hamtercocol/next/home26/map/still/";
export function MapStill({ onAsk }: { onAsk: (x: number, y: number) => void }) {
  const ref = useRef<HTMLButtonElement>(null), [near, setNear] = useState(false), [step, setStep] = useState<"" | "fall" | "done">(""), [hot, setHot] = useState(-1);
  useEffect(() => {
    const el = ref.current!, early = new IntersectionObserver(([e]) => { if (e.isIntersecting) { early.disconnect(); setNear(true); } }, { rootMargin: "1800px 0px" }); early.observe(el);
    let dead = false; const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); Promise.all([...el.querySelectorAll("img")].map((i) => i.decode().catch(() => {}))).then(() => { if (!dead) setStep(matchMedia("(prefers-reduced-motion: reduce)").matches ? "done" : "fall"); }); }, { threshold: .4 }); io.observe(el);
    return () => { dead = true; early.disconnect(); io.disconnect(); };
  }, []);
  const press = (e: React.MouseEvent) => {
    if (hot >= 0) return; const r = ref.current!.getBoundingClientRect(), d = NAMES.map(([, x, y]) => Math.hypot(r.left + r.width * x / 100 - e.clientX, r.top + r.height * y / 100 - e.clientY)), i = e.detail ? d.indexOf(Math.min(...d)) : 0;
    setHot(i); onAsk(r.left + r.width * NAMES[i][1] / 100, r.top + r.height * NAMES[i][2] / 100);
  };
  return (
    <button ref={ref} type="button" className="mp-still" data-step={step || undefined} style={{ aspectRatio: RATIO }} onClick={press} aria-label="แผนที่ผลงานน้องๆ จากทั่วไทย กดเพื่อดูผลงาน">
      {BANDS.map(([x, y, w, h], i) => <img key={i} src={near ? `${ART}${i}.webp` : undefined} alt="" draggable={false} decoding="async" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, "--i": i } as CSSProperties} onAnimationEnd={i === BANDS.length - 1 ? () => setTimeout(() => setStep("done"), 900) : undefined} />)}
      {NAMES.map(([t, x, y, s], i) => { const [n, unit] = t.split(" "); return <b key={i} data-hot={hot === i || undefined} style={{ left: `${x}%`, top: `${y}%`, fontSize: s, "--i": i } as CSSProperties}>{n}{unit && <small>{unit}</small>}</b>; })}
    </button>
  );
}
