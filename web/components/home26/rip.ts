// The opening of the page (owner, 1 ม.ค.: "ฉีกพุ่งเท่ๆ ออกมาเลย"): the exam sheet is whole, something behind it pushes until it cracks like a star, then it bursts: pieces of the sheet fly at the reader,
// and the students and the works shoot out after them (css, on `burst`). Only the clip of what lies behind (`open`) and one canvas move; then the painted rim takes over (`done`) and nothing of this is left running.
const noise = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const PUSH = 300, GIVE = 400, FLY = 950, CX = 52, CY = 58; // ms, and the place where it gives way, in percent of the students' picture
export function rip(open: HTMLElement, canvas: HTMLCanvasElement, hole: string, burst: () => void, done: () => void) {
  // the outline in percent of the picture (the film box lies at -4 / -9.67, 104.2 x 87.46); where it runs out below the picture it is closed by a rough edge
  const all = [...hole.matchAll(/([\d.]+)% ([\d.]+)%/g)].map(m => [-4 + +m[1] * 1.042, -9.67 + +m[2] * .8746]).filter(p => p[1] < 112);
  const peak = all.reduce((b, p, i) => (p[1] < all[b][1] ? i : b), 0), pts = all.filter((p, i) => i <= peak ? i % 3 === 0 : (i - peak) % 3 === 0 && (i < peak + 3 || p[0] > 50));
  const ring = pts.flatMap(([x, y], i) => { const [X, Y] = pts[(i + 1) % pts.length], m = Math.max(1, Math.round(Math.hypot(X - x, Y - y) / 2)); return Array.from({ length: m }, (_, j) => [x + (X - x) * j / m + (m > 2 && j ? noise(i * 9 + j) * .9 : 0), y + (Y - y) * j / m]); })
    .map(([x, y], i) => ({ x, y, n: noise(i * 3 + 5), late: 42 + 26 * Math.sin(Math.atan2(y - CY, x - CX) * 3 + 1) + 34 * noise(Math.round(Math.atan2(y - CY, x - CX) * 4.5) + 9) })); // no two places give way at once
  const g = canvas.getContext("2d")!, k = Math.min(innerWidth > 900 ? 1 : 1.5, devicePixelRatio || 1), W = canvas.width = canvas.clientWidth * k, H = canvas.height = canvas.clientHeight * k, u = W / 145; // the canvas: -35..110 by -45..104 percent
  const v = H / 149, X = (x: number) => (x + 35) * u, Y = (y: number) => (y + 45) * v;
  // cracks: a star with side arms
  const cracks = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283 + noise(i + 3) * .25, len = 24 + noise(i + 60) * 9, p = [[CX, CY]]; for (let j = 1; j < 8; j++) { const b = a + noise(i * 11 + j) * .13, r = len * j / 7; p.push([CX + Math.cos(b) * r, CY + Math.sin(b) * r * 1.15]); } return p; });
  // pieces of the sheet, print and all; the last ones come closest
  const bits = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.283 + noise(i + 7) * .3, near = i % 6 === 1 ? 1 : 0; return { a, near, v: 62 + 34 * Math.abs(noise(i + 20)) + near * 14, s: 2.2 + 2.2 * Math.abs(noise(i + 40)) + near * 2.4, r: noise(i + 70) * 7, r0: noise(i + 80) * 3, d: 6 + 8 * Math.abs(noise(i + 90)),
    turn: noise(i + 130) * .9, sx: noise(i + 150) * .3, sy: noise(i + 160) * .3,
    shape: Array.from({ length: 22 }, (_, j) => { const b = j / 22 * 6.283, c = j / 22 * 5, f = c % 1, h = (n: number) => .62 + .46 * Math.abs(noise(i * 13 + n % 5)), q = (h(Math.floor(c)) * (1 - f) + h(Math.floor(c) + 1) * f) * (1 - .22 * Math.sin(f * 3.1416)) + noise(i * 31 + j) * .05; return [Math.cos(b) * q * 1.1, Math.sin(b) * q * .8]; }) }; });
  const font = getComputedStyle(canvas).getPropertyValue("--font-mitr") || "sans-serif", left = innerWidth > innerHeight * .92 ? -9 : -34;
  let raf = 0, last = 0, t = 0, over = false, fired = false, full = false;
  const fire = () => { if (!fired) { fired = true; burst(); } }, whole = () => { fire(); if (!full) { full = true; open.style.clipPath = ""; done(); } };
  const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(late); whole(); canvas.width = 0; canvas.style.display = "none"; };
  const late = window.setTimeout(end, 3600); // a page opened in the background still stands complete
  const line = (p: number[][]) => p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
  const frame = (now: number) => {
    if (over) return;
    t += last ? Math.min(now - last, 45) : 0; last = now; // a phone that stumbles sees it later, never with a piece missing
    if (t > PUSH + FLY) { end(); return; }
    g.clearRect(0, 0, W, H);
    if (t < PUSH + 30) { // the push: the sheet swells, and cracks in two jerks
      const a = t / PUSH, q = a < .3 ? a / .3 * .45 : a < .55 ? .45 : .45 + clamp((a - .55) / .4) * .55, sh = a > .55 ? noise(Math.round(t / 16)) * .5 : 0;
      const r = 30 * u * (.6 + .4 * q), m = g.createRadialGradient(X(CX) - r * .2, Y(CY) - r * .25, r * .1, X(CX), Y(CY), r); m.addColorStop(0, "rgba(255,255,255,.9)"); m.addColorStop(.55, "rgba(255,250,240,.35)"); m.addColorStop(.8, `rgba(120,84,40,${.16 * q})`); m.addColorStop(1, "rgba(120,84,40,0)");
      g.fillStyle = m; g.fillRect(X(CX) - r, Y(CY) - r, r * 2, r * 2); g.lineJoin = "round";
      for (const c of cracks) { const n = Math.max(2, Math.ceil(c.length * q)), p = c.slice(0, n).map(([x, y]) => [X(x + sh), Y(y)]); // open at the heart, a hair at the tip
        const w = (i: number) => (1 - i / n) * .62 * q * u; g.beginPath(); line([...p.map(([x, y], i) => [x - w(i), y + w(i) * .6]), ...p.map(([x, y], i) => [x + w(i), y - w(i) * .6]).reverse()]); g.closePath(); g.lineWidth = .8 * u; g.strokeStyle = "#fff"; g.stroke(); g.lineWidth = .14 * u; g.strokeStyle = "#b9a58a"; g.stroke(); g.fillStyle = "#3f7f9c"; g.fill(); } // the sky of the film shows through
    }
    const b = t - PUSH; if (b >= 0 && !full) {
      const q = ring.map(p => { const o = clamp((b - p.late) / (GIVE - 90)), e = 1 - (1 - o) ** 3.2; return [CX + (p.x - CX) * e, CY + (p.y - CY) * e, e]; });
      if (b > 60) fire();
      if (b > GIVE) whole(); else open.style.clipPath = `polygon(${q.map(p => `${p[0].toFixed(2)}% ${p[1].toFixed(2)}%`).join()})`;
      lips(q, 1);
    } else if (b >= 0) lips(ring.map(p => [p.x, p.y, 1]), clamp(1 - (b - GIVE - 130) / 220));
    if (b >= 0) for (const f of bits) {
      const a = b / 1000, go = 1 - Math.exp(-a * 3.4), d = f.d + f.v * go * 1.05, z = 1 + go * (f.near ? 2.3 : 1.1), s = f.s * z * u, al = clamp(a * 30) * clamp((FLY / 1000 - a) * (f.near ? 3.6 : 2.8));
      const px = CX + Math.cos(f.a) * d, py = CY + Math.sin(f.a) * d * 1.05 + 34 * a * a, far = s / u; if (al <= 0) continue;
      g.save(); g.globalAlpha = al * clamp((px - far - left) / 7) * clamp((py - far * 1.1 + 41) / 8); g.translate(X(px), Y(py)); // gone before they reach the words g.rotate(f.r0 + f.r * go); g.scale(1, .45 + .55 * Math.abs(Math.cos(f.r0 + f.r * a * 1.3))); // tumbling
      g.shadowColor = "rgba(40,26,10,.3)"; g.shadowBlur = 1.6 * u * z; g.shadowOffsetY = .8 * u * z; g.beginPath(); line(f.shape.map(([x, y]) => [x * s, y * s])); g.closePath(); g.fillStyle = "#fff"; g.fill(); g.shadowColor = "transparent";
      g.beginPath(); line(f.shape.map(([x, y]) => [x * s * .9, y * s * .87])); g.closePath(); g.fillStyle = "#fffaf0"; g.fill(); g.clip(); // the torn white border, then the sheet with its print
      const w = 3.4 * u * z; g.rotate(f.turn); g.strokeStyle = g.fillStyle = "#f0bf96"; g.lineWidth = w * .06; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `500 ${w * .42}px ${font}`;
      for (let m = -2; m < 3; m++) for (let n = -1; n < 2; n++) { const x = (m + f.sx) * w, y = (n + f.sy) * w * 1.1; g.beginPath(); g.arc(x, y, w * .38, 0, 7); g.stroke(); g.fillText("กขคงก"[m + 2], x, y); }
      g.restore();
    }
    raf = requestAnimationFrame(frame);
  };
  const lips = (q: number[][], al: number) => { // the white inside of the paper, thrown outwards, then settling
    if (al <= 0) return;
    const wide = (i: number) => { const e = q[i][2], f = Math.sin(Math.min(1, e * 1.1) * 3.1416); return (.4 + 4 * Math.min(1, e * 1.4) + 4.5 * Math.max(0, f)) * (.66 + .5 * ring[i].n) * (e > 0 ? 1 : 0); };
    const off = (m: number, c = 0) => q.map((p, i) => { const dx = p[0] - CX, dy = p[1] - CY, l = Math.hypot(dx, dy) || 1, w = wide(i) * m + c; return [X(p[0] + dx / l * w), Y(p[1] + dy / l * w)]; });
    const band = (a: number[][], b: number[][]) => { g.beginPath(); line(a); g.closePath(); line(b); g.closePath(); };
    g.save(); g.globalAlpha = al; const inner = off(0, -.5), outer = off(1), ridge = off(.5);
    g.save(); g.shadowColor = "rgba(40,26,10,.42)"; g.shadowBlur = 2.2 * u; g.shadowOffsetY = .7 * u; band(inner, outer); g.fillStyle = "#fffdf7"; g.fill("evenodd"); g.restore();
    band(ridge, outer); g.fillStyle = "#efe4d2"; g.fill("evenodd"); band(ridge, off(.74)); g.fillStyle = "#f8f0e2"; g.fill("evenodd"); g.restore();
  };
  open.style.clipPath = "inset(49.9%)"; // as good as nothing, yet painted: the pictures are ready before the paper gives way
  Promise.all([...open.querySelectorAll("img")].map(i => i.decode().catch(() => {}))).then(() => { if (!over) raf = requestAnimationFrame(frame); });
  return () => { over = true; cancelAnimationFrame(raf); clearTimeout(late); open.style.clipPath = ""; };
}
