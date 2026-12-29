import { AutoVideo } from "@/components/AutoVideo";
import { START } from "@/lib/pathway";
import { img } from "@/lib/site";

// Two tall cards (owner, 30 ธ.ค.: the old upright cards are right; the clip fills the whole card, the words stay easy to read,
// each card says who it suits; no rules, no bullets). AI Battlefield: facts from hamsterhub.co/aib. Web: lib/pathway.ts, no class dates yet.
const V = "/hamtercocol/next/home26/live/pob-site/img/v/hero";
export function Camps() {
  return (
    <div className="hh-camps">
      <a className="hh-camp hh-camp-game" href="https://www.hamsterhub.co/aib">
        <AutoVideo ahead="40% 0px" src={V + ".mp4"} poster={V + ".webp"} aria-hidden="true" />
        <div className="hh-camp-top">
          <p>Path of AI Battlefield</p>
          <h3>สร้างเกมใน 2 สัปดาห์</h3>
          <p className="hh-camp-for"><span className="nw">เหมาะกับคนที่ไม่เคยทำเกม</span> <span className="nw">แต่อยากมีเกมไว้ใส่พอร์ต</span></p>
        </div>
        <div className="hh-camp-end">
          <p><strong>490 บาท</strong><span>28 ธ.ค. ถึง 8 ม.ค. บน Discord</span></p>
          <b>ดูค่ายเกม</b>
        </div>
      </a>
      <a className="hh-camp hh-camp-web" href={START("web")}>
        <img src={img("p-web.webp")} alt="" loading="lazy" />
        <div className="hh-camp-top">
          <p>เว็บ</p>
          <h3>ร้านออนไลน์ของตัวเอง</h3>
          <p className="hh-camp-for"><span className="nw">เหมาะกับคนที่มีของอยากขาย</span> <span className="nw">หรืออยากมีเว็บไว้ใส่พอร์ต</span></p>
        </div>
        <div className="hh-camp-end">
          <p><strong>990 บาท</strong><span>รอประกาศวันเรียน</span></p>
          <b>ดูค่ายเว็บ</b>
        </div>
      </a>
    </div>
  );
}
