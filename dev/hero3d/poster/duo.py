# The camp banner (owner, 3 ม.ค. 22:50: "ทำไมพอมาเห็นกล่องเท่ากันแล้วรู้สึกแปลกๆ"): the two camps in ONE picture, cut in two by the stroke of a sword, like the screen of a game where you choose your side.
# Left the robot, right the two heroes of Roblox, face to face at the cut; the words on the outer sides. Same weight, but one thing to look at. The pictures are those of film.py.
# duo.py <wide|tall> <n> <of> [only...] draws o/duo-<V>-000.png ...; camp.sh runs it
import sys,cv2,numpy as np,film as f
V,n,of=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);only=[int(q) for q in sys.argv[4:]];wide=V=='wide';W,H=(1920,780) if wide else (712,1068);r=W/H;f.SIZE['duo']=(W,H);sm=f.sm
y,x=np.mgrid[0:H,0:W].astype('f4');x/=W;y/=H
side=(.5+.045*(1-2*y)-x)*r if wide else (.5+.045*(1-2*x)-y) # >0: the robot's side; in heights of the picture
CARD=1240/1024/r if wide else 1. # width of one card of film.py in this picture
NG,NR=np.array([0x3c,0x12,0x1a],'f4')/255,np.array([0x38,0x10,0x12],'f4')/255
def words():
    o=[]
    for nm,right in(('word-wide' if wide else 'word-tall',0),('word-rwide' if wide else 'word-rtall',1)):
        a=cv2.imread(nm+'.png',0).astype('f4')/255;k=(H/a.shape[0]) if wide else (W/a.shape[1]);a=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);p=np.zeros((H,W),'f4');ys,xs=np.nonzero(a>.5)
        t=int(ys.min()-(0 if wide or right else .004*H));b=ys.max()+1;l,rr=xs.min(),xs.max()+1;g=a[t:b+2,l:rr];X=int(W*.028) if wide else int(W*.052)
        if not right: Y=t if wide else int(H*.05);p[Y:Y+g.shape[0],X:X+g.shape[1]]=g
        else: Y=t-int(.031*H) if wide else int(H*.553);p[Y:Y+g.shape[0],W-X-g.shape[1]:W-X]=g
        o.append(p);print(nm,(X if not right else W-X-g.shape[1])/W,Y/H,g.shape[1]/W,g.shape[0]/H)
    return o
WORD=words()
def dark(im,right,cut): # the dark the words stand on
    N=NR if right else NG;u=(1-x if right else x)/CARD
    if wide: g=np.maximum(sm((.66-u)/.5)*.97,sm((.5-y)/.34)*sm((.95-u)/.3)*(.55 if cut else 0))
    else: v=(y-.47)/.53 if right else y/.53;g=np.maximum(sm(((.62 if right else .60)-u)/.50)*.97,sm((.46-v)/.34)*(.72 if cut else .45))
    return im*(1-g[...,None])+N*g[...,None]
def word(im,right,fg):
    w=WORD[right] if fg is None else WORD[right]*(1-np.clip(fg,0,1));return im*(1-w[...,None])+f.CREAM*w[...,None]
def robot(t):
    k,i,z=t
    if wide:
        rx=.395
        if k=='L': a,m=f.frame(i);h=498/z;x0=515-rx*h*r;y0=330-.60*h
        elif k=='A': a,m=f.read(f'x4/a{i:03d}.png'),None;h=500;x0=470-rx*h*r;y0=14
        else: a,m=f.read(f'x4/b{i:03d}.png'),None;h=480/z;x0=450-(rx-.01)*h*r;y0=150-.43*h
    else:
        rx=.72
        if k=='L': a,m=f.frame(i);h=1040/z;x0=515-rx*h*r;y0=330-.322*h
        elif k=='A': a,m=f.read(f'x4/a{i:03d}.png'),None;h=1000;x0=470-rx*h*r;y0=0
        else: a,m=f.read(f'x4/b{i:03d}.png'),None;h=900/z;x0=450-rx*h*r;y0=150-.25*h
    im=f.warp(a,x0,y0,h,'duo');fg=None if m is None else f.warp(m,x0,y0,h,'duo');top=int(max(0,-y0*H/h))
    if top: im[:top+2]=cv2.GaussianBlur(im,(0,0),16)[:top+2]
    if k=='B': q=sm((top+.16*H-np.arange(H))/(.16*H))[:,None,None].astype('f4');im=im*(1-q)+np.array([.14,.05,.07],'f4')*q
    im=f.tone(im);return word(dark(im,0,k!='L'),0,fg),None
def heroes(z,light):
    if f.HE is None: f.HE=f.heroes()
    G=lambda cx,cy,sx,sy:np.exp(-((x-cx)/sx)**2-((y-cy)/sy)**2)[...,None]
    gx,gw,cy=(.612,.1156*z,.5) if wide else (.275,.30*z,.74);S=CARD if wide else 1.
    im=np.zeros((H,W,3),'f4')+np.array([.10,.03,.035])*(1-.5*y[...,None]);a=.30/r*1.2*(1 if wide else .55);b=.55 if wide else .30
    im=im+G(gx+gw,cy,a,b)*np.array([.62,.20,.01])*light+G(gx-gw,cy,a*1.25,b)*np.array([.08,.03,.62])*light
    for X,col in((gx+gw,(1.,.72,.02)),): # one tube of the gate; the other one is the stroke of the sword itself
        lo=.80 if wide else .93;bb=sm((y+.1)/.03)*sm((lo-y)/.03);d=np.abs(x-X)*r;im=im+(np.exp(-(d/(.055 if wide else .03))**1.3)*bb*.75)[...,None]*np.array(col,'f4')*light+(np.exp(-(d/(.0105 if wide else .0062))**4)*bb)[...,None]*np.array([1.,1.,.8],'f4')*light
    lo=.80 if wide else .93;fl=sm((y-lo)/.04)[...,None];re2=np.abs(x-(gx+gw))*r/(.16 if wide else .09);re1=np.abs(x-(gx-gw))*r/.16;im=im*(1-fl)+fl*(np.array([.085,.03,.03],'f4')+(np.exp(-re1**2)[...,None]*np.array([.03,.02,.42])+np.exp(-re2**2)[...,None]*np.array([.48,.26,.01]))*light*.9)
    (fc,fm),(sc,sa)=f.HE['f'],f.HE['s'];L=light**1.5
    A,B=((gx+.165*S*z,1.03+.4*(z-1),.89*z),(gx-.115*S*z,1.14+.5*(z-1),.97*z)) if wide else ((gx+.155*z,1.05+.15*(z-1),.49*z),(gx-.10*z,1.10+.2*(z-1),.535*z))
    im,a1=f.put(im,sc,sa,*A,'duo',(.9,.45,.05),L);im,a2=f.put(im,fc,fm,*B,'duo',(.10,.08,.9),L);return im,np.maximum(a1,a2),a2
def roblox(t):
    k,i,z=t;c=.62 if wide else .36
    if k=='K': im,fg,a=heroes(i,z);return word(dark(im,1,0),1,fg),a
    if k=='S': s,h,cx,cy=f'x4/s{i:03d}.png',520,480,268
    elif k=='T': s,h,cx,cy=f'x4/t{i:03d}.png',(404 if wide else 420)/z,450,(268 if wide else 222)
    else: s,h,cx,cy=f'lh/r{i:03d}.png',470,480,297
    if not wide: h*=1.72
    c-=(.05 if wide else .07)*(k=='T')
    im=f.warp(f.read(s),cx-c*h*r,cy-(.5 if wide else .76)*h,h,'duo')
    if k=='R': im=im*1.35
    return word(dark(im.clip(0,1),1,1),1,None),None
GA=[('L',58-j//3,1+.05*float(sm(j/20))) for j in range(20)]+[('A',1+j,1) for j in range(34)]+[('B',1+j,1+.10*j/44) for j in range(44)]+[('L',min(58,3+j),1+.10*(1-float(sm(j/70)))) for j in range(84)]
RO=[('K',1+.05*float(sm(j/30)),1) for j in range(30)]+[('S',1+int(j*.8),1) for j in range(32)]+[('T',1+int(j*.55),1+.06*j/40) for j in range(34)]+[('R',29+j,1) for j in range(10)]+[('K',1+.16*(1-float(sm(j/44))),float(sm((j+4)/12))*(1 if j not in(5,6) else .55)) for j in range(76)]
def draw(j):
    a,_=robot(GA[j]);b,out=roblox(RO[j]);m=np.clip(side*H*.9+.5,0,1)
    if out is not None: m=m*(1-np.clip(out,0,1)*sm((side+.20)/.02)*(side<.11)) # the hero steps over the cut
    im=a*m[...,None]+b*(1-m[...,None])
    # the stroke: thick in the middle, thin at both ends. It flares when the sword is up (j 156) and when the neon comes on (j 110)
    u=y if wide else x;th=.0088*np.sin(np.pi*np.clip(u,0,1))**.55+.0006;th=th*(1 if wide else .62);e=max(np.exp(-((j-157)/7.)**2),.8*np.exp(-((j-111)/4.)**2));o=1 if out is None else 1-np.clip(out,0,1)
    d=np.abs(side);core=np.clip((th*(1+.9*e)-d)*H*.9+.5,0,1)*o;gl=(np.exp(-d/(.017*(1+e)))*.55+np.exp(-d/.06)*.28*(.5+e))*np.sin(np.pi*np.clip(u,0,1))**.5*o
    col=np.where((side>0)[...,None],np.array([.25,.62,1.],'f4'),np.array([.34,.25,1.],'f4'));im=1-(1-im.clip(0,1))*(1-gl[...,None]*col*(.75+.5*e)).clip(0,1);im=im*(1-core[...,None])+np.array([.93,.98,1.],'f4')*core[...,None]
    cv2.imwrite(f'o/duo-{V}-{j:03d}.png',(im.clip(0,1)*255).round().astype('u1'))
if __name__=='__main__':
    assert len(GA)==len(RO)==182
    for j in range(182):
        if (j%of==n if not only else j in only): draw(j)
