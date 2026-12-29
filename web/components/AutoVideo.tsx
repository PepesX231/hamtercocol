"use client";

import { useEffect, useRef } from "react";
import { useNear } from "@/components/useNear";

// A muted, looping clip that only plays while it is on screen (several clips playing off screen made the page lag).
export function AutoVideo({ src, ahead, ...props }: React.VideoHTMLAttributes<HTMLVideoElement> & { ahead?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const near = useNear(ref, ahead); // how far ahead it starts to load
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !still) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, [near]);
  return <video ref={ref} muted loop playsInline preload={near ? "metadata" : "none"} src={near ? src : undefined} {...props} />;
}
