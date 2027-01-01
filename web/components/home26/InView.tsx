"use client";
import { useEffect, useRef } from "react";

// A silent film that loads when it comes near and runs only while it is on screen. With reduced motion it stays a still picture.
export function InView({ src, poster, phone = src }: { src: string; poster: string; phone?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.intersectionRatio >= (innerWidth < 700 ? .35 : 0) && e.isIntersecting) { if (!v.src) v.src = innerWidth < 700 ? phone : src; v.play().catch(() => {}); } else v.pause(); }, innerWidth < 700 ? { threshold: .35 } : { rootMargin: "200px" });
    io.observe(v); return () => io.disconnect();
  }, [src, phone]);
  return <video ref={ref} poster={poster} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />;
}
