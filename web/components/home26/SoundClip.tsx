"use client";
import { useRef, useState } from "react";

// A clip with someone speaking: it waits for a tap, then plays with sound.
export function SoundClip({ src, poster, label }: { src: string; poster: string; label: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  return (
    <div className="h26-snd">
      <video ref={v} src={src} poster={poster} preload="none" playsInline controls={on} aria-label={label} onEnded={() => { setOn(false); v.current?.load(); }} />
      {!on && <button type="button" onClick={() => { setOn(true); v.current?.play().catch(() => {}); }}>ฟังน้องเล่า</button>}
    </div>
  );
}
