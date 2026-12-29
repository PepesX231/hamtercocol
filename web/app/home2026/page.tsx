import type { Metadata } from "next";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { Finale } from "@/components/home26/Finale";
import { Camps } from "@/components/home26/Camps";
import { Premiere, EventTicket } from "@/components/home26/Premiere";
import { MapStage } from "@/components/home26/MapStage";
import { Menu } from "@/components/home26/Menu";
import { Story2026 } from "@/components/home26/Story2026";
import { Water, Waterline } from "@/components/home26/Water";
import { Shelf } from "@/components/home26/Shelf";
import { ClipStage } from "@/components/map/ClipStage";
import { Guide } from "@/components/map/Guide";
import { D20 } from "@/components/HomeMap";
import { GAME_SHOW } from "@/lib/map";
import "../map.css";
import "../home26.css";
import "./premiere.css";

export const metadata: Metadata = { robots: { index: false }, title: "Hamster Hub", description: "Hamster Hub พาน้องมัธยมทำเกม เว็บ และแอปของตัวเอง ตั้งแต่ยังไม่เป็น จนมีผลงานไว้แข่งและยื่นพอร์ต" };

// This page's own cuts: Apocalypis starts after the clip's red "ZOMBIE" glitch (it looked like a broken picture), and the two heavy clips are
// the same pictures without their silent sound track, at about half the size.
const cut = (id: string) => `/hamtercocol/next/home26/${id}.mp4`;
const GAMES = GAME_SHOW.map(g => g.id === "apocalypis" ? { ...g, clip: cut(g.id), poster: "/hamtercocol/next/home26/apocalypis.webp" } : g.id === "reslash" || g.id === "tripora" ? { ...g, clip: cut(g.id) } : g);

export default function Home2026() {
  return (
    <main className="h26 h26-home hh-edition">
      <Menu />
      <Premiere />
      <div className="hh-offers">
      <Waterline />
      <div className="hh-water"><Water /></div>
      <EventTicket />
      <section id="h26-courses" className="h26-sec">
        <h2>Camp</h2>
        <Camps />
      </section>
      </div>
      <Story2026 />
      <section id="h26-uni" className="h26-sec">
        <h2>น้องก็ติดมหาลัยได้</h2>
        <p className="h26-lead"><span className="nw">รุ่นพี่ติดแล้ว จุฬาฯ มหิดล</span> <span className="nw">พระจอมเกล้าลาดกระบัง เกษตรฯ</span></p>
        <Shelf />
      </section>
      <section id="tgs" className="hh-games mp mp-sec">
        <p className="hh-tgs-intro">น้อง ๆ ลงแข่งกับ <span>บุคคลทั่วไปและรุ่นพี่มหาลัย</span></p>
        <h2 className="hh-tgs-title" aria-label="Thailand Game Show">Thailand Game Sh<D20 />w</h2>
        <Guide at="tgs" label="Thailand Game Show" text={"เกมเหล่านี้น้อง ๆ ทำเองนะ\nลองเลือกเกมด้านล่างดูสิ!"} />
        <ClipStage works={GAMES} />
      </section>
      <div className="hh-map-scroll"><MapStage /></div>
      <Finale />
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
