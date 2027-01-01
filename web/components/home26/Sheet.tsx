"use client";
import { useEffect, useRef } from "react";
import { afterLoader } from "@/lib/afterLoader";
import { still, swap, touch } from "./still";

// The ground of everything after the sea: one long old treasure map (review 30 ธ.ค.: from the bright sea into black hurt;
// "กระดาษลายแทงโจรสลัด ขอบไหม้"). The waves of the sea above run up on it. Below the seniors evening falls on it (--dusk): sand, honey, ember, then the very colour of the ending,
// so nobody is thrown from the light into the dark. One WebGL picture, drawn once per
// size in strips (a long page is taller than a canvas may be). It is dear to work out, and doing that under a moving thumb made the page stick (owner, 31 ธ.ค.: "แล็คมาก"):
// so it is done a thin slice at a time while the visitor is still at the top, nearest strip first. Without WebGL: plain old paper.
const STRIP = 1100, ROWS = 96;
const FRAG = `precision highp float;
uniform vec2 r; uniform float k,top,H,D;
float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float f5(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
float land(vec2 p){ return f5(p*.0021+vec2(3.1,8.4)); }
void main(){
  vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/k+vec2(0.,top);
  // evening: 0 in the light, 1 at the night of the ending; it comes in slow uneven banks, not as a ruled line
  float e=clamp(1.-(H-p.y)/D,0.,1.); e=clamp(e+(f5(vec2(p.x*.0016,p.y*.0045+4.))-.47)*.55*smoothstep(0.,.25,e)*(1.-smoothstep(.55,.93,e)),0.,1.);
  float old=f5(p*.0042), grain=n(p*vec2(.9,.35))*.6+n(p*1.7)*.4;
  vec3 c=mix(vec3(.976,.933,.827),vec3(.945,.871,.714),smoothstep(.35,.75,old));
  c+=(grain-.5)*.035;
  // ink: a coast and its depth lines, faint
  float v=land(p), g=length(vec2(land(p+vec2(1.5,0.))-v,land(p+vec2(0.,1.5))-v))/1.5+.00002;
  float coast=1.-smoothstep(.7,1.9,abs(v-.47)/g), line=0.;
  for(int i=1;i<4;i++) line=max(line,(1.-smoothstep(.3,1.2,abs(v-.47+float(i)*.022)/g))*(1.-float(i)*.24));
  c=mix(c,vec3(.44,.27,.12),(coast*.24+line*.11)*(1.-smoothstep(.1,.4,e)));
  c=mix(c,c*vec3(1.02,.97,.88),smoothstep(.47,.50,v)*.6);
  float lum=dot(c,vec3(.34,.5,.16));
  c=mix(c,vec3(1.,.77,.42)*lum*1.04,smoothstep(.0,.30,e)); c=mix(c,vec3(.93,.46,.13)*(.35+lum*.65),smoothstep(.20,.52,e));
  c=mix(c,vec3(.45,.13,.05)*(.5+lum*.5),smoothstep(.42,.74,e)); c=mix(c,vec3(.043,.027,.063),smoothstep(.62,.97,e));
  c+=vec3(1.,.55,.18)*(coast*.34+line*.16)*smoothstep(.3,.5,e)*(1.-smoothstep(.62,.9,e)); // the ink of the map glows as the light goes
  gl_FragColor=vec4(c,1.);
}`;
export function Sheet() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!, pen = document.createElement("canvas"), gl = pen.getContext("webgl", { antialias: false, alpha: true, preserveDrawingBuffer: true, powerPreference: "low-power" });
    if (!gl) return;
    const pr = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}"], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr); el.dataset.on = "";
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const at = (n: string) => gl.getUniformLocation(pr, n), U = { r: at("r"), k: at("k"), top: at("top"), H: at("H"), D: at("D") };
    let raf = 0, was = "", W = 0, H = 0, D = 1;
    let jobs: { c: HTMLCanvasElement; y: number; near: boolean }[] = [], run = 0, open = false, dead = false;
    const slice = (j: { c: HTMLCanvasElement; y: number }) => {
      if (gl.isContextLost()) return;
      const { c, y } = j, top = Number(c.dataset.top), h = parseFloat(c.style.height), k = Math.min(devicePixelRatio || 1, 1.5, 4096 / W), w1 = Math.round(W * k), h1 = Math.round(h * k), n = Math.min(ROWS, h1 - y);
      if (!y) { c.width = w1; c.height = h1; } if (pen.width !== w1 || pen.height !== ROWS) { pen.width = w1; pen.height = ROWS; gl.viewport(0, 0, w1, ROWS); }
      gl.uniform2f(U.r, w1, ROWS); gl.uniform1f(U.k, k); gl.uniform1f(U.top, top + y / k); gl.uniform1f(U.H, H); gl.uniform1f(U.D, D); gl.drawArrays(gl.TRIANGLES, 0, 3);
      c.getContext("2d")!.drawImage(pen, 0, 0, w1, n, 0, y, w1, n); if (y + n < h1) jobs.unshift({ c, y: y + n, near: (j as { near?: boolean }).near ?? false }); else { c.dataset.done = ""; if (touch()) { const my = was; still(c, true).then((i) => { if (i && !dead && my === was && c.isConnected) swap(c, i); }); } }
    };
    const work = () => { run = 0; if (dead) return; for (let n = jobs[0]?.near ? 5 : 1; n-- && jobs.length;) slice(jobs.shift()!); if (jobs.length) run = requestAnimationFrame(work); };
    const go = () => { if (open && !run && jobs.length) run = requestAnimationFrame(work); };
    const off = afterLoader(() => { setTimeout(() => { open = true; go(); }, 1200); });
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); open = true; jobs.forEach((j) => { if (j.c === e.target) j.near = true; }); jobs.sort((a, b) => Number(b.near) - Number(a.near)); go(); }), { rootMargin: "900px 0px" });
    const lay = () => {
      raf = 0; W = el.clientWidth; H = el.clientHeight; D = (el.parentElement!.querySelector(".hh-dusk") as HTMLElement)?.offsetHeight || 1; if (!W || !H || was === W + "," + H) return; was = W + "," + H;
      io.disconnect(); el.querySelectorAll("img").forEach((i) => { URL.revokeObjectURL(i.src); i.remove(); }); const n = Math.ceil(H / STRIP); while (el.children.length > n) el.lastChild!.remove(); while (el.children.length < n) el.append(document.createElement("canvas"));
      [...el.children].forEach((c, i) => { const s = c as HTMLCanvasElement; s.dataset.top = String(i * STRIP); s.style.top = i * STRIP + "px"; s.style.height = Math.min(STRIP + 1, H - i * STRIP) + "px"; delete s.dataset.done; io.observe(s); }); // one line over the next strip, or a hairline shows between them
      jobs = ([...el.children] as HTMLCanvasElement[]).map((c) => ({ c, y: 0, near: false })); go();
    };
    const ro = new ResizeObserver(() => { if (!raf) raf = requestAnimationFrame(lay); }); ro.observe(el);
    return () => { dead = true; off(); cancelAnimationFrame(run); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.replaceChildren(); };
  }, []);
  return <div ref={ref} className="hh-sheet" aria-hidden="true" />;
}
