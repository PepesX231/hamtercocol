"use client";
import { useEffect, useRef } from "react";

// A silent film over its still picture: it loads when it comes near and runs only while it is on screen. Under 1240px wide the tall one (phone) plays, once each time it comes into view.
// With reduced motion the still picture stays. The first and last picture of each film are the still one, so nothing jumps.
export function InView({ src, phone }: { src: string; phone: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const wide = innerWidth >= 1240, file = wide ? src : phone; v.loop = wide;
    const io = new IntersectionObserver(([e]) => { if (e.intersectionRatio >= .35) { if (!v.src) v.src = file; v.play().catch(() => {}); } else v.pause(); }, { threshold: [0, .35] });
    const ahead = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; ahead.disconnect(); if (!v.src) { v.preload = "auto"; v.src = file; } }, { rootMargin: "1400px" }); if (innerWidth >= 700) ahead.observe(v); // a computer has the film ready before it is scrolled to
    io.observe(v); return () => { io.disconnect(); ahead.disconnect(); };
  }, [src, phone]);
  return <video ref={ref} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} />;
}
