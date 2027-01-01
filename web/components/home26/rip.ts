// The opening of the page (owner, 1 ม.ค.: "ตอนเริ่มมาให้มี animation กระดาษฉีก"): the exam sheet is whole, a crack runs down it from the top, and the paper gives way to both sides until the hole has its
// real outline. Only the clip of what lies behind (`open`) and a small canvas with the torn lips move; then the painted rim takes over and nothing of this is left running.
const noise = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
const out = (v: number) => 1 - (1 - v) ** 3, clamp = (v: number) => Math.max(0, Math.min(1, v));
const RUN = 430, GIVE = 820; // ms: the crack reaches the foot; each place needs this long to open
type P = { x: number; y: number; c: number; n: number };
export function rip(open: HTMLElement, canvas: HTMLCanvasElement, hole: string, done: () => void) {
  // the outline in percent of the students' picture (the film box lies at -4 / -9.67, 104.2 x 87.46)
  const all = [...hole.matchAll(/([\d.]+)% ([\d.]+)%/g)].map(m => [-4 + +m[1] * 1.042, -9.67 + +m[2] * .8746]).filter(p => p[1] < 112);
  const peak = all.reduce((b, p, i) => (p[1] < all[b][1] ? i : b), 0), top = all[peak][1], foot = 112;
  const crack = (y: number) => 50.5 - (y - top) * .03 + noise(Math.round(y / 3.4)) * 1.5 + noise(Math.round(y / 1.3) + 50) * .5;
  // evenly spaced points; where the real outline runs straight out of the picture it is roughened, so no side opens like a ruler
  const side = (a: number[][]): P[] => {
    const pts = a.filter((_, i) => i % 3 === 0), all = pts.flatMap(([x, y], i) => { const [X, Y] = pts[i + 1] ?? [x, y], m = Math.max(1, Math.round(Math.hypot(X - x, Y - y) / 2)); return Array.from({ length: m }, (_, j) => [x + (X - x) * j / m + (m > 2 && j ? noise(i * 9 + j) * .9 : 0), y + (Y - y) * j / m]); });
    return all.map(([x, y], i) => ({ x, y, c: crack(y), n: noise(i * 3 + a.length) }));
  };
  const L = side(all.slice(0, peak + 1).reverse()), R = side(all.slice(peak).filter((p, i, a) => i < 3 || p[0] > 50 || p[1] < a[i - 1][1] + 9));
  const g = canvas.getContext("2d")!, k = Math.min(1.5, devicePixelRatio || 1), W = canvas.width = canvas.clientWidth * k, H = canvas.height = canvas.clientHeight * k, u = W / 120; // the canvas: -10..110 by -16..104 percent
  const ratio = H / 120, X = (x: number) => (x + 10) * u, Y = (y: number) => (y + 16) * ratio;
  const scraps = Array.from({ length: 11 }, (_, i) => ({ y: top + 6 + i * 8, v: noise(i + 7) * 24, r: noise(i + 30) * 7, s: .7 + Math.abs(noise(i + 90)) * .9 }));
  let raf = 0, last = 0, t = 0, over = false;
  const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(late); open.style.clipPath = ""; done(); };
  const late = window.setTimeout(end, 3200); // a page opened in the background still stands complete
  const frame = (now: number) => {
    t += last ? Math.min(now - last, 45) : 0; last = now; // a phone that stumbles sees it later, never with a piece missing
    const at = (p: P) => { const o = clamp((t - RUN * ((p.y - top) / (foot - top)) ** .72) / GIVE), e = o * o * (3 - 2 * o) * .5 + out(o) * .5; return [p.c + (p.x - p.c) * e, p.y, e]; };
    const tip = top + (foot - top) * clamp(t / RUN) ** (1 / .72), reach = (a: P[]) => { const q = a.filter(p => p.y <= tip).map(at); q.push([crack(tip), tip, 0]); return q; }, l = reach(L), r = reach(R);
    if (t > RUN + GIVE) { end(); return; }
    open.style.clipPath = `polygon(${[...l].reverse().concat(r).map(p => `${p[0].toFixed(2)}% ${p[1].toFixed(2)}%`).join()})`;
    g.clearRect(0, 0, W, H);
    for (const [q, src, s] of [[l, L, -1], [r, R, 1]] as [number[][], P[], number][]) {
      const line = (off: (i: number) => number) => q.map((p, i) => [X(p[0] + s * off(i)), Y(p[1] - Math.abs(off(i)) * .35)]);
      const wide = (i: number) => q[i][2] <= 0 ? 0 : (.35 + 4.3 * Math.sin(Math.min(1, q[i][2] * 1.15) * 1.57)) * (.72 + .4 * (src[i]?.n ?? 0)), inner = line(i => q[i][2] <= 0 ? 0 : -.5 + .35 * (src[i]?.n ?? 0)), outer = line(wide), ridge = line(i => wide(i) * .5);
      const path = (a: number[][], b: number[][]) => { g.beginPath(); a.forEach(p => g.lineTo(p[0], p[1])); [...b].reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); };
      g.save(); g.shadowColor = "rgba(40,26,10,.42)"; g.shadowBlur = 2.2 * u; g.shadowOffsetY = .7 * u; path(inner, outer); g.fillStyle = "#fffdf7"; g.fill(); g.restore(); // the white inside of the paper, turned back
      path(ridge, outer); g.fillStyle = "#efe4d2"; g.fill(); path(ridge, line(i => wide(i) * .72)); g.fillStyle = "#f8f0e2"; g.fill();
    }
    for (const f of scraps) { // crumbs of paper jump out where it gives way
      const a = (t - RUN * ((f.y - top) / (foot - top)) ** .72 - 40) / 1000; if (a < 0 || a > .75) continue;
      g.save(); g.globalAlpha = clamp((.75 - a) * 5); g.translate(X(crack(f.y) + f.v * a * 1.6), Y(f.y - 26 * a + 120 * a * a)); g.rotate(f.r * a); g.fillStyle = "#fffdf7"; g.shadowColor = "rgba(40,26,10,.35)"; g.shadowBlur = .8 * u;
      g.beginPath(); g.moveTo(-f.s * u, -.5 * f.s * u); g.lineTo(.7 * f.s * u, -.8 * f.s * u); g.lineTo(f.s * u, .5 * f.s * u); g.lineTo(-.5 * f.s * u, .8 * f.s * u); g.closePath(); g.fill(); g.restore();
    }
    raf = requestAnimationFrame(frame);
  };
  open.style.clipPath = "inset(49.9%)"; // as good as nothing, yet painted: the pictures are ready before the paper gives way
  Promise.all([...open.querySelectorAll("img")].map(i => i.decode().catch(() => {}))).then(() => { if (!over) raf = requestAnimationFrame(frame); });
  return () => { over = true; cancelAnimationFrame(raf); clearTimeout(late); open.style.clipPath = ""; };
}
