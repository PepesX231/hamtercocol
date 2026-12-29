import type { Metadata } from "next";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { Finale } from "@/components/home26/Finale";
import { Paths } from "@/components/home26/Paths";
import { Premiere, EventTicket, Yearbook } from "@/components/home26/Premiere";
import { MapStage } from "@/components/home26/MapStage";
import { Menu } from "@/components/home26/Menu";
import { Shelf } from "@/components/home26/Shelf";
import { ClipStage } from "@/components/map/ClipStage";
import { Guide } from "@/components/map/Guide";
import { D20 } from "@/components/HomeMap";
import { GAME_SHOW } from "@/lib/map";
import "../map.css";
import "../home26.css";
import "./premiere.css";

export const metadata: Metadata = { robots: { index: false }, title: "Hamster Hub", description: "เริ่มทำผลงานชิ้นแรกสำหรับพอร์ต เข้าค่ายสร้างเกม แล้วดูผลงานจริงของรุ่นพี่" };

export default function Home2026() {
  return (
    <main className="h26 h26-home hh-edition">
      <Menu />
      <Premiere />
      <div className="hh-offers">
      <div className="hh-offers-label" aria-hidden="true"><span />EVENTS & CAMPS<span /></div>
      <EventTicket />
      <section id="h26-courses" className="h26-sec">
        <h2>Camp</h2>
        <Paths />
      </section>
      </div>
      <Yearbook />
      <section id="h26-uni" className="h26-sec">
        <h2>น้องก็ติดมหาลัยได้</h2>
        <p className="h26-lead"><span className="nw">รุ่นพี่ติดแล้ว จุฬาฯ มหิดล</span> <span className="nw">พระจอมเกล้าลาดกระบัง เกษตรฯ</span></p>
        <Shelf />
      </section>
      <section id="tgs" className="hh-games mp mp-sec">
        <p className="hh-tgs-intro">น้อง ๆ ลงแข่งกับ <span>บุคคลทั่วไปและรุ่นพี่มหาลัย</span></p>
        <h2 className="hh-tgs-title" aria-label="Thailand Game Show">Thailand Game Sh<D20 />w</h2>
        <Guide at="tgs" label="Thailand Game Show" text="เกมเหล่านี้น้อง ๆ ทำเองนะ ลองเลือกเกมด้านล่างดูสิ!" />
        <ClipStage works={GAME_SHOW} />
      </section>
      <div className="hh-map-scroll"><MapStage /></div>
      <Finale />
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
