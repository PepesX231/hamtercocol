// The opening of the page (owner, 1 ม.ค.: "ฉีกพุ่งเท่ๆ ออกมาเลย", and "ไม่ใช่รอยแตก แต่เป็นรอยฉีก"): the exam sheet is whole, one long tear shoots down it, and both sides are thrown open, curling back;
// strips of the sheet fly at the reader, the students and the works shoot out after them (css, on `burst`). It is paper: never a star of cracks. Only the clip of what lies behind (`open`) and one canvas move; then the painted rim takes over (`done`) and nothing of this is left running.
const noise = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const PUSH = 330, GIVE = 500, FLY = 1000, CX = 52, CY = 58; // ms, and the place where it gives way, in percent of the students' picture
export function rip(open: HTMLElement, canvas: HTMLCanvasElement, hole: string, tall: boolean, burst: () => void, done: () => void) {
  // the outline in percent of the picture (the film box lies at -4 / -9.67, 104.2 x 87.46; 110 wide on a lying screen); where it runs out below the picture it is closed by a rough edge
  const all = [...hole.matchAll(/([\d.]+)% ([\d.]+)%/g)].map(m => [-4 + +m[1] * (tall ? 1.042 : 1.1), -9.67 + +m[2] * .8746]).filter(p => p[1] < 112);
  const top = Math.min(...all.map(p => p[1])), foot = 112, soft = (v: number) => { const i = Math.floor(v), f = v - i, e = f * f * (3 - 2 * f); return noise(i + 200) * (1 - e) + noise(i + 201) * e; };
  const tear = (y: number) => 52 - (y - top) * .05 + 3.2 * soft(y / 21) + 1.1 * soft(y / 6 + 40) + .35 * noise(Math.round(y / 1.1)); // wanders as paper does, with a rough edge
  const when = (y: number) => clamp((y - top) / (foot - top)) ** .6, reach = (a: number) => top + (foot - top) * clamp(a) ** (1 / .6); // it runs faster and faster
  const peak = all.reduce((b, p, i) => (p[1] < all[b][1] ? i : b), 0), pts = all.filter((p, i) => i <= peak ? i % 3 === 0 : (i - peak) % 3 === 0 && (i < peak + 3 || p[0] > 50));
  const ring = pts.flatMap(([x, y], i) => { const [X, Y] = pts[(i + 1) % pts.length], m = Math.max(1, Math.round(Math.hypot(X - x, Y - y) / 2)); return Array.from({ length: m }, (_, j) => [x + (X - x) * j / m + (m > 2 && j ? noise(i * 9 + j) * .9 : 0), y + (Y - y) * j / m]); })
    .map(([x, y], i) => ({ x, y, c: tear(y), n: .85 * soft(i / 4) + .17 * noise(i * 3 + 5), at: PUSH * when(y) }));
  const g = canvas.getContext("2d")!, k = Math.min(innerWidth > 900 ? 1 : 1.5, devicePixelRatio || 1), W = canvas.width = canvas.clientWidth * k, H = canvas.height = canvas.clientHeight * k, u = W / (tall ? 145 : 175); // the canvas: -35..110 (140 on a lying screen) by -45..104 percent
  const v = H / 149, X = (x: number) => (x + 35) * u, Y = (y: number) => (y + 45) * v;
  // pieces of the sheet, print and all; the last ones come closest
  const bits = Array.from({ length: 13 }, (_, i) => { const a = (i % 2 ? 0 : 3.1416) + (i % 2 ? -1 : 1) * (.35 + noise(i + 7) * .6), y0 = top + 8 + i * 6.6, near = i % 6 === 1 ? 1 : 0; return { a, y0, x0: tear(y0), t0: PUSH * when(y0) + 30, near, v: 62 + 34 * Math.abs(noise(i + 20)) + near * 14, s: 2.2 + 2.2 * Math.abs(noise(i + 40)) + near * 2.4, r: noise(i + 70) * 7, r0: i * 2.4,
    turn: noise(i + 130) * .9, sx: noise(i + 150) * .3, sy: noise(i + 160) * .3,
    shape: Array.from({ length: 22 }, (_, j) => { const b = j / 22 * 6.283, c = j / 22 * 5, f = c % 1, h = (n: number) => .5 + .62 * Math.abs(noise(i * 13 + n % 5)), q = (h(Math.floor(c)) * (1 - f) + h(Math.floor(c) + 1) * f) * (1 - .22 * Math.sin(f * 3.1416)) + noise(i * 31 + j) * .07; return [Math.cos(b) * q * 1.3, Math.sin(b) * q * .74]; }) }; });
  const font = getComputedStyle(canvas).getPropertyValue("--font-mitr") || "sans-serif", left = -34, roof = tall ? 41 : 11;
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
    const b = t - PUSH; if (!full) {
      const tip = reach(t / PUSH), q = ring.map(p => { if (p.y > tip + .01) return [tear(tip), tip, 0]; const o = clamp((t - p.at) / GIVE) ** 1.45, h = clamp((t - p.at) / 60) * .012, e = Math.max(h, 1 - (1 - o) ** 2.6 * (1 + 1.2 * o)); return [p.c + (p.x - p.c) * e, p.y, e]; });
      if (b > 60) fire();
      if (b > GIVE) whole(); else open.style.clipPath = `polygon(${q.map(p => `${p[0].toFixed(2)}% ${p[1].toFixed(2)}%`).join()})`;
      lips(q, 1);
    } else lips(ring.map(p => [p.x, p.y, 1]), clamp(1 - (b - GIVE - 130) / 220));
    for (const f of bits) {
      const a = (t - f.t0) / 1000; if (a < 0) continue; const go = 1 - Math.exp(-a * 3.4), d = f.v * go * 1.05, z = 1 + go * (f.near ? 2.3 : 1.1), s = f.s * z * u, al = clamp(a * 30) * clamp(((PUSH + FLY - f.t0) / 1000 - a) * (f.near ? 3.6 : 2.8));
      const px = f.x0 + Math.cos(f.a) * d, py = f.y0 - Math.abs(Math.sin(f.a)) * d * 1.05 + 46 * a * a, far = s / u; if (al <= 0) continue;
      g.save(); g.globalAlpha = al * clamp((px - far - left) / 7) * clamp((py - far * 1.1 + roof) / 8); g.translate(X(px), Y(py)); // gone before they reach the words g.rotate(f.r0 + f.r * go); g.scale(1, .45 + .55 * Math.abs(Math.cos(f.r0 + f.r * a * 1.3))); // tumbling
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
    const wide = (i: number) => { const e = q[i][2], f = Math.sin(Math.min(1, e * 1.1) * 3.1416); return e > 0 ? (.35 + 4.2 * Math.min(1, e * 1.5) + 9 * Math.max(0, f)) * (.74 + .42 * ring[i].n) * Math.min(1, .25 + e * 12) : 0; };
    const off = (m: number, c = 0) => q.map((p, i) => { const dx = ring[i].x - CX, dy = (ring[i].y - CY) * .8, l = Math.hypot(dx, dy) || 1, w = wide(i) * m + c; return [X(p[0] + dx / l * w), Y(p[1] + dy / l * w)]; });
    const band = (a: number[][], b: number[][]) => { g.beginPath(); line(a); g.closePath(); line(b); g.closePath(); };
    g.save(); g.globalAlpha = al; const inner = off(0, -.5), outer = off(1), ridge = off(.5);
    g.save(); g.shadowColor = "rgba(40,26,10,.42)"; g.shadowBlur = 2.2 * u; g.shadowOffsetY = .7 * u; band(inner, outer); g.fillStyle = "#fffdf7"; g.fill("evenodd"); g.restore();
    band(ridge, outer); g.fillStyle = "#efe4d2"; g.fill("evenodd"); band(ridge, off(.74)); g.fillStyle = "#f8f0e2"; g.fill("evenodd"); g.restore();
  };
  open.style.clipPath = "inset(49.9%)"; // as good as nothing, yet painted: the pictures are ready before the paper gives way (only those that are shown: a hidden lazy one never comes, and every phone stood before empty paper for 3.6 seconds, 1 ม.ค.)
  Promise.all([...open.querySelectorAll("img")].filter(i => i.clientWidth).map(i => i.decode().catch(() => {}))).then(() => { if (!over) raf = requestAnimationFrame(frame); });
  return () => { over = true; cancelAnimationFrame(raf); clearTimeout(late); open.style.clipPath = ""; };
}
