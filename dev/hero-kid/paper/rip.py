# The foot of the first screen on a phone: the exam sheet itself goes on under the students and ends there, torn off in one long pull (owner, 1 ม.ค.: the water cut them along a ruled line; then a rolled,
# scalloped strip looked like a cloud: "เหี้ยไรเนี่ย"). Flat, the sheet's own colour, its printed rows and the scanner's marks go on. Units = css pixels of a 412 wide phone. out: rip.webp
# python3 rip.py <Mitr 500 thai .ttf> <the same, latin>
import sys,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
E=3.4; w,h=412,132; W,H=int(w*E),int(h*E); x=np.arange(W)/E
def line(wl,seed):
    r=np.random.default_rng(seed); v=r.uniform(-1,1,int(w/wl)+5); q=x/wl+.37; i=q.astype(int); f=q-i; f=f*f*(3-2*f); return v[i]*(1-f)+v[i+1]*f
def field(wl,seed):
    r=np.random.default_rng(seed); q=wl*E; g=r.uniform(-1,1,(int(H/q)+4,int(W/q)+4)).astype('f4'); return cv2.resize(g,(int(g.shape[1]*q),int(g.shape[0]*q)),interpolation=cv2.INTER_CUBIC)[:H,:W]
u=x/w
top=30+7*np.sin(u*3.4+.5)-9*(u-.5)+2.6*line(70,1)+1.0*line(19,2)+.5*line(6,3)+.25*line(2.2,4)     # towards the students
foot=97-8*np.sin(u*2.7+.3)+15*(u-.5)+4*line(95,5)+1.7*line(27,6)+.8*line(8,7)+.35*line(2.4,8)    # on the water
Y=(np.arange(H)/E)[:,None]; bl=lambda a,s:cv2.GaussianBlur(a.astype('f4'),(0,0),s*E)
a_=np.clip((Y-top)*E+.5,0,1); b_=np.clip((foot-Y)*E+.5,0,1); al=a_*b_
pr=Image.new('RGB',(W,H),(255,250,240)); D=ImageDraw.Draw(pr,'RGBA'); R=25*E; ft=ImageFont.truetype(sys.argv[1],int(R*.34)); fn=ImageFont.truetype(sys.argv[2],int(R*.36)); ink=(244,203,166)
for y in (49,74):
    D.rectangle([0,(y-3.5)*E,7*E,(y+3.5)*E],fill=(43,35,88))
    for c,n in ((0,29),(1,60),(2,91)):
        n+=(y==74); X=20*E+c*R*5.6
        for i in range(-1,4):
            cx=X+R*(1.3+i*.95); cy=y*E
            if i<0: D.text((cx,cy),str(n),font=fn,fill=ink+(150,),anchor='mm'); continue
            D.ellipse([cx-R*.33,cy-R*.33,cx+R*.33,cy+R*.33],outline=ink+(160,),width=max(2,int(R*.045))); D.text((cx,cy),'กขคง'[i],font=ft,fill=ink+(150,),anchor='mm')
            if (y,c,i) in ((49,1,2),(74,0,0)):
                p=[]; 
                for j in range(19):
                    q=(j/18-.5)*.6; e=np.sqrt(.108-q*q)*(1 if j%2 else -1); t=-.6; p.append((cx+R*(e*np.cos(t)-q*np.sin(t)),cy+R*(e*np.sin(t)+q*np.cos(t))))
                D.line(p,fill=(91,86,102,120),width=int(R*.06),joint='curve')
rgb=np.asarray(pr).astype('f4')/255; grain=field(1.2,20)*.006+field(40,21)*.010; rgb=rgb*(1+grain[...,None])
# the torn edges: the print stops first, then the white inside of the paper, a little uneven
def edge(d,s,k):
    f=k+1.3*field(14,s)+.8*field(4,s+1)+.5*field(1.5,s+2); return np.clip((f-d)*E*.7+.5,0,1)[...,None],np.exp(-((d-f-.5)/.7)**2)[...,None]
for d,s,k in ((Y-top,30,2.6),(foot-Y,40,4.6)):
    m,g=edge(d,s,k); rgb=rgb*(1-.10*g*np.array([.6,.9,1.2])); rgb=rgb*(1-m)+np.array([1,.998,.99])*(1+.02*field(1.3,50))[...,None]*m
up=.38*bl(al,3.5)*(Y<60); s1=np.roll(al,int(3*E),0); s2=np.roll(al,int(9*E),0); dn=(1-(1-.34*bl(s1,1.8))*(1-.34*bl(s2,8)))*(Y>=60); sh=np.clip(up+dn,0,1)*np.clip((h-Y)/14,0,1)*np.clip(Y/8,0,1)
col=np.where((Y<60)[...,None],np.array([.18,.11,.10]),np.array([.02,.17,.36])); A=al+sh*(1-al); out=(rgb*al[...,None]+col*(sh*(1-al))[...,None])/np.maximum(A,1e-4)[...,None]
Image.fromarray((np.dstack([out,A])*255).clip(0,255).astype('u1')).save('/home/user/hamtercocol/web/public/home26/world/rip.webp',quality=84,alpha_quality=88,method=6); print(W,H,top.min(),top.max(),foot.min(),foot.max())
