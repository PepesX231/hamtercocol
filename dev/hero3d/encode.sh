#!/bin/sh
# frames in out/wide and out/tall -> the clips and their first pictures
cd "$(dirname "$0")"; O=../../web/public/home26/world; mkdir -p $O
for n in wide tall; do
  ffmpeg -v error -y -framerate 24 -i out/$n/%03d.png -c:v libx264 -preset slow -crf 21 -g 96 -pix_fmt yuv420p -movflags +faststart $O/$n.mp4
  ffmpeg -v error -y -i out/$n/000.png -c:v libwebp -quality 86 $O/$n.webp
done
