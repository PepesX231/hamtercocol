import { img } from "@/lib/site";
import { KICKOFF } from "@/lib/map";

/*
 * AI Kickoff banner (owner 13 ธ.ค.: AI KICKSTARTER 3 ended; the new activity is AI Kickoff, hamsterhub.co/kickoff).
 * Owner: "เอาตามนี้เลย" = the team's own winter banner, rebuilt as a live page section: the scene (img/ko-scene.webp, the
 * team's art with its baked text painted out) runs the full width, the copy, facts and buttons are real text on top of it.
 * The old AI KICKSTARTER 3 banner stays in components/map/KickBanner.tsx.
 */
export function KickoffBanner() {
  const facts: [string, string][] = [
    ["วันที่", KICKOFF.date],
    ["เวลา", KICKOFF.time],
    ["สถานที่", KICKOFF.where],
    ["ค่าเข้าร่วม", KICKOFF.price + "!"],
  ];
  return (
    <div className="ko">
      <img className="ko-bg" src={img("ko-scene.webp")} alt="" width={3200} height={1600} loading="lazy" />
      <div className="ko-copy">
        <p className="ko-pill"><i aria-hidden="true">✦</i>{KICKOFF.gift}<i aria-hidden="true">✦</i></p>
        <h2 id="join-h" className="ko-h">
          <img className="ko-logo" src={img("ko-logo.webp")} alt={KICKOFF.name} width={1300} height={369} />
          <span className="ko-hook">ใช้ AI เป็นใน <b>2 ชั่วโมง</b></span>
        </h2>
        <div className="ko-card">
          <img className="ko-holly" src={img("ko-holly.webp")} alt="" width={225} height={212} />
          <dl className="ko-facts">
            {facts.map(([k, v], i) => (
              <div key={k} data-free={i === 3 || undefined}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="ko-cta">
          <a className="ko-btn" href={KICKOFF.page} target="_blank" rel="noopener">
            <span>สมัครเข้าร่วมฟรี</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
          </a>
          <a className="ko-more" href={KICKOFF.page} target="_blank" rel="noopener">ดูรายละเอียดกิจกรรม</a>
        </div>
      </div>
    </div>
  );
}
