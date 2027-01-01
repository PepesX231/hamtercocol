# กระดาษคำตอบที่ฉีกออก (หน้าแรก)
ทำ `web/public/home26/world/burst-{l,m}.webp`, `scrap-*.webp` และ `works-{l,m}.mp4` กระดาษเป็นแผ่น 3D จริงที่ม้วนออก มีแสงกับเงา (three.js) ไม่ใช่ภาพเจน รูตรงกลางโปร่งใส คลิปเล่นอยู่ข้างหลัง
1. โฟลเดอร์นี้ + `npm i three@0.170` แล้วเปิด `python3 -m http.server 8810`
2. `node bake.js 1.5 front` = กระดาษกับเงา (front.png)
3. `python3 kids2.py` = ไดคัทน้องๆ จาก `img/win-booth.webp` ด้วยหน้ากาก `../b-*.png` (เก็บกางเกงและของใต้โต๊ะจริงไว้ครบ) ได้ kids.npy
4. `python3 mix.py` = รวมเป็น burst-l/m.webp และเขียน clip.json (ค่า `HOLE` ใน Premiere.tsx)
5. คลิป: `bash reel.sh 960 722 25 works-l.mp4` และ `bash reel.sh 560 422 26 works-m.mp4` (Eugation Strike, RE//SLASH, Potatogame, Apocalypis สีลดลงเล็กน้อยไม่ให้แย่งพาดหัว) ตอนจบต่อกับตอนต้นพอดี ภาพนิ่ง works-l/m.webp = เฟรมแรก
6. รูปคนกับสถานที่: ตัดรูปจาก `img/` เป็น p-*.png แล้ว `node bake.js 2 's31=["p-stage.png",300,206,41,4,0.5,0.5,1.0,0.2]' 's33=["p-class.png",320,186,43,4,0.5,0.5,1.0,0.16]' 's34=["p-iot.png",230,164,44,-4,0.5,0.5,1.0,0.2]' 's35=["p-camp.png",230,176,45,4,0.5,0.5,1.0,0.2]'` ตัวสุดท้ายคือความเบี้ยวของมุม (น้อย = ไม่ตัดโดนคน) แล้วตัดขอบใสเป็น scrap-{stage,class,iot,camp}.webp
