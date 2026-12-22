"use client";
import { useEffect } from "react";
import { img } from "@/lib/site";

// The shortcut row. In-page ones scroll by themselves instead of using a #hash: the original page's router (LegacyRuntime)
// treats hashes such as #courses as its own pages. ?to=<section> opens the page at a section (the course template's back link).
export const goTo = (id: string, smooth = true) => document.getElementById(id)?.scrollIntoView({ behavior: smooth ? "smooth" : "instant", block: "start" });
export type Cut = { pic: string; label: string; href?: string; to?: string };
export function Cuts({ items }: { items: Cut[] }) {
  useEffect(() => {
    const to = new URLSearchParams(location.search).get("to");
    if (!to) return;
    const t = [300, 1500].map((ms) => setTimeout(() => goTo(to, false), ms)); // again once the shared header is in
    return () => t.forEach(clearTimeout);
  }, []);
  return (
    <nav className="h26-cuts" aria-label="ทางลัด">
      {items.map((c) => {
        const body = <><img src={img(`${c.pic}.webp`)} alt="" /><b>{c.label}</b></>;
        return c.href ? <a key={c.label} href={c.href}>{body}</a> : <button key={c.label} type="button" onClick={() => goTo(c.to!)}>{body}</button>;
      })}
    </nav>
  );
}
