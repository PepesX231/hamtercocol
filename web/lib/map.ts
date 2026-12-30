import { img } from "./site";
import { AFO_WORKS } from "./afo";

// Data for the top of the home page (map, กิจกรรม, Thailand Game Show, All for One). Only facts we can point to:
// - names and makers: the map's review data (hamsterhub-hall-of-fame-map, public/__local-preview/data.json)
// - awards: the team sheet (TGGS 2026 Top 12 for RE//SLASH) and the owner (depa 2026 winner for Apocalypis Building);
//   Potatogame and The Last Host from the live Hall of Fame sheet (6 ธ.ค.)
// - camp: the Portfolio Camp page (github.com/PepesX231/PortfolioCamp)
// RE//SLASH is the newer name of SLASH//SPEED (same game by น้องดินสอ), so it is listed once.

// &v= changes with every map build so browsers drop their cached copy of the map page (GitHub Pages caches 10 min)
export const MAP_APP = "/hamtercocol/map-app/?embed&v=4NlYcTrH-2";

// mapProject: the same work's id in the 3D map's data, so a student card on the map can jump here.
// mock: a stand-in until the team sends the work (the owner, 28 พ.ย.); shown as a plain All for One card, no clip.
// tone: the game's own colours for the Thailand Game Show stage (bg: the pale page wash, card: the strong card colour),
// picked from each clip's footage (RE//SLASH purple, Apocalypis fire, Potatogame desert, TripOra sky, The Last Host night blue).
export type Work = { id: string; name: string; by: string; award?: string; clip?: string; poster?: string; mapProject?: string; mock?: boolean; star?: string;
  tone?: { bg: string; card: string } };

// Thailand Game Show (the owner, 27 พ.ย.: this row is the Game Show works)
export const GAME_SHOW: Work[] = [
  { id: "reslash", name: "RE//SLASH", by: "น้องดินสอ", award: "TGGS 2026 Top 12", clip: img("afo-reslash.mp4"), poster: img("afo-reslash.webp"), mapProject: "project-reslash", tone: { bg: "#efe5f8", card: "#6a3d8f" } },
  { id: "apocalypis", name: "Apocalypis Building", by: "น้องฟาร์", award: "ชนะเลิศ depa 2026", clip: img("afo-apocalypis.mp4"), poster: img("afo-apocalypis.webp"), tone: { bg: "#fbe3d6", card: "#a9361c" } },
  { id: "potato", name: "Potatogame", by: "น้องธาม", award: "Roblox Creative Challenge 2026", clip: img("afo-potato.mp4"), poster: img("afo-potato.webp"), mapProject: "project-potatogame", tone: { bg: "#f6ebd3", card: "#a8742a" } },
  { id: "tripora", name: "TripOra", by: "น้องเตอร์", clip: img("afo-tripora.mp4"), poster: img("afo-tripora.webp"), mapProject: "project-tripora", tone: { bg: "#ddeff4", card: "#2e7c93" } },
  { id: "lasthost", name: "The Last Host", by: "น้องปัณณ์", award: "NSC 2026", clip: img("afo-lasthost.mp4"), poster: img("afo-lasthost.webp"), mapProject: "project-the-last-host", tone: { bg: "#e0e8f5", card: "#1f4a7c" } },
];

// All for One University: the real works from the team sheet (lib/afo.ts), SmartParkin' in the middle.
export const ALL_FOR_ONE: Work[] = AFO_WORKS;

// Sections of the home page the map can send visitors to (see components/MapFrame.tsx).
export const SECTIONS = { tgs: "Thailand Game Show", afo: "All for One" } as const;

// AI Kickoff (owner 13 ธ.ค.: AI KICKSTARTER 3 ended, this is the newest activity; facts from hamsterhub.co/kickoff:
// "AI Kickoff ใช้ AI เป็นใน 2 ชั่วโมง", 18 ธ.ค. 2569, 19:00–21:00 น., Discord, ฟรี)
export const KICKOFF = {
  name: "AI Kickoff",
  hook: "ใช้ AI เป็นใน 2 ชั่วโมง",
  // the team banner's own line
  gift: "ของขวัญวันปีใหม่ ให้เด็กไทยทุกคน",
  date: "18 ธ.ค. 2569",
  time: "19:00–21:00 น.",
  where: "Discord",
  price: "ฟรี",
  page: "https://www.hamsterhub.co/kickoff",
};

// AI KICKSTARTER 3 (owner 6 ธ.ค.: the newest activity; facts from the camp page github.com/PepesX231/AIKICKKK-3 and
// hamsterhub.co: 11–13 ธ.ค. 2569, online on Discord, สายเกม และ สายเว็บ, 190 บาท)
export const KICK = {
  name: "AI KICKSTARTER 3",
  when: "11–13 ธ.ค. 2569",
  where: "ออนไลน์ผ่าน Discord",
  price: "190 บาท",
  // the team's own camp page (the hamster's promo on the map links here too, Hamster Studio 6 ธ.ค.)
  page: "https://www.hamsterhub.co/aikick3",
  // the camp page FAQ: "190 บาท สมัครโดยทัก LINE ทีมงาน", so the button opens the team's LINE
  apply: "https://page.line.me/jkm4247u?openQrModal=true",
};

// Portfolio Camp (4–6 ธ.ค. 2569, ended); kept for components/map/CampCards.tsx
export const CAMP = {
  name: "Portfolio Camp",
  for: "TCAS 1",
  when: "4–6 ธ.ค. 2569",
  where: "ออนไลน์ผ่าน Discord",
  price: "190 บาท",
  apply: "https://www.hamsterhub.co/portcamp",
  // camp page: "รุ่นพี่มหาลัย คุยกับน้องทุกคืน" (4–6 ธ.ค., evenings)
  nights: "ทุกคืน คุยกับรุ่นพี่มหาลัย",
  // shared part of the camp (camp page: HamsVillage, รุ่นพี่มหาลัย คุยกับน้องทุกคืน, บูธโชว์ผลงาน วันสุดท้ายของค่าย)
  // owner 1 ธ.ค. (team brief): both tracks end at an online booth in HamsVillage
  booth: "วันสุดท้าย เปิดบูธนำเสนอผลงานออนไลน์",
  together: "ทั้งสองแบบอยู่ในหมู่บ้านออนไลน์ HamsVillage เดียวกัน ทุกคืนรุ่นพี่มหาลัยเข้ามาคุยด้วย และวันสุดท้ายน้องได้เปิดบูธโชว์ผลงานให้เพื่อนเดินดู",
  // words checked against the camp page (PortfolioCamp, 29 พ.ย.): Portfolio "มีผลงานแล้ว … พอร์ต 1 เล่ม พร้อมยื่น",
  // Project: the owner (29 พ.ย.) says the camp gives a game concept and ideas, not a game or a finished work (the camp page
  // still says "เกม 1 เกม"; the team should fix it there); the page marks the portfolio picture as an example
  // and COMMAND SELECT as real work, so the tiles do too.
  // 29 พ.ย. (พี่'s review): each track is told by a hamster who is that kind of student; the result is what the camp gives
  tracks: [
    { name: "Portfolio Track", grades: ["Dek 70"], does: "ทำพอร์ต ซ้อมสัมภาษณ์ โชว์ผลงาน", makes: [] as string[], bg: img("camp-portfolio-board2.webp"),
      stats: [["พอร์ต 1 เล่ม", "พร้อมยื่น"], ["ซ้อม", "สัมภาษณ์"], ["บูธ", "โชว์ผลงาน"]], logos: [img("st-tcas70-clean.webp")],
      // callouts on the picture (x, y in % of the 16:10 picture; owner 1 ธ.ค.)
      points: [{ x: 36, y: 56, t: "ซ้อมสัมภาษณ์กับกรรมการ" }, { x: 63, y: 38, t: "จัดหน้าพอร์ต" }, { x: 78, y: 68, t: "เขียน SOP" }], who: img("why-cheek.webp"), say: "มีผลงานแล้ว แต่ยังไม่มีพอร์ต", get: "ได้พอร์ต 1 เล่ม", tag: "ภาพตัวอย่าง",
      // พี่เก้น 1 ธ.ค. ("ภาพขายกิจกรรมไม่รู้เรื่อง"): say what the 3 days are; steps are the camp page's own (PortfolioCamp index.html)
      steps: ["เล่าเรื่องผลงาน", "เขียน SOP", "จัดหน้าพอร์ต"],
      // owner 1 ธ.ค.: content first — a few lines the reader can picture (facts: the camp page's Portfolio Track)
      story: "ผลงานที่ทำมาทั้งหมดยังกระจายอยู่หลายโฟลเดอร์ 3 วันนี้น้องจะเรียงมันเป็นเรื่องเดียว เขียนว่าทำไมอยากเข้าคณะนี้ แล้วจัดออกมาเป็นเล่มที่พร้อมยื่น TCAS รอบ 1",
      // the portfolio pages cut out of their coral background (img/camp-portfolio-cut.webp, from camp-portfolio.webp)
      media: { img: img("camp-portfolio-cut.webp") },
      // owner 29 พ.ย.: logos (as die-cut stickers, img/st-*.webp) stand in for "จบค่าย" in the heading, each with one plain line for people who don't know them (facts: PortfolioCamp page)
      tools: [{ logo: img("st-tcas70.webp"), name: "TCAS 70", say: "", wide: true }] },
    { name: "Project Track", grades: ["Dek 71", "Dek 72"], does: "ออกแบบผลงาน นำเสนอไอเดีย", makes: ["เกม Roblox Unity", "เว็บไซต์ แอปพลิเคชัน"], bg: img("concept-board3.webp"),
      stats: [["เว็บ แอป", "ออกแบบเอง"], ["ไอเดีย", "นำเสนอ"]], logos: [img("st-roblox-studio.webp"), img("st-unity.webp")],
      points: [{ x: 24, y: 36, t: "ออกแบบด่าน" }, { x: 30, y: 80, t: "ออกแบบตัวละคร" }, { x: 76, y: 60, t: "วางระบบเกม" }], who: img("n-gamer.webp"), say: "ยังไม่มีผลงาน อยากเริ่มคิดเกม", get: "ได้คอนเซ็ปเกม", tag: "ภาพตัวอย่างคอนเซ็ปเกม",
      steps: ["คิดไอเดียเกม", "ออกแบบวิธีเล่น", "ฝึกนำเสนอ"],
      story: "เกมที่น้องเคยคิดเล่นๆ อยู่ในหัว จะถูกเล่าออกมาให้ชัด ตัวละครเป็นใคร เล่นยังไง สนุกตรงไหน จนเป็นคอนเซ็ปที่เล่าให้คนอื่นฟังแล้วเห็นภาพตาม",
      // owner 1 ธ.ค.: concept sheets (level, character, environment, town) show what "คอนเซ็ปเกม" means better than a finished game;
      // pictures the owner found and sent, shown as examples
      media: { img: img("concept-board.webp") },
      // owner 1 ธ.ค.: only an idea/concept comes out of this track, so no game-engine logos
      tools: [] as { logo: string; name: string; say: string }[] },
  ],
};
