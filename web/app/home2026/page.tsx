import type { Metadata } from "next";
import { AutoVideo } from "@/components/AutoVideo";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { HeroStage } from "@/components/home26/HeroStage";
import { Menu } from "@/components/home26/Menu";
import { NextPin } from "@/components/home26/NextPin";
import { Arrow, Slides } from "@/components/home26/Slides";
import { Told } from "@/components/home26/Told";
import { FREE, PATHS, START } from "@/lib/pathway";
import { img, ROUTE } from "@/lib/site";
import "../map.css";
import "../home26.css";

export const metadata: Metadata = { robots: { index: false }, title: "Hamster Hub", description: "เกม เว็บ แอป IoT ฝีมือเด็กไทย เรียนออนไลน์ เริ่มจากศูนย์ได้" };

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
  ["win-bbl-1", "ชนะเลิศ", "AI Hackathon 2026", "น้องๆ ขึ้นเวทีรับป้าย Winner งาน AI & Robotics Hackathon 2026 ของธนาคารกรุงเทพ และ MIT Media Lab"],
  ["win-bbl-3", "ที่ 3", "AI Hackathon 2026", "น้องๆ ขึ้นเวทีรับป้าย 2nd Runner-up ในงานเดียวกัน"],
  ["win-depa", "Rising Star", "Game Talent Showcase 5", "น้องๆ รับรางวัล Rising Star Student ของ depa บนเวที"],
];
const STEPS: [string, string, string][] = [["cs-play", "ลอง", "ฟรี"], ["cs-make", "ทำ", "ตามเควส"], ["cs-web", "ตรวจ", "มีคนดูให้"], ["cs-trophy", "โชว์", "แข่ง ยื่น ขาย"]];
const MR_CITY = "https://www.facebook.com/reel/2101813246917551";

export default function Home2026() {
  return (
    <main className="h26 h26-home">
      <Menu />
      <HeroStage />

      <section id="h26-courses" className="h26-sec">
        <Slides kind="path" title="เลือกเส้นทางของน้อง">
          {[...PATHS, FREE].map((p) => (
            <a key={p.id} href={START(p.id)} data-id={p.id} style={{ background: p.tint, "--f": p.floor } as React.CSSProperties}>
              <em>{p.kind ?? "ยังไม่แน่ใจ"}</em><strong>{p.name}</strong><span>{p.price.v}</span>
              <img src={p.cut} alt={p.picNote} loading="lazy" />
              <i aria-hidden="true"><Arrow /></i>
            </a>
          ))}
        </Slides>
      </section>

      <section id="h26-compete" className="h26-sec">
        <Slides kind="won" title="แข่งแล้วชนะ">
          <Told />
          {WON.map(([pic, t, d, alt]) => <figure key={pic}><img src={img(`${pic}.webp`)} alt={alt} loading="lazy" /><figcaption><strong>{t}</strong><span>{d}</span></figcaption></figure>)}
          <figure><AutoVideo src={img("afo-potato.mp4")} poster={img("afo-potato.webp")} aria-label="คลิปเกม Potatogame ของน้องธาม" />
            <figcaption><strong>ได้ไปโชว์</strong><span>Thailand Game Show</span></figcaption></figure>
        </Slides>
      </section>

      <section id="h26-uni" className="h26-sec">
        <Slides kind="uni" title="ยื่นมหาลัย ติดแล้ว 48 คน">
          {[...WALL.map((n) => <img key={n} src={img(`dek69-${n}.webp`)} alt={`รุ่นพี่ที่ติดมหาลัย คนที่ ${n}`} loading="lazy" />),
            <a key="more" href={ROUTE.works}><strong>อีก 31 คน</strong></a>]}
        </Slides>
      </section>

      <section id="h26-real" className="h26-sec">
        <h2>มีคนใช้จริง ได้เงินจริง</h2>
        <div className="h26-sold">
          <a href={MR_CITY} target="_blank" rel="noopener"><img src={img("real-0.webp")} alt="เกม Mr. City" loading="lazy" /><strong>สวนสัตว์สงขลาซื้อ</strong><span>เกม Mr. City</span></a>
          <figure><AutoVideo src={img("h26-apocalypis.mp4")} poster={img("h26-apocalypis.webp")} aria-label="คลิปเกม Apocalypis Building ของน้องฟาร์" /><figcaption><strong>ได้เงิน 200,000 บาท</strong><span>รางวัล depa 2026</span></figcaption></figure>
          <figure><AutoVideo src={img("h26-phcmap.mp4")} poster={img("w-hmap.webp")} aria-label="คลิป PHC Map" /><figcaption><strong>เด็กใช้ 1,000 กว่าคน</strong><span>PHC Map</span></figcaption></figure>
        </div>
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
