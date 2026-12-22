import type { Metadata } from "next";
import { AutoVideo } from "@/components/AutoVideo";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { MapFrame } from "@/components/MapFrame";
import { ClipStage } from "@/components/map/ClipStage";
import { Cuts, type Cut } from "@/components/home26/Cuts";
import { NextPin } from "@/components/home26/NextPin";
import { FirstGame } from "@/components/home26/FirstGame";
import { Story } from "@/components/home26/Story";
import { GAME_SHOW } from "@/lib/map";
import { COURSES, START } from "@/lib/pathway";
import { img, ROUTE } from "@/lib/site";
import { winCount } from "@/lib/works";
import "../map.css";
import "../home26.css";

export const metadata: Metadata = { robots: { index: false }, title: "Hamster Hub", description: "พาน้องฝึกทีละขั้น ไปกับเพื่อน จนมีผลงานไว้แข่ง ยื่นมหาลัย หรือทำขาย" };

// Home 2026, a trial beside the current home (app/page.tsx is untouched). Order from พี่ไอดิน's outline:
// banner and shortcuts > four ways to start > results (competitions, universities, works in real use) > how kids grow here > hope.
// Facts: lib/works.ts, HANDOFF section 6. Sample values are marked in lib/pathway.ts.
const SHORTCUTS: Cut[] = [
  { pic: "cs-make", label: "ลองฟรี", href: START("free") }, { pic: "cs-web", label: "เลือกคอร์ส", to: "h26-courses" },
  { pic: "cs-trophy", label: "งานแข่ง", to: "h26-compete" }, { pic: "cs-uni", label: "ติดมหาลัย", to: "h26-uni" },
  { pic: "cs-shop", label: "ผลงานที่ขายได้", to: "h26-real" }, { pic: "cs-play", label: "ลองทำเกม", to: "h26-try" },
];
const UNI: [string, number][] = [["สจล.", 24], ["มหิดล", 9], ["จุฬาฯ", 8], ["เกษตรฯ", 7]];
const PRINTS: [string, string, string][] = [
  ["photo-desk", "คอมเครื่องเดียว มุงกันหมด", "น้องๆ มุงดูหน้าจอแล้วหัวเราะ"], ["photo-camp", "แก๊งหน้ากากถุงขนม", "น้องๆ ใส่หน้ากากเล่นด้วยกัน"],
  ["photo-class", "ล้อมวงฟังพี่", "รุ่นพี่นั่งคุยกับน้องๆ ในห้อง"], ["photo-group", "ถ่ายรวมสักรูป", "น้องๆ ถ่ายรูปรวมกันบนเวที"], ["h26-ggj2", "แข่งทำเกม เสบียงพร้อม", "น้องๆ นั่งทำเกมในงาน Global Game Jam 2026"],
];
const STEPS = [
  ["กิจกรรม 3 วัน", "ลองทำ และรู้พื้นฐาน"], ["ทำผลงานตัวเอง", "มีภารกิจบอกทีละขั้น"],
  ["ตรวจให้ผ่านเกณฑ์", "รู้ว่าต้องแก้ตรงไหน"], ["เอาไปใช้จริง", "แข่ง ยื่นมหาลัย หรือขาย"],
];
const MR_CITY = "https://www.facebook.com/reel/2101813246917551";

export default function Home2026() {
  return (
    <main className="h26">
      <section className="h26-hero">
        <div className="h26-say">
          <h1><span>เด็กไทยทำเกม</span> <span>เว็บ แอปเองได้</span> <i>น้องก็ทำได้</i></h1>
          <p>Hamster Hub พาน้องฝึกทีละขั้น ไปกับเพื่อน จนมีผลงานไว้แข่ง ยื่นมหาลัย หรือทำขาย</p>
          <a className="h26-btn" href={START("free")}>ลองทำชิ้นแรก ฟรี</a>
          <small>เรียนออนไลน์ ไม่เคยเขียนโปรแกรมก็เริ่มได้</small>
        </div>
        <div className="h26-map mp-map" id="map">
          <p className="h26-maptip">แตะหมุด ดูผลงานน้องในจังหวัดคุณ</p>
          <MapFrame />
        </div>
      </section>

      <Cuts items={SHORTCUTS} />

      <section id="h26-courses" className="h26-sec">
        <h2>อยากสร้างอะไร เริ่มได้ 4 แบบ</h2>
        <div className="h26-courses">
          {COURSES.map((c) => (
            <a key={c.id} className="h26-c" data-id={c.id} href={START(c.id)} style={{ background: c.bg }}>
              <span className="h26-c-t">
                <em>{c.forWho}</em>
                <strong>{c.name}</strong>
                <span>{c.hook}</span>
                <span className="h26-c-p">{c.price.sample && <><span className="smp">{c.price.v}</span> · </>}<span className="smp">{c.length.v}</span></span>
                <b>{c.id === "free" ? "ดูว่าได้ลองอะไร" : `ดู ${c.name}`}</b>
              </span>
              <span className="h26-c-m" data-contain={c.contain || undefined}>
                {c.clip ? <AutoVideo src={c.clip} poster={c.pic} aria-hidden="true" /> : <img src={c.pic} alt="" loading="lazy" />}
                {c.picNote && <small>{c.picNote}</small>}
              </span>
            </a>
          ))}
        </div>
      </section>

      <section id="h26-compete" className="h26-sec">
        <Story />
        <h3>เพื่อนๆ ของไอดินก็ไม่แพ้กัน</h3>
        <div className="h26-won">
          <figure><AutoVideo src={img("hole-stressstrike.mp4")} poster={img("work-stressstrike.webp")} aria-label="คลิปเกม StressStrike" />
            <figcaption><strong>ชนะเลิศ OBEC</strong><span>เกมต่อยมวยของน้องวิน</span></figcaption></figure>
          <figure><img src={img("h26-ggj.webp")} alt="คนที่มาแข่งทำเกมในงาน Global Game Jam 2026 ถ่ายรูปรวมกัน" loading="lazy" />
            <figcaption><strong>ที่ 1 Global Game Jam 2026</strong><span>เกม Windy ของน้องวินดี้</span></figcaption></figure>
          <figure><img src={img("h26-timekeeper.webp")} alt="พี่มิคกี้กับภาพจากเกม Time Keeper" loading="lazy" />
            <figcaption><strong>ที่ 3 NSC 2025</strong><span>เกม Time Keeper ของพี่มิคกี้</span></figcaption></figure>
        </div>
        <p className="h26-more">รวมแล้ว {winCount} ผลงาน ติดอันดับ เข้ารอบชิง หรือได้รางวัล <a className="h26-link" href={ROUTE.works}>ดูรางวัลของน้องๆ</a></p>
        <h3 id="tgs">เกมที่น้องพาไปโชว์ใน Thailand Game Show</h3>
        <ClipStage works={GAME_SHOW} />
      </section>

      <section id="h26-uni" className="h26-sec">
        <h2><span>เราช่วยน้องทำผลงาน</span> <span>จนยื่นติดมหาลัย</span><span>แล้ว 48 คน</span></h2>
        <ul className="h26-uni">{UNI.map(([n, c]) => <li key={n}><span>{n}</span><strong>{c} คน</strong></li>)}</ul>
        <div className="h26-wall" tabIndex={0} role="group" aria-label="รูปรุ่นพี่ที่ติดมหาลัย เลื่อนดูได้">
          {Array.from({ length: 17 }, (_, i) => <img key={i} src={img(`dek69-${i + 1}.webp`)} alt={`รุ่นพี่ที่ติดมหาลัย คนที่ ${i + 1}`} loading="lazy" />)}
          <a href={ROUTE.works}><strong>อีก 31 คน</strong><span>ดูรุ่นพี่</span></a>
        </div>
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

      <section id="h26-how" className="h26-sec">
        <h2>เรียนกันแบบนี้แหละ</h2>
        <p className="h26-lead">งานพังก็หัวเราะ แล้วแก้ใหม่ ไม่มีใครดุ</p>
        <div className="h26-prints">
          {PRINTS.map(([pic, t, alt]) => <figure key={pic}><img src={img(`${pic}.webp`)} alt={alt} loading="lazy" /><figcaption>{t}</figcaption></figure>)}
        </div>
      </section>

      <section id="h26-try" className="h26-sec">
        <h2>ลองทำเกมแรก ตรงนี้เลย</h2>
        <p className="h26-lead">ไม่ต้องเขียนโปรแกรมเป็น แค่แตะ</p>
        <FirstGame />
        <h3><span>ในคอร์สก็ทำแบบนี้</span> <span>แค่งานใหญ่ขึ้นเรื่อยๆ</span></h3>
        <ol className="h26-path">{STEPS.map(([t, d], i) => <li key={t}><i>{i + 1}</i><strong>{t}</strong><span>{d}</span></li>)}</ol>
      </section>

      <section className="h26-sec h26-end"><NextPin /></section>
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
