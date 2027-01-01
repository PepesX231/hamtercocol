// Every 7.5 seconds a wave runs through the headline (owner, 2 ม.ค.: first "เรืองแสงเป็นน้ำเท่ๆ", then "สวยแต่แข็งไป ไม่มีชีวิตชีวา" about a light that only slid over stiff letters).
// So the letters themselves become water: the swell lifts and bends them, they run soft at the rim, light plays in them while they flow, drops jump off the crest, and behind it they settle
// again with a few smaller ripples. While it runs a small canvas draws the words and the real ones are only made clear; the rest of the time there is no canvas at work at all.
const EVERY = 7500, LONG = 3600;
const FRAG = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D tx,wa; uniform vec2 r; uniform float k,f,t,w,seed; uniform vec3 ink;
float h1(float n){ return fract(sin(n*91.7+seed*7.3)*43758.5453); }
float cau(vec2 p){ return pow(min(texture(wa,p*.5+vec2(t*.07,t*.04),1.).g,texture(wa,p*.42+vec2(.37-t*.06,.2+t*.07),1.).g)*1.5,2.6); }
void main(){ vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/k, e=p/f; float W=w/f;
  float c=mix(-1.6,W+4.4,t/3.6), s=c-e.x-.35*e.y+.18*sin(e.y*2.2+t*3.); // how far behind the front this place lies, in letters
  float on=smoothstep(-1.1,.6,s)*(1.-smoothstep(2.2,5.2,s)), sw=smoothstep(-2.1,.1,s)*exp(-max(s,0.)*.5);
  if(s<-2.6||s>6.5){ float m=texture(tx,p*k/r).r; o=vec4(ink,1.)*m; return; } // still or again still: just the letter
  vec2 d=vec2(.05*cos(s*1.9)*sw+.014*sin(e.y*6.+t*6.)*on, -.17*sw*cos(s*1.55)+.018*sin(e.x*5.-t*7.)*on); // the swell, and the small trembling of water
  vec2 q=(p-d*f)*k/r; vec2 px=1./r;
  float sharp=texture(tx,q).r, n=texture(wa,e*.55+vec2(-t*.11,t*.07)).g-.45, lod=log2(f*k*.042);
  float soft=textureLod(tx,q,lod).r, body=mix(sharp,smoothstep(.40,.56,soft+n*.05),on*.85);
  float drops=0.; for(int i=0;i<9;i++){ float a=h1(float(i)),b=h1(float(i)+20.),x=.3+(W-.6)*(float(i)+a)/9.,t0=(x+1.6+.5)/(W+6.)*3.6,u=(t-t0)/(.62+.3*b); if(u<0.||u>1.)continue;
    vec2 at=vec2(x+.5*(a-.35)*u, .98+(b>.5&&r.y/k/f>3.?1.3:0.)-(.34+.14*b)*4.*u*(1.-u)+.95*u*u), v=e-at; v.y*=.82; drops=max(drops,smoothstep(1.,.72,length(v)/(.038+.045*a)*(1.+.6*u*u))); }
  float g=2.2*exp2(lod)/k; vec2 gr=vec2(textureLod(tx,q+vec2(px.x*k*g,0.),lod).r-textureLod(tx,q-vec2(px.x*k*g,0.),lod).r, textureLod(tx,q+vec2(0.,px.y*k*g),lod).r-textureLod(tx,q-vec2(0.,px.y*k*g),lod).r);
  float line=.5-.5*cos((e.y-.75)/1.3*6.2832); vec2 flow=e*.40+gr*.16+vec2(-t*.14,0.);
  vec3 wat=mix(vec3(.02,.33,.88),vec3(.05,.50,.96),line); wat+=vec3(.30,.44,.26)*min(cau(flow),.8); wat=mix(wat,vec3(.30,.74,1.),.40*smoothstep(.55,.1,soft)*on);
  float shine=smoothstep(.16,.62,dot(gr,normalize(vec2(.45,1.)))); wat=mix(wat,vec3(1.),shine*.85); // the sun on the upper rim, as on a drop
  float crest=exp(-pow((s-.05+n*.8)*3.2,2.)); wat=mix(wat,vec3(.62,.93,1.),crest*.55*smoothstep(.35,.8,on)); // foam where the front runs
  vec3 col=mix(mix(ink,vec3(.04,.26,.80),smoothstep(0.,.45,on)),wat,smoothstep(.25,.9,on)); float a=body; col=mix(col,mix(vec3(.10,.56,.98),vec3(.55,.9,1.),.25),drops*(1.-a)); a=max(a,drops);
  float shade=textureLod(tx,q-vec2(0.,px.y*k*f*.07),lod+1.).r*on*.20; // a soft light under it, no neon rim
  o=vec4(col,1.)*a+vec4(vec3(.25,.72,1.),1.)*shade*(1.-a); }`;

export function wave(title: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const c = document.createElement("canvas"), gl = c.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" }); if (!gl) return () => {};
  c.className = "hs-wet"; c.setAttribute("aria-hidden", "true");
  const pr = gl.createProgram()!; for (const [type, src] of [[gl.VERTEX_SHADER, "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}"], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return () => {};
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.bindAttribLocation(pr, 0, "a"); const loc = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(pr, n), U = { r: u("r"), k: u("k"), f: u("f"), t: u("t"), w: u("w"), seed: u("seed"), ink: u("ink") }; gl.uniform1i(u("wa"), 1); gl.uniform1i(u("tx"), 0);
  const small = matchMedia("(pointer: coarse)").matches; // a phone: a little coarser, and 30 pictures a second
  const im = new Image(), words = gl.createTexture(); let ready = false, raf = 0, timer = 0, poor = 0, key = "", dead = false;
  im.src = "/hamtercocol/next/home26/world/water.webp"; Promise.all([im.decode(), document.fonts.ready]).then(() => { if (dead) return; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); ready = true; }).catch(() => {});
  title.append(c);
  // the same words in the same places, as a picture the water can bend
  const write = () => {
    const box = title.getBoundingClientRect(), st = getComputedStyle(title), f = parseFloat(st.fontSize), pad = f * .75, k = Math.min(devicePixelRatio || 1, small ? 1.6 : 2), W = box.width + pad * 2, H = box.height + pad * 2, now = [W, H, f, k].join(); if (now === key) return; key = now;
    c.width = Math.round(W * k); c.height = Math.round(H * k); c.style.cssText = `left:${-pad}px;top:${-pad}px;width:${W}px;height:${H}px`;
    const b = document.createElement("canvas"); b.width = c.width; b.height = c.height; const g = b.getContext("2d")!; g.fillStyle = "#000"; g.fillRect(0, 0, b.width, b.height); g.scale(k, k); g.fillStyle = "#fff"; g.font = `${st.fontWeight} ${f}px ${st.fontFamily}`; g.textBaseline = "alphabetic";
    title.querySelectorAll<HTMLElement>(":scope > span").forEach((s) => { const all = document.createTreeWalker(s, NodeFilter.SHOW_TEXT), r = s.getBoundingClientRect(); for (let n = all.nextNode(); n; n = all.nextNode()) { const range = document.createRange(); range.selectNodeContents(n); const m = g.measureText(n.textContent!), up = Math.round(m.fontBoundingBoxAscent), down = Math.round(m.fontBoundingBoxDescent), q = range.getBoundingClientRect(); g.fillText(n.textContent!, q.left - box.left + pad, r.top + Math.floor((r.height - up - down) / 2) + up - box.top + pad); } });
    gl.viewport(0, 0, c.width, c.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, words); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.uniform2f(U.r, c.width, c.height); gl.uniform1f(U.k, k); gl.uniform1f(U.f, f); gl.uniform1f(U.w, W); gl.uniform3fv(U.ink, st.color.match(/[\d.]+/g)!.slice(0, 3).map((n) => +n / 255));
  };
  const draw = (t: number) => { gl.uniform1f(U.t, t / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const end = () => { cancelAnimationFrame(raf); raf = 0; delete title.dataset.wet; };
  const go = () => {
    const hs = title.closest<HTMLElement>(".hs")!; if (raf || !ready || gl.isContextLost() || document.hidden || hs.hasAttribute("data-away") || document.documentElement.hasAttribute("data-doze")) return;
    write(); gl.uniform1f(U.seed, Math.random()); const t0 = performance.now(); let last = t0, drawn = 0; draw(0); title.dataset.wet = "";
    const step = (n: number) => { const t = n - t0; if (t > LONG && drawn < 15 * LONG / 1000) { if (++poor > 1) clearInterval(timer); } else if (t > LONG) poor = 0; // a machine that cannot keep up twice running is left in peace
      if (t > LONG || hs.hasAttribute("data-away") || gl.isContextLost()) { end(); return; } if (!small || n - last > 30) { last = n; drawn++; draw(Math.max(0, t)); } raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step);
  };
  const first = setTimeout(() => { go(); timer = window.setInterval(go, EVERY); }, 1300);
  title.addEventListener("pointerenter", go); // whoever touches the words sets them going
  (title as HTMLElement & { __wave?: unknown }).__wave = (t: number) => { clearTimeout(first); clearInterval(timer); end(); write(); draw(t); title.dataset.wet = ""; }; // for the pictures of dev checks
  return () => { dead = true; clearTimeout(first); clearInterval(timer); end(); title.removeEventListener("pointerenter", go); c.remove(); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
}
