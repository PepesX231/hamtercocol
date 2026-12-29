# Puts the renders together into the files pool.ts loads.
import numpy as np,cv2,sys
sys.path.insert(0,'.')
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
W='../../web/public/home26/world/'
def soft(a):   # sunlit and cheerful: grey shade becomes pale blue-lilac
    c=a[...,:3];l=c.mean(-1,keepdims=True);t=np.clip((1-l)/.75,0,1);return np.dstack([np.clip(1-(1-c)*.52-t*np.array([.105,.045,-.02]),0,1),a[...,3:]])
def load(f): return soft(cv2.cvtColor(cv2.imread(f,-1),cv2.COLOR_BGRA2RGBA).astype('f4')/255)
# --- sky, horizon on the last row; the last rows are one colour (HAZE in pool.ts) so sea and sky meet without a line
Wd,H=2400,960;y=np.linspace(0,1,H);st=[(0,(.10,.47,.93)),(.4,(.25,.64,.97)),(.72,(.55,.84,.99)),(1,(.86,.96,1.))]
sky=np.stack([np.interp(y,[s[0] for s in st],[s[1][c] for s in st]) for c in range(3)],-1)[:,None].repeat(Wd,1).astype('f4')
x=np.linspace(0,1,Wd)[None];g=np.exp(-(((x-.2)/.35)**2+((y[:,None]-.75)/.6)**2));sky+=g[...,None]*np.array([.12,.07,.02])
HZ=np.array([.86,.96,1.])
def put(f,cx,base,w,haze=0,flip=False,sq=1.):
    a=load(f);k=w/a.shape[1];a=cv2.resize(a,(int(w),int(a.shape[0]*k*sq)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)
    if flip: a=a[:,::-1]
    h,ww=a.shape[:2];bot=int(h*.9);y0=int(base*H-bot);x0=int(cx*Wd-ww/2);X0,X1=max(0,x0),min(Wd,x0+ww);Y0,Y1=max(0,y0),min(H,y0+h);b=a[Y0-y0:Y1-y0,X0-x0:X1-x0];al=np.clip(b[...,3:],0,1)
    sky[Y0:Y1,X0:X1]=sky[Y0:Y1,X0:X1]*(1-al)+(b[...,:3]*(1-haze)+HZ*haze)*al
B='c%d.png'
for k,cx,w,hz,fl in((14,.05,560,.6,0),(21,.25,520,.62,1),(14,.44,480,.64,1),(21,.60,540,.6,0),(5,.77,520,.55,0),(14,.95,560,.55,1)): put(B%k,cx,.99,w,hz,fl)
put(B%21,.36,1.0,820,.32);put(B%5,.66,1.0,800,.28,True)
put(B%8,.12,1.02,1250,.05,sq=.95);put(B%3,.90,1.02,1300,.04,True,.92)
m=np.clip((y-.80)/.19,0,1)**1.6
# the cloud feet dissolve in mist, in soft wisps instead of a straight cut
n=cv2.resize(np.random.default_rng(3).random((14,60)).astype('f4'),(Wd,H),interpolation=cv2.INTER_CUBIC);mm=np.clip((y[:,None]+(n-.5)*.10-.80)/.17,0,1)**1.5;mm=np.maximum(mm,(np.clip((y-.95)/.045,0,1))[:,None])
sky=sky*(1-mm[...,None])+HZ*mm[...,None]
Image.fromarray((np.clip(sky,0,1)*255+np.random.default_rng(1).random(sky.shape)*.99).clip(0,255).astype('u1')).save(W+'sky.webp',quality=84,method=6)
# --- one drifting cloud
a=load(B%14);al=a[...,3]>.03;yy,xx=np.where(al);a=a[yy.min():yy.max()+1,xx.min():xx.max()+1];im=Image.fromarray((a*255).clip(0,255).astype('u1'));im.thumbnail((700,700));im.save(W+'puff.webp',quality=82,method=6)
# --- tileable water maps: R = net of light, G = height, B = slow patches
N=512
def worley(c,seed):
    r=np.random.default_rng(seed);g=np.stack(np.meshgrid(np.arange(c),np.arange(c),indexing='ij'),-1).reshape(-1,2)+r.random((c*c,2))*.9;q=(np.stack(np.meshgrid(np.arange(N),np.arange(N),indexing='ij'),-1).reshape(-1,2)+.5)/N*c
    q=(q+.35*np.stack([wv[(np.arange(N*N)//N),np.arange(N*N)%N],wv[(np.arange(N*N)%N),(np.arange(N*N)//N)]],-1))%c
    d,_=cKDTree(g%c,boxsize=c).query(q,k=2);return (d[:,1]-d[:,0]).reshape(N,N)
def fn(seed,s): r=gaussian_filter(np.random.default_rng(seed).normal(size=(N,N)),s,mode='wrap');return r/r.std()
wv=fn(1,26)*.55+fn(2,11)*.18
e=worley(6,5);w=.055+.05*np.clip(fn(7,34)*.6+.4,0,1.6);R=np.clip(1-e/(w*2.1),0,1)**1.5*.8+.35*np.exp(-e/(w*2.6));R=gaussian_filter(R,1.0,mode='wrap')
G=.5+.5*np.tanh((fn(11,16)+.5*fn(12,7)+.22*fn(13,3.2))*.55);P=.5+.5*np.tanh(fn(14,48)*.8+.35*fn(15,20))
t=np.dstack([np.clip(R/R.max(),0,1),G,P]);Image.fromarray((t*255).astype('u1')).save(W+'water.webp',quality=90,method=6)
# --- sprites
def spr(f,o,w,q=86):
    a=Image.open(f).convert('RGBA');a=a.crop(a.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox());a.thumbnail((w,w),Image.LANCZOS);a.save(W+o,quality=q,method=6);print(o,a.size)
r=Image.open('ring.png').convert('RGBA');mk=np.asarray(Image.open('ringmask.png').convert('RGBA')).astype('f4');bb=r.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox()
f=(mk[...,0]/np.maximum(mk[...,3],1)).clip(0,1);ra=np.asarray(r).copy();fr=ra.copy();fr[...,3]=(ra[...,3]*f).astype('u1')
at=Image.new('RGBA',(bb[2]-bb[0],(bb[3]-bb[1])*2));at.paste(Image.fromarray(ra).crop(bb),(0,0));at.paste(Image.fromarray(fr).crop(bb),(0,bb[3]-bb[1]));at.thumbnail((620,2000),Image.LANCZOS);at.save(W+'ring.webp',quality=86,method=6);print('ring',at.size)
spr('raft.png','raft.webp',640);spr('plane0.png','plane.webp',640)
I='../../img/'
spr(I+'ham-cheer-hd.webp','ham-peach.webp',560);spr(I+'ham-grad-hd.webp','ham-grey.webp',560);spr(I+'ham-jump.webp','ham-calico.webp',560)
for f,o,w in(('head-wide.png','head-wide.webp',2000),('head-tall.png','head-tall.webp',1200)): spr(f,o,w,86)
