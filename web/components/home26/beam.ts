// The light of the ending, drawn by one small shader: a half sun on the horizon, rays over a dark floor, and the hamster's shadow pointing at us.
// g = how far the light has come out (0..1), line = the first line of light on the horizon, rise = how much of the sun is still down (1..0), word = the shadows of the letters. Everything is in css pixels of the stage. Returns null where there is no WebGL (the css ground stays).
export type Beam = { w: number; h: number; x: number; y: number; fx: number; fy: number; half: number; g: number; line: number; rise: number; flash: number; word: number; t: number };
const FRAG = `precision highp float;
uniform vec2 R; uniform vec2 V; uniform vec3 F; uniform float g; uniform float t; uniform float A; uniform vec4 P; uniform sampler2D T;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 ramp(float v){vec3 a=vec3(.043,.027,.063),b=vec3(.27,.035,.03),c=vec3(.80,.24,.02),d=vec3(1.,.62,.09),e=vec3(1.,.96,.80);
 return v<.25?mix(a,b,v*4.):v<.5?mix(b,c,v*4.-1.):v<.75?mix(c,d,v*4.-2.):mix(d,e,min(1.,v*4.-3.));}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R.y; vec2 d=p-V; float z=min(1.,A*1.2); vec2 q=d/z; float r=length(q); vec2 u=q/max(r,1e-4);
 float ray=n(u*5.+vec2(t*.17,3.))*.6+n(u*13.+vec2(7.,-t*.24))*.4; ray=smoothstep(.28,.74,ray);
 float fine=smoothstep(.35,.75,n(u*26.+vec2(-t*.2,1.)));
 float hz=.003+.16*abs(d.x), fl=smoothstep(-hz,hz,d.y), L;
 float floorL=exp(-r*1.15)*(.36+.52*ray+.1*fine)+.34*exp(-r*7.);
 float sky=.62*exp(-r*4.2)+ray*ray*(.5+.3*fine)*exp(-r*2.1)*.62;
 L=mix(sky,floorL,fl);
 L*=1.+.1*sin(t*1.1)+.05*sin(t*2.7+u.x*4.); float R0=F.z*2.7/z*(1.+.022*sin(t*1.1)), sd=r-R0;
 L+=exp(-max(sd,0.)*15.)*mix(.62,.4,fl)+exp(-abs(d.y)*90.)*exp(-abs(d.x)*2.2)*.4;
 float k=d.y/(F.y-V.y), cx=V.x+(F.x-V.x)*k, ax=abs(p.x-cx), so=.004+.13*max(k-1.,0.);
 float sh=smoothstep(F.z*k+so,F.z*k-so,ax); float gap=smoothstep(F.z*.36*k+so,F.z*.36*k-so*.5,ax)*smoothstep(1.32,1.08,k);
 L*=1.-(sh-gap*.85*sh)*smoothstep(.985,1.02,k)*mix(.86,.30,clamp((k-1.)*1.5,0.,1.));
 float reach=max(A,1.)*1.2/z; L*=smoothstep(0.,.35,min(g,1.)*(reach+.35)-r)*(.35+.65*g)*step(.001,g); L+=P.z*exp(-r*1.3)*.5;
 L*=smoothstep(0.,.2,p.y)*smoothstep(.985,.7,p.y);
 // the English line is made of the light itself (owner, 3 ม.ค.: "แสงศักดิ์สิทธิ์จากแสงแดด"): the sun shines through its letters, and they send its rays on, away from it
 vec2 en=texture2D(T,vec2(p.x/A,p.y)).rg; L+=(1.-fl)*ray*ray*(.7+.5*fine)*exp(-r*1.05)*.62*P.w*smoothstep(.1,.45,r)*smoothstep(0.,.16,p.y)+en.g*.3*ray*max(0.,.5-L)*P.w*smoothstep(0.,.16,p.y); L*=1.-.6*smoothstep(0.,.9,en.r)*smoothstep(.06,.34,r)*P.w;
 // the light round the sun stays gold, so the sun is a round white thing in it and not a white cloud; only the flare goes white for a moment
 float top=.13+.3*smoothstep(.5,1.1,P.z); L=L<.7?L:.7+top*(1.-exp((.7-L)/top));
 // the sun itself and the first line of light do not wait for the rays
 float eg=max(.004,1.3/(R.y*z)); // below the horizon it melts into the floor, it is not cut off
 L+=(d.y<0.?1.:exp(-d.y*26.)*(1.-.9*P.y))*smoothstep(eg,-eg,length(q-vec2(0.,P.y*R0*1.15))-R0)*smoothstep(1.,.97,P.y);
 L+=exp(-abs(d.y)*420.)*smoothstep(P.x,P.x*.15,abs(d.x))*(1.-.8*min(g,1.));
 gl_FragColor=vec4(ramp(clamp(L,0.,1.))+(h(gl_FragCoord.xy+fract(t))-.5)/110.*step(.004,L),1.);
}`;
// Drawn off screen and copied onto the plain canvas of the page: Chrome cut a webgl canvas short at the bottom by as much as had scrolled off at the top.
export function beam(show: HTMLCanvasElement) {
  const cv = document.createElement("canvas"), out = show.getContext("2d")!;
  const gl = cv.getContext("webgl", { antialias: false, powerPreference: "low-power" }); if (!gl) return null;
  const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!; gl.attachShader(pr, make(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}")); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
  const at = (n: string) => gl.getUniformLocation(pr, n), [uR, uV, uF, uG, uT, uA, uP] = ["R", "V", "F", "g", "t", "A", "P"].map(at);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const letters = (t: HTMLCanvasElement) => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t);
  let q = matchMedia("(pointer: coarse)").matches ? .5 : 1, slow = 0; // a device that cannot keep up draws the light coarser; it is soft light, so it looks the same
  const draw = (b: Beam) => {
    const t0 = performance.now(), k = q * Math.min(1, 1500 / Math.max(b.w, b.h)), w = Math.round(b.w * k), h = Math.round(b.h * k); // soft light needs few pixels
    if (cv.width !== w || cv.height !== h) { cv.width = show.width = w; cv.height = show.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(uR, w, h); gl.uniform2f(uV, b.x / b.h, b.y / b.h); gl.uniform3f(uF, b.fx / b.h, b.fy / b.h, b.half / b.h); gl.uniform1f(uG, b.g); gl.uniform1f(uT, b.t % 1000); gl.uniform1f(uA, b.w / b.h); gl.uniform4f(uP, b.line, b.rise, b.flash, b.word);
    gl.drawArrays(gl.TRIANGLES, 0, 3); out.drawImage(cv, 0, 0);
    slow = performance.now() - t0 > 14 ? slow + 1 : 0; if (slow > 5 && q > .4) { q *= .7; slow = 0; }
  };
  return { letters, draw };
}
