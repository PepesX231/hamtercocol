// The first screen: Hamster Hub's own small planet of water, floating in the sky. The students' clips stand on it, and the visitor turns it by hand
// (owner, 30 ธ.ค.: "ไปหา ref เว็บดัง ... เอามา display เท่ ๆ แบบของเรา"; from Messenger one object you remember, from Apple one thing in the middle and air
// round it). Plain WebGL2, no library. Everything is flat and measured on the screen: the hero's half height is 1, x to the right, y up. Three passes:
// what stands on the planet into a small picture (for the water's reflection), sky and planet into a picture of their own (every second frame, coarser on
// a slow device), then that picture with the clips and mascots on top, always at the screen's own sharpness.
const VS = `#version 300 es
in vec2 a; uniform vec4 cam; uniform vec2 res; uniform vec3 p,ux,uy; uniform float mir; uniform vec4 uvr; out vec2 q,uv; out vec3 w;
void main(){ q=a; uv=mix(uvr.xy,uvr.zw,vec2(a.x,1.-a.y)); w=p+ux*(a.x-.5)+uy*a.y; vec3 e=w; e.y*=mir;
  gl_Position=vec4(e.x*cam.x/res.x, ((e.y-cam.y)*cam.x+cam.z*e.z)*res.y+(1.-res.y)*e.z, 0., e.z); }`;
const FULL = `#version 300 es
in vec2 a; out vec2 s; uniform vec2 res; void main(){ s=vec2((a.x*2.-1.)*res.x,(a.y*2.-2.+res.y)/res.y); gl_Position=vec4(a*2.-1.,0.,1.); }`;
const HEAD = `#version 300 es
precision highp float; out vec4 o; uniform float t; uniform vec4 cam; uniform vec2 res;`;
// sky.webp: its clouds keep their shape at the foot of the screen, the blue above them stretches to fill the rest
const SKY = HEAD + `in vec2 s; uniform sampler2D tx; uniform float span,mid,lift; void main(){ float y=s.y+1.-lift, n=span*.4*.42; float v=y<n?y/n*.42:.42+(y-n)/(2.-n)*.58;
  o=vec4(texture(tx,vec2(mid+s.x/span+.006*sin(t*.05),1.-clamp(v,.002,.998))).rgb,1.); o.rgb=mix(o.rgb,vec3(.86,.96,1.),smoothstep(.10,.0,v)); }`;
// The planet. orb = its middle (y) and radius, roll = how far it is turned. foot = what stands on its edge (angle, half angle), ob = what floats on its face.
const PLANET = HEAD + `in vec2 s; uniform sampler2D tx,mirr; uniform vec3 orb; uniform vec2 foot[8]; uniform vec4 ob[2]; uniform vec4 rip[5]; uniform vec4 calm;
vec3 W(vec2 p){ return texture(tx,p).rgb; }
float H(vec2 p){ return texture(tx,p*.11+t*vec2(.006,.011)).g+.6*texture(tx,p*.23+t*vec2(-.013,.008)).g; }
float net(vec2 p){ vec2 d=(vec2(texture(tx,p*.09+t*.008).g,texture(tx,p*.09-t*.009+.5).g)-.5)*.5; p+=d;
  float a=texture(tx,p*.21+t*vec2(.006,.009)).r, b=texture(tx,p*.17+vec2(.37,.11)-t*vec2(.007,.005)).r; return a*.62+b*.62+a*b*1.4; }
void main(){
  vec2 p=s-vec2(0.,orb.x); float R=orb.y, r=length(p), a=atan(p.x,p.y); vec2 dir=p/max(r,.001);
  float edge=R+.0055*sin(a*R*24.+t*1.6)+.0035*sin(a*R*43.-t*2.1), d=edge-r, e=fwidth(r)*.9;
  if(d<-.6*R){ o=vec4(0); return; }
  float air=.50*exp(min(d,0.)/.055)+.22*exp(min(d,0.)/.22); vec4 sky=vec4(vec3(.86,.98,1.)*air,air);
  if(d<-e){ o=sky; return; }
  vec2 u=p/R; float z=sqrt(max(0.,1.-min(1.,dot(u,u)))), cs=cos(orb.z), sn=sin(orb.z); vec2 b=mat2(cs,sn,-sn,cs)*u/(.42+z)*R*2.1; // the water turns with the planet
  float h=H(b), g=.05; vec2 n=vec2(H(b+vec2(g,0.))-h,H(b+vec2(0.,g))-h)/g*.085; float ring=0., foam=0., shade=0.;
  for(int i=0;i<5;i++){ if(rip[i].w<=0.)continue; vec2 v=(s-rip[i].xy)*3.4; float l=length(v),f=rip[i].z*1.5; float k=rip[i].w*exp(-pow((l-f)*2.6,2.))*exp(-rip[i].z*1.1); n+=v/max(l,.05)*sin((l-f)*9.)*k*.5; ring+=k*max(0.,cos((l-f)*9.)); }
  for(int i=0;i<8;i++){ if(foot[i].y<=0.)continue; float w=(abs(a-foot[i].x)-foot[i].y)*R, k=smoothstep(.03,-.01,w); foam+=k*(exp(-pow((d-.012)/.011,2.))*1.1+exp(-pow((d-.046-.010*sin(t*1.3+a*9.))/.009,2.))*.45+exp(-pow((d-.092-.014*sin(t*.9+a*7.))/.011,2.))*.18)*(.5+.7*W(b*.31+t*.01).g); }
  for(int i=0;i<2;i++){ if(ob[i].z<=0.)continue; vec2 v=(s-ob[i].xy)/ob[i].zw; float l=length(v), k=(l-1.)*min(ob[i].z,ob[i].w); foam+=(exp(-pow(k/.014,2.))*.8+exp(-pow((k-.045-.012*sin(t*1.4+float(i)))/.012,2.))*.35)*step(-.035,k); n+=v/max(l,.1)*sin(k*52.-t*2.4)*.03*exp(-max(k,0.)*8.)*step(0.,k);
    shade=max(shade,1.-smoothstep(.8,1.12,length((s-ob[i].xy+vec2(-.03,.035))/(ob[i].zw*1.04))+n.x*.5)); }
  vec2 qd=(s-calm.xy)/calm.zw; float qt=exp(-dot(qd*qd,qd*qd)), m=smoothstep(.25,.8,W(b*.035+t*.0012).b), k=net(b+n*1.5)*(1.-.80*qt); m=mix(m,.8,.7*qt);
  vec3 N=normalize(vec3(u+n*.35,z+.001)); float sun=clamp(dot(N,normalize(vec3(-.45,.75,.62))),0.,1.);
  vec3 c=mix(vec3(.01,.40,.66),vec3(.13,.80,.90),.25+.55*m)*(.62+.55*sun); c=mix(c,vec3(.03,.34,.55),shade*.6);
  c+=vec3(.55,.90,.92)*pow(k,1.2)*(.30+.65*m)*(1.-.6*shade)*(.35+.75*z);
  float D=max(d,0.); vec4 M=vec4(0); for(int i=0;i<5;i++){ float j=float(i)-2.; vec2 q=vec2(0.,orb.x)+dir*(R+D*1.02+j*.004*(1.+D*8.))+n*(.015+.10*min(D,.5)); q=vec2(q.x/res.x,q.y)*.5+.5; M+=texture(mirr,clamp(q,.001,.999))*.2; }
  M.rgb=clamp(mix(vec3(dot(M.rgb,vec3(.3,.6,.1))),M.rgb,1.3),0.,1.)*vec3(.92,1.05,1.12)+vec3(0.,.04,.07)*M.a; float mk=.80*exp(-D*2.1)*(1.-.35*qt); c=c*(1.-M.a*mk)+M.rgb*mk;
  float gl=smoothstep(.62,1.,W(b*vec2(.16,.42)+n*.3+t*vec2(.010,.004)).r)*smoothstep(.45,.75,W(b*.12-t*.01).g); c+=vec3(1.)*gl*.40*(1.-qt);
  c+=vec3(1.)*min(foam,1.)*.62+vec3(.8,1.,1.)*ring*.45; c=mix(c,vec3(.72,.96,1.),.62*pow(1.-z,2.6)*(1.-.7*M.a)); c+=vec3(1.)*.55*exp(-D/.007);
  float f=smoothstep(-e,e,d); o=mix(sky,vec4(c,1.),f); }`;
const SPRITE = HEAD + `in vec2 q,uv; in vec3 w; uniform sampler2D tx; uniform float alpha,wet,sea; uniform vec2 bend; void main(){ vec2 u=uv; u.x+=bend.x*sin(q.y*3.1+t*2.)*q.y; vec4 c=texture(tx,u,-.75);
  if(wet>0.){ float y=w.y-sea-.006*sin(w.x*24.+t*1.7)-.004*sin(w.x*51.-t*2.3); float k=exp(min(y,0.)*18.), e=fwidth(y)*.8; vec4 b=vec4(mix(vec3(.10,.66,.82)*c.a,c.rgb,.62*k),c.a)*k*.92; c.rgb+=vec3(.7,.95,1.)*c.a*.40*exp(-max(y,0.)*95.); c=mix(b,c,smoothstep(-e,e,y)); } o=c*alpha; }`;
// One clip, standing on the planet's edge. sz = its size, foot = the plinth under the picture that follows the round of the planet. A dark edge like the
// mascots' line; the picture is cut to fit round its own point of interest (at). dim = the ones beside the middle step back a little.
const SCREEN = HEAD + `in vec2 q; in vec3 w; uniform sampler2D tx; uniform vec2 sz; uniform vec3 orb; uniform float foot,fit,at,dim;
void main(){ vec2 g=w.xy-vec2(0.,orb.x); float a=atan(g.x,g.y), wl=length(g)-orb.y-.0055*sin(a*orb.y*24.+t*1.6)-.0035*sin(a*orb.y*43.-t*2.1), we=fwidth(wl)*.8; if(wl<-we)discard;
  const float B=.013; vec2 p=vec2(q.x*sz.x,q.y*sz.y-foot); float top=sz.y-foot, e=max(fwidth(p.x),fwidth(p.y))*.75;
  vec2 s=vec2(sz.x-2.*B,top-2.*B), v=(p-B)/s; float d=min(min(p.x,sz.x-p.x),top-p.y), i=min(min(p.x-B,sz.x-B-p.x),min(p.y-B,top-B-p.y)); v=clamp(v,0.,1.);
  float r=s.x/s.y/fit; if(r<1.){ float k=clamp(at-r*.5,0.,1.-r); v.x=v.x*r+k; } else v.y=(v.y-.5)/r+.5; v.y=1.-v.y; vec2 X=dFdx(v),Y=dFdy(v);
  vec3 n=texture(tx,v+X*.125+Y*.375).rgb+texture(tx,v-X*.125-Y*.375).rgb+texture(tx,v+X*.375-Y*.125).rgb+texture(tx,v-X*.375+Y*.125).rgb, f=texture(tx,v+X).rgb+texture(tx,v-X).rgb+texture(tx,v+Y).rgb+texture(tx,v-Y).rgb;
  vec3 c=clamp(n*.25+(n-f)*.09,0.,1.)*(1.-dim); c=mix(vec3(.20,.17,.39),c,smoothstep(-e,e,i)); c+=vec3(.75,.97,1.)*.5*exp(-max(wl,0.)*110.); float k=smoothstep(0.,e*2.,d)*smoothstep(-we,we,wl); o=vec4(c*k,k); }`;

export type Clip = { id: string; title: string; by: string; short?: string; at?: number }; // at = the point of interest across the picture, 0 to 1
export type Pool = { front: () => number; go: (i: number) => void; dragged: () => boolean; run: (on: boolean) => void; pause: (on: boolean) => void; destroy: () => void };
type V3 = [number, number, number];
type Opt = { art: string; clips: Clip[]; videos: HTMLVideoElement[]; keys: HTMLElement[]; calm: boolean; font: string; place: (i: number, r: { x: number; y: number; w: number; h: number; r: number; z: number }) => void; onFront: (i: number) => void; onReady: () => void; hero: HTMLElement };

export function startPool(el: HTMLCanvasElement, opt: Opt): Pool | null {
  const got = el.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!got) return null;
  const gl = got, dead = { v: false };
  // --- programs
  type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation> };
  const make = (vs: string, fs: string): Prog => {
    const p = gl.createProgram()!;
    for (const [k, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) { const s = gl.createShader(k)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(p)!.map((s) => gl.getShaderInfoLog(s)).join("\n") || "link");
    const u: Prog["u"] = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i)!, k = a.name.replace("[0]", ""); u[k] = gl.getUniformLocation(p, a.name)!; }
    return { p, u };
  };
  let P: Record<"sky" | "planet" | "sprite" | "screen", Prog>;
  try { P = { sky: make(FULL, SKY), planet: make(FULL, PLANET), sprite: make(VS, SPRITE), screen: make(VS, SCREEN) }; } catch (e) { console.warn(e); return null; }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  // --- pictures
  type Tex = { t: WebGLTexture; w: number; h: number; ok: boolean };
  const blank = (): Tex => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return { t, w: 1, h: 1, ok: false }; };
  const wait: Promise<void>[] = [];
  const fill = (x: Tex, src: TexImageSource, w: number, h: number, repeat = false, mips = true) => {
    gl.bindTexture(gl.TEXTURE_2D, x.t); if (x.ok && !mips && x.w === w && x.h === h) { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); return; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); const r = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mips) gl.generateMipmap(gl.TEXTURE_2D); x.w = w; x.h = h; x.ok = true;
  };
  const pic = (name: string, repeat = false) => { const x = blank(), im = new Image(); im.src = opt.art + name + ".webp"; wait.push(im.decode().then(() => { if (!dead.v) fill(x, im, im.naturalWidth, im.naturalHeight, repeat); }).catch(() => {})); return x; };
  let tall = false;
  const measure = () => { const r = opt.hero.getBoundingClientRect(); tall = r.width / r.height < .92; };
  measure();
  const T = { sky: pic("sky"), water: pic("water", true), sun: pic("ham-sun"), sun2: pic("ham-sun2"), a1: pic("ham-fly"), b1: pic("ham-star"), tcas: pic("thing-tcas") };
  const films = opt.clips.map((c) => pic(c.id));
  // what we draw ourselves, in the flat colours and dark line of the mascots: stars, balloons, notes. (Never a hamster.)
  const LINE = "#332b63", paint = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; g.lineJoin = g.lineCap = "round"; g.strokeStyle = LINE; f(g); const x = blank(); fill(x, c, w, h); return x; };
  const STAR = paint(256, 256, (g) => {
    g.translate(128, 134); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 47 : 92; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath();
    g.lineWidth = 50; g.stroke(); g.strokeStyle = g.fillStyle = "#ffd43b"; g.lineWidth = 26; g.stroke(); g.fill();
  });
  const balloon = (col: string, lit: string) => paint(256, 512, (g) => { g.lineWidth = 9; g.beginPath(); g.moveTo(128, 262); g.bezierCurveTo(160, 340, 92, 410, 126, 508); g.stroke(); g.beginPath(); g.moveTo(128, 236); g.lineTo(106, 270); g.lineTo(150, 270); g.closePath(); g.fillStyle = col; g.lineWidth = 14; g.stroke(); g.fill(); g.beginPath(); g.ellipse(128, 126, 98, 114, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = lit; g.lineWidth = 17; g.beginPath(); g.ellipse(128, 126, 66, 80, 0, Math.PI * 1.08, Math.PI * 1.40); g.stroke(); });
  const BALL = [balloon("#ff5f57", "#ffc4bd"), balloon("#ffd43b", "#fff4c2")];
  const note = (col: string, two: boolean) => paint(256, 256, (g) => { const draw = (c: string, w: number) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = w; const path = (f: () => void, fill: boolean) => { g.beginPath(); f(); if (fill) g.fill(); g.stroke(); };
    path(() => g.ellipse(two ? 72 : 104, 196, 26, 19, -.35, 0, 7), true); if (two) path(() => g.ellipse(180, 178, 26, 19, -.35, 0, 7), true); g.lineWidth = w + 14; path(() => { if (two) { g.moveTo(96, 188); g.lineTo(96, 74); g.lineTo(204, 54); g.lineTo(204, 170); } else { g.moveTo(128, 188); g.lineTo(128, 56); g.quadraticCurveTo(142, 92, 186, 108); } }, false); }; draw(LINE, 34); draw(col, 8); });
  const NOTES = [note("#ffd43b", true), note("#ff7a6e", false), note("#ffffff", true)];
  // small islands between the clips, so the planet is somewhere: a palm, a tent with a flag, a lighthouse. 400 x 480, water line at 440
  const isle = (f: (g: CanvasRenderingContext2D, shape: (path: () => void, col: string) => void) => void) => paint(400, 480, (g) => {
    const shape = (path: () => void, col: string) => { g.beginPath(); path(); g.closePath(); g.fillStyle = col; g.lineWidth = 15; g.strokeStyle = LINE; g.stroke(); g.fill(); };
    f(g, shape); shape(() => { g.moveTo(24, 480); g.quadraticCurveTo(70, 392, 200, 386); g.quadraticCurveTo(330, 392, 376, 480); }, "#ffe08a"); g.fillStyle = "#6fce73"; g.beginPath(); g.moveTo(92, 416); g.quadraticCurveTo(130, 390, 200, 388); g.quadraticCurveTo(290, 392, 316, 420); g.quadraticCurveTo(262, 408, 232, 424); g.quadraticCurveTo(190, 408, 158, 424); g.quadraticCurveTo(130, 410, 92, 416); g.fill();
  });
  const ISLES = [
    isle((g, shape) => { shape(() => { g.moveTo(186, 410); g.quadraticCurveTo(178, 280, 226, 172); g.lineTo(250, 182); g.quadraticCurveTo(212, 290, 226, 410); }, "#c98a45"); for (const [a, l] of [[-2.95, 150], [-.25, 140], [-2.35, 158], [-.85, 150], [-1.6, 140]]) { const c = Math.cos(a), n = Math.sin(a), x = 238 + c * l, y = 172 + n * l + 62; shape(() => { g.moveTo(238, 176); g.quadraticCurveTo(238 + c * l * .55 - 6, 172 + n * l * .8 - 34, x, y); g.quadraticCurveTo(238 + c * l * .5, 172 + n * l * .6 + 24, 238, 176); }, "#35b86b"); } shape(() => g.arc(226, 186, 15, 0, 7), "#e8743b"); shape(() => g.arc(254, 190, 15, 0, 7), "#e8743b"); }),
    isle((g, shape) => { g.lineWidth = 12; g.beginPath(); g.moveTo(200, 210); g.lineTo(200, 90); g.stroke(); shape(() => { g.moveTo(206, 92); g.quadraticCurveTo(244, 78, 290, 104); g.quadraticCurveTo(250, 120, 206, 144); }, "#ffd43b"); shape(() => { g.moveTo(200, 200); g.lineTo(334, 404); g.lineTo(66, 404); }, "#ff6b5e"); shape(() => { g.moveTo(200, 206); g.lineTo(250, 404); g.lineTo(150, 404); }, "#fff"); shape(() => { g.moveTo(200, 270); g.lineTo(228, 404); g.lineTo(172, 404); }, "#4a3f86"); }),
    isle((g, shape) => { shape(() => { g.moveTo(158, 404); g.lineTo(174, 176); g.lineTo(226, 176); g.lineTo(242, 404); }, "#fff"); g.save(); g.beginPath(); g.moveTo(158, 404); g.lineTo(174, 176); g.lineTo(226, 176); g.lineTo(242, 404); g.closePath(); g.clip(); g.fillStyle = "#ff6b5e"; g.fillRect(100, 214, 200, 44); g.fillRect(100, 304, 200, 44); g.restore(); shape(() => g.rect(158, 156, 84, 22), "#ffc93c"); shape(() => g.rect(176, 108, 48, 46), "#fff4b8"); shape(() => { g.moveTo(200, 62); g.lineTo(240, 108); g.lineTo(160, 108); }, "#ff6b5e"); }),
  ];
  // the names stand on top of the screens like the letters on a cinema: [title, who made it]
  const signs = opt.clips.map(() => [blank(), blank()]), names = () => opt.clips.forEach((f, i) => (tall ? [f.short ?? f.title, " "] : [f.title, f.by]).forEach((w, j) => {
    const c = document.createElement("canvas"), g = c.getContext("2d")!, S = j ? 74 : 104, font = `700 ${S}px ${opt.font}`; g.font = font; const wide = Math.ceil(g.measureText(w).width) + 36; c.width = wide; c.height = 176;
    g.font = font; g.lineJoin = "round"; g.textBaseline = "alphabetic"; g.strokeStyle = LINE; g.lineWidth = S * .25; g.fillStyle = "#fff"; g.strokeText(w, 18, 128); g.fillText(w, 18, 128); fill(signs[i][j], c, wide, 176);
  }));
  wait.push(document.fonts.ready.then(() => { if (!dead.v) names(); }));
  // --- pictures we draw into: the mirror, and sky + water
  const buffer = () => ({ t: gl.createTexture()!, f: gl.createFramebuffer()!, w: 0, h: 0 }), mirror = buffer(), back = buffer();
  const fit2 = (b: typeof back, w: number, h: number) => {
    b.w = Math.max(2, Math.round(w)); b.h = Math.max(2, Math.round(h)); gl.bindTexture(gl.TEXTURE_2D, b.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, b.w, b.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  // --- size
  let was = tall, W = 0, H = 0, asp = 1, q = 1, sharp = 1, fit = 1; // fit = headline and clip share the height of a squarer phone or tablet
  const size = () => {
    measure(); const r = el.getBoundingClientRect(), area = Math.max(1, r.width * r.height), d = Math.min((devicePixelRatio || 1) * sharp, tall ? 2.5 : 2, Math.sqrt((tall ? 2.6e6 : 7e6) / area));
    W = el.width = Math.max(2, Math.round(r.width * d)); H = el.height = Math.max(2, Math.round(r.height * d)); asp = r.width / r.height; fit = Math.min(1, .46 / asp);
    const k = Math.min(1, Math.sqrt((tall ? 1.1e6 : 2.1e6) / (W * H))) * q; fit2(back, W * k, H * k); fit2(mirror, W * k / 2, H * k / 2);
    if (signs[0][0].ok && tall !== was) names(); was = tall; plan(); if (!grab) { turn = goal; speed = 0; } places(); draw(true);
  };
  // --- the planet and what stands on it. turn = which clip is on top (goes on past the last one, the row has no end). n = a place: 0 the top, 1 the next to the right
  let goal = 0, turn = 0, speed = 0, busy = false, rise = opt.calm ? 9 : 0, look = 0, lean = 0, over = -1, grab: { x: number; from: number; moved: boolean; last: number; v: number; ms: number } | null = null; const N = opt.clips.length, front = () => ((goal % N) + N) % N;
  const at0 = opt.clips.map((c) => c.at ?? .5), lit = opt.clips.map(() => 0);
  const G = { y: -2, top: -.24, R: 1.9, w0: 1.2, w1: .7, step: .6 };
  const plan = () => {
    const short = Math.min(1, Math.max(.9, el.clientHeight / 670)); // a low window gives the headline its room
    G.w0 = tall ? 1.68 * asp * fit : Math.min(1.24, asp * .735) * short; G.w1 = G.w0 * (tall ? .62 : .57); G.R = G.w0 * (tall ? 1.48 : 1.82); G.top = tall ? -.16 : -.25;
    G.step = (G.w0 / 2 + G.w1 / 2) / G.R + (tall ? .12 : .065);
  };
  const land = () => { const p = Math.min(1, rise / 2.1), b = p - 1; return 1 + 1.9 * b * b * b + .9 * b * b; }; // it comes up from below, a touch too far, and settles
  const orb = () => ({ y: G.top - G.R - (1 - land()) * 1.7 + (rise > 2.1 ? .006 * Math.sin((now - born) * .8) : 0), R: G.R });
  const spin = () => turn - (1 - Math.min(1, land())) * 2.2; let born = 0;
  const row = () => { const T0 = spin(), out: { i: number; n: number; j: number }[] = [], c = Math.round(T0); for (let j = c - 2; j <= c + 2; j++) if (Math.abs(j - T0) < 2.4) out.push({ i: ((j % N) + N) % N, n: j - T0, j }); return out; };
  // where a clip stands: a = its angle on the planet, w h = its size, foot = how deep its plinth goes to follow the round
  const stand = (i: number, n: number) => { const k = Math.min(1, Math.abs(n)), e = k * k * (3 - 2 * k), w = (G.w0 + (G.w1 - G.w0) * e) * (1 + .05 * lit[i] * k); return { a: n * G.step + look, k, w, h: w * (9 / 16 + (tall ? 0 : .10 * e)), foot: G.R - Math.sqrt(G.R * G.R - w * w / 4) + .012 }; };
  const glide = (dt: number) => { if (grab?.moved) { busy = true; return; } speed += ((goal - turn) * 80 - speed * 15) * dt; turn += speed * dt; busy = Math.abs(goal - turn) + Math.abs(speed) > .0006; if (!busy) { turn = goal; speed = 0; } };
  const places = () => { const seen = new Set<number>(), y0 = G.top - G.R; [-1, 0, 1, 2, -2].map((j) => ({ j: Math.round(turn) + j })).map(({ j }) => ({ i: ((j % N) + N) % N, n: j - turn })).sort((a, b) => Math.abs(a.n) - Math.abs(b.n)).forEach(({ i, n }) => { if (seen.has(i)) return; seen.add(i); const s = stand(i, n), a = s.a - look, m = G.R + s.h / 2, x = Math.sin(a) * m, y = y0 + Math.cos(a) * m; opt.place(i, { x: ((x - s.w / 2) / asp + 1) / 2, y: (1 - y - s.h / 2) / 2, w: s.w / asp / 2, h: s.h / 2, r: a, z: s.k < .5 ? 2 : 1 }); }); };
  // --- drawing
  const M = { tex: 0 }; let now = 0;
  const use = (g: Prog) => { gl.useProgram(g.p); gl.uniform4f(g.u.cam, 1, 0, 0, 0); gl.uniform2f(g.u.res, asp, 1); if (g.u.t) gl.uniform1f(g.u.t, now); if (g.u.mir) gl.uniform1f(g.u.mir, 1); M.tex = 0; return g.u; };
  const tex = (loc: WebGLUniformLocation | undefined, t: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + M.tex); gl.bindTexture(gl.TEXTURE_2D, t); if (loc) gl.uniform1i(loc, M.tex); M.tex++; };
  const quad = (u: Prog["u"], p: V3, ux: V3, uy: V3, uv = [0, 0, 1, 1]) => { gl.uniform3f(u.p, ...p); gl.uniform3f(u.ux, ...ux); gl.uniform3f(u.uy, ...uy); if (u.uvr) gl.uniform4f(u.uvr, uv[0], uv[1], uv[2], uv[3]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  type Pose = { t: Tex; x: number; y: number; h: number; r?: number; a?: number; wet?: number; bend?: number; sq?: number }; // x y = the middle of its foot; wet = 1: it floats, y is the water line
  const sprite = (s: Pose, sink = 0) => {
    if (!s.t.ok) return; const u = use(P.sprite), h = s.h * (s.sq ?? 1), w = s.h * s.t.w / s.t.h / Math.sqrt(s.sq ?? 1), c = Math.cos(s.r ?? 0), n = Math.sin(s.r ?? 0);
    tex(u.tx, s.t.t); gl.uniform1f(u.alpha, s.a ?? 1); gl.uniform1f(u.wet, s.wet ?? 0); gl.uniform1f(u.sea, s.y); gl.uniform2f(u.bend, s.bend ?? 0, 0); quad(u, [s.x + n * sink, s.y - c * sink, 1], [w * c, w * n, 0], [-h * n, h * c, 0]);
  };
  const onEdge = (a: number, up = 0) => { const o = orb(); return { x: Math.sin(a) * (o.R + up), y: o.y + Math.cos(a) * (o.R + up) }; };
  const isles = () => { const T0 = spin(), S = tall ? .20 : .27; for (let j = Math.floor(T0) - 2; j <= Math.floor(T0) + 2; j++) { const n = j + .5 - T0, e = Math.min(1, Math.max(-1, n * 2)), a = (n + e * (G.w0 - G.w1) / 4 / G.R / G.step * (Math.abs(n) <= .5 ? 1 : 1)) * G.step + look, p = onEdge(a, -S * .085); if (Math.abs(a) < 2) sprite({ t: ISLES[((j % N) + N) % N], ...p, h: S, r: -a }); } };
  const stage = (all: boolean) => {
    const o = orb(), stars: Pose[] = []; isles();
    // one that turns away sinks into the water and comes up again on the other side, so the same clip never stands there twice
    for (const { i, n } of row().sort((a, b) => Math.abs(b.n) - Math.abs(a.n))) {
      const s = stand(i, n), away = Math.min(1, Math.max(0, (Math.abs(n) - 1.12) / .6)), low = away * away * (3 - 2 * away) * (s.h + .1), c = Math.cos(s.a), m = Math.sin(s.a), X = (dx: number, up: number): [number, number] => [m * (o.R + up - low) + c * dx, o.y + c * (o.R + up - low) - m * dx], put = (u: Prog["u"], w: number, h: number, dx: number, up: number) => quad(u, [...X(dx, up), 1], [w * c, -w * m, 0], [h * m, h * c, 0]);
      if (away >= 1) continue; const u = use(P.screen); tex(u.tx, films[i].t); gl.uniform2f(u.sz, s.w, s.h + s.foot); gl.uniform3f(u.orb, o.y, o.R, 0); gl.uniform1f(u.foot, s.foot); gl.uniform1f(u.fit, films[i].w / films[i].h); gl.uniform1f(u.at, at0[i]); gl.uniform1f(u.dim, s.k * .16 * (1 - lit[i])); put(u, s.w, s.h + s.foot, 0, -s.foot);
      if (!all) continue; // its name on the top edge; who made it follows once it is in the middle
      const b = Math.max(0, 1 - s.k * 2.5), [t0, t1] = signs[i], S = Math.min(tall ? .13 : .135 - .02 * s.k, s.w * (.98 - .08 * (1 - s.k)) * t0.h / (t0.w + t1.w * b)); let x = -s.w / 2 + .01;
      [t0, t1].forEach((t, j) => { const w = S * t.w / t.h, al = j ? b : 1 - Math.min(1, away * 1.8); if (!t.ok || al <= 0) return; const v = use(P.sprite); tex(v.tx, t.t); gl.uniform1f(v.alpha, al); gl.uniform1f(v.wet, 0); gl.uniform2f(v.bend, 0, 0); put(v, w, S, x + w / 2, s.h - S * .26); x += w; });
      if (s.k < .98) for (const [dx, up, d] of tall ? [[-.005, -.05, .09]] : [[-.03, -.08, .14], [.026, -.20, .075]]) { const [px, py] = X(s.w / 2 + dx, s.h + up); stars.push({ t: STAR, x: px, y: py, h: d, r: -s.a + .12 * Math.sin(now * .9 + dx * 90), a: 1 - s.k }); }
    }
    stars.forEach((s) => sprite(s));
  };
  // --- the mascots and the things. hop = seconds since someone tapped it
  const hop = [9, 9, 9], rip: number[][] = [0, 1, 2, 3, 4].map(() => [0, 0, 9, 0]); let rn = 0;
  const drop = (x: number, z: number, p = 1) => { rip[rn] = [x, z, 0, p]; rn = (rn + 1) % 5; };
  const up = (i: number) => { const a = hop[i]; return a < .9 ? Math.sin(a / .9 * Math.PI) : 0; };
  // A flier floats about like a balloon. It never turns over (review 30 ธ.ค.: the spinning looked cheap).
  const flier = (i: number, t: number) => {
    const E = tall, home = i ? (E ? [.68, .485] : [.865, .66]) : (E ? [-.70, .445] : [-.865, .66]), sway = E ? .03 : .022;
    return { x: (home[0] + sway * Math.sin(t * (i ? .21 : .26) + i * 2) + .01 * Math.sin(t * 1.3 + i)) * asp, y: home[1] + .016 * Math.sin(t * .75 + i * 2.6), r: .13 * Math.sin(t * .62 + i * 2), h: E ? .135 : .19, sq: 1 + .02 * Math.sin(t * 1.5 + i) };
  };
  const cast = () => { const t = now, E = tall, dy = orb().y + G.R - G.top; return { sun: { x: (E ? -.32 * Math.max(1, asp / .46 * .9) : -.80) + .02 * Math.sin(t * .17), y: (E ? -.365 : -.72) + dy + .006 * Math.sin(t * 1.1), r: .045 * Math.sin(t * .8), w: E ? .28 : .40 }, buoy: { x: E ? .37 * Math.max(1, asp / .46 * .9) : .82, y: (E ? -.38 : -.74) + dy + .006 * Math.sin(t * .7), h: E ? .16 : .24 }, fly: [flier(0, t), flier(1, t)] }; };
  type Cast = ReturnType<typeof cast>;
  const mid = (t: Tex, x: number, y: number, h: number, r: number, o: Partial<Pose> = {}) => sprite({ t, x: x + h / 2 * Math.sin(r), y: y - h / 2 * Math.cos(r), h, r, ...o });
  const sun = (c: Cast) => { const p = c.sun, h = p.w * T.sun.h / T.sun.w, laugh = hop[0] < 1.4 || now % 13 > 9.5; sprite({ t: laugh && T.sun2.ok ? T.sun2 : T.sun, x: p.x, y: p.y + up(0) * .06, h, r: p.r, wet: 1, bend: .004, sq: 1 + .012 * Math.sin(now * 1.6) + (hop[0] < .9 ? .06 * Math.cos(hop[0] * 8) : 0) }, h * .16); };
  const flies = (c: Cast, i: number) => { const p = c.fly[i], y = p.y + up(i + 1) * .08, f = i ? -1 : 1; sprite({ t: BALL[i], x: p.x + f * p.h * .40, y: y + p.h * .12, h: p.h * 1.12, r: p.r * .5 - f * .06, bend: .012 }); mid(i ? T.b1 : T.a1, p.x, y, p.h, p.r, { sq: p.sq, bend: .010 }); };
  // a tune from the one in the swim ring (review 30 ธ.ค.: notes running out of it, "ให้ดูแล้วมีความสุข")
  const tune = (c: Cast) => { const s = c.sun; for (let i = 0; i < 3; i++) { const p = opt.calm ? .3 + i * .2 : (now * .16 + i / 3) % 1; sprite({ t: NOTES[i], x: s.x + s.w * (.30 + .40 * p + .05 * Math.sin(p * 9 + i)), y: s.y + s.w * (.40 + .16 * p), h: s.w * (.15 + .05 * p), r: .22 * Math.sin(p * 8 + i * 2), a: Math.min(1, p * 7, (1 - p) * 4) }); } };
  const into = (b: { f: WebGLFramebuffer | null; w: number; h: number }) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
  const draw = (all: boolean) => {
    if (!W || dead.v) return; const c = cast();
    if (all) {
      into(mirror); stage(false);
      into(back); { const u = use(P.sky); tex(u.tx, T.sky.t); gl.uniform1f(u.span, Math.max(asp * 2.02, 2.6)); gl.uniform1f(u.mid, tall ? .22 : .5); gl.uniform1f(u.lift, tall ? .72 : .46); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      const u = use(P.planet), o = orb(), foot: number[] = []; tex(u.tx, T.water.t); tex(u.mirr, mirror.t); gl.uniform3f(u.orb, o.y, o.R, spin() * G.step - look);
      for (const { i, n } of row()) { const s = stand(i, n); if (foot.length < 16 && Math.abs(n) < 1.6) foot.push(s.a, Math.asin(s.w / 2 / G.R)); } while (foot.length < 16) foot.push(0, 0);
      gl.uniform2fv(u.foot, foot); gl.uniform4fv(u.ob, [c.sun.x, c.sun.y, c.sun.w * .47, c.sun.w * .17, c.buoy.x, c.buoy.y, c.buoy.h * .30, c.buoy.h * .11]); gl.uniform4fv(u.rip, rip.flat()); gl.uniform4f(u.calm, 0, tall ? -.56 : -.56, tall ? .36 : .50, tall ? .20 : .16); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    into({ f: null, w: W, h: H }); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, back.f); gl.blitFramebuffer(0, 0, back.w, back.h, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    stage(true); flies(c, 0); flies(c, 1); sprite({ t: T.tcas, x: c.buoy.x, y: c.buoy.y, h: c.buoy.h, r: .07 * Math.sin(now * .85), wet: 1 }, c.buoy.h * .13); sun(c); tune(c);
  };
  // --- films: a new picture is copied only when the video has one
  const fresh = opt.videos.map(() => false); const has = "requestVideoFrameCallback" in HTMLVideoElement.prototype;
  opt.videos.forEach((v, i) => { if (!has) return; const f = () => { if (dead.v) return; fresh[i] = true; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); });
  const film = () => opt.videos.forEach((v, i) => { if (v.readyState < 2 || v.paused || (has && !fresh[i])) return; fresh[i] = false; fill(films[i], v, v.videoWidth, v.videoHeight, false, false); });
  // --- clock. If the device cannot keep up, only the sky and water get coarser; the clips and mascots stay sharp until nothing else is left to give
  let raf = 0, last = 0, on = false, held = false, slow = 0, count = -40, beat = 0;
  const tick = (ms: number) => {
    raf = requestAnimationFrame(tick); const dt = Math.min(.05, (ms - last) / 1000 || .016), real = ms - last; last = ms; now += dt;
    if (real < 200 && ++count > 0) { slow += real; if (count === 50) { if (slow / 50 > 24) { if (q > .5) { q = Math.max(.5, q * .8); size(); } else if (sharp > .7) { sharp = .7; size(); } } slow = count = 0; } }
    if (rise < 9) { rise += dt; if (rise > 1.25) shown(); if (rise < 2.1) born = now; }
    if (busy) { glide(dt); places(); }
    look += (lean - look) * Math.min(1, dt * 3); lit.forEach((v, i) => { lit[i] = v + ((over === i ? 1 : 0) - v) * Math.min(1, dt * 8); });
    hop.forEach((a, i) => { if (a < 2) { hop[i] = a + dt; if (a < .9 && hop[i] >= .9 && !i) { const c = cast(); drop(c.sun.x, c.sun.y, 1.4); } } }); rip.forEach((r) => { r[2] += dt; if (r[2] > 4) r[3] = 0; });
    film(); draw(++beat % 2 === 1 || busy || rise < 2.2 || real > 30);
  };
  const shown = () => opt.hero.toggleAttribute("data-up", true); if (opt.calm) shown(); // the words come once the planet is there
  const set = () => { if (held || (!on && raf)) shown(); const go = on && !held && !opt.calm && !dead.v; if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; } };
  // --- touch: take hold of the planet and turn it; ripples under the finger, a hop for a tapped mascot
  const at = (e: PointerEvent) => { const r = opt.hero.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width * 2 - 1) * asp, y: 1 - (e.clientY - r.top) / r.height * 2 }; };
  const reach = () => (G.R + G.w0 * .25) * G.step; let dragged = false;
  const tapped = (e: PointerEvent) => {
    dragged = false; if (e.button || (e.target as Element).closest?.("dialog,.hs-pause")) return; const s = at(e); grab = { x: s.x, from: turn, moved: false, last: s.x, v: 0, ms: e.timeStamp }; if (!raf) return;
    const c = cast(), o = orb(); if (Math.hypot(s.x, s.y - o.y) < o.R - .02) drop(s.x, s.y, .8);
    [[c.sun.x, c.sun.y + .1, tall ? .13 : .2], ...c.fly.map((p) => [p.x, p.y, tall ? .1 : .14])].forEach(([x, y, d], i) => { if (Math.hypot(x - s.x, y - s.y) < d && hop[i] > .9) hop[i] = 0; });
  };
  const moved = (e: PointerEvent) => {
    const s = at(e); if (e.pointerType === "mouse") { lean = -s.x / asp * .03; const b = (e.target as Element).closest?.(".hs-clip"); over = b ? opt.keys.indexOf(b as HTMLElement) : -1; }
    if (!grab) return; if (!grab.moved && Math.abs(s.x - grab.x) > .022) { grab.moved = dragged = true; grab.x = s.x; opt.hero.toggleAttribute("data-grab", true); } if (!grab.moved) return;
    const ms = Math.max(1, e.timeStamp - grab.ms); grab.v = grab.v * .6 + (s.x - grab.last) / ms * 1000 * .4; grab.last = s.x; grab.ms = e.timeStamp; if (raf) { turn = grab.from - (s.x - grab.x) / reach(); busy = true; }
  };
  const let_go = (e: PointerEvent) => {
    const g = grab; grab = null; opt.hero.removeAttribute("data-grab"); if (!g?.moved) return; const v = e.timeStamp - g.ms > 90 ? 0 : -g.v / reach(), to = raf ? turn + Math.max(-1.2, Math.min(1.2, v * .22)) : g.from - (g.last - g.x) / reach() * 2.2;
    const old = front(), home = Math.round(g.from), by = to - g.from; goal = Math.max(home - 2, Math.min(home + 2, Math.round(to))); if (goal === home && Math.abs(by) > .14) goal += Math.sign(by); // a short swipe is enough
    speed = v; busy = true; if (front() !== old) opt.onFront(front()); if (!raf) { turn = goal; places(); draw(true); }
  };
  const left = () => { lean = 0; over = -1; };
  const hear: [EventTarget, string, (e: never) => void][] = [[opt.hero, "pointerdown", tapped], [opt.hero, "pointerleave", left], [window, "pointermove", moved], [window, "pointerup", let_go], [window, "pointercancel", let_go]];
  hear.forEach(([o, k, f]) => o.addEventListener(k, f as EventListener, { passive: true }));
  const ro = new ResizeObserver(size); ro.observe(el);
  Promise.all(wait).then(() => { if (dead.v) return; draw(true); opt.onReady(); });
  return {
    front, dragged: () => dragged, go: (i) => { let d = (((i - goal) % N) + N) % N; if (!d) return; if (d > N / 2) d -= N; goal += d; opt.onFront(front()); if (raf) busy = true; else { turn = goal; places(); draw(true); } },
    run: (v) => { on = v; set(); }, pause: (v) => { held = v; set(); },
    destroy: () => { dead.v = true; cancelAnimationFrame(raf); ro.disconnect(); hear.forEach(([o, k, f]) => o.removeEventListener(k, f as EventListener)); },
  };
}
