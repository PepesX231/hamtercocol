// Every 7.5 seconds a wave runs through the headline (owner, 2 ม.ค.: first "เรืองแสงเป็นน้ำเท่ๆ", then "สวยแต่แข็งไป ไม่มีชีวิตชีวา" about a light that only slid over stiff letters).
// Letters that bent and floated on a wave were wrong too ("ไม่ได้อยากให้ข้อความเป็น wave แค่ให้ดูมีชีวิต"). So the words stand still and sharp; what lives is inside them: water seeps in,
// its threads of light open and close, a gleam wanders through, the glow breathes, and it drains away again. The real words are never taken away (owner, 3 ม.ค.: "ตอนน้ำมา เหมือน position text เปลี่ยนไปนิดนึง": a drawn copy stood in for them, up to .8 px off): a small canvas lays the water over them, a hair wider than they are, and is empty where there is none.
const EVERY = 7500, LONG = 5000;
const FRAG = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D tx; uniform vec2 r; uniform float k,f,t,w,seed,wide;
float net(vec2 u,float T){ vec2 p=mod(u*6.28319,6.28319)-250., i=p; float c=1.; for(int n=0;n<4;n++){ float a=T*(1.-3.5/float(n+1)); i=p+vec2(cos(a-i.x)+sin(a+i.y),sin(a-i.y)+cos(a+i.x)); c+=1./length(vec2(p.x/(sin(i.x+a)/.005),p.y/(cos(i.y+a)/.005))); } c=1.17-pow(c/4.,1.4); return pow(abs(c),8.); } // threads of light on a sea bed: they stretch, meet and part all the time
float soft(vec2 e){ return .5+.25*sin(e.x*1.1+t*.9+1.7*sin(e.y*1.3-t*.5))+.25*sin(e.x*.53-e.y*1.9-t*.7+seed*6.); }
void main(){ vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/k, e=p/f, q=p*k/r; float W=w/f, sharp=texture(tx,q).r; float over=clamp(textureLod(tx,q,wide).r*1.7,0.,1.); // the letters with a rim that hides the ink under them
  float n=soft(e*1.7)-.5, x=(e.x+.5*e.y)/(W+1.5)+n*.34; // the water seeps in with an uneven rim, fills the words, and drains after itself
  float on=smoothstep(0.,.30,t/1.7*1.5-.15-x)*(1.-smoothstep(0.,.34,(t-2.9)/1.9*1.5-.15-x)); if(on<=.001){ o=vec4(0.); return; }
  float lod=log2(f*k*.10), glow=textureLod(tx,q,lod+.6).r*.34+textureLod(tx,q,lod+1.8).r*.30; vec2 h1=textureLod(tx,q,lod+.3).rg, h2=textureLod(tx,q,lod+1.3).rg; glow+=max(0.,h1.r-h1.g)*.75+max(0.,h2.r-h2.g)*.95; glow*=on*(.62+.30*sin(t*2.1-e.x*.55)+.5*(soft(e)-.4)); // it breathes, never an even neon rim
  if(over<.004){ o=vec4(vec3(.16,.70,1.),1.)*clamp(glow,0.,.6); return; } // between the letters there is only the glow: the water itself is worked out inside them alone (most of the work on a phone, 2 ม.ค.)
  float slow=soft(e), c=net(e*.36+vec2(-t*.02,seed),t*.75+seed*9.);
  vec3 wat=mix(vec3(.02,.24,.74),vec3(.04,.53,.98),smoothstep(.1,.9,slow)); wat+=vec3(.06,.34,.28)*smoothstep(.02,.35,c); wat=mix(wat,vec3(.86,.99,1.),smoothstep(.16,.75,c)*.9);
  float thin=1.-clamp(texture(tx,q).g/max(sharp,.004),0.,1.); wat=mix(wat,mix(vec3(.10,.62,1.),vec3(.80,.98,1.),smoothstep(.15,.85,slow+c*.6)),thin*.8); // the thin stroke is lit more strongly, or nobody would see it
  float glint=smoothstep(.55,1.,sin(e.x*.8+e.y*.5-t*2.3+n*3.)); wat+=vec3(.10,.16,.14)*glint; // a slow gleam that wanders through
  over*=on; o=vec4(wat,1.)*over+vec4(vec3(.16,.70,1.),1.)*clamp(glow,0.,.6)*(1.-over); }`;

export function wave(title: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const c = document.createElement("canvas"), gl = c.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" }); if (!gl) return () => {};
  c.className = "hs-wet"; c.setAttribute("aria-hidden", "true");
  const pr = gl.createProgram()!; for (const [type, src] of [[gl.VERTEX_SHADER, "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}"], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return () => {};
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.bindAttribLocation(pr, 0, "a"); const loc = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(pr, n), U = { r: u("r"), k: u("k"), f: u("f"), t: u("t"), w: u("w"), seed: u("seed"), wide: u("wide") }; gl.uniform1i(u("tx"), 0);
  const small = matchMedia("(pointer: coarse)").matches; // a phone: a little coarser, and 30 pictures a second
  const once = document.documentElement.classList.contains("hh-phone"); // a phone: the water comes once, as the page opens, and is gone for good (owner, 2 ม.ค.: as Apple does it)
  const words = gl.createTexture(); let ready = false, raf = 0, timer = 0, poor = 0, key = "", dead = false;
  document.fonts.ready.then(() => { ready = !dead; });
  title.append(c);
  const seg = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("th", { granularity: "grapheme" }) : null;
  // the same words in the same places, as a picture the water can bend
  const write = () => {
    const box = title.getBoundingClientRect(), st = getComputedStyle(title), f = parseFloat(st.fontSize), pad = f * .75, k = Math.min(devicePixelRatio || 1, small ? 1.6 : 2), d = devicePixelRatio || 1, px = (v: number) => Math.round(v * d) / d, X = px(box.left - pad), Y = px(box.top - pad), W = Math.ceil(box.width + pad * 2), H = Math.ceil(box.height + pad * 2), now = [W, H, f, k, X - box.left].join(); if (now === key) return; key = now;
    c.width = Math.round(W * k); c.height = Math.round(H * k); c.style.cssText = `left:${X - box.left}px;top:${Y - box.top}px;width:${W}px;height:${H}px`;
    const b = document.createElement("canvas"); b.width = c.width; b.height = c.height; const g = b.getContext("2d")!; g.fillStyle = "#000"; g.fillRect(0, 0, b.width, b.height); g.scale(k, k); g.fillStyle = "#fff"; g.font = `${st.fontWeight} ${f}px ${st.fontFamily}`; g.textBaseline = "alphabetic";
    title.querySelectorAll<HTMLElement>(":scope > span").forEach((s) => { const all = document.createTreeWalker(s, NodeFilter.SHOW_TEXT), r = s.getBoundingClientRect(); for (let n = all.nextNode(); n; n = all.nextNode()) { const range = document.createRange(); const text = n.textContent!, m = g.measureText(text), up = Math.round(m.fontBoundingBoxAscent), down = Math.round(m.fontBoundingBoxDescent), y = Math.floor((r.top + (r.height - up - down) / 2 + up) * d) / d - Y; for (const e of seg ? seg.segment(text) : [{ segment: text, index: 0 }]) { range.setStart(n, e.index); range.setEnd(n, e.index + e.segment.length); g.fillText(e.segment, range.getBoundingClientRect().left - X, y); } } });
    // the stroke under "อนาคต" is in the same water (owner, 2 ม.ค.); red alone marks it, the words are white. A phone has none
    const line = title.querySelector<SVGSVGElement>("svg"), path = line?.querySelector("path"), q = line?.getBoundingClientRect();
    if (path && q?.width) { const s = getComputedStyle(path), way = new Path2D(); way.addPath(new Path2D(path.getAttribute("d")!), new DOMMatrix([q.width / 300, 0, 0, q.height / 26, q.left - X, q.top - Y])); g.globalCompositeOperation = "lighter"; g.strokeStyle = "#f00"; g.lineWidth = parseFloat(s.strokeWidth); g.lineCap = g.lineJoin = "round"; g.stroke(way); }
    gl.viewport(0, 0, c.width, c.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, words); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.uniform2f(U.r, c.width, c.height); gl.uniform1f(U.k, k); gl.uniform1f(U.f, f); gl.uniform1f(U.w, W); gl.uniform1f(U.wide, Math.max(.6, Math.log2(k) + .6));
  };
  const draw = (t: number) => { gl.uniform1f(U.t, t / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const end = () => { const ran = raf; if (raf < 0) clearTimeout(-raf); else cancelAnimationFrame(raf); raf = 0; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); delete title.dataset.wet; if (once && ran && !dead) { dead = true; c.remove(); gl.getExtension("WEBGL_lose_context")?.loseContext(); } };
  const go = () => {
    const hs = title.closest<HTMLElement>(".hs")!; if (raf || dead || !ready || gl.isContextLost() || document.hidden || hs.hasAttribute("data-away") || document.documentElement.hasAttribute("data-doze") || document.documentElement.hasAttribute("data-lite")) return;
    write(); gl.uniform1f(U.seed, Math.random()); const t0 = performance.now(); let last = t0, drawn = 0; draw(0); title.dataset.wet = "";
    const step = (n: number) => { const t = n - t0; if (t > LONG && drawn < 15 * LONG / 1000) { if (++poor > 1) clearInterval(timer); } else if (t > LONG) poor = 0; // a machine that cannot keep up twice running is left in peace
      if (t > LONG || hs.hasAttribute("data-away") || document.documentElement.hasAttribute("data-lite") || gl.isContextLost()) { end(); return; } if (!small || n - last > 36) { last = n; drawn++; draw(Math.max(0, t)); } raf = small ? -window.setTimeout(() => { raf = requestAnimationFrame(step); }, 40) : requestAnimationFrame(step); }; raf = requestAnimationFrame(step);
  };
  const first = setTimeout(() => { go(); if (!once) timer = window.setInterval(go, EVERY); }, once ? 900 : 1300);
  title.addEventListener("pointerenter", go); // whoever touches the words sets them going
  (title as HTMLElement & { __wave?: unknown }).__wave = (t: number) => { clearTimeout(first); clearInterval(timer); end(); write(); draw(t); title.dataset.wet = ""; }; // for the pictures of dev checks
  return () => { dead = true; clearTimeout(first); clearInterval(timer); end(); title.removeEventListener("pointerenter", go); c.remove(); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
}
