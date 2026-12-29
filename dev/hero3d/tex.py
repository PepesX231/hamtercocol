from PIL import Image
import sys,numpy as np
W='../../web/public/home26/world/'
a=np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((2400,1091),Image.LANCZOS)).astype('f4')/255;h=a.shape[0];y=(np.arange(h)+.5)/h
sea=np.clip((y-.7495)/.0015,0,1)[:,None,None];d=np.clip((y-.75)/.25,0,1)[:,None,None]
deep=a*np.array([.62,.82,1.0])*(1-.22*d);m=deep.mean((0,1),keepdims=True);deep=m*0+deep*.88+np.array([.05,.20,.42])*.12
near=1-np.exp(-d*9);a=a*(1-sea)+(a*(1-near)+deep*near)*sea
z=(.60*np.exp(-((y-.7505)/np.where(y<.7505,.030,.012))**2))[:,None,None];a=a*(1-z)+np.array([.86,.92,.97])*z   # sea haze hides the hard horizon
a+=np.random.default_rng(1).normal(0,.004,a.shape)
Image.fromarray((np.clip(a,0,1)*255).astype('u1')).save(W+'sky.webp',quality=82,method=6)
p=Image.open(W+'sky.webp');p.crop((750,0,1650,1091)).resize((900,1091)).save(W+'sky-s.webp',quality=76,method=6)
for i,k in ((1,5),(2,14)):
    a=Image.open(f'c{k}.png');a=a.crop(a.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox());a.thumbnail((760,760),Image.LANCZOS);a.save(W+f'cloud-{i}.webp',quality=80,method=6);print(a.size)
