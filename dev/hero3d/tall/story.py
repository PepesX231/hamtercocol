# Mo's whole story for the first screen of a phone (owner, 31 ธ.ค.: "ให้ชูคลิปของโมเป็นพิเศษ ... ให้คลิปเล่นจนจบเลย"): same length and same moments as mo.mp4, so the big window can go on with sound from where the first screen is.
# The picture follows Mo shot by shot (story.json: view = [from, left edge, stands still until, height of the cut, its top]; between two views without a cut it glides), stops above the old captions, and the captions are set again,
# two short lines at the lower left, clear of the one in the swim ring; a phone shows the middle .81 of the width and the upper .87 of the height. The game's level sign, which a tall cut would chop, is painted over with what is under it.
# node caps.js http://localhost:8791/hamtercocol/next/ caps; python3 story.py ../../../web/public/home26 caps 0 51 (and 51 102, 102 152.2 (before it goes black), at the same time; + wide for computers -> caps/wide-*.mp4 -> world/mo-story-l.mp4), then join the three caps/part-*.mp4 (ffmpeg -f concat -c copy) into world/mo-story-m.mp4
import cv2,numpy as np,subprocess,sys,json
R,CAPS=sys.argv[1:3];A,B=(float(sys.argv[3]),float(sys.argv[4])) if len(sys.argv)>4 else (0,999);WIDE='wide' in sys.argv;W,H=(1280,720) if WIDE else (750,900)
S=json.load(open('story.json'));V=S['view'];n=0
caps=[(a,b,cv2.imread(f'{CAPS}/{i}.png',-1).astype('f4')) for i,(a,b,s,*_) in enumerate(S['caps']) if not (WIDE and 'NEXT' in s)]
if WIDE:caps=[(a,b,cv2.resize(c,None,fx=.92,fy=.92,interpolation=cv2.INTER_AREA)) for a,b,c in caps]
def view(t):
    i=max(k for k,v in enumerate(V) if v[0]<=t+.001);v=V[i];g=lambda v:np.array([v[1],v[3] if len(v)>3 else 630,v[4] if len(v)>4 else 0],'f8')
    if len(v)>2 and v[2]<99 and t>v[2] and i+1<len(V):
        k=(t-v[2])/(V[i+1][0]-v[2]);k=k*k*(3-2*k);return g(v)*(1-k)+g(V[i+1])*k
    return g(v)
M={}
def mask(x0,x1,y,s=6):
    if (x0,x1,y) not in M:m=np.zeros((720,1280),'f4');m[:y-s,x0:x1]=1;M[x0,x1,y]=cv2.GaussianBlur(m,(0,0),4)[:y+s,...,None]
    return M[x0,x1,y]
def mirror(f,x0,x1,y=138): # leaves, posters, rain: the strip under the sign, upside down
    m=mask(x0,x1,y);k=len(m);g=np.concatenate([f[y:2*y][::-1],f[y:y+k-y]]);r=f.copy();r[:k]=(g*m+f[:k]*(1-m)).astype('u1');return r
def sky(f,x1,y): # open sky: grown in from its edges, so nothing shows twice
    m=mask(0,x1,y);k=len(m);s=cv2.resize(f[:200,:480],(60,25),interpolation=cv2.INTER_AREA);h=np.zeros((25,60),'u1');h[:(y+7)//8,:(x1+7)//8]=1
    g=cv2.resize(cv2.GaussianBlur(cv2.inpaint(s,h,5,cv2.INPAINT_TELEA),(0,0),1.2),(480,200),interpolation=cv2.INTER_CUBIC);r=f.copy();r[:k,:480]=(g[:k]*m[:,:480]+f[:k,:480]*(1-m[:,:480])).astype('u1');return r
rd=subprocess.Popen(['ffmpeg','-loglevel','error','-ss',str(A),'-i',f'{R}/mo.mp4','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
o=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-an','-c:v','libx264','-preset','medium','-crf','27','-maxrate',*(('1700k','-bufsize','3400k') if WIDE else ('1150k','-bufsize','2300k')),'-pix_fmt','yuv420p','-g','60','-movflags','+faststart',f'{CAPS}/{'wide' if WIDE else 'part'}-{A:03.0f}.mp4'],stdin=subprocess.PIPE)
if not WIDE:caps=[(a,b,c if c.shape[1]<=414 else cv2.resize(c,None,fx=414/c.shape[1],fy=414/c.shape[1],interpolation=cv2.INTER_AREA)) for a,b,c in caps] # clear of the swim ring
keep=[]
while True:
    d=rd.stdout.read(1280*720*3)
    if len(d)<1280*720*3:break
    t=A+n/30;n+=1
    if t>=B-.001:break
    f=np.frombuffer(d,'u1').reshape(720,1280,3)
    if 142<=t<144:keep.append(f)
    if 142<=t<148 and keep and not WIDE: # NEXT CHAPTER is as wide as the film: its last clean seconds run slower and the words are set again
        q=(t-142)/6*59;f=keep[min(int(q),len(keep)-1)] if len(keep)>q else keep[-1]
    for a,b,s,*q in S['mirror']:
        if a<=(min(t,143.8) if 142<=t<148 and not WIDE else t)<b:f=sky(f,*q) if s=='s' else mirror(f,0,400) if s=='l' else mirror(f,780,1280)
    if WIDE: # the water stands at .87 of the picture: everything moves down so the old captions are under it
        k,x,y=(.88,77,87) if t>=148 else (1,0,80) if 124<=t<128.4 or 144<=t<148 else (1,0,62);m=np.float32([[k,0,x],[0,k,y]])
    else:x,h,y=view(t);k=H/h;m=np.float32([[k,0,-x*k],[0,k,-y*k]])
    g=np.concatenate([np.repeat(f[30:31],110,0),f[:30][::-1],f]);m[1,2]-=140*k # room above the film: its first rows, then the last of them drawn out, so no title shows upside down
    r=cv2.warpAffine(g,m,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101)
    if not WIDE:r=cv2.addWeighted(r,1.3,cv2.GaussianBlur(r,(0,0),1.6),-.3,0)
    for a,b,c in caps:
        if a<=t<b:
            u=min(1,(t-a)/.14,(b-t)/.10+.01);ch,cw=c.shape[:2];X=(W-cw)//2 if WIDE else 84;Y=int((618 if WIDE else 752)-ch+(1-u)*10);al=c[...,3:]/255*u;p=r[Y:Y+ch,X:X+cw].astype('f4');r[Y:Y+ch,X:X+cw]=(p*(1-al)+c[...,:3]*al).astype('u1')
    o.stdin.write(r.tobytes())
o.stdin.close();o.wait()
