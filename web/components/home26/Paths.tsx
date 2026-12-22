"use client";

import { useEffect, useRef, useState } from "react";
import { AutoVideo } from "@/components/AutoVideo";
import { PATHS, START } from "@/lib/pathway";
import { Arrow, calm } from "./Slides";

// The Paths as a carousel in the way of Apple's highlights: big card, next one peeking in, a bar that fills and then moves on, a pause button.
// The bar's CSS animation is the clock (animationend = next card); it waits while the section is off screen. With reduced motion there is no
// animation, so nothing moves by itself. The kinds stand in the bar, so all four Paths can be seen at once.
export function Paths() {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [stop, setStop] = useState(false);
  const [away, setAway] = useState(true);
  const settle = useRef(0);
  const aim = useRef<number | null>(null); // the card a button or the clock is heading for
  const cards = () => [...track.current!.children] as HTMLElement[];
  const go = (i: number) => {
    const c = cards();
    aim.current = i; setAt(i);
    track.current!.scrollTo({ left: c[i].offsetLeft - c[0].offsetLeft, behavior: calm() });
  };
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { threshold: 0.5 });
    io.observe(track.current!);
    return () => { io.disconnect(); clearTimeout(settle.current); };
  }, []);
  const moved = () => {
    clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      if (aim.current !== null) { aim.current = null; return; }
      const c = cards(), x = track.current!.scrollLeft + c[0].offsetLeft;
      setAt(c.reduce((best, el, i) => (Math.abs(el.offsetLeft - x) < Math.abs(c[best].offsetLeft - x) ? i : best), 0));
    }, 120);
  };
  return (
    <>
      <ul className="h26-track" ref={track} onScroll={moved} onPointerDown={() => { aim.current = null; }} onWheel={() => { aim.current = null; }}>
        {PATHS.map((p) => (
          <li key={p.id}>
            <a className="h26-path" href={START(p.id)} data-light={p.light || undefined} style={{ background: p.card, "--c": p.card, "--k": p.bg } as React.CSSProperties} onFocus={() => setStop(true)}>
              <div><em>{p.kind}</em><strong>{p.name}</strong><span>{p.hook}</span><span>{p.price.v}</span><b>ดู Path นี้</b></div>
              <figure data-contain={p.contain || undefined}>
                {p.clip ? <AutoVideo src={p.clip} poster={p.pic} aria-hidden="true" /> : <img src={p.pic} alt="" loading="lazy" />}
                <figcaption>{p.picNote}</figcaption>
              </figure>
            </a>
          </li>
        ))}
      </ul>
      <div className="h26-dots" data-stop={stop || undefined} data-wait={away || undefined}>
        <button type="button" aria-label="ก่อนหน้า" onClick={() => go((at + PATHS.length - 1) % PATHS.length)}><Arrow back /></button>
        <div role="group" aria-label="เลือกดู Path">
          {PATHS.map((p, i) => <button key={p.id} type="button" aria-current={i === at || undefined} onClick={() => go(i)}>{p.kind}<i onAnimationEnd={() => go((i + 1) % PATHS.length)} /></button>)}
        </div>
        <button type="button" aria-label="ถัดไป" onClick={() => go((at + 1) % PATHS.length)}><Arrow /></button>
        <button type="button" aria-label={stop ? "เล่นต่อ" : "หยุดเลื่อน"} onClick={() => setStop(!stop)}>
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">{stop ? <path d="M5 3l12 7-12 7z" /> : <path d="M4 3h4v14H4zM12 3h4v14h-4z" />}</svg>
        </button>
      </div>
    </>
  );
}
