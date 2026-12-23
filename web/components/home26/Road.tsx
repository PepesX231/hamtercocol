"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { START } from "@/lib/pathway";
import { img, LINE_URL } from "@/lib/site";
import { TEAR, rnd } from "./tear";
import { CLOTH, POLE, SLEEVE } from "./flag";

// The ending, a crane shot from a film (owner, 25 ธ.ค. รอบ 5: the paper valley, not an empty white ground). One generated paper collage cut into layers:
// rays (drawn here) > sun > land with the winding road > the near hill with the hamster. The camera moves the layers by depth.
// Every place is given in the drawing's own pixels (1536 x 864, --u in home26.css). A stop: [words, x, y, size] and the same for the phone.
const STOPS: [string, number[], number[]][] = [["ชิ้นแรกเสร็จ", [505, 668, 1.62], [774, 744, 1.36]], ["ขึ้นเวทีแข่ง", [745, 588, 1.24], [812, 628, 1.24]], ["ติดมหาลัย", [330, 470, 1.02], [772, 524, 1.2]], ["ขายได้จริง", [968, 432, 0.84], [872, 452, 1.1]]];
type P = [number, number];
const long = (t: string) => 34 + [...t].filter((c) => !/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(c)).length * 11.4;

export function Road() {
  const root = useRef<HTMLElement>(null), ray = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = root.current!, scene = el.querySelector<HTMLElement>(".h26-scene")!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tile = (q: CanvasRenderingContext2D, n: number, rad: number, a: string, b: string) => { const t = document.createElement("canvas"); t.width = t.height = n; const k = t.getContext("2d")!; k.fillStyle = b; k.fillRect(0, 0, n, n); k.fillStyle = a; k.beginPath(); for (const [x, y] of [[0, 0], [n, 0], [0, n], [n, n], [n / 2, n / 2]]) { k.moveTo(x + rad, y); k.arc(x, y, rad, 0, 6.2832); } k.fill(); return q.createPattern(t, "repeat")!; };
    const LOOK = [["#ff7a1a", "#ffd35a"], ["#ffc93c", "#ff7a1a"], ["#ff5a1f", "#ffb52e"], ["#ffb52e", "#fff0c0"], ["#ffe27a", "#ff5a1f"]];
    // the rays: strips of dotted paper of every length, torn at the ends, flying out of the sun
    const rays = (R: number, reach: number) => {
      const t = ray.current!, k = Math.min(1.5, 1500 / reach), q = t.getContext("2d")!, n = 34; t.width = t.height = Math.round(reach * 2 * k); t.style.width = t.style.height = `${reach * 2}px`;
      const d = Math.max(6, Math.round(R * 0.032)), skins = LOOK.map(([a, b]) => tile(q, d * 2, d * 0.5, a, b)); q.setTransform(k, 0, 0, k, reach * k, reach * k); q.lineJoin = "round";
      for (let i = 0; i < n; i++) {
        const a = ((i + (rnd(i) - 0.5) * 0.35) / n) * 6.2832, from = R * (1.05 + rnd(i + 9) * 0.05), end = Math.min(reach - 6, from + (reach - R) * (i % 2 ? 0.34 + rnd(i + 3) * 0.3 : 0.66 + rnd(i + 3) * 0.34)), w0 = R * (0.05 + rnd(i + 5) * 0.022), w1 = w0 * (1.5 + rnd(i + 6) * 0.6), N = 7;
        const pts: P[] = [[from, -w0]]; for (let j = 1; j < N; j++) pts.push([from + ((end - from) * j) / N, -(w0 + ((w1 - w0) * j) / N) + (rnd(i * 9 + j) - 0.5) * 3]);
        for (let j = 0; j <= 6; j++) pts.push([end + (rnd(i * 13 + j) - 0.5) * R * 0.045, -w1 + (2 * w1 * j) / 6]);
        for (let j = N - 1; j > 0; j--) pts.push([from + ((end - from) * j) / N, w0 + ((w1 - w0) * j) / N + (rnd(i * 7 + j) - 0.5) * 3]); pts.push([from, w0]);
        q.save(); q.rotate(a); q.beginPath(); pts.forEach(([x, y], j) => (j ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath();
        q.save(); q.shadowColor = "rgba(120,50,0,.3)"; q.shadowBlur = 8 * k; q.fillStyle = q.strokeStyle = "#fff"; q.lineWidth = Math.max(3, R * 0.016); q.fill(); q.stroke(); q.restore();
        q.clip(); q.fillStyle = skins[(i * 2 + (i % 3)) % 5]; q.fill(); q.restore();
      }
    };
    let W = 0; const ro = new ResizeObserver(() => { const w = scene.clientWidth; if (!w || w === W) return; W = w; const R = (246 * w) / 1536; rays(R, R * 2.15); }); ro.observe(scene);
    // the camera: it draws back while the scene scrolls in (--z 1 > 0) and leans a little with the pointer
    let raf = 0, z = 1, mx = 0, my = 0, tx = 0, ty = 0, seen = false;
    const step = () => { raf = 0; const want = Math.min(1, Math.max(0, (el.getBoundingClientRect().top / innerHeight - 0.22) / 0.78)); z += (want - z) * 0.14; mx += (tx - mx) * 0.07; my += (ty - my) * 0.07; el.style.setProperty("--z", z.toFixed(4)); el.style.setProperty("--mx", mx.toFixed(4)); el.style.setProperty("--my", my.toFixed(4)); if (seen && Math.abs(want - z) + Math.abs(tx - mx) + Math.abs(ty - my) > 0.002) wake(); };
    const wake = () => { if (!raf && seen && !calm) raf = requestAnimationFrame(step); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; wake(); };
    addEventListener("scroll", wake, { passive: true }); el.addEventListener("pointermove", move); if (calm) el.style.setProperty("--z", "0");
    // the burst plays each time the scene comes in; out of sight everything stands still
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1]; seen = e.isIntersecting; wake(); if (e.intersectionRatio > 0.42 || calm) el.setAttribute("data-rise", ""); else if (!seen) el.removeAttribute("data-rise"); }, { threshold: [0, 0.43] }); io.observe(el);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener("scroll", wake); el.removeEventListener("pointermove", move); };
  }, []);
  return (
    <section className="h26-road" ref={root}>
      <div className="h26-scene">
        <div className="h26-sun" aria-hidden="true"><canvas ref={ray} /><img src={img("h26-sun.webp")} alt="" /></div>
        <div className="h26-mid">
          <img className="h26-land" src={img("h26-land.webp")} width={2458} height={1011} alt="ภาพตัดกระดาษ ถนนคดเคี้ยวผ่านหุบเขาไปถึงพระอาทิตย์" />
          {[...STOPS].reverse().map(([words, d, p], i) => {
            const L = long(words);
            return <svg key={words} className="h26-stop" role="img" aria-label={words} viewBox={`0 0 ${L + 14} 78`} style={{ "--ax": d[0], "--ay": d[1], "--ak": d[2], "--px": p[0], "--py": p[1], "--pk": p[2], "--fw": L + 14, "--fd": `${0.5 + (3 - i) * 0.16}s` } as CSSProperties}
              dangerouslySetInnerHTML={{ __html: `<path d="M9 74L40 82L42 79Z" fill="#140a02" opacity=".4"/>${POLE().slice(0, 2).join("")}${CLOTH(L, 32, 1.1 + i)}<text x="${(L * 0.47 + 9).toFixed(1)}" y="31.500" text-anchor="middle">${words}</text>${POLE().slice(2).join("")}${SLEEVE(32)}` }} />;
          })}
        </div>
        <div className="h26-near">
          <img className="h26-crest" src={img("h26-crest.webp")} width={1498} height={470} alt="" />
          <img className="h26-shade" src={img("h26-ham.webp")} width={897} height={908} alt="" />
          <img className="h26-ham" src={img("h26-ham.webp")} width={897} height={908} alt="แฮมสเตอร์สะพายเป้ ผ้าพันคอปลิวลม ยืนมองพระอาทิตย์" />
        </div>
      </div>
      <svg className="h26-tear" viewBox="0 0 4400 64" aria-hidden="true"><path d={TEAR(9)} fill="#fff" /><path d={TEAR(0)} fill="#fff3e3" /></svg>
      <div className="h26-hope">
        <h2><span>น้องไปได้ไกล</span> <span>กว่าที่คิด</span></h2>
        <div className="h26-go"><a className="h26-btn" href={START("free")}>เริ่มชิ้นแรก ฟรี</a><a className="h26-btn h26-line" href={LINE_URL} target="_blank" rel="noopener">ทัก LINE ถามทีม</a></div>
      </div>
    </section>
  );
}
