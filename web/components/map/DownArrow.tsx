"use client";

// The map's "scroll down" arrow. A plain href="#join" changed the URL hash, which the old site router read as a page change
// and played its brand intro (owner, 30 พ.ย.). This scrolls to the camp instead and leaves the URL alone.
export function DownArrow() {
  return (
    <a
      className="mp-down"
      href="#join"
      aria-label="เลื่อนลงไปดูต่อ"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const t = document.getElementById("join");
        if (!t) return;
        const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: r ? "auto" : "smooth" });
      }}
    >
      <i />
    </a>
  );
}
