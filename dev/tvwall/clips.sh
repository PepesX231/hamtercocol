#!/bin/sh
# clips.sh : small, silent loops of the five games for the small televisions (the big one plays the full clips)
cd "$(dirname "$0")/../.."; T=web/public/home26/tv; mkdir -p $T
m() { ffmpeg -v error -y -ss $3 -t 6 -i $2 -an -vf "fps=15,scale=448:-2,setsar=1" -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 30 -preset veryslow -movflags +faststart $T/$1.mp4; ffmpeg -v error -y -i $T/$1.mp4 -frames:v 1 -c:v libwebp -quality 74 $T/$1.webp; }
m reslash web/public/home26/reslash.mp4 1 & m apocalypis web/public/home26/apocalypis.mp4 1 & m potato img/afo-potato.mp4 3 & m tripora web/public/home26/tripora.mp4 0 & m lasthost img/afo-lasthost.mp4 3 & wait
