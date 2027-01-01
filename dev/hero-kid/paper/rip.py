# The foot of the first screen on a phone (owner, 1 ม.ค.: "ตรงขอบตัด มันแปลกไปไหม": the water cut the students along a ruled line). The sheet ends as it is torn above: it rolls over, and its white
# torn edge lies on the water, in front of everybody. Same paper and light as tear.py. Units = css pixels of a 412 wide phone. out: rip.webp
import numpy as np,cv2
from PIL import Image
E=3.4; w,h=412,118; W,H=int(w*E),int(h*E); N=W; x=np.arange(N)/E; rng=np.random.default_rng(9)
def line(wl,seed):
    r=np.random.default_rng(seed); v=r.uniform(-1,1,int(w/wl)+4); q=x/wl+.37; i=q.astype(int); f=q-i; f=f*f*(3-2*f); return v[i]*(1-f)+v[i+1]*f
def field(wl,seed,oct=4):
    o=np.zeros((H,W),'f4'); a=1.; t=0
    for k in range(oct):
        r=np.random.default_rng(seed+k); q=max(wl/2**k*E,2); g=r.uniform(-1,1,(int(H/q)+4,int(W/q)+4)).astype('f4'); o+=a*cv2.resize(g,(int(g.shape[1]*q),int(g.shape[0]*q)),interpolation=cv2.INTER_CUBIC)[:H,:W]; t+=a; a*=.55
    return o/t*1.6
ed=[-40,38,96,178,232,318,372,455]; lip=np.zeros(N); cut=np.zeros(N)
for j,(a,b) in enumerate(zip(ed[:-1],ed[1:])):
    m=(x>=a)&(x<b); u=(x[m]-a)/(b-a); lip[m]=[30,20,36,24,34,22,32][j]*np.sin(np.pi*u**rng.uniform(.75,1.3))**.6; cut+=np.maximum(0,1-np.abs(x-a)/rng.uniform(4,8))**1.5*[0,3,6,2,7,3,5][j]
fold=23+4.5*line(130,1)+2*line(46,2)+1.1*line(17,3)+.5*line(5,4)+cut; foot=fold+24+lip*(1+.12*line(20,5))+2.2*line(11,6)+1.0*line(3.5,7)
Y=(np.arange(H)/E)[:,None]; dt=lambda m:cv2.distanceTransform(m.astype('u1'),cv2.DIST_L2,5)/E
n=dt(Y>=fold)-dt(Y<fold); d=dt(Y<foot)-dt(Y>=foot); fine=field(5,40,3); hair=field(1.7,60,2); d=d+fine*1.5+hair*.7
al=np.clip(n*E+.5,0,1)*np.clip(d*E*.9+.5,0,1); ws=np.broadcast_to(cv2.GaussianBlur((foot-fold)[None].astype('f4'),(0,0),6*E),(H,W))
R=12.; ph=np.clip(n/R,0,1)*np.pi/2; gx=cv2.GaussianBlur(cv2.Sobel(n.astype('f4'),cv2.CV_32F,1,0,ksize=3),(0,0),2.5*E); gy=cv2.GaussianBlur(cv2.Sobel(n.astype('f4'),cv2.CV_32F,0,1,ksize=3),(0,0),2.5*E); g=np.maximum(np.hypot(gx,gy),1e-4); ox,oy=gx/g,gy/g
lift=.5*np.clip(n/ws,0,1)**2; nx=-ox*np.cos(ph)+ox*lift; ny=-oy*np.cos(ph)+oy*lift; nz=np.sin(ph)+.12
k=cv2.GaussianBlur(field(40,70,3)+field(9,80,3)*.085+field(1.6,90,2)*.05,(0,0),.8*E); nx-=cv2.Sobel(k,cv2.CV_32F,1,0,ksize=3)*1.5*E/2; ny-=cv2.Sobel(k,cv2.CV_32F,0,1,ksize=3)*1.5*E/2
q=np.sqrt(nx*nx+ny*ny+nz*nz); lam=(-.42*nx-.56*ny+.714*nz)/q; lit=.80+.27*np.clip(lam,-.25,1); rgb=np.array([.985,.957,.908])*lit[...,None]; warm=np.clip(.96-lit,0,1)[...,None]; rgb=rgb*(1-warm*np.array([.02,.10,.22]))
fw=2.4+2.4*np.clip(field(22,110,2)+.35,0,1.4); fib=np.clip((fw-d)*E*.55+.5,0,1)[...,None]; ridge=np.exp(-((d-fw-.7)/.8)**2)*.10; rgb=rgb*(1-ridge[...,None]); rgb=rgb*(1-fib)+(1+.045*hair+.03*fine)[...,None]*np.array([1,.996,.985])*fib
bl=lambda a,s:cv2.GaussianBlur(a.astype('f4'),(0,0),s*E)
def mv(a,y): r=np.zeros_like(a); s=int(abs(y)*E); r[s:]=a[:H-s]; return r
solid=np.clip((Y-fold)*E,0,1)*np.clip((foot-Y)*E,0,1); up=.34*bl(solid,5)*(Y<fold+4); dn=(1-(1-.42*bl(mv(solid,3),2.2))*(1-.40*bl(mv(solid,10),8)))*(Y>fold+4); sh=np.clip(np.where(Y<foot-6,up,dn),0,1)*np.clip((h-Y)/16,0,1)*np.clip(Y/8,0,1)
col=np.where((Y<foot-6)[...,None],np.array([.20,.12,.08]),np.array([.02,.17,.34])); A=al+sh*(1-al); out=(rgb*al[...,None]+col*(sh*(1-al))[...,None])/np.maximum(A,1e-4)[...,None]
Image.fromarray((np.dstack([out,A])*255).clip(0,255).astype('u1')).save('/home/user/hamtercocol/web/public/home26/world/rip.webp',quality=82,alpha_quality=86,method=6); print(W,H,fold.min(),fold.max(),foot.min(),foot.max())
