// The first screen as one live scene: a sky, a clear sea, and the students' clips as one giant curved wall of screens that rises out of the water
// and bends round the visitor (owner, 30 ธ.ค.: the boats are out, "ทำให้ display เฟี้ยว ๆ กว่านี้"). The water carries the wall's real reflection. A mascot
// sunbathes in front, two float by with balloons. Plain WebGL2, no library. Three passes: the world upside down into a small picture (the water's
// reflection), sky and water into a picture of their own (every second frame, and coarser on a slow device), then that picture with the wall and
// mascots on top, always at the screen's own sharpness. Units: the hero's half height is 1 on screen; the water is the plane y = 0, z goes away from us.
const HAZE = "vec3(.86,.96,1.)"; // same colour as the last row of sky.webp, so sea and sky meet without a line
const VS = `#version 300 es
in vec2 a; uniform vec4 cam; uniform vec2 res; uniform vec3 p,ux,uy; uniform float mir; uniform vec4 uvr; out vec2 q,uv; out vec3 w;
void main(){ q=a; uv=mix(uvr.xy,uvr.zw,vec2(a.x,1.-a.y)); w=p+ux*(a.x-.5)+uy*a.y; vec3 e=w; e.y*=mir;
  gl_Position=vec4(e.x*cam.x/res.x, ((e.y-cam.y)*cam.x+cam.z*e.z)*res.y+(1.-res.y)*e.z, 0., e.z); }`;
// A piece of the wall: a strip standing on a circle. arc = from angle, to angle, bottom, top. ring = the circle's middle (z), its radius.
const VSW = `#version 300 es
in vec2 a; uniform vec4 cam,arc; uniform vec2 res,ring; uniform float mir; out vec2 q,uv; out vec3 w;
void main(){ q=a; uv=vec2(a.x,1.-a.y); float g=mix(arc.x,arc.y,a.x); w=vec3(sin(g)*ring.y,mix(arc.z,arc.w,a.y),ring.x+cos(g)*ring.y); vec3 e=w; e.y*=mir;
  gl_Position=vec4(e.x*cam.x/res.x, ((e.y-cam.y)*cam.x+cam.z*e.z)*res.y+(1.-res.y)*e.z, 0., e.z); }`;
const FULL = `#version 300 es
in vec2 a; out vec2 s; uniform vec2 res; void main(){ s=vec2((a.x*2.-1.)*res.x,(a.y*2.-2.+res.y)/res.y); gl_Position=vec4(a*2.-1.,0.,1.); }`;
const HEAD = `#version 300 es
precision highp float; out vec4 o; uniform float t; uniform vec4 cam; uniform vec2 res;`;
const SKY = HEAD + `in vec2 s; uniform sampler2D tx; uniform float mir,span,mid;
float isle(float x,float c,float w,float h,float k){ float d=(x-c)/w; return h*pow(max(0.,1.-d*d),.75)*(.74+.15*sin(x*19.+k)+.08*sin(x*47.+k*3.)+.03*sin(x*121.+k)); }
void main(){ float y=(s.y-cam.z)*mir; float v=clamp(y/(1.-cam.z)*.94,0.,.999);
  float x=mid+s.x/span+.006*sin(t*.05); o=vec4(texture(tx,vec2(x,1.-v)).rgb,1.); if(y<0.){ if(mir>0.)discard; o=vec4(${HAZE},1.); }
  else { float X=s.x/res.x, e=fwidth(y)+.0015; // hazy far, a little clearer near
    float a=max(isle(X,-.74,.20,.060,1.),isle(X,.50,.17,.050,4.)), b=max(isle(X,-.52,.13,.052,2.),isle(X,.76,.19,.074,5.));
    o.rgb=mix(o.rgb,mix(${HAZE},vec3(.52,.78,.86),.35+y*5.),smoothstep(-e,e,a-y)*.85);
    o.rgb=mix(o.rgb,mix(vec3(.80,.94,.93),vec3(.30,.63,.60),clamp(y*20.,0.,1.)),smoothstep(-e,e,b-y)*.92); } }`;
const WATER = HEAD + `in vec2 s; uniform sampler2D tx,mirr; uniform vec4 ob[6]; uniform vec4 rip[5]; uniform vec4 calm; uniform vec3 wall;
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
    float foam=0., shade=0., glass=0.;
    for(int i=0;i<6;i++){ vec4 b=ob[i]; if(b.z<=0.)continue; vec2 d=(P-b.xy)/b.zw; float l=length(d); float m=min(b.z,b.w);
      float k=(l-1.)*m; foam+=(exp(-pow(k/.05,2.))*.8+exp(-pow((k-.16-.05*sin(t*1.4+float(i)))/.045,2.))*.35)*step(-.12,k)*(.55+.6*W(P*.31+t*.01).g);
      n+=d/max(l,.1)*sin(k*15.-t*2.4)*.03*exp(-max(k,0.)*2.2)*step(0.,k);
      vec2 c=(P-b.xy+vec2(-.42,.62))/(b.zw*1.05+.06); shade=max(shade,1.-smoothstep(.82,1.12,length(c)+n.x*.5)); }
    { vec2 d=P-vec2(0.,wall.x); float k=wall.y-length(d); if(wall.z>0.&&k>-.4){ glass=wall.z*.86*exp(-max(k,0.)*.13)*smoothstep(-.1,.05,k); foam+=(exp(-pow((k-.03)/.06,2.))*.9+exp(-pow((k-.24-.06*sin(t*1.2+P.x*1.3))/.05,2.))*.4+exp(-pow((k-.52-.08*sin(t*.9+P.x*.9))/.06,2.))*.16)*(.5+.7*W(P*.31+t*.01).g)*wall.z; } }
    vec3 V=normalize(vec3(P.x,cam.y,-P.y)); float cs=cam.y/length(vec3(P.x,cam.y,z));
    vec2 B=P+vec2(P.x,z)/z*(.55)+n*1.5;                                   // where the look goes through the surface to the floor
    float m=smoothstep(.25,.8,W(P*.035+t*.0012).b), k=net(B);
    vec2 qd=(s-calm.xy)/calm.zw; float qt=exp(-dot(qd*qd,qd*qd)); k*=(1.-.80*qt)*(1.-.55*glass); m=mix(m,1.15,.7*qt);
    vec3 deep=vec3(.02,.50,.68), light=vec3(.20,.83,.90), c=mix(deep,light,.30+.62*m);
    c=mix(c,vec3(.03,.36,.55),shade*.62); float cw=1.-.62*shade;
    c+=vec3(.62,.92,.90)*pow(k,1.15)*cw*(.45+.75*m)*near;
    vec2 r=vec2(s.x/res.x*.5+.5,((s.y*res.y+1.-res.y)*.5+.5))+vec2(n.x*.16,n.y*.30)*(.4+.6*near)*mix(1.,.11,min(1.,glass*1.2));
    vec3 R=vec3(0.); for(int i=0;i<5;i++){ float j=float(i)-2.; R+=texture(mirr,clamp(r+vec2(j*.0016,j*.0085*(.5+near))*(1.-.30*glass),.001,.999)).rgb*.2; } R=mix(R,clamp(mix(vec3(dot(R,vec3(.3,.6,.1))),R,1.35),0.,1.)*vec3(1.02,1.10,1.14)+vec3(0.,.05,.08),min(1.,glass*1.2)); R=max(R,vec3(.10,.42,.58)*.9*(1.-.8*glass)); float fr=.05+.95*pow(1.-clamp(cs+n.y*.4,0.,1.),4.2);
    c=mix(c,R,clamp(max(fr*.78*(1.-.6*qt),glass),0.,1.));
    float gl=smoothstep(.62,1.,W(P*vec2(.16,.42)+n*.3+t*vec2(.010,.004)).r)*smoothstep(.45,.75,W(P*.12-t*.01).g); c+=vec3(1.)*gl*.42*near*(1.-qt);
    c+=vec3(1.)*min(foam,1.)*.55*near+vec3(.8,1.,1.)*ring*.5;
    c=mix(c,${HAZE},smoothstep(.0,1.,far)*smoothstep(7.,34.,z));
    o=vec4(c,1.); } }`;
const SPRITE = HEAD + `in vec2 q,uv; in vec3 w; uniform sampler2D tx; uniform float alpha,mir,wet; uniform vec2 bend; void main(){ vec2 u=uv; u.x+=bend.x*sin(q.y*3.1+t*2.)*q.y; vec4 c=texture(tx,u,-.75);
  if(wet>0.){ float y=w.y-.018*sin(w.x*7.+t*1.7)-.010*sin(w.x*15.-t*2.3); if(mir<0.){ if(y<0.)discard; } else { float k=exp(min(y,0.)*5.5), e=fwidth(y)*.8; vec4 b=vec4(mix(vec3(.12,.70,.82)*c.a,c.rgb,.62*k),c.a)*k*.92; c.rgb+=vec3(.7,.95,1.)*c.a*.40*exp(-max(y,0.)*30.); c=mix(b,c,smoothstep(-e,e,y)); } } o=c*alpha; }`;
// One screen of the wall. sz = its size in the world, foot = how much of it stands under water. A dark edge like the mascots' line; the picture fills
// the rest, cut to fit round its own point of interest (at) while the screen is narrow. dim = the ones beside the middle step back a little.
const SCREEN = HEAD + `in vec2 q; in vec3 w; uniform sampler2D tx; uniform vec2 sz; uniform float mir,foot,fit,at,dim;
void main(){ float lap=.022*sin(w.x*3.1+t*1.5)+.014*sin(w.x*7.3-t*2.1); float wl=w.y-(mir<0.?0.:lap), we=fwidth(w.y)*.8; if(wl<-we)discard;
  const float B=.055; vec2 p=vec2(q.x*sz.x,q.y*sz.y-foot); float top=sz.y-foot, e=max(fwidth(p.x),fwidth(p.y))*.75;
  vec2 s=vec2(sz.x-2.*B,top-2.*B), v=(p-B)/s; float d=min(min(p.x,sz.x-p.x),top-p.y), i=min(min(p.x-B,sz.x-B-p.x),min(p.y-B,top-B-p.y)); v=clamp(v,0.,1.);
  float r=s.x/s.y/fit; if(r<1.){ float k=clamp(at-r*.5,0.,1.-r); v.x=v.x*r+k; } else v.y=(v.y-.5)/r+.5; v.y=1.-v.y; vec2 X=dFdx(v),Y=dFdy(v);
  vec3 n=texture(tx,v+X*.125+Y*.375).rgb+texture(tx,v-X*.125-Y*.375).rgb+texture(tx,v+X*.375-Y*.125).rgb+texture(tx,v-X*.375+Y*.125).rgb, f=texture(tx,v+X).rgb+texture(tx,v-X).rgb+texture(tx,v+Y).rgb+texture(tx,v-Y).rgb;
  vec3 c=clamp(n*.25+(n-f)*.09,0.,1.)*(1.-dim); vec3 line=mix(vec3(.20,.17,.39),vec3(.12,.10,.26),smoothstep(top,0.,p.y));
  c=mix(line,c,smoothstep(-e,e,i)); if(mir>0.)c+=vec3(.75,.97,1.)*.55*exp(-max(p.y-lap,0.)*26.); float k=smoothstep(0.,e*2.,d)*smoothstep(-we,we,wl); o=vec4(c*k,k); }`;
const MIST = HEAD + `in vec2 q; in vec3 w; uniform sampler2D tx; uniform float seed,alpha; void main(){ vec2 p=vec2(w.x*.035+seed,q.y*.16+seed); float n=texture(tx,p+vec2(t*.0035,0.)).b*.6+texture(tx,p*2.3-vec2(t*.006,.0)).g*.55;
  float a=smoothstep(.42,.95,n)*smoothstep(0.,.35,q.y)*smoothstep(1.,.35,q.y)*smoothstep(0.,.15,q.x)*smoothstep(1.,.85,q.x)*alpha; o=vec4(vec3(.95,.99,1.)*a,a); }`;

export type Clip = { id: string; title: string; by: string; short?: string; at?: number }; // at = the point of interest across the picture, 0 to 1
export type Pool = { front: () => number; go: (i: number) => void; run: (on: boolean) => void; pause: (on: boolean) => void; destroy: () => void };
type V3 = [number, number, number];
type Opt = { art: string; clips: Clip[]; videos: HTMLVideoElement[]; keys: HTMLElement[]; calm: boolean; font: string; place: (i: number, r: { x: number; y: number; w: number; h: number; z: number }) => void; onFront: (i: number) => void; onReady: () => void; hero: HTMLElement };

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
  let P: Record<"sky" | "water" | "sprite" | "screen" | "print" | "mist", Prog>;
  try { P = { sky: make(FULL, SKY), water: make(FULL, WATER), sprite: make(VS, SPRITE), screen: make(VSW, SCREEN), print: make(VSW, SPRITE), mist: make(VS, MIST) }; } catch (e) { console.warn(e); return null; }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  // the same square cut into strips, so a screen can bend
  const BEND = 40, bend = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bend); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Array.from({ length: BEND * 2 + 2 }, (_, i) => [(i >> 1) / BEND, i & 1]).flat()), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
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
  // --- size and camera
  let was = tall, W = 0, H = 0, asp = 1, q = 1, sharp = 1, fit = 1; // fit = headline and clip share the height of a squarer phone or tablet
  const cam = { f: 1.4, h: 1.52, y: .02 };
  const size = () => {
    measure(); const r = el.getBoundingClientRect(), area = Math.max(1, r.width * r.height), d = Math.min((devicePixelRatio || 1) * sharp, tall ? 2.5 : 2, Math.sqrt((tall ? 2.6e6 : 7e6) / area));
    W = el.width = Math.max(2, Math.round(r.width * d)); H = el.height = Math.max(2, Math.round(r.height * d)); asp = r.width / r.height; fit = Math.min(1, .46 / asp);
    if (tall) { cam.h = 1.12; cam.y = .06; } else { cam.h = 1.52; cam.y = .02; }
    const k = Math.min(1, Math.sqrt((tall ? 1.1e6 : 2.1e6) / (W * H))) * q; fit2(back, W * k, H * k); fit2(mirror, W * k / 2, H * k / 2);
    if (signs[0][0].ok && tall !== was) names(); was = tall; plan(); turn = goal; speed = 0; places(); draw(true);
  };
  // --- the wall. The screens stand edge to edge on a circle round the visitor; turning it slides the whole row along, and the row has no end.
  // turn = which one is in the middle (goes on past the last one). n = a screen's place: 0 the middle, 1 the next on the right.
  let goal = 0, turn = 0, speed = 0, busy = false, rise = opt.calm ? 9 : 0, look = 0, lean = 0, over = -1; const N = opt.clips.length, front = () => ((goal % N) + N) % N, FOOT = .22;
  const at0 = opt.clips.map((c) => c.at ?? .5), lit = opt.clips.map(() => 0);
  const G = { z: 6, R: 11, mid: .3, side: .2, gap: .012, h: 4 }; // half angles of the middle and the side screens
  const pt = (x: number, y: number, z: number) => ({ x: x * cam.f / z, y: cam.y + (y - cam.h) * cam.f / z });
  const on2 = (g: number, y: number) => pt(Math.sin(g) * G.R, y, G.z - G.R + Math.cos(g) * G.R);
  const plan = () => { const short = Math.min(1, Math.max(.88, el.clientHeight / 760)); // a low window gives the headline its room
    // from the wanted size on the screen back to the world
    const w = tall ? 1.72 * asp * fit : Math.min(1.56, asp * .94) * short, foot = tall ? -.15 : -.335; G.z = cam.f * cam.h / (cam.y - foot); const u = G.z / cam.f; G.R = u * (tall ? 1.5 : 2.6);
    G.mid = Math.asin(Math.min(.9, w * u / 2 / G.R)); for (let i = 0; i < 6; i++) G.mid *= w / 2 / on2(G.mid, 0).x; G.h = 2 * G.mid * G.R * 9 / 16; G.gap = .035 * u / G.R;
    const most = G.mid * (tall ? .62 : .78); G.side = .02; if (tall) G.side = most; else while (G.side < most && on2(G.mid + G.gap + 2 * G.side, 0).x < asp * .985 && on2(G.mid + G.gap + 2 * G.side, 0).x - on2(G.mid + G.gap, 0).x < w * .8) G.side += .002;
  };
  const place = (n: number) => { const a = Math.abs(n), one = G.mid + G.side + G.gap, k = Math.min(1, a); return { c: Math.sign(n) * (a <= 1 ? a * one : one + (a - 1) * (2 * G.side + G.gap)), half: G.mid + (G.side - G.mid) * k, k }; };
  const row = () => { const out: { i: number; n: number }[] = [], c = Math.round(turn); for (let j = c - 2; j <= c + 2; j++) if (Math.abs(j - turn) < 2) out.push({ i: ((j % N) + N) % N, n: j - turn }); return out; };
  const glide = (dt: number) => { speed += ((goal - turn) * 90 - speed * 17) * dt; turn += speed * dt; busy = Math.abs(goal - turn) + Math.abs(speed) > .0006; if (!busy) { turn = goal; speed = 0; } };
  // they come up out of the sea one after the other, the middle one first
  const high = (n: number) => G.h * (1 - .16 * Math.min(1, Math.abs(n))), lift = (n: number) => { const p = Math.min(1, Math.max(0, (rise - .15 - Math.min(1, Math.abs(n)) * .28) / 1.5)); return (1 - (1 - p) ** 4) * (high(n) + .75) - .75; };
  const places = () => { const seen = new Set<number>(); row().sort((a, b) => Math.abs(a.n) - Math.abs(b.n)).forEach(({ i, n }) => { if (seen.has(i)) return; seen.add(i); const p = place(n), H1 = high(n), l = p.c - p.half, r = p.c + p.half, x0 = Math.min(on2(l, 0).x, on2(l, H1).x), x1 = Math.max(on2(r, 0).x, on2(r, H1).x), hi = Math.max(on2(l, H1).y, on2(r, H1).y), lo = Math.min(on2(l, 0).y, on2(r, 0).y); opt.place(i, { x: (x0 / asp + 1) / 2, y: (1 - hi) / 2, w: (x1 - x0) / asp / 2, h: (hi - lo) / 2, z: p.k < .5 ? 2 : 1 }); }); };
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
  const arc = (g: Prog, a: number, b: number, lo: number, hi: number, near = 0) => { const u = use(g); gl.uniform4f(u.arc, a + look, b + look, lo, hi); gl.uniform2f(u.ring, G.z - G.R, G.R - near); return u; };
  const strip = () => { gl.bindBuffer(gl.ARRAY_BUFFER, bend); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, BEND * 2 + 2); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); };
  const wall = () => { const stars: Pose[] = []; for (const { i, n } of row()) {
    const p = place(n), H1 = high(n), top = lift(n); if (top < 0) continue; const a = p.c - p.half, b = p.c + p.half, u = arc(P.screen, a, b, top - H1 - FOOT, top);
    tex(u.tx, films[i].t); gl.uniform2f(u.sz, (b - a) * G.R, H1 + FOOT); gl.uniform1f(u.foot, FOOT); gl.uniform1f(u.fit, films[i].w / films[i].h); gl.uniform1f(u.at, at0[i]); gl.uniform1f(u.dim, p.k * .20 * (1 - lit[i])); strip();
    // its name on the top edge; who made it follows once it is in the middle
    const t0 = signs[i][0], t1 = signs[i][1], S = Math.min((tall ? .13 : .135) * G.z / cam.f, (b - a) * (.98 - (tall ? .14 : .06) * (1 - p.k)) * G.R * t0.h / (t0.w + t1.w * Math.max(0, 1 - p.k * 2.5))); let x = a + .01; [0, 1].forEach((j) => { const t = signs[i][j], w = S * t.w / t.h / G.R, al = j ? Math.max(0, 1 - p.k * 2.5) : 1; if (!t.ok || al <= 0) return; const v = arc(P.print, x, x + w, top - S * .26, top + S * .74, .02); tex(v.tx, t.t); gl.uniform1f(v.alpha, al); gl.uniform1f(v.wet, 0); gl.uniform2f(v.bend, 0, 0); strip(); x += w; });
    if (p.k < .98) for (const [dx, dy, d] of (tall ? [[.0, .035, .09]] : [[-.03, .055, .14], [.022, -.13, .075]])) { const g = b + dx * G.z / cam.f / G.R + look, r = G.R - .05, h = d * G.z / cam.f; stars.push({ t: STAR, x: Math.sin(g) * r, y: top + dy * G.z / cam.f - h / 2, z: G.z - G.R + Math.cos(g) * r, h, r: .12 * Math.sin(now * .9 + dx * 30), a: 1 - p.k }); }
  } stars.forEach(sprite); };
  // --- the mascots and the things. hop = seconds since someone tapped it
  const hop = [9, 9, 9], rip: number[][] = [0, 1, 2, 3, 4].map(() => [0, 0, 9, 0]); let rn = 0;
  const drop = (x: number, z: number, p = 1) => { rip[rn] = [x, z, 0, p]; rn = (rn + 1) % 5; };
  const up = (i: number) => { const a = hop[i]; return a < .9 ? Math.sin(a / .9 * Math.PI) : 0; };
  const onScreen = (sx: number, sy: number, z: number) => ({ x: sx * asp * z / cam.f, y: cam.h + (sy - cam.y) * z / cam.f });
  // A flier floats about like a balloon. It never turns over (review 30 ธ.ค.: the spinning looked cheap).
  const flier = (i: number, t: number) => {
    const E = tall, z = i ? 5.4 : 5.1;
    const home = i ? (E ? [.68, .485] : [.865, .70]) : (E ? [-.70, .445] : [-.865, .70]), sway = E ? .03 : .022;
    const sx = home[0] + sway * Math.sin(t * (i ? .21 : .26) + i * 2) + .01 * Math.sin(t * 1.3 + i), sy = home[1] + .016 * Math.sin(t * .75 + i * 2.6);
    const r = .13 * Math.sin(t * .62 + i * 2);
    return { ...onScreen(sx, sy, z), z, r, h: (E ? .135 : .17) * z / cam.f, sq: 1 + .02 * Math.sin(t * 1.5 + i) };
  };
  const cast = () => {
    const t = now, E = tall, z = (E ? 3.2 : 3.15) + .08 * Math.sin(t * .13), sx = (E ? -.64 : -.80) + (E ? .03 : .035) * Math.sin(t * .17);
    return { sun: { x: sx * asp * z / cam.f, z, y: .03 * Math.sin(t * 1.1), r: .045 * Math.sin(t * .8), w: (E ? .33 : .45) * z / cam.f }, fly: [flier(0, t), flier(1, t)] };
  };
  type Cast = ReturnType<typeof cast>;
  // drawn round their middle, so they can turn over
  const mid = (t: Tex, x: number, y: number, z: number, h: number, r: number, o: Partial<Pose> = {}) => sprite({ t, x: x + h / 2 * Math.sin(r), y: y - h / 2 * Math.cos(r), z, h, r, ...o });
  const sun = (c: Cast) => { const p = c.sun, h = p.w * T.sun.h / T.sun.w; const laugh = hop[0] < 1.4 || now % 13 > 9.5; sprite({ t: laugh && T.sun2.ok ? T.sun2 : T.sun, x: p.x, y: p.y - h * .16 + up(0) * .22, z: p.z, h, r: p.r, wet: 1, bend: .004, sq: 1 + .012 * Math.sin(now * 1.6) + (hop[0] < .9 ? .06 * Math.cos(hop[0] * 8) : 0) }); };
  const flies = (c: Cast, i: number) => { const p = c.fly[i], t = i ? T.b1 : T.a1, y = p.y + up(i + 1) * .3, f = i ? -1 : 1, bh = p.h * 1.12, hx = p.x + f * p.h * .40, hy = y + p.h * .12; sprite({ t: BALL[i], x: hx, y: hy, z: p.z, h: bh, r: p.r * .5 - f * .06, bend: .012 }); mid(t, p.x, y, p.z, p.h, p.r, { sq: p.sq, bend: .010 }); };
  // a tune from the one in the swim ring (review 30 ธ.ค.: notes running out of it, "ให้ดูแล้วมีความสุข")
  const tune = (c: Cast) => { if (mir < 0) return; const s = c.sun; for (let i = 0; i < 3; i++) { const p = opt.calm ? .3 + i * .2 : (now * .16 + i / 3) % 1, h = s.w * (.15 + .05 * p); sprite({ t: NOTES[i], x: s.x + s.w * (.30 + .46 * p + .05 * Math.sin(p * 9 + i)), y: s.w * (tall ? .44 + .12 * p : .44 + .16 * p), z: s.z - .01, h, r: .22 * Math.sin(p * 8 + i * 2), a: Math.min(1, p * 7, (1 - p) * 4) }); } };
  // what we make with the kids, floating about. Small and quiet on purpose: the clip comes first. [picture, screen x, size, depth]
  type Thing = [Tex, number, number, number];
  const goods = (): Thing[] => tall ? [[T.tcas, .82, .165, 3.12]] : [[T.tcas, .86, .25, 3.3]];
  const thing = ([t, sx, s, z]: Thing, i: number) => { if (!t.ok) return; const k = z / cam.f, h = s * k; sprite({ t, x: sx * asp * k + .05 * Math.sin(now * .3 + i), y: -h * .13 + .03 * Math.sin(now * (.7 + i * .09) + i * 1.9), z, h, r: .07 * Math.sin(now * .85 + i), wet: 1 }); };
  const world = () => {
    { const u = use(P.sky); tex(u.tx, T.sky.t); gl.uniform1f(u.span, Math.max(asp * 2.02, 2.6)); gl.uniform1f(u.mid, tall ? .22 : .5); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  };
  const things = () => {
    const c = cast(), list: [number, () => void][] = [[c.sun.z, () => { sun(c); tune(c); }], [c.fly[0].z, () => flies(c, 0)], [c.fly[1].z, () => flies(c, 1)]];
    goods().forEach((g, i) => list.push([g[3], () => thing(g, i)]));
    wall(); list.sort((a, b) => b[0] - a[0]).forEach((e) => e[1]());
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
      while (ob.length < 24) ob.push(0, 0, 0, 0);
      gl.uniform4fv(u.ob, ob); gl.uniform4fv(u.rip, rip.flat()); gl.uniform3f(u.wall, G.z - G.R, G.R, Math.min(1, rise)); gl.uniform4f(u.calm, 0, tall ? -.56 : -.52, tall ? .36 : .86, tall ? .20 : .16); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      mist();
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
    if (busy) { glide(dt); places(); } if (rise < 9) { const was = rise; rise += dt; [.2, .55, .56, 1.1].forEach((s, i) => { if (was < s && rise >= s) { const g = [0, 1, -1, 0][i] * (G.mid + G.side); drop(Math.sin(g) * G.R, G.z - G.R + Math.cos(g) * G.R - .5, 1.5); } }); }
    look += (lean - look) * Math.min(1, dt * 3); lit.forEach((v, i) => { lit[i] = v + ((over === i ? 1 : 0) - v) * Math.min(1, dt * 8); });
    hop.forEach((a, i) => { if (a < 2) { hop[i] = a + dt; if (a < .9 && hop[i] >= .9 && !i) { const c = cast(); drop(c.sun.x, c.sun.z, 1.4); } } }); rip.forEach((r) => { r[2] += dt; if (r[2] > 4) r[3] = 0; });
    film(); draw(++beat % 2 === 1 || busy || rise < 2.6 || real > 30);
  };
  const set = () => { const go = on && !held && !opt.calm && !dead.v; if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; } };
  // --- touch: ripples under the finger, a hop for a tapped mascot, a swipe turns the screens on the phone
  const at = (e: PointerEvent) => { const r = opt.hero.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width * 2 - 1) * asp, y: 1 - (e.clientY - r.top) / r.height * 2 }; };
  let lastDrop = 0; const wave = (e: PointerEvent, p: number, gap: number) => { const s = at(e); if (s.y > cam.y - .06 || now - lastDrop < gap) return; lastDrop = now; const z = cam.f * cam.h / (cam.y - s.y); drop(s.x * z / cam.f, z, p); };
  const tapped = (e: PointerEvent) => { if (!raf) return; wave(e, .8, .6); const s = at(e), c = cast(), S = pt(c.sun.x, c.sun.y + c.sun.w * .3, c.sun.z); [[S.x, S.y, tall ? .2 : .3], ...c.fly.map((p) => { const m = pt(p.x, p.y, p.z); return [m.x, m.y, tall ? .15 : .2]; })].forEach(([x, y, d], i) => { if (Math.hypot(x - s.x, y - s.y) < d && hop[i] > .9) hop[i] = 0; }); };
  // a mouse leans the wall a little, and the screen under it lights up
  const moved = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; lean = -at(e).x / asp * .022; const b = (e.target as Element).closest?.(".hs-clip"); over = b ? opt.keys.indexOf(b as HTMLElement) : -1; }, left = () => { lean = 0; over = -1; };
  opt.hero.addEventListener("pointermove", moved, { passive: true }); opt.hero.addEventListener("pointerleave", left);
  opt.hero.addEventListener("pointerdown", tapped, { passive: true });
  const ro = new ResizeObserver(size); ro.observe(el);
  Promise.all(wait).then(() => { if (dead.v) return; draw(true); opt.onReady(); });
  return {
    front, go: (i) => { let d = (((i - goal) % N) + N) % N; if (!d) return; if (d > N / 2) d -= N; goal += d; opt.onFront(front()); if (raf) busy = true; else { turn = goal; places(); draw(true); } },
    run: (v) => { on = v; set(); }, pause: (v) => { held = v; set(); },
    destroy: () => { dead.v = true; cancelAnimationFrame(raf); ro.disconnect(); opt.hero.removeEventListener("pointerdown", tapped); opt.hero.removeEventListener("pointermove", moved); opt.hero.removeEventListener("pointerleave", left); },
  };
}
