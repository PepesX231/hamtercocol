import type { Metadata } from "next";
import { AutoVideo } from "@/components/AutoVideo";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { Credit } from "@/components/home26/Credit";
import { Banner } from "@/components/home26/Banner";
import { MapStage } from "@/components/home26/MapStage";
import { Menu } from "@/components/home26/Menu";
import { Shelf } from "@/components/home26/Shelf";
import { Arrow, Slides } from "@/components/home26/Slides";
import { Voice } from "@/components/home26/Voice";
import { Wins } from "@/components/home26/Wins";
import { FREE, PATHS, START } from "@/lib/pathway";
import { img } from "@/lib/site";
import "../map.css";
import "../home26.css";

export const metadata: Metadata = { robots: { index: false }, title: "Hamster Hub", description: "เกม เว็บ แอป IoT ฝีมือเด็กไทย เรียนออนไลน์ เริ่มจากศูนย์ได้" };

// Home 2026, a trial beside the current home (app/page.tsx is untouched). Order = พี่ไอดิน's outline, line by line:
// shortcut banner > Paths to pick > results 2026 (the map, competitions, universities, works sold and used) > how kids grow here > hope.
// Headings are plain sentences a grandmother understands. The ground is the site's cream everywhere; colour comes from the pictures.
// Facts: lib/works.ts, HANDOFF section 6.
// real photos; the booth one is the only large file, so it leads (the others are 450-540px wide)
const PLACE: [string, string][] = [
  ["win-booth", "น้องๆ เปิดบูทให้คนลองเล่นเกม RE//SLASH ที่ทำเอง"], ["photo-class", "น้องๆ นั่งล้อมวงฟังพี่ในห้องกิจกรรม"], ["photo-desk", "น้องๆ มุงดูหน้าจอแล้วหัวเราะ"],
  ["photo-camp", "น้องๆ เล่นกันในค่าย"], ["photo-group", "น้องๆ ถ่ายรูปรวมกันบนเวที"],
];
// one work growing up: the first piece of Overblend, a real quest in HamsQuest, the check, the finished game
const STEPS: [string, string][] = [["ลองทำชิ้นแรก", "ฟรี"], ["ทำตามเควส", "ทีละด่าน"], ["มีคนตรวจงาน", "ไม่ผ่าน ก็แก้แล้วส่งใหม่"], ["ได้ผลงานของตัวเอง", "เกม Overblend ของน้องออกัส"]];
const MR_CITY = "https://www.facebook.com/reel/2101813246917551";

export default function Home2026() {
  return (
    <main className="h26 h26-home">
      <Menu />
      <Banner />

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

      <section id="h26-uni" className="h26-sec">
        <h2>น้องก็ติดมหาลัยได้</h2>
        <p className="h26-lead">รุ่นพี่ติดแล้ว 48 คน จุฬาฯ มหิดล ลาดกระบัง เกษตรฯ</p>
        <Shelf />
      </section>

      <section id="h26-real" className="h26-sec">
        <h2><span className="nw">ผลงานเด็ก</span> <span className="nw">มีคนซื้อ มีคนใช้จริง</span></h2>
        <div className="h26-sold">
          <figure><AutoVideo src={img("h26-apocalypis.mp4")} poster={img("h26-apocalypis.webp")} aria-label="คลิปเกม Apocalypis Building ของน้องฟาร์" /><figcaption><strong>ได้เงินรางวัล 200,000 บาท</strong><span>เกมของน้องฟาร์ เวที depa 2026</span></figcaption></figure>
          <a href={MR_CITY} target="_blank" rel="noopener"><img src={img("real-0.webp")} alt="แฮมสเตอร์ถือมือถือเปิดเกม Mr. City หน้าสวนสัตว์" loading="lazy" /><strong>สวนสัตว์สงขลาซื้อไปใช้</strong><span>เกมพาเที่ยวสงขลา Mr. City</span></a>
          <figure><AutoVideo src={img("h26-phcmap.mp4")} poster={img("w-hmap.webp")} aria-label="คลิป PHC Map" /><figcaption><strong>เด็ก 1,000 กว่าคนใช้เรียน</strong><span>เกมสอนเขียนโปรแกรม PHC Map</span></figcaption></figure>
        </div>
      </section>

      {/* how kids grow here: the place in pictures, then the process, step by step */}
      <section id="h26-how" className="h26-sec">
        <h2><span className="nw">มีเพื่อน มีพี่สอน</span> <span className="nw">มีเวทีให้โชว์</span></h2>
        <div className="h26-place">{PLACE.map(([pic, alt]) => <img key={pic} data-pic={pic} src={img(`${pic}.webp`)} alt={alt} loading="lazy" />)}</div>
      </section>

      <section id="h26-steps" className="h26-sec">
        <h2><span className="nw">เริ่มจากศูนย์</span> <span className="nw">จนมีผลงานของตัวเอง</span></h2>
        <ol className="h26-grow">{STEPS.map(([t, d], i) => (
          <li key={t}>
            <div>{i === 1 ? <AutoVideo src={img("h26-quest.mp4")} poster={img("h26-quest.webp")} aria-label="คลิปทำเควสใน HamsQuest" />
              : <img src={i === 0 ? img("h26-piece.webp") : i === 2 ? img("cs-web.webp") : "/hamtercocol/map-app/projects/overblend/slide-1.jpg"} alt={i === 0 ? "ชิ้นส่วนแรกของเกม เครื่องปั่น" : i === 2 ? "แฮมสเตอร์ใส่แว่นตรวจงาน" : "หน้าจอเกม Overblend ที่เสร็จแล้ว"} loading="lazy" />}</div>
            <strong>{t}</strong><span>{d}</span>
          </li>
        ))}</ol>
      </section>

      <section className="h26-sec"><Voice /></section>

      {/* hope */}
      <section className="h26-sec h26-last"><Credit /></section>
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
