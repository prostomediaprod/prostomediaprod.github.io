(function(){
  var path=location.pathname;
  if(!/\/(?:index\.html)?$/.test(path)) return;

  var HOLD=window.matchMedia('(prefers-reduced-motion: reduce)').matches?1600:4200;
  var W=720,H=447;
  var intro=document.createElement('div');
  intro.className='intro';
  intro.setAttribute('role','region');
  intro.setAttribute('aria-label','Вступление');
  intro.innerHTML=
    '<div class="intro__stage"><canvas width="'+W+'" height="'+H+'" aria-hidden="true"></canvas></div>'+
    '<button class="intro__btn" type="button">Зажмите</button>'+
    '<p class="intro__hint">Удерживайте, чтобы нарисовать логотип</p>';
  document.body.appendChild(intro);
  document.body.classList.add('intro-on');

  var canvas=intro.querySelector('canvas');
  var ctx=canvas.getContext('2d',{willReadFrequently:true});
  var btn=intro.querySelector('.intro__btn');
  var hint=intro.querySelector('.intro__hint');
  var logoPx=null, mapPx=null, frame=null;
  var progress=0, holding=false, done=false, raf=0, last=0;

  function load(src){
    return new Promise(function(ok,bad){
      var img=new Image();
      img.onload=function(){ok(img)};
      img.onerror=bad;
      img.src=src;
    });
  }
  function pixels(img){
    var c=document.createElement('canvas');
    c.width=W; c.height=H;
    var g=c.getContext('2d',{willReadFrequently:true});
    g.drawImage(img,0,0,W,H);
    return g.getImageData(0,0,W,H).data;
  }
  function paint(p){
    if(!frame) return;
    var out=frame.data;
    var n=W*H;
    for(var i=0;i<n;i++){
      var o=i*4;
      var ink=mapPx[o+3]>0 && p>0 && mapPx[o]/255<=p;
      if(ink){
        out[o]=logoPx[o]; out[o+1]=logoPx[o+1]; out[o+2]=logoPx[o+2]; out[o+3]=logoPx[o+3];
      }else{
        out[o+3]=0;
      }
    }
    ctx.putImageData(frame,0,0);
  }
  function finish(){
    if(done) return;
    done=true; holding=false;
    paint(1);
    btn.disabled=true;
    window.setTimeout(function(){intro.classList.add('is-done')},160);
    var closed=false;
    function close(){
      if(closed) return;
      closed=true;
      intro.remove();
      document.body.classList.remove('intro-on');
      var home=document.querySelector('.top__logo');
      if(home) home.focus();
    }
    intro.addEventListener('transitionend', close);
    window.setTimeout(close,900);
  }
  function loop(now){
    raf=0;
    if(!last) last=now;
    var dt=Math.min(48, now-last);
    last=now;
    if(holding && !done){
      progress=Math.min(1, progress+dt/HOLD);
      intro.dataset.progress=String(Math.round(progress*100));
      paint(progress);
      if(progress>=1){finish(); return}
    }
    if(holding && !done) raf=requestAnimationFrame(loop);
  }
  function arm(){
    if(done || raf) return;
    last=0;
    raf=requestAnimationFrame(loop);
  }
  function start(e){
    if(done || !logoPx) return;
    if(e.type==='keydown'){
      if(e.repeat || (e.code!=='Space' && e.code!=='Enter')) return;
      e.preventDefault();
    }else{
      e.preventDefault();
      btn.focus({preventScroll:true});
      if(e.pointerId!=null && btn.setPointerCapture) btn.setPointerCapture(e.pointerId);
    }
    holding=true;
    btn.classList.add('is-held');
    arm();
  }
  function stop(){
    if(!holding) return;
    holding=false;
    btn.classList.remove('is-held');
    if(!done && progress>0) hint.textContent='Зажмите снова — продолжим с этого места';
  }

  btn.addEventListener('pointerdown', start);
  window.addEventListener('pointerup', stop);
  window.addEventListener('pointercancel', stop);
  btn.addEventListener('keydown', start);
  btn.addEventListener('keyup', function(e){
    if(e.code==='Space' || e.code==='Enter'){e.preventDefault(); stop()}
  });
  btn.addEventListener('contextmenu', function(e){e.preventDefault()});
  intro.addEventListener('contextmenu', function(e){e.preventDefault()});
  window.addEventListener('blur', stop);

  Promise.all([
    load('assets/img/logo.png'),
    load('assets/img/logo-draw-map.png')
  ]).then(function(imgs){
    logoPx=pixels(imgs[0]);
    mapPx=pixels(imgs[1]);
    frame=ctx.createImageData(W,H);
    paint(0);
    btn.focus({preventScroll:true});
  }).catch(function(){
    intro.remove();
    document.body.classList.remove('intro-on');
  });
})();
