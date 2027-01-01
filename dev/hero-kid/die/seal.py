# The three seniors of the first screen with a larger seal (owner, 1 ม.ค.: "หน้าแรก ให้ logo มหาลัย ใหญ่หน่อย"): the cut pictures of die.py as they were in 2385ac0, the seal of the shelf laid over the small one.
import io,os,subprocess,numpy as np,cv2
from PIL import Image
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/'; W='web/public/home26/'
for n,s,cx,cy,r,ew in (('kmitl','kmitl',222,352,122,1.),('chula','cu',246,392,136,.93),('ku','ku',186,362,128,1.)):
    b=Image.open(io.BytesIO(subprocess.check_output(['git','-C',R,'show',f'2385ac0:{W}world/die-{n}.webp']))).convert('RGBA'); P=60
    c=Image.new('RGBA',(b.width+2*P,b.height+2*P+20)); c.paste(b,(P,P)); H,Q=c.height,c.width; y,x=np.mgrid[0:H,0:Q]; d=np.hypot(x-cx-P,y-cy-P)
    disc=np.clip(r+9-d,0,1); sh=.34*cv2.GaussianBlur(np.roll(disc,(7,4),(0,1)).astype('f4'),(0,0),6)
    for a,col in ((sh*(1-disc),(51,30,20)),(disc,(255,252,245))): c.alpha_composite(Image.fromarray(np.dstack([np.full((H,Q),v) for v in col]+[a*255]).round().astype('u1')))
    e=Image.open(R+W+f'shelf/{s}.webp').convert('RGBA'); k=2*r*ew/max(e.size); e=e.resize((round(e.width*k),round(e.height*k)),Image.LANCZOS); c.alpha_composite(e,(round(cx+P-e.width/2),round(cy+P-e.height/2)))
    x0,y0,x1,y1=c.getbbox(); c=c.crop((x0,y0,x1,y1)); c.save(R+W+f'world/die-{n}.webp',quality=88,alpha_quality=92,method=6)
    print(n,b.size,c.size,'w x',round(c.width/b.width,3),'mid shift',round((x0+x1)/2-P-b.width/2,1)/b.width,round((y0+y1)/2-P-b.height/2,1)/b.width)
