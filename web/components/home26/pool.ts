// The first screen (owner, 31 ธ.ค.: "ชอบสุดคงเป็นอันนี้"): the films of Mo, RE//SLASH and TripOra fill it in turn, and the lens is half in the sea, like an over-and-under photograph. Above the water line the film; below it
// clear water with the film bending into it. The words are on a wooden sign planted in the sea (owner: "ให้มันฝังไปในน้ำเท่ๆ"). The water line is alive: it swells, the pointer pushes it, the one in the swim ring rides on it.
// When a film ends, a wave washes up over the lens and the next one is there when it falls (turn). Scrolling down is diving in: the line climbs past the film, and the page goes on in the same sea (sea.ts, Sea.tsx).
// Plain WebGL2, no library. Units: the half height of the first screen is 1, y goes up, the middle is 0.
import { SEA, seaTime } from "./sea";
const N = 48; // points of the moving water line
const HEAD = `#version 300 es
precision highp float; out vec4 o; uniform float t; uniform vec2 res;`;
const FULL = `#version 300 es
in vec2 a; out vec2 s; uniform vec2 res; void main(){ s=(a*2.-1.)*vec2(res.x,1.); gl_Position=vec4(a*2.-1.,0.,1.); }`;
const LINEF = `float line(float x){ float k=clamp((x/res.x*.5+.5)*${N - 1}.,0.,${N - 1}.001-.002); int i=int(k); float f=k-float(i); int j=min(i+1,${N - 1}), a=max(i-1,0), b=min(i+2,${N - 1});
  float p0=hs[a],p1=hs[i],p2=hs[j],p3=hs[b]; float h=.5*(2.*p1+(p2-p0)*f+(2.*p0-5.*p1+4.*p2-p3)*f*f+(3.*p1-p0-3.*p2+p3)*f*f*f); return wl+h; } // through the points without corners`;
const SCENE = HEAD + `in vec2 s; uniform sampler2D tx,film; uniform float hs[${N}],wl,wl0,foot,fa,at,cover; uniform vec2 page; uniform float melt;
${SEA}
${LINEF}
vec2 at_(vec2 p){ float H=max(2.*res.x/fa,(1.-wl0)/foot), wide=2.*res.x/(H*fa), c=clamp(at,wide*.5,1.-wide*.5); return vec2(c+p.x/(H*fa),foot+(wl0-p.y)/H); }
vec3 mov(vec2 p){ vec2 v=at_(p); v=1.-abs(1.-abs(v)); return texture(film,vec2(v.x,1.-(1.-v.y))).rgb; }
void main(){ float L=line(s.x), sl=dFdx(L)/dFdx(s.x), d=(s.y-L)/sqrt(1.+sl*sl), D=max(-d,0.), px=1./page.x; vec3 c;
  if(d>-px){ vec2 q=s; float lens=smoothstep(.030,0.,d); q.y+=lens*lens*.045; vec2 v=at_(q), X=dFdx(v), Y=dFdy(v); // sharpened a little; bent where the water climbs the glass
    vec3 n=mov(q), g=texture(film,v+X).rgb+texture(film,v-X).rgb+texture(film,v+Y).rgb+texture(film,v-Y).rgb; c=clamp(n+(n*4.-g)*.10*(1.-lens),0.,1.); c+=vec3(.8,.95,1.)*.22*lens*lens; }
  else c=vec3(0.);
  if(d<px){ float n1=texture(tx,vec2(s.x*.30+t*.012,s.y*.30-t*.016),2.6).g-.45, n2=texture(tx,vec2(s.x*.55-t*.018,s.y*.40+t*.010),2.6).g-.45, deep=smoothstep(-.10,.52,D+n1*.08);
    vec3 w=mix(vec3(.16,.76,.92),vec3(.03,.58,.84),deep);
    float a=s.x*.55+D*.20, ray=texture(tx,vec2(a*.42+t*.006,.13+t*.004),2.).g*texture(tx,vec2(a*.85-t*.008,.61),2.).g; w+=vec3(.55,.90,.92)*smoothstep(.16,.42,ray)*.34*exp(-D*1.5); // light falling through
    w+=vec3(.50,.85,.90)*pow(seaLit(tx,vec2(s.x*2.2,s.y*3.0),t),2.)*.10*exp(-D*1.1);
    vec2 b=s+vec2(n1*.20+n2*.12+.010*sin(s.y*30.+t*1.6),n2*.12)*(.3+min(D,.5)); b.y+=D*.45; vec3 m=(mov(b)+mov(b+vec2(.026,.016))+mov(b-vec2(.024,.018))+mov(b+vec2(-.020,.030)))*.25; w=mix(w,m*vec3(.62,.96,1.06)+vec3(0.,.05,.08),.72*exp(-D*4.6)*(1.-cover)*smoothstep(.985,.90,at_(b).y)); // the film goes on into the water
    float skin=.030+.022*(n1+.45)+.010*sin(s.x*5.+t*1.1); w=mix(w,vec3(.62,.95,1.),.62*exp(-D/.016)); w+=vec3(.55,.85,.9)*.42*smoothstep(.006,0.,abs(D-skin))*smoothstep(-.10,.12,n2+.04); // the underside of the surface
    w=mix(w,sea(tx,vec2(s.x,-(s.y+1.))*page.x,page.y,0.),pow(smoothstep(-.72,-1.,s.y),1.5)); c=mix(w,c,smoothstep(-px,px,d)); }
  c=mix(c,vec3(1.),smoothstep(.0052+px,.0052-px,abs(d))*.92); o=vec4(c,1.)*mix(1.,smoothstep(-1.,-1.+64./page.x,s.y),melt); }`; // melt = the foot of the picture dissolves into the sea of the page that lies under it (Sea.tsx, LEAD): two pictures side by side always show a line
const VS = `#version 300 es
in vec2 a; uniform vec2 res; uniform vec2 p,ux,uy; out vec2 q; out vec2 w; void main(){ q=a; w=p+ux*(a.x-.5)+uy*a.y; gl_Position=vec4(w.x/res.x,w.y,0.,1.); }`;
const SPRITE = HEAD + `in vec2 q,w; uniform sampler2D tx,wt; uniform float alpha,wet,bend,keep,lit,foam,hs[${N}],wl; ${LINEF}
${SEA}
void main(){ vec2 u=vec2(q.x+bend*sin(q.y*3.1+t*2.)*q.y,1.-q.y); if(lit>0.){ float D=max(line(w.x)-w.y,0.); u.x+=.0011*sin(w.y*20.+t*1.7)*smoothstep(0.,.10,D); } vec4 c=texture(tx,u,-.6); // lit = the log: under water it wavers and sunlight plays on it. keep = how much of its own colour is left deep down; foam = the white rim where the surface meets it
  if(wet>0.){ float y=w.y-line(w.x), e=fwidth(y)*.8, k=max(keep,exp(min(y,0.)*7.)); vec4 b=vec4(mix(vec3(.08,.60,.80)*c.a,c.rgb,mix(.70,.98,keep)*k),c.a)*(.35+.65*k); if(lit>0.){ float a=seaLit(wt,w*vec2(3.0,3.6),t); b.rgb*=mix(vec3(1.),vec3(.95,.99,1.),smoothstep(0.,-.03,y)); b.rgb+=vec3(.80,1.,.95)*b.a*min(a*a*.24,.17)*k; } c=mix(b,c,smoothstep(-e,e,y));
    c.rgb=mix(c.rgb,vec3(c.a),foam*(.95*smoothstep(.0052+e,.0052-e,abs(y))+(1.-lit)*.45*smoothstep(.003+e,.003-e,abs(y+.026+.008*sin(w.x*7.+t))))); } o=c*alpha; }`;

export type Pool = { run: (on: boolean) => void; destroy: () => void };
type Opt = { art: string; film: () => HTMLVideoElement; reels: HTMLVideoElement[]; turn: () => void; calm: boolean; hero: HTMLElement; board: HTMLElement; onReady: () => void };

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
  let P: Record<"scene" | "sprite", Prog>;
  try { P = { scene: make(FULL, SCENE), sprite: make(VS, SPRITE) }; } catch (e) { console.warn(e); return null; }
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
  const pic = (name: string, repeat = false, mips = true) => { const x = blank(), im = new Image(); im.src = opt.art + name + ".webp"; wait.push(im.decode().then(() => { if (!dead.v) fill(x, im, im.naturalWidth, im.naturalHeight, repeat, mips); }).catch(() => {})); return x; };
  const T = { water: pic("water", true), hum: pic("ham-hum"), smile: pic("ham-smile"), log: blank(), turtle: pic("fish-turtle") }, FILM = pic(innerWidth / innerHeight < .92 ? "first-m" : "first-l", false, false); // the first picture of tripora-m, -l. // no small copies of this one: they would keep the first picture under the running film
  // what we draw ourselves, in the flat colours and dark line of the mascots: stars, balloons, notes. (Never a hamster.)
  const LINE = "#332b63", paint = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; g.lineJoin = g.lineCap = "round"; g.strokeStyle = LINE; f(g); const x = blank(); fill(x, c, w, h); return x; };
  const STAR = paint(256, 256, (g) => {
    g.translate(128, 134); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 47 : 92; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath();
    g.lineWidth = 50; g.stroke(); g.strokeStyle = g.fillStyle = "#ffd43b"; g.lineWidth = 26; g.stroke(); g.fill();
  });
  const note = (col: string, two: boolean) => paint(256, 256, (g) => { const draw = (c: string, w: number) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = w; const path = (f: () => void, fill: boolean) => { g.beginPath(); f(); if (fill) g.fill(); g.stroke(); };
    path(() => g.ellipse(two ? 72 : 104, 196, 26, 19, -.35, 0, 7), true); if (two) path(() => g.ellipse(180, 178, 26, 19, -.35, 0, 7), true); g.lineWidth = w + 14; path(() => { if (two) { g.moveTo(96, 188); g.lineTo(96, 74); g.lineTo(204, 54); g.lineTo(204, 170); } else { g.moveTo(128, 188); g.lineTo(128, 56); g.quadraticCurveTo(142, 92, 186, 108); } }, false); }; draw(LINE, 34); draw(col, 8); });
  const NOTES = [note("#ffd43b", true), note("#ff7a6e", false), note("#ffffff", true)];
  const DROP = paint(96, 96, (g) => { g.beginPath(); g.arc(48, 48, 34, 0, 7); g.fillStyle = "#2aa9da"; g.fill(); g.beginPath(); g.arc(47, 46, 30, 0, 7); g.fillStyle = "#b9f6fb"; g.fill(); g.beginPath(); g.arc(38, 37, 11, 0, 7); g.fillStyle = "#fff"; g.fill(); });
  const BUB = paint(96, 96, (g) => { g.beginPath(); g.arc(48, 48, 34, 0, 7); g.fillStyle = "#ffffff30"; g.fill(); g.strokeStyle = "#ffffffcc"; g.lineWidth = 6; g.stroke(); g.beginPath(); g.arc(36, 36, 8, 0, 7); g.fillStyle = "#fff"; g.fill(); });
  // --- size
  let W = 0, H = 0, asp = 1, tall = false, q = 1; const WL = () => (tall ? -.20 : -.30); // the water line, as in premiere.css (--line)
  const size = () => {
    const r = opt.hero.getBoundingClientRect(), d = Math.min((devicePixelRatio || 1) * q, 2, Math.sqrt((r.width < 700 ? 1.05e6 : 3.2e6) / Math.max(1, r.width * r.height))); asp = r.width / r.height; tall = asp < .92;
    W = el.width = Math.max(2, Math.round(r.width * d)); H = el.height = Math.max(2, Math.round(r.height * d)); place(); draw();
  };
  // --- the water line: a row of points tied together like a string, on top of a slow swell. The shader and the swim ring read the same row.
  let now = 0, rise = opt.calm ? 9 : 0, wash = 9, hop = 9, dive = 0; const h = new Float32Array(N), v = new Float32Array(N), line = new Float32Array(N);
  const X = (i: number) => (i / (N - 1) * 2 - 1) * asp, ease = (a: number, b: number, x: number) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const push = (x: number, p: number, wide = 2) => { const c = (x / asp * .5 + .5) * (N - 1); for (let i = 0; i < N; i++) v[i] += p * Math.exp(-(((i - c) / wide) ** 2)); };
  const move = (dt: number) => { for (let n = 0; n < 2; n++) { const s = dt / 2; for (let i = 0; i < N; i++) { const l = h[Math.max(0, i - 1)], r = h[Math.min(N - 1, i + 1)]; v[i] += ((l + r - 2 * h[i]) * 420 - h[i] * 7) * s; v[i] *= 1 - 1.5 * s; } for (let i = 0; i < N; i++) h[i] += v[i] * s; } };
  const swell = (x: number) => (tall ? .7 : 1) * (.020 * Math.sin(x * 1.9 - now * .9) + .011 * Math.sin(x * 4.3 + now * 1.3 + 1) + .005 * Math.sin(x * 9.1 - now * 2.1));
  const B = { x: 0, y: 0, h: 1, w: 1, dy: 0, r: 0 };
  // over = how far a wave stands over the lens: on the way in the camera comes up out of the water, and later each time the film starts over
  const IN = 1.5, UP = .62, HOLD = .16, DOWN = 1.15, over = () => Math.max(1 - ease(.15, IN, rise), wash > 3 ? 0 : ease(0, UP, wash) * (1 - ease(UP + HOLD, UP + HOLD + DOWN, wash)));
  const lineAt = () => { const o = over(), side = Math.sin(o * Math.PI); for (let i = 0; i < N; i++) { const x = X(i), k = x / asp; line[i] = h[i] + swell(x) * (1 + 1.5 * side) + side * (.16 * Math.sin(k * 2.6 + 1.2) + .05 * Math.sin(k * 8 - now * 4)); } return WL() + o * (1.35 - WL()) + dive * 1.7; };
  const read = (x: number) => { const k = Math.max(0, Math.min(N - 1.001, (x / asp * .5 + .5) * (N - 1))), i = Math.floor(k), f = k - i; return line[i] * (1 - f) + line[i + 1] * f; };
  // --- drawing
  let unit = 0; const use = (g: Prog) => { gl.useProgram(g.p); gl.uniform2f(g.u.res, asp, 1); gl.uniform1f(g.u.t, now); unit = 0; return g.u; };
  const tex = (loc: WebGLUniformLocation, x: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(loc, unit++); };
  type Pose = { t: Tex; x: number; y: number; h: number; r?: number; a?: number; bend?: number; sq?: number; top?: number; keep?: number; lit?: number; foam?: number; flip?: boolean }; // x y = its middle; top = the height of the water, for what is in it
  const sprite = (s: Pose) => {
    if (!s.t.ok) return; const u = use(P.sprite), hh = s.h * (s.sq ?? 1), w = s.h * s.t.w / s.t.h / Math.sqrt(s.sq ?? 1) * (s.flip ? -1 : 1), c = Math.cos(s.r ?? 0), n = Math.sin(s.r ?? 0);
    tex(u.tx, s.t.t); gl.uniform1f(u.alpha, s.a ?? 1); gl.uniform1f(u.wet, s.top === undefined ? 0 : 1); gl.uniform1f(u.keep, s.keep ?? 0); gl.uniform1f(u.lit, s.lit ?? 0); tex(u.wt, T.water.t); gl.uniform1f(u.foam, s.foam ?? 0); gl.uniform1fv(u.hs, line); gl.uniform1f(u.wl, s.top ?? 0); gl.uniform1f(u.bend, s.bend ?? 0);
    gl.uniform2f(u.p, s.x + n * hh / 2, s.y - c * hh / 2); gl.uniform2f(u.ux, w * c, w * n); gl.uniform2f(u.uy, -hh * n, hh * c); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  // The log: old ship timber hanging in the middle of the water, clear of the surface (owner, 31 ธ.ค.: "ให้มันอยู่ตรงกลางๆ ไม่ต้องให้ลอยขึ้นบน"; wood, but no posts, no sign that pops up like an event banner, and words that do not hang in the air).
  // The words of the page (.hs-board) are cut into the wood here, letter by letter where the page has them, so the water, the light and the movement go over wood and words together. The html stays for readers and search.
  const LOGS = ["log-wide", "log-tall"].map((n) => { const im = new Image(); im.src = opt.art + n + ".webp"; wait.push(im.decode().catch(() => {})); return im; }); wait.push(document.fonts.ready.then(() => {}));
  let cutAs = ""; const carve = () => {
    const im = LOGS[tall ? 1 : 0], b = opt.board; if (!im.complete || !im.naturalWidth) return; const key = [tall, b.offsetWidth, b.offsetHeight, b.textContent].join(); if (key === cutAs) return; cutAs = key;
    const c = document.createElement("canvas"), g = c.getContext("2d")!, w = c.width = im.naturalWidth, hh = c.height = im.naturalHeight; g.drawImage(im, 0, 0);
    const was = b.style.transform; b.style.transform = "none"; const o = b.getBoundingClientRect(), k = w / o.width, walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), put: { s: string; x: number; y: number; f: string; z: number; c: string }[] = [];
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const s = n.textContent!; if (!s.trim()) continue; const q = document.createRange(); q.selectNodeContents(n); const a = q.getBoundingClientRect(), y = getComputedStyle(n.parentElement!), z = parseFloat(y.fontSize) * k; g.font = `${y.fontWeight} ${z}px ${y.fontFamily}`;
      put.push({ s, x: (a.left - o.left) * k, y: ((a.top + a.bottom) / 2 - o.top) * k + (g.measureText(s).fontBoundingBoxAscent - g.measureText(s).fontBoundingBoxDescent) / 2, f: g.font, z, c: y.color });
    }
    b.style.transform = was;
    // a groove: its upper wall in the shade, its lower lip in the sun, old cream paint on its floor with the grain still showing
    const all = (x: CanvasRenderingContext2D, dx: number, dy: number, col?: string, line = 0) => put.forEach((p) => { x.font = p.f; x.fillStyle = x.strokeStyle = col ?? p.c; x.lineJoin = "round"; if (line) { x.lineWidth = p.z * line; x.strokeText(p.s, p.x + p.z * dx, p.y + p.z * dy); } x.fillText(p.s, p.x + p.z * dx, p.y + p.z * dy); });
    all(g, .012, .040, "rgba(255,205,140,.55)", .07); all(g, 0, -.012, "#22100a", .10);
    const d = document.createElement("canvas"), e = d.getContext("2d")!; d.width = w; d.height = hh; all(e, 0, 0); e.globalCompositeOperation = "source-atop"; e.globalAlpha = .06; e.drawImage(im, 0, 0);
    g.drawImage(d, 0, 0); fill(T.log, c, w, hh);
  };
  const surf = (x: number) => { const k = Math.max(0, Math.min(N - 1.001, (x / asp * .5 + .5) * (N - 1))), i = Math.floor(k), f = k - i; return h[i] * (1 - f) + h[i + 1] * f + swell(x); };
  const place = () => { const b = opt.board, u = 2 / opt.hero.clientHeight; B.w = b.offsetWidth * u; B.h = b.offsetHeight * u; B.x = (b.offsetLeft + b.offsetWidth / 2) * u - asp; B.y = 1 - (b.offsetTop + b.offsetHeight / 2) * u; carve(); };
  const float = (dt: number) => {
    const a = Math.max(-asp, B.x - B.w * .4), b = Math.min(asp, B.x + B.w * .4), l = (surf(a) + surf(a * .75 + b * .25)) / 2, m = surf((a + b) / 2), n = (surf(b) + surf(a * .25 + b * .75)) / 2, k = Math.min(1, dt * 3.2);
    B.dy += (Math.max(-.028, Math.min(.028, (l + m + n) / 3)) - B.dy) * k; B.r += (Math.max(-.012, Math.min(.012, (n - l) / (b - a) * .7)) - B.r) * k;
    opt.board.style.transform = `translate3d(0,${(-B.dy * opt.hero.clientHeight / 2).toFixed(2)}px,0) rotate(${(-B.r).toFixed(5)}rad)`;
  };
  // the one in the ring floats on the line, over the button; on a phone over the far end of the log
  const ring = (top: number) => { const w = tall ? .25 : .38, x = asp * (tall ? .66 : .76) + .012 * Math.sin(now * .5), y = top + read(x) + (tall ? .02 : 0); return { w, h: w * T.hum.h / T.hum.w, x, y, sl: (read(x + w * .4) - read(x - w * .4)) / (w * .8) }; };
  const FISH = [[2, -.90, .12, .05, 1.2]]; // which, height, size, speed, start. Only the turtle: the first screen has one thing to read
  const swim = (top: number) => tall || FISH.forEach(([n, yw, h0, v0, s0]) => { const y0 = tall ? -.90 : yw, span = asp * 2 + .6, x = (((now * v0 + s0 + 40 * span) % span) - span / 2), y = y0 + .02 * Math.sin(now * .9 + s0 * 3), wag = Math.sin(now * (n === 2 ? 2.4 : 6) + s0); sprite({ t: T.turtle, x, y, h: h0 * (tall ? .8 : 1) * (1 + .02 * wag), r: .05 * wag * (n === 2 ? 1.6 : 1), flip: v0 < 0, top, keep: .93, foam: 0 }); });
  let bits: number[][] = []; // drops over the water, bubbles in it: [x, y, vx, vy, size, 0 drop / 1 bubble, age]
  const draw = () => {
    if (!W || dead.v) return; const top = lineAt(), o = over(); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const u = use(P.scene); tex(u.tx, T.water.t); tex(u.film, FILM.t); gl.uniform1fv(u.hs, line); gl.uniform1f(u.wl, top); gl.uniform1f(u.wl0, WL()); gl.uniform1f(u.foot, .87); gl.uniform1f(u.fa, FILM.w / FILM.h); gl.uniform1f(u.at, .5); gl.uniform1f(u.cover, Math.min(1, o * 1.6));
    gl.uniform2f(u.page, el.clientHeight / 2, seaTime()); gl.uniform1f(u.melt, opt.calm ? 0 : 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    bits.forEach((b) => sprite({ t: b[5] ? BUB : DROP, x: b[0], y: b[1], h: b[4], a: Math.min(1, b[6] * 8) * (b[5] ? Math.max(0, 1 - b[6] / 2.6) * .8 : 1) }));
    const log = () => sprite({ t: T.log, x: B.x, y: B.y + B.dy, h: B.h, r: B.r, top, keep: .995, foam: 1, lit: 1 });
    swim(top); if (!tall) log();
    const s = ring(top), jump = hop < .9 ? Math.sin(hop / .9 * Math.PI) * .10 : 0, smile = hop < 2 || now % 14 > 11; if (s.y > 1.4) { if (tall) log(); return; } const beat = Math.sin(now * 3.4), lift = s.h * .24;
    // humming: eyes shut, swaying with the tune, a note now and then. Every few bars, or when patted, a smile
    sprite({ t: smile ? T.smile : T.hum, x: s.x + .006 * beat, y: s.y + lift + jump, h: s.h, r: Math.atan(s.sl) * .7 + .045 * Math.sin(now * 1.7), sq: 1 + .014 * beat, top, foam: 1, keep: .8 }); if (tall) log();
    if (o < .1 && (hop > 2 || hop > 8)) for (let i = 0; i < 3; i++) { const p = opt.calm ? .3 + i * .2 : (now * .17 + i / 3) % 1; sprite({ t: NOTES[i], x: s.x - s.w * (.46 + .22 * p + .07 * Math.sin(p * 9 + i)), y: s.y + s.w * (.42 + .52 * p), h: s.w * (.15 + .06 * p), r: .24 * Math.sin(p * 8 + i * 2), a: Math.min(1, p * 7, (1 - p) * 4) }); }
  };
  // --- the film: a new picture is copied only when the video has one. It is hidden by the wave at the moment it starts over
  let fresh = true; const has = "requestVideoFrameCallback" in HTMLVideoElement.prototype;
  if (has) opt.reels.forEach((v) => { const f = () => { if (dead.v) return; if (v === opt.film()) fresh = true; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); });
  const film = () => { const m = opt.film(); if (m.readyState < 2 || m.paused || (has && !fresh)) return; fresh = false; fill(FILM, m, m.videoWidth, m.videoHeight, false, false); if (wash > 3 && rise > 3 && m.duration - m.currentTime < UP + .08) { wash = 0; splash(asp * -.6, 1.4, 14); } };
  const splash = (x: number, p: number, many: number) => { push(x, p, 3); const y = WL() + read(x); for (let j = 0; j < (tall ? many * .6 : many); j++) { const a = Math.random() * 2 - 1; bits.push([x + a * .10, y, a * .5, .5 + Math.random() * .9 * Math.min(1.3, p), .014 + Math.random() * .026, 0, 0]); if (j % 2) bits.push([x + a * .14, y - .03 - Math.random() * .10, a * .05, .05 + Math.random() * .08, .012 + Math.random() * .022, 1, 0]); } };
  // --- clock. A phone draws 30 pictures a second (the films have no more), so the thumb has the rest. If the device cannot keep up, the picture gets coarser
  let raf = 0, last = 0, on = false, slow = 0, count = -30, idle = 2;
  const tick = (ms: number) => {
    raf = requestAnimationFrame(tick); if (tall && ms - last < 30) return; const dt = Math.max(0, Math.min(.05, (ms - last) / 1000 || .016)), real = ms - last; last = ms; now += dt;
    if (real < 200 && ++count > 0) { slow += real; if (count === 30) { if (slow / 30 > (tall ? 41 : 24) && q > .5) { q = Math.max(.5, q * .8); size(); } slow = count = 0; } }
    if (rise < 9) { const a = rise; rise += dt; if (a < IN && rise >= IN) { splash(-asp * .3, .9, 10); splash(asp * .35, .7, 8); } } if (wash < 9) { const a = wash; wash += dt; if (a < UP + .1 && wash >= UP + .1) opt.turn(); const e = UP + HOLD + DOWN * .85; if (a < e && wash >= e) { splash(asp * .2, .8, 9); splash(-asp * .5, .6, 7); } } if (hop < 9) { const a = hop; hop += dt; if (a < .9 && hop >= .9) splash(ring(WL()).x, -1.1, 9); }
    if ((idle -= dt) < 0) { idle = 1.6 + Math.random() * 2.4; const x = (Math.random() * 1.8 - .9) * asp; push(x, .16 + Math.random() * .16, 3); bits.push([x, -.98, 0, .16 + Math.random() * .1, .012 + Math.random() * .02, 1, 0]); }
    const r = opt.hero.getBoundingClientRect(); dive += (Math.max(0, Math.min(1, -r.top / r.height)) - dive) * Math.min(1, dt * 14); move(dt); float(dt); film();
    const top = lineAt(); bits = bits.filter((b) => { b[0] += b[2] * dt; b[1] += b[3] * dt; b[6] += dt; if (b[5]) { b[0] += Math.sin(b[6] * 5 + b[4] * 900) * .02 * dt; return b[6] < 2.6 && b[1] < top + read(b[0]) - .01; } b[3] -= 3 * dt; return b[1] > top + read(b[0]) - .02 || b[3] > 0; }); draw();
  };
  const set = () => { const go = on && !opt.calm && !dead.v; if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; } };
  // --- touch: the pointer drags the water line along, a press splashes, the one in the ring hops
  const at = (e: PointerEvent) => { const r = opt.hero.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width * 2 - 1) * asp, y: 1 - (e.clientY - r.top) / r.height * 2 }; }; let was: { x: number; y: number } | null = null;
  const moved = (e: PointerEvent) => { if (!raf || e.pointerType !== "mouse") return; const s = at(e), y = WL() + read(s.x); if (was) { const near = Math.exp(-(((s.y - y) / .16) ** 2)); push(s.x, Math.max(-.5, Math.min(.5, (s.y - was.y) * 5 + Math.abs(s.x - was.x) * 1.2)) * near, 2); } was = s; };
  const tapped = (e: PointerEvent) => { if (!raf) return; const s = at(e), g = ring(WL()); if (Math.hypot(s.x - g.x, s.y - g.y - .06) < g.w * .5) { if (hop > .9) hop = 0; } else if (Math.abs(s.y - WL()) < .3) splash(s.x, -1, 9); };
  opt.hero.addEventListener("pointermove", moved, { passive: true }); opt.hero.addEventListener("pointerdown", tapped, { passive: true });
  const ro = new ResizeObserver(size); ro.observe(el);
  Promise.all(wait).then(() => { if (dead.v) return; place(); draw(); opt.onReady(); });
  return { run: (x) => { on = x; set(); }, destroy: () => { dead.v = true; opt.board.style.transform = ""; cancelAnimationFrame(raf); ro.disconnect(); opt.hero.removeEventListener("pointermove", moved); opt.hero.removeEventListener("pointerdown", tapped); } };
}
