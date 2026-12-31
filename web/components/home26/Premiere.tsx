"use client";
import { useEffect, useRef, useState } from "react";
import { afterLoader } from "@/lib/afterLoader";
import { Arrow } from "./Arrow";
import { Ham } from "./Life";
import { goTo } from "./goTo";
import { startPool, type Pool } from "./pool";

const media = "/hamtercocol/next/home26/", art = media + "world/";
// Mo's film fills the first screen and the sea stands over the lens (pool.ts). world/mo-first-l / -m.mp4 = seconds 94.6-106.6 and 109.2-112.6 of mo.mp4, silent, without the game's
// level sign in the corner: Mo flies, lands in front of the faculty, and the friends cheer. "ดูเรื่องของโม" opens the whole film with sound.
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = () => innerWidth / innerHeight < .92;

export function Premiere() {
  const [open, setOpen] = useState(false), [paused, setPaused] = useState(false), [live, setLive] = useState(false), [flat, setFlat] = useState(false);
  const root = useRef<HTMLElement>(null), dialog = useRef<HTMLDialogElement>(null), stage = useRef<HTMLCanvasElement>(null), board = useRef<HTMLDivElement>(null), reel = useRef<HTMLVideoElement>(null), pool = useRef<Pool | null>(null);
  useEffect(() => { if (calm()) { setPaused(true); setFlat(true); } }, []);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("to") !== "h26-courses") return;
    const timer = window.setTimeout(() => goTo("h26-courses", false), 750);
    return () => clearTimeout(timer);
  }, []);
  // The still picture behind the scene is the same place under water, before the camera comes up; without WebGL or with less motion (flat) it is the scene itself.
  useEffect(() => {
    pool.current = startPool(stage.current!, { art, film: reel.current!, calm: calm(), hero: root.current!, board: board.current!, onReady: () => setLive(true) });
    if (!pool.current) setFlat(true);
    return () => { pool.current?.destroy(); pool.current = null; };
  }, []);
  // Everything here stops when the scene is off screen, the tab is hidden, the film is open, or the visitor pauses it.
  useEffect(() => {
    const el = root.current!, v = reel.current!;
    let near = false;
    const sync = () => {
      const run = near && !document.hidden && !open && !paused;
      pool.current?.run(run);
      if (!run) { v.pause(); return; }
      if (!v.src) v.src = art + (phone() ? "mo-first-m.mp4" : "mo-first-l.mp4");
      v.play().catch(() => {});
    };
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; sync(); });
    const off = afterLoader(() => io.observe(el)); document.addEventListener("visibilitychange", sync);
    return () => { off(); io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, [open, paused]);
  const mouse = useRef(false); // pressed with a pointer: no keyboard frame is left on the button after the film closes
  useEffect(() => { if (open) dialog.current?.showModal(); }, [open]);
  const pic = art + (flat ? "flat" : "still");
  return (
    <section ref={root} className="hs" aria-labelledby="hs-title" data-live={live || undefined}>
      <picture><source media="(max-aspect-ratio:92/100)" srcSet={pic + "-tall.webp"} /><img className="hs-still" src={pic + "-wide.webp"} alt="" fetchPriority="high" /></picture>
      <canvas ref={stage} className="hs-stage" aria-hidden="true" />
      <video ref={reel} className="hs-reel" muted playsInline loop preload="none" aria-hidden="true" tabIndex={-1} />
      <div ref={board} className="hs-board">
        <h1 id="hs-title"><span>ยังไม่มีพอร์ต</span> <span>ยื่นมหาลัยปีนี้<em>ทันไหม?</em></span></h1>
        <p><b>ทัน!</b> <span className="nw">โมเริ่มจากไม่มีผลงาน</span> <span className="nw">ทำกับ Hamster Hub จนติดวิศวะ</span></p>
      </div>
      <div className="hs-do">
        <button type="button" className="hs-want" onClick={() => goTo("h26-courses", !calm())}>เริ่มเส้นทางของน้อง<Arrow /></button>
        <button type="button" className="hs-see" onClick={(e) => { mouse.current = e.detail > 0; setOpen(true); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3 21 12 6 21Z" /></svg>ดูเรื่องของโม</button>
      </div>
      <button type="button" className="hs-pause" aria-label={paused ? "เล่นภาพเคลื่อนไหวต่อ" : "หยุดภาพเคลื่อนไหว"} onClick={() => setPaused(!paused)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={paused ? "M6 3 21 12 6 21Z" : "M5 4h5v16H5zm9 0h5v16h-5z"} /></svg>
      </button>
      <dialog ref={dialog} className="hh-screen" aria-label="เรื่องของโม" onClose={() => { setOpen(false); if (mouse.current) (document.activeElement as HTMLElement | null)?.blur(); }} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        {open && <div>
          <div className="hh-bar"><strong>เรื่องของโม</strong><span>จากไม่มีผลงาน จนได้เข้าวิศวะ</span><button autoFocus type="button" aria-label="ปิดวิดีโอ" onClick={() => dialog.current?.close()}>×</button></div>
          <video src={media + "mo-960.mp4"} poster={art + "mo.webp"} controls autoPlay playsInline aria-label="เรื่องของโม" />
        </div>}
      </dialog>
    </section>
  );
}

const BANNERS = [
 {src:"dekday-site/index.html",href:"https://www.hamsterhub.co/dekday",label:"วันเด็ก 2570 ไปล่าสมบัติกัน สมัครฟรี",
 trim:"#top .wb,#top .btn{border-radius:0!important}#bar,#bub,#diver,.hc,.cl.c1{display:none!important}.hx{padding-top:44px!important}@media(max-width:760px){#top{height:100vh!important;min-height:0!important}.do{display:none!important}.hx{padding-top:18px!important}.hx .ev{font-size:17px}.hook,.wb{margin-bottom:10px!important}.wb{padding-block:6px!important}.hx .btn{padding-block:8px!important;min-height:0!important}}"}
];

const start=Date.parse("2027-01-09T19:00:00+07:00");
function Countdown(){
 const [now,setNow]=useState<number>();
 useEffect(()=>{
   const tick=()=>setNow(Date.now());
   tick();
   const id=setInterval(tick,1000);
   return ()=>clearInterval(id);
 },[]);
 const left=now===undefined?null:Math.ceil((start-now)/1000);
 if(left!==null && left<=0) return <div className="hh-clock"><b>{left>-7200?"งานวันเด็กเริ่มแล้ว!":"กิจกรรมวันเด็กจบแล้ว"}</b></div>;
 const values=left===null?[]:[Math.floor(left/3600),Math.floor(left/60)%60,left%60];
 return <div className="hh-clock">
  <b><em>เริ่มในอีก</em></b>
  <div role="timer">{["ชั่วโมง","นาที","วินาที"].map((unit,i)=><span key={unit}><strong>{String(values[i]??"--").padStart(2,"0")}</strong>{unit}</span>)}</div>
  <h2 className="hh-kids">กิจกรรมวันเด็ก</h2>
 </div>
}
export function EventTicket(){
 const b=BANNERS[0];
 const [size,setSize]=useState({w:0,h:0}),[near,setNear]=useState(false);
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   const el=ref.current!;
   const ro=new ResizeObserver(([e])=>setSize({w:e.contentRect.width,h:e.contentRect.height}));
   const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){setNear(true);io.disconnect()}},{rootMargin:"360px"});
   ro.observe(el);const off=afterLoader(()=>io.observe(el));
   return()=>{off();ro.disconnect();io.disconnect()};
 },[]);
 const scale=size.w>760?size.w/1700:size.w>680?1:0.94;
 return <section id="join" className="hh-live-events" aria-label={b.label}>
  <Countdown/>
  <div className="hh-ledge"><Ham who="nap"/></div>
  <div className="hh-live-banner" data-float="" ref={ref}>
   <div className="hh-live-slide">
     {size.w>0 && near && <iframe title={b.label} src={media+"live/"+b.src} tabIndex={-1} scrolling="no" aria-hidden="true"
      style={{width:size.w/scale,height:size.h/scale,scale:String(scale)}}
      onLoad={e=>{const doc=e.currentTarget.contentDocument;if(doc){const style=doc.createElement("style");style.textContent=b.trim;doc.head.appendChild(style)}}}/>}
     <a href={b.href} aria-label={b.label}/>
   </div>
  </div>
 </section>
}
