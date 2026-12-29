import numpy as np,cv2
W,H=2640,900
y=np.linspace(0,1,H)[:,None];x=np.linspace(0,1,W)[None]
def mix(st,t):
    p=[s[0] for s in st];return np.stack([np.interp(t,p,[s[1][c] for s in st]) for c in range(3)],-1)
sky=np.broadcast_to(mix([(0,(.05,.29,.70)),(.38,(.15,.49,.87)),(.70,(.46,.74,.95)),(.88,(.86,.90,.93)),(1,(1.,.87,.72))],y[:,0])[:,None],(H,W,3)).copy()
g=np.exp(-(((x-.16)/.30)**2+((y-.62)/.55)**2));sky+=g[...,None]*np.array([.26,.17,.05])
HZ=np.array([.90,.91,.93])
def put(f,cx,base,w,haze=0,flip=False,blur=0):
    a=cv2.imread(f,-1).astype('f4')/255;k=w/a.shape[1];a=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)
    if flip: a=a[:,::-1]
    h,ww=a.shape[:2];bot=int(h*.90);y0=int(base*H-bot);x0=int(cx*W-ww/2);X0,X1=max(0,x0),min(W,x0+ww);Y0,Y1=max(0,y0),min(H,y0+h);b=a[Y0-y0:Y1-y0,X0-x0:X1-x0];rgb=b[...,2::-1]*(1-haze)+HZ*haze
    sky[Y0:Y1,X0:X1]=sky[Y0:Y1,X0:X1]*(1-b[...,3:])+rgb*b[...,3:]
import os
c=lambda k:f'c{k}.png'
for i,(k,cx,w,hz,fl) in enumerate([(14,.06,620,.62,0),(21,.27,560,.68,1),(14,.46,520,.70,1),(21,.63,600,.66,0),(5,.80,560,.60,0),(14,.97,640,.60,1)]): put(c(k),cx,.985,w,hz,fl)
put(c(21),.40,.99,900,.42);put(c(14),.69,.99,980,.38,True)
put(c(8),.10,1.0,1500,.12);put(c(3),.90,1.0,1560,.10,True)
cv2.imwrite('back.png',(np.clip(sky,0,1)[...,::-1]*255).astype('u1'))
