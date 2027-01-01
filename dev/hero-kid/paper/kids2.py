# the students, their table, screen and game, cut from the real photo img/win-booth.webp (only the hall and the banner behind them are taken away); a white paper edge round them, like a picture cut out by hand
import numpy as np,cv2
R='/home/user/hamtercocol/';D=R+'dev/hero-kid/';im=cv2.imread(R+'img/win-booth.webp').astype('f4');G=lambda n:cv2.imread(D+f'b-{n}.png',0).astype('f4')/255
def poly(*P):
    m=np.zeros(im.shape[:2],'u1');cv2.fillPoly(m,[np.array(P)*16],255,cv2.LINE_AA,4);return m.astype('f4')/255
a=G('birefnet-general-lite');a=np.maximum(a,G('isnet-general-use')*poly((1200,395),(1130,400),(1096,416),(1074,440),(1064,468),(1062,492),(1070,512),(1066,545),(1072,585),(1090,620),(1120,680),(1200,680)))
for P in [[(412,616),(600,602),(612,797),(540,815),(560,870),(428,850)],                       # screen
          [(247,795),(400,765),(435,905),(600,930),(600,1043),(200,1043),(262,960)],            # laptop
          [(240,960),(430,845),(480,848),(480,832),(518,826),(520,852),(560,846),(600,830),(660,840),(700,845),(835,845),(835,1043),(200,1043)],  # table, and all that is under it
          [(820,842),(918,846),(905,885),(890,930),(880,975),(850,1000),(820,1000)]]:a=np.maximum(a,poly(*P)) # the trousers of the one who stands: they were cut off before
a=np.maximum(a,cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5)))*poly((440,820),(1200,820),(1200,1043),(440,1043)))
k=np.dstack([im/255,a]).clip(0,1);k=cv2.resize(k,(1500,1304),interpolation=cv2.INTER_LANCZOS4).clip(0,1)
e=cv2.copyMakeBorder((k[...,3]>.5).astype('u1'),0,0,40,40,cv2.BORDER_REPLICATE);e=cv2.morphologyEx(e,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(25,25)));r=cv2.getStructuringElement(2,(27,27));e=cv2.GaussianBlur(cv2.dilate(e,r).astype('f4'),(0,0),7);e=np.clip((e-.5)*7+.5,0,1)[:,40:-40]
A=np.maximum(e,k[...,3]);c=k[...,:3]*k[...,3:]+np.array([.955,.985,1.])*(1-k[...,3:])
np.save('kids.npy',np.dstack([c,A]).astype('f4'));g=c*A[...,None]+np.array([.75,.45,.1])*(1-A[...,None]);cv2.imwrite('kids-see.png',(g*255).clip(0,255).astype('u1'))
