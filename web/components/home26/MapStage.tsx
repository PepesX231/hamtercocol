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
const FLAG = (n: number) => `<svg viewBox="0 0 48 64"><path d="M7 62L46 74L48 71Z" fill="#46230a" opacity=".3"/><path d="M7 61V4" stroke="#1d1712" stroke-width="3.2" stroke-linecap="round"/><g class="pp-f"><path d="M8 4.500C19 -1 28 10 45 4.500L39.500 15.500L45 27C28 32.500 19 21.500 8 27Z" fill="#ff7a1a" stroke="#1d1712" stroke-width="2.200" stroke-linejoin="round"/>${n > 1 ? `<text x="23" y="21" text-anchor="middle">${n}</text>` : ""}</g></svg>`;
const size = (w: number) => (w < 700 ? [54, 38] : [84, 57]);
const PIN_CSS = `
.map-marker :is(.award-decoration,.marker-core,.marker-ribbon,.building-label){opacity:0!important;visibility:hidden!important}
.map-marker{overflow:visible!important;-webkit-tap-highlight-color:transparent}
.pp{position:absolute;left:50%;bottom:50%;width:0;height:calc(12px + var(--lift,0px));perspective:420px;pointer-events:none}
.pp::before{content:"";position:absolute;left:-1px;bottom:0;width:2px;height:100%;background:#1d1712;transition:opacity .2s var(--d,0s)}
.pp-c{position:absolute;left:calc(-42px + var(--dx,0px));bottom:100%;width:84px;height:57px;padding:3px;box-sizing:border-box;background:#fff;box-shadow:0 8px 16px -8px rgba(60,35,10,.7);transform-origin:50% 100%;transition:scale .35s cubic-bezier(.5,0,.8,.4) var(--d,0s),translate .35s cubic-bezier(.5,0,.8,.4) var(--d,0s)}
.pp-c img,.pp-v img{display:block;width:100%;height:100%;object-fit:cover}
.pp-p{position:absolute;left:calc(var(--fw) * -.146);bottom:calc(var(--fw) * -.03);width:var(--fw);--fw:calc(46px * var(--n,1));scale:0;transform-origin:14.6% 100%;transition:scale .45s cubic-bezier(.3,1.6,.5,1) calc(var(--d,0s) + .22s)}
.pp-p svg{display:block;width:100%;overflow:visible}.pp-p text{font:700 15px "IBM Plex Sans Thai",sans-serif;fill:#1d1712}
.pp-f{transform-origin:8px 16px;transition:transform .25s cubic-bezier(.3,1.6,.5,1)}
.pp-v{position:absolute;left:calc(-100px + var(--vx,0px));bottom:76px;width:200px;box-sizing:border-box;padding:4px;background:#fff;box-shadow:0 18px 30px -14px rgba(60,35,10,.7);opacity:0;visibility:hidden;translate:0 6px;transition:opacity .12s,translate .16s ease-out,visibility 0s .16s}
.pp-v[data-under]{bottom:auto;top:18px}
.pp-v img{height:128px}.pp-v b{display:block;padding:5px 6px 3px;color:#1d1712;font:700 16px/1.35 "IBM Plex Sans Thai",sans-serif;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
[data-pins] .pp{height:0}[data-pins] .pp::before{opacity:0}
[data-pins] .pp-c{scale:0;translate:0 12px}
[data-pins] .pp-p{scale:1;pointer-events:auto}
.map-marker:focus-visible{outline:0!important}
@media (hover:hover){[data-pins] .map-marker:is(:hover,:focus-visible){z-index:60!important}
[data-pins] .map-marker:is(:hover,:focus-visible) .pp-f{transform:scale(1.14) rotate(-5deg)}
[data-pins] .map-marker:is(:hover,:focus-visible) .pp-v{opacity:1;visibility:visible;translate:none;transition-delay:0s}}
.map-markers:not([data-up]) .pp{visibility:hidden}
@media (max-width:699px){.pp-p{--fw:calc(32px * var(--n,1))}.pp-p text{font-size:17px}.pp-c{left:calc(-27px + var(--dx,0px));width:54px;height:38px;padding:2px}}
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
    let loaded = false, dead = false, up = false, lay = 0, fold = 0, sig = "", mo: MutationObserver | null = null, mo2: MutationObserver | null = null;
    const file = fetch("/hamtercocol/map-app/hall-of-fame.json").then((r) => r.json())
      .then((d: { kids: { id: string; province: string }[] }) => d.kids.forEach((k) => provOf.set(k.id, k.province))).catch(() => {});
    const away = () => { const r = el.getBoundingClientRect(); return r.top > innerHeight * 0.55 || r.bottom < 0; };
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
        m.append(e);
        m.onpointerenter = () => { // the picture is fetched on the first look, and kept inside the map
          const v = e.querySelector<HTMLElement>(".pp-v")!, im = v.querySelector("img")!, x = parseFloat(m.style.left), W = canvas.clientWidth;
          if (!im.src) im.src = mid(w);
          v.style.setProperty("--vx", `${Math.max(0, 108 - x) - Math.max(0, x + 108 - W)}px`);
          v.toggleAttribute("data-under", parseFloat(m.style.top) < 260);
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
      const rise = () => {
        up = true; box.dataset.up = ""; el.dataset.up = "";
        const W = canvas.clientWidth, H = canvas.clientHeight;
        const ms = all().filter(pp).map((m) => ({ e: pp(m)!, x: parseFloat(m.style.left), far: Math.hypot(parseFloat(m.style.left) - W / 2, parseFloat(m.style.top) - H / 2) })).sort((a, b) => a.far - b.far);
        if (calm) { box.dataset.pins = ""; return; }
        ms.forEach(({ e }, i) => {
          const delay = 80 + i * 55;
          e.animate([{ height: "0px", opacity: 0 }, { opacity: 1, offset: 0.1 }, { height: getComputedStyle(e).height, opacity: 1 }], { duration: 380, delay, easing: "cubic-bezier(.2,.9,.3,1)", fill: "backwards" });
          e.querySelector(".pp-c")!.animate([{ rotate: "x 95deg", scale: 0.2 }, { rotate: "x -22deg", scale: 1.16, offset: 0.55 }, { rotate: "x 9deg", scale: 0.97, offset: 0.78 }, { rotate: "x 0deg", scale: 1 }], { duration: 680, delay: delay + 110, easing: "ease-out", fill: "backwards" });
        });
        fold = window.setTimeout(() => {
          ms.sort((a, b) => a.x - b.x).forEach(({ e }, i) => {
            e.style.setProperty("--d", `${(i * 0.05).toFixed(2)}s`);
            e.querySelector(".pp-f")!.animate([{ transform: "scaleX(.05)" }, { transform: "scaleX(1.12) skewY(-6deg)", offset: 0.6 }, { transform: "none" }], { duration: 620, delay: i * 50 + 420, easing: "ease-out", fill: "backwards" }); // the cloth opens
          });
          box.dataset.pins = "";
          fold = window.setTimeout(() => ms.forEach(({ e }) => e.style.removeProperty("--d")), 2600);
        }, 80 + ms.length * 55 + 800 + HOLD);
      };
      const tick = () => { if (dead || !loaded) return; layout(); if (!up && canvas.dataset.landing === "settled" && all().length) rise(); };
      file.then(() => { if (dead) return; loaded = true; all().forEach(dress); tick(); });
      mo = new MutationObserver(() => { if (loaded) { all().forEach(dress); tick(); } }); mo.observe(box, { childList: true });
      lay = window.setInterval(() => { tick(); if (box.hasAttribute("data-pins")) clearInterval(lay); }, 120);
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
    return () => { dead = true; clearInterval(wait); clearInterval(lay); clearTimeout(fold); mo?.disconnect(); mo2?.disconnect(); window.removeEventListener("keydown", esc); };
  }, [near]);

  // laid out as on the current home (owner, 24 ธ.ค.): the title above, the map in the middle under it
  return (
    <section className="mp-map h26-mapsec" id="map" ref={root} data-open={open || undefined}>
      {near ? <MapFrame photo /> : <span className="h26-wait" />}
      <div className="mp-title"><h2>2026 <i>Ham<span>&apos;s</span></i> Projects</h2></div>
    </section>
  );
}
