"use client";
import { useEffect, useMemo, useState } from "react";
import { PROVINCES } from "@/lib/provinces";
import { START } from "@/lib/pathway";
import { PINS, mid, type Pin } from "@/lib/pins";
import { LINE_URL, img } from "@/lib/site";
import { goTo } from "./goTo";

// The closing: the photo pins of the first screen come back, and the biggest frame is still empty, waiting for the visitor's work.
// Pick a province: its name goes on the empty frame and works from there (if any) stand beside it.
// Counts come from the same file as the 3D map, so both always agree.
type Kid = { province: string; showOnMap?: boolean; projects: { title: string }[] };
const START_PINS = ["potato-game", "giggles-map", "smartexit", "overblend"].map((k) => PINS.find((p) => p.pic.includes(`/${k}/`))!);
export function NextPin() {
  const [kids, setKids] = useState<Kid[] | null>(null);
  const [code, setCode] = useState("");
  useEffect(() => { fetch("/hamtercocol/map-app/hall-of-fame.json").then((r) => r.json()).then((d: { kids: Kid[] }) => setKids(d.kids)).catch(() => {}); }, []);
  const n = useMemo(() => (kids ?? []).filter((k) => k.province === code && k.showOnMap !== false && k.projects.length).length, [kids, code]);
  const name = PROVINCES.find(([c]) => c === code)?.[1];
  const here = code ? PINS.filter((p) => p.prov === code) : [];
  const show: Pin[] = [...here, ...START_PINS.filter((p) => p.prov !== code)].slice(0, 4);
  return (
    <div className="h26-pin">
      <div>
        <h2><span>รูปต่อไปบนแผนที่</span> <span>อาจเป็นงานของน้อง</span></h2>
        <label htmlFor="h26-prov">น้องอยู่จังหวัดไหน</label>
        <select id="h26-prov" value={code} onChange={(e) => setCode(e.target.value)}>
          <option value="">เลือกจังหวัด</option>
          {PROVINCES.map(([c, nm]) => <option key={c} value={c}>{nm}</option>)}
        </select>
        <p className="h26-found" aria-live="polite">{!name || !kids ? "ทุกคนบนแผนที่นี้ก็เริ่มจากชิ้นแรกเหมือนกัน" : n ? `${name} มีน้องทำผลงานแล้ว ${n} คน มาเป็นคนต่อไปกัน` : `${name} ยังไม่มีใครเลย น้องเป็นคนแรกได้`}</p>
        <div className="h26-go"><a className="h26-btn" href={START("free")}>ลองทำชิ้นแรก ฟรี</a><button className="h26-btn h26-alt" type="button" onClick={() => goTo("h26-courses")}>ดู Path ทั้งหมด</button></div>
        <a className="h26-link" href={LINE_URL} target="_blank" rel="noopener">ยังไม่แน่ใจ ทัก LINE ถามทีมก่อน</a>
      </div>
      <div className="h26-pins">
        {show.map((p, i) => <figure key={p.pic} data-i={i}><span><img src={mid(p)} alt={`ผลงาน ${p.name}`} loading="lazy" /></span></figure>)}
        <a className="h26-mine" href={START("free")} key={code}><span><img src={img("cs-make.webp")} alt="" loading="lazy" /><b>{name ? `งานของน้อง ${name}` : "งานของน้อง"}</b></span></a>
      </div>
    </div>
  );
}
