#!/bin/bash
# The film of the camp banner (Camps.tsx; owner, 3 ม.ค.: the first one "ขยับแค่ยกมือขึ้นลง", then two equal boxes felt strange): two trailers of games by our own students side by side in one film, behind two words that never move; Camps.tsx cuts two leaning cards out of it. poster/film.py has the scenes, poster/duo.py puts them together.
# Writes web/public/home26/camp/duo{,-m}.{mp4,webp}: wide from 700px, tall below. The first and the last picture of a film are the still one.
# camp.sh <hero.mp4 of hamsterhub.co/pob-site/img/v> <realesr-general-x4v3.pth of github.com/xinntao/Real-ESRGAN v0.2.5.0> ; about 25 minutes, nearly all of it making 200 pictures sharper. pip: onnx onnxruntime opencv-python-headless numpy
# The words: poster/word.js (needs the built site on :8791 for its font) makes poster/word-*.png. hero-f.png, hero-s.png: the two heroes cut out by rembg (birefnet-general-lite).
set -e; H="$(realpath "$1")"; M="$(realpath "$2")"; D="$(cd "$(dirname "$0")" && pwd)"; O="$D/../../web/public/home26/camp"; P="$D/../../map-app/projects"; T="$(mktemp -d)"; cd "$T"; mkdir in x4 up lh o; cp "$D"/poster/* .; cp "$M" up/gen.pth; F="ffmpeg -v error -y"
$F -ss 5.50 -i "$H" in/%03d.png; $F -i "$H" -vf "select='between(n,0,54)'" -vsync 0 in/a%03d.png; $F -i "$H" -vf "select='between(n,92,136)'" -vsync 0 in/b%03d.png # Save The (real)World: the gate, the walk round the robot, the arena
$F -ss 50.95 -t 1.1 -i $P/slap-shot/video.mp4 in/s%03d.png; $F -ss 106 -t .95 -i $P/slap-shot/video.mp4 in/t%03d.png; L=$P/the-last-host/video.mp4
$F -ss 6 -t 2.6 -i $L lh/r%03d.png; $F -ss 11.5 -t .1 -i $L lh/f%d.png; $F -ss 16.5 -t .1 -i $L lh/s%d.png; cp lh/f1.png lh/s1.png in/
python3 up.py $(ls in); export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
for w in 0 1 2 3; do (for c in wide tall; do python3 duo.py $c $w 4; done) & done; wait
python3 page.py "$O"; bash pack.sh "$O"
