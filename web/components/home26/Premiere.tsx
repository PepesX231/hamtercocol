"use client";
import { useEffect, useRef, useState } from "react";
import { afterLoader } from "@/lib/afterLoader";
import { Arrow } from "./Arrow";
import { goTo } from "./goTo";
import { startPool, type Pool } from "./pool";

const media = "/hamtercocol/next/home26/", art = media + "world/";
// Mo's story is the star of the first screen and plays to its end (owner, 31 ธ.ค.: "ชูคลิปของโมเป็นพิเศษ ... ให้คลิปเล่นจนจบเลย"); RE//SLASH and TripOra follow. The sea stands over the lens (pool.ts); a wave covers each change.
// Only his one sentence is on the wood ("ยังไม่มีพอร์ต ก็ยังยื่นมหาลัยปีนี้ทัน!?"). The small button carries the name of the film on screen and opens that one, with sound; the other two are in the same window.
// world/mo-story-* = the whole of mo.mp4 set for the window over the water, by dev/hero3d/tall/story.py; the short ones by tall.py. -m is for phones.
const FILMS = [
  { name: "เรื่องของโม", clip: "mo-story", full: "mo-960.mp4", poster: "mo.webp" },
  { name: "RE//SLASH", clip: "reslash", full: "reslash.mp4" },
  { name: "TripOra", clip: "tripora", full: "tripora.mp4" },
];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = () => innerWidth / innerHeight < .92;

export function Premiere() {
  const [open, setOpen] = useState(false), [paused, setPaused] = useState(false), [live, setLive] = useState(false), [flat, setFlat] = useState(false), [now, setNow] = useState(0), [pick, setPick] = useState(0);
  const root = useRef<HTMLElement>(null), dialog = useRef<HTMLDialogElement>(null), stage = useRef<HTMLCanvasElement>(null), board = useRef<HTMLDivElement>(null), reelA = useRef<HTMLVideoElement>(null), reelB = useRef<HTMLVideoElement>(null), show = useRef({ at: 0, b: false, run: false }), pool = useRef<Pool | null>(null);
  useEffect(() => { if (calm()) { setPaused(true); setFlat(true); } }, []); // no pause button (owner, 31 ธ.ค.: "มีปุ่มหยุดไว้ทำไร"): whoever asks the phone for less motion gets the still picture
  useEffect(() => {
    if (new URLSearchParams(location.search).get("to") !== "h26-courses") return;
    const timer = window.setTimeout(() => goTo("h26-courses", false), 750);
    return () => clearTimeout(timer);
  }, []);
  // The still picture behind the scene is the same place under water, before the camera comes up; without WebGL or with less motion (flat) it is the scene itself.
  useEffect(() => {
    const reels = [reelA.current!, reelB.current!], s = show.current;
    const load = (v: HTMLVideoElement, n: number) => { const f = FILMS[n % FILMS.length]; v.src = `${art}${f.clip}-${phone() ? "m" : "l"}.mp4`; };
    const film = () => reels[s.b ? 1 : 0];
    // the next film waits on its first picture; a short silent start is what makes an iPhone fetch it
    const ready = () => { const v = reels[s.b ? 0 : 1]; load(v, s.at + 1); v.play().then(() => { if (v !== film()) { v.pause(); v.currentTime = 0; } }).catch(() => {}); };
    const turn = () => { const old = film(), v = reels[s.b ? 0 : 1]; if (!s.run || v.readyState < 3) return; s.b = !s.b; s.at = (s.at + 1) % FILMS.length; v.play().catch(() => {}); old.pause(); setNow(s.at); delete v.dataset.next; delete old.dataset.next; if (s.at) setTimeout(ready, 900); else setTimeout(() => { old.removeAttribute("src"); old.load(); }, 900); };
    load(reels[0], 0); s.at = 0; s.b = false; // Mo's film is long: what follows it is fetched only when his story is nearly told
    const soon = (e: Event) => { const v = e.currentTarget as HTMLVideoElement; if (v === film() && s.at === 0 && v.duration - v.currentTime < 14 && !reels[s.b ? 0 : 1].dataset.next) { reels[s.b ? 0 : 1].dataset.next = "1"; ready(); } }; reels.forEach((v) => v.addEventListener("timeupdate", soon));
    pool.current = startPool(stage.current!, { art, film, reels, turn, calm: calm(), hero: root.current!, board: board.current!, onReady: () => setLive(true) });
    if (!pool.current) setFlat(true);
    return () => { reels.forEach((v) => v.removeEventListener("timeupdate", soon)); pool.current?.destroy(); pool.current = null; };
  }, []);
  // Everything here stops when the scene is off screen, the tab is hidden, the film is open.
  useEffect(() => {
    const el = root.current!, film = () => (show.current.b ? reelB : reelA).current!;
    let near = false;
    const sync = () => {
      const run = near && !document.hidden && !open && !paused;
      show.current.run = run; pool.current?.run(run);
      if (run) film().play().catch(() => {}); else film().pause();
    };
    const io = new IntersectionObserver(([e]) => { near = e.intersectionRatio > .14; sync(); }, { threshold: [0, .15] }); // nearly gone is gone: the page below needs the phone for itself
    const off = afterLoader(() => io.observe(el)); document.addEventListener("visibilitychange", sync);
    const touch = () => { if (show.current.run && film().paused) film().play().catch(() => {}); }; addEventListener("touchend", touch, { passive: true }); // a phone that saves power starts films only on a touch
    return () => { removeEventListener("touchend", touch); off(); io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, [open, paused]);
  const from = useRef(0); // the big window goes on with Mo's story where the first screen is, now with sound: both files run to the same clock (near the end it begins again)
  const mouse = useRef(false); // pressed with a pointer: no keyboard frame is left on the button after the film closes
  useEffect(() => { if (open) dialog.current?.showModal(); }, [open]);
  const pic = art + (flat ? "flat" : "still");
  return (
    <section ref={root} className="hs" aria-labelledby="hs-title" data-live={live || undefined}>
      <picture><source media="(max-aspect-ratio:92/100)" srcSet={pic + "-tall.webp"} /><img className="hs-still" src={pic + "-wide.webp"} alt="" fetchPriority="high" /></picture>
      <canvas ref={stage} className="hs-stage" aria-hidden="true" />
      {[reelA, reelB].map((r, i) => <video key={i} ref={r} className="hs-reel" muted playsInline loop preload="none" aria-hidden="true" tabIndex={-1} />)}
      <div ref={board} className="hs-board">
        <h1 id="hs-title"><span>ยังไม่มีพอร์ต</span> <span>ก็ยังยื่นมหาลัยปีนี้<em>ทัน!?</em></span></h1>
      </div>
      <div className="hs-do">
        <button type="button" className="hs-want" onClick={() => goTo("h26-courses", !calm())}>เริ่มเส้นทางของน้อง<Arrow /></button>
        <button type="button" className="hs-see" aria-label={"ดูคลิป " + FILMS[now].name} onClick={(e) => { mouse.current = e.detail > 0; setPick(now); from.current = now ? 0 : (show.current.b ? reelB : reelA).current!.currentTime; setOpen(true); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3 21 12 6 21Z" /></svg><span key={now}>{FILMS[now].name}</span></button>
      </div>
      <dialog ref={dialog} className="hh-screen" aria-label="คลิปของนักเรียน" onClose={() => { setOpen(false); if (mouse.current) (document.activeElement as HTMLElement | null)?.blur(); }} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        {open && <div>
          <div className="hh-bar">{FILMS.map((f, i) => <button key={f.name} type="button" className="hh-pick" aria-pressed={i === pick} onClick={() => { from.current = 0; setPick(i); }}>{f.name}</button>)}<button autoFocus type="button" className="hh-shut" aria-label="ปิดวิดีโอ" onClick={() => dialog.current?.close()}>×</button></div>
          <video key={pick} src={media + FILMS[pick].full} poster={FILMS[pick].poster && art + FILMS[pick].poster} controls autoPlay playsInline loop={pick > 0} onLoadedMetadata={(e) => { const t = from.current; from.current = 0; if (t > 3 && t < 120) e.currentTarget.currentTime = t; }} aria-label={FILMS[pick].name} />
        </div>}
      </dialog>
    </section>
  );
}

const BANNERS = [
 {src:"dekday-site/banner.html",href:"https://www.hamsterhub.co/dekday",label:"วันเด็ก 2570 ไปล่าสมบัติกัน สมัครฟรี",
 trim:"#top .wb,#top .btn{border-radius:0!important}#top .btn{border:3px solid #332b63;box-shadow:0 6px 0 #332b63;color:#2b2358}#bar,#bub,#diver,.hc,.cl.c1{display:none!important}.hx{padding-top:44px!important}@media(max-width:760px){#top{height:100vh!important;min-height:0!important}.do{display:none!important}.hx{padding-top:18px!important}.hx .ev{font-size:17px}.hook,.wb{margin-bottom:10px!important}.wb{padding-block:6px!important}.hx .btn{padding-block:8px!important;min-height:0!important}}"}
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
