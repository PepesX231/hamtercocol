# กระดาษคำตอบที่ฉีกออก (หน้าแรก)
ทำ `web/public/home26/world/burst-{l,m}.webp` กับ `scrap-*.webp` กระดาษเป็นแผ่น 3D จริงที่ม้วนออก มีแสงกับเงา (three.js) ไม่ใช่ภาพเจน ข้างในคือรูปถ่ายจริงทั้งใบ ไม่ไดคัทคน
1. โฟลเดอร์นี้ + `npm i three@0.170` แล้วเปิด `python3 -m http.server 8810`
2. ภาพที่ต้องมี: `photo.png` = `img/win-booth.webp` ทั้งใบ; `t-res2.png` = `web/public/home26/world/reslash.webp` ตัด (120,20,600,327); `t-tri2.png` = `img/afo-tripora.webp` ตัด (560,20,1280,481); `t-idin.png` = `img/win-idin.webp` ตัด (250,60,850,444); `t-apoc.png` = `img/h26-apocalypis.webp` ตัด (230,0,850,397)
3. `node bake.js 1.5 burst`
4. `node bake.js 2 's21=["t-res2.png",200,128,31,3,0.5,0.5,1.0,0.1]' 's22=["t-tri2.png",200,128,32,-3,0.5,0.5,1.0,0.1]' 's23=["t-idin.png",200,128,33,3,0.5,0.5,1.0,0.1]' 's24=["t-apoc.png",200,128,34,-3,0.5,0.5,1.0,0.1]'` และแผ่นโน้ต `'s15=[0,540,225,23,1.3]'`
5. `python3 mix.py`
