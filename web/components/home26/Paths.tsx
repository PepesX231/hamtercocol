"use client";
import { FREE, PATHS, START } from "@/lib/pathway";
import { Bend, type Tile } from "./Bend";

// on each card: how high the second colour stands, and where the cut-out work stands (height, middle, bottom)
const LOOK: Record<string, [number, Tile["put"]]> = { game: [0.27, [0.37, 0.5, 0.14]], web: [0.3, [0.46, 0.5, 0]], app: [0.27, [0.6, 0.5, 0.05]], iot: [0.22, [0.56, 0.5, 0.09]], free: [0.24, [0.58, 0.5, 0.08]] };
const TILES: Tile[] = [...PATHS, FREE].map((p) => ({ id: p.id, kind: p.kind ?? "ยังไม่แน่ใจ", label: p.name, price: p.price.v, src: p.cut, href: START(p.id), tint: p.tint, floor: p.floor, band: LOOK[p.id][0], put: LOOK[p.id][1] }));
export const Paths = () => <Bend tiles={TILES} />;
