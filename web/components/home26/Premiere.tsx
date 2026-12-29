"use client";
import { useEffect, useRef, useState } from "react";
import { GAME_SHOW } from "@/lib/map";

import { goTo } from "./goTo";
import { TEAR } from "./tear";

const media = "/hamtercocol/next/home26/";
const clip = (id: string) => GAME_SHOW.find(game => game.id === id)!;
// The opening reel is one file (public/home26/open.mp4) cut from the students' own clips; `at` = the second each
// work starts. Only three, strongest first, so the eye has one thing at a time. Full clips open in the dialog with a click.
const FILMS = [
  { at: 0, title: "Save The (real)World", by: "Pun, กร, อัด, ปลื้ม", src: media+"live/pob-site/img/v/hero.mp4", poster: media+"live/pob-site/img/v/hero.webp" },
  { at: 3.4, title: "RE//SLASH", by: "น้องดินสอ", src: clip("reslash").clip!, poster: clip("reslash").poster! },
  { at: 7, title: "Apocalypis Building", by: "น้องฟาร์", src: media+"apocalypis.mp4", poster: media+"apocalypis.webp" },
];
export function Premiere() {
  const [film, setFilm] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const reel=useRef<HTMLVideoElement>(null), world=useRef<HTMLVideoElement>(null);
  const [paused,setPaused]=useState(false);
  useEffect(()=>{ if(matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true) },[]);
  // the phone has its own framing of the world
  useEffect(()=>{
    const q=matchMedia("(max-width: 760px)"), w=world.current!;
    const pick=()=>{const n=q.matches?"tall":"wide", run=!w.paused;w.poster=`${media}world/${n}.webp`;w.src=`${media}world/${n}.mp4`;if(run) w.play().catch(()=>{})};
    pick(); q.addEventListener("change",pick); return ()=>q.removeEventListener("change",pick);
  },[]);
  useEffect(()=>{
    const v=reel.current!;
    let visible=false;
    const sync=()=>{
      if(visible && !document.hidden && film===null && !paused) {
        v.play().catch(err=>{if(err.name==="NotAllowedError") setPaused(true)});
        world.current!.play().catch(()=>{});
      } else { v.pause(); world.current!.pause(); }
    };
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    observer.observe(v);
    document.addEventListener("visibilitychange",sync);
    return ()=>{observer.disconnect();document.removeEventListener("visibilitychange",sync)};
  },[film,paused]);
  // the name changes on the same frame as the game
  useEffect(()=>{
    const v=reel.current!;
    const name=()=>setNow(FILMS.findLastIndex(f=>v.currentTime>=f.at-.02));
    if(!("requestVideoFrameCallback" in v)) {
      const el=v as HTMLVideoElement;
      el.addEventListener("timeupdate",name);
      return ()=>el.removeEventListener("timeupdate",name);
    }
    let id=0;
    const frame=(_:number,m:{mediaTime:number})=>{setNow(FILMS.findLastIndex(f=>m.mediaTime>=f.at-.02));id=v.requestVideoFrameCallback(frame)};
    id=v.requestVideoFrameCallback(frame);
    return ()=>v.cancelVideoFrameCallback(id);
  },[]);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("to") === "h26-courses") {
      const timer = window.setTimeout(() => goTo("h26-courses", false), 750);
      return () => clearTimeout(timer);
    }
  }, []);
  useEffect(() => {
    if (film !== null) dialog.current?.showModal();
  }, [film]);
  const go = (id: string) => goTo(id, !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const active = film !== null ? FILMS[film] : null;
  return (
    <section className="hh-open" aria-labelledby="hh-question">
      {/* A small 3D world (dev/hero3d): the three mascots around an old TV that plays the students' own games. The world is one looping
          clip; the TV picture is a real video laid exactly over its screen. */}
      <div className="hh-world">
        <video ref={world} className="hh-loop" muted playsInline loop preload="auto" aria-hidden="true"/>
        <button type="button" className="hh-clip" aria-label={`เปิดคลิปเต็ม ${FILMS[now].title} ผลงานของ ${FILMS[now].by}`} onClick={()=>setFilm(now)}>
          <video ref={reel} poster={media+"open.webp"} src={media+"open.mp4"} muted playsInline loop preload="auto" aria-hidden="true"/>
          <span className="hh-credit" key={now}><b>{FILMS[now].title}</b> {FILMS[now].by}</span>
        </button>
      </div>
      <h1 id="hh-question"><span className="nw">เกมนี้</span> <span className="nw">เด็กมัธยมทำ</span></h1>
      <div className="hh-say">
        <p className="hh-sub"><span className="nw">Hamster Hub พาทำชิ้นแรก</span> <span className="nw">ไว้ยื่นพอร์ต</span></p>
        <button type="button" className="hh-want" onClick={()=>go("join")}>อยากทำบ้าง</button>
      </div>
      <button type="button" className="hh-pause" aria-label={paused?"เล่นภาพเคลื่อนไหวต่อ":"หยุดภาพเคลื่อนไหว"} onClick={()=>setPaused(!paused)}>
        {paused?<Play/>:<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 4h5v16H5zm9 0h5v16h-5z"/></svg>}
      </button>
      <svg className="h26-tear" viewBox="0 0 4400 64" aria-hidden="true"><path d={TEAR(9)} fill="#fff"/><path d={TEAR(0)} fill="#000"/></svg>
      <dialog ref={dialog} className="hh-screen" aria-label={active?.title} onClose={()=>setFilm(null)}
        onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close()}}>
        {active && <div>
          <div className="hh-bar"><strong>{active.title}</strong><span>ผลงานของ {active.by}</span><button autoFocus type="button" aria-label="ปิดวิดีโอ" onClick={()=>dialog.current?.close()}>×</button></div>
          <video key={active.src} src={active.src} poster={active.poster} controls autoPlay playsInline aria-label={active.title} />
        </div>}
      </dialog>
    </section>
  );
}
function Play(){return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3 21 12 6 21Z" fill="currentColor"/></svg>}
/* The torn paper edge that ends the dark events and camps block. */
export const OffersEnd = () => <svg className="h26-tear" viewBox="0 0 4400 64" aria-hidden="true"><path d={TEAR(9)} fill="#fff"/><path d={TEAR(0)} fill="#fffaf3"/></svg>;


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
  <b>Event <em>Starts In</em></b>
  <div role="timer">{["ชั่วโมง","นาที","วินาที"].map((unit,i)=><span key={unit}><strong>{String(values[i]??"--").padStart(2,"0")}</strong>{unit}</span>)}</div>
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
   ro.observe(el);io.observe(el);
   return()=>{ro.disconnect();io.disconnect()};
 },[]);
 const scale=size.w>760?size.w/1700:size.w>680?1:0.94;
 return <section id="join" className="hh-live-events" aria-label={b.label}>
  <Countdown/>
  <div className="hh-live-banner" ref={ref}>
   <div className="hh-live-slide">
     {size.w>0 && near && <iframe title={b.label} src={media+"live/"+b.src} tabIndex={-1} scrolling="no" aria-hidden="true"
      style={{width:size.w/scale,height:size.h/scale,scale:String(scale)}}
      onLoad={e=>{const doc=e.currentTarget.contentDocument;if(doc){const style=doc.createElement("style");style.textContent=b.trim;doc.head.appendChild(style)}}}/>}
     <a href={b.href} aria-label={b.label}/>
   </div>
  </div>
 </section>
}
