import { img } from "./site";

// The four ways to start. Home tiles and the one course template (app/start/[id]) both read this list:
// a new course is one more entry here, no new page.
// S(...) marks a SAMPLE value (price, length, schedule) the team has not confirmed; it is underlined with dashes on the page.
export type Fact = { v: string; sample?: boolean };
const S = (v: string): Fact => ({ v, sample: true });
const F = (v: string): Fact => ({ v });

export type Course = {
  id: string; name: string; hook: string; line: string; forWho: string; bg: string;
  pic: string; clip?: string; picNote?: string; contain?: boolean;
  price: Fact; length: Fact; get: Fact[]; steps: { t: string; d: string }[];
  works: { img: string; name: string; by: string }[]; cta: string;
};
const P = (d: string) => `/hamtercocol/map-app/projects/${d}/poster.jpg`;

export const COURSES: Course[] = [
  { id: "free", name: "ลองฟรี", hook: "ลองทำชิ้นแรกก่อน ไม่ต้องจ่าย", line: "ยังไม่รู้ว่าชอบไหม ก็มาลองได้", forWho: "ไม่เคยทำมาก่อน", bg: "#ffe2c2",
    pic: img("cs-make.webp"), contain: true, price: F("ฟรี"), length: S("3 วัน"),
    get: [S("ผลงานชิ้นเล็ก 1 ชิ้น"), F("รู้ว่าตัวเองชอบทำเกม เว็บ หรือแอป")],
    steps: [{ t: "เลือกสิ่งที่อยากทำ", d: "เกม เว็บ หรือแอป" }, { t: "ลองทำตามทีละขั้น", d: "ไม่ต้องเขียนโปรแกรมเป็นมาก่อน" }, { t: "โชว์ให้เพื่อนดู", d: "แล้วค่อยเลือกว่าจะไปต่อแบบไหน" }],
    works: [], cta: "ทัก LINE ขอลองฟรี" },
  { id: "pathway", name: "Pathway", hook: "ทำเองทีละด่าน", line: "มีภารกิจบอกว่าต้องทำอะไรต่อ เรียนตอนไหนก็ได้", forWho: "ชอบเรียนเอง", bg: "#dcecef",
    pic: img("w-hmap.webp"), picNote: "ภาพจาก PHC Map", price: S("990 บาท"), length: S("4 สัปดาห์"),
    get: [S("ผลงานของตัวเอง 1 ชิ้น"), F("พื้นฐานที่เอาไปทำงานชิ้นต่อไปได้")],
    steps: [{ t: "รับภารกิจ", d: "แต่ละด่านบอกชัดว่าต้องทำอะไร" }, { t: "ลงมือทำ", d: "ผิดก็ลองใหม่ได้" }, { t: "ผ่านด่าน", d: "งานค่อยๆ ใหญ่ขึ้น จนเป็นผลงาน 1 ชิ้น" }],
    works: [], cta: "ทัก LINE ถามเรื่อง Pathway" },
  { id: "starways", name: "Starways", hook: "มีพี่เลี้ยงช่วยดูงาน", line: "ทำทีละด่านเหมือน Pathway แต่ติดตรงไหน มีพี่ช่วย", forWho: "อยากมีคนช่วยดู", bg: "#f3dfc6",
    pic: img("photo-desk.webp"), price: S("1,990 บาท"), length: S("8 สัปดาห์"),
    get: [S("ผลงานที่ผ่านการตรวจ 1 ชิ้น"), F("คำแนะนำจากพี่เลี้ยงระหว่างทำ")],
    steps: [{ t: "คุยกับพี่เลี้ยง", d: "เลือกงานที่น้องอยากทำจริง" }, { t: "ทำทีละด่าน", d: "ติดตรงไหน ถามพี่ได้" }, { t: "ตรวจงาน", d: "พี่บอกว่าควรแก้อะไร จนผ่านเกณฑ์" }],
    works: [], cta: "ทัก LINE ถามเรื่อง Starways" },
  { id: "starup", name: "Star_up", hook: "ทำผลงานให้ขายได้", line: "มีผลงานแล้ว อยากให้คนใช้จริงและได้เงินจริง", forWho: "มีผลงานแล้ว", bg: "#cfe4f7",
    pic: img("h26-giggles.webp"), picNote: "Giggles Map ของน้องคริส", price: S("3,990 บาท"), length: S("3 เดือน"),
    get: [S("ผลงานที่เปิดให้คนใช้จริง"), S("แผนขาย และการนำเสนอ")],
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
