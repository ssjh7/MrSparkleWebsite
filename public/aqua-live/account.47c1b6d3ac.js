
{
(() => {
'use strict';
const get=id=>document.getElementById(id);
const member=get('msMember'),staff=get('msStaff'),chat=get('msChat');
if(!member||!staff||!chat)return;
let traffic=null,canSetup=false,activating=false,authError='',lastPage='',lastStats='';
const labels={home:'Home',catalogue:'Pool shop',services:'Services','service-area':'Service areas','your-pool':'Your Pool','equipment-shed':'Equipment shed','water-lab':'Water Lab',work:'Our work',account:'Account','book-online':'Visit requests',contact:'Contact',about:'About', 'products-innovation':'Products & innovation'};
function countVisit(){
 const page=(location.hash.slice(1).split('/')[0]||'home');
 if(document.hidden || !Object.hasOwn(labels,page)||lastPage===page||navigator.doNotTrack==='1'||navigator.globalPrivacyControl||staffUser())return;
 lastPage=page;
 const now=Date.now();
 let start=true;
 try{
  const previous=Number(sessionStorage.getItem('ms-visit'));
  start=!previous||now-previous>1800000;
  sessionStorage.setItem('ms-visit',String(now))
 }catch{}
 fetch('/api/portal/visit',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({page,start})}).catch(()=>{});
}
window.addEventListener('hashchange',countVisit);
document.addEventListener('visibilitychange',countVisit);
function visits(){
 if(!traffic)return '<p class="ms-empty" role="status">Loading visit totals…</p>';
 const {today,week,month,views,days,pages}=traffic;
 const max=Math.max(1,...days.map(d=>d.visits));
 const dateLabel=d=>new Date(d.date+'T12:00:00+10:00').toLocaleDateString('en-AU',{day:'numeric',month:'short',timeZone:'Australia/Brisbane'});
 const cards=[['Today',today],['Last 7 days',week],['Last 30 days',month],['30-day page views',views]];
 return '<div class="ms-metrics">'+cards.map(([label,n])=>'<div><small>'+label+'</small><strong>'+n.toLocaleString('en-AU')+'</strong></div>').join('')+'</div>'+
 '<div class="ms-traffic"><section class="ms-card"><div class="ms-heading"><h2>Daily visits</h2><button data-ms="refresh" class="secondary">Refresh</button></div>'+
 '<div class="ms-chart" role="img" aria-label="Daily visits over the past 30 days">'+days.map(d=>'<span title="'+dateLabel(d)+' · '+d.visits+' visits" style="height:'+Math.max(1,Math.round(d.visits/max*100))+'%"></span>').join('')+'</div>'+
 '<div class="ms-dates"><span>'+dateLabel(days[0])+'</span><span>Today</span></div>'+
 '<details><summary>View daily totals</summary><table><thead><tr><th>Date</th><th>Visits</th><th>Views</th></tr></thead><tbody>'+days.slice().reverse().map(d=>'<tr><td>'+dateLabel(d)+'</td><td>'+d.visits+'</td><td>'+d.views+'</td></tr>').join('')+'</tbody></table></details></section>'+
 '<section class="ms-card"><h2>Page views</h2><p>Last 30 days</p>'+(pages.length?pages.map(row=>'<div class="ms-pages"><span>'+esc(labels[row.page]||row.page)+'</span><b>'+row.views+'</b></div>').join(''):'<p>No page views recorded yet.</p>')+'</section></div>'+
 '<p class="ms-visit-note">Brisbane time. A visit starts when someone opens a new tab or returns after 30 minutes of inactivity. Page views include repeat views. Totals start when tracking goes live and exclude the staff page.</p>';
}

const cash=cents=>new Intl.NumberFormat('en-AU',{style:'currency',currency:'AUD'}).format(cents/100);
const day=d=>new Intl.DateTimeFormat('en-AU',{dateStyle:'medium',timeZone:'Australia/Brisbane'}).format(new Date(d));
const ago=d=>new Intl.DateTimeFormat('en-AU',{dateStyle:'short',timeStyle:'short',timeZone:'Australia/Brisbane'}).format(new Date(d));
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
let user=null, orders=[], staffOrders=[], threads=[], current=null, screen='inbox', signup=false, activeThread=null, latestChat='', latestThreads='';
let orderLast='',ready=false,lastSection='',visitorThread=null,staffError='';
const staffUser=()=>user?.role==='staff'||user?.role==='owner';
const section=()=>['#account','#staff'].includes(location.hash)?location.hash.slice(1):'';
function listOrders(){return orders}
function safePool(){try{return capacity(profile).volume}catch{return null}}
async function api(route,body){
 const response=await fetch('/api/portal/'+route,body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 let result;try{result=await response.json()}catch{throw Error('Connection unavailable. Please try again or call 0487 569 095.')}
 if(!response.ok){const e=new Error(result.error||'Request failed.');e.status=response.status;throw e}
 return result;
}
function modebar(){return ''}
function summaryNav(isStaff){
 return '<div class="ms-portal-nav"><span>Mr Sparkle Accounts</span><nav aria-label="Account area"><a '+(!isStaff?'aria-current="page"':'')+' href="#account">Customer account</a><a '+(isStaff?'aria-current="page"':'')+' href="#staff">Staff portal</a></nav></div>';
}
function login(isStaff){
 if(!ready)return '<div class="ms-empty" role="status">Checking sign-in…</div>';
 const setup=isStaff&&activating&&canSetup; const creating=(signup&&!isStaff)||setup;
 return `<div class="ms-login-layout">
  <section class="ms-login-info ${isStaff?'is-staff':''}">
   <div><p class="ms-kicker">${isStaff?'Mr Sparkle team':'Mr Sparkle members'}</p>
    <h1>${isStaff?'Staff portal':'Your pool. Your account.'}</h1>
    <p>${isStaff?'Reply to customers, review visit requests and see how people use the website.':'Keep your pool size and equipment choices together and chat with Shannon.'}</p></div>
   <ul>${(isStaff?['Customer messages','Visit and quote requests','Daily site visits']:['Pool volume and equipment shed','Equipment sizing','Private messages with Mr Sparkle']).map(x=>'<li>'+x+'</li>').join('')}</ul>
  </section>
  <section class="ms-card ms-login-card">
   <h2>${setup?'Activate staff access':isStaff?'Staff sign-in':creating?'Create an account':'Customer sign-in'}</h2>
   <p>${isStaff?'For authorised team members, using their own staff accounts.':creating?'Choose a password of at least 14 characters.':'Access your saved equipment and messages.'}</p>
   <form data-ms-form="${setup?'setup':creating?'register':isStaff?'staff-login':'login'}"><fieldset>
    ${creating&&!isStaff?'<label>Full name<input name="name" autocomplete="name" maxlength="80" required></label>':''}
    <label>Email address<input type="email" name="email" autocomplete="username" maxlength="180" placeholder="${isStaff?'Your staff email':'you@example.com'}" required></label>
    ${setup?'<label>One-time activation code<input name="code" autocomplete="one-time-code" required spellcheck="false"></label>':''}
    <label>${creating?'Choose a password':'Password'}<input type="password" name="password" autocomplete="${creating?'new-password':'current-password'}" ${creating?'minlength="14"':''} maxlength="128" required ${creating?'placeholder="At least 14 characters"':''}></label>
    <button class="primary" type="submit">${setup?'Activate and sign in':creating?'Create account':'Sign in'}</button>
   </fieldset><p class="ms-error" role="status">${esc(authError)}</p></form>
   ${isStaff&&canSetup?'<button type="button" class="ms-textbtn" data-ms="activate">'+(setup?'Return to sign-in':'Activate staff access')+'</button>':''}
   ${!isStaff?'<button class="ms-textbtn" type="button" data-ms="signup">'+(creating?'Already a member? Sign in':'New to Mr Sparkle? Create an account')+'</button>':''}
  </section>
 </div>`;
}
function orderStatus(o){return '<span class="ms-state '+(o.status==='Paid'?'paid':'other')+'">'+esc(o.status)+'</span>'}
function memberOrders(){
 const rows=listOrders();
 return rows.length?rows.map(o=>`<details class="ms-order"><summary><span><b>${esc(o.id)}</b><small>${day(o.date)} · ${esc(o.items)}</small></span><span><b>${cash(o.total)}</b>${orderStatus(o)}</span></summary><div><dl><dt>Fulfilment</dt><dd>${esc(o.fulfilment)}</dd><dt>Ordered by</dt><dd>${esc(o.name)}</dd><dt>Contact</dt><dd>${esc(o.email)}</dd></dl></div></details>`).join(''):'<p class="ms-empty">No orders linked to this account yet.</p>';
}
function customer(){
 const name=user.name.split(' ')[0],active=safePool();
 return `<section class="ms-member-head"><div><h1>Hi, ${esc(name)}</h1><p>${esc(user.email)}</p></div><button class="secondary" data-ms="logout">Sign out</button></section>
 <div class="ms-member-layout">
  <section class="ms-card"><h2>My pool and equipment</h2><div class="ms-member-stat">${user.pool?user.pool.toLocaleString('en-AU')+' L':'No setup saved'}</div>
  <div class="ms-saved-list">${Object.values(user.equipment||{}).filter(Boolean).map(x=>'<span>'+esc(equipmentMeta[x]?.label||x)+'</span>').join('')}</div>
  <p>${active?'Current planner estimate: '+active.toLocaleString('en-AU')+' L. Check the measurements and equipment before saving.':'Enter your pool size to get started.'}</p>
  <div class="ms-row"><a class="secondary" href="#your-pool">Edit pool details</a>
  ${active?'<button class="primary" data-ms="save-pool">Save current setup</button>':''}
  ${user.pool?'<button class="secondary" data-ms="load-pool">Load saved setup</button>':''}</div>
  <p id="msPoolMessage" role="status" class="ms-privacy"></p></section>
  <aside class="ms-member-side"><section class="ms-card"><h2>Messages</h2><p>Check replies and ask about a visit, repair or quote.</p>
   <button class="ms-textbtn" data-ms="chat">Open messages →</button></section>
   <section class="ms-card"><h2>Order history</h2>${memberOrders()}<a href="#catalogue" class="ms-textbtn">Browse equipment →</a></section></aside></div>`;
}
function metrics(shown,openCount){
 const paid=shown.filter(x=>x.status==='Paid'),total=paid.reduce((sum,o)=>sum+o.total,0);
 return '<div class="ms-metrics">'+[['Paid sales',cash(total),'Excludes refunded orders'],['Paid orders',paid.length,'In the current selection'],['Average paid order',paid.length?cash(Math.round(total/paid.length)):'—','Revenue ÷ paid order count'],['Open enquiries',openCount,'Across the inbox']].map(([label,n,sub])=>`<div><small>${label}</small><strong>${n}</strong><span>${sub}</span></div>`).join('')+'</div>';
}
const salesState={q:'',status:'',days:''};
function filtered(){
 const query=salesState.q.trim().toLowerCase(),cutoff=Date.now()-Number(salesState.days)*86400000;
 return staffOrders.filter(o=>(!salesState.status||o.status===salesState.status)&&(!salesState.days||Date.parse(o.date)>=cutoff)&&(!query||[o.id,o.name,o.email,o.items].join(' ').toLowerCase().includes(query)));
}
function sales(){
 return `<div id="msMetrics">${metrics(filtered(),threads.filter(t=>t.open).length)}</div>
 <section class="ms-card ms-sales">
  <div class="ms-heading"><div><h2>Sales register</h2><p>Purchase dates in Brisbane time · AUD</p></div><button class="secondary" data-ms="csv">Download CSV</button></div>
  <div class="ms-filters"><label>Search<input id="msSaleSearch" value="${esc(salesState.q)}" placeholder="Order, customer or item"></label>
   <label>Payment<select id="msSaleStatus"><option value="">All statuses</option>${['Paid','Refunded'].map(s=>`<option ${s===salesState.status?'selected':''}>${s}</option>`).join('')}</select></label>
   <label>Period<select id="msSaleDays"><option value="">All dates</option><option value="30" ${salesState.days==='30'?'selected':''}>Last 30 days</option><option value="90" ${salesState.days==='90'?'selected':''}>Last 90 days</option></select></label></div>
  <div id="msSalesRows">${salesRows(filtered())}</div>
 </section>`;
}
function salesRows(shown){
 return shown.length?`<div class="ms-table-scroll" tabindex="0" aria-label="Sales spreadsheet"><table><caption class="ms-sr">Website sales</caption>
 <thead><tr><th>Purchase date</th><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Fulfilment</th></tr></thead>
 <tbody>${shown.map(o=>`<tr><td>${day(o.date)}</td><td><b>${esc(o.id)}</b></td><td><b>${esc(o.name)}</b><small>${esc(o.email)}</small></td><td>${esc(o.items)}</td><td>${cash(o.total)}</td><td>${orderStatus(o)}</td><td>${esc(o.fulfilment)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="ms-empty">No orders match this selection.</p>';
}
function updateSales(){
 const chosen=filtered();
 if(get('msMetrics'))get('msMetrics').innerHTML=metrics(chosen,threads.filter(t=>t.open).length);
 if(get('msSalesRows'))get('msSalesRows').innerHTML=salesRows(chosen);
}
const csvCell=v=>'"'+String(v??'').replace(/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/,m=>"'"+m).replace(/"/g,'""')+'"';
function download(){
 if(!staffUser())return;
 const rows=[['Purchase date (Brisbane)','Order','Customer','Email','Items','Total AUD','Payment','Fulfilment'],...filtered().map(o=>[day(o.date),o.id,o.name,o.email,o.items,(o.total/100).toFixed(2),o.status,o.fulfilment])];
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 link.download='Mr_Sparkle_' + 'Sales.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
}
function bubbles(rows,viewer){
 return rows.length?rows.map(m=>`<div class="ms-message ${!!m.agent===(viewer==='staff')?'mine':''}"><div><b>${esc(m.author)}</b><small>${ago(m.date)}</small></div><p>${esc(m.body)}</p></div>`).join(''):'<p class="ms-empty">No messages yet.</p>';
}
function inbox(){
 const first=threads.find(t=>t.open)||threads[0],selected=threads.find(t=>t.id===activeThread)||first;
 if(selected)activeThread=selected.id;
 return `<section class="ms-card ms-inbox"><div class="ms-heading"><div><h2>Website inbox</h2><p>${threads.filter(t=>t.open).length} open · Staff only</p></div><button class="secondary" data-ms="refresh">Refresh</button></div>
 <div class="ms-inbox-layout"><div class="ms-thread-list" aria-label="Conversations">${threads.length?threads.map(t=>`<button type="button" data-ms="select-thread" data-id="${esc(t.id)}" aria-pressed="${t.id===activeThread}"><b>${esc(t.name)}</b><small>${esc(t.messages.at(-1)?.body?.slice(0,75)||'No messages')}</small><span>${t.open?'Open':'Resolved'}</span></button>`).join(''):'<p class="ms-empty">No website enquiries yet.</p>'}</div>
 ${selected?`<div class="ms-thread"><header><div><h3>${esc(selected.name)}</h3><small>${selected.open?'Open conversation':'Resolved'}</small></div><button class="secondary" data-ms="thread-status" data-id="${esc(selected.id)}">${selected.open?'Resolve':'Reopen'}</button></header>
 <div class="ms-messages" id="msStaffLog" role="log" aria-live="polite">${bubbles(selected.messages,'staff')}</div>
 <form data-ms-form="reply" data-id="${esc(selected.id)}"><label for="msReply">Reply to customer</label><textarea id="msReply" name="body" maxlength="2000" rows="2" required></textarea><div class="ms-compose-actions"><small>Visible to this customer only.</small><button class="primary" type="submit">Send reply</button></div><p class="ms-error" role="status"></p></form>
 </div>`:'<div class="ms-empty">New messages from the website will appear here.</div>'}
 </div></section>`;
}
function staffView(){
 return `<section class="ms-member-head is-staff"><div><h1>Staff workspace</h1><p>${esc(user.name)} · ${user.role==='owner'?'Owner':'Staff'}</p></div><button class="secondary" data-ms="logout">Sign out</button></section>
 <nav class="ms-subnav" aria-label="Staff sections"><button data-ms="sales" aria-pressed="${screen==='sales'}">Sales</button><button data-ms="inbox" aria-pressed="${screen==='inbox'}">Inbox <b>${threads.filter(t=>t.open).length}</b></button><button data-ms="visits" aria-pressed="${screen==='visits'}">Site visits</button></nav>
 ${staffError?'<p class="ms-error" role="status">'+esc(staffError)+'</p>':''}
 <div id="msStaffContent">${screen==='visits'?visits():screen==='sales'?sales():inbox()}</div>`;
}
function switchPanel(toStaff){
 return `<div class="ms-card ms-switch"><h1>${toStaff?'Staff sign-in':'Customer account'}</h1><p>You’re signed in as ${esc(user.name)}. You can return to your ${toStaff?'customer account':'staff workspace'} without signing out.</p><div class="ms-row"><a class="primary" href="${toStaff?'#account':'#staff'}">${toStaff?'Back to my account':'Open staff workspace'}</a><button data-ms="logout" class="secondary">Sign out</button></div></div>`;
}
function render(){
 const on=section();
 const label=document.querySelector('.navlinks a[href="#account"]');
 if(label) label.textContent=user?'My account':'Account';
 if(on==='account')member.innerHTML=summaryNav(false)+modebar()+(user?(staffUser()?switchPanel(false):customer()):login(false));
 if(on==='staff'){
   const draft=get('msReply'),id=draft?.form?.dataset.id,value=draft?.value||'',focused=document.activeElement===draft;
   staff.innerHTML=summaryNav(true)+modebar()+(user?(staffUser()?staffView():switchPanel(true)):login(true));
   const next=get('msReply');if(id&&next?.form?.dataset.id===id){next.value=value;if(focused)next.focus({preventScroll:true})}
 }
}
function setChat(thread){
 current=thread;
 const m=get('msChatBody'),tag=get('msChatMode');
 tag.textContent=staffUser()?'Staff':user?'Your private conversation':'Guest replies stay in this browser for up to 7 days.';
 const content=staffUser()?
   '<p class="ms-empty">You’re signed in as staff. <a href="#staff" data-ms="go-inbox">Open the staff inbox →</a></p>':
   thread?.messages?.length?bubbles(thread.messages,'customer'):'<p class="ms-empty">Send a message and check here for a reply.</p>';
 if(latestChat!==content){m.innerHTML=content;m.scrollTop=m.scrollHeight;latestChat=content}
 chat.querySelector('form').hidden=staffUser();
}
let identityEpoch=0;
function clearPrivateView(){
 identityEpoch++;
 member.replaceChildren();staff.replaceChildren();
 get('msChatBody').replaceChildren();get('msChatMessage').value='';get('msChatError').textContent='';
 latestChat='';current=null;closeChat(false);
}
async function refreshChat(){
 const epoch=identityEpoch;
 if(chat.hidden)return;
 if(staffUser())return;
 try{const r=await api('chat');if(!chat.hidden&&epoch===identityEpoch)setChat(r.thread)}catch(e){get('msChatError').textContent=e.message}
}
function openChat(){
 chat.hidden=false;get('msChatError').textContent='';
 document.querySelector('.ms-support-launch').setAttribute('aria-expanded','true');
 setChat(null);refreshChat();
 (staffUser()?chat.querySelector('[data-ms=go-inbox]'):get('msChatMessage'))?.focus();
}
function closeChat(focus=true){
 const launch=document.querySelector('.ms-support-launch');
 chat.hidden=true;launch.setAttribute('aria-expanded','false');
 if(focus)launch.focus();
}
async function loadState(){
 authError='';
 try{let r=await api('state');user=r.user;orders=r.orders;canSetup=!!r.canSetup;}
 catch(e){authError=e.message;ready=true;render();const target=document.querySelector('.ms-login-card .ms-error');if(target)target.textContent=e.message;return}
 ready=true;render();if(section()==='staff'&&staffUser())loadStaff(true);
}
async function loadStaff(force=false){
 if(!staffUser()||section()!=='staff')return;

 try{
  const r=await api('staff');
  if(!staffUser()||section()!=='staff')return;
  staffError='';
  const key=JSON.stringify(r.threads),oKey=JSON.stringify(r.orders);
  const stats=JSON.stringify(r.visits);traffic=r.visits;if(force||key!==latestThreads||oKey!==orderLast||(screen==='visits'&&lastStats!==stats)){lastStats=stats;threads=r.threads;staffOrders=r.orders;latestThreads=key;orderLast=oKey;render()}
 }catch(e){
  if(e.status===403){clearPrivateView();user=null;threads=[];traffic=null;staffOrders=[];render();return}
  if(force){staffError=e.message;render()}
 }
}
function updateThread(t){const i=threads.findIndex(o=>o.id===t.id);if(i<0)threads.unshift(t);else threads[i]=t}
function afterChatChange(t){updateThread(t);refreshChat()}
async function logOut(){
 try{await api('logout',{});}catch(e){window.toast?.(e.message);return}
 clearPrivateView();user=null;orders=[];staffOrders=[];activeThread=null;screen='inbox';signup=false;staffError='';current=null;
 threads=[];traffic=null;latestThreads='';orderLast='';activating=false;render();refreshChat();await loadState();
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-ms]');if(!b)return;
 const a=b.dataset.ms,id=b.dataset.id;
 if(!['go-inbox'].includes(a))e.preventDefault();
 if(a==='chat'){openChat();return}
 if(a==='chat-close'){closeChat();return}
 if(a==='go-inbox'){screen='inbox';closeChat(false);if(section()==='staff')render();return}
 if(a==='signup'){signup=!signup;render();return}
 if(a==='activate'){activating=!activating;render();return}
 if(a==='save-shed'){if(!user){location.hash='account';return}if(staffUser()){toast('Sign in as a customer to save a setup.');return}location.hash='account';return}
 if(a==='load-pool'&&user?.pool&&user.role==='customer'){
  $('#poolShape').value='known';$('#poolKnown').value=String(user.pool);
  if(user.equipment)profile.equipment={...user.equipment};
  updateVolume();renderShed();location.hash='equipment-shed';toast('Saved pool setup loaded.');return
 }
 if(a==='logout'){await logOut();return}
 if(a==='save-pool'){
  const litres=safePool();if(!litres||user?.role!=='customer')return;
  try{const r=await api('pool',{litres,equipment:profile.equipment});user=r.user;render();if(get('msPoolMessage'))get('msPoolMessage').textContent='Pool size and equipment saved.';}
  catch(err){if(get('msPoolMessage'))get('msPoolMessage').textContent=err.message}
  return
 }
 if(!staffUser())return;
 if(a==='csv'){download();return}
 if(a==='sales'||a==='inbox'||a==='visits'){screen=a;render();loadStaff(false);return}
 if(a==='refresh'){loadStaff(true);return}
 if(a==='select-thread'){activeThread=id;const field=get('msReply');if(field)field.value='';render();get('msReply')?.focus();return}
 if(a==='thread-status'){
  const thread=threads.find(t=>t.id===id);if(!thread)return;
  try{
   const r=await api('staff-status',{id,open:!thread.open});updateThread(r.thread);
   render();refreshChat();
  }catch(err){staffError=err.message;render()}
 }
});
document.addEventListener('input',e=>{if(e.target.id==='msSaleSearch'){salesState.q=e.target.value;updateSales()}});
document.addEventListener('change',e=>{
 if(e.target.id==='msSaleStatus')salesState.status=e.target.value;
 else if(e.target.id==='msSaleDays')salesState.days=e.target.value;
 else return;updateSales();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!chat.hidden){e.stopPropagation();closeChat()}});
document.addEventListener('submit',async e=>{
 const form=e.target.closest('[data-ms-form]');if(!form)return;
 e.preventDefault();
 const action=form.dataset.msForm,d=Object.fromEntries(new FormData(form)),error=form.querySelector('.ms-error'),send=form.querySelector('button[type=submit]');
 if(send.disabled)return;
 error.textContent='';send.disabled=true;
 try{
  if(['staff-login','login','register','setup'].includes(action)){

   await api(action==='setup'?'setup':action==='register'?'register':'login',{...d,portal:action==='staff-login'?'staff':'customer'});
   form.reset();clearPrivateView();signup=false;activating=false;await loadState();setChat(null);refreshChat();return;
  }
  const body=String(d.body||'').trim();if(!body)throw Error('Enter a message.');
  if(action==='visitor'){
   if(staffUser())return;
   const r=await api('chat',{body});setChat(r.thread);
   form.reset();
   return;
  }
  if(action==='reply'&&staffUser()){
   const r=await api('staff-reply',{id:form.dataset.id,body});updateThread(r.thread);
   form.reset();render();get('msReply')?.focus();
  }
 }catch(err){error.textContent=err.message}finally{send.disabled=false}
});
function route(){
 const now=section();
 document.body.classList.toggle('ms-account-open',!!now);
 if(now!==lastSection){lastSection=now;render();if(now==='staff')loadStaff(true);}
}
window.MSAccount={openChat,route};
window.addEventListener('hashchange',route);
route();loadState().finally(countVisit);
setInterval(()=>{if(document.visibilityState==='hidden')return;refreshChat();if(screen==='inbox')loadStaff()},15000);
})();

}
