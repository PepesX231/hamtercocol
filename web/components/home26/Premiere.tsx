"use client";
import { lite } from "./lite";
import { wantsStill } from "./MapStill";
import { wave } from "./wave";
import { doze } from "./doze";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { afterLoader, phone } from "@/lib/afterLoader";
import { img } from "@/lib/site";
import { Arrow } from "./Arrow";
import { Exam } from "./Exam";
import { goTo } from "./goTo";
import { rip } from "./rip";
import { still, swap, touch } from "./still";

const media = "/hamtercocol/next/home26/", art = media + "world/";
// The first screen answers three things at a glance (31 ธ.ค., owner: "หน้าแรกคืออะไร มีไว้ทำไม"; เก้น: "สวยแต่ไม่สื่อ"): what Hamster Hub is for (the owner, 1 ม.ค.: to change Thai education, to grow children into the nation's future; said so that it moves, never as an offer) and where that starts (the line under it), that it is true (students
// whose own game is being played at their booth, the real photo cut out with everything they wear and stand at; an exam sheet is torn open, and behind them play the works of our students: the headline again, without words), where to go (one button). The sea of the page below runs up round him (Sea.tsx), which is why one scrolls.
// One silent film of four works cut together (works-l/m.mp4) plays inside the tear and rests when it is out of sight.
// the many first times one has here, one after another (owner, 1 ม.ค.); moved by css alone. Eleven words: @keyframes hs-roll counts on it.
const FIRSTS = ["ไอเดียแรก", "เกมแรก", "เว็บแรก", "แอปแรก", "ทีมแรก", "เวทีแรก", "ถ้วยแรก", "ลูกค้าแรก", "สตาร์ทอัพแรก", "พอร์ตแรก", "มหาลัยแรก"];
// Stuck round the tear like the first paper version (owner, 1 ม.ค.): a game is its own screen, a web sits on a laptop, the three seniors apart, each with the seal of his university; prizes in the winners' hands.
// Seven, not eleven (owner, 1 ม.ค.: "คิดดีแล้วจริงๆใช่ไหม"): each says one thing by itself and is large enough to be read. Three games and an app that nobody could make out at this size are gone; they play in the film inside the tear.
// Real works and photos only (dev/hero-kid/paper/cut.py, dev/hero-kid/die/die.py). The certificate in Idin's hand is a royal one: nothing may cover or cut it.
const ROUND: [string, number, number, string][] = [
  ["cut-road", 504, 282, "เกมตามรอยไป KMITL ที่น้องทำ"],
  ["die-web", 606, 384, "DealerHub เว็บร้านที่น้องแฟนต้าทำ"],
  ["die-kmitl", 340, 471, "รุ่นพี่ที่ติดลาดกระบัง"],
  ["die-mit", 613, 580, "ทีมชนะเลิศ AI and Robotics Hackathon 2026"],
  ["die-chula", 358, 585, "รุ่นพี่ที่ติดจุฬาฯ"],
  ["die-idin", 555, 652, "น้องไอดินถือถ้วยรางวัลและเกียรติบัตร NSC 2025"],
  ["die-ku", 343, 483, "รุ่นพี่ที่ติดเกษตรฯ"],
];
const bits = (a: number, b: number) => ROUND.slice(a, b).map(([n, w, h, alt]) => <img key={n} className={`hs-bit hs-r-${n.slice(4)}`} src={art + n + ".webp"} width={w} height={h} alt={alt} loading="lazy" draggable={false} />); // lazy: a phone shows none of them (owner, 1 ม.ค.) and so fetches none
const HOLE = "polygon(8.3% 148.6%,8.9% 147.5%,9.3% 146.7%,9.1% 146.0%,8.9% 145.5%,8.6% 144.9%,8.5% 144.2%,8.5% 143.5%,8.5% 142.9%,8.4% 142.2%,8.3% 141.6%,8.3% 140.9%,8.2% 140.2%,8.3% 139.6%,8.2% 138.9%,8.2% 138.3%,8.1% 137.6%,7.9% 137.0%,7.7% 136.4%,7.5% 135.7%,7.3% 135.1%,7.1% 134.5%,7.0% 133.8%,6.8% 133.2%,6.7% 132.6%,6.7% 131.9%,6.8% 131.2%,6.9% 130.5%,6.9% 129.9%,6.9% 129.2%,6.7% 128.6%,6.6% 127.9%,6.5% 127.3%,6.4% 126.7%,6.2% 126.0%,6.2% 125.4%,6.2% 124.7%,6.1% 124.1%,6.0% 123.4%,5.9% 122.8%,5.8% 122.1%,5.7% 121.4%,5.6% 120.8%,5.6% 120.1%,5.7% 119.4%,5.7% 118.8%,5.8% 118.1%,6.0% 117.4%,6.1% 116.8%,6.2% 116.1%,6.3% 115.5%,6.3% 114.8%,6.4% 114.2%,6.4% 113.5%,6.5% 112.8%,6.5% 112.2%,6.5% 111.5%,6.5% 110.9%,6.6% 110.2%,6.8% 109.6%,6.9% 109.0%,7.2% 108.3%,7.3% 107.7%,7.4% 107.0%,7.4% 106.3%,7.4% 105.7%,7.4% 105.0%,7.4% 104.3%,7.3% 103.7%,7.2% 103.0%,7.0% 102.4%,6.9% 101.7%,6.9% 101.0%,6.9% 100.4%,6.7% 99.7%,6.6% 99.1%,6.4% 98.5%,6.5% 97.8%,6.5% 97.1%,6.4% 96.5%,6.2% 95.9%,6.1% 95.2%,6.0% 94.6%,6.1% 93.9%,6.0% 93.2%,6.0% 92.6%,5.9% 91.9%,5.9% 91.3%,5.9% 90.6%,5.9% 90.0%,5.9% 89.3%,5.9% 88.7%,5.9% 88.0%,5.8% 87.4%,5.9% 86.7%,5.9% 86.0%,6.0% 85.4%,6.2% 84.8%,6.3% 84.1%,6.3% 83.5%,6.4% 82.8%,6.5% 82.2%,6.7% 81.5%,6.7% 80.9%,6.7% 80.2%,6.7% 79.5%,6.7% 78.9%,6.7% 78.2%,6.6% 77.5%,6.5% 76.9%,6.5% 76.2%,6.5% 75.5%,6.4% 74.8%,6.2% 74.2%,6.0% 73.6%,5.6% 73.1%,5.6% 72.4%,5.4% 71.8%,5.0% 71.3%,4.7% 70.8%,4.4% 70.3%,4.1% 69.7%,4.0% 69.1%,3.7% 68.6%,3.5% 68.0%,3.4% 67.4%,3.3% 66.7%,3.2% 66.1%,3.2% 65.4%,3.0% 64.8%,2.9% 64.2%,2.8% 63.6%,2.9% 62.9%,2.9% 62.2%,2.8% 61.6%,2.7% 60.9%,2.3% 60.3%,2.7% 59.6%,2.8% 59.0%,2.8% 58.3%,2.9% 57.7%,2.8% 57.0%,2.7% 56.3%,2.5% 55.7%,2.5% 55.0%,2.6% 54.4%,2.7% 53.7%,2.7% 53.1%,2.7% 52.4%,3.0% 51.8%,3.1% 51.2%,3.2% 50.6%,3.3% 50.0%,3.5% 49.3%,3.6% 48.7%,3.7% 48.1%,3.9% 47.5%,4.0% 46.9%,4.2% 46.3%,4.4% 45.7%,4.6% 45.1%,4.7% 44.4%,5.0% 43.9%,5.2% 43.3%,5.4% 42.7%,5.7% 42.1%,6.0% 41.6%,6.3% 41.1%,6.6% 40.5%,6.8% 39.8%,7.1% 39.4%,7.6% 39.1%,8.0% 38.8%,8.3% 38.1%,8.6% 37.7%,8.9% 37.1%,9.2% 36.5%,9.7% 36.4%,10.2% 36.1%,10.6% 35.7%,11.0% 35.4%,11.3% 34.9%,11.7% 34.5%,12.1% 34.0%,12.4% 33.6%,12.7% 33.1%,13.2% 32.8%,13.6% 32.4%,13.9% 32.0%,14.3% 31.6%,14.8% 31.3%,15.2% 31.0%,15.6% 30.6%,16.1% 30.4%,16.5% 30.1%,16.9% 29.8%,17.4% 29.5%,17.8% 29.2%,18.2% 28.9%,18.8% 28.8%,19.3% 28.7%,19.8% 28.5%,20.2% 28.2%,20.6% 27.9%,21.0% 27.6%,21.5% 27.3%,21.9% 27.0%,22.3% 26.6%,22.6% 26.2%,23.0% 25.8%,23.4% 25.4%,23.8% 25.0%,24.2% 24.6%,24.5% 24.2%,25.0% 23.9%,25.4% 23.6%,25.8% 23.2%,26.2% 22.9%,26.7% 22.7%,27.2% 22.5%,27.6% 22.1%,28.0% 21.8%,28.4% 21.4%,28.7% 20.9%,29.1% 20.6%,29.4% 19.9%,29.7% 19.3%,30.0% 18.8%,30.3% 18.2%,30.7% 17.7%,31.0% 17.3%,31.0% 16.0%,30.6% 13.8%,31.3% 14.0%,32.3% 15.0%,32.8% 14.9%,33.2% 14.6%,33.7% 14.3%,34.1% 14.0%,34.5% 13.7%,35.0% 13.5%,35.5% 13.3%,35.9% 13.0%,36.3% 12.6%,36.7% 12.2%,37.1% 11.8%,37.5% 11.5%,37.9% 11.1%,38.3% 10.7%,38.6% 10.2%,39.0% 9.8%,39.5% 9.5%,39.9% 9.2%,40.4% 9.0%,40.8% 8.6%,41.2% 8.4%,41.7% 8.3%,42.2% 8.1%,42.7% 7.9%,43.1% 7.7%,43.6% 7.4%,44.0% 7.1%,44.4% 6.7%,44.9% 6.3%,45.3% 5.9%,45.7% 5.4%,46.1% 5.1%,46.6% 4.8%,47.0% 4.6%,47.5% 4.3%,47.9% 4.0%,48.4% 3.7%,48.9% 3.6%,49.4% 3.5%,49.9% 3.6%,50.5% 3.7%,51.0% 3.8%,51.5% 3.7%,52.0% 3.7%,52.5% 3.8%,53.0% 3.7%,53.5% 3.6%,53.9% 2.8%,54.3% 1.7%,54.9% 3.2%,55.4% 3.5%,55.9% 3.6%,56.4% 3.6%,56.9% 3.6%,57.4% 3.6%,57.8% 3.8%,58.3% 3.9%,58.8% 4.0%,59.3% 4.1%,59.8% 4.2%,60.3% 4.2%,60.7% 4.4%,61.2% 4.6%,61.7% 4.7%,62.1% 5.0%,62.6% 5.1%,63.1% 5.3%,63.5% 5.5%,64.0% 5.8%,64.4% 6.1%,64.9% 6.3%,65.4% 6.2%,65.8% 6.3%,66.3% 6.6%,66.7% 6.8%,67.2% 7.1%,67.6% 7.4%,68.0% 7.7%,68.5% 7.5%,69.1% 7.2%,69.5% 7.2%,69.9% 7.8%,70.3% 8.3%,70.7% 8.7%,71.1% 9.0%,71.5% 9.3%,71.9% 9.6%,72.4% 9.8%,72.8% 9.9%,73.3% 10.1%,73.7% 10.2%,74.2% 10.3%,74.7% 10.5%,75.1% 10.6%,75.6% 10.8%,76.0% 11.1%,76.5% 11.3%,76.9% 11.4%,77.4% 11.6%,77.9% 11.8%,78.3% 12.1%,78.7% 12.3%,79.3% 12.3%,79.8% 12.4%,80.3% 12.6%,80.8% 12.8%,81.2% 12.9%,81.7% 13.2%,82.2% 13.4%,82.6% 13.8%,82.9% 14.3%,83.2% 14.8%,83.7% 15.1%,84.1% 15.3%,84.5% 15.7%,84.9% 16.1%,85.3% 16.6%,85.6% 17.0%,86.0% 17.5%,86.3% 18.0%,86.6% 18.6%,86.8% 19.3%,87.1% 19.9%,87.4% 20.4%,87.7% 20.9%,88.0% 21.4%,88.4% 21.8%,88.7% 22.3%,89.0% 22.9%,89.3% 23.3%,89.6% 23.8%,89.9% 24.3%,90.2% 24.8%,90.5% 25.2%,91.0% 25.5%,91.3% 26.1%,91.5% 26.6%,91.8% 27.2%,92.0% 27.7%,92.3% 28.3%,92.6% 28.7%,93.0% 29.1%,93.4% 29.4%,93.9% 29.7%,94.5% 29.9%,95.0% 30.1%,95.5% 30.4%,96.2% 30.4%,97.9% 29.3%,97.6% 30.6%,96.9% 32.1%,97.3% 32.6%,97.6% 33.1%,97.9% 33.5%,98.2% 34.1%,98.4% 34.7%,98.7% 35.2%,98.8% 35.9%,99.0% 36.5%,99.3% 37.0%,99.6% 37.5%,99.9% 38.1%,100.2% 38.6%,100.4% 39.2%,100.8% 39.6%,121.7% 124.3%,121.6% 124.9%,121.3% 125.5%,121.2% 126.1%,121.9% 127.0%,123.4% 128.0%,121.7% 128.3%,120.9% 128.7%,121.1% 129.5%,121.2% 130.2%,121.0% 130.8%,120.9% 131.5%,120.8% 132.1%,120.7% 132.7%,120.6% 133.4%,120.8% 134.2%,121.5% 135.2%,122.3% 136.3%,121.3% 136.6%,120.1% 136.7%,119.3% 137.0%,119.0% 137.5%,118.7% 138.1%,118.6% 138.7%,118.5% 139.4%,118.3% 139.9%,118.0% 140.5%,117.8% 141.1%,117.5% 141.6%,117.1% 142.0%,116.7% 142.5%,116.5% 143.0%,116.1% 143.5%,115.8% 144.0%,115.5% 144.4%,115.1% 144.8%,114.7% 145.2%,114.4% 145.6%,114.0% 146.1%,113.7% 146.5%,113.3% 146.9%,113.0% 147.3%,112.7% 147.8%,112.3% 148.2%,111.9% 148.5%,111.6% 149.0%,111.2% 149.3%,110.8% 149.6%,110.4% 150.0%,110.1% 150.5%,109.7% 150.9%,109.4% 151.5%,109.0% 151.8%,108.7% 152.3%,108.2% 152.5%,107.8% 152.9%,107.4% 153.2%,107.0% 153.4%,106.6% 154.0%,106.1% 153.9%,105.6% 154.0%,105.2% 154.3%,104.8% 154.6%,104.4% 155.0%,104.0% 155.4%,103.5% 155.7%,103.1% 156.1%,102.7% 156.5%,102.3% 156.8%,101.9% 157.1%,101.4% 157.4%,101.0% 157.6%,100.5% 157.8%,100.1% 158.1%,99.6% 158.1%,99.1% 158.3%,98.6% 158.4%,98.2% 158.7%,97.7% 158.8%,97.3% 159.2%,96.9% 159.6%,96.4% 160.0%,96.0% 160.3%,95.5% 160.6%,95.1% 160.7%,94.6% 160.9%,94.1% 161.1%,93.6% 161.2%,93.2% 161.4%,92.7% 161.5%,92.2% 161.6%,91.7% 161.5%,91.2% 161.7%,90.8% 161.9%,90.3% 162.1%,89.8% 162.2%,89.3% 162.2%,88.9% 162.4%,88.4% 162.5%,87.9% 162.7%,87.4% 162.9%,87.0% 162.9%,86.5% 162.9%,86.0% 163.0%,85.5% 163.0%,85.0% 163.0%,84.5% 163.2%,84.1% 163.2%,83.6% 163.4%,83.1% 163.4%,82.6% 163.5%,82.1% 163.6%,81.7% 163.6%,81.2% 163.6%,80.7% 163.5%,80.2% 163.5%,79.7% 163.4%,79.2% 163.4%,78.8% 163.8%,78.4% 165.0%,77.9% 164.8%,77.3% 163.5%,76.8% 163.2%,76.3% 163.2%,75.8% 163.2%,75.4% 163.2%,74.9% 163.1%,74.4% 163.1%,73.9% 163.1%,73.4% 163.1%,73.0% 163.1%,72.5% 163.1%,72.0% 163.1%,71.5% 162.8%,71.0% 162.9%,70.5% 163.0%,70.1% 163.1%,69.6% 163.4%,69.1% 163.4%,68.6% 163.6%,68.2% 163.7%,67.7% 163.7%,67.2% 163.8%,66.7% 164.0%,66.3% 164.9%,65.9% 166.0%,65.4% 165.5%,64.8% 164.6%,64.3% 164.1%,63.9% 164.0%,63.4% 164.1%,62.9% 163.9%,62.4% 163.8%,61.9% 164.0%,61.5% 164.0%,61.0% 164.0%,60.5% 163.9%,60.0% 164.0%,59.5% 164.2%,59.1% 164.5%,58.6% 164.8%,58.1% 165.0%,57.7% 165.1%,57.2% 165.4%,56.7% 165.6%,56.2% 165.6%,55.8% 165.8%,55.3% 166.0%,54.8% 166.0%,54.3% 166.2%,53.9% 166.2%,53.4% 166.2%,52.9% 166.3%,52.4% 166.4%,51.9% 166.4%,51.5% 166.5%,51.0% 166.5%,50.5% 166.7%,50.0% 166.8%,49.5% 166.7%,49.0% 166.5%,48.6% 166.6%,48.1% 166.6%,47.6% 166.6%,47.1% 166.3%,46.6% 166.2%,46.1% 165.9%,45.6% 165.8%,45.2% 165.5%,44.7% 165.2%,44.2% 164.9%,43.7% 164.6%,43.2% 164.5%,42.7% 164.4%,42.3% 164.3%,41.8% 164.1%,41.3% 164.1%,40.8% 164.2%,40.3% 164.4%,39.9% 164.5%,39.4% 164.3%,38.9% 164.2%,38.4% 164.3%,38.0% 164.4%,37.5% 164.8%,37.0% 165.6%,36.5% 166.8%,36.0% 165.7%,35.6% 164.7%,35.1% 164.5%,34.6% 164.3%,34.1% 164.2%,33.7% 163.9%,33.2% 163.9%,32.7% 163.8%,32.3% 163.6%,31.8% 163.3%,31.3% 163.1%,30.9% 163.0%,30.4% 163.0%,29.9% 162.9%,29.4% 163.1%,28.9% 163.2%,28.5% 163.2%,28.0% 163.2%,27.5% 163.3%,27.0% 163.5%,26.5% 163.6%,26.0% 163.7%,25.5% 163.7%,25.0% 163.7%,24.5% 163.6%,24.0% 163.5%,23.5% 163.4%,23.1% 163.2%,22.6% 163.1%,22.1% 163.1%,21.5% 163.3%,21.0% 163.2%,20.5% 163.2%,20.0% 163.1%,19.5% 163.0%,19.0% 162.8%,18.5% 162.5%,18.1% 162.1%,17.7% 161.7%,17.3% 161.1%,16.8% 161.1%,16.0% 161.6%,15.1% 162.3%,14.6% 162.0%,14.6% 160.5%,14.6% 159.2%,14.4% 158.5%,14.0% 158.0%,13.6% 157.5%,13.2% 157.1%,13.0% 156.5%,12.7% 155.9%,12.8% 154.8%,12.4% 154.3%,12.2% 153.8%,11.9% 153.2%,11.7% 152.7%,11.4% 152.1%,11.2% 151.5%,11.0% 151.0%,10.7% 150.4%,10.4% 149.9%,10.1% 149.4%,9.7% 148.9%,8.8% 148.7%)";
// the same tear closed on both sides, for a lying screen where it stands in the middle (owner, 1 ม.ค.: as Apple does it, one line over one thing)
const HOLE_C = "polygon(8.3% 148.3%,8.6% 147.5%,8.7% 146.7%,8.7% 146.0%,8.4% 145.5%,8.2% 144.9%,8.1% 144.2%,8.1% 143.5%,8.0% 142.9%,7.9% 142.2%,7.9% 141.6%,7.8% 140.9%,7.8% 140.2%,7.8% 139.6%,7.8% 138.9%,7.8% 138.3%,7.7% 137.6%,7.5% 137.0%,7.3% 136.4%,7.1% 135.7%,6.9% 135.1%,6.7% 134.5%,6.6% 133.8%,6.3% 133.2%,5.9% 132.6%,5.6% 132.0%,6.1% 131.3%,6.5% 130.6%,6.5% 129.9%,6.5% 129.2%,6.4% 128.6%,6.3% 127.9%,6.1% 127.3%,6.0% 126.7%,5.9% 126.0%,5.9% 125.4%,5.8% 124.7%,5.8% 124.0%,5.7% 123.4%,5.6% 122.7%,5.5% 122.1%,5.4% 121.4%,5.3% 120.8%,5.3% 120.1%,5.4% 119.4%,5.4% 118.8%,5.5% 118.1%,5.7% 117.4%,5.8% 116.8%,5.9% 116.1%,6.0% 115.5%,6.0% 114.8%,6.1% 114.2%,6.1% 113.5%,6.1% 112.8%,6.2% 112.2%,6.2% 111.5%,6.2% 110.9%,6.3% 110.2%,6.5% 109.6%,6.6% 108.9%,6.8% 108.3%,7.0% 107.7%,7.0% 107.0%,7.1% 106.3%,7.0% 105.7%,7.0% 105.0%,7.0% 104.3%,6.9% 103.7%,6.8% 103.0%,6.6% 102.4%,6.6% 101.7%,6.5% 101.0%,6.5% 100.4%,6.3% 99.7%,6.2% 99.1%,6.1% 98.5%,6.1% 97.8%,6.1% 97.1%,6.1% 96.5%,5.9% 95.9%,5.8% 95.2%,5.7% 94.6%,5.8% 93.9%,5.7% 93.2%,5.7% 92.6%,5.6% 91.9%,5.6% 91.3%,5.6% 90.6%,5.6% 90.0%,5.6% 89.3%,5.6% 88.7%,5.6% 88.0%,5.5% 87.3%,5.5% 86.7%,5.6% 86.0%,5.7% 85.4%,5.8% 84.7%,5.9% 84.1%,6.0% 83.5%,5.7% 82.7%,5.6% 82.1%,6.2% 81.5%,6.3% 80.9%,6.3% 80.2%,6.3% 79.5%,6.4% 78.9%,6.4% 78.2%,6.3% 77.5%,6.2% 76.9%,6.2% 76.2%,6.1% 75.5%,6.0% 74.9%,5.6% 74.4%,5.1% 74.0%,4.6% 73.7%,4.8% 72.8%,4.9% 72.0%,4.7% 71.3%,4.5% 70.8%,4.2% 70.3%,3.9% 69.7%,3.7% 69.1%,3.5% 68.6%,3.3% 68.0%,3.2% 67.4%,3.2% 66.7%,3.0% 66.1%,3.0% 65.4%,2.8% 64.8%,2.7% 64.2%,2.6% 63.5%,2.7% 62.9%,2.7% 62.2%,2.4% 61.6%,2.0% 61.0%,1.7% 60.3%,2.0% 59.6%,2.4% 59.0%,2.6% 58.3%,2.7% 57.6%,2.7% 57.0%,2.5% 56.3%,2.4% 55.7%,2.4% 55.0%,2.6% 54.4%,2.6% 53.7%,2.6% 53.1%,2.7% 52.4%,2.9% 51.8%,3.0% 51.2%,3.1% 50.6%,3.2% 50.0%,3.3% 49.3%,3.4% 48.7%,3.5% 48.1%,3.7% 47.5%,3.8% 46.9%,4.0% 46.3%,4.2% 45.7%,4.3% 45.0%,4.5% 44.4%,4.7% 43.8%,4.9% 43.2%,5.1% 42.6%,5.4% 42.1%,5.7% 41.6%,5.9% 41.0%,6.2% 40.4%,6.4% 39.8%,6.7% 39.4%,7.2% 39.1%,7.6% 38.7%,7.7% 37.9%,8.0% 37.4%,8.0% 36.3%,7.8% 34.9%,8.9% 35.8%,9.6% 35.9%,9.9% 35.5%,10.3% 35.2%,10.7% 34.8%,11.1% 34.4%,11.4% 34.0%,11.8% 33.6%,12.1% 33.1%,12.5% 32.8%,12.9% 32.5%,13.3% 32.1%,13.7% 31.8%,14.1% 31.5%,14.5% 31.2%,14.9% 30.8%,15.3% 30.6%,15.7% 30.3%,16.1% 30.0%,16.6% 29.7%,16.9% 29.4%,17.4% 29.1%,17.9% 29.0%,18.4% 28.9%,18.8% 28.7%,19.2% 28.4%,19.6% 28.1%,20.0% 27.8%,20.4% 27.5%,20.8% 27.2%,21.2% 26.8%,21.6% 26.4%,22.0% 26.1%,22.3% 25.7%,22.7% 25.4%,23.0% 24.9%,23.4% 24.4%,23.8% 24.1%,24.2% 23.8%,24.5% 23.3%,24.9% 23.0%,25.3% 22.7%,25.7% 22.4%,26.1% 22.0%,26.4% 21.6%,26.8% 21.2%,27.2% 20.8%,27.5% 20.4%,27.7% 19.6%,28.0% 19.0%,28.3% 18.4%,28.6% 17.9%,28.9% 17.4%,29.2% 16.9%,29.4% 16.0%,28.9% 13.5%,29.6% 13.9%,30.4% 14.7%,30.8% 14.2%,31.2% 14.0%,31.6% 13.6%,32.0% 13.3%,32.5% 13.1%,32.9% 12.9%,33.4% 12.8%,33.8% 12.6%,34.2% 12.3%,34.7% 12.0%,35.1% 11.7%,35.5% 11.5%,35.9% 11.1%,36.3% 10.7%,36.6% 10.3%,37.0% 9.9%,37.4% 9.6%,37.8% 9.3%,38.3% 9.1%,38.7% 8.7%,39.1% 8.5%,39.6% 8.4%,40.0% 8.2%,40.5% 8.0%,40.9% 7.8%,41.3% 7.5%,41.8% 7.2%,42.2% 6.9%,42.5% 6.5%,42.9% 6.0%,43.3% 5.6%,43.7% 5.3%,44.2% 5.0%,44.6% 4.8%,45.0% 4.4%,45.4% 4.1%,45.9% 3.8%,46.3% 3.6%,46.8% 3.4%,47.3% 3.5%,47.8% 3.6%,48.3% 3.6%,48.8% 3.6%,49.2% 3.6%,49.7% 3.7%,50.2% 3.7%,50.6% 3.5%,51.1% 3.1%,51.5% 2.7%,52.0% 3.4%,52.5% 4.0%,53.0% 4.1%,53.4% 4.1%,53.9% 4.1%,54.4% 4.2%,54.8% 4.4%,55.3% 4.5%,55.7% 4.6%,56.2% 4.7%,56.6% 4.8%,57.1% 4.9%,57.5% 5.0%,58.0% 5.3%,58.4% 5.4%,58.8% 5.7%,59.3% 5.8%,59.7% 6.1%,60.1% 6.2%,60.6% 6.4%,61.0% 6.7%,61.4% 6.7%,61.9% 6.5%,62.4% 6.5%,62.8% 6.8%,63.2% 6.8%,63.6% 7.0%,64.1% 7.2%,64.5% 7.3%,65.0% 6.9%,65.6% 6.5%,66.0% 6.5%,66.4% 7.0%,66.8% 7.6%,67.1% 8.0%,67.5% 8.3%,67.9% 8.7%,68.3% 9.0%,68.7% 9.3%,69.1% 9.5%,69.5% 9.7%,70.0% 9.8%,70.4% 9.9%,70.8% 10.1%,71.3% 10.2%,71.7% 10.5%,72.1% 10.8%,72.5% 11.0%,73.0% 11.1%,73.4% 11.4%,73.8% 11.6%,74.2% 11.9%,74.7% 12.2%,75.1% 12.3%,75.5% 12.6%,75.9% 12.9%,76.3% 13.3%,76.8% 13.5%,77.2% 13.8%,77.6% 14.0%,78.0% 14.4%,78.3% 14.9%,78.7% 15.3%,79.2% 15.4%,79.6% 15.5%,80.1% 15.7%,80.5% 16.0%,80.8% 16.4%,81.2% 16.8%,81.6% 17.3%,81.9% 17.8%,82.1% 18.4%,82.4% 19.0%,82.7% 19.6%,82.9% 20.2%,83.2% 20.7%,83.5% 21.3%,83.8% 21.7%,84.1% 22.2%,84.5% 22.7%,84.8% 23.1%,85.2% 23.5%,85.5% 23.9%,85.8% 24.3%,86.2% 24.6%,86.7% 24.9%,86.9% 25.5%,87.2% 26.0%,87.5% 26.5%,87.8% 27.0%,88.0% 27.6%,88.3% 28.0%,88.7% 28.4%,89.1% 28.7%,89.5% 29.0%,90.0% 29.1%,90.5% 29.3%,91.2% 29.3%,92.1% 28.9%,92.9% 28.5%,93.0% 29.3%,92.9% 30.4%,93.0% 31.2%,93.4% 31.5%,93.8% 32.0%,94.0% 32.5%,94.3% 33.0%,94.6% 33.6%,94.7% 34.2%,94.9% 34.8%,95.1% 35.3%,95.4% 35.9%,95.6% 36.5%,95.8% 37.0%,96.0% 37.6%,96.3% 38.1%,96.6% 38.6%,96.8% 39.2%,97.0% 39.8%,97.2% 40.4%,97.5% 40.9%,97.8% 41.5%,97.9% 42.2%,97.9% 42.9%,98.0% 43.6%,98.1% 44.2%,98.1% 44.9%,98.1% 45.6%,98.1% 46.3%,98.1% 47.0%,98.0% 47.7%,98.0% 48.4%,97.8% 49.1%,97.7% 49.7%,97.3% 50.3%,97.1% 50.9%,96.9% 51.5%,96.6% 52.1%,96.3% 52.6%,96.0% 53.1%,95.8% 53.7%,95.5% 54.2%,95.3% 54.8%,95.0% 55.3%,94.9% 55.9%,94.7% 56.5%,94.5% 57.1%,94.2% 57.6%,94.2% 58.3%,94.1% 58.9%,94.0% 59.6%,93.9% 60.2%,93.8% 60.8%,93.8% 61.5%,93.6% 62.1%,93.5% 62.7%,93.5% 63.4%,93.5% 64.1%,93.5% 64.7%,93.6% 65.4%,93.6% 66.0%,93.6% 66.7%,93.7% 67.4%,94.0% 68.0%,94.5% 68.8%,94.7% 69.5%,94.0% 70.1%,93.3% 70.6%,93.0% 71.3%,92.9% 71.9%,92.8% 72.5%,92.6% 73.2%,92.7% 73.8%,92.7% 74.5%,92.8% 75.2%,92.8% 75.9%,92.8% 76.5%,92.8% 77.2%,92.8% 77.8%,92.8% 78.5%,92.8% 79.1%,92.8% 79.8%,92.7% 80.4%,92.6% 81.1%,92.5% 81.7%,92.5% 82.4%,92.4% 83.0%,92.4% 83.7%,92.2% 84.4%,92.1% 85.1%,92.0% 85.7%,91.9% 86.4%,91.9% 87.1%,91.9% 87.7%,91.9% 88.4%,91.9% 89.0%,92.1% 89.7%,93.1% 90.2%,94.9% 90.9%,93.4% 91.6%,92.7% 92.2%,92.7% 92.9%,92.6% 93.5%,92.7% 94.2%,92.9% 94.9%,93.0% 95.6%,93.0% 96.3%,93.0% 97.0%,93.0% 97.6%,92.9% 98.3%,93.0% 98.9%,92.9% 99.6%,92.8% 100.2%,92.7% 100.9%,92.7% 101.5%,92.7% 102.1%,92.7% 102.8%,92.5% 103.4%,92.4% 104.0%,92.4% 104.6%,92.3% 105.3%,92.4% 105.9%,92.6% 106.5%,92.8% 107.1%,92.8% 107.8%,92.8% 108.4%,92.8% 109.1%,93.0% 109.7%,93.1% 110.3%,93.2% 111.0%,93.1% 111.7%,93.2% 112.3%,93.3% 113.0%,93.5% 113.6%,93.5% 114.3%,93.7% 114.9%,93.8% 115.6%,93.7% 116.3%,93.6% 117.0%,93.5% 117.7%,93.4% 118.4%,93.4% 119.0%,93.2% 119.7%,93.2% 120.4%,93.1% 121.0%,92.9% 121.7%,92.8% 122.3%,92.8% 123.0%,92.7% 123.6%,92.6% 124.3%,92.5% 124.9%,92.2% 125.5%,92.1% 126.1%,91.9% 126.8%,91.8% 127.4%,91.6% 128.1%,91.4% 128.7%,91.5% 129.4%,92.0% 130.1%,92.6% 130.9%,91.8% 131.4%,91.3% 132.0%,91.2% 132.6%,91.2% 133.3%,91.1% 134.0%,91.2% 134.6%,91.2% 135.3%,91.3% 136.0%,91.5% 136.7%,91.6% 137.3%,91.8% 138.0%,91.9% 138.7%,91.6% 139.3%,91.4% 140.0%,91.4% 140.6%,91.2% 141.2%,91.1% 141.9%,91.2% 142.6%,91.1% 143.2%,91.0% 143.8%,90.9% 144.5%,90.7% 145.1%,90.4% 145.7%,90.2% 146.2%,90.0% 146.8%,89.8% 147.4%,89.6% 148.0%,89.5% 148.6%,89.2% 149.2%,88.9% 149.7%,88.7% 150.1%,88.3% 150.6%,88.1% 151.1%,87.8% 151.5%,87.4% 151.9%,87.1% 152.3%,86.7% 152.6%,86.3% 153.0%,85.9% 153.3%,85.6% 153.6%,85.2% 153.9%,84.9% 154.2%,84.6% 154.7%,84.3% 155.2%,84.0% 155.7%,83.7% 156.3%,83.4% 156.7%,83.0% 157.2%,82.7% 157.5%,82.3% 157.9%,81.9% 158.3%,81.5% 158.6%,81.1% 159.1%,80.6% 159.0%,80.2% 159.1%,79.8% 159.4%,79.4% 159.7%,79.0% 160.2%,78.6% 160.5%,78.1% 160.7%,77.7% 161.1%,77.3% 161.4%,76.8% 161.6%,76.4% 161.7%,75.9% 161.9%,75.5% 161.9%,75.0% 162.0%,74.6% 162.1%,74.1% 162.1%,73.7% 162.2%,73.2% 162.2%,72.8% 162.5%,72.3% 162.6%,71.9% 162.9%,71.4% 163.2%,71.0% 163.5%,70.6% 163.6%,70.1% 163.7%,69.6% 163.7%,69.2% 163.8%,68.7% 163.9%,68.3% 163.9%,67.8% 164.1%,67.4% 164.3%,66.9% 164.3%,66.5% 164.4%,66.0% 164.6%,65.6% 164.9%,65.1% 165.1%,64.7% 165.2%,64.2% 165.2%,63.8% 165.4%,63.3% 165.6%,62.9% 165.7%,62.4% 165.7%,61.9% 165.7%,61.5% 165.7%,61.0% 165.6%,60.6% 165.6%,60.1% 165.6%,59.7% 165.7%,59.2% 165.7%,58.8% 165.9%,58.3% 165.9%,57.9% 166.0%,57.4% 166.1%,56.9% 166.1%,56.5% 166.0%,56.0% 165.9%,55.6% 165.8%,55.1% 165.7%,54.6% 165.7%,54.2% 165.7%,53.7% 165.8%,53.3% 165.7%,52.8% 165.4%,52.4% 165.3%,51.9% 165.4%,51.4% 165.5%,51.0% 165.5%,50.5% 165.4%,50.1% 165.4%,49.6% 165.2%,49.2% 165.2%,48.7% 165.2%,48.2% 165.0%,47.8% 164.8%,47.3% 164.6%,46.9% 164.6%,46.4% 164.7%,46.0% 164.8%,45.5% 165.0%,45.0% 165.0%,44.6% 165.1%,44.1% 165.1%,43.7% 165.1%,43.2% 165.3%,42.8% 165.9%,42.4% 167.2%,41.9% 168.7%,41.5% 167.9%,41.0% 166.7%,40.5% 165.7%,40.1% 165.6%,39.6% 165.6%,39.1% 165.4%,38.7% 165.4%,38.2% 165.5%,37.8% 165.5%,37.3% 165.3%,36.9% 165.3%,36.4% 165.3%,35.9% 165.4%,35.5% 165.5%,35.0% 165.5%,34.6% 165.4%,34.1% 165.3%,33.7% 165.4%,33.2% 165.3%,32.8% 165.3%,32.3% 165.5%,31.8% 165.6%,31.4% 165.6%,30.9% 165.9%,30.4% 165.9%,30.0% 166.0%,29.5% 166.0%,29.0% 166.0%,28.6% 165.8%,28.1% 165.7%,27.7% 165.6%,27.2% 165.4%,26.8% 165.2%,26.4% 164.8%,25.9% 164.4%,25.5% 164.3%,25.0% 164.1%,24.6% 163.9%,24.2% 163.5%,23.8% 163.2%,23.3% 162.9%,22.9% 162.7%,22.5% 162.3%,22.1% 162.0%,21.7% 161.6%,21.3% 161.4%,20.9% 161.1%,20.5% 160.9%,20.1% 160.5%,19.7% 160.1%,19.3% 159.8%,18.9% 159.6%,18.5% 159.4%,18.2% 159.0%,17.9% 158.4%,17.5% 158.1%,17.1% 157.9%,16.7% 157.7%,16.2% 157.6%,15.7% 157.6%,15.2% 157.6%,14.8% 157.3%,14.4% 156.9%,14.0% 156.7%,13.6% 156.4%,13.2% 156.1%,12.8% 155.7%,12.4% 155.4%,12.1% 155.0%,11.8% 154.4%,11.6% 153.8%,11.3% 153.2%,11.1% 152.7%,10.8% 152.2%,10.6% 151.6%,10.3% 151.1%,10.1% 150.6%,9.9% 150.0%,9.7% 149.4%,9.3% 148.9%,8.7% 148.6%)";
const tall = () => matchMedia("(max-aspect-ratio:92/100)").matches;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Premiere() {
  const [live, setLive] = useState(false), [torn, setTorn] = useState(false), [burst, setBurst] = useState(false);
  const hole = useRef<HTMLDivElement>(null), tear = useRef<HTMLDivElement>(null), lips = useRef<HTMLCanvasElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  // what moves for ever rests while it is out of sight: a phone otherwise works for it on every frame of the whole page
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute("data-away", !e.isIntersecting)), { rootMargin: "80px" });
    document.querySelectorAll(".hs,.hs-do,.hh-camps,.hh-year,.hh-live-banner").forEach((e) => io.observe(e));
    const up = doze(); return () => { io.disconnect(); up(); };
  }, []);
  // The loader says "ready" only when it is (owner, 1 ม.ค.: "โหลดเสร็จแล้วมันยังโหลดไม่เสร็จ"): it waits for the pictures, the film's first frame and the sea of this screen (lib/loader.ts looks at __hhHold), and the paper tears while it opens.
  useEffect(() => {
    const w = window as unknown as { __hhHold?: number; __hhSkip?: number; __hhUp?: number }, v = film.current!; w.__hhUp = 1;
    if (phone()) { // no loading screen: words and students are there at once; the paper tears when the picture behind it, the menu and the film's first frame are there, or after a while without them
      let dead = false; const wait = (ms: number) => new Promise((r) => setTimeout(r, ms)), menu = (async () => { while (!dead && !document.querySelector("body > header.nav")) await wait(60); })();
      const pics = [...document.querySelectorAll<HTMLImageElement>(".hs img")].filter((i) => i.clientWidth).map((i) => { i.loading = "eager"; return i.decode().catch(() => {}); });
      const reel = Promise.all(pics).then(() => { if (dead || calm()) return; v.src = art + "works-m.mp4#t=0.1"; return new Promise((r) => v.addEventListener("loadeddata", r, { once: true })); });
      Promise.race([Promise.all([reel, menu, document.fonts.ready]), wait(3500)]).then(() => wait(250)).then(() => { if (!dead) setLive(true); });
      return () => { dead = true; v.removeAttribute("src"); };
    }
    if (!calm()) v.src = art + (tall() ? "works-m.mp4" : "works-l.mp4") + "#t=0.1"; // the very first frame is still half faded; the still picture is the one at .1 s
    if (!document.getElementById("hhL") || w.__hhSkip) { setLive(true); return () => v.removeAttribute("src"); }
    w.__hhHold = 1; const free = () => { w.__hhHold = 0; }, go = () => setLive(true), on = (t: EventTarget, e: string) => new Promise((r) => t.addEventListener(e, r, { once: true }));
    const map = wantsStill() ? 0 : on(window, "hh:map"); // the map is built behind the loader too (MapStage.tsx), so its heavy moment is not felt later
    const pics = [...document.querySelectorAll<HTMLImageElement>(".hs img")].filter((i) => i.clientWidth).map((i) => { i.loading = "eager"; return i.decode().catch(() => {}); });
    Promise.all([...pics, document.fonts.ready, on(window, "hh:sea"), calm() || v.readyState > 1 ? 0 : on(v, "loadeddata")]).then(() => Promise.race([calm() ? 0 : map, new Promise((r) => setTimeout(r, 2500))])).then(free); const late = setTimeout(free, 6000); // a poor connection is not kept outside
    addEventListener("hh:opening", go, { once: true }); addEventListener("hh:loaded", go, { once: true });
    return () => { free(); clearTimeout(late); removeEventListener("hh:opening", go); removeEventListener("hh:loaded", go); v.removeAttribute("src"); };
  }, []);
  useEffect(() => { if (!live) return; if (calm()) { setBurst(true); setTorn(true); return; } return rip(phone() ? tear.current! : hole.current!, lips.current!, tall() ? HOLE : HOLE_C, tall(), () => setBurst(true), () => setTorn(true)); }, [live]);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("to") !== "h26-courses") return;
    const timer = window.setTimeout(() => goTo("h26-courses", false), 750);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => { if (torn) dispatchEvent(new Event("hh:torn")); }, [torn]); // what waited for a quiet moment may start (afterLoader.ts)
  useEffect(() => torn ? wave(document.getElementById("hs-title")!) : undefined, [torn]);
  useEffect(() => torn ? lite() : undefined, [torn]);
  // the film in the tear plays only while it is seen
  useEffect(() => {
    const v = film.current;
    if (!torn || !v || calm()) return; // the film starts when the paper is open
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    io.observe(v);
    return () => { io.disconnect(); v.pause(); };
  }, [torn]);
  return (<>
    <section className="hs" aria-labelledby="hs-title" data-live={live || undefined} data-burst={burst || undefined} data-torn={torn || undefined}>
      <Exam />
      <figure className="hs-kid">
        {bits(0, 6)}{/* people stand behind the torn sheet, so the film must cover them too */}
        <div className="hs-open" ref={hole}>
        <div className="hs-tear" ref={tear}>
          <div className="hs-film" style={{ "--tall": HOLE, "--wide": HOLE_C } as CSSProperties}><picture><source media="(max-aspect-ratio:92/100)" srcSet={art + "works-m.webp"} /><img src={art + "works-l.webp"} alt="" draggable={false} /></picture><video ref={film} muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} /></div>
        </div>
        {bits(6, 7)}
        <picture><source media="(max-aspect-ratio:92/100)" srcSet={art + "kids-m.webp"} /><img className="hs-burst hs-kids" src={art + "kids-c.webp"} width={2085} height={1740} alt="น้องๆ เปิดบูธให้คนลองเล่น RE//SLASH เกมที่ทำเอง" fetchPriority="high" draggable={false} /></picture>
        </div>
        {/* the torn paper lies over everything: pictures and students are behind it (owner, 1 ม.ค.) */}
        <picture><source media="(max-aspect-ratio:92/100)" srcSet={art + "rim-m.webp"} /><img className="hs-burst hs-rim" src={art + "rim-c.webp"} width={2085} height={1740} alt="" draggable={false} /></picture>
        <canvas ref={lips} className="hs-lips" aria-hidden="true" />
        {/* the label of the pictures: whose place this is */}
        <figcaption><img src={art + "scrap-note.webp"} alt="" draggable={false} /><span>Hamster Hub คือที่ของ</span><span className="hs-first"><span className="hh-sr">{FIRSTS.join(" ")}</span><span className="hs-roll" aria-hidden="true">{[...FIRSTS, FIRSTS[0]].map((w, i) => <b key={i}>{w}</b>)}</span></span></figcaption>
      </figure>
      <div className="hs-say">{/* the smaller line first, then the large one over the picture, as apple.com has it (owner, 1 ม.ค.) */}
        <p><span>ที่นี่ไม่ได้สอนให้ท่องจำเพื่ออนาคต</span> <b>แต่ให้สร้างมันขึ้นมาเอง</b></p>
        <h1 id="hs-title"><span><em>อนาคต<svg viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 15C60 6 150 4 294 9C210 11 120 15 62 22" /></svg></em>ไม่ได้อยู่</span><span>แค่ในข้อสอบ</span></h1>
      </div>
    </section>
    {/* the one button floats on the water at the foot of the first screen, in the middle, as on apple.com (owner, 1 ม.ค.); it stands outside .hs because the sea is painted over that */}
    <div className="hs-do" data-live={live || undefined}><button type="button" className="hs-want" onClick={() => goTo("h26-courses", !calm())}>เริ่มเส้นทางของน้อง<Arrow /></button></div>
  </>);
}

const BANNERS = [
 {src:"dekday-site/banner.html",href:"https://www.hamsterhub.co/dekday",label:"วันเด็ก 2570 ไปล่าสมบัติกัน อายุต่ำกว่า 20 ปี สมัครฟรี",
 trim:"#top .wb,#top .btn{border-radius:0!important}#top .btn{border:0!important;box-shadow:0 6px 0 #dd8f12;color:#2b2358}.go{display:flex;flex-wrap:wrap;gap:16px}#top .go .dt{background:#fff;color:#2b2358;box-shadow:0 6px 0 #b9cfe6}#top .go .btn[data-on]{transform:translateY(-3px);filter:brightness(1.05)}#bar,#bub,#diver,.hc,.cl.c1{display:none!important}.wb{margin-top:14px!important}.hx{padding-top:44px!important}@media(max-width:760px){#top{height:100vh!important;min-height:0!important}.do{display:none!important}.hx{padding-top:18px!important}.hx .ev{font-size:17px}.hook,.wb{margin-bottom:10px!important}.wb{padding-block:6px!important}.hx .btn{padding:8px 11px!important;min-height:0!important;font-size:17px!important}.go{gap:9px!important;flex-wrap:nowrap!important;justify-self:center}}"}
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
// The sea in the ticket paints itself all the time. On a phone that took half the frames of the place (19 a second, 1 ม.ค.), so there it is painted once (banner.js) and then stands as a picture, before the thumb gets to it.
function rest(w:Window|null){
 if(!w || !touch())return;
 // only once the boat and its screen are really painted (banner.js says so): a slow picture used to be missing for good
 let tries=0;const bake=()=>{const c=w.document.querySelector<HTMLCanvasElement>("canvas#sea");if(c&&c.dataset.drawn===undefined&&tries++<60){w.setTimeout(bake,250);return}if(c)still(c,false).then(i=>{if(i&&c.isConnected){i.id=c.id;i.className=c.className;swap(c,i)}})};w.setTimeout(bake,900);
}
// What moves in the ticket rests when the ticket is out of sight; on a phone its 21 letters swing as three words, not each by itself (they swung for the whole page, 2 ม.ค.).
const EASY="html[data-away] *{animation-play-state:paused!important}@media(pointer:coarse){.cl{animation:none}.lg>*{animation:none}.lg{animation:lgs 4s ease-in-out infinite alternate}.lg.b{animation-delay:-1.3s}.lg.g{animation-delay:-2.6s}.lg.g{position:relative;z-index:1}@media(max-width:760px){.lg,.lg.b,.lg.g{animation:lg1 1.5s .2s ease-in-out}.lg.b{animation-delay:.35s}.lg.g{animation-delay:.5s}}@keyframes lg1{30%{translate:0 -.09em;rotate:-1.2deg}65%{translate:0 .03em;rotate:.5deg}}@keyframes lgs{from{translate:0 -.03em;rotate:-.5deg}to{translate:0 .03em;rotate:.5deg}}}";
export function EventTicket(){
 const b=BANNERS[0];
 const [size,setSize]=useState({w:0,h:0}),[near,setNear]=useState(false);
 const ref=useRef<HTMLDivElement>(null),frame=useRef<HTMLIFrameElement>(null),[spots,setSpots]=useState<number[][]>([]);
 // The two buttons are drawn in the ticket itself (banner.html); the real links lie exactly on them. The rest of the ticket leads to the details too.
 const find=()=>{const f=frame.current,d=f?.contentDocument;if(!f||!d)return;const k=f.getBoundingClientRect().width/f.offsetWidth;setSpots([...d.querySelectorAll(".go .btn")].map(e=>{const r=e.getBoundingClientRect();return [r.left*k,r.top*k,r.width*k,r.height*k]}))};
 const point=(i:number,on:boolean)=>frame.current?.contentDocument?.querySelectorAll(".go .btn")[i]?.toggleAttribute("data-on",on);
 useEffect(()=>{
   const el=ref.current!;
   const ro=new ResizeObserver(([e])=>setSize({w:e.contentRect.width,h:e.contentRect.height}));
   const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){setNear(true);io.disconnect()}},{rootMargin:"360px"}); let early=0;
   ro.observe(el);const off=afterLoader(()=>{io.observe(el);if(touch())early=window.setTimeout(()=>setNear(true),2600)}); // on a phone it is ready before the thumb gets there
   return()=>{off();clearTimeout(early);ro.disconnect();io.disconnect()};
 },[]);
 const scale=size.w>760?size.w/1700:size.w>680?1:0.94;
 return <section id="join" className="hh-live-events" aria-label={b.label}>
  <Countdown/>
  <div className="hh-live-banner" data-float="" ref={ref}>
   <div className="hh-live-slide">
     {size.w>0 && near && <iframe ref={frame} title={b.label} src={media+"live/"+b.src} tabIndex={-1} scrolling="no" aria-hidden="true"
      style={{width:size.w/scale,height:size.h/scale,scale:String(scale)}}
      onLoad={e=>{rest(e.currentTarget.contentWindow);const doc=e.currentTarget.contentDocument;if(doc){const style=doc.createElement("style");style.textContent=b.trim+EASY;new IntersectionObserver(([x])=>doc.documentElement.toggleAttribute("data-away",!x.isIntersecting)).observe(ref.current!);doc.head.appendChild(style);doc.fonts.ready.then(find);[60,500,1800].forEach(t=>setTimeout(find,t));e.currentTarget.contentWindow!.addEventListener("resize",find)}}}/>}
     <a href={b.href} aria-label={b.label} tabIndex={-1}/>
     {spots.map(([x,y,w,h],i)=><a key={i} className="hh-spot" href={b.href+(i?"":"#register")} aria-label={i?"ดูรายละเอียดกิจกรรมวันเด็ก":"อายุต่ำกว่า 20 ปี สมัครฟรี"} style={{left:x,top:y,width:w,height:h}} onPointerEnter={()=>point(i,true)} onPointerLeave={()=>point(i,false)} onFocus={()=>point(i,true)} onBlur={()=>point(i,false)}/>)}
   </div>
  </div>
 </section>
}
