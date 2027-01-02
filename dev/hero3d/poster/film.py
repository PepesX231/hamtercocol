# The scenes of the camp banner; duo.py uses them (first made as two films for two cards, owner, 3 ม.ค.: the first one "ขยับแค่ยกมือขึ้นลง"): a short trailer behind a word that stays where it is. film.py <card> <wide|tall> <n> <of> draws every n-th picture of <of>; camp.sh runs it
import cv2,numpy as np,sys,os
CREAM=np.array([0xe2,0xf6,0xff],'f4')/255
SIZE={'wide':(1240,1024),'tall':(660,800)}
sm=lambda t:(lambda u:u*u*(3-2*u))(np.clip(t,0,1))
def warp(a,x0,y0,h,V,inter=cv2.INTER_AREA): # the window of height h (960 wide pictures) whose corner is x0,y0
    W,H=SIZE[V];k=a.shape[1]/960;s=H/h;return cv2.warpAffine(a,np.float32([[s/k,0,-x0*s],[0,s/k,-y0*s]]),(W,H),flags=inter,borderMode=cv2.BORDER_REPLICATE if a.ndim==3 else cv2.BORDER_CONSTANT)
def read(n): a=cv2.imread(n) if os.path.exists(n) else cv2.imread(n.replace('x4/','in/'));return a.astype('f4')/255
def tone(im,c=1.14,g=1.1,m=1.34):
    l=im.mean(2,keepdims=True);im=np.maximum(l+(im-l)*c,0)**g*m;return np.where(im>.8,.8+.2*np.tanh((im-.8)/.2),im)
def finish(im,fg,card,V,cut): # the dark the words stand on, and the word; fg: what stands in front of the word. cut: a scene without a cut-out, a little darker behind the word
    W,H=SIZE[V];y,x=np.mgrid[0:H,0:W].astype('f4');x/=W;y/=H;N=np.array([0x3c,0x12,0x1a] if card=='game' else [0x38,0x10,0x12],'f4')/255
    if V=='wide': g=np.maximum(sm((.66-x)/.5)*.97,sm((.5-y)/.34)*sm((.95-x)/.3)*(.55 if cut else .0))
    else: g=np.maximum(np.maximum(sm((.52-x)/.50)*.98,sm((.42-y)/.34)*(.72 if cut else .5)),sm((y-.80)/.15)*.93)
    g=g[...,None];im=im*(1-g)+N*g;w=cv2.resize(cv2.imread(('word-' if card=='game' else 'word-r')+V+'.png',0).astype('f4')/255,(W,H))
    if fg is not None: w=w*(1-np.clip(fg,0,1))
    w=w[...,None];return im*(1-w)+CREAM*w
# --- the robot
def sky(a): # the dusk without anything in front of it: a smooth surface through its own pixels
    q=cv2.resize(a,(240,135),interpolation=cv2.INTER_AREA);yy,xx=np.mgrid[0:135,0:240]/np.array([135.,240.]).reshape(2,1,1)
    A=np.stack([xx**i*yy**j for i in range(5) for j in range(5-i)],-1).reshape(-1,15);ok=(yy<.72)&(xx>.24)&(xx<.84)&(q.sum(2)>.75)&~((q[...,2]>q[...,0]*2.2)&(yy<.5));ok=ok.ravel()
    for _ in range(6):
        c=np.linalg.lstsq(A[ok],q.reshape(-1,3)[ok],rcond=None)[0];d=np.abs(A@c-q.reshape(-1,3)).max(1);ok=(d<max(.05,np.median(d[ok])*2.5))&(yy.ravel()<.72)&(xx.ravel()>.24)&(xx.ravel()<.84)
    f=(A@c).reshape(135,240,3).astype('f4');return cv2.resize(f,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC)
def last(i,z,V): # the last shot: the robot lifts its sword (1..58) before the red gate; z: how near
    a,m=frame(i);cx,cy,rx,ry,h=(515,330,.715,.60,569/1.0) if V=='wide' else (515,330,.66,.67,702)
    h/=z;W,H=SIZE[V];x0=cx-rx*h*W/H;y0=cy-ry*h
    im=warp(a,x0,y0,h,V);fg=warp(m,x0,y0,h,V);top=int(max(0,-y0*H/h))
    if top: im[:top+2]=cv2.GaussianBlur(im,(0,0),14)[:top+2]
    return tone(im),fg
def frame(i):
    a=read(f'x4/{i:03d}.png');k=a.shape[1]/960;d=np.abs(a-sky(a)).max(2);m=np.clip((d-.10)/.07,0,1);m[:,:int(300*k)]=0;m[int(.62*m.shape[0]):]=1;return a,m
def game(V):
    T=[]
    for j in range(20): T.append(('L',58-abs((j%24)-0)//3,1+.05*sm(j/20)))
    for j in range(34): T.append(("A",1+j,1)) # later the robot itself dissolves into dots
    for j in range(44): T.append(('B',1+j,1+.10*j/44))
    for j in range(84): i=min(58,3+j);T.append(('L',i,1+.10*(1-sm(j/70))))
    return T
def draw_game(t,V):
    k,i,z=t;W,H=SIZE[V];r=W/H;rx=.72 if V=='wide' else .70
    if k=='L': im,fg=last(i,z,V);return finish(im,fg,'game',V,0)
    if k=='A': h=540;im=warp(read(f'x4/a{i:03d}.png'),470-rx*h*r,0,h,V)
    else: h=480/z;y0=150-.43*h;im=warp(read(f'x4/b{i:03d}.png'),450-(rx-.02)*h*r,y0,h,V);top=int(max(0,-y0*H/h));im[:top+2]=cv2.GaussianBlur(im,(0,0),22)[:top+2];q=sm((top+.16*H-np.arange(H))/(.16*H))[:,None,None].astype('f4');im=im*(1-q)+np.array([.14,.05,.07],'f4')*q
    return finish(tone(im),None,'game',V,1)
# --- Roblox: two heroes of The Last Host (เข้ารอบชิง NSC) in the neon gate, the run and the last enemy of Slap Shot; all made by students
def heroes():
    o={}
    for n,(x0,x1) in dict(f=(150,650),s=(640,1160)).items():
        p=f'x4/{n}1.png';c=(read(p) if os.path.exists(p) else read(f'lh/{n}1.png'));k=c.shape[1]/1280;c=c[:,round(x0*k):round(x1*k)];m=cv2.imread(f'hero-{n}.png',0)
        P=[[(175,378),(372,378),(378,475),(380,560),(300,560),(290,432),(262,432),(262,475),(168,475)]] if n=='f' else [[(338,126),(418,122),(418,165),(388,212),(385,255),(345,245),(330,200)]]
        for q in P: cv2.fillPoly(m,[np.array(q)],255)
        kk,l,st,_=cv2.connectedComponentsWithStats((m>90).astype('u1'));b=1+st[1:,4].argmax();m=m*(cv2.dilate((l==b).astype('u1'),np.ones((3,3))))
        cur=np.zeros(m.shape,'u1');cv2.circle(cur,(225,305) if n=='f' else (205,419),17,255,-1);c8=(c*255).astype('u1');cu=cv2.resize(cur,(c8.shape[1],c8.shape[0]),interpolation=cv2.INTER_NEAREST);c=cv2.inpaint(c8,cu,5,cv2.INPAINT_TELEA).astype('f4')/255
        o[n]=(c,cv2.resize(cv2.GaussianBlur(m,(0,0),.7),(c.shape[1],c.shape[0]),interpolation=cv2.INTER_CUBIC).astype('f4')/255)
    return o
HE=None
def put(im,c,m,cx,foot,s,V,glow,light): # cx, foot: where he stands (parts of the card), s: his size
    W,H=SIZE[V];k=c.shape[0]/720;q=s*H/720/k;M=np.float32([[q,0,cx*W-q*c.shape[1]/2],[0,q,foot*H-q*c.shape[0]*.84]])
    f=cv2.warpAffine(c,M,(W,H),flags=cv2.INTER_AREA);a=cv2.warpAffine(m,M,(W,H),flags=cv2.INTER_AREA);e=np.ones(c.shape[:2],'f4');r=int(60*k);e[:r]*=np.linspace(0,1,r)[:,None];e[-r*3:]*=np.linspace(1,0,r*3)[:,None];e[:,:r]*=np.linspace(0,1,r);e[:,-r:]*=np.linspace(1,0,r)
    e=cv2.warpAffine(e,M,(W,H));im=1-(1-im)*(1-np.clip(f-.06,0,1)*e[...,None]*.9) # his own lights and the ground he stands on
    h=cv2.GaussianBlur(a,(0,0),H*.035)[...,None];im=im*(1-.75*h*(1-a[...,None]))+h*(1-a[...,None])*np.array(glow,'f4')*.55*light
    return im*(1-a[...,None])+np.clip(f**.8*1.55,0,1)*light*a[...,None],a
def key(z,light,V,t=0): # the key picture; z: how near, light 0..1
    global HE
    if HE is None: HE=heroes()
    W,H=SIZE[V];y,x=np.mgrid[0:H,0:W].astype('f4');x/=W;y/=H;r=W/H;G=lambda cx,cy,sx,sy:np.exp(-((x-cx)/sx)**2-((y-cy)/sy)**2)[...,None]
    wide=V=='wide';gx=.71 if wide else .77;gw=(.235 if wide else .17)*z;top=-.1
    im=np.zeros((H,W,3),'f4')+np.array([.10,.03,.035])*(1-.5*y[...,None]);im=im+G(gx+gw,.5,.30/r*1.2,.55)*np.array([.62,.20,.01])*light+G(gx-gw,.5,.30/r*1.2,.55)*np.array([.06,.02,.52])*light
    for X,col in ((gx-gw,(.10,.06,1.)),(gx+gw,(1.,.72,.02))): # the two tubes of the gate
        b=sm((y-top)/.03)*sm((.80-y)/.03);d=np.abs(x-X)*r
        im=im+(np.exp(-(d/.055)**1.3)*b*.75)[...,None]*np.array(col,'f4')*light+(np.exp(-(d/.0105)**4)*b)[...,None]*np.array([.75,.75,1.] if col[2]==1 else [1.,1.,.8],'f4')*light
    f=sm((y-.80)/.05)[...,None];ref=np.abs(x-(gx-gw));re2=np.abs(x-(gx+gw));im=im*(1-f)+f*(np.array([.085,.03,.03],'f4')+np.exp(-(ref*r/.16)**2)[...,None]*np.array([.03,.02,.42])*light*(1.4-y[...,None])*1.6+np.exp(-(re2*r/.16)**2)[...,None]*np.array([.48,.26,.01])*light*(1.4-y[...,None])*1.6)
    (fc,fm),(sc,sa)=HE['f'],HE['s'];L=light**1.5
    im,a1=put(im,sc,sa,*((gx+.165*z,1.05+.4*(z-1),.97*z) if wide else (gx+.10*z,.93+.3*(z-1),.64*z)),V,(.9,.45,.05),L)
    im,a2=put(im,fc,fm,*((gx-.115*z,1.165+.5*(z-1),1.06*z) if wide else (gx-.12*z,1.0+.35*(z-1),.70*z)),V,(.10,.08,.9),L)
    return im,np.maximum(a1,a2)
def rbx(V):
    T=[('K',1+.05*sm(j/22),1) for j in range(22)]+[('S',1+int(j*.8),1) for j in range(32)]+[('T',1+int(j*.55),1+.06*j/40) for j in range(40)]+[('R',9+j,1) for j in range(32)]
    for j in range(66): T.append(('K',1+.16*(1-sm(j/46)),float(sm((j+4)/12))*(1 if j not in(5,6) else .55)))
    return T
def draw_rbx(t,V):
    k,i,z=t;W,H=SIZE[V];r=W/H;rx=.70
    if k=='K': im,fg=key(i,z,V);return finish(im,fg,'rbx',V,0)
    if k=='S': h=520;im=warp(read(f'x4/s{i:03d}.png'),(.5*960)-rx*h*r,8,h,V)
    elif k=='T': h=404/z;im=warp(read(f'x4/t{i:03d}.png'),450-rx*h*r,66+404*.5-h*.5,h,V)
    else: im=warp(read(f'lh/r{i:03d}.png'),480-.62*470*r,62,470,V)*1.35 # the lamps of the two come on in the dark
    return finish(im.clip(0,1),None,'rbx',V,1)
if __name__=='__main__':
    card,V,n,of=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);T=(game if card=='game' else rbx)(V);only=[int(q) for q in sys.argv[5:]]
    for j,t in enumerate(T):
        if (j%of==n if not only else j in only): cv2.imwrite(f'o/{card}-{V}-{j:03d}.png',((draw_game if card=='game' else draw_rbx)(t,V).clip(0,1)*255).round().astype('u1'))
    print(card,V,len(T))
