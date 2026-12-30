# pics.py : one frame of every game, and the hamsters on their colours, for the screens in the room
import cv2,numpy as np,os,subprocess
D=os.path.dirname(os.path.abspath(__file__))+'/';A=D+'../../'
for k,f,t in(('main','web/public/home26/reslash.mp4',4),('a','web/public/home26/apocalypis.mp4',2),('b','img/afo-potato.mp4',4),('c','web/public/home26/tripora.mp4',1),('d','img/afo-lasthost.mp4',4)): subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',A+f,'-frames:v','1','-vf','scale=960:-2',D+f'out/s-{k}.png'],check=True)
for i,(n,c) in enumerate((('ham-cheer-hd',(40,120,245)),('ham-happy',(150,95,60)),('ham-jump',(60,170,240))),1):
    a=cv2.imread(A+f'img/{n}.webp',-1).astype('f4');h=430;a=cv2.resize(a,(round(a.shape[1]*h/a.shape[0]),h),interpolation=cv2.INTER_AREA);b=np.full((480,640,3),c,'f4');x=(640-a.shape[1])//2;m=a[...,3:]/255;b[50:480,max(x,0):max(x,0)+a.shape[1]]=(b[50:480,max(x,0):max(x,0)+a.shape[1]]*(1-m)+a[...,:3]*m);b[::3]*=.86;cv2.imwrite(D+f'out/ham{i}.png',b)
