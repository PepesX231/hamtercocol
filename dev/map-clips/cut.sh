#!/bin/sh
# Five silent seconds of each work for the card that opens over its province (MapStage.tsx, lib/pins.ts). Real recordings of the students, the liveliest part. usage: sh dev/map-clips/cut.sh (from the root)
O=web/public/home26/map; P=map-app/projects
c() { # name file start [crop]
  ffmpeg -v error -ss $3 -t 5 -i "$2" -an -vf "${4:+$4,}scale=600:338:force_original_aspect_ratio=increase:flags=lanczos,crop=600:338,fps=24" -c:v libx264 -profile:v main -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart -y $O/$1.mp4 </dev/null; }
p() { c $1 $P/$1/video.mp4 $2 "$3" & N=$((N+1)); [ $((N%4)) = 0 ] && wait; }
c apocalypse-building web/public/home26/apocalypis.mp4 ${APO:-0.5}
c re-slash $P/re-slash/video.mp4 ${SLA:-20}
p chiang-rai-to-kmitl 24.5; p slop-slayer 46; p stories-unfold 92; p iot-startup 30
p tripora 42; p potato-game 47; p project-none-x 30 "crop=iw*.72:ih*.78:iw*.06:ih*.12"; p the-last-host 1.5
p 7-kuen-suad 24; p fog-fear-of-guilt 31; p giggles-map 16; p growa 56; p neurostep 46; p durian-sniffer 30
p notify-me-my-air 101; p floodlink 24; p easytax 2; p vegapod 27; p teto-relay 85; p slap-shot 59
p ham-class 2; p lamp-tag 79; p make-a-railway 35; p 5-mins-till-we-drown 103; p drain-guard 36; p medical-flow-network 26
p third-eye 55; c trust-me-im-an-engineer $P/trust-me-im-an-engineer/video.mp4 0; c heatshield $P/heatshield/video.mp4 33 "crop=iw:iw*.565:0:ih*.28"; wait

# RoomRun (ป้อง): two seconds of the controllers, three of the game that is played by running on the spot; the browser's bars are cropped away
ffmpeg -v error -y -ss 37 -t 2 -i $P/roomrun/video.mp4 -ss 66 -t 3 -i $P/roomrun/video.mp4 -filter_complex "[0]scale=600:338,fps=24,setsar=1[a];[1]crop=iw:ih*.86:0:ih*.1,scale=600:338:force_original_aspect_ratio=increase,crop=600:338,fps=24,setsar=1[b];[a][b]concat=n=2[v]" -map "[v]" -an -c:v libx264 -profile:v main -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart $O/roomrun.mp4

# the five that had only a still until 3 ม.ค. ("ให้เล่นคลิปอัตโนมัติด้วยถ้ามี"): the seconds where the thing itself is seen working
p ecogreen 41; p kepmud 45.2; p pakkeng 69; p respira 62; p ban-penguin 29.2; wait
