"use client";
import { useEffect, useRef } from "react";
import { SEA, seaTime } from "./sea";
import { afterLoader, phone } from "@/lib/afterLoader";
import { still as picture, swap, touch } from "./still";

// The first screen's sea goes on under the event and the camps, slowly deeper, until the last thing for sale; there its waves
// run up on the treasure map below (tail = how far the strips reach over it).
// It is painted in strips that lie in the page, so the water never slides against what floats on it. Only strips on screen are drawn. Whatever has
// data-float (the event, the two camps) lies in the water: foam round it, a ring that comes and goes, its shadow under it. Without WebGL: plain blue.
// It starts LEAD above its own place: its waves run up on the exam sheet of the first screen, wet it, and run round the students who come out of it, so the two have no line between them.
const STRIP = 360, MAX = 4, LEAD = 190;
const FRAG = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D tx; uniform vec2 r,at; uniform float k,T,L,H,tide; uniform vec4 box[${MAX}]; uniform vec2 lean[${MAX}]; uniform float rad;
${SEA}
float rb(vec2 p,vec2 b,float q){ vec2 a=abs(p)-b+q; return length(max(a,0.))+min(max(a.x,a.y),0.)-q; }
float card(vec2 v,vec4 b,vec2 s){ float t=clamp(v.y/b.w*.5+.5,0.,1.), l=s.x*(1.-t), m=s.y*t; return rb(vec2(v.x+(m-l)*.5,v.y),vec2(b.z-(l+m)*.5,b.w),min(rad,b.w*.3)); } // a card whose left or right side leans (Camps.tsx)
float soft4(vec2 p,float l,float w){ return (texture(tx,p-vec2(w*1.5,0.),l).g+texture(tx,p-vec2(w*.5,0.),l).g+texture(tx,p+vec2(w*.5,0.),l).g+texture(tx,p+vec2(w*1.5,0.),l).g)*.25; } // smooth, without the corners of one stretched texel
// a shore: three waves run up over the land one after another, stretch into tongues, and slide back. Each leaves it wet for a while.
vec4 shore(vec2 px,float y,vec3 c,float tide,float seed,float soak){
  vec2 q=px/430.+seed; q.x+=.05*sin(q.y*6.+T*.5); float front=-1e3, low=soak<1.?9.:22., damp=0., back=0., sum=0.;
  for(int i=0;i<3;i++){ float f=T/10.5+float(i)/3., id=floor(f)*3.+float(i), ph=fract(f), go=ph<.42?1.-pow(1.-ph/.42,2.4):1.-smoothstep(.42,1.,ph), top=ph<.42?go:1.;
    float s=id*.731, u=px.x*.0066+s*4.1, n=.56+.25*sin(u+.5*sin(u*.43+T*.03))+.14*sin(u*2.3+1.7+T*.05)+.05*sin(u*5.1-T*.11)+.10*(soft4(vec2(q.x*.5-s,s+T*.003),3.,.006)-.45); // long round curves that run into each other: no tongues, no points (owner, 1 ม.ค.: "ขอสวยๆ กว่านี้ แต่ลดลง")
   
    float e=low+tide*n*go, m=low+tide*n*top; float pull=exp(clamp(e,0.,400.)*.06-12.); sum+=pull; back+=pull*(ph<.42?0.:smoothstep(.42,.75,ph)); damp=max(damp,smoothstep(6.,-46.,y-m)*(1.-smoothstep(.55,1.,ph))); }
  back/=sum; front=(log(sum)+12.)/.06; float d=front-y; // the rim, then two thin broken lines of foam that follow it
  float edge=smoothstep(-1.,1.,d), rim=(3.5+5.*seaN(tx,q*.9+T*.02))*(soak<1.?.55:1.), white=max(smoothstep(rim+1.5,rim-1.5,d),(soak<1.?0.:1.)*max(.62*smoothstep(2.4,.5,abs(d-21.-7.*sin(px.x*.011+T*.4)-10.*back))*smoothstep(.34,.56,seaN(tx,q*.55-T*.008)),.34*smoothstep(1.8,.4,abs(d-46.-12.*sin(px.x*.007-T*.3+1.)-16.*back))*smoothstep(.40,.60,seaN(tx,q*.4+T*.007+.3)))); // no lace under the first screen: cut off there it lay in the water like a grey smear (owner, 1 ม.ค.)
  float thin=smoothstep(150.,0.,d)*smoothstep(0.,90.,y); vec3 w=mix(c,vec3(.47,.84,.98),thin*(soak<1.?.45:.72)); w=mix(w,vec3(.96,1.,1.),white); float aw=edge*mix(1.,mix(.80,.96,white),thin);
  float wet=max(damp*.24,edge*.24)*soak, shad=.34*exp(min(d,0.)/7.)*(1.-edge); vec4 under=vec4(vec3(.24,.13,.04)*(wet+shad*(1.-wet)),wet+shad*(1.-wet)); return vec4(w,1.)*aw+under*(1.-aw); }
void main(){ vec2 px=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/k+at; float deep=smoothstep(.0,1.,px.y/H)*(1.-.92*smoothstep(-460.,-20.,px.y-H)), foam=0., sh=0.;
  float y=px.y-H, e=0., d=0., w=0., q=1.; vec4 back=vec4(0.); if(y>tide*1.1+110.){ o=back; return; } // past the last wave there is only land
  if(y<-260.&&px.y<80.) { // the wave of the first screen: above it nothing else is worked out
    float W=r.x/k, u=px.x/W*max(1.,W/620.), g=(T-40.)*.22, far=min(300.,W*.5-box[0].z+30.);
    q=max(1.1,1.5/k); e=box[0].w-box[0].y+21.-51.*smoothstep(-box[0].z*.55,far,abs(px.x-box[0].x)-box[0].z)+4.5*sin(u*5.1+2.3+g)+2.2*sin(u*11.3+.6-g*1.4)+.9*sin(u*19.7+1.1+g*2.)+1.2*sin(g*2.6); d=e+px.y; w=2.2+2.6*textureLod(tx,px*.006+3.,max(0.,log2(3.072/k)+2.2)).g;
    if(L<T+.1) back=vec4(.03,.10,.20,1.)*.22*exp(min(d,0.)/9.)*smoothstep(4.,-1.,d); if(d<-q) { o=back; return; } } // the wave's shade on the table behind it
  for(int i=0;i<${MAX};i++) if(box[i].z>0.&&card(px-box[i].xy,box[i],lean[i])<-18.){ o=vec4(.05,.36,.62,1.); return; } // under a card nobody sees the sea: not worked out
  for(int i=0;i<${MAX};i++){ if(box[i].z<=0.)continue; vec2 v=px-box[i].xy; float d=card(v,box[i],lean[i]); if(d>80.)continue; float a=atan(v.y/box[i].w,v.x/box[i].z), n=textureLod(tx,px*.0011+T*.012,max(0.,log2(.5632/k)+2.2)).g-.42, w1=i==0?4.6+1.5*sin(px.x*.047+T*1.1)+1.3*sin(px.y*.071-px.x*.021-T*.8):4.+12.*n+2.*sin(a*14.+T*1.6), f=d-w1;
    foam=max(foam,smoothstep(1.4,-1.4,f)); float b=20.+9.*sin(T*.7+a*3.)+16.*n; foam=max(foam,.55*smoothstep(2.6+4.*n,.6,abs(d-b))*smoothstep(-.02,.06,n+.05*sin(a*9.-T)));
    sh=max(sh,smoothstep(46.,-10.,card(v-vec2(10.,20.),box[i],lean[i]))*.5); }
  vec3 c=sea(tx,px,L,deep); if(px.y<240.) { // the first screen's water: clear and light where it is shallow, deeper blue further out, with the sun glittering on it. No drawn swells (owner, 1 ม.ค.: "ไม่ใช่แบบนั้น แค่ให้ดูสวยๆ")
    float fade=smoothstep(240.,120.,px.y), net=seaLit(tx,px/150.+3.7,T*1.15); c=mix(c,vec3(.36,.84,.97),.50*smoothstep(62.,-34.,px.y)); c=mix(c,vec3(.03,.42,.78),.30*smoothstep(0.,110.,px.y)*fade);
    c+=vec3(.50,.58,.52)*min(pow(net,2.6)*.42,.30)*fade; c=mix(c,min(c,vec3(.80,.97,1.)),fade); vec2 g=px/15.+vec2(0.,T*.05), id=floor(g), h=fract(sin(vec2(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3))))*43758.5453), v=(fract(g)-.25-.5*h)*15.; // one small glint in some of the squares, each in its own time
    float on=step(.86,h.x)*pow(max(0.,sin(T*(.7+h.y)+h.y*40.)),6.)*smoothstep(.25,.75,net), star=exp(-dot(v,v)/1.6)+.55*exp(-abs(v.x)*1.5-abs(v.y)*.38)+.55*exp(-abs(v.y)*1.5-abs(v.x)*.38); c=mix(c,vec3(1.),min(1.,on*star*1.3*fade)); }
  c=mix(c,vec3(.04,.33,.60),sh); c=mix(c,vec3(1.),foam); if(y<-260.){ float a=1.; if(px.y<80.) { // the water lies low and swells up only round the button, over its head (box 0; owner, 1 ม.ค.); one long clear wave stands before the students; through it their table is seen to sink, and nothing ends on a line (owner, 1 ม.ค.)
    float crest=smoothstep(w+3.6,w-1.6,d)*.96*smoothstep(-q,q*1.6,d); // a soft rim of foam
    c=mix(c,vec3(.50,.88,1.),.55*smoothstep(46.,0.,d)); c=mix(c,vec3(1.),crest); a=smoothstep(-q,q,d)*max(mix(.30,1.,smoothstep(0.,min(50.,e-3.),d)),max(crest,foam)); }
    if(L>T+.1) a*=smoothstep(10.,80.,px.y); // the second light begins lower, so the clear part stays as clear
    o=vec4(min(c,1.),1.)*a+back*(1.-a); return; }
  // the lines of foam end 58px before the last wave's rim: further out the three waves are not worked out
  if(y<-70.){ o=vec4(min(c,1.),1.); return; } o=shore(px,y,c,tide,0.,1.); }`;
export function Sea() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { let stop: (() => void) | undefined, t = 0; const run = () => { stop = flow(ref.current!); }; if (!phone()) { run(); return () => stop?.(); } const off = afterLoader(() => { t = window.setTimeout(run, 350); }); return () => { off(); clearTimeout(t); stop?.(); }; }, []); // a phone: painted once the paper has torn; until then its top is one picture (premiere.css)
  return <div ref={ref} className="hh-sea" aria-hidden="true" />;
}
function flow(el: HTMLDivElement): (() => void) | undefined {
    const host = el.parentElement!, pen = document.createElement("canvas"), gl = pen.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    if (!gl) return;
    const pr = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}"], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr); gl.enable(gl.SCISSOR_TEST); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const at = (n: string) => gl.getUniformLocation(pr, n), U = { r: at("r"), k: at("k"), at: at("at"), T: at("T"), L: at("L"), H: at("H"), tide: at("tide"), box: at("box"), lean: at("lean"), rad: at("rad") };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, tex = gl.createTexture(), im = new Image();
    let W = 0, H = 0, tail = 0, now = 0, raf = 0, last = 0, ready = false, dead = false, soft = 1, slow = 0, n = 0, still = 0; const seen = new Set<HTMLCanvasElement>(); let said = false; const told = () => { if (!said) { said = true; el.dataset.up = ""; dispatchEvent(new Event("hh:sea")); } }; // the loader waits for it (Premiere.tsx)
    // A touch screen never runs the sea live: every strip is painted once and becomes a picture (still.ts). The first two, the water in sight of the first screen, are painted twice, with the light in two places, and the second comes and goes over the first (premiere.css).
    const baked = touch(); let todo: HTMLCanvasElement[] = [], old: Element[] = [], bake = 0, turn = 0;
    let slid = -1e9; const slide = () => { slid = performance.now(); }; if (phone()) addEventListener("scroll", slide, { passive: true });
    const next = async () => { bake = 0; const c = todo.shift(), my = turn; if (todo.length < 2) told(); if (!c || dead || gl.isContextLost()) { old.forEach((o) => o.remove()); old = []; return; } paint(c);
      if (c.dataset.b === "2") { const g = c.getContext("2d")!, f = g.createLinearGradient(0, c.height * .35, 0, c.height); f.addColorStop(0, "#0000"); f.addColorStop(1, "#000"); g.globalCompositeOperation = "destination-out"; g.fillStyle = f; g.fillRect(0, 0, c.width, c.height); } // its light goes out downwards, where the strip below has only one
      const i = await picture(c, !c.dataset.b && Number(c.dataset.top) > 0 && Number(c.dataset.top) + Number(c.dataset.h) < H - tail - 280); if (dead || my !== turn) return; if (i) swap(c, i); const on = () => { if (dead || my !== turn) return; if (performance.now() - slid < 180) { setTimeout(on, 90); return; } bake = requestAnimationFrame(next); }; if (phone()) setTimeout(on, 90); else on(); }; // a phone gets air between two strips, and none is painted under a moving thumb
    const paint = (c: HTMLCanvasElement) => {
      c.dataset.at = String(now);
      const top = Number(c.dataset.top), h = Number(c.dataset.h), k = Math.min(devicePixelRatio || 1, baked ? 1.7 : 1.25, (baked ? 2400 : 2000) / W) * soft, w1 = Math.round(W * k), h1 = Math.round(h * k);
      if (c.width !== w1 || c.height !== h1) { c.width = w1; c.height = h1; } const full = Math.round((STRIP + 1) * k); if (pen.width !== w1 || pen.height !== full) { pen.width = w1; pen.height = full; gl.viewport(0, 0, w1, full); } gl.scissor(0, full - h1, w1, h1); // one size for every strip: a new size each time is dear
      gl.uniform2f(U.r, w1, full); gl.uniform1f(U.k, k); gl.uniform2f(U.at, -W / 2, top - LEAD); gl.uniform1f(U.T, baked ? 40 : now); gl.uniform1f(U.L, baked ? (c.dataset.b ? 42.6 : 40) : now); gl.uniform1f(U.H, H - tail - LEAD); gl.uniform1f(U.tide, tail * .36); gl.drawArrays(gl.TRIANGLES, 0, 3); const g = c.getContext("2d")!; g.clearRect(0, 0, w1, h1); g.drawImage(pen, 0, 0);
    };
    const all = (every = false) => { if (!ready || gl.isContextLost()) return; if (baked) { if (every) { todo = [...el.querySelectorAll("canvas")]; cancelAnimationFrame(bake); turn++; next(); } return; } (every ? ([...el.children] as HTMLCanvasElement[]) : seen).forEach(paint); }; // one moment for all strips, or their waves would not meet
    let opened = false; const open = () => { opened = true; sync(); }; addEventListener("hh:opening", open, { once: true }); let moved = 0, sped = 1, keeps = true, rolled = 0, late = 0, prev = 0; const roll = () => { moved = performance.now(); fresh(); }; // while the page moves the water stands still (owner, 2 ม.ค.: a computer lagged too): it travels with the page anyway. Its clock stands still with it, so it goes on without a jump
    if (!baked) addEventListener("scroll", roll, { passive: true });
    // The water has one clock and it never jumps (owner, 3 ม.ค.: "ทุกครั้งที่เลื่อนมันโหลดใหม่"): a strip that comes into sight is painted in that very frame, in the same moment as the strips beside it
    // (it used to show an old picture until the scrolling was over: a line across the sea). A computer that keeps up lets the water run on while the page moves; one that drops frames holds it still then, and it sets off again softly.
    const fresh = (more = 140) => { if (!ready || baked || gl.isContextLost()) return; const top = el.getBoundingClientRect().top; for (const c of el.children as unknown as HTMLCanvasElement[]) { const y = top + Number(c.dataset.top); if (y < innerHeight + more && y + Number(c.dataset.h) > -more && c.dataset.at !== String(now)) paint(c); } };
    let fill = 0; const rest = () => { const c = ([...el.children] as HTMLCanvasElement[]).find((c) => !c.dataset.at); if (dead || !c) return; if (performance.now() - moved > 200) paint(c); fill = window.setTimeout(rest, 120); };
    const tick = (ms: number) => { raf = requestAnimationFrame(tick); const gap = ms - prev, d = ms - last, move = performance.now() - moved < 160; prev = ms;
      if (move && keeps && gap < 400) { rolled++; if (gap > 25) late++; if (rolled >= 30) { if (late > 7) keeps = false; rolled = late = 0; } }
      if (move && !keeps) { sped = 0; last = ms; return; } if (d < 30) return; last = ms; sped += (1 - sped) * .09; now += Math.min(d, 60) / 1000 * sped; fresh(8);
      if (d < 200 && ms - moved > 400 && ++n > 0) { slow += d; if (n === 40) { if (slow / 40 > 42) { keeps = false; if (soft > .45) soft *= .75; } n = slow = 0; } } };
    const sync = () => { const go = !baked && ready && !(document.getElementById("hhL") && !opened) && seen.size > 0 && !document.hidden && !calm; if (go && !raf) { last = prev = performance.now(); raf = requestAnimationFrame(tick); } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; } if (!go) all(); };
    const io = new IntersectionObserver((es) => { es.forEach((e) => { const c = e.target as HTMLCanvasElement; if (e.isIntersecting) seen.add(c); else seen.delete(c); }); sync(); }, { rootMargin: "8px 0px" });
    const lay = () => {
      still = 0; const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; const o = el.getBoundingClientRect(), f = new Float32Array(MAX * 4), lean = new Float32Array(MAX * 2);
      [...document.querySelectorAll(".hs-want"), ...host.querySelectorAll(baked ? ".hh-live-banner" : "[data-float]")].forEach((b, i) => { if (i >= MAX) return; const t = b as HTMLElement; let r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        if (t.className === "hs-want") { r = t.offsetParent!.getBoundingClientRect(); x = r.left + t.offsetLeft + t.offsetWidth / 2; y = r.top + t.offsetTop + t.offsetHeight / 2; } // where the button rests, not where it happens to be while it comes in or is pointed at: the water stayed 24px too low for some (1 ม.ค.)
        let hh = t.offsetHeight / 2; const s = (t.dataset.float || "0 0").split(" ").map(Number); if (w >= 700) lean.set(s.map((v) => v * t.offsetWidth), i * 2); else if (s[0] + s[1]) { hh *= .83; y += (s[0] ? .17 : -.17) * t.offsetHeight / 2; } // in a narrow window the leaning side is above or below: its foam stays under the card
        f.set([x - o.left - w / 2, y - o.top - LEAD, t.offsetWidth / 2, hh], i * 4); });
      gl.uniform4fv(U.box, f); gl.uniform2fv(U.lean, lean); gl.uniform1f(U.rad, w < 700 ? 24 : 34);
      if (w !== W || h !== H) { W = w; H = h; tail = h - LEAD - host.clientHeight; el.dataset.on = ""; io.disconnect(); seen.clear(); const m = 1 + Math.ceil((H - LEAD) / STRIP); // the first strip is only the lead, so nothing more is drawn while the first screen stands still
        if (baked) { old.push(...[...el.children].filter((c) => c.tagName === "IMG")); old.forEach((o) => o.remove()); el.querySelectorAll("canvas[data-b]").forEach((b) => b.remove()); } while (el.children.length > m) el.lastChild!.remove(); while (el.children.length < m) el.append(document.createElement("canvas"));
        [...el.children].forEach((c, i) => { const s = c as HTMLCanvasElement; const y = i ? LEAD + (i - 1) * STRIP : 0, tall = i ? Math.min(STRIP, H - y) : LEAD, more = y + tall < H - tail - 280 ? 1 : 0; s.dataset.top = String(y); s.dataset.h = String(tall + more); s.style.top = y + "px"; s.style.height = tall + more + "px"; // one line over the next strip: a phone's pixels do not fall on whole lines
          if (!baked) io.observe(s); });
        if (baked) { if (!phone()) [...el.children].slice(0, 2).forEach((c, i) => { const b = c.cloneNode() as HTMLCanvasElement; b.dataset.b = String(i + 1); el.append(b); }); el.prepend(...old); }
        if (baked) all(true); else { for (const c of el.children as unknown as HTMLCanvasElement[]) delete c.dataset.at; fresh(); clearTimeout(fill); fill = window.setTimeout(rest, 400); } } // what is in sight at once, the others one by one while nothing else goes on: all twelve in one go held the opening up
      all();
    };
    const ask = () => { if (!still) still = requestAnimationFrame(lay); }, ro = new ResizeObserver(ask);
    im.src = "/hamtercocol/next/home26/world/water.webp";
    im.decode().then(() => { if (dead) return; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); ready = true; now = seaTime(); ro.observe(host); host.querySelectorAll("[data-float]").forEach((b) => ro.observe(b)); lay(); sync(); if (!baked) told(); }).catch(told);
    if (!baked) host.addEventListener("scroll", ask, { capture: true, passive: true }); // the row of camps slides sideways on a phone: its foam goes with it
    document.addEventListener("visibilitychange", sync);
    return () => { dead = true; cancelAnimationFrame(bake); clearTimeout(fill); removeEventListener("scroll", roll); removeEventListener("scroll", slide); removeEventListener("hh:opening", open); cancelAnimationFrame(raf); cancelAnimationFrame(still); ro.disconnect(); io.disconnect(); host.removeEventListener("scroll", ask, true); document.removeEventListener("visibilitychange", sync); el.replaceChildren(); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
}
