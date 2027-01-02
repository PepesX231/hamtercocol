# The hamster of the last section with a clean edge (owner, 3 ม.ค.: a photo of his screen, the cut edge was ragged and there were specks beside the leg).
# The drawing itself stays as traced (trace.py); the dark line round it is made anew as one even smooth ring over its edge, and whatever of the old drawing lies outside that line is cut away.
# usage: back.py <traced.svg> <the same painted 4x wide.png> <out.svg>     pip install vtracer scipy opencv-python-headless
import sys, re, numpy as np, cv2, vtracer
from PIL import Image
im=np.array(Image.open(sys.argv[2]).convert('RGBA')).astype(int); S=4; PAD=12*S
im=np.pad(im,((PAD,PAD),(PAD,PAD),(0,0))); H,W=im.shape[:2]
COL=[(0xD8,0xAC,0x7F),(0xBA,0x79,0x47),(0xD5,0x67,0x28),(0x98,0x16,0x15),(0xE8,0x3A,0x2B),(0xFB,0xE0,0x8C),(0xFA,0xB2,0x42),(0xF8,0xCE,0x76)]
d=np.stack([np.abs(im[...,:3]-np.array(c)).sum(-1) for c in COL],-1); ok=(d.min(-1)<np.where(d.argmin(-1)==3,20,80))&(im[...,3]>200)
disk=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
ok=cv2.morphologyEx(ok.astype(np.uint8),cv2.MORPH_OPEN,disk(2*S-3))
n,lab,st,_=cv2.connectedComponentsWithStats(ok); ok=np.isin(lab,[i for i in range(1,n) if st[i,4]>900*S])
grow=lambda m,r,s:cv2.GaussianBlur(cv2.dilate(m,disk(int(r*S))).astype(np.float32),(0,0),s)>.5
body=cv2.morphologyEx(np.pad(ok.astype(np.uint8),120),cv2.MORPH_CLOSE,disk(5*S))[120:-120,120:-120]
body=(cv2.GaussianBlur(body.astype(np.float32),(0,0),7)>.5).astype(np.uint8)
def path(m):
    Image.fromarray(np.dstack([np.zeros((H,W,3),np.uint8),m.astype(np.uint8)*255])).save('/tmp/bt.png')
    vtracer.convert_file('/tmp/bt.png','/tmp/bt.svg',vtracer.Config(path_precision=0,filter_speckle=40,corner_threshold=60,length_threshold=8,splice_threshold=50))
    t=open('/tmp/bt.svg').read(); return ''.join(f'<path transform="{(re.search("transform=.([^\"]+)",p) or [0,"translate(0,0)"])[1]}" d="{re.search(" d=.([^\"]+)",p)[1]}"/>' for p in re.findall('<path[^>]+>',t))
line,inner=path(grow(body,8.2,6)&~grow(body,2.2,4)),path(grow(body,4.2,4))
old=open(sys.argv[1]).read(); old=old[old.index('<path'):old.rindex('</svg>')]
old=''.join(p for p in re.findall(r'<path[^>]+>',old))
T=f'translate(-12 -12) scale({1/S})'
# a clipPath takes the moves of its own paths
s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 684 797" width="684" height="797" overflow="visible"><clipPath id="c"><g/></clipPath><g clip-path="url(#c)">{old}</g><g transform="{T}" fill="#3D1303">{line}</g></svg>'
s=s.replace('<clipPath id="c"><g/></clipPath>',f'<clipPath id="c">{inner.replace(chr(60)+"path transform=\"",chr(60)+"path transform=\""+T+" ")}</clipPath>')
open(sys.argv[3],'w').write(s); print(len(s),line.count('<path'),inner.count('<path'))
