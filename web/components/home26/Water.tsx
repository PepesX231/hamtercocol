"use client";
import { useEffect, useRef } from "react";
import { afterLoader } from "@/lib/afterLoader";

// The moving background of the events and camps block: thin white light lines on black, like light through water
// (owner's ref pin.it/2MUgunNxr; that clip is paid stock, so this one is drawn here in a shader). The canvas is one screen tall and stays
// put while the block scrolls over it, so it never draws more than what is seen. Runs only on screen, 30 fps.
const FRAG = `precision highp float;
uniform vec2 r; uniform float t;
vec3 h(vec2 p){ vec3 q=vec3(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)),dot(p,vec2(419.2,371.9))); return fract(sin(q)*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h(i).x,h(i+vec2(1,0)).x,u.x),mix(h(i+vec2(0,1)).x,h(i+vec2(1,1)).x,u.x),u.y); }
// distance to the wall between two moving cells
float wall(vec2 p){ vec2 i=floor(p),f=fract(p); float a=8.,b=8.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec3 o=h(i+g);
    vec2 d=g+.5+.42*sin(t*.35+6.283*o.xy)-f; float e=length(d);
    if(e<a){b=a;a=e;} else if(e<b) b=e; }
  return b-a; }
void main(){
  vec2 uv=gl_FragCoord.xy/r.x; float up=gl_FragCoord.y/r.y;
  vec2 p=uv*max(1.,r.x/620.)*mix(3.2,5.4,up); p*=vec2(1.3,.95);
  vec2 w=vec2(n(p*.8+t*.06),n(p*.8+vec2(7.3,2.1)-t*.05))-.5;
  p+=w*1.7; p+=.42*(vec2(n(p*2.1-t*.05),n(p*2.1+4.7+t*.04))-.5);
  float m=n(p*.55+vec2(t*.05,-t*.04)), hot=smoothstep(.42,.85,m);
  // most lines are cool white; now and then the edge turns warm
  float warm=smoothstep(.62,.8,n(p*.7+vec2(21.,-t*.05)));
  float d=wall(p), d2=wall(p*1.7+11.);
  // closed loops inside the cells, like the rings in the ref
  float ring=abs(n(p*1.6+vec2(3.,t*.08))-.72);
  vec3 c=vec3(0);
  for(int k=0;k<3;k++){ float s=mix(float(2-k),float(k),warm)*.0015;
    float a=.0165/(d+.011+s), b=.0115/(d2+.012+s), e=.007/(ring+.010+s);
    c[k]=pow(a,1.7)*(.28+1.5*hot)+pow(b,1.8)*(.05+.5*hot)+pow(e,1.7)*(.12+.8*hot)+.16*hot*hot*exp(-d*3.5); }
  // small drifting specks of light
  vec2 q=p*3.4+vec2(t*.05,t*.12), qi=floor(q); vec3 o=h(qi);
  vec2 v=(q-qi-.2-.6*o.xy)*mat2(.8,.6,-.6,.8); c+=step(.8,o.z)*(.4+hot)*exp(-dot(v*vec2(9.,30.),v*vec2(9.,30.)))*(.6+.4*sin(t*1.3+o.x*40.));
  c*=vec3(.95,1.,1.07);
  gl_FragColor=vec4(c/(1.+c*.55),1);
}`;
// Where the hero's sea ends: the camera is half under water. Above the moving line the canvas is clear, below it the light dies into black.
const LINE = `precision highp float;
uniform vec2 r; uniform float t; uniform float k;
float h(float x){ return fract(sin(x*127.1)*43758.5453); }
float n(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(i),h(i+1.),f)-.5; }
void main(){
  float x=gl_FragCoord.x/k, y=(r.y-gl_FragCoord.y)/k, H=r.y/k, s=max(1.,r.x/k/1500.);
  x/=s;
  float l=.34*H+s*(9.*sin(x*.0061+t*.55)+6.*sin(x*.0137-t*.8)+13.*n(x*.0052-t*.21)+4.5*n(x*.021+t*.6)+1.2*n(x*.09-t*1.3));
  float d=(y-l)/s, on=smoothstep(-.7,.7,d);
  // the thin bright skin of the water, thicker in some places
  float w=1.6+4.5*pow(n(x*.012-t*.3)+.5,2.);
  float skin=exp(-pow(max(d,0.)/w,2.))*(.35+.9*(n(x*.03+t*.5)+.5));
  float under=exp(-max(d-w,0.)/(13.*(1.+n(x*.016+t*.4))));
  vec3 c=vec3(.03,.20,.36)*under+vec3(.62,.86,1.)*skin+vec3(.01,.045,.09)*exp(-max(d,0.)/30.)*(1.-smoothstep(.55*H,.98*H,y));
  c*=1.-smoothstep(.7*H,H,y);
  gl_FragColor=vec4(c*on,on);
}`;
// Where the night water meets the paper of the page: light grows towards the surface, the moving line itself, then plain paper.
const SHORE = `precision highp float;
uniform vec2 r; uniform float t; uniform float k;
float h(float x){ return fract(sin(x*127.1)*43758.5453); }
float n(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(i),h(i+1.),f)-.5; }
void main(){
  float x=gl_FragCoord.x/k, y=(r.y-gl_FragCoord.y)/k, H=r.y/k, s=max(1.,r.x/k/1500.);
  x/=s;
  float l=.89*H+s*(8.*sin(x*.0061-t*.5)+5.*sin(x*.0137+t*.7)+11.*n(x*.0052+t*.2)+4.*n(x*.021-t*.6));
  float d=(l-y)/s, on=smoothstep(.7,-.7,d), u=clamp(max(d,0.)/(l/s),0.,1.);
  // the water: black far down, blue, then pale right under the surface; it covers the light lines little by little
  float a=1.-smoothstep(.25,1.,u), g=1.+.35*n(x*.009+t*.25);
  vec3 c=vec3(.02,.20,.40)*exp(-u*4.2*g)+vec3(.20,.62,.80)*exp(-u*11.*g)+vec3(.78,.62,.45)*exp(-u*34.*g);
  c*=a;
  gl_FragColor=mix(vec4(min(c,vec3(a)),a),vec4(1.,.9804,.9529,1.),on);
}`;
function useShader(frag: string, density: (w: number) => number, clear = false) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!, gl = el.getContext("webgl", { antialias: false, alpha: clear, powerPreference: "low-power" });
    if (!gl) return;
    const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, make(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}"));
    gl.attachShader(pr, make(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; // the block stays plain black
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
    const R = gl.getUniformLocation(pr, "r"), T = gl.getUniformLocation(pr, "t"), K = gl.getUniformLocation(pr, "k");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, on = false;
    const draw = (ms: number) => { gl.uniform1f(T, 20 + ms / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const tick = (ms: number) => { raf = requestAnimationFrame(tick); if (ms - last < 32) return; last = ms; draw(ms); };
    const ro = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect, k = density(w);
      el.width = Math.round(w * k); el.height = Math.round(h * k);
      gl.viewport(0, 0, el.width, el.height); gl.uniform2f(R, el.width, el.height); gl.uniform1f(K, k); draw(last);
    });
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === on || still) return;
      on = e.isIntersecting; if (on) raf = requestAnimationFrame(tick); else cancelAnimationFrame(raf);
    }, { rootMargin: clear ? "0px" : "-24px 0px" });
    ro.observe(el); const off = afterLoader(() => io.observe(el));
    return () => { off(); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [frag, density, clear]);
  return ref;
}
const soft = (w: number) => Math.min(w < 700 ? 1 : .8, 1100 / w), sharp = (w: number) => Math.min(devicePixelRatio || 1, 1.5, 2400 / w);
export function Water() { return <canvas ref={useShader(FRAG, soft)} aria-hidden="true" />; }
export function Shoreline() { return <canvas ref={useShader(SHORE, sharp, true)} className="hh-shore" aria-hidden="true" />; }
export function Waterline() { return <canvas ref={useShader(LINE, sharp, true)} className="hh-line" aria-hidden="true" />; }
