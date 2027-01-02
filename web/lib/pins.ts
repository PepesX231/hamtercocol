// Works shown as photo pins on the home map and in the closing (from map-app/hall-of-fame.json; pictures in map-app/projects/).
// [province, picture folder, work, maker, kind]. Only works with a clear picture.
export const KINDS = [
  { id: "game", word: "เกม", c: "#ffc93c" }, { id: "web", word: "เว็บ", c: "#8fd0f2" },
  { id: "app", word: "แอป", c: "#a9dc8f" }, { id: "iot", word: "เครื่อง", c: "#ffae85" },
] as const;
export type Kind = (typeof KINDS)[number]["id"];
export type Pin = { prov: string; pic: string; name: string; by: string; kind: Kind; clip?: string; win?: string };
const L: [number, string, string, string, Kind][] = [
  // the strongest work of a province first: it is the one its card shows, and a crowded spot goes through its works one after another
  [10, "apocalypse-building", "Apocalypis Building", "ฟาร์", "game"], [11, "re-slash", "RE//SLASH", "ดินสอ", "game"], [10, "chiang-rai-to-kmitl", "Chiang Rai To KMITL", "ทอพ", "game"],
  [10, "slop-slayer", "Slop Slayer", "ภู", "game"], [72, "project-none-x", "Project None X", "โกเท็น", "game"],  [11, "roomrun", "RoomRun", "ป้อง", "iot"], [10, "iot-startup", "IOT Startup", "ไท", "game"], [10, "stories-unfold", "Stories Unfold", "เป๊ป", "game"],
  [10, "smartparkin", "Smart Parkin'", "ปันปัน", "iot"], [10, "kepmud", "เก็บหมุด", "แทน", "app"],
 [10, "respira", "Respira", "เจ", "iot"], 
  [50, "revoice", "ReVoice", "ไอดิน", "app"], [50, "trust-me-im-an-engineer", "Trust Me, I'm An Engineer", "โฟโต้", "game"], [50, "thiew-thai", "เที่ยวไทยท้องถิ่น", "ทีน", "web"],
  [51, "potato-game", "Potatogame", "ธาม", "game"], [12, "overblend", "Overblend", "ออกัส", "game"], [12, "pakkeng", "PakKeng", "ปาล์ม", "iot"],
  [11, "ecogreen", "EcoGreen", "ออกัส", "web"], [11, "dealerhub", "DealerHub", "แฟนต้า", "web"],
  [90, "tripora", "TripOra", "เตอร์", "app"], [90, "ban-penguin", "บ้านแพนกวิน", "กีต้าร์", "web"], [80, "the-last-host", "The Last Host", "ปัณณ์", "game"],
  [47, "7-kuen-suad", "7 คืนสวด", "ฟอร์ด", "game"], [71, "fog-fear-of-guilt", "FOG", "ทรอย", "game"], [20, "giggles-map", "Giggles Map", "คริส", "app"],
  [13, "growa", "growa", "พีท", "app"], [93, "neurostep", "NeuroStep", "ปาล์ม", "iot"], [93, "smartexit", "SmartExit", "โบนัส", "iot"], [52, "durian-sniffer", "เครื่องดมทุเรียน", "ซีโน่", "iot"],
  [24, "notify-me-my-air", "Notify me, My Air", "ก้อง", "iot"], [73, "voice-g", "VOICE-G", "ออโต้", "iot"], [15, "floodlink", "FloodLink", "Jome", "iot"],
  [23, "heatshield", "Heatshield", "อะตอม", "iot"], [27, "easytax", "easytax", "รุต", "web"], [34, "vegapod", "VegaPod", "แคน", "iot"], [42, "teto-relay", "Teto Relay", "จูเนียร์", "web"],
  [56, "slap-shot", "Slap Shot", "เท็น", "game"], [60, "ham-class", "Ham Class", "เหนือ", "web"], [74, "lamp-tag", "Lamp Tag", "เหว่ย", "iot"], [82, "make-a-railway", "Make a railway", "เบ็นเท็น", "game"],
  [86, "5-mins-till-we-drown", "5 Mins Till We Drown", "กัปตัน", "game"], [91, "drain-guard", "Drain Guard", "ไอซ์", "iot"], [95, "medical-flow-network", "Medical Flow Network", "ฟัร", "web"],
  [92, "third-eye", "Third eye", "พิกกี้", "iot"],
];
// what a work has won (lib/works.ts), and the ones that have five seconds of film (dev/map-clips/cut.sh)
const WIN: Record<string, string> = { "apocalypse-building": "ชนะ depa 2026 รับ 200,000 บาท", "revoice": "ชนะเลิศ NSC 2025", "re-slash": "Top 12 TGGS 2026" };
const STILL = new Set(["revoice", "smartparkin", "thiew-thai", "overblend", "dealerhub", "smartexit", "voice-g"]);
export const PINS: Pin[] = L.map(([p, pic, name, by, kind]) => ({ win: WIN[pic], clip: STILL.has(pic) ? undefined : `/hamtercocol/next/home26/map/${pic}.mp4`, prov: `TH-${p}`, pic: `/hamtercocol/map-app/projects/${pic}/poster-s.webp`, name, by, kind })).map((p) => (p.name === "Overblend" ? { ...p, pic: "/hamtercocol/map-app/projects/overblend/slide-1.jpg" } : p));
export const mid = (p: Pin) => p.pic.replace("poster-s", "poster-m");
