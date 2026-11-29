"use client";

import { useEffect, useRef, useState } from "react";

type Tool = { logo: string; name: string; say: string };

// Logo stickers that sit in the heading line ("[Unity][Roblox Studio] ได้เกม 1 เกม", owner 29 พ.ย.). Each one says what it is
// in a small speech bubble that pops out under it: they take turns while the tile is on screen, and hovering or focusing
// a sticker shows its own.
export function ToolStickers({ tools }: { tools: Tool[] }) {
  const box = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(-1);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || held) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOn(0); return; }
    let i = 0;
    setOn(0);
    const t = window.setInterval(() => { i = (i + 1) % tools.length; setOn(i); }, 2800);
    return () => window.clearInterval(t);
  }, [seen, held, tools.length]);

  return (
    <span ref={box} className="cp-st cp-ts" onMouseLeave={() => setHeld(false)}>
      {tools.map((o, i) => (
        <span key={o.name} className="cp-ts-i" data-on={on === i || undefined} tabIndex={0}
          style={{ ["--r" as string]: `${i % 2 ? 6 : -5}deg` }}
          onMouseEnter={() => { setHeld(true); setOn(i); }} onFocus={() => { setHeld(true); setOn(i); }} onBlur={() => setHeld(false)}>
          <img src={o.logo} alt={o.name} />
          <span className="cp-ts-say" role="note"><b>{o.name}</b>{o.say}</span>
        </span>
      ))}
    </span>
  );
}
