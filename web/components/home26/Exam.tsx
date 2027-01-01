"use client";
import { useEffect, useRef } from "react";

// The answer sheet under the first screen (owner, 1 ม.ค.: the paper version of December is the reference). Printed once per size, never again: numbered rows,
// four choices, a few filled in by pencil, and the black marks a scanner looks for down the edge. The tear in it is a picture (dev/hero-kid/burst.js), its print has the same size as here.
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export function Exam() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, host = c.parentElement!;
    const print = () => {
      const w = c.clientWidth, h = c.clientHeight, kid = host.querySelector<HTMLElement>(".hs-kid")!, say = host.querySelector<HTMLElement>(".hs-say")!; if (!w) return;
      const k = Math.min(2, devicePixelRatio || 1), g = c.getContext("2d")!, row = Math.max(25, kid.clientWidth * .044), up = w < h * .92, font = getComputedStyle(host).getPropertyValue("--font-mitr") || "sans-serif";
      c.width = w * k; c.height = h * k; g.scale(k, k); g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = row * .045;
      const edge = up ? 20 : 44, x0 = say.offsetLeft - row * .3, x1 = up ? w : say.offsetLeft + say.offsetWidth + row * .3, mid = say.offsetTop + say.offsetHeight / 2, half = say.offsetHeight / 2; // the print is only a breath (owner, 1 ม.ค.: paler)
      g.fillStyle = "#2b2358"; const foot = up && kid.offsetLeft < 30 ? kid.offsetTop + kid.clientHeight * .12 : h; for (let y = row * 2.4; y < foot; y += row) g.fillRect(0, y - row * .14, up ? 7 : 16, row * .28);
      const bits = [...host.querySelectorAll<HTMLElement>(".hs-bit")].filter(b => b.clientWidth).map(b => [kid.offsetLeft + b.offsetLeft, kid.offsetTop + b.offsetTop, b.clientWidth / 2, b.clientHeight / 2]); // the print fades behind people too: a face is read before a number
      for (let x = edge, n = 1; x < w + row; x += row * 5.6) for (let y = row * 2.4; y < h; y += row, n++) {
        if (y > h - 36) continue; // no half rows at the water
        // where there is something to read the print is as good as gone
        for (let i = -1; i < 4; i++) { const cx = x + row * (1.3 + i * .95), dx = Math.max(x0 - cx, cx - x1, 0), dy = Math.max(Math.abs(y - mid) - half, 0); let a = Math.min(up ? 1 : .72, .13 + Math.hypot(dx, dy) / (row * 5), ...bits.map(([X, Y, W, H]) => .16 + Math.hypot(Math.max(Math.abs(cx - X) - W, 0), Math.max(Math.abs(y - Y) - H, 0)) / (row * 4))); a *= .6; g.globalAlpha = a; g.fillStyle = g.strokeStyle = "#f4cba6";
          if (i < 0) { g.font = `600 ${row * .36}px ${font}`; g.fillText(String(n), cx, y); continue; }
          g.beginPath(); g.arc(cx, y, row * .33, 0, 7); g.stroke(); g.font = `500 ${row * .34}px ${font}`; g.fillText("กขคง"[i], cx, y + row * .02);
          if (Math.floor(rnd(n) * 11) === i) { // filled in by hand: close strokes one way, a few slips over the ring
            g.save(); g.translate(cx, y); g.rotate(-.75 + rnd(n + 3) * .3); g.strokeStyle = "#5b5666"; g.lineCap = "round"; g.lineJoin = "round";
            for (const [m, op, lw] of [[19, .42, .06], [13, .38, .05]]) { g.globalAlpha = a * op; g.lineWidth = row * lw; g.beginPath(); for (let j = 0; j < m; j++) { const q = (j / (m - 1) - .5) * .6, e = Math.sqrt(.108 - q * q) * (.93 + rnd(n * 9 + j + m) * .16); g.lineTo((j % 2 ? e : -e) * row, q * row); } g.stroke(); }
            g.restore(); }
        } }
      // a question with four answers, and somebody who wrote a fifth (the headline, as a joke in ballpoint)
      const qx = edge + row * 5.02, qy = row * 3.4; if (up || say.offsetLeft < qx + row * 1.2) return; // it would sit on the headline
      g.globalAlpha = 1; g.strokeStyle = g.fillStyle = "#1b4fc2"; g.lineCap = "round"; g.font = `700 ${row * .6}px ${getComputedStyle(host).getPropertyValue("--font-mali") || font}`; g.save(); g.translate(qx, qy); g.rotate(-.1); g.fillText("จ", 0, row * .03);
      g.lineWidth = Math.max(1.6, row * .062); g.beginPath(); for (let i = 0; i <= 90; i++) { const t = i / 90 * 12.1 - 2.2, e = row * (.43 + .035 * Math.sin(t * .8 + 1) + i * .0005); g.lineTo(Math.cos(t) * e * 1.06, Math.sin(t) * e); } g.stroke(); g.restore();
    };
    print(); const ro = new ResizeObserver(print); ro.observe(c); document.fonts?.ready.then(print); return () => ro.disconnect();
  }, []);
  return <canvas ref={ref} className="hs-sheet" aria-hidden="true" />;
}
