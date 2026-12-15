
(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const safeGet=(k,otherwise)=>{try{return localStorage.getItem(k)??otherwise}catch{return otherwise}};
  const safeSet=(k,v)=>{try{localStorage.setItem(k,String(v))}catch{}};
  const dock=byId('appearanceDock'),tab=byId('appearanceTab'),panel=byId('appearancePanel'),range=byId('appearanceOpacity'),value=byId('appearanceValue'),cursor=byId('appearanceCursor');
  function setDock(open,restore=false){panel.hidden=!open;tab.setAttribute('aria-expanded',String(open));if(restore)tab.focus()}
  function setOpacity(input){const number=Number(input);let n=Number.isFinite(number)?Math.min(100,Math.max(84,Math.round(number))):94;range.value=n;value.textContent=n+'%';document.body.style.setProperty('--sparkle-glass',String(n/100));safeSet('sparkle-glass-opacity',n)}
  function setCursor(on){document.body.dataset.sparkleCursor=on?'on':'off';cursor.checked=on;safeSet('sparkle-star-cursor',on?'on':'off')}
  // Existing website already persists the Aqua shimmer / Deep lagoon preference.
  setOpacity(safeGet('sparkle-glass-opacity','94'));setCursor(safeGet('sparkle-star-cursor','on')==='on');
  tab.addEventListener('click',()=>setDock(panel.hidden));byId('appearanceDismiss').addEventListener('click',()=>setDock(false,true));
  range.addEventListener('input',e=>setOpacity(e.target.value));cursor.addEventListener('change',e=>setCursor(e.target.checked));
  document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!dock.contains(e.target))setDock(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)setDock(false,true)});

  const promo=byId('sparklePromo'),media=byId('promoMedia'),video=byId('promoVideo'),photo=byId('promoImage'),videoToggle=byId('promoVideoToggle'),rotate=byId('promoRotate');
  const hasReducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const x6=CATALOGUE_DATA.items.find(p=>p.sku==='POO00102');
  const heating=CATALOGUE_DATA.items.find(p=>p.sku==='HEA000003');
  const slides=[
    {kicker:'Renovations & resurfacing',heading:'Give your pool a fresh start.',copy:'Surface preparation and finish work from two separate Mr Sparkle repair jobs.',label:'Real repair footage',video:true,book:'Renovation & resurfacing',cta:'Request a renovation quote'},
    {kicker:'Pool equipment upgrades',heading:'Make pool season last longer.',copy:'Explore pool heat pumps and request advice on equipment suited to your pool.',label:'Equipment range',photo:heating?.image?EVOLUTION_PHOTOS[heating.image.asset]:ART.heater,product:true,href:'#catalogue/heating',cta:'Explore pool heating'},
    {kicker:'Robotic pool cleaners',heading:'Less time cleaning. More time swimming.',copy:'Browse robotic cleaners and find out which model suits your pool.',label:'Product range',photo:x6?.image?EVOLUTION_PHOTOS[x6.image.asset]:ART.robot,product:true,href:'#catalogue/robot-cleaners',cta:'Explore cleaners'},
    {kicker:'Pool care & water recovery',heading:'Bring the sparkle back.',copy:'Need help with cloudy or green water? Request a pool assessment with Mr Sparkle.',label:'Our pool work',photo:ASSETS.recovery,product:false,book:'Green pool recovery',cta:'Request a pool visit'}
  ];
  const dots=byId('promoDots');dots.replaceChildren();
  let index=0,autoRotate=!hasReducedMotion.matches,visible=false,hovered=false,focused=false,timer=null,userVideoPaused=false,reduce=hasReducedMotion.matches;
  const booking=byId('promoBooking'),browse=byId('promoBrowse');
  slides.forEach((s,i)=>{let dot=document.createElement('button');dot.className='promo-dot';dot.type='button';dot.setAttribute('aria-label',`Show promotion ${i+1}: ${s.kicker}`);dot.addEventListener('click',()=>show(i,true));dots.append(dot)});
  function setRotateLabel(){rotate.setAttribute('aria-pressed',String(!autoRotate));rotate.textContent=autoRotate?'❚❚ Pause rotation':'▶ Resume rotation'}
  function syncPlayback(){
    const active=slides[index].video&&visible&&!document.hidden&&!userVideoPaused&&(!reduce||video.dataset.manualPlay==='yes');
    if(active){let promise=video.play();if(promise?.catch)promise.catch(()=>{});}else video.pause();
  }
  function syncVideoLabel(){videoToggle.textContent=video.paused?'▶ Play reel':'❚❚ Pause reel';videoToggle.setAttribute('aria-pressed',String(!video.paused));}
  video.addEventListener('play',syncVideoLabel);video.addEventListener('pause',syncVideoLabel);
  function stopTimer(){if(timer!==null)clearTimeout(timer);timer=null}
  function queue(){stopTimer();if(autoRotate&&visible&&!hovered&&!focused&&!document.hidden)timer=setTimeout(()=>show(index+1,false),10000)}
  function show(n,manual=false){
    index=(n+slides.length)%slides.length;const s=slides[index];video.pause();userVideoPaused=false;video.dataset.manualPlay='no';
    byId('promoKicker').textContent=s.kicker;byId('promoHeading').textContent=s.heading;byId('promoDescription').textContent=s.copy;byId('promoMediaTag').textContent=s.label;
    media.classList.toggle('is-product',!!s.product);video.hidden=!s.video;videoToggle.hidden=!s.video;photo.hidden=!!s.video;
    if(s.video){try{video.currentTime=0}catch{}}else{photo.src=s.photo;photo.alt=s.product?s.kicker+' – representative catalogue product':'Mr Sparkle pool service work'}
    booking.hidden=!s.book;browse.hidden=!!s.book;if(s.book){booking.dataset.book=s.book;booking.textContent=s.cta}else{browse.href=s.href;browse.textContent=s.cta}
    [...dots.children].forEach((d,i)=>d.setAttribute('aria-current',String(i===index)));
    if(manual)byId('promoPosition').textContent=`Promotion ${index+1} of ${slides.length}: ${s.kicker}`;
    syncPlayback();syncVideoLabel();queue();
  }
  byId('promoPrev').addEventListener('click',()=>show(index-1,true));byId('promoNext').addEventListener('click',()=>show(index+1,true));
  rotate.addEventListener('click',()=>{autoRotate=!autoRotate;setRotateLabel();queue()});
  videoToggle.addEventListener('click',()=>{if(video.paused){userVideoPaused=false;video.dataset.manualPlay='yes';syncPlayback()}else{userVideoPaused=true;video.pause()}});
  promo.addEventListener('mouseenter',()=>{hovered=true;stopTimer()});promo.addEventListener('mouseleave',()=>{hovered=false;queue()});
  promo.addEventListener('focusin',()=>{focused=true;stopTimer()});promo.addEventListener('focusout',e=>{if(!promo.contains(e.relatedTarget)){focused=false;queue()}});
  document.addEventListener('visibilitychange',()=>{syncPlayback();queue()});
  window.addEventListener('hashchange',()=>{requestAnimationFrame(()=>{if(byId('home').hidden){visible=false;syncPlayback();stopTimer()}else{queue()}})});
  hasReducedMotion.addEventListener?.('change',e=>{reduce=e.matches;if(reduce)autoRotate=false;setRotateLabel();syncPlayback();queue()});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting&&!byId('home').hidden;syncPlayback();queue()},{threshold:.25}).observe(promo);
  else visible=!byId('home').hidden;
  setRotateLabel();show(0);
})();

