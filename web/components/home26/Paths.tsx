"use client";
import { FREE, PATHS, START } from "@/lib/pathway";
import { Bend, type Tile } from "./Bend";

// where each cut-out work stands on its card: height, left (null = middle), bottom, in parts of the card
const PUT: Record<string, [number, number | null, number]> = { game: [0.6, null, 0.05], web: [0.54, 0.04, -0.01], app: [0.58, null, 0.04], iot: [0.65, null, 0.03], free: [0.56, null, 0.06] };
const TILES: Tile[] = [...PATHS, FREE].map((p) => ({ id: p.id, label: p.name, src: p.cut, ratio: 0.72, href: START(p.id), card: { kind: p.kind ?? "ยังไม่แน่ใจ", price: p.price.v, tint: p.tint, floor: p.floor, put: PUT[p.id] } }));
export const Paths = () => <Bend tiles={TILES} kind="lens" />;
