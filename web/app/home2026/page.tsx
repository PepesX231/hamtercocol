import type { Metadata } from "next";
import { AutoVideo } from "@/components/AutoVideo";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { Credit } from "@/components/home26/Credit";
import { Hook } from "@/components/home26/Hook";
import { MapStage } from "@/components/home26/MapStage";
import { Menu } from "@/components/home26/Menu";
import { Shelf } from "@/components/home26/Shelf";
import { Arrow, Slides } from "@/components/home26/Slides";
import { Stage } from "@/components/home26/Stage";
import { FREE, PATHS, START } from "@/lib/pathway";
import { img } from "@/lib/site";
import "../map.css";
import "../home26.css";

export const metadata: Metadata = { robots: { index: false }, title: "Hamster Hub", description: "เกม เว็บ แอป IoT ฝีมือเด็กไทย เรียนออนไลน์ เริ่มจากศูนย์ได้" };

// Home 2026, a trial beside the current home (app/page.tsx is untouched). Order from พี่ไอดิน's outline:
// hook > map of works > Paths to pick > results (competitions, universities, works in real use) > how kids grow here > hope.
// Facts: lib/works.ts, HANDOFF section 6. Sample values are marked in lib/pathway.ts.
// Layout: wire/ (the grey wireframe). Every section fits one screen; what does not fit is behind the row's next button.
const PRINTS: [string, string, string][] = [
  ["photo-desk", "คอมเครื่องเดียว มุงกันหมด", "น้องๆ มุงดูหน้าจอแล้วหัวเราะ"], ["photo-camp", "แก๊งหน้ากากถุงขนม", "น้องๆ ใส่หน้ากากเล่นด้วยกัน"],
  ["photo-group", "ถ่ายรวมสักรูป", "น้องๆ ถ่ายรูปรวมกันบนเวที"], ["h26-ggj2", "แข่งทำเกม เสบียงพร้อม", "น้องๆ นั่งทำเกมในงาน Global Game Jam 2026"],
];
const STEPS: [string, string][] = [["cs-play", "ลอง"], ["cs-make", "ทำ"], ["cs-web", "ตรวจ"], ["cs-trophy", "โชว์"]];
const MR_CITY = "https://www.facebook.com/reel/2101813246917551";

export default function Home2026() {
  return (
    <main className="h26 h26-home">
      <Menu />
      <Hook />

      <section id="h26-map" className="h26-mapsec">
        <h2><span>เด็กทำ</span><span>ทั้งนั้น</span></h2>
        <MapStage />
      </section>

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

      <section id="h26-compete" className="h26-dark"><Stage /></section>

      <section id="h26-uni" className="h26-blue">
        <h2>มหาลัยของทุกคน</h2>
        <Shelf />
        <p>ติดแล้ว 48 คน</p>
      </section>

      <section id="h26-real" className="h26-real">
        <h2>นี่ไม่ใช่การบ้าน</h2>
        <div>
          <a href={MR_CITY} target="_blank" rel="noopener"><strong>สวนสัตว์ซื้อ</strong><img src={img("real-0.webp")} alt="แฮมสเตอร์ถือมือถือเปิดเกม Mr. City" loading="lazy" /><span>เกม Mr. City</span></a>
          <figure><strong>ได้ 2 แสน</strong><div className="h26-tv"><AutoVideo src={img("h26-apocalypis.mp4")} poster={img("h26-apocalypis.webp")} aria-label="คลิปเกม Apocalypis Building ของน้องฟาร์" /></div><figcaption>รางวัล depa</figcaption></figure>
          <figure><strong>1,000 คนใช้</strong><div className="h26-lap"><AutoVideo src={img("h26-phcmap.mp4")} poster={img("w-hmap.webp")} aria-label="คลิป PHC Map" /></div><figcaption>เกม PHC Map</figcaption></figure>
        </div>
      </section>

      {/* how kids grow here: the place in pictures, then the process, one word per step */}
      <section id="h26-how" className="h26-sec">
        <h2>เรียนกันแบบนี้แหละ</h2>
        <div className="h26-prints">
          {PRINTS.map(([pic, t, alt]) => <figure key={pic}><img src={img(`${pic}.webp`)} alt={alt} loading="lazy" /><figcaption>{t}</figcaption></figure>)}
        </div>
        <ol className="h26-four">{STEPS.map(([pic, w]) => <li key={w}><img src={img(`${pic}.webp`)} alt="" loading="lazy" /><strong>{w}</strong></li>)}</ol>
      </section>

      <Credit />
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
