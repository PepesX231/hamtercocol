"use client";
import { useEffect, useRef } from "react";
import { START } from "@/lib/pathway";
import { LINE_URL } from "@/lib/site";

// The ending, shot like a film (owner's reference, 25 ธ.ค.): the camera follows a small hamster down a printed road towards the sun, paper strips
// fly past, and every stop is painted on the asphalt. Scrolling is the walk. A real perspective: z = distance ahead, X = sideways, road half-width 1.
const STOPS = ["ชิ้นแรกเสร็จ", "ขึ้นเวทีแข่ง", "ติดมหาลัย", "ขายได้จริง"], GAP = 3.1, FIRST = 2.05, LONG = 1.25, TRIP = GAP * 3 + 0.75, FAR = 900, HAM = 1.2;
const BEND: [number, number][] = [[-5, 0], [3.4, 0], [6.4, 0.9], [9.4, -0.5], [13, 0.7], [18, 0], [2000, 0]];
const mid = (z: number) => { for (let i = 1; i < BEND.length; i++) if (z <= BEND[i][0]) { const [a, x] = BEND[i - 1], [b, y] = BEND[i]; return x + ((y - x) * (z - a)) / (b - a); } return 0; };
const INK = "#1d1712", PAPER = "#fffaf3";
const rnd = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
// strips of torn paper lying beside the road: [side, inner X, width, from z, length, look]
const STRIPS = Array.from({ length: 34 }, (_, i) => { const s = i % 2 ? 1 : -1, lane = ((i >> 1) % 3), z = 0.7 + (i >> 1) * 1.15 + rnd(i) * 0.6; return { s, x: 1.5 + lane * 1.25 + rnd(i + 9) * 0.35, w: 0.45 + rnd(i + 3) * 0.6, z, l: 1.5 + rnd(i + 5) * 2.2, look: Math.floor(rnd(i + 7) * 5), n: i }; });

export function Road() {
  const root = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null), ham = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = root.current!, c = cv.current!, g = c.getContext("2d")!, h = ham.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const feet = [...h.querySelectorAll<SVGGElement>(".h26-foot")], body = h.querySelector<SVGGElement>(".h26-bod")!;
    let top = 0, W = 0, H = 0, r = 1, raf = 0, cam = 0, to = 0, seen = false, words: HTMLCanvasElement[] = [], tex: Record<string, CanvasPattern> = {};
    const tile = (n: number, paint: (q: CanvasRenderingContext2D) => void) => { const t = document.createElement("canvas"); t.width = t.height = n; paint(t.getContext("2d")!); return g.createPattern(t, "repeat")!; };
    const dots = (n: number, rad: number, a: string, b: string) => tile(n, (q) => { q.fillStyle = b; q.fillRect(0, 0, n, n); q.fillStyle = a; q.beginPath(); for (const [x, y] of [[0, 0], [n, 0], [0, n], [n, n], [n / 2, n / 2]]) { q.moveTo(x + rad, y); q.arc(x, y, rad, 0, 6.2832); } q.fill(); });
    const make = () => {
      const grain = (many: number, col: string) => tile(256, (q) => { q.fillStyle = col; for (let i = 0; i < many; i++) q.fillRect(Math.random() * 256, Math.random() * 256, 1.4, 1.4); });
      const n = Math.round(13 * r);
      tex = { sand: grain(5200, "rgba(255,250,243,.5)"), sand2: grain(13000, "rgba(255,250,243,.62)"), d0: dots(n, n * 0.24, INK, PAPER), d1: dots(n, n * 0.29, PAPER, INK), d2: dots(n, n * 0.24, "#ff7a1a", PAPER), d3: dots(n, n * 0.26, "#ffc93c", "#ff7a1a"), d4: dots(n, n * 0.24, INK, "#8fd0f2") };
      const font = getComputedStyle(el).getPropertyValue("--font-display") || "sans-serif";
      words = STOPS.map((t) => { const k = document.createElement("canvas"); k.width = 1024; k.height = 420; const q = k.getContext("2d")!; q.font = `700 200px ${font}`; const m = q.measureText(t).width; q.font = `700 ${Math.min(270, (200 * 980) / m)}px ${font}`; q.textAlign = "center"; q.textBaseline = "alphabetic"; q.fillStyle = PAPER; q.fillText(t, 512, 318); return k; });
    };
    const draw = () => {
      const wide = W > H, vx = W * (wide ? 0.62 : 0.5), vy = H * (wide ? 0.27 : 0.47), drop = H - vy, f = wide ? drop / 1.32 : Math.min(drop / 1.1, W * 0.56), hc = drop / f, sway = mid(cam + 1.6);
      const X = (x: number, z: number) => vx + (f * (x - sway * Math.min(1, 1.6 / z))) / z, Y = (z: number) => vy + (f * hc) / z;
      const quad = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, z], i) => { const d = Math.max(0.72, z - cam); if (i) g.lineTo(X(x, d), Y(d)); else g.moveTo(X(x, d), Y(d)); }); g.closePath(); };
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = "round";
      // the sun, bigger as we come near
      const R = Math.min(Math.min(W, H) * (0.13 + 0.1 * (cam / TRIP) ** 1.6), wide ? 1e4 : (vy - top) / 1.44);
      g.beginPath(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * 6.2832, q = R * (i % 2 ? 1.24 : 1.42); g.lineTo(vx + Math.cos(a) * q, vy + Math.sin(a) * q); } g.closePath();
      g.save(); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = tex.d2; g.fillRect(0, 0, c.width, c.height); g.restore();
      g.fillStyle = "#ffc93c"; g.beginPath(); g.arc(vx, vy, R * 1.05, 0, 6.2832); g.fill();
      // the ground hides the sun's lower half
      g.fillStyle = PAPER; g.fillRect(0, vy + 1, W, H - vy);
      const skin = (k: string) => { g.save(); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = tex[k]; g.fillRect(0, 0, c.width, c.height); g.restore(); };
      [...STRIPS].reverse().forEach((s) => {
        if (s.z + s.l < cam + 0.72 || s.z > cam + 26) return;
        const a = s.x * s.s, b = (s.x + s.w) * s.s, pts: [number, number][] = [[a, s.z + 0.25 * rnd(s.n)]], N = 9;
        for (let i = 1; i < N; i++) pts.push([a + s.s * (rnd(s.n * 31 + i) - 0.5) * 0.07, s.z + (s.l * i) / N]);
        pts.push([a + (b - a) * 0.35, s.z + s.l], [b, s.z + s.l * 0.82], [b + s.s * 0.1, s.z + s.l * 0.3], [a + (b - a) * 0.7, s.z]);
        const mv = pts.map(([x, z]) => [x + mid(z), z] as [number, number]), k = Math.min(1, 1.6 / Math.max(0.72, s.z - cam));
        quad(mv); g.save(); g.shadowColor = "rgba(60,35,10,.35)"; g.shadowBlur = 14 * k * r; g.shadowOffsetY = 8 * k * r; g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineWidth = 16 * k; g.fill(); g.stroke(); g.restore();
        quad(mv); skin(`d${s.look}`);
      });
      // the road
      const zs = [cam + 0.72, ...BEND.map((b) => b[0]).filter((z) => z > cam + 0.72 && z < cam + FAR), cam + FAR];
      const lane = (a: number, b: number) => quad([...zs.map((z) => [mid(z) + a, z] as [number, number]), ...[...zs].reverse().map((z) => [mid(z) + b, z] as [number, number])]);
      lane(-1.09, 1.09); g.save(); g.shadowColor = "rgba(60,35,10,.4)"; g.shadowBlur = 22 * r; g.fillStyle = "#fff"; g.fill(); g.restore();
      lane(-1, 1); g.fillStyle = INK; g.fill(); skin("sand");
      for (const [a, b] of [[-0.78, -0.5], [-0.3, -0.12], [0.2, 0.34], [0.55, 0.86]]) { lane(a, b); skin("sand2"); }
      g.fillStyle = PAPER; lane(-0.945, -0.915); g.fill(); lane(0.915, 0.945); g.fill();
      const inWord = (z: number) => STOPS.some((_, i) => z > FIRST + i * GAP - 0.42 && z < FIRST + i * GAP + LONG + 0.05);
      for (let z = Math.floor(cam / 0.46) * 0.46; z < cam + 22; z += 0.46) if (!inWord(z)) for (const s of [-0.05, 0.02]) { const e = z + 0.25; if (e < cam + 0.73) continue; quad([[mid(z) + s, z], [mid(e) + s, e], [mid(e) + s + 0.03, e], [mid(z) + s + 0.03, z]]); g.fill(); }
      // the words, painted on the ground: row by row, each row at its own distance
      words.forEach((w, i) => {
        const z0 = FIRST + i * GAP, y0 = Math.max(vy, Y(Math.max(0.72, z0 + LONG - cam))), y1 = Math.min(H, Y(Math.max(0.72, z0 - cam))); if (z0 + LONG < cam + 0.72 || y1 - y0 < 3) return;
        for (let y = Math.floor(y0); y < y1; y++) { const d = (f * hc) / (y + 0.5 - vy), t = 1 - (d + cam - z0) / LONG; if (t < 0 || t >= 1) continue; const hw = (0.68 * f) / d; g.drawImage(w, 0, t * 419, 1024, 1, X(mid(d + cam) - 0.2, d) - hw, y, hw * 2, 1.35); }
      });
      // the hamster, always at the same distance; the sun is ahead, so its shadow falls towards us
      const hx = X(mid(cam + HAM) + 0.69, HAM), hy = Y(HAM), s = (f / HAM) * 0.56, step = cam * 9, up = Math.abs(Math.sin(step)) * s * 0.035;
      g.fillStyle = "rgba(0,0,0,.55)"; g.beginPath(); g.moveTo(hx - s * 0.24, hy - s * 0.03); g.bezierCurveTo(hx - s * 0.7, hy + s * 0.3, hx - s * 0.95, hy + s * 0.75, hx - s * 0.6, hy + s * 0.85); g.bezierCurveTo(hx - s * 0.2, hy + s * 0.85, hx + s * 0.1, hy + s * 0.35, hx + s * 0.24, hy - s * 0.03); g.fill();
      h.style.width = `${s}px`; h.style.transform = `translate(${(hx - s / 2).toFixed(1)}px, ${(hy - s * 1.17).toFixed(1)}px)`;
      body.setAttribute("transform", `translate(0 ${((-up / s) * 200).toFixed(1)}) rotate(${(Math.sin(step) * 3).toFixed(2)} 100 200)`);
      feet.forEach((e, i) => e.setAttribute("transform", `translate(0 ${(-Math.max(0, Math.sin(step + i * Math.PI)) * 13).toFixed(1)})`));
    };
    const tick = () => { cam += (to - cam) * 0.11; if (Math.abs(to - cam) < 0.002) cam = to; draw(); raf = seen && cam !== to ? requestAnimationFrame(tick) : 0; };
    const scroll = () => { const b = el.getBoundingClientRect(), t = (innerHeight * 0.35 - b.top) / (b.height - innerHeight * 0.75); to = calm ? 0 : TRIP * Math.min(1, Math.max(0, t)); if (seen && !raf && W) raf = requestAnimationFrame(tick); };
    const size = () => { const w = c.clientWidth, k = c.clientHeight; if (!w || (w === W && k === H)) return; W = w; H = k; top = el.querySelector(".h26-go")!.getBoundingClientRect().bottom - c.getBoundingClientRect().top + 8; r = Math.min(W > 2200 ? 1 : 1.5, devicePixelRatio || 1); c.width = W * r; c.height = H * r; make(); draw(); };
    const ro = new ResizeObserver(size); ro.observe(c); document.fonts?.ready.then(() => { if (W) { make(); draw(); } });
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) scroll(); }); io.observe(el);
    addEventListener("scroll", scroll, { passive: true });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener("scroll", scroll); };
  }, []);
  const o = { stroke: "#3a1d10", strokeWidth: 6, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  return (
    <section className="h26-road" ref={root}>
      <div className="h26-film">
        <canvas ref={cv} role="img" aria-label={`แฮมสเตอร์สะพายเป้เดินไปตามถนนสู่พระอาทิตย์ บนถนนเขียนว่า ${STOPS.join(" ")}`} />
        <svg ref={ham} viewBox="0 0 200 240" aria-hidden="true">
          <g className="h26-foot"><ellipse cx="70" cy="222" rx="25" ry="13" fill="#f6b9a4" {...o} /></g>
          <g className="h26-foot"><ellipse cx="130" cy="222" rx="25" ry="13" fill="#f6b9a4" {...o} /></g>
          <g className="h26-bod">
            <circle cx="52" cy="38" r="21" fill="#f59a2f" {...o} /><circle cx="148" cy="38" r="21" fill="#f59a2f" {...o} />
            <path d="M100 18C150 18 168 50 168 84C168 100 184 128 184 160C184 200 150 220 100 220C50 220 16 200 16 160C16 128 32 100 32 84C32 50 50 18 100 18Z" fill="#f9a63a" {...o} />
            <path d="M19 172C34 160 46 190 64 180S88 196 100 186S124 196 138 180S166 160 181 172C176 204 144 217 100 217S24 204 19 172Z" fill="#fff6e6" />
            <path d="M84 21C88 40 92 52 100 62C108 52 112 40 116 21Z" fill="#fff6e6" />
            <path d="M30 104C14 112 6 128 10 142C22 146 32 138 38 126M170 104C186 112 194 128 190 142C178 146 168 138 162 126" fill="#f9a63a" {...o} />
            <path d="M54 92C54 78 66 74 100 74S146 78 146 92L152 164C152 180 140 184 100 184S48 180 48 164Z" fill="#ffc93c" {...o} />
            <path d="M82 74C82 58 118 58 118 74" fill="none" {...o} />
            <path d="M52 108C70 122 130 122 148 108" fill="none" {...o} /><path d="M66 138H134V166C134 172 130 174 100 174S66 172 66 166Z" fill="#ffb01f" {...o} /><path d="M100 118V130" {...o} />
            <ellipse cx="100" cy="203" rx="11" ry="8" fill="#fff" {...o} strokeWidth={5} />
          </g>
        </svg>
        <div>
          <h2><span>น้องไปได้ไกล</span> <span>กว่าที่คิด</span></h2>
          <div className="h26-go"><a className="h26-btn" href={START("free")}>เริ่มชิ้นแรก ฟรี</a><a className="h26-btn h26-line" href={LINE_URL} target="_blank" rel="noopener">ทัก LINE ถามทีม</a></div>
        </div>
      </div>
    </section>
  );
}
