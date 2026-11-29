"use client";

import { useEffect, useState, type RefObject } from "react";

// True once the element comes within about one screen of the viewport, and stays true. Clips get their src only then,
// so the page does not download every clip on load (owner, 29 พ.ย.: the site lagged).
export function useNear(ref: RefObject<Element | null>, margin = "100% 0px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, near]);
  return near;
}
