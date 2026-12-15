
(() => {
 const aura=document.createElement('div');aura.className='golden-sparkle-aura';aura.setAttribute('aria-hidden','true');document.body.appendChild(aura);
 const fine=window.matchMedia('(hover:hover) and (pointer:fine)');const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const interactive='a[href],button:not(:disabled),[role="button"]:not([aria-disabled="true"]),summary,.category,.product-art, .service, .project';
 let raf=0,lastX=-100,lastY=-100,active=false,pressed=false;
 const allowed=()=>fine.matches&&!reduced.matches&&document.body.dataset.sparkleCursor==='on'&&!document.hidden;
 function paint(){raf=0;aura.style.transform='translate3d('+(lastX-22)+'px,'+(lastY-22)+'px,0)';aura.classList.toggle('active',active&&allowed());aura.classList.toggle('pressed',pressed&&active&&allowed())}
 function queue(){if(!raf)raf=requestAnimationFrame(paint)}
 function hide(){active=false;pressed=false;queue()}
 document.addEventListener('pointermove',e=>{if(!allowed()||e.pointerType==='touch'){hide();return}lastX=e.clientX;lastY=e.clientY;active=!!e.target.closest?.(interactive)&&!e.target.closest?.('input,textarea,select,[contenteditable=true],button:disabled,[aria-disabled=true]');queue()},{passive:true});
 document.addEventListener('pointerdown',e=>{if(allowed()&&active&&e.pointerType!=='touch'){pressed=true;queue()}},{passive:true});
 document.addEventListener('pointerup',()=>{pressed=false;queue()},{passive:true});document.addEventListener('pointercancel',hide,{passive:true});
 document.documentElement.addEventListener('pointerleave',hide,{passive:true});window.addEventListener('blur',hide);document.addEventListener('visibilitychange',hide);
 fine.addEventListener?.('change',hide);reduced.addEventListener?.('change',hide);document.getElementById('appearanceCursor')?.addEventListener('change',hide);
})();
