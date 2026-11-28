import { AutoVideo } from "@/components/AutoVideo";
import { MapFrame } from "@/components/MapFrame";
import { BookShelf } from "@/components/map/BookShelf";
import { img } from "@/lib/site";
import { ClipStage } from "@/components/map/ClipStage";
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
          <h1>2026 every<i>Ham<span>&apos;s</span></i>Projects</h1>
        </div>
      </section>

      <section id="join" className="mp-sec" aria-labelledby="join-h">
        <h2 id="join-h" className="mp-h">กิจกรรม</h2>
        <div className="camp">
          <div className="camp-l">
            <p className="camp-k">เปิดรับสมัคร</p>
            <h3 className="camp-name">{CAMP.name}<br />for {CAMP.for}</h3>
            <p className="camp-meta">{CAMP.when} · {CAMP.where}</p>
            <div className="camp-buy">
              <a className="camp-btn" href={CAMP.apply} target="_blank" rel="noopener">สมัครค่าย</a>
              <p className="camp-price">{CAMP.price}</p>
            </div>
          </div>
          <div className="camp-art">
            {CAMP.tracks.map((t, k) => (
              <div key={t.name} className={`camp-media m${k}`}>
                {"clip" in t.media
                  ? <AutoVideo src={t.media.clip} poster={t.media.img} aria-label={`คลิปเกม ${t.name}`} />
                  : <img src={t.media.img} alt={`ตัวอย่างพอร์ต ${t.name}`} />}
                <p className="camp-tag"><b>{t.name}</b> {t.have} <span aria-hidden="true">→</span><span className="sr-only">ได้</span> {t.get}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="tgs" className="mp-sec" aria-labelledby="tgs-h">
        <h2 id="tgs-h" className="mp-h" aria-label={SECTIONS.tgs}>
          {/* the O of "Show" is the show's colourful d20 (owner, 28 พ.ย.) */}
          <span aria-hidden="true">Thailand Game Sh<D20 />w</span>
        </h2>
        <ClipStage works={GAME_SHOW} />
      </section>

      <section id="afo" className="mp-sec mp-small" aria-labelledby="afo-h">
        <h2 id="afo-h" className="mp-h mp-logo" aria-label={SECTIONS.afo}>
          {/* the event's own logo says what it is (a university-level event) without adding words (owner, 28 พ.ย.) */}
          <img src={img("k-afo-logo.webp")} alt="" />
        </h2>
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
