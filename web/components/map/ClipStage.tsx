"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Work } from "@/lib/map";
import { useNear } from "@/components/useNear";
import { thumb } from "@/lib/site";

/*
 * Thailand Game Show = the owner's two asks of 28 พ.ย. put together ("เอามารวมกัน"):
 *  1. the big box: the playing game's clip the full width of the screen, sharp edges, its name straight on the clip;
 *     on change a band in the game's colour (lib/map.ts `tone`) sweeps across and reveals the next clip
 *  2. the Agrumea ref under it: the other games stand on a wheel that rises over the bottom of the box (next one in the
 *     middle, with a bar that fills until it plays; the one after on the right, the one just played on the left). Cards
 *     only, no band or words under them (owner 28 พ.ย.: "มีแต่คลิปและกล่องพอ"; an octagon with curved words and then a
 *     coloured band were tried and dropped). The cards have depth: the side ones turn in towards the middle.
 *     On change the wheel turns one step.
 * Play/pause: a white circle with thin words turning round it (owner: simple, grand), top right of the box.
 * On a mouse a small chip follows the pointer ("เกมถัดไป" / "ดูเกมนี้"); a click goes there. Swipe on touch.
 * Each clip plays once (between HOLD_MIN and HOLD_MAX), then the next. Reduced motion: no autoplay, no turning.
 */
const HOLD_MIN = 4500;
const HOLD_MAX = 10000;

const wrap = (d: number, n: number) => (d > n / 2 ? d - n : d < -n / 2 ? d + n : d);

export function ClipStage({ works }: { works: Work[] }) {
  const n = works.length;
  const [at, setAt] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const [turn, setTurn] = useState(0);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const [hold, setHold] = useState(7000);
  const [chipText, setChipText] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const near = useNear(root);
  const video = useRef<HTMLVideoElement>(null);
  const still = useRef<HTMLCanvasElement>(null);
  const chip = useRef<HTMLSpanElement>(null);
  const atRef = useRef(0);
  const lastSlot = useRef<Record<string, number>>({});
  const jumpTurn = useRef<Record<string, number>>({});

  const go = useCallback((i: number) => {
    const k = ((i % n) + n) % n;
    const from = atRef.current;
    if (k === from) return;
    // keep the frame that is on screen under the next clip, so the old game does not jump back to its poster
    const v = video.current, c = still.current;
    if (c) { c.hidden = !v || v.readyState < 2; if (v && !c.hidden) { c.width = v.videoWidth; c.height = v.videoHeight; c.getContext("2d")!.drawImage(v, 0, 0); } }
    const d = wrap(k - from, n);
    setPrev(from);
    setDir(d > 0 ? 1 : -1);
    atRef.current = k;
    setAt(k);
    setTurn((t) => t + d);
  }, [n]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 });
    if (root.current) io.observe(root.current);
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

  // the wheel's middle (slot 0) is the NEXT game, then the ones after it to the right; the game that just played stands
  // on the left (slot -1); the playing one has risen into the box (slot 9 = hidden over the middle)
  // (owner, 29 พ.ย.: the games run out to both edges, so the rest are split between the right and the left)
  // With few games the ring holds each one twice, so both sides stay full (owner, 29 พ.ย.: nothing on the right).
  // vat is the playing card's place on that ring; turn moves with every step, so it never jumps at the wrap.
  const copies = n > 1 && n < 8 ? 2 : 1;
  const m = n * copies;
  const vat = ((turn % m) + m) % m;
  const ring = Array.from({ length: m }, (_, v) => ({ v, i: v % n, x: works[v % n], key: `${works[v % n].id}~${Math.floor(v / n)}` }));
  const slotOf = (v: number) => {
    const r = (v - vat - 1 + 2 * m) % m;
    return r === m - 1 ? 9 : r <= Math.floor((m - 2) / 2) ? r : r - (m - 1);
  };
  useEffect(() => { ring.forEach((c) => { lastSlot.current[c.key] = slotOf(c.v); }); });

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
    setChipText(el.closest(".tgw-pp") ? null : card ? (card.dataset.slot === "0" ? "เกมถัดไป" : "ดูเกมนี้") : el.closest(".tgf") ? "เกมถัดไป" : null);
    const r = root.current!.getBoundingClientRect(), t = pt.current;
    t.x = e.clientX - r.left; t.y = e.clientY - r.top;
    if (!t.raf) t.raf = requestAnimationFrame(follow);
  };

  const w = works[at];
  const p = prev === null ? null : works[prev];
  const running = seen && !paused;
  return (
    <div
      ref={root}
      className="tgx" data-off={!seen || undefined}
      style={{ "--tone": w.tone?.card ?? "#a9361c", "--tone-bg": w.tone?.bg ?? "#fbe3d6", "--turn": turn } as React.CSSProperties}
      data-hover={chipText ? "" : undefined}
      onPointerMove={onMove}
      onPointerLeave={() => setChipText(null)}
      onPointerDown={(e) => { (e.currentTarget as HTMLElement).dataset.x = String(e.clientX); }}
      onPointerUp={(e) => {
        const x = Number((e.currentTarget as HTMLElement).dataset.x);
        if (!Number.isFinite(x) || n < 2) return;
        const dx = e.clientX - x;
        if (Math.abs(dx) > 48) { go(at + (dx < 0 ? 1 : -1)); return; }
        const el = e.target as HTMLElement;
        if (e.pointerType === "mouse" && el.closest(".tgf") && !el.closest("button")) go(at + 1);
      }}
    >
      {/* 1. the big box */}
      <div className="tgf">
        {p && <img className="tgf-under" src={p.poster} alt="" aria-hidden="true" />}
        <canvas ref={still} className="tgf-under" hidden aria-hidden="true" />
        <div key={at} className="tgf-cur" data-dir={dir} data-first={prev === null || undefined}>
          <video ref={video} src={near ? w.clip : undefined} poster={w.poster} muted playsInline preload={near ? "auto" : "none"}
            onEnded={() => { if (!paused) go(at + 1); }} aria-label={`คลิป ${w.name} โดย ${w.by}`} />
          <span className="tgf-band" style={{ background: w.tone?.card ?? "#a9361c" }} aria-hidden="true" />
        </div>
        <div key={`l-${at}`} className="tgf-label" aria-live="polite">
          {w.award && <p className="tgf-award">{w.award}</p>}
          <p className="tgf-name">{w.name}</p>
          <p className="tgf-by">{w.by}</p>
        </div>
        {n > 1 && (
          <button type="button" className="tgw-pp" onClick={() => setPaused((q) => !q)} aria-label={paused ? "เล่นต่อ" : "หยุด"}>
            <svg className="tgw-pp-ring" viewBox="0 0 120 120" aria-hidden="true">
              <defs><path id="tgw-pp-c" d="M60,60 m-48,0 a48,48 0 1,1 96,0 a48,48 0 1,1 -96,0" /></defs>
              <text><textPath href="#tgw-pp-c" textLength="298">{paused ? "PLAY  PLAY  PLAY  " : "PAUSE  PAUSE  PAUSE  "}</textPath></text>
            </svg>
            <span className="tgw-pp-dot">
              {paused
                ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.5v11l9-5.5z" fill="currentColor" /></svg>
                : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z" fill="currentColor" /></svg>}
            </span>
          </button>
        )}
      </div>

      {/* 2. the Agrumea part: the other games on a wheel over a shape in the game's colour */}
      {n > 1 && (
        <div className="tgw">
          <div className="tgw-wheel">
            {ring.map(({ v, i, x, key }) => {
              const slot = slotOf(v);
              const playing = v === vat;
              const was = lastSlot.current[key];
              // a card that wraps from the left end to the right end fades in there instead of swinging across
              if (was !== undefined && was !== 9 && slot !== 9 && Math.abs(was - slot) > 1) jumpTurn.current[key] = turn;
              const jump = jumpTurn.current[key] === turn;
              const shown = !playing && Math.abs(slot) <= 2;
              return (
                <button key={key} type="button" className="tgw-card" data-slot={slot} data-side={slot < 0 ? "l" : slot > 0 && slot !== 9 ? "r" : undefined} data-playing={playing || undefined} data-jump={jump || undefined}
                  style={{ "--k": playing ? 0 : slot } as React.CSSProperties}
                  tabIndex={shown && Math.abs(slot) <= 1 ? 0 : -1} aria-hidden={!shown || undefined}
                  aria-label={`ดูเกม ${x.name}`} onClick={() => go(i)}>
                  <span className="tgw-in">
                    <span className="tgw-pic"><img src={thumb(x.poster, "m")} alt="" loading="lazy" decoding="async" /></span>
                    <span className="tgw-lab">{slot === 0 && <small>ถัดไป</small>}<b>{x.name}</b></span>
                    {slot === 0 && <span key={`b-${at}-${running}`} className="tgw-bar" data-run={running || undefined}
                      style={{ "--hold": `${hold}ms` } as React.CSSProperties} />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {n > 1 && <span ref={chip} className="tgw-chip" aria-hidden="true"><i />{chipText ?? "เกมถัดไป"}</span>}
    </div>
  );
}
