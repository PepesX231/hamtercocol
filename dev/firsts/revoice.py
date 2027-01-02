# The picture of ไอดิน in "คำตอบที่ไม่มีในข้อสอบ" (owner, 3 ม.ค.: "ทำพี่ไอดินดีๆหน่อยดูไม่รู้เรื่อง ... ให้แบบเท่"). Before: a crop of the slide with desk, cables and sheets. Now three things only: him, the phone with his app, and the wave of its logo between them.
# In: img/w-revoice.webp (the team's slide). He is only cut out (rembg birefnet-general-lite), nothing of him is changed; the phone is cut out straight along its frame; the ground is the colours of the app's own first page, the wave is its logo.
# Writes web/public/home26/world/win-revoice.webp. He and the phone stand out over the torn edge. Needs: rembg opencv-python-headless numpy pillow
import numpy as np,cv2,os
from PIL import Image
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..');src=Image.open(R+'/img/w-revoice.webp').convert('RGB');W,H=1120,764;E=2;w,h=W*E,H*E
def who(): # him, 3 times as large, with his edge
    a=src.crop((0,70,430,597));a=a.resize((a.width*3,a.height*3),Image.LANCZOS);c='/tmp/idin-matte.npy'
    if os.path.exists(c): m=np.load(c)
    else:
        from rembg import remove,new_session
        m=np.asarray(remove(a,session=new_session('birefnet-general-lite'),only_mask=True));np.save(c,m)
    m=cv2.GaussianBlur(m.astype('f4')/255,(0,0),1.2);m=np.clip((m-.42)/.46,0,1) # half a pixel in: the blue light of the slide stays outside
    f=np.asarray(a).astype('f4')/255;inn=(m>.97).astype('f4');inn=cv2.erode(inn,np.ones((5,5)));b=cv2.GaussianBlur(f*inn[...,None],(0,0),5);n=cv2.GaussianBlur(inn,(0,0),5)[...,None];t=((1-inn)[...,None])*(n>.02);f=f*(1-t)+b/np.maximum(n,1e-3)*t;return f,m
def phone(): # upright: its four corners (read off the slide) to a rectangle; the frame drawn again where the slide cuts it
    q=np.float32([[655.5,-3],[836.5,7.5],[812.5,388],[624,373.5]]);pw,ph=560,1150;M=cv2.getPerspectiveTransform(q,np.float32([[0,0],[pw,0],[pw,ph],[0,ph]]))
    f=cv2.warpPerspective(np.asarray(src).astype('f4')/255,M,(pw,ph),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);m=np.zeros((ph,pw),'u1')
    def rr(img,x0,y0,x1,y1,r,v):
        cv2.rectangle(img,(x0+r,y0),(x1-r,y1),v,-1);cv2.rectangle(img,(x0,y0+r),(x1,y1-r),v,-1)
        for x,y in((x0+r,y0+r),(x1-r,y0+r),(x0+r,y1-r),(x1-r,y1-r)): cv2.circle(img,(x,y),r,v,-1,cv2.LINE_AA)
    rr(m,0,0,pw-1,ph-1,86,255);s=np.zeros((ph,pw),'u1');rr(s,36,36,pw-37,ph-37,58,255);s=cv2.GaussianBlur(s.astype('f4')/255,(0,0),1)[...,None];e=np.zeros((ph,pw),'u1');rr(e,7,7,pw-8,ph-8,80,255);e=cv2.GaussianBlur(e.astype('f4')/255,(0,0),1)[...,None]
    bez=np.array([.02,.025,.04],'f4')*e+np.array([.93,.90,.88],'f4')*(1-e);f=f*s+bez*(1-s)
    cv2.rectangle(f,(150,30),(pw-150,64),(.02,.025,.04),-1);cv2.circle(f,(168,64),18,(.02,.025,.04),-1,cv2.LINE_AA);cv2.circle(f,(pw-168,64),18,(.02,.025,.04),-1,cv2.LINE_AA);cv2.rectangle(f,(168,40),(pw-168,82),(.02,.025,.04),-1);return f,m.astype('f4')/255
def put(c,a,f,m,x,y,s,deg=0): # middle x,y, size s, turned
    M=cv2.getRotationMatrix2D((f.shape[1]/2,f.shape[0]/2),deg,s*E);M[:,2]+=np.array([x*E,y*E])-np.array([f.shape[1]/2,f.shape[0]/2])
    g=cv2.warpAffine(f,M,(w,h),flags=cv2.INTER_AREA if s*E<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);k=np.clip(cv2.warpAffine(m,M,(w,h),flags=cv2.INTER_AREA if s*E<1 else cv2.INTER_LINEAR),0,1);return g,k
rng=np.random.default_rng(7);yy,xx=np.mgrid[0:h,0:w].astype('f4')/E
def noise(n,wl,seed): r=np.random.default_rng(seed);k=int(n/wl)+3;v=r.uniform(-1,1,k);x=np.arange(n)/wl;i=x.astype(int);f=x-i;f=f*f*(3-2*f);return v[i]*(1-f)+v[i+1]*f
def sheet(pad,seed): # the torn sheet: its four sides wander
    L,T,Ri,B=26,150,W-26,H-26;n=lambda k,s:(noise(k,150*E,s)*9+noise(k,46*E,s+1)*5+noise(k,13*E,s+2)*2.4+noise(k,4*E,s+3)*1.1).astype('f4')
    t=T+pad+n(w,seed)+(xx[0]-W/2)*.012;b=B-pad+n(w,seed+9)+(xx[0]-W/2)*-.01;l=L+pad+n(h,seed+20);r=Ri-pad+n(h,seed+30);d=np.minimum(np.minimum(yy-t[None],b[None]-yy),np.minimum(xx-l[:,None],r[:,None]-xx));return np.clip(d*E*.8+.5,0,1)
paper,pic=sheet(0,3),sheet(13,5);pic=np.minimum(pic,sheet(7,3))
# the ground: the app's own blue with its green light
G=lambda cx,cy,sx,sy:np.exp(-((xx-cx)/sx)**2-((yy-cy)/sy)**2)[...,None];C=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],'f4')/255
bg=np.zeros((h,w,3),'f4')+C('06164a');bg=bg+(C('0b3fd0')-bg)*G(560,430,520,300)*.95;bg=bg+(C('0fb6c4')-bg)*G(1090,170,420,190)*.85;bg=bg+(C('0a93bd')-bg)*G(30,330,260,230)*.7
# the wave of the logo: two lines that cross, high in the middle; here it goes on as a voice does, past him on both sides to the phone
x=np.linspace(0,W,4000);u=(x-600)/118;env=np.exp(-(np.abs(x-600)/470)**2.6)*(.62+.38*np.cos((x-600)/205*np.pi));y=np.cos(u*np.pi)*env*225;mid=400
def line(img,pts,t,v): cv2.polylines(img,[np.round(pts*E*16).astype('i4')],False,v,int(t*E),cv2.LINE_AA,4)
L=np.zeros((h,w),'f4')
for s in(1,-1): line(L,np.stack([x,mid-s*y*(1 if s>0 else .92)],1),7,1.)
glow=cv2.GaussianBlur(L,(0,0),26*E)*2.2+cv2.GaussianBlur(L,(0,0),9*E)*.8;bg=bg+(1-bg)*np.clip(glow,0,1)[...,None]*C('19c8ff')*.75;grad=np.clip((xx-300)/620,0,1)[...,None];bg=bg*(1-L[...,None])+(C('7fe9ff')*(1-grad)+C('b9f6ff')*grad)*L[...,None]
can=np.zeros((h,w,4),'f4')
def over(rgb,a):
    a=a[...,None];A=a+can[...,3:]*(1-a);can[...,:3]=np.where(A>0,(rgb*a+can[...,:3]*can[...,3:]*(1-a))/np.maximum(A,1e-5),0);can[...,3:]=A
def shade(k,dx,dy,sg,o,lim=None): s=cv2.GaussianBlur(np.roll(np.roll(k,int(dy*E),0),int(dx*E),1),(0,0),sg*E)*o;over(np.zeros((1,1,3),'f4')+C('0a1030'),s if lim is None else s*lim)
shade(paper,0,9,9,.30);over(C('fff6e2')*(1-.03*rng.random((h,w,1)).astype('f4')),paper);over(bg,pic)
f,m=who();pf,pm=phone()
foot=np.maximum(pic,(yy<400).astype('f4')) # over the upper edge they may step out, at the foot and the sides the sheet ends them
g,k=put(can,0,pf,pm,838,392,.56,-9);k=k*foot;shade(k,-10,16,16,.55,np.maximum(pic,0));over(g,k);gl=np.clip((cv2.GaussianBlur(k,(0,0),1)-.0),0,1)
g,k=put(can,0,f,m,372,455,.545);k=k*foot;shade(k,8,10,15,.5,pic);over(g,k)
im=Image.fromarray((can.clip(0,1)*255).round().astype('u1')).resize((W,H),Image.LANCZOS);im.save(R+'/web/public/home26/world/win-revoice.webp',quality=90,method=6);print(im.size,os.path.getsize(R+'/web/public/home26/world/win-revoice.webp'))
