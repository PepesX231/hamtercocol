"use client";
import { useEffect, useRef } from "react";
import { START } from "@/lib/pathway";
import { img, LINE_URL } from "@/lib/site";

// The ending: one long road to the sun, seen from above (owner's references, 24 ธ.ค.). Scrolling walks the hamster along it, and each stop on
// the way is a flag, the same flag as on the map. d = distance: 0 at the viewer's feet, 1 at the sun.
const HZ = 206, CX = 1010;
const at = (d: number) => {
  const n = Math.max(0, 1 - d), k = 0.07 + 0.93 * Math.pow(n, 1.45); // k = how near: size of everything standing there
  return { x: CX + Math.sin(d * 11 - 0.63) * 410 * (0.2 + 0.8 * n), y: HZ + 790 * Math.pow(n, 1.6), k };
};
const N = 160, side = (s: number, w: number) => Array.from({ length: N + 1 }, (_, i) => {
  const d = i / N, p = at(d), q = at(Math.min(1, d + 0.03)), o = at(Math.max(0, d - 0.03)), L = Math.hypot(q.x - o.x, q.y - o.y) || 1;
  // a road lying on the ground: its width is seen sideways, thinner where it runs across the view
  const nx = -(q.y - o.y) / L, ny = (q.x - o.x) / L, r = w * Math.pow(p.k, 0.9);
  return `${(p.x + s * nx * r).toFixed(1)} ${(p.y + s * ny * r * 0.5).toFixed(1)}`;
});
const band = (w: number) => `M${side(-1, w).join("L")}L${side(1, w).reverse().join("L")}Z`;
const DASH = Array.from({ length: 26 }, (_, i) => { // the centre line, dash by dash, shrinking with distance
  const a = i / 26, pts = (s: number) => [0, 0.25, 0.5, 0.75, 1].map((f) => { const d = a + (f * 0.55) / 26, p = at(d), q = at(d + 0.003), L = Math.hypot(q.x - p.x, q.y - p.y) || 1, r = 5 * Math.pow(p.k, 0.9); return `${(p.x - s * ((q.y - p.y) / L) * r).toFixed(1)} ${(p.y + s * ((q.x - p.x) / L) * r).toFixed(1)}`; });
  return `M${pts(-1).join("L")}L${pts(1).reverse().join("L")}Z`;
}).join("");
const STOPS: [number, string, number][] = [[0.25, "ชิ้นแรกเสร็จ", -1], [0.45, "ขึ้นเวทีแข่ง", 1], [0.61, "ติดมหาลัย", -1], [0.76, "ขายได้จริง", 1]];

export function Road() {
  const root = useRef<HTMLElement>(null), ham = useRef<SVGGElement>(null);
  useEffect(() => {
    const el = root.current!, g = ham.current!, flags = [...el.querySelectorAll<SVGGElement>(".h26-stop")];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { flags.forEach((f) => f.setAttribute("data-on", "")); return; }
    let raf = 0, now = 0, to = 0, seen = false;
    const put = (d: number) => {
      const p = at(d), s = Math.pow(p.k, 0.8), hop = Math.abs(Math.sin(d * 90)) * 16 * s;
      g.setAttribute("transform", `translate(${p.x.toFixed(1)} ${(p.y - hop).toFixed(1)}) scale(${s.toFixed(3)}) rotate(${(Math.sin(d * 90) * 4).toFixed(1)})`);
      flags.forEach((f, i) => f.toggleAttribute("data-on", d > STOPS[i][0] - 0.09));
    };
    const step = () => { now += (to - now) * 0.09; put(now); raf = seen && Math.abs(to - now) > 0.0005 ? requestAnimationFrame(step) : 0; };
    const scroll = () => {
      const r = el.getBoundingClientRect(), t = (innerHeight * 0.75 - r.top) / (r.height * 0.85);
      to = 0.075 + Math.min(1, Math.max(0, t)) * 0.8; if (seen && !raf) raf = requestAnimationFrame(step);
    };
    now = 0.075; put(now);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) scroll(); }); io.observe(el);
    addEventListener("scroll", scroll, { passive: true });
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("scroll", scroll); };
  }, []);
  const h = at(0.075);
  return (
    <section className="h26-road" ref={root}>
      <div>
        <h2><span>น้องไปได้ไกล</span> <span>กว่าที่คิด</span></h2>
        <div className="h26-go"><a className="h26-btn" href={START("free")}>เริ่มชิ้นแรก ฟรี</a><a className="h26-btn h26-line" href={LINE_URL} target="_blank" rel="noopener">ทัก LINE ถามทีม</a></div>
      </div>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" role="img" aria-label="ถนนยาวไปถึงพระอาทิตย์ ระหว่างทางมีธง ชิ้นแรกเสร็จ ขึ้นเวทีแข่ง ติดมหาลัย ขายได้จริง">
        <circle cx={at(1).x} cy={HZ - 6} r="118" fill="#ffc93c" />
        <path d={band(122)} fill="#ff7a1a" stroke="#ff7a1a" strokeWidth="4" strokeLinejoin="round" />
        <path d={DASH} fill="#fffaf3" />
        {STOPS.map(([d, t, s]) => {
          const p = at(d), k = Math.pow(p.k, 0.5), x = p.x + s * (170 * Math.pow(p.k, 0.9) + 40 * k);
          return (
            <g key={t} transform={`translate(${x.toFixed(1)} ${p.y.toFixed(1)})`}><g className="h26-stop">
              <path d={`M0 0L${230 * k} ${70 * k}L${236 * k} ${64 * k}Z`} fill="#1d1712" opacity=".16" />
              <path d={`M0 0V${-150 * k}`} stroke="#1d1712" strokeWidth={7 * k} strokeLinecap="round" />
              <path transform={`translate(0 ${-150 * k}) scale(${k})`} d="M2 0C34 -14 62 14 104 0L90 27L104 56C62 70 34 42 2 56Z" fill="#ff7a1a" stroke="#1d1712" strokeWidth="6" strokeLinejoin="round" />
              <text x={s > 0 ? 122 * k : -16 * k} y={-108 * k} textAnchor={s > 0 ? "start" : "end"} fontSize={Math.max(32, 54 * k)}>{t}</text>
            </g></g>
          );
        })}
        <g ref={ham} transform={`translate(${h.x} ${h.y}) scale(${Math.pow(h.k, 0.8)})`}>
          <path d="M-40 0Q150 40 470 190Q180 110 40 14Z" fill="#1d1712" opacity=".2" />
          <image href={img("n-walker.webp")} x="-105" y="-262" width="210" height="267" />
        </g>
      </svg>
    </section>
  );
}
