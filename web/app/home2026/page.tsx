import type { Metadata } from "next";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { Finale } from "@/components/home26/Finale";
import { Scrap } from "@/components/home26/Scrap";
import { Hero } from "@/components/home26/Hero";
import { MapStage } from "@/components/home26/MapStage";
import { Menu } from "@/components/home26/Menu";
import { Paths } from "@/components/home26/Paths";
import { Proof } from "@/components/home26/Proof";
import { Shelf } from "@/components/home26/Shelf";
import "../map.css";
import "../home26.css";

export const metadata: Metadata = { robots: { index: false }, title: "Hamster Hub", description: "เกม เว็บ แอป IoT ฝีมือเด็กไทย เรียนออนไลน์ เริ่มจากศูนย์ได้" };

// Home 2026, a trial beside the current home (app/page.tsx is untouched). Order = พี่ไอดิน's outline, line by line:
// who we are > Paths to pick > results 2026 (the map, one road of everything they proved, universities) > how kids grow here > hope.
// Headings are plain sentences a grandmother understands. The ground is the site's cream everywhere; colour comes from the pictures.
// Facts: lib/works.ts, HANDOFF section 6.
export default function Home2026() {
  return (
    <main className="h26 h26-home">
      <Menu />
      <Hero />

      <section id="h26-courses" className="h26-sec">
        <h2>เส้นทางของน้อง</h2>
        <Paths />
      </section>

      {/* results 2026 */}
      <MapStage />

      {/* competitions, Thailand Game Show and works sold, as one road; the map's links to the Game Show land here too (#tgs) */}
      <section id="tgs" className="h26-sec h26-proof">
        <p className="h26-yr">2026</p>
        <h2>เด็ก Hamster Hub ทำได้จริง</h2>
        <Proof />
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
