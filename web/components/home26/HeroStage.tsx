"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MapFrame } from "@/components/MapFrame";
import { KINDS, PINS, type Pin } from "@/lib/pins";
import { START } from "@/lib/pathway";
import { goTo } from "./Cuts";

/*
 * The first screen (owner, 22 ธ.ค.): the words and the map say the same thing. The word in the headline changes
 * (เกม, เว็บ, แอป, IoT) and the works of that kind light up on the map, in the same colour.
 * - The map lies under the whole first screen, moved to the right at rest. Tap a pin and the words leave, the map slides to
 *   the middle at full size; its own "ดูทั้งประเทศ" button (or Esc) brings the words back. The iframe never changes size, so nothing is cut or jumps.
 * - Pins are pictures of real works. They are added inside the map's own marker buttons (same origin), so the map's clicks,
 *   keyboard and positions stay its own. They drop in once the map has landed.
 */
const STEP = 2800;
const size = (w: number) => (w < 700 ? [54, 38] : [74, 50]); // card size on phones and on wider screens
const PIN_CSS = `
.map-marker :is(.award-decoration,.marker-core,.marker-ribbon,.building-label){opacity:0!important;visibility:hidden!important}
.map-marker{overflow:visible!important;-webkit-tap-highlight-color:transparent}
.pp{position:absolute;left:50%;bottom:50%;width:0;height:calc(12px + var(--lift,0px));background:none;transition:height .3s cubic-bezier(.2,.8,.2,1);pointer-events:none}
.pp::before{content:"";position:absolute;left:-1px;bottom:0;width:2px;height:100%;background:#1d1712}
.pp::after{content:"";position:absolute;left:-4px;bottom:-4px;width:8px;height:8px;border-radius:50%;background:#1d1712}
.pp-c{position:absolute;left:calc(-37px + var(--dx,0px));bottom:100%;width:74px;height:50px;padding:3px;box-sizing:border-box;background:#fff;box-shadow:0 8px 16px -8px rgba(60,35,10,.7);pointer-events:auto;transform-origin:50% 100%;transition:transform .35s cubic-bezier(.3,1.5,.5,1),background .3s}
.pp-c img{display:block;width:100%;height:100%;object-fit:cover}
.pp-n{position:absolute;right:-7px;top:-9px;padding:2px 6px;background:#1d1712;color:#fff;font:700 12px/1.35 "IBM Plex Sans Thai",sans-serif;white-space:nowrap}
.pp-t{position:absolute;left:50%;bottom:calc(100% + 6px);translate:-50% 0;padding:5px 10px;background:#1d1712;color:#fff;font:600 14px/1.35 "IBM Plex Sans Thai",sans-serif;white-space:nowrap;opacity:0;transition:opacity .15s}
.pp[data-on] .pp-c{background:var(--k);transform:scale(1.2)}
.pp[data-off] .pp-c{transform:scale(.8)}
.map-marker:has(.pp[data-on]){z-index:20}
@media (hover:hover){.map-marker:is(:hover,:focus-visible){z-index:60!important}
.map-marker:is(:hover,:focus-visible) .pp-c{transform:scale(1.35)}
.map-marker:is(:hover,:focus-visible) .pp-t{opacity:1}}
.map-marker:focus-visible{outline:0!important}.map-marker:focus-visible .pp-c{outline:3px solid #b8460c}
.map-canvas:not([data-landing=settled]) .pp{visibility:hidden}
html[data-calm] :is(.explainer,.explainer__trigger,.explainer-roam,.explainer__caption,.guide-intro-bubble,.guide-hover-bubble,.guide-promo,.guide-launcher){visibility:hidden!important}
@media (max-width:699px){.pp-c{left:calc(-27px + var(--dx,0px));width:54px;height:38px;padding:2px}.pp-n{font-size:11px;padding:1px 5px}}
@media (prefers-reduced-motion:reduce){.pp,.pp-c{transition:none}}`;

export function HeroStage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState(0);
  const [still, setStill] = useState(false);
  const [focus, setFocus] = useState(false);
  const paint = useRef<(k: number | null) => void>(() => {});
  const live = useRef(true);

  // the changing word; waits while the first screen is out of view, the map is open or a pin is being looked at
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setStill(true); return; }
    const io = new IntersectionObserver(([e]) => { live.current = e.isIntersecting; }, { threshold: 0.3 });
    if (root.current) io.observe(root.current);
    const t = setInterval(() => {
      const over = root.current?.querySelector("iframe")?.contentDocument?.querySelector(".map-marker:hover");
      if (live.current && !document.hidden && !over && !root.current?.hasAttribute("data-focus")) setAt((n) => (n + 1) % KINDS.length);
    }, STEP);
    return () => { clearInterval(t); io.disconnect(); };
  }, []);
  useEffect(() => { paint.current(focus || still ? null : at); }, [at, focus, still]);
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
    let mo: MutationObserver | null = null, mo2: MutationObserver | null = null, lay = 0, dead = false, dropped = false, kind: number | null = 0, turn = 0, sig = "";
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
      const dress = (m: HTMLElement) => {
        let pp = m.querySelector<HTMLElement>(":scope > .pp");
        if (!pp) {
          pp = doc.createElement("span"); pp.className = "pp"; pp.setAttribute("aria-hidden", "true");
          pp.innerHTML = '<span class="pp-c"><img alt=""><span class="pp-n"></span><span class="pp-t"></span></span>';
          m.append(pp);
          if (dropped && !calm) pp.animate([{ opacity: 0 }, { opacity: 1 }], 220);
        }
        const list = works(m), k = kind === null ? null : KINDS[kind];
        const match = k ? list.filter((p) => p.kind === k.id) : [];
        const w = match.length ? match[turn % match.length] : list[0];
        pp.hidden = !w; if (!w) return;
        const im = pp.querySelector("img")!; if (im.getAttribute("src") !== w.pic) im.src = w.pic;
        const label = m.getAttribute("aria-label") ?? "", n = Number(label.match(/\((\d+)/)?.[1] ?? 1), group = m.classList.contains("cluster-marker");
        const chip = pp.querySelector<HTMLElement>(".pp-n")!; chip.hidden = n < 2; chip.style.display = n < 2 ? "none" : ""; chip.textContent = `${n} คน`;
        pp.querySelector(".pp-t")!.textContent = group ? `แตะดูน้อง ${n} คน` : `${w.name} ของ${/^[A-Za-z]/.test(w.by) ? " " : "น้อง"}${w.by}`;
        pp.toggleAttribute("data-on", !!k && match.length > 0); pp.toggleAttribute("data-off", !!k && !match.length);
        if (k) pp.style.setProperty("--k", k.c);
      };
      // cards that would cover each other stand on a longer pole; the ones in front stay low
      const layout = () => {
        if (dead) return;
        const ms = all().map((m) => ({ m, x: parseFloat(m.style.left), y: parseFloat(m.style.top) })).filter((p) => p.m.querySelector(".pp:not([hidden])"));
        const now = ms.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join() + kind;
        if (now === sig) return;
        sig = now;
        const W = canvas.clientWidth, [CW, CH] = size(W);
        const put: { x: number; b: number }[] = [];
        for (const p of ms.sort((a, b) => b.y - a.y)) {
          let lift = 0;
          while (lift < 210 && put.some((q) => Math.abs(q.x - p.x) < CW + 4 && Math.abs(q.b - (p.y - lift)) < CH + 8)) lift += 9;
          if (p.y - lift - CH - 26 < 0) lift = 0;
          put.push({ x: p.x, b: p.y - lift });
          p.m.querySelector<HTMLElement>(".pp")!.style.setProperty("--lift", `${lift}px`);
          // near the side of the screen the card leans in, so it is never cut
          const half = CW * 0.62, dx = p.x > 0 && p.x < W ? Math.max(0, half - p.x) - Math.max(0, p.x + half - W) : 0;
          p.m.querySelector<HTMLElement>(".pp-c")!.style.setProperty("--dx", `${dx}px`);
        }
      };
      const drop = () => {
        dropped = true;
        if (calm) return;
        all().sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top)).forEach((m, i) => m.querySelector(".pp")?.animate(
          [{ transform: "translateY(-260px)", opacity: 0 }, { transform: "translateY(0)", opacity: 1, offset: 0.62, easing: "ease-out" }, { transform: "translateY(-14px)", offset: 0.8, easing: "ease-in" }, { transform: "none" }],
          { duration: 720, delay: i * 95, easing: "cubic-bezier(.5,0,.9,.6)", fill: "backwards" }));
      };
      const tick = () => { all().forEach((m) => { if (!m.querySelector(":scope > .pp")) dress(m); }); layout(); if (!dropped && canvas.dataset.landing === "settled" && all().length) drop(); };
      paint.current = (k) => { kind = k; if (k === 0) turn++; all().forEach(dress); layout(); };
      file.then(() => { if (!dead) { all().forEach(dress); tick(); } });
      mo = new MutationObserver(() => { all().forEach(dress); tick(); }); mo.observe(box, { childList: true });
      lay = window.setInterval(tick, 120);
      const look = () => { const open = !!doc.querySelector(".map-home, .student-preview, .province-recipients:not([hidden])"); setFocus(open); doc.documentElement.toggleAttribute("data-calm", !open); };
      look(); mo2 = new MutationObserver(look); mo2.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
      doc.addEventListener("keydown", esc);
    };
    const wait = window.setInterval(() => {
      const doc = root.current?.querySelector("iframe")?.contentDocument, box = doc?.querySelector<HTMLElement>(".map-markers"), canvas = doc?.querySelector<HTMLElement>(".map-canvas");
      if (doc && box && canvas) { clearInterval(wait); setup(doc, box, canvas); }
    }, 60);
    window.addEventListener("keydown", esc);
    return () => { dead = true; clearInterval(wait); clearInterval(lay); mo?.disconnect(); mo2?.disconnect(); window.removeEventListener("keydown", esc); };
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
        <div className="h26-go"><a className="h26-btn" href={START("free")}>ลองทำชิ้นแรก ฟรี</a><button className="h26-btn h26-alt" type="button" onClick={() => goTo("h26-courses")}>ดูคอร์สทั้งหมด</button></div>
        <small>เรียนออนไลน์ ไม่เคยเขียนโปรแกรมก็เริ่มได้</small>
      </div>
      <div className="h26-map mp-map" id="map">
        <MapFrame photo />
        <p className="h26-maptip">ผลงานจริงของน้อง แตะรูปดูได้</p>
      </div>
      <div className="h26-topcuts" inert={focus || undefined}>{children}</div>
    </div>
  );
}
