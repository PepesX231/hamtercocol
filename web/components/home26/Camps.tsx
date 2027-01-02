import { START } from "@/lib/pathway";
import { InView } from "./InView";

// Two camps of the same weight (owner, 3 ม.ค.: "2 อันนี้น่าจะสำคัญพอๆกัน"). Two equal boxes with the same layout felt strange to him (twins, nowhere for the eye to land); one joined picture cut by a sword was "เท่นะแต่ไม่ซื้อ ให้มันแยกกันดีกว่า" (4 ม.ค.).
// So: two cards, water between them, but a pair: they lean towards each other, one with its words on the left, the other on the right, the fighters face to face. A pointer on one darkens the other.
// "สร้างเกม" = Save The (real)World by Pun, กร, อัด, ปลื้ม: the robot, the arena, the sword goes up before the red gate. "Roblox" = the two heroes of The Last Host (เข้ารอบชิง NSC) in their neon gate, Slap Shot in between.
// Both trailers are one film (one decoder, always in step); SHAPE cuts the two cards out of it. The two words are in the picture, so that the sword and the heads pass before them; the h3 keeps them for readers. dev/hero3d/camp.sh makes camp/duo*.
// Facts: hamsterhub.co/aib and lib/pathway.ts; the Roblox camp is one week, 11 to 17 ม.ค. (เก้น, 3 ม.ค.). Prices 190 and 990: the owner, 1 and 3 ม.ค. 2570.
const art = "/hamtercocol/next/home26/camp/";
const CAMPS = [
  { k: "game", href: "https://www.hamsterhub.co/aib", of: "Path of AI Battlefield", word: "สร้างเกม", say: "ใน 2 สัปดาห์", p: "ไม่เคยทำเกมก็มาได้", baht: 190, days: "28 ธ.ค. ถึง 8 ม.ค.", float: "0 .17" },
  { k: "rbx", href: START("roblox"), of: "Roblox Studio", word: "Roblox", say: "ทำเกมใน 1 สัปดาห์", p: "", baht: 990, days: "11 ถึง 17 ม.ค.", float: ".17 0" }, // float: how far the left and the right side lean, in widths of the card; the foam of Sea.tsx follows it
];
type P = [number, number];
// a shape with round corners as points, so that it can be written in per cent and grows with the card
const round = (c: P[], R: number) => c.flatMap((p, i) => {
  const to = (q: P) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y); return [x / l, y / l]; }, u = to(c[(i + c.length - 1) % c.length]), v = to(c[(i + 1) % c.length]);
  const half = Math.acos(u[0] * v[0] + u[1] * v[1]) / 2, m = Math.hypot(u[0] + v[0], u[1] + v[1]), far = R / Math.sin(half), o = [p[0] + (u[0] + v[0]) / m * far, p[1] + (u[1] + v[1]) / m * far], t = R / Math.tan(half);
  const a = Math.atan2(p[1] + u[1] * t - o[1], p[0] + u[0] * t - o[0]); let d = Math.atan2(p[1] + v[1] * t - o[1], p[0] + v[0] * t - o[0]) - a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
  return Array.from({ length: 9 }, (_, k): P => [o[0] + R * Math.cos(a + d * k / 8), o[1] + R * Math.sin(a + d * k / 8)]);
});
const poly = (c: P[], x: number, y: number, w: number, h: number) => `polygon(${c.map((p) => `${((p[0] - x) / w * 100).toFixed(2)}% ${((p[1] - y) / h * 100).toFixed(2)}%`).join(",")})`;
// the line between them runs from .545 to .455 (dev/hero3d/poster/duo.py); G: half of the water between the cards. The places of the two links in premiere.css are these numbers again
const SHAPE = (() => {
  const W = 1920, H = 780, G = .015 * W, a = round([[0, 0], [.545 * W - G, 0], [.455 * W - G, H], [0, H]], 55), b = round([[.545 * W + G, 0], [W, 0], [W, H], [.455 * W + G, H]], 55);
  const w = 712, h = 1068, g = .013 * h, c = round([[0, 0], [w, 0], [w, .455 * h - g], [0, .545 * h - g]], 46), d = round([[0, .545 * h + g], [w, .455 * h + g], [w, h], [0, h]], 46);
  const both = (p: P[], q: P[], w: number, h: number) => poly([...p, p[0], ...q, q[0]], 0, 0, w, h); // one outline that goes over to the second card and back on the same way
  return { "--duo-w": both(a, b, W, H), "--duo-w-game": poly(a, 0, 0, .53 * W, H), "--duo-w-rbx": poly(b, .47 * W, 0, .53 * W, H), "--duo-t": both(c, d, w, h), "--duo-t-game": poly(c, 0, 0, w, .532 * h), "--duo-t-rbx": poly(d, 0, .468 * h, w, .532 * h) } as React.CSSProperties;
})();
export function Camps() {
  return (
    <div className="hh-camps" style={SHAPE}>
      <div className="hh-duo">
        <picture><source media="(min-width:700px)" srcSet={art + "duo.webp"} /><img src={art + "duo-m.webp"} alt="" loading="lazy" decoding="async" /></picture>
        <InView src={art + "duo.mp4"} phone={art + "duo-m.mp4"} />
      </div>
      {CAMPS.map((c) => (
        <a key={c.k} className={`hh-camp hh-camp-${c.k}`} href={c.href} data-float={c.float}>
          <small>{c.of}</small>
          <h3><b>{c.word}</b>{c.say}</h3>
          {c.p && <p>{c.p}</p>}
          <p className="hh-camp-price"><span>{c.baht} บาท</span><span className="nw">{c.days}</span></p>
          <span className="hh-camp-out" aria-hidden="true">ดูแคมป์<svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" /></svg></span>
        </a>
      ))}
    </div>
  );
}
