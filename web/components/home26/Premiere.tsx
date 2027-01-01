"use client";
import { useEffect, useRef, useState } from "react";
import { afterLoader } from "@/lib/afterLoader";
import { img } from "@/lib/site";
import { Arrow } from "./Arrow";
import { Exam } from "./Exam";
import { goTo } from "./goTo";

const media = "/hamtercocol/next/home26/", art = media + "world/";
// The first screen answers three things at a glance (31 ธ.ค., owner: "หน้าแรกคืออะไร มีไว้ทำไม"; เก้น: "สวยแต่ไม่สื่อ"): what Hamster Hub is for (the owner, 1 ม.ค.: to change Thai education, to grow children into the nation's future; said so that it moves, never as an offer) and where that starts (the line under it), that it is true (students
// whose own game is being played at their booth, the real photo cut out with everything they wear and stand at; an exam sheet is torn open, and behind them play the works of our students: the headline again, without words), where to go (one button). The sea of the page below runs up round him (Sea.tsx), which is why one scrolls.
// One silent film of four works cut together (works-l/m.mp4) plays inside the tear and rests when it is out of sight; the single films open from the white button.
const FILMS = [
  { name: "RE//SLASH", src: media + "reslash.mp4" },
  { name: "TripOra", src: media + "tripora.mp4" },
  { name: "ไอดิน", src: img("story-nsc.mp4") },
  { name: "Apocalypis", src: media + "apocalypis.mp4" },
];
// the many first times one has here, one after another (owner, 1 ม.ค.); moved by css alone. Seven words: @keyframes hs-roll counts on it.
const FIRSTS = ["เกมแรก", "เว็บแรก", "แอปแรก", "ทีมแรก", "เวทีแรก", "ถ้วยแรก", "พอร์ตแรก"];
// Pasted round the tear the way the first paper version did it (owner, 1 ม.ค.: "อันเก่า เขาแปะได้ลงตัวดี"; and "มีหลายคนที่ได้รางวัลระดับประเทศ ไม่ใช่แค่ไอดิน ... ผลงาน เวที สถานที่ ผู้คน port"): straight scissor cuts, a large one with a small one on its shoulder, air between the pairs, all the way round and behind the students. Real photos and works only (dev/hero-kid/paper/cut.py).
// The certificate in Idin's hand is a royal one: nothing may cover or cut it.
const ROUND: [string, number, number, string][] = [
  ["class", 484, 282, "บรรยากาศในห้องเรียน"], ["stage", 658, 464, "น้องๆ บนเวที Rising Star Student"], ["strike", 464, 288, "เกม StressStrike"], ["port", 720, 423, "เล่มพอร์ตของรุ่นพี่ที่ติดลาดกระบัง จุฬาฯ และเกษตรฯ"], ["alien", 464, 302, "เกม RE//SLASH"],
  ["mit", 684, 471, "ทีมชนะเลิศ AI and Robotics Hackathon 2026"], ["idin", 464, 600, "น้องไอดินถือถ้วยรางวัลและเกียรติบัตร NSC 2025"], ["frog", 324, 269, "แอปที่น้องทำ"], ["crowd", 524, 300, "น้องๆ กับทีมในวันกิจกรรม"], ["slap", 364, 315, "เกม Slap Shots"], ["road", 444, 367, "เกมเชียงราย KMITL"],
];
const HOLE = "polygon(6.4% 56.5%,7.5% 53.4%,9.0% 50.7%,10.4% 47.9%,11.8% 45.0%,13.0% 42.1%,14.5% 39.3%,16.1% 36.7%,17.6% 34.1%,19.1% 31.4%,20.8% 28.8%,22.0% 26.7%,23.2% 24.7%,24.2% 22.3%,25.4% 20.2%,26.7% 18.3%,28.4% 16.8%,29.8% 14.9%,30.7% 12.5%,32.3% 10.9%,33.8% 9.2%,36.0% 8.1%,38.2% 7.1%,40.3% 5.7%,42.6% 5.2%,44.9% 4.6%,47.2% 4.2%,49.5% 3.7%,51.7% 2.8%,54.0% 2.6%,56.3% 2.1%,58.4% 3.0%,60.5% 4.0%,62.7% 4.7%,64.6% 6.4%,66.5% 7.7%,68.6% 8.9%,70.6% 10.1%,72.6% 11.2%,74.5% 12.9%,76.4% 14.4%,78.3% 15.1%,80.3% 15.8%,82.0% 17.1%,83.7% 18.4%,85.5% 19.7%,87.2% 20.8%,89.0% 22.0%,90.7% 23.4%,92.4% 24.8%,94.0% 26.2%,95.1% 28.5%,96.4% 30.6%,97.6% 32.9%,98.6% 35.2%,99.4% 37.7%,100.2% 40.2%,101.1% 42.6%,102.0% 45.0%,102.7% 47.6%,103.5% 50.1%,104.0% 52.5%,104.7% 54.9%,105.4% 57.3%,106.2% 59.6%,106.8% 62.0%,107.3% 64.5%,107.2% 67.2%,107.6% 69.6%,108.2% 72.1%,108.2% 74.7%,108.3% 76.9%,108.6% 79.1%,109.1% 81.4%,109.1% 83.6%,109.3% 85.9%,109.2% 88.1%,109.0% 90.4%,109.4% 92.6%,109.2% 94.9%,108.8% 97.2%,108.2% 100.1%,107.4% 103.0%,107.1% 106.2%,106.8% 109.3%,105.8% 112.1%,105.5% 115.2%,104.6% 118.1%,103.8% 121.0%,102.9% 123.8%,101.9% 126.6%,100.5% 129.0%,99.0% 131.2%,97.7% 133.6%,96.6% 136.3%,95.0% 138.4%,93.5% 140.6%,92.0% 142.8%,89.8% 144.3%,88.6% 146.8%,86.8% 148.7%,84.7% 150.3%,82.7% 152.1%,80.5% 153.8%,78.3% 155.2%,76.3% 157.2%,74.2% 158.7%,71.9% 160.0%,69.6% 161.1%,67.3% 162.3%,65.0% 163.5%,63.1% 163.4%,61.3% 163.2%,59.4% 163.5%,57.5% 163.7%,55.6% 163.4%,53.7% 163.1%,51.9% 162.9%,50.0% 162.2%,48.2% 161.4%,46.4% 160.6%,44.8% 160.1%,43.1% 159.8%,41.5% 159.3%,40.0% 158.6%,38.4% 157.9%,36.9% 157.1%,35.4% 156.2%,33.9% 155.4%,32.4% 154.5%,30.9% 153.5%,28.9% 151.6%,26.9% 149.8%,25.1% 147.7%,23.5% 145.2%,21.5% 143.4%,19.8% 141.0%,18.3% 138.5%,16.3% 136.6%,14.7% 134.2%,13.2% 131.7%,12.3% 129.0%,11.3% 126.4%,10.6% 123.7%,9.6% 121.1%,8.9% 118.4%,8.4% 115.6%,7.5% 112.9%,7.1% 110.1%,6.8% 107.2%,6.1% 104.4%,5.8% 102.3%,5.5% 100.2%,5.2% 98.1%,4.6% 96.1%,4.2% 94.0%,4.0% 91.9%,4.2% 89.7%,4.3% 87.5%,4.1% 85.4%,3.9% 83.3%,4.0% 80.5%,3.8% 77.8%,3.8% 75.1%,4.1% 72.4%,4.8% 69.8%,5.0% 67.1%,5.3% 64.4%,5.8% 61.8%,6.1% 59.1%)";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Premiere() {
  const [open, setOpen] = useState(false), [live, setLive] = useState(false), [pick, setPick] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null), film = useRef<HTMLVideoElement>(null);
  useEffect(() => afterLoader(() => setLive(true)), []);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("to") !== "h26-courses") return;
    const timer = window.setTimeout(() => goTo("h26-courses", false), 750);
    return () => clearTimeout(timer);
  }, []);
  const mouse = useRef(false); // pressed with a pointer: no keyboard frame is left on the button after the film closes
  // the film in the tear: fetched after the page stands, plays only while it is seen and no other film is open
  useEffect(() => {
    const v = film.current;
    if (!live || !v || calm()) return;
    v.src = art + (matchMedia("(max-aspect-ratio:92/100)").matches ? "works-m.mp4" : "works-l.mp4");
    return () => v.removeAttribute("src");
  }, [live]);
  useEffect(() => {
    const v = film.current;
    if (!live || open || !v || calm()) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    io.observe(v);
    return () => { io.disconnect(); v.pause(); };
  }, [live, open]);
  useEffect(() => { if (open) dialog.current?.showModal(); }, [open]);
  return (
    <section className="hs" aria-labelledby="hs-title" data-live={live || undefined}>
      <Exam />
      <figure className="hs-kid">
        <div className="hs-tear">
          <div className="hs-film" style={{ clipPath: HOLE }}><picture><source media="(max-aspect-ratio:92/100)" srcSet={art + "works-m.webp"} /><img src={art + "works-l.webp"} alt="" draggable={false} /></picture><video ref={film} muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} /></div>
          <picture><source media="(max-aspect-ratio:92/100)" srcSet={art + "burst-m.webp"} /><img className="hs-burst" src={art + "burst-l.webp"} width={1788} height={1740} alt="" draggable={false} /></picture>
        </div>
        {ROUND.map(([n, w, h, alt]) => <img key={n} className={`hs-bit hs-r-${n}`} src={art + (n === "port" ? "scrap-" : "cut-") + n + ".webp"} width={w} height={h} alt={alt} draggable={false} />)}
        <picture><source media="(max-aspect-ratio:92/100)" srcSet={art + "kids-m.webp"} /><img className="hs-burst hs-kids" src={art + "kids-l.webp"} width={1788} height={1740} alt="น้องๆ เปิดบูธให้คนลองเล่น RE//SLASH เกมที่ทำเอง" fetchPriority="high" draggable={false} /></picture>
        {/* the label of the pictures: whose place this is */}
        <figcaption><img src={art + "scrap-note.webp"} alt="" draggable={false} /><span>Hamster Hub คือที่ของ</span><span className="hs-first"><span className="hh-sr">{FIRSTS.join(" ")}</span><span className="hs-roll" aria-hidden="true">{[...FIRSTS, FIRSTS[0]].map((w, i) => <b key={i}>{w}</b>)}</span></span></figcaption>
      </figure>
      <div className="hs-say">
        <h1 id="hs-title"><span>เด็กไทย<em>เก่งกว่า<svg viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 15C60 6 150 4 294 9C210 11 120 15 62 22" /></svg></em></span> <span>ที่ข้อสอบวัดได้</span></h1>
        <p>ที่นี่ไม่ได้ท่องจำอนาคต <b>แต่สร้างมันเอง</b></p>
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
 {src:"dekday-site/banner.html",href:"https://www.hamsterhub.co/dekday",label:"วันเด็ก 2570 ไปล่าสมบัติกัน อายุต่ำกว่า 20 ปี สมัครฟรี",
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
 const far=left===null||left>=172800, units=far?["วัน","ชั่วโมง","นาที"]:["ชั่วโมง","นาที","วินาที"]; // nobody counts eight days in hours
 const values=left===null?[]:far?[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60]:[Math.floor(left/3600),Math.floor(left/60)%60,left%60];
 return <div className="hh-clock">
  <b><em>เริ่มในอีก</em></b>
  <div role="timer">{units.map((unit,i)=><span key={unit}><strong>{values[i]===undefined?"--":far&&!i?values[i]:String(values[i]).padStart(2,"0")}<small>{unit}</small></strong></span>)}</div>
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
