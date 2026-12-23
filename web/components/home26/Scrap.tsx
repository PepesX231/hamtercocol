import { img } from "@/lib/site";

// How kids grow here: real photos stuck on the page with tape. Three only, and only our own events: the team lead threw out the old six
// (24 ธ.ค.: "like an aunt's Facebook", and the snack-bag masks were another camp). น้องไอดิน is to bring the real moments; one more = one more line here.
const NOTES: [string, string, string, string][] = [
  ["photo-class", "พี่เล่า น้องถาม", "", "น้องๆ นั่งล้อมวงฟังพี่ในห้องกิจกรรม"],
  ["h26-ggj2", "แล้วลงมือทำจริง", "Global Game Jam 2026", "น้องๆ นั่งทำเกมในงาน Global Game Jam 2026"],
  ["win-depa", "จนได้ขึ้นเวที", "Rising Star Student", "น้องๆ รับรางวัล Rising Star Student บนเวที"],
];
export function Scrap() {
  return (
    <div className="h26-scrap">
      {NOTES.map(([pic, t, d, alt]) => (
        <figure key={t}>
          <img src={img(`${pic}.webp`)} alt={alt} loading="lazy" />
          <figcaption><strong>{t}</strong>{d && <span>{d}</span>}</figcaption>
        </figure>
      ))}
    </div>
  );
}
