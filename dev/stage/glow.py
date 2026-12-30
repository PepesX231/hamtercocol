# glow.py in out : the haze and shine a camera adds
import cv2,sys,numpy as np
a=cv2.imread(sys.argv[1]).astype('f4')/255;b=np.clip(a-.45,0,1);g=sum(cv2.GaussianBlur(b,(0,0),s)*w for s,w in((5,.30),(22,.32),(90,.42)));o=1-(1-a)*(1-np.clip(g,0,1));cv2.imwrite(sys.argv[2],(o*255).clip(0,255).astype('u1'))
