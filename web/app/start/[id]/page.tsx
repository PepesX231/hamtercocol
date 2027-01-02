import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AutoVideo } from "@/components/AutoVideo";
import { Menu } from "@/components/home26/Menu";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { Arrow } from "@/components/store/Cards";
import { COURSES, START } from "@/lib/pathway";
import { ASK_ROUND, LINK } from "@/lib/routes";
import { LINE_URL } from "@/lib/site";
import "../../home26.css";

// One template for every course: all words and pictures come from lib/pathway.ts.
export const dynamicParams = false;
export function generateStaticParams() { return COURSES.map((c) => ({ id: c.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const id = (await params).id, c = COURSES.find((x) => x.id === id);
  return { robots: { index: false }, title: c ? `${c.name} | Hamster Hub` : "Hamster Hub", description: c?.hook };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id, c = COURSES.find((x) => x.id === id);
  if (!c) notFound();
  return (
    <main className="h26 h26-tp">
      <Menu still />
      <section className="h26-tph">
        <div>
          <a className="h26-back" href={LINK.store}>ดู Route ทั้งหมด</a>
          <h1>{c.name}</h1>
          <p className="h26-tphook">{c.hook}</p>
          {c.line && <p>{c.line}</p>}
          <p className="h26-price"><strong>{c.price.v}</strong> เรียนออนไลน์ {c.when ? c.when.v : c.when === null && <a className="h26-ask" href={LINE_URL} target="_blank" rel="noopener">{ASK_ROUND}</a>}</p>
          <a className="st-btn st-btn-line" href={LINE_URL} target="_blank" rel="noopener">{c.cta}</a>
          {c.mentor && <p className="h26-mentor">อยากมีเมนเทอร์ช่วยดูงานด้วย เลือก Starways {c.mentor.v}</p>}
        </div>
        <figure className="h26-torn">
          <div>{c.clip ? <AutoVideo src={c.clip} poster={c.pic} aria-hidden="true" style={{ objectPosition: c.at }} /> : <img src={c.pic} alt="" style={{ objectPosition: c.at }} />}</div>
          {c.picNote && <figcaption>{c.picNote}</figcaption>}
        </figure>
      </section>
      <section className="h26-sec h26-two"><div><h2>จบแล้วน้องได้</h2><ul>{c.get.map((g) => <li key={g.v}>{g.v}</li>)}</ul></div>
        <div><h2>น้องจะได้ทำอะไร</h2>
        <ol className="h26-do">{c.steps.map((s, i) => <li key={s.t}><i>{i + 1}</i><strong>{s.t}</strong><span>{s.d}</span></li>)}</ol></div></section>
      <section className="h26-sec"><h2>ผลงานที่น้องๆ เคยทำ</h2>
        <div className="h26-works">{c.works.map((w) => <figure key={w.name}><img src={w.img} alt={`ภาพผลงาน ${w.name}`} loading="lazy" /><figcaption><strong>{w.name}</strong><span>{w.by}</span></figcaption></figure>)}</div></section>
      <section className="h26-sec h26-other"><h2>ดู Route อื่น</h2>
        <ul>{COURSES.filter((x) => x.id !== c.id && x.id !== "web").map((x) => <li key={x.id}><a className="st-card" href={START(x.id)}>
          <span className="st-card-t"><b>{x.name}</b><em>{x.kind ?? "ทดลองฟรี"}</em></span>
          <img src={x.pic} alt="" loading="lazy" style={{ objectPosition: x.at }} /><Arrow /></a></li>)}</ul></section>
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
