# Painted by physics: cumulus clouds as density volumes, lit by a sun and a sky, integrated front to back. numpy + OpenCV, no GPU.
import numpy as np,cv2,os
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,map_coordinates
cv2.setNumThreads(4)
HERE=os.path.dirname(os.path.abspath(__file__))
def tile(n,cells,seed):   # tileable Worley, 0 at the feature points
    r=np.random.default_rng(seed);g=np.stack(np.meshgrid(*[np.arange(cells)]*3,indexing='ij'),-1).reshape(-1,3)+r.random((cells**3,3))
    a=(np.arange(n)+.5)/n*cells;q=np.stack(np.meshgrid(a,a,a,indexing='ij'),-1).reshape(-1,3)
    return cKDTree(g%cells,boxsize=cells).query(q,workers=4)[0].reshape(n,n,n).astype('f4')
def noise(n=128):
    f=HERE+'/noise.npy'
    if os.path.exists(f): return np.load(f)
    t=sum(w*(tile(n,c,i)-.55) for i,(c,w) in enumerate([(4,1.),(8,.52),(16,.30),(32,.17)]));t=(t-t.mean())/t.std();np.save(f,t);return t
def cloud(seed,W=1600,H=800,L=5.,HT=3.3,D=2.0,towers=10,sun=(-.62,-.45,.64),amp=.125,dens=16,base=.35,flat=1.,step=.022,pk=None,warm=(1.0,.90,.76),sky=(.40,.60,.94),gnd=(.55,.60,.70)):
    r=np.random.default_rng(seed);NT=noise();n=NT.shape[0]
    x0,x1=-L*1.15,L*1.15;px=(x1-x0)/W;z0=-base;zs=z0+(np.arange(H)[::-1]+.5)*px;xs=x0+(np.arange(W)+.5)*px
    # soft body from blended balls, low resolution
    q=8;lx=x0+(np.arange(W//q)+.5)*px*q;lz=z0+(np.arange(H//q)[::-1]+.5)*px*q;ly=np.arange(-D*1.5,D*1.5,px*q);X,Y,Z=np.meshgrid(lx,ly,lz,indexing='ij');d=np.full(X.shape,9.,'f4')
    pk=r.uniform(-.35,.35) if pk is None else pk;p2=pk+(-1 if pk>0 else 1)*r.uniform(.38,.55);B=[]
    for i in range(towers):
        u=(i+.5)/towers*2-1+r.normal(0,.05);e=max(np.exp(-((u-pk)/.30)**2),.60*np.exp(-((u-p2)/.20)**2),.24*(1-abs(u)**3));h=HT*e*r.uniform(.85,1.05);m=2+int(h/.35)
        for k in range(m):
            t=k/(m-1);R=(.95-.45*t)*r.uniform(.75,1.15)*(.5+.5*min(1,h/1.6))
            for _ in range(3): B.append((u*L*.9+r.normal(0,.45),r.normal(0,.45)*D*.7,.2+t*max(.05,h-.55)+r.normal(0,.13),R*r.uniform(.65,1)))
    for x,y,z,R in B:
        a=np.sqrt((X-x)**2+(Y-y)**2+(Z-z)**2)-R;h=np.clip(.5+.5*(d-a)/.2,0,1);d=d*(1-h)+a*h-.2*h*(1-h)
    d=np.maximum(d,(.04*np.sin(X*2.1)+.03*np.sin(Y*3)-Z)*flat)
    ys=np.arange(ly[0],ly[-1],step);kx=((xs/2.6+seed*.37)*n)%n
    def slab(y):
        f=(y-ly[0])/(px*q);i=min(int(f),len(ly)-2);f-=i;s=cv2.resize((d[:,i]*(1-f)+d[:,i+1]*f).T,(W,H),interpolation=cv2.INTER_CUBIC)
        if s.min()>amp*2.6: return None
        ky=((y/2.6+seed*.11)*n)%n;j=int(ky);g=ky-j;t=NT[:,j]*(1-g)+NT[:,(j+1)%n]*g          # x,z slice
        mx=np.broadcast_to((zs[:,None]/2.6*n)%n,(H,W)).astype('f4');my=np.broadcast_to(kx[None],(H,W)).astype('f4');big=cv2.copyMakeBorder(t,0,2,0,2,cv2.BORDER_WRAP)
        w=cv2.remap(big,mx,my,cv2.INTER_LINEAR);fade=np.clip((zs[:,None]+.25)*1.8,.3,1);mz=np.broadcast_to((zs[:,None]*4/2.6*n)%n,(H,W)).astype('f4');mw=np.broadcast_to((kx[None]*4)%n,(H,W)).astype('f4')
        w=w+.33*cv2.remap(big,mz,mw,cv2.INTER_LINEAR);return np.clip(-(s+amp*w*fade)*5.,0,1)
    low=np.zeros((len(ys),H//q,W//q),'f4')
    S=[]
    for i,y in enumerate(ys):
        a=slab(y);S.append(None if a is None else (a*255).astype('u1'))
        if a is not None: low[i]=cv2.resize(a,(W//q,H//q),interpolation=cv2.INTER_AREA)
    # light: optical depth toward the sun and straight up
    def depth(v,far=2.6,m=26):
        v=np.array(v)/np.linalg.norm(v);I=np.stack(np.meshgrid(*[np.arange(k) for k in low.shape],indexing='ij')).astype('f4');o=np.zeros(low.shape,'f4');dl=far/m
        for k in range(m):
            t=(k+.5)*dl*(.35+1.3*k/m);o+=map_coordinates(low,[I[0]+v[1]*t/step,I[1]-v[2]*t/(px*q),I[2]+v[0]*t/(px*q)],order=1,mode='constant')*dl*(.35+1.3*k/m)
        return o*dens
    ts=gaussian_filter(depth(sun),.6);tu=gaussian_filter(depth((0,0,1),2.,14),1.2)
    E=sum((.52**k)*np.exp(-ts*(.42**k)) for k in range(4));E=E*(1-.55*np.exp(-low*dens*.16));Zl=np.clip(lz/HT,0,1)[None,:,None]
    amb=.30+.70*np.exp(-tu*.12)*(.45+.55*Zl)
    C=[E*.86*warm[c]+amb*.66*sky[c]+(1-Zl)*.13*gnd[c] for c in range(3)]
    col=np.zeros((H,W,3),'f4');T=np.ones((H,W),'f4')
    for i in range(len(ys)):
        if S[i] is None: continue
        a=S[i].astype('f4')/255;al=1-np.exp(-a*dens*step*2.4);w=T*al
        for c in range(3): col[...,c]+=w*cv2.resize(C[c][i],(W,H),interpolation=cv2.INTER_LINEAR)
        T*=1-al
        if T.max()<.003: break
    A=1-T;return col,A
def tone(c): c=np.maximum(c,0);c=c*(1+c/9)/(1+c*.42)*1.12;return np.clip(c,0,1)**(1/1.12)
def save(col,A,f):
    rgb=tone(col/np.maximum(A,1e-3)[...,None]);cv2.imwrite(f,np.dstack([rgb[...,::-1]*255,A*255]).astype('u1'));return rgb
if __name__=='__main__':
    import sys,time;t=time.time();c,A=cloud(int(sys.argv[1]),1200,600);r=save(c,A,sys.argv[2]);bg=np.linspace(0,1,600)[:,None,None]*(np.array([.62,.80,.95])-np.array([.10,.36,.78]))+np.array([.10,.36,.78]);cv2.imwrite(sys.argv[2].replace('.png','_v.png'),((r*A[...,None]+bg*(1-A[...,None]))[...,::-1]*255).astype('u1'));print('T',time.time()-t)
