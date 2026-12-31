# The film inside the figures of 2026 (Story2026.tsx): Mo's story. Every figure is a window of its own, framed for a tall shape, and the four change one after another like a strip
# being pulled through. The four windows are the four parts of his story: before / in the camps / the falls / where he got to.
#   python3 reel.py ../../web/public/home26/mo.mp4 ../../web/public/home26/y26
# Writes reel.mp4 (four windows in a row), reel-m.mp4 (two and two, for phones) and the still faces a1..d2.webp under them.
import cv2,numpy as np,subprocess,sys
src,out=sys.argv[1:3];PW,PH,FPS,BEAT=330,528,30,15;HOLD=4*BEAT;WHIP=8
# seconds from, to, middle across, top, height (in the 1280 x 720 film): clear of the game's level sign and of the captions
ORDER=[(4.55,6.4,486,108,466),(28.05,28.9,640,205,430),(77.6,78.7,640,30,540),(111.05,112.4,640,80,560),
       (10.05,10.95,590,40,535),(29.9,32.8,500,118,446),(52.1,52.95,620,130,560),(97.05,97.85,680,60,620),
       (13.55,14.4,640,115,560),(37.4,40.6,545,118,446),(75.05,76.45,600,50,522),(90.05,90.65,640,100,472),
       (19.05,19.75,480,150,560),(43.25,43.95,545,118,446),(59.05,60.1,560,20,560),(122.2,123.9,480,112,470)]
cap=cv2.VideoCapture(src);V={};n=0;need={i for s in ORDER for i in range(int(s[0]*30),int(s[1]*30)+1)}
while cap.grab():
    if n in need:V[n]=cap.retrieve()[1]
    n+=1
h,w=720,1280
def grade(i):
    x=i.astype('f4')/255;x=x+(x-x*x*(3-2*x))*-.35;g=x.mean(2,keepdims=True);return ((g+(x-g)*1.12).clip(0,1)*255).astype('u1')
def shot(s,t): # t = frames since it came in; it goes on drawing nearer, slowly
    a,b,cx,y,ch=s;a=int(a*30);b=int(b*30);u=t/HOLD;p=min(a+t*min(1,(b-a)/(HOLD+WHIP)),b);z=1.0+.07*u+.10*max(0,1-t/14)**3;y+=ch*(1-1/z)/2;ch/=z;cw=ch*PW/PH;x=np.clip(cx-cw/2,0,w-cw)
    m=np.array([[PW/cw,0,-x*PW/cw],[0,PH/ch,-y*PH/ch]],'f4');i=int(p);f=p-i;one=lambda n:cv2.warpAffine(V[n],m,(PW,PH),flags=cv2.INTER_CUBIC)
    r=one(i);return grade(cv2.addWeighted(r,1-f,one(min(i+1,b)),f,0) if f else r)
N=len(ORDER)*BEAT
def window(p,n): # the slot that holds window p at frame n
    k=(n//BEAT);k-=(k-p)%4;t=n-k*BEAT;s=ORDER[k%len(ORDER)]
    if t>=WHIP:return shot(s,t)
    e=1-(1-(t+1)/WHIP)**3;q=ORDER[(k-4)%len(ORDER)];d=1 if p%2 else -1;o=int(round(PH*e));strip=np.vstack([shot(s,t),shot(q,HOLD+t)] if d>0 else [shot(q,HOLD+t),shot(s,t)])
    y=PH-o if d>0 else o;v=strip[y:y+PH];b=int(46*(1-e)**1.2)|1;return cv2.blur(v,(1,b)) if b>1 else v
def pipe(name,W,H,crf):return subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','slow','-crf',str(crf),'-pix_fmt','yuv420p','-g','60','-movflags','+faststart',f'{out}/{name}'],stdin=subprocess.PIPE)
for i,s in enumerate(ORDER[:8]):cv2.imwrite(f'{out}/{"abcd"[i%4]}{i//4+1}.webp',cv2.resize(shot(s,20),(480,768),interpolation=cv2.INTER_CUBIC),[cv2.IMWRITE_WEBP_QUALITY,80])
a,b=pipe('reel.mp4',PW*4,PH,25),pipe('reel-m.mp4',PW*2,PH*2,28)
for n in range(N):
    q=[window(p,n) for p in range(4)];a.stdin.write(np.hstack(q).tobytes());b.stdin.write(np.vstack([np.hstack(q[:2]),np.hstack(q[2:])]).tobytes())
for p in(a,b):p.stdin.close();p.wait()
