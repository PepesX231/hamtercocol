
(function(){
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
  var GO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="square"/></svg>';

  function build(view){
    var tv=el('div','tv');tv.setAttribute('data-tv','1');
    /* the promise, and one student who did it */
    tv.appendChild(el('section','ab-first','<div class="ab-say"><h1><span>เราพาน้องมัธยม</span><span>สร้างผลงาน</span><span>ที่มีคนใช้จริง</span></h1>'+
      '<p>เราสอน พาสร้าง และพาลงเวทีจริง <span class="nb">ตั้งแต่เกม เว็บ จนถึงแอป</span> <span class="nb">และช่วยน้องเตรียมพอร์ตเข้ามหาลัย</span></p>'+
      '<a class="ab-go" href="#about-real">ดูผลงานของน้อง'+GO+'</a></div>'+
      '<figure class="ab-who"><img src="/hamtercocol/img/about-idin.webp" srcset="/hamtercocol/img/about-idin-s.webp 720w, /hamtercocol/img/about-idin.webp 1064w" sizes="(max-width:700px) 100vw, 46vw" width="1064" height="1382" fetchpriority="high" alt="น้องไอดินถือถ้วยรางวัลและเกียรติบัตรชนะเลิศ NSC 2025">'+
      '<figcaption><b>น้องไอดิน</b> ชนะเลิศ NSC 2025 <span class="nb">ด้วยแอป REVOICE</span></figcaption></figure>'));
    /* works people use */
    var ws=el('section','ab-use2','<h2 class="ab-in">ผลงานที่มีคนใช้จริง</h2>'+
      '<figure class="ab-one ab-in"><video src="/hamtercocol/img/h26-phcmap.mp4" poster="/hamtercocol/img/w-hmap.webp" muted loop playsinline data-autoplay preload="none" aria-label="ภาพจากเกม PHC Map"></video><figcaption><h3>PHC Map</h3><p>เกมสอนเขียนโปรแกรม Python <span class="nb">ผ่านด่านบนแผนที่</span></p><p class="ab-ok">สอนเด็กไปแล้วกว่า 1,000 คน</p></figcaption></figure>'+
      '<div class="ab-two"><a class="ab-city ab-in" href="https://www.facebook.com/reel/2101813246917551" target="_blank" rel="noopener"><h3>Mr.<br>City</h3><p>เกมเดินเที่ยวสงขลา <span class="nb">แบบเดียวกับ Pokémon GO</span></p><p class="ab-ok">ขายให้สวนสัตว์สงขลาแล้ว</p><span class="ab-see"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 1l16 9-16 9z" fill="currentColor"/></svg>ดูคลิป</span></a>'+
      '<figure class="ab-in"><div class="ab-pic"><img src="/hamtercocol/img/w-quest-town.webp" alt="ภาพจากเว็บ Hamster Quest" loading="lazy"></div><figcaption><h3>Hamster Quest</h3><p>เว็บเรียนที่เล่นเหมือนเกม <span class="nb">สำหรับน้องที่เรียนกับเรา</span></p><p class="ab-ok">กำลังเตรียมใช้กับมหาวิทยาลัย</p></figcaption></figure></div>');
    ws.id='about-real';tv.appendChild(ws);
    /* results */
    tv.appendChild(el('section','ab-won','<h2 class="ab-in">ผลงานของน้องๆ ปีที่ผ่านมา</h2>'+
      '<div class="ab-row ab-in"><div><p class="ab-big">48 คน</p><p class="ab-ok">รุ่นพี่ DEK69 ติดมหาลัยรอบ Portfolio</p></div><div class="ab-cov">'+[['8','จุฬาฯ'],['3','สจล.'],['13','มหิดล']].map(function(c){return '<img src="/hamtercocol/img/dek69-'+c[0]+'.webp" width="560" height="700" alt="รุ่นพี่ DEK69 ติด'+c[1]+'" loading="lazy">'}).join('')+'</div></div>'+
      '<div class="ab-row ab-in"><div><p class="ab-big">ชนะเลิศ</p><p class="ab-ok">NSC 2025 โปรแกรมเพื่อการประยุกต์ใช้งาน ระดับนักเรียน</p><p>REVOICE แอปฝึกพูด<span class="nb">แบบเล่นเกม</span> <span class="nb">ของน้องไอดิน</span></p></div><img src="/hamtercocol/img/w-revoice.webp" width="850" height="597" alt="น้องไอดินกับแอป REVOICE" loading="lazy"></div>'+
      '<div class="ab-row ab-in"><div><p class="ab-big">ชนะเลิศ</p><p class="ab-ok">OBEC Roboplayground</p><p>StressStrike เกมที่น้องทำเองทั้งเกม</p></div><img src="/hamtercocol/img/work-stressstrike.webp" width="1100" height="618" alt="ภาพจากเกม StressStrike" loading="lazy"></div>'));
    /* what we do */
    var C=[['win-booth','พาน้องสร้างสตาร์ทอัพ','เปลี่ยนไอเดียของน้องให้เป็นสินค้าจริงกับเพื่อนๆ','#about-real','ดูผลงานที่มีคนใช้จริง'],
           ['dek69-6','ช่วยเตรียมพอร์ตเข้ามหาลัย','ทำพอร์ต และซ้อมนำเสนอกับอาจารย์มหาวิทยาลัย','#works','ดูรุ่นพี่ที่ติดแล้ว'],
           ['win-bbl-1','พาลงเวทีจริง','ค่าย Game Jam และการแข่งขันร่วมกับ สจล. มี 12 ผลงานเข้ารอบชิง NSC','#activity','ดูกิจกรรม']];
    tv.appendChild(el('section','ab-do3','<h2 class="ab-in">เราทำ 3 อย่าง</h2><div class="ab-three">'+C.map(function(c){return '<a class="ab-in ab-'+c[0]+'" href="'+c[3]+'"><img src="/hamtercocol/img/'+c[0]+'.webp" alt="" loading="lazy"><h3>'+c[1]+'</h3><p>'+c[2]+'</p><em>'+c[4]+'</em></a>'}).join('')+'</div>'));
    /* the rooms */
    var P=[['photo-class','ในห้องเรียน',500,274],['photo-desk','ช่วงทำผลงาน',454,404],['photo-camp','ค่าย Game Jam',544,416],['team-group','ทีม Hamster Hub',523,307],['win-iot','ผลงาน IoT ของน้อง',840,530]];
    tv.appendChild(el('section','ab-room','<div class="ab-rh ab-in"><h2>บรรยากาศจริงในห้องเรียนและค่าย</h2><div class="ab-ar"><button type="button" aria-label="รูปก่อนหน้า" data-d="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="square"/></svg></button><button type="button" aria-label="รูปถัดไป" data-d="1">'+GO+'</button></div></div>'+
      '<div class="ab-st ab-in" tabindex="0" role="group" aria-label="รูปบรรยากาศ เลื่อนดูได้">'+P.map(function(p){return '<figure><img src="/hamtercocol/img/'+p[0]+'.webp" width="'+p[2]+'" height="'+p[3]+'" alt="" decoding="async" loading="lazy" draggable="false"><figcaption>'+p[1]+'</figcaption></figure>'}).join('')+'</div>'));
    view.insertBefore(tv,view.firstChild);
    var old=view.querySelector('.ab-use#about-real');if(old)old.id='about-real-old';
    return tv}

  function run(tv){
    /* settle in once */
    if(!rm&&'IntersectionObserver' in window){tv.classList.add('ab-mv');
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});
      tv.querySelectorAll('.ab-in').forEach(function(e){io.observe(e)})}
    /* the row of photographs: swipe, wheel, arrows, or pull it with the mouse */
    var st=tv.querySelector('.ab-st'),bt=[].slice.call(tv.querySelectorAll('.ab-ar button')),down=false,px=0,sx=0;
    function ends(){var m=st.scrollWidth-st.clientWidth;bt[0].disabled=st.scrollLeft<4;bt[1].disabled=st.scrollLeft>m-4}
    bt.forEach(function(b){b.addEventListener('click',function(){st.scrollBy({left:b.dataset.d*Math.min(560,st.clientWidth*.8),behavior:rm?'auto':'smooth'})})});
    st.addEventListener('scroll',ends,{passive:true});addEventListener('resize',ends);addEventListener('hashchange',function(){setTimeout(ends,60)});
    st.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button)return;down=true;px=e.clientX;sx=st.scrollLeft;st.classList.add('drag')});
    addEventListener('pointermove',function(e){if(down)st.scrollLeft=sx-(e.clientX-px)});
    addEventListener('pointerup',function(){down=false;st.classList.remove('drag')});
    bt[0].disabled=true}

  function go(){var v=document.querySelector('[data-view="about"]');if(!v||v.querySelector('.tv'))return;run(build(v))}
  if(document.readyState==='complete')go();else addEventListener('load',go);
})();
