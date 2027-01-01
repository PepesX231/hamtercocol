# real pictures cut by hand with scissors -> web/public/home26/world/cut-*.webp (order of the cut from the first paper version, 23 ธ.ค.: straight cuts, a thin white edge, one corner towards the burst)
# name: picture, crop (part of it), width out, corners (parts of the crop, clockwise). Nobody is cut ; the certificate (a royal one) stays whole.
import os,sys,numpy as np,cv2
from PIL import Image
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/'; I=R+'img/'; O=R+'web/public/home26/world/'; A=os.path.dirname(os.path.abspath(__file__))+'/w/'
J={
 'stage':(I+'win-depa.webp',(.03,.02,.99,.99),640,[(.04,.16),(.5,0),(1,.1),(.95,.8),(.6,1),(.1,.9)]),
 'mit':(I+'win-bbl-1.webp',(0,0,1,1),640,[(.06,0),(.66,.04),(1,.2),(.94,.86),(.55,1),(.1,.96),(0,.5)]),
 'idin':(I+'win-idin.webp',(0,0,1,1),420,[(.1,.05),(.55,0),(1,.1),(1,1),(.3,1),(0,.95),(0,.3)]),
 'class':(I+'photo-class.webp',(0,0,1,1),440,[(.02,.2),(.4,0),(.97,.1),(1,.78),(.62,1),(0,1)]),
 'crowd':(I+'photo-group.webp',(0,.06,1,1),480,[(.03,.06),(.5,0),(.94,.12),(1,.6),(.97,1),(.4,1),(0,.94)]),
 'road':(A+'w2.webp',(.33,.03,1,1),400,[(0,.42),(.3,.04),(.94,0),(1,.55),(.9,1),(.22,.94)]),
 'alien':(A+'w1.webp',(.1,0,.98,.97),420,[(.02,.1),(.42,0),(1,.22),(.9,.84),(.5,1),(0,.82)]),
 'slap':(A+'w4.webp',(.17,0,.78,.93),320,[(0,.34),(.4,0),(1,.2),(.96,.94),(.42,1),(.1,.84)]),
 'frog':(A+'w9.webp',(.05,.12,1,1),280,[(.0,.3),(.36,0),(.96,.04),(1,.86),(.5,1),(.12,.9)]),
 'strike':(I+'work-stressstrike.webp',(.09,.07,.91,.93),420,[(0,.1),(.62,0),(1,.24),(.94,.94),(.4,1),(.06,.84)]),
}
rng=np.random.default_rng(5)
for n,(f,c,W,P) in J.items():
    m=Image.open(f).convert('RGB'); w,h=m.size; m=m.crop((int(c[0]*w),int(c[1]*h),int(c[2]*w),int(c[3]*h))); H=round(W*m.height/m.width); m=np.asarray(m.resize((W,H),Image.LANCZOS)).astype('f4')/255
    E,D=10,26; S=3; cw,ch=W+2*D,H+2*D
    P=np.array(P)*[W-2,H-2]+1+D; pts=[]
    for i,a in enumerate(P):  # scissors: nearly straight, a little bow and a short wander
        b=P[(i+1)%len(P)]; L=np.hypot(*(b-a)); nx=np.array([-(b-a)[1],(b-a)[0]])/L; k=max(2,int(L/14)); u=np.linspace(0,1,k,endpoint=False); bow=rng.uniform(-.006,.006)*L; wob=np.convolve(rng.normal(0,1,k+4),np.ones(5)/5,'valid')*.9
        for t,z in zip(u,wob): pts.append(a+(b-a)*t+nx*(bow*np.sin(np.pi*t)+z*min(1,6*min(t,1-t))))
    q=np.zeros((ch*S,cw*S),'u1'); cv2.fillPoly(q,[np.round(np.array(pts)*S).astype('i4')],255)
    out=cv2.dilate(q,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*E*S+1,)*2)); down=lambda a:cv2.resize(a,(cw,ch),interpolation=cv2.INTER_AREA).astype('f4')/255; q,out=down(q),down(out)
    full=np.ones((ch,cw,3),'f4'); full[D:D+H,D:D+W]=m; y,x=np.mgrid[0:ch,0:cw].astype('f4'); li=1.03-.07*(x/cw*.6+y/ch*.4)
    paper=np.array([1,.995,.975]); rgb=(paper*(1-q[...,None])+full*q[...,None])*li[...,None]
    low=np.clip(out-np.roll(np.roll(out,-2,0),-1,1),0,1); rgb*=1-.22*low[...,None]  # the thickness of the paper, on the side away from the light
    sh=cv2.GaussianBlur(np.roll(np.roll(out,7,0),4,1),(0,0),6)*.34; al=out+sh*(1-out); col=(rgb*out[...,None]+np.array([.24,.15,.1])*(sh*(1-out))[...,None])/np.maximum(al,1e-4)[...,None]
    im=Image.fromarray((np.dstack([col,al]).clip(0,1)*255).astype('u1')); im=im.crop(im.getbbox()); im.save(O+f'cut-{n}.webp',quality=84,alpha_quality=90,method=6); print(n,im.size,os.path.getsize(O+f'cut-{n}.webp'))
