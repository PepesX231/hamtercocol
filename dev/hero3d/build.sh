#!/bin/sh
# Pictures of the first screen of home2026 (the scene itself is web/components/home26/pool.ts). Run inside this folder.
# 1. sky and water maps. python3 needs numpy, scipy, opencv, Pillow.
for a in "8 3.6 10" "3 3.3 10" "14 1.5 12" "21 1.2 12" "5 2.6 10"; do set -- $a   # real clouds: density volumes lit by a sun
  python3 -c "from clouds import *; c,A=cloud($1,1600,800,HT=$2,towers=$3); save(c,A,'c$1.png')"; done
python3 assets.py
# 2. mascots and things: drawn by FLUX.2 klein 4B (Apache 2.0, 4 steps, guidance 1) from prompts.json; "style" = the owner's seal picture,
#    mascots = img/ham-jump, ham-cheer-hd, ham-grad-hd. Any picture maker works: plain green background, then
#    python3 key.py picture.png ../../web/public/home26/world/ham-sun.webp 700   (thing-game also needs the word "hole" at the end)
#    Two faces of one mascot (fly/tumble, star/sleepy, sun/sun2) are cut with the same box, so they can be swapped while it moves.
#    The two fliers also go through pinch.py: pinch() makes hands and feet tiny, key.py cuts, ink() gives them the same plum outline as the sunbather.
#    thing-tcas.webp = drawn buoy + the real TCAS logo: python3 flag.py buoy.webp ../../web/public/home26/world/thing-tcas.webp
# 3. after a new build of the site: node still.js, then save still-wide/tall.png as still-wide/tall.webp (shown before the scene runs and without WebGL)
