"use client";
import { useEffect, useRef } from "react";
import { START } from "@/lib/pathway";
import { img, LINE_URL } from "@/lib/site";
import { TEAR, rnd } from "./tear";

// The ending, a crane shot from a film (owner, 25 ธ.ค. รอบ 4): white and empty, no hills. A road winds away in big bends to a huge sun; a small hamster stands
// close to the camera and looks at it. Pieces of printed paper lie beside the road, each stop has a flag of the same make as the flags on the map.
// The road is a real ribbon on a real ground plane: its middle is drawn as a curve on the screen (PATH), laid down on the ground (toGround), given its width
// there, and projected back. So every bend gets thin and wide as it would in front of a lens.
const HC = 2, WIDE = 0.62, INK = "#1d1712";
// [sideways, down]: 0 = straight under the sun / on the horizon, 1 = one ground height
const PATH: [number, number][] = [[0.26, 1.5], [0.2, 1.16], [0.02, 0.86], [-0.36, 0.64], [-0.5, 0.49], [-0.24, 0.375], [0.16, 0.3], [0.33, 0.232], [0.2, 0.17], [-0.1, 0.13], [-0.2, 0.095], [-0.04, 0.064], [0.09, 0.041], [0.04, 0.022], [0, 0.008], [0, 0.002]];
const STOPS: [string, number, number, number][] = [["ชิ้นแรกเสร็จ", -0.66, 0.72, 1], ["ขึ้นเวทีแข่ง", -0.07, 0.47, 0.76], ["ติดมหาลัย", -0.42, 0.155, 0.58], ["ขายได้จริง", 0.15, 0.07, 0.5]]; // [words, sideways, down, size]
type P = [number, number];

export function Road() {
  const root = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null), ham = useRef<HTMLImageElement>(null), ray = useRef<HTMLCanvasElement>(null), sun = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, c = cv.current!, g = c.getContext("2d")!, h = ham.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0;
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
    const build = () => {
      const box = el.querySelector<HTMLElement>(":scope > .h26-hope")!, h2 = box.querySelector("h2")!, wide = W > 860, r = Math.min(W > 2200 ? 1.25 : 2, devicePixelRatio || 1);
      const vy = Math.round(wide ? Math.max(H * 0.42, 104 + h2.offsetHeight) : Math.max(H * 0.5, box.offsetTop + box.offsetHeight + W * 0.42)), drop = H - vy, f = drop, span = wide ? Math.min(drop * 1.32, W * 0.44) : W * 0.86;
      box.style.top = wide ? `${vy - 28 - h2.offsetHeight}px` : "";
      const vx = W > 2100 ? W / 2 + 230 : W * (wide ? 0.62 : 0.5), R = wide ? Math.min((vy - 84) / 1.04, W * 0.185) : W * 0.36;
      sun.current!.style.cssText = `left:${vx}px;top:${vy}px;--R:${R}px`; el.style.setProperty("--ox", `${vx}px`); el.style.setProperty("--oy", `${vy}px`); rays(R, R * (wide ? 2.15 : 1.6));
      c.width = Math.round(W * r); c.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0); g.lineJoin = g.lineCap = "round";
      const toGround = (x: number, y: number): P => { const z = (f * HC) / Math.max(0.6, y - vy); return [((x - vx) * z) / f, z]; }, toScreen = ([x, z]: P): P => [vx + (f * x) / z, vy + (f * HC) / z], at = (u: number, v: number): P => [vx + u * span, vy + v * drop];
      const trace = (pts: P[]) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
      // the ground: a white sheet with a torn edge; the sun stands behind it
      const edge = (dy: number) => { g.beginPath(); g.moveTo(-90, H + 40); g.lineTo(-90, vy + dy); for (let x = -90, i = 0; x < W + 90; x += 26 + rnd(i) * 30, i++) g.lineTo(x, vy - 3 + (rnd(i + 40) - 0.5) * 6); g.lineTo(W + 90, H + 40); g.closePath(); };
      g.save(); g.shadowColor = "rgba(90,45,0,.42)"; g.shadowBlur = 16 * r; g.shadowOffsetY = -3 * r; g.fillStyle = "#fff"; edge(0); g.fill(); g.restore();
      // the middle of the road, evenly walked
      const mid: P[] = []; for (let i = 0; i < PATH.length - 1; i++) { const [a, b, d, e] = [PATH[Math.max(0, i - 1)], PATH[i], PATH[i + 1], PATH[Math.min(PATH.length - 1, i + 2)]]; for (let k = 0; k < 40; k++) { const t = k / 40, s = (j: 0 | 1) => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t); mid.push(at(s(0), Math.max(0.0015, s(1)))); } }
      const gr = mid.map(([x, y]) => toGround(x, y)), ribbon = (a: number, b: number, from = 0, to = gr.length - 1) => {
        const L: P[] = [], Q: P[] = []; for (let i = from; i <= to; i++) { const p = gr[Math.max(0, i - 1)], n = gr[Math.min(gr.length - 1, i + 1)], dx = n[0] - p[0], dz = n[1] - p[1], l = Math.hypot(dx, dz) || 1, nx = dz / l, nz = -dx / l, [x, z] = gr[i]; const put = (w: number): P => toScreen([x + nx * w * WIDE, Math.max(0.5, z + nz * w * WIDE)]); L.push(put(a)); Q.unshift(put(b)); } return [...L, ...Q]; };
      const road = new Path2D(); ribbon(-1.5, 1.5).forEach(([x, y], i) => (i ? road.lineTo(x, y) : road.moveTo(x, y))); road.closePath();
      g.save(); g.beginPath(); g.rect(-20, vy + 1, W + 40, H); g.clip(); // nothing on the ground may reach over its edge
      // pieces of printed paper beside the road, lying flat, all pointing away from us; only where nothing else is
      const n = Math.max(9, Math.round(11 * Math.min(1, W / 1300 + 0.3))), looks = [tile(g, n, n * 0.24, INK, "#fff"), tile(g, n, n * 0.29, "#fff", INK), tile(g, n, n * 0.24, "#ff7a1a", "#fff"), tile(g, n, n * 0.26, "#ffc93c", "#ff7a1a"), tile(g, n, n * 0.24, INK, "#8fd0f2"), tile(g, n, n * 0.25, "#2f6b2c", "#a9dc8f")];
      const foot = wide ? box.offsetLeft + box.offsetWidth + 30 : 0, low = wide ? box.offsetTop + box.offsetHeight + 26 : 0, taken: number[][] = [], flags = STOPS.map(([, u, v, k]) => { const [x, y] = at(u, v); return [x, y, k]; });
      const free = (pts: P[]) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
        if (b[2] < 0 || b[0] > W || b[1] < vy + 9 || (b[0] < foot && b[1] < low)) return false;
        for (let i = 0; i < pts.length; i++) for (let k = 0; k < 6; k++) { const q = pts[(i + 1) % pts.length], x = pts[i][0] + ((q[0] - pts[i][0]) * k) / 6, y = pts[i][1] + ((q[1] - pts[i][1]) * k) / 6; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const hit = g.isPointInPath(road, x, y); g.restore(); if (hit) return false; }
        if (flags.some(([x, y]) => x > b[0] - 8 && x < b[2] + 8 && y > b[1] && y < b[3])) return false;
        if (taken.some((t) => Math.min(t[2], b[2]) - Math.max(t[0], b[0]) > -8 && Math.min(t[3], b[3]) - Math.max(t[1], b[1]) > -5)) return false; taken.push(b); return true; };
      const pieces: { pts: P[]; z: number; look: number }[] = [];
      for (let i = 0; i < 520 && pieces.length < (wide ? 26 : 18); i++) {
        const z = HC / (1.02 * Math.pow(0.045, rnd(i + 0.3))), big = i < 260 ? 1.35 : 0.8, x = (rnd(i + 71) - 0.5) * 2 * ((W * 0.62) / f) * z, w = (0.5 + rnd(i + 17) * 0.55) * big, l = z * (0.2 + rnd(i + 23) * 0.24) * big, s = rnd(i + 5) < 0.5 ? -1 : 1, N = 9, pts: P[] = [];
        for (let k = 0; k <= N; k++) pts.push([x + (rnd(i * 31 + k) - 0.5) * 0.07 * w, z + l * (0.14 + (0.72 * k) / N)]); pts.push([x + s * w * 0.32, z + l], [x + s * w, z + l * 0.84], [x + s * w * 1.07, z + l * 0.34], [x + s * w * 0.7, z]);
        const sc = pts.map(toScreen); if (free(sc)) pieces.push({ pts: sc, z, look: (pieces.length * 5 + Math.floor(rnd(i) * 2)) % 6 });
      }
      pieces.sort((a, b) => b.z - a.z).forEach(({ pts, z, look }) => { const k = Math.min(1, 2.6 / z); trace(pts); g.save(); g.shadowColor = "rgba(60,35,10,.34)"; g.shadowBlur = 14 * k * r; g.shadowOffsetY = 7 * k * r; g.fillStyle = g.strokeStyle = "#fff"; g.lineWidth = 2 + 13 * k; g.fill(); g.stroke(); g.restore(); trace(pts); g.fillStyle = looks[look]; g.fill(); });
      // the road, from the far end to the near one, so a near bend lies over a far one
      const last = gr.length - 1, cutUp = (a: number, b: number, col: string | CanvasPattern) => { g.fillStyle = col; trace(ribbon(a, b)); g.fill(); };
      g.save(); g.shadowColor = "rgba(60,35,10,.4)"; g.shadowBlur = 20 * r; g.shadowOffsetY = 5 * r; cutUp(-1.16, 1.16, "#fff"); g.restore(); cutUp(-1, 1, INK);
      const t = document.createElement("canvas"); t.width = t.height = 512; const q = t.getContext("2d")!; q.fillStyle = "rgba(255,250,243,.3)"; for (let i = 0; i < 15000; i++) q.fillRect(rnd(i) * 512, rnd(i + 0.5) * 512, 1.3, 1.3); const dust = g.createPattern(t, "repeat")!;
      cutUp(-1, 1, dust); cutUp(-0.78, -0.32, dust); cutUp(0.32, 0.78, dust); cutUp(-0.9, -0.84, "#fffaf3"); cutUp(0.84, 0.9, "#fffaf3");
      let run = 0, start = 0; g.fillStyle = "#fffaf3"; for (let i = 1; i <= last; i++) { run += Math.hypot(gr[i][0] - gr[i - 1][0], gr[i][1] - gr[i - 1][1]); const step = 0.42 + gr[i][1] * 0.03; if (run > step && !start) { start = i - 1; run = 0; } else if (start && run > step * 0.7) { trace(ribbon(-0.035, 0.035, start, i)); g.fill(); start = 0; run = 0; } if (gr[i][1] > 60) break; }
      // the sunlight on the last stretch of asphalt
      g.save(); trace(ribbon(-1, 1)); g.clip(); const glow = g.createLinearGradient(0, vy, 0, vy + drop * 0.3); glow.addColorStop(0, "rgba(255,150,30,.95)"); glow.addColorStop(0.35, "rgba(255,122,26,.5)"); glow.addColorStop(1, "rgba(255,122,26,0)"); g.fillStyle = glow; g.fillRect(0, vy, W, drop * 0.3); g.restore();
      // the hamster's long shadow falls towards us, straight away from the sun
      const s = wide ? Math.min(drop * 0.92, W * 0.29) : W * 0.56, hy = vy + drop * 0.9, hx = Math.min(vx + (wide ? span * 0.52 : span * 0.27), W - s * (wide ? 0.56 : 0.46)), far = (x: number) => vx + ((x - vx) * (H + 20 - vy)) / (hy - vy);
      const sh = g.createLinearGradient(0, hy - 10, 0, H); sh.addColorStop(0, "rgba(40,20,5,.55)"); sh.addColorStop(1, "rgba(40,20,5,.3)"); g.fillStyle = sh; trace([[hx - s * 0.21, hy - s * 0.045], [hx + s * 0.21, hy - s * 0.045], [far(hx + s * 0.3), H + 20], [far(hx - s * 0.24), H + 20]]); g.fill();
      g.restore();
      // the stops: flags cut from the same material as those on the map
      const font = getComputedStyle(el).getPropertyValue("--font-display") || "sans-serif";
      [...STOPS].reverse().forEach(([words, u, v, k]) => {
        const fs = (wide ? Math.max(24, W * 0.0175) : 21) * (wide ? k : 0.55 + k * 0.45), px = Math.max(wide ? 13 : 11, Math.min(44, fs)); g.font = `700 ${px}px ${font}`; const w = g.measureText(words).width + px * 1.3, fh = px * 1.95, pole = px * (3.5 + (1 - k) * 1.6);
        let [x, y] = at(u, v); x = Math.max(8, Math.min(W - w - 10, x)); const top = y - pole, wave = (i: number) => Math.sin(i * 5.6 + u * 9) * px * 0.13 * Math.min(1, i * 3);
        g.fillStyle = "rgba(70,35,10,.18)"; trace([[x, y], [x + pole * 0.5, y + pole * 0.13], [x + pole * 0.5, y + pole * 0.09]]); g.fill();
        g.strokeStyle = "#7d6a50"; g.lineWidth = px * 0.17; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 1, top - px * 0.3); g.stroke(); g.strokeStyle = "#a08a6c"; g.lineWidth = px * 0.11; g.beginPath(); g.moveTo(x, y); g.lineTo(x, top - px * 0.3); g.stroke();
        const cloth = (ox: number, oy: number) => { g.beginPath(); for (let i = 0; i <= 20; i++) g.lineTo(x + ox + (w * i) / 20, top + oy + wave(i / 20)); for (let i = 20; i >= 0; i--) g.lineTo(x + ox + (w * i) / 20, top + oy + fh + wave(i / 20)); g.closePath(); };
        g.fillStyle = g.strokeStyle = "#9a8466"; g.lineWidth = px * 0.1; cloth(px * 0.1, px * 0.18); g.fill(); g.stroke(); g.fillStyle = "#ff8a30"; g.strokeStyle = "#fff"; g.lineWidth = px * 0.12; cloth(0, 0); g.fill(); g.stroke();
        g.fillStyle = INK; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText(words, x + px * 0.65, top + fh * 0.68);
      });
      h.style.width = `${s}px`; h.style.left = `${hx - s * 0.457}px`; h.style.top = `${hy - (s * h.naturalHeight) / (h.naturalWidth || 1)}px`;
    };
    const size = () => { const w = c.clientWidth, k = c.clientHeight; if (!w || (w === W && k === H)) return; W = w; H = k; build(); };
    const again = () => { if (W) build(); };
    const ro = new ResizeObserver(size); ro.observe(c); document.fonts?.ready.then(again); if (!h.complete || !h.naturalWidth) h.addEventListener("load", again);
    // the camera: it draws back while the scene scrolls in (--z 1 > 0) and leans a little with the pointer
    let raf = 0, z = 1, mx = 0, my = 0, tx = 0, ty = 0, seen = false;
    const step = () => { raf = 0; const want = Math.min(1, Math.max(0, (el.getBoundingClientRect().top / innerHeight - 0.22) / 0.78)); z += (want - z) * 0.14; mx += (tx - mx) * 0.07; my += (ty - my) * 0.07; el.style.setProperty("--z", z.toFixed(4)); el.style.setProperty("--mx", mx.toFixed(4)); el.style.setProperty("--my", my.toFixed(4)); if (seen && Math.abs(want - z) + Math.abs(tx - mx) + Math.abs(ty - my) > 0.002) wake(); };
    const wake = () => { if (!raf && seen && !calm) raf = requestAnimationFrame(step); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; wake(); };
    addEventListener("scroll", wake, { passive: true }); el.addEventListener("pointermove", move); if (calm) el.style.setProperty("--z", "0");
    // the burst plays each time the scene comes in; out of sight everything stands still
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1]; seen = e.isIntersecting; wake(); if (e.intersectionRatio > 0.42 || calm) el.setAttribute("data-rise", ""); else if (!seen) el.removeAttribute("data-rise"); }, { threshold: [0, 0.43] }); io.observe(el);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); h.removeEventListener("load", again); removeEventListener("scroll", wake); el.removeEventListener("pointermove", move); };
  }, []);
  return (
    <section className="h26-road" ref={root}>
      <div className="h26-sun" ref={sun} aria-hidden="true"><canvas ref={ray} /><i /><img src={img("h26-sun.webp")} alt="" /></div>
      <canvas ref={cv} role="img" aria-label={`ถนนคดเคี้ยวไปถึงพระอาทิตย์ ข้างทางมีธงเขียนว่า ${STOPS.map((s) => s[0]).join(" ")}`} />
      <img ref={ham} src={img("h26-ham.webp")} alt="แฮมสเตอร์สะพายเป้ ผ้าพันคอปลิวลม ยืนมองพระอาทิตย์" />
      <svg className="h26-tear" viewBox="0 0 4400 64" aria-hidden="true"><path d={TEAR(9)} fill="#fff" /><path d={TEAR(0)} fill="#fff3e3" /></svg>
      <div className="h26-hope">
        <h2><span>น้องไปได้ไกล</span> <span>กว่าที่คิด</span></h2>
        <div className="h26-go"><a className="h26-btn" href={START("free")}>เริ่มชิ้นแรก ฟรี</a><a className="h26-btn h26-line" href={LINE_URL} target="_blank" rel="noopener">ทัก LINE ถามทีม</a></div>
      </div>
    </section>
  );
}
