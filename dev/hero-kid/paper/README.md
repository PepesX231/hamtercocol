# กระดาษคำตอบที่ฉีกออก (หน้าแรก)
ทำ `web/public/home26/world/burst-{l,m}.webp` กับ `scrap-*.webp` กระดาษเป็นแผ่น 3D จริงที่ม้วนออก มีแสงกับเงา (three.js) ไม่ใช่ภาพเจน
1. โฟลเดอร์นี้ + `npm i three@0.170`, คัดลอก `img/h26-w{2,3,8}.webp` กับ `booth-l.png` (จาก `../booth.py`) มาไว้ด้วยกัน แล้วเปิด `python3 -m http.server 8810`
2. `node bake.js 1.5 burst` , `node bake.js 1.5 front` , `node bake.js 2 's1=["h26-w2.webp",250,170,1,9,0.6,0.46,1.0]' 's2=["h26-w3.webp",170,200,2,-8,0.5,0.55,1.15]' 's3=["h26-w8.webp",230,150,3,8]' 's5=[null,130,110,5,16]' 's6=[null,90,100,6,-18]'`
3. `python3 mix.py` รวมเป็นไฟล์เดียว
