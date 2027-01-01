import type { Metadata } from "next";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { Finale } from "@/components/home26/Finale";
import { Camps } from "@/components/home26/Camps";
import { Premiere, EventTicket } from "@/components/home26/Premiere";
import { MapStage } from "@/components/home26/MapStage";
import { Shoal } from "@/components/home26/Life";
import { Menu } from "@/components/home26/Menu";
import { NewYear } from "@/components/home26/NewYear";
import { Sea } from "@/components/home26/Sea";
import { Sheet } from "@/components/home26/Sheet";
import { Shelf } from "@/components/home26/Shelf";
import { Story2026 } from "@/components/home26/Story2026";
import "./map.css";
import "./home26.css";
import "./home2026/premiere.css";

export const metadata: Metadata = { title: "Hamster Hub", description: "Hamster Hub ปลูกเด็กไทยให้เป็นอนาคตของชาติ เริ่มจากทำเกม เว็บ และแอปของตัวเองตั้งแต่ยังไม่เป็น จนมีผลงานลงพอร์ตไว้ยื่นมหาลัย" };

// The home page (owner, 31 ธ.ค.: it takes the place of the old one with the map on top; that one is in git before this date, and its HomeMap.tsx is still here).
// One sea from the first screen to the last thing for sale: the clips, the event, the camps (owner, 31 ธ.ค.; Sea.tsx). Its waves run up on a treasure map that lies
// under it (.hh-land + Sheet.tsx) with 2026 Success Story, the map of Thailand and the seniors.
// Thailand Game Show left the page (owner: "เอาออก"). Success Story is Mo's story.
export default function Home() {
  return (
    <main className="h26 h26-home hh-edition">
      <Menu />
      <Premiere />
      <div className="hh-offers">
      <Sea />
      <Shoal />
      <span className="hh-swim" aria-hidden="true"><img src="/hamtercocol/next/home26/world/ham-hum.webp" alt="" width={560} height={578} draggable={false} /></span>
      <EventTicket />
      <section id="h26-courses" className="h26-sec">
        <h2><span className="nw">แคมป์สร้างเกมและเว็บ</span> <span className="nw">ต้อนรับปีใหม่</span></h2>
        <Camps />
      </section>
      </div>
      <div className="hh-land">
      <Sheet />
      <Story2026 />
      <div className="hh-map-scroll"><MapStage /></div>
      <section id="h26-uni" className="h26-sec">
        <h2>Hamster in Top University</h2>
        <p className="hh-uni-say">รุ่นพี่ DEK69 17 จาก 48 คน <span className="nw">กดดูชื่อกับคณะได้ทุกคน</span></p>
        <Shelf />
      </section>
      <div className="hh-dusk" aria-hidden="true"><i /></div>
      </div>
      <Finale />
      <NewYear />
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
