# The torn exam sheet, made as paper is: the sheet bursts towards us, its lips roll back over the front. Each lip = a rounded fold at the hole, the blank back of the paper with its crinkles and
# a white, hairy torn edge; a shadow under it. Front layer of the first screen (owner, 1 ม.ค.: the tear in front of all, and its details right). The line of the tear goes round the boy's head, never through it.
# out: rim-l/m.webp (paper + its shadow), kids-l/m.webp (shadow in the hole + students), clip.json (the hole, for Premiere.tsx). Units = .hs-kid 1000 x 869; picture from (-190,-260), 1192 x 1160.
# `python3 tear.py c` = the one in the middle of a lying screen (rim-c, kids-c, clip-c.json): the sheet closes round the students on the right as well
import sys,json,numpy as np,cv2
from PIL import Image
from scipy.interpolate import splprep,splev
C=sys.argv[1:2]==['c']; X0,Y0,w,h=-190,-260,1390 if C else 1192,1160; E=2.; W,H=int(w*E),int(h*E); rng=np.random.default_rng(21)
PTS=[(60,1040),(34,900),(24,800),(33,705),(20,610),(27,530),(24,486),(-2,440),(-14,370),(-10,300),(20,238),(80,184),(150,134),(230,84),(315,32),(400,-14),(490,-44),(600,-50),(705,-30),(800,15),(890,76),(965,150),(1035,245),(1130,400),(1180,1000),(600,1160)]
if C: PTS=PTS[:PTS.index((890,76))]+[(880,64),(950,118),(1008,180),(1034,245),(1024,300),(996,352),(986,440),(976,530),(980,620),(970,705),(982,800),(974,900),(950,1040),(600,1160)]
t,_=splprep(np.array(PTS+[PTS[0]]).T,s=0,per=1); c=np.array(splev(np.linspace(0,1,6001)[:-1],t)).T
L=np.r_[0,np.cumsum(np.hypot(*np.diff(np.vstack([c,c[:1]]),axis=0).T))]; T=L[-1]; N=int(T*2); s=np.arange(N)/N*T; c=np.stack([np.interp(s,L,np.r_[c[:,i],c[0,i]]) for i in(0,1)],1)
tan=np.roll(c,-1,0)-np.roll(c,1,0); tan/=np.hypot(*tan.T)[:,None]; out=np.stack([tan[:,1],-tan[:,0]],1)   # clockwise on the screen: outwards is to the left of the way
def line(wl,seed): # smooth noise along the tear, about -1..1
    r=np.random.default_rng(seed); n=max(4,int(T/wl)); v=r.uniform(-1,1,n); x=s/T*n; i=x.astype(int); f=x-i; f=f*f*(3-2*f); return v[i%n]*(1-f)+v[(i+1)%n]*f
def field(wl,seed,oct=4):
    o=np.zeros((H,W),'f4'); a=1.; tot=0
    for k in range(oct):
        r=np.random.default_rng(seed+k); q=max(wl/2**k*E,2); g=r.uniform(-1,1,(int(H/q)+4,int(W/q)+4)).astype('f4'); o+=a*cv2.resize(g,(int(g.shape[1]*q),int(g.shape[0]*q)),interpolation=cv2.INTER_CUBIC)[:H,:W]; tot+=a; a*=.55
    return o/tot*1.6
# lips of uneven length and width, a split between every two
edge=[0]; 
while edge[-1]<T-60: edge.append(edge[-1]+rng.choice([62,120,175,240,310])*rng.uniform(.85,1.15))
edge[-1]=T; wid=np.zeros(N); split=np.zeros(N)
big=False
for a,b in zip(edge[:-1],edge[1:]):
    m=(s>=a)&(s<b); u=(s[m]-a)/(b-a); p=rng.uniform(.62,1.55); hi=min(rng.uniform(50,74),(b-a)*rng.uniform(.27,.42)); big=not big; wid[m]=hi*np.sin(np.pi*u**p)**.72*(1+.0*u)
    d=np.abs((s-a+T/2)%T-T/2); split+=np.maximum(0,1-d/rng.uniform(6,17))**1.4*rng.choice([4,10,18,27])
wid=7+wid*(1+.16*line(26,5)+.08*line(9,6))
calm=np.where((c[:,0]<95)&(c[:,1]>210),.3,1.) # beside the boy the line keeps its way
fold=c+out*(split*np.maximum(calm,.6)+calm*(13*line(150,12)+8*line(64,14))+3.4*line(36,1)+1.5*line(13,2)+.55*line(4,3))[:,None]
px=lambda q:np.round((q-[X0,Y0])*E*16).astype('i4')
hole=np.zeros((H,W),'u1'); cv2.fillPoly(hole,[px(fold)],255,cv2.LINE_AA,4); hf=hole.astype('f4')/255
# how far out of the hole, and beside which point of the tear
z=(hole<128).astype('u1'); dist,lab=cv2.distanceTransformWithLabels(z,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.nonzero(z==0); ids=lab[ys,xs]; lut=np.zeros(lab.max()+1,'i4')
from scipy.spatial import cKDTree
near=cKDTree(fold); b=(hole>=128)&(cv2.erode((hole>=128).astype('u1'),np.ones((3,3)))==0); by,bx=np.nonzero(b); lut[lab[by,bx]]=near.query(np.stack([bx/E+X0,by/E+Y0],1))[1]
idx=lut[lab]; idx=(idx+np.round(field(11,130,3)*9*(dist/E>3)).astype('i4'))%N # the side of a lip is torn too, never a straight cut
n=dist/E; n[z==0]=-cv2.distanceTransform((hole>=128).astype('u1'),cv2.DIST_L2,5)[z==0]/E
ws=cv2.GaussianBlur(wid[idx].astype('f4'),(0,0),2.2*E)
fine=field(5,40,3); mid=field(16,50,3); hair=field(1.7,60,2)
lim=ws+mid*3.4+fine*1.9+hair*.75; d=lim-n                      # >0 = on the lip
al=np.clip(d*E*.9+.5,0,1)*np.clip(1-hf,0,1); al[z==0]=0; al=np.maximum(al,0)
al=np.where(n<1.2,np.clip(1-hf,0,1)*(ws>0),al)
# light from above left. A roll at the fold, then the back of the sheet, lifting again to its torn edge
R=np.clip(ws*.34,4,13); ph=np.clip(n/R,0,1)*np.pi/2; gx=cv2.GaussianBlur(cv2.Sobel(np.minimum(n,80),cv2.CV_32F,1,0,ksize=3),(0,0),2.5*E); gy=cv2.GaussianBlur(cv2.Sobel(np.minimum(n,80),cv2.CV_32F,0,1,ksize=3),(0,0),2.5*E); g=np.maximum(np.hypot(gx,gy),1e-4); ox,oy=gx/g,gy/g
lift=.30*np.clip(n/np.maximum(ws,1),0,1)**2                     # the free edge stands up a little: turned back to the hole
nx=-ox*np.cos(ph)-ox*lift*np.sin(ph); ny=-oy*np.cos(ph)-oy*lift*np.sin(ph); nz=np.sin(ph)+.12
cr=field(52,70,3)*1.0+field(9,80,3)*.085+field(1.6,90,2)*.05; k=cv2.GaussianBlur(cr,(0,0),.8*E); nx-=cv2.Sobel(k,cv2.CV_32F,1,0,ksize=3)*1.5*E/2; ny-=cv2.Sobel(k,cv2.CV_32F,0,1,ksize=3)*1.5*E/2
q=np.sqrt(nx*nx+ny*ny+nz*nz); lam=(-.42*nx-.56*ny+.714*nz)/q; lit=.80+.27*np.clip(lam,-.25,1)
back=np.array([.985,.957,.908],'f4'); rgb=back*lit[...,None]; warm=np.clip(.96-lit,0,1)[...,None]; rgb*=1-warm*np.array([.02,.10,.22])
# the torn edge: the white inside of the paper, thin to thick, with hairs
fw=2.6+2.6*np.clip(field(22,110,2)+.35,0,1.4)+.06*ws; e=d+hair*.9+fine*.7; fib=np.clip((fw-e)*E*.55+.5,0,1); ridge=np.exp(-((e-fw-.7)/.8)**2)*.10
wh=(1.0+.045*hair+.03*fine)[...,None]*np.array([1,.996,.985]); rgb=rgb*(1-ridge[...,None]); rgb=rgb*(1-fib[...,None])+wh*fib[...,None]*(.985+.03*np.clip(lam,0,1))[...,None]
SH=np.array([.20,.12,.08])
def move(a,dx,dy):
    dx,dy=int(dx*E),int(dy*E); r=np.zeros_like(a); r[dy:,dx:]=a[:H-dy,:W-dx]; return r
bl=lambda a,sg:cv2.GaussianBlur(a,(0,0),sg*E)
def over(a,b):
    A=a[...,3:]+b[...,3:]*(1-a[...,3:]); return np.dstack([(a[...,:3]*a[...,3:]+b[...,:3]*b[...,3:]*(1-a[...,3:]))/np.maximum(A,1e-5),A])
sh=lambda a:np.dstack([np.ones((H,W,3))*SH,a])
thick=al*np.clip(ws/40,.25,1)                                   # a longer lip stands higher: a longer shadow
rim=over(np.dstack([rgb,al]),sh(1-(1-.30*bl(move(al,1.5,2.5),2.2))*(1-.34*bl(move(thick,5,9),8))))
# into the hole
pap=1-hf; holeS=(1-(1-.34*bl(move(pap,3,5),4))*(1-.46*bl(move(pap,11,18),20)))*hf
k0=np.load('kids.npy')[...,[2,1,0,3]]
# crumbs of the hall left at the cut: beside the screen, under his chin, and the gap under the screen. They become the white of the cut or the table's wall ; nobody's face, hair or clothes are touched
CR=np.array([1.,.98,.94],'f4')
def spot(P):
    m=np.zeros(k0.shape[:2],'u1'); cv2.fillPoly(m,[np.round(np.array(P)*1.5*16).astype('i4')],255,cv2.LINE_AA,4); return cv2.GaussianBlur(m,(0,0),.7).astype('f4')[...,None]/255
for P in ([(497.8,501.5),(499.1,519),(503.6,588),(507.5,627),(510.8,663),(524,663),(512,500)],[(143.2,537.6),(151.2,522.6),(157,522.8),(166,529),(170,560),(157.5,560),(147.2,544)]):
    m=spot(P); k0[...,:3]=k0[...,:3]*(1-m)+CR*m
gy_,gx_=np.mgrid[0:k0.shape[0],0:k0.shape[1]]/1.5; bx_=(gx_>449)&(gx_<503)&(gy_>662)&(gy_<707); gap=(bx_&((k0[...,3]<.995)|((k0[...,:3].min(2)>.90)&(k0[...,0]-k0[...,2]>.03)))).astype('f4'); gap=cv2.GaussianBlur(cv2.dilate(gap,np.ones((3,3))),(0,0),.7)[...,None]*bx_[...,None]
f_=np.clip((gx_-470)/30,0,1)[...,None]; k0[...,:3]=k0[...,:3]*(1-gap)+(np.array([.865,.915,.925])*(1-f_)+CR*f_)*gap; k0[...,3]=np.maximum(k0[...,3],gap[...,0]); k0=k0.astype('f4')
hh=int(k0.shape[0]/1.5*E); ww=int(1000*E); k1=cv2.resize(np.dstack([k0[...,:3]*k0[...,3:],k0[...,3]]),(ww,hh),interpolation=cv2.INTER_CUBIC); K=np.zeros((H,W,4),'f4'); y0,x0=int(-Y0*E),int(-X0*E); hh=min(hh,H-y0); K[y0:y0+hh,x0:x0+ww]=k1[:hh]; K=np.clip(K,0,1); K[...,:3]/=np.maximum(K[...,3:],1e-4)
# what was left of the red stand behind him in his hair's edge and along his shirt: only the colour goes, the picture of him stays as it is
xx=(np.arange(W)/E+X0)[None]; yy=(np.arange(H)/E+Y0)[:,None]; r_,g_,b_=K[...,0],K[...,1],K[...,2]; red=np.clip((r_-g_-.035)/.06,0,1)*np.clip((b_-g_*.90)/.05,0,1)*(((xx<278)&(yy<388))|((xx<232)&(yy>505))); hr=red*((yy<388)); red=cv2.GaussianBlur(cv2.dilate(red.astype('f4'),np.ones((3,3))),(0,0),1.)[...,None]; hr=cv2.GaussianBlur(cv2.dilate(hr.astype('f4'),np.ones((3,3))),(0,0),1.)[...,None]; grey=np.minimum(g_,b_)[...,None]; K[...,:3]=K[...,:3]*(1-red)+np.repeat(grey,3,2)*red; K[...,:3]*=1-.25*hr*(grey<.6)
K[...,3]*=hf
kids=over(K,over(sh(.42*bl(move(K[...,3],6,8),10)*hf),sh(holeS)))
for nme,a,qq in (('kids',kids,84),('rim',rim,84)):
    im=Image.fromarray((a*255).clip(0,255).astype('u1'))
    if C: im.resize((2085,1740),Image.LANCZOS).save(nme+'-c.webp',quality=qq,alpha_quality=88,method=6); continue
    l=im.resize((1788,1740),Image.LANCZOS) if nme=='kids' else im.resize((2086,2030),Image.LANCZOS); l.save(nme+'-l.webp',quality=qq,alpha_quality=88,method=6); m=im.resize((1120,1090),Image.LANCZOS); m.save(nme+'-m.webp',quality=qq-4,alpha_quality=85,method=6)
Lf,Tf,Wf,Hf=-40,-84,1100 if C else 1042,760; P=fold[::10]; P=P[(P[:,0]<(2000 if C else 1010))|(P[:,1]>860)]
json.dump([[round((a-Lf)/Wf*100,1),round((b-Tf)/Hf*100,1)] for a,b in P],open('clip-c.json' if C else 'clip.json','w')); print(len(P))
bg=np.ones((H,W,3),'f4')*np.array([1,.98,.94]); film=np.array([.45,.66,.80]); bg=bg*(1-hf[...,None])+film*hf[...,None]
for a in (kids,rim): bg=a[...,:3]*a[...,3:]+bg*(1-a[...,3:])
v=Image.fromarray((bg*255).clip(0,255).astype('u1')); v.save('see.png')
