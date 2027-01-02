#!/bin/bash
# usage: bash reel.sh <width> <height> <crf> <out.mp4> <wide 1|0>    l: 960 722 27 works-l.mp4 1    m: 560 422 29 works-m.mp4 0    then the still: ffmpeg -ss .1 -i works-l.mp4 -frames:v 1 works-l.webp
# The film in the tear, four works that are understood at one look (owner, 3 ม.ค.: "บางอันดูไม่รู้เรื่อง เห็นไม่ตรงจุดที่ควรเห็น ไม่ชัด"):
# TripOra (the app, large, and the street it is used in), Beyond The Board (the chess game, its pieces in the middle of the fight), FloodLink (the device opened, its board and aerial), 5 Mins Till We Drown (the rescue boat).
# Only the upper middle of the film is seen: the note covers the left, the kids stand before the lower half. So every picture is placed, not cropped from its middle: what matters stands between .32 and .83 of the width and .2 and .55 of the height.
w=$1;h=$2;crf=$3;o=$4;wide=$5;I=$(cd "$(dirname "$0")/../../..";pwd);P=$I/map-app/projects;T=$(mktemp -d)
E="fps=24,setsar=1,format=yuv420p,settb=1/24"; L="eq=saturation=.94:contrast=.97"
# C <width of the picture in film widths> <left edge> <top edge>: the ground under the picture goes on to the foot of the film
C(){ local W=$((w*$1/100/2*2)); local H=$((W*9/16/2*2)); local X=$((w*$2/100)) Y=$((h*$3/100)); local R=$((h-H-Y+4)); [ $R -lt 2 ] && R=2; echo "scale=$W:$H:flags=lanczos,split[p][q];[q]crop=iw:ih*.05:0:ih*.95,scale=$W:$R,gblur=8:steps=2[g];[p]pad=$W:$((H+R)):0:0[pp];[pp][g]overlay=0:$((H-2)),scale=$W:$(((H+R)/2*2)),pad=$((W+2*w)):$((H+R+2*h)):$w:$h,crop=$w:$h:$((w-X)):$((h-Y)),$L,$E"; }
# the phone of TripOra's own recording, at the free spot, over the street of the same seconds
ph=$((h*56/100/2*2)); pw=$((ph*291/624/2*2)); r=$((pw*9/100)); if [ "$wide" = 1 ]; then px=$((w*33/100)); py=$((h*205/1000)); else px=$((w*62/100)); py=$((h*19/100)); fi
python3 - $pw $ph $r $T <<'PY'
import sys; from PIL import Image, ImageDraw, ImageFilter
w,h,r=map(int,sys.argv[1:4]); S=4; m=Image.new('L',(w*S,h*S)); ImageDraw.Draw(m).rounded_rectangle((0,0,w*S-1,h*S-1),r*S,fill=255); m=m.resize((w,h)); m.save(sys.argv[4]+'/m.png')
B=24; s=Image.new('L',(w+2*B,h+2*B)); s.paste(m,(B,B)); s=s.filter(ImageFilter.GaussianBlur(9)).point(lambda v:int(v*.55)); z=Image.new('RGBA',s.size,(20,20,40,255)); z.putalpha(s); z.save(sys.argv[4]+'/s.png')
PY
trip(){ ffmpeg -v error -y -ss $1 -t $2 -i $P/tripora/video.mp4 -loop 1 -t $2 -i $T/m.png -loop 1 -t $2 -i $T/s.png -filter_complex "[0]split[a][b];[a]crop=iw*.72:ih*.83:0:0,scale=$w:$h:force_original_aspect_ratio=increase:flags=lanczos,crop=$w:$h:0:0,$L,fps=24[bg];[b]crop=291:624:941:51,scale=$pw:$ph:flags=lanczos,fps=24[f];[1]fps=24,format=gray[m];[f][m]alphamerge[p];[bg][2]overlay=$((px-24)):$((py-16)):shortest=1[x];[x][p]overlay=$px:$py:shortest=1,$E" -an -c:v libx264 -crf 8 -preset veryfast $3; }
cut(){ ffmpeg -v error -y -ss $2 -t $3 -i $1 -filter_complex "$4" -an -c:v libx264 -crf 8 -preset veryfast $5; }
trip 55.6 2.5 $T/1.mp4 & trip 55.25 0.4 $T/5.mp4 &
if [ "$wide" = 1 ]; then B="$(C 118 -2 0)"; F="$(C 130 -30 0)"; else B="$(C 130 0 0)"; F="$(C 130 -26 0)"; fi
cut ${BTB:?the film btb.mp4 of hamsterhub.co/pob-site/img/v} 2.6 2.1 "$B" $T/2.mp4 &
cut $P/floodlink/video.mp4 80.2 2.5 "$F" $T/3.mp4 &
cut $P/5-mins-till-we-drown/video.mp4 102.4 2.4 "$(C 110 -4 4)" $T/4.mp4 & wait
X="xfade=slideleft:duration=0.35:offset="
ffmpeg -v error -y -i $T/1.mp4 -i $T/2.mp4 -i $T/3.mp4 -i $T/4.mp4 -i $T/5.mp4 -filter_complex "[0][1]${X}2.1[a];[a][2]${X}3.85[b];[b][3]${X}5.95[c];[c][4]${X}7.95,trim=0:8.3[v]" -map "[v]" -an -pix_fmt yuv420p -c:v libx264 -preset slow -crf $crf -profile:v main -movflags +faststart -g 48 $o; rm -r $T
