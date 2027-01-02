import cv2,numpy as np,sys
from concurrent.futures import ThreadPoolExecutor
NAVY=np.array([0x3c,0x12,0x1a],'f4')/255 # bgr of #1a123c
CREAM=np.array([0xe2,0xf6,0xff],'f4')/255
S={'wide':dict(W=1648,H=1024,s=1.8,ox=176,oy=52,x0=300,L=(.30,.52)),'tall':dict(W=660,H=800,s=1.18,ox=-112,oy=184,x0=300,L=(0,0))}
def sky(a): # the dusk without anything in front of it: a smooth surface through its own pixels
    q=cv2.resize(a,(240,135),interpolation=cv2.INTER_AREA);yy,xx=np.mgrid[0:135,0:240]/np.array([135.,240.]).reshape(2,1,1)
    A=np.stack([xx**i*yy**j for i in range(5) for j in range(5-i)],-1).reshape(-1,15);ok=(yy<.72)&(xx>.24)&(xx<.84)&(q.sum(2)>.75)&~((q[...,2]>q[...,0]*2.2)&(yy<.5));ok=ok.ravel()
    for _ in range(6):
        c=np.linalg.lstsq(A[ok],q.reshape(-1,3)[ok],rcond=None)[0];d=np.abs(A@c-q.reshape(-1,3)).max(1);ok=(d<max(.05,np.median(d[ok])*2.5))&(yy.ravel()<.72)&(xx.ravel()>.24)&(xx.ravel()<.84)
    f=(A@c).reshape(135,240,3).astype('f4');return cv2.resize(f,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC)
def frame(i):
    a=cv2.imread(f'x4/{i:03d}.png').astype('f4')/255;k=a.shape[1]/960
    d=np.abs(a-sky(a)).max(2);m=np.clip((d-.10)/.07,0,1);hh,ww=m.shape;m[:,:int(S[V]['x0']*k)]=0;m[int(.62*hh):]=1
    return a,m,k
def compose(i,V):
    a,m,k=frame(i);c=S[V];M=np.float32([[c['s']/k,0,c['ox']],[0,c['s']/k,c['oy']]]);b=cv2.GaussianBlur(a,(0,0),max(.01,.35*k/c['s']))
    im=cv2.warpAffine(b,M,(c['W'],c['H']),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE);fg=cv2.warpAffine(m,M,(c['W'],c['H']),flags=cv2.INTER_AREA,borderValue=0)
    l=im.mean(2,keepdims=True);im=np.maximum(l+(im-l)*1.14,0)**1.1*1.34;im=np.where(im>.8,.8+.2*np.tanh((im-.8)/.2),im) # a little more of its own evening light: the card lies on a bright sea
    if c['oy']>0: # more sky over the picture
        t=int(c['oy'])+2;im[:t]=cv2.GaussianBlur(im,(0,0),14)[:t]
    y,x=np.mgrid[0:c['H'],0:c['W']].astype('f4');x/=c['W'];y/=c['H']
    sm=lambda t:(lambda u:u*u*(3-2*u))(np.clip(t,0,1))
    if V=='wide': g=sm((.62-x)/.43)
    else: g=np.maximum(np.maximum(sm((.52-x)/.50)*.98,sm((.40-y)/.40)*.5),sm((y-.80)/.15)*.93)
    g=g[...,None];im=im*(1-g)+NAVY*g
    w=cv2.imread(f'word-{V}.png',0).astype('f4')/255;w=cv2.resize(w,(c['W'],c['H']))
    w=(w*(1-np.clip(fg,0,1)))[...,None];im=im*(1-w)+CREAM*w
    return (im.clip(0,1)*255).round().astype('u1')
if __name__=='__main__':
    V=sys.argv[1]
    for i in map(int,sys.argv[2:]): cv2.imwrite(f'c-{V}-{i:03d}.png',compose(i,V))
