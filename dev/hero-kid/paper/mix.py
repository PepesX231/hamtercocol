# the torn sheet + the students + the folds of paper in front of the boy on the left -> one picture; the hole itself stays open, the film plays behind it
import json,numpy as np,cv2
from PIL import Image
X0,Y0,w,h=-190,-260,1250,1160; E=1.5; S=(int(w*E),int(h*E)); SH=np.array([.16,.08,.1])
def over(a,b):
    A=a[...,3:]+b[...,3:]*(1-a[...,3:]); c=(a[...,:3]*a[...,3:]+b[...,:3]*b[...,3:]*(1-a[...,3:]))/np.maximum(A,1e-5); return np.dstack([c,A])
shade=lambda al,d,s,k:np.dstack([np.ones(al.shape+(3,),'f4')*SH,cv2.GaussianBlur(np.roll(al,d,(0,1)),(0,0),s)*k])
fr=cv2.resize(cv2.imread('front.png',-1).astype('f4')/255,S,interpolation=cv2.INTER_AREA)
k=np.load('kids.npy'); K=np.zeros((S[1],S[0],4),'f4'); y0,x0=int(-Y0*E),int(-X0*E); hh=min(1304,S[1]-y0); K[y0:y0+hh,x0:x0+1500]=k[:hh]
H=(np.array(json.load(open('hole.json')))-[X0,Y0])*E; m=np.zeros(S[::-1],'u1'); cv2.fillPoly(m,[np.round(H*16).astype('i4')],255,cv2.LINE_AA,4); m=m.astype('f4')/255; mi=cv2.GaussianBlur(cv2.erode(m,np.ones((9,9))),(0,0),1)
y,x=np.mgrid[0:S[1],0:S[0]].astype('f4')/E; x+=X0; y+=Y0
hd=np.zeros(S[::-1],'u1'); cv2.fillPoly(hd,[((np.array([(200,470),(480,470),(470,690),(304,752),(284,742),(262,728),(222,712)])*E).round()).astype('i4')],255,cv2.LINE_AA); hd=cv2.GaussianBlur(hd,(0,0),1.2).astype('f4')/255 # his head is out in front of the paper
K[...,3]*=np.maximum(np.maximum(mi,(x>420).astype('f4')),hd)
p=over(K,over(shade(K[...,3],(10,12),16,.45),fr))
side=np.clip((330-x)/30,0,1)*np.clip((y-300)/24,0,1); F=fr.copy(); lit=F[...,:3].max(2)>.45; F[...,3]*=side*np.where(lit,1,K[...,3]*np.clip((y-470)/110,0,1)); F[...,3]*=1-hd*K[...,3]
p=over(F,p)[:,:int((1002-X0)*E)]; im=Image.fromarray((p[...,[2,1,0,3]]*255).clip(0,255).astype('u1')); im.save('hero.png')
im.save('burst-l.webp',quality=84,alpha_quality=90,method=6); q=im.resize((1120,round(im.height*1120/im.width)),Image.LANCZOS); q.save('burst-m.webp',quality=78,alpha_quality=85,method=6); print(im.size,q.size)
b=H/E+[X0,Y0]; P=b[::6]; print('bbox',P.min(0),P.max(0)); L,T=-8,-84; W_,H_=1010,760   # the film's box in units of .hs-kid
json.dump([[round((a-L)/W_*100,1),round((c-T)/H_*100,1)] for a,c in P],open('clip.json','w'))
t=Image.new('RGBA',im.size,'#fffaf0'); mm=Image.fromarray((m[:,:im.width]*255).astype('u1')); v=Image.open('../clipsel/v.png').convert('RGBA').resize((int(W_*E),int(H_*E))); f=Image.new('RGBA',im.size,(0,0,0,0)); f.paste(v,(int((L-X0)*E),int((T-Y0)*E))); f.putalpha(Image.composite(f.getchannel('A'),Image.new('L',im.size),mm)); t.alpha_composite(f); t.alpha_composite(im); t.convert('RGB').save('p.png')
