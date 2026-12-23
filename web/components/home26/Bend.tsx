"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Arrow } from "./Arrow";

// Pictures on a bent wall (owner's refs, 23 ธ.ค.): the one in the middle stands flat and large, the ones beside it bend round the visitor and grow towards
// the edges of the screen. "lens" = the Paths (separate cards, the bend starts right at the middle card), "wall" = the results (one long wall of photos).
// It never ends: the row goes round. Drag it, press a side picture, use the arrows, or press a small picture. Everything is one webgl canvas; the middle
// picture is also a real link lying over it, and the same list stands in the page for screen readers and for machines without webgl.
export type Card = { kind: string; price: string; tint: string; floor: string; put: [number, number | null, number] }; // put: height %, left % (null = middle), bottom %
export type Tile = { id: string; label: string; src: string; clip?: string; ratio: number; at?: [number, number]; ground?: string; card?: Card; href?: string; out?: boolean };
const N = 28; // strips per picture
const VERT = "attribute vec3 p;attribute vec2 u;varying vec2 v;uniform vec2 R;void main(){v=u;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.)*p.z;}";
const FRAG = "precision mediump float;varying vec2 v;uniform sampler2D T;uniform float s;void main(){float k=s*(.4+abs(v.x-.5));gl_FragColor=vec4(texture2D(T,v+vec2(k,0.)).r,texture2D(T,v).g,texture2D(T,v-vec2(k,0.)).b,1.);}";
const wrap = (x: number, t: number) => x - t * Math.round(x / t), soft = (a: number, b: number, x: number) => { const v = Math.min(1, Math.max(0, (x - a) / (b - a))); return v * v * (3 - 2 * v); };

export function Bend({ tiles, kind, auto = 0, top, children }: { tiles: Tile[]; kind: "lens" | "wall"; auto?: number; top?: ReactNode; children?: (at: number) => ReactNode }) {
  const root = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), link = useRef<HTMLAnchorElement>(null);
  const [at, setAt] = useState(0), [flat, setFlat] = useState(false), api = useRef<{ go(n: number, near?: boolean): void }>({ go() {} });
  useEffect(() => {
    const el = stage.current!, hit = el.querySelector<HTMLElement>(".h26-hit")!, show2d = cv.current!, c = document.createElement("canvas"), paper = show2d.getContext("2d")!, gl = c.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) { setFlat(true); return; }
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, n = tiles.length;
    const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = new Float32Array((N + 1) * 10), uR = gl.getUniformLocation(pr, "R"), uS = gl.getUniformLocation(pr, "s"); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
    ["p", "u"].forEach((k, i) => { const a = gl.getAttribLocation(pr, k); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, i ? 2 : 3, gl.FLOAT, false, 20, i * 12); });
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const own = tiles.map((t) => {
      const tex = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([233, 223, 208, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      return { tex, im: null as HTMLImageElement | null, vid: null as HTMLVideoElement | null, x: 0, w: 0, pad: document.createElement("canvas") };
    });
    const drawn: [number, number, number][] = [];
    let W = 0, H = 0, th = 0, total = 1, dpr = 1, pos = 0, want = 0, idx = 0, raf = 0, seen = false, near = false, first = true, drag: null | { x: number; pos: number; moved: boolean; v: number; t: number; lx: number } = null, last = 0, held = false, timer = 0, dead = false;
    const gap = () => (kind === "lens" ? own[0].w * 0.09 : Math.max(6, W * 0.008));
    const centre = (k: number) => Math.floor(k / n) * total + own[((k % n) + n) % n].x;
    // how large the wall stands at a distance x from the middle, and where that point falls on the screen
    const SIZE = 480, map = new Float32Array(SIZE + 1); let reach = 1;
    const scale = (x: number) => {
      const a = Math.abs(x), half = W / 2;
      if (kind === "lens") { const w = own[0].w, u = Math.max(0, a - w * 0.6) / Math.max(w * 0.8, half - w * 0.6); return 1 - 0.2 * soft(w * 0.49, w * 0.6, a) + 0.5 * Math.min(4, u * u) + 0.22 * Math.min(4, u ** 6); }
      const u = Math.max(0, a - half * 0.4) / half; return 1 + 0.95 * Math.min(1.4, u * u);
    };
    const measure = () => { reach = W * 1.4; let s = 0; for (let i = 1; i <= SIZE; i++) { s += scale(((i - 0.5) / SIZE) * reach) * (reach / SIZE); map[i] = s; } };
    const place = (x: number) => { const v = Math.min(SIZE - 0.001, (Math.abs(x) / reach) * SIZE), i = Math.floor(v); return Math.sign(x) * (map[i] + (map[i + 1] - map[i]) * (v - i)); };

    const paint = (i: number) => {
      const t = tiles[i], o = own[i]; if (!o.im || !th) return;
      const w = Math.min(1600, Math.round(o.w * dpr)), h = Math.round((w * th) / o.w), g = o.pad.getContext("2d")!; o.pad.width = w; o.pad.height = h; g.imageSmoothingQuality = "high";
      const iw = o.im.naturalWidth, ih = o.im.naturalHeight;
      if (t.card) {
        const k = t.card, css = getComputedStyle(el), big = css.getPropertyValue("--font-kanit"), body = css.fontFamily; g.fillStyle = k.tint; g.fillRect(0, 0, w, h); g.fillStyle = k.floor; g.fillRect(0, h * 0.73, w, h * 0.27);
        const ph = h * k.put[0], pw = (ph * iw) / ih; g.drawImage(o.im, k.put[1] === null ? (w - pw) / 2 : w * k.put[1], h * (1 - k.put[2]) - ph, pw, ph);
        g.fillStyle = "#1d1712"; g.textAlign = "center"; g.font = `600 ${w * 0.052}px ${body}`; g.fillText(k.kind, w / 2, h * 0.085);
        let fs = w * 0.1; g.font = `900 ${fs}px ${big}`; const m = g.measureText(t.label).width; if (m > w * 0.88) { fs *= (w * 0.88) / m; g.font = `900 ${fs}px ${big}`; } g.fillText(t.label, w / 2, h * 0.17);
        g.font = `500 ${w * 0.058}px ${body}`; g.fillText(k.price, w / 2, h * 0.235);
        const b = w * 0.12, bx = w - b * 1.35, by = h - b * 1.35; g.fillStyle = "#fff"; g.fillRect(bx, by, b, b); g.strokeStyle = "#1d1712"; g.lineWidth = b * 0.07; g.beginPath(); g.moveTo(bx + b * 0.42, by + b * 0.3); g.lineTo(bx + b * 0.62, by + b * 0.5); g.lineTo(bx + b * 0.42, by + b * 0.7); g.stroke();
      } else if (t.ground) { g.fillStyle = t.ground; g.fillRect(0, 0, w, h); const s = Math.min((w * 0.86) / iw, (h * 0.86) / ih); g.drawImage(o.im, (w - iw * s) / 2, (h - ih * s) / 2, iw * s, ih * s); }
      else cover(g, o.im, iw, ih, w, h, t.at);
      send(o, true);
    };
    const cover = (g: CanvasRenderingContext2D, im: CanvasImageSource, iw: number, ih: number, w: number, h: number, [fx, fy]: [number, number] = [0.5, 0.5]) => { const s = Math.max(w / iw, h / ih); g.drawImage(im, (w - iw * s) * fx, (h - ih * s) * fy, iw * s, ih * s); };
    const send = (o: (typeof own)[0], fine: boolean) => { gl.bindTexture(gl.TEXTURE_2D, o.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.pad); if (fine) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fine ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); };

    const size = () => {
      const w = el.clientWidth, h = el.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; dpr = Math.min(2, devicePixelRatio || 1, 3000 / W); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); show2d.width = c.width; show2d.height = c.height; gl.viewport(0, 0, c.width, c.height);
      th = el.querySelector<HTMLElement>(".h26-th")!.offsetHeight; own.forEach((o, i) => { o.w = th * tiles[i].ratio; });
      let x = 0; const g = gap(); own.forEach((o, i) => { if (i) x += own[i - 1].w / 2 + g + o.w / 2; o.x = x; }); total = x + own[n - 1].w / 2 + g + own[0].w / 2; pos = want = centre(idx); measure(); own.forEach((_, i) => paint(i)); lay(); wake();
    };
    const lay = () => { const a = link.current; if (a) { const w = own[((idx % n) + n) % n].w; a.style.width = `${w}px`; } el.style.setProperty("--cw", `${own[((idx % n) + n) % n].w}px`); };
    const step = (now: number) => {
      raf = 0; if (!seen || !W) return; const was = pos, dt = Math.min(50, now - last || 16); last = now;
      if (!drag) { pos += (want - pos) * (calm ? 1 : 1 - Math.exp(-dt / 135)); if (Math.abs(want - pos) < 0.2) pos = want; }
      let live = false; const mid = ((idx % n) + n) % n, vid = own[mid].vid;
      own.forEach((o, i) => { if (o.vid && i !== mid && !o.vid.paused) o.vid.pause(); });
      if (vid && !calm) { live = true; if (vid.paused) vid.play().catch(() => {}); if (vid.readyState > 1 && own[mid].im) { const o = own[mid]; cover(o.pad.getContext("2d")!, vid, vid.videoWidth, vid.videoHeight, o.pad.width, o.pad.height, tiles[mid].at); send(o, false); } }
      gl.uniform2f(uR, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const fast = Math.min(0.02, (Math.abs(pos - was) / W) * 0.35);
      drawn.length = 0;
      own.forEach((o, m) => { gl.bindTexture(gl.TEXTURE_2D, o.tex); for (const turn of [-total, 0, total]) { // the row goes round, so on a wide screen the same picture may stand at both ends
        const l = wrap(o.x - pos, total) + turn - o.w / 2, a = W / 2 + place(l), b = W / 2 + place(l + o.w); if (b < 0 || a > W) continue; drawn.push([a, b, m]); const off = Math.abs((a + b) / W - 1); gl.uniform1f(uS, fast + (kind === "lens" ? 0.006 * soft(0.55, 1.1, off) : 0)); // colours part a little at the edge of the lens
        for (let i = 0; i <= N; i++) { const x = l + (o.w * i) / N, X = W / 2 + place(x), z = scale(x), y = (th * z) / 2; buf.set([X, H / 2 - y, 1 / z, i / N, 0, X, H / 2 + y, 1 / z, i / N, 1], i * 10); } // 1 / z = real depth, so straight lines stay straight
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2);
      } });
      paper.clearRect(0, 0, c.width, c.height); paper.drawImage(c, 0, 0); // drawn off screen and copied: Chrome cuts a webgl canvas that is partly off the screen (see beam.ts)
      if (drag || pos !== want || live || fast > 0) raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const show = (k: number) => { idx = k; want = centre(k); lay(); setAt(((k % n) + n) % n); wake(); };
    const plan = () => { clearTimeout(timer); if (auto && !calm && !held && seen) timer = window.setTimeout(() => { if (!document.hidden) show(idx + 1); plan(); }, auto); };
    api.current = { go: (k, close) => { held = true; clearTimeout(timer); show(close ? idx + wrap(k - (((idx % n) + n) % n), n) : idx + k); } };
    const load = () => { if (near) return; near = true; document.fonts.load(`900 40px ${getComputedStyle(el).getPropertyValue("--font-kanit").split(",")[0]}`, "กข").catch(() => {}).then(() => tiles.forEach((t, i) => {
      const im = new Image(); im.onload = () => { if (dead) return; own[i].im = im; paint(i); wake(); }; im.src = t.src;
      if (t.clip && !calm) { const v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.preload = "metadata"; v.src = t.clip; own[i].vid = v; }
    })); };
    const down = (e: PointerEvent) => { if (e.button) return; drag = { x: e.clientX, pos, moved: false, v: 0, t: e.timeStamp, lx: e.clientX }; clearTimeout(timer); };
    const move = (e: PointerEvent) => { if (!drag) { if (e.pointerType === "mouse") hit.style.cursor = "pointer"; return; } const d = e.clientX - drag.x; if (Math.abs(d) > 6) { drag.moved = true; held = true; el.setAttribute("data-drag", ""); } if (drag.moved) { drag.v = drag.v * 0.6 + ((e.clientX - drag.lx) / Math.max(1, e.timeStamp - drag.t)) * 0.4; drag.lx = e.clientX; drag.t = e.timeStamp; pos = drag.pos - d; wake(); } };
    let moved = false;
    const up = () => { if (!drag) return; moved = drag.moved; const v = drag.v; drag = null; el.removeAttribute("data-drag"); if (moved) { const goal = pos - v * 220; let best = idx, far = 1e9; for (let k = idx - n; k <= idx + n; k++) { const d = Math.abs(centre(k) - goal); if (d < far) { far = d; best = k; } } show(best); } plan(); };
    const click = (e: MouseEvent) => {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; } if (link.current?.contains(e.target as Node)) return;
      const x = e.clientX - el.getBoundingClientRect().left, on = drawn.find(([a, b]) => x >= a && x <= b); if (on) api.current.go(on[2], true);
    };
    const ro = new ResizeObserver(size); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { if (first && !calm) { first = false; pos = want - own[0].w * 2.4; } wake(); plan(); } else { clearTimeout(timer); own.forEach((o) => o.vid?.pause()); } }, { threshold: 0.15 }); io.observe(el);
    const io2 = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); io2.disconnect(); } }, { rootMargin: "120% 0px" }); io2.observe(el);
    size(); hit.addEventListener("pointerdown", down); addEventListener("pointermove", move, { passive: true }); addEventListener("pointerup", up); addEventListener("pointercancel", up); hit.addEventListener("click", click, true);
    return () => { dead = true; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); io2.disconnect(); own.forEach((o) => { o.vid?.pause(); gl.deleteTexture(o.tex); }); hit.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); hit.removeEventListener("click", click, true); };
  }, [tiles, kind, auto]);
  const t = tiles[at], to = (x: Tile) => (x.out ? { href: x.href, target: "_blank", rel: "noopener" } : { href: x.href });
  return (
    <div className={`h26-bend h26-${kind}`} ref={root} data-flat={flat || undefined}>
      <div className="h26-stagebox" ref={stage}>
        <i className="h26-th" aria-hidden="true" />{top}
        <canvas ref={cv} aria-hidden="true" />
        <div className="h26-hit">{t.href && <a className="h26-mid" ref={link} {...to(t)} draggable={false} tabIndex={-1} aria-hidden="true" />}</div>
      </div>
      <ul className="h26-list">{tiles.map((x, i) => <li key={x.id}>{x.href ? <a {...to(x)} onFocus={() => api.current.go(i, true)}><img src={x.src} alt="" loading="lazy" />{x.card?.kind} {x.label} {x.card?.price}</a> : <span><img src={x.src} alt="" loading="lazy" />{x.label}</span>}</li>)}</ul>
      {children?.(at)}
      <div className="h26-arrows">
        <button type="button" aria-label="ก่อนหน้า" onClick={() => api.current.go(-1)}><Arrow back /></button>
        {kind === "wall" && <div className="h26-thumbs">{tiles.map((x, i) => <button type="button" key={x.id} aria-label={x.label} aria-current={i === at || undefined} onClick={() => api.current.go(i, true)}><img src={x.src} alt="" loading="lazy" style={{ objectPosition: x.at ? `${x.at[0] * 100}% ${x.at[1] * 100}%` : undefined, objectFit: x.ground ? "contain" : undefined, background: x.ground }} /></button>)}</div>}
        <button type="button" aria-label="ถัดไป" onClick={() => api.current.go(1)}><Arrow /></button>
      </div>
    </div>
  );
}
