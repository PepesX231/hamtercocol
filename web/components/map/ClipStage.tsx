"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Work } from "@/lib/map";

/*
 * Thailand Game Show (owner, 28 พ.ย., final ask): one box, one clip, big, the full width of the screen. The name, maker
 * and award sit on a square white label on the clip. On change a band in the game's colour (lib/map.ts `tone`) sweeps
 * across and the next clip is revealed behind it (from the owner's drinks-site ref). Each clip plays once, then the next.
 * A "next" card shows the next game with a bar that fills until it comes (owner: show there is more than one work;
 * no dots, don't spoil). Previous, pause, swipe. Reduced-motion users get a plain swap and no autoplay.
 */
const HOLD_MIN = 4500;
const HOLD_MAX = 10000;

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
      }}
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

      {n > 1 && (
        <div className="tgf-ctl">
          <button type="button" className="afo-play" onClick={() => go(at - 1, -1)} aria-label="เกมก่อนหน้า">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          </button>
          <button type="button" className="afo-play" onClick={() => setPaused((q) => !q)} aria-label={paused ? "เล่นต่อ" : "หยุด"}>
            {paused
              ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
              : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor" /></svg>}
          </button>
        </div>
      )}

      {/* the next game: shows there are more works and what comes next, without listing them all (owner, 28 พ.ย.) */}
      {n > 1 && (
        <button type="button" className="tgf-next" onClick={() => go(at + 1, 1)} aria-label={`เกมถัดไป ${nx.name}`}>
          <img src={nx.poster} alt="" />
          <span className="tgf-next-t"><small>ถัดไป</small>{nx.name}</span>
          <span key={`b-${at}-${running}`} className="tgf-next-bar" data-run={running || undefined}
            style={{ "--hold": `${hold}ms` } as React.CSSProperties} />
        </button>
      )}
    </div>
  );
}
