import type { Metadata } from "next";
import { AutoVideo } from "@/components/AutoVideo";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { Finale } from "@/components/home26/Finale";
import { Scrap } from "@/components/home26/Scrap";
import { Hero } from "@/components/home26/Hero";
import { MapStage } from "@/components/home26/MapStage";
import { Menu } from "@/components/home26/Menu";
import { Shelf } from "@/components/home26/Shelf";
import { Arrow, Slides } from "@/components/home26/Slides";
import { Wins } from "@/components/home26/Wins";
import { D20 } from "@/components/HomeMap";
import { ClipStage } from "@/components/map/ClipStage";
import { Guide } from "@/components/map/Guide";
import { GAME_SHOW, SECTIONS } from "@/lib/map";
import { FREE, PATHS, START } from "@/lib/pathway";
import { img } from "@/lib/site";
import "../map.css";
import "../home26.css";

export const metadata: Metadata = { robots: { index: false }, title: "Hamster Hub", description: "เกม เว็บ แอป IoT ฝีมือเด็กไทย เรียนออนไลน์ เริ่มจากศูนย์ได้" };

// Home 2026, a trial beside the current home (app/page.tsx is untouched). Order = พี่ไอดิน's outline, line by line:
// who we are > Paths to pick > results 2026 (the map, competitions, Thailand Game Show, works sold and used, universities) > how kids grow here > hope.
// Headings are plain sentences a grandmother understands. The ground is the site's cream everywhere; colour comes from the pictures.
// Facts: lib/works.ts, HANDOFF section 6.
const MR_CITY = "https://www.facebook.com/reel/2101813246917551";

export default function Home2026() {
  return (
    <main className="h26 h26-home">
      <Menu />
      <Hero />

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

      {/* results 2026 */}
      <MapStage />

      <section id="h26-compete" className="h26-sec"><Wins /></section>

      {/* the same section as on the current home, in a smaller frame (owner, 25 ธ.ค.) */}
      <section id="tgs" className="mp-sec h26-tgs">
        <h2 className="mp-h" aria-label={SECTIONS.tgs}><span aria-hidden="true">Thailand Game Sh<D20 />w</span></h2>
        <Guide at="tgs" label={SECTIONS.tgs} text={"งานเกมระดับนานาชาติ คนมากว่า 2\u00a0แสน\u2060คน เกมของน้องๆ เราก็ได้ไปโชว์!"} />
        <ClipStage works={GAME_SHOW} />
      </section>

      <section id="h26-real" className="h26-sec">
        <h2 className="h26-big"><em>ขายได้จริง</em> <span>มีคนซื้อจริง</span></h2>
        <div className="h26-sold">
          <figure><AutoVideo src={img("h26-apocalypis.mp4")} poster={img("h26-apocalypis.webp")} aria-label="คลิปเกม Apocalypis Building ของน้องฟาร์" /><figcaption><strong>Apocalypis Building</strong><span>เงินรางวัล 200,000 บาท depa 2026</span></figcaption></figure>
          <a href={MR_CITY} target="_blank" rel="noopener"><img src={img("real-0.webp")} alt="แฮมสเตอร์ถือมือถือเปิดเกม Mr. City หน้าสวนสัตว์" loading="lazy" /><strong>Mr. City</strong><span>สวนสัตว์สงขลาซื้อไปใช้</span></a>
          <figure><AutoVideo src={img("h26-phcmap.mp4")} poster={img("w-hmap.webp")} aria-label="คลิป PHC Map" /><figcaption><strong>PHC Map</strong><span>เด็กกว่า 1,000 คนใช้เรียน</span></figcaption></figure>
        </div>
      </section>

      <section id="h26-uni" className="h26-sec">
        <h2>น้องก็ติดมหาลัยได้</h2>
        <p className="h26-lead"><span className="nw">รุ่นพี่ติดแล้ว จุฬาฯ มหิดล</span> <span className="nw">พระจอมเกล้าลาดกระบัง เกษตรฯ</span></p>
        <Shelf />
      </section>

      {/* how kids grow here */}
      <section id="h26-how" className="h26-sec">
        <h2 className="h26-brush"><svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path d="M14 34C120 18 300 22 586 8L570 26L594 40L574 58L590 74L566 88L580 104C380 98 180 108 22 116L34 98L6 84L28 66L4 52Z" /></svg>เรียนกันแบบนี้แหละ</h2>
        <Scrap />
      </section>

      {/* hope */}
      <Finale />
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
