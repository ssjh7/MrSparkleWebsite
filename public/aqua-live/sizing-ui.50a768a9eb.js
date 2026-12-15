(() => {
 'use strict';
 const engine=window.MrSparkleSizing,host=document.getElementById('your-pool'),report=document.getElementById('poolSizingReport');
 if(!engine||!host||!report)return;
 const el=id=>document.getElementById(id);
 const format=(n,d=0)=>Number(n).toLocaleString('en-AU',{minimumFractionDigits:d,maximumFractionDigits:d});
 const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
 const fields={turnover:'szTurnover',filterType:'szFilterType',climate:'szClimate',peakFlow:'szPeakFlow',workingFlow:'szWorkingFlow',heatRise:'szHeatRise',heatHours:'szHeatHours',heatCondition:'szHeatCondition',cover:'szCover'};
 let settings={...engine.defaults},calculated=false,last=null;
 try{const saved=JSON.parse(localStorage.getItem('sparkle-pool-sizing-v1')||'null');if(saved){settings=engine.normalise(saved.settings);calculated=!!saved.calculated;}}catch{}
 for(const [key,id] of Object.entries(fields))el(id).value=settings[key];
 const current=()=>{const raw={};for(const [key,id] of Object.entries(fields))raw[key]=el(id).value;return engine.normalise(raw)};
 function persist(){try{localStorage.setItem('sparkle-pool-sizing-v1',JSON.stringify({settings,calculated}));}catch{}}
 function source(url,label){return '<a class="sz-source-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';}
 function card(title,status,metric,body,action,cls=''){
   return '<article class="sz-result-card '+esc(cls)+'"><div class="sz-card-top"><h3>'+esc(title)+'</h3><span>'+esc(status)+'</span></div>'+
     (metric?'<div class="sz-metric">'+esc(metric)+'</div>':'')+
     '<div class="sz-card-body">'+body+'</div>'+(action?'<div class="sz-card-actions">'+action+'</div>':'')+'</article>';
 }
 function missing(title,id,copy){
   return card(title,'Not placed','', '<p>'+esc(copy)+'</p>','<button class="sz-model-btn" type="button" data-equip="'+esc(id)+'">+ Place '+esc(title.toLowerCase())+'</button>','sz-unselected');
 }
 function pumpCard(r){
   if(!r.selected.pump)return missing('Pool pump','pump','Place a pump to see the working flow and example pump class.');
   let body='<p>Choose a pump that can deliver this flow at the actual system resistance.</p>',m=r.pumpModel;
   if(m){body+='<div class="sz-example"><strong>'+esc(m.name)+' · '+format(m.hp,2).replace(/0$/,'')+' hp variable-speed class</strong><span>Brochure curve screening at an illustrative 10 m head (approx. '+format(m.curve10)+' L/min at high speed). Actual head, speed and flow need checking.</span>'+(m.variant?'<span>'+esc(m.variant)+'</span>':'')+'</div>';}
   else body+='<div class="sz-example"><strong>Site-specific pump selection</strong><span>'+esc(r.scope&&r.flow<70?'A lower-flow or smaller variable-speed model may be more suitable. Do not oversize a pump by horsepower alone.':'The example range does not safely cover this duty. Confirm the pump curve and hydraulic design.')+'</span></div>';
   return card('Pool pump','Placed',format(r.flowRounded)+' L/min working flow',body,source(engine.sources.pump,'Pump curve'));
 }
 function filterCard(r){
   const kind=r.settings.filterType, guide=r.filterGuides[kind], m=guide.model;
   const toggle='<div class="sz-filter-toggle" role="group" aria-label="Filter type">'+
     [['filter','Sand / media','media'],['cartridge','Cartridge','cartridge']].map(([id,label,type])=>'<button type="button" class="sz-model-btn" data-equip="'+id+'" aria-pressed="'+(kind===type&&r.selected.filter)+'">'+label+'</button>').join('')+'</div>';
   let body='<p>Compare each filter’s rated flow with the system’s maximum flow. The screening target uses at least 25% above your turnover flow.</p>';
   if(guide.options.length)body+='<ul class="sz-filter-options">'+guide.options.map(o=>{
     const p=o.model,active=p===m;
     return '<li class="'+(active?'is-choice':!o.ok?'is-low':'')+'"><div><strong>'+esc(p.size)+'</strong><small>'+esc(p.name)+'</small></div><div><b>'+esc(o.role)+'</b><small>'+format(p.rate)+' L/min rated'+(!o.ok?' · Below target':'')+'</small></div></li>';
   }).join('')+'</ul>';
   if(kind==='cartridge'&&guide.options.some(o=>o.role==='Budget option'))body+='<p>Choose 200 sq ft for more filtration area and typically more time between cleans. A smaller cartridge is the budget trade-off, only if the exact model suits your system.</p>';
   if(!m)body+='<p class="sz-inline-review">No preferred example in this guide meets the target. Have the filter, pump and plumbing assessed together.</p>';
   const conflict=!!(r.selected.pump&&r.pumpModel&&m&&r.peak===null&&r.pumpModel.curve10>m.rate);
   if(conflict)body+='<p class="sz-inline-review">The example pump could exceed this filter rating at high speed. Confirm measured peak flow and pressure before pairing.</p>';
   return card('Pool filter',!m||conflict?'Check peak flow':r.selected.filter?'Placed':'Compare options',
     (m?m.size+' · ':'')+format(r.filterRequired)+' L/min rating target',toggle+body,
     source(engine.sources[kind],'Manufacturer ratings'),!m||conflict?'sz-needs-review':'');
 }
 function treatmentCard(r){
   if(r.selected.treatment==='feeder')return card('Chlorine feeder','Placed','Capacity rated for '+format(r.volume)+' L',
     '<p>Use a feeder whose current manufacturer specifications cover the actual pool volume, flow and pressure. Sanitiser demand, water testing and permitted chemical type must be assessed separately.</p><div class="sz-example"><strong>Manual sizing review</strong><span>No chemical amount, feed setting or dose is calculated here.</span></div>',source(engine.sources.saltCurrent,'Manufacturer reference'));
   if(r.selected.treatment!=='salt')return missing('Salt chlorinator','salt','No treatment is selected. If you already have sanitation equipment, confirm its capacity. Otherwise place a salt chlorinator or feeder.');
   const m=r.saltModel,label=r.settings.climate==='warm'?'warm-climate (published tropical column)':'temperate-climate';
   let body='<p>'+esc(label)+' rating, with an optional 15% volume reserve in this planning tool. Output is equipment capacity, not a dosing instruction.</p>';
   if(m){body+='<div class="sz-example"><strong>'+esc(m.name)+'</strong><span>Published nominal output '+format(m.output)+' g/h; '+esc(label)+' pool rating up to '+format(m[r.settings.climate])+' L.</span>'+
     (r.saltMin&&r.saltMin!==m?'<span>'+esc(r.saltMin.name)+' ('+format(r.saltMin.output)+' g/h) reaches the pool volume but has less reserve.</span>':'')+'</div>';}
   else body+='<div class="sz-example"><strong>Custom chlorinator assessment</strong><span>The verified residential capacity table does not cover this pool and climate choice.</span></div>';
   const littleReserve=!!(r.saltMin&&!r.saltReserve);
   if(littleReserve)body+='<p class="sz-inline-review">Limited published capacity reserve. Request a site assessment before selecting this size.</p>';
   return card('Salt chlorinator',littleReserve?'Check reserve':'Placed',m?format(m.output)+' g/h output class':'Capacity review required',body,source(engine.sources.salt,'Manufacturer table'),littleReserve?'sz-needs-review':'');
 }
 function heaterCard(r){
   if(!r.selected.heater)return missing('Pool heater','heater','Place a heater to estimate heating output and compare a heat pump for your warm-up goal.');
   const m=r.heaterModel,test=r.settings.heatCondition==='warm'?'26°C air':'15°C air';
   let body='<p>Ideal heat required: '+format(r.heatIdeal,1)+' kW thermal for a '+format(r.rise)+'°C rise in '+format(r.hours)+' running hours ('+format(r.heatEnergy,0)+' kWh of heat). The comparison allows 20% extra as a screening assumption only.</p>';
   if(m){body+='<div class="sz-example"><strong>'+esc(m.name)+' · '+format(m.nominal,1).replace(/\.0$/,'')+' kW class</strong><span>Published '+format(m[r.settings.heatCondition],2).replace(/0$/,'').replace(/\.0$/,'')+' kW heat output at '+esc(test)+' test conditions; advised volume '+format(m.minVol/1000)+'–'+format(m.maxVol/1000)+' kL. Listed water flow '+format(m.flowMin)+'–'+format(m.flowMax)+' L/min.</span></div>';}
   else body+='<div class="sz-example"><strong>Site-specific heat-pump sizing</strong><span>No verified ETI model meets both the screened output and published pool volume range at the selected test condition. Heating losses need assessment.</span></div>';
   const mismatch=!!(m&&!r.heaterFlowCheck),alternate=r.heaterFlowCandidate&&r.heaterFlowCandidate!==m?r.heaterFlowCandidate:null;
   if(mismatch){body+='<p class="sz-inline-review">The '+format(r.flowRounded)+' L/min circulation target is outside this thermal example’s listed heater flow range.'+(alternate?' Compare '+esc(alternate.name)+' ('+format(alternate.flowMin)+'–'+format(alternate.flowMax)+' L/min) as another screened option.':' An installer needs to review the heater flow.')+'</p>';}
   return card('Pool heater',mismatch?'Check heater flow':'Placed',m?format(m.nominal,1).replace(/\.0$/,'')+' kW heat-pump class':format(r.heatScreen,1)+' kW screening target',body,source(engine.sources.heater,'Heat-pump table'),mismatch?'sz-needs-review':'');
 }
 function sizingSummary(r){
   const parts=[];
   if(r.selected.pump)parts.push(r.pumpModel?r.pumpModel.hp+' hp variable-speed pump class':'pump selected for '+format(r.flowRounded)+' L/min');
   const g=r.filterGuides,filterOptions=[g.media.model&&g.media.model.size+' sand / media',g.cartridge.model&&g.cartridge.model.size+' cartridge'].filter(Boolean);
   if(filterOptions.length)parts.push(filterOptions.join(' or ')+' for filtration');
   else parts.push('a filter rated for at least '+format(r.filterRequired)+' L/min');
   if(r.selected.treatment==='salt')parts.push(r.saltModel?format(r.saltModel.output)+' g/h chlorinator class':'chlorinator capacity review');
   if(r.selected.treatment==='feeder')parts.push('feeder capacity assessment');
   if(r.selected.heater)parts.push(r.heaterModel?format(r.heaterModel.nominal,1).replace(/\.0$/,'')+' kW heat-pump class':'heater with '+format(r.heatScreen,1)+' kW preliminary output target');
   return parts.length?'For your estimated '+format(r.volume)+' L pool, consider '+parts.join('; ')+'. These are separate screening candidates, not a confirmed compatible package.':'For your estimated '+format(r.volume)+' L pool, place the equipment you want to size.';
 }
 function paletteHints(r){
   const hints={pump:format(r.flowRounded)+' L/min target',filter:r.filterGuides.media.model?.size||'Flow review',cartridge:r.filterGuides.cartridge.model?.size||'Flow review',
    salt:r.saltModel?format(r.saltModel.output)+' g/h':'Capacity review',feeder:'Capacity review',heater:r.heaterModel?format(r.heaterModel.nominal,1).replace(/\.0$/,'')+' kW class':format(r.heatScreen,1)+' kW target'};
   host.querySelectorAll('.palette-item[data-equip]').forEach(btn=>{btn.querySelector('.sz-palette-hint')?.remove();let id=btn.dataset.equip;const hint=document.createElement('small');hint.className='sz-palette-hint';hint.textContent=hints[id]||'';btn.append(hint);});
   host.querySelectorAll('.photo-slot.filled[data-shed-slot]').forEach(slot=>{slot.querySelector('.sz-pad-hint')?.remove();const id=profile.equipment[slot.dataset.shedSlot];if(!id)return;const label=slot.querySelector('.pad-label');if(!label)return;let hint=document.createElement('small');hint.className='sz-pad-hint';hint.textContent=hints[id]||'';label.append(hint);});
 }
 function clearHints(){host.querySelectorAll('.sz-palette-hint,.sz-pad-hint').forEach(x=>x.remove());}
 function render(r) {
   report.hidden=false;
   if(!r.ok){last=null;clearHints();el('szSummary').textContent=r.reason;el('szMetrics').innerHTML='';el('szCards').innerHTML='';el('szTurnoverNote').textContent='';el('szWarnings').hidden=true;el('szBook').hidden=true;el('szStatus').textContent='Update pool details';return;}
   last=r;el('szBook').hidden=false;
   el('szSummary').textContent=sizingSummary(r);
   el('szMetrics').innerHTML='<div><span>Estimated capacity</span><strong>'+format(r.volume)+' L</strong></div><div><span>Turnover target</span><strong>'+format(r.turnover)+' hours</strong></div><div><span>Target flow</span><strong>'+format(r.flowRounded)+' L/min</strong></div>';
   el('szCards').innerHTML=pumpCard(r)+filterCard(r)+treatmentCard(r)+heaterCard(r);
   el('szTurnoverNote').textContent=(r.working===null?'':('At '+format(r.working,1).replace(/\.0$/,'')+' L/min, one theoretical turnover takes '+(r.turnoverActual<0.1?'less than 0.1':format(r.turnoverActual,1).replace(/\.0$/,''))+' hours. '))+'A larger filter can allow more flow if the pump and plumbing can handle it. Higher measured flow means a shorter turnover, not necessarily fewer running hours per day or lower power bills.';
   const warn=el('szWarnings');warn.hidden=r.warnings.length===0;warn.innerHTML=r.warnings.length?'<strong>Before selecting a final package</strong><ul>'+r.warnings.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul>':'';
   el('szStatus').textContent='Based on current pool details';paletteHints(r);
 }
 function refresh(doScroll=false){
   if(profile.equipment.filter)el('szFilterType').value=profile.equipment.filter==='cartridge'?'cartridge':'media';
   settings=current();persist();
   el('szSettingsSummary').textContent=settings.turnover+' h · '+(settings.filterType==='media'?'media':'cartridge')+' · '+(settings.climate==='warm'?'warm-climate':'temperate');
   // Heater assumptions are only visible when relevant, but can be adjusted before placement.
   if(!calculated)return;
   const volume=capacity(profile).volume;
   const r=engine.calculate({volume,settings,equipment:profile.equipment});render(r);
   if(doScroll)report.scrollIntoView({behavior:'smooth',block:'start'});
 }
 window.sparkleRefreshSizing=()=>refresh(false);
 window.sparklePoolSizingSummary=()=>{
   if(!calculated||!last?.ok)return '';
   const parts=['Preliminary sizing: '+format(last.volume)+' L, '+format(last.turnover)+' h turnover, '+format(last.flowRounded)+' L/min working flow'];
   if(last.selected.pump&&last.pumpModel)parts.push(last.pumpModel.name+' '+last.pumpModel.hp+' hp example');
   if(last.selected.filter&&last.filterModel)parts.push(last.filterModel.name+' '+last.filterModel.size);
   if(last.selected.treatment==='salt'&&last.saltModel)parts.push(last.saltModel.name+' '+last.saltModel.output+' g/h');
   if(last.selected.heater&&last.heaterModel)parts.push(last.heaterModel.name+' '+last.heaterModel.nominal+' kW class');
   return parts.join(' · ')+' · Indicative only; verify hydraulic, sanitation and heating suitability on site.';
 };
 host.addEventListener('click',e=>{if(e.target.closest('[data-size-calculate]')){calculated=true;refresh(true);}});
 Object.values(fields).forEach(id=>{const control=el(id);control.addEventListener(control.type==='number'?'input':'change',()=>{if(id==='szFilterType'&&profile.equipment.filter)placeEquipment(control.value==='cartridge'?'cartridge':'filter');refresh(false);});});
 if(calculated)refresh(false);else{report.hidden=true;refresh(false);}
})();
