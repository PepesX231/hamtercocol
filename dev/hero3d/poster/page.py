# camp/roblox-page.webp, the picture of /start/roblox/ (lib/pathway.ts): the key picture of film.py without the word. Runs in the same folder as film.py (camp.sh). page.py <folder for the picture>
import sys,cv2,film
im,_=film.key(1,1,'wide'); cv2.imwrite(sys.argv[1]+'/roblox-page.webp',(im.clip(0,1)*255).round().astype('u1')[210:930,380:1240],[cv2.IMWRITE_WEBP_QUALITY,88])
