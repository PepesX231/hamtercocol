import { Menu } from "@/components/home26/Menu";
import type { Metadata } from "next";
import { LegacyRuntime } from "@/components/LegacyRuntime";
import { Arrow, RouteCard } from "@/components/store/Cards";
import { GoalSearch } from "@/components/store/GoalSearch";
import { FaqAndSteps } from "@/components/store/Info";
import { PackageShelf } from "@/components/store/PackageShelf";
import { Shelf } from "@/components/store/Shelf";
import { DISCIPLINES, WAYS_IN, routesIn } from "@/lib/routes";

export const metadata: Metadata = { title: "Hams Route | Hamster Hub", description: "เลือกแพ็กเกจตามผลงานที่น้องอยากมี หรือฝึกทีละทักษะ" };

// One question with three ways in, so nobody has to read 28 cards first; then packages by goal; then each kind of Route.
export default function Page() {
  return (
    <main className="st">
      <div className="st-wrap">
        <header className="st-head">
          <h1 className="st-display">น้องอยากสร้างอะไรก่อน</h1>
          <nav className="st-ways" aria-label="เลือกจุดเริ่ม">
            {WAYS_IN.map((w) => (
              <a key={w.to} className="st-way" href={w.href} {...(w.out ? { target: "_blank", rel: "noopener" } : {})}>
                <img src={w.img} alt="" style={{ objectPosition: w.at }} />
                <span><b>{w.say}</b><small>{w.to}</small></span>
                <Arrow />
              </a>
            ))}
          </nav>
        </header>
        <GoalSearch onlyWhenAsked />

        <PackageShelf />

        {DISCIPLINES.map((d) => (
          <div key={d.id} className="st-kind"><Shelf label={d.name} title={d.line} sub={d.name}>
            {routesIn(d.id).map((r) => <RouteCard key={r.id} r={r} />)}
          </Shelf></div>
        ))}
        <FaqAndSteps />
      </div>
      <Menu still />
      <LegacyRuntime view="shell" />
    </main>
  );
}
