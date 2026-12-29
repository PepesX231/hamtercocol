"use client";
import { useEffect, useRef, useState } from "react";
import { GAME_SHOW } from "@/lib/map";
import { afterLoader } from "@/lib/afterLoader";
import { goTo } from "./goTo";

const media = "/hamtercocol/next/home26/", art = media + "world/";
// The three clips floating in the sky (owner, 30 ธ.ค.): Mo's story in front, a game and an app from our students on the sides.
// src = the short silent cut that loops here, full = what opens with a click.
const FILMS = [
  { id: "mo", title: "เรื่องของโม", by: "จากไม่มีผลงาน จนได้เข้าวิศวะ", full: media + "mo-960.mp4" },
  { id: "reslash", title: "RE//SLASH", by: "ผลงานของน้องดินสอ", full: GAME_SHOW.find(g => g.id === "reslash")!.clip! },
  { id: "tripora", title: "TripOra", by: "ผลงานของน้องเตอร์", full: "/hamtercocol/map-app/projects/tripora/video.mp4" },
];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Premiere() {
  const [film, setFilm] = useState<number | null>(null), [paused, setPaused] = useState(false);
  const root = useRef<HTMLElement>(null), dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (calm()) setPaused(true); }, []);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("to") !== "h26-courses") return;
    const timer = window.setTimeout(() => goTo("h26-courses", false), 750);
    return () => clearTimeout(timer);
  }, []);
  // Everything here stops when the scene is off screen, the tab is hidden, a clip is open, or the visitor pauses it.
  useEffect(() => {
    const el = root.current!, clips = [...el.querySelectorAll<HTMLVideoElement>(".hs-clip video")];
    let seen = false;
    const sync = () => {
      const run = seen && !document.hidden && film === null && !paused;
      el.toggleAttribute("data-still", !run);
      clips.forEach(v => { if (!run) v.pause(); else { if (!v.src) v.src = v.dataset.src!; v.play().catch(() => {}); } });
    };
    const io = new IntersectionObserver(([e]) => { seen = e.intersectionRatio >= .12; sync(); }, { threshold: .12 });
    const off = afterLoader(() => io.observe(el)); document.addEventListener("visibilitychange", sync);
    return () => { off(); io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, [film, paused]);
  // The nearer a layer is, the more it follows the mouse (data-d = how far, in px). Runs only while it is still catching up.
  useEffect(() => {
    if (calm() || !matchMedia("(hover: hover)").matches) return;
    const el = root.current!, L = [...el.querySelectorAll<HTMLElement>("[data-d]")].map(n => [n, +n.dataset.d!] as const);
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const step = () => {
      x += (tx - x) * .07; y += (ty - y) * .07;
      L.forEach(([n, d]) => { n.style.translate = `${(-x * d).toFixed(2)}px ${(-y * d * .55).toFixed(2)}px`; });
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .002 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (!raf) raf = requestAnimationFrame(step); };
    el.addEventListener("pointermove", move, { passive: true });
    return () => { el.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => { if (film !== null) dialog.current?.showModal(); }, [film]);
  const active = film === null ? null : FILMS[film];
  return (
    <section ref={root} className="hs" aria-labelledby="hs-title">
      {/* Real sky, clouds and sea (dev/hero3d), then flat drawings of the mascots standing on 3D things, each layer moving on its own. */}
      <div className="hs-back" data-d="6"><picture><source media="(max-width:760px),(max-aspect-ratio:1/1)" srcSet={art + "sky-s.webp"} /><img src={art + "sky.webp"} alt="" fetchPriority="high" /></picture></div>
      <div className="hs-far" data-d="12"><img src={art + "cloud-1.webp"} alt="" /><img src={art + "cloud-2.webp"} alt="" /></div>
      <h1 id="hs-title"><span>อยากเข้ารอบพอร์ตปีนี้</span> <span>ยังไม่มีผลงาน ทันไหม!?</span></h1>
      <p className="hs-sub"><span className="nw">เกรดไม่สวย ผลงานแข่งไม่มี</span> <span className="nw">เด็กปีนี้ได้รอบพอร์ตเพียบ</span></p>
      {FILMS.map((f, i) => (
        <div key={f.id} className={"hs-at hs-" + f.id} data-d={i ? 18 : 26}>
          <button type="button" className="hs-clip" aria-label={`ดูคลิปเต็ม ${f.title} ${f.by}`} onClick={() => setFilm(i)}>
            <video data-src={art + f.id + ".mp4"} poster={art + f.id + ".webp"} muted playsInline loop preload="none" aria-hidden="true" />
            <span><b>{f.title}</b> {i > 0 && <i>ผลงานของ</i>}{f.by.replace("ผลงานของ", "")}</span>
            {i < 2 && <img className="hs-grey" src={art + "grey.webp"} alt="" />}
          </button>
        </div>))}
      <div className="hs-at hs-plane" data-d="40"><img src={art + "plane.webp"} alt="" /></div>
      <div className="hs-at hs-clock" data-d="46"><img src={art + "clock.webp"} alt="" /></div>
      <button type="button" className="hs-want" onClick={() => goTo("join", !calm())}>อยากทำบ้าง</button>
      <button type="button" className="hs-pause" aria-label={paused ? "เล่นภาพเคลื่อนไหวต่อ" : "หยุดภาพเคลื่อนไหว"} onClick={() => setPaused(!paused)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={paused ? "M6 3 21 12 6 21Z" : "M5 4h5v16H5zm9 0h5v16h-5z"} /></svg>
      </button>
      <dialog ref={dialog} className="hh-screen" aria-label={active?.title} onClose={() => setFilm(null)} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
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
