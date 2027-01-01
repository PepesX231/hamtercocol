// The top of main.js alone: the sea, the boat and its screen, the letters. The home page shows only this part of the site in its card (Premiere.tsx), so the rest is not loaded there.
(() => {
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches || matchMedia('(pointer: coarse)').matches /* on a phone it is painted once (owner, 1 ม.ค.: lag) */, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a);
const img = n => { const i = new Image(); i.src = `img/${n}.webp`; return i; }, COIN = img('coin');
const seenBy = (el, fn, o) => new IntersectionObserver(e => fn(e[e.length - 1].isIntersecting), o).observe(el);
const fit = (cv, cap = 1.75) => { const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, cap), w = Math.round(r.width * k), h = Math.round(r.height * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return [r.width, r.height, k]; };

/* ---------- surface: real springy water. Touch it and it splashes, the boat rides whatever you make ---------- */
{
  const cv = $('#sea'), c = cv.getContext('2d'), B = img('make'), VD = $('#clip'), PO = new Image(), OF = document.createElement('canvas'), o = OF.getContext('2d'), N = 150, h = new Float32Array(N), v = new Float32Array(N); let W, H, k, on = true, t = 0, drops = [], by = 0, bv = 0, br = 0, jump = 0, last = 0, lx = null;
  const size = () => { [W, H, k] = fit(cv); }; size(); new ResizeObserver(size).observe(cv);
  const tall = () => W < 760 || W < H, lv = () => H * (tall() ? .925 : .86), amb = (x, z) => Math.sin(x * .0062 + t * 1.15 + z) * 9 + Math.sin(x * .0135 - t * 1.6 + z * 2) * 5;
  const at = x => { const f = clamp(x / W) * (N - 1), i = Math.min(N - 2, f | 0); return h[i] + (h[i + 1] - h[i]) * (f - i); };
  const poke = (x, f) => { if (W < 760) f *= .6; const i = clamp(x / W) * (N - 1); for (let j = 0; j < N; j++) { const d = (j - i) * W / N / 46; v[j] += f * Math.exp(-d * d); } };
  const splash = (x, y, n, p) => { for (let i = 0; i < n; i++) drops.push({ x, y, vx: rnd(-p, p) * .7, vy: rnd(-p * 1.5, -p * .3), r: rnd(3, 10) }); };
  const bw = () => tall() ? Math.min(W * .98, H * .345) : Math.min(W * .49, H * .95);
  const bx = () => tall() ? W * .5 : W - Math.max(W * .015, 24) - bw() / 2;
  const step = d => {
    t += d; for (let s = 0; s < 2; s++) { for (let i = 0; i < N; i++) { const l = h[Math.max(0, i - 1)], r = h[Math.min(N - 1, i + 1)]; v[i] += ((l + r - 2 * h[i]) * 210 - h[i] * 7) * d * .5; v[i] *= .994; } for (let i = 0; i < N; i++) h[i] += v[i] * d * .5; }
    const x = bx(), ty = at(x) + amb(x, 0), sl = (at(x + 60) + amb(x + 60, 0) - at(x - 60) - amb(x - 60, 0)) / 120; bv += ((ty - by) * 70 - bv * 7) * d; if (jump) { bv = -jump; jump = 0; } by += bv * d; br += (clamp(sl, -.4, .4) - br) * Math.min(1, d * 6);
    drops = drops.filter(p => { p.vy += 1100 * d; p.x += p.vx * d; p.y += p.vy * d; return p.y < H + 20; });
  };
  const wave = (z, dy, top, bot, m) => { const g = c.createLinearGradient(0, lv() - 20, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, lv() + dy + amb(x, z) * m + at(x) * m); c.lineTo(W, H); c.fill(); };
  // the ship's sail is a screen: real game footage, warped strip by strip to sit behind the crew
  const Q = [[.3896, .1591], [.7906, .141], [.7486, .6667], [.3298, .6073]]; OF.width = 480; OF.height = 448; PO.src = 'v/play.webp';
  const screen = (w, hh) => {
    if (VD.readyState > 1) o.drawImage(VD, 0, 0, 480, 448); else if (PO.naturalWidth) o.drawImage(PO, 0, 0, 480, 448);
    const n = 28, q = Q.map(([x, y]) => [(x - .5) * w, (y - 1) * hh]), at2 = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    for (let i = 0; i < n; i++) { const L = at2(q[0], q[3], i / n), R = at2(q[1], q[2], i / n), M = at2(q[0], q[3], (i + 1) / n), sh = 448 / n; c.save(); c.transform((R[0] - L[0]) / 480, (R[1] - L[1]) / 480, (M[0] - L[0]) / sh, (M[1] - L[1]) / sh, L[0], L[1]); c.drawImage(OF, 0, i * sh, 480, Math.min(sh + 5, 448 - i * sh), 0, 0, 480, Math.min(sh + 5, 448 - i * sh)); c.restore(); }
  };
  if (!RM) { VD.src = innerWidth < 760 ? 'v/play-m.mp4' : 'v/play-l.mp4'; const go = () => VD.play().catch(() => {}); seenBy(cv, s => s ? go() : VD.pause()); addEventListener('pointerdown', go, { once: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden && on) go(); }); }
  const draw = () => {
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); const s = W < 760 ? .8 : 1;
    wave(2.4, -24, '#8BE6F7', '#2EC4E8', .6); wave(1.1, -10, '#4FD5F0', '#17B2DF', .8);
    if (B.naturalWidth) { const w = bw(), hh = w * B.naturalHeight / B.naturalWidth; c.save(); c.translate(bx(), lv() + by + hh * .13); c.rotate(br * .45); screen(w, hh); c.drawImage(B, -w / 2, -hh, w, hh); c.restore(); cv._b = [bx() - w * .46, lv() + by - hh * .8, w * .92, hh]; }
    wave(0, 0, '#28C3E9', '#0E9FD8', 1);
    c.strokeStyle = '#ffffffb0'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); for (let x = -6; x <= W + 12; x += 12) c.lineTo(x, lv() + amb(x, 0) + at(x)); c.stroke();
    c.fillStyle = '#ffffff55'; for (let i = 0; i < 9; i++) { const x = (i * 197 + t * 14 * (1 + i % 3)) % (W + 160) - 80, y = lv() + 34 + (i * 37 % 100) / 100 * (H - lv() - 50); c.beginPath(); c.roundRect(x, y, 34 + i % 4 * 18, 5, 3); c.fill(); }
    c.fillStyle = '#E9FBFF'; for (const p of drops) { c.beginPath(); c.arc(p.x, p.y, p.r * s, 0, 7); c.fill(); }
  };
  const loop = n => { if (!on) return; requestAnimationFrame(loop); if (document.hidden || n - last < 30) return; const d = last ? Math.min(.05, (n - last) / 1000) : .016; last = n; step(d); draw(); };
  const P = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointermove', e => { const [x, y] = P(e); if (lx !== null && Math.abs(y - lv()) < 70) poke(x, clamp((x - lx) * 3.2, -120, 120) * -.8); lx = x; });
  cv.addEventListener('pointerleave', () => lx = null);
  cv.addEventListener('click', e => { const [x, y] = P(e), b = cv._b; if (b && x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]) { jump = 340; const q = cv.getBoundingClientRect(); toys(q.left + b[0] + b[2] * .66, q.top + b[1] + b[3] * .12, ['coin'], 14, 62); poke(x, 330); splash(x - b[2] * .3, lv(), 12, 300); splash(x + b[2] * .3, lv(), 12, 300); setTimeout(() => poke(bx(), 420), 620); } else { poke(x, 430); splash(x, lv() + at(x), 18, 330); } });
  if (RM) { const f = () => { step(.016); draw(); }; let n = 0; const got = () => { f(); if (++n > 1) cv.dataset.drawn = ''; }; for (const i of [B, PO]) { i.onload = i.onerror = got; if (i.complete && i.naturalWidth) { i.onload = null; got(); } } f(); new ResizeObserver(() => { size(); f(); }).observe(cv); /* a new size empties the canvas: paint again, or the boat is gone (1 ม.ค.) */ } else { seenBy(cv, s => { if (s && !on) { on = true; last = 0; requestAnimationFrame(loop); } else if (!s) on = false; }); requestAnimationFrame(loop); setTimeout(() => poke(W * .2, 300), 500); }
}

/* ---------- logo letters ---------- */
{
  const h = $('#top'); h.classList.add('logoin'); setTimeout(() => h.classList.remove('logoin'), 1700);
  $$('#logo button').forEach((b, k) => b.addEventListener('click', () => { const g = $$('#logo .lg').map(r => r.children[k]); g.forEach(e => e.classList.remove('hit')); void b.offsetWidth; g.forEach(e => e.classList.add('hit')); setTimeout(() => g.forEach(e => e.classList.remove('hit')), 760); toys(...mid(b), ['coin'], 7, 52); }));
}

})();
