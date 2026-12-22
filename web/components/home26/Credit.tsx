"use client";
import { useRef, useState } from "react";
import { START } from "@/lib/pathway";
import { LINE_URL, img } from "@/lib/site";

// The ending: a game's title screen, and the maker's name on it is the visitor's own. Typed here only, never sent or kept.
export function Credit() {
  const [name, setName] = useState(""), astro = useRef<HTMLImageElement>(null), flown = useRef(false);
  const type = (v: string) => {
    setName(v);
    if (v && !flown.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flown.current = true;
      astro.current!.animate([{ transform: "none" }, { transform: "translate(110vw,-34vh) rotate(-8deg)" }], { duration: 2600, easing: "cubic-bezier(.5,0,.6,1)" }).onfinish = () => { flown.current = false; };
    }
  };
  return (
    <section className="h26-credit" style={{ backgroundImage: `url(${img("px-bg.webp")})` }}>
      <img className="h26-astro" ref={astro} src={img("px-astro.webp")} alt="" loading="lazy" />
      <h2><label htmlFor="h26-name">สร้างโดย</label></h2>
      <div className="h26-name" data-v={name || "ชื่อน้อง"} style={{ "--n": Math.max(5.2, (name || "ชื่อน้อง").replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, "").length) } as React.CSSProperties}><input ref={(e) => e?.style.setProperty("outline", "0", "important") /* the site's layered !important ring; the caret shows focus here */} id="h26-name" value={name} onChange={(e) => type(e.target.value)} placeholder="ชื่อน้อง" maxLength={12} autoComplete="off" spellCheck={false} enterKeyHint="done" onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} /></div>
      <a className="h26-btn" href={START("free")}>เริ่มเลย</a>
      <a className="h26-ask" href={LINE_URL} target="_blank" rel="noopener">ถามใน LINE</a>
    </section>
  );
}
