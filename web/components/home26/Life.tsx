"use client";
import { useEffect, useRef } from "react";

// The small life of the page: a few koi in the sea behind the cards, seen from above as the water is (owner, 1 ม.ค.: the paper ones that slid past had no life in them).
// Each is a spine that follows its head, so the body bends into every turn and the tail beats harder when it hurries. They keep near one another, dart now and then, flee from
// a pointer or a touch, and stay away from everything that is to be read. Two shoals, each in open water where it is seen: under the button of the first screen, and between the camps and the shore. Each has its own small canvas; only those on screen are worked out.
type Fish = { c: HTMLCanvasElement; g: CanvasRenderingContext2D; x: number; y: number; a: number; v: number; want: number; t: number; L: number; band: number; seed: number; rush: number; spine: number[][]; on: boolean };
const TAU = Math.PI * 2, N = 9, turn = (a: number) => a - TAU * Math.round(a / TAU);
const COAT = [["#fff6e6", "#f47b20"], ["#f8862b", "#fff3de"], ["#fff6e6", "#f2a33c"], ["#ffb13d", "#fff6e6"]]; // body, patches: the page's cream and orange
const WIDE = [.55, .92, 1, .96, .84, .66, .46, .28, .17]; // half the body's width along the spine
export function Shoal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (document.documentElement.classList.contains("hh-phone")) return; // none on a phone: one thing moves in a screen there (owner, 2 ม.ค.)
    const el = ref.current!; if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let moved = -1e9, W = 0, H = 0, raf = 0, last = 0, on = false, keep: number[][] = [], home: number[][] = [[0, 100], [0, 100]], top = 0, left = 0, mx = -1e4, my = -1e4, heat = 0;
    const small = innerWidth < 700, k = Math.min(innerWidth < 700 ? 1.5 : 2, devicePixelRatio || 1), many = small ? 4 : 12, fish: Fish[] = [];
    const lay = () => {
      W = el.clientWidth; H = el.parentElement!.clientHeight; const o = el.getBoundingClientRect(); top = o.top + scrollY; left = o.left;
      keep = [...el.parentElement!.querySelectorAll<HTMLElement>(".hh-clock > *, #h26-courses > h2")].map((e) => { const r = e.getBoundingClientRect(); return [r.left - left + r.width / 2, r.top + scrollY - top + r.height / 2, r.width / 2 + 46, r.height / 2 + 34]; });
      const at = (q: string, low: boolean) => { const r = el.parentElement!.querySelector(q)!.getBoundingClientRect(); return (low ? r.bottom : r.top) + scrollY - top; }; home = [[small ? 26 : 34, Math.max(100, at(".hh-clock", false) + 30)], [at(".hh-camps", true) + 34, H - 30]];
      if (!fish.length && W) for (let i = 0; i < many; i++) {
        const c = document.createElement("canvas"), L = (small ? 50 : 74) * (.72 + .5 * ((i * 7) % 5) / 4), s = Math.ceil(L * 2.1); c.width = c.height = s * k; c.style.width = c.style.height = s + "px"; el.append(c);
        const band = i % 2, a = band ? Math.PI : 0, x = W * (.1 + .8 * ((i * .37 + band * .2) % 1)), y = home[band][0] + (home[band][1] - home[band][0]) * ((i * .29 + .2) % 1);
        fish.push({ c, g: c.getContext("2d")!, x, y, a, v: 40, want: a, t: 0, L, band, seed: i * 1.93, rush: 0, on: false, spine: Array.from({ length: N }, (_, j) => [x - Math.cos(a) * L * j / N, y - Math.sin(a) * L * j / N]) });
      }
    };
    const draw = (f: Fish) => {
      const { g, L, spine: p } = f, s = f.c.width / k, m = p[3], [body, patch] = COAT[Math.floor(f.seed / 3.86 + .01) % COAT.length]; f.c.style.transform = `translate3d(${(m[0] - s / 2).toFixed(1)}px,${(m[1] - s / 2).toFixed(1)}px,0)`;
      g.setTransform(k, 0, 0, k, (s / 2 - m[0]) * k, (s / 2 - m[1]) * k); g.clearRect(m[0] - s, m[1] - s, s * 2, s * 2);
      const dir = p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(N - 1, i + 1)]; return Math.atan2(a[1] - b[1], a[0] - b[0]); }), R = L * .125;
      const side = (i: number, w: number) => [p[i][0] + Math.cos(dir[i] + Math.PI / 2) * w, p[i][1] + Math.sin(dir[i] + Math.PI / 2) * w];
      const body2d = () => { const P = new Path2D(), l = WIDE.map((w, i) => side(i, w * R)), r = WIDE.map((w, i) => side(i, -w * R)).reverse(), nose = [p[0][0] + Math.cos(dir[0]) * R * 1.15, p[0][1] + Math.sin(dir[0]) * R * 1.15], all = [nose, ...l, ...r];
        P.moveTo((nose[0] + r[N - 1][0]) / 2, (nose[1] + r[N - 1][1]) / 2); all.forEach((q, i) => { const n = all[(i + 1) % all.length]; P.quadraticCurveTo(q[0], q[1], (q[0] + n[0]) / 2, (q[1] + n[1]) / 2); }); P.closePath(); return P; };
      const fin = (i: number, sgn: number, len: number, back: number, wide: number) => { const [x, y] = side(i, sgn * WIDE[i] * R * .7), a = dir[i] + sgn * (Math.PI - back), P = new Path2D(); P.moveTo(x, y); P.quadraticCurveTo(x + Math.cos(a - sgn * wide) * len * .8, y + Math.sin(a - sgn * wide) * len * .8, x + Math.cos(a) * len, y + Math.sin(a) * len); P.quadraticCurveTo(x + Math.cos(a + sgn * wide) * len * .6, y + Math.sin(a + sgn * wide) * len * .6, x + Math.cos(dir[i]) * -R * .9, y + Math.sin(dir[i]) * -R * .9); return P; };
      const flap = .12 * Math.sin(f.t * .55 + f.seed), e = p[N - 1], beat = .42 * Math.sin(f.t - 5.6), ta = dir[N - 1] + Math.PI + beat, tail = new Path2D(), T = L * .3;
      tail.moveTo(e[0] - Math.cos(ta) * 3, e[1] - Math.sin(ta) * 3); for (const q of [.42, -.42]) { const A = ta + q; tail.quadraticCurveTo(e[0] + Math.cos(ta + q * 1.7) * T * .55, e[1] + Math.sin(ta + q * 1.7) * T * .55, e[0] + Math.cos(A) * T, e[1] + Math.sin(A) * T); tail.quadraticCurveTo(e[0] + Math.cos(ta + q * .3) * T * .7, e[1] + Math.sin(ta + q * .3) * T * .7, e[0] + Math.cos(ta) * T * .52, e[1] + Math.sin(ta) * T * .52); } tail.closePath();
      const B = body2d(), fins = [fin(2, 1, L * .2, .95 + flap, .55), fin(2, -1, L * .2, .95 + flap, .55), fin(5, 1, L * .1, .7, .4), fin(5, -1, L * .1, .7, .4)];
      g.save(); g.translate(L * .07, L * .15); g.globalAlpha = .2; g.fillStyle = "#05386b"; g.fill(B); g.fill(tail); fins.forEach((q) => g.fill(q)); g.restore(); // its shadow on the floor
      g.globalAlpha = .72; g.fillStyle = body; fins.forEach((q) => g.fill(q)); g.fill(tail); g.globalAlpha = 1; g.fill(B);
      g.save(); g.clip(B); g.fillStyle = patch; for (const [i, o, r] of [[0, .1, .8], [3, -.5, 1], [4, .35, .7], [6, .1, .75]]) { const [x, y] = side(i, o * R * (f.seed % 2 > 1 ? 1 : -1)); g.beginPath(); g.ellipse(x, y, R * r * 1.35, R * r, dir[i] + .4, 0, TAU); g.fill(); }
      g.lineCap = "round"; g.lineJoin = "round"; g.globalAlpha = .17; g.strokeStyle = "#7a2b00"; g.lineWidth = R * .8; g.beginPath(); WIDE.forEach((w, i) => { const q = side(i, w * R * (Math.cos(dir[i]) >= 0 ? 1 : -1)); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke(); // the side away from the light
      g.globalAlpha = .5; g.strokeStyle = "#fff"; g.lineWidth = R * .16; g.beginPath(); for (let i = 1; i < 7; i++) { const q = side(i, WIDE[i] * R * -.34 * (Math.cos(dir[i]) >= 0 ? 1 : -1)); if (i > 1) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } g.stroke(); g.restore();
      g.globalAlpha = 1; g.fillStyle = "#2b2358"; for (const q of [1, -1]) { const [x, y] = side(0, q * R * .5); g.beginPath(); g.arc(x + Math.cos(dir[0]) * R * .42, y + Math.sin(dir[0]) * R * .42, Math.max(1, R * .15), 0, TAU); g.fill(); }
    };
    // a phone: asked for every second picture only. Asking for each and then doing nothing still made the browser lay the whole page out 60 times a second (2 ม.ค.)
    const next = () => { raf = small ? -window.setTimeout(() => { raf = requestAnimationFrame(tick); }, 42) : requestAnimationFrame(tick); }, halt = () => { if (raf < 0) clearTimeout(-raf); else cancelAnimationFrame(raf); raf = 0; };
    const tick = (ms: number) => {
      next(); const d = Math.min(.05, (ms - last) / 1000); if (small && (ms - last < 30 || ms - moved < 140)) return; // on a phone they hold still while the page moves, nobody sees it
       last = ms; heat = Math.max(0, heat - d); const lo = scrollY - top - 160, hi = lo + innerHeight + 320, T = ms / 1000;
      for (const f of fish) {
        const see = f.y > lo && f.y < hi; if (f.on !== see) { f.on = see; f.c.style.visibility = see ? "" : "hidden"; } if (!see) continue;
        let ax = Math.cos(f.want), ay = Math.sin(f.want) * .45; f.want += (Math.sin(T * .31 + f.seed * 3) + .7 * Math.sin(T * .83 + f.seed * 5)) * d * .5;
        for (const o of fish) if (o !== f && o.on) { const x = o.x - f.x, y = o.y - f.y, r = Math.hypot(x, y) || 1; if (r < f.L * .95) { ax -= x / r * 1.5; ay -= y / r * 1.5; } else if (r < f.L * 4.5 && o.band === f.band) { ax += x / r * .16 + Math.cos(o.a) * .22; ay += y / r * .16 + Math.sin(o.a) * .22; } }
        for (const [x, y, w, h] of keep) { const p = (f.x - x) / (w + f.L), q = (f.y - y) / (h + f.L), r = Math.max(Math.abs(p), Math.abs(q)); if (r < 1) { ay += Math.sign(q || 1) * (1 - r) * 9; ax += p * (1 - r) * 3; f.rush = Math.max(f.rush, .35); } }
        const [y0, y1] = home[f.band], look = f.y + Math.sin(f.a) * f.L * .9; if (look < y0) ay += (y0 - look) / 22; if (look > y1) ay -= (look - y1) / 22; if (f.x < -f.L) { ax += 1.6; f.want = Math.atan2(Math.sin(f.want) * .5, Math.abs(Math.cos(f.want)) + .1); } if (f.x > W + f.L) { ax -= 1.6; f.want = Math.atan2(Math.sin(f.want) * .5, -Math.abs(Math.cos(f.want)) - .1); }
        const px = f.x - (mx - left), py = f.y - (my + scrollY - top), pr = Math.hypot(px, py); if (heat > 0 && pr < 150) { ax += px / (pr || 1) * 4; ay += py / (pr || 1) * 4; f.rush = 1; }
        if (Math.sin(T * .47 + f.seed * 7) > .992) f.rush = Math.max(f.rush, .8); f.rush = Math.max(0, f.rush - d * .7);
        const go = Math.atan2(ay, ax), sharp = 1.5 + f.rush * 4.5; f.a = turn(f.a + Math.max(-sharp * d, Math.min(sharp * d, turn(go - f.a)))); const v = f.L * (.72 + .25 * Math.sin(T * .6 + f.seed * 2) + 2.3 * f.rush); f.v += (v - f.v) * Math.min(1, d * 4);
        f.t += d * (4.2 + f.v / f.L * 5.4); const wag = Math.sin(f.t) * (.10 + .10 * f.rush); f.x += Math.cos(f.a) * f.v * d; f.y = Math.max(y0 - 8, Math.min(Math.max(y0, y1) + 8, f.y + Math.sin(f.a) * f.v * d)); // never cut by the line where the sea begins
       
        const s = f.spine, step = f.L * .78 / (N - 1); s[0] = [f.x + Math.cos(f.a + 1.57) * wag * f.L * .18, f.y + Math.sin(f.a + 1.57) * wag * f.L * .18];
        for (let i = 1; i < N; i++) { const a = s[i - 1], x = s[i][0] - a[0], y = s[i][1] - a[1], r = Math.hypot(x, y) || 1, w = Math.sin(f.t - i * .7) * .03 * i * (.6 + f.rush) * d * 22, b = Math.atan2(y, x) + w; s[i] = [a[0] + Math.cos(b) * step, a[1] + Math.sin(b) * step]; void r; }
        draw(f);
      }
    };
    const sync = () => { const open = !small || !!document.querySelector(".hs[data-torn]"), go = on && open && !document.documentElement.hasAttribute("data-lite") && !document.hidden && !document.documentElement.hasAttribute("data-doze"); if (go && !raf) { lay(); last = performance.now(); raf = requestAnimationFrame(tick); } else if (!go && raf) halt(); };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; sync(); }), ro = new ResizeObserver(() => { if (fish.length) lay(); }), move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; heat = .5; };
    const slid = () => { moved = performance.now(); }; if (small) addEventListener("scroll", slid, { passive: true });
    const nap = new MutationObserver(sync); nap.observe(document.documentElement, { attributes: true, attributeFilter: ["data-doze", "data-lite"] }); const hs = document.querySelector(".hs"); if (hs && small) nap.observe(hs, { attributes: true, attributeFilter: ["data-torn"] }); // a phone: nothing swims behind the loading screen
    io.observe(el); ro.observe(el); addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", move, { passive: true }); document.addEventListener("visibilitychange", sync);
    return () => { nap.disconnect(); removeEventListener("scroll", slid); halt(); io.disconnect(); ro.disconnect(); removeEventListener("pointermove", move); removeEventListener("pointerdown", move); document.removeEventListener("visibilitychange", sync); el.replaceChildren(); };
  }, []);
  return <div ref={ref} className="hh-shoal" aria-hidden="true" />;
}
