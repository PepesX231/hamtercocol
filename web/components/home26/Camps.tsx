import { AutoVideo } from "@/components/AutoVideo";
import { START } from "@/lib/pathway";
import { img } from "@/lib/site";

// The camps on sale: one wide row each with everything a visitor needs to decide (what they make, dates, place, price, button).
// AI Battlefield: facts from hamsterhub.co/aib. The web Path: lib/pathway.ts; its class dates are not announced yet.
const V = "/hamtercocol/next/home26/live/pob-site/img/v/hero";
export function Camps() {
  return (
    <div className="hh-camps">
      <article className="hh-camp hh-camp-game">
        <div className="hh-camp-pic">
          <AutoVideo src={V + ".mp4"} poster={V + ".webp"} aria-hidden="true" />
          <small>Save The (real)World ผลงานของ Pun, กร, อัด, ปลื้ม</small>
        </div>
        <div className="hh-camp-info">
          <p className="hh-camp-kind">Path of AI Battlefield</p>
          <h3><span className="nw">สร้างเกมเป็น</span> <span className="nw">ใน 2 สัปดาห์</span></h3>
          <ul><li>28 ธ.ค. – 8 ม.ค.</li><li>เรียนออนไลน์บน Discord</li><li>ไม่ต้องมีพื้นฐาน</li></ul>
          <div className="hh-camp-buy"><p><s>990</s> <strong>490</strong> บาท</p><a href="https://www.hamsterhub.co/aib">สมัครค่ายเกม</a></div>
        </div>
      </article>
      <article className="hh-camp hh-camp-web">
        <div className="hh-camp-pic"><img src={img("p-web.webp")} alt="ตัวอย่างหน้าร้านออนไลน์และหน้าสแกนจ่ายเงิน" loading="lazy" /></div>
        <div className="hh-camp-info">
          <p className="hh-camp-kind">เว็บ</p>
          <h3><span className="nw">สร้างร้านออนไลน์</span> <span className="nw">ของตัวเอง</span></h3>
          <ul><li>มีหน้าร้าน ลูกค้าสแกนจ่ายได้</li><li>รอประกาศวันเรียน</li></ul>
          <div className="hh-camp-buy"><p><strong>990</strong> บาท</p><a href={START("web")}>ดูรายละเอียด</a></div>
        </div>
      </article>
    </div>
  );
}
