# flag.py buoy.webp out.webp : the drawn buoy (key.py output, 282x420) with a white flag and the real TCAS logo (tcas-logo.png, from the owner) on its pole
import sys,numpy as np
from PIL import Image,ImageDraw
K=4;b=Image.open(sys.argv[1]).convert('RGBA');b=b.resize((b.width*K,b.height*K),Image.LANCZOS);w,h=256*K,132*K;px,py=78*K,56*K;ink=(42,28,100,255)
a=np.asarray(b).copy();yy,xx=np.mgrid[:b.height,:b.width];a[(xx>83*K+(yy-65*K)*.115)&(yy>49*K)&(yy<180*K)]=0;c=a[...,:3].astype(int);a[(xx>74*K)&(yy>49*K)&(yy<180*K)&(np.minimum(c[...,0],c[...,1])-c[...,2]>14)]=0;b=Image.fromarray(a)
wave=lambda x:-np.sin(x/w*2*np.pi)*h*.05
S=Image.new('RGBA',(px+w+20*K,b.height),(0,0,0,0));d=ImageDraw.Draw(S);X=np.linspace(0,w,90);P=[(px+x,py+wave(x)) for x in X]+[(px+x+14*K*(1-x/w),py+h+wave(x)) for x in X[::-1]];P.append(P[0])
d.polygon(P,fill='white');d.line(P,fill=ink,width=6*K,joint='curve');[d.ellipse([x-3*K,y-3*K,x+3*K,y+3*K],fill=ink) for x,y in P]
l=Image.open('tcas-logo.png').convert('RGB');l=l.resize((int(w*.82),int(w*.82*l.height/l.width)),Image.LANCZOS);A=np.dstack([np.asarray(l),(255-np.asarray(l).min(2).astype(int)).clip(0,12)*21]).astype('u1')
A[...,3][np.asarray(l).min(2)<240]=255
for x in range(l.width): S.alpha_composite(Image.fromarray(A[:,x:x+1]),(px+int(w*.115)+x,int(py+(h-l.height)/2+wave(w*.115+x))))
S.alpha_composite(b);S=S.crop(S.getbbox());S.thumbnail((520,520),Image.LANCZOS);S.save(sys.argv[2],quality=92,method=6);print(S.size)
