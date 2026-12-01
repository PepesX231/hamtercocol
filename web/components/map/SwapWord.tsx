"use client";

import { useEffect, useState } from "react";

// One word that flips between a few ("ได้[พอร์ต ⇄ คอนเซ็ปเกม]สุดเจ๋ง"). Only the current word takes space; the others sit
// on top of it out of the flow, so the gap always fits the word on screen (owner 1 ธ.ค.: a measured width went stale when
// the home page was opened again and left a big gap).
export function SwapWord({ words, every = 2600 }: { words: string[]; every?: number }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((k) => (k + 1) % words.length), every);
    return () => window.clearInterval(t);
  }, [words.length, every]);
  return (
    <span className="cp-swap" aria-label={words[0]}>
      {words.map((x, k) => (
        <span key={x} aria-hidden="true" data-on={k === i || undefined} data-was={k === (i - 1 + words.length) % words.length || undefined}>
          {x}
        </span>
      ))}
    </span>
  );
}
