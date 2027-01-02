"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Arrow } from "./Arrow";

// A senior's own page (owner, 2 ม.ค.: "กดเข้าไปดูมันก็จะขึ้นเป็นประวัติของรุ่นพี่คนนั้น ทำเป็นอินโฟกราฟิกเท่ๆ"): the cover opens, he stands on the left, and on the right his way goes from the course he began with, over what he made and where it was shown, to the faculty.
// Only what can be proved: name, course and faculty from his own poster (img/dek69-N.webp); works from the NSC posters that carry the same full name (img/sc-lyno, sc-timekeeper, sc-zoo) and lib/works.ts. Many students share a nickname in Hamster Nest, so nothing is taken from there by nickname alone.
// What is not known is a dash and nothing else (owner: "อะไรที่หาไม่ได้ก็ขีดไว้เฉยๆ"). To fill one in: work = [name, what it is, picture], stage.
type G = { full: string; from: string; to: string; work?: [string, string, string]; stage?: string; at: [number, number, number] }; // at: size of the cut picture (dev/shelf/grad.py) and the height of the head in it
const COM = "วิทยาการคอมพิวเตอร์", ENG = "วิศวกรรมคอมพิวเตอร์", CEDT = "วิศวกรรมคอมพิวเตอร์และเทคโนโลยีดิจิทัล";
const DID: Record<string, string> = { Hamstarter: "เริ่มตอนยังไม่มีผลงาน", "National Project": "ทำผลงานไปแข่งระดับประเทศ", "Business Project": "ทำแอปหรือเกมที่มีคนใช้จริง", "Project Express": "มีไอเดียแล้ว ทำให้เสร็จทันยื่น", "Python Pro Pack": "เริ่มจากเขียน Python" };
export const GRADS: Record<number, G> = {
  1: { full: "จิรสิน เสริมสุวรรณสุข", from: "Hamstarter", to: "สถิติประยุกต์และการวิเคราะห์ข้อมูล", at: [286, 276, 135] },
  2: { full: "ศิริรัตน์ กองคำ", from: "Project For Port69", to: "เทคโนโลยีสิ่งแวดล้อมและการจัดการอย่างยั่งยืน", at: [285, 320, 112] },
  3: { full: "กนกรดา แซ่เฮง", from: "National Project", to: `${ENG} (ชุมพร) และ${COM}`, work: ["LYNO", "เกมปริศนา 3 มิติ", "lyno"], stage: "เข้ารอบชิง NSC", at: [219, 239, 115] },
  4: { full: "ปภังกร ศรีสิงห์", from: "Business Project", to: COM, at: [264, 248, 130] },
  5: { full: "พีรวิชญ์ เสมอพิทักษ์", from: "National Project", to: COM, at: [354, 299, 135] },
  6: { full: "กวีณภัทร ดาวเรือง", from: "National Project", to: CEDT, at: [212, 232, 145] },
  7: { full: "ประปฐมสิทธิ อัตถ์ภาคนนท์", from: "Project Express", to: CEDT, work: ["Z.O.O.", "เกมสืบสวน", "zoo"], stage: "เข้ารอบชิง NSC", at: [266, 225, 175] },
  8: { full: "ธัญวิสิฏฐ์ อิ่นแก้ว", from: "Port70", to: CEDT, at: [239, 232, 115] },
  9: { full: "ธรธันย์ นิสภกุล", from: "National Project", to: CEDT, work: ["Time Keeper", "เกมผจญภัยบน Roblox", "timekeeper"], stage: "อันดับ 3 NSC 2025", at: [258, 251, 135] },
  10: { full: "พรชนก เพชรอินทร์", from: "Project Express", to: CEDT, at: [298, 257, 122] },
  11: { full: "อิทธิเชษฐ์ เจียมสวัสดิ์พันธ์", from: "Business Project", to: COM, at: [141, 205, 160] },
  12: { full: "ธรรมติ จารุตกานนท์", from: "Project Express", to: `${COM} (ศรีราชา)`, at: [211, 225, 125] },
  13: { full: "กิตติคุณ ก๊กศรี", from: "Business Project", to: ENG, at: [295, 304, 145] },
  14: { full: "ธีรโชติ ฝ่ายดี", from: "Python Pro Pack", to: ENG, at: [179, 319, 150] },
  15: { full: "วิชญ์พล ผลสุทธิ์", from: "Project Express 2", to: ENG, at: [252, 221, 160] },
  16: { full: "อภินพ วิมลธรรมวัฒน์", from: "National Project", to: ENG, at: [229, 301, 115] },
  17: { full: "รัฐศาสตร์ แสนคำ", from: "Port70", to: ENG, at: [250, 238, 145] },
};
const art = (n: string) => `/hamtercocol/next/home26/shelf/${n}.webp`;
const No = () => <b className="srp-no" aria-label="ไม่มีข้อมูล">–</b>;
export function Grad({ n, name, uni, seal, color, onStep, onClose }: { n: number; name: string; uni: string; seal: string; color: string; onStep: (d: number) => void; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null), from = useRef(0), g = GRADS[n], [home, setHome] = useState<Element | null>(null);
  useEffect(() => setHome(document.querySelector("main.h26")), []); // it hangs on the page itself: the section it belongs to centres and pads what is in it
  useEffect(() => { const d = box.current; if (!d) return; if (n && !d.open) d.showModal(); d.querySelector(".srp-way")?.scrollTo(0, 0); }, [n, home]);
  const tall = g ? Math.min(Math.max(g.at[1] * 156 / g.at[2], 300), 410) : 0; // heads of about one size, whoever was photographed close stands close
  return home && createPortal(
    <dialog ref={box} className="hh-grad" aria-label={g ? `${name} ${uni}` : "รุ่นพี่"} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) box.current!.close(); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") onStep(1); if (e.key === "ArrowLeft") onStep(-1); }} onPointerDown={(e) => { from.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - from.current; if (e.pointerType !== "mouse" && Math.abs(d) > 60) onStep(d < 0 ? 1 : -1); }}>
      {g && <div className="srp" style={{ "--c": color, "--t": tall / 410, "--w": g.at[0] / g.at[1] } as React.CSSProperties}>
        <div className="srp-face" key={"f" + n}>
          <strong className="srp-uni">{uni}</strong>
          <img className="srp-who" src={art(`g${n}`)} width={g.at[0]} height={g.at[1]} alt="" draggable={false} />
          <div className="srp-name"><i>DEK<b>69</b></i><div><h2>{name}</h2><p>{g.full}</p></div></div>
        </div>
        <ol className="srp-way" key={"w" + n}>
          <svg viewBox="0 0 90 400" preserveAspectRatio="none" aria-hidden="true"><path d="M30 20C84 60 88 96 58 148S-6 214 26 262S92 318 50 372" /></svg>
          <li><i>1</i><div><small>เริ่มจาก</small><b lang="en">{g.from}</b>{DID[g.from] && <p>{DID[g.from]}</p>}</div></li>
          <li data-no={!g.work || undefined}><i>2</i><div><small>ผลงาน</small>{g.work ? <><b lang="en">{g.work[0]}</b><p>{g.work[1]}</p></> : <No />}</div>{g.work && <img src={art("w-" + g.work[2])} alt={`เกม ${g.work[0]}`} draggable={false} />}</li>
          <li data-no={!g.stage || undefined}><i>3</i><div><small>เวที</small>{g.stage ? <b>{g.stage}</b> : <No />}</div></li>
          <li className="srp-end"><img src={art(seal)} alt="" draggable={false} /><div><small>สอบติด</small><b>{g.to}</b><p>{uni}</p></div></li>
        </ol>
        <div className="srp-step"><button type="button" aria-label="คนก่อนหน้า" onClick={() => onStep(-1)}><Arrow back /></button><button type="button" aria-label="คนถัดไป" onClick={() => onStep(1)}><Arrow /></button></div>
        <button type="button" autoFocus className="hh-newyear-x" aria-label="ปิด" onClick={() => box.current!.close()}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg></button>
      </div>}
    </dialog>, home);
}
