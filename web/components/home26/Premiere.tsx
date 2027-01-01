"use client";
import { useEffect, useRef, useState } from "react";
import { afterLoader } from "@/lib/afterLoader";
import { img } from "@/lib/site";
import { Arrow } from "./Arrow";
import { Exam } from "./Exam";
import { goTo } from "./goTo";
import { rip } from "./rip";

const media = "/hamtercocol/next/home26/", art = media + "world/";
// The first screen answers three things at a glance (31 ธ.ค., owner: "หน้าแรกคืออะไร มีไว้ทำไม"; เก้น: "สวยแต่ไม่สื่อ"): what Hamster Hub is for (the owner, 1 ม.ค.: to change Thai education, to grow children into the nation's future; said so that it moves, never as an offer) and where that starts (the line under it), that it is true (students
// whose own game is being played at their booth, the real photo cut out with everything they wear and stand at; an exam sheet is torn open, and behind them play the works of our students: the headline again, without words), where to go (one button). The sea of the page below runs up round him (Sea.tsx), which is why one scrolls.
// One silent film of four works cut together (works-l/m.mp4) plays inside the tear and rests when it is out of sight; the single films open from the white button.
const FILMS = [
  { name: "RE//SLASH", src: media + "reslash.mp4" },
  { name: "TripOra", src: media + "tripora.mp4" },
  { name: "ไอดิน", src: img("story-nsc.mp4") },
  { name: "Apocalypis", src: media + "apocalypis.mp4" },
];
// the many first times one has here, one after another (owner, 1 ม.ค.); moved by css alone. Seven words: @keyframes hs-roll counts on it.
const FIRSTS = ["เกมแรก", "เว็บแรก", "แอปแรก", "ทีมแรก", "เวทีแรก", "ถ้วยแรก", "พอร์ตแรก"];
// Stuck round the tear like the first paper version (owner, 1 ม.ค.): a game is its own screen, a web sits on a laptop, an app on phones; the three seniors apart, each with the seal of his university; prizes in the winners' hands.
// Real works and photos only (dev/hero-kid/paper/cut.py, dev/hero-kid/die/die.py). The certificate in Idin's hand is a royal one: nothing may cover or cut it.
const ROUND: [string, number, number, string][] = [
  ["cut-road", 504, 282, "เกมตามรอยไป KMITL ที่น้องทำ"],
  ["cut-slash", 484, 289, "RE//SLASH เกมที่น้องดินสอทำ"],
  ["cut-stress", 375, 509, "StressStrike เกมที่ชนะเลิศ OBEC Robotics Playground"], // only a wide window has room for it
  ["die-web", 606, 384, "DealerHub เว็บร้านที่น้องแฟนต้าทำ"],
  ["die-app", 449, 400, "Giggles Map แอปที่น้องคริสทำ"],
  ["die-kmitl", 348, 444, "รุ่นพี่ที่ติดลาดกระบัง"],
  ["die-mit", 613, 580, "ทีมชนะเลิศ AI and Robotics Hackathon 2026"],
  ["die-chula", 352, 523, "รุ่นพี่ที่ติดจุฬาฯ"],
  ["die-idin", 555, 652, "น้องไอดินถือถ้วยรางวัลและเกียรติบัตร NSC 2025"],
  ["cut-slap", 384, 332, "Slap Shots เกมที่น้องทำ"],
  ["die-ku", 351, 462, "รุ่นพี่ที่ติดเกษตรฯ"],
];
const bits = (a: number, b: number) => ROUND.slice(a, b).map(([n, w, h, alt]) => <img key={n} className={`hs-bit hs-r-${n.slice(4)}`} src={art + n + ".webp"} width={w} height={h} alt={alt} draggable={false} />);
const HOLE = "polygon(8.3% 148.6%,8.9% 147.5%,9.3% 146.7%,9.1% 146.0%,8.9% 145.5%,8.6% 144.9%,8.5% 144.2%,8.5% 143.5%,8.5% 142.9%,8.4% 142.2%,8.3% 141.6%,8.3% 140.9%,8.2% 140.2%,8.3% 139.6%,8.2% 138.9%,8.2% 138.3%,8.1% 137.6%,7.9% 137.0%,7.7% 136.4%,7.5% 135.7%,7.3% 135.1%,7.1% 134.5%,7.0% 133.8%,6.8% 133.2%,6.7% 132.6%,6.7% 131.9%,6.8% 131.2%,6.9% 130.5%,6.9% 129.9%,6.9% 129.2%,6.7% 128.6%,6.6% 127.9%,6.5% 127.3%,6.4% 126.7%,6.2% 126.0%,6.2% 125.4%,6.2% 124.7%,6.1% 124.1%,6.0% 123.4%,5.9% 122.8%,5.8% 122.1%,5.7% 121.4%,5.6% 120.8%,5.6% 120.1%,5.7% 119.4%,5.7% 118.8%,5.8% 118.1%,6.0% 117.4%,6.1% 116.8%,6.2% 116.1%,6.3% 115.5%,6.3% 114.8%,6.4% 114.2%,6.4% 113.5%,6.5% 112.8%,6.5% 112.2%,6.5% 111.5%,6.5% 110.9%,6.6% 110.2%,6.8% 109.6%,6.9% 109.0%,7.2% 108.3%,7.3% 107.7%,7.4% 107.0%,7.4% 106.3%,7.4% 105.7%,7.4% 105.0%,7.4% 104.3%,7.3% 103.7%,7.2% 103.0%,7.0% 102.4%,6.9% 101.7%,6.9% 101.0%,6.9% 100.4%,6.7% 99.7%,6.6% 99.1%,6.4% 98.5%,6.5% 97.8%,6.5% 97.1%,6.4% 96.5%,6.2% 95.9%,6.1% 95.2%,6.0% 94.6%,6.1% 93.9%,6.0% 93.2%,6.0% 92.6%,5.9% 91.9%,5.9% 91.3%,5.9% 90.6%,5.9% 90.0%,5.9% 89.3%,5.9% 88.7%,5.9% 88.0%,5.8% 87.4%,5.9% 86.7%,5.9% 86.0%,6.0% 85.4%,6.2% 84.8%,6.3% 84.1%,6.3% 83.5%,6.4% 82.8%,6.5% 82.2%,6.7% 81.5%,6.7% 80.9%,6.7% 80.2%,6.7% 79.5%,6.7% 78.9%,6.7% 78.2%,6.6% 77.5%,6.5% 76.9%,6.5% 76.2%,6.5% 75.5%,6.4% 74.8%,6.2% 74.2%,6.0% 73.6%,5.6% 73.1%,5.6% 72.4%,5.4% 71.8%,5.0% 71.3%,4.7% 70.8%,4.4% 70.3%,4.1% 69.7%,4.0% 69.1%,3.7% 68.6%,3.5% 68.0%,3.4% 67.4%,3.3% 66.7%,3.2% 66.1%,3.2% 65.4%,3.0% 64.8%,2.9% 64.2%,2.8% 63.6%,2.9% 62.9%,2.9% 62.2%,2.8% 61.6%,2.7% 60.9%,2.3% 60.3%,2.7% 59.6%,2.8% 59.0%,2.8% 58.3%,2.9% 57.7%,2.8% 57.0%,2.7% 56.3%,2.5% 55.7%,2.5% 55.0%,2.6% 54.4%,2.7% 53.7%,2.7% 53.1%,2.7% 52.4%,3.0% 51.8%,3.1% 51.2%,3.2% 50.6%,3.3% 50.0%,3.5% 49.3%,3.6% 48.7%,3.7% 48.1%,3.9% 47.5%,4.0% 46.9%,4.2% 46.3%,4.4% 45.7%,4.6% 45.1%,4.7% 44.4%,5.0% 43.9%,5.2% 43.3%,5.4% 42.7%,5.7% 42.1%,6.0% 41.6%,6.3% 41.1%,6.6% 40.5%,6.8% 39.8%,7.1% 39.4%,7.6% 39.1%,8.0% 38.8%,8.3% 38.1%,8.6% 37.7%,8.9% 37.1%,9.2% 36.5%,9.7% 36.4%,10.2% 36.1%,10.6% 35.7%,11.0% 35.4%,11.3% 34.9%,11.7% 34.5%,12.1% 34.0%,12.4% 33.6%,12.7% 33.1%,13.2% 32.8%,13.6% 32.4%,13.9% 32.0%,14.3% 31.6%,14.8% 31.3%,15.2% 31.0%,15.6% 30.6%,16.1% 30.4%,16.5% 30.1%,16.9% 29.8%,17.4% 29.5%,17.8% 29.2%,18.2% 28.9%,18.8% 28.8%,19.3% 28.7%,19.8% 28.5%,20.2% 28.2%,20.6% 27.9%,21.0% 27.6%,21.5% 27.3%,21.9% 27.0%,22.3% 26.6%,22.6% 26.2%,23.0% 25.8%,23.4% 25.4%,23.8% 25.0%,24.2% 24.6%,24.5% 24.2%,25.0% 23.9%,25.4% 23.6%,25.8% 23.2%,26.2% 22.9%,26.7% 22.7%,27.2% 22.5%,27.6% 22.1%,28.0% 21.8%,28.4% 21.4%,28.7% 20.9%,29.1% 20.6%,29.4% 19.9%,29.7% 19.3%,30.0% 18.8%,30.3% 18.2%,30.7% 17.7%,31.0% 17.3%,31.0% 16.0%,30.6% 13.8%,31.3% 14.0%,32.3% 15.0%,32.8% 14.9%,33.2% 14.6%,33.7% 14.3%,34.1% 14.0%,34.5% 13.7%,35.0% 13.5%,35.5% 13.3%,35.9% 13.0%,36.3% 12.6%,36.7% 12.2%,37.1% 11.8%,37.5% 11.5%,37.9% 11.1%,38.3% 10.7%,38.6% 10.2%,39.0% 9.8%,39.5% 9.5%,39.9% 9.2%,40.4% 9.0%,40.8% 8.6%,41.2% 8.4%,41.7% 8.3%,42.2% 8.1%,42.7% 7.9%,43.1% 7.7%,43.6% 7.4%,44.0% 7.1%,44.4% 6.7%,44.9% 6.3%,45.3% 5.9%,45.7% 5.4%,46.1% 5.1%,46.6% 4.8%,47.0% 4.6%,47.5% 4.3%,47.9% 4.0%,48.4% 3.7%,48.9% 3.6%,49.4% 3.5%,49.9% 3.6%,50.5% 3.7%,51.0% 3.8%,51.5% 3.7%,52.0% 3.7%,52.5% 3.8%,53.0% 3.7%,53.5% 3.6%,53.9% 2.8%,54.3% 1.7%,54.9% 3.2%,55.4% 3.5%,55.9% 3.6%,56.4% 3.6%,56.9% 3.6%,57.4% 3.6%,57.8% 3.8%,58.3% 3.9%,58.8% 4.0%,59.3% 4.1%,59.8% 4.2%,60.3% 4.2%,60.7% 4.4%,61.2% 4.6%,61.7% 4.7%,62.1% 5.0%,62.6% 5.1%,63.1% 5.3%,63.5% 5.5%,64.0% 5.8%,64.4% 6.1%,64.9% 6.3%,65.4% 6.2%,65.8% 6.3%,66.3% 6.6%,66.7% 6.8%,67.2% 7.1%,67.6% 7.4%,68.0% 7.7%,68.5% 7.5%,69.1% 7.2%,69.5% 7.2%,69.9% 7.8%,70.3% 8.3%,70.7% 8.7%,71.1% 9.0%,71.5% 9.3%,71.9% 9.6%,72.4% 9.8%,72.8% 9.9%,73.3% 10.1%,73.7% 10.2%,74.2% 10.3%,74.7% 10.5%,75.1% 10.6%,75.6% 10.8%,76.0% 11.1%,76.5% 11.3%,76.9% 11.4%,77.4% 11.6%,77.9% 11.8%,78.3% 12.1%,78.7% 12.3%,79.3% 12.3%,79.8% 12.4%,80.3% 12.6%,80.8% 12.8%,81.2% 12.9%,81.7% 13.2%,82.2% 13.4%,82.6% 13.8%,82.9% 14.3%,83.2% 14.8%,83.7% 15.1%,84.1% 15.3%,84.5% 15.7%,84.9% 16.1%,85.3% 16.6%,85.6% 17.0%,86.0% 17.5%,86.3% 18.0%,86.6% 18.6%,86.8% 19.3%,87.1% 19.9%,87.4% 20.4%,87.7% 20.9%,88.0% 21.4%,88.4% 21.8%,88.7% 22.3%,89.0% 22.9%,89.3% 23.3%,89.6% 23.8%,89.9% 24.3%,90.2% 24.8%,90.5% 25.2%,91.0% 25.5%,91.3% 26.1%,91.5% 26.6%,91.8% 27.2%,92.0% 27.7%,92.3% 28.3%,92.6% 28.7%,93.0% 29.1%,93.4% 29.4%,93.9% 29.7%,94.5% 29.9%,95.0% 30.1%,95.5% 30.4%,96.2% 30.4%,97.9% 29.3%,97.6% 30.6%,96.9% 32.1%,97.3% 32.6%,97.6% 33.1%,97.9% 33.5%,98.2% 34.1%,98.4% 34.7%,98.7% 35.2%,98.8% 35.9%,99.0% 36.5%,99.3% 37.0%,99.6% 37.5%,99.9% 38.1%,100.2% 38.6%,100.4% 39.2%,100.8% 39.6%,121.7% 124.3%,121.6% 124.9%,121.3% 125.5%,121.2% 126.1%,121.9% 127.0%,123.4% 128.0%,121.7% 128.3%,120.9% 128.7%,121.1% 129.5%,121.2% 130.2%,121.0% 130.8%,120.9% 131.5%,120.8% 132.1%,120.7% 132.7%,120.6% 133.4%,120.8% 134.2%,121.5% 135.2%,122.3% 136.3%,121.3% 136.6%,120.1% 136.7%,119.3% 137.0%,119.0% 137.5%,118.7% 138.1%,118.6% 138.7%,118.5% 139.4%,118.3% 139.9%,118.0% 140.5%,117.8% 141.1%,117.5% 141.6%,117.1% 142.0%,116.7% 142.5%,116.5% 143.0%,116.1% 143.5%,115.8% 144.0%,115.5% 144.4%,115.1% 144.8%,114.7% 145.2%,114.4% 145.6%,114.0% 146.1%,113.7% 146.5%,113.3% 146.9%,113.0% 147.3%,112.7% 147.8%,112.3% 148.2%,111.9% 148.5%,111.6% 149.0%,111.2% 149.3%,110.8% 149.6%,110.4% 150.0%,110.1% 150.5%,109.7% 150.9%,109.4% 151.5%,109.0% 151.8%,108.7% 152.3%,108.2% 152.5%,107.8% 152.9%,107.4% 153.2%,107.0% 153.4%,106.6% 154.0%,106.1% 153.9%,105.6% 154.0%,105.2% 154.3%,104.8% 154.6%,104.4% 155.0%,104.0% 155.4%,103.5% 155.7%,103.1% 156.1%,102.7% 156.5%,102.3% 156.8%,101.9% 157.1%,101.4% 157.4%,101.0% 157.6%,100.5% 157.8%,100.1% 158.1%,99.6% 158.1%,99.1% 158.3%,98.6% 158.4%,98.2% 158.7%,97.7% 158.8%,97.3% 159.2%,96.9% 159.6%,96.4% 160.0%,96.0% 160.3%,95.5% 160.6%,95.1% 160.7%,94.6% 160.9%,94.1% 161.1%,93.6% 161.2%,93.2% 161.4%,92.7% 161.5%,92.2% 161.6%,91.7% 161.5%,91.2% 161.7%,90.8% 161.9%,90.3% 162.1%,89.8% 162.2%,89.3% 162.2%,88.9% 162.4%,88.4% 162.5%,87.9% 162.7%,87.4% 162.9%,87.0% 162.9%,86.5% 162.9%,86.0% 163.0%,85.5% 163.0%,85.0% 163.0%,84.5% 163.2%,84.1% 163.2%,83.6% 163.4%,83.1% 163.4%,82.6% 163.5%,82.1% 163.6%,81.7% 163.6%,81.2% 163.6%,80.7% 163.5%,80.2% 163.5%,79.7% 163.4%,79.2% 163.4%,78.8% 163.8%,78.4% 165.0%,77.9% 164.8%,77.3% 163.5%,76.8% 163.2%,76.3% 163.2%,75.8% 163.2%,75.4% 163.2%,74.9% 163.1%,74.4% 163.1%,73.9% 163.1%,73.4% 163.1%,73.0% 163.1%,72.5% 163.1%,72.0% 163.1%,71.5% 162.8%,71.0% 162.9%,70.5% 163.0%,70.1% 163.1%,69.6% 163.4%,69.1% 163.4%,68.6% 163.6%,68.2% 163.7%,67.7% 163.7%,67.2% 163.8%,66.7% 164.0%,66.3% 164.9%,65.9% 166.0%,65.4% 165.5%,64.8% 164.6%,64.3% 164.1%,63.9% 164.0%,63.4% 164.1%,62.9% 163.9%,62.4% 163.8%,61.9% 164.0%,61.5% 164.0%,61.0% 164.0%,60.5% 163.9%,60.0% 164.0%,59.5% 164.2%,59.1% 164.5%,58.6% 164.8%,58.1% 165.0%,57.7% 165.1%,57.2% 165.4%,56.7% 165.6%,56.2% 165.6%,55.8% 165.8%,55.3% 166.0%,54.8% 166.0%,54.3% 166.2%,53.9% 166.2%,53.4% 166.2%,52.9% 166.3%,52.4% 166.4%,51.9% 166.4%,51.5% 166.5%,51.0% 166.5%,50.5% 166.7%,50.0% 166.8%,49.5% 166.7%,49.0% 166.5%,48.6% 166.6%,48.1% 166.6%,47.6% 166.6%,47.1% 166.3%,46.6% 166.2%,46.1% 165.9%,45.6% 165.8%,45.2% 165.5%,44.7% 165.2%,44.2% 164.9%,43.7% 164.6%,43.2% 164.5%,42.7% 164.4%,42.3% 164.3%,41.8% 164.1%,41.3% 164.1%,40.8% 164.2%,40.3% 164.4%,39.9% 164.5%,39.4% 164.3%,38.9% 164.2%,38.4% 164.3%,38.0% 164.4%,37.5% 164.8%,37.0% 165.6%,36.5% 166.8%,36.0% 165.7%,35.6% 164.7%,35.1% 164.5%,34.6% 164.3%,34.1% 164.2%,33.7% 163.9%,33.2% 163.9%,32.7% 163.8%,32.3% 163.6%,31.8% 163.3%,31.3% 163.1%,30.9% 163.0%,30.4% 163.0%,29.9% 162.9%,29.4% 163.1%,28.9% 163.2%,28.5% 163.2%,28.0% 163.2%,27.5% 163.3%,27.0% 163.5%,26.5% 163.6%,26.0% 163.7%,25.5% 163.7%,25.0% 163.7%,24.5% 163.6%,24.0% 163.5%,23.5% 163.4%,23.1% 163.2%,22.6% 163.1%,22.1% 163.1%,21.5% 163.3%,21.0% 163.2%,20.5% 163.2%,20.0% 163.1%,19.5% 163.0%,19.0% 162.8%,18.5% 162.5%,18.1% 162.1%,17.7% 161.7%,17.3% 161.1%,16.8% 161.1%,16.0% 161.6%,15.1% 162.3%,14.6% 162.0%,14.6% 160.5%,14.6% 159.2%,14.4% 158.5%,14.0% 158.0%,13.6% 157.5%,13.2% 157.1%,13.0% 156.5%,12.7% 155.9%,12.8% 154.8%,12.4% 154.3%,12.2% 153.8%,11.9% 153.2%,11.7% 152.7%,11.4% 152.1%,11.2% 151.5%,11.0% 151.0%,10.7% 150.4%,10.4% 149.9%,10.1% 149.4%,9.7% 148.9%,8.8% 148.7%)";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Premiere() {
  const [open, setOpen] = useState(false), [live, setLive] = useState(false), [pick, setPick] = useState(0), [torn, setTorn] = useState(false), [burst, setBurst] = useState(false);
  const hole = useRef<HTMLDivElement>(null), lips = useRef<HTMLCanvasElement>(null);
  const dialog = useRef<HTMLDialogElement>(null), film = useRef<HTMLVideoElement>(null);
  useEffect(() => afterLoader(() => setLive(true)), []);
  useEffect(() => { if (!live) return; if (calm()) { setBurst(true); setTorn(true); return; } return rip(hole.current!, lips.current!, HOLE, () => setBurst(true), () => setTorn(true)); }, [live]);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("to") !== "h26-courses") return;
    const timer = window.setTimeout(() => goTo("h26-courses", false), 750);
    return () => clearTimeout(timer);
  }, []);
  const mouse = useRef(false); // pressed with a pointer: no keyboard frame is left on the button after the film closes
  // the film in the tear: fetched after the page stands, plays only while it is seen and no other film is open
  useEffect(() => {
    const v = film.current;
    if (!live || !v || calm()) return;
    v.src = art + (matchMedia("(max-aspect-ratio:92/100)").matches ? "works-m.mp4" : "works-l.mp4") + "#t=0.1"; // the very first frame is still half faded; the still picture is the one at .1 s
    return () => v.removeAttribute("src");
  }, [live]);
  useEffect(() => {
    const v = film.current;
    if (!torn || open || !v || calm()) return; // the film starts when the paper is open
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    io.observe(v);
    return () => { io.disconnect(); v.pause(); };
  }, [torn, open]);
  useEffect(() => { if (open) dialog.current?.showModal(); }, [open]);
  return (
    <section className="hs" aria-labelledby="hs-title" data-live={live || undefined} data-burst={burst || undefined} data-torn={torn || undefined}>
      <Exam />
      <figure className="hs-kid">
        {bits(0, 9)}{/* people stand behind the torn sheet, so the film must cover them too */}
        <div className="hs-open" ref={hole}>
        <div className="hs-tear">
          <div className="hs-film" style={{ clipPath: HOLE }}><picture><source media="(max-aspect-ratio:92/100)" srcSet={art + "works-m.webp"} /><img src={art + "works-l.webp"} alt="" draggable={false} /></picture><video ref={film} muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} /></div>
        </div>
        {bits(9, 11)}
        <picture><source media="(max-aspect-ratio:92/100)" srcSet={art + "kids-m.webp"} /><img className="hs-burst hs-kids" src={art + "kids-l.webp"} width={1788} height={1740} alt="น้องๆ เปิดบูธให้คนลองเล่น RE//SLASH เกมที่ทำเอง" fetchPriority="high" draggable={false} /></picture>
        </div>
        {/* the torn paper lies over everything: pictures and students are behind it (owner, 1 ม.ค.) */}
        <picture><source media="(max-aspect-ratio:92/100)" srcSet={art + "rim-m.webp"} /><img className="hs-burst hs-rim" src={art + "rim-l.webp"} width={1788} height={1740} alt="" draggable={false} /></picture>
        <canvas ref={lips} className="hs-lips" aria-hidden="true" />
        {/* the label of the pictures: whose place this is */}
        <figcaption><img src={art + "scrap-note.webp"} alt="" draggable={false} /><span>Hamster Hub คือที่ของ</span><span className="hs-first"><span className="hh-sr">{FIRSTS.join(" ")}</span><span className="hs-roll" aria-hidden="true">{[...FIRSTS, FIRSTS[0]].map((w, i) => <b key={i}>{w}</b>)}</span></span></figcaption>
      </figure>
      <div className="hs-say">
        <h1 id="hs-title"><span>เด็กไทย<em>เก่งกว่า<svg viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 15C60 6 150 4 294 9C210 11 120 15 62 22" /></svg></em></span> <span>ที่ข้อสอบวัดได้</span></h1>
        <p>ที่นี่ไม่ได้ท่องจำอนาคต <b>แต่สร้างมันเอง</b></p>
        <div className="hs-do">
          <button type="button" className="hs-want" onClick={() => goTo("h26-courses", !calm())}>เริ่มเส้นทางของน้อง<Arrow /></button>
          <button type="button" className="hs-see" onClick={(e) => { mouse.current = e.detail > 0; setPick(0); setOpen(true); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3 21 12 6 21Z" /></svg>ดูคลิป</button>
        </div>
      </div>
      <dialog ref={dialog} className="hh-screen" aria-label="คลิปของนักเรียน" onClose={() => { setOpen(false); if (mouse.current) (document.activeElement as HTMLElement | null)?.blur(); }} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        {open && <div>
          <div className="hh-bar">{FILMS.map((f, i) => <button key={f.name} type="button" className="hh-pick" aria-pressed={i === pick} onClick={() => setPick(i)}>{f.name}</button>)}<button autoFocus type="button" className="hh-shut" aria-label="ปิดวิดีโอ" onClick={() => dialog.current?.close()}>×</button></div>
          <video key={pick} src={FILMS[pick].src} controls autoPlay playsInline loop aria-label={FILMS[pick].name} />
        </div>}
      </dialog>
    </section>
  );
}

const BANNERS = [
 {src:"dekday-site/banner.html",href:"https://www.hamsterhub.co/dekday",label:"วันเด็ก 2570 ไปล่าสมบัติกัน อายุต่ำกว่า 20 ปี สมัครฟรี",
 trim:"#top .wb,#top .btn{border-radius:0!important}#top .btn{border:0!important;box-shadow:0 6px 0 #dd8f12;color:#2b2358}#bar,#bub,#diver,.hc,.cl.c1{display:none!important}.wb{margin-top:14px!important}.hx{padding-top:44px!important}@media(max-width:760px){#top{height:100vh!important;min-height:0!important}.do{display:none!important}.hx{padding-top:18px!important}.hx .ev{font-size:17px}.hook,.wb{margin-bottom:10px!important}.wb{padding-block:6px!important}.hx .btn{padding-block:8px!important;min-height:0!important}}"}
];

const start=Date.parse("2027-01-09T19:00:00+07:00");
function Countdown(){
 const [now,setNow]=useState<number>();
 useEffect(()=>{
   const tick=()=>setNow(Date.now());
   tick();
   const id=setInterval(tick,1000);
   return ()=>clearInterval(id);
 },[]);
 const left=now===undefined?null:Math.ceil((start-now)/1000);
 if(left!==null && left<=0) return <div className="hh-clock"><b>{left>-7200?"งานวันเด็กเริ่มแล้ว!":"กิจกรรมวันเด็กจบแล้ว"}</b></div>;
 const far=left===null||left>=172800, units=far?["วัน","ชั่วโมง","นาที"]:["ชั่วโมง","นาที","วินาที"]; // nobody counts eight days in hours
 const values=left===null?[]:far?[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60]:[Math.floor(left/3600),Math.floor(left/60)%60,left%60];
 return <div className="hh-clock">
  <b><em>เริ่มในอีก</em></b>
  <div role="timer">{units.map((unit,i)=><span key={unit}><strong>{values[i]===undefined?"--":far&&!i?values[i]:String(values[i]).padStart(2,"0")}<small>{unit}</small></strong></span>)}</div>
  <h2 className="hh-kids">กิจกรรมวันเด็ก</h2>
 </div>
}
export function EventTicket(){
 const b=BANNERS[0];
 const [size,setSize]=useState({w:0,h:0}),[near,setNear]=useState(false);
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   const el=ref.current!;
   const ro=new ResizeObserver(([e])=>setSize({w:e.contentRect.width,h:e.contentRect.height}));
   const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){setNear(true);io.disconnect()}},{rootMargin:"360px"});
   ro.observe(el);const off=afterLoader(()=>io.observe(el));
   return()=>{off();ro.disconnect();io.disconnect()};
 },[]);
 const scale=size.w>760?size.w/1700:size.w>680?1:0.94;
 return <section id="join" className="hh-live-events" aria-label={b.label}>
  <Countdown/>
  <div className="hh-live-banner" data-float="" ref={ref}>
   <div className="hh-live-slide">
     {size.w>0 && near && <iframe title={b.label} src={media+"live/"+b.src} tabIndex={-1} scrolling="no" aria-hidden="true"
      style={{width:size.w/scale,height:size.h/scale,scale:String(scale)}}
      onLoad={e=>{const doc=e.currentTarget.contentDocument;if(doc){const style=doc.createElement("style");style.textContent=b.trim;doc.head.appendChild(style)}}}/>}
     <a href={b.href} aria-label={b.label}/>
   </div>
  </div>
 </section>
}
