"use client";
import { useEffect, useRef } from "react";
import { START } from "@/lib/pathway";
import { img, LINE_URL } from "@/lib/site";

// The ending, one still from a film (owner's reference, 25 ธ.ค.): a small hamster stands on a long road and looks at the sun. Nobody walks; only the sun
// comes up behind the torn edge of the ground as the scene scrolls in. A real perspective: z = distance ahead, X = sideways, road half-width 1.
// The stops are painted on the asphalt, longer the further they lie, as real road markings are, so they can all be read from here.
const STOPS: [string, number, number][] = [["ชิ้นแรกเสร็จ", 1.72, 0.86], ["ขึ้นเวทีแข่ง", 3, 1.5], ["ติดมหาลัย", 5.1, 2.7], ["ขายได้จริง", 8.8, 5.6]]; // [words, from z, length]
const BEND: [number, number][] = [[0, 0], [2.7, 0], [4.7, 0.2], [8.4, -0.16], [15.5, 0.34], [34, 0], [2000, 0]], NEAR = 0.7, FAR = 900, HAM = 1.17, HAMX = 0.66;
const mid = (z: number) => { for (let i = 1; i < BEND.length; i++) if (z <= BEND[i][0]) { const [a, x] = BEND[i - 1], [b, y] = BEND[i]; return x + ((y - x) * (z - a)) / (b - a); } return 0; };
const INK = "#1d1712", PAPER = "#fffaf3";
const rnd = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
// strips of torn paper beside the road: [side, inner X, width, from z, length, look]
const STRIPS: [number, number, number, number, number, number][] = [
  [-1, 1.45, 0.95, 0.75, 1.5, 0], [-1, 2.9, 0.8, 1.15, 1.7, 2], [-1, 1.5, 0.75, 2.75, 2.2, 3], [-1, 2.7, 0.9, 3.4, 2.6, 4], [-1, 1.5, 0.9, 5.7, 4.2, 0], [-1, 3.2, 1, 6.8, 5, 2],
  [1, 1.5, 0.9, 0.9, 1.6, 3], [1, 2.8, 0.85, 1.35, 1.6, 0], [1, 1.5, 0.75, 3, 2, 2], [1, 2.65, 0.95, 3.5, 2.8, 4], [1, 4.1, 0.9, 2.6, 2, 3], [1, 1.5, 0.95, 5.8, 4, 0], [1, 3.1, 1.1, 7.2, 5, 3],
];

export function Road() {
  const root = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null), ham = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = root.current!, c = cv.current!, out = c.getContext("2d")!, h = ham.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const land = document.createElement("canvas"), g = land.getContext("2d")!; // the ground and all on it, drawn once
    let W = 0, H = 0, r = 1, raf = 0, sun = 0, to = 0, seen = false, last = 0, vx = 0, vy = 0, R = 0, rays: CanvasPattern;
    const tile = (n: number, paint: (q: CanvasRenderingContext2D) => void) => { const t = document.createElement("canvas"); t.width = t.height = n; paint(t.getContext("2d")!); return g.createPattern(t, "repeat")!; };
    const dots = (n: number, rad: number, a: string, b: string) => tile(n, (q) => { q.fillStyle = b; q.fillRect(0, 0, n, n); q.fillStyle = a; q.beginPath(); for (const [x, y] of [[0, 0], [n, 0], [0, n], [n, n], [n / 2, n / 2]]) { q.moveTo(x + rad, y); q.arc(x, y, rad, 0, 6.2832); } q.fill(); });
    const grain = (many: number, a: number) => tile(512, (q) => { q.fillStyle = `rgba(255,250,243,${a})`; for (let i = 0; i < many; i++) q.fillRect(rnd(i) * 512, rnd(i + 0.5) * 512, 1.5, 1.5); });
    const build = () => {
      const wide = W > 860, drop = H - (vy = H * (wide ? 0.34 : 0.47)), f = wide ? drop / 1.16 : Math.min(drop / 1.05, W * 0.6), hc = drop / f, box = el.querySelector<HTMLElement>(":scope > div")!;
      vx = W * (wide ? 0.63 : 0.5); if (W > 2100) vx = W / 2 + 270;
      const under = box.offsetTop + box.offsetHeight; R = wide ? Math.min(vy - 84, W * 0.13) / 1.2 : (vy - under - 12) / 1.3;
      const X = (x: number, z: number) => vx + (f * x) / z, Y = (z: number) => vy + (f * hc) / z;
      const quad = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, z], i) => { const d = Math.max(NEAR, z); if (i) g.lineTo(X(x, d), Y(d)); else g.moveTo(X(x, d), Y(d)); }); g.closePath(); };
      const skin = (p: CanvasPattern) => { g.save(); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = p; g.fillRect(0, 0, land.width, land.height); g.restore(); };
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = "round";
      // the ground is a sheet of paper with a torn top edge; the sun stands behind it
      g.beginPath(); g.moveTo(-40, H + 40); g.lineTo(-40, vy + 6);
      for (let x = -40, i = 0; x < W + 60; x += 26 + rnd(i) * 30, i++) g.lineTo(x, vy - 3 + (rnd(i + 40) - 0.5) * 5); g.lineTo(W + 60, H + 40); g.closePath();
      g.save(); g.shadowColor = "rgba(60,35,10,.32)"; g.shadowBlur = 14 * r; g.shadowOffsetY = -3 * r; g.fillStyle = "#fff"; g.fill(); g.restore();
      g.save(); g.clip(); g.translate(0, 7); g.fillStyle = PAPER; g.fillRect(-40, vy, W + 100, H); g.restore();
      if (wide) { // the edge fades away before it would run through the headline
        const end = box.offsetLeft + box.offsetWidth, fade = g.createLinearGradient(end, 0, Math.max(end + 80, vx - R * 1.25), 0); fade.addColorStop(0, "#000"); fade.addColorStop(1, "rgba(0,0,0,0)");
        g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = fade; g.fillRect(0, vy - 40, vx - R * 1.25, 80); g.restore();
      }
      g.save(); g.beginPath(); g.rect(0, vy - 1, W, H); g.clip(); // nothing on the ground may reach over its edge
      const n = Math.round(11 * r), looks = [dots(n, n * 0.24, INK, PAPER), dots(n, n * 0.29, PAPER, INK), dots(n, n * 0.24, "#ff7a1a", PAPER), dots(n, n * 0.26, "#ffc93c", "#ff7a1a"), dots(n, n * 0.24, INK, "#8fd0f2")]; rays = looks[2];
      const stop = box.offsetLeft + box.offsetWidth + 40;
      [...STRIPS].sort((a, b) => b[3] - a[3]).forEach(([s, x, w, z, l, look], i) => {
        const a = x * s, b = (x + w) * s, pts: [number, number][] = [[a, z + 0.12 * l]], N = 14;
        for (let k = 1; k < N; k++) pts.push([a + s * (rnd(i * 31 + k) - 0.5) * 0.05, z + l * (0.12 + (0.8 * k) / N)]);
        pts.push([a + (b - a) * 0.3, z + l], [b, z + l * 0.86], [b + s * 0.08, z + l * 0.35], [a + (b - a) * 0.72, z]);
        const mv = pts.map(([px, pz]) => [px + mid(pz), pz] as [number, number]), k = Math.min(1, 1.5 / z);
        if (wide && mv.some(([px, pz]) => X(px, Math.max(NEAR, pz)) < stop && Y(Math.max(NEAR, pz)) < under + 40)) return; // never behind the words and buttons
        quad(mv); g.save(); g.shadowColor = "rgba(60,35,10,.3)"; g.shadowBlur = 12 * k * r; g.shadowOffsetY = 6 * k * r; g.fillStyle = g.strokeStyle = "#fff"; g.lineWidth = 2 + 14 * k; g.fill(); g.stroke(); g.restore();
        quad(mv); skin(looks[look]);
      });
      const zs: number[] = [NEAR, ...BEND.map((b) => b[0]).filter((z) => z > NEAR && z < FAR), FAR];
      const lane = (a: number, b: number) => quad([...zs.map((z) => [mid(z) + a, z] as [number, number]), ...[...zs].reverse().map((z) => [mid(z) + b, z] as [number, number])]);
      lane(-1.075, 1.075); g.save(); g.shadowColor = "rgba(60,35,10,.34)"; g.shadowBlur = 18 * r; g.fillStyle = "#fff"; g.fill(); g.restore();
      lane(-1, 1); g.fillStyle = INK; g.fill(); skin(grain(17000, 0.4));
      const more = grain(48000, 0.55); for (const [a, b] of [[-0.8, -0.5], [-0.32, -0.12], [0.2, 0.36], [0.56, 0.86]]) { lane(a, b); skin(more); }
      g.fillStyle = PAPER; lane(-0.95, -0.92); g.fill(); lane(0.92, 0.95); g.fill();
      for (let z = 0.8, q = 0; z < 40; z += q * 1.9) { q = z * 0.075; if (STOPS.some(([, a, l]) => z + q > a - l * 0.12 && z < a + l * 1.05)) continue; for (const s of [-0.05, 0.02]) { quad([[mid(z) + s, z], [mid(z + q) + s, z + q], [mid(z + q) + s + 0.03, z + q], [mid(z) + s + 0.03, z]]); g.fill(); } }
      const font = getComputedStyle(el).getPropertyValue("--font-display") || "sans-serif";
      STOPS.forEach(([t, z0, l]) => {
        const k = document.createElement("canvas"); k.width = 1400; k.height = 560; const q = k.getContext("2d")!; q.font = `700 200px ${font}`; const m = q.measureText(t).width; q.font = `700 ${Math.min(360, (200 * 1360) / m)}px ${font}`; q.textAlign = "center"; q.fillStyle = PAPER; q.fillText(t, 700, 430);
        // row by row, each row at its own distance
        const y1 = Math.min(H, Y(z0)), st = 1 / r; for (let y = Math.floor(Y(z0 + l)); y < y1; y += st) { const d = (f * hc) / (y + st / 2 - vy), u = 1 - (d - z0) / l; if (u < 0 || u >= 1) continue; const [half, left] = z0 < 2.5 ? [0.66, 0.22] : z0 < 4 ? [0.72, 0.17] : [0.8, 0], hw = (half * f) / d; const tall = Math.min(40, Math.max(1, (560 * d * d * st) / (l * f * hc))); g.drawImage(k, 0, Math.min(559 - tall, u * 559), 1400, tall, X(mid(d) - left, d) - hw, y, hw * 2, st * 1.5); }
      });
      // the hamster stands with the sun in front, so its long shadow falls towards us
      const hx = X(mid(HAM) + HAMX - (wide ? 0 : 0.05), HAM), hy = Y(HAM), s = (f / HAM) * (wide ? 1.04 : 0.8);
      const sh = g.createLinearGradient(0, hy - 10, 0, H); sh.addColorStop(0, "rgba(0,0,0,.72)"); sh.addColorStop(1, "rgba(0,0,0,.4)"); g.fillStyle = sh;
      g.beginPath(); g.moveTo(hx - s * 0.21, hy - s * 0.04); g.lineTo(hx + s * 0.21, hy - s * 0.04); g.bezierCurveTo(hx + s * 0.36, hy + s * 0.2, hx + s * 0.44, H, hx + s * 0.5, H + 20); g.lineTo(hx - s * 0.42, H + 20); g.bezierCurveTo(hx - s * 0.4, H, hx - s * 0.36, hy + s * 0.2, hx - s * 0.21, hy - s * 0.04); g.fill();
      g.restore();
      h.style.width = `${s}px`; h.style.left = `${hx - s * 0.457}px`; h.style.top = `${hy - (s * h.naturalHeight) / (h.naturalWidth || 1)}px`;
    };
    const draw = () => {
      if (!W || !rays) return; const band = Math.min(c.height, Math.ceil((vy + 24) * r)); /* only the strip with the sun changes */ const cy = vy + R * 1.15 * (1 - sun);
      out.setTransform(1, 0, 0, 1, 0, 0); out.save(); out.beginPath(); out.rect(0, 0, c.width, band); out.clip(); out.clearRect(0, 0, c.width, band); out.setTransform(r, 0, 0, r, 0, 0);
      out.beginPath(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * 6.2832 + (1 - sun) * 0.5, q = R * (i % 2 ? 1.06 : 1.2); out.lineTo(vx + Math.cos(a) * q, cy + Math.sin(a) * q); } out.closePath();
      out.save(); out.clip(); out.setTransform(1, 0, 0, 1, 0, 0); out.fillStyle = rays; out.fillRect(0, 0, c.width, c.height); out.restore();
      out.fillStyle = "#ffc93c"; out.beginPath(); out.arc(vx, cy, R * 0.9, 0, 6.2832); out.fill();
      out.setTransform(1, 0, 0, 1, 0, 0); out.drawImage(land, 0, 0, c.width, band, 0, 0, c.width, band); out.restore();
    };
    const all = () => { build(); out.setTransform(1, 0, 0, 1, 0, 0); out.clearRect(0, 0, c.width, c.height); out.drawImage(land, 0, 0); draw(); };
    const tick = (t: number) => { const dt = Math.min(200, t - last || 16); last = t; sun = calm ? to : sun + (to - sun) * (1 - Math.exp(-dt / 230)); if (Math.abs(to - sun) < 0.002) sun = to; draw(); raf = seen && sun !== to ? requestAnimationFrame(tick) : 0; };
    const scroll = () => { const t = (innerHeight * 0.75 - el.getBoundingClientRect().top) / (innerHeight * 0.65); to = calm ? 1 : Math.min(1, Math.max(0, t)); if (seen && !raf && W && sun !== to) { last = 0; raf = requestAnimationFrame(tick); } };
    const size = () => { const w = c.clientWidth, k = c.clientHeight; if (!w || (w === W && k === H)) return; W = w; H = k; r = Math.min(W > 2200 ? 1.25 : 2, devicePixelRatio || 1); c.width = land.width = Math.round(W * r); c.height = land.height = Math.round(H * r); all(); };
    const again = () => { if (W) { build(); draw(); } };
    const ro = new ResizeObserver(size); ro.observe(c); document.fonts?.ready.then(again); if (!h.complete || !h.naturalWidth) h.addEventListener("load", again);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) scroll(); }); io.observe(el);
    addEventListener("scroll", scroll, { passive: true });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); h.removeEventListener("load", again); removeEventListener("scroll", scroll); };
  }, []);
  return (
    <section className="h26-road" ref={root}>
      <canvas ref={cv} role="img" aria-label={`ถนนยาวไปถึงพระอาทิตย์ บนถนนเขียนว่า ${STOPS.map((s) => s[0]).join(" ")}`} />
      <img ref={ham} src={img("h26-ham.webp")} alt="แฮมสเตอร์สะพายเป้ ผ้าพันคอปลิวลม ยืนมองพระอาทิตย์" />
      <div>
        <h2><span>น้องไปได้ไกล</span> <span>กว่าที่คิด</span></h2>
        <div className="h26-go"><a className="h26-btn" href={START("free")}>เริ่มชิ้นแรก ฟรี</a><a className="h26-btn h26-line" href={LINE_URL} target="_blank" rel="noopener">ทัก LINE ถามทีม</a></div>
      </div>
    </section>
  );
}
