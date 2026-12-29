#!/bin/sh
# Rebuilds the pictures of the first screen of home2026. Run inside this folder. PY = a Python with bpy 5.3 (pip install bpy); python3 needs numpy, scipy, opencv, Pillow.
PY=${PY:-python3}
for a in "8 3.6 10" "3 3.3 10" "14 1.5 12" "21 1.2 12" "5 2.6 10"; do set -- $a   # real clouds: density volumes lit by a sun
  python3 -c "from clouds import *; c,A=cloud($1,1600,800,HT=$2,towers=$3); save(c,A,'c$1.png')"; done
python3 back.py                                   # sky + clouds down to the horizon
$PY sea.py 32 .9 back_full.png                    # the sea in front of it, reflecting it (Cycles, ~8 min on 4 cores)
$PY objects.py '{"what":"clock","s":60,"r":800,"out":"clock.png"}'   # 3D alarm clock + flat mascot card
$PY objects.py '{"what":"plane","s":60,"r":900,"out":"plane.png"}'   # 3D paper plane + flat mascot card
python3 tex.py back_full.png                      # sky.webp, sky-s.webp, cloud-1/2.webp
python3 - <<'P'
from PIL import Image
for n,w in (('clock',480),('plane',820)):
    a=Image.open(n+'.png').convert('RGBA');a=a.crop(a.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox());a.thumbnail((w,2000));a.save('../../web/public/home26/world/'+n+'.webp',quality=84,method=6)
P
