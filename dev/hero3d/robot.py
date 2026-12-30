# robot.py : pictures for the game camp's clip (robot.html draws the clip). robot-frame4x.webp = hero.mp4 of the AI Battlefield page, frame 14, crop x96..660
# y130..540, four times larger with Real-ESRGAN x4plus. robot-mask.png = isnet-general-use cut of the frame. Writes out/{robot,plate,soft}.png
import cv2,numpy as np,os
os.makedirs('out',exist_ok=True);K=4;X0,Y0,X1,Y1=96,130,660,540
a=cv2.imread('robot-frame4x.webp').astype('f4');H,W=540,960;m=np.zeros((H,W),'f4');m[:,150:800]=cv2.imread('robot-mask.png',0)/255.
poly=lambda P:cv2.fillPoly(np.zeros((H*4,W*4),'u1'),[np.array(P)*4],255)
half=lambda M:cv2.resize(M,(W,H),interpolation=cv2.INTER_AREA)/255.
sword=half(poly([(109,495),(130,486),(180,472),(220,455),(265,438),(300,428),(330,415),(346,408),(352,432),(336,440),(310,449),(290,457),(250,474),(205,496),(175,510),(157,518),(135,515),(118,508)]))
gap=half(poly([(404,466),(424,447),(470,445),(488,470),(501,480),(512,508),(522,545),(404,545),(420,505),(414,484)]))
m[:,:328]=0;m*=1-gap;m=np.clip((m-.35)/.45,0,1);m=np.maximum(m,sword)
n,l,s,_=cv2.connectedComponentsWithStats((m>.3).astype('u1'));m*=cv2.dilate((l==1+s[1:,4].argmax()).astype('u1'),np.ones((3,3)))
m=cv2.resize(m[Y0:Y1,X0:X1],(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC);m=cv2.GaussianBlur(m,(0,0),2.4).clip(0,1);m=np.clip((m-.42)/.3,0,1)
x=(a/255).clip(0,1);g=x.mean(2,keepdims=True);red=cv2.GaussianBlur(((x[...,2]-x[...,:2].max(2))>.16).astype('f4'),(0,0),1.5)[...,None]
steel=g+(x-g)*.30;x=steel*(1-red)+x*1.2*red;x=x**1.30*1.55
y=np.linspace(0,1,x.shape[0])[:,None,None];x*=1-.5*np.clip((y-.75)/.25,0,1)
cv2.imwrite('out/robot.png',np.dstack([x.clip(0,1)*255,m*255]).astype('u1'))
# the gate behind it, out of focus: the robot is filled from its surroundings first
b=(a/255).clip(0,1);w=1-cv2.dilate(m,np.ones((41,41)));p=b*w[...,None];f,ww=p*0,w*0
for r in(20,60,160): 
    u=cv2.GaussianBlur(p,(0,0),r);v=cv2.GaussianBlur(w,(0,0),r);k=np.clip(1-ww,0,1)*np.clip(v*4,0,1);f+=(u/np.maximum(v,1e-3)[...,None])*k[...,None];ww+=k
p=b*w[...,None]+f/np.maximum(ww,1e-3)[...,None]*(1-w[...,None]);p=cv2.GaussianBlur(p,(0,0),13);cv2.imwrite('out/plate.png',cv2.resize((p.clip(0,1)*255).astype('u1'),None,fx=.4,fy=.4))
# how near the robot is, at three reaches: the fire follows it
P=300;big=cv2.copyMakeBorder(m,P,P,P,P,cv2.BORDER_CONSTANT);big[-P:]=big[-P-1];o=np.dstack([cv2.GaussianBlur(big,(0,0),r) for r in(150,60,18)]);cv2.imwrite('out/soft.png',cv2.resize((o.clip(0,1)*255).astype('u1'),None,fx=.4,fy=.4));print(a.shape,o.shape)
