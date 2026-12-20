/* owner 29 พ.ย.: an activity card opens this panel: the picture, what happened, what the kids got, and the works that
   came out of it (from the works archive HH_AR, matched by its group name; AI Camp only takes clips uploaded from the
   Season 2 camp onwards, the earlier ones are Season 1) */
(function(){var G=document.getElementById('avG'),ACT=window.HH_ACT;if(!G||!ACT)return;
  var WK={'Game Pee Camp':['ค่ายเกมผี'],'GameJam X ปีที่ 5':['GameJam X'],'NSC Software Project 2026':['NSC 2026'],'Intelligence Camp':['Intelligence Camp'],'AI Camp Season 2':['AI Camp','2026-06-19']};
  var d=document.createElement('dialog');d.className='avd';d.setAttribute('aria-label','รายละเอียดกิจกรรม');document.body.appendChild(d);
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function works(a){var w=WK[a[1]],R=window.HH_AR;if(!w||!R)return [];
    return R.filter(function(r){if(r[3]!==w[0])return false;if(!w[1])return true;var m=String(r[5]||'').match(/20\d\d-\d\d-\d\d/);return !!m&&m[0]>=w[1]})}
  function open(k){var a=ACT[k];if(!a)return;var im=(window.HH_AIMG||{})[a[1]],tc=(window.HH_TC||{})[a[3]]||'#1C74D9',gn=(window.HH_GN||{})[a[3]]||'',ws=works(a);
    d.style.setProperty('--tc',tc);
    d.innerHTML='<div class="avd-in"><button type="button" class="avd-x" aria-label="ปิด"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'+
      '<div class="avd-m">'+(im?'<img src="/hamtercocol/img/'+im+'.webp" alt="">':'<div class="avd-ty"><b>'+esc(a[1])+'</b></div>')+'</div>'+
      '<div class="avd-t"><p class="avd-d"><span>'+esc(a[3])+'</span>'+esc(a[0])+'<i>จัดแล้ว</i></p><h2>'+esc(a[1])+'</h2>'+
      '<dl><div><dt>ในกิจกรรม</dt><dd>'+esc(a[2])+'</dd></div>'+(gn?'<div><dt>น้องได้</dt><dd>'+esc(gn)+'</dd></div>':'')+'</dl>'+
      (ws.length?'<h3>ผลงานจากกิจกรรมนี้ <span>'+ws.length+' ชิ้น</span></h3><div class="avd-w">'+ws.map(function(r){return '<button type="button" data-v="'+esc(r[5])+'" data-n="'+esc(r[1])+'"><span><img src="/hamtercocol/img/ar-'+r[0]+'.webp" alt="" loading="lazy"><i aria-hidden="true"></i></span><b>'+esc(r[1])+'</b></button>'}).join('')+'</div>':'')+
      '</div></div>';
    if(d.showModal)d.showModal();else d.setAttribute('open','');d.scrollTop=0}
  function shut(){if(d.close)d.close();else d.removeAttribute('open')}
  d.addEventListener('close',function(){d.innerHTML=''});
  d.addEventListener('click',function(e){if(e.target===d||e.target.closest('.avd-x'))return shut();
    var b=e.target.closest('.avd-w button');if(!b)return;var m=d.querySelector('.avd-m');
    m.innerHTML='<video src="'+esc(b.dataset.v)+'" controls autoplay playsinline aria-label="'+esc(b.dataset.n)+'"></video>';
    d.querySelectorAll('.avd-w button').forEach(function(x){x.toggleAttribute('data-on',x===b)});d.querySelector('.avd-in').scrollTo({top:0,behavior:'smooth'})});
  G.addEventListener('click',function(e){var c=e.target.closest('.avc[data-k]');if(c)open(+c.dataset.k)});
  G.addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var c=e.target.closest('.avc[data-k]');if(c){e.preventDefault();open(+c.dataset.k)}});
})();
