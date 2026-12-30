# fliers.py : the two flying mascots. owner/*.webp are the owner's own pictures on green; both faces of one mascot are cut with the same box
import numpy as np;from PIL import Image;from key import key
W='../../web/public/home26/world/'
for pair in (('ham-fly','ham-tumble'),('ham-star','ham-sleepy')):
    b=[key(f'owner/{n}.webp','tmp.png',640) for n in pair];u=(min(b[0][0],b[1][0])-4,min(b[0][1],b[1][1])-4,max(b[0][2],b[1][2])+4,max(b[0][3],b[1][3])+4)
    for n in pair:
        key(f'owner/{n}.webp','tmp.png',680,box=u);a=np.asarray(Image.open('tmp.png')).copy();a[...,1]=np.minimum(a[...,1],np.maximum(a[...,0],a[...,2]));Image.fromarray(a).save(W+n+'.webp',quality=90,method=6)   # no green left in the crayon edge
