# Flat drawings as SVG (เก้น, 3 ม.ค.: "เปลี่ยนภาพเป็น SVG จะกินน้อยกว่า"): pip install vtracer. Only for drawings with flat colours: photos and the university seals come out wrong or larger, so those stay webp / avif.
import vtracer
from PIL import Image
for a,b in (('img/cs-uni.webp','web/public/home26/shelf/own.svg'),('img/h26-back.webp','web/public/home26/back.svg')):
    i=Image.open(a).convert('RGBA');i.save('/tmp/t.png');vtracer.convert_file('/tmp/t.png',b,vtracer.Config(path_precision=1,filter_speckle=3,color_precision=5,layer_difference=24))
    s=open(b).read().replace('<svg ','<svg viewBox="0 0 %d %d" '%i.size,1);open(b,'w').write(s)
