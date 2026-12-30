"use client";
import { useEffect, useRef } from "react";

// A silent film that loads when it comes near and runs only while it is on screen. With reduced motion it stays a still picture.
export function InView({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!v.src) v.src = src; v.play().catch(() => {}); } else v.pause(); }, { rootMargin: "200px" });
    io.observe(v); return () => io.disconnect();
  }, [src]);
  return <video ref={ref} poster={poster} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />;
}
