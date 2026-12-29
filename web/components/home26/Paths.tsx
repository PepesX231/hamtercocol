"use client";
import { PATHS, START } from "@/lib/pathway";
import { Bend, type Tile } from "./Bend";

// on each card: how high the second colour stands, and where the cut-out work stands (height, middle, bottom)
const LOOK: Record<string, [number, Tile["put"]]> = { game: [0.27, [0.6, 0.5, 0.03]], web: [0.42, [0.58, 0.62, 0.02]], app: [0.27, [0.66, 0.5, -0.06]], iot: [0.2, [0.76, 0.5, -0.12]] };
const TILES: Tile[] = PATHS.filter(p => p.id === "web").map((p) => ({ id: p.id, kind: p.kind ?? "ยังไม่แน่ใจ", label: p.name, price: p.price.v, src: p.cut, href: START(p.id), tint: p.tint, floor: p.floor, band: LOOK[p.id][0], put: LOOK[p.id][1] }));
TILES.push({
  id: "aib", kind: "Path of AI Battlefield", label: "สร้างเกมใน 2 สัปดาห์",
  price: "490 บาท", href: "https://www.hamsterhub.co/aib",
  clip: "/hamtercocol/next/home26/live/pob-site/img/v/hero.mp4",
  src: "/hamtercocol/next/home26/live/pob-site/img/v/hero.webp",
  tint: "#e3d5ff", floor: "#9264dc", band: 0.3, put: [0.68, 0.5, 0]
});
export const Paths = () => <Bend tiles={TILES} />;
