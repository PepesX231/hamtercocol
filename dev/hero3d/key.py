# key.py in out width [hole] : green background -> clear, soft edge, no green left in the outline; keeps only the largest piece plus near small ones
import sys,numpy as np,cv2
from scipy import ndimage as nd
from PIL import Image
def key(f,o,w,keep=.002,box=None,hole=None):
    a=np.asarray(Image.open(f).convert('RGB')).astype('f4');H,W=a.shape[:2];b=np.median(np.concatenate([a[:14].reshape(-1,3),a[-14:].reshape(-1,3),a[:,:14].reshape(-1,3),a[:,-14:].reshape(-1,3)]),0)
    d=np.linalg.norm(cv2.GaussianBlur(a,(0,0),.7)-b,axis=2);G=b[1]>b[0];xs=(lambda v:v[...,1]-np.maximum(v[...,0],v[...,2])) if G else (lambda v:np.minimum(v[...,0],v[...,2])-v[...,1]);ex=xs(a);be=xs(b)
    bg=(d<46)|(ex>be*(.62 if G else .72));lab,n=nd.label(bg);edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0};sz=np.bincount(lab.ravel());m=np.isin(lab,list(edge)+[i for i in range(1,n+1) if sz[i]>90 and d[lab==i].mean()<30])
    fg=~m;l2,n2=nd.label(fg);s2=np.bincount(l2.ravel());s2[0]=0;fg=np.isin(l2,np.where(s2>keep*H*W)[0])
    if hole: c0=fg&nd.binary_dilation(ex>be*.18,iterations=2)&(ex>be*.04); a[c0]=hole          # background seen through small gaps: paint it the outline colour
    al=np.clip(cv2.GaussianBlur(fg.astype('f4'),(0,0),1.1)*1.9-.75,0,1)                      # half a pixel inside the outline
    core=nd.binary_erosion(fg,iterations=3);idx=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);c=a.copy();ring=~core;c[ring]=a[idx[0][ring],idx[1][ring]]
    r=np.dstack([c,al*255]).clip(0,255).astype('u1');im=Image.fromarray(r);bb=box or im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();full=bb;im=im.crop(bb);im.thumbnail((w,w),Image.LANCZOS)
    im.save(o,quality=90,method=6) if o.endswith('webp') else im.save(o);print(o,im.size,full);return full
if __name__=='__main__': key(sys.argv[1],sys.argv[2],int(sys.argv[3]),hole=(42,28,100) if 'hole' in sys.argv else None)
