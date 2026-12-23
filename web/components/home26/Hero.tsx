"use client";
import { useEffect, useRef } from "react";
import { START } from "@/lib/pathway";
import { img } from "@/lib/site";
import { goTo } from "./goTo";

// First screen: what Hamster Hub believes, and the picture says the same thing. The page is an exam answer sheet; its bubbles, filled in darker and
// lighter, turn into real photos of our kids building, showing and winning. Pointing at the sheet opens a round window on the photo itself.
// Drawn by the graphics card (one shader), so it stays smooth; without WebGL the sheet is simply left out.
const PICS = ["h26-dot1.webp", "h26-dot2.webp", "h26-dot3.webp"], STAY = 5000, SWEEP = 1700;
const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision highp float;
uniform vec2 R;uniform float C,T,L,wide,A0,A1,E;uniform vec2 M;uniform sampler2D S0,S1;
vec2 fit(vec2 q,float a){ // where a point of the screen falls in the photo, which stands whole on the bottom edge: at the right, on a phone in the middle
  vec2 b=wide>.5?vec2((E*2.-R.x)*.56,R.y*.95):vec2(R.x,R.y*.6);float s=min(b.x/a,b.y);vec2 d=vec2(s*a,s);
  return (q-vec2(wide>.5?E-d.x:(R.x-d.x)*.5,R.y-d.y))/d;}
float in1(vec2 u){vec2 e=step(vec2(0.),u)*step(u,vec2(1.));return e.x*e.y;}
float dark(sampler2D s,vec2 u){return in1(u)*texture2D(s,vec2(u.x,.5+clamp(u.y,.002,.998)*.5)).r;} // each file: the photo on top, how dark each bubble is below
void main(){
  vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),id=floor(q/C),m=(id+.5)*C;
  float n=fract(sin(dot(id,vec2(12.98,78.2)))*43758.5);
  float k=smoothstep(0.,1.,clamp((T*1.55-m.x/R.x*.55-m.y/R.y*.2-n*.3)*2.4,0.,1.));
  float v=mix(A0>0.?dark(S0,fit(m,A0)):0.,dark(S1,fit(m,A1)),k);
  v=sqrt(clamp(v,0.,1.));
  float r=length(q-m),px=1.1;
  float dotA=1.-smoothstep(v*C*.53-px,v*C*.53+px*.2,r);if(v<.12)dotA=0.;
  float ring=(1.-smoothstep(.0,px,abs(r-C*.36)))*(wide>.5?smoothstep(.02,.5,q.x/R.x):smoothstep(.3,.42,q.y/R.y))*(1.-smoothstep(.82,1.,q.y/R.y))*(1.-smoothstep(E,E+R.x*.12,q.x)*step(E,R.x-2.))*.9;
  vec3 paper=vec3(1.,.98,.953),col=mix(paper,vec3(.94,.885,.81),ring);
  float lens=1.-smoothstep(L-C*.2,L+C*.2,length(m-M)),rim=lens*step(L-C*1.6,length(m-M));
  dotA=max(dotA,rim*(1.-smoothstep(C*.4-px,C*.4,r))*step(.5,k));col=mix(col,mix(vec3(.114,.09,.07),vec3(1.,.478,.102),rim),dotA);
  vec2 u=fit(q,A1);
  col=mix(col,texture2D(S1,vec2(u.x,clamp(u.y,0.,.998)*.5)).rgb,lens*(1.-rim)*step(.5,k)*in1(u));
  gl_FragColor=vec4(col,1.);}`;

export function Hero() {
  const root = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const to = new URLSearchParams(location.search).get("to"); // ?to=<section>: the course page's back link
    const late = to ? [300, 1500].map((ms) => setTimeout(() => goTo(to, false), ms)) : [];
    const el = root.current!, c = cv.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, g = c.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!g) { c.style.display = "none"; return () => late.forEach(clearTimeout); }
    const pr = g.createProgram()!;
    for (const [t, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const) { const s = g.createShader(t)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s); }
    g.linkProgram(pr); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, "p"); g.vertexAttribPointer(g.getAttribLocation(pr, "p"), 2, g.FLOAT, false, 0, 0);
    const u = (n: string) => g.getUniformLocation(pr, n), U = { R: u("R"), C: u("C"), T: u("T"), L: u("L"), M: u("M"), wide: u("wide"), A0: u("A0"), A1: u("A1"), E: u("E"), S0: u("S0"), S1: u("S1") };
    let dead = false, raf = 0, timer = 0, seen = true, r = 1, was = -1, now = 0, start = 0, mx = 0, my = 0, gx = 0, gy = 0, lens = 0, want = 0;
    const tex: { t: WebGLTexture; a: number }[] = [];
    const draw = (t: number) => {
      raf = 0; if (dead || !tex[now] || !c.width) return;
      const T = calm ? 1.2 : Math.min(1.2, (t - start) / SWEEP), W = c.width / r;
      mx += (gx - mx) * 0.2; my += (gy - my) * 0.2; lens += (want - lens) * 0.14;
      g.viewport(0, 0, c.width, c.height); g.uniform2f(U.R, c.width, c.height); g.uniform1f(U.C, (W > 700 ? Math.max(7, W / 235) : 5) * r); g.uniform1f(U.T, T); g.uniform1f(U.L, lens * r); g.uniform2f(U.M, mx * r, my * r); g.uniform1f(U.E, Math.min(W, W / 2 + 960) * r); g.uniform1f(U.wide, W > 700 ? 1 : 0);
      g.uniform1f(U.A0, tex[was]?.a ?? 0); g.uniform1f(U.A1, tex[now].a); g.uniform1i(U.S0, 0); g.uniform1i(U.S1, 1);
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, (tex[was] ?? tex[now]).t); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tex[now].t);
      g.drawArrays(g.TRIANGLES, 0, 3);
      if (T < 1.2 || Math.abs(want - lens) > 0.3 || Math.abs(gx - mx) + Math.abs(gy - my) > 0.4) wake();
    };
    const wake = () => { if (!raf && seen && !dead) raf = requestAnimationFrame(draw); };
    PICS.forEach((f, i) => { const im = new Image(); im.onload = () => {
      if (dead) return; const t = g.createTexture()!; g.activeTexture(g.TEXTURE0 + 2); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im);
      for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]] as const) g.texParameteri(g.TEXTURE_2D, k, v);
      tex[i] = { t, a: (im.naturalWidth / im.naturalHeight) * 2 }; if (i === 0) start = performance.now(); wake();
    }; im.src = img(f); });
    // the photo stays as long as someone is looking at it through the window
    if (!calm) timer = window.setInterval(() => { const n = (now + 1) % PICS.length; if (!seen || document.hidden || want || !tex[n]) return; was = now; now = n; start = performance.now(); wake(); }, STAY + SWEEP);
    const size = () => { r = Math.min(c.clientWidth > 2200 ? 1 : 1.5, devicePixelRatio || 1); c.width = Math.round(c.clientWidth * r); c.height = Math.round(c.clientHeight * r); if (raf) cancelAnimationFrame(raf); raf = 0; draw(performance.now()); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const b = c.getBoundingClientRect(); gx = e.clientX - b.left; gy = e.clientY - b.top; if (lens < 2) { mx = gx; my = gy; } want = gx > b.width * 0.42 && b.width > 700 ? Math.min(210, b.height * 0.22) : 0; wake(); };
    const out = () => { want = 0; wake(); };
    const ro = new ResizeObserver(size); ro.observe(c);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(el);
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", out);
    return () => { dead = true; late.forEach(clearTimeout); clearInterval(timer); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", out); };
  }, []);
  return (
    <section className="h26-hero" ref={root}>
      <canvas ref={cv} role="img" aria-label="กระดาษคำตอบข้อสอบ วงกลมที่ฝนไว้รวมกันเป็นภาพน้องๆ ที่กำลังสร้างผลงานของตัวเอง" />
      <div>
        <h1><span>เด็กไทยเก่งกว่า</span> <span>ที่ข้อสอบวัดได้</span></h1>
        <p><span className="nw">เราเลยให้น้องได้สร้างของจริง</span> <span className="nw">เกม เว็บ แอป IoT</span></p>
        <div className="h26-go"><a className="h26-btn" href={START("free")}>ลองฟรี</a><button type="button" className="h26-btn h26-alt" onClick={() => goTo("h26-courses")}>ดูเส้นทาง</button></div>
      </div>
    </section>
  );
}
