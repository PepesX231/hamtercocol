// The small life of the page: fish that cross the sea behind the cards. Decoration only, nothing to read. The drawn hamsters that sat here and there left on 1 ม.ค. (owner: "ai slop เกิน").
const art = "/hamtercocol/next/home26/world/";
// cut out of the answer sheet with scissors (owner, 1 ม.ค.: the drawn animals looked machine-made; dev/hero-kid/paper/fish.js): what was an exam swims away
const FISH = [["paper1", "10px", 34, -4, 0], ["paper2", "calc(100% - 96px)", 27, -15, 1], ["paper1", "calc(100% - 52px)", 58, -20, 0], ["paper2", "calc(100% - 120px)", 41, -30, 0]] as const; // which, how far down (only where no words are), seconds to cross, start, 1 = to the left
export function Shoal() {
  return <div className="hh-shoal" aria-hidden="true">{FISH.map(([n, top, s, d, back], i) => <span key={i} data-back={back || undefined} style={{ top, animationDuration: s + "s", animationDelay: d + "s" }}><img src={art + "fish-" + n + ".webp"} alt="" loading="lazy" decoding="async" /></span>)}</div>;
}
