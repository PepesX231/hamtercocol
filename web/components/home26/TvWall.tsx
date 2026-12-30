"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Work } from "@/lib/map";

/*
 * Thailand Game Show as a wall of old televisions (owner, 30 ธ.ค.: "ค นะเวที", his pick of three directions).
 * The room is a picture with five holes in it (dev/tvwall/wall.py); the games play behind the holes. The big orange set plays one game,
 * four small sets show the others. Pressing a small one swaps the two, with a burst of snow like changing the channel.
 * The big screen also lights the room: its colour is read from the clip and laid on the room (picture `spill`).
 * Pressing the big set walks up to it until the clip fills the frame; pressing again, Escape or scrolling away walks back.
 * On a phone the big set already fills the width, so pressing it goes to the next game.
 */
const T = "/hamtercocol/next/home26/tv/", SLOTS = ["main", "a", "b", "c", "d"];
const HOLD = 10000, SNOW = 420;

export function TvWall({ works }: { works: Work[] }) {
  const [order, setOrder] = useState(() => works.map((_, i) => i)); // order[0] is on the big set
  const [paused, setPaused] = useState(false), [seen, setSeen] = useState(false), [near, setNear] = useState(false), [close, setClose] = useState(false), [phone, setPhone] = useState(false);
  const [snow, setSnow] = useState<number[]>([]);
  const root = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null), spill = useRef<HTMLDivElement>(null), next = useRef(1), wait = useRef(0), byHand = useRef(false);
  const at = order[0], w = works[at], run = seen && !paused;

  const swap = useCallback((k: number) => {
    setOrder((o) => { const n = [...o]; [n[0], n[k]] = [n[k], n[0]]; return n; });
    next.current = (k % (works.length - 1)) + 1; setSnow([0, k]); clearTimeout(wait.current); wait.current = window.setTimeout(() => setSnow([]), SNOW);
  }, [works.length]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const q = window.matchMedia("(max-width: 760px)"), fit = () => { setPhone(q.matches); setClose(false); }; fit(); q.addEventListener("change", fit);
    // the snow of an empty channel, drawn once
    const c = document.createElement("canvas"); c.width = 160; c.height = 120; const g = c.getContext("2d")!, d = g.createImageData(160, 120);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() ** 1.6 * 235; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = Math.min(255, v + 14); d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); root.current!.style.setProperty("--snow", `url(${c.toDataURL()})`);
    const a = new IntersectionObserver(([e]) => { setSeen(e.isIntersecting); if (!e.isIntersecting) setClose(false); }, { threshold: 0.2 });
    const b = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); b.disconnect(); } }, { rootMargin: "70% 0px" });
    a.observe(root.current!); b.observe(root.current!);
    return () => { q.removeEventListener("change", fit); a.disconnect(); b.disconnect(); clearTimeout(wait.current); };
  }, []);

  useEffect(() => { // the small sets
    root.current!.querySelectorAll<HTMLVideoElement>(".tvw-s video").forEach((v) => { if (run && !close) v.play().catch(() => {}); else v.pause(); });
  }, [run, close, order, near]);
  useEffect(() => { // the big one: plays its clip, then the next game. While somebody stands close, the same clip goes round
    const v = video.current; if (!v) return;
    if (!run) { v.pause(); return; }
    v.play().catch(() => {});
    if (close) return;
    const t = window.setTimeout(() => swap(next.current), HOLD); return () => clearTimeout(t);
  }, [at, run, near, close, swap]);

  useEffect(() => { // the light of the big screen on the room
    if (!run) return;
    const c = document.createElement("canvas"); c.width = 8; c.height = 5; const g = c.getContext("2d", { willReadFrequently: true })!, now = [70, 60, 110];
    const id = window.setInterval(() => {
      const v = video.current, s = spill.current; if (!v || !s || v.readyState < 2) return;
      g.drawImage(v, 0, 0, 8, 5); const d = g.getImageData(0, 0, 8, 5).data, m = [0, 0, 0]; let sum = 0;
      for (let i = 0; i < d.length; i += 4) { const k = 1 + Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); sum += k; for (let j = 0; j < 3; j++) m[j] += d[i + j] * k; } // strong colours count more
      const lo = Math.min(...m) / sum; m.forEach((x, j) => { const goal = Math.min(255, 22 + (x / sum - lo * 0.55) * 1.75); now[j] += (goal - now[j]) * 0.3; });
      s.style.backgroundColor = `rgb(${now.map(Math.round).join()})`;
    }, 110);
    return () => clearInterval(id);
  }, [run]);

  useEffect(() => { // the map's student cards can ask for one work (components/MapFrame.tsx)
    const show = (e: Event) => { const k = order.findIndex((i) => works[i].mapProject && works[i].mapProject === (e as CustomEvent<{ project?: string }>).detail?.project); if (k > 0) swap(k); if (k >= 0) setPaused(false); };
    window.addEventListener("hh-show", show); return () => window.removeEventListener("hh-show", show);
  }, [order, works, swap]);
  useEffect(() => {
    if (!close) return;
    const esc = (e: KeyboardEvent) => { if (e.key !== "Escape") return; if (byHand.current) (document.activeElement as HTMLElement | null)?.blur(); setClose(false); }; // no keyboard frame for somebody who came by mouse
    window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc);
  }, [close]);

  return (
    <div className="tvw" ref={root} data-close={close || undefined}>
      <div className="tvw-room">
        {SLOTS.map((slot, k) => { const x = works[order[k]]; return k === 0 ? (
          <button key={slot} type="button" className="tvw-hole tvw-main" aria-label={phone ? "เกมถัดไป" : close ? "ถอยออกมาดูทั้งห้อง" : `ดู ${x.name} ใกล้ ๆ`} onClick={(e) => { byHand.current = e.detail > 0; if (phone) { swap(next.current); return; } if (!close) root.current!.scrollIntoView({ block: "center", behavior: "smooth" }); setClose(!close); }}>
            <video key={x.id} ref={video} src={near ? x.clip : undefined} poster={x.poster} muted playsInline loop preload={near ? "auto" : "none"} />
            {snow.includes(0) && <i className="tvw-snow" />}
          </button>
        ) : (
          <button key={slot} type="button" className={`tvw-hole tvw-s tvw-${slot}`} tabIndex={close ? -1 : 0} aria-label={`เปลี่ยนจอใหญ่เป็น ${x.name}`} onClick={() => { swap(k); setPaused(false); }}>
            <video key={x.id} src={near ? `${T}${x.id}.mp4` : undefined} poster={`${T}${x.id}.webp`} muted playsInline loop preload={near ? "auto" : "none"} />
            {snow.includes(k) && <i className="tvw-snow" />}
          </button>
        ); })}
        <picture><source media="(max-width: 760px)" srcSet={`${T}room-tall.webp`} /><img className="tvw-pic" src={`${T}room.webp`} alt="" loading="lazy" decoding="async" /></picture>
        <div className="tvw-spill" ref={spill} aria-hidden="true" />
        {SLOTS.map((slot, k) => { const x = works[order[k]]; return (
          <p key={slot} className={`tvw-hole tvw-name tvw-${slot}`} aria-live={k ? undefined : "polite"}><b>{x.name}</b>{k === 0 && <span>{x.by}{x.award && <em>{x.award}</em>}</span>}</p>
        ); })}
      </div>
      <button type="button" className="tvw-pp" onClick={() => setPaused((q) => !q)} aria-label={paused ? "เล่นต่อ" : "หยุด"}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d={paused ? "M4.5 2.5v11l9-5.5z" : "M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z"} fill="currentColor" /></svg>
      </button>
    </div>
  );
}
