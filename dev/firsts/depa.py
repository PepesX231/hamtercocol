# The picture of Apocalypse Building in "คำตอบที่ไม่มีในข้อสอบ" (owner, 3 ม.ค.: "จัด display อันนี้ให้แบบเท่"). Before: a dull view of the building ground that nobody took for a game. Now the moment the tower is blown off its feet, and the game's own logo stepping out over the torn edge, as ไอดิน does beside it (revoice.py).
# In: img/afo-apocalypis.mp4 at 3.13 s (the students' own trailer) and the logo of map-app/projects/apocalypse-building/poster.jpg, cut out by rembg (birefnet-general-lite). Writes web/public/home26/world/win-depa.webp. Needs: ffmpeg rembg opencv-python-headless numpy pillow
import numpy as np,cv2,os,subprocess
from PIL import Image
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..');W,H,E=1120,842,2;w,h=W*E,H*E
t=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss','3.133','-i',R+'/img/afo-apocalypis.mp4','-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout,'u1').reshape(540,960,3)
k=np.zeros((540,960),'u1');k[308:332,564:584]=1;t=cv2.inpaint(t,k,5,cv2.INPAINT_TELEA) # the pointer of the one who played
T,z=192,1.25;M=np.float32([[z*E,0,(W/2-525*z)*E],[0,z*E,(T-44*z)*E]]);bg=cv2.warpAffine(t,M,(w,h),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE).astype('f4')/255;b=cv2.GaussianBlur(bg,(0,0),3*E);bg=(bg+(bg-b)*.45).clip(0,1);bg=bg**.92;g=bg.mean(2,keepdims=True);bg=(g+(bg-g)*1.12).clip(0,1)
yy,xx=np.mgrid[0:h,0:w].astype('f4')/E;rng=np.random.default_rng(11);C=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],'f4')/255
def noise(n,wl,seed): r=np.random.default_rng(seed);k=int(n/wl)+3;v=r.uniform(-1,1,k);x=np.arange(n)/wl;i=x.astype(int);f=x-i;f=f*f*(3-2*f);return v[i]*(1-f)+v[i+1]*f
def sheet(pad,seed):
    L,Ri,B=24,W-24,H-24;n=lambda k,s:(noise(k,150*E,s)*9+noise(k,46*E,s+1)*5+noise(k,13*E,s+2)*2.4+noise(k,4*E,s+3)*1.1).astype('f4')
    a=T+pad+n(w,seed)-(xx[0]-W/2)*.010;b=B-pad+n(w,seed+9)+(xx[0]-W/2)*.012;l=L+pad+n(h,seed+20);r=Ri-pad+n(h,seed+30);d=np.minimum(np.minimum(yy-a[None],b[None]-yy),np.minimum(xx-l[:,None],r[:,None]-xx));return np.clip(d*E*.8+.5,0,1)
paper=sheet(0,23);pic=np.minimum(sheet(13,25),sheet(7,23))
p=Image.open(R+'/map-app/projects/apocalypse-building/poster.jpg').convert('RGB').crop((265,125,755,400));p=p.resize((p.width*3,p.height*3),Image.LANCZOS);c='/tmp/apoc-logo.npy'
if os.path.exists(c): m=np.load(c)
else:
    from rembg import remove,new_session
    m=np.asarray(remove(p,session=new_session('birefnet-general-lite'),only_mask=True));np.save(c,m)
m=np.clip((cv2.GaussianBlur(m.astype('f4')/255,(0,0),1.4)-.5)/.4,0,1);f=np.asarray(p).astype('f4')/255;hole=np.zeros_like(m);cv2.rectangle(hole,(474,112),(688,174),1.,-1) # the window in the logo's roof stays shut: dark, as in the game
m=np.maximum(m,hole);f=np.where(hole[...,None]>0,np.minimum(f,.16),f)
s=.50;X,Y=W/2,214;A=np.float32([[s*E,0,(X-p.width/2*s)*E],[0,s*E,(Y-p.height/2*s)*E]]);lg=cv2.warpAffine(f,A,(w,h),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE);lm=cv2.warpAffine(m,A,(w,h),flags=cv2.INTER_AREA)
lg=(lg*1.06).clip(0,1);can=np.zeros((h,w,4),'f4')
def over(rgb,a):
    a=a[...,None];A=a+can[...,3:]*(1-a);can[...,:3]=np.where(A>0,(rgb*a+can[...,:3]*can[...,3:]*(1-a))/np.maximum(A,1e-5),0);can[...,3:]=A
def shade(k,dy,sg,o,lim=1.): over(np.zeros((1,1,3),'f4')+C('12081c'),cv2.GaussianBlur(np.roll(k,int(dy*E),0),(0,0),sg*E)*o*lim)
shade(paper,9,9,.30);over(C('fff6e2')*(1-.03*rng.random((h,w,1)).astype('f4')),paper);over(bg,pic);shade(lm,14,16,.75,pic);shade(lm,8,7,.28);over(lg,lm)
im=Image.fromarray((can.clip(0,1)*255).round().astype('u1')).resize((W,H),Image.LANCZOS);o=R+'/web/public/home26/world/win-depa.webp';im.save(o,quality=88,method=6);print(im.size,os.path.getsize(o))
