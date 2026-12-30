import type { Metadata } from "next";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { Finale } from "@/components/home26/Finale";
import { Camps } from "@/components/home26/Camps";
import { Premiere, EventTicket } from "@/components/home26/Premiere";
import { MapStage } from "@/components/home26/MapStage";
import { Menu } from "@/components/home26/Menu";
import { NewYear } from "@/components/home26/NewYear";
import { Sheet } from "@/components/home26/Sheet";
import { Shelf } from "@/components/home26/Shelf";
import "../map.css";
import "../home26.css";
import "./premiere.css";

export const metadata: Metadata = { robots: { index: false }, title: "Hamster Hub", description: "Hamster Hub พาน้องมัธยมทำเกม เว็บ และแอปของตัวเอง ตั้งแต่ยังไม่เป็น จนมีผลงานไว้แข่งและยื่นพอร์ต" };

// Order from the review of 30 ธ.ค. (3): the sea, then a burnt treasure map with the event and the camps, the map of Thailand, the seniors.
// One sheet of paper runs from under the sea to the ending (.hh-land + Sheet.tsx), so everything after the first screen is one place.
// Thailand Game Show left the page (owner: "เอาออก"). The "Success Story" section waits for the team's clip of the year's works.
export default function Home2026() {
  return (
    <main className="h26 h26-home hh-edition">
      <Menu />
      <Premiere />
      <div className="hh-land">
      <Sheet />
      <div className="hh-offers">
      <EventTicket />
      <section id="h26-courses" className="h26-sec">
        <h2>แคมป์สร้างเกมและเว็บ <span className="nw">ต้อนรับปีใหม่</span></h2>
        <Camps />
      </section>
      </div>
      <div className="hh-map-scroll"><MapStage /></div>
      <section id="h26-uni" className="h26-sec">
        <h2>Hamster in Top University</h2>
        <p className="hh-uni-say">รุ่นพี่ DEK69 17 คน <span className="nw">กดดูชื่อกับคณะได้ทุกคน</span></p>
        <Shelf />
      </section>
      </div>
      <Finale />
      <NewYear />
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
