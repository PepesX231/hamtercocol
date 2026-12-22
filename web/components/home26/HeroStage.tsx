"use client";
import { useEffect, useRef, useState } from "react";
import { MapFrame } from "@/components/MapFrame";
import { KINDS, PINS, type Pin } from "@/lib/pins";
import { START } from "@/lib/pathway";
import { img } from "@/lib/site";
import { goTo } from "./goTo";

const REST = 2, at16 = (n: number) => `${((((n % 16) + 16) % 16) / 15) * 100}% 0`;

/*
 * The first screen (owner, 22 ธ.ค.): the words and the map say the same thing. The word in the headline changes
 * (เกม, เว็บ, แอป, เครื่อง) and the works of that kind light up on the map, in the same colour.
 * - The map lies under the whole first screen, moved to the right at rest. Tap a pin and the words leave, the map slides to
 *   the middle at full size; its own "ดูทั้งประเทศ" button (or Esc) brings the words back. The iframe never changes size, so nothing is cut or jumps.
 * - Pins are pictures of real works. They are added inside the map's own marker buttons (same origin), so the map's clicks,
 *   keyboard and positions stay its own. The map lands first; then the works stand up out of the ground, from the middle outwards,
 *   and only then the word starts to change: works of that kind rise and grow, the others shrink, pictures turn over like cards.
 * - All the works stand for a moment, then fold into 3D pins (colour and icon = kind). From then on the word opens the works of its kind,
 *   and they fold back into pins when the word moves on. Pointing at a pin opens its picture; so does opening the map.
 */
const STEP = 3400, BIG = 1.4, SMALL = 0.56;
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
.pp-p{position:absolute;left:-23px;bottom:-2px;width:46px;height:60px;background-size:1600% 100%;background-position:${(REST / 15) * 100}% 0;scale:0;transform-origin:50% 100%;transition:scale .45s cubic-bezier(.3,1.5,.5,1) var(--d,0s);pointer-events:auto}
.pp-s{position:absolute;left:-15px;bottom:-5px;width:30px;height:11px;border-radius:50%;background:rgba(70,35,8,.34);filter:blur(2.5px);scale:0;transition:scale .4s var(--d,0s)}
[data-pins] .pp[data-off]{height:0}
[data-pins] .pp[data-off]::before,[data-pins] .pp[data-off]::after{opacity:0}
[data-pins] .pp[data-off] .pp-c{scale:0}
[data-pins] .pp[data-off] :is(.pp-p,.pp-s){scale:1}
.map-marker:has(.pp[data-on]){z-index:20}
@media (hover:hover){.map-marker:is(:hover,:focus-visible){z-index:60!important}
.map-marker:is(:hover,:focus-visible) .pp-c{scale:1.5;transition-delay:0s}
.map-marker:is(:hover,:focus-visible) .pp-t{opacity:1}
[data-pins] .map-marker:is(:hover,:focus-visible) .pp[data-off]{height:62px;transition-delay:0s}
[data-pins] .map-marker:is(:hover,:focus-visible) .pp[data-off] .pp-c{scale:1.5}}
.map-marker:focus-visible{outline:0!important}.map-marker:focus-visible .pp-c{outline:3px solid #b8460c}
.map-markers:not([data-up]) .pp{visibility:hidden}
html[data-calm] :is(.explainer,.explainer__trigger,.explainer-roam,.explainer__caption,.guide-intro-bubble,.guide-hover-bubble,.guide-promo,.guide-launcher){visibility:hidden!important}
@media (max-width:699px){.pp-p{left:-16px;width:32px;height:41px}.pp-s{left:-10px;width:20px;height:7px}.pp-c{left:calc(-27px + var(--dx,0px));width:54px;height:38px;padding:2px}.pp-n{font-size:11px;padding:1px 5px}}
@media (prefers-reduced-motion:reduce){.pp,.pp-c,.pp-p,.pp-s{transition:none}}`;

// The pins are pictures of a real 3D pin turning half a round (img/pin3d-*.webp, 16 frames of 170x220; both faces carry the icon, so it
// can turn for ever). At rest it stands a little turned (frame 2), so its thickness shows.
const SPIN = Array.from({ length: 33 }, (_, i) => ({ backgroundPosition: at16(REST + i), easing: "steps(1)" }));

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
    let mo: MutationObserver | null = null, mo2: MutationObserver | null = null, lay = 0, dead = false, up = false, calmed = 0, kind: number | null = null, turn = 0, sig = "";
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
          pp.innerHTML = '<i class="pp-r"></i><span class="pp-c"><img alt=""><span class="pp-n"></span><span class="pp-t"></span></span><i class="pp-s"></i><i class="pp-p"></i>';
          m.append(pp);
          if (up && !calm) pp.animate([{ opacity: 0 }, { opacity: 1 }], 220);
        }
        const list = works(m), k = kind === null ? null : KINDS[kind];
        const match = k ? list.filter((p) => p.kind === k.id) : [];
        const w = match.length ? match[turn % match.length] : list[0];
        pp.hidden = !w; if (!w) return;
        const kd = KINDS.find((x) => x.id === w.kind)!, pin = pp.querySelector<HTMLElement>(".pp-p")!;
        if (pin.dataset.k !== kd.id) { pin.dataset.k = kd.id; pin.style.backgroundImage = `url(${img(`pin3d-${kd.id}.webp`)})`; }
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
        const folds = !!k && !match.length && !pp.hasAttribute("data-off");
        pp.toggleAttribute("data-on", !!k && match.length > 0); pp.toggleAttribute("data-off", !!k && !match.length);
        if (k) pp.style.setProperty("--k", k.c);
        if (folds && up && !calm) pin.animate(SPIN, { duration: 1100, delay: d, easing: "cubic-bezier(.15,.6,.3,1)" }); // a work folds back: its pin turns once
        if (k && match.length && turnOf !== turnSeen && !calm) {
          ring(pp, d);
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
        window.setTimeout(() => { if (!dead) { since.current = Date.now(); paint.current(now.current); } }, calm ? 0 : 150 + ms.length * 75 + 2300);
      };
      const tick = () => { all().forEach((m) => { if (!m.querySelector(":scope > .pp")) dress(m); }); layout(); if (!up && loaded && canvas.dataset.landing === "settled" && all().length) rise(); };
      paint.current = (k) => {
        if (k === 0 && k !== kind) turn++;
        kind = k; box.toggleAttribute("data-pins", k !== null);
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
        <h1 aria-label="เกม เว็บ แอป เครื่องพวกนี้ เด็กทำ ชิ้นต่อไปของน้อง">
          <span aria-hidden="true"><span className="h26-word" ref={word} style={{ background: KINDS[at].c }}>
            {KINDS.map((k, i) => <b key={k.id} data-s={i === at ? "on" : i === (at + KINDS.length - 1) % KINDS.length ? "up" : undefined}>{k.word}</b>)}
          </span>นี้</span>
          <span aria-hidden="true">เด็กทำ</span>
          <i aria-hidden="true">ชิ้นต่อไป ของน้อง</i>
        </h1>
        <div className="h26-go"><a className="h26-btn" href={START("free")}>ลองฟรี</a><small>เรียนออนไลน์ เริ่มจากศูนย์ได้</small></div>
      </div>
      <div className="h26-map mp-map" id="map">
        <MapFrame photo />
        <p className="h26-maptip">แตะหมุด ดูผลงานจริง</p>
      </div>
    </div>
  );
}
