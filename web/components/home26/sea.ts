// The one sea of the page. The first screen and the water under the event and the camps (Sea.tsx) paint it with the same few lines and
// the same clock, counted in css pixels from the foot of the first screen, so there is no seam between them.
export const SEA = `
float seaN(sampler2D tx,vec2 p){ return texture(tx,p,2.2).g; }
float seaNet(sampler2D tx,vec2 p,float T){ vec2 d=(vec2(texture(tx,p*.09+T*.006,2.).g,texture(tx,p*.09-T*.007+.5,2.).g)-.5)*.55; p+=d;
  float a=texture(tx,p*.21+T*vec2(.005,.007),2.).r, b=texture(tx,p*.17+vec2(.37,.11)-T*vec2(.006,.004),2.).r; return a*.62+b*.62+a*b*1.4; }
float seaLit(sampler2D tx,vec2 p,float T){ vec2 d=(vec2(texture(tx,p*.09+T*.008).g,texture(tx,p*.09-T*.009+.5).g)-.5)*.5; p+=d; float a=texture(tx,p*.21+T*vec2(.006,.009)).r, b=texture(tx,p*.17+vec2(.37,.11)-T*vec2(.007,.005)).r; return a*.62+b*.62+a*b*1.4; }
vec3 sea(sampler2D tx,vec2 px,float T,float deep){ vec2 p=px/205.; float m=smoothstep(.25,.8,texture(tx,p*.035+T*.0012).b), k=seaLit(tx,p,T); // the blue of the site (like the sky of the event and the web camp), not turquoise (owner, 1 ม.ค.); sunlight on the floor of a clear sea, as in the first screen
  vec3 c=mix(vec3(.08,.50,.80),vec3(.32,.76,.97),.30+.62*m); c=mix(c,vec3(.03,.37,.68),deep*.55); return c+vec3(.62,.78,.72)*pow(k,1.15)*(.45+.75*m)*(.62-.36*deep); }
`;
const born = typeof performance === "undefined" ? 0 : performance.now();
export const seaTime = () => (performance.now() - born) / 1000;
