"use client";

import { useEffect, useRef, useState } from "react";
import { img } from "@/lib/site";

/*
 * A hamster beside a section heading that says, in one line, what the event is (owner, 28 พ.ย.: visitors who don't know
 * Thailand Game Show or All for One should understand it, without more words on the page; in the map app the hamster
 * explains things the same way). The line pops up once when the heading comes into view, goes away after a few seconds,
 * and comes back when the hamster is clicked or hovered.
 */
export function Guide({ text, label }: { text: string; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const shown = useRef(false);
  const timer = useRef(0);

  const say = (ms: number) => {
    setOpen(true);
    clearTimeout(timer.current);
    if (ms) timer.current = window.setTimeout(() => setOpen(false), ms);
  };

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !shown.current) { shown.current = true; timer.current = window.setTimeout(() => say(6500), 500); }
    }, { threshold: 1 });
    if (box.current) io.observe(box.current);
    return () => { io.disconnect(); clearTimeout(timer.current); };
  }, []);

  return (
    <div ref={box} className="gd" data-open={open || undefined}
      onMouseEnter={() => say(0)} onMouseLeave={() => say(1200)}>
      <button type="button" className="gd-ham" aria-expanded={open} aria-label={`${label} คืออะไร`} onClick={() => (open ? setOpen(false) : say(8000))}>
        <img src={img("ham-happy.webp")} alt="" />
      </button>
      <p className="gd-say" role="status">{text}</p>
    </div>
  );
}
