"use client";
import { useEffect } from "react";

// The trial pages' menu words (พี่ไอดิน, 23 ธ.ค.): short English ones. The shared header comes from LegacyRuntime a moment after the page
// opens, so its words are changed here, on these pages only. LINE leaves the bar ; it stays in the footer and the closing.
const WORDS: [string, string][] = [[".nv-a .roll > span:first-child, .drawer a:nth-child(1)", "Activity"], [".nv-w span, .drawer a:nth-child(2)", "Award"], [".nv-b span, .drawer a:nth-child(3)", "About"]];
export function Menu() {
  useEffect(() => {
    const t = setInterval(() => {
      const nav = document.querySelector("body > header.nav");
      if (!nav) return;
      clearInterval(t);
      nav.querySelector(".lbtn")?.remove();
      WORDS.forEach(([q, w]) => nav.querySelectorAll(q).forEach((e) => { e.textContent = w; }));
    }, 60);
    return () => clearInterval(t);
  }, []);
  return null;
}
