# relief.py : the real mountains of Thailand as a height picture, a colour picture and a land mask (out/). Heights: Terrain Tiles on AWS (terrarium, SRTM and others,
# free to use with credit: "Terrain Tiles, Mapzen / Tilezen"), provinces: map-app/data/thailand-provinces.geojson
import json,math,os,io,urllib.request,concurrent.futures as cf,numpy as np,cv2
Z=8;D=os.path.dirname(os.path.abspath(__file__));lon0,lon1,lat0,lat1=97.0,106.0,5.3,20.8;n=2**Z*256
X=lambda lo:(lo+180)/360*n
Y=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n
x0,x1,y0,y1=int(X(lon0)),int(X(lon1)),int(Y(lat1)),int(Y(lat0));tx=range(x0//256,x1//256+1);ty=range(y0//256,y1//256+1)
def tile(k):
    f=f'{D}/out/tiles/{k[0]}_{k[1]}.png'
    if not os.path.exists(f): open(f,'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{k[0]}/{k[1]}.png',timeout=20).read())
    a=cv2.imread(f).astype('f4');return k,a[...,2]*256+a[...,1]+a[...,0]/256-32768
big=np.zeros((len(ty)*256,len(tx)*256),'f4')
with cf.ThreadPoolExecutor(12) as p:
    for (i,j),a in p.map(tile,[(i,j) for i in tx for j in ty]): big[(j-ty[0])*256:(j-ty[0]+1)*256,(i-tx[0])*256:(i-tx[0]+1)*256]=a
h=big[y0-ty[0]*256:y1-ty[0]*256,x0-tx[0]*256:x1-tx[0]*256];H,W=h.shape;K=2
g=json.load(open(D+'/../../map-app/data/thailand-provinces.geojson'));mask=np.zeros((H*K,W*K),'u1');edge=mask.copy();cen={}
for f in g['features']:
    P=f['geometry']['coordinates'];P=[P] if f['geometry']['type']=='Polygon' else P;best=0
    for poly in P:
        r=np.array([((X(a[0])-x0)*K,(Y(a[1])-y0)*K) for a in poly[0]]);cv2.fillPoly(mask,[np.round(r*16).astype('i4')],255,cv2.LINE_AA,4);cv2.polylines(edge,[np.round(r*16).astype('i4')],True,255,1,cv2.LINE_AA,4)
        A=cv2.contourArea(r.astype('f4'))
        if A>best: best=A;m=cv2.moments(r.astype('f4'));cen[json.dumps(f['properties'],ensure_ascii=False)]=(m['m10']/m['m00']/K,m['m01']/m['m00']/K)
h=np.maximum(h,0);np.save(D+'/out/h.npy',h);cv2.imwrite(D+'/out/mask.png',mask);cv2.imwrite(D+'/out/edge.png',edge);json.dump(cen,open(D+'/out/centres.json','w'),ensure_ascii=False);print(W,H,h.max(),list(cen.items())[:2])
