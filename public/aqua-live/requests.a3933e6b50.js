(() => {
 'use strict';
 const config=Object.freeze({timezone:'Australia/Brisbane',radii:[25,45,75]});
 const origin=[-27.7486,153.0344], rad=Math.PI/180, earth=6371.0088;
 const places=[
  {id:'munruben',name:'Munruben',postcode:'4125',p:origin},{id:'browns-plains',name:'Browns Plains',postcode:'4118',p:[-27.66111,153.05139]},
  {id:'logan-central',name:'Logan Central',postcode:'4114',p:[-27.6436,153.1075]},{id:'beenleigh',name:'Beenleigh',postcode:'4207',p:[-27.71333,153.19389]},
  {id:'brisbane',name:'Brisbane CBD',postcode:'4000',p:[-27.469771,153.025124]},{id:'ipswich',name:'Ipswich',postcode:'4305',p:[-27.6144,152.7608]},
  {id:'coomera',name:'Coomera',postcode:'4209',p:[-27.8722,153.3147]},{id:'southport',name:'Southport / Gold Coast',postcode:'4215',p:[-27.95336,153.38487]},
  {id:'burleigh',name:'Burleigh Heads',postcode:'4220',p:[-28.10389,153.43556]},
  {id:'moreton-island',name:'Moreton Island (Mulgumpin)',postcode:'4025',excluded:true},{id:'north-stradbroke',name:'North Stradbroke Island (Minjerribah)',postcode:'4183',excluded:true},
  {id:'other',name:'Other suburb or island',postcode:'',excluded:true}
 ];
 const jobs=[
  {id:'routine',kind:'servicing',name:'Standard pool service',mins:60,price:null,scope:'Routine clean, equipment check and water test. Chemicals, parts and extra work are separate.',status:'zone'},
  {id:'green-pool',kind:'servicing',name:'Green pool recovery',mins:120,price:null,scope:'Requires assessment of pool condition and treatment plan.',status:'quote'},
  {id:'diagnostics',kind:'servicing',name:'Leak detection, repairs & diagnostics',mins:60,price:null,scope:'Equipment inspection, leak investigation or repair assessment.',status:'quote'},
  {id:'renovation',kind:'servicing',name:'Renovation & resurfacing',mins:null,price:null,scope:'Tell us about the finish, pool size and repairs needed.',status:'quote'},
  {id:'spa-repairs',kind:'servicing',name:'Spa repairs',mins:null,price:null,scope:'Tell us about your spa and the issue you are experiencing.',status:'quote'},
  {id:'handover',kind:'servicing',name:'Pool handover',mins:null,price:null,scope:'A walkthrough of your pool equipment and routine care.',status:'quote'},
  {id:'inspection',kind:'servicing',name:'Pool inspection',mins:null,price:null,scope:'Pool and equipment condition assessment.',status:'quote'},
  {id:'other-service',kind:'servicing',name:'Other enquiry',mins:null,price:null,scope:'Include a brief description in the job notes.',status:'quote'},
  {id:'pump-swap',kind:'installation',name:'Standard pool pump — direct replacement',mins:120,price:null,scope:'Customer-supplied compatible plug-in pump, existing suitable connections and power; no electrical alterations or extra parts.',status:'quote'},
  {id:'pump-plumbing',kind:'installation',name:'Standard pool pump — minor plumbing adaptation',mins:120,price:null,scope:'Compatible pump with straightforward connection adjustments; parts, major pipework and electrical work excluded.',status:'quote'},
  {id:'variable-pump',kind:'installation',name:'Variable-speed pump / complex upgrade',mins:120,price:null,scope:'Compatibility, controls and plumbing to be confirmed.',status:'quote'},
  {id:'cartridge-filter',kind:'installation',name:'Cartridge filter replacement',mins:120,price:null,scope:'Existing filter removal and new compatible filter installation.',status:'quote'},
  {id:'sand-filter',kind:'installation',name:'Sand / media filter replacement',mins:180,price:null,scope:'Filter size, media, disposal and pipework to be confirmed.',status:'quote'},
  {id:'media-change',kind:'installation',name:'Filter media replacement',mins:180,price:null,scope:'Confirm tank size, media and disposal requirements.',status:'quote'},
  {id:'chlorinator',kind:'installation',name:'Salt chlorinator installation',mins:120,price:null,scope:'Confirm cell, controller, existing connections and electrical suitability.',status:'quote'},
  {id:'salt-cell',kind:'installation',name:'Replacement salt cell',mins:60,price:null,scope:'Compatible replacement cell and controller check.',status:'quote'},
  {id:'heat-pump',kind:'installation',name:'Heat pump / pool heater',mins:240,price:null,scope:'Supplier size, access, electrical connection and plumbing require assessment.',status:'quote'},
  {id:'solar',kind:'installation',name:'Solar heating / controller',mins:240,price:null,scope:'Roof, access, plumbing and qualified trades need assessment.',status:'quote'},
  {id:'robot',kind:'installation',name:'Robotic cleaner setup',mins:60,price:null,scope:'Setup and handover of compatible equipment.',status:'quote'},
  {id:'light',kind:'installation',name:'Pool light replacement',mins:120,price:null,scope:'Suitable light and electrical requirements need assessment.',status:'quote'},
  {id:'dosing',kind:'installation',name:'Acid feeder / dosing system',mins:120,price:null,scope:'Equipment, location and safety requirements must be assessed.',status:'quote'},
  {id:'automation',kind:'installation',name:'Automation / controller upgrade',mins:180,price:null,scope:'Controller compatibility, wiring and settings require assessment.',status:'quote'},
  {id:'plumbing',kind:'installation',name:'Valves, fittings or plumbing modification',mins:120,price:null,scope:'Parts, access and work required need confirmation.',status:'quote'},
  {id:'other-install',kind:'installation',name:'Other equipment or installation',mins:120,price:null,scope:'Tell us what was purchased or what you need.',status:'quote'}
 ];
 const money=c=>c===null?'Quote required':new Intl.NumberFormat('en-AU',{style:'currency',currency:'AUD',maximumFractionDigits:2,minimumFractionDigits:c%100?2:0}).format(c/100).replace('A$','$');
 const byId=(arr,id)=>arr.find(x=>x.id===id);
 function distance(p){const [a,b]=origin,[c,d]=p;const h=Math.sin((c-a)*rad/2)**2+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin((d-b)*rad/2)**2;return earth*2*Math.asin(Math.sqrt(Math.min(1,h)));}
 function zoneFor(id){const p=byId(places,id);if(!p||p.excluded||!p.p)return {id:'excluded',name:'Quote-only area',distance:null,bookable:false};const km=distance(p.p),n=config.radii.findIndex(r=>km<=r);return {id:['green','yellow','red'][n]||'outside',name:['Green zone','Yellow zone','Red zone'][n]||'Outside zones',distance:km,bookable:n===0||n===1};}
 function quote(jobId,placeId){const job=byId(jobs,jobId),place=byId(places,placeId),zone=zoneFor(placeId);if(!job||!place)return {ok:false,bookable:false,price:null,reason:'Select a service and suburb.'};
  if(!zone.bookable)return {ok:true,job,place,zone,bookable:false,price:null,reason:zone.id==='red'?'Red-zone jobs require a custom quote.':'Islands, outside areas and unverified suburbs require a custom quote.'};
  if(job.status==='quote')return {ok:true,job,place,zone,bookable:false,price:null,reason:'We’ll confirm the scope and price with you.'};
  if(job.status==='zone')return {ok:true,job,place,zone,bookable:true,price:zone.id==='green'?7700:9900,reason:'Standard service visit, GST included. Extra work and chemicals separate.'};
  return {ok:true,job,place,zone,bookable:true,price:job.price,reason:'Indicative labour estimate. We’ll confirm the final price after checking the installation.'};
 }
 function brisbaneDate(now=new Date()){const m=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:config.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(x=>[x.type,x.value]));return `${m.year}-${m.month}-${m.day}`;}
 function addDays(day,count){const date=new Date(day+'T12:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(date.valueOf()))return '';date.setUTCDate(date.getUTCDate()+count);return date.toISOString().slice(0,10);}
 function dateLabel(day,options={weekday:'short',day:'numeric',month:'short'}){return new Intl.DateTimeFormat('en-AU',{...options,timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));}
 globalThis.MSBookingRules=Object.freeze({config,places,jobs,money,zoneFor,quote,brisbaneDate,addDays,dateLabel});
})();
(() => {
  'use strict';
  const R = window.MSBookingRules;
  const root = document.querySelector('[data-bk-root]');
  const form = root.querySelector('[data-bk-form]');
  const bk = k => root.querySelector('[data-bk-'+k+']');
  const val = k => bk(k).value.trim();
  const chatEnabled = true;
  const sales = 'sales@mrsparklepools.com.au';
  let kind = 'servicing';
  const byID = (rows,id) => rows.find(row => row.id===id);
  const selectedJob = () => byID(R.jobs,val('job'));
  const lines = () => MrSparkleCare.cartLines(cart).map(({id,qty}) => {
    const p = getProduct(id);
    return qty+' × '+p.item+(p.sku?' ['+p.sku+']':'');
  });
  const quoteList = () => '<div class="checkout-summary ms-quote-list">'+lines().map(line => '<div class="checkout-row"><strong>'+escapeHTML(line)+'</strong></div>').join('')+'</div>';
  function requestActions(target,headline,requestBody) {
    const container = target.querySelector('[data-ms-request-actions]');
    const isVisit = target===form;
    const primary = isVisit?'bk-primary':'primary';
    const secondary = isVisit?'bk-secondary':'secondary';
    const initial = isVisit?'Send visit request':'Send quote request';
    container.innerHTML = '<div class="ms-request-actions">'+
      '<button class="'+primary+' ms-request-action" type="submit">'+(chatEnabled?initial:'Prepare email request')+'</button>'+
      (chatEnabled?'<button class="'+secondary+' ms-request-action" type="button" data-request-mail>Email instead</button>':'')+
      '</div><div class="ms-request-feedback" role="status" tabindex="-1"></div>'+
      '<textarea readonly class="ms-request-copy" aria-label="Your request to copy into an email" hidden></textarea>'+
      '<div class="ms-request-actions" hidden data-request-choices>'+
        '<a class="'+primary+' ms-request-action" data-request-compose>Open email app</a>'+
        '<button class="'+secondary+' ms-request-action" type="button" data-request-copy>Copy request</button>'+
      '</div><p class="ms-request-details">'+(chatEnabled?'Requests go to the Mr Sparkle inbox. ':'')+
      'You can also contact <a href="mailto:'+sales+'">'+sales+'</a> or call <a href="tel:+61487569095">0487 569 095</a>.</p>';
    const first = container.querySelector('.ms-request-actions');
    const send = first.querySelector('[type=submit]');
    const email = first.querySelector('[data-request-mail]');
    const feedback = container.querySelector('.ms-request-feedback');
    const draft = container.querySelector('textarea');
    const choices = container.querySelector('[data-request-choices]');
    const compose = choices.querySelector('a');
    const copy = choices.querySelector('button');
    const name = target.elements.namedItem('name');
    const contact = target.elements.namedItem('contact');
    let busy=false, sent=false;
    function status(message,success=false) {
      feedback.textContent = message;
      feedback.dataset.success = String(success);
      feedback.focus({preventScroll:true});
      feedback.scrollIntoView({block:'nearest'});
    }
    function resetStatus() {
      if (busy) return;
      choices.hidden=draft.hidden=true;
      compose.removeAttribute('href');
      draft.value='';
      feedback.replaceChildren();
      sent=false;
      first.hidden=false;
      copy.textContent='Copy request';
    }
    target.addEventListener('input',resetStatus);
    target.addEventListener('change',resetStatus);
    target.addEventListener('ms-input', resetStatus);
    copy.addEventListener('click',async () => {
      try { await navigator.clipboard.writeText(draft.value); copy.textContent='Copied'; }
      catch { draft.focus();draft.select();copy.textContent='Select and copy text'; }
    });
    function emailDraft(body,notice='') {
      draft.value=body;
      const base='mailto:'+sales+'?subject='+encodeURIComponent('Mr Sparkle · '+headline);
      const mail=base+'&body='+encodeURIComponent(body.replace(/\r?\n/g,'\r\n'));
      const large=mail.length>1900;
      compose.href=large?base:mail;
      choices.hidden=draft.hidden=false;
      status(notice+(large?'Copy the full request below, paste it into your email and press Send.':'Open your email app and press Send to send this request. You can also copy it below.'),!notice);
    }
    async function handle(useEmail) {
      if (sent||busy) return;
      name.setCustomValidity(name.value.trim()?'':'Please enter your name.');
      const where=contact.value.trim();
      contact.setCustomValidity(/^\S+@[^\s@]+\.[^\s@]+$/.test(where)||/^[+()\d .-]+$/.test(where)&&where.replace(/\D/g,'').length>=7?'':'Please enter a phone number or email address.');
      if (isVisit) {
        bk('date').min=R.brisbaneDate();
        checkDay();
        bk('suburb').setCustomValidity(bk('suburb').disabled||val('suburb')?'':'Enter your suburb.');
      }
      if (!target.reportValidity()) return;
      resetStatus();
      const notes=target.elements.namedItem('notes').value.trim();
      const body=[headline,'Name: '+name.value.trim(),'Contact: '+where,...requestBody(),notes?'Notes: '+notes:''].filter(Boolean).join('\n');
      if(useEmail||!chatEnabled||body.length>2000){
        emailDraft(body,!useEmail&&chatEnabled?'This request is too long for chat. ':'');
        return;
      }
      busy=true;
      const controls=[...target.querySelectorAll('input, select, textarea, button')].filter(x=>!x.disabled);
      controls.forEach(x=>x.disabled=true);
      send.textContent='Sending…';
      const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),15000);
      try {
        const response=await fetch('/api/portal/chat',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({body,name:name.value.trim()}),signal:abort.signal});
        if(!response.ok||!(await response.json()).thread?.id)throw new Error('Unconfirmed');
        sent=true;first.hidden=true;
        status(isVisit?'Request sent to Mr Sparkle. Shannon will contact you to confirm a date and price.':'Quote request sent to Mr Sparkle. The team will confirm pricing and availability with you.',true);
        if (window.MSAccount?.openChat) {
          const view=document.createElement('button');
          view.type='button';view.className=secondary;view.textContent='View conversation';
          view.style.display='block';view.style.marginTop='8px';
          view.addEventListener('click',()=>{if(!isVisit)closeModal();window.MSAccount.openChat();});
          feedback.append(view);
        }
      } catch {
        emailDraft(body,'We couldn’t confirm delivery to the website inbox. ');
      } finally {
        clearTimeout(timer);busy=false;
        controls.forEach(x=>x.disabled=false);
        send.textContent=initial;
      }
    }
    name.addEventListener('input',()=>name.setCustomValidity(''));
    contact.addEventListener('input',()=>contact.setCustomValidity(''));
    target.addEventListener('submit',event=>{event.preventDefault();handle(false);});
    email?.addEventListener('click',()=>handle(true));
  }
  function reviewQuote(){
    if(!count()) { toast('Add a product first');return; }
    modal(header('Review your trolley',count()+' '+(count()===1?'item':'items'))+quoteList()+
      '<p class="form-note">Supplier RRPs are a guide. We’ll confirm the price, stock and delivery options in your quote.</p>'+
      '<button type="button" class="primary wide" id="switchQuote">Request a quote</button>'+
      '<button type="button" class="secondary wide" id="msEditTrolley">Edit trolley</button>');
    document.getElementById('msEditTrolley').onclick=()=>{closeModal();setRail(true);};
  }
  function requestQuote(){
    const products = lines();
    const category=categoryById(shopState.category)?.name||'Pool equipment';
    modal(header('Request an equipment quote', 'We’ll confirm pricing and availability before you order.')+
      (products.length?quoteList():'<p class="form-note">'+escapeHTML(category)+'</p>')+
      '<form id="msQuoteRequest" method="post"><div class="form-grid">'+
        '<label class="field">Your name<input name="name" autocomplete="name" maxlength="64" required></label>'+
        '<label class="field">Phone or email<input name="contact" maxlength="150" required></label>'+
        '<label class="field">Suburb or postcode<input name="area" maxlength="100" autocomplete="address-level2" required></label>'+
        '<label class="field">What do you need?<select name="method"><option>Supply only</option><option>Pickup</option><option>Delivery quote</option><option>Supply and installation</option></select></label>'+
        '<label class="field full">Details'+(products.length?' (optional)':'')+'<textarea name="notes" rows="3" maxlength="500" placeholder="Model, dimensions or questions" '+(products.length?'':'required')+'></textarea></label>'+
      '</div><div data-ms-request-actions></div></form>');
    const target=document.getElementById('msQuoteRequest');
    const field=k=>target.elements.namedItem(k);
    requestActions(target,'Equipment quote request',()=>[
      'Location: '+field('area').value.trim(),'Service: '+field('method').value,
      ...(products.length?products:['Category: '+category])
    ]);
  }
  function updateEstimate() {
    const job=selectedJob(),place=byID(R.places,val('place')),zone=place&&R.zoneFor(place.id);
    bk('scope').textContent=job.scope;
    bk('zone').dataset.zone=zone?.id||'';
    bk('zone').textContent=zone?zone.name+(zone.distance===null?'':' · '+zone.distance.toFixed(1)+' km'):'Select a suburb';
    const card=bk('price');
    const price=R.quote(job.id,place?.id);
    card.querySelector('small').textContent=kind==='installation'?'Labour guide':'Visit estimate';
    card.querySelector('strong').textContent=!place?'Choose a suburb':price.price==null?'By quote':R.money(price.price);
    card.querySelector('span').textContent=price.reason;
    const duration=job.mins?job.mins+' min estimated':'Duration to be confirmed';
    bk('selection').textContent=[val('date')?R.dateLabel(val('date'),{weekday:'long',month:'long',day:'numeric',year:'numeric'}):'Flexible date',val('time'),duration].join(' · ');
    bk('flex').setAttribute('aria-pressed',String(!val('date')));
    bk('dates').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.day===val('date'))));
  }
  function fillJobs(type,preferred) {
    kind=type==='installation'?'installation':'servicing';
    const jobs=R.jobs.filter(job=>job.kind===kind);
    const select=bk('job');
    select.replaceChildren(...jobs.map(job=>new Option(job.name,job.id)));
    if(byID(jobs,preferred))select.value=preferred;
    root.querySelectorAll('[data-bk-kind]').forEach(button=>button.setAttribute('aria-pressed',String(kind===button.dataset.bkKind)));
    bk('equipment').hidden=kind!=='installation';
    updateEstimate();
    form.dispatchEvent(new Event('ms-input'));
  }
  function changePlace() {
    const chosen=byID(R.places,val('place'));
    const other=chosen?.id==='other';
    bk('custom').hidden=bk('suburb').disabled=bk('postcode').readOnly=!other;
    bk('suburb').required=other;
    bk('postcode').placeholder=other?'Optional':'Select a suburb';
    bk('postcode').value=chosen?.postcode??'';
    updateEstimate();
  }
  function checkDay() {
    const day=val('date');
    const weekday=day?new Date(day+'T12:00:00Z').getUTCDay():null;
    bk('date').setCustomValidity(weekday===0?'Please choose Monday to Saturday.':'');
    bk('time').options[2].disabled=weekday===6;
    if(weekday===6&&bk('time').selectedIndex===2)bk('time').selectedIndex=0;
    updateEstimate();
  }
  function chooseDay(day) {
    bk('date').value=day;checkDay();
    form.dispatchEvent(new Event('ms-input'));
  }
  bk('place').append(...R.places.map(p=>new Option(p.name,p.id)));
  bk('place').addEventListener('change',changePlace);
  bk('job').addEventListener('change',updateEstimate);
  bk('date').min=R.brisbaneDate();
  bk('date').addEventListener('input',checkDay);
  bk('time').addEventListener('change',updateEstimate);
  bk('suburb').addEventListener('input',()=>bk('suburb').setCustomValidity(''));
  bk('flex').addEventListener('click',()=>chooseDay(''));
  bk('see-rates').addEventListener('click',()=>document.getElementById('installation-rates').scrollIntoView({block:'start'}));
  root.querySelectorAll('[data-bk-kind]').forEach(button=>button.addEventListener('click',()=>fillJobs(button.dataset.bkKind)));
  for(let i=1;bk('dates').children.length<8;i++) {
    const day=R.addDays(bk('date').min,i);
    if(new Date(day+'T12:00:00Z').getUTCDay()===0)continue;
    const dateButton=document.createElement('button');
    dateButton.type='button';dateButton.dataset.day=day;dateButton.className='bk-date';
    dateButton.innerHTML='<small>'+R.dateLabel(day,{weekday:'short'})+'</small><strong>'+R.dateLabel(day,{day:'numeric'})+'</strong><em>'+R.dateLabel(day,{month:'short'})+'</em>';
    dateButton.setAttribute('aria-label',R.dateLabel(day));
    dateButton.addEventListener('click',()=>chooseDay(day));
    bk('dates').append(dateButton);
  }
  R.jobs.filter(job=>job.kind==='installation').forEach(job=>{
    const tr=document.createElement('tr');
    tr.innerHTML='<td>'+escapeHTML(job.name)+'</td><td>'+(job.mins?job.mins/60+' h':'Varies')+'</td><td>'+(job.price==null?'By quote':R.money(job.price)+' estimate')+'</td><td><button type="button">Select</button></td>';
    const button=tr.querySelector('button');
    button.setAttribute('aria-label','Select '+job.name);
    button.addEventListener('click',()=>{
      fillJobs('installation',job.id);bk('job').focus({preventScroll:true});
      root.querySelector('.bk-booking-card').scrollIntoView({block:'start'});
    });
    bk('rates').append(tr);
  });
  const jobIDs = {'Pool servicing':'routine','Green pool recovery':'green-pool','Leak detection & repairs':'diagnostics','Renovation & resurfacing':'renovation','Spa repairs':'spa-repairs','Equipment installation':'other-install'};
  function openVisit({service,kind:nextKind,placeName,model,setup}={}) {
    if(document.querySelector('#overlay').classList.contains('show'))closeModal();
    if(!document.querySelector('#rail').hidden)setRail(false);
    if (placeName!==undefined) {
      const chosen=R.places.find(p=>placeName && p.name.startsWith(placeName));
      bk('place').value=chosen?.id||(placeName?'other':'');
      changePlace();
    }
    if (model!==undefined)bk('model').value=model;
    if(setup!==undefined){
      bk('pool').value=setup.slice(0,500);
      bk('pool-context').hidden=!setup;
    }
    fillJobs(nextKind||(service==='Equipment installation'?'installation':'servicing'),jobIDs[service]);
    if(location.hash==='#book-online')window.scrollTo({top:0,behavior:'smooth'});
    else location.hash='book-online';
  }
  window.addEventListener('ms-book-prefill',e=>openVisit(e.detail||{}));
  document.addEventListener('click',e=>{
    const link=e.target.closest('[data-bk-install-link]');
    if(link){
      e.preventDefault();
      openVisit({kind:'installation',model:'',setup:''});
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(location.hash==='#book-online')document.getElementById('installation-rates').scrollIntoView({block:'start'});
      }));
    }
  });
  window.MSRequests={
    reviewQuote,
    booking(service='',quote=false){
      if(quote||service==='Equipment quote'){requestQuote();return;}
      const productID=document.querySelector('#dialog [data-add]')?.dataset.add;
      const product=productID&&getProduct(productID);
      const poolRoute=location.hash==='#your-pool'||location.hash==='#equipment-shed';
      openVisit({service,model:product?[product.item,product.sku].filter(Boolean).join(' · '):'',setup:poolRoute?poolSummaryText():''});
    }
  };
  requestActions(form,'Pool visit request',()=>[
    'Job: '+selectedJob().name,
    'Suburb: '+(val('place')==='other'?val('suburb'):byID(R.places,val('place')).name)+' '+val('postcode'),
    'Area: '+bk('zone').textContent,
    'Preference: '+bk('selection').textContent,
    ...(kind==='installation'?['Supply: '+val('source'), val('model')?'Model: '+val('model'):'', !bk('pool-context').hidden&&val('pool')?'Pool: '+val('pool'):'']:[])
  ]);
  fillJobs('servicing');
  changePlace();
})();
