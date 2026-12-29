// The first screen as one live scene (owner, 30 ธ.ค., round 7): a sky, a clear pool, three flat clips in a row that starts in the middle and
// runs off to the right, one mascot sunbathing in a swim ring, two tumbling through the air, and the things Hamster Hub is about on clouds and
// floats. Plain WebGL2, no library. Everything is drawn twice: first upside down into a small picture that the water then shows as its
// reflection. Units: the hero's half height is 1 on screen; the water is the plane y = 0, z goes away from us.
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
const SPRITE = HEAD + `in vec2 q,uv; in vec3 w; uniform sampler2D tx; uniform float alpha,mir,wet; uniform vec2 bend; void main(){ vec2 u=uv; u.x+=bend.x*sin(q.y*3.1+t*2.)*q.y; vec4 c=texture(tx,u); if(u.x<uv.x-1.)discard;
  if(wet>0.){ float y=w.y-.018*sin(w.x*7.+t*1.7)-.010*sin(w.x*15.-t*2.3); if(mir<0.){ if(y<0.)discard; } else { float k=exp(min(y,0.)*5.5), e=fwidth(y)*.8; vec4 b=vec4(mix(vec3(.12,.70,.82)*c.a,c.rgb,.62*k),c.a)*k*.92; c.rgb+=vec3(.7,.95,1.)*c.a*.40*exp(-max(y,0.)*30.); c=mix(b,c,smoothstep(-e,e,y)); } } o=c*alpha; }`;
const SCREEN = HEAD + `in vec2 q,uv; in vec3 w; uniform sampler2D tx; uniform float mir,ar,fit,dim; void main(){ if(w.y<0.)discard; vec2 v=q; float a=ar/fit; if(a>1.)v.y=(v.y-.5)/a+.5; else v.x=(v.x-.5)*a+.5;
  vec3 c=texture(tx,vec2(v.x,1.-v.y)).rgb; vec2 e=min(q,1.-q)/fwidth(q); float k=clamp(min(e.x,e.y),0.,1.); o=vec4(mix(c,${HAZE},dim)*k,k); }`;
const SHADE = HEAD + `in vec2 q; in vec3 w; uniform vec4 box; uniform float amp; void main(){ vec2 P=(q-.5)*box.xy; vec2 d=abs(P)-box.zw; float l=length(max(d,0.)); o=vec4(vec3(.0,.10,.26),1.)*exp(-l*4.2)*smoothstep(1.,.7,max(abs(q.x-.5),abs(q.y-.5))*2.)*amp; }`;
const GLOW = HEAD + `in vec2 q; in vec3 w; uniform vec4 box; uniform float mir,amp; void main(){ if(w.y<0.){o=vec4(0);return;} vec2 P=(q-.5)*box.xy; vec2 d=abs(P)-box.zw; float l=length(max(d,0.))+min(max(d.x,d.y),0.);
  float br=.88+.12*sin(t*.9); float g=.62*exp(-max(l,0.)*4.6)+.24*exp(-max(l,0.)*1.5); g*=smoothstep(1.,.55,max(abs(q.x-.5),abs(q.y-.5))*2.);
  float up=max(P.y-box.w*.2,0.); float ang=P.x/(up*.55+box.z); float ray=(.5+.5*sin(ang*9.+t*.16))*(.5+.5*sin(ang*17.-t*.11)); ray*=exp(-ang*ang*2.2)*exp(-max(P.y-box.w,0.)*.75)*step(box.w,P.y)*.26;
  o=vec4(vec3(1.,.90,.60)*(g+ray)*br*amp,0.); }`;
const MIST = HEAD + `in vec2 q; in vec3 w; uniform sampler2D tx; uniform float seed,alpha; void main(){ vec2 p=vec2(w.x*.035+seed,q.y*.16+seed); float n=texture(tx,p+vec2(t*.0035,0.)).b*.6+texture(tx,p*2.3-vec2(t*.006,.0)).g*.55;
  float a=smoothstep(.42,.95,n)*smoothstep(0.,.35,q.y)*smoothstep(1.,.35,q.y)*smoothstep(0.,.15,q.x)*smoothstep(1.,.85,q.x)*alpha; o=vec4(vec3(.95,.99,1.)*a,a); }`;

export type Clip = { id: string; title: string; by: string; short?: string };
export type Pool = { front: () => number; go: (i: number) => void; run: (on: boolean) => void; pause: (on: boolean) => void; destroy: () => void };
type V3 = [number, number, number];
type Opt = { art: string; clips: Clip[]; videos: HTMLVideoElement[]; calm: boolean; font: string; place: (i: number, r: { x: number; y: number; w: number; h: number; z: number }) => void; onFront: (i: number) => void; onReady: () => void; hero: HTMLElement };

export function startPool(el: HTMLCanvasElement, opt: Opt): Pool | null {
  const got = el.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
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
  let P: Record<"sky" | "water" | "sprite" | "screen" | "glow" | "shade" | "mist", Prog>;
  try { P = { sky: make(FULL, SKY), water: make(FULL, WATER), sprite: make(VS, SPRITE), screen: make(VS, SCREEN), glow: make(VS, GLOW), shade: make(VS, SHADE), mist: make(VS, MIST) }; } catch (e) { console.warn(e); return null; }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  // --- pictures
  type Tex = { t: WebGLTexture; w: number; h: number; ok: boolean };
  const blank = (): Tex => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return { t, w: 1, h: 1, ok: false }; };
  const wait: Promise<void>[] = [];
  const fill = (x: Tex, src: TexImageSource, w: number, h: number, repeat = false, mips = true) => {
    gl.bindTexture(gl.TEXTURE_2D, x.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); const r = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mips) gl.generateMipmap(gl.TEXTURE_2D); x.w = w; x.h = h; x.ok = true;
  };
  const pic = (name: string, repeat = false) => { const x = blank(), im = new Image(); im.src = opt.art + name + ".webp"; wait.push(im.decode().then(() => { if (!dead.v) fill(x, im, im.naturalWidth, im.naturalHeight, repeat); }).catch(() => {})); return x; };
  let tall = false;
  const measure = () => { const r = opt.hero.getBoundingClientRect(); tall = r.width / r.height < .92; };
  measure();
  let named = tall;
  const T = { sky: pic("sky"), water: pic("water", true), puff: pic("puff"), sun: pic("ham-sun"), sun2: pic("ham-sun2"), a1: pic("ham-fly"), a2: pic("ham-tumble"), b1: pic("ham-star"), b2: pic("ham-sleepy"), game: pic("thing-game"), web: pic("thing-web"), iot: pic("thing-iot"), port: pic("thing-port"), tcas: pic("thing-tcas") };
  const films = opt.clips.map((c) => pic(c.id));
  // the names on the clips: white letters with a thick dark edge, like the headline
  const CW = 1200, CH = 170, cap = blank(), names = () => {
    const c = document.createElement("canvas"); c.width = CW; c.height = CH * opt.clips.length; const g = c.getContext("2d")!; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#332b63"; g.fillStyle = "#fff";
    opt.clips.forEach((f, i) => { const y = i * CH + CH / 2; let s = 96, x = 0; const put = (pass: number) => { g.lineWidth = s * .34; let at = x; for (const w of tall && f.short ? [f.short] : [f.title, f.by]) { g.font = `700 ${s}px ${opt.font}`; if (pass === 1) g.strokeText(w, at, y); if (pass === 2) g.fillText(w, at, y); at += g.measureText(w).width + s * .38; } const all = at - x - s * .38 + s * .34; x = (CW - all) / 2 + s * .17; return all; }; while (put(0) > CW - 40) s -= 2; put(1); put(0); put(2); });
    fill(cap, c, CW, CH * opt.clips.length);
  };
  wait.push(document.fonts.ready.then(() => { if (!dead.v) names(); }));
  // --- the mirror picture
  const mt = gl.createTexture()!, fb = gl.createFramebuffer()!; let mw = 0, mh = 0;
  // --- size and camera
  let W = 0, H = 0, asp = 1, q = 1, fit = 1; // fit = headline and clip share the height of a squarer phone or tablet
  const cam = { f: 1.4, h: 1.52, y: .02 };
  const size = () => {
    measure(); const r = el.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, tall ? 2 : 1.75, Math.sqrt((tall ? 1.5e6 : 3.2e6) / Math.max(1, r.width * r.height))) * q;
    W = el.width = Math.max(2, Math.round(r.width * d)); H = el.height = Math.max(2, Math.round(r.height * d)); asp = r.width / r.height; fit = Math.min(1, .46 / asp);
    if (tall) { cam.h = 1.12; cam.y = .06; } else { cam.h = 1.52; cam.y = .02; }
    mw = Math.max(2, W >> 1); mh = Math.max(2, H >> 1);
    gl.bindTexture(gl.TEXTURE_2D, mt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, mw, mh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mt, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (named !== tall && cap.ok) names(); named = tall; places(); draw();
  };
  // --- the clips: one big in the middle, the next ones follow it to the right, corner to corner (owner's sketch). turn = which one is in the middle
  let turn = 0, goal = 0; const N = opt.clips.length, slotOf = (i: number) => i - turn;
  const front = () => Math.max(0, Math.min(N - 1, Math.round(turn)));
  const mix = (a: number, b: number, k: number) => a + (b - a) * k;
  // sizes and places on the screen for a whole step along the row; in between they are mixed. w = width, x y = middle, r = tilt
  const step = (n: number) => {
    const w0 = tall ? 1.66 * asp * fit : Math.min(1.24, asp * .8), a = Math.abs(n), sg = Math.sign(n), my = tall ? .09 : .015; if (!a) return { w: w0, x: 0, y: my, r: 0 };
    const w1 = w0 * (tall ? .62 : .405), w2 = w1 * .96, x1 = w0 / 2 + w1 * .485; if (a === 1) return { w: w1, x: sg * x1, y: my + w0 * (tall ? .06 : .10), r: sg * .085 };
    return { w: w2, x: sg * (x1 + (w1 + w2) * .475 * (a - 1)), y: my + w0 * (tall ? .10 : .155), r: sg * -.13 };
  };
  const shape = (i: number, t: number) => {
    const s = slotOf(i), f = Math.floor(s), k = s - f, a = step(f), b = step(f + 1), z = 6 + .25 * Math.min(1, Math.abs(s)) + .1 * Math.max(0, Math.abs(s) - 1), u = z / cam.f;
    const sy = mix(a.y, b.y, k) + .010 * Math.sin(t * .8 + i * 2.1), w = mix(a.w, b.w, k) * u;
    return { i, k: Math.min(1, Math.abs(s)), x: mix(a.x, b.x, k) * u, y: cam.h + (sy - cam.y) * u, z, w, h: w * 9 / 16, roll: mix(a.r, b.r, k) + .010 * Math.sin(t * .6 + i * 1.7) }; // y = middle
  };
  const pt = (x: number, y: number, z: number) => ({ x: x * cam.f / z, y: cam.y + (y - cam.h) * cam.f / z });
  const places = () => { for (let i = 0; i < N; i++) { const s = shape(i, 0), a = pt(s.x - s.w / 2, s.y - s.h / 2, s.z), b = pt(s.x + s.w / 2, s.y + s.h / 2, s.z); opt.place(i, { x: (a.x / asp + 1) / 2, y: (1 - b.y) / 2, w: (b.x - a.x) / asp / 2, h: (b.y - a.y) / 2, z: s.k < .5 ? 2 : 1 }); } };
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
  const screen = (s: ReturnType<typeof shape>) => {
    const c = Math.cos(s.roll), n = Math.sin(s.roll), rect = (u: Prog["u"], w: number, h: number, dx = 0, dy = 0, uv?: number[]) => quad(u, [s.x + dx * c - (dy - h / 2) * n, s.y + dx * n + (dy - h / 2) * c, s.z], [w * c, w * n, 0], [-h * n, h * c, 0], uv);
    if (mir > 0) { const u = use(P.shade), G = 1.6; gl.uniform4f(u.box, s.w + G, s.h + G, s.w / 2 - .1, s.h / 2 - .1); gl.uniform1f(u.amp, .30); rect(u, s.w + G, s.h + G, 0, -.10); }
    if (s.i === 0) { const u = use(P.glow), G = 5; gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.uniform4f(u.box, s.w + G, s.h + G, s.w / 2, s.h / 2); gl.uniform1f(u.amp, 1 - .55 * s.k); rect(u, s.w + G, s.h + G); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
    const u = use(P.screen); tex(u.tx, films[s.i].t); gl.uniform1f(u.ar, s.w / s.h); gl.uniform1f(u.fit, films[s.i].w / films[s.i].h); gl.uniform1f(u.dim, 0); rect(u, s.w, s.h);
    if (cap.ok && mir > 0) { const v = use(P.sprite), w = s.w * (tall ? 1.02 : s.i === 0 ? .98 : .96); tex(v.tx, cap.t); gl.uniform1f(v.alpha, tall ? 1 - .9 * s.k : 1); gl.uniform1f(v.wet, 0); gl.uniform2f(v.bend, 0, 0); rect(v, w, w * CH / CW, tall || !s.i ? 0 : s.w * .035, -s.h / 2 - (tall ? .085 : .03), [0, s.i / N, 1, (s.i + 1) / N]); }
  };
  // --- the mascots and the things. hop = seconds since someone tapped it
  const hop = [9, 9, 9], rip: number[][] = [0, 1, 2, 3, 4].map(() => [0, 0, 9, 0]); let rn = 0;
  const drop = (x: number, z: number, p = 1) => { rip[rn] = [x, z, 0, p]; rn = (rn + 1) % 5; };
  const up = (i: number) => { const a = hop[i]; return a < .9 ? Math.sin(a / .9 * Math.PI) : 0; };
  const ease = (a: number, b: number, v: number) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  const onScreen = (sx: number, sy: number, z: number) => ({ x: sx * asp * z / cam.f, y: cam.h + (sy - cam.y) * z / cam.f });
  // A flier drifts about, rises like a balloon, then loses it: falls with a somersault, dizzy, and floats up again.
  const flier = (i: number, t: number) => {
    const E = tall, T0 = i ? 11.3 : 9.4, ph = ((t / T0 + (i ? .30 : .12)) % 1 + 1) % 1, fall = ease(.60, .80, ph), rise = ph < .6 ? ease(0, .58, ph) : 1 - fall, z = i ? 5.4 : 5.1;
    const home = i ? (E ? [.74, .385] : [.855, .60]) : (E ? [-.68, .395] : [-.62, .18]), sway = E ? .08 : i ? .05 : .11;
    const sx = home[0] + sway * Math.sin(t * (i ? .21 : .26) + i * 2) + .03 * Math.sin(t * 1.3 + i), sy = home[1] + (E ? .05 : i ? .10 : .16) * (rise - .5) + .02 * Math.sin(t * 1.7 + i * 3), dizzy = ph > .57 && ph < .97;
    const spin = (i ? -1 : 1) * 2 * Math.PI * ease(.58, .84, ph), r = spin + .22 * Math.sin(t * .9 + i * 2) + (dizzy ? .12 * Math.sin(t * 5) : 0) + (hop[i + 1] < .9 ? 2 * Math.PI * ease(0, .9, hop[i + 1]) : 0);
    const pop = ph > .57 && ph < .62 ? Math.sin((ph - .57) / .05 * Math.PI) * .10 : 0;
    return { ...onScreen(sx, sy, z), z, r, dizzy, h: (E ? .215 : i ? .36 : .40) * z / cam.f, sq: 1 + .035 * Math.sin(t * 2.4 + i) - pop };
  };
  const cast = () => {
    const t = now, E = tall, z = (E ? 3.2 : 3.95) + .08 * Math.sin(t * .13), sx = (E ? -.64 : -.755) + (E ? .03 : .035) * Math.sin(t * .17);
    return { sun: { x: sx * asp * z / cam.f, z, y: .03 * Math.sin(t * 1.1), r: .045 * Math.sin(t * .8), w: (E ? .355 : .62) * z / cam.f }, fly: [flier(0, t), flier(1, t)] };
  };
  type Cast = ReturnType<typeof cast>;
  // drawn round their middle, so they can turn over
  const mid = (t: Tex, x: number, y: number, z: number, h: number, r: number, o: Partial<Pose> = {}) => sprite({ t, x: x + h / 2 * Math.sin(r), y: y - h / 2 * Math.cos(r), z, h, r, ...o });
  const sun = (c: Cast) => { const p = c.sun, h = p.w * T.sun.h / T.sun.w; const laugh = hop[0] < 1.4 || now % 13 > 9.5; sprite({ t: laugh && T.sun2.ok ? T.sun2 : T.sun, x: p.x, y: p.y - h * .16 + up(0) * .22, z: p.z, h, r: p.r, wet: 1, bend: .004, sq: 1 + .012 * Math.sin(now * 1.6) + (hop[0] < .9 ? .06 * Math.cos(hop[0] * 8) : 0) }); };
  const flies = (c: Cast, i: number) => { const p = c.fly[i], t = i ? (p.dizzy ? T.b2 : T.b1) : (p.dizzy ? T.a2 : T.a1); mid(t, p.x, p.y + up(i + 1) * .3, p.z, p.h, p.r, { sq: p.sq, bend: .010 }); };
  // the things: [picture, screen x, screen y, size, depth, on: a cloud or the water]
  type Thing = [Tex, number, number, number, number, "sky" | "sea"];
  const goods = (): Thing[] => tall ? [[T.game, -.78, .595, .115, 9, "sky"], [T.web, .79, .595, .125, 9.4, "sky"], [T.port, .66, 0, .22, 3.5, "sea"], [T.tcas, .85, 0, .16, 2.62, "sea"], [T.iot, -.85, 0, .14, 2.52, "sea"]]
    : [[T.game, -.80, .60, .24, 9, "sky"], [T.iot, -.90, .15, .24, 9.4, "sky"], [T.web, .59, 0, .25, 4.5, "sea"], [T.port, .86, 0, .34, 3.75, "sea"], [T.tcas, .77, 0, .22, 6.6, "sea"]];
  const thing = ([t, sx, sy, s, z, on]: Thing, i: number) => { if (!t.ok) return; const k = z / cam.f, h = s * k, w = h * t.w / t.h, b = Math.sin(now * (.7 + i * .09) + i * 1.9);
    if (on === "sea") { sprite({ t, x: sx * asp * k + .05 * Math.sin(now * .3 + i), y: -h * .13 + .03 * b, z, h, r: .07 * Math.sin(now * .85 + i), wet: 1 }); return; }
    const p = onScreen(sx + .012 * Math.sin(now * .21 + i * 2), sy + .010 * b, z), cw = Math.max(w * 1.5, h * 1.7), ch = cw * T.puff.h / T.puff.w;
    sprite({ t, x: p.x, y: p.y - h * .10, z: z + .01, h, r: .05 * Math.sin(now * .8 + i) }); if (T.puff.ok) sprite({ t: T.puff, x: p.x, y: p.y - ch * .82, z, h: ch, flip: i % 2 ? -1 : 1 }); };
  const world = () => {
    { const u = use(P.sky); tex(u.tx, T.sky.t); gl.uniform1f(u.span, Math.max(asp * 2.02, 2.6)); gl.uniform1f(u.mid, tall ? .22 : .5); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  };
  const things = () => {
    const c = cast(), list: [number, () => void][] = [[c.sun.z, () => sun(c)], [c.fly[0].z, () => flies(c, 0)], [c.fly[1].z, () => flies(c, 1)]];
    for (let i = 0; i < N; i++) { const s = shape(i, now); list.push([s.z, () => screen(s)]); }
    goods().forEach((g, i) => list.push([g[4], () => thing(g, i)]));
    if (mir > 0) for (const [z, y, h, al, sd] of [[24, -.9, 3.2, .75, .1], [11, -.35, 1.25, .42, .5]]) list.push([z, () => { const u = use(P.mist); tex(u.tx, T.water.t); gl.uniform1f(u.seed, sd); gl.uniform1f(u.alpha, al); const w = asp * 2.4 * z / cam.f; quad(u, [0, y, z], [w, 0, 0], [0, h, 0]); }]);
    list.sort((a, b) => b[0] - a[0]).forEach((e) => e[1]());
  };
  const draw = () => {
    if (!W || dead.v) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, mw, mh); mir = -1; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); world(); things();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); mir = 1; gl.clear(gl.COLOR_BUFFER_BIT); world();
    const u = use(P.water), c = cast(), ob: number[] = []; tex(u.tx, T.water.t); tex(u.mirr, mt);
    ob.push(c.sun.x, c.sun.z + .02, c.sun.w * .47, c.sun.w * .24); for (const [t, sx, , s, z, on] of goods()) if (on === "sea") { const k = z / cam.f; ob.push(sx * asp * k + .05 * Math.sin(now * .3 + goods().findIndex((g) => g[0] === t)), z, s * k * t.w / t.h * .42, s * k * .20); }
    while (ob.length < 24) ob.push(0, 0, 0, 0);
    gl.uniform4fv(u.ob, ob); gl.uniform4fv(u.rip, rip.flat()); gl.uniform4f(u.calm, 0, tall ? -.56 : -.52, tall ? .36 : .86, tall ? .20 : .16); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    things();
  };
  // --- films: a new picture is copied only when the video has one
  const fresh = opt.videos.map(() => false); const has = "requestVideoFrameCallback" in HTMLVideoElement.prototype;
  opt.videos.forEach((v, i) => { if (!has) return; const f = () => { if (dead.v) return; fresh[i] = true; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); });
  const film = () => opt.videos.forEach((v, i) => { if (v.readyState < 2 || v.paused || (has && !fresh[i])) return; fresh[i] = false; fill(films[i], v, v.videoWidth, v.videoHeight, false, false); });
  // --- clock. If the device cannot keep up, the picture gets a little coarser instead of slower
  let raf = 0, last = 0, on = false, held = false, slow = 0, count = 0, was = 0;
  const tick = (ms: number) => {
    raf = requestAnimationFrame(tick); const dt = Math.min(.05, (ms - last) / 1000 || .016), real = ms - last; last = ms; now += dt;
    if (real < 200) { slow += real; if (++count === 50) { const m = slow / 50; if (m > 24 && q > .5) { q = Math.max(.5, q * .82); size(); } slow = count = 0; } }
    if (Math.abs(goal - turn) > .001) { turn += (goal - turn) * (1 - Math.exp(-dt * 7)); const f = front(); if (f !== was) { was = f; opt.onFront(f); } if (Math.abs(goal - turn) <= .001) { turn = goal; } places(); }
    hop.forEach((a, i) => { if (a < 2) { hop[i] = a + dt; if (a < .9 && hop[i] >= .9 && !i) { const c = cast(); drop(c.sun.x, c.sun.z, 1.4); } } }); rip.forEach((r) => { r[2] += dt; if (r[2] > 4) r[3] = 0; });
    film(); draw();
  };
  const set = () => { const go = on && !held && !opt.calm && !dead.v; if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; } };
  // --- touch: ripples under the finger, a hop for a tapped mascot, a swipe turns the screens on the phone
  const at = (e: PointerEvent) => { const r = opt.hero.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width * 2 - 1) * asp, y: 1 - (e.clientY - r.top) / r.height * 2 }; };
  let lastDrop = 0; const wave = (e: PointerEvent, p: number, gap: number) => { const s = at(e); if (s.y > cam.y - .06 || now - lastDrop < gap) return; lastDrop = now; const z = cam.f * cam.h / (cam.y - s.y); drop(s.x * z / cam.f, z, p); };
  const moved = (e: PointerEvent) => { if (raf && e.pointerType === "mouse") wave(e, .45, .28); };
  const tapped = (e: PointerEvent) => { if (!raf) return; wave(e, 1, .1); const s = at(e), c = cast(), S = pt(c.sun.x, c.sun.y + c.sun.w * .3, c.sun.z); [[S.x, S.y, tall ? .2 : .3], ...c.fly.map((p) => { const m = pt(p.x, p.y, p.z); return [m.x, m.y, tall ? .15 : .2]; })].forEach(([x, y, d], i) => { if (Math.hypot(x - s.x, y - s.y) < d && hop[i] > .9) hop[i] = 0; }); };
  opt.hero.addEventListener("pointermove", moved, { passive: true }); opt.hero.addEventListener("pointerdown", tapped, { passive: true });
  const ro = new ResizeObserver(size); ro.observe(el);
  Promise.all(wait).then(() => { if (dead.v) return; draw(); opt.onReady(); });
  return {
    front, go: (i) => { let d = slotOf(i); if (Math.abs(d) < .3) return; goal = i; if (!raf) { turn = goal; places(); opt.onFront(front()); draw(); } },
    run: (v) => { on = v; set(); }, pause: (v) => { held = v; set(); },
    destroy: () => { dead.v = true; cancelAnimationFrame(raf); ro.disconnect(); opt.hero.removeEventListener("pointermove", moved); opt.hero.removeEventListener("pointerdown", tapped); },
  };
}
