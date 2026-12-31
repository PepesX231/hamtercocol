# ตัดฉากหลังของรูปบูธ (img/win-booth.webp) เป็น web/public/home26/world/booth-{l,m}.webp ไม่แก้คนหรือเกมในรูป
import numpy as np,cv2
im=cv2.imread('/home/user/hamtercocol/img/win-booth.webp').astype('f4');G=lambda n:cv2.imread(f'b-{n}.png',0).astype('f4')/255
a=np.maximum(G('birefnet-general-lite'),0);i=G('isnet-general-use')
def poly(*P):
    m=np.zeros(im.shape[:2],'u1');cv2.fillPoly(m,[np.array(P)*16],255,cv2.LINE_AA,4);return m.astype('f4')/255
head=i*poly((1200,395),(1130,400),(1096,416),(1074,440),(1064,468),(1062,492),(1070,512),(1066,545),(1072,585),(1090,620),(1120,680),(1200,680));a=np.maximum(a,head)
for P in [[(128,0),(527,100),(548,612),(560,830),(420,870),(262,960),(205,930),(180,760),(150,640),(135,330)],[(412,616),(600,602),(612,797),(540,815),(560,870),(428,850)],[(247,795),(400,765),(435,905),(600,930),(600,1043),(270,1043)],[(240,960),(430,845),(555,815),(600,815),(660,815),(700,845),(835,845),(835,1043),(270,1043)]]:a=np.maximum(a,poly(*P))
# his back runs out of the photo at x=0: a slightly round edge there, so that it does not end as a ruler line when the picture stands inside the page
y=np.arange(1043);e=np.interp(y,[0,600,640,700,800,900,1043],[0,0,6,3,2,7,16]);e=cv2.GaussianBlur(e.astype('f4')[:,None],(1,81),0)[:,0]
x=np.arange(1200)[None,:];b=np.clip(x-e[:,None]+.5,0,1);b[:560]=1;cut=a*b
d=np.dstack([im,cut*255]).clip(0,255).astype('u1');cv2.imwrite('booth-l.png',d)
cv2.imwrite('booth.png',np.dstack([im,a*255]).clip(0,255).astype('u1'))
c=im*a[...,None]+np.array([60,201,255])*(1-a[...,None]);cv2.imwrite('booth-y.jpg',c)

from PIL import Image
Image.open('booth-l.png').save('booth-l.webp',quality=86,alpha_quality=95,method=6)
q=Image.open('booth.png');q.resize((980,852),Image.LANCZOS).save('booth-m.webp',quality=80,alpha_quality=90,method=6)
