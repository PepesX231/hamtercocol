w=$1;h=$2;crf=$3;o=$4;I=/home/user/hamtercocol
# crop = gravity of each picture so that what matters stands between the boy on the left and the one who stands
C(){ echo "fps=24,scale=-2:$((h*$1/100)):flags=lanczos,crop=$w:$h:(iw-$w)*$2:(ih-$h)*$3,setsar=1,eq=saturation=0.78:contrast=0.9:brightness=0.02,format=yuv420p,settb=1/24"; }
R=$I/img/reel.mp4
ffmpeg -v error -y -ss 8.6 -t 2.2 -i $R -ss 2.95 -t 2.4 -i $I/img/clip-slash.mp4 -ss 0.95 -t 1.6 -i $I/img/afo-potato.mp4 -ss 6 -t 1.9 -i $R -ss 8.6 -t 0.4 -i $R \
-filter_complex "[0]$(C 102 .5 .6)[a];[1]$(C 104 .25 1)[b];[2]setpts=1.65*PTS,$(C 108 .5 .35)[d];[3]setpts=1.4*PTS,$(C 108 .4 .2)[e];[4]$(C 102 .5 .6)[f];[a][b]xfade=slideleft:duration=0.35:offset=1.8[1x];[1x][d]xfade=slideleft:duration=0.35:offset=3.8[2x];[2x][e]xfade=slideleft:duration=0.35:offset=6.0[3x];[3x][f]xfade=slideleft:duration=0.35:offset=8.25,trim=0:8.6[v]" -map "[v]" -an -pix_fmt yuv420p -c:v libx264 -preset slow -crf $crf -profile:v main -movflags +faststart -g 48 $o
