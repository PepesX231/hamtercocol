"use client";
import { useEffect, useRef } from "react";
import { AutoVideo } from "@/components/AutoVideo";
import { img } from "@/lib/site";

// Three stories in one road (the team lead's review, 24 ธ.ค.: three awards, each opens with a question in your head; few words; picture and words in ONE place in the
// middle, so the eye never travels left and right). The road draws itself as the visitor comes down and swings behind the pictures; the words stand in it.
// `then` = the second picture of a story, it wipes over the first. "|" = where a line may break. Facts: HANDOFF section 6, lib/works.ts, the call of 24 ธ.ค.
type Pic = { src: string; clip?: string; at?: string; alt: string };
type Stop = { big: string; line: string; pic: Pic; then?: Pic };
const STOPS: Stop[] = [
  { big: "4 เดือน", line: "น้องไอดินทำแอปเอง|จนได้ที่ 1 ของประเทศ|แล้วยื่นพอร์ตติด 5 ที่", pic: { src: "h26-idin.webp", alt: "ไอดินบอกว่า ผมเคยเป็นตัวถ่วงมาก่อน" }, then: { src: "win-idin.webp", at: "50% 26%", alt: "ไอดินถือถ้วยและเกียรติบัตร" } },
  { big: "3 วัน", line: "ทำเกมด้วย AI จนเสร็จ|แล้วชนะเวที MIT Media Lab", pic: { src: "win-bbl-1.webp", alt: "น้องๆ รับป้าย Winner บนเวที" } },
  { big: "2 แสนคน", line: "มางานที่น้องดินสอ|เอาเกมของตัวเองไปโชว์", pic: { src: "afo-reslash.webp", clip: "afo-reslash.mp4", alt: "คลิปเกม RE//SLASH ของดินสอ" }, then: { src: "win-booth.webp", at: "50% 60%", alt: "คนนั่งลองเล่นเกมของดินสอที่บูธ" } },
];
const Shot = ({ p }: { p: Pic }) => p.clip ? <AutoVideo src={img(p.clip)} poster={img(p.src)} aria-label={p.alt} /> : <img src={img(p.src)} alt={p.alt} loading="lazy" style={{ objectPosition: p.at }} />;

export function Proof() {
  const root = useRef<HTMLOListElement>(null), way = useRef<SVGPathElement>(null), tip = useRef<SVGPathElement>(null);
  useEffect(() => {
    const el = root.current!, p = way.current!, head = tip.current!, stops = [...el.querySelectorAll<HTMLElement>(":scope > li")], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ys: number[] = [], at: { x: number; y: number }[] = [], long = 1, now = 0, raf = 0, wide = 0, end = 1;
    const lay = () => {
      const box = el.getBoundingClientRect(), mid = box.width / 2; wide = el.querySelector<HTMLElement>(".h26-gauge")!.offsetWidth; end = box.height - wide * 0.46;
      // two points for a stop: behind the picture the road swings out, at the words it is back in the middle
      const pts: { x: number; y: number }[] = [{ x: mid, y: 0 }];
      at = stops.map((s, k) => { const a = s.querySelector(".h26-shot")!.getBoundingClientRect(), t = s.querySelector("p")!.getBoundingClientRect(), y = a.top - box.top + a.height / 2, w = t.top - box.top; pts.push({ x: mid + (k % 2 ? -1 : 1) * Math.min(wide * 0.15, mid - wide / 2 - 6), y }, { x: mid, y: w + t.height * 0.2 }, { x: mid, y: w + t.height }); return { x: a.top - box.top + a.height * 0.45, y: w + t.height * 0.5 }; });
      pts.push({ x: mid, y: end }); let d = `M${mid} 0`; pts.slice(1).forEach((q, i) => { const o = pts[i], m = (o.y + q.y) / 2; d += `C${o.x} ${m} ${q.x} ${m} ${q.x} ${q.y}`; });
      p.setAttribute("d", d); p.style.strokeWidth = `${wide}`; long = p.getTotalLength(); ys = Array.from({ length: 241 }, (_, i) => p.getPointAtLength((long * i) / 240).y); p.style.strokeDasharray = `${long} ${long + 10}`;
      const hw = Math.min(wide * 0.68, mid - 3); head.setAttribute("d", `M${-hw} -2H${hw}L0 ${wide * 0.42}Z`); wake();
    };
    const step = () => {
      raf = 0; const goal = calm ? end : Math.min(end, Math.max(0, innerHeight * 0.88 - el.getBoundingClientRect().top)); now += (goal - now) * (calm ? 1 : 0.14); if (Math.abs(goal - now) < 0.5) now = goal;
      let i = 1; while (i < 240 && ys[i] < now) i++; const f = Math.min(1, Math.max(0, (now - ys[i - 1]) / Math.max(0.01, ys[i] - ys[i - 1]))), len = (long * (i - 1 + f)) / 240;
      p.style.strokeDashoffset = `${long - len}`; const a = p.getPointAtLength(Math.max(0, len - 3)), b = p.getPointAtLength(len);
      head.setAttribute("transform", `translate(${b.x} ${b.y - 1}) rotate(${len < 4 ? 0 : (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90})`);
      stops.forEach((s, k) => { s.toggleAttribute("data-on", now > at[k].y); s.toggleAttribute("data-in", now > at[k].x); }); if (now !== goal) wake();
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
    const ro = new ResizeObserver(lay); ro.observe(el); addEventListener("scroll", wake, { passive: true }); lay(); el.setAttribute("data-live", "");
    return () => { ro.disconnect(); cancelAnimationFrame(raf); removeEventListener("scroll", wake); };
  }, []);
  return (
    <ol className="h26-road" ref={root}>
      <i className="h26-gauge" aria-hidden="true" /><svg aria-hidden="true"><path ref={way} /><path ref={tip} /></svg>
      {STOPS.map((s) => (
        <li key={s.big}>
          <div className="h26-shot"><Shot p={s.pic} />{s.then && <div className="h26-then"><Shot p={s.then} /></div>}</div>
          <p><b className="h26-num">{s.big}</b> <span className="h26-line1">{s.line.split("|").map((w) => <span key={w}>{w}</span>)}</span></p>
        </li>
      ))}
    </ol>
  );
}
