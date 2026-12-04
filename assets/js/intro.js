(function(){
  var path=location.pathname;
  if(!/\/(?:index\.html)?$/.test(path)) return;

  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOLD=reduce?900:2000;
  var FLY=reduce?320:760;
  var FEATHER=0.034;
  var W=720,H=447;
  var intro=document.createElement('div');
  intro.className='intro';
  intro.dataset.phase='draw';
  intro.setAttribute('role','region');
  intro.setAttribute('aria-label','Вступление');
  intro.innerHTML=
    '<div class="intro__veil"></div>'+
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
    var solid=p>=1;
    for(var i=0;i<n;i++){
      var o=i*4;
      var a=0;
      if(mapPx[o+3]>0 && p>0){
        var t=mapPx[o]/255;
        if(solid || t<=p-FEATHER) a=logoPx[o+3];
        else if(t<p){
          var e=(p-t)/FEATHER;
          e=e*e*(3-2*e);
          a=logoPx[o+3]*e;
        }
      }
      if(a>0){
        out[o]=logoPx[o]; out[o+1]=logoPx[o+1]; out[o+2]=logoPx[o+2]; out[o+3]=a;
      }else{
        out[o+3]=0;
      }
    }
    ctx.putImageData(frame,0,0);
  }
  function cleanup(hero){
    if(hero) hero.style.visibility='';
    if(canvas.parentNode) canvas.remove();
    if(intro.parentNode) intro.remove();
    document.body.classList.remove('intro-on');
    var home=document.querySelector('.top__logo');
    if(home) home.focus();
  }
  function fly(){
    var hero=document.querySelector('.hero__logo');
    if(!hero){cleanup(null); return}
    paint(1);
    intro.dataset.phase='fly';
    intro.classList.add('is-reveal');
    btn.remove();
    hint.remove();
    var start=canvas.getBoundingClientRect();
    var end=hero.getBoundingClientRect();
    if(end.width<2 || start.width<2){cleanup(hero); return}
    hero.style.visibility='hidden';
    canvas.classList.add('intro__flyer');
    document.body.appendChild(canvas);
    canvas.style.left=start.left+'px';
    canvas.style.top=start.top+'px';
    canvas.style.width=start.width+'px';
    canvas.style.height=start.height+'px';
    canvas.style.transformOrigin='top left';
    var dx=end.left-start.left;
    var dy=end.top-start.top;
    var s=end.width/start.width;
    var closed=false;
    function land(){
      if(closed) return;
      closed=true;
      cleanup(hero);
    }
    var anim=canvas.animate([
      {transform:'translate(0px,0px) scale(1)'},
      {transform:'translate('+dx+'px,'+dy+'px) scale('+s+')'}
    ], {duration:FLY, easing:'cubic-bezier(.45,0,.15,1)', fill:'forwards'});
    anim.onfinish=land;
    window.setTimeout(land, FLY+120);
  }
  function finish(){
    if(done) return;
    done=true; holding=false;
    paint(1);
    intro.dataset.progress='100';
    fly();
  }
  function loop(now){
    raf=0;
    if(!last) last=now;
    var dt=Math.min(34, now-last);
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

  Promise.all([
    load('assets/img/logo.png'),
    load('assets/img/logo-draw-map.png')
  ]).then(function(imgs){
    logoPx=pixels(imgs[0]);
    mapPx=pixels(imgs[1]);
    frame=ctx.createImageData(W,H);
    paint(0);
    intro.dataset.ready='1';
    btn.focus({preventScroll:true});
  }).catch(function(){
    cleanup(null);
  });
})();
