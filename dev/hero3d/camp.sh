#!/bin/bash
# The poster film of the game camp's card (owner, 3 ม.ค.: "เปลี่ยน Banner ให้ดีๆหน่อย"): the last shot of Save The (real)World by Pun, กร, อัด, ปลื้ม. The robot lifts its sword before the red gate;
# "สร้างเกม" hangs in the sky behind them (found by colour against a smooth sky). Writes web/public/home26/camp/poster{,-m}.{mp4,webp}: wide from 1240px, tall below.
# camp.sh <hero.mp4 of hamsterhub.co/pob-site/img/v> <realesr-general-x4v3.pth of github.com/xinntao/Real-ESRGAN v0.2.5.0> ; about 5 minutes. pip: onnx onnxruntime opencv-python-headless numpy
# The word itself: poster/word.js (needs the built site on :8791 for its font) makes poster/word-*.png; only run it again to change the word. Colours, places: poster/comp.py
set -e; H="$(realpath "$1")"; M="$(realpath "$2")"; D="$(cd "$(dirname "$0")" && pwd)"; O="$D/../../web/public/home26/camp"; T="$(mktemp -d)"; cd "$T"; mkdir in x4 up; cp "$D"/poster/* .; cp "$M" up/gen.pth
ffmpeg -v error -ss 5.50 -i "$H" in/%03d.png; python3 up.py $(ls in)
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1; for w in 0 1 2 3; do (F=$(seq $((2+w)) 4 58); python3 comp.py wide $F; python3 comp.py tall $F) & done; wait
# sword up, down, up again: the first and last picture are the same one, and the still one
python3 - <<'P'
up=list(range(58,30,-1))+list(range(30,58)); swing=list(range(58,1,-1))+list(range(3,59))
for v,s in (('wide',up+swing),('tall',swing)): open(f'{v}.txt','w').write(''.join(f"file 'c-{v}-{i:03d}.png'\nduration 0.033333\n" for i in s))
P
X="-c:v libx264 -preset veryslow -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart"; V="scale=out_color_matrix=bt709:out_range=tv,fps=30"
ffmpeg -v error -y -f concat -i wide.txt -vf "$V" $X -crf 24 "$O/poster.mp4" & ffmpeg -v error -y -f concat -i tall.txt -vf "$V" $X -crf 25 "$O/poster-m.mp4" &
ffmpeg -v error -y -i c-wide-058.png -c:v libwebp -quality 86 "$O/poster.webp" & ffmpeg -v error -y -i c-tall-058.png -c:v libwebp -quality 86 "$O/poster-m.webp" & wait
ls -l "$O"/poster*
