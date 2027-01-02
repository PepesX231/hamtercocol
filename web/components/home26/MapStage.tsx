"use client";
import { MapStill, wantsStill } from "./MapStill";
import { useEffect, useRef, useState } from "react";
import { MapFrame } from "@/components/MapFrame";
import { KINDS, PINS, mid, type Pin } from "@/lib/pins";

/*
 * The map of works, opening the results of 2026. It plays once: the map lands, the works stand up, then each work sinks into its province and the province
 * itself rises as an orange block (owner, 25 ธ.ค. รอบ 6: nothing is stuck on the map any more, no flags, signs or lines). More kids = a taller block.
 * The whole block is the button. Pressing a crowded spot goes in until every province there is big enough to carry its own name.
 * The blocks are the map's own 3D pieces (hooks window.__hhMap, dev/builds/map_app.py); clicks and keyboard stay the map's own marker buttons.
 * The map (heavy) is only loaded when the visitor comes near it.
 */
const HOLD = 2200;
type V3 = { x: number; y: number; z: number };
type Hook = {
  groups: Map<string, { scale: V3; children: { geometry: { getAttribute(n: string): { count: number; getX(i: number): number; getY(i: number): number; getZ(i: number): number } } }[] }>;
  camera: { zoom: number; top: number; bottom: number; left: number; right: number; matrixWorld: { elements: number[] }; matrixWorldInverse: { elements: number[] }; projectionMatrix: { elements: number[] } };
  controls: { maxZoom: number }; draw(): void; land?(now?: boolean): void; near?: number; rest?(t: number): boolean | number;
  paint?(all: { code: string; material: { color: { setHex(n: number): void }; emissive: { setHex(n: number): void } } }[]): void; ground?(x: number, z: number, id: string): number; fit?(ids: string[]): number; aim?(at: V3, ids: string[]): void;
};
const THICK = 0.24; // how thick the map's pieces are, in its own units
const size = (w: number) => (w < 700 ? [54, 38] : [84, 57]);
const PIN_CSS = `
.map-marker :is(.award-decoration,.marker-core,.marker-ribbon,.building-label){opacity:0!important;visibility:hidden!important}
.award-constellation,.award-constellation *{animation:none!important}
html[data-far] *{animation-play-state:paused!important}html[data-far] .character-guides{visibility:hidden!important}
.map-stage{height:100%!important;min-height:0!important}
html,html[data-theme],html body,html[data-theme] body,html[data-theme] .map-preview{background:none!important}
:is([data-zoom] .map-canvas,.map-canvas[data-zoom]) canvas{-webkit-mask:linear-gradient(#0000,#000 var(--f,0px),#000 calc(100% - var(--f,0px)),#0000),linear-gradient(90deg,#0000,#000 var(--f,0px),#000 calc(100% - var(--f,0px)),#0000);-webkit-mask-composite:source-in;mask-composite:intersect}
[data-zoom] .map-canvas canvas,.map-canvas[data-zoom] canvas{--f:90px}
body:has(.map-home) .character-guides{opacity:0!important}body:has(.map-home) .character-guides *{pointer-events:none!important}
[data-pins] .map-marker{pointer-events:none!important}[data-pins] .map-marker[data-edge]{visibility:hidden}
.pp-a{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible}.pp-a path{fill:transparent;stroke:transparent;stroke-width:6px;stroke-linejoin:round;pointer-events:all;cursor:pointer}
.pp-n{position:absolute;left:var(--lx,0px);bottom:calc(var(--h,0px) + var(--ly,0px));display:flex;flex-direction:column;align-items:center;translate:-50% 50%;opacity:0;white-space:nowrap;color:#1d1712;font:700 17px/1.15 "IBM Plex Sans Thai",sans-serif;paint-order:stroke;-webkit-text-stroke:4px #fff;transition:bottom .22s cubic-bezier(.3,1.6,.5,1),opacity .2s calc(var(--d,0s) + .45s)}
.pp-n b{display:none;font-weight:700}.pp-n em{font-style:normal;font-size:var(--fs,19px)}.pp-n i{display:none;font-style:normal}
.map-markers[data-pins]{z-index:9}[data-pins] .pp-n{opacity:1;pointer-events:auto;cursor:pointer}[data-zoomed] .pp-n b{display:block;font-size:var(--ns,22px)}[data-zoomed] .pp-n em{margin-top:4px;font-size:15px;color:#8f3d0c}[data-zoomed] .pp-n i,[data-many] .pp-n i{display:inline}[data-many]:not([data-zoomed] *) .pp-n i{font-size:.62em}.map-markers[data-shift] .pp-n{opacity:0;transition:none}
.map-marker{overflow:visible!important;-webkit-tap-highlight-color:transparent}
.pp{position:absolute;left:50%;bottom:50%;width:0;height:calc(12px + var(--lift,0px));perspective:420px;transform-origin:bottom center;pointer-events:none}
.pp::before{content:"";position:absolute;left:-1px;bottom:0;width:2px;height:var(--length,100%);transform-origin:bottom;rotate:var(--angle,0rad);background:#1d1712;transition:opacity .2s var(--d,0s)}
.pp-c{position:absolute;left:calc(-42px + var(--dx,0px));bottom:100%;width:84px;height:57px;padding:3px;box-sizing:border-box;background:#fff;box-shadow:0 8px 16px -8px rgba(60,35,10,.7);transform-origin:50% 100%;transition:scale .35s cubic-bezier(.5,0,.8,.4) var(--d,0s),translate .35s cubic-bezier(.5,0,.8,.4) var(--d,0s)}
.pp-c img,.pp-v img{display:block;width:100%;height:100%;object-fit:cover}
.pp-v{position:absolute;left:calc(-146px + var(--vx,0px));bottom:calc(var(--h,0px) + var(--ly,0px) + 26px);width:292px;box-sizing:border-box;padding:6px;background:#fff;box-shadow:0 18px 30px -14px rgba(60,35,10,.7);opacity:0;visibility:hidden;translate:0 6px;transition:opacity .12s,translate .16s ease-out,visibility 0s .16s}
.pp-v[data-under]{bottom:auto;top:18px}
.pp-f{display:block;position:relative;height:158px;overflow:hidden;background:#f3e6d3}.pp-f img{background:#f3e6d3 center/cover}.pp-f video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .2s}.pp-f video[data-on]{opacity:1}.pp-v em{display:block;padding:0 6px 5px;color:#6e6259;font:500 14px/1.4 "IBM Plex Sans Thai",sans-serif;text-align:center;white-space:nowrap}.pp-v em[data-win]{color:#b8430a;font-weight:700;font-size:16px}.pp-v b{display:block;padding:7px 6px 1px;color:#1d1712;font:700 16px/1.35 "IBM Plex Sans Thai",sans-serif;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
[data-pins] .pp{height:0}[data-pins] .pp::before{opacity:0}
[data-pins] .pp-c{scale:0;translate:0 12px}
.map-marker:focus-visible,.map-canvas:focus-visible{outline:0!important}
@media (hover:hover){[data-pins] .map-marker:is(:hover,:focus-visible){z-index:60!important}
[data-pins] .map-marker:is(:hover,:focus-visible) .pp[data-look] .pp-v{opacity:1;visibility:visible;translate:none;transition-delay:0s}}
.map-markers:not([data-up]) .pp{visibility:hidden}
@media (max-width:699px){.pp-n{font-size:15px}[data-zoomed] .pp-n b{font-size:var(--ns,16px)}[data-zoomed] .pp-n em{font-size:13px}.pp-c{left:calc(-27px + var(--dx,0px));width:54px;height:38px;padding:2px}}

.map-stage{isolation:isolate;overflow:clip}
.map-markers:not([data-up]) .map-marker,.map-markers:not([data-up]) .map-marker *{pointer-events:none!important;visibility:hidden!important}
body:has(.map-markers:not([data-pins])) :is(.character-guides,.map-events),
body:has(.map-home,.student-preview,.province-recipients:not([hidden])) .map-events{visibility:hidden!important;opacity:0!important;pointer-events:none!important}
body:has(.map-markers:not([data-pins])) :is(.character-guides,.map-events) *,
body:has(.map-home,.student-preview,.province-recipients:not([hidden])) .map-events *{pointer-events:none!important;visibility:hidden!important}
.character-guides{transition:opacity .22s}
.character-guides .explainer__caption{max-width:min(260px,calc(100vw - 100px));overflow-wrap:anywhere}
.map-markers[data-pins] .map-marker[data-edge] *{pointer-events:none!important}
.map-events{z-index:10}
body:has(.student-preview,.province-recipients:not([hidden]),.guide-panel) .map-markers,
body:has(.student-preview,.province-recipients:not([hidden]),.guide-panel) .map-markers *{pointer-events:none!important}
:is(.student-preview,.province-recipients,.guide-panel,.guide-chat__messages){overscroll-behavior:contain}
.explainer[data-visible=false] *{pointer-events:none!important}
.character-guides[data-stage=welcome] .guide-launcher{translate:0 var(--guide-shift,0px)}
.character-guides .guide-intro-bubble{pointer-events:none;max-width:min(260px,calc(100vw - 36px))}
.character-guides:has(.guide-panel){z-index:15}
body:has(.guide-panel) .map-events *{pointer-events:none!important}
body:has(.pp[data-look]) :is(.map-events,.map-events *){pointer-events:none!important}
.map-events .map-event-marker{isolation:isolate}
.pp-v{pointer-events:none}
.map-markers:not([data-pins]) .pp-c{pointer-events:auto;cursor:pointer}
@media (prefers-reduced-motion:reduce){.pp *{transition:none!important}}`;

// in a crowded place the best work first, then something that is no game and a game in turn (เก้น, 3 ม.ค.: "ดูเน้นเกมมากไป หาแนวอื่นเพิ่ม")
const mixed = (works: Pin[]) => { const f = works.filter((p) => p.clip || p.kind !== "game"), [a, ...rest] = f, other = rest.filter((p) => p.kind !== "game"), game = rest.filter((p) => p.kind === "game"), out = a ? [a] : []; while (other.length || game.length) out.push(...other.splice(0, 2), ...game.splice(0, 1)); return out; };
export function MapStage() {
  const root = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [open, setOpen] = useState(false);
  const [still, setStill] = useState(false), ask = useRef<number[] | null>(null); // a phone: pictures first (MapStill.tsx); ask = the place that was pressed

  useEffect(() => {
    // The map is built behind the loading screen, long before anybody gets to it, and waits above its place (data-wait on the iframe);
    // it falls the moment the visitor comes down to it (owner, 2 ม.ค.: "โหลดไว้ก่อน พอเลื่อนลงมาก็ตกลงมาเลย"). Built on arrival it froze a phone for most of a second and the works stood up after four.
    if (wantsStill()) { setStill(true); return; }
    if (document.getElementById("hhL") && !(window as unknown as { __hhSkip?: number }).__hhSkip) { setNear(true); return; }
    const t = setTimeout(() => setNear(true), 1800); // came from another page, no loading screen: once the first screen has settled
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!near) return;
    const el = root.current!, calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const provOf = new Map<string, string>(), title = el.querySelector<HTMLElement>(".mp-title")!;
    // the map runs under the title and keeps that much room free; so when the title leaves, nothing has to change size
    const room = () => { const f = el.querySelector("iframe"); if (f) f.dataset.room = String(title.offsetHeight); }; room(); if (!calm) el.querySelector("iframe")!.dataset.wait = ""; const ro = new ResizeObserver(room); ro.observe(title);
    let stop = () => {}, unroll = () => {};
    let loaded = false, dead = false, up = false, lay = 0, fold = 0, sig = "", mo: MutationObserver | null = null, mo2: MutationObserver | null = null;
    const file = fetch("/hamtercocol/map-app/hall-of-fame.json").then((r) => r.json())
      .then((d: { kids: { id: string; province: string }[] }) => d.kids.forEach((k) => provOf.set(k.id, k.province))).catch(() => {});
    // the fall waits until most of the map is really in view (it was over before slow scrollers got there; owner, 25 ธ.ค.)
    const away = () => { const r = el.getBoundingClientRect(); return document.hidden || Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) < Math.min(r.height, innerHeight) * 0.5; };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") el.querySelector("iframe")?.contentDocument?.querySelector<HTMLButtonElement>(".map-home")?.click(); };

    const setup = (doc: Document, box: HTMLElement, canvas: HTMLElement, hook: Hook) => {
      const css = doc.createElement("style"); css.textContent = PIN_CSS; doc.head.append(css); el.dataset.clear = "";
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
        e.innerHTML = '<svg class="pp-a"><path/></svg><span class="pp-c"><img alt=""></span><span class="pp-n"><b></b><em></em></span><span class="pp-v"><span class="pp-f"><img alt=""><video muted playsinline preload="none"></video></span><b></b><em></em></span>';
        e.querySelector<HTMLImageElement>(".pp-c img")!.src = w.pic;
        const label = m.getAttribute("aria-label") ?? "", n = Number(label.match(/\((\d+)/)?.[1] ?? 1);
        e.querySelector(".pp-n b")!.textContent = label.split("(")[0].trim(); e.querySelector(".pp-n em")!.innerHTML = `${n}<i> คน</i>`; e.toggleAttribute("data-many", n >= 10); e.style.setProperty("--fs", `${Math.min(30, 17 + n * 0.5)}px`);
        m.append(e);
        // the card: the best work of the place, playing (owner, 1 ม.ค.: "ผลงานเท่ๆ มีคลิปดีๆ"). Where many live, one work after another
        const id = m.dataset.id ?? "", here = new Set((id.startsWith("cluster:") ? JSON.parse(id.slice(8)) as string[] : [id]).map((i) => provOf.get(i))), works = PINS.filter((p) => here.has(p.prov)), films = mixed(works), vid = e.querySelector("video")!; let at = 0;
        let turn: ReturnType<typeof setTimeout> | undefined; const next = () => { if ("look" in e.dataset) show(films[at = (at + 1) % films.length]); };
        vid.muted = true; const show = (p: Pin) => {
          const im = e.querySelector<HTMLImageElement>(".pp-f img")!, em = e.querySelector<HTMLElement>(".pp-v em")!; im.style.backgroundImage = `url("${p.pic}")`; im.src = mid(p); e.querySelector(".pp-v b")!.textContent = p.name; em.textContent = p.win ?? `${KINDS.find((k) => k.id === p.kind)!.word}ของน้อง${p.by}`; em.toggleAttribute("data-win", !!p.win);
          delete vid.dataset.on; clearTimeout(turn); if (!p.clip || calm) { vid.removeAttribute("src"); if (!calm && films.length > 1) turn = setTimeout(next, 3200); return; } vid.loop = films.length < 2; vid.src = p.clip; vid.play().catch(() => {});
        };
        vid.onplaying = () => { vid.dataset.on = ""; }; vid.onended = next;
        const look = () => { // the picture is fetched on the first look, and kept inside the map
          const v = e.querySelector<HTMLElement>(".pp-v")!, x = parseFloat(m.style.left), W = canvas.clientWidth;
          if (!("look" in e.dataset)) { at = 0; show(films[0] ?? w); }
          v.style.setProperty("--vx", `${Math.max(0, 154 - x) - Math.max(0, x + 154 - W)}px`);
          v.toggleAttribute("data-under", parseFloat(m.style.top) - (parseFloat(m.style.getPropertyValue("--h")) || 0) < title.offsetHeight + 250);
          hot = m; e.dataset.look = ""; aim();
        };
        const leave = () => { delete e.dataset.look; clearTimeout(turn); vid.pause(); if (hot === m) { hot = null; aim(); } };
        // not on the button itself: the map writes its own onpointerenter there on every frame
        e.onpointerenter = look; e.onpointerleave = leave; m.onfocus = look; m.onblur = leave;
      };
      // while the works are standing, those that would cover each other stand on a longer pole
      const layout = () => {
        if (box.hasAttribute("data-pins")) return;
        const ms = all().map((m) => ({ m, x: parseFloat(m.style.left), y: parseFloat(m.style.top) })).filter((p) => pp(p.m));
        const now = canvas.clientWidth + ":" + title.offsetHeight + ":" + ms.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join();
        if (now === sig) return;
        sig = now;
        const W = canvas.clientWidth, [w, h] = size(W), TALL = W < 700 ? 90 : 170, put: { x: number; b: number }[] = [];
        for (const p of ms.sort((a, b) => b.y - a.y)) {
          const ceiling = title.offsetHeight + 12;
          const initial = Math.min(canvas.clientHeight - 6, Math.max(ceiling + h, p.y - 12));
          let best = Infinity, x = p.x, b = initial;
          for (let offset = -3; offset <= 3; offset++) {
            const cx = Math.min(W - w/2 - 5, Math.max(w/2 + 5, p.x + offset * (w + 8) / 2));
            for (let dy = 0; dy <= TALL; dy += h + 9) {
              const bottom = initial - dy;
              if (bottom < ceiling + h) break;
              const cost = Math.abs(cx - p.x) + dy;
              if (cost >= best || put.some(q => Math.abs(q.x - cx) < w + 6 && Math.abs(q.b - bottom) < h + 6)) continue;
              best = cost; x = cx; b = bottom;
            }
          }
          put.push({x,b});
          const pin = pp(p.m)!;
          pin.style.setProperty("--lift", (p.y - b - 12) + "px");
          pin.style.setProperty("--dx", (x - p.x) + "px");
          pin.style.setProperty("--angle", Math.atan2(x - p.x, p.y - b) + "rad");
          pin.style.setProperty("--length", Math.hypot(x - p.x,p.y - b) + "px");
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
      // Once the works stand, a phone's map is a picture: it is drawn again only while a finger uses it and three seconds after (owner, 2 ม.ค.: "แล็คมาก"; its little scenes used to keep it drawing).
      // Any screen: nothing is drawn while the page itself moves. The number is how long the map may sleep before it asks again.
      const coarse = matchMedia("(pointer: coarse)").matches; let moved = 0, used = -9999;
      { const use = () => { used = performance.now(); }; ["pointerdown", "pointermove", "wheel"].forEach((e) => doc.addEventListener(e, use, { passive: true, capture: true })); const roll = () => { moved = performance.now(); }; window.addEventListener("scroll", roll, { passive: true }); unroll = () => window.removeEventListener("scroll", roll);
        let drawn = 0; hook.rest = (t) => { const now = performance.now(); if (now - moved < 180) return 120; if (!coarse) return false; if (now - used > 3000) return 3000; if (t - drawn < 60) return true; drawn = t; return false; }; }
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
      // the little scenes on the map (car, zombie, katana...) ask how high the ground under them is, so a raised province carries them on top.
      // Under a scene's whole footprint the highest province counts; it goes up at once with the land and comes down softly at a border.
      const shapes = new Map<string, number[][][]>(), shapeOf = (c: string) => { let o = shapes.get(c); if (o) return o; o = []; const p = hook.groups.get(c)?.children[1]?.geometry.getAttribute("position"); if (p) { let ex = NaN, ez = NaN; for (let i = 0; i < p.count; i += 2) { const x = p.getX(i), z = p.getZ(i); if (x !== ex || z !== ez) o.push([[x, z]]); ex = p.getX(i + 1); ez = p.getZ(i + 1); o[o.length - 1].push([ex, ez]); } } shapes.set(c, o); return o; };
      const inside = (c: string, x: number, z: number) => shapeOf(c).some((r) => { let odd = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) odd = !odd; return odd; });
      const stood = new Map<string, { y: number; x: number; z: number; under: string[] }>(), FOOT = [[0, 0], [.26, 0], [-.26, 0], [0, .26], [0, -.26], [.18, .18], [-.18, .18], [.18, -.18], [-.18, -.18]];
      hook.ground = (x, z, id) => {
        let s = stood.get(id); if (!s) stood.set(id, s = { y: 0, x: NaN, z: NaN, under: [] });
        if (!(Math.hypot(x - s.x, z - s.z) < .03)) { s.x = x; s.z = z; s.under = [...land.keys()].filter((c) => FOOT.some(([a, b]) => inside(c, x + a, z + b))); }
        let top = 0; for (const c of s.under) top = Math.max(top, THICK * (hook.groups.get(c)!.scale.y - 1)); s.y = top >= s.y ? top : top + (s.y - top) * .82; return s.y;
      };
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
        if (ask.current) { // the phone's picture stood here already: everything is in its place at once, the picture goes, and the pressed place opens
          const [x, y] = ask.current; box.dataset.pins = ""; tidy(); land.forEach((l) => { l.h = l.goal; l.v = 0; }); hook.draw();
          fold = window.setTimeout(() => {
            el.dataset.still = "gone"; const f = el.querySelector("iframe")!.getBoundingClientRect(); let best = 1e9, hit: HTMLElement | undefined;
            all().filter((m) => pp(m) && !m.hasAttribute("data-edge")).forEach((m) => { const r = m.querySelector(".pp-n")!.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 + f.left - x, r.top + r.height / 2 + f.top - y); if (d < best) { best = d; hit = m; } });
            hit?.click();
          }, 260);
          return;
        }
        if (calm) { box.dataset.pins = ""; tidy(); return; }
        ms.forEach(({ e }, i) => {
          e.animate([
            {transform:"scale(0.08)",opacity:0},
            {transform:"scale(1.06)",opacity:1,offset:0.74},
            {transform:"scale(1)",opacity:1}
          ], {duration:380,delay:60+i*38,easing:"ease-out",fill:"backwards"});
        });
        fold = window.setTimeout(() => {

          ms.sort((a, b) => a.x - b.x).forEach(({ e }, i) => {
            e.style.setProperty("--d", `${(i * 0.065).toFixed(2)}s`);
            provs(e.parentElement).forEach((c) => { const l = land.get(c); if (l) l.at = performance.now() + i * 65 + 300; }); // the work has sunk in, its province jumps up
          });
          box.dataset.pins = ""; tidy();
          fold = window.setTimeout(() => ms.forEach(({ e }) => e.style.removeProperty("--d")), 2600);
        }, 60 + ms.length * 38 + 380 + HOLD);
      };
      let inView = true;
      // The embedded renderer can already be settled after a resize or a restored tab.
      let entered = calm || canvas.dataset.landing === "falling";
      let landing: Animation | undefined;
      const tick = () => {
        if (dead || !loaded || document.hidden || !inView) return;
        if (up) { tidy(); return; }
        if (away()) return;
        const held = el.querySelector("iframe")!; if ("wait" in held.dataset) { if (!hook.land) return; delete held.dataset.wait; if (ask.current) entered = true; hook.land(!!ask.current); }
        layout();
        if (canvas.dataset.landing === "falling") entered = true;
        if (canvas.dataset.landing !== "settled" || !all().some(pp)) return;
        if (!entered) {
          entered = true;
          landing = canvas.animate([{transform:"translateY(-55%)", opacity:0},{transform:"translateY(1%)", opacity:1,offset:0.8},{transform:"none"}],{duration:740,easing:"ease-out"});
        }
        if (!landing || landing.playState === "finished") rise();
      };
      file.then(() => { if (dead) return; loaded = true; all().forEach(dress); tick(); });
      mo = new MutationObserver(() => { if (loaded) { all().forEach(dress); tick(); } }); mo.observe(box, { childList: true });
      // out of sight, or on a phone nobody touches (doze.ts), nothing in the map moves either: the hidden stars on its old pins never stopped
      const html = doc.documentElement, nap = () => { const far = !inView || document.documentElement.hasAttribute("data-doze"); if (far !== html.hasAttribute("data-far")) html.toggleAttribute("data-far", far); }; nap();
      const watch = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        clearInterval(lay);
        nap();
        if (inView) { adjust(); tick(); lay = window.setInterval(() => { if (up && performance.now() - moved < 180) return; nap(); tick(); }, 140); }
      });
      watch.observe(el);
      // The stage extends below the sticky viewport. Keep the guide and its speech together.
      let guide: HTMLElement | null = null;
      let shift = 0, guideFrame = 0;
      const placeGuide = () => {
        guideFrame = 0;
        if (!guide || !inView || dead || guide.closest(".character-guides")?.getAttribute("data-stage") !== "welcome") return;
        const bottom = guide.getBoundingClientRect().bottom - shift;
        const limit = Math.min(canvas.clientHeight, innerHeight - 76) - 16;
        shift = Math.min(0, Math.round(limit - bottom));
        guide.parentElement?.style.setProperty("--guide-shift", shift + "px");
      };
      const adjust = () => { if (!guideFrame && inView) guideFrame = window.setTimeout(placeGuide, 240); }; // reading its place on every frame made the page stick
      const position = new MutationObserver(adjust);
      const attachGuide = () => {
        if (guide?.isConnected) return;
        guide = doc.querySelector<HTMLElement>(".guide-launcher");
        if (!guide) return;
        shift = 0;
        position.disconnect();
        position.observe(guide, {attributes:true, attributeFilter:["style","data-moving","data-dragging"]});
        guide.addEventListener("transitionend", adjust);
        adjust();
      };
      window.addEventListener("resize", adjust);
      stop = () => {
        position.disconnect(); clearTimeout(guideFrame);
        guide?.removeEventListener("transitionend", adjust);
        window.removeEventListener("resize", adjust);
        watch.disconnect(); landing?.cancel(); cancelAnimationFrame(spring);
        doc.removeEventListener("keydown",esc);

      };
      let previousOpen = false;
      const look = () => { attachGuide(); const o = !!doc.querySelector(".map-home, .student-preview, .province-recipients:not([hidden])"); if(o !== previousOpen){previousOpen = o; setOpen(o);} el.toggleAttribute("data-zoom", !!doc.querySelector(".map-home")); };
      look(); mo2 = new MutationObserver(look); mo2.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
      doc.addEventListener("keydown", esc);
    };
    const wait = window.setInterval(() => {
      const frame = el.querySelector("iframe"), doc = frame?.contentDocument;

      const box = doc?.querySelector<HTMLElement>(".map-markers"), canvas = doc?.querySelector<HTMLElement>(".map-canvas");
      const hook = (frame?.contentWindow as (Window & { __hhMap?: Hook }) | null)?.__hhMap;
      if (doc && box && canvas && hook && provOf.size) {
        clearInterval(wait);
        setup(doc, box, canvas, hook);
      }
    }, 25);
    window.addEventListener("keydown", esc);
    return () => { dead = true; stop(); unroll(); ro.disconnect(); clearInterval(wait); clearInterval(lay); clearTimeout(fold); mo?.disconnect(); mo2?.disconnect(); window.removeEventListener("keydown", esc); };
  }, [near]);

  // laid out as on the current home (owner, 24 ธ.ค.): the title above, the map in the middle under it
  return (
    <section className="mp-map h26-mapsec" id="map" ref={root} data-still={still ? "" : undefined} data-open={open || undefined}>
      {near ? <MapFrame photo /> : <span className="h26-wait" />}
      {still && <MapStill onAsk={(x, y) => { ask.current = [x, y]; setNear(true); }} />}
      <div className="mp-title"><h2><i>Ham</i> for Thailand</h2><p>ผลงานน้องๆ จากทั่วไทย</p></div>
    </section>
  );
}
