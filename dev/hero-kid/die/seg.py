import sys,numpy as np
from PIL import Image
from rembg import new_session,remove
I='/home/user/hamtercocol/img/';B='/home/user/hamtercocol/dev/hero-kid/paper/w/'
J={'depa':(I+'win-depa.webp',(330,440,890,860),3),'bbl':(I+'win-bbl-1.webp',(140,160,680,650),3),'d1':(I+'dek69-1.webp',None,2),'d6':(I+'dek69-6.webp',None,2),'d11':(I+'dek69-11.webp',None,2),'idin':(I+'win-idin.webp',None,1),'w9':(B+'w9.webp',None,2),'w4':(B+'w4.webp',None,2),'w1':(B+'w1.webp',None,2)}
ss={m:new_session(m,providers=['CPUExecutionProvider']) for m in sys.argv[1].split(',')}
for k in sys.argv[2].split(','):
    f,c,z=J[k];m=Image.open(f).convert('RGB');m=m.crop(c) if c else m;m=m.resize((m.width*z,m.height*z),Image.LANCZOS);m.save(k+'.png')
    for n,s in ss.items(): remove(m,session=s,only_mask=True).save(f'{k}-{n}.png')
