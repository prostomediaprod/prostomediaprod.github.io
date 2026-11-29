(function(){
  // Hero background video: smaller square crop on phones, skip on data-saver / reduced motion
  var bg=document.getElementById('heroBg');
  var conn=navigator.connection||{};
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(bg&&!conn.saveData&&!reduce){
    var small=window.matchMedia('(max-width: 760px), (orientation: portrait)').matches;
    bg.src='assets/video/'+(small?'hero-bg-sm.mp4':'hero-bg.mp4');
    bg.preload='auto';
    var p=bg.play(); if(p&&p.catch)p.catch(function(){});
  }
  // Filters
  var chips=document.querySelectorAll('.chip'), works=document.querySelectorAll('.work'), grid=document.getElementById('worksGrid');
  var more=document.getElementById('moreWorks'); if(more)more.addEventListener('click',function(){grid.classList.add('is-open')});
  chips.forEach(function(c){c.addEventListener('click',function(){
    var f=c.dataset.filter;
    chips.forEach(function(x){var on=x===c;x.classList.toggle('is-active',on);x.setAttribute('aria-pressed',on)});
    works.forEach(function(w){w.classList.toggle('is-hidden',f!=='all'&&w.dataset.cat!==f)});
    grid.classList.toggle('is-filtered',f!=='all');
  })});
  // Lightbox
  var lb=document.getElementById('lb'), body=document.getElementById('lbBody'), last=null;
  function open(node,vertical){
    last=document.activeElement; body.innerHTML=''; body.className='lb__body'+(vertical?' is-v':'');
    body.appendChild(node); lb.hidden=false; document.body.style.overflow='hidden';
    if(bg)bg.pause(); lb.querySelector('.lb__close').focus();
  }
  function close(){
    var v=body.querySelector('video'); if(v){v.pause();v.removeAttribute('src');v.load()}
    body.innerHTML=''; lb.hidden=true; document.body.style.overflow='';
    if(bg&&bg.src){var p=bg.play();if(p&&p.catch)p.catch(function(){})}
    if(last)last.focus();
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest('[data-video]');
    if(t){e.preventDefault();var v=document.createElement('video');v.src=t.dataset.video;v.controls=true;v.autoplay=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('aria-label',t.dataset.title||'Видео');open(v,t.dataset.orient==='v');return}
    var s=e.target.closest('.shot');
    if(s){var i=new Image();i.src=s.dataset.full;i.alt=s.querySelector('img').alt;open(i,false);return}
    if(e.target===lb||e.target.closest('.lb__close'))close();
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!lb.hidden)close()});
  // Header becomes solid after hero
  var y=document.getElementById('y'); if(y)y.textContent=new Date().getFullYear();
})();
