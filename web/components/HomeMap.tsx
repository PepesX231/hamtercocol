import { AutoVideo } from "@/components/AutoVideo";
import { MapFrame } from "@/components/MapFrame";
import { DownArrow } from "@/components/map/DownArrow";
import { BookShelf } from "@/components/map/BookShelf";
import { img } from "@/lib/site";
import { ClipStage } from "@/components/map/ClipStage";
import { Guide } from "@/components/map/Guide";
import { ALL_FOR_ONE, CAMP, GAME_SHOW, SECTIONS } from "@/lib/map";

// Top of the home page (28 พ.ย., owner after พี่อุ้ย's review): the 3D map under "2026 every Ham's Projects", then the current activity
// under "กิจกรรม" (Portfolio Camp for TCAS 1, which replaces All for One now that it has ended), then
// Thailand Game Show (cover flow) and All for One (a smaller bookshelf, so the two rows look different).
// The map is น้องไอดิน's app, built into /hamtercocol/map-app/ by dev/builds/map_app.py and shown in an iframe.
export function HomeMap() {
  return (
    <div className="mp">
      <section className="mp-map" aria-label="แผนที่ผลงาน">
        <MapFrame />
        <div className="mp-title">
          <h1>2026 <i>Ham<span>&apos;s</span></i> Projects</h1>
        </div>
        {/* people did not know the page scrolls (owner, 29 พ.ย.). A quiet mouse with a rolling wheel over a line that draws
            downward, like product pages do; no box, no words */}
        <DownArrow />      </section>

      {/* 29 พ.ย. (พี่'s review): the heading sells (not "กิจกรรม"); two hamsters say who each track is for, each track its own
          panel so they don't blend; the camp's name, date and place sit small in a strip at the bottom with the price and button */}
      <section id="join" className="mp-sec" aria-labelledby="join-h">
        <h2 id="join-h" className="mp-h cp-h"><span className="nw"><span className="cp-camp"><svg viewBox="0 0 32 28" aria-hidden="true"><path d="M16 2 2 26h28L16 2Z" /><path d="M16 12l-6 14h12l-6-14Z" /><path d="M11 2l5 0" /></svg>ค่าย</span> 3 วัน</span> <span className="nw">เลือกได้ 2 แบบ</span></h2>
        {/* owner 1 ธ.ค.: people read it 4–5 times before seeing it is ONE camp with TWO choices; say so plainly */}
        <p className="cq-lead">ค่ายเดียว ราคาเดียว เลือกแบบที่ตรงกับน้อง</p>
        <div className="cp">
          {/* owner 1 ธ.ค.: redrawn plainly — per track, top to bottom: who it is for, what you leave with, the 3 steps, then
              the picture. Nothing floats over anything; Project Track is only an idea/concept, so no Unity/Roblox logos */}
          <div className="cq">
            {CAMP.tracks.map((t, k) => (
              <article key={t.name} className={`cq-t q${k}`} aria-label={t.name}>
                <div className="cq-txt">
                  <p className="cq-tr"><b>แบบที่ {k + 1}</b>{t.name}</p>
                  <p className="cq-for">{t.say}</p>
                  <h3 className="cq-get">
                    {t.tools.map((o) => <img key={o.name} className="cq-logo" src={o.logo} alt={o.name} />)}
                    {t.get}
                  </h3>
                  <ol className="cq-steps">{t.steps.map((x) => <li key={x}>{x}</li>)}</ol>
                </div>
                <div className="cq-media">
                  {"clip" in t.media
                    ? <AutoVideo src={t.media.clip} poster={t.media.img} aria-label={`ตัวอย่างเกม ${t.name}`} />
                    : <img src={t.media.img} alt={`ตัวอย่างพอร์ต ${t.name}`} />}
                  <span className="cq-tag">{t.tag}</span>
                  <img className="cq-ham" src={t.who} alt="" />
                </div>
              </article>
            )).flatMap((el, k) => (k ? [<span key={`or${k}`} className="cq-or" aria-hidden="true">หรือ</span>, el] : [el]))}
          </div>
          <div className="cp-strip">
            <p className="cp-name">{CAMP.name} for {CAMP.for}<span>{CAMP.when} {CAMP.where}</span><span className="cp-nights">{CAMP.nights}</span></p>
            {/* พี่เก้น 1 ธ.ค.: people not ready to apply won't press "สมัคร"; give them a way to read first */}
            <a className="cp-more" href={CAMP.apply} target="_blank" rel="noopener">อ่านรายละเอียดค่าย</a>
            <a className="cp-btn" href={CAMP.apply} target="_blank" rel="noopener">
              <span className="cp-btn-t">สมัครค่าย</span>
              <span className="cp-btn-p">{CAMP.price}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
            </a>
          </div>
        </div>
      </section>
      <section id="tgs" className="mp-sec" aria-labelledby="tgs-h">
        <h2 id="tgs-h" className="mp-h" aria-label={SECTIONS.tgs}>
          {/* the O of "Show" is the show's colourful d20 (owner, 28 พ.ย.) */}
          <span aria-hidden="true">Thailand Game Sh<D20 />w</span>
        </h2>
        {/* fact: gamescom asia x Thailand Game Show 2026 had 219,546 visitors (organisers' closing figures, 1 Nov 2026) */}
        <Guide at="tgs" label={SECTIONS.tgs} text={"งานเกมระดับนานาชาติ คนมากว่า 2\u00a0แสน\u2060คน เกมของน้องๆ เราก็ได้ไปโชว์!"} />
        <ClipStage works={GAME_SHOW} />
      </section>

      <section id="afo" className="mp-sec mp-small" aria-labelledby="afo-h">
        <h2 id="afo-h" className="mp-h mp-logo" aria-label={SECTIONS.afo}>
          {/* the event's own logo says what it is (a university-level event) without adding words (owner, 28 พ.ย.) */}
          <img src={img("k-afo-logo.webp")} alt="" />
        </h2>
        {/* fact (owner, 29 พ.ย.): national technology competition, run with IoTE KMITL, the IT faculty of KMITL and EDUverse */}
        <Guide at="afo" label={SECTIONS.afo} text="รายการแข่งเทคโนโลยีระดับประเทศ จัดร่วมกับคณะ IoTE และคณะ IT สจล. และ EDUverse" />
        <BookShelf works={ALL_FOR_ONE} />
      </section>

    </div>
  );
}

/** The Thailand Game Show mark that stands in for the O of "Show": a d20 in the show's colours, white seams. */
function D20() {
  const P = { A: "50,3", B: "91,27", C: "91,73", D: "50,97", E: "9,73", F: "9,27", G: "27,41", H: "73,41", I: "50,81" } as const;
  const faces: [string, string][] = [
    ["A F G", "#cfe03a"], ["A G H", "#e3e64c"], ["A B H", "#86812f"], ["B C H", "#8e1b1f"], ["F E G", "#8fd6f1"],
    ["G H I", "#f4e61d"], ["H C I", "#e4188d"], ["G E I", "#2aa7e0"], ["E D I", "#3c63d6"], ["C D I", "#8d3fb0"],
  ];
  return (
    <svg className="mp-d20" viewBox="0 0 100 100">
      <g transform="rotate(-9 50 50)">
        {faces.map(([f, c]) => <polygon key={f} points={f.split(" ").map((k) => P[k as keyof typeof P]).join(" ")} fill={c} />)}
      </g>
    </svg>
  );
}
