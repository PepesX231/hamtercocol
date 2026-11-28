"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Work } from "@/lib/map";

/*
 * Thailand Game Show stage (owner, 28 พ.ย., from two Pinterest refs: a drinks site whose page colour sweeps across to the
 * next flavour, and a smoothie carousel whose glass and fruit pop out over the card). Each game has its own colours
 * (lib/map.ts `tone`). The card in the middle is the game's colour, its clip pops out over the card's top edge, and the
 * cards before and after stay in view at the sides (owner: the others must not disappear). On change the section's pale
 * wash sweeps in from the side in the new game's colour and the new clip turns in. Clips play once and the next comes;
 * arrows, pause and swipe; no dots (owner: don't spoil). Only the middle card plays video, the sides show posters.
 * The middle clip is never left under a CSS scale (a scaled video leaves a 1px line on its edge).
 */
const HOLD_MIN = 4500;
const HOLD_MAX = 10000;

export function ClipStage({ works }: { works: Work[] }) {
  const n = works.length;
  const [at, setAt] = useState(0);
  const [from, setFrom] = useState(0); // the game whose colour the sweep starts from
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const atRef = useRef(0);
  const still = useRef(false);

  const go = useCallback((i: number, d?: number) => {
    const k = ((i % n) + n) % n;
    if (k === atRef.current) return;
    setFrom(atRef.current);
    setDir(d ?? (k > atRef.current ? 1 : -1));
    atRef.current = k;
    setAt(k);
  }, [n]);

  useEffect(() => {
    still.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still.current) setPaused(true);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);

  // the middle clip plays from the start; the next game comes after it (between HOLD_MIN and HOLD_MAX)
  useEffect(() => {
    const v = video.current;
    if (v) { if (seen && !paused) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause(); }
    if (!seen || paused || n < 2) return;
    const d = v && v.duration ? Math.min(HOLD_MAX, Math.max(HOLD_MIN, v.duration * 1000)) : 7000;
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
  const tone = (x: Work) => x.tone ?? { bg: "#f4ebdf", card: "#1d1712" };
  return (
    <div ref={box} className="tgx" style={{ "--card": tone(w).card } as React.CSSProperties}>
      {/* the page wash: the last game's colour underneath, the new one sweeping in over it */}
      <div className="tgx-wash" aria-hidden="true" style={{ background: tone(works[from]).bg }}>
        <span key={at} data-dir={dir} style={{ background: tone(w).bg }} />
      </div>

      <div
        className="tgx-stage"
        onPointerDown={(e) => { (e.currentTarget as HTMLElement).dataset.x = String(e.clientX); }}
        onPointerUp={(e) => {
          const x = Number((e.currentTarget as HTMLElement).dataset.x);
          if (!Number.isFinite(x) || n < 2) return;
          const dx = e.clientX - x;
          if (Math.abs(dx) > 48) go(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        }}
      >
        {works.map((item, k) => {
          let off = (((k - at) % n) + n) % n;
          if (off > n / 2) off -= n;
          const mid = off === 0;
          return (
            <div
              key={item.id}
              className="tgx-card"
              data-mid={mid || undefined}
              data-far={Math.abs(off) > 1 || undefined}
              style={{ "--off": off, "--c": tone(item).card } as React.CSSProperties}
              onClick={() => { if (!mid) go(k, off > 0 ? 1 : -1); }}
            >
              <div className="tgx-face" />
              <div className="tgx-shot" key={mid ? `${item.id}-${at}` : item.id} data-dir={dir}>
                {mid ? (
                  <video
                    ref={video}
                    src={item.clip}
                    poster={item.poster}
                    muted
                    playsInline
                    preload="metadata"
                    onEnded={() => { if (!paused) go(at + 1, 1); }}
                    aria-label={`คลิป ${item.name} โดย ${item.by}`}
                  />
                ) : (
                  <img src={item.poster} alt="" loading="lazy" />
                )}
              </div>
              <div className="tgx-text" key={`t-${item.id}-${mid ? at : "side"}`}>
                <p className="tgx-name">{item.name}</p>
                <p className="tgx-by">{item.by}</p>
                {item.award && <p className="tgx-award">{item.award}</p>}
              </div>
            </div>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">{w.name} โดย {w.by}{w.award ? ` ${w.award}` : ""}</p>

      {n > 1 && (
        <div className="afo-ctl tgx-ctl">
          <button type="button" className="afo-play" onClick={() => go(at - 1, -1)} aria-label="เกมก่อนหน้า">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          </button>
          <button type="button" className="afo-play" onClick={() => setPaused((p) => !p)} aria-label={paused ? "เล่นต่อ" : "หยุด"}>
            {paused
              ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
              : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor" /></svg>}
          </button>
          <button type="button" className="afo-play" onClick={() => go(at + 1, 1)} aria-label="เกมถัดไป">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
