import { img } from "./site";

// What a visitor can pick: Paths. One Path = one work the kid makes, by quests in HamsQuest, in any order (พี่ไอดิน, 23 ธ.ค. 2569).
// "free" is the trial Path (part of a work). Home shows PATHS as a carousel; app/start/[id] is the one template for all of them:
// a new Path is one more entry here, no new page.
// Prices: the team's "Course 2027" post (Pathway 990, with a mentor = Starways 1,990). Path names are proposals, not a list from the team.
// S(...) marks a value the team has not confirmed; it is underlined with dashes on the page.
export type Fact = { v: string; sample?: boolean };
const S = (v: string): Fact => ({ v, sample: true });
const F = (v: string): Fact => ({ v });

export type Course = {
  id: string; kind?: string; name: string; hook: string; line: string; bg: string; card?: string; light?: boolean; // card: the carousel's background; light: dark text on it
  pic: string; clip?: string; picNote: string; contain?: boolean;
  price: Fact; when?: Fact; mentor?: Fact; get: Fact[]; steps: { t: string; d: string }[];
  works: { img: string; name: string; by: string }[]; cta: string;
};
const P = (d: string) => `/hamtercocol/map-app/projects/${d}/poster.jpg`;

const W = {
  reslash: { img: img("afo-reslash.webp"), name: "RE//SLASH", by: "น้องดินสอ" },
  potato: { img: img("afo-potato.webp"), name: "Potatogame", by: "น้องธาม" },
  tripora: { img: img("afo-tripora.webp"), name: "TripOra", by: "น้องเตอร์" },
  tax: { img: P("easytax"), name: "easytax", by: "น้องรุต" },
  giggles: { img: P("giggles-map"), name: "Giggles Map", by: "น้องคริส" },
  parkin: { img: img("afo-smartparkin.webp"), name: "SmartParkin'", by: "น้องปันปัน" },
  overblend: { img: "/hamtercocol/map-app/projects/overblend/slide-1.jpg", name: "Overblend", by: "น้องออกัส" },
  dealer: { img: img("path-web.webp"), name: "DealerHub", by: "น้องแฟนต้า" },
  thiew: { img: P("thiew-thai"), name: "เที่ยวไทยท้องถิ่น", by: "น้องทีน" },
  growa: { img: P("growa"), name: "growa", by: "น้องพีท" },
  voice: { img: P("voice-g"), name: "VOICE-G", by: "น้องออโต้" },
  exit: { img: P("smartexit"), name: "SmartExit", by: "น้องโบนัส" },
};
const QUESTS = [{ t: "รับเควส", d: "แต่ละด่านบอกชัดว่าต้องทำอะไร" }, { t: "ทำเอง", d: "ติดตรงไหน ถามเทรนเนอร์ในคอมมูนิตี้ได้" }, { t: "ส่งตรวจ", d: "คนที่สร้าง Path เป็นคนตรวจ ยังไม่ผ่านก็แก้แล้วส่งใหม่" }];
const PATH = { price: F("990 บาท"), when: S("รอประกาศวันเรียน"), mentor: F("1,990 บาท"), steps: QUESTS, cta: "ทัก LINE สมัคร Path นี้" };

export const FREE: Course =
  { id: "free", name: "ลองฟรี", hook: "ลองทำบางส่วนของงานจริง", line: "เรียน Path ทดลองใน HamsQuest ก่อน แล้วค่อยตัดสินใจ", bg: "#ffe6cc",
    pic: img("h26-piece.webp"), contain: true, picNote: "ชิ้นส่วนจากเกม Overblend ของน้องออกัส", price: F("ฟรี"),
    get: [F("ชิ้นส่วนของงานที่ทำเอง"), F("รู้ว่าตัวเองชอบทำเกม เว็บ แอป หรือ IoT")],
    steps: [{ t: "เข้า HamsQuest", d: "เรียนออนไลน์ ไม่ต้องเขียนโปรแกรมเป็นมาก่อน" }, { t: "ทำ Path ทดลอง", d: "ทำตามเควสทีละขั้น" }, { t: "เลือก Pathway ต่อ", d: "ถ้าชอบ ก็ไปทำงานทั้งชิ้น" }],
    works: [W.potato, W.tax, W.giggles], cta: "ทัก LINE ขอลองฟรี" };
export const PATHS: Course[] = [
  { ...PATH, id: "game", kind: "เกม", name: "สร้างเกมที่เพื่อนขอเล่นซ้ำ", hook: "ออกแบบเอง เขียนเอง แล้วส่งให้เพื่อนเล่นได้จริง", line: "ไม่เคยเขียนโปรแกรมก็เริ่มได้ ทำตามเควสทีละขั้น", bg: "#ffc93c", card: "#140d2b",
    pic: img("afo-reslash.webp"), clip: img("afo-reslash.mp4"), picNote: "ตัวอย่าง: RE//SLASH ของน้องดินสอ", get: [F("เกมของตัวเอง 1 เกม"), F("พื้นฐานเขียนโปรแกรมที่เอาไปทำเกมถัดไปได้")], works: [W.reslash, W.potato, W.overblend] },
  { ...PATH, id: "web", kind: "เว็บ", name: "เปิดร้านออนไลน์ของตัวเอง", hook: "มีหน้าร้าน มีสินค้า ลูกค้าสแกนจ่ายได้", line: "ไม่เคยเขียนโปรแกรมก็เริ่มได้ ทำตามเควสทีละขั้น", bg: "#8fd0f2", card: "#04130f",
    pic: img("path-web.webp"), picNote: "ตัวอย่าง: DealerHub ของน้องแฟนต้า", get: [F("เว็บร้านของตัวเอง 1 เว็บ"), F("พื้นฐานทำเว็บที่เอาไปทำงานอื่นต่อได้")], works: [W.dealer, W.tax, W.thiew] },
  { ...PATH, id: "app", kind: "แอป", name: "ทำแอปล่าแสตมป์ทั่วไทย", hook: "ไปถึงที่ไหน กดเช็กอิน แล้วเก็บแสตมป์", line: "ไม่เคยเขียนโปรแกรมก็เริ่มได้ ทำตามเควสทีละขั้น", bg: "#a9dc8f", card: "#a5d5fb", light: true,
    pic: img("h26-giggles.webp"), picNote: "ตัวอย่าง: Giggles Map ของน้องคริส", get: [F("แอปของตัวเอง 1 แอป"), F("พื้นฐานทำแอปที่เอาไปทำงานอื่นต่อได้")], works: [W.giggles, W.tripora, W.growa] },
  { ...PATH, id: "iot", kind: "IoT", name: "สร้างตู้จอดรถที่คิดเงินเอง", hook: "จับเวลา คิดค่าจอด แล้วให้สแกนจ่าย", line: "ไม่เคยเขียนโปรแกรมก็เริ่มได้ ทำตามเควสทีละขั้น", bg: "#ffae85", card: "#161616",
    pic: img("path-iot.webp"), contain: true, picNote: "ตัวอย่าง: SmartParkin' ของน้องปันปัน", get: [F("อุปกรณ์ที่ทำงานเองได้ 1 ชิ้น"), F("พื้นฐานต่อวงจรและสั่งงานด้วยโค้ด")], works: [W.parkin, W.voice, W.exit] },
];
export const COURSES: Course[] = [FREE, ...PATHS];

export const START = (id: string) => `/hamtercocol/next/start/${id}/`;
export const HOME26 = "/hamtercocol/next/home2026/";
