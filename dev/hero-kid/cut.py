# ตัดพื้นหลังรูปไอดิน (img/win-idin.webp) เป็น web/public/home26/world/idin-{l,m}.webp ไม่แก้หน้าหรือตัวคน; old.npy = ช่องใสของ img/h26-idin-cut.webp เลื่อนลง 60px, new.npy = rembg isnet-general-use
import numpy as np,cv2
im=cv2.imread('/home/user/hamtercocol/img/win-idin.webp').astype('f4');o=np.load('old.npy');n=np.load('new.npy')
ob=(o>.5).astype('u1');K=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
ob=cv2.morphologyEx(ob,cv2.MORPH_OPEN,K(2))
near=cv2.GaussianBlur(cv2.dilate(ob,K(5)).astype('f4'),(0,0),1.6);core=cv2.GaussianBlur(cv2.erode(ob,K(3)).astype('f4'),(0,0),1.4)
smooth=cv2.GaussianBlur(ob.astype('f4'),(0,0),2.6);smooth=np.clip((smooth-.5)/.34+.45,0,1)   # old edge without its steps, 0.5px in
a=smooth.copy()
# head: the hair and face edge from the matte
h=np.zeros_like(a);h[60:450,370:720]=1;h=cv2.GaussianBlur(h,(0,0),6);hd=np.maximum(np.clip((n-.12)/.8,0,1)*near,core);a=a*(1-h)+hd*h
# the certificate: straight sides
g=cv2.cvtColor(im.astype('u1'),cv2.COLOR_BGR2GRAY)
np.save('a3.npy',a)
def show(a,name,y0,y1,x0,x1,z):
    c=im*a[...,None]+np.array([60,201,255])*(1-a[...,None]);cv2.imwrite(name,cv2.resize(c[y0:y1,x0:x1],None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC))
show(a,'z1.png',40,460,280,760,2);show(a,'z2.png',680,1100,480,960,2)
cv2.imwrite('z3.png',cv2.resize(im[680:1100,480:960],None,fx=2,fy=2))
show(a,'z4.png',330,480,0,480,2)
yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]].astype('f4')
def under(px,py,x0,x1):
    global a
    e=np.interp(np.arange(a.shape[1]),px,py)[None,:];m=np.clip(yy-e+.5,0,1);w=(xx>=x0)&(xx<=x1)&(yy<e+4)&(yy>e-15);a=np.where(w,np.where(m>=1,np.maximum(a,1),a*m*(m>0)+0*a),a)
under([526,540,925,940],[731,728.5,738.5,747],531,934)
under([0,75,150,225,298],[371,367.5,364.8,364,367.5],0,297)
q,l,st,_c=cv2.connectedComponentsWithStats((a>.05).astype('u1'));a=a*(l==1+np.argmax(st[1:,4]))
# the light-blue room light along the edge: colour of the edge taken from just inside
inn=(cv2.erode((a>.98).astype('u1'),K(2))).astype('f4');b1=cv2.GaussianBlur(im*inn[...,None],(0,0),3);w1=cv2.GaussianBlur(inn,(0,0),3)[...,None]
fill=b1/np.maximum(w1,1e-3);t=(1-inn)[...,None]*(w1>.02);hd2=np.zeros_like(a);hd2[60:700,280:760]=1;t=t*hd2[...,None];im=im*(1-t)+fill*t
rgba=np.dstack([im,a*255]).clip(0,255).astype('u1')[56:1206]
cv2.imwrite('idin.png',rgba);print(rgba.shape)
show(a,'z1.png',40,460,280,760,2);show(a,'z2.png',680,1100,480,960,2);show(a,'z4.png',330,750,0,480,2)
from PIL import Image
I=Image.open('idin.png');I.save('idin-l.webp',quality=88,alpha_quality=95,method=6);J=I.resize((820,int(I.size[1]*820/960)),Image.LANCZOS);J.save('idin-m.webp',quality=82,alpha_quality=90,method=6)
