import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AutoVideo } from "@/components/AutoVideo";
import { Menu } from "@/components/home26/Menu";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { COURSES, HOME26, START, type Fact } from "@/lib/pathway";
import { LINE_URL } from "@/lib/site";
import "../../home26.css";

// One template for every course: all words and pictures come from lib/pathway.ts.
export const dynamicParams = false;
export function generateStaticParams() { return COURSES.map((c) => ({ id: c.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const id = (await params).id, c = COURSES.find((x) => x.id === id);
  return { robots: { index: false }, title: c ? `${c.name} | Hamster Hub` : "Hamster Hub", description: c?.hook };
}
const V = ({ f }: { f: Fact }) => (f.sample ? <span className="smp">{f.v}</span> : <>{f.v}</>);

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id, c = COURSES.find((x) => x.id === id);
  if (!c) notFound();
  return (
    <main className="h26 h26-tp">
      <Menu />
      <section className="h26-tph" style={{ background: c.bg }}>
        <div>
          <a className="h26-back" href={`${HOME26}?to=h26-courses`}>กลับไปดู Path ทั้งหมด</a>
          <h1>{c.name}</h1>
          <p className="h26-tphook">{c.hook}</p>
          {c.line && <p>{c.line}</p>}
          <p className="h26-price"><strong><V f={c.price} /></strong> เรียนออนไลน์{c.when && <> <V f={c.when} /></>}</p>
          {c.mentor && <p>อยากมีเมนเทอร์ช่วยดูงานด้วย เลือก Starways <V f={c.mentor} /></p>}
          <a className="h26-btn" href={LINE_URL} target="_blank" rel="noopener">{c.cta}</a>
        </div>
        <div className="h26-c-m" data-contain={c.contain || undefined}>
          {c.clip ? <AutoVideo src={c.clip} poster={c.pic} aria-hidden="true" /> : <img src={c.pic} alt="" />}
          {c.picNote && <small>{c.picNote}</small>}
        </div>
      </section>
      <section className="h26-sec h26-get"><h2>จบแล้วน้องได้</h2><ul>{c.get.map((g) => <li key={g.v}><V f={g} /></li>)}</ul></section>
      <section className="h26-sec"><h2>น้องจะได้ทำอะไร</h2>
        <ol className="h26-do">{c.steps.map((s, i) => <li key={s.t}><i>{i + 1}</i><strong>{s.t}</strong><span>{s.d}</span></li>)}</ol></section>
      <section className="h26-sec"><h2>ผลงานที่น้องๆ เคยทำ</h2>
        <div className="h26-works">{c.works.map((w) => <figure key={w.name}><img src={w.img} alt={`ภาพผลงาน ${w.name}`} loading="lazy" /><figcaption><strong>{w.name}</strong><span>{w.by}</span></figcaption></figure>)}</div></section>
      <section className="h26-sec h26-other"><h2>ดู Path อื่น</h2>
        <ul>{COURSES.filter((x) => x.id !== c.id).map((x) => <li key={x.id}><a href={START(x.id)} style={{ background: x.bg }}><em>{x.kind ?? "ทดลอง"}</em><strong>{x.name}</strong></a></li>)}</ul></section>
      <p className="h26-note"><span className="smp">ขีดเส้นประ</span> คือข้อมูลตัวอย่าง รอทีมยืนยัน</p>
      <LegacyRuntime view="shell" current="nv-none" />
    </main>
  );
}
