import { img } from "@/lib/site";

// Competitions: a poster. The number stands behind the kid who won it (his own photo, only the room behind him removed), two more stages beside it.
// Facts: HANDOFF section 6, lib/works.ts.
const WON: [string, string, string, string][] = [
  ["win-bbl-1", "ชนะเลิศทำเกมด้วย AI", "ธนาคารกรุงเทพ x MIT Media Lab", "น้องๆ ขึ้นเวทีรับป้าย Winner งาน AI & Robotics Hackathon 2026"],
  ["win-depa", "Rising Star", "Game Talent Showcase ของ depa", "น้องๆ รับรางวัล Rising Star Student บนเวที"],
];
export const Wins = () => (
  <div className="h26-wins">
    <div className="h26-one"><b aria-hidden="true">1</b><img src={img("h26-idin-cut.webp")} alt="น้องไอดินถือถ้วยและเกียรติบัตร ชนะเลิศ NSC 2025" loading="lazy" /></div>
    <div className="h26-won">
      <h2><span>ที่ 1</span> <span>ของประเทศ</span></h2>
      <p>น้องไอดิน แข่งเขียนโปรแกรม NSC 2025</p>
      <div>{WON.map(([pic, t, d, alt]) => <figure key={pic}><img src={img(`${pic}.webp`)} alt={alt} loading="lazy" /><figcaption><strong>{t}</strong><span>{d}</span></figcaption></figure>)}</div>
    </div>
  </div>
);
