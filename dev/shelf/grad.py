# the seniors for their own page (Grad.tsx): each cut out of his poster as far as it shows nobody's words or seal, standing at the right edge as in the poster. Only the background goes.
import os,numpy as np,cv2
from PIL import Image
from rembg import remove,new_session
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..')+'/'; O=R+'web/public/home26/shelf/'
s=new_session('birefnet-general-lite'); se=dict.fromkeys(range(1,18),470); se[3]=416
for i in range(6,11): se[i]=446
se[11]=se[12]=428
for n in range(1,18):
    im=Image.open(R+f'img/dek69-{n}.webp').convert('RGB'); W,H=im.size
    a=np.asarray(remove(im,session=s,only_mask=True)).astype('f4')/255
    a[:130 if n not in(6,7,8,9,10) else 165]=0; a[se[n]:]=0
    k,l,st,_=cv2.connectedComponentsWithStats((a>.4).astype('u1')); b=1+st[1:,4].argmax(); a*=cv2.dilate((l==b).astype('u1'),np.ones((5,5))); a=np.clip((a-.25)/.6,0,1)
    x0,y0,w,h=st[b][:4]; x1=min(W,x0+w+2); edge=x0+w>=W-3
    o=Image.fromarray(np.dstack([np.asarray(im),(a*255).astype('u1')])).crop((max(0,x0-2),max(0,y0-3),x1,se[n])); o.save(O+f'g{n}.webp',quality=90,method=6); print(n,o.size,'edge' if edge else '')
