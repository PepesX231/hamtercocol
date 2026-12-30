// The first screen as one live scene (owner, 30 ธ.ค., round 7): a sky, a clear pool, three flat clips in a row that starts in the middle and
// runs off to the right, one mascot sunbathing in a swim ring, two tumbling through the air, and the things Hamster Hub is about on clouds and
// floats. Plain WebGL2, no library. Three passes: the world upside down into a small picture (the water's reflection), sky and water into a picture of
// their own (every second frame, and coarser on a slow device), then that picture with the clips and mascots on top, always at the screen's own sharpness. Units: the hero's half height is 1 on screen; the water is the plane y = 0, z goes away from us.
const HAZE = "vec3(.86,.96,1.)"; // same colour as the last row of sky.webp, so sea and sky meet without a line
const VS = `#version 300 es
in vec2 a; uniform vec4 cam; uniform vec2 res; uniform vec3 p,ux,uy; uniform float mir; uniform vec4 uvr; out vec2 q,uv; out vec3 w;
void main(){ q=a; uv=mix(uvr.xy,uvr.zw,vec2(a.x,1.-a.y)); w=p+ux*(a.x-.5)+uy*a.y; vec3 e=w; e.y*=mir;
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
const WATER = HEAD + `in vec2 s; uniform sampler2D tx,mirr; uniform vec4 ob[6]; uniform vec4 rip[5]; uniform vec4 calm;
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
    o=vec4(c,1.); } }`;
const SPRITE = HEAD + `in vec2 q,uv; in vec3 w; uniform sampler2D tx; uniform float alpha,mir,wet; uniform vec2 bend; void main(){ vec2 u=uv; u.x+=bend.x*sin(q.y*3.1+t*2.)*q.y; vec4 c=texture(tx,u,-.75);
  if(wet>0.){ float y=w.y-.018*sin(w.x*7.+t*1.7)-.010*sin(w.x*15.-t*2.3); if(mir<0.){ if(y<0.)discard; } else { float k=exp(min(y,0.)*5.5), e=fwidth(y)*.8; vec4 b=vec4(mix(vec3(.12,.70,.82)*c.a,c.rgb,.62*k),c.a)*k*.92; c.rgb+=vec3(.7,.95,1.)*c.a*.40*exp(-max(y,0.)*30.); c=mix(b,c,smoothstep(-e,e,y)); } } o=c*alpha; }`;
// A clip as the sail of a boat: the cloth curves in at its sides and up at its foot, has a white hem and the dark line of the mascots, and moves a little in the wind.
const SAIL = HEAD + `in vec2 q; in vec3 w; uniform sampler2D tx; uniform float mir,ar,fit,seed,aa; void main(){ if(w.y<0.)discard;
  float ix=.020*4.*q.y*(1.-q.y), iy=.050*4.*q.x*(1.-q.x)*(.92+.08*sin(t*1.3+seed)); vec2 v=vec2((q.x-ix)/(1.-2.*ix),(q.y-iy)/(1.-iy));
  float d=min(min(q.x-ix,1.-q.x-ix)*ar,min(q.y-iy,1.-q.y)); float ink=.018, hem=.046; vec2 b=vec2(hem/ar,hem); v=(v-b)/(1.-2.*b); v=clamp(v,0.,1.); vec2 g=v;
  float a=ar/fit; if(a>1.)v.y=(v.y-.5)/a+.5; else v.x=(v.x-.5)*a+.5; v.y=1.-v.y; vec2 X=dFdx(v),Y=dFdy(v);
  vec3 n=texture(tx,v+X*.125+Y*.375).rgb+texture(tx,v-X*.125-Y*.375).rgb+texture(tx,v+X*.375-Y*.125).rgb+texture(tx,v-X*.375+Y*.125).rgb, f=texture(tx,v+X).rgb+texture(tx,v-X).rgb+texture(tx,v+Y).rgb+texture(tx,v-Y).rgb;
  vec3 c=clamp(n*.25+(n-f)*.09,0.,1.); float e=aa; c=mix(vec3(1.),c,smoothstep(hem-e,hem+e,d));
  c*=1.+.055*sin(g.x*6.+g.y*2.2-t*1.25+seed)*(1.-g.y*.6)-.10*pow(1.-g.y,6.); c=mix(vec3(.20,.17,.39),c,smoothstep(ink-e,ink+e,d)); float k=smoothstep(0.,e*2.,d); o=vec4(c*k,k); }`;
const MIST = HEAD + `in vec2 q; in vec3 w; uniform sampler2D tx; uniform float seed,alpha; void main(){ vec2 p=vec2(w.x*.035+seed,q.y*.16+seed); float n=texture(tx,p+vec2(t*.0035,0.)).b*.6+texture(tx,p*2.3-vec2(t*.006,.0)).g*.55;
  float a=smoothstep(.42,.95,n)*smoothstep(0.,.35,q.y)*smoothstep(1.,.35,q.y)*smoothstep(0.,.15,q.x)*smoothstep(1.,.85,q.x)*alpha; o=vec4(vec3(.95,.99,1.)*a,a); }`;

export type Clip = { id: string; title: string; by: string; short?: string };
export type Pool = { front: () => number; go: (i: number) => void; run: (on: boolean) => void; pause: (on: boolean) => void; destroy: () => void };
type V3 = [number, number, number];
type Opt = { art: string; clips: Clip[]; videos: HTMLVideoElement[]; calm: boolean; font: string; place: (i: number, r: { x: number; y: number; w: number; h: number; z: number }) => void; onFront: (i: number) => void; onReady: () => void; hero: HTMLElement };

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
  let P: Record<"sky" | "water" | "sprite" | "sail" | "mist", Prog>;
  try { P = { sky: make(FULL, SKY), water: make(FULL, WATER), sprite: make(VS, SPRITE), sail: make(VS, SAIL), mist: make(VS, MIST) }; } catch (e) { console.warn(e); return null; }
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
  // what we draw ourselves, in the flat colours and dark line of the mascots: hulls, wood, balloons, notes. (Never a hamster.)
  const LINE = "#332b63", paint = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; g.lineJoin = g.lineCap = "round"; g.strokeStyle = LINE; f(g); const x = blank(); fill(x, c, w, h); return x; };
  const YARD = paint(1200, 64, (g) => { g.lineWidth = 44; g.beginPath(); g.moveTo(32, 32); g.lineTo(1168, 32); g.stroke(); g.strokeStyle = "#c98a45"; g.lineWidth = 24; g.stroke(); g.strokeStyle = "#e9b36c"; g.lineWidth = 7; g.beginPath(); g.moveTo(34, 26); g.lineTo(1166, 26); g.stroke(); g.fillStyle = "#ffd43b"; g.strokeStyle = LINE; g.lineWidth = 9; for (const x of [32, 1168]) { g.beginPath(); g.arc(x, 32, 22, 0, 7); g.fill(); g.stroke(); } });
  const MAST = paint(64, 600, (g) => { g.lineWidth = 46; g.beginPath(); g.moveTo(32, 30); g.lineTo(32, 640); g.stroke(); g.strokeStyle = "#b97a3a"; g.lineWidth = 27; g.stroke(); });
  const ROPE = paint(512, 512, (g) => { g.lineWidth = 7; g.beginPath(); g.moveTo(4, 508); g.lineTo(508, 4); g.stroke(); });
  const balloon = (col: string, lit: string) => paint(256, 512, (g) => { g.lineWidth = 9; g.beginPath(); g.moveTo(128, 262); g.bezierCurveTo(160, 340, 92, 410, 126, 508); g.stroke(); g.beginPath(); g.moveTo(128, 236); g.lineTo(106, 270); g.lineTo(150, 270); g.closePath(); g.fillStyle = col; g.lineWidth = 14; g.stroke(); g.fill(); g.beginPath(); g.ellipse(128, 126, 98, 114, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = lit; g.lineWidth = 17; g.beginPath(); g.ellipse(128, 126, 66, 80, 0, Math.PI * 1.08, Math.PI * 1.40); g.stroke(); });
  const BALL = [balloon("#ff5f57", "#ffc4bd"), balloon("#ffd43b", "#fff4c2")];
  const note = (col: string, two: boolean) => paint(256, 256, (g) => { const draw = (c: string, w: number) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = w; const path = (f: () => void, fill: boolean) => { g.beginPath(); f(); if (fill) g.fill(); g.stroke(); };
    path(() => g.ellipse(two ? 72 : 104, 196, 26, 19, -.35, 0, 7), true); if (two) path(() => g.ellipse(180, 178, 26, 19, -.35, 0, 7), true); g.lineWidth = w + 14; path(() => { if (two) { g.moveTo(96, 188); g.lineTo(96, 74); g.lineTo(204, 54); g.lineTo(204, 170); } else { g.moveTo(128, 188); g.lineTo(128, 56); g.quadraticCurveTo(142, 92, 186, 108); } }, false); }; draw(LINE, 34); draw(col, 8); });
  const NOTES = [note("#ffd43b", true), note("#ff7a6e", false), note("#ffffff", true)];
  // hulls with the work's name painted on them. HW HH = the picture, WL = its water line
  const HW = 1400, HH = 420, WL = 296, PAINT = ["#ee4b3e", "#1f9d8f", "#f58a1f"], hulls = opt.clips.map(blank), names = () => opt.clips.forEach((f, i) => {
    const c = document.createElement("canvas"); c.width = HW; c.height = HH; const g = c.getContext("2d")!; g.lineJoin = g.lineCap = "round";
    const body = () => { g.beginPath(); g.moveTo(26, 34); g.quadraticCurveTo(700, 150, 1374, 24); g.quadraticCurveTo(1340, 270, 1190, 400); g.lineTo(210, 400); g.quadraticCurveTo(64, 270, 26, 34); g.closePath(); };
    body(); g.fillStyle = PAINT[i % 3]; g.fill(); g.save(); g.clip(); g.fillStyle = "#00000024"; g.beginPath(); g.moveTo(0, 262); g.quadraticCurveTo(700, 306, 1400, 258); g.lineTo(1400, 420); g.lineTo(0, 420); g.fill(); g.strokeStyle = "#ffffff3d"; g.lineWidth = 8; g.beginPath(); g.moveTo(40, 100); g.quadraticCurveTo(700, 196, 1360, 92); g.stroke(); g.restore();
    g.strokeStyle = LINE; g.lineWidth = 15; body(); g.stroke();
    const rail = () => { g.beginPath(); g.moveTo(26, 36); g.quadraticCurveTo(700, 152, 1374, 26); }; rail(); g.lineWidth = 50; g.stroke(); g.strokeStyle = "#ffc93c"; g.lineWidth = 27; g.stroke(); g.strokeStyle = "#ffe9a0"; g.lineWidth = 6; g.beginPath(); g.moveTo(30, 28); g.quadraticCurveTo(700, 144, 1370, 18); g.stroke();
    const [a, b] = tall ? [84, 62] : [80, 50]; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.strokeStyle = LINE;
    for (const [w, y, size] of [[f.title, tall ? 162 : 166, a], [f.by, 243, b]] as const) { let s = size; do g.font = `700 ${s}px ${opt.font}`; while (g.measureText(w).width > 1120 && (s -= 2) > 20); g.lineWidth = s * .26; g.strokeText(w, 700, y); g.fillText(w, 700, y); }
    fill(hulls[i], c, HW, HH);
  });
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
    if (hulls[0].ok && tall !== was) names(); was = tall; cur.forEach((c, i) => Object.assign(c, step(slot(i)), { v: [0, 0, 0, 0, 0] })); places(); draw(true);
  };
  // --- the clips: one big in the middle, the next ones follow it to the right, corner to corner (owner's sketch). turn = which one is in the middle
  // Computer: a press brings a clip to the middle and the others stand on its two sides. Phone: a row to swipe through.
  let goal = 0; const N = opt.clips.length, slot = (i: number) => (tall ? i - goal : (i - goal + N + (N >> 1)) % N - (N >> 1)), front = () => goal;
  // sizes and places on the screen for a whole step along the row. w = the sail's width, x = middle, l = the water line, r = tilt, k = how far from the middle one.
  // A boat floats: its distance comes from its water line, and the sail stands on the hull (UP = the sail's middle above the water, HULL = the hull's width; both in sail widths).
  const UP = .49, HULL = () => (tall ? 1.14 : 1.24);
  const step = (n: number) => {
    const w0 = tall ? 1.60 * asp * fit : Math.min(1.26, asp * .72), a = Math.abs(n), sg = Math.sign(n), l0 = tall ? -.205 : -.40; if (!a) return { w: w0, x: 0, l: l0, r: 0, k: 0 };
    const w1 = w0 * (tall ? .70 : .56); return { w: w1, x: sg * (w0 * (tall ? .87 : .955) + (a - 1) * w1 * 1.3), l: tall ? -.09 : -.125, r: sg * -.02, k: a };
  };
  const cur = opt.clips.map((_, i) => ({ ...step(slot(i)), v: [0, 0, 0, 0, 0] })), KEYS = ["w", "x", "l", "r", "k"] as const; let busy = false;
  const glide = (dt: number) => { busy = false; cur.forEach((c, i) => { const to = step(slot(i)); KEYS.forEach((n, j) => { const a = (to[n] - c[n]) * 120 - c.v[j] * 21; c.v[j] += a * dt; c[n] += c.v[j] * dt; if (Math.abs(to[n] - c[n]) + Math.abs(c.v[j]) > .0008) busy = true; else { c[n] = to[n]; c.v[j] = 0; } }); }); };
  const shape = (i: number, t: number) => { // on the water plane: x z = the middle of the hull at the water line, w h = the sail
    const c = cur[i], z = cam.f * cam.h / (cam.y - c.l), u = z / cam.f, w = c.w * u;
    return { i, k: Math.min(1, Math.max(0, c.k)), x: c.x * u, y: .011 * u * Math.sin(t * .9 + i * 2.1), z, w, h: w * 9 / 16, roll: c.r + .012 * Math.sin(t * .7 + i * 1.7) };
  };
  const pt = (x: number, y: number, z: number) => ({ x: x * cam.f / z, y: cam.y + (y - cam.h) * cam.f / z });
  const places = () => { for (let i = 0; i < N; i++) { const c = cur[i], top = c.l + c.w * (UP + 9 / 32); opt.place(i, { x: ((c.x - c.w / 2) / asp + 1) / 2, y: (1 - top) / 2, w: c.w / asp / 2, h: (top - c.l) / 2, z: c.k < .5 ? 2 : 1 }); } };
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
  const boat = (s: ReturnType<typeof shape>) => {
    const c = Math.cos(s.roll), n = Math.sin(s.roll), w = s.w; // dx dy = the middle of a part, from the water line's middle
    const put = (u: Prog["u"], pw: number, ph: number, dx: number, dy: number, turn = 0, flip = 1) => { const r = s.roll + turn, cc = Math.cos(r), nn = Math.sin(r), mx = s.x + dx * c - dy * n, my = s.y + dx * n + dy * c; quad(u, [mx + ph / 2 * nn, my - ph / 2 * cc, s.z], [pw * cc * flip, pw * nn * flip, 0], [-ph * nn, ph * cc, 0]); };
    const part = (x: Tex, pw: number, ph: number, dx: number, dy: number, wet = 0, flip = 1) => { const u = use(P.sprite); tex(u.tx, x.t); gl.uniform1f(u.alpha, 1); gl.uniform1f(u.wet, wet); gl.uniform2f(u.bend, 0, 0); put(u, pw, ph, dx, dy, 0, flip); };
    const hw = w * HULL(), hh = hw * HH / HW, mid = w * UP, deck = hw * (WL - 40) / HW, foot = mid - s.h / 2, side = hw / 2 - w * .48;
    for (const f of [1, -1]) part(ROPE, side, s.h + foot - deck, f * (w * .485 + side / 2), (mid + s.h / 2 + deck) / 2, 0, -f);
    part(MAST, w * .034, foot + w * .06, 0, (foot + w * .06) / 2 + w * .02);
    part(hulls[s.i], hw, hh, 0, hw * (WL - HH / 2) / HW, 1);
    { const u = use(P.sail); tex(u.tx, films[s.i].t); gl.uniform1f(u.ar, 16 / 9); gl.uniform1f(u.fit, films[s.i].w / films[s.i].h); gl.uniform1f(u.seed, s.i * 2.3); gl.uniform1f(u.aa, 1.3 / (s.h * cam.f / s.z * H / 2)); put(u, w, s.h, 0, mid); }
    for (const [y, k] of [[mid + s.h / 2, 1.06], [foot, 1.02]]) part(YARD, w * k, w * k * 64 / 1200, 0, y);
  };
  // --- the mascots and the things. hop = seconds since someone tapped it
  const hop = [9, 9, 9], rip: number[][] = [0, 1, 2, 3, 4].map(() => [0, 0, 9, 0]); let rn = 0;
  const drop = (x: number, z: number, p = 1) => { rip[rn] = [x, z, 0, p]; rn = (rn + 1) % 5; };
  const up = (i: number) => { const a = hop[i]; return a < .9 ? Math.sin(a / .9 * Math.PI) : 0; };
  const onScreen = (sx: number, sy: number, z: number) => ({ x: sx * asp * z / cam.f, y: cam.h + (sy - cam.y) * z / cam.f });
  // A flier floats about like a balloon. It never turns over (review 30 ธ.ค.: the spinning looked cheap).
  const flier = (i: number, t: number) => {
    const E = tall, z = i ? 5.4 : 5.1;
    const home = i ? (E ? [.70, .445] : [.80, .505]) : (E ? [-.70, .445] : [-.80, .505]), sway = E ? .03 : .022;
    const sx = home[0] + sway * Math.sin(t * (i ? .21 : .26) + i * 2) + .01 * Math.sin(t * 1.3 + i), sy = home[1] + .016 * Math.sin(t * .75 + i * 2.6);
    const r = .13 * Math.sin(t * .62 + i * 2);
    return { ...onScreen(sx, sy, z), z, r, h: (E ? .135 : .20) * z / cam.f, sq: 1 + .02 * Math.sin(t * 1.5 + i) };
  };
  const cast = () => {
    const t = now, E = tall, z = (E ? 3.2 : 3.95) + .08 * Math.sin(t * .13), sx = (E ? -.64 : -.755) + (E ? .03 : .035) * Math.sin(t * .17);
    return { sun: { x: sx * asp * z / cam.f, z, y: .03 * Math.sin(t * 1.1), r: .045 * Math.sin(t * .8), w: (E ? .33 : .54) * z / cam.f }, fly: [flier(0, t), flier(1, t)] };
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
  const goods = (): Thing[] => tall ? [[T.tcas, .82, .165, 3.12]] : [[T.tcas, .84, .27, 3.7]];
  const thing = ([t, sx, s, z]: Thing, i: number) => { if (!t.ok) return; const k = z / cam.f, h = s * k; sprite({ t, x: sx * asp * k + .05 * Math.sin(now * .3 + i), y: -h * .13 + .03 * Math.sin(now * (.7 + i * .09) + i * 1.9), z, h, r: .07 * Math.sin(now * .85 + i), wet: 1 }); };
  const world = () => {
    { const u = use(P.sky); tex(u.tx, T.sky.t); gl.uniform1f(u.span, Math.max(asp * 2.02, 2.6)); gl.uniform1f(u.mid, tall ? .22 : .5); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  };
  const things = () => {
    const c = cast(), list: [number, () => void][] = [[c.sun.z, () => { sun(c); tune(c); }], [c.fly[0].z, () => flies(c, 0)], [c.fly[1].z, () => flies(c, 1)]];
    for (let i = 0; i < N; i++) { const s = shape(i, now); list.push([s.z, () => boat(s)]); }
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
      for (let i = 0; i < N && ob.length < 24; i++) { const b = shape(i, now); ob.push(b.x, b.z, b.w * HULL() * .43, b.w * .10); }
      while (ob.length < 24) ob.push(0, 0, 0, 0);
      gl.uniform4fv(u.ob, ob); gl.uniform4fv(u.rip, rip.flat()); gl.uniform4f(u.calm, 0, tall ? -.56 : -.52, tall ? .36 : .86, tall ? .20 : .16); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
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
    if (busy) { glide(dt); places(); }
    hop.forEach((a, i) => { if (a < 2) { hop[i] = a + dt; if (a < .9 && hop[i] >= .9 && !i) { const c = cast(); drop(c.sun.x, c.sun.z, 1.4); } } }); rip.forEach((r) => { r[2] += dt; if (r[2] > 4) r[3] = 0; });
    film(); draw(++beat % 2 === 1 || busy || real > 30);
  };
  const set = () => { const go = on && !held && !opt.calm && !dead.v; if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; } };
  // --- touch: ripples under the finger, a hop for a tapped mascot, a swipe turns the screens on the phone
  const at = (e: PointerEvent) => { const r = opt.hero.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width * 2 - 1) * asp, y: 1 - (e.clientY - r.top) / r.height * 2 }; };
  let lastDrop = 0; const wave = (e: PointerEvent, p: number, gap: number) => { const s = at(e); if (s.y > cam.y - .06 || now - lastDrop < gap) return; lastDrop = now; const z = cam.f * cam.h / (cam.y - s.y); drop(s.x * z / cam.f, z, p); };
  const tapped = (e: PointerEvent) => { if (!raf) return; wave(e, .8, .6); const s = at(e), c = cast(), S = pt(c.sun.x, c.sun.y + c.sun.w * .3, c.sun.z); [[S.x, S.y, tall ? .2 : .3], ...c.fly.map((p) => { const m = pt(p.x, p.y, p.z); return [m.x, m.y, tall ? .15 : .2]; })].forEach(([x, y, d], i) => { if (Math.hypot(x - s.x, y - s.y) < d && hop[i] > .9) hop[i] = 0; }); };
  opt.hero.addEventListener("pointerdown", tapped, { passive: true });
  const ro = new ResizeObserver(size); ro.observe(el);
  Promise.all(wait).then(() => { if (dead.v) return; draw(true); opt.onReady(); });
  return {
    front, go: (i) => { if (i === goal) return; goal = i; opt.onFront(goal); if (raf) busy = true; else { cur.forEach((c, n) => Object.assign(c, step(slot(n)))); places(); draw(true); } },
    run: (v) => { on = v; set(); }, pause: (v) => { held = v; set(); },
    destroy: () => { dead.v = true; cancelAnimationFrame(raf); ro.disconnect(); opt.hero.removeEventListener("pointerdown", tapped); },
  };
}
