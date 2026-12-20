/* owner 29 พ.ย. (the site lagged): legacy clips that used to autoplay now load and play only while on screen */
(function(){if(!('IntersectionObserver' in window))return;var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;
    if(e.isIntersecting){if(v.preload==='none')v.preload='metadata';if(!rm)v.play().catch(function(){})}else v.pause()})},{rootMargin:'200px 0px',threshold:0.01});
  document.querySelectorAll('video[data-autoplay]').forEach(function(v){io.observe(v)})})();
