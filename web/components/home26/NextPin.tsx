"use client";
import { useEffect, useMemo, useState } from "react";
import { PROVINCES } from "@/lib/provinces";
import { START } from "@/lib/pathway";
import { LINE_URL, img } from "@/lib/site";

// The closing: the visitor picks their province and sees who from there has made something, or that the first pin is free.
// Reads the same file as the 3D map, so both always agree.
type Kid = { nickname: string; province: string; showOnMap?: boolean; projects: { title: string }[] };
export function NextPin() {
  const [kids, setKids] = useState<Kid[] | null>(null);
  const [code, setCode] = useState("");
  useEffect(() => { fetch("/hamtercocol/map-app/hall-of-fame.json").then((r) => r.json()).then((d: { kids: Kid[] }) => setKids(d.kids)).catch(() => {}); }, []);
  const here = useMemo(() => (kids ?? []).filter((k) => k.province === code && k.showOnMap !== false && k.projects.length), [kids, code]);
  const name = PROVINCES.find(([c]) => c === code)?.[1];
  return (
    <div className="h26-pin">
      <div>
        <h2><span>หมุดต่อไป</span> <span>อาจเป็นของน้อง</span></h2>
        {kids && <>
          <label htmlFor="h26-prov">น้องอยู่จังหวัดไหน</label>
          <select id="h26-prov" value={code} onChange={(e) => setCode(e.target.value)}>
            <option value="">เลือกจังหวัด</option>
            {PROVINCES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
          </select>
          <div className="h26-found" aria-live="polite">
            {!name ? <p>เลือกแล้วดูว่ามีใครทำผลงานแล้วบ้าง</p> : (here.length
              ? <><strong>{name} มีน้องทำผลงานแล้ว {here.length} คน</strong><p>{here.slice(0, 3).map((k) => `น้อง${k.nickname} ทำ ${k.projects[0].title}`).join(", ")}</p></>
              : <><strong>{name} ยังไม่มีหมุด</strong><p>น้องเป็นคนแรกของจังหวัดได้</p></>)}
          </div>
        </>}
        <div className="h26-go"><a className="h26-btn" href={START("free")}>ลองทำชิ้นแรก ฟรี</a><a className="h26-btn h26-line" href={LINE_URL} target="_blank" rel="noopener">ทัก LINE ถามทีม</a></div>
      </div>
      <img src={img("ham-group-hd.webp")} alt="" loading="lazy" />
    </div>
  );
}
