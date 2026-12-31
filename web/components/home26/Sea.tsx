"use client";
import { useEffect, useRef } from "react";
import { afterLoader } from "@/lib/afterLoader";
import { SEA, seaTime } from "./sea";

// The first screen's sea goes on under the event and the camps, slowly deeper, until the last thing for sale; then the treasure map begins (owner, 31 ธ.ค.).
// It is painted in strips that lie in the page, so the water never slides against what floats on it. Only strips on screen are drawn. Whatever has
// data-float (the event, the two camps) lies in the water: foam round it, a ring that comes and goes, its shadow under it. Without WebGL: plain blue.
const STRIP = 360, MAX = 4;
const FRAG = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D tx; uniform vec2 r,at; uniform float k,T,H; uniform vec4 box[${MAX}]; uniform float rad;
${SEA}
float rb(vec2 p,vec2 b,float q){ vec2 a=abs(p)-b+q; return length(max(a,0.))+min(max(a.x,a.y),0.)-q; }
void main(){ vec2 px=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/k+at; float deep=smoothstep(.0,1.,px.y/H), foam=0., sh=0.;
  for(int i=0;i<${MAX};i++){ if(box[i].z<=0.)continue; vec2 v=px-box[i].xy; float a=atan(v.y/box[i].w,v.x/box[i].z), d=rb(v,box[i].zw,rad), n=seaN(tx,px*.0011+T*.012)-.42, w1=4.+12.*n+2.*sin(a*14.+T*1.6), f=d-w1;
    foam=max(foam,smoothstep(1.4,-1.4,f)); float b=20.+9.*sin(T*.7+a*3.)+16.*n; foam=max(foam,.55*smoothstep(2.6+4.*n,.6,abs(d-b))*smoothstep(-.02,.06,n+.05*sin(a*9.-T)));
    sh=max(sh,smoothstep(46.,-10.,rb(v-vec2(10.,20.),box[i].zw,rad))*.5); }
  vec3 c=sea(tx,px,T,deep); c=mix(c,vec3(.04,.33,.60),sh); o=vec4(mix(c,vec3(1.),foam),1.); }`;
export function Sea() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!, host = el.parentElement!, pen = document.createElement("canvas"), gl = pen.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) return;
    const pr = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}"], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const at = (n: string) => gl.getUniformLocation(pr, n), U = { r: at("r"), k: at("k"), at: at("at"), T: at("T"), H: at("H"), box: at("box"), rad: at("rad") };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, tex = gl.createTexture(), im = new Image();
    let W = 0, H = 0, raf = 0, last = 0, ready = false, dead = false, soft = 1, slow = 0, n = 0, still = 0; const seen = new Set<HTMLCanvasElement>();
    const paint = (c: HTMLCanvasElement) => {
      const top = Number(c.dataset.top), h = Math.min(STRIP, H - top), k = Math.min(devicePixelRatio || 1, W < 700 ? 1.6 : 1.25, 2400 / W) * soft, w1 = Math.round(W * k), h1 = Math.round(h * k);
      if (c.width !== w1 || c.height !== h1) { c.width = w1; c.height = h1; } const full = Math.round(STRIP * k); if (pen.width !== w1 || pen.height !== full) { pen.width = w1; pen.height = full; gl.viewport(0, 0, w1, full); } // one size for every strip: a new size each time is dear
      gl.uniform2f(U.r, w1, full); gl.uniform1f(U.k, k); gl.uniform2f(U.at, -W / 2, top); gl.uniform1f(U.T, seaTime()); gl.uniform1f(U.H, H); gl.drawArrays(gl.TRIANGLES, 0, 3); c.getContext("2d", { alpha: false })!.drawImage(pen, 0, 0);
    };
    const all = () => { if (ready && !gl.isContextLost()) seen.forEach(paint); };
    const tick = (ms: number) => { raf = requestAnimationFrame(tick); const d = ms - last; if (d < 30) return; last = ms; all(); if (d < 200 && ++n > 0) { slow += d; if (n === 40) { if (slow / 40 > 52 && soft > .5) soft *= .75; n = slow = 0; } } };
    const sync = () => { const go = ready && seen.size > 0 && !document.hidden && !calm; if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; } if (!go) all(); };
    const io = new IntersectionObserver((es) => { es.forEach((e) => { const c = e.target as HTMLCanvasElement; if (e.isIntersecting) seen.add(c); else seen.delete(c); }); sync(); }, { rootMargin: "8px 0px" });
    const lay = () => {
      still = 0; const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; const o = el.getBoundingClientRect(), f = new Float32Array(MAX * 4);
      host.querySelectorAll("[data-float]").forEach((b, i) => { if (i >= MAX) return; const r = b.getBoundingClientRect(); f.set([r.left + r.width / 2 - o.left - w / 2, r.top + r.height / 2 - o.top, r.width / 2, r.height / 2], i * 4); });
      gl.uniform4fv(U.box, f); gl.uniform1f(U.rad, w < 700 ? 24 : 34);
      if (w !== W || h !== H) { W = w; H = h; io.disconnect(); seen.clear(); const m = Math.ceil(H / STRIP); while (el.children.length > m) el.lastChild!.remove(); while (el.children.length < m) el.append(document.createElement("canvas"));
        [...el.children].forEach((c, i) => { const s = c as HTMLCanvasElement; s.dataset.top = String(i * STRIP); s.style.top = i * STRIP + "px"; s.style.height = Math.min(STRIP, H - i * STRIP) + "px"; io.observe(s); });
        if (ready && !gl.isContextLost()) ([...el.children] as HTMLCanvasElement[]).forEach(paint); } // every strip once, so none is blank when it scrolls in
      all();
    };
    const ask = () => { if (!still) still = requestAnimationFrame(lay); }, ro = new ResizeObserver(ask);
    im.src = "/hamtercocol/next/home26/world/water.webp";
    const off = afterLoader(() => im.decode().then(() => { if (dead) return; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); ready = true; ro.observe(host); host.querySelectorAll("[data-float]").forEach((b) => ro.observe(b)); lay(); sync(); }).catch(() => {}));
    document.addEventListener("visibilitychange", sync);
    return () => { dead = true; off(); cancelAnimationFrame(raf); cancelAnimationFrame(still); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", sync); el.replaceChildren(); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
  }, []);
  return <div ref={ref} className="hh-sea" aria-hidden="true" />;
}
