(function(){
  var RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // sticky header
  var hd=document.getElementById('hd');
  var on=function(){hd.classList.toggle('st',window.scrollY>10)};on();
  window.addEventListener('scroll',on,{passive:true});

  // drawer
  var bg=document.getElementById('bg'),dr=document.getElementById('dr');
  bg.addEventListener('click',function(){
    var o=dr.classList.toggle('o');
    bg.setAttribute('aria-expanded',o?'true':'false');
    bg.setAttribute('aria-label',o?'Close menu':'Open menu');
  });
  dr.addEventListener('click',function(e){if(e.target.closest('a')){dr.classList.remove('o');bg.setAttribute('aria-expanded','false');}});

  // reveals
  var items=document.querySelectorAll('.rv,.stg');
  if(RM||!('IntersectionObserver' in window)){items.forEach(function(e){e.classList.add('in')});}
  else{
    var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{rootMargin:'0px 0px -7% 0px',threshold:.05});
    items.forEach(function(e){io.observe(e)});
  }

  // counters
  var fmt=function(n){return n>=1000?Math.round(n/1000)+'k':n};
  var run=function(el){
    var t=+el.dataset.n,s=el.dataset.suf||'',d=1400,st=null;
    if(RM){el.textContent=fmt(t)+s;return;}
    var tick=function(ts){
      if(!st)st=ts; var p=Math.min((ts-st)/d,1), e=1-Math.pow(1-p,3);
      el.textContent=fmt(Math.round(t*e))+s;
      if(p<1)requestAnimationFrame(tick);
    };requestAnimationFrame(tick);
  };
  var nums=document.querySelectorAll('[data-n]');
  if(!('IntersectionObserver' in window)){nums.forEach(run);}
  else{
    var io2=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){run(e.target);io2.unobserve(e.target);}})},{threshold:.5});
    nums.forEach(function(e){io2.observe(e)});
  }

  // magnetic buttons
  if(!RM&&window.matchMedia('(hover:hover)').matches){
    document.querySelectorAll('.mag').forEach(function(b){
      b.addEventListener('mousemove',function(ev){
        var r=b.getBoundingClientRect();
        var x=(ev.clientX-r.left-r.width/2)*.22, y=(ev.clientY-r.top-r.height/2)*.3;
        b.style.transform='translate('+x+'px,'+y+'px)';
      });
      b.addEventListener('mouseleave',function(){b.style.transform=''});
    });
  }
})();

/* ---- category filters (books / videos / blog) ---- */
(function(){
  document.querySelectorAll('.fil[data-filter]').forEach(function(bar){
    var grid=document.querySelector(bar.dataset.filter);
    if(!grid)return;
    var empty=grid.parentNode.querySelector('.empty');
    var cards=Array.prototype.slice.call(grid.children);
    bar.addEventListener('click',function(e){
      var btn=e.target.closest('button[data-val]'); if(!btn)return;
      bar.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed','false')});
      btn.setAttribute('aria-pressed','true');
      var val=btn.dataset.val, shown=0;
      cards.forEach(function(c){
        var ok = val==='all' || c.dataset.cat===val;
        c.hidden=!ok; if(ok)shown++;
      });
      if(empty)empty.hidden=shown>0;
      grid.classList.add('in');
    });
  });
})();

/* ---- contact form ---- */
(function(){
  var f=document.getElementById('cform'); if(!f)return;
  var out=document.getElementById('cstat');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var miss=[];
    ['cname','cmail','csub','cmsg'].forEach(function(id){
      var el=document.getElementById(id);
      var bad=!el.value.trim() || (el.type==='email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));
      el.style.borderColor = bad ? 'var(--red)' : '';
      if(bad)miss.push(el);
    });
    if(miss.length){
      out.style.color='var(--red)';
      out.textContent='Please complete every field with a valid email address.';
      miss[0].focus();
      return;
    }
    out.style.color='var(--green)';
    out.textContent='Thank you — your message has been sent. We reply within one working day.';
    f.reset();
  });
})();

/* ---- velocity-linked crossing marquee ---- */
(function(){
  var RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(RM)return;
  var tracks=[].slice.call(document.querySelectorAll('.xmq-in'));
  if(!tracks.length)return;
  tracks.forEach(function(t){
    t.insertAdjacentHTML('beforeend', t.innerHTML); // seamless loop
    t._x=0; t._w=t.scrollWidth/2;
    t._dir=t.parentNode.classList.contains('xmq-b')?1:-1;
    t._spd=parseFloat(t.dataset.spd||'0.55');
  });
  var boost=1, lastY=window.scrollY, last=performance.now();
  window.addEventListener('scroll',function(){
    var d=Math.abs(window.scrollY-lastY); lastY=window.scrollY;
    boost=Math.min(1+d*0.11,5);
  },{passive:true});
  (function frame(t){
    var dt=Math.min((t-last)/16.667,3); last=t;
    boost+=(1-boost)*0.07;
    tracks.forEach(function(k){
      if(!k._w)k._w=k.scrollWidth/2;
      k._x+=k._dir*k._spd*dt*boost;
      if(k._dir<0&&k._x<=-k._w)k._x+=k._w;
      if(k._dir>0&&k._x>=0)k._x-=k._w;
      k.style.transform='translate3d('+k._x+'px,0,0)';
    });
    requestAnimationFrame(frame);
  })(performance.now());
})();

/* ---- scroll progress, back to top, parallax, tilt ---- */
(function(){
  var RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var bar=document.createElement('div'); bar.className='prog'; document.body.appendChild(bar);
  var top=document.createElement('button');
  top.className='totop'; top.type='button'; top.setAttribute('aria-label','Back to top');
  top.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(top);
  top.addEventListener('click',function(){window.scrollTo({top:0,behavior:RM?'auto':'smooth'})});

  var pars=[].slice.call(document.querySelectorAll('.par'));
  var tick=false;
  function upd(){
    var sc=window.scrollY;
    var max=document.documentElement.scrollHeight-window.innerHeight;
    bar.style.transform='scaleX('+(max>0?Math.min(sc/max,1):0)+')';
    top.classList.toggle('on',sc>600);
    if(!RM){
      var vh=window.innerHeight;
      pars.forEach(function(p){
        var r=p.getBoundingClientRect();
        if(r.bottom<-200||r.top>vh+200)return;
        var prog=(r.top+r.height/2-vh/2)/vh;
        p.style.transform='translate3d(0,'+(prog*(parseFloat(p.dataset.par)||22)).toFixed(2)+'px,0)';
      });
    }
    tick=false;
  }
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});
  window.addEventListener('resize',upd,{passive:true});
  upd();

  if(!RM&&window.matchMedia('(hover:hover)').matches){
    document.querySelectorAll('.tilt').forEach(function(c){
      c.addEventListener('mousemove',function(e){
        var r=c.getBoundingClientRect();
        var rx=((e.clientY-r.top)/r.height-.5)*-5;
        var ry=((e.clientX-r.left)/r.width-.5)*5;
        c.style.transform='perspective(900px) rotateX('+rx+'deg) rotateY('+ry+'deg) translateY(-6px)';
      });
      c.addEventListener('mouseleave',function(){c.style.transform=''});
    });
  }
})();

/* ---- video hero: lightbox + mute toggle ---- */
(function(){
  var lb=document.getElementById('lb'); if(!lb)return;
  var box=lb.querySelector('.lb-box'), src=lb.dataset.src, opener=null;
  function open(btn){
    opener=btn;
    box.innerHTML='<div class="lb-note">Loading the demo lesson…<br><a href="'+lb.dataset.watch+'" target="_blank" rel="noopener">Open on YouTube instead</a></div>'+
      '<iframe src="'+src+'" title="Franco Bangla Academy demo lesson" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    lb.classList.add('on'); document.body.style.overflow='hidden';
    lb.querySelector('.lb-x').focus();
  }
  function close(){
    lb.classList.remove('on'); box.innerHTML=''; document.body.style.overflow='';
    if(opener)opener.focus();
  }
  document.querySelectorAll('[data-lb]').forEach(function(b){b.addEventListener('click',function(){open(b)})});
  lb.addEventListener('click',function(e){if(e.target===lb||e.target.closest('.lb-x'))close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&lb.classList.contains('on'))close()});

  var v=document.getElementById('bgvid'), m=document.getElementById('vmute');
  if(v&&m){
    var on=m.querySelector('.on-i'), off=m.querySelector('.off-i');
    m.addEventListener('click',function(){
      v.muted=!v.muted;
      m.setAttribute('aria-label',v.muted?'Unmute background video':'Mute background video');
      on.style.display=v.muted?'none':'block'; off.style.display=v.muted?'block':'none';
    });
  }
})();
