"use client";
import { useEffect, useRef, useState } from "react";
import { afterLoader } from "@/lib/afterLoader";
import { img } from "@/lib/site";
import { Arrow } from "./Arrow";
import { Exam } from "./Exam";
import { goTo } from "./goTo";

const media = "/hamtercocol/next/home26/", art = media + "world/";
// The first screen answers three things at a glance (31 ธ.ค., owner: "หน้าแรกคืออะไร มีไว้ทำไม"; เก้น: "สวยแต่ไม่สื่อ"): what Hamster Hub is for (the owner, 1 ม.ค.: to change Thai education, to grow children into the nation's future; said so that it moves, never as an offer) and where that starts (the line under it), that it is true (students
// whose own game is being played at their booth, a real photo with only the hall behind them taken away; they burst out of an exam sheet, which is the headline again without words), where to go (one button). The sea of the page below runs up round him (Sea.tsx), which is why one scrolls.
// No film plays here, so a phone has almost nothing to do; the films open from the white button.
const FILMS = [
  { name: "RE//SLASH", src: media + "reslash.mp4" },
  { name: "TripOra", src: media + "tripora.mp4" },
  { name: "ไอดิน", src: img("story-nsc.mp4") },
];
// the many first times one has here, one after another (owner, 1 ม.ค.); moved by css alone. Seven words: @keyframes hs-roll counts on it.
const FIRSTS = ["เกมแรก", "บั๊กแรก", "แอปแรก", "ทีมแรก", "เวทีแรก", "ถ้วยแรก", "พอร์ตแรก"];
// scraps of the sheet, flown off: real works of our students. [picture, left, top, width, turn, where it came from x, y] in % of the picture of the students
const BITS: [string, number, number, number, number, number, number][] = [
  ["game", -30, 73, 23, -8, 500, -60], ["app", -15, 55, 14, 9, 420, -40], ["craft", 83, -11, 17, 8, -130, 300], ["math", -8, -10, 21, -6, 260, 300],
  ["boxing", -50, 82, 19, 6, 600, -100], ["roadside", 54, -11, 15, -5, 30, 400], ["rolling", 89, 26, 12, 10, -250, 200],
];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Premiere() {
  const [open, setOpen] = useState(false), [live, setLive] = useState(false), [pick, setPick] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => afterLoader(() => setLive(true)), []);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("to") !== "h26-courses") return;
    const timer = window.setTimeout(() => goTo("h26-courses", false), 750);
    return () => clearTimeout(timer);
  }, []);
  const mouse = useRef(false); // pressed with a pointer: no keyboard frame is left on the button after the film closes
  useEffect(() => { if (open) dialog.current?.showModal(); }, [open]);
  return (
    <section className="hs" aria-labelledby="hs-title" data-live={live || undefined}>
      <Exam />
      <figure className="hs-kid">
        <picture><source media="(max-aspect-ratio:92/100)" srcSet={art + "burst-m.webp"} /><img className="hs-burst" src={art + "burst-l.webp"} width={1788} height={1740} alt="น้องๆ เปิดบูธให้คนลองเล่น RE//SLASH เกมที่ทำเอง" fetchPriority="high" draggable={false} /></picture>
        {BITS.map(([n, x, y, w, r, fx, fy]) => <img key={n} className={"hs-bit hs-" + n} src={art + `scrap-${n}.webp`} alt="" draggable={false} style={{ left: x + "%", top: y + "%", width: w + "%", rotate: r + "deg", "--fx": fx + "%", "--fy": fy + "%" } as React.CSSProperties} />)}
        {/* the second sentence, on a scrap of its own: what one learns by heart is in print, what one makes oneself is in one's own hand */}
        <figcaption><img src={art + "scrap-note.webp"} alt="" draggable={false} /><span>ที่นี่ไม่ได้ท่องจำอนาคต</span><b>แต่สร้างมันเอง</b></figcaption>
      </figure>
      <div className="hs-say">
        <h1 id="hs-title"><span>เด็กไทยเก่งกว่า</span> <span>ที่ข้อสอบวัดได้</span></h1>
        <p>Hamster Hub คือที่ของ<span className="hs-first"><span className="hh-sr">{FIRSTS.join(" ")}</span><span className="hs-roll" aria-hidden="true">{[...FIRSTS, FIRSTS[0]].map((w, i) => <b key={i}>{w}</b>)}</span></span></p>
        <div className="hs-do">
          <button type="button" className="hs-want" onClick={() => goTo("h26-courses", !calm())}>เริ่มเส้นทางของน้อง<Arrow /></button>
          <button type="button" className="hs-see" onClick={(e) => { mouse.current = e.detail > 0; setPick(0); setOpen(true); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3 21 12 6 21Z" /></svg>ดูคลิป</button>
        </div>
      </div>
      <dialog ref={dialog} className="hh-screen" aria-label="คลิปของนักเรียน" onClose={() => { setOpen(false); if (mouse.current) (document.activeElement as HTMLElement | null)?.blur(); }} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        {open && <div>
          <div className="hh-bar">{FILMS.map((f, i) => <button key={f.name} type="button" className="hh-pick" aria-pressed={i === pick} onClick={() => setPick(i)}>{f.name}</button>)}<button autoFocus type="button" className="hh-shut" aria-label="ปิดวิดีโอ" onClick={() => dialog.current?.close()}>×</button></div>
          <video key={pick} src={FILMS[pick].src} controls autoPlay playsInline loop aria-label={FILMS[pick].name} />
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
