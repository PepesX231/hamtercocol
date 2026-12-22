import type { Metadata } from "next";
import { AutoVideo } from "@/components/AutoVideo";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { HeroStage } from "@/components/home26/HeroStage";
import { Menu } from "@/components/home26/Menu";
import { NextPin } from "@/components/home26/NextPin";
import { Paths } from "@/components/home26/Paths";
import { Slides } from "@/components/home26/Slides";
import { Told } from "@/components/home26/Told";
import { img, ROUTE } from "@/lib/site";
import { winCount } from "@/lib/works";
import "../map.css";
import "../home26.css";

export const metadata: Metadata = { robots: { index: false }, title: "Hamster Hub", description: "พาน้องฝึกทีละขั้น ไปกับเพื่อน จนมีผลงานไว้แข่ง ยื่นมหาลัย หรือทำขาย" };

// Home 2026, a trial beside the current home (app/page.tsx is untouched). Order from พี่ไอดิน's outline:
// banner and shortcuts > Paths to pick > results (competitions, universities, works in real use) > how kids grow here > hope.
// Facts: lib/works.ts, HANDOFF section 6. Sample values are marked in lib/pathway.ts.
// Layout: wire/ (the grey wireframe). Every section fits one screen; what does not fit is behind the row's next button.
const PRINTS: [string, string, string][] = [
  ["photo-desk", "คอมเครื่องเดียว มุงกันหมด", "น้องๆ มุงดูหน้าจอแล้วหัวเราะ"], ["photo-camp", "แก๊งหน้ากากถุงขนม", "น้องๆ ใส่หน้ากากเล่นด้วยกัน"],
  ["photo-group", "ถ่ายรวมสักรูป", "น้องๆ ถ่ายรูปรวมกันบนเวที"], ["h26-ggj2", "แข่งทำเกม เสบียงพร้อม", "น้องๆ นั่งทำเกมในงาน Global Game Jam 2026"],
];
// posters in an order that mixes the universities
const WALL = [6, 13, 1, 11, 9, 14, 5, 7, 16, 2, 12, 8, 15, 4, 10, 17, 3];
const WON: [string, string, string, string][] = [
  ["win-bbl-1", "ชนะเลิศแข่งทำเกมด้วย AI", "งาน AI & Robotics Hackathon 2026 ของธนาคารกรุงเทพ และ MIT Media Lab", "น้องๆ ขึ้นเวทีรับป้าย Winner"],
  ["win-bbl-3", "ที่ 3 ในงานเดียวกัน", "อีกทีมของเรา ก็ได้ขึ้นเวทีด้วย", "น้องๆ ขึ้นเวทีรับป้าย 2nd Runner-up"],
  ["win-depa", "รางวัล Rising Star Student", "งาน Game Talent Showcase 5 ของ depa", "น้องๆ รับรางวัล Rising Star Student บนเวที"],
];
const STEPS: [string, string, string][] = [
  ["cs-play", "ลอง", "เริ่มจาก Path ทดลอง เรียนฟรี"], ["cs-make", "ทำ", "รับเควสทีละด่าน ติดตรงไหนถามเทรนเนอร์ได้"],
  ["cs-web", "ตรวจ", "คนที่สร้าง Path ตรวจให้ ยังไม่ผ่านก็แก้แล้วส่งใหม่"], ["cs-trophy", "โชว์", "เอาผลงานไปแข่ง ยื่นมหาลัย หรือทำขาย"],
];
const MR_CITY = "https://www.facebook.com/reel/2101813246917551";

export default function Home2026() {
  return (
    <main className="h26 h26-home">
      <Menu />
      <HeroStage />

      <section id="h26-courses" className="h26-sec">
        <h2>อยากทำอันไหนก่อน</h2>
        <p className="h26-lead">1 Path ได้ผลงาน 1 ชิ้น เลือกอันไหนก่อนก็ได้</p>
        <Paths />
      </section>

      <section id="h26-compete" className="h26-sec">
        <Slides kind="won" title="งานแข่ง" lead={<>{winCount} ผลงาน ติดอันดับ เข้ารอบชิง หรือได้รางวัล <a className="h26-link" href={ROUTE.works}>ดูรางวัลของน้องๆ</a></>}>
          <Told />
          {WON.map(([pic, t, d, alt]) => <figure key={pic}><img src={img(`${pic}.webp`)} alt={alt} loading="lazy" /><figcaption><strong>{t}</strong><span>{d}</span></figcaption></figure>)}
          <figure><AutoVideo src={img("afo-potato.mp4")} poster={img("afo-potato.webp")} aria-label="คลิปเกม Potatogame ของน้องธาม" />
            <figcaption><strong>ไปโชว์ที่ Thailand Game Show</strong><span>งานเกมที่คนมากว่า 2 แสนคน มีเกม Potatogame ของน้องธามด้วย</span></figcaption></figure>
        </Slides>
      </section>

      <section id="h26-uni" className="h26-sec">
        <Slides kind="uni" title="ติดมหาลัยแล้ว 48 คน" lead={"สจล.\u00a024\u00a0คน มหิดล\u00a09\u00a0คน จุฬาฯ\u00a08\u00a0คน เกษตรฯ\u00a07\u00a0คน"}>
          {[...WALL.map((n) => <img key={n} src={img(`dek69-${n}.webp`)} alt={`รุ่นพี่ที่ติดมหาลัย คนที่ ${n}`} loading="lazy" />),
            <a key="more" href={ROUTE.works}><strong>อีก 31 คน</strong><span>ดูรุ่นพี่</span></a>]}
        </Slides>
      </section>

      <section id="h26-real" className="h26-sec">
        <Slides kind="big" title="มีคนใช้จริง ได้เงินจริง">
          <figure><span className="h26-city"><img src={img("real-0.webp")} alt="" loading="lazy" /></span>
            <figcaption><strong>สวนสัตว์สงขลา ซื้อไปแล้ว</strong><span>เกม Mr. City</span><a className="h26-btn" href={MR_CITY} target="_blank" rel="noopener">ดูคลิปเกมนี้</a></figcaption></figure>
          <figure><AutoVideo src={img("h26-apocalypis.mp4")} poster={img("h26-apocalypis.webp")} aria-label="คลิปเกม Apocalypis Building" />
            <figcaption><strong>เงินรางวัล 200,000 บาท</strong><span>เกม Apocalypis Building ของน้องฟาร์ จากงาน depa 2026</span></figcaption></figure>
          <figure><AutoVideo src={img("h26-phcmap.mp4")} poster={img("w-hmap.webp")} aria-label="คลิป PHC Map" />
            <figcaption><strong>เด็กใช้เรียนแล้ว 1,000 กว่าคน</strong><span>PHC Map เกมสอนเขียนโปรแกรม</span></figcaption></figure>
        </Slides>
      </section>

      {/* how kids grow here: the place in pictures, then the process, one word per step */}
      <section id="h26-how" className="h26-sec">
        <h2>เรียนกันแบบนี้แหละ</h2>
        <div className="h26-prints">
          {PRINTS.map(([pic, t, alt]) => <figure key={pic}><img src={img(`${pic}.webp`)} alt={alt} loading="lazy" /><figcaption>{t}</figcaption></figure>)}
        </div>
        <ol className="h26-four">{STEPS.map(([pic, w, d]) => <li key={w}><img src={img(`${pic}.webp`)} alt="" loading="lazy" /><strong>{w}</strong><span>{d}</span></li>)}</ol>
      </section>

      <section className="h26-sec h26-end"><NextPin /></section>
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
