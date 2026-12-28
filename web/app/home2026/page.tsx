import type { Metadata } from "next";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { Finale } from "@/components/home26/Finale";
import { Premiere, EventTicket, Yearbook } from "@/components/home26/Premiere";
import { MapStage } from "@/components/home26/MapStage";
import { Menu } from "@/components/home26/Menu";
import { Shelf } from "@/components/home26/Shelf";
import { Paths } from "@/components/home26/Paths";
import { ClipStage } from "@/components/map/ClipStage";
import { D20 } from "@/components/HomeMap";
import { GAME_SHOW } from "@/lib/map";
import "../map.css";
import "../home26.css";
import "./premiere.css";

export const metadata: Metadata = { robots: { index: false }, title: "Hamster Hub", description: "เริ่มทำผลงานชิ้นแรกสำหรับพอร์ต เลือกแคมป์เกม เว็บ แอป และ IoT แล้วดูผลงานจริงของรุ่นพี่" };

export default function Home2026() {
  return (
    <main className="h26 h26-home hh-edition">
      <Menu />
      <Premiere />
      <EventTicket />
      <section id="h26-courses" className="h26-sec">
        <h2>Camp</h2>
        <EventTicket camp />
        <div className="hh-paths"><Paths /></div>
      </section>
      <Yearbook />
      <section id="h26-uni" className="h26-sec">
        <h2>น้องก็ติดมหาลัยได้</h2>
        <p className="h26-lead"><span className="nw">รุ่นพี่ติดแล้ว จุฬาฯ มหิดล</span> <span className="nw">พระจอมเกล้าลาดกระบัง เกษตรฯ</span></p>
        <Shelf />
      </section>
      <section id="tgs" className="hh-games mp">
        <h2 className="hh-tgs-title" aria-label="Thailand Game Show">Thailand Game Sh<D20 />w</h2>
        <ClipStage works={GAME_SHOW} />
      </section>
      <MapStage />
      <Finale />
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
