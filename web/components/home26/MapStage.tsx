"use client";
import { useEffect, useRef, useState } from "react";
import { MapFrame } from "@/components/MapFrame";
import { PINS, mid, type Pin } from "@/lib/pins";

/*
 * The map of works, opening the results of 2026 (owner, 24 ธ.ค.). It plays once: the map lands, the works stand up, then every work folds into a
 * little flag, planted there for good (one kind of flag for all: a province has games, webs, apps and devices together; the number on it = how many kids). Pointing at a flag shows its work above it, at one size, without moving the flag.
 * The pins live inside the map's own marker buttons (same origin), so clicks, keyboard and positions stay the map's own.
 * The map (heavy) is only loaded when the visitor comes near it.
 */
const HOLD = 1900;
// The flag, cut from the same material as the map (owner, 25 ธ.ค.): flat colour, a thin white border, a brown side for its thickness. Only its outline waves (wave()).
const FLAG = (n: number) => `<svg viewBox="0 0 60 78"><ellipse class="pp-r" cx="9" cy="74" rx="9" ry="3.6"/><path d="M9 74L44 84L46 81Z" fill="#46230a" opacity=".16"/><g class="pp-k"><path class="pp-pole" d="M10.200 74V6.500" stroke="#7d6a50" stroke-width="3.4" stroke-linecap="round"/><path class="pp-pole" d="M9 74V6" stroke="#a08a6c" stroke-width="2.6" stroke-linecap="round"/><g class="pp-h"><g class="pp-f"><path class="s" fill="#9a8466" stroke="#9a8466" stroke-width="1.6" stroke-linejoin="round" transform="translate(1.500 3)"/><path class="c" fill="#ff8a30" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/>${n > 1 ? `<text x="31" y="28" text-anchor="middle">${n}</text>` : ""}</g><rect class="pp-hit" x="0" y="-3" width="62" height="50"/></g><rect class="pp-hit" x="3" y="44" width="12" height="34"/></g></svg>`;
const COL = 14, LEN = 46, TALL_F = 28;
function wave(svg: Element, t: number) {
  const y = (i: number) => 9 + 3.4 * Math.pow(i / COL, 0.8) * Math.sin(i * 0.62 - t) + (i / COL) * 1.5, x = (i: number) => 9 + (LEN * i) / COL - 1.4 * (i / COL) * Math.cos(i * 0.62 - t);
  let top = "", bot = "";
  for (let i = 0; i <= COL; i++) { top += `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(i).toFixed(1)}`; bot = `L${x(i).toFixed(1)} ${(y(i) + TALL_F).toFixed(1)}` + bot; }
  svg.querySelectorAll(".pp-f > path").forEach((p) => p.setAttribute("d", `${top}${bot}Z`));
  const back = (svg as SVGElement).dataset.flip ? " translate(62 0) scale(-1 1)" : "";
  svg.querySelector("text")?.setAttribute("transform", `translate(0 ${(y(6.4) - 9).toFixed(1)}) skewY(${(Math.cos(6.4 * 0.62 - t) * 6).toFixed(1)})${back}`);
}
// Where flags crowd (Bangkok), their poles lean apart like flags in a vase: every pole still stands on its own province, no cloth covers another one.
// dx, up: how far the top of the pole is moved, in the drawing's units.
function stand(svg: SVGElement, dx: number, up: number, flip: boolean) {
  const lean = dx / (68 + up);
  svg.querySelectorAll(".pp-pole").forEach((p, i) => p.setAttribute("d", i ? `M9 74L${9 + dx} ${6 - up}` : `M10.2 74L${10.2 + dx} ${6.5 - up}`));
  svg.querySelector(".pp-h")!.setAttribute("transform", `translate(${dx} ${-up}) translate(9 9) skewX(${((-Math.atan(lean) * 180) / Math.PI).toFixed(1)})${flip ? " scale(-1 1)" : ""} translate(-9 -9)`);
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
      if (Math.abs(dx) > (68 + up) * 0.58) continue; const s = spot(f.x, f.y, k, dx, up, flip); let c = Math.abs(dx) * 1.1 + up * 0.8 + (flip ? 9 : 0) + (s.box[1] < 2 ? 4000 : 0) + (s.box[0] < 0 || s.box[2] > W ? 4000 : 0); if (c >= low) continue;
      for (let j = 0; j < put.length && c < low; j++) { const q = put[j]; if (!q || j === i) continue; c += over(s.box, q.box) * 6; for (const p of s.pole) if (over(p, q.box)) c += 260; for (const p of q.pole) if (over(p, s.box)) c += 260; }
      if (c < low) { low = c; put[i] = s; }
    }
  });
  list.forEach((f, i) => { const s = put[i]!; stand(f.svg, s.dx, s.up, s.flip); f.m.style.setProperty("--up", `${s.up * k0(f.svg)}px`); });
}
const size = (w: number) => (w < 700 ? [54, 38] : [84, 57]);
const PIN_CSS = `
.map-marker :is(.award-decoration,.marker-core,.marker-ribbon,.building-label){opacity:0!important;visibility:hidden!important}
.map-stage{height:100%!important;min-height:0!important}
.map-canvas canvas{-webkit-mask:linear-gradient(#0000,#000 var(--f,0px),#000 calc(100% - var(--f,0px)),#0000),linear-gradient(90deg,#0000,#000 var(--f,0px),#000 calc(100% - var(--f,0px)),#0000);-webkit-mask-composite:source-in;mask-composite:intersect}
[data-zoom] .map-canvas canvas,.map-canvas[data-zoom] canvas{--f:110px}
[data-pins] .map-marker{pointer-events:none!important}[data-pins] .map-marker[data-edge]{visibility:hidden}
.pp-hit{fill:transparent;pointer-events:all;cursor:pointer}
.map-marker{overflow:visible!important;-webkit-tap-highlight-color:transparent}
.pp{position:absolute;left:50%;bottom:50%;width:0;height:calc(12px + var(--lift,0px));perspective:420px;pointer-events:none}
.pp::before{content:"";position:absolute;left:-1px;bottom:0;width:2px;height:100%;background:#1d1712;transition:opacity .2s var(--d,0s)}
.pp-c{position:absolute;left:calc(-42px + var(--dx,0px));bottom:100%;width:84px;height:57px;padding:3px;box-sizing:border-box;background:#fff;box-shadow:0 8px 16px -8px rgba(60,35,10,.7);transform-origin:50% 100%;transition:scale .35s cubic-bezier(.5,0,.8,.4) var(--d,0s),translate .35s cubic-bezier(.5,0,.8,.4) var(--d,0s)}
.pp-c img,.pp-v img{display:block;width:100%;height:100%;object-fit:cover}
.pp-p{position:absolute;left:calc(var(--fw) * -.15);bottom:calc(var(--fw) * -.07);width:var(--fw);--fw:calc(56px * var(--n,1));opacity:0;transition:opacity .1s calc(var(--d,0s) + .2s)}
.pp-p svg{display:block;width:100%;overflow:visible}.pp-p text{font:700 17px "IBM Plex Sans Thai",sans-serif;fill:#1d1712}
.pp-r{fill:none;stroke:#ff7a1a;stroke-width:2;opacity:0;transform-origin:9px 74px}.pp-k{transform-origin:9px 74px}.pp-f{transform-origin:9px 20px;transition:transform .25s cubic-bezier(.3,1.6,.5,1)}
.pp-v{position:absolute;left:calc(-100px + var(--vx,0px));bottom:calc(76px + var(--up,0px));width:200px;box-sizing:border-box;padding:4px;background:#fff;box-shadow:0 18px 30px -14px rgba(60,35,10,.7);opacity:0;visibility:hidden;translate:0 6px;transition:opacity .12s,translate .16s ease-out,visibility 0s .16s}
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
@media (max-width:699px){.pp-p{--fw:calc(46px * var(--n,1))}.pp-p text{font-size:19px}.pp-c{left:calc(-27px + var(--dx,0px));width:54px;height:38px;padding:2px}}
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
        m.dataset.key = key; pp(m)?.remove(); if (!w) return;
        const e = doc.createElement("span"); e.className = "pp"; e.setAttribute("aria-hidden", "true");
        e.innerHTML = '<span class="pp-c"><img alt=""></span><i class="pp-p"></i><span class="pp-v"><img alt=""><b></b></span>';
        e.querySelector<HTMLImageElement>(".pp-c img")!.src = w.pic;
        const n = Number((m.getAttribute("aria-label") ?? "").match(/\((\d+)/)?.[1] ?? 1), f = e.querySelector<HTMLElement>(".pp-p")!;
        f.innerHTML = FLAG(n); f.style.setProperty("--n", String(1 + Math.min(0.35, (n - 1) * 0.03)));
        e.querySelector(".pp-v b")!.textContent = n > 1 ? `น้อง ${n} คน` : w.name;
        wave(f.firstElementChild!, m.offsetLeft * 0.02); m.append(e);
        m.onpointerenter = () => { // the picture is fetched on the first look, and kept inside the map
          const v = e.querySelector<HTMLElement>(".pp-v")!, im = v.querySelector("img")!, x = parseFloat(m.style.left), W = canvas.clientWidth;
          im.style.backgroundImage = `url("${w.pic}")`; if (!im.src) im.src = mid(w);
          v.style.setProperty("--vx", `${Math.max(0, 108 - x) - Math.max(0, x + 108 - W)}px`);
          v.toggleAttribute("data-under", parseFloat(m.style.top) - (parseFloat(m.style.getPropertyValue("--up")) || 0) < 250);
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
        canvas.toggleAttribute("data-zoom", zoom);
        const now = `${W},${H},${zoom}` + ms.map((p) => `${p.m.dataset.id}${Math.round(p.x)},${Math.round(p.y)}`).join(); if (now === flat) return; if (now !== was && flat) { was = now; return; } flat = was = now; // only once the map has come to rest
        const inside = ms.filter((p) => { const out = zoom && (p.x < 50 || p.x > W - 60 || p.y < 95 || p.y > H - 45); p.m.toggleAttribute("data-edge", out); return !out; });
        spread(inside, W); inside.find((p) => p.m.matches(":is(:hover,:focus-visible)"))?.m.onpointerenter?.({} as PointerEvent);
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
