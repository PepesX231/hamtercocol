"use client";

import { useEffect, useRef, useState } from "react";
import { ALL_FOR_ONE, GAME_SHOW, MAP_APP, SECTIONS } from "@/lib/map";

// The 3D map (น้องไอดิน's app) in an iframe, and the messages between it and the page (see src/embed.ts in the map repo):
// - tells the map when it is off screen, so it stops animating (the main cause of lag while scrolling the page);
// - tells it which works the page shows in Thailand Game Show / All for One, so a student card can link down here;
// - when a card asks ("hh-goto"), scrolls to that section and shows that work (ClipStage listens for "hh-show").
const sections: Record<string, { label: string; target: string }> = {};
for (const w of GAME_SHOW) if (w.mapProject) sections[w.mapProject] = { label: SECTIONS.tgs, target: "tgs" };
for (const w of ALL_FOR_ONE) if (w.mapProject) sections[w.mapProject] = { label: SECTIONS.afo, target: "afo" };

/** photo: the home of 2026 draws the works as photo pins itself (home26/HeroStage.tsx), so the 3D number pins are off. */
export function MapFrame({ photo }: { photo?: boolean } = {}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(!photo); // HeroStage has to be there before the map starts
  useEffect(() => setReady(true), []);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const send = (msg: object) => el.contentWindow?.postMessage(msg, location.origin);
    let visible = true;
    const here = () => Object.fromEntries(Object.entries(sections).filter(([, s]) => document.getElementById(s.target)));
    // a map told that it is off screen skips its fall. On the trial home it loads early and waits (home26/MapStage.tsx), so it is not told before it has fallen
    const shown = () => visible || (!!photo && el.contentDocument?.querySelector<HTMLElement>(".map-canvas")?.dataset.landing !== "settled");
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting && (!photo || e.intersectionRatio > .24); send({ type: "hh-visible", visible: shown() }); }, { threshold: photo ? [0, .25] : .02 });
    io.observe(el);
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== location.origin || event.source !== el.contentWindow) return;
      const data = event.data as { type?: string; target?: string; project?: string };
      if (data?.type === "hh-sheet") {
        // phones: while a kid's sheet is open the map fills the whole screen (owner, 30 พ.ย.)
        const open = !!(data as { open?: boolean }).open;
        el.closest(".mp-map")?.toggleAttribute("data-sheet", open);
        document.documentElement.classList.toggle("hh-sheet-open", open && window.matchMedia("(max-width: 900px)").matches);
      }
      if (data?.type === "hh-busy") el.closest(".mp-map")?.toggleAttribute("data-busy", !!(data as { busy?: boolean }).busy);
      if (data?.type === "hh-map-ready") { send({ type: "hh-sections", sections: here() }); send({ type: "hh-visible", visible: shown() }); }
      if (data?.type === "hh-goto" && data.target) {
        el.closest(".mp-map")?.removeAttribute("data-sheet");
        document.documentElement.classList.remove("hh-sheet-open");
        document.getElementById(data.target)?.scrollIntoView({ behavior: "smooth", block: "start" });
        window.dispatchEvent(new CustomEvent("hh-show", { detail: { project: data.project } }));
      }
    };
    window.addEventListener("message", onMessage);
    const onLoad = () => send({ type: "hh-sections", sections: here() });
    el.addEventListener("load", onLoad);
    return () => { io.disconnect(); window.removeEventListener("message", onMessage); el.removeEventListener("load", onLoad); };
  }, [photo]);

  return <iframe ref={frame} src={ready ? (photo ? `${MAP_APP}&photo` : MAP_APP) : undefined} aria-label="แผนที่ผลงานน้อง Hamster Hub ทั่วประเทศ" loading="eager" allow="autoplay; fullscreen" />;
}
