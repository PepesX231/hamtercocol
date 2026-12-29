# makes the hands and feet smaller by pulling them in towards the body. points = [x, y, radius, shrink, side(-1 left,1 right,0 down)]
import sys,numpy as np,cv2
def pinch(f,o,pts):
    a=cv2.imread(f);H,W=a.shape[:2]
    for ax,ay,R,k,side in pts:
        y,x=np.mgrid[:H,:W].astype('f4');dx,dy=x-ax,y-ay;r=np.hypot(dx,dy);s=np.clip(1-r/R,0,1);s=s*s*(3-2*s);s=np.clip(s*1.6,0,1)
        inn=(-dx*side if side else -dy);s*=np.clip(1-inn/16,0,1);m=1+(1/k-1)*s;a=cv2.remap(a,(ax+dx*m).astype('f4'),(ay+dy*m).astype('f4'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    cv2.imwrite(o,a)
def ink(f,o,box,w=520,px=4):
    """after key.py: dark lines take the plum of the other mascot's outline, and the silhouette gets px more of it. Same box for both faces"""
    from PIL import Image
    a=np.asarray(Image.open(f).convert('RGBA')).astype('f4');P=np.array([44,32,92],'f4');lum=a[...,:3].max(2);k=np.clip((125-lum)/60,0,1)[...,None]*.8;c=a[...,:3]*(1-k)+P*k
    A=a[...,3]/255;g=cv2.dilate(A,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(px*2+1,)*2));g=cv2.GaussianBlur(g,(0,0),.8);al=np.maximum(A,g);t=(A/np.maximum(al,1e-4))[...,None]
    r=Image.fromarray(np.dstack([c*t+P*(1-t),al*255]).clip(0,255).astype('u1')).crop(box);r.thumbnail((w,w),Image.LANCZOS);r.save(o,quality=90,method=6);print(o,r.size)
