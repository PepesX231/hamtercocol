"use client";
import { useEffect, useRef, useState } from "react";
import { MapFrame } from "@/components/MapFrame";
import { PINS, mid, type Pin } from "@/lib/pins";

/*
 * The map of works, opening the results of 2026. It plays once: the map lands, the works stand up, then each work sinks into its province and the province
 * itself rises as an orange block (owner, 25 ธ.ค. รอบ 6: nothing is stuck on the map any more, no flags, signs or lines). More kids = a taller block.
 * The whole block is the button. Pressing a crowded spot goes in until every province there is big enough to carry its own name.
 * The blocks are the map's own 3D pieces (hooks window.__hhMap, dev/builds/map_app.py); clicks and keyboard stay the map's own marker buttons.
 * The map (heavy) is only loaded when the visitor comes near it.
 */
const HOLD = 1900;
type V3 = { x: number; y: number; z: number };
type Hook = {
  groups: Map<string, { scale: V3; children: { geometry: { getAttribute(n: string): { count: number; getX(i: number): number; getY(i: number): number; getZ(i: number): number } } }[] }>;
  camera: { zoom: number; top: number; bottom: number; left: number; right: number; matrixWorld: { elements: number[] }; matrixWorldInverse: { elements: number[] }; projectionMatrix: { elements: number[] } };
  controls: { maxZoom: number }; draw(): void; near?: number;
  paint?(all: { code: string; material: { color: { setHex(n: number): void }; emissive: { setHex(n: number): void } } }[]): void; fit?(ids: string[]): number; aim?(at: V3, ids: string[]): void;
};
const THICK = 0.24; // how thick the map's pieces are, in its own units
const size = (w: number) => (w < 700 ? [54, 38] : [84, 57]);
const PIN_CSS = `
.map-marker :is(.award-decoration,.marker-core,.marker-ribbon,.building-label){opacity:0!important;visibility:hidden!important}
.map-stage{height:100%!important;min-height:0!important}
.map-canvas canvas{-webkit-mask:linear-gradient(#0000,#000 var(--f,0px),#000 calc(100% - var(--f,0px)),#0000),linear-gradient(90deg,#0000,#000 var(--f,0px),#000 calc(100% - var(--f,0px)),#0000);-webkit-mask-composite:source-in;mask-composite:intersect}
[data-zoom] .map-canvas canvas,.map-canvas[data-zoom] canvas{--f:90px}
body:has(.map-home) .character-guides{opacity:0!important}body:has(.map-home) .character-guides *{pointer-events:none!important}
[data-pins] .map-marker{pointer-events:none!important}[data-pins] .map-marker[data-edge]{visibility:hidden}
.pp-a{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible}.pp-a path{fill:transparent;stroke:transparent;stroke-width:6px;stroke-linejoin:round;pointer-events:all;cursor:pointer}
.pp-n{position:absolute;left:var(--lx,0px);bottom:calc(var(--h,0px) + var(--ly,0px));display:flex;flex-direction:column;align-items:center;translate:-50% 50%;opacity:0;white-space:nowrap;color:#1d1712;font:700 17px/1.15 "IBM Plex Sans Thai",sans-serif;paint-order:stroke;-webkit-text-stroke:4px #fff;transition:bottom .22s cubic-bezier(.3,1.6,.5,1),opacity .2s calc(var(--d,0s) + .45s)}
.pp-n b{display:none;font-weight:700}.pp-n em{font-style:normal;font-size:var(--fs,19px)}.pp-n i{display:none;font-style:normal}
.map-markers[data-pins]{z-index:9}[data-pins] .pp-n{opacity:1;pointer-events:auto;cursor:pointer}[data-zoomed] .pp-n b{display:block;font-size:var(--ns,22px)}[data-zoomed] .pp-n em{margin-top:4px;font-size:15px;color:#8f3d0c}[data-zoomed] .pp-n i{display:inline}.map-markers[data-shift] .pp-n{opacity:0;transition:none}
.map-marker{overflow:visible!important;-webkit-tap-highlight-color:transparent}
.pp{position:absolute;left:50%;bottom:50%;width:0;height:calc(12px + var(--lift,0px));perspective:420px;pointer-events:none}
.pp::before{content:"";position:absolute;left:-1px;bottom:0;width:2px;height:100%;background:#1d1712;transition:opacity .2s var(--d,0s)}
.pp-c{position:absolute;left:calc(-42px + var(--dx,0px));bottom:100%;width:84px;height:57px;padding:3px;box-sizing:border-box;background:#fff;box-shadow:0 8px 16px -8px rgba(60,35,10,.7);transform-origin:50% 100%;transition:scale .35s cubic-bezier(.5,0,.8,.4) var(--d,0s),translate .35s cubic-bezier(.5,0,.8,.4) var(--d,0s)}
.pp-c img,.pp-v img{display:block;width:100%;height:100%;object-fit:cover}
.pp-v{position:absolute;left:calc(-100px + var(--vx,0px));bottom:calc(var(--h,0px) + var(--ly,0px) + 26px);width:200px;box-sizing:border-box;padding:4px;background:#fff;box-shadow:0 18px 30px -14px rgba(60,35,10,.7);opacity:0;visibility:hidden;translate:0 6px;transition:opacity .12s,translate .16s ease-out,visibility 0s .16s}
.pp-v[data-under]{bottom:auto;top:18px}
.pp-v img{height:128px;background:#f3e6d3 center/cover}.pp-v b{display:block;padding:5px 6px 3px;color:#1d1712;font:700 16px/1.35 "IBM Plex Sans Thai",sans-serif;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pp-v b small{display:block;font-weight:400;font-size:13px;color:#6b5d50}
[data-pins] .pp{height:0}[data-pins] .pp::before{opacity:0}
[data-pins] .pp-c{scale:0;translate:0 12px}
.map-marker:focus-visible{outline:0!important}
@media (hover:hover){[data-pins] .map-marker:is(:hover,:focus-visible){z-index:60!important}
[data-pins] .map-marker:is(:hover,:focus-visible) .pp[data-look] .pp-v{opacity:1;visibility:visible;translate:none;transition-delay:0s}}
.map-markers:not([data-up]) .pp{visibility:hidden}
.province-recipients__list{display:flex!important;flex-direction:column}.province-recipient[data-26] .province-recipient__identity>span:not(.pr-w):not(.visually-hidden),.province-recipient[data-26="pic"] .recipient-portrait,.province-recipient[data-26] .province-recipient__badge{display:none!important}
.province-recipient[data-26="pic"]{display:grid!important;grid-template-columns:112px 1fr!important;gap:14px!important;padding:8px!important;min-height:0!important;height:auto!important}.pr-p{display:block;width:112px;height:72px;object-fit:cover;background:#f3e6d3}.pr-w{display:block;font-size:14px;line-height:1.4;color:#6b5d50;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.province-recipient[data-26] .province-recipient__identity{min-width:0}.province-recipient[data-26] strong{font-size:17px!important}
@media (max-width:699px){.pp-n{font-size:15px}[data-zoomed] .pp-n b{font-size:var(--ns,16px)}[data-zoomed] .pp-n em{font-size:13px}.pp-c{left:calc(-27px + var(--dx,0px));width:54px;height:38px;padding:2px}}
@media (prefers-reduced-motion:reduce){.pp *{transition:none!important}}`;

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
    const provOf = new Map<string, string>(), kidOf = new Map<string, { nick: string; prov: string; work: string }>(), title = el.querySelector<HTMLElement>(".mp-title")!;
    // the map runs under the title and keeps that much room free; so when the title leaves, nothing has to change size
    const room = () => { const f = el.querySelector("iframe"); if (f) f.dataset.room = String(title.offsetHeight); }; room(); const ro = new ResizeObserver(room); ro.observe(title);
    let loaded = false, dead = false, up = false, lay = 0, fold = 0, sig = "", mo: MutationObserver | null = null, mo2: MutationObserver | null = null;
    const file = fetch("/hamtercocol/map-app/hall-of-fame.json").then((r) => r.json())
      .then((d: { kids: { id: string; province: string; nickname: string; projects?: { title: string }[] }[] }) => d.kids.forEach((k) => { provOf.set(k.id, k.province); kidOf.set(k.id, { nick: k.nickname, prov: k.province, work: k.projects?.[0]?.title ?? "" }); })).catch(() => {});
    // the fall waits until most of the map is really in view (it was over before slow scrollers got there; owner, 25 ธ.ค.)
    const away = () => { const r = el.getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) < Math.min(r.height, innerHeight) * 0.66; };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") el.querySelector("iframe")?.contentDocument?.querySelector<HTMLButtonElement>(".map-home")?.click(); };

    const setup = (doc: Document, box: HTMLElement, canvas: HTMLElement, hook: Hook) => {
      const css = doc.createElement("style"); css.textContent = PIN_CSS; doc.head.append(css);
      const all = () => [...box.querySelectorAll<HTMLElement>(".map-marker")];
      const pp = (m: HTMLElement) => m.querySelector<HTMLElement>(":scope > .pp");
      // a single pin's id is a kid; a group's id is "cluster:[kids]"
      const workOf = (m: HTMLElement): Pin | undefined => {
        const id = m.dataset.id ?? "", ids: string[] = id.startsWith("cluster:") ? JSON.parse(id.slice(8)) : [id];
        const provs = new Set(ids.map((i) => provOf.get(i)));
        return PINS.find((p) => provs.has(p.prov));
      };
      // a province or a group shows up to four of its works in turn while the pointer rests on it
      const turnsOf = (m: HTMLElement) => { const id = m.dataset.id ?? "", ids: string[] = id.startsWith("cluster:") ? JSON.parse(id.slice(8)) : [id], provs = new Set(ids.map((i) => provOf.get(i))); return ids.length > 1 ? PINS.filter((p) => provs.has(p.prov)).slice(0, 4) : []; };
      const dress = (m: HTMLElement) => {
        const w = workOf(m), key = `${w?.pic}|${m.getAttribute("aria-label")}`;
        if (m.dataset.key === key && pp(m)) return;
        m.dataset.key = key; delete m.dataset.sign; pp(m)?.remove(); if (!w) return;
        const e = doc.createElement("span"); e.className = "pp"; e.setAttribute("aria-hidden", "true");
        e.innerHTML = '<svg class="pp-a"><path/></svg><span class="pp-c"><img alt=""></span><span class="pp-n"><b></b><em></em></span><span class="pp-v"><img alt=""><b></b></span>';
        e.querySelector<HTMLImageElement>(".pp-c img")!.src = w.pic;
        const label = m.getAttribute("aria-label") ?? "", n = Number(label.match(/\((\d+)/)?.[1] ?? 1);
        e.querySelector(".pp-n b")!.textContent = label.split("(")[0].trim(); e.querySelector(".pp-n em")!.innerHTML = `${n}<i> คน</i>`; e.style.setProperty("--fs", `${Math.min(30, 17 + n * 0.5)}px`);
        const say = (p: Pin) => { const b = e.querySelector(".pp-v b")!; b.textContent = p.name; const by = doc.createElement("small"); by.textContent = `น้อง${p.by}`; b.append(by); }; say(w); m.append(e);
        let turn = 0;
        const look = () => { // the picture is fetched on the first look, and kept inside the map
          const v = e.querySelector<HTMLElement>(".pp-v")!, im = v.querySelector("img")!, x = parseFloat(m.style.left), W = canvas.clientWidth;
          im.style.backgroundImage = `url("${w.pic}")`; if (!im.src) im.src = mid(w);
          v.style.setProperty("--vx", `${Math.max(0, 108 - x) - Math.max(0, x + 108 - W)}px`);
          v.toggleAttribute("data-under", parseFloat(m.style.top) - (parseFloat(m.style.getPropertyValue("--h")) || 0) < 230);
          hot = m; e.dataset.look = ""; aim();
          const all = turnsOf(m); let k = 0; clearInterval(turn); if (all.length > 1 && !calm) turn = window.setInterval(() => { if (!e.isConnected || dead) { clearInterval(turn); return; } const p = all[++k % all.length], next = new Image(); next.onload = () => { if (!("look" in e.dataset)) return; im.style.backgroundImage = `url("${p.pic}")`; im.src = next.src; say(p); }; next.src = mid(p); }, 1300);
        };
        const leave = () => { clearInterval(turn); delete e.dataset.look; if (hot === m) { hot = null; aim(); } };
        // not on the button itself: the map writes its own onpointerenter there on every frame
        e.onpointerenter = look; e.onpointerleave = leave; m.onfocus = look; m.onblur = leave;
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
      // where a point of the map is on the screen
      const see = (x: number, y: number, z: number) => { const v = hook.camera.matrixWorldInverse.elements, p = hook.camera.projectionMatrix.elements, X = v[0] * x + v[4] * y + v[8] * z + v[12], Y = v[1] * x + v[5] * y + v[9] * z + v[13]; return [((p[0] * X + p[12] + 1) * canvas.clientWidth) / 2, ((1 - p[5] * Y - p[13]) * canvas.clientHeight) / 2]; };
      const px = () => ((canvas.clientHeight * hook.camera.zoom) / (hook.camera.top - hook.camera.bottom)) * hook.camera.matrixWorld.elements[5]; // px per unit of height
      // how high every province with works stands, in px: h moves to its goal like a spring
      const land = new Map<string, { h: number; v: number; goal: number; kids: number; at: number }>();
      provOf.forEach((c) => { const l = land.get(c); if (l) l.kids++; else if (hook.groups.has(c)) land.set(c, { h: 0, v: 0, goal: 0, kids: 1, at: 0 }); });
      const tall = (kids: number) => (canvas.clientWidth < 700 ? 0.7 : 1) * (11 + Math.min(20, kids * 1.7)), provs = (m: HTMLElement | null) => { const id = m?.dataset.id ?? "", ids: string[] = id.startsWith("cluster:") ? JSON.parse(id.slice(8)) : [id]; return new Set(ids.map((i) => provOf.get(i) ?? "")); };
      let hot: HTMLElement | null = null, spring = 0, last = 0;
      const move = (t: number) => {
        spring = 0; if (dead) return; const dt = Math.min(0.032, (t - last) / 1000 || 0.016); last = t; let busy = false;
        land.forEach((l) => { if (t < l.at) { busy = true; return; } if (calm) { l.h = l.goal; return; } l.v += ((l.goal - l.h) * 260 - l.v * 19) * dt; l.h += l.v * dt; if (Math.abs(l.goal - l.h) + Math.abs(l.v) * 0.05 > 0.15) busy = true; else { l.h = l.goal; l.v = 0; } });
        hook.draw(); if (busy) spring = requestAnimationFrame(move);
      };
      const aim = () => { if (!box.hasAttribute("data-pins")) return; if (hot && !hot.isConnected) hot = null; const up = provs(hot); land.forEach((l, c) => { l.goal = tall(l.kids) + (up.has(c) ? 9 : 0); }); if (!spring) { last = performance.now(); spring = requestAnimationFrame(move); } };
      hook.controls.maxZoom = 14; hook.near = canvas.clientWidth < 700 ? 38 : 28;
      hook.paint = (all) => {
        const k = px(), lit = provs(hot && hot.isConnected ? hot : null), chosen = canvas.dataset.selectedProvince;
        for (const { code, material } of all) {
          const l = land.get(code); if (!l) continue; hook.groups.get(code)!.scale.y = 1 + Math.max(0, l.h) / (THICK * k); if (!l.goal) continue;
          const on = lit.has(code) || chosen === code; material.color.setHex(on ? 0xffc93c : l.kids > 2 ? 0xff7a1a : 0xff9a45); material.emissive.setHex(on ? 0x7a5200 : l.kids > 2 ? 0x7a2c00 : 0x7a3a08);
        }
      };
      // the outlines of a province, as the map draws them, on the screen (top of the block)
      const rings = (code: string, y: number) => { const p = hook.groups.get(code)?.children[1]?.geometry.getAttribute("position"), out: number[][][] = []; if (!p) return out; let ex = NaN, ez = NaN; for (let i = 0; i < p.count; i += 2) { const x = p.getX(i), z = p.getZ(i); if (x !== ex || z !== ez) out.push([see(x, y, z)]); ex = p.getX(i + 1); ez = p.getZ(i + 1); out[out.length - 1].push(see(ex, y, ez)); } return out; };
      // pressing a crowded spot goes in until its provinces fill the frame, and puts them in the middle of it
      const frame = (ids: string[]) => {
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        new Set(ids.map((i) => provOf.get(i) ?? "")).forEach((c) => { const r = rings(c, THICK).sort((a, b) => b.length - a.length)[0]; if (!r) return; const xs = r.map((q) => q[0]), ys = r.map((q) => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2; x0 = Math.min(x0, cx); x1 = Math.max(x1, cx); y0 = Math.min(y0, cy); y1 = Math.max(y1, cy); });
        const W = canvas.clientWidth, H = canvas.clientHeight; return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, zoom: Math.max(hook.camera.zoom * 1.7, Math.min(10, hook.camera.zoom * Math.min((W * (W < 700 ? 0.62 : 0.5)) / Math.max(20, x1 - x0), (H * 0.45) / Math.max(20, y1 - y0)))) };
      };
      hook.fit = (ids) => frame(ids).zoom;
      hook.aim = (at, ids) => { // the camera's window is not centred on its aim (the title needs room), and that error grows with the zoom
        const f = frame(ids), c = hook.camera, e = c.matrixWorld.elements, [x, y] = see(at.x, at.y, at.z), one = (canvas.clientHeight * c.zoom) / (c.top - c.bottom);
        const r = (f.x - x) / one - (c.left + c.right) / 2, u = -(f.y - y) / one - (c.top + c.bottom) / 2 + (44 * c.zoom) / (one * f.zoom);
        at.x += e[0] * r + e[4] * u; at.y += e[1] * r + e[5] * u; at.z += e[2] * r + e[6] * u;
      };
      // once the map has come to rest: the shape of every button, the names clear of each other, those on the faded rim gone
      let flat = "", was = "";
      const tidy = () => {
        if (!box.hasAttribute("data-pins")) return;
        const ms = all().filter(pp).map((m) => ({ m, x: parseFloat(m.style.left), y: parseFloat(m.style.top) })), W = canvas.clientWidth, H = canvas.clientHeight, zoom = !!doc.querySelector(".map-home");
        canvas.toggleAttribute("data-zoom", zoom); box.toggleAttribute("data-zoomed", zoom);
        const now = `${W},${H},${zoom}` + ms.map((p) => `${p.m.dataset.id}${Math.round(p.x)},${Math.round(p.y)}`).join(); if (now === flat) { delete box.dataset.shift; return; } if (now !== was && flat) { was = now; box.dataset.shift = ""; return; } flat = was = now; delete box.dataset.shift;
        hook.near = W < 700 ? 38 : 28; aim(); const k = px(), put: number[][] = [];
        ms.sort((a, b) => b.y - a.y).forEach((p) => {
          const out = zoom && (p.x < 50 || p.x > W - 60 || p.y < 95 || p.y > H - 45), mine = [...provs(p.m)], h = Math.max(...mine.map((c) => tall(land.get(c)?.kids ?? 1))); p.m.toggleAttribute("data-edge", out);
          let d = "", area = 0; for (const c of mine) for (const r of rings(c, THICK + tall(land.get(c)?.kids ?? 1) / k)) { if (r.length < 4) continue; const xs = r.map((q) => q[0]), ys = r.map((q) => q[1]); area += (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)); d += r.map((q, i) => `${i ? "L" : "M"}${(q[0] - p.x).toFixed(1)} ${(q[1] - p.y).toFixed(1)}`).join("") + "Z"; }
          p.m.querySelector(".pp-a path")!.setAttribute("d", d); p.m.style.zIndex = String(Math.max(1, 40 - Math.round(Math.log2(area + 1) * 2))); p.m.style.setProperty("--h", `${h}px`);
          if (out) return; const n = p.m.querySelector<HTMLElement>(".pp-n")!, w = n.offsetWidth / 2 + 3, t = n.offsetHeight / 2 + 1; let best = Infinity, at = [0, 0];
          for (let dy = -36; dy <= 36; dy += 6) for (let dx = -48; dx <= 48; dx += 8) { const b = [p.x + dx - w, p.y - h - dy - t, p.x + dx + w, p.y - h - dy + t]; let c = Math.hypot(dx, dy * 1.2); if (c >= best) continue; for (const q of put) c += Math.max(0, Math.min(b[2], q[2]) - Math.max(b[0], q[0])) * Math.max(0, Math.min(b[3], q[3]) - Math.max(b[1], q[1])); if (c < best) { best = c; at = [dx, dy]; } }
          p.m.style.setProperty("--lx", `${at[0]}px`); p.m.style.setProperty("--ly", `${at[1]}px`); put.push([p.x + at[0] - w, p.y - h - at[1] - t, p.x + at[0] + w, p.y - h - at[1] + t]);
        });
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
            provs(e.parentElement).forEach((c) => { const l = land.get(c); if (l) l.at = performance.now() + i * 65 + 300; }); // the work has sunk in, its province jumps up
          });
          box.dataset.pins = ""; tidy();
          fold = window.setTimeout(() => ms.forEach(({ e }) => e.style.removeProperty("--d")), 2600);
        }, 80 + ms.length * 55 + 800 + HOLD);
      };
      const tick = () => { if (dead || !loaded) return; layout(); tidy(); if (!up && canvas.dataset.landing === "settled" && all().length) rise(); };
      file.then(() => { if (dead) return; loaded = true; all().forEach(dress); tick(); });
      mo = new MutationObserver(() => { if (loaded) { all().forEach(dress); tick(); } }); mo.observe(box, { childList: true });
      lay = window.setInterval(() => { tick(); }, 120);
      // the list of a province (team lead, 24 ธ.ค.: "I don't want to press it"): the work's picture and name instead of a cartoon face and a full legal name; those with a picture come first
      const list = () => doc.querySelectorAll<HTMLElement>(".province-recipient:not([data-26])").forEach((b) => {
        b.dataset["26"] = ""; const k = kidOf.get(b.dataset.recipientId ?? ""); if (!k) return; const w = PINS.find((p) => p.prov === k.prov && p.by === k.nick);
        if (w) { const i = doc.createElement("img"); i.className = "pr-p"; i.alt = ""; i.src = w.pic; b.prepend(i); b.dataset["26"] = "pic"; (b.closest("li") as HTMLElement).style.order = String(PINS.indexOf(w) - 99); }
        const t = doc.createElement("span"); t.className = "pr-w"; t.textContent = w?.name ?? k.work; b.querySelector(".province-recipient__identity")?.append(t);
      });
      const look = () => { list(); const o = !!doc.querySelector(".map-home, .student-preview, .province-recipients:not([hidden])"); setOpen(o); el.toggleAttribute("data-zoom", !!doc.querySelector(".map-home")); };
      look(); mo2 = new MutationObserver(look); mo2.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
      doc.addEventListener("keydown", esc);
    };
    const wait = window.setInterval(() => {
      const frame = el.querySelector("iframe"), doc = frame?.contentDocument;
      if (doc?.URL.includes("map-app")) holdFrames(frame!.contentWindow as Frames, away);
      const box = doc?.querySelector<HTMLElement>(".map-markers"), canvas = doc?.querySelector<HTMLElement>(".map-canvas");
      const hook = (frame?.contentWindow as (Window & { __hhMap?: Hook }) | null)?.__hhMap;
      if (doc && box && canvas && hook && provOf.size) { clearInterval(wait); setup(doc, box, canvas, hook); }
    }, 25);
    window.addEventListener("keydown", esc);
    return () => { dead = true; ro.disconnect(); clearInterval(wait); clearInterval(lay); clearTimeout(fold); mo?.disconnect(); mo2?.disconnect(); window.removeEventListener("keydown", esc); };
  }, [near]);

  // laid out as on the current home (owner, 24 ธ.ค.): the title above, the map in the middle under it
  return (
    <section className="mp-map h26-mapsec" id="map" ref={root} data-open={open || undefined}>
      {near ? <MapFrame photo /> : <span className="h26-wait" />}
      <div className="mp-title"><h2>2026 <i>Ham<span>&apos;s</span></i> Projects</h2></div>
    </section>
  );
}
