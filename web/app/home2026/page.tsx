import type { Metadata } from "next";
import { AutoVideo } from "@/components/AutoVideo";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { D20 } from "@/components/HomeMap";
import { Guide } from "@/components/map/Guide";
import { HeroStage } from "@/components/home26/HeroStage";
import { ClipStage } from "@/components/map/ClipStage";
import { Cuts, type Cut } from "@/components/home26/Cuts";
import { NextPin } from "@/components/home26/NextPin";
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
const SHORTCUTS: Cut[] = [
  { pic: "cs-make", label: "ลองฟรี", href: START("free") }, { pic: "cs-web", label: "เลือกคอร์ส", to: "h26-courses" },
  { pic: "cs-trophy", label: "งานแข่ง", to: "h26-compete" }, { pic: "cs-uni", label: "ติดมหาลัย", to: "h26-uni" },
  { pic: "cs-shop", label: "ผลงานที่ขายได้", to: "h26-real" }, { pic: "cs-play", label: "เรียนยังไง", to: "h26-how" },
];
const UNI: [string, number][] = [["สจล.", 24], ["มหิดล", 9], ["จุฬาฯ", 8], ["เกษตรฯ", 7]];
const PRINTS: [string, string, string][] = [
  ["photo-desk", "คอมเครื่องเดียว มุงกันหมด", "น้องๆ มุงดูหน้าจอแล้วหัวเราะ"], ["photo-camp", "แก๊งหน้ากากถุงขนม", "น้องๆ ใส่หน้ากากเล่นด้วยกัน"],
  ["photo-group", "ถ่ายรวมสักรูป", "น้องๆ ถ่ายรูปรวมกันบนเวที"], ["h26-ggj2", "แข่งทำเกม เสบียงพร้อม", "น้องๆ นั่งทำเกมในงาน Global Game Jam 2026"],
];
const MR_CITY = "https://www.facebook.com/reel/2101813246917551";

export default function Home2026() {
  return (
    <main className="h26">
      <HeroStage><Cuts items={SHORTCUTS} /></HeroStage>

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
      </section>

      {/* the current home's own Thailand Game Show block, logo and all (owner, 22 ธ.ค.) */}
      <section id="tgs" className="mp-sec h26-tgs" aria-labelledby="tgs-h">
        <h2 id="tgs-h" className="mp-h" aria-label={SECTIONS.tgs}><span aria-hidden="true">Thailand Game Sh<D20 />w</span></h2>
        <Guide at="tgs" label={SECTIONS.tgs} text={"งานเกมระดับนานาชาติ คนมากว่า 2\u00a0แสน\u2060คน เกมของน้องๆ เราก็ได้ไปโชว์!"} />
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
        <p className="h26-lead">ทำด้วยกัน ขำด้วยกัน แล้วไปแข่งด้วยกัน</p>
        <div className="h26-prints">
          {PRINTS.map(([pic, t, alt]) => <figure key={pic}><img src={img(`${pic}.webp`)} alt={alt} loading="lazy" /><figcaption>{t}</figcaption></figure>)}
        </div>
      </section>

      <section className="h26-sec">
        <h2><span>เริ่มจากไม่เคยทำ</span> <span>จนมีผลงานยื่นมหาลัย</span></h2>
        <ol className="h26-rise">
          <li><figure><img src={img("photo-class.webp")} alt="รุ่นพี่นั่งคุยกับน้องๆ ในห้อง" loading="lazy" /></figure>
            <strong>3 วันแรก ลองทำก่อน</strong><span>ทำชิ้นเล็กๆ ให้รู้ว่าชอบเกม เว็บ แอป หรือ IoT</span></li>
          <li><figure><img src="/hamtercocol/map-app/projects/overblend/slide-1.jpg" alt="ภาพจากเกม Overblend" loading="lazy" /></figure>
            <strong>ทำงานของตัวเอง 1 ชิ้น</strong><span>มีภารกิจบอกทีละขั้น ตรวจแล้วแก้จนผ่านเกณฑ์</span><small>ภาพจากเกม Overblend ของน้องออกัส</small></li>
          <li><figure><img src={img("camp-portfolio.webp")} alt="ตัวอย่างหน้าพอร์ตที่มีเกม StressStrike" loading="lazy" /></figure>
            <strong>เอางานชิ้นนั้นไปต่อ</strong><span>ส่งแข่ง ใส่พอร์ตยื่นมหาลัย หรือทำขาย</span><small>ตัวอย่างหน้าพอร์ต</small></li>
        </ol>
      </section>

      <section className="h26-sec h26-end"><NextPin /></section>
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
