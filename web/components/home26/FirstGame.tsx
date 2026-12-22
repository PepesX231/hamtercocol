"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { START } from "@/lib/pathway";
import { img } from "@/lib/site";

/*
 * A tiny game the visitor makes and plays on the page: pick a hamster, put coins and boxes in the level, play it, fix it.
 * It shows how kids learn here (make, try, break, fix, share) instead of describing it.
 * Slots are real buttons over the canvas, so it works with a keyboard; Space, a click or a tap jumps.
 */
const HAMS = [["n-walker.webp", "แฮมเป้"], ["n-up.webp", "แฮมเทา"], ["n-win.webp", "แฮมแชมป์"]] as const;
type Thing = "" | "coin" | "box";
type Phase = "pick" | "build" | "play" | "fail" | "win";
const H = 400, GROUND = 326, BOX = 46, HW = 40, HH = 74, SPEED = 215, G = 1900, JUMP = 740;

export function FirstGame() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [wide, setWide] = useState(true);
  const [phase, setPhase] = useState<Phase>("pick");
  const [who, setWho] = useState(0);
  const [things, setThings] = useState<Thing[]>(Array(6).fill(""));
  const [got, setGot] = useState(0);
  const sprites = useRef<HTMLImageElement[]>([]);
  const jump = useRef<() => void>(() => {});
  const failX = useRef(0);
  const takenRef = useRef(new Set<number>()); // coins picked in the last run, still gone on the end screen
  const W = wide ? 960 : 520, n = wide ? 6 : 3;
  const slotX = useCallback((i: number) => 190 + ((W - 330) * i) / (n - 1), [W, n]);
  const used = things.slice(0, n), placed = used.filter(Boolean).length;

  useEffect(() => {
    const m = window.matchMedia("(min-width: 700px)");
    const f = () => { setWide(m.matches); setPhase((p) => (p === "pick" ? p : "build")); };
    f(); m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);

  // drawing and, while playing, the game itself
  useEffect(() => {
    const c = canvas.current, ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let x = 40, y = GROUND, vy = 0, ground = true, t = 0, done = false;
    if (phase === "play" || phase === "build") takenRef.current = new Set();
    const taken = takenRef.current;
    const bare = phase === "pick";
    const draw = () => {
      ctx.fillStyle = bare ? "#fff" : "#bfe3ee"; ctx.fillRect(0, 0, W, H);
      if (bare) {
        ctx.strokeStyle = "#1d1712"; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.moveTo(0, GROUND); ctx.lineTo(W, GROUND); ctx.stroke(); ctx.setLineDash([]);
      } else {
        ctx.fillStyle = "#fff"; for (const [a, b, r] of [[W * 0.2, 80, 24], [W * 0.62, 56, 20]]) { ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.arc(a + r, b + 6, r * 0.8, 0, 7); ctx.arc(a - r, b + 6, r * 0.7, 0, 7); ctx.fill(); }
        ctx.fillStyle = "#7db46c"; ctx.fillRect(0, GROUND, W, H - GROUND); ctx.fillStyle = "#5c9150"; ctx.fillRect(0, GROUND, W, 12);
      }
      // flag
      ctx.fillStyle = "#1d1712"; ctx.fillRect(W - 62, GROUND - 120, 6, 120);
      ctx.fillStyle = bare ? "#fff" : "#ff7a1a"; ctx.beginPath(); ctx.moveTo(W - 56, GROUND - 120); ctx.lineTo(W - 12, GROUND - 100); ctx.lineTo(W - 56, GROUND - 80); ctx.fill();
      if (bare) { ctx.lineWidth = 3; ctx.stroke(); }
      if (!bare) used.forEach((s, i) => {
        const sx = slotX(i);
        if (s === "box") { ctx.fillStyle = "#c98b4e"; ctx.fillRect(sx - BOX / 2, GROUND - BOX, BOX, BOX); ctx.strokeStyle = "#7a3b1d"; ctx.lineWidth = 4; ctx.strokeRect(sx - BOX / 2 + 2, GROUND - BOX + 2, BOX - 4, BOX - 4); ctx.beginPath(); ctx.moveTo(sx - BOX / 2 + 4, GROUND - BOX + 4); ctx.lineTo(sx + BOX / 2 - 4, GROUND - 4); ctx.stroke(); }
        if (s === "coin" && !taken.has(i)) { ctx.fillStyle = "#ffc93c"; ctx.beginPath(); ctx.arc(sx, GROUND - 128 + Math.sin(t * 4 + i) * 4, 17, 0, 7); ctx.fill(); ctx.fillStyle = "#b87d00"; ctx.fillRect(sx - 3, GROUND - 137 + Math.sin(t * 4 + i) * 4, 6, 18); }
      });
      const s = sprites.current[who];
      if (s?.complete && s.naturalWidth) {
        const w = (HH * s.naturalWidth) / s.naturalHeight;
        ctx.save(); ctx.translate(x, y); if (phase === "play" && ground) ctx.rotate(Math.sin(t * 18) * 0.07); if (phase === "fail") ctx.rotate(-1.2);
        ctx.drawImage(s, -w / 2, -HH, w, HH); ctx.restore();
      }
    };
    if (phase === "win") x = W - 100;
    if (phase === "fail") x = failX.current;
    if (!sprites.current.length) sprites.current = HAMS.map(([f]) => { const im = new Image(); im.onload = () => redraw.current(); im.src = img(f); return im; });
    redraw.current = draw;
    draw();
    if (phase !== "play") return;

    jump.current = () => { if (ground) { vy = -JUMP; ground = false; } };
    let last = performance.now(), raf = 0;
    const tick = (now: number) => {
      let left = Math.min(0.05, (now - last) / 1000); last = now;
      while (left > 0 && !done) {
        const d = Math.min(left, 1 / 120); left -= d; t += d;
        x += SPEED * d; vy += G * d; const before = y; y += vy * d;
        let floor = GROUND;
        used.forEach((s, i) => {
          const sx = slotX(i);
          if (s === "box" && Math.abs(x - sx) < (BOX + HW) / 2) {
            if (before <= GROUND - BOX + 6) floor = GROUND - BOX;
            else if (y > GROUND - BOX + 6) { done = true; failX.current = x - 14; }
          }
          if (s === "coin" && !taken.has(i) && Math.abs(x - sx) < 36 && y - HH < GROUND - 108 && y > GROUND - 160) { taken.add(i); setGot(taken.size); }
        });
        if (y >= floor) { y = floor; vy = 0; ground = true; } else if (y < floor - 1) ground = false;
        if (done) { setPhase("fail"); return; }
        if (x > W - 80) { done = true; setPhase("win"); return; }
      }
      draw(); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const key = (e: KeyboardEvent) => { if (e.code === "Space" || e.code === "ArrowUp") { e.preventDefault(); jump.current(); } };
    window.addEventListener("keydown", key);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", key); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, who, things, W]);
  const redraw = useRef<() => void>(() => {});

  const play = () => { setGot(0); setPhase("play"); (document.activeElement as HTMLElement | null)?.blur(); };
  const cycle = (i: number) => setThings((a) => a.map((v, k) => (k === i ? (v === "" ? "coin" : v === "coin" ? "box" : "") : v)));
  const coins = used.filter((v) => v === "coin").length;

  return (
    <div className="h26-game">
      <div className="h26-game-top" aria-live="polite">
        {phase === "pick" && <><strong>เลือกตัวละครก่อน</strong><span className="h26-hams">{HAMS.map(([f, name], i) => (
          <button key={f} type="button" aria-label={`เลือก${name}`} onClick={() => { setWho(i); setPhase("build"); }}><img src={img(f)} alt="" /></button>))}</span></>}
        {phase === "build" && <><strong>{placed < 2 ? "แตะเครื่องหมาย + เพื่อวางของในด่าน" : "แตะซ้ำเพื่อเปลี่ยนเป็นกล่อง หรือเอาออก"}</strong>
          <button className="h26-btn" type="button" disabled={placed < 2} onClick={play}>{placed < 2 ? `วางอีก ${2 - placed} ชิ้น` : "เล่นเกมของฉัน"}</button></>}
        {phase === "play" && <strong>แตะที่เกมเพื่อกระโดด</strong>}
        {phase === "fail" && <><strong>ชนกล่อง ไม่เป็นไร แก้แล้วลองใหม่</strong><span className="h26-acts"><button className="h26-btn" type="button" onClick={play}>ลองอีกที</button><button className="h26-btn h26-ghost" type="button" onClick={() => setPhase("build")}>แก้ด่าน</button></span></>}
        {phase === "win" && <><strong>น้องทำเกมแรกเสร็จแล้ว!{coins > 0 && ` เก็บได้ ${got} จาก ${coins} เหรียญ`}</strong><span className="h26-acts"><a className="h26-btn" href={START("free")}>ทำเกมจริงต่อ ฟรี</a><button className="h26-btn h26-ghost" type="button" onClick={() => setPhase("build")}>แก้ด่าน</button></span></>}
      </div>
      <div className="h26-game-s" style={{ aspectRatio: `${W} / ${H}` }} onPointerDown={(e) => { if (phase === "play") { e.preventDefault(); jump.current(); } }} data-play={phase === "play" || undefined}>
        <canvas ref={canvas} role="img" aria-label="เกมที่น้องกำลังทำ" />
        {phase === "build" && used.map((v, i) => (
          <button key={i} type="button" className="h26-slot" data-has={v || undefined} style={{ left: `${(slotX(i) / W) * 100}%` }} onClick={() => cycle(i)}
            aria-label={`ช่องที่ ${i + 1} ${v === "coin" ? "เหรียญ" : v === "box" ? "กล่อง" : "ว่าง"}`}>{v ? "" : "+"}</button>
        ))}
      </div>
    </div>
  );
}
