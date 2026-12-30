"use client";
import { useEffect, useRef, useState } from "react";
import { GAME_SHOW } from "@/lib/map";
import { afterLoader } from "@/lib/afterLoader";
import { goTo } from "./goTo";
import { startPool, type Pool } from "./pool";

const media = "/hamtercocol/next/home26/", art = media + "world/";
// The clips are one curved wall of screens in the sea (pool.ts): Mo's story big in the middle, then a game and an app from our students. Pressing a side one brings it to the
// middle with its own line under it; pressing the middle one opens the full clip.
// art/<id>.mp4 = small silent cut for the side, <id>-l / -m = the same cut sharp, for the middle on a computer / phone. full = what opens.
// TripOra: Ter in the team's data, and Mo in Mo's own clip ("ทำแอป Trip Ora อยู่").
const FILMS = [
  { id: "mo", title: "เรื่องของโม", by: "จากไม่มีผลงาน จนได้เข้าวิศวะ", short: "โม จากไม่มีผลงาน จนติดวิศวะ", full: media + "mo-960.mp4" },
  { id: "reslash", title: "RE//SLASH", by: "เกมของน้องดินสอ Top 12 TGGS 2026", short: "RE//SLASH เกมของน้องดินสอ", full: GAME_SHOW.find(g => g.id === "reslash")!.clip! },
  { id: "tripora", title: "TripOra", by: "แอปจัดทริปของน้องเตอร์กับโม", short: "TripOra แอปของน้องเตอร์กับโม", full: "/hamtercocol/map-app/projects/tripora/video.mp4", at: .74 },
];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = () => innerWidth / innerHeight < .92;

export function Premiere() {
  const [film, setFilm] = useState<number | null>(null), [paused, setPaused] = useState(false), [front, setFront] = useState(0), [live, setLive] = useState(false), [flat, setFlat] = useState(false);
  const root = useRef<HTMLElement>(null), dialog = useRef<HTMLDialogElement>(null), stage = useRef<HTMLCanvasElement>(null), pool = useRef<Pool | null>(null);
  useEffect(() => { if (calm()) setPaused(true); }, []);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("to") !== "h26-courses") return;
    const timer = window.setTimeout(() => goTo("h26-courses", false), 750);
    return () => clearTimeout(timer);
  }, []);
  // The scene itself (pool.ts). The still picture behind it is the same sea before the screens come up; without WebGL (flat) it is one with the screens standing, and the buttons keep their places from the css.
  useEffect(() => {
    const el = root.current!, keys = [...el.querySelectorAll<HTMLElement>(".hs-clip")];
    pool.current = startPool(stage.current!, {
      art, clips: FILMS, keys, videos: [...el.querySelectorAll<HTMLVideoElement>(".hs-reel")], calm: calm(), hero: el, font: getComputedStyle(el).fontFamily,
      place: (i, r) => { Object.assign(keys[i].style, { left: r.x * 100 + "%", top: r.y * 100 + "%", width: r.w * 100 + "%", height: r.h * 100 + "%", zIndex: String(r.z) }); },
      onFront: setFront, onReady: () => setLive(true),
    });
    if (!pool.current) setFlat(true);
    return () => { pool.current?.destroy(); pool.current = null; };
  }, []);
  // Everything here stops when the scene is off screen, the tab is hidden, a clip is open, or the visitor pauses it. A phone plays one clip at a time.
  useEffect(() => {
    const el = root.current!, clips = [...el.querySelectorAll<HTMLVideoElement>(".hs-reel")];
    let seen = false;
    const sync = () => {
      const run = seen && !document.hidden && film === null && !paused, one = phone();
      pool.current?.run(run);
      clips.forEach((v, i) => { if (!run || (one && i !== front)) v.pause(); else {
        if (i === front && !v.dataset.big) { v.dataset.big = "1"; v.src = v.dataset.src!.replace(".mp4", one ? "-m.mp4" : "-l.mp4"); } else if (!v.src) v.src = one ? v.dataset.src!.replace("/mo.mp4", "/mo-m.mp4") : v.dataset.src!.replace(".mp4", "-m.mp4"); // the side screens are large on a computer
        v.play().catch(() => {});
      } });
    };
    const io = new IntersectionObserver(([e]) => { seen = e.intersectionRatio >= .12; sync(); }, { threshold: .12 });
    const off = afterLoader(() => io.observe(el)); document.addEventListener("visibilitychange", sync);
    return () => { off(); io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, [film, paused, front]);
  // Phone: swipe sideways to turn the screens; up and down still scrolls the page.
  const from = useRef<{ x: number; y: number } | null>(null), swiped = useRef(false);
  const down = (e: React.PointerEvent) => { from.current = { x: e.clientX, y: e.clientY }; swiped.current = false; };
  const up = (e: React.PointerEvent) => {
    const a = from.current; from.current = null; if (!a || !phone()) return;
    const dx = e.clientX - a.x; if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(e.clientY - a.y) * 1.3) return;
    swiped.current = true; pool.current?.go(front + (dx < 0 ? 1 : -1));
  };
  const mouse = useRef(false); // pressed with a pointer: no keyboard frame is left on the clip after its film closes
  const press = (i: number) => { if (swiped.current) { swiped.current = false; return; } if (pool.current && i !== front) pool.current.go(i); else setFilm(i); };
  useEffect(() => { if (film !== null) dialog.current?.showModal(); }, [film]);
  const active = film === null ? null : FILMS[film];
  return (
    <section ref={root} className="hs" aria-labelledby="hs-title" data-live={live || undefined} onPointerDown={down} onPointerUp={up}>
      <picture><source media="(max-aspect-ratio:92/100)" srcSet={art + (flat ? "flat" : "still") + "-tall.webp"} /><img className="hs-still" src={art + (flat ? "flat" : "still") + "-wide.webp"} alt="" fetchPriority="high" /></picture>
      <canvas ref={stage} className="hs-stage" aria-hidden="true" />
      <h1 id="hs-title"><span>ยังไม่มีพอร์ต</span> <span>ยื่นมหาลัยปีนี้<em>ทันไหม?</em></span></h1>
      {FILMS.map((f, i) => <video key={f.id} className="hs-reel" data-src={art + f.id + ".mp4"} muted playsInline loop preload="none" aria-hidden="true" tabIndex={-1} />)}
      {FILMS.map((f, i) => <button key={f.id} type="button" className={"hs-clip hs-" + f.id} aria-label={`${i === front ? "ดูคลิปเต็ม" : "เลือกคลิป"} ${f.title} ${f.by}`} onClick={(e) => { mouse.current = e.detail > 0; press(i); }} />)}
      <div className="hs-say">
        <p><b>ทัน!</b> <span className="nw">เกรดไม่สวย ไม่เคยแข่ง ก็ติดมาแล้ว</span></p>
        <p className="hs-why">เพราะเอาผลงานจาก Hamster Hub ไปยื่น</p>
        <button type="button" className="hs-want" onClick={() => goTo("h26-courses", !calm())}>สมัครทำผลงาน</button>
      </div>
      <button type="button" className="hs-pause" aria-label={paused ? "เล่นภาพเคลื่อนไหวต่อ" : "หยุดภาพเคลื่อนไหว"} onClick={() => setPaused(!paused)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={paused ? "M6 3 21 12 6 21Z" : "M5 4h5v16H5zm9 0h5v16h-5z"} /></svg>
      </button>
      <dialog ref={dialog} className="hh-screen" aria-label={active?.title} onClose={() => { setFilm(null); if (mouse.current) (document.activeElement as HTMLElement | null)?.blur(); }} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        {active && <div>
          <div className="hh-bar"><strong>{active.title}</strong><span>{active.by}</span><button autoFocus type="button" aria-label="ปิดวิดีโอ" onClick={() => dialog.current?.close()}>×</button></div>
          <video key={active.full} src={active.full} poster={art + active.id + ".webp"} controls autoPlay playsInline aria-label={active.title} />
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
  <b>Event <em>Starts In</em></b>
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
