"use client";

import { useEffect, useRef, useState } from "react";
import { img } from "@/lib/site";

/*
 * A hamster peeking over the top edge of a section's media box (paws on the edge) that says, in one line, what the event is (owner, 28 พ.ย.: visitors who don't know
 * Thailand Game Show or All for One should understand it, without more words on the page; in the map app the hamster
 * explains things the same way). The line pops up once when the heading comes into view, goes away after a few seconds,
 * and comes back when the hamster is clicked or hovered. It rises from behind the box the first time the box scrolls in.
 */
export function Guide({ text, label, at }: { text: string; label: string; at: "tgs" | "afo" }) {
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const shown = useRef(false);
  const timer = useRef(0);

  const say = (ms: number) => {
    setOpen(true);
    clearTimeout(timer.current);
    if (ms) timer.current = window.setTimeout(() => setOpen(false), ms);
  };

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      // speaks each time the section comes back into view (owner, 29 พ.ย.), not only the first time
      if (e.isIntersecting && !shown.current) { shown.current = true; setUp(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => say(20000), 700); }
      else if (!e.isIntersecting && shown.current) { shown.current = false; clearTimeout(timer.current); setOpen(false); }
    }, { rootMargin: "0px 0px -35% 0px" });
    if (box.current) io.observe(box.current);
    return () => { io.disconnect(); clearTimeout(timer.current); };
  }, []);

  return (
    <div ref={box} className={`gd gd-${at}`} data-up={up || undefined} data-open={open || undefined}
      onMouseEnter={() => say(0)} onMouseLeave={() => say(1200)}>
      <button type="button" className="gd-ham" aria-expanded={open} aria-label={`${label} คืออะไร`} onClick={() => (open ? setOpen(false) : say(8000))}>
        <img src={img("ham-happy.webp")} alt="" />
      </button>
      {/* the paws again, drawn in front of the box so the hamster grips its edge (the sticker's flat bottom stays behind the box) */}
      <img className="gd-paw" src={img("ham-happy-paws.webp")} alt="" aria-hidden="true" />
      <p className="gd-say" role="status">{text}</p>
    </div>
  );
}
