"use client";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "./Arrow";

// The Paths as Apple's row of product cards (owner's ref: flat two-colour cards, name and price on top, the work large below), with the glass of
// pin.it/3uurtDf8k at the two ends of the screen: there a card is pulled out and its colours part. The cards in the middle stand flat and are links.
// Whole cards, words included, are painted on a canvas and bent in webgl. The row never ends. Drag it, press a card or the arrows.
export type Tile = { id: string; kind: string; label: string; price: string; src: string; href: string; tint: string; floor: string; band: number; put: [number, number, number] }; // band: how high the second colour stands. put: height, middle, bottom of the work; all in parts of the card
const N = 36; // strips per picture
const VERT = "attribute vec3 p;attribute vec3 u;varying vec3 v;uniform vec2 R;void main(){v=u;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.)*p.z;}";
const FRAG = "precision highp float;varying vec3 v;uniform sampler2D T;void main(){vec4 a=vec4(0.);vec3 c=vec3(0.);float k=v.z;for(int i=0;i<15;i++){float f=float(i)/14.-.5;vec4 r=texture2D(T,v.xy+vec2(k*(f+.55),0.)),g=texture2D(T,v.xy+vec2(k*f,0.)),b=texture2D(T,v.xy+vec2(k*(f-.55),0.));c+=vec3(r.r,g.g,b.b);a+=(r+g+b)/3.;}gl_FragColor=vec4(c,a.a)/15.;}";
const RATIO = 0.8;
const wrap = (x: number, t: number) => x - t * Math.round(x / t), soft = (a: number, b: number, x: number) => { const v = Math.min(1, Math.max(0, (x - a) / (b - a))); return v * v * (3 - 2 * v); };

export function Bend({ tiles }: { tiles: Tile[] }) {
  const stage = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), links = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0), [flat, setFlat] = useState(false), api = useRef<{ go(n: number, near?: boolean): void }>({ go() {} });
  useEffect(() => {
    const el = stage.current!, hit = el.querySelector<HTMLElement>(".h26-hit")!, show2d = cv.current!, c = document.createElement("canvas"), paper = show2d.getContext("2d")!, gl = c.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) { setFlat(true); return; }
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, n = tiles.length;
    const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = new Float32Array((N + 1) * 12), uR = gl.getUniformLocation(pr, "R"); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
    ["p", "u"].forEach((k, i) => { const a = gl.getAttribLocation(pr, k); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 24, i * 12); });
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const own = tiles.map((t) => {
      const tex = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      return { tex, im: null as HTMLImageElement | null, x: 0, w: 0, pad: document.createElement("canvas") };
    });
    const drawn: [number, number, number][] = [];
    let W = 0, H = 0, th = 0, total = 1, dpr = 1, pos = 0, want = 0, idx = 0, raf = 0, seen = false, near = false, first = true, drag: null | { x: number; pos: number; moved: boolean; v: number; t: number; lx: number } = null, last = 0, dead = false;
    const gap = () => Math.max(W * 0.0105, 10);
    const centre = (k: number) => Math.floor(k / n) * total + own[((k % n) + n) % n].x;
    // how large the wall stands at a distance x from the middle, and where that point falls on the screen
    const SIZE = 480, map = new Float32Array(SIZE + 1); let reach = 1, tug = 5;
    const still = () => (W < 861 ? own[0].w * 0.5 + gap() * 0.5 : own[0].w * 1.5 + gap()); // the flat part: one card on a phone, three on a computer
    const bend = (x: number) => Math.max(0, Math.abs(x) - still()) / Math.max(own[0].w * 0.45, W / 2 - still());
    const scale = (x: number) => 1 + 0.75 * Math.min(1.4, bend(x) ** 2), pull = (x: number) => 1 + tug * Math.min(2, bend(x) ** 2); // height, and how far it is pulled sideways
    const fill = () => { reach = W * 1.4; let s = 0; for (let i = 1; i <= SIZE; i++) { s += pull(((i - 0.5) / SIZE) * reach) * (reach / SIZE); map[i] = s; } };
    const place = (x: number) => { const v = Math.min(SIZE - 0.001, (Math.abs(x) / reach) * SIZE), i = Math.floor(v); return Math.sign(x) * (map[i] + (map[i + 1] - map[i]) * (v - i)); };
    // the card at the end always runs off the screen, whatever its shape: pull harder until it does
    const measure = () => { for (tug = 2, fill(); tug < 80 && place(still() + own[0].w + gap()) < W * 0.53; tug *= 1.2) fill(); fill(); };

    const paint = (i: number) => {
      const t = tiles[i], o = own[i]; if (!o.im || !th) return;
      const w = Math.min(1600, Math.round(o.w * dpr)), h = Math.round((w * th) / o.w), g = o.pad.getContext("2d")!; o.pad.width = w; o.pad.height = h; g.imageSmoothingQuality = "high";
      g.beginPath(); g.roundRect(0, 0, w, h, w * 0.065); g.clip(); g.fillStyle = t.tint; g.fillRect(0, 0, w, h); g.fillStyle = t.floor; g.fillRect(0, h * (1 - t.band), w, h);
      const ph = h * t.put[0], pw = (ph * o.im.naturalWidth) / o.im.naturalHeight; g.drawImage(o.im, w * t.put[1] - pw / 2, h * (1 - t.put[2]) - ph, pw, ph);
      const fam = getComputedStyle(el).getPropertyValue("--font-head"), say = (text: string, y: number, px: number, wt: number) => { g.font = `${wt} ${w * px}px ${fam}`; const over = g.measureText(text).width / (w * 0.86); if (over > 1) g.font = `${wt} ${(w * px) / over}px ${fam}`; g.fillText(text, w * 0.07, w * y); };
      g.fillStyle = "#1d1712"; say(t.kind, 0.11, 0.042, 600); say(t.label, 0.205, 0.08, 800); say(t.price, 0.295, 0.05, 600);
      g.fillStyle = "rgba(255,255,255,.92)"; g.beginPath(); g.arc(w * 0.905, h - w * 0.095, w * 0.047, 0, 7); g.fill(); g.strokeStyle = "#3a332c"; g.lineWidth = w * 0.009; g.beginPath(); g.moveTo(w * 0.897, h - w * 0.113); g.lineTo(w * 0.915, h - w * 0.095); g.lineTo(w * 0.897, h - w * 0.077); g.stroke();
      send(o);
    };
    const send = (o: (typeof own)[0]) => { gl.bindTexture(gl.TEXTURE_2D, o.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.pad); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); };

    const size = () => {
      const w = el.clientWidth, h = el.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; dpr = Math.min(2, devicePixelRatio || 1, 3000 / W); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); show2d.width = c.width; show2d.height = c.height; gl.viewport(0, 0, c.width, c.height);
      th = el.querySelector<HTMLElement>(".h26-th")!.offsetHeight; own.forEach((o) => { o.w = th * RATIO; });
      let x = 0; const g = gap(); own.forEach((o, i) => { if (i) x += own[i - 1].w / 2 + g + o.w / 2; o.x = x; }); total = x + own[n - 1].w / 2 + g + own[0].w / 2; pos = want = centre(idx); measure(); own.forEach((_, i) => paint(i)); wake();
    };
    const step = (now: number) => {
      raf = 0; if (!seen || !W) return; const was = pos, dt = Math.min(120, now - last || 16); last = now;
      if (!drag) { pos += (want - pos) * (calm ? 1 : 1 - Math.exp(-dt / 135)); if (Math.abs(want - pos) < 0.2) pos = want; }
      gl.uniform2f(uR, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const fast = Math.min(0.01, (Math.abs(pos - was) / W) * 0.25);
      drawn.length = 0;
      own.forEach((o, m) => { gl.bindTexture(gl.TEXTURE_2D, o.tex); for (const turn of [-total, 0, total]) { // the row goes round, so on a wide screen the same picture may stand at both ends
        const l = wrap(o.x - pos, total) + turn - o.w / 2, a = W / 2 + place(l), b = W / 2 + place(l + o.w); if (b < 0 || a > W) continue; drawn.push([a, b, m]);
        for (let i = 0; i <= N; i++) { const x = l + (o.w * i) / N, X = W / 2 + place(x), z = scale(x), y = (th * z) / 2; const k = fast + 0.03 * Math.min(1.4, bend(x) ** 2); buf.set([X, H / 2 - y, 1 / z, i / N, 0, k, X, H / 2 + y, 1 / z, i / N, 1, k], i * 12); } // 1 / z = real depth, so straight lines stay straight
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2);
      } });
      paper.clearRect(0, 0, c.width, c.height); paper.drawImage(c, 0, 0); // drawn off screen and copied: Chrome cuts a webgl canvas that is partly off the screen (see beam.ts)
      if (drag || pos !== want || fast > 0) raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const show = (k: number) => { idx = k; want = centre(k); setAt(((k % n) + n) % n); wake(); };
    api.current = { go: (k, close) => { show(close ? idx + wrap(k - (((idx % n) + n) % n), n) : idx + k); } };
    const load = () => { if (near) return; near = true; const fam = getComputedStyle(el).getPropertyValue("--font-head"); Promise.allSettled([600, 800].map((k) => document.fonts.load(`${k} 40px ${fam}`, "กA9"))).then(() => { if (!dead) { own.forEach((_, i) => paint(i)); wake(); } }); tiles.forEach((t, i) => { const im = new Image(); im.onload = () => { if (dead) return; own[i].im = im; paint(i); wake(); }; im.src = t.src; }); };
    const down = (e: PointerEvent) => { if (e.button) return; drag = { x: e.clientX, pos, moved: false, v: 0, t: e.timeStamp, lx: e.clientX };};
    const move = (e: PointerEvent) => { if (!drag) { if (e.pointerType === "mouse") hit.style.cursor = "pointer"; return; } const d = e.clientX - drag.x; if (Math.abs(d) > 6) { drag.moved = true; el.setAttribute("data-drag", ""); } if (drag.moved) { drag.v = drag.v * 0.6 + ((e.clientX - drag.lx) / Math.max(1, e.timeStamp - drag.t)) * 0.4; drag.lx = e.clientX; drag.t = e.timeStamp; pos = drag.pos - d; wake(); } };
    let moved = false;
    const up = () => { if (!drag) return; moved = drag.moved; const v = drag.v; drag = null; el.removeAttribute("data-drag"); if (moved) { const goal = pos - v * 220; let best = idx, far = 1e9; for (let k = idx - n; k <= idx + n; k++) { const d = Math.abs(centre(k) - goal); if (d < far) { far = d; best = k; } } show(best); } };
    const click = (e: MouseEvent) => {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; } if (links.current?.contains(e.target as Node)) return;
      const x = e.clientX - el.getBoundingClientRect().left, on = drawn.find(([a, b]) => x >= a && x <= b); if (on) api.current.go(on[2], true);
    };
    const ro = new ResizeObserver(size); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { if (first && !calm) { first = false; pos = want - own[0].w * 2.4; } wake(); } }, { threshold: 0.15 }); io.observe(el);
    const io2 = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); io2.disconnect(); } }, { rootMargin: "120% 0px" }); io2.observe(el);
    size(); hit.addEventListener("pointerdown", down); addEventListener("pointermove", move, { passive: true }); addEventListener("pointerup", up); addEventListener("pointercancel", up); hit.addEventListener("click", click, true);
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); io2.disconnect(); own.forEach((o) => { gl.deleteTexture(o.tex); }); hit.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); hit.removeEventListener("click", click, true); };
  }, [tiles]);
  return (
    <div className="h26-bend" data-flat={flat || undefined}>
      <div className="h26-stagebox" ref={stage}>
        <i className="h26-th" aria-hidden="true" />
        <canvas ref={cv} aria-hidden="true" />
        <div className="h26-hit"><div className="h26-mid" ref={links}>{[-1, 0, 1].map((k) => { const t = tiles[(at + k + tiles.length) % tiles.length]; return <a key={k} href={t.href} draggable={false} aria-label={`${t.kind} ${t.label} ${t.price}`} />; })}</div></div>
      </div>
      <ul className="h26-list">{tiles.map((x) => <li key={x.id}><a href={x.href}><img src={x.src} alt="" loading="lazy" />{x.kind} {x.label} {x.price}</a></li>)}</ul>
      <div className="h26-arrows">
        <button type="button" aria-label="ก่อนหน้า" onClick={() => api.current.go(-1)}><Arrow back /></button>
        <button type="button" aria-label="ถัดไป" onClick={() => api.current.go(1)}><Arrow /></button>
      </div>
    </div>
  );
}
