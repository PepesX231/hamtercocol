"use client";

import { useEffect, useRef, useState } from "react";
import type { CAMP } from "@/lib/map";

type Track = (typeof CAMP)["tracks"][number];

// The camp's two tracks. Computer: two wide cards side by side with "หรือ" between. Phone (owner 1 ธ.ค., research:
// a two-segment control is the usual way to offer two related, mutually exclusive options on a small screen; full width
// on phones): a "Portfolio | Project" switch on top and ONE big card under it; swiping the card also switches.
export function CampCards({ tracks, apply }: { tracks: readonly Track[]; apply: string }) {
  const [sel, setSel] = useState(0);
  const x0 = useRef<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className="hhb-wrap" data-sel={sel} data-seen={seen || undefined} ref={box}>
      <div className="hhb-seg" role="tablist" aria-label="เลือกแบบค่าย">
        {tracks.map((t, k) => (
          <button key={t.name} type="button" role="tab" aria-selected={sel === k} onClick={() => setSel(k)}>
            {t.name.replace(" Track", "")}
          </button>
        ))}
        <span className="hhb-seg-or" aria-hidden="true">หรือ</span>
      </div>
      <div
        className="hhb"
        onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (x0.current === null) return;
          const dx = e.changedTouches[0].clientX - x0.current;
          x0.current = null;
          if (Math.abs(dx) > 50) setSel(dx < 0 ? 1 : 0);
        }}
      >
        {tracks.map((t, k) => (
          <a key={t.name} className={`hhb-card c${k}`} data-on={sel === k || undefined} href={apply} target="_blank" rel="noopener" aria-label={`${t.name} ${t.does}`}>
            <div className="hhb-art">
              <img className="hhb-bg" src={t.bg} alt="" loading="lazy" />
              {t.points.map((q, i) => (
                <span key={q.t} className="hhb-pt" data-l={q.x > 55 || undefined} style={{ left: `${q.x}%`, top: `${q.y}%`, ["--i" as string]: i }}><i /><b>{q.t}</b></span>
              ))}
            </div>
            <div className="hhb-top">
              <h3 className="hhb-name">
                <small>{t.name}</small>
                <span className="hhb-get">{k === 0 && t.logos.map((u) => <img key={u} src={u} alt="TCAS 70" />)}{t.get}</span>
              </h3>
            </div>
            <span className="hhb-who"><span className="hhb-say">{t.say}?</span><img src={t.who} alt="" /></span>
            <div className="hhb-stats">{(k === 0 ? [] : t.logos).map((u) => <img key={u} className="hhb-logo" src={u} alt="" />)}</div>
          </a>
        )).flatMap((el, k) => (k ? [<span key="or" className="hhb-or" aria-hidden="true">หรือ</span>, el] : [el]))}
      </div>
    </div>
  );
}
