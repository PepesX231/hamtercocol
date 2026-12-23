"use client";
import { useEffect, useRef, useState } from "react";
import { MapFrame } from "@/components/MapFrame";
import { PINS, mid, type Pin } from "@/lib/pins";
import { CLOTH, POLE, SLEEVE, cloth } from "./flag";

/*
 * The map of works, opening the results of 2026 (owner, 24 ธ.ค.). It plays once: the map lands, the works stand up, then every work folds into a
 * little flag, planted there for good (one kind of flag for all: a province has games, webs, apps and devices together; the number on it = how many kids). Pointing at a flag shows its work above it, at one size, without moving the flag.
 * The pins live inside the map's own marker buttons (same origin), so clicks, keyboard and positions stay the map's own.
 * The map (heavy) is only loaded when the visitor comes near it.
 */
const HOLD = 1900;
const LEN = 47, TALL_F = 30;
const FLAG = (n: number) => `<svg viewBox="0 0 60 78"><ellipse class="pp-r" cx="9" cy="74" rx="9" ry="3.6"/><path d="M9 74L44 84L46 81Z" fill="#46230a" opacity=".16"/><g class="pp-k">${POLE("pp-pole").slice(0, 2).join("")}<g class="pp-h"><g class="pp-f">${CLOTH(LEN, TALL_F, 0)}${n > 1 ? `<text x="30" y="30" text-anchor="middle">${n}</text>` : ""}</g></g>${POLE("pp-pole").slice(2).join("")}<g class="pp-h">${SLEEVE(TALL_F)}<rect class="pp-hit" x="0" y="-3" width="62" height="52"/></g><rect class="pp-hit" x="1" y="44" width="16" height="34"/></g></svg>`;
function wave(svg: Element, t: number) {
  const c = cloth(LEN, TALL_F, t), set = (q: string, d: string) => svg.querySelectorAll(q).forEach((p) => p.setAttribute("d", d));
  set(".pp-f > .s", c.body); set(".pp-f > .b", c.body); set(".pp-f > .d", c.dark); set(".pp-f > .l", c.light);
  const back = (svg as SVGElement).dataset.flip ? " translate(60 0) scale(-1 1)" : "";
  svg.querySelector("text")?.setAttribute("transform", `translate(0 ${(c.y(8) - 9).toFixed(1)})${back}`);
}
// Where flags crowd (Bangkok), their poles lean apart like flags in a vase: every pole still stands on its own province, no cloth covers another one.
// dx, up: how far the top of the pole is moved, in the drawing's units.
function stand(svg: SVGElement, dx: number, up: number, flip: boolean) {
  const lean = dx / (68 + up);
  svg.querySelectorAll<SVGElement>(".pp-pole").forEach((p) => { const x = Number(p.dataset.x), y = Number(p.dataset.y); p.setAttribute("d", `M${x} ${74 + y * 0.3}L${x + dx} ${5 + y - up}`); });
  const move = `translate(${dx} ${-up}) translate(9 9) skewX(${((-Math.atan(lean) * 180) / Math.PI).toFixed(1)})${flip ? " scale(-1 1)" : ""} translate(-9 -9)`; svg.querySelectorAll(".pp-h").forEach((h) => h.setAttribute("transform", move));
  if (flip) svg.dataset.flip = "1"; else delete svg.dataset.flip;
}
type Spot = { dx: number; up: number; flip: boolean; box: number[]; pole: number[][] };
function spread(ms: { m: HTMLElement; x: number; y: number }[], W: number) {
  const over = (a: number[], b: number[]) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const list = [...ms].sort((a, b) => b.y - a.y).map((f) => ({ ...f, svg: f.m.querySelector<SVGElement>(".pp-p > svg")!, near: 0 })), k0 = (s: SVGElement) => (s.clientWidth || 56) / 60;
  list.forEach((a) => { a.near = list.filter((b) => b !== a && Math.hypot(a.x - b.x, a.y - b.y) < 130).length; });
  const spot = (x: number, y: number, k: number, dx: number, up: number, flip: boolean): Spot => {
    const tx = x + dx * k, ty = y - (68 + up) * k, sl = (dx / (68 + up)) * 32 * k, a = Math.min(0, -sl), b = Math.max(0, -sl);
    return { dx, up, flip, box: [tx + a - (flip ? 50 * k : 4) - 3, ty - 4, tx + b + (flip ? 4 : 50 * k) + 3, ty + 38 * k + 3], pole: [0.1, 0.3, 0.5].map((t) => [x + dx * k * t - 3, y + (ty - y) * t - 5, x + dx * k * t + 3, y + (ty - y) * t + 5]) };
  };
  const put: (Spot | null)[] = list.map(() => null);
  for (let round = 0; round < 3; round++) list.forEach((f, i) => {
    const k = k0(f.svg), w = f.near ? 1 : 0; let low = Infinity;
    for (let up = 0; up <= 143 * w; up += 11) for (let dx = -88 * w; dx <= 88 * w; dx += 11) for (const flip of [false, true]) {
      if (Math.abs(dx) > (68 + up) * 0.34) continue; const s = spot(f.x, f.y, k, dx, up, flip); let c = Math.abs(dx) * 1.1 + up * 0.8 + (flip ? 9 : 0) + (s.box[1] < 2 ? 4000 : 0) + (s.box[0] < 0 || s.box[2] > W ? 4000 : 0); if (c >= low) continue;
      for (let j = 0; j < put.length && c < low; j++) { const q = put[j]; if (!q || j === i) continue; c += over(s.box, q.box) * 6; for (const p of s.pole) if (over(p, q.box)) c += 260; for (const p of q.pole) if (over(p, s.box)) c += 260; }
      if (c < low) { low = c; put[i] = s; }
    }
  });
  list.forEach((f, i) => { const s = put[i]!; stand(f.svg, s.dx, s.up, s.flip); f.m.style.setProperty("--up", `${(s.up + 86) * k0(f.svg)}px`); });
}
// Zoomed in, every flag becomes a sign with the work's picture and the province's name: a big thing to press. Signs never cover each other; a post ties each to its place.
function signs(ms: { m: HTMLElement; x: number; y: number }[], W: number, H: number) {
  const list = ms.map((f) => { const e = f.m.querySelector<HTMLElement>(".pp-s")!; return { ...f, e, w: e.offsetWidth, h: e.offsetHeight }; }).sort((a, b) => b.y - a.y), G = 7;
  type S = { dx: number; up: number; b: number[] }; const put: (S | null)[] = list.map(() => null);
  const over = (a: number[], b: number[]) => Math.max(0, Math.min(a[2], b[2]) + G - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) + G - Math.max(a[1], b[1]));
  const posts = (f: { x: number; y: number }, s: S) => [0.15, 0.4, 0.65, 0.9].map((t) => [f.x + s.dx * t - 2, f.y - s.up * t - 2, f.x + s.dx * t + 2, f.y - s.up * t + 2]);
  const side = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  const R = Math.min(W * 0.46, 330), n = list.length, crowd = n > 6, cut = (f: { x: number; y: number }, s: S, o: { x: number; y: number }, q: S) => { const [ax, ay, bx, by, cx, cy, ex, ey] = [f.x, f.y, f.x + s.dx, f.y - s.up, o.x, o.y, o.x + q.dx, o.y - q.up]; return side(ax, ay, bx, by, cx, cy) * side(ax, ay, bx, by, ex, ey) < 0 && side(cx, cy, ex, ey, ax, ay) * side(cx, cy, ex, ey, bx, by) < 0; };
  // the best place for sign i, given all the others; returns how bad it is
  const place = (i: number) => {
    const f = list[i]; let low = Infinity; put[i] = null;
    for (let up = -210; up <= 290; up += 20) for (let dx = -R; dx <= R; dx += R / 15) {
      if (up < 18 && up > -26 - f.h) continue;
      const b = [f.x + dx - f.w / 2, f.y - up - f.h, f.x + dx + f.w / 2, f.y - up]; if (b[0] < 6 || b[2] > W - 6 || b[1] < 84 || b[3] > H - 64) continue;
      const d = Math.hypot(dx, up > 0 ? up - 20 : up + f.h + 20); let c = d + (d * d) / 90; if (c >= low) continue; const s = { dx, up, b }, mine = posts(f, s);
      for (let j = 0; j < n && c < low; j++) {
        if (j === i) continue; const o = list[j], q = put[j]; if (over(b, [o.x - 4, o.y - 4, o.x + 4, o.y + 4])) c += 900; if (!q) continue;
        c += over(b, q.b) * 8; for (const p of mine) if (over(p, q.b)) c += 500; for (const p of posts(o, q)) if (over(p, b)) c += 500; if (cut(f, s, o, q)) c += 900;
      }
      if (c < low) { low = c; put[i] = s; }
    }
    return low;
  };
  // several tries, each from another order; then neighbours trade places for as long as that helps
  let best = Infinity, keep: (S | null)[] = put; const all = list.map((_, i) => i), settle = () => { let sum = 0; for (let r = 0; r < 2; r++) { sum = 0; for (const i of all) sum += place(i); } if (sum < best - 1) { best = sum; keep = [...put]; return true; } return false; };
  for (let go = 0; go < (crowd ? 10 : 2); go++) { put.fill(null); if (go) all.sort((a, b) => Math.sin(a * 77.7 + go * 13.1) - Math.sin(b * 77.7 + go * 13.1)); for (const i of all) place(i); settle(); }
  if (crowd) for (let r = 0, more = true; r < 2 && more; r++) { more = false; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i === j || Math.hypot(list[i].x - list[j].x, list[i].y - list[j].y) > 260) continue; put.splice(0, n, ...keep); put[i] = put[j] = null; place(i); place(j); if (settle()) more = true; } }
  list.forEach((f, i) => {
    const s = keep[i] ?? { dx: 0, up: 24 }; f.e.style.left = `${s.dx - f.w / 2}px`; f.e.style.bottom = `${s.up}px`;
    f.m.querySelectorAll(".pp-l path").forEach((p) => p.setAttribute("d", `M0 0L${s.dx} ${-(s.up > 0 ? s.up + 6 : s.up + f.h - 6)}`)); f.m.style.setProperty("--w", `${i * 0.03}s`); f.m.dataset.sign = "";
  });
}
const size = (w: number) => (w < 700 ? [54, 38] : [84, 57]);
const PIN_CSS = `
.map-marker :is(.award-decoration,.marker-core,.marker-ribbon,.building-label){opacity:0!important;visibility:hidden!important}
.map-stage{height:100%!important;min-height:0!important}
.map-canvas canvas{-webkit-mask:linear-gradient(#0000,#000 var(--f,0px),#000 calc(100% - var(--f,0px)),#0000),linear-gradient(90deg,#0000,#000 var(--f,0px),#000 calc(100% - var(--f,0px)),#0000);-webkit-mask-composite:source-in;mask-composite:intersect}
[data-zoom] .map-canvas canvas,.map-canvas[data-zoom] canvas{--f:110px}
[data-pins] .map-marker{pointer-events:none!important}[data-pins] .map-marker[data-edge]{visibility:hidden}
[data-zoomed]{z-index:9}[data-zoomed] :is(.pp-p,.pp-v){display:none}
.pp-s,.pp-l{position:absolute;visibility:hidden}.pp-l{left:0;bottom:0;width:1px;height:1px;overflow:visible}
.pp-s{display:flex;align-items:center;gap:9px;height:52px;padding:4px 12px 4px 4px;box-sizing:border-box;background:#fff;box-shadow:0 4px 0 #8d7452,0 12px 18px -8px rgba(60,35,10,.6);white-space:nowrap;cursor:pointer;transform-origin:50% 100%}
.pp-s img{display:block;width:58px;height:44px;object-fit:cover}.pp-s b{font:700 18px/1 "IBM Plex Sans Thai",sans-serif;color:#1d1712}.pp-s em{min-width:26px;padding:5px 6px;box-sizing:border-box;background:#ff8a30;color:#1d1712;font:700 16px/1 "IBM Plex Sans Thai",sans-serif;text-align:center}
[data-zoomed] [data-sign] :is(.pp-s,.pp-l){visibility:visible}[data-zoomed] [data-sign] .pp-s{pointer-events:auto;animation:pp-in .34s cubic-bezier(.2,1.5,.4,1) var(--w,0s) backwards}[data-zoomed] [data-sign] .pp-l{animation:pp-on .2s var(--w,0s) backwards}
@keyframes pp-in{from{scale:.2;opacity:0}}@keyframes pp-on{from{opacity:0}}
.map-marker:is(:hover,:focus-visible) .pp-s{background:#ffc93c}.map-marker:active .pp-s{translate:0 3px;box-shadow:0 1px 0 #8d7452}
.pp-hit{fill:transparent;pointer-events:all;cursor:pointer}
.map-marker{overflow:visible!important;-webkit-tap-highlight-color:transparent}
.pp{position:absolute;left:50%;bottom:50%;width:0;height:calc(12px + var(--lift,0px));perspective:420px;pointer-events:none}
.pp::before{content:"";position:absolute;left:-1px;bottom:0;width:2px;height:100%;background:#1d1712;transition:opacity .2s var(--d,0s)}
.pp-c{position:absolute;left:calc(-42px + var(--dx,0px));bottom:100%;width:84px;height:57px;padding:3px;box-sizing:border-box;background:#fff;box-shadow:0 8px 16px -8px rgba(60,35,10,.7);transform-origin:50% 100%;transition:scale .35s cubic-bezier(.5,0,.8,.4) var(--d,0s),translate .35s cubic-bezier(.5,0,.8,.4) var(--d,0s)}
.pp-c img,.pp-v img{display:block;width:100%;height:100%;object-fit:cover}
.pp-p{position:absolute;left:calc(var(--fw) * -.15);bottom:calc(var(--fw) * -.07);width:var(--fw);--fw:calc(62px * var(--n,1));opacity:0;transition:opacity .1s calc(var(--d,0s) + .2s)}
.pp-p svg{display:block;width:100%;overflow:visible}.pp-p text{font:700 17px "IBM Plex Sans Thai",sans-serif;fill:#1d1712}
.pp-r{fill:none;stroke:#ff7a1a;stroke-width:2;opacity:0;transform-origin:9px 74px}.pp-k{transform-origin:9px 74px}.pp-f{transform-origin:9px 20px;transition:transform .25s cubic-bezier(.3,1.6,.5,1)}
.pp-v{position:absolute;left:calc(-100px + var(--vx,0px));bottom:calc(8px + var(--up,86px));width:200px;box-sizing:border-box;padding:4px;background:#fff;box-shadow:0 18px 30px -14px rgba(60,35,10,.7);opacity:0;visibility:hidden;translate:0 6px;transition:opacity .12s,translate .16s ease-out,visibility 0s .16s}
.pp-v[data-under]{bottom:auto;top:18px}
.pp-v img{height:128px;background:#f3e6d3 center/cover}.pp-v b{display:block;padding:5px 6px 3px;color:#1d1712;font:700 16px/1.35 "IBM Plex Sans Thai",sans-serif;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
[data-pins] .pp{height:0}[data-pins] .pp::before{opacity:0}
[data-pins] .pp-c{scale:0;translate:0 12px}
[data-pins] .pp-p{opacity:1}
.map-marker:focus-visible{outline:0!important}
@media (hover:hover){[data-pins] .map-marker:is(:hover,:focus-visible){z-index:60!important}
[data-pins] .map-marker:is(:hover,:focus-visible) .pp-f{transform:scale(1.16) rotate(-4deg)}
[data-pins] .map-marker:is(:hover,:focus-visible) .pp-v{opacity:1;visibility:visible;translate:none;transition-delay:0s}}
.map-markers:not([data-up]) .pp{visibility:hidden}
@media (max-width:699px){.pp-s{height:44px;gap:6px;padding:3px 8px 3px 3px}.pp-s img{width:38px;height:38px}.pp-s b{font-size:15px}.pp-s em{min-width:22px;padding:4px;font-size:14px}.pp-p{--fw:calc(46px * var(--n,1))}.pp-p text{font-size:19px}.pp-c{left:calc(-27px + var(--dx,0px));width:54px;height:38px;padding:2px}}
@media (prefers-reduced-motion:reduce){.pp *{transition:none!important;animation:none!important}}`;

// The map falls into place on its first frames. They are held until the map is really on screen, so people see the fall.
type Frames = Window & { __hhHeld?: boolean };
function holdFrames(win: Frames, wait4: () => boolean) {
  if (win.__hhHeld !== undefined || !wait4()) return;
  win.__hhHeld = true;
  const raf = win.requestAnimationFrame.bind(win), caf = win.cancelAnimationFrame.bind(win), wait = new Map<number, FrameRequestCallback>(), real = new Map<number, number>();
  let id = -1;
  win.requestAnimationFrame = (cb) => { if (!win.__hhHeld) return raf(cb); wait.set(--id, cb); return id; };
  win.cancelAnimationFrame = (n) => { if (wait.delete(n)) return; caf(real.get(n) ?? n); };
  const t = setInterval(() => {
    if (wait4()) return;
    clearInterval(t); win.__hhHeld = false;
    wait.forEach((cb, n) => real.set(n, raf(cb))); wait.clear();
  }, 30);
}

export function MapStage() {
  const root = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // on the first scroll towards it, or once the hook has had its moment
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNear(true); }, { threshold: 0.02 });
    io.observe(root.current!);
    const t = setTimeout(() => setNear(true), 5000);
    return () => { io.disconnect(); clearTimeout(t); };
  }, []);

  useEffect(() => {
    if (!near) return;
    const el = root.current!, calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const provOf = new Map<string, string>();
    let seen = false, wind = 0, blown = 0, eye: IntersectionObserver | null = null;
    let loaded = false, dead = false, up = false, lay = 0, fold = 0, sig = "", mo: MutationObserver | null = null, mo2: MutationObserver | null = null;
    const file = fetch("/hamtercocol/map-app/hall-of-fame.json").then((r) => r.json())
      .then((d: { kids: { id: string; province: string }[] }) => d.kids.forEach((k) => provOf.set(k.id, k.province))).catch(() => {});
    // the fall waits until most of the map is really in view (it was over before slow scrollers got there; owner, 25 ธ.ค.)
    const away = () => { const r = el.getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) < Math.min(r.height, innerHeight) * 0.66; };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") el.querySelector("iframe")?.contentDocument?.querySelector<HTMLButtonElement>(".map-home")?.click(); };

    const setup = (doc: Document, box: HTMLElement, canvas: HTMLElement) => {
      const css = doc.createElement("style"); css.textContent = PIN_CSS; doc.head.append(css);
      const all = () => [...box.querySelectorAll<HTMLElement>(".map-marker")];
      const pp = (m: HTMLElement) => m.querySelector<HTMLElement>(":scope > .pp");
      // a single pin's id is a kid; a group's id is "cluster:[kids]"
      const workOf = (m: HTMLElement): Pin | undefined => {
        const id = m.dataset.id ?? "", ids: string[] = id.startsWith("cluster:") ? JSON.parse(id.slice(8)) : [id];
        const provs = new Set(ids.map((i) => provOf.get(i)));
        return PINS.find((p) => provs.has(p.prov));
      };
      const dress = (m: HTMLElement) => {
        const w = workOf(m), key = `${w?.pic}|${m.getAttribute("aria-label")}`;
        if (m.dataset.key === key && pp(m)) return;
        m.dataset.key = key; delete m.dataset.sign; pp(m)?.remove(); if (!w) return;
        const e = doc.createElement("span"); e.className = "pp"; e.setAttribute("aria-hidden", "true");
        e.innerHTML = '<span class="pp-c"><img alt=""></span><i class="pp-p"></i><span class="pp-v"><img alt=""><b></b></span><svg class="pp-l"><path stroke="#fff" stroke-width="7" stroke-linecap="round"/><path stroke="#8f3d0c" stroke-width="3.4" stroke-linecap="round"/></svg><span class="pp-s"><img alt=""><b></b></span>';
        e.querySelector<HTMLImageElement>(".pp-c img")!.src = w.pic;
        const n = Number((m.getAttribute("aria-label") ?? "").match(/\((\d+)/)?.[1] ?? 1), f = e.querySelector<HTMLElement>(".pp-p")!;
        f.innerHTML = FLAG(n); f.style.setProperty("--n", String(1 + Math.min(0.35, (n - 1) * 0.03)));
        e.querySelector<HTMLImageElement>(".pp-s img")!.src = w.pic; e.querySelector(".pp-s b")!.textContent = (m.getAttribute("aria-label") ?? w.prov).split("(")[0].trim();
        if (n > 1) { const c = doc.createElement("em"); c.textContent = String(n); e.querySelector(".pp-s")!.append(c); }
        e.querySelector(".pp-v b")!.textContent = n > 1 ? `น้อง ${n} คน` : w.name;
        wave(f.firstElementChild!, m.offsetLeft * 0.02); m.append(e);
        m.onpointerenter = () => { // the picture is fetched on the first look, and kept inside the map
          const v = e.querySelector<HTMLElement>(".pp-v")!, im = v.querySelector("img")!, x = parseFloat(m.style.left), W = canvas.clientWidth;
          im.style.backgroundImage = `url("${w.pic}")`; if (!im.src) im.src = mid(w);
          v.style.setProperty("--vx", `${Math.max(0, 108 - x) - Math.max(0, x + 108 - W)}px`);
          v.toggleAttribute("data-under", parseFloat(m.style.top) - (parseFloat(m.style.getPropertyValue("--up")) || 86) < 175);
        };
        m.onfocus = m.onpointerenter as () => void;
      };
      // while the works are standing, those that would cover each other stand on a longer pole
      const layout = () => {
        if (box.hasAttribute("data-pins")) return;
        const ms = all().map((m) => ({ m, x: parseFloat(m.style.left), y: parseFloat(m.style.top) })).filter((p) => pp(p.m));
        const now = ms.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join();
        if (now === sig) return;
        sig = now;
        const W = canvas.clientWidth, [w, h] = size(W), TALL = W < 700 ? 90 : 170, put: { x: number; b: number }[] = [];
        for (const p of ms.sort((a, b) => b.y - a.y)) {
          const room = Math.max(0, p.y - h - 22); let lift = 0;
          while (lift < TALL && put.some((q) => Math.abs(q.x - p.x) < w + 3 && p.y - lift - h < q.b + 5 && q.b - h < p.y - lift + 5)) lift += 7;
          if (lift > room || lift >= TALL) lift = 0;
          put.push({ x: p.x, b: p.y - lift });
          pp(p.m)!.style.setProperty("--lift", `${lift}px`);
          pp(p.m)!.style.setProperty("--dx", `${p.x > 0 && p.x < W ? Math.max(0, w / 2 + 4 - p.x) - Math.max(0, p.x + w / 2 + 4 - W) : 0}px`);
        }
      };
      // flags keep clear of each other, also after every zoom; those standing on the faded rim go
      let flat = "", was = "";
      const tidy = () => {
        if (!box.hasAttribute("data-pins")) return;
        const ms = all().filter(pp).map((m) => ({ m, x: parseFloat(m.style.left), y: parseFloat(m.style.top) })), W = canvas.clientWidth, H = canvas.clientHeight, zoom = !!doc.querySelector(".map-home");
        canvas.toggleAttribute("data-zoom", zoom); box.toggleAttribute("data-zoomed", zoom); if (!zoom) ms.forEach((p) => delete p.m.dataset.sign);
        const now = `${W},${H},${zoom}` + ms.map((p) => `${p.m.dataset.id}${Math.round(p.x)},${Math.round(p.y)}`).join(); if (now === flat) return; if (now !== was && flat) { was = now; return; } flat = was = now; // only once the map has come to rest
        const inside = ms.filter((p) => { const out = zoom && (p.x < 50 || p.x > W - 60 || p.y < 95 || p.y > H - 45); p.m.toggleAttribute("data-edge", out); return !out; });
        if (zoom) signs(inside, W, H); else spread(inside, W); inside.find((p) => p.m.matches(":is(:hover,:focus-visible)"))?.m.onpointerenter?.({} as PointerEvent);
      };
      const rise = () => {
        up = true; box.dataset.up = ""; el.dataset.up = "";
        const W = canvas.clientWidth, H = canvas.clientHeight;
        const ms = all().filter(pp).map((m) => ({ e: pp(m)!, x: parseFloat(m.style.left), far: Math.hypot(parseFloat(m.style.left) - W / 2, parseFloat(m.style.top) - H / 2) })).sort((a, b) => a.far - b.far);
        if (calm) { box.dataset.pins = ""; tidy(); return; }
        ms.forEach(({ e }, i) => {
          const delay = 80 + i * 55;
          e.animate([{ height: "0px", opacity: 0 }, { opacity: 1, offset: 0.1 }, { height: getComputedStyle(e).height, opacity: 1 }], { duration: 380, delay, easing: "cubic-bezier(.2,.9,.3,1)", fill: "backwards" });
          e.querySelector(".pp-c")!.animate([{ rotate: "x 95deg", scale: 0.2 }, { rotate: "x -22deg", scale: 1.16, offset: 0.55 }, { rotate: "x 9deg", scale: 0.97, offset: 0.78 }, { rotate: "x 0deg", scale: 1 }], { duration: 680, delay: delay + 110, easing: "ease-out", fill: "backwards" });
        });
        fold = window.setTimeout(() => {
          ms.sort((a, b) => a.x - b.x).forEach(({ e }, i) => {
            e.style.setProperty("--d", `${(i * 0.065).toFixed(2)}s`);
            const at = i * 65 + 260, k = e.querySelector(".pp-k")!;
            // thrown in from above, bites into the land, the pole shivers, the cloth snaps open
            k.animate([{ transform: "translateY(-150px) rotate(16deg)", easing: "cubic-bezier(.6,0,.9,.5)" }, { transform: "translateY(3px) rotate(-9deg)", offset: 0.3 }, { transform: "rotate(7deg)", offset: 0.45 }, { transform: "rotate(-4deg)", offset: 0.6 }, { transform: "rotate(2deg)", offset: 0.78 }, { transform: "none" }], { duration: 1050, delay: at, fill: "backwards" });
            e.querySelector(".pp-f")!.animate([{ transform: "scaleX(.06)" }, { transform: "scaleX(.06)", offset: 0.35 }, { transform: "scaleX(1.2) skewY(-9deg)", offset: 0.7 }, { transform: "none" }], { duration: 950, delay: at, easing: "ease-out", fill: "backwards" });
            e.querySelector(".pp-r")!.animate([{ transform: "scale(.3)", opacity: 1 }, { transform: "scale(3.4)", opacity: 0 }], { duration: 750, delay: at + 310, easing: "ease-out" });
          });
          box.dataset.pins = ""; tidy();
          fold = window.setTimeout(() => ms.forEach(({ e }) => e.style.removeProperty("--d")), 2600);
        }, 80 + ms.length * 55 + 800 + HOLD);
      };
      const tick = () => { if (dead || !loaded) return; layout(); tidy(); if (!up && canvas.dataset.landing === "settled" && all().length) rise(); };
      file.then(() => { if (dead) return; loaded = true; all().forEach(dress); tick(); });
      mo = new MutationObserver(() => { if (loaded) { all().forEach(dress); tick(); } }); mo.observe(box, { childList: true });
      lay = window.setInterval(() => { tick(); }, 120);
      // the wind: about 25 drawings a second, only while the map is on screen
      const blow = (t: number) => { if (dead) return; wind = seen ? requestAnimationFrame(blow) : 0; if (t - blown < 38 || !box.hasAttribute("data-pins")) return; blown = t; all().forEach((m) => { const s = m.querySelector(".pp-p > svg"); if (s) wave(s, t * 0.0052 - parseFloat(m.style.left) * 0.018); }); };
      if (!calm) { eye = new IntersectionObserver(([v]) => { seen = v.isIntersecting; if (seen && !wind) wind = requestAnimationFrame(blow); }); eye.observe(el); }
      const look = () => { const o = !!doc.querySelector(".map-home, .student-preview, .province-recipients:not([hidden])"); setOpen(o); };
      look(); mo2 = new MutationObserver(look); mo2.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
      doc.addEventListener("keydown", esc);
    };
    const wait = window.setInterval(() => {
      const frame = el.querySelector("iframe"), doc = frame?.contentDocument;
      if (doc?.URL.includes("map-app")) holdFrames(frame!.contentWindow as Frames, away);
      const box = doc?.querySelector<HTMLElement>(".map-markers"), canvas = doc?.querySelector<HTMLElement>(".map-canvas");
      if (doc && box && canvas) { clearInterval(wait); setup(doc, box, canvas); }
    }, 25);
    window.addEventListener("keydown", esc);
    return () => { dead = true; cancelAnimationFrame(wind); eye?.disconnect(); clearInterval(wait); clearInterval(lay); clearTimeout(fold); mo?.disconnect(); mo2?.disconnect(); window.removeEventListener("keydown", esc); };
  }, [near]);

  // laid out as on the current home (owner, 24 ธ.ค.): the title above, the map in the middle under it
  return (
    <section className="mp-map h26-mapsec" id="map" ref={root} data-open={open || undefined}>
      {near ? <MapFrame photo /> : <span className="h26-wait" />}
      <div className="mp-title"><h2>2026 <i>Ham<span>&apos;s</span></i> Projects</h2></div>
    </section>
  );
}
