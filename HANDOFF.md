# Hamster Hub website: handoff (28 พ.ย. 2569)

For the next person or Claude taking over. Read all of it before changing anything. The owner is strict about look and copy, and many ideas have already been tried and rejected (section 8).

## รอบล่าสุด (1 ม.ค. ค่ำ เจ้าของสั่ง)
- ปุ่มหน้าแรกเหลือปุ่มเดียว ลอยบนน้ำกลางล่างของจอแรก (`.hs-do` อยู่นอก `.hs` เพราะทะเลวาดทับ .hs) ปุ่ม "ดูคลิป" ออกแล้ว ลายข้อสอบจางลง (Exam.tsx `a *= .6`)
- หัวข้อจอนอน `--f` .078h / 4.2vw (กว้างราวครึ่งจอ เทียบ apple.com) มือถือจัดกลาง ให้รูปเป็นพระเอก; น้ำจอแรก = น้ำใสไล่ไปเข้ม มีแดดระยิบ ขอบฟองนุ่ม ห้ามวาดคลื่นเป็นชั้นๆ (เจ้าของไม่เอา); น้ำสองข้างต่ำ เอ่อขึ้นเฉพาะตรงปุ่ม ท่วมเหนือหัวปุ่มราว 20px (box[0] ใน Sea.tsx) น้ำใสทับโต๊ะทั้งคอมและมือถือ; ปุ่ม = มองจากบน มีฟองรอบ เงาอยู่ใต้น้ำ ไม่มีสันหนาด้านล่าง; ปุ่มต้องมีน้ำรอบตัว ไม่อัดในแถบ; รูปข้างๆ ห้ามโดนเส้นน้ำตัด
- **มือถือลื่น (1 ม.ค.)**: canvas ทุกอันถูกส่งเข้าการ์ดจอใหม่ทุกเฟรมแม้เลื่อนพ้นแล้ว ห้ามทิ้ง canvas ที่วาดครั้งเดียวไว้บนมือถือ ให้แปลงเป็นภาพด้วย `still.ts` (ทะเล แผนที่ ลายข้อสอบ แบนเนอร์วันเด็ก) วัดต้องวัดที่ 3x + cpu 4x: เดิม 14-28 เฟรม ตอนนี้ 47-61 (ฉากจบ 32-50) แบนเนอร์วันเด็กบนมือถือวาดครั้งเดียว (`banner.js` RM รวม pointer:coarse)
- **หน้าแรกบนมือถือ (1 ม.ค. เจ้าของสั่ง)**: ไม่มีรูปแปะรอบรอยฉีก รูปใหญ่ขยับขึ้นชิดข้อความ น้ำกับหัวข้อวันเด็กโผล่ข้างล่าง (คอมกับแท็บเล็ตยังมีรูปแปะ); ของที่ขยับตลอดหยุดเมื่อพ้นจอ (`data-away`) คลิป 2026 โหลดเมื่อใกล้ถึง
- **ตรามหาลัยบนปกต้องใหญ่สุดและอยู่บนสุด** (เจ้าของ 1 ม.ค.) ไม่มีกล่องข้อความ คนจางเข้าสีปก แถวปกวิ่งเลยขอบจอทั้งสองข้าง
- **เมนู (เจ้าของ 1 ม.ค.)**: Projects · About · HamsQuest · Activity · เข้าสู่ระบบ (`Menu.tsx`) ทุกคำมีแอนิเมชันตอนชี้ของตัวเอง (`bar.css`) ห้ามถอด
- **หน้าแรก**: ประโยคเล็กอยู่เหนือหัวข้อแบบ apple.com; ไม่มีแถบดำซ้าย; ตรามหาลัยใหญ่ (`dev/hero-kid/die/seal.py`)
- **มือถือร้อน (1 ม.ค.)**: วางทิ้งไว้ 20 วิ ทุกอย่างที่ขยับไม่หยุดพักเอง (`doze.ts`, `html[data-doze]`), แผนที่หยุดวาดหลัง 8 วิที่ไม่มีใครแตะ (`hook.rest` ใน MapStage.tsx); ของใหม่ที่ขยับตลอดต้องเข้ากติกานี้
- **พาดหัวปัจจุบัน (เจ้าของเขียนเอง 1 ม.ค.)**: "อนาคตไม่ได้อยู่แค่ในข้อสอบ" (บรรทัดเล็กข้างบน "ที่นี่ไม่ได้สอนให้ท่องจำเพื่ออนาคต แต่ให้สร้างมันขึ้นมาเอง" เขาเขียนเองทั้งคู่ แทน "ห้องสอบ") แทน "เด็กไทยเก่งกว่า ที่ข้อสอบวัดได้" ทุกที่ที่เอกสารนี้ยังพูดถึงอันเก่า
- **รูปรอบรอยฉีก (1 ม.ค.)**: เหลือ 7 รูป (เกมตามรอย KMITL, DealerHub, ลาดกระบัง, ทีมชนะ, ไอดิน, จุฬาฯ, เกษตร) ตรามหาลัยไม่มีวงขาวรอง (`seal.py`); ของที่เล็กจนอ่านไม่ออกห้ามกลับมา
- **รอบ 1 ม.ค. (8 ข้อของเจ้าของ)**: ตัวโหลดรอของหน้าแรกจริง (`__hhHold` ใน lib/loader.ts + Premiere.tsx: รูป ฟอนต์ เฟรมแรกของคลิป และทะเล `hh:sea`; เกิน 5 วิปล่อย) กระดาษเริ่มฉีกตอนตัวโหลดเปิด (`hh:opening`). ป้าย "Hamster Hub คือที่ของ" เกาะขอบรอยฉีกซ้าย ห้ามกลับไปกลางคลิป. ตั๋ววันเด็กมีสองปุ่ม (วาดใน banner.html ลิงก์จริงทับใน EventTicket `.hh-spot`). หน้าต่างคลิป 2026 เห็นสองคลิปเสมอ (NewYear.tsx). ปลาโดนตัดเพราะกรอบ `.hh-shoal` จบก่อนน้ำ. การ์ดบนแผนที่เล่นคลิป 5 วิของผลงาน เฉพาะตอนชี้ เรียงผลงานเด่นก่อนใน lib/pins.ts ตัดด้วย dev/map-clips/cut.sh. เรือในตั๋วบนมือถือเคยหายถ้ารูปมาช้า: banner.js ตั้ง `data-drawn` ก่อนค่อยแปลงเป็นรูป.
- **ยังไม่ชัด**: ผู้ทำ Apocalypis Building: ข้อมูลแผนที่ว่ามิกกี้ (กทม.) แต่รายชื่อทีมว่าฟาร์ การ์ดจึงไม่ใส่ชื่อ.
- **พาดหัวเป็นน้ำ (เจ้าของสั่ง 2 ม.ค.)**: ทุก 7.5 วิ `web/components/home26/wave.ts` (WebGL เฉพาะกรอบพาดหัว 5 วิ แล้วซ่อน). ตัวหนังสืออยู่นิ่งและคม สิ่งที่ขยับคือน้ำกับเส้นแสงข้างใน และแสงรอบที่หายใจ. ไม่ผ่านมาแล้วสองแบบ: แสงเลื่อนผ่านบนลายนิ่ง ("แข็งไป ไม่มีชีวิตชีวา") และตัวหนังสือย้วยเป็นคลื่นมีหยดน้ำ ("ไม่ได้อยากให้เป็น wave"). มือถือ: มีแต่พาดหัว ไม่มีบรรทัดเล็กข้างบน (เจ้าของสั่งลบ 2 ม.ค.) และไม่มีเส้นขีดใต้. คอมกับแท็บเล็ตยังมีบรรทัดเล็ก.
- **แผนที่โหลดไว้ก่อน (เจ้าของสั่ง 2 ม.ค.)**: สร้างหลังหน้าโหลด แล้วค้างรอ (`data-wait` บน iframe) เลื่อนถึงครึ่งจอค่อยสั่งตก (`__hhMap.land()`). แก้ใน map-app/assets/ThailandMap-*.js และ dev/builds/map_app.py คู่กัน. มือถือ: ผลงานยืนเสร็จแล้วแผนที่เป็นภาพนิ่ง วาดเฉพาะตอนนิ้วใช้ + 3 วิ. พ้นจอหรือจอพัก = `html[data-far]` หยุดทุกอย่างในแผนที่.
- **คอมแล็ก (2 ม.ค.)**: ทะเล WebGL หยุดวาดระหว่างเลื่อน นาฬิกาน้ำหยุดด้วย จึงไม่กระโดด (Sea.tsx `held`).
- **รอบลดแล็กมือถือ (เจ้าของสั่ง 2 ม.ค. "แล็คเหี้ยๆ")**: ห้ามสั่ง requestAnimationFrame ทุกเฟรมแล้วไม่ทำอะไร เบราว์เซอร์ยังคำนวณทั้งหน้าใหม่ 60 ครั้ง/วิ ให้ใช้ setTimeout 34–40 ms คั่นบนมือถือ (Life.tsx, wave.ts). แสงน้ำกับปุ่มลอยใช้ steps() บนจอสัมผัส. ตัวหนังสือในป้ายวันเด็กบนมือถือแกว่งเป็นคำ และหยุดเมื่อพ้นจอ (EASY ใน Premiere.tsx). แผนที่หลังตกแล้วเป็นภาพนิ่ง วาดใหม่ทุก 3 วิ หรือเมื่อแตะ. คลิปมือถือ: works-m 760x572 (ตัดจาก works-l แล้วแปะส่วนที่ลบสมการ/เส้นชมพู/ป้าย FIRE จากตัวเก่า ห้ามย่อจาก works-l ตรงๆ), camp/play-m, y26/reel-m 600x960 crf 32, mo-540 (มือถือ 18 MB) กับ mo-720 (คอม 30 MB) แทน mo-960, คลิปแผนที่ 600x338.
- **มือถือไม่โหลดแผนที่ 3 มิติจนกว่าจะแตะ (2 ม.ค.)**: `MapStill.tsx` เป็นภาพ 8 ชิ้นจากแผนที่จริง ตกลงมาแล้วนิ่ง แตะแล้วค่อยโหลดตัวจริงและเปิดตรงจุดที่แตะ (`ask` ใน MapStage.tsx). **ข้อมูลหรือหน้าตาแผนที่เปลี่ยนเมื่อไร ต้องอบใหม่**: `node dev/map-still/bake.js <โฟลเดอร์>` แล้ว `python3 dev/map-still/pack.py <โฟลเดอร์>`. `?livemap` = บังคับใช้ตัวจริงบนมือถือ. `lite.ts` วัดความลื่นของเครื่อง ถ้าไม่ไหวตั้ง html[data-lite] ปิดปลา น้ำในพาดหัว แสงน้ำ และจำไว้ใน localStorage. **`?lag` = โชว์ผลวัดบนจอมือถือ ให้เจ้าของแคปส่งมา**. ปลาบนมือถือไม่ว่ายใต้หน้าโหลด.
- **มือถือแบบ Apple (2 ม.ค., เจ้าของสั่ง)**: หน้าแรกบนมือถือ (จอแคบกว่า 700 และเป็นจอสัมผัส) **ไม่มีหน้าโหลด** สคริปต์ใน `lib/loader.ts` ใส่ `html.hh-phone` ตั้งแต่ก่อนวาดครั้งแรก พาดหัว ปุ่ม น้องๆ อยู่เลย แล้วกระดาษฉีกข้างหลังน้องๆ งานหนักรออีเวนต์ `hh:torn` (`lib/afterLoader.ts`). หนึ่งจอขยับอย่างเดียว: คลิปในรอยฉีก; ปลา แสงน้ำ ปุ่ม นิ่ง; น้ำในพาดหัวเล่นครั้งเดียว; ที่อื่นขยับครั้งเดียวตอนเลื่อนถึง. น้ำตอนเปิดคือภาพ `world/sea-m.webp` **หน้าตาน้ำหรือปุ่มเปลี่ยนต้องอบใหม่**: `node dev/hero-kid/seapic.js web/public/home26/world/sea-m.webp`. คอมกับแท็บเล็ตเหมือนเดิม. ของใหม่บนมือถือห้ามขยับไม่หยุด.
- **หน้าต่างหนัง 2026**: แถบ LV. ใต้คลิปโม กดแล้วข้ามไปตอนนั้น (`LEVELS` ใน NewYear.tsx เลขกับคำมาจากในคลิปเอง)
- **เก้น 3 ม.ค.**: เอาแมนยูออกจากชั้นรุ่นพี่ (ห้ามใส่กลับ) · หัวแผนที่ = "Hams for Thailand" มี s (เก้นขอเปลี่ยนกลับคืนวันเดียวกัน) · LV.1 สายสตาร์ทอัพมีดาว · เกมน้อยลง: คลิปในรอยฉีก = Giggles Map, RE//SLASH, เครื่อง IoT, TripOra (`dev/hero-kid/paper/reel.sh`) / รางวัลช่องสาม = ReVoice ของไอดิน / การ์ดบนแผนที่สลับเกมกับไม่ใช่เกม (`mixed` ใน MapStage) · ภาพการ์ตูนสีเรียบเป็น SVG (`dev/svg/trace.py`) ภาพถ่ายใหญ่มี avif คู่กับ webp ถ้าทำ kids/rim/robot ใหม่ต้องทำ .avif ใหม่ด้วย
- **เมนูตอนชี้ค้าง (3 ม.ค.)**: คำต้องเป็นคำเดิม อ่านออกตลอด ท่าเล่นครั้งเดียวแล้วนิ่ง ออกแล้วกลับนุ่มๆ สีเน้นมาจาก `--bar-gold` (ส้มบนกระดาษ ทองบนทะเล/มืด). Activity = ตัวอักษรพลิกเป็นคำเดิมสีส้ม (Menu.tsx `.nv-roll`) ห้ามกลับเป็น "ดูทั้งหมด"
- **เส้นขาวก่อนฉากท้าย**: รอยต่อที่เป็นเศษพิกเซลทำให้พื้นครีมลอด ฉากท้ายจึงเกยขึ้น 3px อย่าเอาออก
- **แผนที่ + ชั้นรุ่นพี่ รอบ 3 ม.ค. (ขึ้นลิงก์จริงแล้ว a07bb08)**: การ์ดชี้บนแผนที่ใหญ่สุด 470px เลือกด้านที่ยังเห็นครบเอง ถ้าต้องทับหัวข้อ หัวข้อจางหลบ (`data-covered`) · หน้าต่างจังหวัด/น้อง/ผลงานในแผนที่แต่งด้วย `PANEL_CSS` + `dressPanel` ใน `MapStage.tsx` (ติด `data-work`, `data-pic`, `--pic` ให้แถวเดิมของแผนที่ ไม่ได้แก้ตัว bundle) เรียงตามลำดับ `pins.ts` · ปุ่ม "ดูทั้งประเทศ" ลอยอยู่ขอบล่างจอเสมอ (`--below`) · RoomRun มีคลิปแล้ว (`dev/map-clips/cut.sh`) และอยู่ในหนังหน้าแรก (`reel.sh`) · Hamster in Top University = แถวเดียวแบบเดิม (เจ้าของไม่เอาแบบสองแถว/กำแพง 3 ม.ค.) · แผ่นกระดาษในแผนที่วาดเป็นชิ้นเดียวตามขนาดจริง (`sheetOf`) ห้ามเอาแถบขอบฉีกมาต่อกับพื้นเรียบอีก · ตัวอักษรพาดหัวไม่ถูกสลับตอนน้ำมาอีกแล้ว น้ำเป็นชั้นทับ (`wave.ts`) ห้ามกลับไปซ่อนตัวจริง · หน้าน้องในแผนที่เล่นคลิปเอง (`roll` ใน `MapStage.tsx`) · น้ำ `Sea.tsx` ใช้นาฬิกาเดียว ทุกแผ่นที่เห็นวาดใหม่พร้อมกันตอนเลื่อน ห้ามกลับไปหยุดวาดระหว่างเลื่อน
- **รอบ "Optimizee / ไอดินอยู่เหนือ / ของฟาร์ 200000" (3 ม.ค., ยังไม่ขึ้นลิงก์จริงจนกว่าเจ้าของสั่ง)**:
  - หน้าแรกเลิกโหลด `legacy.css` (512KB, 5,295 กฎ) ใช้ `lean.css` (56KB) กับ `lean.html` แทน สร้างโดย `dev/builds/lean.mjs` ซึ่งรันเองทุก `npm run build` (**อย่าใช้ `npx next build` เฉยๆ ถ้าเพิ่มคลาสใหม่ที่พึ่ง CSS เก่า**). ตรวจว่าหน้าตาเท่าเดิม: `node dev/builds/lean_check.js 1440 900` (ต้อง bad 0, lost 0). หน้าอื่นยังใช้ไฟล์เต็ม
  - ทะเล (`Sea.tsx`) คำนวณฟองเฉพาะใกล้การ์ด และคลื่นชายหาดเฉพาะแถบที่คลื่นไปถึง ภาพเท่าเดิมทุกพิกเซล (ต่างไม่เกิน 2/255) งานลดราวครึ่ง; ตอนเปิดวาดเฉพาะแผ่นที่เห็นก่อน; กว้างสุด 2000px บนคอม
  - แผนที่บนคอมวาด 30 ภาพ/วิ เมื่อไม่มีใครแตะ
  - `dev/builds/map_own.py` = สิ่งที่เจ้าของแก้ทับข้อมูลชีต (map_app.py เรียกเอง): Apocalypis Building เป็นของ **ฟาร์** (เอาชื่อ/รูปของมิกกี้ออก), เพิ่ม **ไอดิน ReVoice ที่เชียงใหม่** (ดูจากตัวย่อ ย.ว. บนเสื้อ + เจ้าของบอกว่าอยู่เหนือ). เปลี่ยนข้อมูลแล้วต้องอบแผนที่มือถือใหม่ (dev/map-still)
  - แก้บั๊ก: ชี้ผลงานในหน้านักเรียนแล้วมีรูปมืดซ้อน (`.student-competition__bg`), ปุ่ม "ดูโปรเจกต์เต็ม" ที่กดไม่ได้ถูกซ่อน
- **3 ม.ค. รอบ "คำไปข้างหน้า + แผนที่"** (เจ้าของสั่ง):
  - หน้าแรก: บรรทัดเล็ก "ที่นี่ไม่ได้ให้ท่องจำ แต่ให้ลงมือสร้าง" หัวข้อ "อนาคตไม่ต้องรอให้โต" ฟอนต์ Mitr ทั้งหมด (เลิกลายมือ Mali เจ้าของว่าดูเด็กน้อย)
  - คลิปในรอยฉีก (dev/hero-kid/paper/reel.sh): TripOra, Beyond The Board, FloodLink (ตัวเครื่องเปิดฝา), 5 Mins Till We Drown วางจุดสำคัญให้พ้นป้ายกับหัวเด็ก ห้ามตัดตรงกลางเฉยๆ
  - ท้ายเว็บ (3 ม.ค.): เหลืออังกฤษบรรทัดเดียว "Anyone can do Anything" เป็นแสงศักดิ์สิทธิ์จากแสงแดด เจ้าของสั่งเอาไทยออก ห้ามใส่กลับ. ลำแสงวิ่งจากดวงอาทิตย์ทะลุตัวอักษร ไม่มีขอบตัด: Finale.tsx letters() ลากตัวอักษรออกจากดวงอาทิตย์ครั้งเดียวเป็นภาพแสง แล้ว beam.ts บวกเข้าไปในแสงเดียวกัน. มือถือ 3 บรรทัด. หนูขอบเรียบ (dev/svg/back.py) เงานุ่ม (beam.ts)
  - แผนที่: กดกลับ 1 ครั้ง = ถอย 1 ขั้น รวมปุ่มย้อนกลับของมือถือ/เบราว์เซอร์ (web/lib/back.ts ใช้กับหน้าต่างรุ่นพี่และคลิป 2026 ด้วย); การ์ดทุกใบเท่ากัน รูปผลงานซ้าย ชื่องาน/รางวัล/หน้าน้องขวา; งานที่ไม่มีรูปขึ้นชื่องานบนพื้นเหลือง; บนมือถือจังหวัดที่กดเลื่อนมาอยู่เหนือการ์ด (hook ใน map_app.py)
- **คำของพี่เก้น (3 ม.ค. ค่ำ, แทนคำเก่าทุกบรรทัดข้างล่าง):** หน้าแรก "อยากเข้ารอบ Port ปีนี้ / ยังไม่มีผลงาน ทันไหม!?" (มือถือแสดงบรรทัดเล็กด้วย ไม่งั้นคำถามไม่รู้เรื่อง), ป้ายตรงรอยฉีก "เกรดไม่สวย ผลงานแข่งไม่มี / เด็กปีนี้ได้รอบ Port. เพียบ" (ไม่มีคำหมุน "…แรก" แล้ว), ท้ายเว็บ "Anyone can do Anything" (ตัวใหญ่สีครีม ไม่ใช่ตัวพิมพ์ใหญ่ล้วน; เก้นบอกแบบตัวอักษรเป็นแสง "อ่านยากชิบ" → ลำแสงหลังตัวอักษรต้องมืดกว่าตัวอักษรเสมอ: ช่องแดงของภาพตัวอักษรใน Finale.tsx = เงานุ่ม, beam.ts อ่าน)
- **รอบ "ทำดีๆหน่อย" (เจ้าของ 3 ม.ค. 22:50):**
  - **รุ่นพี่ = แถวผู้เล่นตัวจริง** (`Shelf.tsx`, คลาส `hl-` ใน premiere.css; แนวจากโปสเตอร์ทีมกีฬาใน Pinterest): แผ่นสีมหาลัยทรงสูงเอียง 6 องศา ชิดกัน เลยขอบจอสองข้าง ตราใหญ่ หน้าใหญ่ ชื่อมหาลัยใหญ่. **กดแล้วแผ่นมาอยู่กลางและขยายตรงนั้น ไม่เปิดหน้าหรือหน้าต่างอีกแล้ว** (เจ้าของสั่ง) `Grad.tsx` กับ css `srp-` ถูกลบแล้ว ของเดิมอยู่ใน git. เด็ก 69 ค้างกลางตอนเปิดเหมือนเดิม. รูป p1..p17 จาก `dev/shelf/cover.py` (ตัวตัดเก็บที่ `dev/shelf/cut/`) อกจางเข้าสีแผ่น ไม่มีขอบตัด. ชื่อคณะเว้นวรรคในไฟล์ = จุดที่ยอมให้ตัดบรรทัด
  - **แคมป์ = การ์ดสองใบ เอียงเข้าหากัน มีน้ำคั่น** (`Camps.tsx`, เจ้าของ 4 ม.ค.): กล่องเท่ากันหน้าตาเดียวกันรู้สึกแปลก (เหมือนฝาแฝด) ภาพเดียวผ่าครึ่ง = "เท่นะแต่ไม่ซื้อ ให้มันแยกกันดีกว่า" **ห้ามกลับไปต่อกันเป็นภาพเดียว**. ใบซ้ายคำชิดซ้าย ใบขวาคำชิดขวา ตัวละครหันเข้าหากัน. ลบ "ชวนเพื่อนเข้ามาเล่นได้จริง" แล้ว ห้ามใส่กลับ. หนังไฟล์เดียว `camp/duo*` (ถอดรหัสครั้งเดียว) ตัดเป็นสองใบด้วย `SHAPE` ใน Camps.tsx; เส้นกลาง .545/.455 ต้องตรงกับ `dev/hero3d/poster/duo.py`; ฟองน้ำเอียงตามการ์ดจาก `data-float` (Sea.tsx `card`). มือถือสองใบซ้อนกัน เห็นพร้อมกัน
  - **คำตอบที่ไม่มีในข้อสอบ**: ไอดินเหลือสามอย่าง (ตัวเขา มือถือเปิดแอป คลื่นเสียงจากโลโก้แอป) ยืนโผล่พ้นขอบฉีก `dev/firsts/revoice.py`; Apocalypse Building เป็นฉากระเบิดกับโลโก้เกมจริงโผล่พ้นขอบฉีก `dev/firsts/depa.py`. ไม่แตะหน้าคน
- **สองแคมป์หนักเท่ากัน (เจ้าของ 3 ม.ค. ดึก):** ร้านออนไลน์เลิกขายบนหน้าแรก แทนด้วย **ทำเกม Roblox 990 บาท** (-> /start/roblox/, ROBLOX ใน lib/pathway.ts) เรียน 1 สัปดาห์ 11 ถึง 17 ม.ค. (เก้นตอบ 22:02). หัวข้อ = "แคมป์สร้างเกม ต้อนรับปีใหม่"
  - แบนเนอร์เป็นตัวอย่างหนังสั้นหลังคำใหญ่ที่อยู่นิ่ง (เจ้าของว่าของเก่า "ขยับแค่ยกมือขึ้นลง"): ฝั่งเกม = Save The (real)World ล้วน (หุ่น ลานสู้ ชูดาบ), ฝั่ง Roblox = The Last Host (พระเอกสองตัว) + Slap Shot ผลงานน้องทั้งคู่. ทำใหม่ด้วย `dev/hero3d/camp.sh` (ตัดฉากใน `poster/film.py` ประกอบใน `poster/duo.py`) ภาพแรกกับภาพสุดท้ายต้องเป็นภาพนิ่งใบเดียวกัน
- **ฉากปิด "Anyone can do Anything" (เจ้าของ 3 ม.ค. 22:24 "เท่ impact อินสไบ เฟี้ยวกว่านี้"):** บล็อกตัวหนังสือแบบชื่อหนัง Mitr 700 สองบรรทัดกว้างเท่ากัน (มือถือ 3 บรรทัด) Anything ใหญ่สุดในหน้า พุ่งออกมาจากดวงอาทิตย์ตอนวินาทีที่ 2 แล้วแสงวาบ แฮมยืนทับหน้าคำ. css `.h26-en` ใน premiere.css, แสง beam.ts. อ่านออกต้องมาก่อน: หลังตัวหนังสือแสงต้องมืดกว่า. **ดวงอาทิตย์ต้องเห็นเต็มดวงเหนือหัวแฮมเสมอ** (เจ้าของ: "เอ้า ดวงอาทิตย์ กูหาย"): ขนาดผูกกับตัวแฮม (`--w`) คำต้องจบเหนือดวง ขอบกลมชัด ไม่ฟุ้งเป็นก้อนขาว ล่างขอบฟ้าละลายไปกับพื้น
- **ปุ่มกลับในแผนที่ (3 ม.ค.):** ปุ่มกลับในหน้าน้อง (`.hh-back`) เคยกดไม่โดน (pointer-events:none ของ .student-preview) นิ้วทะลุไปโดนแผนที่แล้วปิดหมดทุกหน้า. แก้แล้ว และกดแผนที่ข้างๆ ก็ถอยทีละหน้า (แก้ใน map-app/assets/index-*.js + dev/builds/map_app.py). **เวลาเช็กปุ่มในแผนที่ต้องกดด้วยเมาส์/นิ้วจริงที่ตำแหน่งบนจอ ห้ามสั่ง .click() ตรงๆ** รถ TripOra กับฉากเล็กอื่นซ่อนตอนซูม เพราะทับชื่อจังหวัด
- **ปุ่มหน้าแรก**: เจ้าของลองแบบน้ำซัดขอบปุ่มแล้วให้กลับเป็นแบบเดิม (ฟองขาวรอบปุ่ม) ห้ามเปลี่ยนหน้าตา ตอนชี้: ลอยขึ้น ลูกศรพุ่ง วงน้ำแผ่ (`hs-ring`); น้ำวัดตำแหน่งปุ่มจาก offset ไม่ใช่ rect (เคยต่ำไป 24px) และคำ "…แรก" มี 11 คำ (`FIRSTS` ต้องตรงกับ `@keyframes hs-roll`)
- **ตราสี่มหาลัย**: `dev/shelf/seniors.py` -> `web/public/home26/shelf/`; ชื่อ/คณะเป็นตัวหนังสือจริงใน `Shelf.tsx` (พี่เก้น: โปสเตอร์เดิมอ่านยาก คณะเล็ก); หัวข้อ Hamster in Top University คงไว้. ตราลาดกระบังเติมพื้นขาวในวงตัวเองแล้ว (ให้อ่านออกบนสีเข้ม)
- ปลา = ปลาคาร์ปมองจากบน วาดสดทีละตัว (`Life.tsx`) สองฝูงในน้ำเปิด หนีเมาส์/นิ้ว เลี่ยงตัวหนังสือ ปลากระดาษเลิกใช้
- ขอบน้ำ (Sea.tsx `shore`): โค้งยาวมน ไม่มีลิ้นแหลม ไม่มีลูกไม้ มีขอบฟองหนึ่งเส้นกับเส้นบางตามหลังสองเส้น
- 2026: ในตัวเลขเล่นเรื่องโม → Happy New Year พาดสี่ตัว → น้องๆ จากคลิปปีใหม่ (`dev/y26/reel.py mo.mp4 "new year 1.mp4" out`) กดแล้วเปิดเรื่องโม จบแล้วต่อคลิปปีใหม่ `story2026.mp4` เอง
- ชั้นพอร์ตรุ่นพี่โชว์หลายเล่มขึ้น (Shelf.tsx `fit` ต้องตรงกับระยะใน premiere.css) ประโยคใต้หัวข้อออกแล้ว; การ์ดเว็บเหลือชื่อกับราคา

## หน้าแรกจอนอนแบบล่าสุด (1 ม.ค. เจ้าของส่ง apple.com มาเป็นแบบ)
หัวข้อบรรทัดเดียวกลางจอ → ประโยครองกับปุ่มแถวเดียว → กระดาษฉีกอยู่กลางจอ รูปเรียงลงสองข้างเท่าๆ กัน ห้ามทับรู (ข้อความเก่าในไฟล์นี้ที่บอกว่ารูอยู่ขวาหรือคำอยู่ซ้าย ใช้กับจอตั้งเท่านั้น) จอมือถือคงแบบเดิม
ลำดับหน้า: หน้าแรก → วันเด็ก → แคมป์ → 2026 Success Story → Hams for Thailand → คำตอบที่ไม่มีในข้อสอบ → Hamster in Top University

## 1. The project in one minute

- 2026-11-29: Project Track copy = concept only (owner: no "เกม"/"ผลงาน" as the outcome): get "ได้คอนเซ็ปเกม", bubble "ยังไม่มีผลงาน อยากเริ่มคิดเกม", clip tag "ตัวอย่างเกม: COMMAND SELECT", heading swap พอร์ต/คอนเซ็ปเกม. Map scroll cue: one orange chevron (#e07a1f), slow dip every 3.6s (owner: just one line, good colour). Official camp page still says "เกม 1 เกม" — team to fix there.
- **Client:** Hamster Hub (hamsterhub.co). It teaches high-school students (ม.ปลาย) to build games, web apps, IoT and startups. The students' work gets them into university (TCAS portfolio round), wins national competitions and is sold or used for real.
- **Audience:** students choose, parents pay. Parents need to trust the site at a glance.
- **Owner:** Pesd (ชมน์ปภพ), GitHub `PepesX231`. He relays comments from พี่ฮิว and พี่เก่ง. **Always reply to him in Thai, in plain words.** He writes in blunt, casual Thai with typos, sometimes typed on the wrong keyboard layout (English letters that are really Thai). He often sends screenshots numbered "รูป 1, รูป 2…" and the order of the images is the numbering.
- **Who continues the code:** his friends, in **Next.js**. All new work happens in `web/` (Next.js). `slime.html`, `new.html` and `old.html` are frozen older versions; the root `index.html` only sends people to `next/` (owner, 1 ม.ค.).

## 2. Links

| What | Where |
|---|---|
| Repo | https://github.com/PepesX231/hamtercocol (`main` and `gh-pages` are kept identical). Moved here from PepesX231/Hamterco on 27 พ.ย.; leave that old repo alone. |
| **Current site (Next.js)** | https://pepesx231.github.io/hamtercocol/next/ |
| Hams Route store | https://pepesx231.github.io/hamtercocol/next/routes/ |
| 3D map alone (shown at the top of home) | https://pepesx231.github.io/hamtercocol/map-app/ |
| 3D map, original (น้องไอดิน, Vercel, with Gemini chat) | https://hamsterhub-map-review.vercel.app |
| Portfolio Camp page (source of the camp facts) | https://github.com/PepesX231/PortfolioCamp |
| Older single-file versions (frozen) | `/hamtercocol/slime.html`, `/hamtercocol/new.html`, `/hamtercocol/old.html` |
| Team sheet of projects and awards | https://docs.google.com/spreadsheets/d/1eB-6lrVTdXQ8LRwiYjp0x6J8E1jpndy6d-hYZWgSvL0/edit?gid=0 |
| Real production site (the client's) | https://www.hamsterhub.co/ |
| LINE | https://page.line.me/jkm4247u?openQrModal=true |

## 3. Run, build, test and publish

```sh
cd web
npm install
npm run dev            # http://localhost:3000/hamtercocol/next/ (pictures come from /hamtercocol/img/, see serve.sh)
npm run export         # rebuilds the legacy bundle, builds the static site into web/out, copies it to ../next/
```

Test the built site the way GitHub Pages serves it:

```sh
dev/tests/serve.sh     # http://localhost:8791/hamtercocol/next/  (needs `npm run export` first)
cd dev/tests
node flow.js           # main user flow at 1440 and 390, prints "errors: none" when clean (needs playwright)
node shots.js "routes/|1440|r" "|390|home"    # full-page screenshots: path|width|name
node gen.js && node harness.js                # 5,814 generated search questions; prints the share left unanswered
node txt.js http://localhost:8791/hamtercocol/next/   # counts visible text (the owner wants less text than apple.com/th)
python3 ../builds/map_app.py /path/to/hamsterhub-hall-of-fame-map   # rebuilds the 3D map into ../../map-app/ (run `npm ci` in the map repo first)
python3 tile.py in.png out.png 2200           # tiles a tall screenshot into one image
```

Publish (GitHub Pages takes 1–5 minutes):

```sh
git add -A && git commit -m "..." && git push origin main main:gh-pages
```

Always check at **1440 and 390 px wide**. Nothing may cause sideways scrolling (`html{overflow-x:clip}`).

## 4. How the app is built

Next.js 16 (App Router, static export), React 19, TypeScript, Tailwind 4, Motion 12. `basePath` is `/hamtercocol/next`, with `trailingSlash`.

It is a **hybrid**. Parts already rewritten are React. Everything else is the original page (markup, CSS and scripts), run inside the app by `components/LegacyRuntime.tsx`.

- `dev/builds/legacy_next.py` rebuilds the original page from `new.html` plus the layer files in `dev/builds/layers/`, skipping the layers React now replaces. It splits the result into `web/public/legacy/` (`body.html`, `legacy.css`, `js/NNN.js`, `manifest.json`).
- **Content edits to legacy sections are made in `legacy_next.py`** as string replacements on the body or the scripts. For example, the pictures and clips in "สิ่งที่ Hamster Hub สร้าง", renamed links, shorter button text and the Hams Route rename are all there. Do not edit `web/public/legacy/` by hand; it is regenerated on every export.
- `LegacyRuntime` loads all legacy scripts in parallel and moves the old header and the page-wipe element to the top. `view="home" | "works" | …` picks the legacy view. `view="shell"` keeps only the header, footer and loader (used by the React-only Hams Route pages). The `hide` prop hides legacy parts that React has replaced.
- Page transitions use the original wipe (`window.HH_pt`, key `hh-pt` in sessionStorage). The loader (`lib/loader.ts`) is skipped when arriving through a transition.

### CSS gotcha (important)

The order is `@layer theme, base, legacy, components, utilities`. Legacy CSS often uses `!important`. An `!important` rule in a **lower** layer beats one in a higher layer, so to override a legacy `!important`, put your rule inside `@layer theme { … !important }` in `app/globals.css`. Several blocks there already do this (look for `@layer theme`).

### File map (web/)

| File | What it does |
|---|---|
| `app/page.tsx` | Home: `<HomeMap/>`, the legacy "สิ่งที่ Hamster Hub สร้าง" moved in, `<HomeStore/>`, then the rest of the legacy home (Hall of Fame hidden) |
| `app/routes/…` | Hams Route: store page, kind pages `[d]`, Route detail `r/[id]`, Package detail `p/[id]` |
| `app/works/page.tsx` | Works page (legacy); `SheetWorks` adds the full awards list to its Hall of Fame tab |
| `app/courses/` | Redirects to `/routes/` |
| `app/globals.css` | Global and legacy overrides (search bar, follow bar, sections, Hall of Fame tab, text cuts) |
| `app/store.css` | Hams Route look: shelves, cards, package blocks, header, arrows |
| `components/Hero.tsx` | (not shown since 27 พ.ย.; kept in case the owner wants it back) Hero: work cards, "น้องอยาก…", search bar, answers (`solveQuery`), `RouteMatches`, `FollowBar` (the search bar that appears at the bottom of the screen after the big one scrolls away) |
| `components/HomeStore.tsx` | Home shelf: Packages (the Route shelf was removed from home) |
| `components/store/*` | `Shelf` (row plus arrows), `Cards` (Package, Route, Program), `PackageShelf`, `GoalSearch`, `Info` (FAQ and steps), `BuyBar` |
| `components/SheetWorks.tsx` | Puts the awards list from `lib/works.ts` into the Hall of Fame tab |
| `components/HomeMap.tsx`, `app/map.css` | Top of home: 3D map (iframe), กิจกรรม (Portfolio Camp), Thailand Game Show, All for One. `app/map/` only redirects to home |
| `components/map/ClipStage.tsx` | Thailand Game Show: one full-width clip, colour sweep on change |
| `components/map/BookShelf.tsx` | All for One bookshelf: spines edge to edge, the chosen book faces out with its clip |
| `components/LegacyRuntime.tsx` `move` | Moves legacy parts before the old scripts run (home: "สิ่งที่สร้าง" up, "จัดกิจกรรมร่วมกับ" under กิจกรรมล่าสุด) |
| `lib/map.ts` | Works in Thailand Game Show and All for One (with their id in the map's data), and the camp facts, with sources |
| `components/MapFrame.tsx` | The map iframe and its messages: pauses the map off screen, tells it which works have a section here, scrolls to a section when a student card asks |
| `components/AutoVideo.tsx` | Muted loop clip that plays only while on screen |
| `dev/builds/map_app.py` | Builds น้องไอดิน's map repo into `map-app/` with base `/hamtercocol/map-app/`, prefixes its absolute paths, shrinks its clips |
| `components/LegacyRuntime.tsx` | Runs the legacy page (see above) |
| `lib/routes.ts` | All Hams Route data: 6 kinds, 24 Routes, 4 Packages, 2 programs, goal search `findForGoal` |
| `lib/understand.ts` | Reads search questions in any form: typos, slang, no spaces, wrong keyboard layout, tone marks |
| `lib/works.ts` | Awards from the team sheet (22 พ.ย.) |
| `lib/site.ts` | Hero work cards, wishes, example questions, nav links |
| `public/route-art/` | `t-<route id>.webp` (Route art), `pk2-*.webp` (Package art) |

Pictures and videos for the whole site live in the repo-root `img/` and are served as `/hamtercocol/img/…`.

### The search

1. The original engine (legacy layer `65-search.html`) answers first.
2. If it gives up (unknown, foreign, shape and similar), `understand()` names the topic and the engine is asked again with a standard question. If the topic is something only Hams Route covers (3D, the 12-month programme), the card says so and the matching Routes show under it.
3. Keyboard mash such as "ฟหก" gets "แป้นพิมพ์อาจเป็นอีกภาษาอยู่".

To add words, extend `INTENTS` in `lib/understand.ts`, then run `harness.js`. The last run left 0.4% unanswered, mostly mixed Thai and English strings.

## 5. What the site looks like now

**Home, in order (owner, 28 พ.ย., after พี่อุ้ย's review clip):**
1. **3D map** (น้องไอดิน's app, in the site's colours), title "2026 every**Ham's**Projects" ("Ham" orange, "'s" white). The "รุ่นพี่ปี 69 ติดมหาลัยแล้ว 48 คน ↓" line under it was removed by the owner (28 พ.ย.). Replaced the hero and its search bar.
2. **กิจกรรม**: Portfolio Camp for TCAS 1 as an orange banner in the style of the old All for One banner (the current activity; All for One has just ended); each picture carries a label saying which track it is. Was "เข้าร่วมกับ Hamster Hub" at the bottom until 28 พ.ย.
3. **Thailand Game Show** (`components/map/ClipStage.tsx`, classes `tgf-*`; the legacy CSS already uses `.gc`, avoid it): owner's final ask (28 พ.ย.): one box, one clip, the full width of the screen (height up to the screen less 200px), sharp edges. Name, maker and award straight on the clip in white with a strong text shadow (one box, no label box: owner 28 พ.ย.); on change a band in the game's colour (`tone` in `lib/map.ts`) sweeps across and the next clip is revealed. Clip plays once, then the next. A "ถัดไป" card in the corner shows the next game with a bar that fills until the switch (owner: people must see there is more than one work; no dots). Previous, pause, swipe. Earlier tries (cover flow, gallery wall, fades into the page, coloured cards) were rejected. Final (28 พ.ย. night, owner: "เอามารวมกัน ให้มันดีๆ"): both together. On top, the big full-width clip box (name, award and maker top left on the clip, colour band sweep on change, play/pause = white circle with thin "PAUSE •" words turning round it, top right). Under it, the Agrumea part: the other games stand on a wheel that rises over the bottom of the box (slot 0 in the middle = next game, with "ถัดไป" and the bar; to the right the ones after it; on the left the game that just played; the starting game rises into the box and fades), . Under the box: nothing but the cards (owner: "มีแต่คลิปและกล่องพอ"; an octagon with curved words, then a coloured band with big words, were tried and dropped, as were "•" dots). Cards have depth: a thin layered edge, long soft shadow, side cards turned in (rotateY 34°, perspective 1000px). Box height min(56.25vw, 100svh − 140px). Card width clamp(240px, 25vw, 420px). The O of "Show" in the heading is a d20 in the show's colours (SVG `D20` in HomeMap.tsx, owner's picture, 28 พ.ย.). Only 3 cards show (left, next, right), none cut by an edge. Pointer chip "เกมถัดไป" / "ดูเกมนี้". Wrapper `.tgx`, box `.tgf-*`, wheel `.tgw-*`.
4. **All for One** (heading = the event's own "ALL FOR ONE UNIVERSITY" logo `img/k-afo-logo.webp`, owner 28 พ.ย.: people must see what the event is without more words on the page): a bookshelf (`components/map/BookShelf.tsx`, owner's Pinterest shelf, 28 พ.ย.): plain books fill the shelf edge to edge; the chosen work slides to the middle and turns from spine to face out (a book-opening animation was tried and dropped by the owner), showing its 16:9 cover with the clip and a square label ("All for One University 2026" + name). 9 mock books stand in until the team sends works (replace them in `lib/map.ts`). Smaller than Thailand Game Show on purpose.
5. "รุ่นพี่ปี 69 ติดมหาลัยแล้ว 48 คน" (moved down), สร้างอนาคตไปด้วยกัน (light), footer.
- **Removed from home:** กิจกรรมล่าสุด (the old All for One banner, 28 พ.ย.), จัดกิจกรรมร่วมกับ (28 พ.ย.), Hall of Fame (the awards list stays on /works/), "สิ่งที่ Hamster Hub สร้าง", the Route shelf (Routes stay on /routes/), and for now the Packages shelf (28 พ.ย.; `components/HomeStore.tsx` is kept).
- The map's "i" (data credits) button is hidden on the site; the footer links "เครดิตแผนที่" to `map-app/credits.txt` (CC BY needs the credit). The map's top and bottom edges fade out so zoomed-in land never stops on a line.

**Hams Route (`/routes/`):**
- Apple Store–style header: name on the left, mascot in the middle, question on the right.
- Packages, then one shelf per kind.
- Content starts about 2.8vw from the left edge, like Apple.
- Arrows always show at the right edge (faded when there is nothing to scroll).
- Route cards are 284 × 430: white card, picture inside with space around it, name and price, then the arrow.
- Package detail pages have the picture, a buy bar, FAQ and apply steps.

**Package names:**

| Package | Line | Sample price |
|---|---|---|
| First Build | โค้ดชิ้นแรกของน้อง | ฿2,390 |
| Port Ready | เว็บพร้อมใส่พอร์ต | ฿3,490 |
| Arena | โปรเจกต์ขึ้นเวทีแข่ง | ฿4,290 |
| Launch Lab | ไอเดียสู่แอปจริง | ฿3,990 |

**Programs:**
- Port Express: 2 months, ฿5,990
- Project Build Skill: 12 months, ฿19,990

**Top of home, details (27 พ.ย., from พี่ฮิว's Figma, the call and the owner):**
- It was first built as a separate page /map/; the owner wants it on home instead. /map/ now redirects to home.
- The map runs in an iframe with `?embed`: the mouse wheel and one-finger swipe scroll the page; its own logo is hidden.
- Game shows get big clips; All for One can hold about 10 works.
- Camp: Portfolio Camp for TCAS 1, 4–6 ธ.ค. 2569, online on Discord, 190 บาท, apply at hamsterhub.co/portcamp (from the PortfolioCamp page).
- Do not write "48 คน" in these sections (พี่ฮิว: boring).
- Site colours everywhere (cream, ink, store orange). The map draws in the site's colours in `?embed` (map repo: `src/ui/light.css`, `light` in `src/scene/ThailandMap.tsx`): cream page, sand land, orange for provinces with awards. The closing section is light too (`app/map.css`).
- The map is the hub (พี่อุ้ย, 27 พ.ย.): a student card on the map shows "ดูใน Thailand Game Show ↓" / "ดูใน All for One ↓" for works that have a clip here; it scrolls down and shows that clip. Messages are in the map repo's `src/embed.ts`.
- Lag: the map stops all animation while it is off screen (it reads `document.hidden` as true), and clips play only while on screen.

## 6. Facts (never invent numbers)

- **Prices are SAMPLES.** All Route and Package prices are samples from the design files and are labelled "ราคาตัวอย่าง". Prerequisites, durations and the real apply link are still "รอทีมยืนยัน".
- **University results:** 48 seniors in DEK69 got in through the portfolio round (สจล. 24, มหิดล 9, จุฬาฯ 8, เกษตรฯ 7).
- **Mr. City:**
  - A game for touring Songkhla, sold to สวนสัตว์สงขลา (the Songkhla zoo).
  - **There is no real picture of it.** The two files that looked like Mr. City are really Hamster Quest's town, and `g-mrcity.webp` is a generated picture.
  - The site shows an orange block with a play button that links to the Facebook clip.
- **PHC Map:** used to teach more than 1,000 children. The site uses the `w-hmap.mp4` clip for it.
- **Hamster Quest:** a learning site that plays like a game.
- **Apocalypis Building:** by น้องฟาร์. The owner confirmed it is the depa 2026 winner ("สร้างตึก", prize 200,000 บาท).
- **RE//SLASH = SLASH//SPEED:** same game by น้องดินสอ (the clips match); RE//SLASH is the newer name. Sheet: TGGS 2026 Top 12.
- **Awards:** the full list is in `lib/works.ts`, copied from the sheet. Names are kept as written there.
- **Generated pictures** (not student work):
  - Route art (`t-*.webp`, flat poster style the owner asked for)
  - Package art (`pk2-*.webp`)
  - Never generate pictures that pretend to be students' games or screenshots.

## 7. Rules the owner has set

- Square, sharp corners everywhere (except true circles), with an Apple feel. He compares against apple.com/th and apple.com/th/store constantly.
- No "AI slop":
  - no decorative gradients
  - no template grids of identical cards
  - no pill buttons
  - no decorative lines or rules ("ขีดๆ")
- **No hard cut edges ("ขอบตัด")** between sections or under rows. Shadows must fade out (rows have bottom padding for this).
- **Less text than Apple.** The home page now has 720 visible characters; apple.com/th has 724. Run `txt.js` after adding copy. Remove the small explanatory lines under headings.
- **Real pictures and clips over generated ones.** When something has a clip, play it automatically: muted, looping, `playsinline`.
- Copy follows the `thai-plain-copy` rules: outcome first, numbers with units, no slogans, buttons that say what happens.
- In new copy, do not use "ดูทั้งหมด", and say "Hams Route" instead of "คอร์ส" (some old legacy text still says คอร์ส).
- When he says "กลับเป็นแบบเดิม", restore exactly what was there before.
- Motion is 60fps and purposeful. Nothing moves on its own without a reason.
- Do not invent facts. If unsure, ask him and say clearly what is a sample.

## 8. Tried and rejected (do not bring back)

**Top of home, 28 พ.ย. (many rounds in one evening):**
- Thailand Game Show: 3D cover flow, filmstrip of thumbnails, white gallery cards, squares melting into the page, a full-width band fading into cream, a coloured glow, coloured cards with the clip popping out. The owner kept only: one full-width clip, sharp edges, name on the clip, "ถัดไป" card.
- All for One: an opening-book animation (cover and pages swinging open). He prefers the spine turning to face out.
- Numbers like 01/04 under clips; rows of dots ("don't spoil").
- "TCAS 2026" as the map title (went back to "2026 everyHam'sProjects").

**How to work with the owner (lessons):**
- When he sends a Pinterest/Dribbble link, the pin is usually a GIF or a video. Open the real file and look at every frame before building; a still image of the first frame misled two rounds.
- Fading dark game clips into the cream page always looks muddy to him. Keep clips sharp.
- He judges by screenshots at full size: check the result yourself at 1440 and 390 before saying it is done, and send him a screenshot.

**Earlier versions:**
- dark cinematic hero with background video
- left-aligned hero with a big mascot
- scroll-driven storytelling
- the line "เราไม่ได้สอนแค่ทำพอร์ต"
- an orange theme
- grid backgrounds and gradient washes
- watercolor and visionOS-style UI
- hamsters built from CSS circles
- the cheese drip under the search bar (the legacy `.je`, now hidden globally)

**Hams Route era (22–23 พ.ย.):**
- goal chips and the compare table
- the full programs section
- clay-toy Route art
- package names in Thai ("โปรแกรมชิ้นแรก"…)
- the sheet's "ใช้งานจริง ขายได้" shelf on the home page (the awards list belongs only in Hall of Fame)
- poster images with student photos in "สิ่งที่ Hamster Hub สร้าง"
- generated device mockups for Mr. City, PHC Map and Hamster Quest
- the search bar that followed at the top of the screen (now at the bottom)
- Route cards so big that they run off the edge

## 9. Open items

1. **Mr. City:** a real screenshot or clip (Facebook cannot be fetched from here).
2. **Clips of LYNO, Time Keeper and Z.O.O.:** they were replaced by games that have clips. The owner can send files.
3. **Names to confirm:** PHC Map or Hamster Map? RE//SLASH (sheet) or SLASH//SPEED (Hall of Fame)?
4. **Dune by น้องแทน:** what "10k" in the sheet means.
5. **MIT 2025 (ขนมปัง):** the project has no name in the sheet.
6. **From the team:** real prices, prerequisites, durations and the apply link for Routes and Packages.
7. **Rewrite remaining legacy sections as React components,** one at a time, then drop them from `legacy_next.py`. This is the long-term goal so the friends inherit a clean Next.js app.
8. **Hams Route kind pages:** these can now be reached only from the breadcrumb on a Route page, because the "ดูทั้งหมด" links were removed at the owner's request.
9. **Home map, hamster chat:** Gemini needs a server. On GitHub Pages the chat shows its "browse by hand" fallback. To turn it on, the map's `/api/guide` (Vercel) must accept requests from pepesx231.github.io / hamsterhub.co (`server/guide.ts` line 32 refuses other origins) and the map page must call it, or the whole site must move to a host with server functions.
10. **Home map, data:** the map shows its review data (`public/__local-preview/data.json` in the map repo, 10 students). Several award names there are not in the team sheet; check them with น้องไอดิน before launch. Real data from the sheet is a separate step (`server/sheets.ts` in the map repo).
12. **Map award names vs TGS:** in the map data RE//SLASH is under "Asian Game Talent Showcase 5", but the owner says it is a Thailand Game Show work. Ask น้องไอดิน to fix the award names in `data.json`.
11. **All for One works:** the team's list and clips (only SmartParkin' is known). Is TripOra a Game Show work?

- 28 พ.ย.: "ดู Hams Route" in สร้างอนาคตไปด้วยกัน is the most prominent button (big orange, first; `app/map.css` @layer theme). The map's panels have a hamsterhub.co skin in the map repo's `src/ui/light.css` (square corners, no hairlines, black square buttons, rows that turn black on hover), only with ?embed.
- 28 พ.ย. (later): phones: the map looks from the south so Thailand stands upright (map repo `src/scene/ThailandMap.tsx`, `tallScreen`); the white 's in the map title has an orange outline; the camp banner's pictures are smaller on phones.

## 29 พ.ย. 2569: แก้ตามคลิปรีวิวของพี่ 2 คลิป
- ค่าย (#join): ทำใหม่ทั้งกล่อง หัวข้อ "สร้างผลงานสุดเจ๋ง ใน 3 วัน" แฮมสเตอร์ 1 ตัวต่อ 1 สาย และชื่อค่ายอยู่แถบส้มล่าง (HomeMap.tsx, map.ts CAMP.tracks, map.css .cp*)
- ลบบล็อก "สร้างอนาคตไปด้วยกัน" (ปุ่ม Hams Route + ทัก LINE) ท้ายหน้าแล้ว
- เมนูกลับมาใช้ชื่อ "กิจกรรม" เหมือนเดิม (Pesd ไม่เอา "กิจกรรมที่ผ่านมา") และหัวข้อหน้ากิจกรรมเปลี่ยนเป็น "กิจกรรมทั้งปี" ตามที่ _mrX บอก ส่วน Hams Route เอาออกจากเมนูบนและ drawer แต่ยังอยู่ใน footer (dev/builds/legacy_next.py)
- หัวแผนที่: "every Ham's Projects" เติมเว้นวรรคแล้ว
- ชั้นหนังสือ All for One: สันเล่มไหนมี poster จะใช้รูปเป็นสัน (BookShelf.tsx data-img) ตอนนี้มีแค่ SmartParkin' เล่มอื่นยังเป็นเล่มสี
- แฮมสเตอร์อธิบายงาน (components/map/Guide.tsx): โผล่ขึ้นมาจากหลังกล่องคลิปหรือหนังสือ เอามือเกาะขอบด้านบน และพูด 1 บรรทัดในกล่องสีขาวตอนเลื่อนมาถึง ปิดเองใน 6.5 วินาที แตะหรือชี้ที่แฮมสเตอร์เพื่อดูอีกครั้ง
  - TGS: คนมากว่า 2 แสน (gamescom asia x TGS 2026 มี 219,546 คน)
  - AFO: ข้อมูลจากโปสเตอร์ k-afo.webp และรอบชิงที่ IoTE สจล.
- ยังไม่ทำ: เมนู "ผลงาน" ให้ไปที่ "โกดัง", รูปแฮมสเตอร์ที่วาดใหม่ (เครดิต Figma/Canva หมด ตอนนี้ใช้สติกเกอร์เดิม Figma ได้เครดิตคืน 1 ธ.ค.), แจ้งพี่เมื่อแผนที่เชื่อมกันเสร็จ
- หน้ากิจกรรม: การ์ดเหลือแค่รูป ประเภท วันที่ ชื่อ และป้าย "จัดแล้ว" ใต้หัวข้อมีบรรทัด "จัดไปแล้ว 17 งาน"
  - กดการ์ดแล้วเปิดหน้ารายละเอียด: ในกิจกรรม / น้องได้ / ผลงานจากกิจกรรมนี้ (กดดูคลิปได้)
  - โค้ด: dev/builds/parts/activity_detail.js + .css ซึ่ง legacy_next.py แทรกให้
  - ผลงานดึงจากคลังผลงาน (HH_AR) โดยจับคู่จากชื่อกลุ่ม: Game Pee Camp→ค่ายเกมผี, GameJam X ปีที่ 5→GameJam X, NSC→NSC 2026, Intelligence Camp→Intelligence Camp, AI Camp Season 2→AI Camp (เฉพาะคลิปที่อัปโหลดตั้งแต่ 19 มิ.ย. ส่วนคลิปก่อนหน้าน่าจะเป็นของ Season 1)
- ป้ายค่าย:
  - ฝั่ง Portfolio: พื้นครีม รูปพอร์ตตัดพื้นชมพูออก (img/camp-portfolio-cut.webp) และมีโลโก้ TCAS 70
  - ฝั่ง Project: โลโก้ Unity กับ Roblox Studio (img/logo-*.webp จากรูปที่ Pesd ส่งมา) แต่ละอันมีบรรทัดอธิบายสั้นๆ ข้อมูลว่าใช้ Unity หรือ Roblox มาจากหน้า PortfolioCamp
- ป้ายค่ายรอบ 3:
  - หัวข้อแต่ละฝั่งใช้โลโก้แบบสติกเกอร์ไดคัทแทนคำว่า "จบค่าย" (img/st-tcas70.webp, st-unity.webp, st-roblox-studio.webp) วางเอียงเล็กน้อย และเด้งตอนเอาเมาส์ชี้
  - Unity กับ Roblox Studio มีบรรทัดอธิบายสั้นๆ
  - เอาแถบส้มด้านล่างออกแล้ว ชื่อค่ายกับวันวางบนพื้นหน้าเว็บเลย ส่วนปุ่ม "สมัครค่าย" เป็นปุ่มส้มใหญ่ มีป้ายราคาและเงาดำแข็ง
- ป้ายค่ายรอบ 4:
  - Unity กับ Roblox Studio อยู่บรรทัดเดียวกับ "ได้เกม 1 เกม" (components/map/ToolStickers.tsx) กล่องคำพูดเด้งใต้สติกเกอร์ทีละอัน
  - ปุ่มสมัครเป็นสีส้ม เงาแข็งสีส้มเข้ม ราคา 190 บาทตัวใหญ่สีเหลืองเรืองแสง (Pesd ไม่เอาสีดำ)

## 29 พ.ย. 2569: แผนที่เวอร์ชันใหม่ของน้องไอดิน และทำให้เว็บลื่นขึ้น
- แผนที่ (map-app/) build ใหม่จาก github.com/dulch29/hamsterhub-hall-of-fame-map ที่ commit 4cea954 (29 พ.ย.)
- **ส่วนที่เราแก้ในแผนที่เก็บไว้ที่ dev/builds/map_patches/ แล้ว** (เวอร์ชันก่อนแก้ในก๊อปปี้ local ของ repo แผนที่ แล้วก๊อปปี้นั้นหายไป)
  - ไฟล์: embed.ts, embed.css (กู้มาจาก build วันที่ 28 พ.ย.) และ patch.py ที่แก้ main.tsx, StudentPreview.tsx, ThailandMap.tsx, useGuideChat.ts
  - map_app.py เรียก patch.py ให้เองก่อน build
  - ถ้า repo แผนที่เปลี่ยนจนจุดที่ต้องแก้หาไม่เจอ build จะหยุดและบอกว่าจุดไหน
- ทำให้เว็บลื่นขึ้น:
  - คลิปใน React (AutoVideo, ClipStage, BookShelf) ใส่ src ตอนเลื่อนมาใกล้เท่านั้น (components/useNear.ts)
  - คลิปเก่าที่เคย autoplay ใน legacy เปลี่ยนเป็นเล่นเฉพาะตอนอยู่บนจอ (parts/lazy_media.js) และรูป legacy ทุกรูปใส่ loading="lazy"
  - ในเว็บ แผนที่วาดที่ pixel ratio ไม่เกิน 1.25 และการหมุนของรางวัลตอนอยู่เฉยๆ วิ่งประมาณ 15 fps
  - ผลวัด: ตอนโหลดหน้าแรก วิดีโอลดจาก 11 MB เหลือ 2.3 MB
- แชตแฮมสเตอร์ (Gemini): ใน build ใส่ VITE_GUIDE_URL ได้ แต่ API บน Vercel ของน้องไอดิน (hamsterhub-map-review.vercel.app) รับคำขอจากเว็บของตัวเองเท่านั้น
  - pepesx231.github.io ได้ 403 ORIGIN
  - ทางที่ทำให้ใช้ได้: ให้ server ของน้องไอดินยอมรับ origin นี้และรองรับ CORS หรือตั้ง server แยกที่มี GEMINI_API_KEY ของเราเอง
- Gemini: แผนที่ใน build นี้เรียก https://hamsterhub-map-review.vercel.app/api/guide แล้ว (ตั้งใน map_app.py ผ่าน VITE_GUIDE_URL)
  - patch ฝั่ง server ของน้องไอดินอยู่ที่ dev/map_patches_for_friend/guide-allow-hamsterhub-site.patch ทำให้ยอมรับ origin pepesx231.github.io และรองรับ CORS (ผ่านเทสต์ครบ 164 ตัว)
  - session นี้ push เข้า repo ของน้องไอดินไม่ได้ เลยส่ง patch ให้ Pesd ส่งต่อ
  - ถ้าน้องไอดินยังไม่ merge และ deploy แชตจะขึ้นข้อความ "Guide ไม่พร้อมตอบตอนนี้" และให้เลือกดูผลงานเองแทน
- แผนที่ใช้ข้อมูลจาก sheet ของทีมแล้ว (51 คน 28 จังหวัด) เป็นชุดเดียวกับแผนที่ล่าสุดของน้องไอดิน
  - map_app.py ดึง snapshot จาก https://hamsterhub-map-review.vercel.app/api/hall-of-fame เก็บเป็น map-app/hall-of-fame.json และแผนที่อ่านไฟล์นั้นผ่าน VITE_HOF_URL
  - sheet มีคนเพิ่มเมื่อไหร่ ต้อง build แผนที่ใหม่
- ป้ายค่าย: กว้างขึ้นจนเกือบเต็มจอ (สูงสุด 1440px) แฮมสเตอร์วางทับขอบรูปผลงาน ที่ว่างลดลง เอาจุด · ระหว่างวันกับสถานที่ออก
- แผนที่: มีปุ่ม "ดูทั้งประเทศ" ตอนซูมเข้าไป กดแล้วกลับไปเห็นทั้งแผนที่ และไม่วาดเกาะเล็กที่เคยขึ้นเป็นขีดๆ ตามชายฝั่งแล้ว (map_patches/patch.py)
- **แชตแฮมสเตอร์ (Gemini) ของเราเอง:** https://hamsterhub-guide.netlify.app/api/guide (Netlify project hamsterhub-guide)
  - ใช้ Netlify AI Gateway จึงไม่มี API key ของเราเอง ค่าใช้คิดเป็นเครดิตของทีม Netlify ของ Pesd ส่วน model ตั้งได้ที่ env GUIDE_MODEL (ค่าเริ่มต้น gemini-3.5-flash-lite)
  - โค้ดอยู่ที่ dev/guide_server/entry.ts ใช้กฎกับ catalog ชุดเดียวกับ server ของน้องไอดิน ข้อมูลอ่านจาก map-app/hall-of-fame.json ตอนทำงานจริง (ไม่ได้ฝังไว้ในโค้ด) และรับคำขอเฉพาะจาก pepesx231.github.io
  - build: `sh dev/guide_server/build.sh /path/to/map-repo` แล้ว deploy โฟลเดอร์ dev/guide_server/site
- ซ่อน scrollbar ภายในหน้าเว็บและในแผนที่ทั้งหมด แต่ยังเลื่อนได้ (globals.css, embed.css)
- มือถือ: กล่องคำพูดของแฮมสเตอร์ TGS/AFO วางเหนือกล่อง ไม่ทับชื่อเกมแล้ว และลดช่องว่างระหว่าง section
- 29 พ.ย. เย็น:
  - หัวข้อค่ายเป็น "ค่าย 3 วัน ได้ผลงานสุดเจ๋ง" เพราะ Pesd บอกว่าคนเห็นครั้งแรกไม่รู้ว่าเป็นค่าย
  - การ์ดเกมใต้คลิป TGS ทับคลิปน้อยลง
  - มือถือ (≤480px): ป้ายค่าย ปุ่มสมัคร และกล่องคำพูด AFO ไม่ตัดบรรทัดแปลกๆ แล้ว
- มือถือ (≤720px): ป้ายค่ายออกแบบแยกจากจอคอม
  - สอง track เป็นการ์ดเลื่อนซ้ายขวาได้ เห็นการ์ดที่สองโผล่มานิดหนึ่ง
  - แฮมสเตอร์กับคำพูดวางที่มุมรูป
  - ความสูงทั้งส่วนเหลือประมาณ 550px จากเดิมราว 1,100px
- กล่องคำพูดของแฮมสเตอร์ TGS/AFO ค้างไว้ 20 วินาที (จากเดิม 6.5 วินาที)
- 29 พ.ย. ค่ำ:
  - หัวข้อค่าย: คำว่า "ค่าย" เป็นป้ายส้มรูปเต็นท์
  - การ์ดเกม TGS เรียงยาวไปจนสุดขอบทั้งซ้ายและขวา และไม่มีขอบตัดแล้ว (.tgx overflow-x: clip)
  - โลโก้ AFO อยู่ชิดชั้นหนังสือมากขึ้น
  - แฮมสเตอร์ TGS/AFO พูดอีกทุกครั้งที่เลื่อนกลับมาถึง
- หัวข้อค่าย "ค่าย 3 วัน ได้[ผลงาน⇄พอร์ต]สุดเจ๋ง" คำกลางสลับทุก 2.6 วินาที (components/map/SwapWord.tsx)
- จอคอม: ทั้งส่วนค่ายพอดีหนึ่งจอแล้ว ความสูงรูปตามความสูงจอ (1440×900 → 791px, 1280×720 → 614px)
- การ์ดเกม TGS: ถ้ามีไม่ถึง 8 เกม วงล้อจะใส่การ์ดแต่ละเกมสองรอบ ฝั่งซ้ายและขวามีการ์ดข้างละ 2 ใบเสมอ (ClipStage ring/vat) และวันที่ของค่ายเปลี่ยนเป็นสีเทา
- การ์ดเกม TGS: ไม่อยู่ใน 3D ร่วมกันแล้ว (transform-style: flat) แต่ละใบใช้ perspective ของตัวเอง และใบกลางอยู่บนสุด การ์ดกับเงาจึงไม่ตัดกันเป็นขอบตัดอีก
- การ์ดเกม TGS: ใบ "ถัดไป" ขยายใหญ่ขึ้นและมีแสงสีประจำเกมใต้การ์ด ส่วนใบนอกสุดเบลอนิดๆ ให้ดูมีระยะชัดตื้นลึก
- 29 พ.ย. 21:xx:
  - หัวแผนที่ไม่ทับแผนที่แล้ว (ชื่อแผนที่อยู่บนสุด แผนที่ใช้พื้นที่ที่เหลือ)
  - ให้รู้ว่าเลื่อนลงได้: แผนที่สั้นลงจนหัวข้อค่ายโผล่ที่ล่างจอแรก (เอาลูกศรเด้งออกแล้ว เพราะ Pesd บอกว่าดูไม่แกรน)
  - ปุ่มทัก LINE บนแถบเมนูมีเงาแข็ง มีจุดแดงกระพริบ และกดแล้วยุบ (dev/builds/parts/site_extra.css)
  - ป้ายค่าย: "ได้พอร์ต / ได้เกม" ตัวใหญ่สุดในการ์ด โลโก้ใหญ่ขึ้น และรูปเล่มพอร์ตใหญ่ขึ้น
- 29 พ.ย. 22:xx:
  - หัวแผนที่เป็น "2026 Ham's Projects" (เอา every ออก)
  - แผนที่กลับมาเต็มจอ ด้านล่างมีเส้นบางวิ่งลงพร้อมลูกศรเล็ก (.mp-down) แทนปุ่มกล่องดำ
  - ในแผนที่: เอาช่องค้นหาสีดำในรายชื่อจังหวัดออก และชื่อจริงใต้ชื่อเล่นเป็นตัวหนังสือธรรมดา ไม่ใช่ป้ายดำ (map_patches/embed.css)
  - เอา "48 คน" ออก, เมนูเป็น "กิจกรรมทั้งปี", ปุ่มทัก LINE เป็นสีเขียวเรียบๆ
  - Project Track: "ได้ไอเดียเกม" ตามที่ Pesd ขอ (หน้า Portfolio Camp เขียนว่า "ได้กลับบ้าน เกม 1 เกม พร้อมเล่น" ถ้าทีมยืนยันแบบไหนให้ใช้แบบนั้น)
  - ชั้นหนังสือ All for One: ข้อมูลจริง 38 ผลงานจาก Google Sheet ของทีม (lib/afo.ts)
    - เอาผลงานรางวัล All for One University 2026 / IoTE KMITL 2026 Showcase ที่มีทั้งรูปและคลิป รูปกับคลิปใช้ไฟล์ใน map-app/projects
    - สำเนา sheet อยู่ที่ dev/data-sheet-2026-11-29.xlsx
    - ไม่ได้ใส่ผลงานที่ไม่มีคลิป ได้แก่ Simkornz, MoodMorph, PROJECT NONE X, CatiX (showOnMap=False) และ VOICE-G
- ชั้นหนังสือ AFO: สันหนังสือใช้โปสเตอร์ย้อมเป็นสีของสันแบบ duotone ชื่อเป็นตัวขาวไม่มีกล่องรอง ปกเปิดไม่มีป้ายขาวแล้ว แต่มีขอบสันกับขอบหน้ากระดาษให้ดูเป็นหนังสือ ส่วนตัวบอกเลื่อนลงซ่อนไว้ก่อน รอรูปวาดจาก ChatGPT
- ตัวบอกเลื่อนลง: แฮมสเตอร์ flat vector ชี้ลงที่มุมขวาล่างของจอแรก (img/ham-point-down.webp) เด้งเป็นจังหวะ กดแล้วไปที่ค่าย รูปเจนด้วย gpt-image ผ่าน Netlify AI Gateway (สคริปต์ dev/gen_img.py ส่วน function อยู่ที่ dev/guide_server/img_entry.ts ป้องกันด้วยคีย์ใน dev/guide_server/.imgkey ซึ่งไม่ได้อยู่ใน git)
- แฮมสเตอร์ในป้ายค่ายเปลี่ยนเป็นรูปวาดใหม่สไตล์ flat vector (img/ham-camp-port.webp, ham-camp-game.webp เจนด้วย dev/gen_img.py) รูปเดิม why-cheek/n-gamer ยังเก็บไว้
- เจนรูปด้วย ChatGPT ของ Pesd (บัญชีที่จ่ายเงิน ใน Chrome "Browser 1"):
  - ใช้ Claude in Chrome เปิด chatgpt.com ลากรูปอ้างอิงเข้าไป แล้วพิมพ์สั่ง
  - เอารูปออกมาโดยแคปรูปบนพื้นดำครั้งหนึ่งกับพื้นขาวอีกครั้ง แล้วรัน dev/matte.py ตัดพื้นหลัง เพราะหน้า ChatGPT ดาวน์โหลดหรือส่งไฟล์ออกไปที่อื่นไม่ได้
  - img/ham-point-down.webp เป็นรูปจาก ChatGPT แล้ว (แทนรูปจาก Netlify gateway)
  - จากนี้ให้ใช้ทางนี้เป็นหลักเพื่อไม่ให้กินเครดิต Netlify
- Netlify ใช้แพ็กฟรี (300 เครดิตต่อเดือน ใช้ร่วมทั้งทีม): ถอดตัวเจนรูป (/api/img) ออกจาก deploy แล้ว (โค้ดยังอยู่ที่ img_entry.ts) แชตแฮมสเตอร์จำกัดที่ 10 ข้อความต่อนาที ส่วนรูปให้เจนผ่าน ChatGPT ของ Pesd แทน
- 29 พ.ย. 23:3x (ตามที่ Pesd บอก):
  - กลับไปใช้ปุ่มเหลี่ยมดำชี้ลงตรงกลางล่างของแผนที่ แต่ทำให้สวยขึ้น: ตัวปุ่มอยู่นิ่ง มีเงาส้มแข็ง ลูกศรในปุ่มเลื่อนหลุดลงแล้ววนกลับมาจากด้านบน เอาเมาส์ชี้แล้วปุ่มเป็นสีส้ม
  - เอาแฮมสเตอร์ flat vector ออก แฮมสเตอร์ในป้ายค่ายกลับไปใช้สติกเกอร์ชุดเดิม (why-cheek, n-gamer) ให้ทั้งเว็บเป็นงานอาร์ตชุดเดียวกัน
  - รูป flat vector (ham-point-down, ham-camp-*) เก็บไว้ใช้กับอย่างอื่น
- ข้อความป้ายค่ายเทียบกับหน้า Portfolio Camp แล้ว: Project Track เป็น "ได้เกม 1 เกม" และแฮมสเตอร์พูดว่า "ยังไม่มีผลงาน อยากทำเกมชิ้นแรก" รูปพอร์ตติดป้าย "ภาพตัวอย่าง" ส่วนคลิปติด "ผลงานจริง: COMMAND SELECT" ตามที่หน้าค่ายเขียนไว้
- 2026-11-30: removed pale boxes behind top menu links (html.nv-top) and hid the page scrollbar (globals.css).
- 2026-11-30: camp heading swap word now eases to each word's own width (no gaps); map iframe bottom fade cut from 110px to 18px (south no longer washed white).
- 2026-11-30: activity heading back to the original "ปี 2569 เราจัดไปแล้ว 17 งาน" (owner); the "กิจกรรมทั้งปี 2569" heading + sub-line removed.
- 2026-11-30 (friend's clips): map 'ดูทั้งประเทศ' moved to bottom-right (was on top of the page's down arrow); phone name tag cream + square (was dark navy, unreadable); failed competition logo hides its bubble (title spilled out); iframe title → aria-label (no hover tooltip); map top fade 36→72px.
- 2026-11-30 (owner phone shots): map card fully opaque (pins ghosted through at 97%); project clips: no browser controls, muted loop autoplay, tap or corner button for sound, square/no frame (embed.ts tune()); map posts hh-busy → page hides the down arrow while zoomed/card open; map top fade eased over 150px; ดูโปรเจกต์เต็ม square.
- 2026-11-30: phones now use the computer's tilted home camera (-10,19,12) (owner); phone portrait camera patch removed.
- 2026-11-30 (พี่อุ้ย via friend: card too narrow, drop ดูทั้งประเทศ, bigger clip): .map-home hidden; phone clip full 16:9 (no 112–190px cap); phone kid card runs to 12px above map bottom in embed (AwardDiscovery patch).
- 2026-11-30: the top/bottom fade moved from the page's iframe mask onto the map canvas only (embed.css), 56px eased; names/cards are never faded (owner: white wash hid the name tag).
- 2026-11-30: back-to-top square button (.hh-top, parts/to_top.js; legacy .to-top stays hidden) shows near the page bottom; map edge fade only while zoomed/card open (html[data-busy] set by embed.ts), none at the whole-country view.
- 2026-11-30: zoomed-map fade lengthened: top 72px, bottom eased over 160px (the 18px bottom fade read as a hard cut).
- 2026-11-30: map down arrow is a client component (map/DownArrow.tsx) that scrolls to #join without touching the hash (href=#join triggered the legacy router's brand intro).
- 2026-11-30: map card shadow shortened to ~6px reach (+1px hairline) so it never gets clipped by the frame's bottom edge.
- 2026-11-30: ortho camera depth range -400..400 (near 0.1 could slice the land nearest the camera into a straight horizontal cut when zoomed).
- 2026-11-30: map edge fade now driven by real geometry: ThailandMap projects sampled land points each frame and sets <html data-edge> when land crosses the frame top/bottom; embed.css fades canvas only then; page arrow hides on data-edge too.
- 2026-11-30 (friend: display แคบมาก): kid card is now a docked sheet (Apple/Google Maps, Airbnb, Material pattern): desktop = full-height right side sheet min(620px,46vw), portrait+name inline at top-left; phone = full-width bottom sheet. embed.css only.
- 2026-11-30: phone kid sheet = 85% of map frame (AwardDiscovery patch y=15%), portrait+name inside sheet top; clips/posters always full 16:9 (no squeeze), sheet content scrolls.
- 2026-11-30: poster slides shown whole at their own shape (no 16:9 crop, max 62vh); sheet button follows the text (no pinned gap); wandering hamster hidden while a sheet is open.
- 2026-11-30 (phone: เต็มทั้งหน้า): embed posts hh-sheet; on ≤720px the page makes the map iframe position:fixed full screen while a sheet is open (map.css .mp-map[data-sheet]), sheet = 100% inside; full descriptions (no 4-line clamp / อ่านเพิ่มเติม); inner lists fade instead of hard clip; explainer hamster hidden while busy.
- 2026-11-30: phone/tablet breakpoint for full-screen sheet raised to 900px (page + embed); list rows flat (hairline, no big hover shadow that got clipped, no orange ring except keyboard focus).
- 2026-11-30: phone home camera looks from the south (-2.5,19,13) when portrait so Thailand fills the tall screen; phone sheet = full screen with zoomed map in top 36% melting (cream gradient ::before) into the sheet below.
- 2026-11-30 (owner: show all info): sheet parts never shrink/clip; content area starts under photo+name header and scrolls as one page (soft top fade); whole posters, full descriptions.
- 2026-11-30: phone sheet starts at 32% (map strip shows tapped pin), 68% sheet.
- 2026-11-30: slim sheet header (52px photo, nickname+full name on one line, content starts 76px down); 'เลื่อนดูต่อ ↓' chip only when the sheet has more to scroll (embed.ts sets data-more).
- 2026-12-01 (friend stuck on zoomed map): 'ดูทั้งประเทศ' back, bottom centre, only while zoomed and no sheet open.
- 2026-12-01 perf (owner: TGS + AFO lag most): TGS wipe moved from clip-path to composited transforms (raster during a turn 484ms→50ms in a trace); wheel outer cards dim instead of blur; spinning ring paused off screen; dev/builds/thumbs.py makes poster-s/-m.webp (240/720px), used by shelf spines and wheel cards via lib/site.ts thumb(); shelf has no 3D context. map_app.py runs thumbs.py at the end.
- 2026-12-01 (owner: sheet hard to read): Thai labels (น้อง N คน / จังหวัดไทย / ปิด / กลับ), one type scale 22/18/15/13, secondary text #5e4e42, quiet light back/close buttons, nickname over full name; phone kids list sheet sizes to content (max 68%, friend's idea); Guide chat panel restyled cream/square. Tried phone maxZoom 2.2 — breaks cluster tap (zooms back home), reverted.
- 2026-12-01 Guide AI: server counts stats in code (students/projects/provinces/per-award) and passes them + page facts (camp, TGS, AFO, LINE) to the model; tighter Thai answer style (answer first, 2–3 picks with reason, ครับ), thinking budget 768, temp 0.4. Deployed to hamsterhub-guide.
- 2026-12-01 (owner: everything looks equally important; no dots): one lead per level (province name / kid nickname / competition name), the rest small #8a786a; competition list heading+instruction, star, award badges, hover photo removed; ' · ' split into a small second line (embed.ts undot); back button = .hh-back in sheet header (presses the app's own .discovery-back; a mask on the scrolling part had hidden it); Guide answers with no •/·/— symbols.
- 2026-12-01 (พี่เก้น): camp strip has 'อ่านรายละเอียดค่าย' (outline, before the apply button; under it on phones); menu's hover line no longer says 'เพิ่งจบ 14 พ.ย.' (nvNext renamed so old scripts can't rewrite it). Open: พี่เก้น's 'Content ภาพขายกิจกรรมไม่รู้เรื่อง' — which images is unclear.
- 2026-12-01 (พี่เก้น: camp tiles 'ไม่รู้เรื่อง'): each track shows 3 numbered steps from the PortfolioCamp page (Portfolio: เล่าเรื่องผลงาน/เขียน SOP/จัดหน้าพอร์ต; Project: คิดไอเดียเกม/ออกแบบวิธีเล่น/ฝึกนำเสนอ — build steps left out per owner's concept-only rule); strip adds 'ทุกคืน คุยกับรุ่นพี่มหาลัย'.
- 2026-12-01 (owner: redraw camp tiles; concept only so no Unity/Roblox): tracks now .cq cards — track name, who it's for, outcome (TCAS logo on Portfolio only), 3 numbered steps, then picture with tag + hamster; nothing overlaps; phones swipe 86% cards. Old .cp-t markup no longer rendered (CSS left).
- 2026-12-01 (feedback: took 4–5 reads to see it's 2 tracks): heading 'ค่าย 3 วัน เลือกได้ 2 แบบ' (swap word removed), lead 'ค่ายเดียว ราคาเดียว เลือกแบบที่ตรงกับน้อง', cards tagged แบบที่ 1 / แบบที่ 2 with a 'หรือ' block between; phones stack the two cards (no swipe) so both are seen.
- 2026-12-01: camp steps removed; each track's hamster speaks its line again (.cq-who bubble); Project Track media = 2x2 grid of concept sheets the owner sent (img/concept-*.webp, third-party art, tagged ภาพตัวอย่างคอนเซ็ปเกม — replace with the camp's own when there is some).
- 2026-12-01: Guide intro block was the dark box (.guide-chat__intro) — now cream with dark/orange text; map-home no shadow/animation; phones show 'อ่านรายละเอียดค่าย' before the apply button.
- 2026-12-01 (owner: content first): แบบที่ badges removed; each track has a short picture-able story (camp-page facts), a shared line about HamsVillage / nightly seniors / last-day booth; Project media = one composed concept board (img/concept-board.webp, made from the 4 sheets the owner sent; third-party art).
- 2026-12-01 (owner: straight cut at map bottom again): computers only — map section taller (100svh+60px, max 1160), camera keeps an empty band (≤150px / 16%) at the frame bottom, canvas always fades over the bottom 150px; top fade still only on data-edge. Phones unchanged.
- 2026-12-01 (owner + team brief): camp = one box .hhc (two halves + 'หรือ' seam + shared footer), few words: grades chips (Dek 70/เด็กใน, Dek 71/72), track name, one line of what you do, Project chips เกม Roblox Unity / เว็บไซต์ แอปพลิเคชัน, picture with small hamster; footer = name, date, 'วันสุดท้าย เปิดบูธนำเสนอผลงานออนไลน์', buttons. Prefixes cx/ck clash with legacy CSS — use hhc-. Map app navy/blue UI recoloured to site palette (patch.py swap list over guides/discovery/styles.css).
- 2026-12-01 (owner: banner should be ~10% words, picture-led; ref = full-bleed card with title top-left and stat row bottom): camp tracks are now .hhb cards — full-bleed picture, track name + one line, grades pill top-right, 3 short stats along the bottom, small hamster; orange 'หรือ' square between; heading swap word restored. Desktop map section back to 100svh-60 so the arrow and roaming hamster stay on screen (bottom fade band kept).
- 2026-12-01: camp cards — no stat dividers, no picture labels, 'เด็กใน' dropped; Portfolio picture = composed board (img/camp-portfolio-board.webp: cut pages on a warm desk); hamster speaks the hook ('…?') bottom-right; desktop shows 'ชี้ดูว่า 3 วันได้อะไร' and pointing slides the 3 stats up (dark wash, hamster lifts); phones show stats always.
- 2026-12-01: hover hint chip removed; camp card pictures = img/folio.webp (open portfolio book by a laptop) and img/g-quest.webp (game level map on a tablet), both already on the site; the composed boards kept unused.
- 2026-12-01: camp cards back to the owner's pictures (portfolio board, concept board); grade pills removed; cards separated by a gap with 'หรือ' in it (no touching seam); logos in the bottom row (TCAS70 on Portfolio, Roblox Studio + Unity on Project). Waiting on owner for icon pictures to replace the remaining stat words.
- 2026-12-01: camp cards taller (desktop clamp(560px,78vh,820px), phones 4/5.4); bg object-position tuned.
- 2026-12-01: camp cards run edge to edge (.hhb width 100%), desktop height clamp(520px,72vh,760px).
- 2026-12-01: phones get a full-width 'Portfolio | หรือ | Project' switch and one big card (swipe also switches) — components/map/CampCards.tsx; computer unchanged (two wide cards).
- 2026-12-01: Portfolio card picture = img/camp-portfolio-board2.webp, composed from owner's refs (interview illustration cropped without logos, portfolio template pages สารบัญ/จดหมายแสดงเจตจำนง(SOP)/เกียรติบัตร/Transcript; no faces). Third-party art — replace with own when available.
- 2026-12-01: camp cards — no hover reveal; title on a cream square label top-left; logos always visible; stat words removed; callouts (orange pulsing dot + line + dark label) pop in when the section is seen: Portfolio ซ้อมสัมภาษณ์กับกรรมการ/จัดหน้าพอร์ต/เขียน SOP, Project ออกแบบด่าน/ออกแบบฉาก/ออกแบบตัวละคร (points in map.ts, % of a 16:10 art box sized with container units so dots stay on target); labels flip left past 55%; phones: hamster bubble above the hamster.
- 2026-12-01 (owner liked the old 'ได้พอร์ต 1 เล่ม' look): card label = small track name above a big outcome headline (TCAS70 logo + ได้พอร์ต 1 เล่ม / ได้คอนเซ็ปเกม); Project label dark.
- 2026-12-01 (owner: too busy, boxes behind headline): headline sits on the picture (top gradient, white text, no white/black box), Roblox/Unity logos removed, callouts quieter (small cream chips, 10px dot, no pulse).
- 2026-12-01: TCAS70 logo cut out (img/st-tcas70-cut.webp, sticker border flood-filled away); Project board = img/concept-board2.webp with the owner's CONCEPT box in the middle (callout คิดไอเดียเกม); hamster questions now orange bubbles, bigger hamster, gentle bob.
- 2026-12-01: callout dots placed on their subjects (coords measured from the 1600x1000 boards); TCAS logo 1.7em; hamster question = orange strip along each card's bottom with the hamster at its right (checked: no label/strip/headline overlap at 1280/1440/1920/390).
- 2026-12-01: TCAS logo = owner's clean file (img/st-tcas70-clean.webp, white bg removed); Portfolio card top uses a cream wash + dark headline so the navy logo reads; Project board = img/concept-board3.webp with the owner's game loop chart (callout วางระบบเกม); 'คิดไอเดียเกม' callout removed.
- 2026-12-01: all map speech bubbles / captions / chat bubbles / chat bar white with dark text, orange highlights (embed.css override).
- 2026-12-01: menu 'ผลงาน' (top nav + phone drawer) opens https://www.hamsterhub.co/nest in a new tab (legacy_next.py NEST); other in-page #works links unchanged.
- 2026-12-01: SwapWord no longer measures widths (stale after returning to home left a gap); inactive words are absolute, so the box always fits the current word.
- 2026-12-01: hamsters removed from camp cards (question strip stays); outcome headline bigger (clamp 38–60px), TCAS logo 1.45em, track name as small orange tag, stronger top wash.
- 2026-12-02: shelf wraps around with real works (no plain ALL FOR ONE spines); body overflow-x clip so the about-page TV sticky stage works again
- 2026-12-06: home camp section is now the AI KICKSTARTER 3 banner (components/map/KickBanner.tsx, KICK in lib/map.ts; Portfolio Camp ended 6 ธ.ค., CampCards kept). One message "ทำผลงาน[เกม/เว็บ]ใน 3 วัน", real work from the camp page (img/kk-*.webp), หรือ sits in the gap between the two tracks. Links go to pepesx231.github.io/AIKICKKK-3 (#register for สมัคร) — swap if the team has a hamsterhub.co camp URL.
- 2026-12-06: bigger nav logo (พี่เก้น). All for One shelf: works with `star` get a gold-foil book (spine, cover seal, one fleck burst). Only SmartParkin' has a prize on the live Hall of Fame sheet (All for One University 2026 trophy); TripOra relabelled to its sheet value (IoTE KMITL 2026 Showcase).
- 2026-12-06 (2): KK banner: pictures cleaned (baked shadows cut at the image edge removed, cropped), bigger; phones get a สายเกม|หรือ|สายเว็บ switch over one picture. สมัคร opens the team LINE (camp FAQ: "สมัครโดยทัก LINE ทีมงาน"). Checked all 38 shelf works against the live Hall of Fame sheet (match). Game Show: Potatogame + The Last Host awards from the sheet. OPEN: sheet says "Apocalypse Building" by มิกกี้ with "ทุน Depa 200,000"; site says Apocalypis Building by น้องฟาร์ "ชนะเลิศ depa 2026" (owner earlier). RE//SLASH: sheet "Asian Game Talent Showcase 5", site "TGGS 2026 Top 12". Waiting for owner.
- 2026-12-06 (3): map-app rebuilt from น้องไอดิน's latest (1d76eef = the folder the owner sent, checked byte sizes). New from him: Hamster Studio script (hamster's words + promo events, e.g. AI Kickstarter 3 pitch linking hamsterhub.co/aikick3), live Hamster Nest titles/media in the hall-of-fame data. Our side: snapshot of /api/mascot-script → map-app/mascot-script-api.json (VITE_MASCOT_URL), Studio editor off in our copy (it saves through his server), promo boxes in site style (embed.css), Thai pin label ("… มีผลงาน 2 ชิ้น"), /portraits and /logos now prefixed (they 404'd before), map_app.py keeps clips web/lib uses (the Nest data no longer references them). Guide (Netlify) unchanged: contract is the same. Banner "ดูรายละเอียดค่าย" → hamsterhub.co/aikick3.
- 2026-12-06 (4): nav logo bigger again (60px desktop, 46/42px phones; owner)
- 2026-12-13: map-app rebuilt from น้องไอดิน's latest folder (the owner's download, no git): 5 living-map events (TripOra, The Last Host, Re//Slash, PROJECT NONE X, Escape Rolling), follow/zoom camera, secret toast, mascot reactions, zoom-only event SFX (map-app/audio/events, 15 files). Our patches (map_patches) applied as before; clips the shelves use restored from our own processed copies. Hamster promo now AI Kickoff (dev/builds/map_promos.json overrides the snapshot's promo items on every rebuild; links hamsterhub.co/kickoff). Home banner = AI Kickoff (components/map/KickoffBanner.tsx, KICKOFF in lib/map.ts): owner asked for the team's winter banner as is — scene img/ko-scene.webp (team art, baked text painted out), wordmark img/ko-logo.webp, holly img/ko-holly.webp, live copy and buttons on top; the apply button is a CSS red pill with the banner's own snow cut out (img/ko-snowcap.webp; owner: drawn snow looked fake, whole-button picture had a cut edge and was soft); banner is a rounded card inside the page margins (max 1360px wide, 12:5, 500–600px tall; owner: not edge to edge); phones end on the banner's snow (img/ko-snow.webp). Scene, wordmark, holly, snow cap and snow ground were upscaled 4x with Real-ESRGAN anime 6B (owner: picture not sharp; the source banner was only 1920 wide) — swap in the team's full-size art if they send it. Rounded corners are this banner's look; written with 50% (max/min) so legacy/js/042.js does not square them. KickBanner (AI KICKSTARTER 3) kept unused.
- 2026-12-20: HamsQuest in the menu (desktop pill + phone drawer), opens village.hamsterquest.com in a new tab (owner: just the tab bar)
- 2026-12-20: HamsQuest menu hover: letters hop once (8-bit steps), gold pixel '!' quest marker pops and bobs, pixel underline marches (site_extra.css nq-*)
- 2026-12-20: activity page is driven by one list, dev/builds/parts/events.js (ISO dates). Runtime picks the big card (ongoing > next > latest), its tag/countdown/colour, the year, the count and filters from the visitor's date. Added Portfolio Camp (4–6 ธ.ค.), AI Kickstarter 3 (11–13 ธ.ค.), AI Kickoff (18 ธ.ค.) with img/ev-*.webp. New event = one entry in events.js.

## 22 ธ.ค. 2569: หน้าทดลอง Home 2026 (ลิงก์แยก ยังไม่แทน Home เดิม)
- **หน้าหลัก `/next/`** (ตั้งแต่ 31 ธ.ค. รอบ 18; ลิงก์เก่า `/next/home2026/` เด้งมาที่นี่) = Home ตามโครงพี่ไอดิน (app/page.tsx, components/home26/, app/home26.css) และ `/next/start/<id>/` = หน้าคอร์สแบบเดียวใช้ทุกคอร์ส ข้อมูลอยู่ที่ lib/pathway.ts
- ค่าที่ครอบด้วย `S(...)` ใน lib/pathway.ts เป็นตัวอย่าง (ขีดเส้นประบนหน้าเว็บ) รอทีมยืนยัน ก่อนใช้จริงต้องแก้ และเอา `robots: { index: false }` ออก
- จอแรก (22 ธ.ค. รอบ 2) = components/home26/HeroStage.tsx: คำบนพาดหัวสลับ เกม/เว็บ/แอป/IoT และรูปผลงานประเภทนั้นสว่างบนแผนที่ หมุดเป็นรูปผลงาน (lib/pins.ts) แตะแล้วข้อความหาย แผนที่เต็มจอ
- Home 2026 รอบ 22 ธ.ค. ค่ำ (เจ้าของสั่ง): เอาแถบทางลัดแฮมสเตอร์ออก; แผนที่โชว์รูปผลงานครบทุกประเภท 1 รอบแล้วพับเป็นหมุด (สี+ไอคอน = ประเภท); คอร์สเป็นบันไดตามขนาดงาน (`h26-ladder`); "ติดมหาลัย" คำเดียวตัวใหญ่; รูปบรรยากาศกลับไปแบบโพลารอยด์ (`PRINTS`); กระบวนการ = 4 คำ ลอง ทำ ตรวจ โชว์ (`home26/Panels.tsx`)
- Pathway คืออะไร (โพสต์ Course 2027 + Miro พี่ไอดิน): Free = part of project, Pathway 990 = small to mini project, Starways 1990 = mini project + เมนเทอร์, Star_up x12 = commercial product. Path ทดลองฟรี > ซื้อ Pathway > ต้องการ skill > ซื้อกลุ่มดาว. คนสร้าง Path ตรวจเควส, Trainer ช่วยใน community. เสาร์ Tutorial / อาทิตย์ First Meet 19:00-21:00 (ยังไม่ได้ลงเว็บ). ระยะเวลาและราคา Star_up ยังไม่มี ห้ามแต่ง
- รูปจริง `win-*.webp` จากเจ้าของ: Bangkok Bank x MIT Media Lab AI & Robotics Hackathon 2026 (AI Game Making: Winner, 2nd Runner-up), Rising Star Student (Game Talent Showcase 5, depa), บูท RE//SLASH, ถ้วย NSC 2025 ของไอดิน. ยังไม่รู้ชื่อทีมและชื่อเกม
- ลำดับตอนเปิด (เจ้าของ 22 ธ.ค.): หน้าโหลดเปิด > แผนที่ตก > ผลงานผุดจากพื้น > คำเริ่มสลับ (HeroStage ค้างเฟรมของแผนที่ไว้จนหน้าโหลดเปิด) ไม่เอาแบบผลงานตกลงมา
- แผนที่เปิดด้วย ?photo เพื่อซ่อนหมุดตัวเลข 3D (แก้ใน map-app/assets/ThailandMap-*.js และ dev/builds/map_app.py) หน้า Home เดิมไม่ใช้
- เจ้าของไม่ชอบคำว่า "ไม่มีใครดุ" และไม่เอาเกมให้ลองทำบนหน้า (คนงงว่าเกี่ยวกับยื่นมหาลัยยังไง)
- เรื่องไอดิน = Story.tsx ข้อมูลมาจากคลิป story-nsc และสไลด์ s-showcase1
- ห้ามใช้ลิงก์ #courses, #works ในหน้านี้ ระบบเมนูเก่าจะพาไปหน้าอื่น ใช้ปุ่มใน Cuts.tsx แทน
- ใน next/ รอบนี้เพิ่มเฉพาะไฟล์ของหน้าใหม่ หน้าเดิมไม่ได้ build ทับ

## Wireframe Home (23 ธ.ค. 2569) - ทำก่อน แก้หน้าจริงทีหลัง
จากคลิปคุยกับพี่ไอดิน 2 คลิป (01:00 และ 01:08). ไฟล์: `wire/` (HTML ธรรมดา ไม่ผ่าน Next)
- รอบนี้ขอแค่ wireframe กล่องเทา ไม่ใส่คอนเทนต์ ดูว่า layout อ่านแล้วเครียดไหม ผ่านแล้วค่อยลงหน้าจริง
- คอร์ส = แถบยาวเรียงลง 4 แถบ จบใน 1 จอ ไม่ต้องเลื่อน: โลโก้ | ชื่อ + คำอธิบาย | ราคา | วันที่เรียน | ปุ่มสมัคร, ใต้สุดปุ่มดูเพิ่ม, กดแถบเข้าหน้ารายละเอียด. 4 แถบนี้คือตัวเด่นที่เลือกมาแล้ว ไม่ต้องมีหัวข้อ "แนะนำ"
- แต่ละแถบคือคอร์ส/โปรเจกต์ที่เปิดอยู่ (เกม เว็บ ฯลฯ เรียนผ่าน HamsQuest) เลือกอันไหนก่อนก็ได้ ห้ามทำเป็นขั้นบันได คนเข้าใจว่าต้องเรียน 1 2 3 4 ตามลำดับ
- ผลลัพธ์เรียงลง: งานแข่ง > มหาลัย > ผลงานเด่น. รูปเป็น preview ไม่เต็มจอ ตัวหนังสือไม่ใหญ่เกิน
- เมนูใช้คำอังกฤษง่ายๆ: Activity, Award, About. LINE ไม่อยู่ในเมนู ไปอยู่ล่างสุดหรือในโปรไฟล์

### Path แทนคอร์ส (23 ธ.ค. 2569 เจ้าของสั่ง "ขอแบบ apple", "มันไม่ใช่คอร์ส เป็น path ๆ ไป")
- แทนแถบ 4 แถบ: การ์ดใหญ่เลื่อนเองแบบไฮไลต์ของ Apple (`web/components/home26/Paths.tsx`), แถบล่างเป็นชื่อประเภท เกม เว็บ แอป IoT ให้เห็นครบ 4 อันทีเดียว, มีปุ่มหยุด, จบใน 1 จอ
- ข้อมูลอยู่ที่ `PATHS` ใน `web/lib/pathway.ts` หน้ารายละเอียด `/start/<id>` ใช้ template เดียว. ชื่อ Path ทั้ง 4 เป็นชื่อที่เราเสนอ ทีมยังไม่ยืนยันว่าเปิดจริง และยังไม่มีวันเรียน
- หน้า start/pathway, starways, starup เอาออกแล้ว: Pathway 990 กับ Starways 1,990 เป็นราคาในหน้า Path, Star_up รอทีม

### หน้า Home 2026 ลงตาม wireframe แล้ว (23 ธ.ค. 2569)
- ทุกช่วงเหลือประมาณ 1 จอ, ของที่เกินอยู่หลังปุ่มลูกศร (`web/components/home26/Slides.tsx` ใช้กับงานแข่ง มหาลัย ผลงานเด่น). ปุ่มหายเองถ้าของพอดีจอ
- ช่วง Thailand Game Show เต็มจอ ยุบเป็นสไลด์หนึ่งใน "งานแข่ง" (ของเดิมยังอยู่หน้า Home เก่า)
- เมนูของหน้าทดลอง: Activity, Award, About, HamsQuest และไม่มี LINE (`Menu.tsx`). หน้าเดิมทุกหน้าไม่เปลี่ยน

### ตัดคำ การ์ดเส้นทาง หมุด 3D (23 ธ.ค. 2569)
- เจ้าของ: "text เยอะมาก เครียด ไม่ hook". หัวข้อช่วงเหลือบรรทัดเดียว ไม่มีคำโปรย คำอธิบายใต้รูปไม่เกิน 1 บรรทัด. อย่าเติมกลับ
- จอแรก: "[เกม/เว็บ/แอป/เครื่อง] นี้ เด็กทำ" + "ชิ้นต่อไป ของน้อง" + ปุ่ม ลองฟรี ปุ่มเดียว
- "เลือกเส้นทางของน้อง" = แถวการ์ดแบบ Apple Store (สี ชื่อ ราคา ผลงานจริงตัดพื้นหลัง `img/p-*.webp`); สีอยู่ใน `web/lib/pathway.ts` (`tint`, `floor`, `cut`). `Paths.tsx` เลิกใช้
- หมุดบนแผนที่ = รูปเรนเดอร์ 3D หมุน 16 เฟรม (`img/pin3d-*.webp`). ผลงานโผล่ตามคำบนพาดหัว แล้วพับกลับเป็นหมุด
- `Slides.tsx` เลื่อนไปที่ขอบใบจริง (เดิมคิดระยะคงที่ แถว 2 ชั้นกับรูปกว้างบนมือถือทำให้ปุ่มค้าง)

### รื้อหน้าทดลอง 5 ช่วง (24 ธ.ค. 2569) แทนของเดิมด้านบนทั้งหมด
- ลำดับ: hook > แผนที่ > เส้นทาง > เวที > มหาลัย > นี่ไม่ใช่การบ้าน > เรียนกันแบบนี้แหละ > ฉากจบ. แต่ละช่วงมีสีพื้นของตัวเอง หัวข้อละไม่กี่คำ
- `Hook.tsx`: "เล่นมาเยอะแล้ว สร้างเองบ้าง" ผลงานจริงพุ่งออกจากจอยแฮมสเตอร์ กดแฮมสเตอร์แล้วพุ่งอีก. ไม่มีแผนที่ในจอแรกแล้ว
- `MapStage.tsx`: ผลงานยืนขึ้นครั้งเดียว แล้วกลายเป็นหมุดถาวร ไม่กลับเป็นรูปอีก (เจ้าของสั่ง). ชี้หมุดเห็นรูปขนาดเดียว หมุดไม่ขยับ. แผนที่โหลดหลังจอแรก
- `Stage.tsx` งานแข่ง: คำว่าได้อะไรอยู่ซ้าย ภาพเวทีเต็มขวา. เจ้าของไม่ชอบคำ "แข่งแล้วชนะ"
- `Shelf.tsx` มหาลัย: แกนคือมหาลัยของเด็กทุกคน เล่มกลางเป็นพอร์ตเปล่า "ของน้อง" มีรุ่นพี่ขนาบ
- ฉากจบ `Credit.tsx`: จอไตเติลเกม "สร้างโดย [ชื่อน้อง]" พิมพ์ชื่อได้ ไม่ส่งและไม่เก็บ
- `Slides.tsx` เหลือใช้แค่แถวเส้นทาง
- ระวัง: ใน `transform` อย่าคูณ `var(--s) * var(--bw)` ต่อกันหรือใช้ `min(var(--a),1)*px` เบราว์เซอร์ตีเป็น none

## ทำหน้าทดลองใหม่ตามโครงพี่ไอดินทีละบรรทัด (24 ธ.ค. 2569 รอบ 2) - ใช้แทนหัวข้อ "รื้อหน้าทดลอง 5 ช่วง"
- เจ้าของไม่ชอบรอบก่อน: พื้นสีเต็มจอทุกช่วง (ให้กลับเป็นพื้นครีมเดิม), คำที่ต้องตีความ ("นี่ไม่ใช่การบ้าน", "ขึ้นเวทีจริง"), แผนที่ที่ไม่วางแบบหน้าเก่า, รูปถูกตัดตอนย่อเว็บ
- ลำดับ: Banner (ทางลัด 4 ใบ เลื่อนเองจนกว่าจะมีคนกด) > เลือกเส้นทางของน้อง > แผนที่ (วางแบบหน้า Home เดิม) > Wins (งานแข่ง) > มหาลัย > ผลงานเด่น > รูปบรรยากาศ > 4 ขั้นจากศูนย์จนมีผลงาน > Voice (คำของน้องไอดินเองในคลิป) > จอ "สร้างโดย [ชื่อน้อง]"
- หัวข้อต้องเป็นประโยคที่คุณป้าอ่านแล้วเข้าใจทันที ห้ามเล่นคำ
- ขนาดทุกอย่างอิงคอลัมน์ 1240px ไม่อิงความสูงจอ ต้องเช็กตอนย่อเว็บ 50% (จอ 3826x1842) ด้วย
- รูปบรรยากาศที่มีกว้างแค่ 450-540px ขยายใหญ่ไม่ได้ ถ้าได้ไฟล์ใหญ่ให้เปลี่ยนใน PLACE (page.tsx)

## หน้าทดลอง รอบ 25 ธ.ค. 2569 - ใช้แทนรายการลำดับของรอบก่อน
- ลำดับ: Hero (หนังสือเรียนเล่มยักษ์ "เปลี่ยนการศึกษาไทย ให้เด็กได้สร้างของจริง") > เลือกเส้นทาง > แผนที่ปักธง > Wins (โปสเตอร์ที่ 1) > มหาลัย > ขายได้จริง > เรียนกันแบบนี้แหละ (Scrap) > Road (น้องไปได้ไกลกว่าที่คิด)
- เจ้าของสั่ง: ไม่เอาแถบทางลัดใต้จอแรก, ไม่เอาหมุดไอคอนแยกเกม/เว็บ (จังหวัดหนึ่งมีหลายประเภท), ไม่เขียน 48 คน, ไม่เอา 4 ขั้นจากศูนย์, ตอนจบเป็นเส้นทาง
- พาดหัวต้องบอกตัวตน Hamster Hub ไม่ใช่แค่ "เด็กชอบเล่น" (กลุ่มลูกค้าคือเด็กที่สนใจอยู่แล้ว)
- img/h26-book.webp เป็นภาพเจน (Figma) พื้นโปร่งใส; img/h26-idin-cut.webp คือรูปจริงของไอดิน ตัดพื้นหลังออกอย่างเดียว ไม่แก้ตัวคน
- ref ของเจ้าของ: มุมกล้องสูง ตัวเล็กบนพื้นใหญ่ เงายาว ถนนโค้ง, ภาพวาดเต็มจอขยับตามเมาส์, กระดาษตัดแปะ, ปาดพู่กัน

## หน้าทดลอง รอบ 25 ธ.ค. (2) - ใช้แทนรอบก่อนตรงจุดเหล่านี้
- จอแรก: ห้ามใช้ภาพเจน, ไม่มีบรรทัดรอง. พาดหัว "เด็กไทยเก่งกว่าที่ข้อสอบวัดได้" (เจ้าของชอบมาก ห้ามแก้คำ) + กระดาษคำตอบข้อสอบระเบิดออก น้องจริง (พิมพ์จุด h26-k1..3) พุ่งออกมากับเศษกระดาษที่เป็นผลงานจริง (h26-w1..12)
- แผนที่: ธงโบก ปักลงมาจากข้างบน แต่เนื้อต้องเหมือนแผนที่: สีเรียบ ขอบขาวบาง ด้านข้างสีน้ำตาล ไม่มีลายพับผ้า
- "ขายได้จริง มีคนซื้อจริง" เป็นตัวตรง ไม่เอาป้ายราคาเอียง
- Scrap: เอาคลิป "ผมเคยเป็นตัวถ่วง" ออก (ไม่เกี่ยวกับการเรียน) เหลือ 6 รูป
- ตอนจบ (Road.tsx): วิวหุบเขากระดาษตัดจากภาพเจน Figma (เจ้าของเลือกเอง 25 ธ.ค. รอบ 5 ไม่เอาพื้นขาวโล่ง) แยกเป็นชั้น h26-sun / h26-land / h26-crest + หนู h26-ham ตัวเล็ก (เจ้าของบอกตัวใหญ่ดูเครียด) แสงวาดด้วยโค้ด ห้ามมีวงคลื่นพลังตอนพระอาทิตย์ขยาย. ทุกตำแหน่งเป็นพิกเซลของภาพ 1536x864 (--u) ธงบอกจุดแก้ที่ STOPS (คอม/มือถือ)
- แผนที่ (25 ธ.ค. รอบ 6): ไม่มีธง ป้าย หรือเส้นโยงแล้ว (เจ้าของบอกรกและไม่เข้ากับแผนที่) จังหวัดที่มีผลงานนูนขึ้นเป็นบล็อกส้มจากแผ่น 3D จริงของแผนที่ คนเยอะนูนสูง ทั้งแผ่นคือปุ่ม กดกลุ่มแล้วซูมลึกจนชื่อวางบนจังหวัดได้. ใช้ hook window.__hhMap ที่ map_app.py ใส่ให้ตอน build แผนที่ (Home เดิมไม่ได้เปิดใช้ จึงไม่เปลี่ยน)
- แผนที่ตอนซูม: หัวข้อ "2026 Ham's Projects" หายไป (เจ้าของสั่ง) และหนูในแผนที่หลบ. แผนที่วิ่งอยู่ใต้หัวข้อโดยเว้นที่ด้วย data-room บน iframe จึงไม่กระตุก
- (คำเก่า ดูบรรทัด "ท้ายเว็บ" ข้างบน) ฉากจบ (รอบ 9, Finale.tsx + beam.ts): คำเดียวบรรทัดเดียว "ทุกความฝัน [หนู] มีวันแรก" ลงพร้อมกัน (เจ้าของ: ให้ความหวัง ให้คิดถึงตัวเองโดยไม่พูดเจาะจงว่า "น้อง"; ไม่ชอบ "คนต่อไปคือน้อง", "โลกรอน้องอยู่", "อนาคตสร้างเองได้"; คำของเจ้าของเอง "พร้อมคว้าโอกาสรึยัง" เป็นตัวสำรอง) ห้ามมีบรรทัดรอง (เจ้าของสั่ง). เล่นเอง 2.6 วิ ระหว่างนั้นล็อกจอ เลื่อนลงข้ามไม่ได้ (เลื่อนขึ้น = ปล่อย). แสงจางหมดก่อนถึงท้ายเว็บ และหัวเว็บใช้สีเดียวกับฉาก จะได้ไม่มีขอบตัด. ไม่มีรูปผลงาน. หนู h26-back.webp คือตัวที่เจ้าของเลือกเอง อย่าเปลี่ยน
- เส้นทาง (รอบ 11, Paths.tsx + Bend.tsx, webgl): หัวข้อ "เส้นทางของน้อง" การ์ดแบบหน้าร้าน Apple (เจ้าของสั่ง: สองสีเรียบ ชื่อกับราคาบน ของใหญ่ล่าง มุมมน ปุ่มกลม) บวกลูกเล่นแก้วโค้งของ pin.it/3uurtDf8k เฉพาะที่ขอบจอขวา (รอบ 12 เจ้าของ: ไม่ต้องมีฝั่งซ้าย) แถวเริ่มชิดซ้าย ไม่วน ห้ามใส่แถบชื่อ เกม/เว็บ/แอป กลับ (เจ้าของสั่งลบ) และไม่เอาการ์ดพื้นมืดไล่แสง
- ผลงานพิสูจน์ (รอบ 10, Proof.tsx): หัวข้อ "เด็ก Hamster Hub ทำได้จริง" เป็น "ถนน" สีส้มวาดตัวเองตามการเลื่อน คำใหญ่อยู่ในถนน รูปสลับซ้ายขวา รูปสีเต็มเสมอ พุ่งออกมาจากถนนเมื่อถนนถึง (ห้ามขาวดำ เจ้าของว่าทุเรศ) (ref โปสเตอร์ไทม์ไลน์แถบแดง) เจ้าของสั่งเอาออก ห้ามใส่กลับ: หนูนั่งขอบรูป, แถวรูปย่อ, ปุ่ม "ดูรายละเอียดผลงาน", รูปซ้ำ มี "2026" เล็กๆ เหนือหัวข้อ ที่ 1 = "การแข่งขันเทคโนโลยีระดับประเทศ" (คำของเจ้าของ) เจ้าของยืนยัน (ธ.ค. 2026): ที่ 1 ของน้องไอดินเป็นปี 2026 (lib/site.ts กับ lib/works.ts ของหน้าเดิมยังเขียน NSC 2025)
- แสงฉากจบขยับตลอดนิดๆ (รอบ 10, beam.ts)
- หัวข้อทุกช่วงใช้ Noto Sans Thai 800 (--font-head) เจ้าของบอก Kanit 900 อ่านยาก ลายกระดาษข้อสอบจอแรกจาง
- รอบ 25 ธ.ค. (3): จอแรกปิดขอบล่างด้วยขอบกระดาษฉีก (.h26-tear). ลำดับผลงาน: แผนที่ > ที่ 1 ของประเทศ > Thailand Game Show (จอเล็ก .h26-tgs) > ขายได้จริง > น้องก็ติดมหาลัยได้
- แผนที่หล่น: ต้องเห็นแผนที่ 66% ก่อนถึงปล่อยให้หล่น และ MapFrame ห้ามบอกแผนที่ว่า "อยู่นอกจอ" ก่อนหล่นเสร็จ ไม่งั้นแผนที่ข้ามท่าหล่น. ธงไม่ทับกัน: spread() ใน MapStage ยืดเสา/กลับด้านธง ทำใหม่ทุกครั้งที่ซูม

## Home 2026 รอบ 30 ธ.ค. 2569 - แก้ตามรีวิวพี่เก้นใน Discord
- จอแรก: พาดหัวบอกของที่ขาย "ยังไม่มีผลงานยื่นพอร์ต มาสร้างเกมของตัวเองใน 2 สัปดาห์" + 2 ปุ่ม (ค่าย, งานวันเด็ก). เอาคลิปแอนิเมชันของโมออก (ไฟล์ mo* ยังอยู่ใน public/home26 แต่ไม่มีหน้าไหนโหลด) ใช้ `works.mp4` ที่ตัดจากคลิปเกมจริงของน้องๆ ชื่อเกมกับคนทำเปลี่ยนตามเวลาใน `FILMS` (Premiere.tsx) ถ้าตัดคลิปใหม่ต้องแก้ `at` ให้ตรง
- โซนขาย (.hh-offers): เริ่มและจบด้วยขอบกระดาษฉีก. Camp เป็นแถวกว้าง 2 แถว (Camps.tsx) มีวันเรียน ราคา ปุ่ม แทนการ์ด WebGL (Paths.tsx, Bend.tsx เลิกใช้)
- ข้อมูลค่ายเกมมาจาก hamsterhub.co/aib: 28 ธ.ค. – 8 ม.ค., Discord, 990 เหลือ 490. หลัง 8 ม.ค. ต้องแก้การ์ด พาดหัว และปุ่ม
- Thailand Game Show: เอาแผ่นสีที่วิ่งบังจอออก เหลือเฟดสั้นจากเฟรมสุดท้าย และใช้คลิป Apocalypis ที่ตัดช่วง glitch "ZOMBIE" ต้นคลิปออก (home26/apocalypis.mp4) เฉพาะหน้านี้
- มหาลัย: ปกวนเป็นวง ไม่มีฝั่งว่างแล้ว. พี่เก้นให้ถามทีม Data ว่าช่วงนี้ดีไหม ยังไม่มีคำตอบ
- "2026 Success Story" ใช้คลิปขอบคุณปี 2026 ของทีมแล้ว (Story2026.tsx, home26/story2026.mp4 ย่อจาก "new year 1.mp4") เล่นเองแบบไม่มีเสียง มีปุ่มเปิดเสียง

## Home 2026 รอบ 30 ธ.ค. (2) - เจ้าของสั่ง ใช้แทนรอบก่อนตรงจุดเหล่านี้
- จอแรก (รอบ 8 ใช้ตัวนี้, Premiere.tsx + pool.ts + `.hs` ใน premiere.css): ฉากเดียวทั้งจอ วาดสดด้วย WebGL2 ไม่ใช้ไลบรารี. ลำดับสำคัญ: คลิปโม > พาดหัวสั้นบรรทัดเดียว > ปุ่ม > ที่เหลือเป็นของประกอบ ต้องเล็กและเงียบ (เจ้าของ: "อย่าให้ทุกอย่างดูสำคัญเท่ากันหมด อย่ากดดันคนอ่าน")
- คลิปแบน ๆ ไม่มีกล่อง: โมใหญ่อยู่กลาง แล้ว RE//SLASH, TripOra เล็กต่อไปทางขวา (`step()`). มีชื่อเฉพาะคลิปที่อยู่กลาง
- หนู: พีชบนห่วงยาง (เจ้าของชอบ ห้ามเปลี่ยน). ส้มกับเทาลอยท่ากางแขนเหมือนกัน ตัวกลมแบบโมจิ หน้าเล็ก มือเล็กจิ๋ว (ตามภาพหนู doodle ของเจ้าของ) รูปสองตัวนี้เจ้าของเจนเอง ต้นฉบับอยู่ dev/hero3d/owner ห้ามเปลี่ยนเอง. ลอยแล้วตกตีลังกาตาหมุน (`flier()`). ห้ามวาดหนูด้วยโค้ด/SVG
- ของที่บอกว่า Hamster Hub ทำอะไร: ลอยน้ำมีแค่ IoT กับ TCAS (`goods()`) เจ้าของให้ลบจอยเกม โน้ตบุ๊ก และเล่มพอร์ตแล้ว. TCAS ใช้โลโก้จริงบนธง (dev/hero3d/tcas-logo.png, flag.py)
- พาดหัวคำเจ้าของ "ยังไม่มีพอร์ต ยื่นมหาลัยปีนี้ ทันไหม?" ตัวเล็ก ห้ามขยาย. ใต้คลิป "ทัน! เกรดไม่สวย ไม่เคยแข่ง ก็ติดมาแล้ว / เพราะเอาผลงานจาก Hamster Hub ไปยื่น" + ปุ่มเดียว ห้ามใส่ราคา
- จอแรกมือถือเป็นเลย์เอาต์ของตัวเอง (กว้าง/สูง < .92): คลิปเดียวใหญ่ ปัดหรือแตะอันข้าง ๆ เพื่อเลื่อน แตะอันกลางเพื่อดูคลิปเต็ม เล่นทีละคลิป ปุ่มใหญ่อยู่ช่วงนิ้วโป้ง. ตัวเลขในโค้ดคือ `tall`
- เครื่องช้าจะลดความละเอียดเอง. ไม่มี WebGL = เห็น still-wide/tall.webp ปุ่มยังกดได้. แก้ฉากแล้วต้องถ่าย still ใหม่ (dev/hero3d/still.js)
- จอแรกที่เจ้าของไม่เอาแล้ว ห้ามกลับไปทำ: ของวางบนเมฆ, พาดหัวยาวสองบรรทัด, น้ำตกที่ขอบล่าง, คลิปในกล่อง/กรอบ 3D, แพเหลืองขาว, พาดหัวทำจากเมฆ (อ่านยาก), นาฬิกา, หนูวาดด้วยโค้ด, ดอกทานตะวัน, ทีวี/วิทยุ, แฮมสเตอร์ปั้น 3D, เมฆปั้นหยาบ ๆ, วงล้อแฮมสเตอร์กับรูปตัดแปะบนพื้นสีเรียบ, โพลารอยด์ 4 ใบ
- รอยต่อจอแรกกับโซนกิจกรรม: ผิวน้ำที่ขยับจริง (`Waterline` ใน Water.tsx) กล้องจมน้ำแล้วต่อเข้าเส้นแสงใต้น้ำ (เจ้าของให้กลับมาใช้แบบนี้). ท้ายโซนค่ายเป็นผิวน้ำสว่างต่อเข้ากระดาษ (`Shoreline`) ห้ามตัดตรง
- การ์ดค่าย: สองใบเล็ก 310x400 แบบแถวสินค้า Apple (ref เจ้าของ) ข้อความน้อยอยู่บน สินค้าใหญ่อยู่ล่าง มุมกล้องต่ำ/ใกล้ ถูกขอบการ์ดตัด. หุ่นตัดจากคลิปเกมจริง (dev/hero3d/robot.py)
- คลิป 2026 Success Story กว้างราว 250px หัวข้ออยู่ข้างคลิป (มือถืออยู่บน) มีแค่หัวข้อกับคลิป ห้ามใส่คำบรรยายกลับ. หัวข้อ "น้องก็ติดมหาลัยได้" ไม่มีบรรทัดชื่อมหาลัย
- คลิป Success Story เปิดเสียงเอง ถ้าเบราว์เซอร์ไม่ยอม จะเล่นเงียบก่อนแล้วเสียงมาตอนแตะหน้าเว็บครั้งแรก (Story2026.tsx)
- แถบเมนูเปลี่ยนสีตามช่วงที่อยู่ใต้แถบ (Menu.tsx ตั้ง `html[data-bar]` = sky / deep / paper / night, สีอยู่ใน premiere.css). เพิ่มช่วงใหม่ต้องเพิ่มใน `BARS`
- ความลื่น: ของที่ขยับเริ่มหลังหน้าโหลดหายไป (`lib/afterLoader.ts`), ทุกอย่างหยุดเมื่อพ้นจอ, Water วาดแค่หนึ่งจอ, หน้า React ไม่รอสคริปต์เก่าก่อนเปิดหน้า, ไม่โหลดฟอนต์ซ้ำจาก Google. MapStage โหลดไฟล์แผนที่ล่วงหน้าด้วยชื่อไฟล์ตรง ๆ ถ้า build map-app ใหม่ต้องแก้ชื่อ
- รอเจ้าของตัดสิน: นับถอยหลังเป็นวัน/ชั่วโมงแทน 254 ชั่วโมง, ลิงก์ "2025 Success Story" ใน footer, ใครเป็นคนทำ TripOra (ในข้อมูลเว็บคือน้องเตอร์)
- Camp: การ์ดตั้งแบบเก่า 2 ใบ คลิปเต็มการ์ด มีบรรทัด "เหมาะกับ…" ห้ามมีขีดหรือจุดนำหน้า
- พื้นหลังโซนกิจกรรม: Water.tsx (WebGL) เส้นแสงขาวบนดำตาม pin.it/2MUgunNxr คลิปต้นทางเป็นของขายใน Adobe Stock ห้ามเอาไฟล์มาใช้. ไม่มี WebGL = พื้นดำ

- 2026-12-30 (รอบคมชัด + การ์ดค่ายใหม่ + อีเวนต์บนแผนที่):
  - จอแรก: `pool.ts` วาดแยก 3 ชั้น (เงา / ฟ้ากับน้ำ / คลิปกับตัวละคร) คลิปกับตัวละครคมเต็มจอเสมอ เครื่องช้าลดแค่ฟ้ากับน้ำ ชื่อคลิปวาดเท่าขนาดจริงบนจอ
  - คลิปกลางใช้ไฟล์ `<id>-l.mp4` (คอม 1280) หรือ `-m.mp4` (มือถือ) คลิปข้างใช้ `<id>.mp4` (โมไม่มีไฟล์เล็ก เพราะเริ่มที่กลางเสมอ)
  - กด RE//SLASH หรือ TripOra = มาอยู่กลางแทนตัวหลัก แล้วข้อความของมันค่อยขึ้น กดตัวกลางอีกที = เปิดคลิปเต็ม ไม่กดไม่มีข้อความ (ถ้าเครื่องไม่มี WebGL กดแล้วเปิดคลิปเต็มเลย)
  - TripOra = น้องเตอร์กับโม (ข้อมูลทีม + คลิปโม "ทำแอป Trip Ora อยู่") · ลบกระถาง IoT · "ปีนี้ทันไหม" เขียนติดกัน · เจ้าของโอเคกับโลโก้ TCAS
  - การ์ดค่ายเกม = คลิปหุ่นไฟ วนไม่มีรอยต่อ 5 วินาที: `dev/hero3d/robot.sh` (robot.py ตัดหุ่น, robot.html ไฟ, ภาพหุ่นต้นทางขยาย 4 เท่าคือ robot-frame4x.webp)
  - การ์ดค่ายเว็บ = ตาม ref pin.it/8vcSYy8Fl: พื้นขาว คำว่า "ร้าน" ใหญ่ดำโดนขอบตัด ของลอยใกล้ไกล ของ 3D มาจาก `dev/hero3d/shop/shop.py` (Blender) ความเบลออบในรูป ห้ามใช้ filter:blur กับของที่ขยับ
  - อีเวนต์บนแผนที่ (รถ ซอมบี้ คาตานะ) ยืนบนจังหวัดที่ยกตัว: `MapStage.tsx` บอกความสูงพื้น (`__hhMap.ground`) และ `dev/builds/map_event_lift.py` แก้ไฟล์แผนที่ที่ build แล้ว (map_app.py เรียกให้เองท้าย build)
  - ห้ามแก้ก่อนเจ้าของเลือก: หน้าตาแผนที่ (เสนอ 3 ทาง: จักรวาล / เหนือเมฆ / กลางคืนเรืองแสง) และ Thailand Game Show (เจ้าของจะหา ref ให้เอง)
  - ค้น Pinterest ได้โดยไม่ต้องล็อกอิน ผ่าน Playwright (อ่าน img ที่ src มี pinimg)
  - ให้ subagent สวมบทนักเรียน ม.5 กับผู้ปกครองลองใช้ แล้วแก้: ปุ่ม "อยากทำบ้าง" พาไป Camp (เดิมไปงานวันเด็ก), กดรูปรุ่นพี่ใบกลาง = ขยายใหญ่ (`Shelf.tsx` .hh-cover), ชื่อคลิปอยู่ใต้ภาพ ไม่ทับซับ, ไม่มีกรอบดำค้างหลังกด Esc
  - ยังรอเจ้าของ: ค่ายเกมเริ่มไปแล้ว 28 ธ.ค. ยังรับอยู่ไหม, นับถอยหลังเป็นวัน, ปี 2025/2026 ใน footer, ชื่อจริงนามสกุลจริงของเด็กบนแผนที่
- 2026-12-30 (แผนที่และ Thailand Game Show หลังเสนอภาพไอเดีย):
  - แผนที่: ลองปั้นเป็นภูเขานูนตาม pin.it/1extvkeXd แล้ว **เจ้าของไม่เอา** ("ไม่ดีเลยอะ อันเดิมดีกว่าเยอะ", 30 ธ.ค.) ใช้แผนที่เดิม ห้ามเสนอภูเขานูน/เสาแสงซ้ำ (สคริปต์ภาพลองอยู่ `dev/map3d/`)
  - Thailand Game Show: เสนอ 3 ทาง เจ้าของเลือก ค. กำแพงทีวีเก่า ("ค นะเวที") ทำแล้ว = `web/components/home26/TvWall.tsx` แทน ClipStage ในหน้านี้ (หน้าอื่นยังใช้ ClipStage)
    - ห้องเป็นภาพจาก Blender เจาะรู 5 จอ คลิปจริงเล่นอยู่หลังรู จอส้มกลาง = เกมหลัก กดจอเล็ก = สลับช่อง (มีซ่าแบบทีวี) กดจอกลาง = เดินเข้าไปดูใกล้ ๆ (มือถือ = เกมถัดไป) เปลี่ยนเองทุก 10 วิ
    - สีแสงในห้องอ่านจากคลิปที่เล่นอยู่ (ภาพ `spill` คูณสีจากคลิป) ลดการเคลื่อนไหว = ไม่เล่นเอง
    - ทำภาพใหม่: `dev/tvwall/pics.py` > `wall.py wide|tall base|spill` (ใช้ bpy, ราว 3 นาทีต่อภาพ) > `finish.py wide|tall` > `css.py` (เขียนตำแหน่งรูจอลง premiere.css เอง) คลิปจอเล็ก: `clips.sh`
    - เวทีแข่งเกม (`dev/stage/`) เป็นแค่ภาพเสนอ ไม่ได้ใช้

## Home 2026 รอบ 30 ธ.ค. (3) - ตามรีวิวพี่อุ๋ย 3 คลิป ใช้แทนรอบก่อนตรงจุดเหล่านี้
- **ใจความของรีวิว:** ใช้ความรู้สึกนำเหตุผล เข้าเว็บแล้วต้องมีความสุข ทุกชิ้นดูตั้งใจทำ อารมณ์เปลี่ยนได้แต่ต้องต่อกัน (ฟ้าสดใสตัดเข้าดำ = "ทำร้ายกัน") ทะเลเก็บไว้ได้ ปุ่มสมัครต้องจริงจัง
- **จอแรก** (`pool.ts`): คลิปเป็นใบเรือ 3 ลำ ชื่อผลงานเขียนบนตัวเรือ กดเรือข้างแล้วมาอยู่กลาง หนูสองตัวถือลูกโป่ง (ห้ามหมุน) หนูห่วงยางมีตัวโน้ตวิ่งออกมา มีเกาะไกล น้ำกระเพื่อมเฉพาะตอนกด เรือ ลูกโป่ง โน้ตวาดด้วย canvas ส่วนหนูใช้รูปของเจ้าของเท่านั้น ปุ่ม "สมัครทำผลงาน" ภาพนิ่ง `still-wide/tall.webp` ถ่ายใหม่แล้ว ถ้าแก้ฉากต้องถ่ายใหม่อีก
- **กิจกรรม + Camp:** พื้นกระดาษลายแทงขอบไหม้ (`Sheet.tsx`) "กิจกรรมวันเด็ก" ใหญ่มุมขวาบน หัวข้อ "แคมป์สร้างเกมและเว็บ ต้อนรับปีใหม่" การ์ดใหญ่ขึ้นบนคอม (เจ้าของ: ช่วงนี้แค่เปลี่ยนพื้นหลัง)
- **ลำดับ:** จอแรก, กิจกรรม + Camp, แผนที่ "Hams for Thailand", "Hamster in Top University", ฉากปิด. `#h26-uni` สูงอย่างน้อย 125svh เพราะฉากปิดดึงหน้าลงทันทีที่โผล่
- คลิปปีใหม่เป็น popup (`NewYear.tsx`) เซสชันละครั้ง ถึง 16 ม.ค. 2570. ปกส้มเขียน "เด็ก 69" (ในคลิปพูด 70 แล้วแก้เป็น 69 เสียงไม่ชัด ให้เจ้าของยืนยัน)
- Thailand Game Show ถูกเอาออก (เจ้าของ: "เอาออก") แต่เก็บ `TvWall.tsx` และ `public/home26/tv` ไว้. `Story2026.tsx`, `Water.tsx` ไม่ได้ใช้แล้ว
- **ยังรอ:** คลิปรวมผลงานแนวนอนจากทีม (รองอันดับ 2 ใส่หน้าผิดคน ต้องแก้ก่อน) แล้วทำช่วง Success Story; ยืนยัน "เด็ก 69"
- **ยังไม่ขึ้นลิงก์จริง** รอเจ้าของสั่งทุกครั้ง

## Home 2026 รอบ 30 ธ.ค. (4) - กระดาษแผ่นเดียวทั้งหน้า ใช้แทนรอบก่อนตรงจุดเหล่านี้
- โค้ดรอบ (3) มาจากแชทในคอมเจ้าของ (commit 621ab422 ในเครื่องนั้น ยังไม่เคย push) ประกอบขึ้นใหม่บน branch `claude/wonderful-archimedes-1zfhjg` จากสคริปต์เดียวกัน งานต่อจากนี้ใช้ branch นี้
- **ธีม:** ทะเล > กระดาษลายแทงแผ่นเดียว > ตะวันตก. `.hh-land` ห่อกิจกรรม แคมป์ แผนที่ รุ่นพี่ ไว้บน `Sheet.tsx` แผ่นเดียว (วาดเป็นแถบสูง 1100px ทีละแถบเมื่อเลื่อนใกล้) สีกระดาษอ่อนลงให้สบายตา ขอบล่างไหม้เข้าฉากปิดสีดำ พื้นใน iframe แผนที่โปร่งใส (PIN_CSS ใน MapStage) ตัวแผนที่ไม่ได้แก้
- **แคมป์:** กว้างเท่าแบนเนอร์ แคมป์ที่มีวันเรียนแล้วเป็นใบใหญ่ อีกแคมป์อยู่ข้าง ๆ ปุ่ม "ดูแคมป์" เหมือนกัน
- **รุ่นพี่:** ปกห่างขึ้นให้เห็นหน้า บรรทัด "รุ่นพี่ DEK69 17 คน" นับจากปกจริง (`dek69-1..17`) ถ้าเพิ่มปกต้องแก้เลข
- **ref:** Pinterest (The Islands / Portugal ของ epic: ภาพทะเลต่อขอบกระดาษเข้าแผนที่, Compass & Chart, Kingdom Rush Frontiers), hackclub.com (ชื่อ+อายุ+ผลงานจริง), polygence.org (ชื่อคน+มหาลัย)

## Home 2026 รอบ 30 ธ.ค. (5) - จอแรกใหม่ ใช้แทนเรื่องเรือในรอบ (3)

- เจ้าของไม่ชอบเรือใบ ห้ามเอากลับมา สั่งให้ "ทำตามที่พี่อุ๋ยบอก แต่ display เฟี้ยวกว่านี้"
- **จอแรก** (`pool.ts`): คลิป 3 จอเรียงเป็นกำแพงโค้งยักษ์ยืนในทะเล เปิดหน้ามาจอโผล่ขึ้นจากน้ำทีละจอ (กลางก่อน) น้ำสะท้อนภาพคลิปจริง กดจอข้างแล้วทั้งวงหมุนมา วนไม่มีสุด มือถือปัดได้ ชื่อผลงานตั้งบนขอบจอเหมือนป้ายโรงหนัง ดาวแปะมุมจอกลาง เมาส์ชี้จอไหนจอนั้นสว่างขึ้น จอข้างกว้างไม่เกิน 80% ของจอกลาง
- `at` ใน FILMS (`Premiere.tsx`) = จุดสำคัญของภาพตามแนวนอน ใช้ตอนจอข้างแคบจนต้องตัดภาพ
- ภาพนิ่งมี 2 ชุด แก้ฉากเมื่อไรต้องถ่ายใหม่ทั้งคู่: `still-wide/tall.webp` = ทะเลก่อนจอโผล่ (เห็นตอนโหลด) และ `flat-wide/tall.webp` = มีจอครบ (เครื่องที่ไม่มี WebGL)

## Home 2026 รอบ 30 ธ.ค. (6) - จอแรกเป็น "ดาวแฮมสเตอร์" ใช้แทนกำแพงจอโค้งในรอบ (5)

- เจ้าของบอก "หน้าแรกมันดีกว่านี้ได้ ไปหา ref เว็บดัง" ref ที่ใช้: Messenger (messenger.abeto.co: ทั้งหน้าคือโลกใบเดียวกับปุ่มเดียว), Apple (ของชิ้นหลักอยู่กลาง ตัวข้างเอียงหลบ ที่ว่างเยอะ), Apple TV (คลิปคือพระเอก ตัวหนังสือสั้น)
- **จอแรก** (`pool.ts`): ดาวทะเลกลมลอยบนฟ้า คลิป 3 อันยืนบนขอบดาว จับลากหรือปัดเพื่อหมุนดาวได้ (ปัดสั้นก็ไปอันถัดไป) กดคลิปข้างก็หมุนมา คลิปที่หมุนพ้นไปจะจมน้ำแล้วโผล่อีกฝั่ง คลิปเดียวกันจึงไม่โผล่ซ้ำ ระหว่างคลิปมีเกาะ (ประภาคาร ต้นมะพร้าว เต็นท์) วาดด้วย canvas เปิดหน้ามาดาวหมุนขึ้นจากข้างล่าง ตัวหนังสือค่อยตามมา (`data-up`)
- ทุกอย่างวัดเป็นหน่วยบนจอ (ครึ่งความสูง = 1) ขนาดดาวกับคลิปอยู่ใน `plan()`
- ภาพนิ่ง 2 ชุดเหมือนรอบ (5): `still-*` = ฟ้าก่อนดาวขึ้น, `flat-*` = มีดาวครบ แก้ฉากเมื่อไรถ่ายใหม่ทั้งคู่ และแก้ตำแหน่ง `.hs-mo/.hs-reslash/.hs-tripora` ใน css ให้ตรง

## Home 2026 รอบ 30 ธ.ค. (7) - ดาวดวงเดิม แต่คลิปอ่านออก หนูจับเชือกจริง เกาะออกหมด
เจ้าของสั่ง: ลูกโป่งถือผิด, เอาเกาะออก, งานภาพให้สวย, ทบทวนเจตนาพี่อุ๋ย, ให้คนดูจำลองมาดูเว็บ
- ที่รอบ (6) ผิดจากเจตนาพี่อุ๋ย: คลิปข้างเล็กลงและเอียง 28 องศา, ไม่มีอะไรบอกว่ากดได้, มือถือไม่เห็นคลิปอื่นเลย, เกาะอยู่ใกล้และเหมือนสติกเกอร์
- คลิปข้างใหญ่ขึ้น เอียงแค่ราว 9 องศา มีเครื่องหมายเล่นและคำสั้น ๆ ว่าคืออะไร (`kind` ใน `Premiere.tsx`) มือถือโผล่ให้เห็นสองข้าง
- ลูกโป่ง: `HAND` = ตำแหน่งมือบนรูปหนู, `PAW` = จุดบนรูปลูกโป่งที่ต้องทับมือ เปลี่ยนรูปหนูต้องแก้ `HAND`
- น้ำเป็นสีเรียบแบบภาพวาด (`PLANET`) กรอบคลิปเส้นเข้ม + ขอบขาว ปิดเส้นล่างตามคลื่น เมฆกลมวาดเอง (`PUFFS`)
- ไม่มีเกาะแล้ว ห้ามเอากลับ คำตอบกับปุ่มอยู่ตั้งแต่ภาพแรก (เลิกใช้ `data-up`)
- `reslash-l/m.mp4` ตัดช่วงแฟลชขาวออก เหลือราว 5 วินาที คลิปเต็มไม่ได้แตะ
- ขอบตัวหนังสือ `.hs-say` ใช้ text-shadow รอบตัว เพราะ `-webkit-text-stroke` ทำหนามแหลมใต้ตัว ผ

## Home 2026 รอบ 30 ธ.ค. (8) - คลิปเป็นห่วงยาง
เจ้าของ: "คลิปมันดูลอย ดู ai slop สี่เหลี่ยมๆ" แผ่นสี่เหลี่ยมบาง ๆ ตั้งบนน้ำไม่มีเหตุผลว่าทำไมอยู่ตรงนั้น
- คลิปอยู่ในห่วงยางเป่าลมลายเดียวกับห่วงของหนู มุมมน ขอบล่างจมน้ำ เห็นใต้น้ำจาง ๆ และโคลงตามน้ำ วาดใน `SCREEN` ทั้งหมด ความหนาห่วงคือ `tube` ใน `stand()`
- ห้ามกลับไปใช้กรอบสี่เหลี่ยมเหลี่ยมคม

## Home 2026 รอบ 31 ธ.ค. (9) - คลิปเป็นน้ำ ทะเลต่อลงไปถึงค่าย
เจ้าของ: "ให้มันเป็นน้ำไปเลย พอจะเปลี่ยนก็ให้หุบลงไป และอีกอันหันขึ้นมาแทนเท่ๆ" และ "ข้างล่างจนถึงขายของเสร็จก็เป็นน้ำ"
- คลิปแต่ละอันคือแผ่นน้ำที่ตั้งขึ้นจากทะเล (`SCREEN` ใน `pool.ts`) หนังละลายเข้าไปในน้ำรอบขอบ ห้ามใส่เส้นขาวรอบหนังอีก จะกลับไปดูเป็นกรอบรูป
- ตอนเปลี่ยน: `row()` บอกว่าแผ่นไหนพับไปแค่ไหน (`f` 0 ตั้ง, 1 ราบ) อันกลางนำด้วย `turn` สองข้างตามด้วย `side` ทะเลจึงแทบไม่โล่ง
- ทะเลข้างล่างคือ `Sea.tsx` ใช้สูตรน้ำ (`sea.ts`) และนาฬิกาเดียวกับหน้าแรก รอยต่อจึงไม่เห็น สิ่งที่ลอยบนน้ำใส่ `data-float` (ไม่เกิน 4)
- ลำดับ: หน้าแรก → กิจกรรม → ค่าย (น้ำ) → แผนที่กระดาษไหม้
- หัวข้อใช้ฟอนต์ Mitr (`--font-mitr`) มุมมนของการ์ดใช้ `clip-path` เพราะ css เก่าบังคับ border-radius เป็น 0
- เปลี่ยนฉากเมื่อไร ต้องถ่าย `still-*` กับ `flat-*` ใหม่ (รูปที่เห็นก่อนฉากเริ่ม / เครื่องที่ไม่มี WebGL)
- ยังไม่ได้ลองบนมือถือจริง

## Home 2026 รอบ 31 ธ.ค. (10) - 2026 Success Story กลับมา และเก็บขอบตัด
เจ้าของ: "ขอบตัดไม่ต่อเนื่องกันเลยตรง 2026 success ก็แก้ layout ให้สวยหน่อย" (ดูจากลิงก์จริงซึ่งยังเป็นตัวเก่า)
- อยู่ท้ายทะเล ต่อจากค่าย ก่อนกระดาษไหม้ คลิปตั้งลอยกลาง "2026" ซ้าย "Success Story" ขวา มือถือหัวข้ออยู่บน มีแค่หัวข้อกับคลิป
- ยังใช้คลิปขอบคุณปี 2026 ซ้ำกับป๊อปอัป รอคลิปรวมผลงานจากทีม ได้แล้วเปลี่ยน `SRC` ใน `Story2026.tsx`
- แถบเมนูไม่มีขอบล่างแล้ว กระจกจางหายไปในหน้า (`header.nav::before` ท้าย `premiere.css`) สีของแถบเดิมอยู่ใน `@layer theme`

## Home 2026 รอบ 31 ธ.ค. (11) - น้ำไหลขึ้นแผนที่ และเลข 2026 เจาะทะลุแผนที่
เจ้าของ: "Success Story ไม่อยากให้อยู่ตรงน้ำ อยากให้ display ดีๆ เท่ สบายๆ แต่เฟี้ยว" และ "ตรงขอบตัดน้ำกับแผนที่อยากให้เป็นน้ำไหลมากกว่า" (แทนรอบ 10)
- รอยต่อทะเลกับแผนที่เป็นคลื่นสามลูกผลัดกันไหลขึ้นแล้วถอย ทิ้งรอยเปียกไว้ อยู่ท้าย shader ใน `Sea.tsx` แถบน้ำยื่นเลยค่ายลงมา `--shore` รอยไหม้เหลือแค่ขอบล่างของแผนที่
- `Story2026.tsx`: เลข 2026 เป็นรูเจาะแผนที่ ข้างในคือรูปน้องจากคลิปของทีมเอง (`home26/y26/`, ตัวละ 2 รูปสลับกัน) กดแล้วเปิดคลิปเต็มพร้อมเสียงในหน้าต่างของ `NewYear.tsx`
- เปลี่ยนรูป: อัตราส่วน 5:8 ให้หน้าคนอยู่ช่วงบนค่อนขวา ไม่งั้นโดนร่องของเลข 2 ตัด
- ได้คลิปรวมผลงานจากทีมแล้ว ให้เลขเปิดคลิปนั้นแทน

## Home 2026 รอบ 31 ธ.ค. (12) - ให้กลุ่มลูกค้ากับสายตาพี่อุ๋ยดู แล้วแก้
ผู้ชมจำลอง (AI สวมบท ไม่ใช่คนจริง): น้อง ม.6 / ม.4, ผู้ปกครองสองแบบ, และตรวจตามคำพูดพี่อุ๋ยในประชุมทีละข้อ
- กระดาษไปฉากจบ: เลิกขอบไหม้ตัดดำ (ซ้ำกับที่พี่อุ๋ยติที่สุดคือสว่างแล้วตัดมืด) เป็นแดดเย็นลงบนแผนที่ `.hh-dusk` + `D` ใน `Sheet.tsx` แถบเมนูเปลี่ยนสีตามที่ `.hh-dusk i`
- ปุ่มเล่นย้ายจากกลางเลข 0 (บังหน้าน้อง) ไปหน้าคำว่า Success Story กดได้ทั้งตัวเลขและคำ
- ปกพอร์ตเปิดที่รุ่นพี่จริงก่อน ปกส้มอยู่ข้างๆ / เลขใหญ่บนแผนที่มีคำว่า "คน" / ลดที่ว่างรอบแผนที่และช่วงพอร์ต
- คลื่น: ฟองไม่โดนตัดเป็นเหลี่ยม เส้นลายในน้ำเบาลง / แผนที่ไม่แวบเป็นกล่องขาวตอนโหลด
- ยังไม่แก้ รอเจ้าของ: แคมป์ 490 เริ่มไปแล้วยังรับไหม, การ์ดหุ่นไฟกับการ์ดร้านคนละอารมณ์, คลิปข้างบนมือถือเห็นแค่ขอบ, พ่อแม่ถามว่าใครสอน

## Home 2026 รอบ 31 ธ.ค. (13) - น้ำเป็นเนื้อเดียว ปุ่มเดียวที่เด่น 2026 เล่นเอง เก็บคำ
- `pool.ts`: ตีนแผ่นน้ำไม่มีแถบเข้มกับเส้นฟองแล้ว แผ่นน้ำจางลงไปในทะเล และทะเลนูนขึ้นรับ (`lift`, `stood`, `wide`) ห้ามใส่เส้นขอบที่ตีนกลับ
- ปุ่มหลัก "เริ่มเส้นทางของน้อง" ใช้แบบเดียวกันหน้าแรกกับฉากจบ (ท้าย `premiere.css`) เหลี่ยม หนา กดแล้วยุบ ปุ่มอื่นห้ามเด่นเท่า
- 2026: `home26/y26/reel.mp4` (วินาที 22 ถึง 46.7 ของ story2026.mp4 ตัดเอาแถบกลาง) เล่นเองไม่มีเสียงผ่านเลขทั้งสี่เป็นภาพเดียว มือถือแยกแถวละช่วงเวลา กดแล้วเปิดคลิปเต็มมีเสียง
- คำ (ผู้ชมจำลองเด็ก 3 ผู้ปกครอง 3): "Event Starts In" เป็น "เริ่มในอีก" / "เพราะเอาผลงาน..." เป็น "รุ่นพี่เอาผลงาน..." (คำว่าเพราะฟังเหมือนรับประกัน) พาดหัวเจ้าของไม่แตะ

## Home 2026 รอบ 31 ธ.ค. (14) - รื้อน้ำหน้าแรก: ทะเลยกตัวเป็นคลื่น คลิปอยู่ในเนื้อน้ำ (แทนแผ่นน้ำของรอบ 13)
เจ้าของ: "เห็นขอบตัดและความไม่เชื่อมกันไหม ความไม่มีชีวิตชีวา ควรทำใหม่" และ "คลิปที่ไม่ได้อยู่ตรงกลางไม่ต้องมี Text"
- `pool.ts` ก้อน `WAVE`: ผิวน้ำเส้นเดียว `top(x)` ทั้งทะเลและคลื่นสามลูกใช้ร่วมกัน สีน้ำบนคลื่นคือทะเลเดิมที่ถูกดึงขึ้นมา ไม่มีชิ้นน้ำแยก ห้ามกลับไปวาดกรอบน้ำ
- `SCREEN` วาดแต่ภาพคลิป ขอบละลายลงน้ำ ฟองกับยอดคลื่นอยู่หน้าคลิป คลิปข้างซูมเข้าเพื่อตัดซับไตเติลด้านล่าง และไม่มีชื่อ
- เปลี่ยนคลิป = คลื่นยุบลงทะเล แล้วลูกใหม่ยกขึ้น มีละอองจากยอดคลื่นตลอด ชี้เมาส์แล้วคลื่นยกตัว
- แก้หน้าตาน้ำแล้วต้องทำ `world/still-*.webp` กับ `flat-*.webp` ใหม่ (ภาพสำรอง)

## Home 2026 รอบ 31 ธ.ค. (15) - กล้องจุ่มน้ำครึ่งเลนส์: หนังของโมเต็มจอ (ใช้แทนจอแรกทุกรอบก่อน)
เจ้าของเลือกจากภาพร่าง 3 แบบ: "ชอบสุดคงเป็นอันนี้มั้ง ... หา ref. ใน Pinterest ได้ และเอามาปรับเป็นของเราให้เฟี้ยวกว่านี้" ภาพอ้างอิงคือภาพถ่ายครึ่งบกครึ่งน้ำ (split shot) กับหน้าเว็บภาพเต็มจอที่ข้อความอยู่ล่างซ้าย
- จอแรกมีจุดเด่นเดียว: หนังของโมเต็มจอ น้ำใสอยู่ครึ่งล่าง ข้อความกับปุ่มอยู่ในน้ำ หนูห่วงยางลอยที่เส้นน้ำ คลิปข้าง ลูกโป่ง และกรอบคลิปออกหมด
- `pool.ts`: `SCENE` วาดหนัง เส้นน้ำ และใต้น้ำในครั้งเดียว เส้นน้ำคือจุด 48 จุดที่ต่อกันเหมือนเชือก (`h`, `v`) เมาส์ผลัก แตะแล้วกระเซ็น หนูขี่เส้นเดียวกัน เปิดหน้ามากล้องโผล่จากน้ำ (`rise`) หนังจบคลื่นซัดบังรอยต่อ (`wash`) เลื่อนลงคือดำน้ำ (`dive`)
- ความสูงเส้นน้ำอยู่ 2 ที่ ต้องแก้คู่กัน: `WL()` ใน `pool.ts` กับ `--line` ใน `premiere.css`
- หนัง `world/mo-first-l.mp4` (จอกว้าง) กับ `-m.mp4` (มือถือ) = วินาที 94.6-106.6 และ 109.2-112.6 ของ `mo.mp4` ตัดป้ายเลเวลที่มุมออก ต้นฉบับแค่ 1280x720 ถ้าได้ไฟล์ใหญ่กว่านี้ให้ตัดใหม่
- ห้ามสร้าง mipmap ให้ `FILM` ไม่งั้นภาพแรกจะค้างซ้อนในหนัง
- `sea()` ใน `sea.ts` เป็นน้ำใสมีแสง ใช้ต่อเนื่องถึงชายฝั่ง
- ภาพนิ่ง: `still-*` = ใต้น้ำก่อนกล้องโผล่, `flat-*` = ฉากเต็ม (ลดการเคลื่อนไหว / ไม่มี WebGL) แก้ฉากเมื่อไหร่ต้องถ่ายใหม่
- ยังไม่ได้ลองบนมือถือจริง

## Home 2026 รอบ 31 ธ.ค. (16) - แถบเมนูไม่มีพื้นหลัง และเทียบกับคำพี่อุ๋ยอีกรอบ
เจ้าของ: "tabbar มันมองบ่เห็นเท่าไหร่ แต่ก็ไม่อยากให้มันมีสี่เหลี่ยม และตรวจเจตนาของพี่อุ๋ยว่าเราทำถูกรึยัง"
- เมนูไม่มีแถบ กระจก หรือกล่องทั้งหน้า (รวมกล่องดำของเข้าสู่ระบบ) ใช้ตัวหนังสือมีขอบแบบหัวข้อในทะเล ตามที่พี่อุ๋ยพูดเรื่อง font outline (คลิป 1 นาที 6:21-6:39) บนกระดาษกลับสี: ตัวเข้ม ขอบอ่อน
- เลื่อนลงเมนูหลบ เลื่อนขึ้นกลับมา (`html[data-away]` ใน `Menu.tsx`)
- `Finale.tsx` เคยใส่พื้นดำให้เมนูเอง เอาออกแล้ว ห้ามใส่กลับ
- น้ำหลังข้อความจอแรกเข้มขึ้นให้อ่านชัด ลายแสงอยู่ใต้ข้อความ
- ยังไม่ตรงกับพี่อุ๋ย รอเจ้าของตัดสิน: ฉากจบมืด, คลิปรวมผลงานทั้งปี (ยังไม่ได้ไฟล์), หมู่เกาะไกลๆ (เจ้าของสั่งเอาออก), คำบนปุ่ม (เจ้าของเลือก "เริ่มเส้นทางของน้อง" แทน "สมัครทำผลงาน")

## Home 2026 รอบ 31 ธ.ค. (18) - เป็นหน้าหลักแล้ว และแก้จากมือถือจริงของเจ้าของ
- `app/page.tsx` = หน้านี้แทนหน้าหลักเก่า (แผนที่อยู่บนสุด) ตามคำสั่งเจ้าของ หน้าเก่าอยู่ใน git `a7f74be` `/hamtercocol/` (index.html ที่ root) ตอนนี้พาไป `next/` ไฟล์เก่าย้ายไปเป็น `old.html`
- หน้าแรก: ผลงานนักเรียน 2 คลิป TripOra (แอป) กับ RE//SLASH (เกม) สลับกัน คลื่นซัดบังตอนเปลี่ยน (`turn` ใน pool.ts) หัวข้อบนไม้ "ทำเกม ทำแอปเอง แล้วเอาไปยื่นมหาลัย"
  (พี่เก้น 31 ธ.ค.: คลิปโมอยู่หน้าแรกแล้วงง ให้ไปแทนคลิป Success Story และคำต้องสื่อความหมายให้เลื่อนลง) แบบเดิมที่โมเล่นเต็มเรื่องบนหน้าแรกอยู่ใน commit `0f6bd04`
- 2026 Success Story = เรื่องของโม: ในตัวเลขตัดจาก `mo.mp4` ด้วย `dev/y26/reel.py` (4 ช่อง = ก่อนมา / ในค่าย / ตอนล้ม / ตอนไปถึง) กดแล้วเปิด `mo-960.mp4` เต็มเรื่องพร้อมเสียง (NewYear.tsx)
- บนไม้เป็นประโยคบอกเลย "ยังไม่มีพอร์ต ยื่นมหาลัยปีนี้ทัน" ไม่มีคำถาม ปุ่มหลัก "เริ่มเส้นทางของน้อง" (เจ้าของสั่ง) ไม่มีปุ่มหยุดในหน้าแรก
- มือถือ: เส้นน้ำ .60 (`--line` ต้องตรงกับ `WL()`), ไม้กว้างเกือบเต็มจอ ไม่มีเต่า และใช้คลิปตัดแนวตั้งจากไฟล์ใหญ่ (`dev/hero3d/tall/tall.py`) TripOra วางจอแอปเต็มเครื่องข้างน้อง ๆ ห้ามครอปคลิปแนวนอนดื้อ ๆ
- ตู้พอร์ต: เปิดมาต้องเป็นปกส้ม "เด็ก 69" ค้างตรงกลางเสมอ และโชว์เฉพาะปกที่อยู่ในจอครบทั้งใบ (`fit` ใน Shelf.tsx)
- สิ่งที่กดได้ทุกอย่างใช้หน้าตาเดียว: ขอบเข้ม มีสันหนาด้านล่าง กดแล้วยุบ เหลือง = ไปต่อ ขาว = เปิดดู (ท้าย premiere.css) ของที่กดไม่ได้ห้ามใช้หน้าตานี้
- ความลื่น (เจ้าของทักว่าแล็คมาก): มือถือวาดฉากแรก 30 ภาพ/วินาที, ทะเลไม่คำนวณใต้การ์ดและวาดครึ่งเดียวตอนเลื่อน, กระดาษ (Sheet.tsx) วาดทีละแถบบางล่วงหน้า, แผนที่พักเมื่อเห็นไม่ถึง 1/4, การ์ดวันเด็กใช้ `banner.html/js` (ตัดจาก index/main เฉพาะส่วนบน), ห้ามใส่ css filter บนคลิปหรือของที่ขยับ
- รอยต่อหน้าแรกกับทะเล: ภาพแรกจางลงในทะเลที่เริ่มสูงกว่า 64px (`melt` กับ `LEAD`) สีน้ำสองส่วนต้องสว่างใกล้กัน
- คลิปปีใหม่ไม่เด้งเองแล้ว (คนงงว่าคลิปอะไร) เปิดได้จากการกดตรง 2026 เท่านั้น
- 2026: แต่ละตัวเลขเป็นคนละช็อต ตัดสลับตามจังหวะ (`dev/y26/reel.py`) มือถือใช้ `reel-m.mp4` ไฟล์เดียว โหลดล่วงหน้า ถ้าเครื่องไม่ยอมเล่นเองจะเล่นตอนแตะจอครั้งแรก
- (เปลี่ยนแล้ว 3 ม.ค. ดูข้างบน) การ์ดเกม: หุ่นยืนหน้าคลิปเกมของตัวมันเอง (Save The (real)World ของ Pun, กร, อัด, ปลื้ม จาก hero.mp4 ในหน้าแคมป์) ห้ามใช้เกมอื่น ห้ามใส่เครื่องเกม/ของตกแต่ง ตัวหนังสืออยู่บนพื้นเรียบ
- มือถือ: แคมป์เป็นแถวเลื่อนข้าง ใบถัดไปโผล่ + ปุ่มลูกศร + ขยับให้ดูหนึ่งครั้ง หัวข้ออยู่กลาง และแถบบนเหลือแค่โลโก้กลมหลังพ้นหน้าแรก เพื่อไม่ให้ชื่อทับหัวข้อ

## Home 2026 รอบ 31 ธ.ค. (17) - ท่อนไม้ในทะเล หนูตัวใหม่ และของมีชีวิตทั้งหน้า
เจ้าของ: "จะมีไม้ลอยอยู่ในน้ำ ... หนูให้ฮัมเพลงหลับตา ทำตอนยิ้มใหม่ให้น่ารัก ... เก็บรายละเอียดทั้งเว็บให้ดูมีชีวิตชีวา ... จิบิๆ" แล้วบอกว่าป้ายไม้แบบแรก "ยังไม่ค่อยดี อยากให้เฟี้ยวๆ"
- ไม้ต้องเป็นแผ่นหน้าตรงทั้งชิ้น ห้ามมีหน้าตัดกลมที่ปลาย เจ้าของบอก "มันมีกลมๆ ทำให้กูงง เหมือน 2D 3D ลายตา" ลายไม้ละเอียดได้ ในน้ำหน้าแรกเหลือเต่าตัวเดียว ไม่มีปลา
- พาดหัวเซาะลงในแผ่นไม้ชิ้นเดียว (`world/log-wide.webp`, `log-tall.webp`) ที่จมอยู่กลางน้ำ ไม่แตะผิวน้ำ (เจ้าของ: "ให้อยู่ตรงกลางๆ ไม่ต้องพยายามให้ลอยขึ้นบน") `carve()` ใน `pool.ts` อ่านตำแหน่งคำจาก html `.hs-board` แล้ววาดลงเนื้อไม้ น้ำ แสง และการโยกเลยผ่านทั้งไม้ทั้งคำพร้อมกัน ตัว html โปร่งใสตอนฉากทำงาน (ยังอยู่ให้เครื่องอ่านและ Google) แก้คำที่ `Premiere.tsx` ที่เดียวพอ
- ที่เจ้าของไม่เอาแล้ว ห้ามกลับไปใช้: กระดานโต้คลื่น, ป้ายไม้มีเสา ("เห็นแล้วอยากตาย"), แพยางเป่าลมขาวแดง ("ไม่ดีเลย เอาเป็นไม้แหละ"), อะไรที่ผุดขึ้นมาเหมือนป้าย event, คำที่ลอยเฉยๆ
- หนูต้องนั่งบนขอบของจริงเท่านั้น (การ์ด ปกหนังสือ) ห้ามนั่งบนตัวหนังสือ เจ้าของบอก "ตัวลอยได้ งงเลย" หนูถือแผนที่เลยเอาออก หนูหมวกปริญญานั่งบนปกเล่มกลาง
- ตอนชิ้นแผนที่กำลังร่วง มี mask จางใต้หัวข้อ กันทับคำและกันขอบตัด
- หนูห่วงยางใหม่ `ham-hum` (หลับตาฮัมเพลง) กับ `ham-smile` ใช้แทน `ham-sun*` เจ้าของอนุญาตให้เปลี่ยนรอบนี้ แตะแล้วเด้งและยิ้ม จอกว้างลอยในน้ำ มือถือก็ลอยในน้ำ
- `Life.tsx`: หนู 1 ตัว (ใส่หมวกครุยบนปกเล่มกลาง) หนูนอนบนการ์ดวันเด็ก เจ้าของสั่งเอาออก กับปลาที่ว่ายเฉพาะช่องที่ไม่มีข้อความ
- ภาพทั้งชุดเจนใน Figma ไฟล์ "Hamster hero art" (ใช้เครดิต AI ของเจ้าของ) แบบเดียวกันหมด: เส้นขอบ #332b63 สีเรียบ
- ก่อนถ่ายภาพ still/flat ต้องลบคำใน `.hs-board` ออกก่อน ไม่งั้นคำซ้อนสองชั้น
- เส้นน้ำตอนนี้ .65 (จอกว้าง) กับ .53 (มือถือ) ต้องตรงกันทั้ง `WL()` กับ `--line`

## Home 2026 รอบ 31 ธ.ค. (21) - หน้าแรกใหม่ทั้งหน้า (แทนน้ำ + ไม้ + คลิปทุกข้อข้างบน, `pool.ts` ถูกลบ อยู่ใน git ที่ 774c5be)
- เจ้าของ: "หน้าแรกน่าจะต้องเปลี่ยนใหม่หมด ... หน้าแรกคืออะไร มีไว้ทำไม" พี่เก้น: "สวย แต่ไม่สื่ออะไร"
- หน้าที่ของจอแรก 3 ข้อ: ที่นี่คืออะไร (พาดหัว) เชื่อได้ไหม (เด็กจริง ถ้วยจริง) ไปไหนต่อ (ปุ่มเดียว + ทะเลโผล่ให้เลื่อน) ref: Apple, Hack Club, Figma, Polygence และ Pinterest (คนจริงตัดพื้นหลัง บนสีเดียว)
- รูปไอดินเป็นรูปจริง ตัดพื้นหลังอย่างเดียว (`dev/hero-kid/cut.py`) ชิดขอบซ้ายจอเสมอ เพราะกล้องตัดถ้วยไว้ตรงนั้น ข้อเท็จจริงอ่านจากเกียรติบัตรในรูป: ชนะเลิศ NSC 2025 ระดับนักเรียน แอปฝึกพูด (ReVoice)
- ทะเล (`Sea.tsx`) มีชายฝั่งสองด้านด้วยฟังก์ชัน `shore`: บนซัดขึ้นพื้นเหลือง (`rise`, `LEAD` 190 ต้องตรงกับ `.hh-sea top`) ล่างซัดขึ้นแผนที่
- จอแรกไม่มีวิดีโอเล่นเองแล้ว ปุ่ม "ดูคลิป" เปิด ไอดิน / RE//SLASH / TripOra
- **เจตนาแท้ของ Hamster Hub (คำเจ้าของ 1 ม.ค.)**: "ที่ที่จะเปลี่ยนการศึกษาของประเทศไทย และเป็นสถานที่เพาะปลูกเด็กๆ ให้เป็นอนาคตของชาติ" ส่วนพอร์ตคือสิ่งที่ขายได้ทั้งประเทศ พาดหัวจึงเป็นเจตนา บรรทัดใต้เป็นพอร์ต (จุดเริ่ม)
- น้ำเสียงพาดหัว (เจ้าของ 1 ม.ค.): ไม่พูดตรงๆ ให้อินสไปร์ สวยงาม ไม่ขายตรง **และ** ต้องสื่อว่า Hamster Hub เป็นสถานที่ กับเปลี่ยนการศึกษา ("อนาคตของประเทศ ยังใส่ชุดนักเรียนอยู่" ตก เพราะไม่สื่อสองข้อหลัง) เจ้าของชอบ "ที่ที่เด็กไทย ไม่ได้ท่องจำอนาคต แต่สร้างมันเอง" แล้วขอรวมกับพาดหัวเก่า "เด็กไทยเก่งกว่าที่ข้อสอบวัดได้" (Hero.tsx) ตอนนี้: ตัวใหญ่ = ประโยคเก่า, (บรรทัด "ที่นี่ไม่ได้ท่องจำอนาคต แต่สร้างมันเอง" เจ้าของให้เอาออก ข้อความเยอะไป), บรรทัดเล็ก "เกมแรก แอปแรก พอร์ตแรก ที่ Hamster Hub"
- รูปหน้าแรก (เจ้าของถาม "ควรเอารูปอะไรมา", เสนอ 1 ม.ค. รอเลือก): น้องๆ ที่บูธ RE//SLASH (`booth-l/m.webp`, `dev/hero-kid/booth.py`) เพราะเห็นเกม เห็นเด็กหลายคน เห็นคนมาเล่น รูปไอดินกับถ้วยเก็บที่ `dev/hero-kid/idin-*.webp` (หน้าตาอยู่ใน commit ก่อนหน้า) รูปบูธชิดขอบขวาจอเสมอ เพราะกล้องตัดคนขวาไว้ตรงนั้น
- เจ้าของชอบ "ที่นี่ไม่ได้ท่องจำอนาคต แต่สร้างมันเอง" ไม่อยากลบสักประโยค แต่ข้อความยาวไป: ย้ายไปเป็นคำข้างรูป ตรงที่น้องๆ กำลังเล่นเกมที่ทำเอง (แทน "เกมนี้ น้องๆ ทำเอง") ไม่กองรวมใต้พาดหัว
- บรรทัดเล็กใต้พาดหัวขยับได้ (เจ้าของ 1 ม.ค.): "Hamster Hub คือที่ของ [เกมแรก / บั๊กแรก / แอปแรก / ทีมแรก / เวทีแรก / ถ้วยแรก / พอร์ตแรก]" เปลี่ยนคำได้ที่ `FIRSTS` ใน Premiere.tsx ถ้าจำนวนคำไม่ใช่ 7 ต้องแก้ `@keyframes hs-roll`

## Home 2026 รอบ 1 ม.ค. 2570 (22) - หน้าแรกเป็นกระดาษคำตอบที่ฉีกออก
- เจ้าของให้เอาเวอร์ชันแรก (กระดาษ + พื้นกระดาษข้อสอบ, commit 90f6b2d / bda6b13) เป็น ref มาปรับเข้าธีมตอนนี้ และเก็บรายละเอียดตามเจตนาพี่อุ๋ย
- พื้นคือกระดาษคำตอบ ก ข ค ง (`Exam.tsx` วาดครั้งเดียวต่อขนาดจอ ลายจางหลังข้อความ มีรอยฝนดินสอกับแถบดำของเครื่องตรวจ) กระดาษฉีกออกเห็นสีเหลืองของเรากับน้องๆ ที่บูธเกม = พาดหัว "เก่งกว่าที่ข้อสอบวัดได้" เป็นภาพ
- `burst-l/m.webp` รวมรู กระดาษม้วน และน้องๆ เป็นภาพเดียว (เปลี่ยนรูปต้องทำใหม่ที่ `dev/hero-kid/paper/`) ขอบ 1000x869 ของรูปน้องคือ `.hs-kid`
- เศษกระดาษ 3 ชิ้นคือผลงานจริงของน้อง (h26-w2, w3, w8) มือถือเหลือ 2 จอเตี้ยไม่มี ห้ามทับข้อความหรือเมนู
- คำที่สลับเป็นลายมือปากกาน้ำเงิน (Mali) เหมือนเติมคำตอบ คลื่นซัดขึ้นมาทำกระดาษเปียกจริง (`soak` ใน Sea.tsx)
- เจ้าของสั่งเพิ่ม (1 ม.ค.): ผลงานมากขึ้น, แต่งข้างในรู, ข้อความข้างในสำคัญ. ตอนนี้: เศษกระดาษผลงาน 7 ชิ้น (`BITS`: + math = Eugation Strike เกมยิงเลข, boxing = StressStrike, rolling = Escape Rolling, roadside = Midnight at Roadside), ข้างในรูเป็นช่องการ์ตูนของผลงานจริงพิมพ์จุดสองเหลือง (`WORKS` ใน burst.js), ข้อความอยู่บนแผ่นกระดาษของตัวเอง (`scrap-note.webp`): "ที่นี่ไม่ได้ท่องจำอนาคต" ตัวพิมพ์ "แต่สร้างมันเอง" ลายมือ ใหญ่กว่า
- **แก้ตามเจ้าของ (1 ม.ค. ล่าสุด แทนข้อข้างบนที่ขัดกัน)**: "คนขาหาย bg สีส้มเหลืองไม่ช่วยอะไร รูปแปะมั่ว ลก". ตอนนี้ข้างในรูคือรูปถ่ายจริงทั้งใบ (ไม่ไดคัทคน ไม่มีพื้นเหลือง ไม่มีช่องการ์ตูน) เศษกระดาษที่กระจายถูกลบหมด เหลือผลงาน 4 ชิ้นเรียงแถวเดียวใต้ปุ่มหลัก ขนาดเท่ากัน กดแล้วเปิดคลิปของชิ้นนั้น (`FILMS`, `.hs-row`, `.hs-clip` แทนปุ่ม "ดูคลิป"). ห้ามกลับไปไดคัทคนครึ่งตัวหรือแปะรูปกระจาย
- **ล่าสุดจริงๆ (1 ม.ค. เจ้าของเลือก "แบบ 4" = commit 2e51668 แทนข้อก่อนหน้าทั้งหมดที่ขัดกัน)**: น้องๆ ไดคัทขอบกระดาษขาว ครบตัว (กางเกงคนยืนกับของใต้โต๊ะคือพิกเซลจริงจากรูป ห้ามวาดขาเติม) ข้างในรูเป็นคลิปผลงานน้อง 5 เกมเล่นวนไม่มีเสียง (`works-l/m.mp4`, `HOLE` ใน Premiere.tsx ตัดคลิปตามรู) ข้อความอยู่บนแผ่นกระดาษใหญ่เหนือรอยฉีก เส้นปากกาใต้ "เก่งกว่า" เศษผลงาน 6 ชิ้นเป็นสองพัด โผล่จากใต้ขอบฉีกกับแผ่นข้อความ (`BITS`) มือถือเหลือ 2. แบบ "รูปเต็มใบ + แถวคลิป 4 ชิ้น" ถูกปัดตก ห้ามกลับไป. วิธีทำใหม่: `dev/hero-kid/paper/README.md`
- ตรวจโดยดีไซเนอร์กับลูกค้าจำลอง (subagent) แล้วแก้ทั้งเว็บ: เมนูสีกรมบนหน้าแรก, ปุ่มการ์ดแคมป์เว็บ, แผนที่จอคอมตั้งตรง (มุมกล้อง -3,19,13 แก้ใน `map-app/assets/ThailandMap-*.js` และ `dev/builds/map_patches/patch.py`), หน้ากิจกรรมขึ้นวันเด็ก 9 ม.ค. (`ev-dekday.webp` ถ่ายจาก dekday-site/banner.html), ป้าย "ราคาตัวอย่าง" ที่หน้ารวม routes, หน้าแคมป์บนมือถือเรียงแถวเดียว + เอาโน้ตภายในออก, หน้าเกี่ยวกับเรา ภาพหรี่ลงเมื่ออยู่หลังข้อความ
- รอเจ้าของตอบ: แคมป์ 28 ธ.ค. ยังรับไหม, วันเรียนแคมป์ 990, ราคาจริง Route/Package, การ์ตูนนักเรียน 24 รูปหน้า routes เป็นภาพเจนหรือไม่, ReVoice "ชนะ" หรือ "เข้ารอบชิง" NSC 2025, หน้าเกี่ยวกับเรายังเป็นธีมดำ
- **ลำดับสายตา (เจ้าของถาม 1 ม.ค. ว่าเด่นเท่ากันสองจุดไหม)**: เด่นจุดเดียวคือพาดหัว แล้วประโยค "ที่นี่ไม่ได้ท่องจำอนาคต แต่สร้างมันเอง" ใต้พาดหัว แล้วปุ่ม ฝั่งรูปมีแค่ป้ายเล็ก "Hamster Hub คือที่ของ [เกมแรก...]" ห้ามทำข้อความฝั่งรูปให้ใหญ่แข่งพาดหัวอีก. รูปรอบรอยฉีกเป็นของจริง: ห้องเรียน (photo-class), เวที depa (win-depa), เครื่อง IoT (win-iot), ค่าย (photo-camp), ผลงาน 2 ชิ้น; ห้องเรียนกับเวทีวางทับกระดาษเพื่อให้เห็นหน้าคน มือถือเหลือสองใบนี้
- หน้า Hams Route ไม่มีภาพวาดนักเรียนกับคอมเรืองแสง (ดู AI) แล้ว ใช้ภาพตัดจากผลงานกับรูปถ่ายจริง: `dev/builds/route_works.py` (w-*.webp, pw-*.webp)
- **สมดุลหน้าแรก (เจ้าของ 1 ม.ค.: "เหมือนเทไปทางใดทางนึง")**: เทียบ 3 แบบโดยดีไซเนอร์กับลูกค้าจำลอง แล้วเหลือรูปจริง 3 รูปที่เล่าเรื่องเดียว: เรียน (ห้องเรียน บนรอยฉีก) สร้าง (บูธ) ขึ้นเวที (ใต้ปุ่ม ถ่วงฝั่งซ้าย). เศษรูปเล็กๆ (ไอโอที, ค่าย, แอป, เกม) เอาออก เพราะอ่านไม่ออกและดูรก ห้ามเพิ่มกลับ. เมนูกับโลโก้ตรงแนวเดียวกับพาดหัวและขอบรูป. ป้ายบนมือถือต้องไม่ทับขาคนบนเวที

## (23) 1 ม.ค. 2570: เล่มพอร์ตกับรางวัลที่ 1 ขึ้นหน้าแรก (เจ้าของสั่ง)
เจ้าของ: "เล่นเรื่อง port เอาเล่ม port พี่ๆ มาติด จุฬา ลาดกระบัง เกษตร ... ได้รางวัลระดับประเทศ ที่ 1 ผลงาน" / "หนูที่นอนอยู่ต้องเอาออก ai slop เกิน ตกแต่งด้วยอย่างอื่น" / ใช้ subagent กี่ตัวก็ได้ (ใช้ 9 ตัวตรวจทั้งเว็บ: ดีไซเนอร์ UX UI คนเขียนคำ อาร์ตไดเรกเตอร์ นักเรียน ผู้ปกครองกับครู หน้าใน แบรนด์)
- **แนวคิดเดียวทั้งหน้า:** พอร์ตคือกระดาษคำตอบที่ข้อสอบไม่เคยมี พาดหัวพูด เล่มพอร์ตกับถ้วยพิสูจน์
- **จอแรก (รอบสอง วันเดียวกัน):** เจ้าของ: "มีหลายคนที่ได้รางวัลระดับประเทศ ไม่ใช่แค่ไอดิน เอาหน้า port ไปวางเด่นๆ แบบนั้นไม่น่าดี เอาผลงาน เวที สถานที่ ผู้คน port ไปแปะรอบกระดาษขาด" หนังสือ 3 เล่มใต้ปุ่มออก เป็นกระดาษ 8 ชิ้นเรียงเป็นวงเดียวรอบรอยฉีก (`ROUND` ใน `Premiere.tsx` ตำแหน่ง `--x --y --w --r` ใน premiere.css): เล่มพอร์ต สจล.+จุฬาฯ / เวที Rising Star / ห้องเรียน / ไอดิน / ทีมชนะเลิศ Bangkok Bank x MIT / StressStrike / รูปหมู่ / งาน IoT. มือถือเหลือ 5 ชิ้น. ห้ามให้ใครคนเดียวเด่นกว่าเพื่อน. ป้าย "คือที่ของ" อยู่กลางรอยฉีก
- ใบประกาศไอดินเขียนว่า "ชนะเลิศโปรแกรมเพื่อการประยุกต์ใช้งาน ระดับนักเรียน NSC 2025" (ข้อสงสัย ReVoice ชนะหรือเข้ารอบ จบแล้ว: ชนะเลิศ) เป็นของพระราชทาน ห้ามตัด ห้ามบัง ห้ามตกแต่งทับ
- **แทนหนูนอน:** ไม่มีตัวอะไรมาแทน มี "จ" ปากกาน้ำเงินวงไว้ข้างข้อ 2 (คำตอบที่ห้าที่เด็กเขียนเอง คอมเท่านั้น) และปลาที่ตัดจากกระดาษข้อสอบว่ายในทะเลแทนปลาการ์ตูน. หนูขาวบนปกส้มก็ออก
- **ลำดับหน้า:** จอแรก > วันเด็ก > แคมป์ > "ทุกพอร์ต เริ่มจากหน้าว่าง" (ชั้นรุ่นพี่ ย้ายขึ้นจากท้ายหน้า) > "คำตอบที่ไม่มีในข้อสอบ" (`Firsts.tsx` ที่ 1 สามงานพร้อมรูปจริง) > 2026 > แผนที่ > ฉากจบ
- ไม่เขียน "17 จาก 48 คน" (คนอ่านเป็นอัตราสอบติด). ชั้นรุ่นพี่บนคอมเหลือข้างละ 2 เล่ม เห็นชื่อครบ. นับถอยหลังเป็นวันเมื่อเหลือเกิน 2 วัน. ลดที่ว่างรอบแผนที่
- มือถือเตี้ย: จอแรกยาวกว่าจอได้ (122vw + 330px)
- **แถบเมนูเดียวทุกหน้า:** `app/bar.css` + `<Menu still />` (หน้าพื้นครีม) หน้าที่อยู่ตอนนี้เป็นตัวหนังสือสีปากกาน้ำเงิน. กฎที่ต้องชนะ CSS เก่าอยู่ใน `@layer theme`
- **หน้าใน:** About ทำใหม่บนกระดาษครีม (`dev/builds/layers/99zz-about.html`). Activity พื้นและฟอนต์เดียวกัน. Routes, หมวด, Route, แพ็กเกจ, /start ใช้รูปฉีกจากกระดาษ (`components/store/Torn.tsx`, `dev/builds/tear.py`)
- **ราคา Route/แพ็กเกจยังไม่ยืนยัน:** `PRICES_CONFIRMED=false` ใน `lib/routes.ts` ทุกที่ขึ้น "ถามราคาใน LINE" ยืนยันแล้วเปลี่ยนเป็น true
- About จอแรกเปลี่ยนจากไอดินคนเดียวเป็นทีมบนเวที Rising Star (`img/about-team.webp`, `dev/builds/about_photo.py`). สมการในฉากแรกของ `works-l/m.mp4` ถูกลบพื้นหลังออก (delogo) เพราะโผล่หลังป้าย
- ขอบซ้ายขวาทุกหน้าตรงกับแถบเมนู: `max(20px,4.5vw,(100vw - 1240px)/2)`
- **จอแรก รอบสาม:** เจ้าของส่งภาพเวอร์ชั่นแรก (90f6b2d) ว่า "เขาแปะได้ลงตัวดี" เอาวิธีแปะนั้นกลับมาแทนวงเรียงแถวข้างบน: ตัดเหลี่ยมขอบขาว ชิ้นใหญ่คู่ชิ้นเล็ก เว้นช่องไฟ โอบทั้งซ้ายขวาล่าง ซ่อนหลังน้องๆ (`kids-l/m.webp` เป็นชั้นแยก) 11 ชิ้นบนคอม 9 ชิ้นบนมือถือ. คง: กระดาษฉีก คลิปในรู น้องๆ ภาพสีจริง (ไม่เอาสีส้มเหลืองกับภาพขาวดำจุดกลับมา)
- **ราคาและวันเด็ก (เจ้าของ 1 ม.ค. 2570):** วันเด็กฟรีสำหรับอายุต่ำกว่า 20 ปี, แคมป์สร้างเกม 190 บาท, เว็บร้านค้า 590 บาท. หน้า hamsterhub.co/aib ที่ปุ่มพาไปอยู่นอก repo นี้ เช็กของจริง 1 ม.ค. ยังเขียน 490 ทีมต้องแก้เอง
- **เล่มพอร์ตในจอแรก:** ชูแค่หน้าคนกับตรามหาลัย ไม่มีข้อความบนปก ตราต้องเห็นครบทุกดวง
- **รอยฉีก (เจ้าของ 1 ม.ค.: "ให้ที่ฉีกอยู่ layer หน้าสุด", "ต้องเก็บรายละเอียดด้วย"):** ลำดับชั้น คลิป > รูปที่แปะ > น้องๆ > ริมกระดาษ (`.hs-rim`) > ป้าย. แนวฉีกต้องอ้อมหัวน้องซ้าย ห้ามผ่านหัว ห้ามกลับไปใช้สามเหลี่ยมแบน. ใบประกาศไอดินห้ามโดนกระดาษทับ
- **คลื่นในจอแรก:** เตี้ยและใส ฟองเป็นเส้นบางเท่านั้น (Sea.tsx: U.rise และ soak<1)
- **รูปแปะรอบน้อง (เจ้าของ 1 ม.ค.):** เกมต้องดูเป็นเกม (จอเกมจริง) เว็บดูเป็นเว็บ (DealerHub บนโน้ตบุ๊ก) แอปดูเป็นแอป. รุ่นพี่สามคนแยกคนละที่ แต่ละคนมีตรามหาลัยของตัวเอง. เกาะตามแนวขอบฉีกทุกด้าน สอดใต้ริม โผล่เข้ามาในรูได้นิดเดียว ตรงกลางต้องโล่ง ห้ามกองซ้อนข้างบน ห้ามอยู่กลางรู. ตำแหน่งอยู่ใน premiere.css `.hs-r-*` (--x --y --w --r), ชิ้นที่โผล่ในรูคือ 2 ตัวท้ายของ ROUND
- **สีน้ำ (เจ้าของ 1 ม.ค.: "สีตรงตามธีมเราไหม"):** ฟ้าสดแบบท้องฟ้าการ์ดวันเด็ก ไม่ใช่เขียวอมฟ้านีออน (sea.ts). จอแรกน้ำเป็นแถบบางที่ขอบล่าง ~15–25px (Sea.tsx: low, U.rise)
- **มือถือต้องลื่น (เจ้าของ 1 ม.ค.: "แล็คมากๆ"):** หน้าแรกใช้ `LegacyRuntime lean` = เอาแค่หัวกับท้ายของเว็บเก่า ไม่โหลดหน้าเก่าและสคริปต์ 47 ตัว (ของในหน้า 5,481 → 486 ชิ้น). จอสัมผัส: น้ำเป็นภาพนิ่ง 2 ชั้นสลับแสง ไม่วาดสด (Sea.tsx `baked`), ฉากจบไม่ล็อกหน้า ห้ามใส่ touchmove แบบ passive:false ทั้งหน้า, แผนที่หยุดวาดตอนนิ้วเลื่อน (MapStage `hook.rest`, ตัวแก้อยู่ใน dev/builds/map_app.py)
- **จอคอมกว้าง (--f, --kid ใน premiere.css):** หัวข้อต้องโตตามที่ว่าง ห้ามเหลือช่องโล่งกลางจอ (เจ้าของ 1 ม.ค.) และรูปรอบรูห้ามชนเมนู; ข้างซ้ายของรูต้องมีรูปต่อกันไม่เว้นช่วง (StressStrike `cut-stress` มีเฉพาะจอกว้าง); เช็ค 1366x650 ถึง 2560x1300
- **เปิดหน้าแรก (rip.ts):** เจ้าของ: "ฉีกพุ่งเท่ๆ ออกมาเลย" และ "ไม่ใช่รอยแตก แต่เป็นรอยฉีก" (ห้ามร้าวเป็นแฉกแบบกระจก). กระดาษข้อสอบเต็มแผ่น → รอยฉีกยาวเส้นเดียววิ่งลงเร็วขึ้นเรื่อยๆ → สองข้างโดนกระชากม้วนเปิด เศษข้อสอบปลิว น้องๆ กับผลงานพุ่งตาม → ขอบฉีกภาพจริงเข้าแทน แล้วคลิปเริ่ม (ราว 1.3 วิ). หัวข้อกับปุ่มขึ้นทันที เศษต้องไม่บินทับตัวหนังสือ. คนที่ปิดการเคลื่อนไหวเห็นภาพสุดท้ายเลย
- **รอยต่อจอแรกกับทะเลในมือถือ:** คลื่นใสลูกยาวลูกเดียวอยู่หน้าน้องๆ มองทะลุเห็นโต๊ะจมลงไปแล้วค่อยๆ เป็นน้ำ คลื่นต้องเตี้ย แค่ขาโต๊ะ ห้ามกินพื้นที่คน (Sea.tsx ช่วง rise<.5). ห้ามมีอะไรคั่นระหว่างคนกับน้ำ: เจ้าของไม่เอาทั้งเส้นน้ำตรงๆ แถบกระดาษหยัก และแถบข้อสอบ
- **ช่วงพอร์ต:** อยู่ล่างสุดใต้แผนที่ หัวข้อ "Hamster in Top University" (คำของพี่อุ๋ยในประชุม 30 ธ.ค.)
- **ปุ่ม:** ไม่มีกรอบเส้นหนาแล้ว สีเรียบ + ขอบล่างสีเดียวกันที่เข้มกว่า ลูกศรยาวแบบเดียวกันทุกปุ่ม
