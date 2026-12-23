"use client";
import { img, ROUTE } from "@/lib/site";
import { Bend, type Tile } from "./Bend";

// Everything our kids have proved, in one place (owner, 23 ธ.ค.: competitions + Thailand Game Show + works sold were three sections in a row). One line per
// picture, in words a grandmother knows: what they got, not what the event is called. The rest is on the works page.
// Facts: HANDOFF section 6, lib/works.ts (NSC 2025, Bangkok Bank x MIT Media Lab hackathon 2026, depa Game Talent Showcase, TGS, depa 2026, Mr. City, PHC Map).
const ALL: (Tile & { big: string; rest: string })[] = [
  { id: "nsc", big: "ที่ 1 ของประเทศ", rest: "แข่งเขียนโปรแกรม", src: img("win-idin.webp"), ratio: 0.8, at: [0.5, 0.3] },
  { id: "tgs", big: "โชว์ในงานเกม", rest: "ที่คนมากว่า 2 แสน", src: img("win-booth.webp"), ratio: 1.15 },
  { id: "bbl", big: "ชนะเลิศ", rest: "แข่งทำเกมด้วย AI", src: img("win-bbl-1.webp"), ratio: 1.48 },
  { id: "apo", big: "200,000 บาท", rest: "เงินรางวัลจากเกมเดียว", src: img("h26-apocalypis.webp"), clip: img("h26-apocalypis.mp4"), ratio: 1.5 },
  { id: "zoo", big: "สวนสัตว์ซื้อ", rest: "เกมน้องไปใช้จริง", src: img("real-0.webp"), ratio: 1.1, ground: "#ff7a1a" },
  { id: "phc", big: "เด็กกว่า 1,000 คน", rest: "ใช้เกมน้องเรียน", src: img("w-hmap.webp"), clip: img("h26-phcmap.mp4"), ratio: 1.5 },
  { id: "depa", big: "รางวัลดาวรุ่ง", rest: "เวทีนักเรียนทำเกม", src: img("win-depa.webp"), ratio: 1.5 },
].map((x) => ({ ...x, label: `${x.big} ${x.rest}` }) as Tile & { big: string; rest: string });

export const Proof = () => (
  <Bend tiles={ALL} kind="wall" auto={4200} top={<img className="h26-sit" src={img("h26-sit.webp")} alt="" />}>
    {(at) => <><p className="h26-out" key={at}><em>{ALL[at].big}</em> <span>{ALL[at].rest}</span></p><a className="h26-btn h26-alt h26-more" href={ROUTE.works}>ดูรายละเอียดผลงาน</a></>}
  </Bend>
);
