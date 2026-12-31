// The one sea of the page. The first screen (pool.ts) and the water under the event and the camps (Sea.tsx) paint it with the same few lines and
// the same clock, counted in css pixels from the foot of the first screen, so there is no seam between them.
export const SEA = `
float seaN(sampler2D tx,vec2 p){ return texture(tx,p,2.2).g; }
float seaNet(sampler2D tx,vec2 p,float T){ vec2 d=(vec2(texture(tx,p*.09+T*.006,2.).g,texture(tx,p*.09-T*.007+.5,2.).g)-.5)*.55; p+=d;
  float a=texture(tx,p*.21+T*vec2(.005,.007),2.).r, b=texture(tx,p*.17+vec2(.37,.11)-T*vec2(.006,.004),2.).r; return a*.62+b*.62+a*b*1.4; }
vec3 sea(sampler2D tx,vec2 px,float T,float deep){ vec2 p=px/430.; p.x+=.012*sin(p.y*5.+T*.6); float n=seaN(tx,p*.21+T*.006), m=seaN(tx,p*.12-T*.005+.3), tone=.80+(n-.45)*.36+(m-.45)*.22-deep*.30, sf=.05;
  vec3 c=mix(vec3(.11,.54,.81),vec3(.12,.66,.87),smoothstep(.36-sf,.36+sf,tone)); c=mix(c,vec3(.20,.80,.92),smoothstep(.60-sf,.60+sf,tone)); c=mix(c,vec3(.49,.93,.95),smoothstep(.93-sf,.93+sf,tone)*.40);
  c=mix(c,vec3(.06,.42,.72),deep*.62); float k=seaNet(tx,p*1.45,T), w=fwidth(k)*1.2+.002, ln=smoothstep(.020+w,.012-w,abs(k-.84))*smoothstep(.36,.52,n); return mix(c,vec3(.93,1.,1.),ln*(.30-.16*deep)); }
`;
const born = typeof performance === "undefined" ? 0 : performance.now();
export const seaTime = () => (performance.now() - born) / 1000;
