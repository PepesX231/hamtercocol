# colour.py : land colours from height, slope and a little noise; sea = the page's cream. Provinces that have works get a glowing outline. -> out/col.png, out/glow.png
import cv2,json,numpy as np,os
D=os.path.dirname(os.path.abspath(__file__))+'/';h=np.load(D+'out/h.npy');H,W=h.shape;K=2;big=lambda a:cv2.resize(a,(W*K,H*K),interpolation=cv2.INTER_CUBIC)
m=cv2.imread(D+'out/mask.png',0)/255.;e=cv2.imread(D+'out/edge.png',0)/255.;hs=big(cv2.GaussianBlur(h,(0,0),1));gx=cv2.Sobel(hs,cv2.CV_32F,1,0);gy=cv2.Sobel(hs,cv2.CV_32F,0,1);sl=np.clip(np.hypot(gx,gy)/420,0,1);ridge=np.clip((hs-cv2.GaussianBlur(hs,(0,0),14))/160+.5,0,1)
r=np.random.default_rng(3);nz=sum(cv2.resize(r.random((H//s+2,W//s+2)).astype('f4'),(W*K,H*K),interpolation=cv2.INTER_CUBIC)*w for s,w in((160,.5),(50,.3),(12,.2)))
c=lambda *v:np.array(v,'f4')[None,None];L=lambda a,b,t:a+(b-a)*t[...,None]
x=L(c(96,108,58),c(146,136,84),np.clip((nz-.35)*2.6,0,1));x=L(x,c(58,76,40),np.clip(sl*2.4,0,1));x=L(x,c(74,84,48),np.clip(hs/900,0,1)*.7);x=L(x,c(176,160,108),np.clip((ridge-.62)*2.6,0,1)*np.clip(hs/500,0,1)*.75)
x=L(x,c(214,204,160),e*.55);sea=c(120,112,80);x=L(sea,x,np.clip(m*1.2-.1,0,1));x=255*(x/255)**.82;cv2.imwrite(D+'out/col.png',x[...,::-1].clip(0,255).astype('u1'))
w=json.load(open(D+'out/works.json'));geo=json.load(open(D+'../../map-app/data/thailand-provinces.geojson'));import math;n=256*256;X=lambda lo:(lo+180)/360*n;Y=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n;x0,y0=int(X(97.0)),int(Y(20.8));g=np.zeros((H*K,W*K),'u1')
for f in geo['features']:
    if f['properties']['code'] not in w: continue
    P=f['geometry']['coordinates'];P=[P] if f['geometry']['type']=='Polygon' else P
    for poly in P: cv2.polylines(g,[np.round(np.array([((X(a[0])-x0)*K,(Y(a[1])-y0)*K) for a in poly[0]])*16).astype('i4')],True,255,5,cv2.LINE_AA,4)
g=(g*np.clip(cv2.GaussianBlur(cv2.erode((m>.5).astype('f4'),np.ones((9,9))),(0,0),1.5),0,1)).astype('u1')
cv2.imwrite(D+'out/glow.png',g);cv2.imwrite(D+'out/col-s.png',cv2.resize(cv2.imread(D+'out/col.png'),None,fx=.28,fy=.28,interpolation=cv2.INTER_AREA))
