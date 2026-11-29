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
}

const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export function useSections() { return useSyncExternalStore(subscribe, () => sections, () => sections); }
export function gotoSection(target: string, project: string) {
  window.parent.postMessage({ type: "hh-goto", target, project }, window.location.origin);
}
