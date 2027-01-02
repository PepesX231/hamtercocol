import { START } from "@/lib/pathway";
import { InView } from "./InView";

// Two camps of the same weight (owner, 3 ม.ค.: "2 อันนี้น่าจะสำคัญพอๆกัน"). Two cards of the same size beside each other felt strange to him the same evening: twins, nowhere for the eye to land.
// So they are ONE picture, like the screen of a game where you choose your side: the cut is the stroke of the robot's sword, each half is a link. A pointer on one half darkens the other.
// "สร้างเกม" = Save The (real)World by Pun, กร, อัด, ปลื้ม: the robot, the arena, the sword goes up before the red gate. "Roblox" = the two heroes of The Last Host (เข้ารอบชิง NSC) in their neon gate, Slap Shot in between.
// The two words are in the picture, so that the sword and the heads pass before them; the h3 keeps them for readers. dev/hero3d/camp.sh makes camp/duo*.
// Facts: hamsterhub.co/aib and lib/pathway.ts; the Roblox camp is one week, 11 to 17 ม.ค. (เก้น, 3 ม.ค.). Prices 190 and 990: the owner, 1 and 3 ม.ค. 2570.
const art = "/hamtercocol/next/home26/camp/";
const CAMPS = [
  { k: "game", href: "https://www.hamsterhub.co/aib", of: "Path of AI Battlefield", word: "สร้างเกม", say: "ใน 2 สัปดาห์", p: "ไม่เคยทำเกมก็มาได้", baht: 190, days: "28 ธ.ค. ถึง 8 ม.ค." },
  { k: "rbx", href: START("roblox"), of: "Roblox Studio", word: "Roblox", say: "ทำเกมใน 1 สัปดาห์", p: "ชวนเพื่อนเข้ามาเล่นได้จริง", baht: 990, days: "11 ถึง 17 ม.ค." },
];
export function Camps() {
  return (
    <div className="hh-camps" data-float="">
      <picture><source media="(min-width:700px)" srcSet={art + "duo.webp"} /><img src={art + "duo-m.webp"} alt="" loading="lazy" decoding="async" /></picture>
      <InView src={art + "duo.mp4"} phone={art + "duo-m.mp4"} />
      {CAMPS.map((c) => (
        <a key={c.k} className={`hh-camp hh-camp-${c.k}`} href={c.href}>
          <small>{c.of}</small>
          <h3><b>{c.word}</b>{c.say}</h3>
          <p>{c.p}</p>
          <p className="hh-camp-price"><span>{c.baht} บาท</span><span className="nw">{c.days}</span></p>
          <span className="hh-camp-out" aria-hidden="true">ดูแคมป์<svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" /></svg></span>
        </a>
      ))}
    </div>
  );
}
