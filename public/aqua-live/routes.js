(() => {
 const routes={'/pool-shop':'catalogue','/services':'services','/service-areas':'service-area','/your-pool':'your-pool','/equipment-shed':'equipment-shed','/water-lab':'water-lab','/work':'work','/contact':'book-online','/book-online':'book-online','/staff':'staff','/account':'account'};
 const part=location.pathname.replace(/\/$/,'');
 const category=new URLSearchParams(location.search).get('category');
 let key=routes[part];
 if(!key||location.hash)return;
 if(key==='catalogue'&&/^[a-z0-9-]+$/.test(category||''))key+='/'+category;
 history.replaceState(null,'',location.pathname+location.search+'#'+key)
})();
