// The light of the ending, drawn by one small shader: a half sun on the horizon, rays over a dark floor, and the hamster's shadow pointing at us.
// g = how far the light has come out (0..1). Everything is in css pixels of the stage. Returns null where there is no WebGL (the css ground stays).
export type Beam = { w: number; h: number; x: number; y: number; fx: number; fy: number; half: number; g: number; t: number };
const FRAG = `precision highp float;
uniform vec2 R; uniform vec2 V; uniform vec3 F; uniform float g; uniform float t; uniform float A;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 ramp(float v){vec3 a=vec3(.043,.027,.063),b=vec3(.27,.035,.03),c=vec3(.80,.24,.02),d=vec3(1.,.62,.09),e=vec3(1.,.96,.80);
 return v<.25?mix(a,b,v*4.):v<.5?mix(b,c,v*4.-1.):v<.75?mix(c,d,v*4.-2.):mix(d,e,min(1.,v*4.-3.));}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R.y; vec2 d=p-V; float z=min(1.,A*1.2); vec2 q=d/z; float r=length(q); vec2 u=q/max(r,1e-4);
 float ray=n(u*5.+vec2(t*.05,3.))*.6+n(u*13.+vec2(7.,-t*.07))*.4; ray=smoothstep(.28,.74,ray);
 float fine=smoothstep(.35,.75,n(u*26.+vec2(-t*.05,1.)));
 float fl=smoothstep(-.003,.003,d.y), L;
 float floorL=exp(-r*1.15)*(.36+.52*ray+.1*fine)+.34*exp(-r*7.);
 float sky=.62*exp(-r*4.2)+ray*ray*(.5+.3*fine)*exp(-r*2.1)*.62;
 L=mix(sky,floorL,fl);
 float R0=.105, sd=r-R0;
 L+=(1.-fl)*smoothstep(.004,-.004,sd)+exp(-max(sd,0.)*15.)*mix(.55,.4,fl);
 L+=exp(-abs(d.y)*90.)*exp(-abs(d.x)*2.2)*.4;
 float k=d.y/(F.y-V.y), cx=V.x+(F.x-V.x)*k, ax=abs(p.x-cx), so=.003+.035*max(k-1.,0.);
 float sh=smoothstep(F.z*k+so,F.z*k-so,ax); float gap=smoothstep(F.z*.36*k+so,F.z*.36*k-so*.5,ax)*smoothstep(1.32,1.08,k);
 L*=1.-(sh-gap*.85*sh)*smoothstep(.985,1.02,k)*mix(.95,.72,clamp((k-1.)*.8,0.,1.));
 float reach=max(A,1.)*1.2/z; L*=smoothstep(0.,.35,g*(reach+.35)-r)*(.35+.65*g);
 L*=smoothstep(0.,.2,p.y)*mix(1.,smoothstep(1.,.74,p.y),.8+.2*smoothstep(.97,1.,p.y));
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
  const at = (n: string) => gl.getUniformLocation(pr, n), [uR, uV, uF, uG, uT, uA] = ["R", "V", "F", "g", "t", "A"].map(at);
  return (b: Beam) => {
    const k = Math.min(1, 1500 / Math.max(b.w, b.h)), w = Math.round(b.w * k), h = Math.round(b.h * k); // soft light needs few pixels
    if (cv.width !== w || cv.height !== h) { cv.width = show.width = w; cv.height = show.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(uR, w, h); gl.uniform2f(uV, b.x / b.h, b.y / b.h); gl.uniform3f(uF, b.fx / b.h, b.fy / b.h, b.half / b.h); gl.uniform1f(uG, b.g); gl.uniform1f(uT, b.t % 1000); gl.uniform1f(uA, b.w / b.h);
    gl.drawArrays(gl.TRIANGLES, 0, 3); out.drawImage(cv, 0, 0);
  };
}
