// The small life of the page (owner, 31 ธ.ค.: "ให้เว็บดูมีชีวิตชีวา ... น่ารักไปจิบิๆ"): one hamster per part, always sitting on a real edge (a card, a book), never on words: on words it looks as if it floats (owner, 31 ธ.ค.), breathing, hopping when touched; and a few
// fish that cross the sea behind the cards. Pictures: world/ham-*.webp and fish-*.webp, one family with the one in the swim ring. Decoration only, nothing to read.
const art = "/hamtercocol/next/home26/world/";
export function Ham({ who, className = "" }: { who: "nap" | "grad"; className?: string }) {
  return <span className={"hh-ham hh-ham-" + who + " " + className} aria-hidden="true"><img src={art + "ham-" + who + ".webp"} alt="" loading="lazy" decoding="async" draggable={false} /></span>;
}
const FISH = [["clown", "10px", 34, -4, 0], ["sun", "calc(100% - 96px)", 27, -15, 1], ["turtle", "calc(100% - 52px)", 58, -20, 0], ["clown", "calc(100% - 120px)", 41, -30, 0]] as const; // which, how far down (only where no words are), seconds to cross, start, 1 = to the left
export function Shoal() {
  return <div className="hh-shoal" aria-hidden="true">{FISH.map(([n, top, s, d, back], i) => <span key={i} data-back={back || undefined} style={{ top, animationDuration: s + "s", animationDelay: d + "s" }}><img src={art + "fish-" + n + ".webp"} alt="" loading="lazy" decoding="async" /></span>)}</div>;
}
