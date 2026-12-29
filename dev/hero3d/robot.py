# robot.py frame.png mask.png out.webp : the camp card's robot. frame = hero.mp4 of the AI Battlefield page, frame 14 (low camera); mask = isnet-general-use cut of it
import sys,cv2,numpy as np
from PIL import Image
a=cv2.imread(sys.argv[1]).astype('f4');H,W=a.shape[:2];m=np.zeros((H,W),'f4');m[:,150:800]=cv2.imread(sys.argv[2],0)/255.
poly=lambda P:cv2.fillPoly(np.zeros((H*4,W*4),'u1'),[np.array(P)*4],255)
half=lambda M:cv2.resize(M,(W,H),interpolation=cv2.INTER_AREA)/255.
sword=half(poly([(109,495),(130,486),(180,472),(220,455),(265,438),(300,428),(330,415),(346,408),(352,432),(336,440),(310,449),(290,457),(250,474),(205,496),(175,510),(157,518),(135,515),(118,508)]))
gap=half(poly([(404,466),(424,447),(470,445),(488,470),(501,480),(512,508),(522,545),(404,545),(420,505),(414,484)]))
m[:,:328]=0;m*=1-gap;m=np.clip((m-.35)/.45,0,1);m=np.maximum(m,sword)
n,l,s,_=cv2.connectedComponentsWithStats((m>.3).astype('u1'));m*=cv2.dilate((l==1+s[1:,4].argmax()).astype('u1'),np.ones((3,3)))
K=2;a=cv2.resize(a,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4).clip(0,255);m=cv2.GaussianBlur(cv2.resize(m,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC),(0,0),1).clip(0,1);m=np.clip((m-.3)/.55,0,1)
a+=.7*(a-cv2.GaussianBlur(a,(0,0),2.2));x=(a/255).clip(0,1);g=x.mean(2,keepdims=True);red=((x[...,2]-x[...,:2].max(2))>.16)[...,None]*1.
x=np.where(red>0,x*1.15,g+(x-g)*.35);x=x**1.25*1.45;x*=np.array([1.04,1.,1.0])              # steel, the lamp and the blade stay red
e=np.clip(m-cv2.GaussianBlur(np.roll(m,(5,-9),(0,1)),(0,0),5),0,1)[...,None]*m[...,None];x+=e*np.array([.10,.22,.95])*.9     # red light from behind, right side
y=np.linspace(0,1,H*K)[:,None,None];x*=1-.55*np.clip((y-.72)/.28,0,1)
o=np.dstack([x[...,::-1].clip(0,1)*255,m*255]).astype('u1');im=Image.fromarray(o).crop((100*K,150*K,640*K,540*K));im.save(sys.argv[3],quality=88,method=6);print(im.size)
