# The headline as cloud: letters blown up into soft volumes, resting in a bank of real cumulus, lit by the same sun as the sky.
import numpy as np,cv2,sys,time
from clouds import noise,tone,save
from scipy.ndimage import gaussian_filter,map_coordinates
def run(maskf,out,blobs,seed=5,R=42,q=5,step=4.0,sun=(-.62,-.22,.75),up=1.0):
    t0=time.time();m=cv2.imread(maskf,0).astype('f4')/255;m=(cv2.GaussianBlur(m,(0,0),3.2)>.47).astype('u1');H,W=m.shape;NT=noise();n=NT.shape[0]
    s=cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5);s=cv2.GaussianBlur(s,(0,0),1.5)
    th=np.where(s>0,np.sqrt(np.clip(s*(2*R-np.minimum(s,R)),0,None))*1.0,-0.0);r=np.random.default_rng(seed)
    # px units; y = depth, + is away from the viewer
    lx=(np.arange(W//q)+.5)*q;lz=(np.arange(H//q)+.5)*q;ys=np.arange(-R*1.5,300,step)
    bx=np.array(blobs,dtype='f4');X,Z=np.meshgrid(lx,lz)
    def bank(y):
        d=np.full(X.shape,999.,'f4')
        for x,z,by,rr in bx:
            a=np.sqrt((X-x)**2+((Z-z)*1.12)**2+(y-by)**2)-rr;h=np.clip(.5+.5*(d-a)/34,0,1);d=d*(1-h)+a*h-34*h*(1-h)
        return d
    sc=1/430.
    zz=np.arange(H,dtype='f4');xx=np.arange(W,dtype='f4')
    def nz(y,k,o):
        ky=(y*sc*k+o+seed*.13)%1*n;j=int(ky)%n;g=ky-int(ky);t=NT[:,j]*(1-g)+NT[:,(j+1)%n]*g;big=cv2.copyMakeBorder(t,0,2,0,2,cv2.BORDER_WRAP)
        mx=np.broadcast_to(((zz[:,None]*sc*k)%1*n),(H,W)).astype('f4');my=np.broadcast_to(((xx[None]*sc*k)%1*n),(H,W)).astype('f4');return cv2.remap(big,mx,my,cv2.INTER_LINEAR)
    S=[];low=np.zeros((len(ys),H//q,W//q),'f4')
    for i,y in enumerate(ys):
        N=nz(y,1,.3)+.33*nz(y,4,.7);a=np.zeros((H,W),'f4')
        if y<R*1.5: a=np.clip(-(np.abs(y)-th+6*(s<=0)+np.maximum(-s,0)*1.0+N*6.5*(R/42)**1.6+1.0)/6.,0,1)
        b=bank(y)
        if b.min()<60: b=cv2.resize(b,(W,H),interpolation=cv2.INTER_CUBIC);a=np.maximum(a,np.clip(-(b+N*17)/14.,0,1))
        S.append((a*255).astype('u1'));low[i]=cv2.resize(a,(W//q,H//q),interpolation=cv2.INTER_AREA)
    dens=.075
    def depth(v,far,k):
        v=np.array(v)/np.linalg.norm(v);I=np.stack(np.meshgrid(*[np.arange(c) for c in low.shape],indexing='ij')).astype('f4');o=np.zeros(low.shape,'f4');dl=far/k
        for c in range(k): w=.3+1.4*c/k;t=(c+.5)*dl*w;o+=map_coordinates(low,[I[0]+v[1]*t/step,I[1]-v[2]*t/q,I[2]+v[0]*t/q],order=1)*dl*w
        return o*dens
    ts=gaussian_filter(depth(sun,190,16),.7);tu=gaussian_filter(depth((0,-.5,1),150,9),1.2)
    E=sum((.55**k)*np.exp(-ts*(.36**k)) for k in range(4));E*=1-.38*np.exp(-low*3.2);amb=.42+.58*np.exp(-tu*.18)
    C=[E*.78*w+amb*.86*sk for w,sk in zip((1,.95,.88),(.52,.76,1.04))]
    col=np.zeros((H,W,3),'f4');T=np.ones((H,W),'f4')
    for i in range(len(ys)):
        a=S[i].astype('f4')/255;al=1-np.exp(-a*dens*step*2.6);w=T*al
        for c in range(3): col[...,c]+=w*cv2.resize(C[c][i],(W,H),interpolation=cv2.INTER_LINEAR)
        T*=1-al
    save(col,1-T,out);print(out,time.time()-t0,flush=True)
def bankof(seed,W,z,n,amp,y=(70,190),rr=(38,88)):
    r=np.random.default_rng(seed);o=[]
    for i in range(n):
        u=(i+.5)/n*2-1+r.normal(0,.03);o.append((W/2+u*W*.46,z-abs(u)**2*0+r.normal(0,amp)+18*(1-abs(u)),r.uniform(*y),r.uniform(*rr)*(1.15-.45*abs(u))))
    return o
if __name__=='__main__':
    if 'wide' in sys.argv: run('mask-wide.png','head-wide.png',bankof(3,2240,668,40,14,rr=(44,96)))
    if 'tall' in sys.argv: run('mask-tall.png','head-tall.png',bankof(4,1280,872,24,14,rr=(40,84)),R=30)
