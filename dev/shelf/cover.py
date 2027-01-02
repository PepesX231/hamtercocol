# The portraits in the line-up of the seniors, before that on the covers of the shelf (Shelf.tsx; เก้น, 3 ม.ค.: "ให้มันดู Pro กว่านี้หน่อย"): from the cut-outs of grad.py (g1..g17). Every head about one size, the middle of the head in the middle of the picture, the body ends straight where the coloured foot of the cover begins. Nothing in the picture itself is changed.
import os,numpy as np
from PIL import Image
O=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..')+'/web/public/home26/shelf/'
G=os.path.dirname(os.path.abspath(__file__))+'/cut/' # the cut-outs of grad.py
K={1:135,2:112,3:115,4:130,6:145,7:175,8:115,9:135,10:122,11:160,12:125,13:145,14:150,15:160,16:115,17:145} # height of the head, as in Grad.tsx
W,H=480,330 # the cover is W wide
for n,h in K.items():
    im=Image.open(G+f'g{n}.webp').convert('RGBA'); below=min((im.height-h)/h,.72); im=im.crop((0,0,im.width,round(h*(1+below))))
    k=min(.445*W,H*.985/(1+below))/h; a=np.asarray(im).copy(); al=a[...,3]>120; cx=np.median([np.flatnonzero(r).mean() for r in al[int(h*.15):int(h*.7)] if r.any()])
    for side in (0,1): # where the poster itself ended he goes out softly, not with a cut
        e=al[:, -3:] if side else al[:, :3]
        if e.sum()>h*.12*3: r=int(h*.16); f=np.linspace(1,0,r)**.8; a[:,-r:,3]=(a[:,-r:,3]*f) if side else a[:,-r:,3]; a[:,:r,3]=a[:,:r,3] if side else a[:,:r,3]*f[::-1]
    im=Image.fromarray(a).resize((round(im.width*k),round(im.height*k)),Image.LANCZOS); p=Image.new('RGBA',(W,H)); p.paste(im,(round(W/2-cx*k),H-im.height)); p.save(O+f'p{n}.webp',quality=90,method=6); print(n,round(below,2),round(h*k),end=' | ')
