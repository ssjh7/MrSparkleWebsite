(() => {
 'use strict';
 function bounds(height,handleHeight,navBottom,mobile){
  const max=Math.max(8,Math.floor(height-handleHeight-(mobile?128:76)));
  const min=Math.min(max,Math.ceil(Math.max(12,Math.min(navBottom+9,height*.44))));
  return [min,max];
 }
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const readPosition=(raw,def=.43)=>{
  if(raw==null||String(raw).trim()==='')return def;
  const parsed=Number(raw);
  return Number.isFinite(parsed)?clamp(parsed,0,1):def;
 };
 const offset=(ratio,min,max)=>Math.round(min+ratio*(max-min));
 const fraction=(y,min,max,fallback=.43)=>max>min?clamp((y-min)/(max-min),0,1):fallback;
 if(typeof module==='object'&&module.exports)module.exports={bounds,readPosition,offset,fraction};
 if(typeof window==='undefined')return;
 const tab=document.getElementById('msTrolleyToggle');
 if(!tab)return;
 const key='sparkle-trolley-position-v1';
 let ratio=.43,track=null,suppressPointerClick=false,tick=0,suppressTimer=0;
 try{ratio=readPosition(localStorage.getItem(key))}catch{}
 function measure(){
  const height=window.innerHeight,size=tab.getBoundingClientRect().height||48;
  const headerBottom=document.querySelector('.navbar')?.getBoundingClientRect().bottom||0;
  return bounds(height,size,headerBottom,window.matchMedia('(max-width:650px)').matches);
 }
 function setPosition(){
  const [min,max]=measure();
  tab.style.setProperty('--ms-trolley-y',offset(ratio,min,max)+'px');
 }
 function save(){try{localStorage.setItem(key,String(ratio))}catch{}}
 function enqueue(){
  if(tick)return;
  tick=requestAnimationFrame(()=>{tick=0;setPosition()});
 }
 function moveBy(y){
  const [min,max]=measure();
  ratio=fraction(y,min,max,ratio);setPosition();
 }
 tab.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  clearTimeout(suppressTimer);suppressPointerClick=false;
  track={id:e.pointerId,start:e.clientY,top:tab.getBoundingClientRect().top,moved:false};
  tab.setPointerCapture(e.pointerId);
 });
 tab.addEventListener('pointermove',e=>{
  if(track?.id!==e.pointerId)return;
  const delta=e.clientY-track.start;
  if(!track.moved&&Math.abs(delta)<7)return;
  track.moved=true;tab.classList.add('is-dragging');moveBy(track.top+delta);
 });
 function release(e){
  if(track?.id!==e.pointerId)return;
  if(track.moved){
   save();
   suppressPointerClick=true;
   suppressTimer=setTimeout(()=>{suppressPointerClick=false},400);
  }
  tab.classList.remove('is-dragging');track=null;
 }
 tab.addEventListener('pointerup',release);
 tab.addEventListener('pointercancel',release);
 tab.addEventListener('lostpointercapture',release);
 tab.addEventListener('click',e=>{
  if(suppressPointerClick&&e.detail>0){e.preventDefault();suppressPointerClick=false;return;}
  setRail(document.getElementById('rail').hidden,true);
 });
 tab.addEventListener('keydown',e=>{
  if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='Home'||e.key==='End'){ratio=e.key==='Home'?0:1;setPosition();}
  else moveBy(tab.getBoundingClientRect().top+(e.key==='ArrowUp'?-32:32));
  save();
 });
 window.addEventListener('resize',enqueue,{passive:true});
 window.addEventListener('scroll',enqueue,{passive:true});
 window.addEventListener('hashchange',enqueue);
 setPosition();
})();

document.querySelectorAll('.ms-lab-disclaimer-link').forEach(a=>a.addEventListener('click',event=>{
 event.preventDefault();
 const notice=document.getElementById('msWaterGuide');
 notice.focus({preventScroll:true});
 notice.scrollIntoView({block:'start',behavior:'auto'});
}));
