# bands of bake.js -> cropped webp in web/public/home26/map/still + web/lib/mapStill.ts (places in % of the map's own box). usage: python3 dev/map-still/pack.py <folder>
import json,sys,os
from PIL import Image
S=sys.argv[1];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');O=R+'/web/public/home26/map/still';os.makedirs(O,exist_ok=True)
box=lambda m:m.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
n=json.load(open(S+'/names.json'))['412'];full=Image.open(S+'/full-412.png').convert('RGBA');k=full.width/n['w'];X0,Y0,X1,Y1=box(full);W,H=X1-X0,Y1-Y0;bands=[]
for i in range(8):
    m=Image.open(f'{S}/band-{i}.png').convert('RGBA');a,b,c,d=box(m);m.crop((a,b,c,d)).save(f'{O}/{i}.webp',quality=88,alpha_quality=95,method=6);bands.append([round(v,2) for v in ((a-X0)/W*100,(b-Y0)/H*100,(c-a)/W*100,(d-b)/H*100)])
names=[[q['t'].replace('\n',' ').strip(),round((q['x']*k-X0)/W*100,2),round((q['y']*k-Y0)/H*100,2),q['s'],q['id']] for q in n['names']]
open(R+'/web/lib/mapStill.ts','w').write('// written by dev/map-still/pack.py: the phone\'s picture of the map. bands = left, top, width, height in %%; names = words, x, y in %%, size in px, id of the sign in the live map\nexport const RATIO = %.4f;\nexport const BANDS: number[][] = %s;\nexport const NAMES: [string, number, number, number, string][] = %s;\n'%(W/H,json.dumps(bands),json.dumps(names,ensure_ascii=False)))
print(full.size,k,W/H,sum(os.path.getsize(f'{O}/{i}.webp') for i in range(8)),[q[:4] for q in names])
