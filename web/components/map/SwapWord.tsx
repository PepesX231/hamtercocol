"use client";

import { useEffect, useState } from "react";

// One word that flips between a few (owner, 29 พ.ย.: "ได้[ผลงาน ⇄ พอร์ต]สุดเจ๋ง"). The new word slides up in as the old one
// slides out; the box keeps the widest word's width so the heading does not jump.
export function SwapWord({ words, every = 2600 }: { words: string[]; every?: number }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((k) => (k + 1) % words.length), every);
    return () => window.clearInterval(t);
  }, [words.length, every]);
  return (
    <span className="cp-swap" aria-label={words[0]}>
      {words.map((w, k) => (
        <span key={w} aria-hidden="true" data-on={k === i || undefined} data-was={k === (i - 1 + words.length) % words.length || undefined}>{w}</span>
      ))}
    </span>
  );
}
