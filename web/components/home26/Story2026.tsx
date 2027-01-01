"use client";
import { useEffect, useRef } from "react";

// 2026 Success Story (owner, 31 ธ.ค.: off the water, a display that is easy and still striking). The number of the year is cut through the treasure
// map, and what lies under the map is the year itself: Mo's story, one part of it in each figure: before, in the camps, the falls, where he got to. The film runs by itself (owner, 31 ธ.ค.: "ให้เล่นวิดีโอเลย อัตโนมัติ",
// "ตัดให้มันเท่ๆ"): every figure is a window of its own, and the four change one after another on the beat (dev/y26/reel.py). reel.mp4 = four in a
// row, reel-m.mp4 = two and two for a phone. It loads well before the section comes, and if a phone refuses to start it by itself the first touch does. Browsers only
// let it start silent, so pressing plays the
// whole of Mo's story with sound (NewYear.tsx listens for "hh-newyear").
// DIGITS = the middle line of each figure in a 300 x 480 box, drawn with a brush W wide. The same line cuts the pictures (css mask) and draws the rim.
const W = 126, ART = "/hamtercocol/next/home26/y26/";
const DIGITS: [string, string[]][] = [
  ["M66 158C66 104 100 66 150 66S234 102 234 152C234 236 66 296 66 414H234", ["a1", "a2"]],
  ["M150 66C100 66 66 112 66 240S100 414 150 414S234 368 234 240S200 66 150 66Z", ["b1", "b2"]],
  ["M66 158C66 104 100 66 150 66S234 102 234 152C234 236 66 296 66 414H234", ["c1", "c2"]],
  ["M214 72C116 92 66 176 66 306C66 372 102 414 150 414S234 374 234 322S200 232 150 232S66 268 66 322", ["d1", "d2"]],
];
const line = (d: string, w: number, more = "") => `<path d='${d}' fill='none' stroke='%23000' stroke-width='${w}' stroke-linecap='round' stroke-linejoin='round'${more}/>`;
const mask = (d: string) => `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 480'>${line(d, W)}</svg>")`;
export function Story2026() {
  const ref = useRef<HTMLElement>(null), reel = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, on = false; const small = matchMedia("(max-width:760px)"), v = reel.current!;
    const load = () => { const src = ART + (small.matches ? "reel-m.mp4" : "reel.mp4"); if (calm || v.getAttribute("src") === src) return; delete v.dataset.live; v.preload = "auto"; v.src = src; };
    const play = () => { if (!on || calm || document.hidden || document.querySelector("dialog[open]")) { v.pause(); return; } load(); v.play().catch(() => {}); }; // without it the still faces stay
    const live = () => { v.dataset.live = ""; }, touch = () => { if (on && v.paused) play(); };
    const early = new IntersectionObserver(([e]) => { if (e.isIntersecting) { early.disconnect(); load(); } }, { rootMargin: small.matches ? "700px 0px" : "1600px 0px" });
    early.observe(el); v.addEventListener("playing", live); small.addEventListener("change", play);
    addEventListener("touchend", touch, { passive: true }); addEventListener("click", touch);
    // the pictures lie deeper than the paper: they slide a little against it as the page moves
    const move = () => { raf = 0; const r = el.getBoundingClientRect(); el.style.setProperty("--deep", String(Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight)).toFixed(3))); };
    const ask = () => { if (on && !raf && !calm && !small.matches) raf = requestAnimationFrame(move); };
    const later = () => setTimeout(play, 60); // the big window is open: this one waits
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; el.toggleAttribute("data-on", on); play(); if (on) { el.dataset.seen = ""; ask(); } }, { rootMargin: "0px 0px -18% 0px" });
    io.observe(el); addEventListener("scroll", ask, { passive: true }); document.addEventListener("visibilitychange", play); document.addEventListener("close", play, true); addEventListener("hh-newyear", later);
    return () => { io.disconnect(); removeEventListener("scroll", ask); document.removeEventListener("visibilitychange", play); early.disconnect(); v.removeEventListener("playing", live); small.removeEventListener("change", play); removeEventListener("touchend", touch); removeEventListener("click", touch); document.removeEventListener("close", play, true); removeEventListener("hh-newyear", later); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section ref={ref} className="hh-year" aria-labelledby="hh-success-title">
      <button type="button" aria-label="เล่น 2026 Success Story เรื่องของโม" style={Object.fromEntries(DIGITS.map(([d], i) => [`--m${i}`, mask(d)])) as React.CSSProperties} onClick={() => dispatchEvent(new Event("hh-newyear"))}>
        {DIGITS.map(([d, pics], i) => (
          <span key={i} className="hh-fig" style={{ "--i": i } as React.CSSProperties}>
            <span className="hh-hole" style={{ maskImage: mask(d), WebkitMaskImage: mask(d) }}>{pics.map((p) => <img key={p} src={`${ART}${p}.webp`} alt="" loading="lazy" decoding="async" width={480} height={768} />)}</span>
            <svg viewBox="0 0 300 480" aria-hidden="true">
              <defs>
                <mask id={`hh-rim${i}`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="320" height="500"><rect x="-10" y="-10" width="320" height="500" fill="#fff" /><path d={d} fill="none" stroke="#000" strokeWidth={W - 1} strokeLinecap="round" strokeLinejoin="round" /></mask>
                <filter id={`hh-in${i}`} filterUnits="userSpaceOnUse" x="-40" y="-40" width="380" height="560" colorInterpolationFilters="sRGB">
                  <feComponentTransfer in="SourceAlpha" result="out"><feFuncA type="table" tableValues="1 0" /></feComponentTransfer>
                  <feGaussianBlur in="out" stdDeviation="8" result="soft" /><feOffset in="soft" dx="7" dy="17" result="cast" />
                  <feFlood floodColor="#2a1204" floodOpacity="1" /><feComposite in2="cast" operator="in" /><feComposite in2="SourceAlpha" operator="in" />
                </filter>
              </defs>
              <g fill="none" strokeLinecap="round" strokeLinejoin="round"><g mask={`url(#hh-rim${i})`}><path d={d} stroke="#fffaf0" strokeWidth={W + 5} transform="translate(1.5 3)" /><path d={d} stroke="#7a4a20" strokeWidth={W + 3} transform="translate(-.5 -1)" /></g><path d={d} stroke="#000" strokeWidth={W} filter={`url(#hh-in${i})`} /></g>
            </svg>
          </span>
        ))}
        <video ref={reel} className="hh-reel" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      </button>
      <h2 id="hh-success-title" onClick={() => dispatchEvent(new Event("hh-newyear"))}><svg className="hh-year-play" viewBox="0 0 100 100" aria-hidden="true"><path d="M32 22 78 50 32 78Z" fill="#fff" stroke="#332b63" strokeWidth="22" strokeLinejoin="round" /><path d="M32 22 78 50 32 78Z" fill="#fff" stroke="#fff" strokeWidth="10" strokeLinejoin="round" /></svg><span className="hh-sr">2026 </span>Success Story</h2>
    </section>
  );
}
