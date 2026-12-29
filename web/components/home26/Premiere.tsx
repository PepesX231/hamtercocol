"use client";
import { useEffect, useRef, useState } from "react";
import { GAME_SHOW } from "@/lib/map";
import { img } from "@/lib/site";

import { goTo } from "./goTo";
import { TEAR } from "./tear";

const media = "/hamtercocol/next/home26/";
const clip = (id: string) => GAME_SHOW.find(game => game.id === id)!;
// The opening reel is one file (public/home26/works.mp4) cut from the students' own clips; `at` = the second each work starts.
// Full clips open in the dialog with a click.
const FILMS = [
  { at: 0, title: "RE//SLASH", by: "น้องดินสอ", src: clip("reslash").clip!, poster: clip("reslash").poster! },
  { at: 3.6, title: "Apocalypis Building", by: "น้องฟาร์", src: media+"apocalypis.mp4", poster: media+"apocalypis.webp" },
  { at: 6, title: "Potatogame", by: "น้องธาม", src: clip("potato").clip!, poster: clip("potato").poster! },
  { at: 9.6, title: "Save The (real)World", by: "Pun, กร, อัด, ปลื้ม", src: media+"live/pob-site/img/v/hero.mp4", poster: media+"live/pob-site/img/v/hero.webp" },
];
// Real photos of what the works led to. Captions say only what the picture shows.
const PRINTS = [
  { src: "win-booth.webp", text: "เปิดบูธให้คนลองเล่น", alt: "คนลองเล่นเกม RE//SLASH ที่บูธของน้องๆ" },
  { src: "win-bbl-1.webp", text: "ชนะเวทีทำเกม AI", alt: "น้องๆ รับป้าย Winner บนเวที AI & Robotics Hackathon 2026" },
];

export function Premiere() {
  const [film, setFilm] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const reel=useRef<HTMLVideoElement>(null);
  const [paused,setPaused]=useState(false);
  useEffect(()=>{ if(matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true) },[]);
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
      <h1 id="hh-question"><span className="nw">ยังไม่มีผลงานยื่นพอร์ต</span><br/><span className="nw">มาสร้าง<em>เกมของตัวเอง
        <svg viewBox="0 0 286 97" preserveAspectRatio="none" aria-hidden="true"><path d="M6 18 274 1 263 13 285 10 279 34 269 47 285 48 277 72 281 79 12 96 20 86 0 88 10 64 1 54 15 34Z"/></svg></em></span><span className="nw">ใน 2 สัปดาห์</span>
      </h1>
      <p className="hh-sub">เริ่มจาก 0 ได้ เรียนออนไลน์กับ Hamster Hub</p>
      <div className="hh-cta">
        <button type="button" className="hh-buy" onClick={()=>go("h26-courses")}>ดูค่าย เริ่ม 490 บาท</button>
        <button type="button" className="hh-free" onClick={()=>go("join")}>งานวันเด็ก สมัครฟรี</button>
      </div>
      <div className="hh-stage">
        {PRINTS.map((p,i)=><figure key={p.src} className={"hh-print hh-print-"+i}><img src={img(p.src)} alt={p.alt}/><figcaption>{p.text}</figcaption></figure>)}
        <button type="button" className="hh-frame" aria-label={`เปิดคลิปเต็ม ${FILMS[now].title} ผลงานของ ${FILMS[now].by}`} onClick={()=>setFilm(now)}>
          <video ref={reel} poster={media+"works.webp"} muted playsInline loop preload="auto" aria-hidden="true"
            onTimeUpdate={e=>{const t=e.currentTarget.currentTime;setNow(FILMS.findLastIndex(f=>t>=f.at-.05))}}>
            <source media="(max-width: 700px)" src={media+"works-720.mp4"} type="video/mp4"/>
            <source src={media+"works.mp4"} type="video/mp4"/>
          </video>
          <span className="hh-credit"><b>{FILMS[now].title}</b> ผลงานของ {FILMS[now].by}</span>
        </button>
        <button type="button" className="hh-pause" aria-label={paused?"เล่นคลิปต่อ":"หยุดคลิปชั่วคราว"} onClick={()=>setPaused(!paused)}>
          {paused?<Play/>:<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 4h5v16H5zm9 0h5v16h-5z"/></svg>}
        </button>
      </div>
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
