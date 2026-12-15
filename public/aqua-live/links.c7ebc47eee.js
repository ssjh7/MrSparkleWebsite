(() => {
 const paths={home:'',work:'work',services:'services',catalogue:'pool-shop','service-area':'service-areas','book-online':'contact','your-pool':'your-pool','equipment-shed':'equipment-shed','water-lab':'water-lab',staff:'staff',account:'account'};
 const names={home:'Brisbane Pool Cleaning & Maintenance',work:'Our work',services:'Pool services',catalogue:'Pool shop','service-area':'Service areas','book-online':'Request a visit','your-pool':'Your Pool','equipment-shed':'Equipment shed','water-lab':'Water Lab',staff:'Staff portal',account:'Customer account'};
 function point(){
  const key=location.hash.slice(1).split('/')[0]||'home';
  const path=Object.hasOwn(paths,key)?'/'+paths[key]:'/';
  document.title=(names[key]||names.home)+' | Mr Sparkle Swimming Pool Services';
  if(location.pathname!==path)history.replaceState(null,'',path+location.hash);
  document.querySelector('link[rel=canonical]').href='https://www.mrsparklepools.com.au'+path
 }
 point();window.addEventListener('hashchange',point);
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-privacy]'))modal(header('Privacy','Mr Sparkle Swimming Pool Services')+
  '<div class="ms-private-info"><p>Your trolley, pool planner and saved Water Lab readings stay in this browser. If you choose to save your setup to an account, we also store your pool volume and equipment selections with your account.</p><p>We use the details you submit to answer enquiries, arrange visits and provide quotes. Messages and requests are available to authorised staff. Signing in starts a separate conversation from guest chat. On shared devices, sign out when you finish.</p><p>The site uses a session cookie for accounts and messages. Guest access lasts up to seven days in this browser. Avoid sharing card numbers or other sensitive details in chat.</p><p>We count visits and page views in daily totals for 30 days. Those totals do not include names, email addresses or IP addresses. Hosting providers may process technical request data to run the site and limit abuse.</p><p>For access, correction or removal requests, email <a href="mailto:sales@mrsparklepools.com.au">sales@mrsparklepools.com.au</a>.</p></div>');
 });
})();
