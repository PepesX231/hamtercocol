"use client";
import { useEffect, useRef } from "react";
import { START } from "@/lib/pathway";
import { img, LINE_URL } from "@/lib/site";

// The ending, one still from a film: a small hamster on a long straight road looks at a huge sun. Nobody walks (owner, 25 ธ.ค.). When the scene comes in,
// the sun bursts up from behind the torn edge of the ground and its rays shoot over the whole sky (owner: "ยิ่งใหญ่"); after that only the rays turn.
// Layers, back to front: rays (canvas) + sun (svg), both moved by CSS alone > the ground (canvas, drawn once) > hamster > words.
// The ground is a real perspective: z = distance ahead, X = sideways, road half-width 1. The stops are painted longer the further they lie, as real road markings are.
const STOPS: [string, number, number][] = [["ชิ้นแรกเสร็จ", 1.62, 0.8], ["ขึ้นเวทีแข่ง", 2.62, 1.25], ["ติดมหาลัย", 4.15, 2.25], ["ขายได้จริง", 6.9, 5.2]]; // [words, from z, length]
const NEAR = 0.7, FAR = 900, HC = 1.16, HAM = 1.17, INK = "#1d1712", PAPER = "#fffaf3";
const rnd = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const spikes = (n: number, long: number, short: number, base: number) => Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * 6.2832, q = i % 2 ? base : i % 4 ? short : long; return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join("L");

export function Road() {
  const root = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null), ham = useRef<HTMLImageElement>(null), ray = useRef<HTMLCanvasElement>(null), sun = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, c = cv.current!, g = c.getContext("2d")!, h = ham.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0;
    const grain = (many: number, a: number) => { const t = document.createElement("canvas"); t.width = t.height = 512; const q = t.getContext("2d")!; q.fillStyle = `rgba(255,250,243,${a})`; for (let i = 0; i < many; i++) q.fillRect(rnd(i) * 512, rnd(i + 0.5) * 512, 1.5, 1.5); return g.createPattern(t, "repeat")!; };
    // rays printed in dots that get smaller with the distance, so they end in nothing instead of at an edge
    const rays = (R: number) => {
      const t = ray.current!, reach = R * 3.1, k = Math.min(1.5, 1500 / reach), q = t.getContext("2d")!, step = Math.max(8, R * 0.032), n = 30;
      t.width = t.height = Math.round(reach * 2 * k); t.style.width = t.style.height = `${reach * 2}px`; q.setTransform(k, 0, 0, k, reach * k, reach * k);
      for (const [turn, col] of [[0, "#ff8a30"], [0.5, "#ffc93c"]] as [number, string][]) {
        q.fillStyle = col; q.beginPath();
        for (let y = -reach, j = 0; y < reach; y += step / 2, j++) for (let x = -reach + (j % 2 ? step / 2 : 0); x < reach; x += step) {
          const d = Math.hypot(x, y); if (d < R * 0.9 || d > reach) continue;
          const a = (((Math.atan2(y, x) / 6.2832) * n + turn + n) % 1), m = Math.abs(a - 0.5); if (m > 0.235) continue;
          const s = step * 0.36 * Math.pow(1 - d / reach, 0.75) * (m > 0.2 ? 0.7 : 1); if (s < 0.4) continue; q.moveTo(x + s, y); q.arc(x, y, s, 0, 6.2832);
        }
        q.fill();
      }
    };
    const build = () => {
      const box = el.querySelector<HTMLElement>(":scope > .h26-hope")!, h2 = box.querySelector("h2")!, wide = W > 860, r = Math.min(W > 2200 ? 1.25 : 2, devicePixelRatio || 1);
      // the horizon runs between the headline and the buttons (on phones: under both)
      const vy = Math.round(wide ? Math.max(H * 0.5, 96 + h2.offsetHeight) : H * 0.56), drop = H - vy, f = wide ? drop / HC : Math.min(drop / 1.05, W * 0.62), hc = drop / f;
      box.style.top = wide ? `${vy - 26 - h2.offsetHeight}px` : "";
      const vx = W > 2100 ? W / 2 + 270 : W * (wide ? 0.65 : 0.5), R = wide ? Math.min((vy - 50) / 1.12, W * 0.21) : Math.min(W * 0.4, (vy - box.offsetTop - box.offsetHeight - 8) / 1.2);
      sun.current!.style.cssText = `left:${vx}px;top:${vy}px;--R:${R}px`; rays(R);
      c.width = Math.round(W * r); c.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0); g.lineJoin = "round";
      const X = (x: number, z: number) => vx + (f * x) / z, Y = (z: number) => vy + (f * hc) / z;
      const quad = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, z], i) => { if (i) g.lineTo(X(x, z), Y(z)); else g.moveTo(X(x, z), Y(z)); }); g.closePath(); };
      const skin = (p: CanvasPattern) => { g.save(); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = p; g.fillRect(0, 0, c.width, c.height); g.restore(); };
      const lane = (a: number, b: number) => quad([[a, NEAR], [a, FAR], [b, FAR], [b, NEAR]]);
      // the ground is a sheet of paper with a torn top edge; the sun stands behind it
      const edge = (dy: number) => { g.beginPath(); g.moveTo(-40, H + 40); g.lineTo(-40, vy + dy); for (let x = -40, i = 0; x < W + 60; x += 26 + rnd(i) * 30, i++) g.lineTo(x, vy - 3 + dy + (rnd(i + 40 + dy) - 0.5) * 5); g.lineTo(W + 60, H + 40); g.closePath(); };
      g.save(); g.shadowColor = "rgba(90,40,0,.45)"; g.shadowBlur = 16 * r; g.shadowOffsetY = -3 * r; g.fillStyle = "#fff"; edge(0); g.fill(); g.restore();
      g.fillStyle = PAPER; edge(8); g.fill();
      g.save(); g.beginPath(); g.rect(0, vy + 6, W, H); g.clip(); // nothing on the ground may reach over its edge
      // sunlight lies on the land, in the same dots
      const light = (cols: [string, number][], reach: number, side: number) => { for (const [col, add] of cols) { const st = 11; g.fillStyle = col; g.beginPath();
        for (let y = vy + 14, j = 0; y < H; y += st / 2, j++) { const t = (y - vy) / (drop * reach); if (t >= 1) break; const w = R * side + (y - vy) * 1.5; for (let x = (j % 2 ? st / 2 : 0) + vx - Math.ceil(vx / st) * st; x < W + st; x += st) { const s = st * 0.42 * (Math.exp(-(((x - vx) / w) ** 2)) * (1 - t) ** 0.8) + add; if (s > 0.5) { g.moveTo(x + s, y); g.arc(x, y, s, 0, 6.2832); } } } g.fill(); } };
      light([["#ffc93c", 0], ["#ff8a30", -1.9]], 0.95, 1.7);
      lane(-1.07, 1.07); g.save(); g.shadowColor = "rgba(60,35,10,.34)"; g.shadowBlur = 18 * r; g.fillStyle = "#fff"; g.fill(); g.restore();
      lane(-1, 1); g.fillStyle = INK; g.fill(); skin(grain(17000, 0.34));
      const more = grain(40000, 0.4); for (const [a, b] of [[-0.8, -0.5], [0.5, 0.8]]) { lane(a, b); skin(more); }
      g.save(); lane(-1, 1); g.clip(); light([["#ffb52e", -0.4]], 0.16, 0.9); g.restore();
      g.fillStyle = PAPER; lane(-0.95, -0.915); g.fill(); lane(0.915, 0.95); g.fill();
      for (let z = 0.8, q = 0; z < 60; z += q * 1.9) { q = z * 0.075; if (STOPS.some(([, a, l]) => z + q > a - l * 0.12 && z < a + l * 1.05)) continue; for (const s of [-0.05, 0.02]) { quad([[s, z], [s, z + q], [s + 0.03, z + q], [s + 0.03, z]]); g.fill(); } }
      const font = getComputedStyle(el).getPropertyValue("--font-display") || "sans-serif";
      STOPS.forEach(([t, z0, l]) => {
        const k = document.createElement("canvas"); k.width = 1400; k.height = 560; const q = k.getContext("2d")!; q.font = `700 200px ${font}`; const m = q.measureText(t).width; q.font = `700 ${Math.min(360, (200 * 1360) / m)}px ${font}`; q.textAlign = "center"; q.fillStyle = PAPER; q.fillText(t, 700, 430);
        // row by row, each row at its own distance; every word sits left of the middle by the same share, so the four stand in one straight line
        const y1 = Math.min(H, Y(z0)), st = 1 / r, half = wide ? 0.7 : 0.62, left = wide ? 0.2 : 0.3;
        for (let y = Math.floor(Y(z0 + l)); y < y1; y += st) { const d = (f * hc) / (y + st / 2 - vy), u = 1 - (d - z0) / l; if (u < 0 || u >= 1) continue; const hw = (half * f) / d, tall = Math.min(40, Math.max(1, (560 * d * d * st) / (l * f * hc))); g.drawImage(k, 0, Math.min(559 - tall, u * 559), 1400, tall, X(-left, d) - hw, y, hw * 2, st * 1.5); }
      });
      // the hamster stands with the sun in front, so its long shadow falls towards us
      const s = wide ? Math.min((f / HAM) * 1.36, W * 0.29) : (f / HAM) * 0.8, hx = vx + s * (wide ? 0.62 : 0.66), hy = Y(HAM);
      const sh = g.createLinearGradient(0, hy - 10, 0, H); sh.addColorStop(0, "rgba(29,14,4,.78)"); sh.addColorStop(1, "rgba(29,14,4,.42)"); g.fillStyle = sh;
      const far = (x: number) => vx + ((x - vx) * (H + 20 - vy)) / (hy - vy); g.beginPath(); g.moveTo(hx - s * 0.21, hy - s * 0.04); g.lineTo(hx + s * 0.21, hy - s * 0.04); g.lineTo(far(hx + s * 0.25), H + 20); g.lineTo(far(hx - s * 0.25), H + 20); g.closePath(); g.fill();
      g.restore();
      h.style.width = `${s}px`; h.style.left = `${hx - s * 0.457}px`; h.style.top = `${hy - (s * h.naturalHeight) / (h.naturalWidth || 1)}px`;
    };
    const size = () => { const w = c.clientWidth, k = c.clientHeight; if (!w || (w === W && k === H)) return; W = w; H = k; build(); };
    const again = () => { if (W) build(); };
    const ro = new ResizeObserver(size); ro.observe(c); document.fonts?.ready.then(again); if (!h.complete || !h.naturalWidth) h.addEventListener("load", again);
    // the burst plays each time the scene comes in; out of sight everything stands still
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1]; if (e.intersectionRatio > 0.42 || calm) el.setAttribute("data-rise", ""); else if (!e.isIntersecting) el.removeAttribute("data-rise"); }, { threshold: [0, 0.43] }); io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); h.removeEventListener("load", again); };
  }, []);
  return (
    <section className="h26-road" ref={root}>
      <div className="h26-sun" ref={sun} aria-hidden="true">
        <canvas ref={ray} />
        <i />
        <svg viewBox="-140 -140 280 280"><path d={`M${spikes(26, 136, 120, 101)}Z`} fill="#ff6a13" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" /></svg>
        <svg viewBox="-140 -140 280 280"><path d={`M${spikes(26, 118, 109, 96)}Z`} fill="#ffa21f" /></svg>
        <svg viewBox="-140 -140 280 280"><circle r="97" fill="#ffc93c" /><circle r="70" fill="#ffdc6e" /><circle r="42" fill="#fff0b8" /></svg>
      </div>
      <canvas ref={cv} role="img" aria-label={`ถนนยาวไปถึงพระอาทิตย์ บนถนนเขียนว่า ${STOPS.map((s) => s[0]).join(" ")}`} />
      <img ref={ham} src={img("h26-ham.webp")} alt="แฮมสเตอร์สะพายเป้ ผ้าพันคอปลิวลม ยืนมองพระอาทิตย์" />
      <div className="h26-hope">
        <h2><span>น้องไปได้ไกล</span> <span>กว่าที่คิด</span></h2>
        <div className="h26-go"><a className="h26-btn" href={START("free")}>เริ่มชิ้นแรก ฟรี</a><a className="h26-btn h26-line" href={LINE_URL} target="_blank" rel="noopener">ทัก LINE ถามทีม</a></div>
      </div>
    </section>
  );
}
