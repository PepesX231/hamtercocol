"use client";
import { FREE, PATHS, START } from "@/lib/pathway";
import { Bend, type Tile } from "./Bend";

// on each card: how high the second colour stands, and where the cut-out work stands (height, middle, bottom)
const LOOK: Record<string, [number, Tile["put"]]> = { game: [0.27, [0.6, 0.5, 0.03]], web: [0.42, [0.58, 0.62, 0.02]], app: [0.27, [0.66, 0.5, -0.06]], iot: [0.2, [0.76, 0.5, -0.12]], free: [0.34, [0.56, 0.5, 0.05]] };
const TILES: Tile[] = [...PATHS, FREE].map((p) => ({ id: p.id, kind: p.kind ?? "ยังไม่แน่ใจ", label: p.name, price: p.price.v, src: p.cut, href: START(p.id), tint: p.tint, floor: p.floor, band: LOOK[p.id][0], put: LOOK[p.id][1] }));
export const Paths = () => <Bend tiles={TILES} />;
