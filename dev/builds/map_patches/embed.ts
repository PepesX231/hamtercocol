// hamtercocol: the map inside the site's home page (iframe with ?embed). Recovered from the 28 พ.ย. build.
// - The page tells the map when it is on screen ("hh-visible"); off screen, document.hidden reads true so the map stops animating.
// - The page sends which projects have a clip further down ("hh-sections"); a student card then shows "ดูใน <section> ↓".
// - "hh-goto" asks the page to scroll to that section and show that project's clip.
import { useSyncExternalStore } from "react";

export const embedded = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("embed");
export type Section = { target: string; label: string };
let sections: Record<string, Section> = {};
const listeners = new Set<() => void>();

if (embedded) {
  let visible = true;
  const hidden = Object.getOwnPropertyDescriptor(Document.prototype, "hidden");
  const state = Object.getOwnPropertyDescriptor(Document.prototype, "visibilityState");
  if (hidden?.get && state?.get) {
    const getHidden = hidden.get, getState = state.get;
    Object.defineProperty(document, "hidden", { configurable: true, get() { return getHidden.call(document) || !visible; } });
    Object.defineProperty(document, "visibilityState", { configurable: true, get() { return visible ? getState.call(document) : "hidden"; } });
  }
  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin || typeof event.data !== "object" || !event.data) return;
    const data = event.data as { type?: string; visible?: unknown; sections?: Record<string, Section> };
    if (data.type === "hh-visible" && typeof data.visible === "boolean" && data.visible !== visible) {
      visible = data.visible;
      document.dispatchEvent(new Event("visibilitychange"));
    } else if (data.type === "hh-sections" && data.sections) {
      sections = data.sections;
      listeners.forEach((listener) => listener());
    }
  });
  window.parent.postMessage({ type: "hh-map-ready" }, window.location.origin);

  // owner 30 พ.ย.: (1) tell the page when the map is zoomed in or a card is open, so it hides its "scroll down" arrow;
  // (2) project clips play like the site's other clips: no browser controls, muted loop, tap for sound.
  let busy = false;
  let sheet = false;
  const SND_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>';
  const SND_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  const tune = (v: HTMLVideoElement) => {
    if (v.dataset.hh) return;
    v.dataset.hh = "1";
    v.controls = false; v.removeAttribute("controls");
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.preload = "auto";
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "hh-snd"; btn.setAttribute("aria-label", "เปิดเสียง"); btn.innerHTML = SND_OFF;
    const flip = () => {
      v.muted = !v.muted; btn.innerHTML = v.muted ? SND_OFF : SND_ON; btn.dataset.on = v.muted ? "" : "1";
      btn.setAttribute("aria-label", v.muted ? "เปิดเสียง" : "ปิดเสียง"); void v.play().catch(() => {});
    };
    btn.addEventListener("click", (e) => { e.stopPropagation(); flip(); });
    v.addEventListener("click", flip);
    v.parentElement?.appendChild(btn);
    void v.play().catch(() => {});
  };
  // owner 30 พ.ย.: tell people when a sheet has more below; nothing shows when it all fits
  const more = () => {
    const sheet = document.querySelector<HTMLElement>(".student-preview");
    const box = sheet?.querySelector<HTMLElement>(".student-preview__content");
    if (!sheet || !box) return;
    sheet.toggleAttribute("data-more", box.scrollHeight - box.clientHeight - box.scrollTop > 24);
  };
  document.addEventListener("scroll", more, true);
  document.addEventListener("load", more, true);
  document.addEventListener("loadedmetadata", more, true);
  window.addEventListener("resize", more);
  // owner 1 ธ.ค.: no "A · B" dots; the part after the dot becomes a small line of its own
  const undot = () => {
    document.querySelectorAll<HTMLElement>(".student-competition strong, .student-preview h3").forEach((el) => {
      const node = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent?.includes(" · "));
      if (!node) return;
      const [a, ...b] = node.textContent!.split(" · ");
      const sub = document.createElement("small");
      sub.className = "hh-sub"; sub.textContent = b.join(" ");
      node.textContent = a;
      node.parentNode!.insertBefore(sub, node.nextSibling);
    });
  };
  const backBtn = () => {
    const sheet = document.querySelector<HTMLElement>(".student-preview");
    const real = sheet?.querySelector<HTMLButtonElement>(".discovery-back");
    if (!sheet || !real) return;
    let b = sheet.querySelector<HTMLButtonElement>(":scope > .hh-back");
    if (!b) {
      b = document.createElement("button");
      b.type = "button"; b.className = "hh-back";
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
      b.addEventListener("click", () => sheet.querySelector<HTMLButtonElement>(".discovery-back")?.click());
      sheet.appendChild(b);
    }
    b.setAttribute("aria-label", real.getAttribute("aria-label") || "กลับ");
  };
  const scan = () => {
    backBtn();
    undot();
    more();
    document.querySelectorAll<HTMLVideoElement>("video.presentation-video").forEach(tune);
    const now = document.documentElement.hasAttribute("data-edge") || !!document.querySelector(".map-home, .student-preview, .province-recipients, .guide-panel, .pin-card");
    const open = !!document.querySelector(".student-preview, .province-recipients:not([hidden])");
    if (open !== sheet) { sheet = open; window.parent.postMessage({ type: "hh-sheet", open }, window.location.origin); }
    if (now !== busy) { busy = now; document.documentElement.toggleAttribute("data-busy", busy); window.parent.postMessage({ type: "hh-busy", busy }, window.location.origin); }
  };
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-edge"] });
}

const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export function useSections() { return useSyncExternalStore(subscribe, () => sections, () => sections); }
export function gotoSection(target: string, project: string) {
  window.parent.postMessage({ type: "hh-goto", target, project }, window.location.origin);
}
