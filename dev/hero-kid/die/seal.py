# The three seniors of the first screen with a large seal (owner, 1 ม.ค.: "หน้าแรก ให้ logo มหาลัย ใหญ่หน่อย", then "ไม่ต้องมีกลมๆ"): no white disc under any seal.
# Ladkrabang and Kasetsart are line drawings: printed straight on the sheet, the cut of the person goes round them. Chula's is cut out along its own shape and lies on the shirt.
# People: the pictures of die.py as they were in 2385ac0 (their small seal is cut away or covered).
import io,os,subprocess,numpy as np,cv2
from PIL import Image
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/'; W='web/public/home26/'; ker=lambda r:cv2.getStructuringElement(2,(2*r+1,)*2); WHITE=(255,252,245)
def lay(c,a,col): c.alpha_composite(Image.fromarray(np.dstack([np.full(a.shape,v) for v in col]+[np.clip(a,0,1)*255]).round().astype('u1')))
def shade(c,e): lay(c,.3*cv2.GaussianBlur(np.roll(e,(6,4),(0,1)).astype('f4'),(0,0),6)*(1-e),(51,30,20))
for n,s,cx,cy,r in (('kmitl','kmitl',222,352,120),('chula','cu',251,402,156),('ku','ku',186,362,126)):
    b=Image.open(io.BytesIO(subprocess.check_output(['git','-C',R,'show',f'2385ac0:{W}world/die-{n}.webp']))).convert('RGBA'); P=70
    c=Image.new('RGBA',(b.width+2*P,b.height+2*P+20)); c.paste(b,(P,P)); H,Q=c.height,c.width; y,x=np.mgrid[0:H,0:Q]; cx+=P; cy+=P; d=np.hypot(x-cx,y-cy)
    e=Image.open(R+W+f'shelf/{s}.webp').convert('RGBA'); k=2*r/max(e.size); e=e.resize((round(e.width*k),round(e.height*k)),Image.LANCZOS); at=(round(cx-e.width/2),round(cy-e.height/2))
    if n!='chula': # only the ink stays, no white between the lines
        ink,ch=((0,104,86.),0) if n=='ku' else ((196,74,18.),2); q=np.asarray(e).astype('f4'); al=np.clip((255-q[...,ch])/(225 if n=='ku' else 215),0,1)*q[...,3]/255; al[al<.1]=0; e=Image.fromarray(np.dstack([np.full(al.shape,v) for v in ink]+[al*255]).round().astype('u1'))
    if n=='chula':
        m=np.zeros((H,Q),'u1'); m[at[1]:at[1]+e.height,at[0]:at[0]+e.width]=np.asarray(e.getchannel('A'))>110; m=cv2.dilate(cv2.morphologyEx(m,cv2.MORPH_CLOSE,ker(14)),ker(7)); m=np.clip((cv2.GaussianBlur(m.astype('f4'),(0,0),3)-.5)*3.4+.5,0,1); shade(c,m); lay(c,m,WHITE)
    else:
        a=np.asarray(c).astype('f4').copy(); solid=a[...,3]/255*(a[...,3]>200); keep=np.clip(d-(r+5),0,1)*(y<cy+20); rim=np.clip(r+13-d,0,1); body=solid*keep
        a[...,:3]=a[...,:3]*(1-rim[...,None])+np.array(WHITE)*rim[...,None]; a[...,3]=body*255; n_,l_,s_,_=cv2.connectedComponentsWithStats((body>.5).astype('u1')); t=Image.fromarray(a.round().astype('u1')); c=Image.new('RGBA',(Q,H)); shade(c,body); g=np.asarray(c).copy(); g[...,3]=g[...,3]*np.clip((d-r)/10,0,1); c=Image.fromarray(g); c.alpha_composite(t)
    c.alpha_composite(e,at); c=c.crop(c.getbbox()); c.save(R+W+f'world/die-{n}.webp',quality=88,alpha_quality=92,method=6); print(n,c.size)
