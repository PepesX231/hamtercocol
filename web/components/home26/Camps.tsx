import { START } from "@/lib/pathway";
import { InView } from "./InView";

// Two product cards (owner, 30 ธ.ค.), as wide together as the event above; the one with class dates is the big one. The game camp is a film: the robot of Path of AI Battlefield burning, made by dev/hero3d/robot.sh.
// The web camp follows his ref pin.it/8vcSYy8Fl: white, one huge black word cut by the edges, things of a shop floating near and far
// (dev/hero3d/shop). Facts: hamsterhub.co/aib and lib/pathway.ts (the web camp has no class dates yet).
const art = "/hamtercocol/next/home26/camp/";
export function Camps() {
  return (
    <div className="hh-camps">
      <a data-float="" className="hh-camp hh-camp-game" href="https://www.hamsterhub.co/aib">
        <InView src={art + "robot.mp4"} poster={art + "robot.webp"} />
        <small>Path of AI Battlefield</small>
        <h3>สร้างเกมใน 2 สัปดาห์</h3>
        <p>เหมาะกับคนไม่เคยทำเกม</p>
        <p className="hh-camp-price">490 บาท <span className="nw">28 ธ.ค. ถึง 8 ม.ค.</span></p>
        <span className="hh-camp-out" aria-hidden="true">ดูแคมป์<svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" /></svg></span>
      </a>
      <a data-float="" className="hh-camp hh-camp-web" href={START("web")}>
        <h3><b>ร้าน</b>ออนไลน์<span>ของตัวเอง</span></h3>
        <p>เหมาะกับคน<br />มีของอยากขาย</p>
        <p className="hh-camp-price">990 บาท<br />รอประกาศวันเรียน</p>
        <span className="hh-camp-out" aria-hidden="true">ดูแคมป์<svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" /></svg></span>
        {(["green", "orange", "phone", "blue"] as const).map((n) => <i key={n} className={"hh-shop-" + n}><img src={art + n + ".webp"} alt="" loading="lazy" /></i>)}
      </a>
    </div>
  );
}
