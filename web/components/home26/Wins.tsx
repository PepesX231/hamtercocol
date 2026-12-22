import { img } from "@/lib/site";

// Competitions: the biggest win with its maker large, the other stages beside it, every photo whole. Facts: HANDOFF section 6, lib/works.ts.
const WON: [string, string, string, string][] = [
  ["win-bbl-1", "ชนะเลิศ", "ทำเกมด้วย AI ธนาคารกรุงเทพ x MIT Media Lab", "น้องๆ ขึ้นเวทีรับป้าย Winner งาน AI & Robotics Hackathon 2026"],
  ["win-depa", "Rising Star", "Game Talent Showcase ของ depa", "น้องๆ รับรางวัล Rising Star Student บนเวที"],
];
export function Wins() {
  return (
    <div className="h26-wins">
      <figure className="h26-idin"><img src={img("win-idin.webp")} alt="น้องไอดินถือถ้วยและเกียรติบัตร ชนะเลิศ NSC 2025" loading="lazy" /></figure>
      <div className="h26-first1"><h2>ที่ 1 ของประเทศ</h2><p>น้องไอดิน ทำแอปช่วยคนพูดลำบากฝึกพูด ชนะเลิศ NSC 2025</p></div>
      {WON.map(([pic, t, d, alt]) => <figure key={pic}><img src={img(`${pic}.webp`)} alt={alt} loading="lazy" /><figcaption><strong>{t}</strong><span>{d}</span></figcaption></figure>)}
    </div>
  );
}
