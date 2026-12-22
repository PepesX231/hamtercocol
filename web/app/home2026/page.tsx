import type { Metadata } from "next";
import { AutoVideo } from "@/components/AutoVideo";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { D20 } from "@/components/HomeMap";
import { Guide } from "@/components/map/Guide";
import { HeroStage } from "@/components/home26/HeroStage";
import { ClipStage } from "@/components/map/ClipStage";
import { NextPin } from "@/components/home26/NextPin";
import { Panels } from "@/components/home26/Panels";
import { Story } from "@/components/home26/Story";
import { GAME_SHOW, SECTIONS } from "@/lib/map";
import { COURSES, START } from "@/lib/pathway";
import { img, ROUTE } from "@/lib/site";
import { winCount } from "@/lib/works";
import "../map.css";
import "../home26.css";

export const metadata: Metadata = { robots: { index: false }, title: "Hamster Hub", description: "พาน้องฝึกทีละขั้น ไปกับเพื่อน จนมีผลงานไว้แข่ง ยื่นมหาลัย หรือทำขาย" };

// Home 2026, a trial beside the current home (app/page.tsx is untouched). Order from พี่ไอดิน's outline:
// banner and shortcuts > four ways to start > results (competitions, universities, works in real use) > how kids grow here > hope.
// Facts: lib/works.ts, HANDOFF section 6. Sample values are marked in lib/pathway.ts.
const UNI: [string, number][] = [["สจล.", 24], ["มหิดล", 9], ["จุฬาฯ", 8], ["เกษตรฯ", 7]];
const PRINTS: [string, string, string][] = [
  ["photo-desk", "คอมเครื่องเดียว มุงกันหมด", "น้องๆ มุงดูหน้าจอแล้วหัวเราะ"], ["photo-camp", "แก๊งหน้ากากถุงขนม", "น้องๆ ใส่หน้ากากเล่นด้วยกัน"],
  ["photo-group", "ถ่ายรวมสักรูป", "น้องๆ ถ่ายรูปรวมกันบนเวที"], ["h26-ggj2", "แข่งทำเกม เสบียงพร้อม", "น้องๆ นั่งทำเกมในงาน Global Game Jam 2026"],
];
// posters in an order that mixes the universities
const WALL = [6, 13, 1, 11, 9, 14, 5, 7, 16, 2, 12, 8, 15, 4, 10, 17, 3];
const WON: [string, string, string, string][] = [
  ["win-bbl-1", "ชนะเลิศ", "แข่งทำเกมด้วย AI งาน AI & Robotics Hackathon 2026 ของธนาคารกรุงเทพ และ MIT Media Lab", "น้องๆ ขึ้นเวทีรับป้าย Winner"],
  ["win-bbl-3", "ที่ 3", "อีกทีมของเรา ในงานเดียวกัน", "น้องๆ ขึ้นเวทีรับป้าย 2nd Runner-up"],
  ["win-depa", "Rising Star", "รางวัลนักเรียน งาน Game Talent Showcase 2026 ของ depa", "น้องๆ รับรางวัล Rising Star Student บนเวที"],
];
const MR_CITY = "https://www.facebook.com/reel/2101813246917551";

export default function Home2026() {
  return (
    <main className="h26">
      <HeroStage />

      <section id="h26-courses" className="h26-sec">
        <h2>เริ่มเล็กๆ แล้วทำใหญ่ขึ้น</h2>
        <div className="h26-ladder">
          {COURSES.map((c) => (
            <a key={c.id} data-id={c.id} href={START(c.id)}>
              <img src={c.pic} alt={c.picNote} loading="lazy" style={c.contain ? { background: c.bg } : undefined} />
              <span style={{ background: c.bg }}>
                <strong>{c.name}</strong>
                <em>{c.makes}</em>
                <b className={c.price.sample ? "smp" : undefined}>{c.price.v}</b>
              </span>
            </a>
          ))}
        </div>
        <p className="h26-ladnote">รูปบอกขนาดงานที่จะได้ทำ เป็นผลงานจริงของน้องๆ แต่ไม่ได้มาจากคอร์สเหล่านี้</p>
      </section>

      <section id="h26-compete" className="h26-sec">
        <Story />
        <div className="h26-won">
          {WON.map(([pic, t, d, alt]) => <figure key={pic}><img src={img(`${pic}.webp`)} alt={alt} loading="lazy" /><figcaption><strong>{t}</strong><span>{d}</span></figcaption></figure>)}
        </div>
        <p className="h26-more">รวมแล้ว {winCount} ผลงาน ติดอันดับ เข้ารอบชิง หรือได้รางวัล <a className="h26-link" href={ROUTE.works}>ดูรางวัลของน้องๆ</a></p>
      </section>

      {/* the current home's own Thailand Game Show block, logo and all (owner, 22 ธ.ค.) */}
      <section id="tgs" className="mp-sec h26-tgs" aria-labelledby="tgs-h">
        <h2 id="tgs-h" className="mp-h" aria-label={SECTIONS.tgs}><span aria-hidden="true">Thailand Game Sh<D20 />w</span></h2>
        <Guide at="tgs" label={SECTIONS.tgs} text={"งานเกมระดับนานาชาติ คนมากว่า 2\u00a0แสน\u2060คน เกมของน้องๆ เราก็ได้ไปโชว์!"} />
        <ClipStage works={GAME_SHOW} />
      </section>

      <section id="h26-uni" className="h26-sec">
        <h2 className="h26-one">ติดมหาลัย</h2>
        <p className="h26-onesub">48 คน ยื่นด้วยผลงานที่ทำกับเรา</p>
        <div className="h26-wall" tabIndex={0} role="group" aria-label="รูปรุ่นพี่ที่ติดมหาลัย เลื่อนดูได้">
          {WALL.map((n) => <img key={n} src={img(`dek69-${n}.webp`)} alt={`รุ่นพี่ที่ติดมหาลัย คนที่ ${n}`} loading="lazy" />)}
          <a href={ROUTE.works}><strong>อีก 31 คน</strong><span>ดูรุ่นพี่</span></a>
        </div>
        <ul className="h26-uni">{UNI.map(([n, c]) => <li key={n}><strong>{n}</strong> {c} คน</li>)}</ul>
      </section>

      <section id="h26-real" className="h26-sec h26-real">
        <h2><span>งานของน้อง</span> <span>มีคนใช้จริง ได้เงินจริง</span></h2>
        <a className="h26-city" href={MR_CITY} target="_blank" rel="noopener">
          <span><em>เกม Mr. City</em><strong>สวนสัตว์สงขลา ซื้อไปแล้ว</strong><b>ดูคลิปเกมนี้</b></span>
          <img src={img("real-0.webp")} alt="" loading="lazy" />
        </a>
        <div className="h26-two">
          <figure><AutoVideo src={img("h26-apocalypis.mp4")} poster={img("h26-apocalypis.webp")} aria-label="คลิปเกม Apocalypis Building" />
            <figcaption><strong>200,000 บาท</strong><span>เงินรางวัลจาก depa 2026 เกม Apocalypis Building ของน้องฟาร์</span></figcaption></figure>
          <figure><AutoVideo src={img("h26-phcmap.mp4")} poster={img("w-hmap.webp")} aria-label="คลิป PHC Map" />
            <figcaption><strong>1,000 กว่าคน</strong><span>เด็กที่ได้เรียนเขียนโปรแกรมจาก PHC Map</span></figcaption></figure>
        </div>
      </section>

      {/* how kids grow here (owner, 22 ธ.ค.): the place in pictures, then the process, one word per step */}
      <section id="h26-how" className="h26-sec">
        <h2>เรียนกันแบบนี้แหละ</h2>
        <p className="h26-lead">ทำด้วยกัน ขำด้วยกัน แล้วไปแข่งด้วยกัน</p>
        <div className="h26-prints">
          {PRINTS.map(([pic, t, alt]) => <figure key={pic}><img src={img(`${pic}.webp`)} alt={alt} loading="lazy" /><figcaption>{t}</figcaption></figure>)}
        </div>
      </section>

      <section id="h26-steps" className="h26-sec">
        <h2><span>4 ขั้น</span> <span>จนมีผลงานของตัวเอง</span></h2>
        <Panels />
      </section>

      <section className="h26-sec h26-end"><NextPin /></section>
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
