"use client";
import { useRef, useState } from "react";
import { img } from "@/lib/site";

// How it feels to learn here: real photos stuck on the page with tape, each with a scribble. One of them is a clip: น้องไอดิน's own words.
const NOTES: [string, string, string, string][] = [
  ["photo-class", "ล้อมวงฟังพี่", "มีพี่คอยสอน", "น้องๆ นั่งล้อมวงฟังพี่ในห้องกิจกรรม"],
  ["win-booth", "เอาเกมไปให้คนลอง", "งานที่ทำ มีคนมาเล่นจริง", "น้องๆ เปิดบูทให้คนลองเล่นเกม RE//SLASH ที่ทำเอง"],
  ["", "“ผมเคยเป็นตัวถ่วงมาก่อน”", "กดฟังน้องไอดินเล่า", ""],
  ["photo-desk", "มุงกันทั้งแก๊ง", "ติดตรงไหน ช่วยกันดู", "น้องๆ มุงดูหน้าจอแล้วหัวเราะ"],
  ["photo-camp", "แก๊งหน้ากากถุงขนม", "เรียนด้วย เล่นด้วย", "น้องๆ ใส่หน้ากากที่ทำจากถุงขนม"],
  ["h26-ggj2", "แข่งทำเกม เสบียงพร้อม", "Global Game Jam 2026", "น้องๆ นั่งทำเกมในงาน Global Game Jam 2026"],
  ["photo-group", "ถ่ายรวมสักรูป", "มาคนเดียว ก็มีเพื่อน", "น้องๆ ถ่ายรูปรวมกันบนเวที"],
];
export function Scrap() {
  const v = useRef<HTMLVideoElement>(null), [on, setOn] = useState(false);
  return (
    <div className="h26-scrap">
      {NOTES.map(([pic, t, d, alt]) => (
        <figure key={t}>
          {pic ? <img src={img(`${pic}.webp`)} alt={alt} loading="lazy" /> : (
            <div className="h26-vid">
              <video ref={v} src={img("story-nsc.mp4")} poster={img("h26-idin.webp")} preload="none" playsInline controls={on} aria-label="คลิปน้องไอดินเล่าว่า ผมเคยเป็นตัวถ่วงมาก่อน" onEnded={() => { setOn(false); v.current?.load(); }} />
              {!on && <button type="button" aria-label="ฟังน้องไอดินเล่า" onClick={() => { setOn(true); v.current?.play().catch(() => {}); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg></button>}
            </div>
          )}
          <figcaption><strong>{t}</strong><span>{d}</span></figcaption>
        </figure>
      ))}
      {/* pencil scribbles in the gaps */}
      <svg className="h26-dood" viewBox="0 0 90 80" aria-hidden="true"><path d="M44 6L54 32L82 32L60 48L68 74L44 58L20 74L28 48L6 32L34 32Z" /></svg>
      <svg className="h26-dood" viewBox="0 0 120 80" aria-hidden="true"><path d="M8 14C50 4 92 22 100 62M78 50L101 66L112 40" /></svg>
      <svg className="h26-dood" viewBox="0 0 150 40" aria-hidden="true"><path d="M6 24C16 4 26 4 34 22S54 38 62 20S82 4 90 22S110 36 118 18S136 8 144 20" /></svg>
    </div>
  );
}
