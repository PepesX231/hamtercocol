"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Work } from "@/lib/map";

/*
 * Thailand Game Show, after the owner's Pinterest gallery GIF (28 พ.ย.): big landscape cards in a row with normal edges.
 * The row slides one card along; then the card in the middle "opens": it grows, its edges soften and a blurred glow in
 * the clip's own colours spreads into the page (owner: a plain fade to cream looked muddy), the neighbours fade away and the details (award, name, maker) come in. After a while it closes
 * back into a card and the row slides on. Clips all play while the section is on screen; the open one restarts.
 * Growth is real size (no CSS scale: a scaled video leaves a 1px line on its edge). Arrows and pause, no dots
 * (owner: don't spoil). RE//SLASH first, as พี่ฮิว asked. Reduced-motion users get the row without the movement.
 */
const SETTLE = 700;   // after the row slides, before the card opens
const HOLD_MIN = 4500; // how long a card stays open, at least
const HOLD_MAX = 9000; // ...and at most (or until its clip ends)
const CLOSE = 850;    // closing back into a card, before the row slides

export function ClipStage({ works }: { works: Work[] }) {
  const n = works.length;
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openRef = useRef(false);
  const still = useRef(false);

  const clear = () => { if (timer.current) clearTimeout(timer.current); timer.current = null; };

  // close the open card, then slide to card i
  const go = useCallback((i: number) => {
    clear();
    const k = ((i % n) + n) % n;
    if (openRef.current) { setOpen(false); timer.current = setTimeout(() => setAt(k), still.current ? 0 : CLOSE); }
    else setAt(k);
  }, [n]);

  useEffect(() => {
    still.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still.current) setPaused(true);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    if (box.current) io.observe(box.current);
    return () => { io.disconnect(); clear(); };
  }, []);

  // the row settled on a card: open it
  useEffect(() => {
    if (open || !seen) return;
    const t = setTimeout(() => setOpen(true), still.current ? 0 : SETTLE);
    return () => clearTimeout(t);
  }, [at, open, seen]);

  useEffect(() => { openRef.current = open; }, [open]);

  // open: restart its clip; move on after the clip (within HOLD_MIN..HOLD_MAX) unless paused
  useEffect(() => {
    const v = vids.current[at];
    if (open && v) { v.currentTime = 0; v.play().catch(() => {}); }
    if (!open || paused || !seen || n < 2) return;
    const d = v && v.duration ? Math.min(HOLD_MAX, Math.max(HOLD_MIN, v.duration * 1000)) : HOLD_MIN + 1500;
    const t = setTimeout(() => go(at + 1), d);
    return () => clearTimeout(t);
  }, [open, paused, seen, at, n, go]);

  // every clip plays while the section is on screen
  useEffect(() => {
    vids.current.forEach((v) => { if (!v) return; if (seen && !still.current) v.play().catch(() => {}); else v.pause(); });
  }, [seen]);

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
  return (
    <div ref={box} className="gx" data-open={open || undefined}>
      <div
        className="gx-stage"
        onPointerDown={(e) => { (e.currentTarget as HTMLElement).dataset.x = String(e.clientX); }}
        onPointerUp={(e) => {
          const x = Number((e.currentTarget as HTMLElement).dataset.x);
          if (!Number.isFinite(x) || n < 2) return;
          const dx = e.clientX - x;
          if (Math.abs(dx) > 48) go(at + (dx < 0 ? 1 : -1));
        }}
      >
        {works.map((item, k) => {
          let off = (((k - at) % n) + n) % n;
          if (off > n / 2) off -= n;
          return (
            <div
              key={item.id}
              className="gx-card"
              data-mid={off === 0 || undefined}
              data-far={Math.abs(off) > 1 || undefined}
              style={{ "--off": off } as React.CSSProperties}
              onClick={() => { if (off !== 0) go(k); }}
            >
              {/* when open, a blurred copy of the poster glows around the clip in its own colours */}
              <img className="gx-glow" src={item.poster} alt="" aria-hidden="true" loading="lazy" />
              <div className="gx-pic">
                <video
                  ref={(el) => { vids.current[k] = el; }}
                  src={item.clip}
                  poster={item.poster}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={`คลิป ${item.name} โดย ${item.by}`}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="gx-info" aria-live="polite">
        <div key={`${w.id}-${open}`} className="gx-info-in">
          {open && w.award && <p className="gx-award">{w.award}</p>}
          <p className="gx-name">{w.name}</p>
          <p className="gx-by">{w.by}</p>
        </div>
      </div>

      {n > 1 && (
        <div className="afo-ctl">
          <button type="button" className="afo-play" onClick={() => go(at - 1)} aria-label="เกมก่อนหน้า">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          </button>
          <button type="button" className="afo-play" onClick={() => setPaused((p) => !p)} aria-label={paused ? "เล่นต่อ" : "หยุด"}>
            {paused
              ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
              : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor" /></svg>}
          </button>
          <button type="button" className="afo-play" onClick={() => go(at + 1)} aria-label="เกมถัดไป">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
