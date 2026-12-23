"use client";
import { FREE, PATHS, START } from "@/lib/pathway";
import { Bend, type Tile } from "./Bend";

// how each Path is lit on its card, and where the cut-out work stands (height, middle, bottom)
const LOOK: Record<string, [Tile["light"], Tile["put"]]> = {
  game: [["#12062e", "#6a22ff", "#ff5fb4"], [0.58, 0.5, 0.1]], web: [["#020c28", "#1158ff", "#7fe6ff"], [0.5, 0.56, 0.14]],
  app: [["#021a14", "#0aa566", "#d6ff63"], [0.56, 0.5, 0.13]], iot: [["#240404", "#f2330f", "#ffb03b"], [0.6, 0.5, 0.1]], free: [["#251002", "#f57a10", "#ffe27a"], [0.52, 0.5, 0.14]],
};
const TILES: Tile[] = [...PATHS, FREE].map((p) => ({ id: p.id, kind: p.kind ?? "ลองก่อน", label: p.name, price: p.price.v, src: p.cut, href: START(p.id), light: LOOK[p.id][0], put: LOOK[p.id][1] }));
export const Paths = () => <Bend tiles={TILES} />;
