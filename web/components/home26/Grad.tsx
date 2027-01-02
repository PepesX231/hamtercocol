"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { say } from "@/lib/back";
import { Arrow } from "./Arrow";

// A senior's own page (owner, 2 ม.ค.: "กดเข้าไปดูมันก็จะขึ้นเป็นประวัติของรุ่นพี่คนนั้น ทำเป็นอินโฟกราฟิกเท่ๆ"): the cover opens, he stands on the left, and on the right his way goes from the course he began with, over what he made and where it was shown, to the faculty.
// Only what can be proved: name, course and faculty from his own poster (img/dek69-N.webp); works from the NSC posters that carry the same full name (img/sc-lyno, sc-timekeeper, sc-zoo) and lib/works.ts. Many students share a nickname in Hamster Nest, so nothing is taken from there by nickname alone.
// What is not known is a dash and nothing else (owner: "อะไรที่หาไม่ได้ก็ขีดไว้เฉยๆ"). To fill one in: work = [name, what it is, picture], stage. A film of the work: put it at shelf/w-<picture>.mp4 and add true as the fourth; it then plays by itself as the page opens (owner, 3 ม.ค.). There is none yet of the three.
type G = { full: string; from: string; to: string; work?: [string, string, string, true?]; stage?: string; at: [number, number, number] }; // at: size of the cut picture (dev/shelf/grad.py) and the height of the head in it
const COM = "วิทยาการคอมพิวเตอร์", ENG = "วิศวกรรมคอมพิวเตอร์", CEDT = "วิศวกรรมคอมพิวเตอร์และเทคโนโลยีดิจิทัล";
const DID: Record<string, string> = { Hamstarter: "เริ่มตอนยังไม่มีผลงาน", "National Project": "ทำผลงานไปแข่งระดับประเทศ", "Business Project": "ทำแอปหรือเกมที่มีคนใช้จริง", "Project Express": "มีไอเดียแล้ว ทำให้เสร็จทันยื่น", "Python Pro Pack": "เริ่มจากเขียน Python" };
export const GRADS: Record<number, G> = {
  1: { full: "จิรสิน เสริมสุวรรณสุข", from: "Hamstarter", to: "สถิติประยุกต์และการวิเคราะห์ข้อมูล", at: [286, 276, 135] },
  2: { full: "ศิริรัตน์ กองคำ", from: "Project For Port69", to: "เทคโนโลยีสิ่งแวดล้อมและการจัดการอย่างยั่งยืน", at: [285, 320, 112] },
  3: { full: "กนกรดา แซ่เฮง", from: "National Project", to: `${ENG} (ชุมพร) และ${COM}`, work: ["LYNO", "เกมปริศนา 3 มิติ", "lyno"], stage: "เข้ารอบชิง NSC", at: [219, 239, 115] },
  4: { full: "ปภังกร ศรีสิงห์", from: "Business Project", to: COM, at: [264, 248, 130] },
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
// The window is one sheet of paper, torn open at the upper left like the sheet of the first screen; the senior stands in the hole, the sheet goes on under his name (owner, 3 ม.ค.: "มีขอบตัด"). Drawn once, the same for everybody.
const tear = (phone: boolean) => {
  let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647 - .5), P: [number, number][] = [], n = phone ? 64 : 84;
  for (let i = 0; i <= n; i++) { // down the right side, round the corner, along the bottom to the left
    const t = i / n, a = phone ? 0 : Math.max(0, Math.min(1, (t - .44) / .12)) * Math.PI / 2, w = 9 * Math.sin(i * .37) + 7 * Math.sin(i * .91 + 2) + 15 * rnd();
    const x = phone ? 1010 - 1020 * t : t < .44 ? 946 : t < .56 ? 866 + 80 * Math.cos(a) : 866 - 880 * (t - .56) / .44, y = phone ? 938 : t < .44 ? -10 + 870 * t / .44 : t < .56 ? 860 + 80 * Math.sin(a) : 940;
    P.push([x + w * Math.cos(phone ? Math.PI / 2 : a), y + w * Math.sin(phone ? Math.PI / 2 : a)]);
  }
  const draw = (d: (i: number) => number) => `M${P.map(([x, y], i) => { const k = d(i); return `${(x + (phone ? 0 : i < n * .56 ? k : 0)).toFixed(1)} ${(y + (phone || i > n * .44 ? k : 0)).toFixed(1)}`; }).join("L")}L-20 1020L1020 1020L1020 -20Z`;
  return [draw(() => 0), draw(() => 13 + 16 * (rnd() + .5))];
};
const TEAR = [tear(false), tear(true)];
// what each stop is: a start, a thing made, a stage
const SIGN = ["M7 21V4M7 5h11l-3 4 3 4H7", "M12 3 20 7.5v9L12 21l-8-4.5v-9zM4 7.5 12 12l8-4.5M12 12v9", "M7 4h10v6a5 5 0 0 1-10 0zM7 6H3.5c0 4 1.5 5.5 4 5.5M17 6h3.5c0 4-1.5 5.5-4 5.5M12 15v5M8 20.5h8"];
const Sign = ({ i }: { i: number }) => <i><svg viewBox="0 0 24 24" aria-hidden="true"><path d={SIGN[i]} /></svg></i>;
const X = [62, 88, 40, 66]; // where the stops stand across the way (px of its 124)
export function Grad({ n, name, uni, seal, color, onStep, onClose }: { n: number; name: string; uni: string; seal: string; color: string; onStep: (d: number) => void; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null), from = useRef(0), g = GRADS[n], [home, setHome] = useState<Element | null>(null);
  useEffect(() => setHome(document.querySelector("main.h26")), []); // it hangs on the page itself: the section it belongs to centres and pads what is in it
  useEffect(() => { const d = box.current; if (!d) return; if (n && !d.open) d.showModal(); d.querySelector(".srp-way")?.scrollTo(0, 0); }, [n, home]);
  useEffect(() => say("senior", n ? 1 : 0, () => box.current?.close()), [n]); // the phone's back closes the page, not the site
  const tall = g ? Math.min(Math.max(g.at[1] * 156 / g.at[2], 300), 410) : 0; // heads of about one size, whoever was photographed close stands close
  const size = g ? [1, g.work ? 1.15 : .5, g.stage ? .9 : .5, 1.35] : [1, 1, 1, 1], sum = size.reduce((a, b) => a + b), mid = size.map((h, i) => (size.slice(0, i).reduce((a, b) => a + b, 0) + h / 2) / sum * 100); // a stop nobody knows about is a small one
  const stop = [mid[0], mid[1], mid[2], mid[3] - 11], way = stop.slice(1).reduce((d, y, i) => `${d}C${X[i]} ${(stop[i] + y) / 2} ${X[i + 1]} ${(stop[i] + y) / 2} ${X[i + 1]} ${y}`, `M${X[0]} ${mid[0]}`); // it ends at the top of the seal
  return home && createPortal(
    <dialog ref={box} className="hh-grad" aria-label={g ? `${name} ${uni}` : "รุ่นพี่"} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) box.current!.close(); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") onStep(1); if (e.key === "ArrowLeft") onStep(-1); }} onPointerDown={(e) => { from.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - from.current; if (e.pointerType !== "mouse" && Math.abs(d) > 60) onStep(d < 0 ? 1 : -1); }}>
      {g && <div className="srp" style={{ "--c": color, "--t": tall / 410, "--w": g.at[0] / g.at[1] } as React.CSSProperties}>
        <div className="srp-face" key={"f" + n}>
          <strong className="srp-uni">{uni}</strong>
          <img className="srp-who" src={art(`g${n}`)} width={g.at[0]} height={g.at[1]} alt="" draggable={false} />
        </div>
        {TEAR.map(([rim, sheet], i) => <svg key={i} className="srp-tear" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><path d={rim} fill="#fffefa" /><path d={sheet} fill="#fff6e2" /></svg>)}
        <div className="srp-name" key={"n" + n}><i>DEK<b>69</b></i><div><h2>{name}</h2><p>{g.full}</p></div></div>
        <ol className="srp-way" key={"w" + n} style={{ gridTemplateRows: size.map((h) => `minmax(0,${h}fr)`).join(" ") }}>
          <svg viewBox="0 0 124 100" preserveAspectRatio="none" aria-hidden="true"><path d={way} /></svg>
          <li><Sign i={0} /><div><small>เริ่มจาก</small><b lang="en">{g.from}</b>{DID[g.from] && <p>{DID[g.from]}</p>}</div></li>
          <li data-no={!g.work || undefined}><Sign i={1} /><div><small>ผลงาน</small>{g.work ? <><b lang="en">{g.work[0]}</b><p>{g.work[1]}</p></> : <No />}</div>{g.work && (g.work[3] ? <video src={art("w-" + g.work[2]).replace("webp", "mp4")} poster={art("w-" + g.work[2])} aria-label={`เกม ${g.work[0]}`} autoPlay muted loop playsInline /> : <img src={art("w-" + g.work[2])} alt={`เกม ${g.work[0]}`} draggable={false} />)}</li>
          <li data-no={!g.stage || undefined}><Sign i={2} /><div><small>เวที</small>{g.stage ? <b>{g.stage}</b> : <No />}</div></li>
          <li className="srp-end"><img src={art(seal)} alt="" draggable={false} /><div><small>สอบติด</small><b>{g.to}</b><p>{uni}</p></div></li>
        </ol>
        <div className="srp-step"><button type="button" aria-label="คนก่อนหน้า" onClick={() => onStep(-1)}><Arrow back /></button><button type="button" aria-label="คนถัดไป" onClick={() => onStep(1)}><Arrow /></button></div>
        <button type="button" autoFocus className="hh-newyear-x" aria-label="ปิด" onClick={() => box.current!.close()}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg></button>
      </div>}
    </dialog>, home);
}
