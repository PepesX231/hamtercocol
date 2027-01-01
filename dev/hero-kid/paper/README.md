# กระดาษคำตอบที่ฉีกออก (หน้าแรก)
ทำ `web/public/home26/world/burst-{l,m}.webp`, `scrap-*.webp` และ `works-{l,m}.mp4` กระดาษเป็นแผ่น 3D จริงที่ม้วนออก มีแสงกับเงา (three.js) ไม่ใช่ภาพเจน รูตรงกลางโปร่งใส คลิปเล่นอยู่ข้างหลัง
1. โฟลเดอร์นี้ + `npm i three@0.170` แล้วเปิด `python3 -m http.server 8810`
2. `node bake.js 1.5 front` = กระดาษกับเงา (front.png)
3. `python3 kids2.py` = ไดคัทน้องๆ จาก `img/win-booth.webp` ด้วยหน้ากาก `../b-*.png` (เก็บกางเกงและของใต้โต๊ะจริงไว้ครบ) ได้ kids.npy
4. `python3 mix.py` = รวมเป็น burst-l/m.webp และเขียน clip.json (ค่า `HOLE` ใน Premiere.tsx)
5. คลิป: `bash reel.sh 960 722 26 works-l.mp4` และ `bash reel.sh 560 422 27 works-m.mp4` (Eugation Strike, RE//SLASH, Apocalypis, Potatogame, Apocalypis) ตอนจบต่อกับตอนต้นพอดี ภาพนิ่ง works-l/m.webp = เฟรมแรก
