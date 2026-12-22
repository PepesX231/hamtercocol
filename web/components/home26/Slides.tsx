"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";

export const Arrow = ({ back }: { back?: boolean }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d={back ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"} /></svg>;
export const calm = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth") as ScrollBehavior;

// A heading with a sideways row under it. When the row is longer than the screen, two buttons beside the heading move it on;
// when everything fits they are not there. One press moves by as many whole items as can be seen.
export function Slides({ title, lead, kind, children }: { title: ReactNode; lead?: ReactNode; kind: string; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  const [can, setCan] = useState<[boolean, boolean]>([false, false]);
  useEffect(() => {
    const el = row.current!;
    const look = () => {
      const l = el.scrollLeft > 4, r = el.scrollLeft < el.scrollWidth - el.clientWidth - 4;
      setCan((was) => (was[0] === l && was[1] === r ? was : [l, r]));
      if (el.dataset.x !== String(Math.round(el.scrollLeft / 40))) { el.dataset.x = String(Math.round(el.scrollLeft / 40)); el.querySelectorAll<HTMLVideoElement>("video[controls]").forEach((v) => v.pause()); }
    };
    look();
    const ro = new ResizeObserver(look); ro.observe(el);
    el.addEventListener("scroll", look, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener("scroll", look); };
  }, []);
  const move = (dir: 1 | -1) => {
    const el = row.current!, [a, b] = [...el.children] as HTMLElement[], step = b ? b.offsetLeft - a.offsetLeft : el.clientWidth;
    el.scrollBy({ left: dir * step * Math.max(1, Math.floor((el.clientWidth + 8) / step)), behavior: calm() });
  };
  return (
    <>
      <div className="h26-head">
        <div><h2>{title}</h2>{lead && <p className="h26-lead">{lead}</p>}</div>
        {(can[0] || can[1]) && <div className="h26-arrows">
          <button type="button" aria-label="ก่อนหน้า" disabled={!can[0]} onClick={() => move(-1)}><Arrow back /></button>
          <button type="button" aria-label="ถัดไป" disabled={!can[1]} onClick={() => move(1)}><Arrow /></button>
        </div>}
      </div>
      <ul className={`h26-row h26-row-${kind}`} ref={row} tabIndex={0}>{Children.map(children, (c) => <li>{c}</li>)}</ul>
    </>
  );
}
