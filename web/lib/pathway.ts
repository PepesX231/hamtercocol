import { img } from "./site";

// What a visitor can pick: Paths. One Path = one work the kid makes, by quests in HamsQuest, in any order (พี่ไอดิน, 23 ธ.ค. 2569).
// "free" is the trial Path (part of a work). Home shows them as a row of cards; app/start/[id] is the one template for all of them:
// a new Path is one more entry here, no new page.
// Prices: the team's "Course 2027" post (Pathway 990, with a mentor = Starways 1,990; the web shop 590: the owner, 1 ม.ค. 2570). Path names are proposals, not a list from the team.
// On the pages a Path is called "Route", the same word as the Hams Route store. No start date yet: the page says to ask in LINE (when: null).
export type Fact = { v: string };
const F = (v: string): Fact => ({ v });

export type Course = {
  id: string; kind?: string; name: string; hook: string; line: string; bg: string; cut: string; tint: string; floor: string; // home card: the work cut out of its picture, the card's two colours
  pic: string; clip?: string; picNote: string; at?: string; // at: which part of the picture stays in the frame
  price: Fact; when?: Fact | null; mentor?: Fact; get: Fact[]; steps: { t: string; d: string }[];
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
  lasthost: { img: "/hamtercocol/next/home26/camp/lasthost.webp", name: "The Last Host", by: "น้องปัณณ์" },
  slap: { img: "/hamtercocol/next/home26/camp/slap.webp", name: "Slap Shot", by: "น้องเท็น" },
  exit: { img: P("smartexit"), name: "SmartExit", by: "น้องโบนัส" },
};
const QUESTS = [{ t: "รับเควส", d: "แต่ละด่านบอกชัดว่าต้องทำอะไร" }, { t: "ทำเอง", d: "ติดตรงไหน ถามเทรนเนอร์ในคอมมูนิตี้ได้" }, { t: "ส่งตรวจ", d: "คนที่สร้าง Route เป็นคนตรวจ ยังไม่ผ่านก็แก้แล้วส่งใหม่" }];
const PATH = { price: F("990 บาท"), when: null, mentor: F("1,990 บาท"), steps: QUESTS, cta: "ทัก LINE สมัคร Route นี้" };

export const FREE: Course =
  { id: "free", name: "ลองชิ้นแรกก่อน", hook: "ลองทำบางส่วนของงานจริง", line: "เรียน Route ทดลองใน HamsQuest ก่อน แล้วค่อยตัดสินใจ", bg: "#ffe6cc", cut: img("p-free.webp"), tint: "#f6e4cd", floor: "#8a5a2b",
    pic: "/hamtercocol/map-app/projects/overblend/slide-1.jpg", at: "100% 50%", picNote: "ตัวอย่าง: Overblend ของน้องออกัส", price: F("ฟรี"),
    get: [F("ชิ้นส่วนของงานที่ทำเอง"), F("รู้ว่าตัวเองชอบทำเกม เว็บ แอป หรือ IoT")],
    steps: [{ t: "เข้า HamsQuest", d: "เรียนออนไลน์ ไม่ต้องเขียนโปรแกรมเป็นมาก่อน" }, { t: "ทำ Route ทดลอง", d: "ทำตามเควสทีละขั้น" }, { t: "เลือก Route ต่อ", d: "ถ้าชอบ ก็ไปทำงานทั้งชิ้น" }],
    works: [W.potato, W.tax, W.giggles], cta: "ทัก LINE ขอลองฟรี" };
export const PATHS: Course[] = [
  { ...PATH, id: "game", kind: "เกม", name: "เกมที่เพื่อนขอเล่นซ้ำ", hook: "ออกแบบเอง เขียนเอง แล้วส่งให้เพื่อนเล่นได้จริง", line: "", bg: "#ffc93c", cut: img("p-game.webp"), tint: "#ffe28f", floor: "#f5a800",
    pic: img("afo-reslash.webp"), clip: img("afo-reslash.mp4"), picNote: "ตัวอย่าง: RE//SLASH ของน้องดินสอ", get: [F("เกมของตัวเอง 1 เกม"), F("พื้นฐานเขียนโปรแกรมที่เอาไปทำเกมถัดไปได้")], works: [W.reslash, W.potato, W.overblend] },
  { ...PATH, price: F("590 บาท"), id: "web", kind: "เว็บ", name: "ร้านออนไลน์ของตัวเอง", hook: "มีหน้าร้าน มีสินค้า ลูกค้าสแกนจ่ายได้", line: "", bg: "#8fd0f2", cut: img("p-web.webp"), tint: "#c3e2f8", floor: "#2273b5",
    pic: img("path-web.webp"), picNote: "ตัวอย่าง: DealerHub ของน้องแฟนต้า", get: [F("เว็บร้านของตัวเอง 1 เว็บ"), F("พื้นฐานทำเว็บที่เอาไปทำงานอื่นต่อได้")], works: [W.dealer, W.tax, W.thiew] },
  { ...PATH, id: "app", kind: "แอป", name: "แอปล่าแสตมป์ทั่วไทย", hook: "ไปถึงที่ไหน กดเช็กอิน แล้วเก็บแสตมป์", line: "", bg: "#a9dc8f", cut: img("p-app.webp"), tint: "#cfecc2", floor: "#3f8f35",
    pic: img("h26-giggles.webp"), picNote: "ตัวอย่าง: Giggles Map ของน้องคริส", get: [F("แอปของตัวเอง 1 แอป"), F("พื้นฐานทำแอปที่เอาไปทำงานอื่นต่อได้")], works: [W.giggles, W.tripora, W.growa] },
  { ...PATH, id: "iot", kind: "IoT", name: "ตู้จอดรถคิดเงินเอง", hook: "จับเวลา คิดค่าจอด แล้วให้สแกนจ่าย", line: "", bg: "#ffae85", cut: img("p-iot.webp"), tint: "#ffd3bd", floor: "#c9471a",
    pic: "/hamtercocol/next/route-art/parkin.webp", picNote: "ตัวอย่าง: SmartParkin' ของน้องปันปัน", get: [F("อุปกรณ์ที่ทำงานเองได้ 1 ชิ้น"), F("พื้นฐานต่อวงจรและสั่งงานด้วยโค้ด")], works: [W.parkin, W.voice, W.exit] },
];
// 3 ม.ค. (owner): the second camp on the home page is Roblox, 990; the web shop is no longer offered there. One week, 11 to 17 ม.ค. (เก้น, the same night).
const ROBLOX: Course =
  { ...PATH, mentor: undefined, when: F("1 สัปดาห์ 11 ถึง 17 ม.ค."), id: "roblox", kind: "เกม Roblox", name: "ทำเกม Roblox ของตัวเอง", hook: "ออกแบบเอง เขียนเอง แล้วชวนเพื่อนเข้ามาเล่นได้จริง", line: "", bg: "#1a123c", cut: img("p-game.webp"), tint: "#ffe28f", floor: "#f5a800", cta: "ทัก LINE สมัครแคมป์นี้",
    pic: "/hamtercocol/next/home26/camp/roblox-page.webp", picNote: "ตัวอย่าง: The Last Host ทำด้วย Roblox Studio เข้ารอบชิง NSC", get: [F("เกม Roblox ของตัวเอง 1 เกม"), F("พื้นฐาน Roblox Studio ที่เอาไปทำเกมถัดไปได้")], works: [W.lasthost, W.slap, W.potato] };
export const COURSES: Course[] = [FREE, ROBLOX, ...PATHS];

export const START = (id: string) => `/hamtercocol/next/start/${id}/`;
export const HOME26 = "/hamtercocol/next/";
