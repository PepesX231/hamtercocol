# the sheet torn open over the real photo (burst.png), and the scraps, each with its shadow
import numpy as np,cv2
from PIL import Image
def over(a,b): # a on b, straight alpha
    A=a[...,3:]+b[...,3:]*(1-a[...,3:]); c=(a[...,:3]*a[...,3:]+b[...,:3]*b[...,3:]*(1-a[...,3:]))/np.maximum(A,1e-5); return np.dstack([c,A])
im=Image.open('burst.png'); im=im.crop((0,0,int(1190*1.5),im.height)); im.save('burst-l.webp',quality=84,alpha_quality=90,method=6); q=im.resize((1120,round(im.height*1120/im.width)),Image.LANCZOS); q.save('burst-m.webp',quality=78,alpha_quality=85,method=6); print(im.size,q.size)
for i,n in ((15,'note'),(21,'reslash'),(22,'tripora'),(23,'idin'),(24,'apoc')):
    c=cv2.imread(f's{i}.png',-1).astype('f4')/255; s0=cv2.GaussianBlur(np.roll(c[...,3],(14,9),(0,1)),(0,0),9)*.30; c=over(c,np.dstack([np.full_like(c[...,:3],1)*np.array([.06,.2,.35]),s0])); cv2.imwrite('t.png',(c*255).clip(0,255).astype('u1')); t=Image.open('t.png'); t=t.crop(t.getbbox()); t.save(f'scrap-{n}.webp',quality=82,alpha_quality=88,method=6); print(n,t.size)
