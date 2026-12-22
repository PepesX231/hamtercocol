"use client";
import { useRef, useState } from "react";
import { START } from "@/lib/pathway";
import { LINE_URL, img } from "@/lib/site";

// The ending: a work on a screen, and the maker's name on it is the visitor's own. Typed here only, never sent or kept.
export function Credit() {
  const [name, setName] = useState(""), astro = useRef<HTMLImageElement>(null), flown = useRef(false);
  const type = (v: string) => {
    setName(v);
    if (v && !flown.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flown.current = true;
      astro.current!.animate([{ transform: "none" }, { transform: "translate(620%,-170%) rotate(-8deg)" }], { duration: 2600, easing: "cubic-bezier(.5,0,.6,1)" }).onfinish = () => { flown.current = false; };
    }
  };
  return (
    <>
      <h2>ผลงานต่อไป เป็นของน้อง</h2>
      <p className="h26-lead"><label htmlFor="h26-name">พิมพ์ชื่อน้องบนจอได้เลย</label></p>
      <div className="h26-screen">
        <div style={{ backgroundImage: `url(${img("px-bg.webp")})` }}>
          <img className="h26-astro" ref={astro} src={img("px-astro.webp")} alt="" loading="lazy" />
          <b>สร้างโดย</b>
          <div className="h26-name" data-v={name || "ชื่อน้อง"} style={{ "--n": Math.max(6, (name || "ชื่อน้อง").replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, "").length) } as React.CSSProperties}><input ref={(e) => e?.style.setProperty("outline", "0", "important") /* the site's layered !important ring; the caret shows focus here */} id="h26-name" value={name} onChange={(e) => type(e.target.value)} placeholder="ชื่อน้อง" maxLength={12} autoComplete="off" spellCheck={false} enterKeyHint="done" onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} /></div>
        </div>
      </div>
      <div className="h26-go"><a className="h26-btn" href={START("free")}>เริ่มชิ้นแรก ฟรี</a><a className="h26-btn h26-line" href={LINE_URL} target="_blank" rel="noopener">ทัก LINE ถามทีม</a></div>
    </>
  );
}
