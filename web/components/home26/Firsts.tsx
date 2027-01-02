import { Arrow } from "./Arrow";

// Three first places, each with its own real picture (owner, 1 ม.ค.: "ได้รางวัลระดับประเทศ ที่ 1 ผลงาน"). Torn prints like those of the first screen (dev/hero-kid/paper), and its headline answered.
// One app, one hackathon, one game (เก้น, 3 ม.ค.: fewer games). Facts: lib/works.ts (the team's sheet), the sign in the students' hands for the hackathon. The prize is the large word, the work the small one.
const art = "/hamtercocol/next/home26/world/";
const WINS = [
  { k: "mit", w: 741, h: 492, prize: "ชนะเลิศ", work: ["AI & Robotics Hackathon 2026", "Bangkok Bank x MIT Media Lab"], alt: "น้องๆ ถือป้าย Winner บนเวที" },
  { k: "depa", w: 870, h: 506, prize: "200,000 บาท", work: ["ชนะ depa 2026", "เกม Apocalypse Building"], alt: "ภาพจากเกม Apocalypse Building" },
  { k: "revoice", w: 795, h: 358, prize: "ชนะเลิศ", work: ["NSC 2025 ระดับประเทศ", "แอปฝึกพูด ReVoice"], alt: "น้องไอดินกับแอป ReVoice บนคอมและมือถือ" },
];
export function Firsts() {
  return (
    <section className="hh-firsts" aria-labelledby="hh-firsts-t">
      <h2 id="hh-firsts-t"><span className="nw">คำตอบ</span><span className="nw">ที่ไม่มีในข้อสอบ</span></h2>
      <div>{WINS.map((x) => <figure key={x.k} className={"hh-first-" + x.k}><img src={art + `win-${x.k}.webp`} alt={x.alt} width={x.w} height={x.h} loading="lazy" decoding="async" draggable={false} /><figcaption><b>{x.prize}</b>{x.work.map((t) => <span key={t} className="nw">{t}</span>)}</figcaption></figure>)}</div>
      <a className="hh-firsts-all" href="https://www.hamsterhub.co/nest">ดูรางวัลทั้งหมด<Arrow /></a>
    </section>
  );
}
