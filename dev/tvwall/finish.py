# finish.py wide|tall : camera haze on the room, then out to web/public/home26/tv as webp (room keeps its holes)
import cv2,sys,os,numpy as np
D=os.path.dirname(os.path.abspath(__file__))+'/';T=D+'../../web/public/home26/tv/';v=sys.argv[1];n='-tall' if v=='tall' else ''
a=cv2.imread(D+f'out/{v}-base.png',-1).astype('f4')/255;c,al=a[...,:3],a[...,3:];b=np.clip(c*al-.42,0,1);k=a.shape[1]/2560;g=sum(cv2.GaussianBlur(b,(0,0),s*k)*w for s,w in((6,.22),(30,.26),(110,.34)));c=1-(1-c)*(1-np.clip(g,0,1));c=c+(np.random.default_rng(1).random(c.shape[:2])[...,None]-.5)/255*2
cv2.imwrite(T+f'room{n}.webp',(np.concatenate([c,al],2)*255).clip(0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,84])
s=cv2.imread(D+f'out/{v}-spill.png').astype('f4');s=cv2.resize(s,(a.shape[1]//2,a.shape[0]//2),interpolation=cv2.INTER_CUBIC);h=s.shape[0];f=int(h*(.862 if v=='wide' else .925));fl=cv2.GaussianBlur(s,(0,0),h*.014);t=np.clip((np.arange(h)-f)/(h*.02),0,1)[:,None,None];s=cv2.GaussianBlur(s,(0,0),.9)*(1-t)+fl*t
s=np.clip((s-5)*1.15,0,235);cv2.imwrite(T+f'spill{n}.webp',s.astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,78]) # in the colours of the room: the page multiplies it with the colour of the clip
