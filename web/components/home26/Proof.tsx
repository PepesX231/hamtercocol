"use client";
import { useEffect, useRef } from "react";
import { AutoVideo } from "@/components/AutoVideo";
import { img } from "@/lib/site";

// What our kids have proved, as a road (owner's refs, 24 ธ.ค.: a coloured band with the big words in it, photos left and right in turn). The road draws itself
// as the visitor comes down; a photo comes out of the road when the road reaches it (always in full colour: the owner hates it black and white). In the road: what they got. Beside it: one line ("|" = where it may break). No names of events.
// One more result = one more line here. Facts: HANDOFF section 6, lib/works.ts.
type Stop = { road: [string, string]; line: string; src: string; clip?: string; cut?: boolean; at?: string; alt: string };
const STOPS: Stop[] = [
  { road: ["ที่", "1"], line: "การแข่งขันเทคโนโลยี|ระดับประเทศ", src: "h26-idin-cut.webp", cut: true, alt: "น้องไอดินถือถ้วยและเกียรติบัตร" },
  { road: ["ชนะ", "เลิศ"], line: "แข่งทำเกม|ด้วย AI", src: "win-bbl-1.webp", alt: "น้องๆ รับป้าย Winner บนเวที" },
  { road: ["2", "แสน"], line: "บาท เงินรางวัล|จากเกมเดียว", src: "h26-apocalypis.webp", clip: "h26-apocalypis.mp4", alt: "คลิปเกม Apocalypis Building" },
  { road: ["โชว์", "เกม"], line: "ในงานที่คน|มากว่า 2 แสน", src: "win-booth.webp", at: "50% 70%", alt: "คนลองเล่นเกมของน้องที่บูธ" },
  { road: ["ขาย", "ได้"], line: "สวนสัตว์|ซื้อไปใช้จริง", src: "real-0.webp", cut: true, alt: "แฮมสเตอร์ถือมือถือหน้าสวนสัตว์" },
  { road: ["ใช้", "จริง"], line: "เด็กกว่า 1,000 คน|ใช้เรียน", src: "w-hmap.webp", clip: "h26-phcmap.mp4", alt: "คลิปเกมแผนที่ PHC Map" },
  { road: ["ดาว", "รุ่ง"], line: "รางวัลเวที|นักเรียนทำเกม", src: "win-depa.webp", alt: "น้องๆ รับรางวัล Rising Star Student" },
];

export function Proof() {
  const root = useRef<HTMLOListElement>(null), way = useRef<SVGPathElement>(null), tip = useRef<SVGPathElement>(null);
  useEffect(() => {
    const el = root.current!, p = way.current!, head = tip.current!, stops = [...el.querySelectorAll<HTMLElement>(":scope > li")], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ys: number[] = [], at: { x: number; y: number }[] = [], long = 1, now = 0, raf = 0, wide = 0, end = 1;
    const lay = () => {
      const box = el.getBoundingClientRect(); wide = el.querySelector<HTMLElement>(".h26-num")!.offsetWidth; end = box.height - wide * 0.95;
      at = stops.map((s) => { const n = s.querySelector(".h26-num")!.getBoundingClientRect(); return { x: n.left - box.left + n.width / 2, y: n.top - box.top + n.height / 2 }; });
      const half = wide * 0.42; let d = `M${at[0].x} 0V${at[0].y + half}`;
      at.slice(1).forEach((b, i) => { const a = at[i], y0 = a.y + half, y1 = b.y - half, m = (y0 + y1) / 2; d += `C${a.x} ${m} ${b.x} ${m} ${b.x} ${y1}V${b.y + half}`; });
      const z = at[at.length - 1], mid = box.width / 2, y0 = z.y + half, m = (y0 + end) / 2; d += `C${z.x} ${m} ${mid} ${m} ${mid} ${end}`;
      p.setAttribute("d", d); p.style.strokeWidth = `${wide}`; long = p.getTotalLength(); ys = Array.from({ length: 241 }, (_, i) => p.getPointAtLength((long * i) / 240).y); p.style.strokeDasharray = `${long} ${long + 10}`;
      const hw = Math.min(wide * 0.82, at[0].x - 3); head.setAttribute("d", `M${-hw} -2H${hw}L0 ${wide * 0.85}Z`); wake();
    };
    const step = () => {
      raf = 0; const goal = calm ? end : Math.min(end, Math.max(0, innerHeight * 0.68 - el.getBoundingClientRect().top)); now += (goal - now) * (calm ? 1 : 0.14); if (Math.abs(goal - now) < 0.5) now = goal;
      let i = 1; while (i < 240 && ys[i] < now) i++; const f = Math.min(1, Math.max(0, (now - ys[i - 1]) / Math.max(0.01, ys[i] - ys[i - 1]))), len = (long * (i - 1 + f)) / 240;
      p.style.strokeDashoffset = `${long - len}`; const a = p.getPointAtLength(Math.max(0, len - 3)), b = p.getPointAtLength(len);
      head.setAttribute("transform", `translate(${b.x} ${b.y - 1}) rotate(${len < 4 ? 0 : (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90})`);
      stops.forEach((s, k) => { s.toggleAttribute("data-on", now > at[k].y - wide * 0.35); s.toggleAttribute("data-in", now > at[k].y - wide * 0.9); }); if (now !== goal) wake();
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
    const ro = new ResizeObserver(lay); ro.observe(el); addEventListener("scroll", wake, { passive: true }); lay(); el.setAttribute("data-live", "");
    return () => { ro.disconnect(); cancelAnimationFrame(raf); removeEventListener("scroll", wake); };
  }, []);
  return (
    <ol className="h26-road" ref={root}>
      <svg aria-hidden="true"><path ref={way} /><path ref={tip} /></svg>
      {STOPS.map((s) => (
        <li key={s.road.join("")}>
          <div className="h26-shot" data-cut={s.cut || undefined}>{s.clip ? <AutoVideo src={img(s.clip)} poster={img(s.src)} aria-label={s.alt} /> : <img src={img(s.src)} alt={s.alt} loading="lazy" style={{ objectPosition: s.at }} />}</div>
          <p><b className="h26-num"><span>{s.road[0]}</span><span>{s.road[1]}</span></b> <span className="h26-line1">{s.line.split("|").map((w) => <span key={w}>{w}</span>)}</span></p>
        </li>
      ))}
    </ol>
  );
}
