"use client";
import { useEffect, useRef } from "react";

// The ground of everything after the sea: one long old treasure map with burnt edges (review 30 ธ.ค.: from the bright sea into black hurt;
// "กระดาษลายแทงโจรสลัด ขอบไหม้"). It lies on the sea above and burns away into the night of the ending below. One WebGL picture, drawn once per
// size in strips (a long page is taller than a canvas may be), each strip only when the visitor comes near. Without WebGL: plain old paper.
const STRIP = 1100;
const FRAG = `precision highp float;
uniform vec2 r; uniform float k,top,H;
float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float f5(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
float land(vec2 p){ return f5(p*.0021+vec2(3.1,8.4)); }
void main(){
  vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/k+vec2(0.,top);
  // the burnt edge: long bites, small bites, crumbs
  float bite=34.*f5(vec2(p.x*.006,p.y*.004+2.))+13.*n(vec2(p.x*.035,p.y*.02))+4.*n(p*.16);
  float d=min(p.y,H-p.y)-12.-bite, on=smoothstep(-.6,.6,d);
  float old=f5(p*.0042), grain=n(p*vec2(.9,.35))*.6+n(p*1.7)*.4;
  vec3 c=mix(vec3(.976,.933,.827),vec3(.945,.871,.714),smoothstep(.35,.75,old));
  c+=(grain-.5)*.035;
  // ink: a coast and its depth lines, faint
  float v=land(p), g=length(vec2(land(p+vec2(1.5,0.))-v,land(p+vec2(0.,1.5))-v))/1.5+.00002;
  float coast=1.-smoothstep(.7,1.9,abs(v-.47)/g), line=0.;
  for(int i=1;i<4;i++) line=max(line,(1.-smoothstep(.3,1.2,abs(v-.47+float(i)*.022)/g))*(1.-float(i)*.24));
  c=mix(c,vec3(.44,.27,.12),(coast*.24+line*.11)*smoothstep(20.,120.,d));
  c=mix(c,c*vec3(1.02,.97,.88),smoothstep(.47,.50,v)*.6);
  // scorched towards the edge
  float e=max(d,0.), w=.6+.8*f5(p*.02);
  c=mix(c,vec3(.55,.32,.13),.78*exp(-e/(30.*w))); c=mix(c,vec3(.17,.08,.035),exp(-e/(10.*w))); c=mix(c,vec3(.05,.025,.015),exp(-e/(3.5*w)));
  float sh=.42*exp(min(d,0.)/11.)*smoothstep(0.,14.,min(p.y,H-p.y)); // gone before the canvas ends
  gl_FragColor=mix(vec4(vec3(.02,.09,.22)*sh,sh),vec4(c,1.),on);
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
    const at = (n: string) => gl.getUniformLocation(pr, n), U = { r: at("r"), k: at("k"), top: at("top"), H: at("H") };
    let raf = 0, was = "", W = 0, H = 0;
    const draw = (c: HTMLCanvasElement) => {
      if (gl.isContextLost()) return;
      const top = Number(c.dataset.top), h = Math.min(STRIP, H - top), k = Math.min(devicePixelRatio || 1, 1.5, 4096 / W);
      c.width = pen.width = Math.round(W * k); c.height = pen.height = Math.round(h * k); gl.viewport(0, 0, pen.width, pen.height);
      gl.uniform2f(U.r, pen.width, pen.height); gl.uniform1f(U.k, k); gl.uniform1f(U.top, top); gl.uniform1f(U.H, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
      c.getContext("2d")!.drawImage(pen, 0, 0);
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); draw(e.target as HTMLCanvasElement); } }), { rootMargin: "900px 0px" });
    const lay = () => {
      raf = 0; W = el.clientWidth; H = el.clientHeight; if (!W || !H || was === W + "," + H) return; was = W + "," + H;
      io.disconnect(); const n = Math.ceil(H / STRIP); while (el.children.length > n) el.lastChild!.remove(); while (el.children.length < n) el.append(document.createElement("canvas"));
      [...el.children].forEach((c, i) => { const s = c as HTMLCanvasElement; s.dataset.top = String(i * STRIP); s.style.top = i * STRIP + "px"; s.style.height = Math.min(STRIP, H - i * STRIP) + "px"; io.observe(s); });
    };
    const ro = new ResizeObserver(() => { if (!raf) raf = requestAnimationFrame(lay); }); ro.observe(el);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.replaceChildren(); };
  }, []);
  return <div ref={ref} className="hh-sheet" aria-hidden="true" />;
}
