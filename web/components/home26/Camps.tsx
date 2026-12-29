import { START } from "@/lib/pathway";

// Two small product cards (owner, 30 ธ.ค., ref: Apple's row of products, but smaller): few words on top, the product big under them,
// seen from a low or close camera and cut by the card's edge. Facts: hamsterhub.co/aib and lib/pathway.ts (the web camp has no class dates yet).
const art = "/hamtercocol/next/home26/camp/";
const Go = () => <svg className="hh-camp-go" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>;
export function Camps() {
  return (
    <div className="hh-camps">
      <a className="hh-camp hh-camp-game" href="https://www.hamsterhub.co/aib">
        <small>Path of AI Battlefield</small>
        <h3>สร้างเกมใน 2 สัปดาห์</h3>
        <p>เหมาะกับคนไม่เคยทำเกม</p>
        <p className="hh-camp-price">490 บาท <span className="nw">28 ธ.ค. ถึง 8 ม.ค.</span></p>
        <img src={art + "robot.webp"} alt="" loading="lazy" />
        <Go />
      </a>
      <a className="hh-camp hh-camp-web" href={START("web")}>
        <small>เว็บ</small>
        <h3>ร้านออนไลน์ของตัวเอง</h3>
        <p>เหมาะกับคนมีของอยากขาย</p>
        <p className="hh-camp-price">990 บาท <span className="nw">รอประกาศวันเรียน</span></p>
        <img src={art + "web.webp"} alt="" loading="lazy" />
        <Go />
      </a>
    </div>
  );
}
