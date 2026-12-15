
(() => {
  'use strict';
  const button = document.getElementById('ms-menu-toggle');
  const menu = document.getElementById('ms-public-nav');
  const navbar = button.closest('.navbar');
  const root = document.documentElement;
  const mobile = matchMedia('(max-width:1100px)');
  function expand(open, returnFocus = false) {
    navbar.classList.toggle('ms-menu-open',open);
    button.setAttribute('aria-expanded',String(open));
    if (returnFocus) button.focus({preventScroll:true});
  }
  button.addEventListener('click',()=>expand(button.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && navbar.classList.contains('ms-menu-open')){
      e.preventDefault();
      expand(false,true);
    }
  });
  function closeOutside(e) {
    if(!menu.contains(e.target) && !button.contains(e.target)) expand(false);
  }
  document.addEventListener('pointerdown',closeOutside);
  document.addEventListener('focusin',closeOutside);
  menu.addEventListener('click',e=>{
    const link=e.target.closest('a[href]');
    if(!link)return;
    expand(false);
    if(link.hash===location.hash || (link.hash==='#home'&&!location.hash)){
      const section = document.getElementById(link.hash.slice(1));
      if(section && !section.hidden && !['#home','#your-pool','#water-lab'].includes(link.hash))return;
      e.preventDefault();
      window.scrollTo({top:0,behavior:'instant'});
    }
  });
  window.addEventListener('hashchange',()=>expand(false));
  mobile.addEventListener?.('change',()=>expand(false));
  const measure=()=>root.style.setProperty('--ms-header-height',Math.ceil(navbar.getBoundingClientRect().height)+'px');
  if('ResizeObserver' in window)new ResizeObserver(measure).observe(navbar);
  measure();
  // Keep keyboard navigation inside open photo, product and quote dialogs.
  const dialog = document.getElementById('dialog');
  const overlay = document.getElementById('overlay');
  let lastTrigger = null;
  document.addEventListener('click',e=>{
    if(!overlay.classList.contains('show')&&e.target.closest('button,a[href]'))lastTrigger=e.target.closest('button,a[href]');
  },true);
  overlay.addEventListener('keydown',e=>{
    if(e.key!=='Tab'||!overlay.classList.contains('show'))return;
    const controls=[...dialog.querySelectorAll('a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),summary,[tabindex="0"]')].filter(node=>node.getClientRects().length);
    if(!controls.length)return;
    if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls.at(-1).focus()}
    if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();controls[0].focus()}
  });
  new MutationObserver(()=>{
    if(!overlay.classList.contains('show') && lastTrigger?.isConnected && document.activeElement===document.body)lastTrigger.focus({preventScroll:true});
  }).observe(overlay,{attributes:true,attributeFilter:['class']});
})();

