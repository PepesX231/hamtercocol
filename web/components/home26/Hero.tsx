"use client";
import { useEffect, useRef } from "react";
import { START } from "@/lib/pathway";
import { img } from "@/lib/site";
import { goTo } from "./goTo";

// First screen: "เด็กไทยเก่งกว่าที่ข้อสอบวัดได้", and exactly that happens. The page is an exam answer sheet; it bursts, and our kids (real photos, printed in
// dots) come out of the hole with pieces of the sheet that carry their real works. The pointer moves the pieces by depth; scrolling throws them further.
// Everything on the stage is measured in --u (1/100 of the stage's width), so the picture stays the same picture at every size.
// a piece: [work, left, top, width, height, turn, depth, shape]
const CUT = ["2% 22%,38% 0,100% 12%,88% 74%,52% 100%,8% 84%", "0 8%,70% 0,100% 46%,78% 100%,14% 90%", "16% 0,96% 14%,100% 82%,44% 100%,0 58%", "0 30%,46% 0,100% 20%,92% 100%,22% 88%"];
const BITS: [number, number, number, number, number, number, number, number][] = [
  [1, 57, 2.5, 27, 17, 9, 1.5, 0], [2, 25, 4, 25, 16, -10, 1.3, 3], [4, 83, 15, 20, 15, 14, 1.8, 2], [3, 11, 18, 18, 17, -15, 1.7, 1], [7, 3, 41, 16, 14, 11, 2.3, 2],
  [6, 86, 37, 17, 16, -8, 2.2, 1], [5, -1, 61, 21, 17, -9, 2.8, 0], [8, 44, 10, 13, 9, 6, 0.8, 1], [9, 79, 5, 11, 11, -14, 0.9, 3], [10, 90, 57, 15, 14, 12, 2.6, 3], [11, 20, 33, 11, 8, 16, 0.8, 0], [12, 30, 20, 11, 8, -18, 0.9, 3],
];
const KIDS: [number, number, number, number, string][] = [[2, 33, 13, 50, "น้องยืนอธิบายเกมที่ทำเอง"], [3, 11, 38, 39, "น้องยิ้มระหว่างเวิร์กช็อป"], [1, 65, 28, 42, "น้องหัวเราะหน้าคอม"]]; // [picture, left, top, width]
const MX = 53, MY = 48; // where the sheet gives way
const rnd = (n: number) => { const v = Math.sin(n * 91.7) * 43758.5453; return v - Math.floor(v); };
const hole = (grow: number, seed: number) => Array.from({ length: 44 }, (_, i) => { const a = (i / 44) * 6.2832, r = (i % 4 === 0 ? 45 : i % 2 ? 33 : 37) + rnd(i + seed) * 5 + grow; return `${(MX + Math.cos(a) * r * 1.02).toFixed(1)} ${(MY + Math.sin(a) * r * 0.92).toFixed(1)}`; }).join("L");
const RAYS = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 6.2832, b = a + 0.17; return `M${MX} ${MY}L${(MX + Math.cos(a) * 70).toFixed(1)} ${(MY + Math.sin(a) * 70).toFixed(1)}L${(MX + Math.cos(b) * 70).toFixed(1)} ${(MY + Math.sin(b) * 70).toFixed(1)}Z`; }).join("");

const TEAR = (lift: number) => `M0 80V${40 - lift}${Array.from({ length: 110 }, (_, i) => `L${i * 40 + Math.round(rnd(i + 5) * 26)} ${(38 - lift + (rnd(i + 300 + lift) - 0.5) * 9 - 7 * Math.sin(i * 0.23)).toFixed(1)}`).join("")}L4400 ${40 - lift}V80Z`;

export function Hero() {
  const root = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const to = new URLSearchParams(location.search).get("to"); // ?to=<section>: the course page's back link
    const late: number[] = to ? [300, 1500].map((ms) => window.setTimeout(() => goTo(to, false), ms)) : [];
    const el = root.current!, c = cv.current!, st = stage.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // the answer sheet itself: numbered rows, four choices each, a few already filled in with a pencil
    const print = () => {
      const w = c.clientWidth, h = c.clientHeight; if (!w) return;
      const r = Math.min(2, devicePixelRatio || 1), g = c.getContext("2d")!; c.width = w * r; c.height = h * r; g.scale(r, r);
      const row = Math.max(30, Math.min(40, w / 48)), R = row * 0.33, col = row * 6.6; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 1.2;
      const font = getComputedStyle(el).getPropertyValue("--font-display") || "sans-serif", rows = Math.ceil(h / row);
      for (let x = -row, k = 0; x < w; x += col, k++) for (let j = 0; j < rows; j++) {
        const y = (j + 0.6) * row, n = k * rows + j + 1; g.fillStyle = g.strokeStyle = "#f6cfae";
        g.font = `600 ${row * 0.36}px ${font}`; g.fillText(String(n), x + row * 1.2, y);
        const pick = rnd(n) < 0.34 ? Math.floor(rnd(n + 7) * 4) : -1;
        for (let i = 0; i < 4; i++) { const cx = x + row * (2.2 + i); g.beginPath(); g.arc(cx, y, R, 0, 6.2832); if (i === pick) { g.fillStyle = "#e6dccf"; g.fill(); g.fillStyle = "#f6cfae"; } else { g.stroke(); g.font = `500 ${row * 0.34}px ${font}`; g.fillText("กขคง"[i], cx, y + 1); } }
      }
    };
    print(); const ro = new ResizeObserver(print); ro.observe(c); document.fonts?.ready.then(print);
    // it bursts once the loading screen has gone
    const go = () => el.setAttribute("data-burst", "");
    const covered = () => { const t = document.elementFromPoint(innerWidth / 2, Math.min(innerHeight - 4, 300)); return !!t && !el.contains(t) && !t.closest("main") && scrollY < 40; };
    let tries = 0; const wait = window.setInterval(() => { if (tries++ < 80 && covered()) return; clearInterval(wait); late.push(window.setTimeout(go, calm ? 0 : 450)); }, 100);
    let raf = 0, mx = 0, my = 0, tx = 0, ty = 0, s = 0, seen = true;
    const step = () => {
      raf = 0; mx += (tx - mx) * 0.09; my += (ty - my) * 0.09; const want = Math.min(1, Math.max(0, scrollY / innerHeight)); s += (want - s) * 0.18;
      st.style.setProperty("--mx", mx.toFixed(4)); st.style.setProperty("--my", my.toFixed(4)); st.style.setProperty("--s", s.toFixed(4));
      if (seen && Math.abs(tx - mx) + Math.abs(ty - my) + Math.abs(want - s) > 0.003) wake();
    };
    const wake = () => { if (!raf && !calm) raf = requestAnimationFrame(step); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; wake(); };
    const roll = () => { if (seen) wake(); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; el.toggleAttribute("data-off", !seen); }); io.observe(el);
    el.addEventListener("pointermove", move); addEventListener("scroll", roll, { passive: true });
    return () => { late.forEach(clearTimeout); clearInterval(wait); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.removeEventListener("pointermove", move); removeEventListener("scroll", roll); };
  }, []);
  const at = (o: Record<string, string | number>) => o as React.CSSProperties;
  return (
    <section className="h26-hero" ref={root}>
      <canvas ref={cv} aria-hidden="true" />
      <div className="h26-stage" ref={stage}>
        <svg viewBox="0 0 100 84" aria-hidden="true">
          <defs>
            <pattern id="h26-pt" width="1.5" height="1.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx=".75" cy=".75" r=".46" fill="#ffc93c" /></pattern>
            <clipPath id="h26-hl"><path d={`M${hole(0, 3)}Z`} /></clipPath>
          </defs>
          <path d={`M${hole(3.4, 60)}Z`} fill="#3c230a" opacity=".16" transform="translate(.8 1.6)" /><path d={`M${hole(2.6, 60)}Z`} fill="#fff" />
          <g clipPath="url(#h26-hl)"><path d="M-30 -30H130V130H-30Z" fill="#ff7a1a" /><path d={RAYS} fill="url(#h26-pt)" /><circle cx={MX} cy={MY} r="21" fill="#ffc93c" /></g>
        </svg>
        {BITS.map(([n, x, y, w, h, r, d, k], i) => (
          <div key={n} className="h26-bit" aria-hidden="true" style={at({ left: `calc(var(--u) * ${x})`, top: `calc(var(--u) * ${y})`, width: `calc(var(--u) * ${w})`, height: `calc(var(--u) * ${h})`, zIndex: d > 2.4 ? 6 : 2, "--d": d, "--x": MX - x - w / 2, "--y": MY - y - h / 2, "--r": `${r}deg`, "--i": i })}>
            <div style={{ clipPath: `polygon(${CUT[k]})` }}><img src={img(`h26-w${n}.webp`)} alt="" style={{ clipPath: `polygon(${CUT[k]})` }} /></div>
          </div>
        ))}
        {KIDS.map(([n, x, y, w, alt], i) => <img key={n} className="h26-kid" src={img(`h26-k${n}.webp`)} alt={alt} style={at({ left: `calc(var(--u) * ${x})`, top: `calc(var(--u) * ${y})`, width: `calc(var(--u) * ${w})`, zIndex: 3 + i, "--d": 0.5 + i * 0.35, "--i": i })} />)}
      </div>
      <svg className="h26-tear" viewBox="0 0 4400 64" aria-hidden="true"><path d={TEAR(9)} fill="#fff" /><path d={TEAR(0)} fill="#fffaf3" /></svg>
      <div className="h26-say">
        <h1><span>เด็กไทยเก่งกว่า</span> <span>ที่ข้อสอบวัดได้</span></h1>
        <div className="h26-go"><a className="h26-btn" href={START("free")}>ลองฟรี</a><button type="button" className="h26-btn h26-alt" onClick={() => goTo("h26-courses")}>ดูเส้นทาง</button></div>
      </div>
    </section>
  );
}
