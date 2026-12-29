// The first screen as one live 3D scene (owner, 30 ธ.ค.): a sky, a clear pool, three screens that really stand in the water, and the mascots
// drifting on floats rendered in Blender. Plain WebGL2, no library. Everything is drawn twice: first upside down into a small picture that
// the water then shows as its reflection. Units: the hero's half height is 1 on screen; the water is the plane y = 0, z goes away from us.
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
const WATER = HEAD + `in vec2 s; uniform sampler2D tx,mirr; uniform vec4 ob[6]; uniform vec4 rip[5]; uniform vec4 lip; uniform vec4 calm;
vec3 W(vec2 p){ return texture(tx,p).rgb; }
float H(vec2 p){ return texture(tx,p*.11+t*vec2(.006,.011)).g+.6*texture(tx,p*.23+t*vec2(-.013,.008)).g; }
float net(vec2 p){ vec2 d=(vec2(texture(tx,p*.09+t*.008).g,texture(tx,p*.09-t*.009+.5).g)-.5)*.5; p+=d;
  float a=texture(tx,p*.21+t*vec2(.006,.009)).r, b=texture(tx,p*.17+vec2(.37,.11)-t*vec2(.007,.005)).r; return a*.62+b*.62+a*b*1.4; }
void main(){
  float edge=lip.x+lip.y*sin(s.x*2.1+1.3)+.006*sin(s.x*9.+t*1.1)+.004*sin(s.x*17.-t*1.7);
  if(s.y>cam.z){ o=vec4(0); return; }
  if(s.y>edge){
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
    float bend=smoothstep(.10,0.,s.y-edge); c=mix(c,c*vec3(.72,.93,1.)+vec3(.0,.05,.08),bend); c+=vec3(.75,1.,1.)*pow(smoothstep(.035,.0,abs(s.y-edge-.012)),2.)*.75;
    o=vec4(c,1.); return; }
  // over the edge: the pool spills down into the dark
  float d=(edge-s.y)/lip.z, x=s.x*lip.w+.05*sin(d*5.+s.x*3.)*d; float f=sqrt(d*d+.12*d)*.9;                 // it speeds up as it falls
  float a=texture(tx,vec2(x*.55,f*.13-t*.085)).g, b=texture(tx,vec2(x*1.7+.3,f*.20-t*.15)).g, c2=texture(tx,vec2(x*4.3,f*.30-t*.24)).g;
  float body=texture(tx,vec2(x*.16,.31+t*.003)).b, st=a*.42+b*.36+c2*.22;                                 // long threads, thinner and thinner
  float open=mix(-.05,.80,smoothstep(0.,.62,d))-.30*(body-.5); float al=smoothstep(open,open+.34,st)*(1.-smoothstep(.45,1.,d)); al*=mix(.96,.80,smoothstep(0.,.3,d));
  float mist=.26*exp(-pow((d-.62)/.30,2.))*(.3+texture(tx,vec2(x*.12,d*.3-t*.03)).b)*(1.-smoothstep(.75,1.,d));
  float hi=smoothstep(.50,.86,b*.55+c2*.45); vec3 col=mix(vec3(.08,.62,.80),vec3(.42,.88,.95),a); col=mix(col,vec3(.95,1.,1.),hi*(.55+.45*smoothstep(0.,.4,d))); col+=vec3(.55,.75,.75)*exp(-d*34.);
  float g=.60*exp(-d*4.5); float A=clamp(al+mist,0.,1.); vec3 pm=col*al+vec3(.45,.82,.95)*mist*(1.-al)+vec3(.02,.36,.52)*g*(1.-A);
  o=vec4(pm,clamp(A+g*.55,0.,1.)); }`;
const SPRITE = HEAD + `in vec2 q,uv; in vec3 w; uniform sampler2D tx; uniform float alpha,mir,wet; uniform vec2 bend; void main(){ vec2 u=uv; u.x+=bend.x*sin(q.y*3.1+t*2.)*q.y; vec4 c=texture(tx,u); if(u.x<uv.x-1.)discard;
  if(wet>0.){ float y=w.y-.018*sin(w.x*7.+t*1.7)-.010*sin(w.x*15.-t*2.3); if(mir<0.){ if(y<0.)discard; } else { float k=exp(min(y,0.)*5.5), e=fwidth(y)*.8; vec4 b=vec4(mix(vec3(.12,.70,.82)*c.a,c.rgb,.62*k),c.a)*k*.92; c.rgb+=vec3(.7,.95,1.)*c.a*.40*exp(-max(y,0.)*30.); c=mix(b,c,smoothstep(-e,e,y)); } } o=c*alpha; }`;
const SCREEN = HEAD + `in vec2 q,uv; in vec3 w; uniform sampler2D tx,cap; uniform vec4 box; uniform vec3 fr; uniform float mir,holy,face,row,dim; uniform float fit;
void main(){ vec2 P=q*box.xy; vec3 c; float lit=0.;
  if(face>.5){ c=mix(vec3(.62,.80,.90),fr,.35)*(.62+.3*q.y); if(holy>.5)c=vec3(1.,.86,.58)*(.85+.15*q.y); }
  else { float b=box.z, cb=box.w; vec2 V=vec2(P.x-b,P.y-cb); vec2 S=vec2(box.x-2.*b,box.y-b-cb); vec2 in2=V/S;
    float dI=min(min(V.x,S.x-V.x),min(V.y,S.y-V.y)), dO=min(min(P.x,box.x-P.x),min(P.y,box.y-P.y));
    vec2 vt=in2; float ax=(S.x/S.y)/fit; if(ax>1.)vt.y=(vt.y-.5)/ax+.5; else vt.x=(vt.x-.5)*ax+.5;
    vec3 vid=texture(tx,vec2(vt.x,1.-vt.y)).rgb; float aa=fwidth(P.y)*.8;
    float bev=smoothstep(0.,.05,dO); vec3 f=fr*(.90+.10*bev); f+=.10*smoothstep(.03,0.,abs(P.y-box.y+.02)); f*=mix(.86,1.,smoothstep(-.06,0.,-dI*-1.)*.0+1.);
    f*=1.-.20*exp(-max(-dI,0.)*22.);
    if(holy>.5){ float br=.5+.5*sin(t*.9); f=mix(vec3(1.,.90,.66),vec3(1.,.985,.93),smoothstep(b*.9,b*.1,abs(-dI-b*.5)*2.))*(1.+.05*br); }
    vec2 L=vec2((P.x-b)/S.x,(P.y-.24)/(cb-.27)); if(L.y>0.&&L.y<1.&&L.x>0.&&L.x<1.){ float k=texture(cap,vec2(L.x,(row+1.-L.y)/3.)).a; f=mix(f,vec3(.05,.16,.28),k); }
    c=mix(f,vid,smoothstep(-aa,aa,dI)); c+=.05*smoothstep(.0,.9,in2.x+in2.y-1.1)*step(0.,dI); lit=1.; }
  float wl=.02*sin(w.x*5.+t*1.6)+.012*sin(w.x*11.-t*2.1); float y=w.y-wl;
  if(mir<0.){ if(y<0.)discard; o=vec4(c,1.); return; }
  c=mix(c,${HAZE},dim); float k=exp(min(y,0.)*4.2), al=k*.85, e=fwidth(y)*.8; vec4 b=vec4(mix(vec3(.06,.55,.72),c,.42*k)*al,al);
  o=mix(b,vec4(c+vec3(.8,.98,1.)*.55*exp(-max(y,0.)*34.),1.),smoothstep(-e,e,y)); }`;
const GLOW = HEAD + `in vec2 q; in vec3 w; uniform vec4 box; uniform float mir,amp; void main(){ if(w.y<0.){o=vec4(0);return;} vec2 P=(q-.5)*box.xy; vec2 d=abs(P)-box.zw; float l=length(max(d,0.))+min(max(d.x,d.y),0.);
  float br=.88+.12*sin(t*.9); float g=.62*exp(-max(l,0.)*4.6)+.24*exp(-max(l,0.)*1.5); g*=smoothstep(1.,.55,max(abs(q.x-.5),abs(q.y-.5))*2.);
  float up=max(P.y-box.w*.2,0.); float ang=P.x/(up*.55+box.z); float ray=(.5+.5*sin(ang*9.+t*.16))*(.5+.5*sin(ang*17.-t*.11)); ray*=exp(-ang*ang*2.2)*exp(-max(P.y-box.w,0.)*.75)*step(box.w,P.y)*.26;
  o=vec4(vec3(1.,.90,.60)*(g+ray)*br*amp,0.); }`;
const MIST = HEAD + `in vec2 q; in vec3 w; uniform sampler2D tx; uniform float seed,alpha; void main(){ vec2 p=vec2(w.x*.035+seed,q.y*.16+seed); float n=texture(tx,p+vec2(t*.0035,0.)).b*.6+texture(tx,p*2.3-vec2(t*.006,.0)).g*.55;
  float a=smoothstep(.42,.95,n)*smoothstep(0.,.35,q.y)*smoothstep(1.,.35,q.y)*smoothstep(0.,.15,q.x)*smoothstep(1.,.85,q.x)*alpha; o=vec4(vec3(.95,.99,1.)*a,a); }`;

export type Clip = { id: string; title: string; by: string };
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
  let P: Record<"sky" | "water" | "sprite" | "screen" | "glow" | "mist", Prog>;
  try { P = { sky: make(FULL, SKY), water: make(FULL, WATER), sprite: make(VS, SPRITE), screen: make(VS, SCREEN), glow: make(VS, GLOW), mist: make(VS, MIST) }; } catch (e) { console.warn(e); return null; }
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
  const heads: Partial<Record<"wide" | "tall", Tex>> = {};
  const head = () => { const k = tall ? "tall" : "wide"; return heads[k] ??= pic("head-" + k); };
  const measure = () => { const r = opt.hero.getBoundingClientRect(); tall = r.width / r.height < .92; };
  measure(); head();
  const T = { sky: pic("sky"), water: pic("water", true), puff: pic("puff"), ring: pic("ring"), raft: pic("raft"), plane: pic("plane"), peach: pic("ham-peach"), grey: pic("ham-grey"), calico: pic("ham-calico") };
  const films = opt.clips.map((c) => pic(c.id));
  // the names on the frames, written with the page's own font
  const cap = blank(), names = () => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 3 * 96; const g = c.getContext("2d")!; g.textBaseline = "middle"; g.fillStyle = "#000";
    opt.clips.forEach((f, i) => { const y = i * 96 + 48; let s = 50; const big = i === 0; let x = 0; const put = (go: boolean) => { g.font = `700 ${s}px ${opt.font}`; const w = g.measureText(f.title).width; if (go) g.fillText(f.title, x, y); g.font = `500 ${s * .92}px ${opt.font}`; if (go) g.fillText(f.by, x + w + 20, y); const all = 20 + w + g.measureText(f.by).width; x = (1024 - all) / 2; return all; }; if (big) s = 44; while (put(false) > 1004) s -= 2; put(true); });
    fill(cap, c, 1024, 288);
  };
  wait.push(document.fonts.ready.then(() => { if (!dead.v) names(); }));
  // --- the mirror picture
  const mt = gl.createTexture()!, fb = gl.createFramebuffer()!; let mw = 0, mh = 0;
  // --- size and camera
  let W = 0, H = 0, asp = 1, ext = 1, q = 1, top0 = .87, fit = 1; // top0 = just under the menu bar, fit = headline and screen share the height of a squarer phone or tablet
  const cam = { f: 1.4, h: 1.52, y: .02 };
  const lip: V3 = [-.8, .02, .5];
  const size = () => {
    measure(); const r = el.getBoundingClientRect(), hh = opt.hero.clientHeight, d = Math.min(devicePixelRatio || 1, tall ? 2 : 1.75, Math.sqrt((tall ? 1.5e6 : 3.2e6) / Math.max(1, r.width * r.height))) * q;
    W = el.width = Math.max(2, Math.round(r.width * d)); H = el.height = Math.max(2, Math.round(r.height * d)); asp = r.width / hh; top0 = 1 - 124 / hh; fit = Math.min(1, (top0 + .12) / (2.11 * asp)); ext = hh / r.height; head();
    if (tall) { cam.f = 1.4; cam.h = 1.12; cam.y = .10; lip[0] = -.80; lip[1] = .010; } else { cam.f = 1.4; cam.h = 1.52; cam.y = .02; lip[0] = -.755; lip[1] = .022; }
    lip[2] = 1 + lip[0] + 2 * (1 / ext - 1); mw = Math.max(2, W >> 1); mh = Math.max(2, H >> 1);
    gl.bindTexture(gl.TEXTURE_2D, mt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, mw, mh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mt, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    places(); draw();
  };
  // --- the three screens. slot: 0 in front, -1 left, 1 right; on the phone a swipe turns them
  let turn = 0, goal = 0; const N = opt.clips.length, order = [0, -1, 1]; // clip 0 starts in front, 1 left, 2 right
  const slotOf = (i: number) => { let s = order[i] - turn; s = ((s + 1.5) % 3 + 3) % 3 - 1.5; return s; };
  const front = () => { let b = 0; for (let i = 1; i < N; i++) if (Math.abs(slotOf(i)) < Math.abs(slotOf(b))) b = i; return b; };
  const shape = (i: number, t: number) => {
    const s = slotOf(i), a = Math.min(1, Math.abs(s)), sg = Math.sign(s), k = a * a * (3 - 2 * a);
    const wF = tall ? .86 * asp * fit * 2 * 6 / cam.f : 1.10 * 6 / cam.f * Math.min(1, asp / 1.5), wS = tall ? wF * .98 : wF * .74;
    const w = wF + (wS - wF) * k, b = (i === 0 ? .13 : .10) * w / 5, c = .40 * w / 5 * (tall ? 1.12 : 1) + .20, h = (w - 2 * b) * 9 / 16 + b + c;
    const z = 6 + k * (tall ? 1.7 : 1.35), x = sg * k * (tall ? wF * .985 : wF * .985 + (asp > 1.75 ? .25 : 0)), yaw = -sg * k * (tall ? .42 : .40) + .025 * Math.sin(t * .33 + i * 2);
    const y = -.17 + .045 * Math.sin(t * .72 + i * 2.1), roll = .012 * Math.sin(t * .51 + i);
    return { i, x, y, z, w, h, b, c, yaw, roll, k };
  };
  const pt = (x: number, y: number, z: number) => ({ x: x * cam.f / z, y: cam.y + (y - cam.h) * cam.f / z });
  const places = () => { for (let i = 0; i < N; i++) { const s = shape(i, 0), hw = s.w / 2 * Math.cos(s.yaw), a = pt(s.x - hw, Math.max(0, s.y), s.z), b = pt(s.x + hw, s.y + s.h, s.z); opt.place(i, { x: (a.x / asp + 1) / 2, y: (1 - b.y) / 2, w: (b.x - a.x) / asp / 2, h: (b.y - a.y) / 2, z: s.k < .5 ? 2 : 1 }); } };
  // --- drawing
  const M = { tex: 0 }; let now = 0, mir = 1;
  const use = (g: Prog) => { gl.useProgram(g.p); gl.uniform4f(g.u.cam, cam.f, cam.h, cam.y, 0); gl.uniform2f(g.u.res, asp, ext); if (g.u.t) gl.uniform1f(g.u.t, now); if (g.u.mir) gl.uniform1f(g.u.mir, mir); M.tex = 0; return g.u; };
  const tex = (loc: WebGLUniformLocation | undefined, t: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + M.tex); gl.bindTexture(gl.TEXTURE_2D, t); if (loc) gl.uniform1i(loc, M.tex); M.tex++; };
  const quad = (u: Prog["u"], p: V3, ux: V3, uy: V3, uv = [0, 0, 1, 1]) => { gl.uniform3f(u.p, ...p); gl.uniform3f(u.ux, ...ux); gl.uniform3f(u.uy, ...uy); if (u.uvr) gl.uniform4f(u.uvr, uv[0], uv[1], uv[2], uv[3]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  type Pose = { t: Tex; x: number; y: number; z: number; h: number; r?: number; flip?: number; a?: number; uv?: number[]; wet?: number; bend?: number; sq?: number; w?: number };
  const sprite = (s: Pose) => {
    if (!s.t.ok) return; const u = use(P.sprite), uv = s.uv ?? [0, 0, 1, 1], ar = s.t.w * (uv[2] - uv[0]) / (s.t.h * (uv[3] - uv[1])), h = s.h * (s.sq ?? 1), w = (s.w ?? s.h * ar) / Math.sqrt(s.sq ?? 1) * (s.flip ?? 1), c = Math.cos(s.r ?? 0), n = Math.sin(s.r ?? 0);
    tex(u.tx, s.t.t); gl.uniform1f(u.alpha, s.a ?? 1); gl.uniform1f(u.wet, s.wet ?? 0); gl.uniform2f(u.bend, s.bend ?? 0, 0); quad(u, [s.x, s.y, s.z], [w * c, w * n, 0], [-h * n, h * c, 0], uv);
  };
  const screen = (s: ReturnType<typeof shape>) => {
    const holy = s.i === 0 ? 1 : 0, c = Math.cos(s.yaw), n = Math.sin(s.yaw), D = holy ? .20 : .16, up: V3 = [-s.h * Math.sin(s.roll), s.h * Math.cos(s.roll), 0], ux: V3 = [s.w * c, s.w * Math.sin(s.roll), -s.w * n];
    if (holy) { const u = use(P.glow), G = 5.4; gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.uniform4f(u.box, s.w + G, s.h + G, s.w / 2, s.h / 2); gl.uniform1f(u.amp, 1 - .45 * s.k); quad(u, [s.x, s.y - G / 2, s.z + .02], [s.w + G, 0, 0], [0, s.h + G, 0]); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
    const u = use(P.screen); tex(u.tx, films[s.i].t); tex(u.cap, cap.t); gl.uniform4f(u.box, s.w, s.h, s.b, s.c); gl.uniform3f(u.fr, holy ? 1 : .97, holy ? .96 : .99, holy ? .84 : 1); gl.uniform1f(u.holy, holy); gl.uniform1f(u.row, s.i); gl.uniform1f(u.fit, films[s.i].w / films[s.i].h); gl.uniform1f(u.dim, s.k * (tall ? .22 : .04));
    // the side we can see of the slab
    const sd = s.x * c - 0 * n > 0 ? -1 : 1, e: V3 = [s.x + sd * ux[0] / 2, s.y + (sd * ux[1]) / 2, s.z + sd * ux[2] / 2]; const back: V3 = [n * D, 0, c * D];
    if (s.k > .02 || Math.abs(s.x) > .1) { gl.uniform1f(u.face, 1); quad(u, [e[0] + back[0] / 2, e[1], e[2] + back[2] / 2], back, up); }
    gl.uniform1f(u.face, 0); quad(u, [s.x, s.y, s.z], ux, up);
  };
  // --- the mascots. jump: they hop when someone taps them
  const hop = [9, 9, 9], rip: number[][] = [0, 1, 2, 3, 4].map(() => [0, 0, 9, 0]); let rn = 0;
  const drop = (x: number, z: number, p = 1) => { rip[rn] = [x, z, 0, p]; rn = (rn + 1) % 5; };
  const up = (i: number) => { const a = hop[i]; return a < .9 ? Math.sin(a / .9 * Math.PI) : 0; };
  const cast = () => {
    const t = now, E = tall, S = asp; const edgeX = (z: number) => S * z / cam.f;
    // peach in the ring: near, wanders from the left; grey on the raft: right; calico crosses the sky on a portfolio page
    const pz = (E ? 3.62 : 4.25) + (E ? .08 : .2) * Math.sin(t * .13), px = (E ? .74 : -.80) * edgeX(pz) + (E ? .05 : .26) * Math.sin(t * .17), gz = (E ? 3.75 : 4.9) + (E ? .08 : .3) * Math.sin(t * .11 + 1), gx = (E ? -.77 : .76) * edgeX(gz) + (E ? .04 : .28) * Math.sin(t * .15 + 2);
    const a = t * .085 + 1.15, fx = Math.sin(a), dir = Math.cos(a), sc = E ? .62 : .92, cz = 12.6 + .8 * Math.cos(a * 2);
    return { peach: { x: px, z: pz, y: .035 * Math.sin(t * 1.1), r: .05 * Math.sin(t * .8), s: E ? .43 : .98 }, grey: { x: gx, z: gz, y: .03 * Math.sin(t * .95 + 1), r: .035 * Math.sin(t * .7 + 2), s: E ? .42 : .98 },
      calico: { x: fx * edgeX(cz) * (E ? .78 : .84), y: cam.h + ((E ? .21 + .28 * fx ** 6 : .07 + .40 * fx ** 6) - cam.y + .03 * Math.sin(t * .6)) * cz / cam.f, z: cz, r: .10 * Math.sin(a * 2 + 1) * Math.sign(dir), flip: Math.max(-1, Math.min(1, -dir * 16)), s: sc } };
  };
  type Cast = ReturnType<typeof cast>;
  const peach = (c: Cast) => { const p = c.peach, s = p.s, j = up(0), rw = 2.05 * s, rh = rw * T.ring.h / 2 / T.ring.w, y = p.y - rh * .27;
    sprite({ t: T.ring, x: p.x, y, z: p.z, h: rh, r: p.r, uv: [0, 0, 1, .5], wet: 1 });
    sprite({ t: T.peach, x: p.x + .02, y: y + rh * .20 + j * .55 * s, z: p.z, h: 1.42 * s, r: p.r * 1.6 + .04 * Math.sin(now * 1.9), bend: .012, sq: 1 + .025 * Math.sin(now * 2.2) + (hop[0] < .9 ? .10 * Math.cos(hop[0] * 7) : 0) });
    sprite({ t: T.ring, x: p.x, y, z: p.z, h: rh, r: p.r, uv: [0, .5, 1, 1], wet: 1 }); };
  const grey = (c: Cast) => { const p = c.grey, s = p.s, j = up(1), w = 2.35 * s, h = w * T.raft.h / T.raft.w, y = p.y - h * .20;
    sprite({ t: T.raft, x: p.x, y, z: p.z, h, r: p.r, wet: 1 });
    sprite({ t: T.grey, x: p.x + p.r * .6, y: y + h * .50 + j * .6 * s, z: p.z, h: 1.42 * s, r: p.r * 1.5 + .035 * Math.sin(now * 1.7), bend: .010, sq: 1 + .02 * Math.sin(now * 2 + 1) + (hop[1] < .9 ? .10 * Math.cos(hop[1] * 7) : 0) }); };
  const calico = (c: Cast) => { const p = c.calico, s = p.s * p.z / 6, j = up(2), w = 2.1 * s, h = w * T.plane.h / T.plane.w; if (Math.abs(p.flip) < .04) return; const f = p.flip;
    sprite({ t: T.plane, x: p.x, y: p.y, z: p.z, h, r: p.r, flip: f });
    sprite({ t: T.calico, x: p.x + .30 * s * f, y: p.y + h * .42 + j * .4 * s, z: p.z - .01, h: 1.12 * s, r: p.r + .05 * Math.sin(now * 2.6), flip: f < 0 ? -Math.abs(f) : Math.abs(f), bend: .012, sq: 1 + .03 * Math.sin(now * 2.8) }); };
  const title = () => { const h = head(); if (!h.ok) return; const z = 14, k = z / cam.f, w = (tall ? 1.93 * asp * fit : Math.min(1.80, asp * 1.14, (top0 - .28) / .328)) * k, hh = w * h.h / h.w, top = top0 + .006 * Math.sin(now * .5); sprite({ t: h, x: 0, y: cam.h + (top - cam.y) * k - hh, z, h: hh }); };
  // two near clouds sway beside the headline; they never pass behind it, white on white could not be read
  const puffs = () => { if (!T.puff.ok) return; const z = 18, k = z / cam.f; for (const [x0, y, w, v] of [[-.88, tall ? .20 : .52, tall ? .5 : .62, .07], [.86, tall ? .27 : .70, tall ? .42 : .50, .05]]) { const x = x0 * asp + .07 * Math.sin(now * v * 2); sprite({ t: T.puff, x: x * k, y: cam.h + (y - cam.y) * k, z, h: w * k * T.puff.h / T.puff.w, a: .95 }); } };
  const world = () => {
    { const u = use(P.sky); tex(u.tx, T.sky.t); gl.uniform1f(u.span, Math.max(asp * 2.02, 2.6)); gl.uniform1f(u.mid, tall ? .22 : .5); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    puffs(); if (mir < 0) title();
  };
  const things = () => {
    const c = cast(), list: [number, () => void][] = [[c.peach.z, () => peach(c)], [c.grey.z, () => grey(c)], [c.calico.z, () => calico(c)]];
    for (let i = 0; i < N; i++) { const s = shape(i, now); list.push([s.z, () => screen(s)]); }
    if (mir > 0) list.push([14, title]);
    if (mir > 0) for (const [z, y, h, al, sd] of [[24, -.9, 3.2, .75, .1], [11, -.35, 1.25, .42, .5]]) list.push([z, () => { const u = use(P.mist); tex(u.tx, T.water.t); gl.uniform1f(u.seed, sd); gl.uniform1f(u.alpha, al); const w = asp * 2.4 * z / cam.f; quad(u, [0, y, z], [w, 0, 0], [0, h, 0]); }]);
    list.sort((a, b) => b[0] - a[0]).forEach((e) => e[1]());
  };
  const draw = () => {
    if (!W || dead.v) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, mw, mh); mir = -1; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); world(); things();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); mir = 1; gl.clear(gl.COLOR_BUFFER_BIT); world();
    const u = use(P.water), c = cast(), ob: number[] = []; tex(u.tx, T.water.t); tex(u.mirr, mt);
    ob.push(c.peach.x, c.peach.z + .02, 1.0 * c.peach.s, .52 * c.peach.s, c.grey.x, c.grey.z + .1, 1.12 * c.grey.s, .62 * c.grey.s);
    for (let i = 0; i < 3; i++) { const s = shape(i, now); ob.push(s.x, s.z + .1, s.w * .51 * Math.cos(s.yaw), .16 + s.w * .5 * Math.abs(Math.sin(s.yaw))); } ob.push(0, 0, 0, 0);
    gl.uniform4fv(u.ob, ob); gl.uniform4fv(u.rip, rip.flat()); gl.uniform4f(u.calm, 0, tall ? -.56 : -.47, tall ? .36 : .86, tall ? .20 : .16); gl.uniform4f(u.lip, lip[0], lip[1], lip[2], 1.6); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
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
    hop.forEach((a, i) => { if (a < 1) { hop[i] = a + dt; if (a < .9 && hop[i] >= .9 && i < 2) { const c = cast(); drop(i ? c.grey.x : c.peach.x, i ? c.grey.z : c.peach.z, 1.4); } } }); rip.forEach((r) => { r[2] += dt; if (r[2] > 4) r[3] = 0; });
    film(); draw();
  };
  const set = () => { const go = on && !held && !opt.calm && !dead.v; if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; } };
  // --- touch: ripples under the finger, a hop for a tapped mascot, a swipe turns the screens on the phone
  const at = (e: PointerEvent) => { const r = opt.hero.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width * 2 - 1) * asp, y: 1 - (e.clientY - r.top) / r.height * 2 }; };
  let lastDrop = 0; const wave = (e: PointerEvent, p: number, gap: number) => { const s = at(e); if (s.y > cam.y - .06 || s.y < lip[0] || now - lastDrop < gap) return; lastDrop = now; const z = cam.f * cam.h / (cam.y - s.y); drop(s.x * z / cam.f, z, p); };
  const moved = (e: PointerEvent) => { if (raf && e.pointerType === "mouse") wave(e, .45, .28); };
  const tapped = (e: PointerEvent) => { if (!raf) return; wave(e, 1, .1); const s = at(e), c = cast(); [[c.peach, .75], [c.grey, .75], [c.calico, .3]].forEach(([p0, dy], i) => { const p = p0 as { x: number; y: number; z: number; s: number }, m = pt(p.x, p.y + (dy as number) * p.s, p.z); if (Math.hypot(m.x - s.x, m.y - s.y) < .95 * p.s * cam.f / p.z && hop[i] > .9) hop[i] = 0; }); };
  opt.hero.addEventListener("pointermove", moved, { passive: true }); opt.hero.addEventListener("pointerdown", tapped, { passive: true });
  const ro = new ResizeObserver(size); ro.observe(el);
  Promise.all(wait).then(() => { if (dead.v) return; draw(); opt.onReady(); });
  return {
    front, go: (i) => { let d = slotOf(i); if (Math.abs(d) < .3) return; goal = Math.round(turn + d); if (!raf) { turn = goal; places(); opt.onFront(front()); draw(); } },
    run: (v) => { on = v; set(); }, pause: (v) => { held = v; set(); },
    destroy: () => { dead.v = true; cancelAnimationFrame(raf); ro.disconnect(); opt.hero.removeEventListener("pointermove", moved); opt.hero.removeEventListener("pointerdown", tapped); },
  };
}
