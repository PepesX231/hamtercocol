#!/bin/sh
# the game camp's clip: python3 robot.py, four workers draw 150 pictures, ffmpeg makes web/public/home26/camp/robot.mp4 and its poster
cd "$(dirname "$0")" && python3 robot.py && rm -rf out/f && for a in 0 1 2 3; do node robot.js "$PWD/out/f" 150 $a 4 & done; wait
O=../../web/public/home26/camp; ffmpeg -v error -y -framerate 30 -i out/f/%03d.png -c:v libx264 -preset slower -crf 23 -pix_fmt yuv420p -an -movflags +faststart $O/robot.mp4
python3 -c "from PIL import Image;Image.open('out/f/046.png').convert('RGB').save('$O/robot.webp',quality=86,method=6)"; ls -la $O
