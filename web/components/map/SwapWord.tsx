"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

// One word that flips between a few (owner, 29 พ.ย.: "ได้[พอร์ต ⇄ คอนเซ็ปเกม]สุดเจ๋ง"). The new word slides up in as the old
// one slides out, and the box eases to the new word's own width (owner, 30 พ.ย.: a fixed widest-word box left big gaps).
export function SwapWord({ words, every = 2600 }: { words: string[]; every?: number }) {
  const [i, setI] = useState(0);
  const [w, setW] = useState<number[]>([]);
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  useLayoutEffect(() => {
    const measure = () => setW(refs.current.map((r) => (r ? r.getBoundingClientRect().width : 0)));
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [words]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((k) => (k + 1) % words.length), every);
    return () => window.clearInterval(t);
  }, [words.length, every]);
  return (
    <span className="cp-swap" aria-label={words[0]} style={w[i] ? { width: `calc(${w[i]}px + 0.08em)` } : undefined}>
      {words.map((x, k) => (
        <span key={x} aria-hidden="true" data-on={k === i || undefined} data-was={k === (i - 1 + words.length) % words.length || undefined}>
          <span ref={(el) => { refs.current[k] = el; }}>{x}</span>
        </span>
      ))}
    </span>
  );
}
