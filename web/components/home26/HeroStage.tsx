"use client";
import { useEffect, useRef, useState } from "react";
import { MapFrame } from "@/components/MapFrame";
import { KINDS, PINS, type Pin } from "@/lib/pins";
import { START } from "@/lib/pathway";
import { goTo } from "./goTo";

/*
 * The first screen (owner, 22 ธ.ค.): the words and the map say the same thing. The word in the headline changes
 * (เกม, เว็บ, แอป, IoT) and the works of that kind light up on the map, in the same colour.
 * - The map lies under the whole first screen, moved to the right at rest. Tap a pin and the words leave, the map slides to
 *   the middle at full size; its own "ดูทั้งประเทศ" button (or Esc) brings the words back. The iframe never changes size, so nothing is cut or jumps.
 * - Pins are pictures of real works. They are added inside the map's own marker buttons (same origin), so the map's clicks,
 *   keyboard and positions stay its own. The map lands first; then the works stand up out of the ground, from the middle outwards,
 *   and only then the word starts to change: works of that kind rise and grow, the others shrink, pictures turn over like cards.
 * - After every kind has been shown once, the pictures fold into pins (colour and icon = kind) and the map can be read; the word goes on
 *   and pins of its kind hop. Pointing at a pin opens its picture again; so does opening the map.
 */
const STEP = 3000, BIG = 1.4, SMALL = 0.56;
const size = (w: number) => (w < 700 ? [54, 38] : [74, 50]); // card size on phones and on wider screens
const PIN_CSS = `
.map-marker :is(.award-decoration,.marker-core,.marker-ribbon,.building-label){opacity:0!important;visibility:hidden!important}
.map-marker{overflow:visible!important;-webkit-tap-highlight-color:transparent}
.pp{position:absolute;left:50%;bottom:50%;width:0;height:calc(12px + var(--lift,0px));perspective:420px;transition:height .55s cubic-bezier(.3,1.35,.5,1) var(--d,0s);pointer-events:none}
.pp::before{content:"";position:absolute;left:-1px;bottom:0;width:2px;height:100%;background:#1d1712}
.pp::after{content:"";position:absolute;left:-4px;bottom:-4px;width:8px;height:8px;border-radius:50%;background:#1d1712}
.pp-r{position:absolute;left:-34px;bottom:-17px;width:68px;height:34px;box-sizing:border-box;border-radius:50%;border:3px solid var(--k,#ff7a1a);opacity:0}
.pp-c{position:absolute;left:calc(-37px + var(--dx,0px));bottom:100%;width:74px;height:50px;padding:3px;box-sizing:border-box;background:#fff;box-shadow:0 8px 16px -8px rgba(60,35,10,.7);pointer-events:auto;transform-origin:50% 100%;transition:scale .5s cubic-bezier(.3,1.5,.5,1) var(--d,0s),background .3s var(--d,0s)}
.pp-c img{display:block;width:100%;height:100%;object-fit:cover}
.pp-n{position:absolute;right:-7px;top:-9px;padding:2px 6px;background:#1d1712;color:#fff;font:700 12px/1.35 "IBM Plex Sans Thai",sans-serif;white-space:nowrap}
.pp-t{position:absolute;left:50%;bottom:calc(100% + 6px);translate:-50% 0;padding:5px 10px;background:#1d1712;color:#fff;font:600 14px/1.35 "IBM Plex Sans Thai",sans-serif;white-space:nowrap;opacity:0;transition:opacity .15s}
.pp[data-on] .pp-c{background:var(--k);scale:var(--z,${BIG})}
.pp[data-off] .pp-c{scale:${SMALL}}
.pp[data-off] .pp-n{opacity:0}
.pp-p{position:absolute;left:-17px;bottom:0;width:34px;height:44px;scale:0;transform-origin:50% 100%;transition:scale .5s cubic-bezier(.3,1.5,.5,1) var(--d,0s);pointer-events:auto;filter:drop-shadow(0 5px 4px rgba(60,35,10,.35))}
.pp-p svg{display:block;width:100%;height:100%;overflow:visible}
[data-pins] .pp{height:0}
[data-pins] .pp::before,[data-pins] .pp::after{opacity:0}
[data-pins] .pp .pp-c{scale:0}
[data-pins] .pp .pp-p{scale:.92}
[data-pins] .pp[data-on] .pp-p{scale:1.35}
[data-pins] .pp[data-off] .pp-p{scale:.74}
.map-marker:has(.pp[data-on]){z-index:20}
@media (hover:hover){.map-marker:is(:hover,:focus-visible){z-index:60!important}
.map-marker:is(:hover,:focus-visible) .pp-c{scale:1.5;transition-delay:0s}
.map-marker:is(:hover,:focus-visible) .pp-t{opacity:1}
[data-pins] .map-marker:is(:hover,:focus-visible) .pp{height:46px;transition-delay:0s}
[data-pins] .map-marker:is(:hover,:focus-visible) .pp .pp-c{scale:1.5}}
.map-marker:focus-visible{outline:0!important}.map-marker:focus-visible .pp-c{outline:3px solid #b8460c}
.map-markers:not([data-up]) .pp{visibility:hidden}
html[data-calm] :is(.explainer,.explainer__trigger,.explainer-roam,.explainer__caption,.guide-intro-bubble,.guide-hover-bubble,.guide-promo,.guide-launcher){visibility:hidden!important}
@media (max-width:699px){.pp-p{left:-13px;width:26px;height:34px}.pp-c{left:calc(-27px + var(--dx,0px));width:54px;height:38px;padding:2px}.pp-n{font-size:11px;padding:1px 5px}}
@media (prefers-reduced-motion:reduce){.pp,.pp-c,.pp-p{transition:none}}`;

const ICON: Record<string, string> = { // drawn on a 24-unit box
  game: '<path d="M7 7h10a5 5 0 0 1 0 10c-2 0-2.500-2-5-2s-3 2-5 2A5 5 0 0 1 7 7zM8 10v4M6 12h4M16 11v.1M17.500 13v.1"/>',
  web: '<path d="M3 5h18v14H3zM3 9.500h18M6 7.300v.1M9 7.300v.1"/>',
  app: '<path d="M7 2.500h10v19H7zM11 18.500h2"/>',
  iot: '<path d="M7 7h10v10H7zM10 7V3M14 7V3M10 21v-4M14 21v-4M7 10H3M7 14H3M21 10h-4M21 14h-4"/>',
};
const PIN_SVG = (id: string, c: string) => `<svg viewBox="0 0 34 44"><path d="M17 43C12 33 2 27 2 16.500a15 15 0 0 1 30 0C32 27 22 33 17 43z" fill="${c}" stroke="#1d1712" stroke-width="2"/><g transform="translate(7.400 6.900) scale(.8)" fill="none" stroke="#1d1712" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round">${ICON[id]}</g></svg>`;

// The map falls into place on its first frames, but the loading screen used to cover that. Its frames are held until the
// loading screen starts to open (or 9 seconds at most), so the fall is the first thing people see.
type Frames = Window & { __hhHeld?: boolean };
const covered = () => { const l = document.getElementById("hhL"); return !!l && getComputedStyle(l).display !== "none" && !l.style.maskImage; };
function holdFrames(win: Frames) {
  if (win.__hhHeld !== undefined || !covered()) return;
  win.__hhHeld = true;
  const raf = win.requestAnimationFrame.bind(win), caf = win.cancelAnimationFrame.bind(win), wait = new Map<number, FrameRequestCallback>(), real = new Map<number, number>();
  let id = -1;
  win.requestAnimationFrame = (cb) => { if (!win.__hhHeld) return raf(cb); wait.set(--id, cb); return id; };
  win.cancelAnimationFrame = (n) => { if (wait.delete(n)) return; caf(real.get(n) ?? n); };
  const t0 = Date.now(), t = setInterval(() => {
    if (covered() && Date.now() - t0 < 9000) return;
    clearInterval(t); win.__hhHeld = false;
    wait.forEach((cb, n) => real.set(n, raf(cb))); wait.clear();
  }, 30);
}

export function HeroStage() {
  const root = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState(0);
  const [still, setStill] = useState(false);
  const [focus, setFocus] = useState(false);
  const paint = useRef<(k: number | null) => void>(() => {});
  const live = useRef(true);
  const since = useRef(Infinity); // when the current word came up; Infinity until the works are standing
  const now = useRef<number | null>(0);

  // the changing word; waits while the first screen is out of view, the map is open or a pin is being looked at
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setStill(true); return; }
    const io = new IntersectionObserver(([e]) => { live.current = e.isIntersecting; }, { threshold: 0.3 });
    if (root.current) io.observe(root.current);
    const spare = setTimeout(() => { if (since.current === Infinity) since.current = 0; }, 12000); // the map never came: the word still changes
    const t = setInterval(() => {
      if (Date.now() - since.current < STEP) return;
      const over = root.current?.querySelector("iframe")?.contentDocument?.querySelector(".map-marker:hover");
      if (live.current && !document.hidden && !over && !root.current?.hasAttribute("data-focus")) { since.current = Date.now(); setAt((n) => (n + 1) % KINDS.length); }
    }, 150);
    return () => { clearTimeout(spare); clearInterval(t); io.disconnect(); };
  }, []);
  // ?to=<section> opens the page at a section (the course template's back link)
  useEffect(() => {
    const to = new URLSearchParams(location.search).get("to");
    if (!to) return;
    const t = [300, 1500].map((ms) => setTimeout(() => goTo(to, false), ms)); // again once the shared header is in
    return () => t.forEach(clearTimeout);
  }, []);
  useEffect(() => { now.current = focus || still ? null : at; if (since.current !== Infinity) paint.current(now.current); }, [at, focus, still]);
  useEffect(() => {
    const fit = () => { const w = word.current, on = w?.children[at] as HTMLElement | undefined; if (w && on) w.style.width = `${on.offsetWidth}px`; };
    fit(); document.fonts?.ready.then(fit); window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [at, still]);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const provOf = new Map<string, string>();
    const file = fetch("/hamtercocol/map-app/hall-of-fame.json").then((r) => r.json())
      .then((d: { kids: { id: string; province: string }[] }) => d.kids.forEach((k) => provOf.set(k.id, k.province))).catch(() => {});
    let loaded = false, turnOf = 0, turnSeen = 0;
    let mo: MutationObserver | null = null, mo2: MutationObserver | null = null, lay = 0, dead = false, up = false, settled = false, calmed = 0, kind: number | null = null, turn = 0, sig = "";
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") root.current?.querySelector("iframe")?.contentDocument?.querySelector<HTMLButtonElement>(".map-home")?.click(); };

    const setup = (doc: Document, box: HTMLElement, canvas: HTMLElement) => {
      const css = doc.createElement("style"); css.textContent = PIN_CSS; doc.head.append(css);
      const all = () => [...box.querySelectorAll<HTMLElement>(".map-marker")];
      // a single pin's id is a kid; a group's id is "cluster:[kids]"
      const works = (m: HTMLElement): Pin[] => {
        const id = m.dataset.id ?? "";
        const ids: string[] = id.startsWith("cluster:") ? JSON.parse(id.slice(8)) : [id];
        const provs = new Set(ids.map((i) => provOf.get(i)));
        return PINS.filter((p) => provs.has(p.prov));
      };
      const ring = (pp: HTMLElement, delay: number) => pp.querySelector(".pp-r")!.animate([{ scale: 0.15, opacity: 1 }, { scale: 1.25, opacity: 0 }], { duration: 850, delay, easing: "cubic-bezier(.1,.7,.3,1)" });
      const dress = (m: HTMLElement) => {
        let pp = m.querySelector<HTMLElement>(":scope > .pp");
        if (!pp) {
          pp = doc.createElement("span"); pp.className = "pp"; pp.setAttribute("aria-hidden", "true");
          pp.innerHTML = '<i class="pp-r"></i><span class="pp-c"><img alt=""><span class="pp-n"></span><span class="pp-t"></span></span><span class="pp-p"></span>';
          m.append(pp);
          if (up && !calm) pp.animate([{ opacity: 0 }, { opacity: 1 }], 220);
        }
        const list = works(m), k = kind === null ? null : KINDS[kind];
        const match = k ? list.filter((p) => p.kind === k.id) : [];
        const w = match.length ? match[turn % match.length] : list[0];
        pp.hidden = !w; if (!w) return;
        const kd = KINDS.find((x) => x.id === w.kind)!, pin = pp.querySelector<HTMLElement>(".pp-p")!;
        if (pin.dataset.k !== kd.id) { pin.dataset.k = kd.id; pin.innerHTML = PIN_SVG(kd.id, kd.c); }
        const im = pp.querySelector("img")!, card = pp.querySelector<HTMLElement>(".pp-c")!, d = parseFloat(pp.style.getPropertyValue("--d")) * 1000 || 0;
        if (m.dataset.pic !== w.pic) {
          const first = !m.dataset.pic; m.dataset.pic = w.pic;
          if (first || !up || calm) im.src = w.pic;
          else { // turn the card over; the new picture is on the back
            card.animate([{ rotate: "y 0deg" }, { rotate: "y 90deg" }], { duration: 190, delay: d, easing: "ease-in", fill: "forwards" }).onfinish = (e) => {
              im.src = m.dataset.pic!;
              card.animate([{ rotate: "y -90deg" }, { rotate: "y 0deg" }], { duration: 420, easing: "cubic-bezier(.2,1.5,.4,1)" });
              (e.target as Animation).cancel();
            };
          }
        }
        const label = m.getAttribute("aria-label") ?? "", n = Number(label.match(/\((\d+)/)?.[1] ?? 1), group = m.classList.contains("cluster-marker");
        const chip = pp.querySelector<HTMLElement>(".pp-n")!; chip.hidden = n < 2; chip.style.display = n < 2 ? "none" : ""; chip.textContent = `${n} คน`;
        pp.querySelector(".pp-t")!.textContent = group ? `แตะดูน้อง ${n} คน` : `${w.name} ของ${/^[A-Za-z]/.test(w.by) ? " " : "น้อง"}${w.by}`;
        pp.toggleAttribute("data-on", !!k && match.length > 0); pp.toggleAttribute("data-off", !!k && !match.length);
        if (k) pp.style.setProperty("--k", k.c);
        if (k && match.length && turnOf !== turnSeen && !calm) {
          ring(pp, d);
          if (box.hasAttribute("data-pins")) pin.animate([{ translate: "0 0" }, { translate: "0 -16px", offset: 0.4, easing: "ease-in" }, { translate: "0 0", offset: 0.75 }, { translate: "0 -4px", offset: 0.87 }, { translate: "0 0" }], { duration: 620, delay: d, easing: "ease-out" });
        }
      };
      // cards that would cover each other stand on a longer pole; the ones in front stay low
      const layout = () => {
        if (dead) return;
        const ms = all().map((m) => ({ m, x: parseFloat(m.style.left), y: parseFloat(m.style.top) })).filter((p) => p.m.querySelector(".pp:not([hidden])"));
        const now = ms.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join() + kind;
        if (now === sig) return;
        sig = now;
        const W = canvas.clientWidth, [CW, CH] = size(W), TALL = W < 700 ? 90 : 170;
        const put: { x: number; b: number; w: number; h: number }[] = [];
        const lit = (p: { m: HTMLElement }) => p.m.querySelector(".pp")!.hasAttribute("data-on");
        for (const p of ms.sort((a, b) => Number(lit(a)) - Number(lit(b)) || b.y - a.y)) {
          const on = lit(p), z = kind === null ? 1 : on ? Math.max(1, Math.min(BIG, (p.y - 18) / CH)) : SMALL, /* the far north has less room above */ w = CW * z, h = CH * z;
          const room = Math.max(0, p.y - h - 22), least = Math.min(on ? 14 : 0, room);
          let lift = least;
          while (lift < TALL && put.some((q) => Math.abs(q.x - p.x) < (w + q.w) / 2 + 3 && p.y - lift - h < q.b + 5 && q.b - q.h < p.y - lift + 5)) lift += 7;
          if (lift > room || lift >= TALL) lift = least;
          put.push({ x: p.x, b: p.y - lift, w, h });
          p.m.querySelector<HTMLElement>(".pp")!.style.setProperty("--lift", `${lift}px`);
          // near the side of the screen the card leans in, so it is never cut
          if (on) p.m.querySelector<HTMLElement>(".pp-c")!.style.setProperty("--z", z.toFixed(2));
          const half = w / 2 + 4, dx = p.x > 0 && p.x < W ? Math.max(0, half - p.x) - Math.max(0, p.x + half - W) : 0;
          p.m.querySelector<HTMLElement>(".pp-c")!.style.setProperty("--dx", `${dx}px`);
        }
      };
      // after the map has landed: a ring on the ground, the pole shoots up, the card swings open. From the middle of the map outwards
      const rise = () => {
        up = true; box.dataset.up = ""; root.current?.setAttribute("data-up", "");
        const W = canvas.clientWidth, Y = canvas.clientHeight;
        const ms = all().map((m) => ({ pp: m.querySelector<HTMLElement>(".pp"), far: Math.hypot(parseFloat(m.style.left) - W / 2, parseFloat(m.style.top) - Y / 2) })).sort((a, b) => a.far - b.far);
        if (!calm) ms.forEach(({ pp }, i) => {
          if (!pp) return;
          const delay = 150 + i * 75;
          ring(pp, delay);
          pp.animate([{ height: "0px", opacity: 0 }, { opacity: 1, offset: 0.1 }, { height: getComputedStyle(pp).height, opacity: 1 }], { duration: 420, delay, easing: "cubic-bezier(.2,.9,.3,1)", fill: "backwards" });
          pp.querySelector(".pp-c")!.animate([{ rotate: "x 95deg", scale: 0.2 }, { rotate: "x -22deg", scale: 1.16, offset: 0.55 }, { rotate: "x 9deg", scale: 0.97, offset: 0.78 }, { rotate: "x 0deg", scale: 1 }], { duration: 720, delay: delay + 130, easing: "ease-out", fill: "backwards" });
        });
        window.setTimeout(() => { if (!dead) { since.current = Date.now(); paint.current(now.current); } }, calm ? 0 : 150 + ms.length * 75 + 1150);
      };
      const tick = () => { all().forEach((m) => { if (!m.querySelector(":scope > .pp")) dress(m); }); layout(); if (!up && loaded && canvas.dataset.landing === "settled" && all().length) rise(); };
      paint.current = (k) => {
        if (k !== null && kind !== null && kind > k) settled = true; // every kind has been shown
        if (k === 0 && k !== kind) turn++;
        kind = k; box.toggleAttribute("data-pins", settled && k !== null);
        // the change runs across the map from left to right
        const ms = all().sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left));
        ms.forEach((m, i) => m.querySelector<HTMLElement>(".pp")?.style.setProperty("--d", k === null ? "0s" : `${(i * 0.045).toFixed(3)}s`));
        turnOf++; ms.forEach(dress); turnSeen = turnOf; layout();
        clearTimeout(calmed); calmed = window.setTimeout(() => all().forEach((m) => m.querySelector<HTMLElement>(".pp")?.style.removeProperty("--d")), 1500);
      };
      file.then(() => { if (!dead) { loaded = true; PINS.forEach((p) => { new Image().src = p.pic; }); all().forEach(dress); tick(); } });
      mo = new MutationObserver(() => { all().forEach(dress); tick(); }); mo.observe(box, { childList: true });
      lay = window.setInterval(tick, 120);
      const look = () => { const open = !!doc.querySelector(".map-home, .student-preview, .province-recipients:not([hidden])"); setFocus(open); doc.documentElement.toggleAttribute("data-calm", !open); };
      look(); mo2 = new MutationObserver(look); mo2.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
      doc.addEventListener("keydown", esc);
    };
    const wait = window.setInterval(() => {
      const frame = root.current?.querySelector("iframe"), doc = frame?.contentDocument;
      if (doc?.URL.includes("map-app")) holdFrames(frame!.contentWindow as Frames);
      const box = doc?.querySelector<HTMLElement>(".map-markers"), canvas = doc?.querySelector<HTMLElement>(".map-canvas");
      if (doc && box && canvas) { clearInterval(wait); setup(doc, box, canvas); }
    }, 25);
    window.addEventListener("keydown", esc);
    return () => { dead = true; clearInterval(wait); clearInterval(lay); clearTimeout(calmed); mo?.disconnect(); mo2?.disconnect(); window.removeEventListener("keydown", esc); };
  }, []);

  return (
    <div className="h26-top" ref={root} data-focus={focus || undefined}>
      <div className="h26-say" inert={focus || undefined}>
        <h1 aria-label="เด็กไทยทำเกม เว็บ แอป IoT เองได้ น้องก็ทำได้">
          <span aria-hidden="true">เด็กไทย</span>
          <span aria-hidden="true">ทำ<span className="h26-word" ref={word} style={{ background: KINDS[at].c }}>
            {KINDS.map((k, i) => <b key={k.id} data-s={i === at ? "on" : i === (at + KINDS.length - 1) % KINDS.length ? "up" : undefined}>{k.word}</b>)}
          </span>เองได้</span>
          <i aria-hidden="true">น้องก็ทำได้</i>
        </h1>
        <p>Hamster Hub พาน้องฝึกทีละขั้น ไปกับเพื่อน จนมีผลงานไว้แข่ง ยื่นมหาลัย หรือทำขาย</p>
        <div className="h26-go"><a className="h26-btn" href={START("free")}>ลองทำชิ้นแรก ฟรี</a><button className="h26-btn h26-alt" type="button" onClick={() => goTo("h26-courses")}>ดู Path ทั้งหมด</button></div>
        <small>เรียนออนไลน์ ไม่เคยเขียนโปรแกรมก็เริ่มได้</small>
      </div>
      <div className="h26-map mp-map" id="map">
        <MapFrame photo />
        <p className="h26-maptip">ผลงานจริงของน้อง แตะดูได้</p>
      </div>
    </div>
  );
}
