import { img } from "./site";

// The four ways to start are one ladder: what grows is the size of the work the kid makes.
// Source: the team's "Course 2027" post (22 ธ.ค. 2569: Free = part of project, Pathway 990 = small to mini project, Starways 1990 = mini project,
// Star_up x12 = commercial product) and พี่ไอดิน's Miro (free trial Path > buy a Pathway; the Path's maker checks the quests; trainers help in the community).
// Home and the one course template (app/start/[id]) both read this list: a new course is one more entry here, no new page.
// S(...) marks a value the team has not confirmed; it is underlined with dashes on the page.
export type Fact = { v: string; sample?: boolean };
const S = (v: string): Fact => ({ v, sample: true });
const F = (v: string): Fact => ({ v });

export type Course = {
  id: string; name: string; hook: string; line: string; forWho: string; bg: string;
  pic: string; clip?: string; picNote?: string; contain?: boolean;
  makes: string; price: Fact; get: Fact[]; steps: { t: string; d: string }[];
  works: { img: string; name: string; by: string }[]; cta: string;
};
const P = (d: string) => `/hamtercocol/map-app/projects/${d}/poster.jpg`;

export const COURSES: Course[] = [
  { id: "free", name: "ลองฟรี", makes: "ทำบางส่วนของงาน", hook: "ลองทำบางส่วนของงานจริง", line: "เรียน Path ทดลองใน HamsQuest ก่อน แล้วค่อยตัดสินใจ", forWho: "ไม่เคยทำมาก่อน", bg: "#ffe6cc",
    pic: img("h26-piece.webp"), contain: true, picNote: "ชิ้นส่วนจากเกม Overblend ของน้องออกัส", price: F("ฟรี"),
    get: [F("ชิ้นส่วนของงานที่ทำเอง"), F("รู้ว่าตัวเองชอบทำเกม เว็บ แอป หรือ IoT")],
    steps: [{ t: "เข้า HamsQuest", d: "เรียนออนไลน์ ไม่ต้องเขียนโปรแกรมเป็นมาก่อน" }, { t: "ทำ Path ทดลอง", d: "ทำตามเควสทีละขั้น" }, { t: "เลือก Pathway ต่อ", d: "ถ้าชอบ ก็ไปทำงานทั้งชิ้น" }],
    works: [], cta: "ทัก LINE ขอลองฟรี" },
  { id: "pathway", name: "Pathway", makes: "ได้งานเล็กทั้งชิ้น", hook: "ทำงานเล็กของตัวเองจนเสร็จทั้งชิ้น", line: "มีเควสบอกทีละขั้นว่าต้องทำอะไร เรียนตอนไหนก็ได้", forWho: "ชอบเรียนเอง", bg: "#ffcf9e",
    pic: "/hamtercocol/map-app/projects/overblend/slide-1.jpg", picNote: "เกม Overblend ของน้องออกัส", price: F("990 บาท"),
    get: [F("ผลงานชิ้นเล็กของตัวเอง 1 ชิ้น"), F("พื้นฐานที่เอาไปทำงานชิ้นใหญ่กว่าเดิมได้")],
    steps: [{ t: "รับเควส", d: "แต่ละด่านบอกชัดว่าต้องทำอะไร" }, { t: "ทำเอง", d: "ติดตรงไหน ถามเทรนเนอร์ในคอมมูนิตี้ได้" }, { t: "ส่งตรวจ", d: "คนที่สร้าง Path เป็นคนตรวจ ยังไม่ผ่านก็แก้แล้วส่งใหม่" }],
    works: [], cta: "ทัก LINE ถามเรื่อง Pathway" },
  { id: "starways", name: "Starways", makes: "งานใหญ่ขึ้น มีเมนเทอร์", hook: "ทำงานที่ใหญ่ขึ้น โดยมีเมนเทอร์ดูแล", line: "เรียนแบบ Pathway แต่มีเมนเทอร์คอยช่วยดูงาน", forWho: "อยากมีคนช่วยดู", bg: "#ffac61",
    pic: img("win-iot.webp"), picNote: "ผลงาน IoT ของน้องในงานแข่ง Coding Thailand", price: F("1,990 บาท"),
    get: [F("มินิโปรเจกต์ของตัวเอง 1 ชิ้น"), F("คำแนะนำจากเมนเทอร์ระหว่างทำ")],
    steps: [{ t: "คุยกับเมนเทอร์", d: "เลือกงานที่น้องอยากทำจริง" }, { t: "ทำทีละเควส", d: "ติดตรงไหน ถามเมนเทอร์ได้" }, { t: "แก้จนผ่าน", d: "เมนเทอร์บอกว่าควรแก้อะไร" }],
    works: [], cta: "ทัก LINE ถามเรื่อง Starways" },
  { id: "starup", name: "Star_up", makes: "ทำของที่ขายได้จริง", hook: "ทำผลงานให้เป็นของที่ขายได้", line: "มีผลงานแล้ว อยากให้คนใช้จริงและได้เงินจริง", forWho: "มีผลงานแล้ว", bg: "#ff7a1a",
    pic: img("h26-giggles.webp"), picNote: "Giggles Map ของน้องคริส", price: S("รอประกาศราคา"),
    get: [F("ผลงานที่พร้อมขาย")],
    steps: [{ t: "หาคนที่จะใช้", d: "ถามว่าเขาเดือดร้อนเรื่องอะไร" }, { t: "ให้เขาลองใช้", d: "แล้วแก้ตามที่เขาบอก" }, { t: "เปิดขาย", d: "ตั้งราคา และไปนำเสนอให้คนซื้อ" }],
    works: [], cta: "ทัก LINE ถามเรื่อง Star_up" },
];
const W = {
  reslash: { img: img("afo-reslash.webp"), name: "RE//SLASH", by: "น้องดินสอ" },
  potato: { img: img("afo-potato.webp"), name: "Potatogame", by: "น้องธาม" },
  tripora: { img: img("afo-tripora.webp"), name: "TripOra", by: "น้องเตอร์" },
  tax: { img: P("easytax"), name: "easytax", by: "น้องรุต" },
  giggles: { img: P("giggles-map"), name: "Giggles Map", by: "น้องคริส" },
  parkin: { img: img("afo-smartparkin.webp"), name: "SmartParkin'", by: "น้องปันปัน" },
};
COURSES[0].works = [W.potato, W.tax, W.giggles];
COURSES[1].works = [W.reslash, W.tax, W.tripora];
COURSES[2].works = [W.potato, W.giggles, W.parkin];
COURSES[3].works = [W.giggles, W.parkin, W.tax];

export const START = (id: string) => `/hamtercocol/next/start/${id}/`;
export const HOME26 = "/hamtercocol/next/home2026/";
