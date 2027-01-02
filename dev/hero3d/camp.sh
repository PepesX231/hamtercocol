#!/bin/bash
# The film of the game camp's card (owner, 3 ม.ค.: "เปลี่ยนรูปหน่อย สร้างเกม 2 สัปดาห์"): the robot at the red gate, then the same game being played. Save The (real)World by Pun, กร, อัด, ปลื้ม.
# camp.sh <hero.mp4 of hamsterhub.co/pob-site/img/v> ; writes web/public/home26/camp/gate{,-m}.mp4 and gate.webp
O="$(cd "$(dirname "$0")/../.." && pwd)/web/public/home26/camp"
V="crop=740:540:110:0,unsharp=5:5:.35"
ffmpeg -v error -y -i "$1" -an -vf "$V,fps=30" -c:v libx264 -preset veryslow -crf 27 -pix_fmt yuv420p -movflags +faststart "$O/gate.mp4" &
ffmpeg -v error -y -i "$1" -an -vf "$V,scale=540:394,fps=24" -c:v libx264 -preset veryslow -crf 29 -pix_fmt yuv420p -movflags +faststart "$O/gate-m.mp4" &
ffmpeg -v error -y -ss 0.02 -i "$1" -frames:v 1 -vf "$V" -c:v libwebp -quality 80 "$O/gate.webp" & wait
ls -l "$O"/gate*
