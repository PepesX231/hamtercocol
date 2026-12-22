"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";

export const Arrow = ({ back }: { back?: boolean }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d={back ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"} /></svg>;
const calm = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth") as ScrollBehavior;

// A heading with a sideways row under it. When the row is longer than the screen, two buttons under it move it on;
// when everything fits they are not there. One press brings the first item that is not wholly seen to the front.
export function Slides({ title, kind, children }: { title: ReactNode; kind: string; children: ReactNode }) {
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
    // items differ in width and may stand in two rows, so go to a real item's edge, not by a fixed step
    const el = row.current!, items = [...el.children] as HTMLElement[], first = items[0].offsetLeft;
    const starts = [...new Set(items.map((i) => i.offsetLeft - first))], here = el.scrollLeft, room = el.clientWidth - 2 * parseFloat(getComputedStyle(el).paddingLeft);
    const next = dir > 0
      ? starts.find((x) => x > here + 4 && items.some((i) => i.offsetLeft - first === x && x + i.offsetWidth > here + room + 4)) ?? el.scrollWidth
      : starts.find((x) => x < here - 4 && x >= here - room) ?? starts.filter((x) => x < here - 4).pop() ?? 0;
    el.scrollTo({ left: next, behavior: calm() });
  };
  return (
    <>
      <h2>{title}</h2>
      <ul className={`h26-row h26-row-${kind}`} ref={row} tabIndex={0}>{Children.map(children, (c) => <li>{c}</li>)}</ul>
      {(can[0] || can[1]) && <div className="h26-arrows">
        <button type="button" aria-label="ก่อนหน้า" disabled={!can[0]} onClick={() => move(-1)}><Arrow back /></button>
        <button type="button" aria-label="ถัดไป" disabled={!can[1]} onClick={() => move(1)}><Arrow /></button>
      </div>}
    </>
  );
}
