# The first screen's films for phones, cut for a tall picture from the largest files there are (web/public/home26), so nothing is blown up or cut in half:
# python3 tall.py ../../../web/public/home26   ->  world/{mo-now,reslash,tripora}-m.mp4, 750 x 900
import cv2,numpy as np,subprocess,sys
R=sys.argv[1];W,H,CW=750,900,600
def out(n):return subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-an','-c:v','libx264','-preset','slow','-crf','25','-maxrate','2600k','-bufsize','4000k','-pix_fmt','yuv420p','-g','30','-movflags','+faststart',f'{R}/world/{n}-m.mp4'],stdin=subprocess.PIPE)
def frames(f,a,b):
    q=subprocess.Popen(['ffmpeg','-loglevel','error','-ss',str(a),'-t',str(b-a),'-i',f'{R}/{f}','-vf','fps=30,scale=1280:720:flags=lanczos','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
    while len(d:=q.stdout.read(1280*720*3))==1280*720*3:yield np.frombuffer(d,'u1').reshape(720,1280,3)
def cut(f,x,cw=CW):
    m=np.float32([[W/cw,0,-x*W/cw],[0,W/cw,0]]);r=cv2.warpAffine(f,m,(W,H),flags=cv2.INTER_LANCZOS4);b=cv2.GaussianBlur(r,(0,0),1.6);return cv2.addWeighted(r,1.45,b,-.45,0)
# Mo: right of the game's level sign, in front of the faculty and then with the friends
p=out('mo-now')
for a,b in((103.95,106.6),(109.2,112.6)):
    for f in frames('mo.mp4',a,b):p.stdin.write(cut(f,376).tobytes())
p.stdin.close();p.wait()
p=out('reslash')
for f in frames('world/reslash-l.mp4',0,4.9):p.stdin.write(cut(f,340).tobytes())
p.stdin.close();p.wait()
# TripOra: the kids fill the picture and the whole app stands small beside them (in the wide film it stands at the far right).
# The frame is 510 wide and ends above the subtitles and left of that app
X0,Y0,X1,Y1=943,49,1231,670;K=.70;w,h=int((X1-X0)*K),int((Y1-Y0)*K);ox,oy=W-w-24,158
m=np.zeros((h*4,w*4),'u1');r=int(20*K*4);cv2.rectangle(m,(r,0),(w*4-r,h*4),255,-1);cv2.rectangle(m,(0,r),(w*4,h*4-r),255,-1)
for c in((r,r),(w*4-r,r),(r,h*4-r),(w*4-r,h*4-r)):cv2.circle(m,c,r,255,-1)
m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)/255.
sh=np.zeros((H,W),'f4');sh[oy+10:oy+10+h,ox:ox+w]=m;sh=cv2.GaussianBlur(sh,(0,0),16)[...,None]*.45
p=out('tripora');ease=lambda a,b,t:(lambda k:k*k*(3-2*k))(np.clip((t-a)/(b-a),0,1));prev=None;cutat=None
for n,f in enumerate(frames('tripora.mp4',0,8)):
    t=n/30;g=cv2.resize(f[:,:900],(64,36)).astype('f4')
    if prev is not None and t>4 and cutat is None and abs(g-prev).mean()>22:cutat=t;print('scene cut',t)
    prev=g;x=416-270*ease(4.,4.9,t) if cutat is None else 416
    c=cut(f,x,510).astype('f4');c*=1-sh;a=cv2.resize(f[Y0:Y1,X0:X1],(w,h),interpolation=cv2.INTER_AREA);c[oy:oy+h,ox:ox+w]=c[oy:oy+h,ox:ox+w]*(1-m[...,None])+a*m[...,None];p.stdin.write(c.clip(0,255).astype('u1').tobytes())
p.stdin.close();p.wait()
