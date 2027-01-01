# the tear + the students + the folds of paper in front of the boy on the left -> one picture
import json,sys,numpy as np,cv2
X0,Y0,w,h=-190,-260,1250,1160; E=1.5
R=lambda n:cv2.imread(n,-1).astype('f4')/255
def over(a,b): # a on b, straight alpha
    A=a[...,3:]+b[...,3:]*(1-a[...,3:]); c=(a[...,:3]*a[...,3:]+b[...,:3]*b[...,3:]*(1-a[...,3:]))/np.maximum(A,1e-5); return np.dstack([c,A])
S=(int(w*E),int(h*E)); bg=cv2.resize(R('burst.png'),S,interpolation=cv2.INTER_AREA); fr=cv2.resize(R('front.png'),S,interpolation=cv2.INTER_AREA)
k=R('booth-l.png'); k=cv2.resize(k,(1500,1304),interpolation=cv2.INTER_LANCZOS4).clip(0,1); K=np.zeros((S[1],S[0],4),'f4'); y0,x0=int(-Y0*E),int(-X0*E); hh=min(1304,S[1]-y0); K[y0:y0+hh,x0:x0+1500]=k[:hh]
m=np.zeros(S[::-1],'u1'); cv2.fillPoly(m,[np.round((np.array(json.load(open('hole.json')))-[X0,Y0])*E*16).astype('i4')],255,cv2.LINE_AA,4); m=m.astype('f4')/255; mi=cv2.GaussianBlur(cv2.erode(m,np.ones((9,9))),(0,0),1)
y,x=np.mgrid[0:S[1],0:S[0]].astype('f4')/E; x+=X0; y+=Y0
out=((y<300)|(x>420)).astype('f4')                 # the banner comes out over the paper, the boy stands behind it
hd=np.zeros(S[::-1],'u1'); cv2.fillPoly(hd,[((np.array([(215,490),(470,490),(450,690),(304,748),(284,738),(262,724),(236,704)])*E).round()).astype('i4')],255,cv2.LINE_AA); hd=cv2.GaussianBlur(hd,(0,0),1.2).astype('f4')/255 # his head is out in front of the paper
K[...,3]*=np.maximum(np.maximum(mi,out),hd)
sh=cv2.GaussianBlur(np.roll(K[...,3]*(y<330),(16,10),(0,1)),(0,0),15)*.34*(1-m)
bg=over(np.dstack([np.full_like(K[...,:3],1)*np.array([.06,.2,.35]),sh]),bg); p=over(K,bg)
# in front: only on the left, below the banner; what is only shadow falls on him and not once more on the yellow
side=np.clip((330-x)/30,0,1)*np.clip((y-300)/24,0,1); F=fr.copy(); lit=F[...,:3].max(2)>.45; F[...,3]*=side*np.where(lit,1,K[...,3]*np.clip((y-470)/110,0,1))
F[...,3]*=1-hd*K[...,3]; p=over(F,p)[:,:int((1002-X0)*E)]; cv2.imwrite('hero.png',(p*255).clip(0,255).astype('u1'))

from PIL import Image
im=Image.open('hero.png'); im.save('burst-l.webp',quality=84,alpha_quality=90,method=6); q=im.resize((1120,round(im.height*1120/im.width)),Image.LANCZOS); q.save('burst-m.webp',quality=78,alpha_quality=85,method=6); print(im.size,q.size)
for i,n in ((1,'game'),(2,'app'),(3,'craft'),(11,'math'),(12,'boxing'),(13,'rolling'),(14,'roadside'),(15,'note')):
    c=cv2.imread(f's{i}.png',-1).astype('f4')/255; s0=cv2.GaussianBlur(np.roll(c[...,3],(14,9),(0,1)),(0,0),9)*.30; c=over(c,np.dstack([np.full_like(c[...,:3],1)*np.array([.06,.2,.35]),s0])); cv2.imwrite('t.png',(c*255).clip(0,255).astype('u1')); t=Image.open('t.png'); t=t.crop(t.getbbox()); t.save(f'scrap-{n}.webp',quality=82,alpha_quality=88,method=6); print(n,t.size)
