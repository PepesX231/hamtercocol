#!/bin/sh
# Rebuilds the pictures of the first screen of home2026 (the scene itself is web/components/home26/pool.ts). Run inside this folder.
# PY = a Python with bpy 5.3 (pip install bpy); python3 needs numpy, scipy, opencv, Pillow; node needs playwright and the site on :8791.
PY=${PY:-python3}
for a in "8 3.6 10" "3 3.3 10" "14 1.5 12" "21 1.2 12" "5 2.6 10"; do set -- $a   # real clouds: density volumes lit by a sun
  python3 -c "from clouds import *; c,A=cloud($1,1600,800,HT=$2,towers=$3); save(c,A,'c$1.png')"; done
node mask.js; python3 ctext.py wide; python3 ctext.py tall                         # the headline made of cloud
for a in "ring 32 900 ring" "ringmask 4 900 ringmask" "raft 32 900 raft" "plane 32 800 plane0"; do set -- $a
  $PY floats.py "{\"what\":\"$1\",\"s\":$2,\"r\":$3,\"out\":\"$4.png\"}"; done
python3 assets.py        # sky, water maps, floats, mascots -> web/public/home26/world
# after a new build of the site: node still.js, then save still-wide/tall.png as still-wide/tall.webp (shown before the scene runs and without WebGL)
