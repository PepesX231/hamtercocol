# The film inside the figures of 2026 (Story2026.tsx). Every figure is a window of its own: one kid at a time, framed for a tall shape, and the four change one after another
# on the beat (2, 0, 2, 6) like a strip being pulled through. Source = the plain landscape reel cut from the team's clip:
#   git show a7f74be:web/public/home26/y26/reel.mp4 > reel0.mp4 && python3 reel.py reel0.mp4 ../../web/public/home26/y26
# Writes reel.mp4 (four windows in a row) and reel-m.mp4 (two and two, for phones).
import cv2,numpy as np,subprocess,sys
src,out=sys.argv[1:3];PW,PH,FPS,BEAT=330,528,30,15;HOLD=4*BEAT;WHIP=8
# first frame, last frame, middle of the subject across (0..1), zoom, middle down
A=(650,684,.36,1.,.5);B=(612,632,.79,1.12,.36);C=(393,405,.86,1.12,.55);D=(350,382,.46,1.,.5);E=(296,309,.21,1.12,.40);F=(528,541,.43,1.08,.4)
G=(180,212,.62,1.22,.55);H=(562,598,.20,1.1,.45);I=(432,466,.60,1.,.5);J=(252,280,.68,1.1,.42);K=(702,736,.63,1.5,.42);L=(507,517,.45,1.05,.45)
ORDER=[A,B,D,C, G,H,E,I, F,J,L,K];ORDER+=[B,D,C,A, H,E,I,G, J,L,K,F]
cap=cv2.VideoCapture(src);V=[]
while True:
    ok,f=cap.read()
    if not ok:break
    V.append(f)
h,w=V[0].shape[:2]
def grade(i):
    x=i.astype('f4')/255;x=x+(x-x*x*(3-2*x))*-.35;g=x.mean(2,keepdims=True);return ((g+(x-g)*1.12).clip(0,1)*255).astype('u1')
def shot(s,t): # t = frames since it came in; it goes on drawing nearer, slowly
    a,b,cx,z,cy=s;u=t/HOLD;p=min(a+t*.5,b);z*=1.0+.07*u+.10*max(0,1-t/14)**3;ch=h/z;cw=ch*PW/PH;x=np.clip(cx*w-cw/2,0,w-cw);y=np.clip(cy*h-ch/2,0,h-ch)
    m=np.array([[PW/cw,0,-x*PW/cw],[0,PH/ch,-y*PH/ch]],'f4');i=int(p);f=p-i;one=lambda n:cv2.warpAffine(V[n],m,(PW,PH),flags=cv2.INTER_CUBIC if z>1.2 else cv2.INTER_AREA)
    r=one(i);return grade(cv2.addWeighted(r,1-f,one(min(i+1,b)),f,0) if f else r)
N=len(ORDER)*BEAT
def window(p,n): # the slot that holds window p at frame n
    k=(n//BEAT);k-=(k-p)%4;t=n-k*BEAT;s=ORDER[k%len(ORDER)]
    if t>=WHIP:return shot(s,t)
    e=1-(1-(t+1)/WHIP)**3;q=ORDER[(k-4)%len(ORDER)];d=1 if p%2 else -1;o=int(round(PH*e));strip=np.vstack([shot(s,t),shot(q,HOLD+t)] if d>0 else [shot(q,HOLD+t),shot(s,t)])
    y=PH-o if d>0 else o;v=strip[y:y+PH];b=int(46*(1-e)**1.2)|1;return cv2.blur(v,(1,b)) if b>1 else v
def pipe(name,W,H,crf):return subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','slow','-crf',str(crf),'-pix_fmt','yuv420p','-g','60','-movflags','+faststart',f'{out}/{name}'],stdin=subprocess.PIPE)
a,b=pipe('reel.mp4',PW*4,PH,25),pipe('reel-m.mp4',PW*2,PH*2,28)
for n in range(N):
    q=[window(p,n) for p in range(4)];a.stdin.write(np.hstack(q).tobytes());b.stdin.write(np.vstack([np.hstack(q[:2]),np.hstack(q[2:])]).tobytes())
for p in(a,b):p.stdin.close();p.wait()
