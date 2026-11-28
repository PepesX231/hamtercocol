"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Work } from "@/lib/map";

/*
 * Thailand Game Show, laid out like the owner's Agrumea ref (28 พ.ย.: "display layout แบบรูปสอง แปะๆ เลย"):
 *  - the games stand on a big wheel: the one playing sits in the middle, the next and previous lean out to the sides
 *    and the outer ones run off the screen; on change the whole wheel turns one step
 *  - under them, a big shape in the playing game's colour (lib/map.ts `tone`) with "THAILAND GAME SHOW 2026" curving
 *    over it; it turns with the wheel
 *  - the play/pause button (owner: simple, grand) sits on the shape: a white circle with thin text running round it
 *  - on a mouse, a small chip follows the pointer ("เกมถัดไป" / "ดูเกมนี้"); a click goes there
 * Each clip plays once (between HOLD_MIN and HOLD_MAX), then the next. Swipe works on touch.
 * Reduced-motion users get no autoplay and no turning.
 */
const HOLD_MIN = 4500;
const HOLD_MAX = 10000;
const STEP = 17; // degrees between games on the wheel
const WORDS = "THAILAND GAME SHOW 2026 • HAMSTER HUB • ";

export function ClipStage({ works }: { works: Work[] }) {
  const n = works.length;
  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState(0); // total steps turned, so the wheel always turns the short way and never jumps back
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const [hold, setHold] = useState(7000);
  const [chipText, setChipText] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const chip = useRef<HTMLSpanElement>(null);
  const atRef = useRef(0);
  const lastSlot = useRef<Record<string, number>>({});

  const go = useCallback((i: number) => {
    const k = ((i % n) + n) % n;
    const from = atRef.current;
    if (k === from) return;
    let d = k - from;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    atRef.current = k;
    setAt(k);
    setTurn((t) => t + d);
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
    const t = setTimeout(() => go(atRef.current + 1), d);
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

  // the chip eases after the pointer
  const pt = useRef({ x: 0, y: 0, cx: 0, cy: 0, raf: 0 });
  const follow = useCallback(() => {
    const t = pt.current;
    t.cx += (t.x - t.cx) * 0.22; t.cy += (t.y - t.cy) * 0.22;
    chip.current?.style.setProperty("transform", `translate3d(${t.cx}px, ${t.cy}px, 0)`);
    t.raf = Math.abs(t.x - t.cx) + Math.abs(t.y - t.cy) > 0.3 ? requestAnimationFrame(follow) : 0;
  }, []);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || n < 2) return;
    const el = e.target as HTMLElement;
    const card = el.closest<HTMLElement>(".tgw-card");
    setChipText(el.closest(".tgw-pp") ? null : card && card.dataset.slot !== "0" ? "ดูเกมนี้" : "เกมถัดไป");
    const r = box.current!.getBoundingClientRect(), t = pt.current;
    t.x = e.clientX - r.left; t.y = e.clientY - r.top;
    if (!t.raf) t.raf = requestAnimationFrame(follow);
  };

  useEffect(() => {
    works.forEach((x, i) => {
      let slot = i - at;
      if (slot > n / 2) slot -= n;
      if (slot < -n / 2) slot += n;
      lastSlot.current[x.id] = slot;
    });
  }, [at, works, n]);

  const w = works[at];
  const running = seen && !paused;
  const tone = w.tone?.card ?? "#a9361c";
  return (
    <div
      ref={box}
      className="tgw"
      style={{ "--tone": tone, "--tone-bg": w.tone?.bg ?? "#fbe3d6", "--turn": turn } as React.CSSProperties}
      data-hover={chipText ? "" : undefined}
      onPointerMove={onMove}
      onPointerLeave={() => setChipText(null)}
      onPointerDown={(e) => { (e.currentTarget as HTMLElement).dataset.x = String(e.clientX); }}
      onPointerUp={(e) => {
        const x = Number((e.currentTarget as HTMLElement).dataset.x);
        if (!Number.isFinite(x) || n < 2) return;
        const dx = e.clientX - x;
        if (Math.abs(dx) > 48) { go(at + (dx < 0 ? 1 : -1)); return; }
        if (e.pointerType !== "mouse" || (e.target as HTMLElement).closest(".tgw-pp, .tgw-card")) return;
        go(at + 1);
      }}
    >
      {/* the shape in the playing game's colour, with the show's name curving over it */}
      <div className="tgw-shape" aria-hidden="true">
        <svg className="tgw-words" viewBox="-170 -170 340 340">
          <defs><path id="tgw-arc" d="M0,0 m-132,0 a132,132 0 1,1 264,0 a132,132 0 1,1 -264,0" /></defs>
          <text><textPath href="#tgw-arc" textLength="826" lengthAdjust="spacing">{WORDS.repeat(6)}</textPath></text>
        </svg>
      </div>

      {/* the games on the wheel */}
      <div className="tgw-wheel">
        {works.map((x, i) => {
          let slot = i - at;
          if (slot > n / 2) slot -= n;
          if (slot < -n / 2) slot += n;
          const now = slot === 0;
          // a card that wraps round from one end to the other jumps there instead of swinging across the middle
          const was = lastSlot.current[x.id];
          const jump = was !== undefined && Math.abs(was - slot) > 1;
          return (
            <button
              key={x.id}
              type="button"
              className="tgw-card"
              data-slot={slot}
              data-jump={jump || undefined}
              style={{ "--rel": `${slot * STEP}deg` } as React.CSSProperties}
              tabIndex={Math.abs(slot) <= 1 ? 0 : -1}
              aria-hidden={Math.abs(slot) > 1 || undefined}
              aria-label={now ? `${x.name} โดย ${x.by}${x.award ? ` ${x.award}` : ""}` : `ดูเกม ${x.name}`}
              onClick={() => { if (!now) go(i); }}
            >
              <span className="tgw-in">
              <span className="tgw-pic">
                {now
                  ? <video key={at} ref={video} src={x.clip} poster={x.poster} muted playsInline preload="auto"
                      onEnded={() => { if (!paused) go(at + 1); }} />
                  : <img src={x.poster} alt="" />}
              </span>
              <span className="tgw-lab">
                {now && x.award && <small>{x.award}</small>}
                <b>{x.name}</b>
                {now && <em>{x.by}</em>}
              </span>
              {now && n > 1 && <span key={`b-${at}-${running}`} className="tgw-bar" data-run={running || undefined}
                style={{ "--hold": `${hold}ms` } as React.CSSProperties} />}
              </span>
            </button>
          );
        })}
      </div>

      {/* play / pause: a white circle with thin words running round it */}
      {n > 1 && (
        <button type="button" className="tgw-pp" onClick={() => setPaused((q) => !q)} aria-label={paused ? "เล่นต่อ" : "หยุด"}>
          <svg className="tgw-pp-ring" viewBox="0 0 120 120" aria-hidden="true">
            <defs><path id="tgw-pp-c" d="M60,60 m-48,0 a48,48 0 1,1 96,0 a48,48 0 1,1 -96,0" /></defs>
            <text><textPath href="#tgw-pp-c" textLength="298">{paused ? "PLAY • PLAY • PLAY • " : "PAUSE • PAUSE • PAUSE • "}</textPath></text>
          </svg>
          <span className="tgw-pp-dot">
            {paused
              ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.5v11l9-5.5z" fill="currentColor" /></svg>
              : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z" fill="currentColor" /></svg>}
          </span>
        </button>
      )}

      {n > 1 && <span ref={chip} className="tgw-chip" aria-hidden="true"><i />{chipText ?? "เกมถัดไป"}</span>}
    </div>
  );
}
