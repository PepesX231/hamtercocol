# the seniors on the covers of the shelf (Shelf.tsx): each one cut out of his own poster (img/dek69-N.webp), above the words and the seal, and the four seals. Only the background goes; no face, body or clothes are touched.
import os,numpy as np
from PIL import Image
from rembg import remove,new_session
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..')+'/'; O=R+'web/public/home26/shelf/'; os.makedirs(O,exist_ok=True)
s=new_session('birefnet-general-lite'); se=dict.fromkeys(range(1,18),470); se[3]=416
for i in range(6,11): se[i]=446
se[11]=se[12]=428
# head of each: middle x and height (top of the hair to the chin) in his own cut; every head comes out the same size, the cut ends under the shoulders
HEAD={1:(133,135),2:(145,112),3:(95,115),4:(150,130),5:(170,135),6:(120,145),7:(135,175),8:(128,115),9:(115,135),10:(158,122),11:(145,160),12:(113,125),13:(150,145),14:(62,150),15:(115,160),16:(122,115),17:(108,145)}
K=150; BW,BH=round(K*2.5),round(K*1.28)
for n in range(1,18):
    im=Image.open(R+f'img/dek69-{n}.webp').convert('RGB'); W,H=im.size
    a=np.asarray(remove(im,session=s,only_mask=True)).astype('f4')/255
    top=130 if n not in(6,7,8,9,10) else 165
    a[:top]=0; cut=se[n]; a[cut:]=0
    # one person: keep the largest piece
    import cv2
    k,l,st,_=cv2.connectedComponentsWithStats((a>.4).astype('u1')); b=1+st[1:,4].argmax(); keep=cv2.dilate((l==b).astype('u1'),np.ones((5,5))); a*=keep
    a=np.clip((a-.25)/.6,0,1)
    o=Image.fromarray(np.dstack([np.asarray(im),(a*255).astype('u1')])); x0,y0,x1,y1=st[b][0],st[b][1],st[b][0]+st[b][2],cut
    o=o.crop((max(0,x0-2),max(0,y0-3),min(W,x1+2),y1))
    cx,hh=HEAD[n]; f=K/hh; o=o.resize((round(o.width*f),round(o.height*f)),Image.LANCZOS); p=Image.new('RGBA',(BW,BH)); p.paste(o,(round(BW/2-cx*f),0)); p.save(O+f's{n}.webp',quality=88,method=6); print(n,o.height/K,end=' ')
# seals
def seal(name,n,cx,cy,r):
    im=Image.open(R+f'img/dek69-{n}.webp').convert('RGB'); q=3; c=im.crop((cx-r,cy-r,cx+r,cy+r)).resize((240,240),Image.LANCZOS); y,x=np.mgrid[0:240,0:240]-119.5; a=np.clip(119-np.hypot(x,y),0,1)
    Image.fromarray(np.dstack([np.asarray(c),(a*255).astype('u1')])).save(O+name+'.webp',quality=90,method=6)
seal('kmitl',1,467,553,79); seal("ku",11,451,526,84); seal('mu',13,475,565,72)

# Chula's has no round edge: it is what five posters have in common while the people behind it differ
m=np.stack([np.asarray(Image.open(R+f'img/dek69-{n}.webp').convert('RGB')).astype('f4')[440:628,420:556] for n in range(6,11)]); med=np.median(m,0).astype('u1'); d=np.sort(np.abs(m-np.median(m,0)).mean(3),0)[3]
a=((cv2.GaussianBlur(d,(0,0),.8)<13)&(med.max(2)>105)).astype('u1'); a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((2,2)));a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5))); k,l,st,_=cv2.connectedComponentsWithStats(a); b=1+st[1:,4].argmax(); a=(l==b).astype('f4'); a=cv2.GaussianBlur(a,(0,0),.7)
Image.fromarray(np.dstack([med,(a*255).astype('u1')])).resize((136*2,188*2),Image.LANCZOS).save(O+'cu.webp',quality=90,method=6)
# 1 ม.ค.: the seal of KMITL (kmitl.webp) was afterwards printed stronger, same lines in #c44a12, because its pale orange could not be read on the cover.
# 1 ม.ค.: afterwards the lowest fifth of every s1..s17 fades out (alpha * clip((.99-y)/.19,0,1)), so the senior goes over into the colour of the cover; in the picture itself, a css mask cost frames on phones.
