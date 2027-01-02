w=$1;h=$2;crf=$3;o=$4;I=$(cd "$(dirname "$0")/../../..";pwd)
# The film in the tear: a web map (Giggles Map), a game (RE//SLASH), a machine (the two controllers of RoomRun), an app used in the street (TripOra). One game of four (เก้น, 3 ม.ค.: "ดูเน้นเกมมากไป"). Captions and faces in bubbles are left out by the first crop.
# crop = gravity of each picture so that what matters stands between the boy on the left and the one who stands
C(){ echo "$4fps=24,scale=-2:$((h*$1/100)):flags=lanczos,crop=$w:$h:(iw-$w)*$2:(ih-$h)*$3,setsar=1,eq=saturation=0.86:contrast=0.94:brightness=0.01,format=yuv420p,settb=1/24"; }
P=$I/map-app/projects; G="crop=iw*.78:ih*.84:iw*.2:ih*.1,"
ffmpeg -v error -y -ss 16.55 -t 2.3 -i $P/giggles-map/video.mp4 -ss 2.95 -t 2.4 -i $I/img/clip-slash.mp4 -ss 36.5 -t 2.7 -i $P/roomrun/video.mp4 -ss 59.4 -t 2.7 -i $P/tripora/video.mp4 -ss 16.2 -t 0.35 -i $P/giggles-map/video.mp4 \
-filter_complex "[0]$(C 102 1 .4 "$G")[a];[1]$(C 104 .25 1)[b];[2]$(C 100 .3 .4)[d];[3]$(C 102 .5 .4 "crop=iw*.62:ih*.83:iw*.38:0,")[e];[4]$(C 102 1 .4 "$G")[f];[a][b]xfade=slideleft:duration=0.35:offset=1.8[1x];[1x][d]xfade=slideleft:duration=0.35:offset=3.8[2x];[2x][e]xfade=slideleft:duration=0.35:offset=6.0[3x];[3x][f]xfade=slideleft:duration=0.35:offset=8.25,trim=0:8.6[v]" -map "[v]" -an -pix_fmt yuv420p -c:v libx264 -preset slow -crf $crf -profile:v main -movflags +faststart -g 48 $o
