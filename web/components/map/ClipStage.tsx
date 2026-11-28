"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Work } from "@/lib/map";

/*
 * Thailand Game Show (owner, 28 พ.ย., final ask): one box, one clip, big, the full width of the screen. The name, maker
 * and award sit on a square white label on the clip. On change a band in the game's colour (lib/map.ts `tone`) sweeps
 * across and the next clip is revealed behind it (from the owner's drinks-site ref). Each clip plays once, then the next.
 * A "next" card shows the next game with a bar that fills until it comes (owner: show there is more than one work;
 * no dots, don't spoil). Previous, pause, swipe. Reduced-motion users get a plain swap and no autoplay.
 *
 * 28 พ.ย. (owner's Agrumea ref: jars floating on an arc, text running round a big shape, a "discover" chip at the
 * cursor), kept inside the one square box:
 *  - the next games float as tilted cards on an arc at the bottom right; on change they move one place along it
 *  - a disc in the game's colour carries "THAILAND GAME SHOW 2026" round its edge; it turns as the page scrolls and one
 *    step per game; the play/pause button sits in its middle
 *  - on a mouse, a small chip follows the pointer over the clip: "เกมถัดไป ›"; a click goes there
 */
const HOLD_MIN = 4500;
const HOLD_MAX = 10000;
const RING = "THAILAND GAME SHOW 2026 • HAMSTER HUB • ";

export function ClipStage({ works }: { works: Work[] }) {
  const n = works.length;
  const [at, setAt] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const [hold, setHold] = useState(7000); // how long this clip stays, for the "next" card's bar
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const atRef = useRef(0);
  const ring = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState(false);

  const go = useCallback((i: number, d?: number) => {
    const k = ((i % n) + n) % n;
    if (k === atRef.current) return;
    setPrev(atRef.current);
    setDir(d ?? (k > atRef.current ? 1 : -1));
    atRef.current = k;
    setAt(k);
  }, [n]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = video.current;
    if (v) { if (seen && !paused) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause(); }
    if (!seen || paused || n < 2) return;
    const d = v && v.duration ? Math.min(HOLD_MAX, Math.max(HOLD_MIN, v.duration * 1000)) : 7000;
    setHold(d);
    const t = setTimeout(() => go(atRef.current + 1, 1), d);
    return () => clearTimeout(t);
  }, [at, seen, paused, n, go]);

  // the ring turns with the page while the stage is on screen (no motion when nobody scrolls)
  useEffect(() => {
    if (!seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => ring.current?.style.setProperty("--scroll", `${scrollY * 0.12}deg`)); };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [seen]);

  // the chip eases after the pointer (only while it is over the clip)
  const target = useRef({ x: 0, y: 0, cx: 0, cy: 0, raf: 0 });
  const follow = useCallback(() => {
    const t = target.current;
    t.cx += (t.x - t.cx) * 0.22; t.cy += (t.y - t.cy) * 0.22;
    chip.current?.style.setProperty("transform", `translate3d(${t.cx}px, ${t.cy}px, 0)`);
    t.raf = Math.abs(t.x - t.cx) + Math.abs(t.y - t.cy) > 0.3 ? requestAnimationFrame(follow) : 0;
  }, []);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = box.current!.getBoundingClientRect(), t = target.current;
    const over = !(e.target as HTMLElement).closest("button, .tgf-ring, .tgf-arc");
    setHover(over);
    t.x = e.clientX - r.left; t.y = e.clientY - r.top;
    if (!t.raf) t.raf = requestAnimationFrame(follow);
  };

  // the map's student cards can ask to show one work here (components/MapFrame.tsx)
  useEffect(() => {
    const show = (e: Event) => {
      const k = works.findIndex((w) => w.mapProject && w.mapProject === (e as CustomEvent<{ project?: string }>).detail?.project);
      if (k >= 0) { go(k); setPaused(false); }
    };
    window.addEventListener("hh-show", show);
    return () => window.removeEventListener("hh-show", show);
  }, [works, go]);

  const w = works[at];
  const p = prev === null ? null : works[prev];
  const nx = works[(at + 1) % n];
  const running = seen && !paused;
  return (
    <div
      ref={box}
      className="tgf"
      onPointerDown={(e) => { (e.currentTarget as HTMLElement).dataset.x = String(e.clientX); }}
      onPointerUp={(e) => {
        const x = Number((e.currentTarget as HTMLElement).dataset.x);
        if (!Number.isFinite(x) || n < 2) return;
        const dx = e.clientX - x;
        if (Math.abs(dx) > 48) go(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        else if (e.pointerType === "mouse" && hover) go(at + 1, 1);
      }}
      onPointerMove={onMove}
      onPointerLeave={() => setHover(false)}
      data-hover={hover || undefined}
    >
      {p && <img className="tgf-under" src={p.poster} alt="" aria-hidden="true" />}
      <div key={at} className="tgf-cur" data-dir={dir} data-first={prev === null || undefined}>
        <video
          ref={video}
          src={w.clip}
          poster={w.poster}
          muted
          playsInline
          preload="auto"
          onEnded={() => { if (!paused) go(at + 1, 1); }}
          aria-label={`คลิป ${w.name} โดย ${w.by}`}
        />
        <span className="tgf-band" style={{ background: w.tone?.card ?? "#c8561b" }} aria-hidden="true" />
      </div>

      <div key={`l-${at}`} className="tgf-label" aria-live="polite">
        {w.award && <p className="tgf-award">{w.award}</p>}
        <p className="tgf-name">{w.name}</p>
        <p className="tgf-by">{w.by}</p>
      </div>

      {/* a disc in the game's colour with the show's name running round it; play/pause in the middle */}
      <div ref={ring} className="tgf-ring" style={{ "--tone": w.tone?.card ?? "#c8561b", "--step": `${at * -72}deg` } as React.CSSProperties}>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <defs><path id="tgf-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
          <text><textPath href="#tgf-circle" textLength="488">{RING}</textPath></text>
        </svg>
        {n > 1 && (
          <button type="button" className="tgf-pp" onClick={() => setPaused((q) => !q)} aria-label={paused ? "เล่นต่อ" : "หยุด"}>
            {paused
              ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
              : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor" /></svg>}
          </button>
        )}
      </div>

      {n > 1 && (
        <button type="button" className="tgf-back" onClick={() => go(at - 1, -1)} aria-label="เกมก่อนหน้า">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
      )}

      {/* the next games float on an arc; each moves one place along it when the game changes (owner: show there is
          more than one work, no dots). The first one fills a bar until it comes. */}
      {n > 1 && (
        <div className="tgf-arc">
          {works.map((x, i) => {
            const slot = ((i - at + n) % n) - 1; // -1 = playing now, 0 = next
            return (
              <button key={x.id} type="button" className="tgf-jar" data-slot={Math.min(slot, 3)} tabIndex={slot >= 0 && slot < 3 ? 0 : -1}
                aria-hidden={slot < 0 || slot > 2 || undefined} onClick={() => go(i, 1)} aria-label={`ดูเกม ${x.name}`}>
                <img src={x.poster} alt="" />
                <span className="tgf-jar-t">{slot === 0 && <small>ถัดไป</small>}{x.name}</span>
                {slot === 0 && <span key={`b-${at}-${running}`} className="tgf-next-bar" data-run={running || undefined}
                  style={{ "--hold": `${hold}ms` } as React.CSSProperties} />}
              </button>
            );
          })}
        </div>
      )}

      {n > 1 && <span ref={chip} className="tgf-chip" aria-hidden="true"><i />เกมถัดไป ›</span>}
    </div>
  );
}
