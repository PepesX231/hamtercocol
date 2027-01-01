/* กิจกรรมทั้งหมด (owner 20 ธ.ค.: "มีกิจกรรมปุ๊บก็เปลี่ยนให้เลย ไม่ต้องมานั่งเปลี่ยนเรื่อยๆ")
   เพิ่มกิจกรรมใหม่ = เพิ่ม 1 ก้อนในรายการนี้ที่เดียว แล้วหน้า "กิจกรรมทั้งปี" จัดการที่เหลือเองตามวันที่ของคนที่เปิดดู:
   - การ์ดใหญ่ด้านบน = กิจกรรมที่กำลังจัด ถ้าไม่มีก็กิจกรรมถัดไปที่ใกล้ที่สุด ถ้าไม่มีก็อันที่เพิ่งจบ
   - ป้ายมุมการ์ด (กิจกรรมถัดไป / กำลังจัด / จัดไปแล้ว) และตัวนับถอยหลัง
   - รายการ "ปี 25xx เราจัดไปแล้ว N งาน" ตัวเลข และปุ่มกรองตามประเภท
   ช่องของแต่ละกิจกรรม:
     title  ชื่องาน                       start/end  วันเริ่ม/วันจบ แบบ ปี-เดือน-วัน (ค.ศ.) ไม่รู้วันใส่ได้แค่ ปี-เดือน
     type   ค่าย | เวิร์กชอป | แข่งขัน | โชว์ผลงาน | โครงการ     time  เวลาเริ่ม เช่น '19:00' (ไม่ใส่ = 09:00)
     where  สถานที่ (เช่น 'ออนไลน์ผ่าน Discord')       desc  บอกสั้นๆ ว่าคืออะไร
     gain   น้องได้อะไร (ไม่ใส่ = ประโยคกลางของประเภท)   img   ชื่อรูปใน /hamtercocol/img (ไม่ต้องใส่ .webp)
     link   หน้ารายละเอียดงาน                           color สีพื้นการ์ดใหญ่ (ไม่ใส่ = สีของประเภท)
   ข้อเท็จจริงทุกช่องมาจากเจ้าของหรือหน้าเว็บของงานนั้น ห้ามเดา */
window.HH_EVENTS = [
  { title: 'วันเด็ก 2570 ไป\u2060ล่า\u2060สมบัติกัน', start: '2027-01-09', time: '19:00', timeText: '19:00–21:00 น.', where: 'ออนไลน์บน Discord', type: 'เวิร์กชอป',
    desc: 'ล่า skill สุดยอดของเด็ก “การออกแบบ” อายุต่ำกว่า 20 ปี สมัครฟรี', img: 'ev-dekday', link: 'https://www.hamsterhub.co/dekday', color: '#1C74D9' },
  { title: 'AI Kickoff', start: '2026-12-18', time: '19:00', timeText: '19:00–21:00 น.', where: 'ออนไลน์ผ่าน Discord', type: 'เวิร์กชอป',
    desc: 'ใช้ AI เป็นใน 2 ชั่วโมง เข้าร่วมฟรี', img: 'ev-kickoff', link: 'https://www.hamsterhub.co/kickoff', color: '#2F4FA8' },
  { title: 'AI Kickstarter 3', start: '2026-12-11', end: '2026-12-13', where: 'ออนไลน์ผ่าน Discord', type: 'ค่าย',
    desc: 'สร้างเกมหรือเว็บด้วย AI ใน 3 วัน มีสายเกมและสายเว็บ', img: 'ev-kick3', link: 'https://www.hamsterhub.co/aikick3', color: '#1D1712' },
  { title: 'Portfolio Camp for TCAS-1', start: '2026-12-04', end: '2026-12-06', where: 'ออนไลน์ผ่าน Discord', type: 'ค่าย',
    desc: 'ทำพอร์ต ซ้อมสัมภาษณ์ หรือคิดคอนเซ็ปเกม เตรียมยื่น TCAS รอบ 1', img: 'ev-portcamp', link: 'https://www.hamsterhub.co/portcamp', color: '#1D1712' },
  { title: 'All for One University รอบชิงชนะเลิศ', start: '2026-11-14', where: 'ที่ IoTE สจล. ลาดกระบัง', type: 'แข่งขัน',
    desc: 'ทีมที่ผ่านรอบออนไลน์มานำเสนอผลงานจริงต่อกรรมการ', gain: 'ขึ้นเวทีนำเสนอผลงานจริง เอาไปเล่าในพอร์ตได้',
    img: 'afo-hero', card: 'afo-hero-s', link: 'https://www.hamsterhub.co/allforone', color: '#1068DC' },
  { title: 'IoTE KMITL 2026 Showcase (Hallow Open House)', start: '2026-11-07', type: 'โชว์ผลงาน', desc: 'โชว์ผลงานออนไลน์ ไลฟ์ YouTube เข้าร่วมฟรี', img: 'k-hallow' },
  { title: 'All for One University รอบออนไลน์', start: '2026-10', type: 'แข่งขัน', desc: 'แข่งสร้างผลงานเทค 4 วันด้วย AI', img: 'k-afo' },
  { title: 'SciGame Lab Camp', start: '2026-08-14', end: '2026-08-16', type: 'ค่าย', desc: 'ค่ายสร้างเกมวิทยาศาสตร์' },
  { title: 'NSC Software Project 2026', start: '2026-03-31', end: '2026-07-31', type: 'โครงการ', desc: 'ทำโปรเจกต์ส่งการแข่งขันซอฟต์แวร์ระดับประเทศ', img: 's-showcase2' },
  { title: 'AI for Business', start: '2026-06-20', type: 'เวิร์กชอป', desc: 'เวิร์กชอปใช้ AI ในธุรกิจ' },
  { title: 'AI Camp Season 2', start: '2026-06-19', end: '2026-06-21', type: 'ค่าย', desc: 'สร้างเกมหรือเว็บด้วย AI ใน 3 วัน สาย Unity / Roblox / Web App', img: 'k-aicamp' },
  { title: 'Game Pee Camp', start: '2026-06-10', end: '2026-06-12', type: 'ค่าย', desc: 'ค่ายสร้างเกมสยองขวัญ', img: 'k-ghost' },
  { title: 'StarLight', start: '2026-06-01', end: '2026-06-29', type: 'โครงการ', desc: 'โครงการพัฒนาผลงานตลอดเดือน' },
  { title: 'Intelligence Camp EP-2', start: '2026-05-08', end: '2026-05-13', type: 'ค่าย', desc: 'ค่ายพัฒนาทักษะ' },
  { title: 'GameJam X ปีที่ 5', start: '2026-04-24', end: '2026-04-27', type: 'แข่งขัน', desc: 'แข่งสร้างเกมในเวลาจำกัด', img: 'k-gamejam' },
  { title: 'Dek-70 Camp', start: '2026-03-20', end: '2026-03-22', type: 'ค่าย', desc: 'ค่ายเตรียมพอร์ตสำหรับ DEK70', img: 'k-dek70' },
  { title: 'Intelligence Camp', start: '2026-03-13', end: '2026-03-15', type: 'ค่าย', desc: 'ค่ายพัฒนาทักษะ' },
  { title: 'Python x Hunter Camp', start: '2026-02-27', end: '2026-03-06', type: 'ค่าย', desc: 'ค่ายเขียน Python' },
  { title: 'Dek70 Camp', start: '2026-01-30', end: '2026-02-01', type: 'ค่าย', desc: 'ค่ายเตรียมพอร์ตสำหรับ DEK70' },
  { title: 'Tech Booster for Teens', start: '2026-01-23', end: '2026-01-25', type: 'เวิร์กชอป', desc: 'เวิร์กชอปเทคโนโลยีสำหรับวัยรุ่น' },
  { title: 'Python Adventure Camp', start: '2026-01-12', end: '2026-01-16', type: 'ค่าย', desc: 'ค่ายเขียน Python แบบผจญภัย' },
  { title: 'Kid Day', start: '2026-01-10', end: '2026-01-11', type: 'เวิร์กชอป', desc: 'กิจกรรมวันเด็ก' },
];

/* ----- ไม่ต้องแก้ข้างล่างนี้ ----- */
(function () {
  var TM = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  var WD = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  var TC = { 'ค่าย': '#E8891C', 'เวิร์กชอป': '#1C74D9', 'แข่งขัน': '#D6336C', 'โชว์ผลงาน': '#7048E8', 'โครงการ': '#1E8E5A' };
  var GN = { 'ค่าย': 'ได้ผลงานกลับไปภายในไม่กี่วัน', 'เวิร์กชอป': 'ได้ลองทักษะใหม่ในวันเดียว', 'แข่งขัน': 'ได้ลงแข่งจริง มีเรื่องเล่าใส่พอร์ต', 'โชว์ผลงาน': 'ได้นำเสนอผลงานต่อผู้ชมจริง', 'โครงการ': 'ได้ผลงานส่งเวทีระดับประเทศ' };
  function p(s) { var a = s.split('-').map(Number); return { y: a[0], m: a[1], d: a[2] || 0 }; }
  // Bangkok time, whatever the visitor's clock is set to
  function at(s, t) { var x = p(s), h = (t || '09:00').split(':'); return Date.UTC(x.y, x.m - 1, x.d || 1, +h[0] - 7, +h[1] || 0); }
  function endAt(e) { var x = p(e.end || e.start); return x.d ? Date.UTC(x.y, x.m - 1, x.d + 1, -7) : Date.UTC(x.y, x.m, 1, -7); }
  function when(e, long) {
    var a = p(e.start), b = p(e.end || e.start), y = ' ' + (b.y + 543);
    if (!a.d) return TM[a.m - 1] + y;
    if (!e.end || e.end === e.start) {
      var wd = WD[new Date(Date.UTC(a.y, a.m - 1, a.d)).getUTCDay()];
      return (long ? 'วัน' + wd + 'ที่ ' : '') + a.d + ' ' + TM[a.m - 1] + y;
    }
    if (a.y === b.y && a.m === b.m) return a.d + '–' + b.d + ' ' + TM[a.m - 1] + y;
    return a.d + ' ' + TM[a.m - 1] + ' – ' + b.d + ' ' + TM[b.m - 1] + y;
  }
  var now = Date.now(), E = window.HH_EVENTS.slice();
  E.forEach(function (e) { e.at = at(e.start, e.time); e.until = endAt(e); e.state = now < e.at ? 'next' : now < e.until ? 'now' : 'done'; });
  E.sort(function (a, b) { return b.until - a.until || b.at - a.at; });
  var live = E.filter(function (e) { return e.state === 'now'; }),
      soon = E.filter(function (e) { return e.state === 'next'; }).sort(function (a, b) { return a.at - b.at; }),
      done = E.filter(function (e) { return e.state === 'done'; });
  var F = live[0] || soon[0] || done[0];
  window.HH_FEAT = { ev: F, at: new Date(F.at).toISOString(), tag: F.state === 'now' ? 'กำลังจัด' : F.state === 'next' ? 'กิจกรรมถัดไป' : 'จัดไปแล้ว' };
  // the list: what has already happened in the year of the latest one (the big card is left out of it)
  var Y = (done[0] || F) ? p((done[0] || F).start).y : new Date().getFullYear();
  var L = done.filter(function (e) { return e !== F && p(e.start).y === Y; });
  window.HH_EV_YEAR = Y + 543;
  // same shape the old page used: [date, title, description, type, 1 = not in the list]
  var ACT = L.map(function (e) { return [when(e), e.title, e.desc || '', e.type, 0]; });
  ACT.unshift([when(F), F.title, F.desc || '', F.type, 1]);
  window.HH_actList = function () { return ACT; };
  window.HH_EV_IMG = {}; E.forEach(function (e) { if (e.card || e.img) window.HH_EV_IMG[e.title] = e.card || (e.img + (/^ev-/.test(e.img) ? '-s' : '')); });

  function fill() {
    var v = document.querySelector('[data-view="activity"]'); if (!v) return;
    var q = function (s) { return v.querySelector(s); }, box = q('.avn');
    if (!box || box.dataset.ev === F.title) return;
    box.dataset.ev = F.title; box.dataset.state = F.state;
    var c = F.color || TC[F.type] || '#1068DC'; v.style.setProperty('--avn', c);
    var im = q('.avn-m img'); if (im) { im.src = '/hamtercocol/img/' + (F.img || 'hh-mascot') + '.webp'; im.alt = F.title; }
    var d = q('.avn-d'); if (d) d.textContent = when(F, true) + (F.timeText ? ' เวลา ' + F.timeText : '') + (F.where ? ' ' + F.where : '');
    var h = q('.avn-t h2'); if (h) h.textContent = F.title;
    var ps = v.querySelectorAll('.avn-t > p:not(.avn-d):not(.avn-g):not(.avn-now)'); if (ps[0]) ps[0].textContent = F.desc || '';
    var g = q('.avn-g'); if (g) g.innerHTML = '<b>น้องได้</b>' + (F.gain || GN[F.type] || '');
    var b1 = q('.avn-b .b1'); if (b1) { if (F.link) { b1.href = F.link; b1.hidden = false; } else b1.hidden = true; }
    var tag = document.getElementById('avnTag'); if (tag) tag.textContent = window.HH_FEAT.tag;
    var cd = document.getElementById('avnCd'); if (cd && F.state !== 'next') cd.hidden = true;
    var yr = v.querySelector('.av-top h2'); if (yr) yr.firstChild.textContent = 'ปี ' + window.HH_EV_YEAR + ' ';
  }
  window.HH_evFill = fill;
  fill();
  if (document.readyState !== 'complete') addEventListener('load', fill);
})();
