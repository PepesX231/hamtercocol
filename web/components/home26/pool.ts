import { SEA, seaTime } from "./sea";
// The first screen: Hamster Hub's sea under a clear sky. The students' clips are sheets of water that stand up out of it; to change, they fold down into the sea and
// the next ones turn up in their place (owner, 31 ธ.ค.: "ให้มันเป็นน้ำไปเลย พอจะเปลี่ยนก็ให้หุบลงไป และอีกอันหันขึ้นมาแทนเท่ๆ"). Plain WebGL2, no library. Everything is flat and measured on the
// screen: the hero's half height is 1, x to the right, y up. Three passes: the clips into a small picture (for the reflection), sky and sea into a picture
// of their own (every second frame, coarser on a slow device), then that picture with the clips and mascots on top, always at the screen's own sharpness.
const VS = `#version 300 es
in vec2 a; uniform vec4 cam; uniform vec2 res; uniform vec3 p,ux,uy; uniform float mir; uniform vec4 uvr; out vec2 q,uv; out vec3 w;
void main(){ q=a; uv=mix(uvr.xy,uvr.zw,vec2(a.x,1.-a.y)); w=p+ux*(a.x-.5)+uy*a.y; vec3 e=w; e.y*=mir;
  gl_Position=vec4(e.x*cam.x/res.x, ((e.y-cam.y)*cam.x+cam.z*e.z)*res.y+(1.-res.y)*e.z, 0., e.z); }`;
const FULL = `#version 300 es
in vec2 a; out vec2 s; uniform vec2 res; void main(){ s=vec2((a.x*2.-1.)*res.x,(a.y*2.-2.+res.y)/res.y); gl_Position=vec4(a*2.-1.,0.,1.); }`;
const HEAD = `#version 300 es
precision highp float; out vec4 o; uniform float t; uniform vec4 cam; uniform vec2 res;`;
// sky.webp: its clouds keep their shape at the foot of the screen, the blue above them stretches to fill the rest.
const SKY = HEAD + `in vec2 s; uniform sampler2D tx; uniform float span,mid,lift;
void main(){ float y=s.y+1.-lift, n=span*.4*.42; float v=y<n?y/n*.42:.42+(y-n)/(2.-n)*.58;
  vec3 c=texture(tx,vec2(mid+s.x/span+.006*sin(t*.05),1.-clamp(v,.002,.998))).rgb; c=mix(c,vec3(.88,.97,1.),smoothstep(.10,.0,v)); float g=s.y*.5+.5; vec3 air=mix(vec3(.80,.94,1.),mix(vec3(.50,.80,1.),vec3(.20,.56,.98),smoothstep(.45,1.,g)),smoothstep(.0,.5,g));
  float cl=smoothstep(.0,.30,c.r-air.r+.12*smoothstep(.75,.95,c.r)); c=mix(air,mix(c,mix(vec3(.80,.91,1.),vec3(1.),smoothstep(.62,.90,c.r)),.7),cl*smoothstep(.62,.40,v)); c=mix(c,vec3(.90,.97,1.),smoothstep(.12,.0,v));
  o=vec4(c,1.); }`;
// The one surface of the sea. Where a clip stands the sea itself rises into a wave: the same water, the same line, no second thing laid on it (owner, 31 ธ.ค.:
// "เห็นขอบตัดและความไม่เชื่อมกันไหม"). wv = a wave: its middle, the height of its crest, half its width, how far it is up. wr = its lean. top(x) = the height of the water there.
const WAVE = `uniform vec3 orb,wr; uniform vec4 wv[3];
float base(float x){ float a=abs(x), m=max(a-1.25,0.); a=min(a,1.25)+.22*(1.-exp(-m/.22)); return orb.x+sqrt(max(0.,orb.y*orb.y-a*a)); } // on a wide window the sea stays level towards the sides
float top(float x){ float S=min(1.,wv[2].z/.60), b=base(x), y=b+.0050*sin(x*20.+t*1.4)+.0030*sin(x*37.-t*1.9); // S: on a phone everything about a wave is smaller
  for(int i=0;i<3;i++){ float f=float(i), z=wv[i].z, c=x-wv[i].x, ex=(abs(c)-z)/S-.030-.010*sin(t*1.2+f*2.+sign(c)), k=wv[i].w*(.68/(1.+exp(ex/.021))+.32/(1.+exp((ex-.035)/.070))), h=min(1.,abs(c)/z);
    y+=k*(wv[i].y-wr[i]*c-b+S*(.030*(1.-h*h)-.012+.016*sin(c*5.4/S-t*1.25+f*2.)+.012*sin(c*11.7/S-t*2.1+f)+.005*sin(c*25./S+t*2.6))); float wi=z+S*(i==2?.22:.42); y+=S*S*(i==2?.05:.13)*wv[i].w*exp(-c*c/(wi*wi))*(1.-min(1.,abs(k))); } return y; }
// foam hanging from the crest in fingers that run along it. d = how deep under the surface, up = how much of a wave this is
float fingers(sampler2D tx,float x,float d,float up,float sl){ float S=min(1.,wv[2].z/.60), n=texture(tx,vec2(x*.42/S-t*.030,t*.014),2.).g, m=texture(tx,vec2(x*1.1/S-t*.06,.3+t*.02),2.).g, l=.0055+S*up/(1.+sl*sl*.5)*(.004+.13*max(0.,n-.45)*smoothstep(.40,.62,n)+.040*max(0.,m-.40)+.007*abs(sin(x*15./S-t*1.1+n*7.)));
  float b=texture(tx,vec2(x*1.9/S-t*.05,d*3.2/S+t*.02),1.).r; return smoothstep(l+.004,l-.004,d)*(1.-.75*smoothstep(.30,.52,b)*smoothstep(.010,.020,d)*up); }`; // the thick of it is full of bubbles, not snow
// The planet, painted like the mascots and not like a photograph: four flat blues, white lines of light, one sun from the upper left. orb = its middle (y),
// radius and how far it is turned. foot = where a clip stands in the water (middle of its water line, tilt, half its width), ob = what floats on its face.
const PLANET = HEAD + SEA + WAVE + `in vec2 s; uniform sampler2D tx,mirr; uniform vec4 foot[5]; uniform vec4 ob[2]; uniform vec4 rip[5]; uniform vec4 calm; uniform vec2 page;
float N1(vec2 p){ return texture(tx,p,2.2).g; }
float net(vec2 p){ vec2 d=(vec2(texture(tx,p*.09+t*.006,2.).g,texture(tx,p*.09-t*.007+.5,2.).g)-.5)*.55; p+=d;
  float a=texture(tx,p*.21+t*vec2(.005,.007),2.).r, b=texture(tx,p*.17+vec2(.37,.11)-t*vec2(.006,.004),2.).r; return a*.62+b*.62+a*b*1.4; }
void main(){
  float R=orb.y, yb=base(s.x), T=top(s.x), sl=(top(s.x+.004)-T)/.004, d=(T-s.y)/sqrt(1.+sl*sl), e=fwidth(s.y)*.9, sun=.35+.65*clamp(dot(normalize(vec2(-sl,1.)),normalize(vec2(-.55,.83))),0.,1.);
  float air=.30*sun*exp(min(d,0.)/.10); vec4 sky=vec4(vec3(1.)*air,air); sky*=1.-smoothstep(.0,.12,T-yb); if(d<-e*2.){ o=sky; return; }
  // the water of a wave is the sea's own, drawn up from below: the picture of the sea is stretched towards the crest, smoothly, from D under the horizon
  float D=.62, y1=yb-D, A=max(T-y1,.05), q1=clamp((s.y-y1)/A,0.,1.), sy=s.y<y1?s.y:y1+A*q1/(1.+(A/D-1.)*q1), rise=smoothstep(.02,.34,T-yb), face=rise*smoothstep(yb-.22,yb+.10,s.y);
  vec2 p=vec2(s.x,min(sy,yb-.0005)-orb.x); float r=length(p), a=atan(p.x,p.y);
  vec2 u=p/R; float zk=1.-dot(u,u), z=sqrt(.5*(zk+sqrt(zk*zk+.006))), cs=cos(orb.z), sn=sin(orb.z); vec2 b=mat2(cs,sn,-sn,cs)*u/(.42+z)*R*1.25; // the water turns with the planet
  float ring=0., foam=0., shade=0., refl=0.;
  for(int i=0;i<5;i++){ if(rip[i].w<=0.)continue; vec2 v=(s-rip[i].xy)*3.4; float l=length(v),f=rip[i].z*1.3, k=rip[i].w*exp(-rip[i].z*1.4); ring+=k*(smoothstep(.10,.05,abs(l-f))+.6*smoothstep(.06,.03,abs(l-f*.62))); }
  float w1=N1(b*.31+t*.01), w2=N1(b*.17-t*.008);
  for(int i=0;i<5;i++){ if(foot[i].w<=0.)continue; vec2 v=s-foot[i].xy, up=vec2(sin(foot[i].z),cos(foot[i].z)); float x=dot(v,vec2(up.y,-up.x)), y=-dot(v,up);
    float yy=max(y,0.); refl=max(refl,smoothstep(.05,-.24,abs(x)-foot[i].w)*exp(-yy/.20)*smoothstep(-.12,.06,y)); }
  for(int i=0;i<2;i++){ if(ob[i].z<=0.)continue; vec2 v=(s-ob[i].xy)/ob[i].zw; float l=length(v), k=(l-1.)*l/max(length(v/ob[i].zw),.001), g=e*1.2, f2=.045+.010*sin(t*1.4+float(i)+atan(v.y,v.x)*2.); foam=max(foam,smoothstep(.007+.005*w1+g,.007+.005*w1-g,abs(k))*.9); foam=max(foam,.45*smoothstep(.005+g,.005-g,abs(k-f2)));
    shade=max(shade,(1.-smoothstep(.75,1.15,length((s-ob[i].xy+vec2(-.03,.04))/(ob[i].zw*1.05))))*.8); }
  vec2 qd=(s-calm.xy)/calm.zw; float qt=exp(-dot(qd*qd,qd*qd));
  vec3 lit=vec3(.49,.93,.95), main_=vec3(.20,.80,.92), midc=vec3(.12,.66,.87), deep=vec3(.11,.54,.81);
  float tone=.30+.75*(1.-z)*0.+.62*dot(u,normalize(vec2(-.35,.94)))+ (w2-.45)*.55 +.10*(1.-qt), sf=.030; tone+=.10*exp(-max(d,0.)/.10);
  vec3 c=mix(deep,midc,smoothstep(.36-sf,.36+sf,tone)); c=mix(c,main_,smoothstep(.60-sf,.60+sf,tone)); c=mix(c,lit,smoothstep(.99-sf,.99+sf,tone)*.75); c=mix(c,main_,.55*qt);
  float k=net(b*1.5), kw=fwidth(k)*1.2+.002, ln=smoothstep(.020+kw,.012-kw,abs(k-.84))*smoothstep(.36,.52,w2); c=mix(c,vec3(.93,1.,1.),ln*(.16+.42*smoothstep(.45,.95,tone))*(1.-.92*qt)*(1.-.6*refl));
  c=mix(c,sea(tx,vec2(s.x,-1.-s.y)*page.x,page.y,0.),smoothstep(-.60,-.97,s.y)*smoothstep(.0,.05,d)); // the foot of the picture is already the sea of the page below
  vec2 q=s+vec2((sin(s.y*95.+t*2.1)+.6*sin(s.y*57.-t*1.6))*.0042*(1.+3.*(1.-refl)),0.); q=vec2(q.x/res.x,q.y)*.5+.5; vec4 M=texture(mirr,q)*.4+texture(mirr,q+vec2(0.,.010))*.3+texture(mirr,q-vec2(0.,.010))*.3; vec3 mc=M.rgb/max(M.a,.01); float l0=dot(mc,vec3(.3,.6,.1)); mc=clamp(mix(vec3(l0),mc,1.45),0.,1.); mc=mix(mc,vec3(.36,.88,.96),.50);
  c=mix(c,vec3(.10,.50,.74),shade*.5); c=mix(c,mc,refl*.42*min(1.,M.a*1.4)*(1.-.75*qt));
  // the face of a wave: deeper in its body, the light shining through under the crest, and bright water running up it
  float ru=texture(tx,vec2(s.x*.95+.03*sin(s.y*7.+t),s.y*.16-t*.050),1.).r*.62+texture(tx,vec2(s.x*1.7+.4,s.y*.27-t*.085),1.).r*.62; c=mix(c,vec3(.12,.62,.88),face*.42*smoothstep(.03,.20,d)); c=mix(c,vec3(.40,.90,.95),face*.60*exp(-max(d,0.)/.075));
  c=mix(c,vec3(.62,.95,.98),face*.55*smoothstep(.56,.70,ru)); c=mix(c,vec3(1.),face*.55*smoothstep(.80,.90,ru)); c=mix(c,vec3(.75,.97,1.),.55*sun*exp(-max(d,0.)/.030));
  float fi=fingers(tx,s.x,d,rise,sl); c=mix(c,vec3(.10,.58,.84),rise*.45*(1.-fi)*fingers(tx,s.x,d-.012,rise,sl)); c=mix(c,vec3(1.),fi*(.60+.40*max(sun,rise)));
  c=mix(c,vec3(1.),clamp(foam*.95+ring*.55,0.,1.)); float f=smoothstep(-e,e,d); o=mix(sky,vec4(c,1.),f); }`;
const SPRITE = HEAD + `in vec2 q,uv; in vec3 w; uniform sampler2D tx; uniform float alpha,wet,sea; uniform vec2 bend; void main(){ vec2 u=uv; u.x+=bend.x*sin(q.y*3.1+t*2.)*q.y; vec4 c=texture(tx,u,-.75);
  if(wet>0.){ float y=w.y-sea-.006*sin(w.x*24.+t*1.7)-.004*sin(w.x*51.-t*2.3); float k=exp(min(y,0.)*18.), e=fwidth(y)*.8; vec4 b=vec4(mix(vec3(.10,.66,.82)*c.a,c.rgb,.62*k),c.a)*k*.92; c.rgb+=vec3(.7,.95,1.)*c.a*.40*exp(-max(y,0.)*95.); c=mix(b,c,smoothstep(-e,e,y)); } o=c*alpha; }`;
// One clip lies inside its wave. Only the picture is drawn here: it has no frame, it melts into the water all round, the crest and its foam pass in front of it.
// sz = its size, fit/at = how it is cut round its own point of interest, side = 1 beside the middle (closer in, without the captions at its foot), far = in the mirror.
const SCREEN = HEAD + WAVE + `in vec2 q; in vec3 w; uniform sampler2D tx,wt; uniform vec4 pad; uniform vec2 sz; uniform float up,fit,at,side,far,seed;
void main(){ vec2 p=pad.xy+q*pad.zw; float X=p.x, Y=p.y, hw=sz.x*.5, H=sz.y;
  float n1=texture(wt,vec2(X*.7+seed,Y*.7-t*.03),1.5).g-.45, n2=texture(wt,vec2(X*.35-t*.02,Y*.5+seed),1.5).g-.45, d=1., fo=0.;
  if(far<.5){ float T=top(w.x), sl=(top(w.x+.004)-T)/.004; d=(T-w.y)/sqrt(1.+sl*sl); if(d<0.)discard; fo=fingers(wt,w.x,d,1.,sl); }
  float in_=min(min(hw-abs(X),H-Y+.05),d-.012)+n1*.045+n2*.030, a=smoothstep(.0,.060,in_)*smoothstep(-.02,.15,Y+n2*.10+.012*sin(X*8.+t*1.3+seed))*smoothstep(.12,.55,up); if(a<.004)discard;
  vec2 v=vec2(X+hw,Y)/vec2(hw*2.,H+.02); float ed=exp(-max(in_,0.)/.045); v+=vec2(sin(Y*34.+t*2.6)+n1*3.,cos(X*30.-t*2.2)+n2*3.)*(.0010+.011*ed+.010*exp(-max(Y,0.)/.08)+.03*(1.-up)); v=clamp(v,0.,1.);
  float r=sz.x/(H+.02)/fit; if(side>.5){ v.y=.20+v.y*.80; v.x=(v.x-.5)*.80+.5; } if(r<1.){ float k=clamp(at-r*.5,0.,1.-r); v.x=v.x*r+k; } else v.y=(v.y-.5)/r+.5; v.y=1.-v.y; vec2 gx=dFdx(v),gy=dFdy(v);
  vec3 n=texture(tx,v+gx*.125+gy*.375).rgb+texture(tx,v-gx*.125-gy*.375).rgb+texture(tx,v+gx*.375-gy*.125).rgb+texture(tx,v-gx*.375+gy*.125).rgb, g=texture(tx,v+gx).rgb+texture(tx,v-gx).rgb+texture(tx,v+gy).rgb+texture(tx,v-gy).rgb;
  vec3 c=clamp(n*.25+(n-g)*.09,0.,1.); float ru=texture(wt,vec2(X*.8+seed,Y*.14-t*.050),1.).r*.62+texture(wt,vec2(X*1.5+.4,Y*.24-t*.085),1.).r*.62;
  c+=vec3(.7,.95,1.)*(.10*smoothstep(.56,.72,ru)+.16*smoothstep(.80,.90,ru))*(.45+ed); c=mix(c,vec3(.20,.78,.93),clamp(.70*ed+.55*exp(-max(Y,0.)/.075)+.6*(1.-up),0.,1.)); // light runs over the wet picture
  a*=1.-fo; o=vec4(c*a,a); }`;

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
  // a few round clouds, painted flat with one soft shade, drift by so the sky is not an empty blue
  const puff = (balls: number[][]) => paint(640, 320, (g) => { const all = (dx: number, dy: number, k: number) => { g.beginPath(); for (const [x, y, r] of balls) { g.moveTo(x + dx + r * k, y + dy); g.arc(x + dx, y + dy, r * k, 0, 7); } g.rect(balls[0][0] + dx, 214 + dy, balls[balls.length - 1][0] - balls[0][0], 56 * k); g.fill("nonzero"); };
    g.fillStyle = "#c9e6ff"; all(0, 0, 1); g.globalCompositeOperation = "source-atop"; g.fillStyle = "#ffffff"; all(-10, -20, .97); });
  const PUFFS = [puff([[110, 226, 44], [190, 176, 72], [300, 132, 100], [410, 170, 78], [500, 214, 56]]), puff([[120, 222, 48], [220, 160, 84], [330, 186, 72], [430, 200, 60], [520, 230, 40]])];
  // a play sign, in the same hand as the star
  const PLAY = paint(256, 256, (g) => { const tri = () => { g.beginPath(); g.moveTo(88, 62); g.lineTo(200, 128); g.lineTo(88, 194); g.closePath(); }; tri(); g.lineWidth = 58; g.stroke(); g.strokeStyle = g.fillStyle = "#fff"; g.lineWidth = 32; g.stroke(); g.fill(); });
  // the names stand on top of the screens like the letters on a cinema: [title, who made it, what it is in a word]
  const signs = opt.clips.map(() => [blank(), blank(), blank()]), names = () => opt.clips.forEach((f, i) => (tall ? [f.short ?? f.title, " ", " "] : [f.title, f.by, f.kind ?? " "]).forEach((w, j) => {
    const c = document.createElement("canvas"), g = c.getContext("2d")!, S = j ? 76 : 104, font = `${j ? 500 : 600} ${S}px ${opt.font}`; g.font = font; const wide = Math.ceil(g.measureText(w).width) + 36; c.width = wide; c.height = 176;
    g.font = font; g.lineJoin = "round"; g.textBaseline = "alphabetic"; g.strokeStyle = LINE; g.lineWidth = S * .21; g.fillStyle = "#fff"; g.strokeText(w, 18, 128); g.fillText(w, 18, 128); fill(signs[i][j], c, wide, 176);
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
    const k = Math.min(1, Math.sqrt((tall ? 1.1e6 : 2.1e6) / (W * H))) * q; fit2(back, W * k, H * k); fit2(mirror, W * k / 5, H * k / 5);
    if (signs[0][0].ok && tall !== was) names(); was = tall; plan(); if (!grab) { turn = side = goal; speed = 0; } places(); draw(true);
  };
  // --- the planet and what stands on it. turn = which clip is on top (goes on past the last one, the row has no end). n = a place: 0 the top, 1 the next to the right
  let goal = 0, turn = 0, side = 0, speed = 0, busy = false, rise = opt.calm ? 9 : 0, look = 0, lean = 0, over = -1, grab: { x: number; from: number; moved: boolean; last: number; v: number; ms: number } | null = null; const N = opt.clips.length, front = () => ((goal % N) + N) % N;
  const at0 = opt.clips.map((c) => c.at ?? .5), lit = opt.clips.map(() => 0);
  const G = { top: -.24, R: 2.9, w0: 1.3, w1: .86, dx: 1, sag: .07, rim: .045 };
  const plan = () => {
    const short = Math.min(1, Math.max(.9, el.clientHeight / 670)), gap = tall ? .048 : .12; // a low window gives the headline its room
    G.w0 = tall ? 1.31 * asp * fit : Math.min(1.34, asp * .81) * short; G.w1 = tall ? G.w0 * .68 : Math.max(G.w0 * .56, Math.min(G.w0 * .72, asp - G.w0 / 2 - gap - .09)); G.top = tall ? -.055 : -.255; G.rim = tall ? .025 : .042;
    G.R = Math.max(tall ? G.w0 * 3 : 4.4, tall ? 0 : asp * asp / 1.0 + .25); // the horizon meets the sides of the screen above its foot, so the sea below has no gap
    G.sag = G.R - Math.sqrt(G.R * G.R - G.w0 * G.w0 / 4); G.dx = G.w0 / 2 + G.w1 / 2 + gap;
  };
  const land = () => { const p = Math.min(1, rise / 1.7), b = p - 1; return 1 + 1.9 * b * b * b + .9 * b * b; }; // it comes up a little and turns one clip on, a touch too far, and settles
  const orb = () => ({ y: G.top - G.R - (1 - land()) * .30 + (rise > 1.7 ? .006 * Math.sin((now - born) * .8) : 0), R: G.R });
  let born = 0;
  // Three places in the water: the middle and one on each side. While the row turns by one, every sheet folds down into the sea and, past the half, the next clip
  // turns up in its place. f = how far it has folded; the middle one leads and the sides follow it (side), so the sea is never empty.
  const ease = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const row = () => { return [-1, 1, 0].map((n) => { const at = n ? side : turn, c = Math.round(at), fr = Math.abs(at - c) * 2, w = Math.min(1, rise / .9 - (n ? .75 : .25)), b = Math.max(0, w) - 1, come = rise > 3 ? 1 : Math.max(0, 1 + 2.4 * b * b * b + 1.4 * b * b); return { i: (((c + n) % N) + N) % N, n, f: Math.max(ease(fr / .94), 1 - come) }; }); };
  // where a place is: x y = the middle of its water line, r = its lean, w h = its size
  const stand = (i: number, n: number) => {
    const w = (n ? G.w1 : G.w0) * (1 + .035 * lit[i] * Math.abs(n)), h = w * (n ? (tall ? .59 : .66) : tall ? .60 : .565), o = orb(), x = n * G.dx;
    return { w, h, x, y: o.y + Math.sqrt(G.R * G.R - x * x) - (n ? (tall ? .035 : .05) : G.sag) + .005 * Math.sin(now * .9 + n * 2), r: n * (Math.asin(G.dx / G.R) * .16 + .008) + .006 * Math.sin(now * .72 + n * 2.4) };
  };
  let tail = 0;
  const glide = (dt: number) => { if (grab?.moved) { busy = true; return; } speed += ((goal - turn) * 27 - speed * 8.9) * dt; turn += speed * dt; tail += ((goal - side) * 22 - tail * 9.4) * dt * Math.min(1, Math.max(0, (Math.abs(turn - side) - .02) * 3)); side += tail * dt; if (Math.abs(goal - side) < .02 && Math.abs(goal - turn) < .02) { side += (goal - side) * Math.min(1, dt * 14); tail = 0; } busy = Math.abs(goal - turn) + Math.abs(speed) + Math.abs(goal - side) > .0009; if (!busy) { turn = side = goal; speed = tail = 0; } };
  const places = () => { [-1, 0, 1].forEach((n) => { const i = (((goal + n) % N) + N) % N, s = stand(i, n), mh = s.h / 2, x = s.x + Math.sin(s.r) * mh, y = s.y - orb().y + G.top - G.R + Math.cos(s.r) * mh; opt.place(i, { x: ((x - s.w / 2) / asp + 1) / 2, y: (1 - y - s.h / 2) / 2, w: s.w / asp / 2, h: s.h / 2, r: s.r, z: n ? 1 : 2 }); }); };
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
  // the three waves, for both shaders: middle, height of the crest, half the width, how far it is up; and their lean
  const waves = (u: Prog["u"], roll = 0) => { const o = orb(), wv: number[] = [], wr: number[] = []; for (const { i, n, f } of row()) { const s = stand(i, n), k = Math.cos(f * Math.PI / 2); wv.push(s.x + Math.sin(s.r) * s.h, s.y + s.h * k + .022 + (tall ? .006 : .012) * Math.sin(now * .8 + n * 1.9) + .03 * lit[i], s.w / 2, Math.min(1, k * 1.6)); wr.push(Math.tan(s.r)); } gl.uniform3f(u.orb, o.y, o.R, roll); gl.uniform4fv(u.wv, wv); gl.uniform3fv(u.wr, wr); };
  const stage = (all: boolean) => {
    const top: (() => void)[] = [];
    for (const { i, n, f } of row()) {
      if (f >= .999) continue; const s = stand(i, n), c = Math.cos(s.r), m = Math.sin(s.r), X = (dx: number, up: number): [number, number] => [s.x + m * up + c * dx, s.y + c * up - m * dx], put = (u: Prog["u"], w: number, h: number, dx: number, up: number, g = 1) => quad(u, [...X(dx, up), 1], [w * c, -w * m, 0], [h * m * g, h * c * g, 0]);
      const u = use(P.screen), k = Math.cos(f * Math.PI / 2), ww = s.w * 1.1, hh = s.h * 1.12; tex(u.tx, films[i].t); tex(u.wt, T.water.t); waves(u); gl.uniform4f(u.pad, -ww / 2, -.05, ww, hh + .05); gl.uniform2f(u.sz, s.w, s.h); gl.uniform1f(u.up, k); gl.uniform1f(u.seed, n * 2.3 + 1);
      gl.uniform1f(u.fit, films[i].w / films[i].h); gl.uniform1f(u.at, at0[i]); gl.uniform1f(u.side, n ? 1 : 0); gl.uniform1f(u.far, all ? 0 : 1);
      if (!all) { put(u, ww, hh + .05, 0, .05 * k, -k); continue; } put(u, ww, hh + .05, 0, -.05 * k, k); // in the mirror it stands on its head
      const dry = Math.max(0, 1 - f * 5), [t0, t1] = signs[i], also = t1; if (!dry) continue;
      // its name above it, for the one in the middle only (owner, 31 ธ.ค.: no words on the others)
      const S = Math.min(tall ? .13 : n ? .122 : .135, s.w * (tall ? .84 : .92) * t0.h / (t0.w + also.w)); let x = -s.w / 2 + .02;
      const say = (t: Tex) => { if (!t.ok || t.w < 60) return; const w = S * t.w / t.h, v = use(P.sprite); tex(v.tx, t.t); gl.uniform1f(v.alpha, dry); gl.uniform1f(v.wet, 0); gl.uniform2f(v.bend, 0, 0); put(v, w, S, x + w / 2, s.h + (tall ? .056 : .074) - S * .13 - f * .3); x += w; }; if (!n) { say(t0); say(also); }
      if (!n) top.push(() => { const [px, py] = X(s.w / 2 - .02, s.h - .055 - f * .3), d = tall ? .10 : .13; sprite({ t: STAR, x: px, y: py, h: d, r: -.14 + .10 * Math.sin(now * .9), a: dry }); });
      else top.push(() => { const d = (tall ? .105 : .17) * (1 + .18 * lit[i]), out = asp - d * (tall ? .8 : .52), mid0 = X(0, s.h / 2), slip = Math.max(-out, Math.min(out, mid0[0])) - mid0[0], [px, py] = X(slip / c, s.h / 2 - d / 2); sprite({ t: PLAY, x: px, y: py, h: d, r: -s.r, a: dry }); });
    }
    top.forEach((f) => f());
  };
  // when a sheet falls, and again when the next one comes up, the water splashes along its foot. [x, y, vx, vy, size, age]
  const DROP = paint(96, 96, (g) => { g.beginPath(); g.arc(48, 48, 34, 0, 7); g.fillStyle = "#1c86cc"; g.fill(); g.beginPath(); g.arc(47, 46, 29, 0, 7); g.fillStyle = "#8ff0f5"; g.fill(); g.beginPath(); g.arc(38, 37, 11, 0, 7); g.fillStyle = "#fff"; g.fill(); });
  let bits: number[][] = []; const fell = [false, false, false];
  const splash = (dt: number) => {
    for (const { i, n, f } of row()) { const low = f > .72; if (low !== fell[n + 1] && rise > .2) { fell[n + 1] = low; const s = stand(i, n), many = opt.calm ? 0 : tall ? 8 : n ? 8 : 16;
      for (let j = 0; j < many; j++) { const a = (j + Math.random()) / many * 2 - 1; bits.push([s.x + a * s.w * .52, s.y - .01, a * .35 + (Math.random() - .5) * .3, .75 + Math.random() * .95, (.016 + Math.random() * .030) * (tall ? .8 : 1), 0]); } } }
    // the crests spit a little all the time
    if (!opt.calm && rise > 1.8) for (const { i, n, f } of row()) if (f < .1 && Math.random() < dt * (n ? 1.1 : 2.4)) { const s = stand(i, n), a = Math.random() * 2 - 1, up = s.h + .01, k = tall ? .7 : 1; bits.push([s.x + a * s.w * .5 + Math.sin(s.r) * up, s.y + up, a * .16 + (Math.random() - .5) * .2, (.35 + Math.random() * .45) * k, (.010 + Math.random() * .016) * k, 0]); }
    bits = bits.filter((b) => { b[0] += b[2] * dt; b[1] += b[3] * dt; b[3] -= 3.4 * dt; b[5] += dt; return b[3] > -1.2; });
  };
  // --- the mascots and the things. hop = seconds since someone tapped it
  const hop = [9, 9, 9], rip: number[][] = [0, 1, 2, 3, 4].map(() => [0, 0, 9, 0]); let rn = 0;
  const drop = (x: number, z: number, p = 1) => { rip[rn] = [x, z, 0, p]; rn = (rn + 1) % 5; };
  const up = (i: number) => { const a = hop[i]; return a < .9 ? Math.sin(a / .9 * Math.PI) : 0; };
  // A flier floats about like a balloon. It never turns over (review 30 ธ.ค.: the spinning looked cheap).
  const flier = (i: number, t: number) => {
    const E = tall, home = i ? (E ? [.70, .455] : [.85, .50]) : (E ? [-.72, .435] : [-.85, .50]), sway = E ? .03 : .022;
    return { x: (home[0] + sway * Math.sin(t * (i ? .21 : .26) + i * 2) + .01 * Math.sin(t * 1.3 + i)) * asp, y: home[1] + .016 * Math.sin(t * .75 + i * 2.6), r: .13 * Math.sin(t * .62 + i * 2), h: E ? .118 : .215, sq: 1 + .02 * Math.sin(t * 1.5 + i) };
  };
  const cast = () => { const t = now, E = tall, dy = orb().y + G.R - G.top; return { sun: { x: (E ? -.32 * Math.max(1, asp / .46 * .9) : -.80) + .02 * Math.sin(t * .17), y: (E ? -.36 : -.79) + dy + .006 * Math.sin(t * 1.1), r: .045 * Math.sin(t * .8), w: E ? .235 : .37 }, buoy: { x: E ? .37 * Math.max(1, asp / .46 * .9) : .82, y: (E ? -.36 : -.79) + dy + .006 * Math.sin(t * .7), h: E ? .145 : .22 }, fly: [flier(0, t), flier(1, t)] }; };
  type Cast = ReturnType<typeof cast>;
  const mid = (t: Tex, x: number, y: number, h: number, r: number, o: Partial<Pose> = {}) => sprite({ t, x: x + h / 2 * Math.sin(r), y: y - h / 2 * Math.cos(r), h, r, ...o });
  const sun = (c: Cast) => { const p = c.sun, h = p.w * T.sun.h / T.sun.w, laugh = hop[0] < 1.4 || now % 13 > 9.5; sprite({ t: laugh && T.sun2.ok ? T.sun2 : T.sun, x: p.x, y: p.y + up(0) * .06, h, r: p.r, wet: 1, bend: .004, sq: 1 + .012 * Math.sin(now * 1.6) + (hop[0] < .9 ? .06 * Math.cos(hop[0] * 8) : 0) }, h * .16); };
  // The hand holds the string: the balloon stands over the hand, the string runs down into the paw, and the body hangs from it and swings a little.
  const HAND = [[.935, .435], [.065, .535]]; // the lifted paw on each picture, from its top left corner
  const flies = (c: Cast, i: number) => {
    const p = c.fly[i], t = i ? T.b1 : T.a1; if (!t.ok) return; const w = p.h * t.w / t.h, hx = (HAND[i][0] - .5) * w, hy = (.5 - HAND[i][1]) * p.h, r = (i ? -.20 : .20) + p.r * .5, y = p.y + up(i + 1) * .08, cs = Math.cos(r), sn = Math.sin(r);
    const px = p.x + hx * cs - hy * sn, py = y + hx * sn + hy * cs, bh = p.h * 1.42, lean = -p.r * .35, dx = (PAW[0] / BW - .5) * bh * BW / BH, dy = (1 - PAW[1] / BH) * bh;
    mid(t, p.x, y, p.h, r); sprite({ t: BALL[i], x: px - dx * Math.cos(lean) + dy * Math.sin(lean), y: py - dx * Math.sin(lean) - dy * Math.cos(lean), h: bh, r: lean });
  };
  // a tune from the one in the swim ring (review 30 ธ.ค.: notes running out of it, "ให้ดูแล้วมีความสุข")
  const tune = (c: Cast) => { const s = c.sun; for (let i = 0; i < 3; i++) { const p = opt.calm ? .3 + i * .2 : (now * .16 + i / 3) % 1; sprite({ t: NOTES[i], x: s.x + s.w * (.30 + .40 * p + .05 * Math.sin(p * 9 + i)), y: s.y + s.w * (.40 + .16 * p), h: s.w * (.15 + .05 * p), r: .22 * Math.sin(p * 8 + i * 2), a: Math.min(1, p * 7, (1 - p) * 4) }); } };
  const into = (b: { f: WebGLFramebuffer | null; w: number; h: number }) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
  const draw = (all: boolean) => {
    if (!W || dead.v) return; const c = cast();
    if (all) {
      into(mirror); stage(false);
      into(back); { const u = use(P.sky); tex(u.tx, T.sky.t); gl.uniform1f(u.span, Math.max(asp * 2.02, 2.6)); gl.uniform1f(u.mid, tall ? .22 : .5); gl.uniform1f(u.lift, tall ? .74 : .80); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      const u = use(P.planet), o = orb(), foot: number[] = []; tex(u.tx, T.water.t); tex(u.mirr, mirror.t); waves(u, turn * .16 - look); gl.uniform2f(u.page, el.clientHeight / 2, seaTime());
      for (const { i, n, f } of row()) { const s = stand(i, n); foot.push(s.x, s.y, s.r, (s.w / 2 + .02) * Math.min(1, Math.max(0, (.93 - f) * 2.4))); } // its foam goes under with it
      while (foot.length < 20) foot.push(0, 0, 0, 0);
      gl.uniform4fv(u.foot, foot); gl.uniform4fv(u.ob, [c.sun.x, c.sun.y + .012, c.sun.w * .50, c.sun.w * .19, c.buoy.x - c.buoy.h * .138, c.buoy.y + .004, c.buoy.h * .27, c.buoy.h * .10]); gl.uniform4fv(u.rip, rip.flat()); gl.uniform4f(u.calm, 0, tall ? -.52 : -.60, tall ? .36 : .50, tall ? .20 : .16); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    into({ f: null, w: W, h: H }); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, back.f); gl.blitFramebuffer(0, 0, back.w, back.h, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    [[.36, .90, .11, .0030, 1], [.74, .72, .15, .0024, 0], [.06, .30, .15, .0027, 1]].forEach(([x, y, h, v, i]) => { if (tall && y > .8) return; const w = asp + .5; sprite({ t: PUFFS[i], x: ((x + now * v) % 1) * 2 * w - w, y: (tall ? y * .5 + .35 : y) - h / 2, h: tall ? h * .7 : h, a: .92 }); });
    bits.forEach((b) => sprite({ t: DROP, x: b[0], y: b[1] - b[4] / 2, h: b[4] })); stage(true); flies(c, 0); flies(c, 1); sprite({ t: T.tcas, x: c.buoy.x, y: c.buoy.y, h: c.buoy.h, r: .07 * Math.sin(now * .85), wet: 1 }, c.buoy.h * .13); sun(c); tune(c);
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
    if (rise < 9) { rise += dt; if (rise < 1.7) born = now; }
    if (busy) { glide(dt); places(); }
    look += (lean - look) * Math.min(1, dt * 3); lit.forEach((v, i) => { lit[i] = v + ((over === i ? 1 : 0) - v) * Math.min(1, dt * 8); });
    hop.forEach((a, i) => { if (a < 2) { hop[i] = a + dt; if (a < .9 && hop[i] >= .9 && !i) { const c = cast(); drop(c.sun.x, c.sun.y, 1.4); } } }); rip.forEach((r) => { r[2] += dt; if (r[2] > 4) r[3] = 0; });
    splash(dt); film(); draw(++beat % 2 === 1 || busy || rise < 1.8 || real > 30);
  };
  const set = () => { const go = on && !held && !opt.calm && !dead.v; if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; } };
  // --- touch: take hold of the planet and turn it; ripples under the finger, a hop for a tapped mascot
  const at = (e: PointerEvent) => { const r = opt.hero.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width * 2 - 1) * asp, y: 1 - (e.clientY - r.top) / r.height * 2 }; };
  const reach = () => G.dx; let dragged = false;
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
    speed = v; busy = true; if (front() !== old) opt.onFront(front()); if (!raf) { turn = side = goal; places(); draw(true); }
  };
  const left = () => { lean = 0; over = -1; };
  const hear: [EventTarget, string, (e: never) => void][] = [[opt.hero, "pointerdown", tapped], [opt.hero, "pointerleave", left], [window, "pointermove", moved], [window, "pointerup", let_go], [window, "pointercancel", let_go]];
  hear.forEach(([o, k, f]) => o.addEventListener(k, f as EventListener, { passive: true }));
  const ro = new ResizeObserver(size); ro.observe(el);
  Promise.all(wait).then(() => { if (dead.v) return; draw(true); opt.onReady(); });
  return {
    front, dragged: () => dragged, go: (i) => { let d = (((i - goal) % N) + N) % N; if (!d) return; if (d > N / 2) d -= N; goal += d; opt.onFront(front()); if (raf) busy = true; else { turn = side = goal; places(); draw(true); } },
    run: (v) => { on = v; set(); }, pause: (v) => { held = v; set(); },
    destroy: () => { dead.v = true; cancelAnimationFrame(raf); ro.disconnect(); hear.forEach(([o, k, f]) => o.removeEventListener(k, f as EventListener)); },
  };
}
