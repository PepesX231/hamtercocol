"use client";
import { useEffect, useRef, useState } from "react";
import { GAME_SHOW } from "@/lib/map";

import { goTo } from "./goTo";
import { TEAR } from "./tear";

const media = "/hamtercocol/next/home26/";
const PROJECTS = ["tripora", "reslash"].map(id => GAME_SHOW.find(game => game.id === id)!);
const FILMS = [
  { title: "จากเด็กธรรมดาสู่รั้วมหาวิทยาลัย", by: "แอนิเมชันโดย โม", src: media+"mo.mp4", poster: media+"mo.jpg" },
  ...PROJECTS.map(p => ({ title: p.name, by: "ผลงานของ"+p.by, src: p.clip!, poster: p.poster! }))
];

export function Premiere() {
  const [film, setFilm] = useState<number | null>(null);
  const reel=useRef<HTMLVideoElement>(null);
  const [paused,setPaused]=useState(false);
  useEffect(()=>{
    const v=reel.current!;
    let visible=false;
    const sync=()=>{
      if(visible && !document.hidden && film===null && !paused) {
        v.play().catch(err=>{if(err.name==="NotAllowedError") setPaused(true)});
      } else v.pause();
    };
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    observer.observe(v);
    document.addEventListener("visibilitychange",sync);
    return ()=>{observer.disconnect();document.removeEventListener("visibilitychange",sync)};
  },[film,paused]);
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("to") === "h26-courses") {
      const timer = window.setTimeout(() => goTo("h26-courses", false), 750);
      return () => clearTimeout(timer);
    }
  }, []);
  useEffect(() => {
    if (film !== null) dialog.current?.showModal();
  }, [film]);
  const active = film !== null ? FILMS[film] : null;
  return (
    <section className="hh-open" aria-labelledby="hh-question">
      <h1 id="hh-question">อยากเข้ารอบพอร์ตปีนี้<br/>ยังไม่มีผลงาน <em>ทันไหม?
        <svg viewBox="0 0 286 97" preserveAspectRatio="none" aria-hidden="true"><path d="M6 18 274 1 263 13 285 10 279 34 269 47 285 48 277 72 281 79 12 96 20 86 0 88 10 64 1 54 15 34Z"/></svg>
        </em>
      </h1>
      <div className="hh-stage" ref={stage} onPointerMove={e=>{
        if(e.pointerType!=="mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const b=e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--drift", ((e.clientX-b.x)/b.width-.5)*18+"px");
      }} onPointerLeave={()=>stage.current?.style.removeProperty("--drift")}>
        <div className="hh-burst" aria-hidden="true"/>
        <svg aria-hidden="true" className="hh-mark" viewBox="0 0 96 84"><path d="M70 70Q48 45 21 41M84 55 70 14M51 78 7 76" /></svg>
        <svg aria-hidden="true" className="hh-loop" viewBox="0 0 144 92"><path d="M6 17C94 0 95 70 60 57S89 -28 131 78M109 66 132 82 138 58"/></svg>
        {PROJECTS.map((p,i)=>
          <button key={p.id} type="button" className={"hh-print hh-print-"+i} onClick={()=>setFilm(i+1)} aria-label={"เล่นคลิป "+p.name+" ของ"+p.by}>
            <img src={p.poster} alt=""/><span>{p.name} <Play/></span>
          </button>)}
        <button type="button" className="hh-frame" aria-label="เล่นคลิปของโม 2 นาที 33 วินาที" onClick={()=>setFilm(0)}>
          <video ref={reel} poster={FILMS[0].poster} muted playsInline loop preload="auto" aria-hidden="true">
            <source media="(max-width: 700px)" src={media+"mo-640.mp4"} type="video/mp4"/>
            <source src={media+"mo-960.mp4"} type="video/mp4"/>
          </video>
          <span className="hh-watch"><i><Play/></i>ดูคลิปเต็ม <small>2:33</small></span>
        </button>
        <button type="button" className="hh-pause" aria-label={paused?"เล่นคลิปต่อ":"หยุดคลิปชั่วคราว"} onClick={()=>setPaused(!paused)}>
          {paused?<Play/>:<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 4h5v16H5zm9 0h5v16h-5z"/></svg>}
        </button>
      </div>
      <button className="hh-next" type="button" onClick={()=>goTo("join", !matchMedia("(prefers-reduced-motion: reduce)").matches)}>ดูกิจกรรมและแคมป์ <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7 12 16 21 7"/></svg></button>
      <svg className="h26-tear" viewBox="0 0 4400 64" aria-hidden="true"><path d={TEAR(9)} fill="#fff"/><path d={TEAR(0)} fill="#fffaf3"/></svg>
      <dialog ref={dialog} className="hh-screen" aria-label={active?.title} onClose={()=>setFilm(null)}
        onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close()}}>
        {active && <div>
          <div className="hh-bar"><strong>{active.title}</strong><span>{active.by}</span><button autoFocus type="button" aria-label="ปิดวิดีโอ" onClick={()=>dialog.current?.close()}>×</button></div>
          <video key={active.src} src={active.src} poster={active.poster} controls autoPlay playsInline aria-label={active.title} />
        </div>}
      </dialog>
    </section>
  );
}
function Play(){return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3 21 12 6 21Z" fill="currentColor"/></svg>}


const BANNERS = [
 {src:"dekday-site/index.html",href:"https://www.hamsterhub.co/dekday",label:"วันเด็ก 2570 ไปล่าสมบัติกัน สมัครฟรี",
 trim:"#bar,#bub,#diver,.hc,.cl.c1{display:none!important}.hx{padding-top:44px!important}@media(max-width:760px){#top{height:100vh!important;min-height:0!important}.do{display:none!important}.hx{padding-top:18px!important}.hx .ev{font-size:17px}.hook,.wb{margin-bottom:10px!important}.wb{padding-block:6px!important}.hx .btn{padding-block:8px!important;min-height:0!important}}"}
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
  <b>วันเด็ก 2570 <em>เริ่มในอีก</em></b>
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
 const scale=size.w>860?size.w/1700:1;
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
export function Yearbook(){
 return <section className="hh-success" aria-labelledby="hh-success-title">
  <h2 id="hh-success-title">2026 Success Story</h2>
  <div className="hh-success-film" role="img" aria-label="พื้นที่สำหรับคลิปเรื่องราว Hamster Hub ปี 2026">
   <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M14 8 33 20 14 32Z" fill="currentColor"/></svg>
   <strong>คลิปเรื่องราว 2026</strong><span>เร็ว ๆ นี้</span>
  </div>
  <h3>เหล่าเด็กชาว Hamster สู่ผลงานระดับเทพ</h3>
  <p>จากการฝึกทำเกมกับเพื่อน ๆ สู่การแข่งขันกับรุ่นพี่มหาลัยและการคว้ารางวัลหลายรายการ</p>
 </section>
}


export function CampCard(){
 const clip=useRef<HTMLVideoElement>(null);
 useEffect(()=>{
  const v=clip.current!;
  const io=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if(!v.src) v.src=media+"live/pob-site/img/v/hero.mp4";
      v.play().catch(()=>{});
    } else v.pause();
  },{threshold:0.2});
  io.observe(v);
  return ()=>io.disconnect();
 },[]);
 return <a className="hh-camp-card" href="https://www.hamsterhub.co/aib" style={{borderRadius:26}}>
  <div>
    <span>Path of AI Battlefield</span>
    <h3>สร้างเกมบนเว็บ<br/>ใน 2 สัปดาห์</h3>
    <p>28 ธ.ค. – 8 ม.ค. · Discord</p>
    <strong>490 บาท <s>990</s> <i aria-hidden="true">↗</i></strong>
  </div>
  <figure>
    <video ref={clip} muted playsInline loop preload="none" poster={media+"live/pob-site/img/v/hero.webp"} aria-label="ตัวอย่างเกม Save The (real)World"/>
    <figcaption>Save The (real)World</figcaption>
  </figure>
 </a>
}
