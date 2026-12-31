// The first screen as one live scene. This is the sea พี่อุ๋ย reviewed on 30 ธ.ค. ("ปรับแค่นิดเดียวมันก็จะเลิกสล็อปแล้ว"), with only that review's points changed: the clips stand
// in the water with a rounded edge in the mascots' own dark line and a star, the side ones are twice as big, one each side; the fliers hold balloons and never turn over; notes run out of the
// swim ring; no words on the clips. Pressing a side clip: they dive, and come up again in their new places (owner, 31 ธ.ค.).
// Plain WebGL2, no library. Three passes: the world upside down into a small picture (the reflection), sky and water into a picture of their own (coarser on a slow device), then that
// picture with the clips and mascots on top, always sharp. Units: the hero's half height is 1 on screen; the water is the plane y = 0, z goes away from us.
import { SEA, seaTime } from "./sea";
const HAZE = "vec3(.86,.96,1.)"; // same colour as the last row of sky.webp, so sea and sky meet without a line
const VS = `#version 300 es
in vec2 a; uniform vec4 cam; uniform vec2 res; uniform vec3 p,ux,uy; uniform float mir; uniform vec4 uvr; out vec2 q,uv; out vec3 w;
void main(){ q=a; uv=mix(uvr.xy,uvr.zw,vec2(a.x,1.-a.y)); w=p+ux*(a.x-.5)+uy*a.y; vec3 e=w; e.y*=mir;
  gl_Position=vec4(e.x*cam.x/res.x, ((e.y-cam.y)*cam.x+cam.z*e.z)*res.y+(1.-res.y)*e.z, 0., e.z); }`;
const FULL = `#version 300 es
in vec2 a; out vec2 s; uniform vec2 res; void main(){ s=vec2((a.x*2.-1.)*res.x,(a.y*2.-2.+res.y)/res.y); gl_Position=vec4(a*2.-1.,0.,1.); }`;
const HEAD = `#version 300 es
precision highp float; out vec4 o; uniform float t; uniform vec4 cam; uniform vec2 res;`;
const SKY = HEAD + `in vec2 s; uniform sampler2D tx; uniform float mir,span,mid; void main(){ float y=(s.y-cam.z)*mir; float v=clamp(y/(1.-cam.z)*.94,0.,.999);
  float x=mid+s.x/span+.006*sin(t*.05); o=vec4(texture(tx,vec2(x,1.-v)).rgb,1.); if(y<0.){ if(mir>0.)discard; o=vec4(${HAZE},1.); } }`;
const WATER = HEAD + `in vec2 s; uniform sampler2D tx,mirr; uniform vec4 ob[6]; uniform vec4 rip[5]; uniform vec4 calm; uniform vec2 page;
${SEA}
vec3 W(vec2 p){ return texture(tx,p).rgb; }
float H(vec2 p){ return texture(tx,p*.11+t*vec2(.006,.011)).g+.6*texture(tx,p*.23+t*vec2(-.013,.008)).g; }
float net(vec2 p){ vec2 d=(vec2(texture(tx,p*.09+t*.008).g,texture(tx,p*.09-t*.009+.5).g)-.5)*.5; p+=d;
  float a=texture(tx,p*.21+t*vec2(.006,.009)).r, b=texture(tx,p*.17+vec2(.37,.11)-t*vec2(.007,.005)).r; return a*.62+b*.62+a*b*1.4; }
void main(){
  if(s.y>cam.z){ o=vec4(0); return; }
  {
    float z=cam.x*cam.y/(cam.z-s.y); vec2 P=vec2(s.x*z/cam.x,z); float far=1.-exp(-max(z-6.,0.)*.055), near=1.-far;
    float e=.05+z*.006, h=H(P); vec2 n=vec2(H(P+vec2(e,0.))-h,H(P+vec2(0.,e))-h)/e*.085*near; float ring=0.;
    for(int i=0;i<5;i++){ if(rip[i].w<=0.)continue; vec2 d=P-rip[i].xy; float l=length(d),f=rip[i].z*1.5; float g=rip[i].w*exp(-pow((l-f)*2.6,2.))*exp(-rip[i].z*1.1); n+=d/max(l,.05)*sin((l-f)*9.)*g*.5; ring+=g*max(0.,cos((l-f)*9.)); }
    float foam=0., shade=0.;
    for(int i=0;i<6;i++){ vec4 b=ob[i]; if(b.z<=0.)continue; vec2 d=(P-b.xy)/b.zw; float l=length(d); float m=min(b.z,b.w);
      float k=(l-1.)*m; foam+=(exp(-pow(k/.05,2.))*.8+exp(-pow((k-.16-.05*sin(t*1.4+float(i)))/.045,2.))*.35)*step(-.12,k)*(.55+.6*W(P*.31+t*.01).g);
      n+=d/max(l,.1)*sin(k*15.-t*2.4)*.03*exp(-max(k,0.)*2.2)*step(0.,k);
      vec2 c=(P-b.xy+vec2(-.42,.62))/(b.zw*1.05+.06); shade=max(shade,1.-smoothstep(.82,1.12,length(c)+n.x*.5)); }
    vec3 V=normalize(vec3(P.x,cam.y,-P.y)); float cs=cam.y/length(vec3(P.x,cam.y,z));
    vec2 B=P+vec2(P.x,z)/z*(.55)+n*1.5;                                   // where the look goes through the surface to the floor
    float m=smoothstep(.25,.8,W(P*.035+t*.0012).b), k=net(B);
    vec2 qd=(s-calm.xy)/calm.zw; float qt=exp(-dot(qd*qd,qd*qd)); k*=1.-.80*qt; m=mix(m,1.15,.7*qt);
    vec3 deep=vec3(.02,.50,.68), light=vec3(.20,.83,.90), c=mix(deep,light,.30+.62*m);
    c=mix(c,vec3(.03,.36,.55),shade*.62); float cw=1.-.62*shade;
    c+=vec3(.62,.92,.90)*pow(k,1.15)*cw*(.45+.75*m)*near;
    vec2 r=vec2(s.x/res.x*.5+.5,((s.y*res.y+1.-res.y)*.5+.5))+vec2(n.x*.16,n.y*.30)*(.4+.6*near);
    vec3 R=vec3(0.); for(int i=0;i<5;i++){ float j=float(i)-2.; R+=texture(mirr,clamp(r+vec2(j*.0016,j*.0085*(.5+near)),.001,.999)).rgb*.2; } R=max(R,vec3(.10,.42,.58)*.9); float fr=.05+.95*pow(1.-clamp(cs+n.y*.4,0.,1.),4.2);
    c=mix(c,R,clamp(fr*.78*(1.-.6*qt),0.,1.));
    float gl=smoothstep(.62,1.,W(P*vec2(.16,.42)+n*.3+t*vec2(.010,.004)).r)*smoothstep(.45,.75,W(P*.12-t*.01).g); c+=vec3(1.)*gl*.42*near*(1.-qt);
    c+=vec3(1.)*min(foam,1.)*.55*near+vec3(.8,1.,1.)*ring*.5;
    c=mix(c,${HAZE},smoothstep(.0,1.,far)*smoothstep(7.,34.,z));
    c=mix(sea(tx,vec2(s.x,-(s.y+1.))*page.x,page.y,0.),c,smoothstep(-1.,-.62,s.y)); o=vec4(c,1.); } }`;
const SPRITE = HEAD + `in vec2 q,uv; in vec3 w; uniform sampler2D tx; uniform float alpha,mir,wet; uniform vec2 bend; void main(){ vec2 u=uv; u.x+=bend.x*sin(q.y*3.1+t*2.)*q.y; vec4 c=texture(tx,u,-.75);
  if(wet>0.){ float y=w.y-.018*sin(w.x*7.+t*1.7)-.010*sin(w.x*15.-t*2.3); if(mir<0.){ if(y<0.)discard; } else { float k=exp(min(y,0.)*5.5), e=fwidth(y)*.8; vec4 b=vec4(mix(vec3(.12,.70,.82)*c.a,c.rgb,.62*k),c.a)*k*.92; c.rgb+=vec3(.7,.95,1.)*c.a*.40*exp(-max(y,0.)*30.); c=mix(b,c,smoothstep(-e,e,y)); } } o=c*alpha; }`;
// box = its size; dim = 1 beside the middle (closer in, without the captions at its foot). Rounded, a dark line round it, and what is under the water line fades away into the blue.
const SCREEN = HEAD + `in vec2 q,uv; in vec3 w; uniform sampler2D tx; uniform float mir,fit,dim; uniform vec2 box; void main(){ float y=w.y-.030*sin(w.x*3.1+t*1.5)-.016*sin(w.x*7.3-t*2.2); if(mir<0.&&w.y<0.)discard; vec2 v=q; float a=box.x/box.y/fit;
  if(dim>.5)v=vec2((v.x-.5)*.82+.5,.18+v.y*.82); if(a>1.)v.y=(v.y-.5)/a+.5; else v.x=(v.x-.5)*a+.5;
  v.y=1.-v.y; vec2 X=dFdx(v),Y=dFdy(v); vec3 n=texture(tx,v+X*.125+Y*.375).rgb+texture(tx,v-X*.125-Y*.375).rgb+texture(tx,v+X*.375-Y*.125).rgb+texture(tx,v-X*.375+Y*.125).rgb;
  vec3 f=texture(tx,v+X).rgb+texture(tx,v-X).rgb+texture(tx,v+Y).rgb+texture(tx,v-Y).rgb; vec3 c=clamp(n*.25+(n-f)*.09,0.,1.); vec2 P=(q-.5)*box, b=box*.5-.20, g=abs(P)-b; float d=length(max(g,0.))+min(max(g.x,g.y),0.)-.20, e=fwidth(d), k=smoothstep(e*.6,-e*.6,d);
  c=mix(c,vec3(.200,.169,.388),smoothstep(-.062-e*.6,-.062+e*.6,d)); if(mir>0.){ float u=exp(min(y,0.)*6.), h=fwidth(y)*.8, on=smoothstep(-h,h,y); c=mix(mix(vec3(.10,.68,.80),c,.60*u),c+vec3(.35,.5,.5)*exp(-max(y,0.)*16.),on); k*=mix(u*.90,1.,on); } o=vec4(c*k,k); }`;
const GLOW = HEAD + `in vec2 q; in vec3 w; uniform vec4 box; uniform float mir,amp; void main(){ if(w.y<0.){o=vec4(0);return;} vec2 P=(q-.5)*box.xy; vec2 d=abs(P)-box.zw; float l=length(max(d,0.))+min(max(d.x,d.y),0.);
  float br=.88+.12*sin(t*.9); float g=.62*exp(-max(l,0.)*4.6)+.24*exp(-max(l,0.)*1.5); g*=smoothstep(1.,.55,max(abs(q.x-.5),abs(q.y-.5))*2.);
  float up=max(P.y-box.w*.2,0.); float ang=P.x/(up*.55+box.z); float ray=(.5+.5*sin(ang*9.+t*.16))*(.5+.5*sin(ang*17.-t*.11)); ray*=exp(-ang*ang*2.2)*exp(-max(P.y-box.w,0.)*.75)*step(box.w,P.y)*.26;
  o=vec4(vec3(1.,.90,.60)*(g+ray)*br*amp,0.); }`;
const MIST = HEAD + `in vec2 q; in vec3 w; uniform sampler2D tx; uniform float seed,alpha; void main(){ vec2 p=vec2(w.x*.035+seed,q.y*.16+seed); float n=texture(tx,p+vec2(t*.0035,0.)).b*.6+texture(tx,p*2.3-vec2(t*.006,.0)).g*.55;
  float a=smoothstep(.42,.95,n)*smoothstep(0.,.35,q.y)*smoothstep(1.,.35,q.y)*smoothstep(0.,.15,q.x)*smoothstep(1.,.85,q.x)*alpha; o=vec4(vec3(.95,.99,1.)*a,a); }`;

export type Clip = { id: string; title: string; by: string; short?: string; kind?: string; at?: number }; // at = the point of interest across the picture, 0 to 1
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
  let P: Record<"sky" | "water" | "sprite" | "screen" | "glow" | "mist", Prog>;
  try { P = { sky: make(FULL, SKY), water: make(FULL, WATER), sprite: make(VS, SPRITE), screen: make(VS, SCREEN), glow: make(VS, GLOW), mist: make(VS, MIST) }; } catch (e) { console.warn(e); return null; }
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
  // PAW = where on the picture the string goes through the hand; it ends in a small loop round the paw
  const BW = 300, BH = 640, PAW = [150, 580], balloon = (col: string, dark: string, lit: string) => paint(BW, BH, (g) => {
    const INK = "#4a2b55"; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(150, 290); g.bezierCurveTo(158, 380, 142, 480, PAW[0], PAW[1]); g.stroke(); g.lineWidth = 7; g.beginPath(); g.ellipse(PAW[0], PAW[1] + 9, 8, 11, 0, 0, 7); g.stroke();
    const body = () => { g.beginPath(); g.moveTo(150, 278); g.bezierCurveTo(60, 236, 22, 176, 22, 128); g.bezierCurveTo(22, 58, 78, 16, 150, 16); g.bezierCurveTo(222, 16, 278, 58, 278, 128); g.bezierCurveTo(278, 176, 240, 236, 150, 278); g.closePath(); };
    g.beginPath(); g.moveTo(150, 268); g.lineTo(126, 304); g.quadraticCurveTo(150, 294, 174, 304); g.closePath(); g.fillStyle = dark; g.lineWidth = 16; g.stroke(); g.fill();
    body(); g.lineWidth = 18; g.stroke(); g.fillStyle = col; g.fill(); g.save(); body(); g.clip(); g.fillStyle = dark; g.beginPath(); g.moveTo(300, 60); g.bezierCurveTo(262, 190, 190, 236, 96, 246); g.lineTo(150, 300); g.lineTo(300, 300); g.closePath(); g.fill(); g.restore();
    g.fillStyle = lit; g.save(); g.translate(92, 88); g.rotate(-.62); g.beginPath(); g.ellipse(0, 0, 34, 17, 0, 0, 7); g.fill(); g.restore(); g.beginPath(); g.arc(62, 134, 8, 0, 7); g.fill();
  });
  const BALL = [balloon("#ff6f6a", "#ee4f5a", "#ffe3df"), balloon("#ffd24a", "#f7b52c", "#fff8dc")];
  const note = (col: string, two: boolean) => paint(256, 256, (g) => { const draw = (c: string, w: number) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = w; const path = (f: () => void, fill: boolean) => { g.beginPath(); f(); if (fill) g.fill(); g.stroke(); };
    path(() => g.ellipse(two ? 72 : 104, 196, 26, 19, -.35, 0, 7), true); if (two) path(() => g.ellipse(180, 178, 26, 19, -.35, 0, 7), true); g.lineWidth = w + 14; path(() => { if (two) { g.moveTo(96, 188); g.lineTo(96, 74); g.lineTo(204, 54); g.lineTo(204, 170); } else { g.moveTo(128, 188); g.lineTo(128, 56); g.quadraticCurveTo(142, 92, 186, 108); } }, false); }; draw(LINE, 34); draw(col, 8); });
  const NOTES = [note("#ffd43b", true), note("#ff7a6e", false), note("#ffffff", true)];
  // a play sign, in the same hand as the star
  const PLAY = paint(256, 256, (g) => { const tri = () => { g.beginPath(); g.moveTo(88, 62); g.lineTo(200, 128); g.lineTo(88, 194); g.closePath(); }; tri(); g.lineWidth = 58; g.stroke(); g.strokeStyle = g.fillStyle = "#fff"; g.lineWidth = 32; g.stroke(); g.fill(); });
  // --- pictures we draw into: the mirror, and sky + water
  const buffer = () => ({ t: gl.createTexture()!, f: gl.createFramebuffer()!, w: 0, h: 0 }), mirror = buffer(), back = buffer();
  const fit2 = (b: typeof back, w: number, h: number) => {
    b.w = Math.max(2, Math.round(w)); b.h = Math.max(2, Math.round(h)); gl.bindTexture(gl.TEXTURE_2D, b.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, b.w, b.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  // --- size and camera
  let W = 0, H = 0, asp = 1, q = 1, sharp = 1, fit = 1; // fit = headline and clip share the height of a squarer phone or tablet
  const cam = { f: 1.4, h: 1.52, y: .02 };
  const size = () => {
    measure(); const r = el.getBoundingClientRect(), area = Math.max(1, r.width * r.height), d = Math.min((devicePixelRatio || 1) * sharp, tall ? 2.5 : 2, Math.sqrt((tall ? 2.6e6 : 7e6) / area));
    W = el.width = Math.max(2, Math.round(r.width * d)); H = el.height = Math.max(2, Math.round(r.height * d)); asp = r.width / r.height; fit = Math.min(1, .46 / asp);
    if (tall) { cam.h = 1.12; cam.y = .06; } else { cam.h = 1.52; cam.y = .02; }
    const k = Math.min(1, Math.sqrt((tall ? 1.1e6 : 2.1e6) / (W * H))) * q; fit2(back, W * k, H * k); fit2(mirror, W * k / 2, H * k / 2);
    places(); draw(true);
  };
  // --- the clips: a big one in the middle, one smaller on each side. goal = which is in the middle. All of them stand in the water.
  let goal = 0, rise = opt.calm ? 9 : 0, over = -1; const N = opt.clips.length, slot = (i: number, g = goal) => { const d = (((i - g) % N) + N) % N; return d > N / 2 ? d - N : d; }, front = () => goal, lit = opt.clips.map(() => 0);
  // sizes on the screen: w = width, x = middle, r = tilt, k = how far from the middle one, z = depth
  const step = (n: number) => {
    const w0 = tall ? 1.52 * asp * fit : Math.min(1.44, asp * .88), w1 = tall ? w0 * .74 : Math.min(w0 * .60, asp - w0 / 2 - .01); if (!n) return { w: w0, x: 0, r: 0, k: 0, z: 6 };
    return { w: w1, x: n * (w0 / 2 + w1 / 2 - (tall ? .02 : .03)), r: -n * .035, k: 1, z: 6.7 };
  };
  // to bring another one to the middle they dive where they are and come up where they belong; the new middle one a little later, as the big moment. t = seconds since the press
  const dive = opt.clips.map(() => ({ from: 0, t: 9 })), DOWN = .42, UP = .62, wait1 = (i: number) => (slot(i) ? 0 : .10);
  const ease = (a: number, b: number, v: number) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  const out = (k: number) => { const b = Math.min(1, Math.max(0, k)) - 1; return 1 + 2.2 * b * b * b + 1.2 * b * b; }; // comes up a touch too far, and settles
  const busy = () => rise < 2.4 || dive.some((d) => d.t < 1.4);
  const shape = (i: number, t: number) => {
    const d = dive[i], lag = d.t - DOWN - wait1(i), low = lag < 0, n = low ? d.from : slot(i), c = step(n), u = c.z / cam.f, w = c.w * u * (1 + .03 * lit[i] * c.k), h = w * 9 / 16;
    const sink = Math.max(low ? ease(0, DOWN, d.t) : 1 - out(lag / UP), 1 - out((rise - (n ? .75 : .30)) / .95));
    return { i, n, k: c.k, sink, x: c.x * u, y: h / 2 - h * .055 + .05 * Math.sin(t * .8 + i * 2.1) + .10 * lit[i] * c.k - sink * h * 1.10, z: c.z, w, h, roll: c.r + .008 * Math.sin(t * .6 + i * 1.7) + sink * (n ? n * .10 : .05) }; // y = middle
  };
  const pt = (x: number, y: number, z: number) => ({ x: x * cam.f / z, y: cam.y + (y - cam.h) * cam.f / z });
  const places = () => { for (let i = 0; i < N; i++) { const c = step(slot(i)), u = c.z / cam.f, w = c.w * u, h = w * 9 / 16, a = pt(c.x * u - w / 2, 0, c.z), b = pt(c.x * u + w / 2, h * .945, c.z); opt.place(i, { x: (a.x / asp + 1) / 2, y: (1 - b.y) / 2, w: (b.x - a.x) / asp / 2, h: (b.y - a.y) / 2, r: 0, z: c.k ? 1 : 2 }); } };
  // --- drawing
  const M = { tex: 0 }; let now = 0, mir = 1;
  const use = (g: Prog) => { gl.useProgram(g.p); gl.uniform4f(g.u.cam, cam.f, cam.h, cam.y, 0); gl.uniform2f(g.u.res, asp, 1); if (g.u.t) gl.uniform1f(g.u.t, now); if (g.u.mir) gl.uniform1f(g.u.mir, mir); M.tex = 0; return g.u; };
  const tex = (loc: WebGLUniformLocation | undefined, t: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + M.tex); gl.bindTexture(gl.TEXTURE_2D, t); if (loc) gl.uniform1i(loc, M.tex); M.tex++; };
  const quad = (u: Prog["u"], p: V3, ux: V3, uy: V3, uv = [0, 0, 1, 1]) => { gl.uniform3f(u.p, ...p); gl.uniform3f(u.ux, ...ux); gl.uniform3f(u.uy, ...uy); if (u.uvr) gl.uniform4f(u.uvr, uv[0], uv[1], uv[2], uv[3]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  type Pose = { t: Tex; x: number; y: number; z: number; h: number; r?: number; flip?: number; a?: number; uv?: number[]; wet?: number; bend?: number; sq?: number; w?: number };
  const sprite = (s: Pose) => {
    if (!s.t.ok) return; const u = use(P.sprite), uv = s.uv ?? [0, 0, 1, 1], ar = s.t.w * (uv[2] - uv[0]) / (s.t.h * (uv[3] - uv[1])), h = s.h * (s.sq ?? 1), w = (s.w ?? s.h * ar) / Math.sqrt(s.sq ?? 1) * (s.flip ?? 1), c = Math.cos(s.r ?? 0), n = Math.sin(s.r ?? 0);
    tex(u.tx, s.t.t); gl.uniform1f(u.alpha, s.a ?? 1); gl.uniform1f(u.wet, s.wet ?? 0); gl.uniform2f(u.bend, s.bend ?? 0, 0); quad(u, [s.x, s.y, s.z], [w * c, w * n, 0], [-h * n, h * c, 0], uv);
  };
  const screen = (s: ReturnType<typeof shape>, glow = false) => {
    if (s.sink > .985) return; const c = Math.cos(s.roll), n = Math.sin(s.roll), rect = (u: Prog["u"], w: number, h: number) => quad(u, [s.x + h / 2 * n, s.y - h / 2 * c, s.z], [w * c, w * n, 0], [-h * n, h * c, 0]);
    if (glow) { const u = use(P.glow), G = 5; gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.uniform4f(u.box, s.w + G, s.h + G, s.w / 2, s.h / 2); gl.uniform1f(u.amp, .55 * (1 - s.sink)); rect(u, s.w + G, s.h + G); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return; }
    const u = use(P.screen); tex(u.tx, films[s.i].t); gl.uniform2f(u.box, s.w, s.h); gl.uniform1f(u.fit, films[s.i].w / films[s.i].h); gl.uniform1f(u.dim, s.k); rect(u, s.w, s.h);
    if (mir < 0) return; const at = (x: number, y: number): [number, number] => [s.x + x * c - y * n, s.y + x * n + y * c], show = Math.max(0, 1 - s.sink * 4); if (!show) return;
    if (!s.k) { const [x, y] = at(s.w / 2 - .16, s.h / 2 - .12), h = tall ? .46 : .60; mid(STAR, x, y, s.z - .01, h, -.14 + .10 * Math.sin(now * .9), { a: show }); }
    else if (!tall) { const h = .74 * (1 + .18 * lit[s.i]), lim = (asp - .1) * s.z / cam.f, [x, y] = at(0, .08); mid(PLAY, Math.max(-lim, Math.min(lim, x)), y, s.z - .01, h, 0, { a: show }); }
  };
  // --- the mascots and the things. hop = seconds since someone tapped it
  const hop = [9, 9, 9], rip: number[][] = [0, 1, 2, 3, 4].map(() => [0, 0, 9, 0]); let rn = 0;
  const drop = (x: number, z: number, p = 1) => { rip[rn] = [x, z, 0, p]; rn = (rn + 1) % 5; };
  const up = (i: number) => { const a = hop[i]; return a < .9 ? Math.sin(a / .9 * Math.PI) : 0; };
  const onScreen = (sx: number, sy: number, z: number) => ({ x: sx * asp * z / cam.f, y: cam.h + (sy - cam.y) * z / cam.f });
  // A flier floats about under its balloon. It never turns over (review 30 ธ.ค.: the spinning looked cheap).
  const flier = (i: number, t: number) => {
    const E = tall, z = 5, home = i ? (E ? [.72, .47] : [.84, .53]) : (E ? [-.72, .45] : [-.84, .50]), sway = E ? .03 : .022;
    return { ...onScreen(home[0] + sway * Math.sin(t * (i ? .21 : .26) + i * 2) + .01 * Math.sin(t * 1.3 + i), home[1] + .016 * Math.sin(t * .75 + i * 2.6), z), z, r: .13 * Math.sin(t * .62 + i * 2), h: (E ? .125 : .215) * z / cam.f };
  };
  const cast = () => {
    const t = now, E = tall, z = (E ? 3.55 : 3.75) + .08 * Math.sin(t * .13), sx = (E ? -.66 : -.76) + (E ? .02 : .03) * Math.sin(t * .17);
    return { sun: { x: sx * asp * z / cam.f, z, y: .03 * Math.sin(t * 1.1), r: .045 * Math.sin(t * .8), w: (E ? .245 : .46) * z / cam.f }, fly: [flier(0, t), flier(1, t)] };
  };
  type Cast = ReturnType<typeof cast>;
  // drawn round their middle, so they can turn over
  const mid = (t: Tex, x: number, y: number, z: number, h: number, r: number, o: Partial<Pose> = {}) => sprite({ t, x: x + h / 2 * Math.sin(r), y: y - h / 2 * Math.cos(r), z, h, r, ...o });
  const sun = (c: Cast) => { const p = c.sun, h = p.w * T.sun.h / T.sun.w; const laugh = hop[0] < 1.4 || now % 13 > 9.5; sprite({ t: laugh && T.sun2.ok ? T.sun2 : T.sun, x: p.x, y: p.y - h * .16 + up(0) * .22, z: p.z, h, r: p.r, wet: 1, bend: .004, sq: 1 + .012 * Math.sin(now * 1.6) + (hop[0] < .9 ? .06 * Math.cos(hop[0] * 8) : 0) }); };
  // The hand holds the string: the balloon stands over the hand, the string runs down into the paw, and the body hangs from it and swings a little.
  const HAND = [[.935, .435], [.065, .535]]; // the lifted paw on each picture, from its top left corner
  const flies = (c: Cast, i: number) => {
    const p = c.fly[i], t = i ? T.b1 : T.a1; if (!t.ok) return; const w = p.h * t.w / t.h, hx = (HAND[i][0] - .5) * w, hy = (.5 - HAND[i][1]) * p.h, r = (i ? -.20 : .20) + p.r * .5, y = p.y + up(i + 1) * .3, cs = Math.cos(r), sn = Math.sin(r);
    const px = p.x + hx * cs - hy * sn, py = y + hx * sn + hy * cs, bh = p.h * 1.42, lean = -p.r * .35, dx = (PAW[0] / BW - .5) * bh * BW / BH, dy = (1 - PAW[1] / BH) * bh;
    mid(t, p.x, y, p.z, p.h, r); sprite({ t: BALL[i], x: px - dx * Math.cos(lean) + dy * Math.sin(lean), y: py - dx * Math.sin(lean) - dy * Math.cos(lean), z: p.z, h: bh, r: lean });
  };
  // a tune from the one in the swim ring (review 30 ธ.ค.: notes running out of it, "ให้ดูแล้วมีความสุข")
  const tune = (c: Cast) => { const s = c.sun; for (let i = 0; i < 3; i++) { const p = opt.calm ? .3 + i * .2 : (now * .16 + i / 3) % 1; sprite({ t: NOTES[i], x: s.x + s.w * (.30 + .40 * p + .05 * Math.sin(p * 9 + i)), y: s.y + s.w * (.44 + .22 * p), z: s.z, h: s.w * (.15 + .05 * p), r: .22 * Math.sin(p * 8 + i * 2), a: Math.min(1, p * 7, (1 - p) * 4) }); } };
  // what we make with the kids, floating about. Small and quiet on purpose: the clip comes first. [picture, screen x, size, depth]
  type Thing = [Tex, number, number, number];
  const goods = (): Thing[] => tall ? [[T.tcas, .80, .155, 3.5]] : [[T.tcas, .80, .25, 3.55]];
  const thing = ([t, sx, s, z]: Thing, i: number) => { if (!t.ok) return; const k = z / cam.f, h = s * k; sprite({ t, x: sx * asp * k + .05 * Math.sin(now * .3 + i), y: -h * .13 + .03 * Math.sin(now * (.7 + i * .09) + i * 1.9), z, h, r: .07 * Math.sin(now * .85 + i), wet: 1 }); };
  const world = () => {
    { const u = use(P.sky); tex(u.tx, T.sky.t); gl.uniform1f(u.span, Math.max(asp * 2.02, 2.6)); gl.uniform1f(u.mid, tall ? .22 : .5); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  };
  const things = () => {
    const c = cast(), list: [number, () => void][] = [[c.sun.z, () => { sun(c); if (mir > 0) tune(c); }], [c.fly[0].z, () => flies(c, 0)], [c.fly[1].z, () => flies(c, 1)]];
    for (let i = 0; i < N; i++) { const s = shape(i, now); list.push([s.z, () => screen(s)]); }
    goods().forEach((g, i) => list.push([g[3], () => thing(g, i)]));
    list.sort((a, b) => b[0] - a[0]).forEach((e) => e[1]());
  };
  const mist = () => { for (const [z, y, h, al, sd] of [[24, -.9, 3.2, .75, .1], [11, -.35, 1.25, .42, .5]]) { const u = use(P.mist); tex(u.tx, T.water.t); gl.uniform1f(u.seed, sd); gl.uniform1f(u.alpha, al); const w = asp * 2.4 * z / cam.f; quad(u, [0, y, z], [w, 0, 0], [0, h, 0]); } };
  const into = (b: { f: WebGLFramebuffer | null; w: number; h: number }, m: number) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); mir = m; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
  const draw = (all: boolean) => {
    if (!W || dead.v) return;
    if (all) {
      into(mirror, -1); world(); things();
      into(back, 1); world();
      const u = use(P.water), c = cast(), ob: number[] = []; tex(u.tx, T.water.t); tex(u.mirr, mirror.t);
      ob.push(c.sun.x, c.sun.z + .02, c.sun.w * .47, c.sun.w * .24); goods().forEach(([t, sx, s, z], i) => { const k = z / cam.f; ob.push(sx * asp * k + .05 * Math.sin(now * .3 + i), z, s * k * t.w / t.h * .42, s * k * .20); });
      for (let i = 0; i < N; i++) { const s = shape(i, now), on = Math.min(1, (1 - s.sink) * 2); if (on > .02) ob.push(s.x, s.z, (s.w / 2 + .05) * on, .16 * on); }
      while (ob.length < 24) ob.push(0, 0, 0, 0);
      gl.uniform4fv(u.ob, ob); gl.uniform4fv(u.rip, rip.flat()); gl.uniform4f(u.calm, 0, tall ? -.56 : -.56, tall ? .36 : .62, tall ? .22 : .20); gl.uniform2f(u.page, el.clientHeight / 2, seaTime()); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      mist(); for (let i = 0; i < N; i++) if (!slot(i)) screen(shape(i, now), true);
    }
    into({ f: null, w: W, h: H }, 1); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, back.f); gl.blitFramebuffer(0, 0, back.w, back.h, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    things();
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
    if (rise < 9) rise += dt; lit.forEach((v, i) => { lit[i] = v + ((over === i ? 1 : 0) - v) * Math.min(1, dt * 8); });
    dive.forEach((d, i) => { if (d.t > 3) return; const a = d.t, b = DOWN + wait1(i); d.t += dt; if (a < b * .7 && d.t >= b * .7) { const c = step(d.from); drop(c.x * c.z / cam.f, c.z - .2, 1.3); } if (a < b + .1 && d.t >= b + .1) { const c = step(slot(i)); drop(c.x * c.z / cam.f, c.z - .2, 1.6); } });
    hop.forEach((a, i) => { if (a < 2) { hop[i] = a + dt; if (a < .9 && hop[i] >= .9 && !i) { const c = cast(); drop(c.sun.x, c.sun.z, 1.4); } } }); rip.forEach((r) => { r[2] += dt; if (r[2] > 4) r[3] = 0; });
    film(); draw(++beat % 2 === 1 || busy() || real > 30);
  };
  const set = () => { const go = on && !held && !opt.calm && !dead.v; if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; } };
  // --- touch: ripples under the finger, a hop for a tapped mascot, a swipe turns the screens on the phone
  const at = (e: PointerEvent) => { const r = opt.hero.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width * 2 - 1) * asp, y: 1 - (e.clientY - r.top) / r.height * 2 }; };
  let lastDrop = 0; const wave = (e: PointerEvent, p: number, gap: number) => { const s = at(e); if (s.y > cam.y - .06 || now - lastDrop < gap) return; lastDrop = now; const z = cam.f * cam.h / (cam.y - s.y); drop(s.x * z / cam.f, z, p); };
  const moved = (e: PointerEvent) => { if (raf && e.pointerType === "mouse") wave(e, .45, .28); };
  const tapped = (e: PointerEvent) => { if (!raf) return; wave(e, 1, .1); const s = at(e), c = cast(), S = pt(c.sun.x, c.sun.y + c.sun.w * .3, c.sun.z); [[S.x, S.y, tall ? .2 : .3], ...c.fly.map((p) => { const m = pt(p.x, p.y, p.z); return [m.x, m.y, tall ? .15 : .2]; })].forEach(([x, y, d], i) => { if (Math.hypot(x - s.x, y - s.y) < d && hop[i] > .9) hop[i] = 0; }); };
  // phone: a sideways swipe brings the next one to the middle
  let from: { x: number; y: number } | null = null, dragged = false;
  const down = (e: PointerEvent) => { dragged = false; from = { x: e.clientX, y: e.clientY }; tapped(e); }, lift = (e: PointerEvent) => { const a = from; from = null; if (!a || !tall) return; const dx = e.clientX - a.x; if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(e.clientY - a.y) * 1.3) return; dragged = true; go(goal + (dx < 0 ? 1 : -1)); };
  const slide = (e: PointerEvent) => { moved(e); if (e.pointerType === "mouse") { const b = (e.target as Element).closest?.(".hs-clip"); over = b ? opt.keys.indexOf(b as HTMLElement) : -1; } }, away = () => { over = -1; };
  const go = (i: number) => { i = ((i % N) + N) % N; if (i === goal) return; const was = opt.clips.map((_, n) => slot(n)); goal = i; dive.forEach((d, n) => { d.from = was[n]; d.t = raf ? 0 : 9; }); opt.onFront(goal); places(); if (!raf) draw(true); };
  const hear: [string, (e: never) => void][] = [["pointermove", slide], ["pointerdown", down], ["pointerup", lift], ["pointerleave", away]];
  hear.forEach(([k, f]) => opt.hero.addEventListener(k, f as EventListener, { passive: true }));
  const ro = new ResizeObserver(size); ro.observe(el);
  Promise.all(wait).then(() => { if (dead.v) return; draw(true); opt.onReady(); });
  return {
    front, go, dragged: () => dragged,
    run: (v) => { on = v; set(); }, pause: (v) => { held = v; set(); },
    destroy: () => { dead.v = true; cancelAnimationFrame(raf); ro.disconnect(); hear.forEach(([k, f]) => opt.hero.removeEventListener(k, f as EventListener)); },
  };
}
