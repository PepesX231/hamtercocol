# The pictures on the first screen, cut round what matters (owner, 1 ม.ค.: "ตัดอะไรไม่สำคัญออก เช่น ตัดแต่หน้าคนและ logo มหาลัย หรือรางวัล"): people, prize, university seal ; no background.
# Masks: seg.py (rembg, birefnet-general-lite, one picture at a time). A white paper edge and a soft shadow are baked in. Faces, clothes and seals are as in the photo.
import os,sys,numpy as np,cv2
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__))+'/'; R=sys.argv[1] if len(sys.argv)>1 else os.path.abspath(H+'../../..')+'/'; O=R+'web/public/home26/world/'
op=lambda f,m='RGB':np.asarray(Image.open(f).convert(m)).astype('f4')/255
ker=lambda r:cv2.getStructuringElement(2,(2*r+1,)*2)
def clean(a,keep=.02): # drop crumbs far from the body
    n,l,s,_=cv2.connectedComponentsWithStats((a>.35).astype('u1')); big=np.isin(l,[i for i in range(1,n) if s[i,4]>keep*s[1:,4].max()]).astype('u1'); return a*cv2.dilate(big,ker(4))
def poly(sh,P,s=1.):
    m=np.zeros(sh[:2],'u1'); cv2.fillPoly(m,[np.round(np.array(P)*s*16).astype('i4')],255,cv2.LINE_AA,4); return m.astype('f4')/255
def inner(rgb,a): # the colour just inside goes out over the edge, so nothing of the old background shines through
    s=(a>.96).astype('f4'); b=cv2.GaussianBlur(rgb*s[...,None],(0,0),3); w=cv2.GaussianBlur(s,(0,0),3)[...,None]; return np.where((a<.96)[...,None]&(w>.02),b/np.maximum(w,.02),rgb)
def sticker(n,rgb,a,W,E=9,q=86):
    ys,xs=np.nonzero(a>.3); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; rgb,a=rgb[y0:y1,x0:x1],a[y0:y1,x0:x1]; h=round(W*a.shape[0]/a.shape[1]); D=34
    p=cv2.resize(rgb*a[...,None],(W,h),interpolation=cv2.INTER_AREA); a=cv2.resize(a,(W,h),interpolation=cv2.INTER_AREA); p=cv2.copyMakeBorder(p,D,D,D,D,cv2.BORDER_CONSTANT); a=cv2.copyMakeBorder(a,D,D,D,D,cv2.BORDER_CONSTANT)
    e=cv2.morphologyEx((a>.4).astype('u1'),cv2.MORPH_CLOSE,ker(E+3)); e=cv2.dilate(e,ker(E)); n_,l_,s_,_=cv2.connectedComponentsWithStats(1-e); e[np.isin(l_,[i for i in range(1,n_) if s_[i,4]<700])]=1; # no pinholes
    e=np.clip((cv2.GaussianBlur(e.astype('f4'),(0,0),3.2)-.5)*3.4+.5,0,1)
    c=p+np.array([1,.985,.955])*(1-a[...,None]); mv=lambda m,d,s:cv2.GaussianBlur(np.roll(m,d,(0,1)),(0,0),s); sh=1-(1-.30*mv(e,(3,2),2.5))*(1-.30*mv(e,(9,6),8))
    al=e+sh*(1-e); o=(c*e[...,None]+np.array([.2,.12,.08])*(sh*(1-e))[...,None])/np.maximum(al,1e-4)[...,None]; im=Image.fromarray((np.dstack([o,al]).clip(0,1)*255).astype('u1')); im=im.crop(im.getbbox()); im.save(O+f'die-{n}.webp',quality=q,alpha_quality=92,method=6); print(n,im.size,os.path.getsize(O+f'die-{n}.webp'))
M=lambda k:op(H+f'{k}-birefnet-general-lite.png','L')
# the winners and their board
r=op(H+'bbl.png'); a=np.maximum(M('bbl'),poly(r.shape,[(250,140),(438,144),(431,245),(236,237)],3)); a=clean(a); r=np.clip(r*1.10+.012,0,1); sticker('mit',inner(r,a),a,560)
# Idin: cup and royal certificate whole
i=op(R+'dev/hero-kid/idin-l.webp','RGBA'); sticker('idin',i[...,:3],i[...,3],500)
# three seniors: the face, and the seal of the university he got into
K=1120/620; cv=np.zeros((1500,2300,4),'f4'); seal=[]; body=[]
def put(rgb,a,sc,ax,ay,X,Y):
    T=np.float32([[sc,0,X-ax*sc],[0,sc,Y-ay*sc]]); w=lambda z:cv2.warpAffine(z,T,(2300,1500),flags=cv2.INTER_AREA if sc<1 else cv2.INTER_CUBIC); q=np.clip(w(a),0,1)[...,None]; cv[...,:3]=cv[...,:3]*(1-q)+np.clip(w(rgb*a[...,None]),0,1); cv[...,3:]=q+cv[...,3:]*(1-q)
for k,sc,hx,top,cut,X,Y in (('d1',1.16,440,218,655,470,150),('d11',.93,485,250,640,1570,215),('d6',1.03,480,240,655,1020,95)):
    r=op(H+k+'.png'); a=M(k); a[:int((top-12)*K)]=0
    if k=='d11': a[int(600*K):,:int(310*K)]=0
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]/K; cut=top+(800-Y)/sc/K; b=a*np.clip((cut-26*((xx-hx)/150)**2-yy)*K*.5,0,1) # the three end on one line
    if k=='d6':
        hsv=cv2.cvtColor(r,cv2.COLOR_RGB2HSV); g=((hsv[...,1]>.33)&(hsv[...,2]>.42)&(xx>462)&(xx<598)&(yy>494)&(yy<694)).astype('u1'); g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,ker(9)); g=cv2.morphologyEx(g,cv2.MORPH_OPEN,ker(3)); g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,ker(4)); n_,l_,s_,_=cv2.connectedComponentsWithStats(1-g); g[np.isin(l_,[q for q in range(1,n_) if s_[q,4]<3000])]=1; L=clean(cv2.GaussianBlur(g.astype('f4'),(0,0),1.2),.3)
    else:
        cx,cy,rr=(516,614,89.5) if k=='d1' else (499,584,95.5); L=np.clip((rr-np.hypot(xx-cx,yy-cy))*K+.5,0,1).astype('f4')
    body.append((inner(r,clean(b)),clean(b).astype('f4'),sc,hx*K,top*K,X,Y)); P=dict(d1=(595,800,172/89.5/K),d11=(1570+14*sc*K,Y+334*sc*K,sc*1.07),d6=(1020+51*sc*K,Y+354*sc*K+20,sc*1.1))[k]; seal.append((r,L,P[2],(cx if k!='d6' else 531)*K,(cy if k!='d6' else 594)*K,P[0],P[1])) # the two seals that lie on the shirt stay over their own place, or they would show twice
# (owner, 1 ม.ค.: the three go apart, each to a place of his own)
for n,b,l in zip(('kmitl','ku','chula'),body,seal):
    cv=np.zeros((1500,2300,4),'f4'); put(*b); put(*l); sticker(n,cv[...,:3]/np.maximum(cv[...,3:],1e-4),cv[...,3],300,E=8)
# a web looks like a web, an app like an app: DealerHub on its laptop and phone, Giggles Map on three phones
for n,f,W in (('web','p-web',560),('app','p-app',400)):
    i=op(R+f'img/{f}.webp','RGBA'); i=cv2.resize(i*np.dstack([i[...,3]]*3+[np.ones(i.shape[:2],'f4')]),None,fx=1.5,fy=1.5,interpolation=cv2.INTER_CUBIC).clip(0,1); sticker(n,i[...,:3]/np.maximum(i[...,3:],1e-3),clean(i[...,3]),W,E=7)
