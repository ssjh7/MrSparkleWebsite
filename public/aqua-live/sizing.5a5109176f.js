/* Mr Sparkle preliminary residential equipment sizing. Published product-reference
   values are deliberately separated from design assumptions and site verification. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MrSparkleSizing = factory();
})(typeof window !== 'undefined' ? window : this, function () {
  'use strict';
  const sources = Object.freeze({
    turnover:'https://www.homeenergyrating.gov.au/sites/default/files/2025-07/NatHERS%20Whole%20of%20Home%20Calculation%20Method%20v20250626.pdf#page=118',
    pump:'https://evolutionwls.com.au/wp-content/uploads/2023/12/Evoflow-VS-Series-Brochure-V5.pdf#page=2',
    media:'https://evolutionwls.com.au/wp-content/uploads/2023/08/Evoclear-PF-Series-Polymer-Brochure-V1.pdf#page=2',
    cartridge:'https://pentair.asia/wp-content/uploads/2023/11/Freeflo-cartridge-filters-manual.pdf#page=3',
    salt:'https://evolutionwls.com.au/wp-content/uploads/2024/04/Evochlor-Digital-Timer-Brochure-V3.pdf#page=2',
    saltCurrent:'https://evolutionwls.com.au/product/evochlor-series-salt-water-chlorinator/',
    heater:'https://evolutionwls.com.au/wp-content/uploads/2023/07/Evotherm-ETI-Brochure-V5.pdf#page=4',
    heaterVolume:'https://evolutionwls.com.au/wp-content/uploads/2023/07/Evotherm-ETI-Manual-V2.1.pdf#page=16'
  });
  const defaults=Object.freeze({turnover:'6',filterType:'media',climate:'warm',peakFlow:'',workingFlow:'',heatRise:'5',heatHours:'24',heatCondition:'warm',cover:'unknown'});
  // Curves read conservatively at an illustrative 10 m total dynamic head.
  // The screening limits intentionally sit below approximate high-speed curve readings.
  const pumps=[
    {name:'Evoflow V3 Pro',id:'sku-pum000003',hp:1.25,screen:225,curve10:270},
    {name:'Evoflow V5 Pro family',id:'sku-pum000008',hp:1.75,screen:300,curve10:350,variant:'Catalogue example: V5 Pro Plus; confirm equivalent curve.'}
  ];
  const media=[
    {name:'Evoclear PF21',id:'sku-fil00000001',size:'21″',rate:185},
    {name:'Evoclear PF25 class',id:'sku-fil0000001',size:'25″',rate:255,variant:'Published 25″ variants are rated 255–260 L/min; use lower figure for screening.'},
    {name:'Evoclear PF28',id:'sku-fil0000003',size:'28″',rate:336},
    {name:'Evoclear PF32',id:'sku-fil0000004',size:'32″',rate:415},
    {name:'Evoclear PF36',id:'sku-fil0000005',size:'36″',rate:520}
  ];
  // Manufacturer manual nominal area classes and maximum flow rates for this family only.
  const cartridge=[
    {name:'Pentair FreeFlo 75',id:'sku-fil0000305',size:'75 sq ft',rate:280},
    {name:'Pentair FreeFlo 100',id:'sku-fil0000306',size:'100 sq ft',rate:380},
    {name:'Pentair FreeFlo 150',id:'sku-fil0000307',size:'150 sq ft',rate:550},
    {name:'Pentair FreeFlo 200',id:'sku-fil0000308',size:'200 sq ft',rate:680}
  ];
  function filterGuide(kind,v,required,scope){
    const table=kind==='media'?media:cartridge;
    if(!scope)return {model:null,options:[],preferred:null};
    const around48=v>=45000&&v<=55000, above=v>=45000;
    const floor=kind==='media'?1:3;
    const preferred=above?table.slice(floor).find(m=>around48||m.rate>=required)||null:null;
    const model=around48?
      (kind==='media'?table.slice(1,3).find(m=>m.rate>=required):table[3].rate>=required?table[3]:null)||null:
      table.slice(above?floor:0).find(m=>m.rate>=required)||null;
    let display=around48?(kind==='media'?table.slice(1,3):[table[3],table[2],table[1]]):model?[model,...table.slice(table.indexOf(model)+1,table.indexOf(model)+2)]:[];
    return {model,preferred,options:display.map(m=>({model:m,ok:m.rate>=required,role:around48?
       m===preferred?'Preferred':kind==='media'?'Larger option':'Budget option':
       m===model?'Screened size':'Larger option'}))};
  }
  const salt=[
    {name:'Evochlor A15TS',id:'sku-chr0032',output:15,temperate:45000,warm:30000},
    {name:'Evochlor A20TS',id:'sku-chr0033',output:20,temperate:65000,warm:50000},
    {name:'Evochlor A25TS',id:'sku-chr0034',output:25,temperate:80000,warm:65000},
    {name:'Evochlor A30TS',id:'sku-chr0035',output:30,temperate:100000,warm:85000},
    {name:'Evochlor A35TS',id:'sku-chr0036',output:35,temperate:120000,warm:100000},
    {name:'Evochlor A50G',id:'sku-chr0037',output:50,temperate:150000,warm:130000}
  ];
  // Published ETI V5 brochure (test outputs/flows), V2.1 manual (advised pool volumes).
  // Screen only the five models for which both tables could be verified.
  const heaters=[
    {name:'Evotherm ETI 9.5',id:'sku-hea000001',nominal:9.5,minVol:20000,maxVol:40000,warm:9.5,cool:7.9,flowMin:60,flowMax:90},
    {name:'Evotherm ETI 11.5',id:'sku-hea000002',nominal:11.5,minVol:25000,maxVol:50000,warm:11.5,cool:8.23,flowMin:70,flowMax:105},
    {name:'Evotherm ETI 15.3',id:'sku-hea000003',nominal:15.3,minVol:30000,maxVol:60000,warm:15.3,cool:11.15,flowMin:85,flowMax:120},
    {name:'Evotherm ETI 21.2',id:'sku-hea000004',nominal:21.2,minVol:45000,maxVol:80000,warm:21.2,cool:14.2,flowMin:120,flowMax:160},
    {name:'Evotherm ETI 25 class',id:'sku-hea000005',nominal:25,minVol:55000,maxVol:90000,warm:25.3,cool:17.1,flowMin:135,flowMax:185}
  ];
  const choices={turnover:['4','6','8'],filterType:['media','cartridge'],climate:['warm','temperate'],heatRise:['2','3','5','8','10'],heatHours:['12','24','36','48'],heatCondition:['warm','cool'],cover:['unknown','yes','no']};
  function normalise(input={}) {
    const settings={...defaults};
    for(const [key,opts] of Object.entries(choices)){const value=String(input[key]??'');if(opts.includes(value))settings[key]=value;}
    const peak=String(input.peakFlow??'').trim();
    settings.peakFlow=peak;
    settings.workingFlow=String(input.workingFlow??'').trim();
    return settings;
  }
  function calculate({volume,settings:raw={},equipment={}}={}) {
    const settings=normalise(raw),v=Number(volume);
    if(!Number.isFinite(v)||v<=0)return {ok:false,reason:'Enter valid positive pool dimensions or a known water volume.',settings};
    const peak=settings.peakFlow===''?null:Number(settings.peakFlow);
    if(peak!==null&&(!Number.isFinite(peak)||peak<1||peak>1500))return {ok:false,reason:'Enter a valid maximum flow (1–1500 L/min), or leave it blank.',settings};
    const working=settings.workingFlow===''?null:Number(settings.workingFlow);
    if(working!==null&&(!Number.isFinite(working)||working<1||working>1500))return {ok:false,reason:'Enter a valid operating flow (1–1,500 L/min), or leave it blank.',settings};
    if(working!==null&&peak!==null&&working>peak)return {ok:false,reason:'Operating flow cannot be higher than maximum pump flow.',settings};
    if(equipment.filter==='cartridge')settings.filterType='cartridge';
    else if(equipment.filter==='filter')settings.filterType='media';
    const scope=v>=5000&&v<=150000;
    const turnover=Number(settings.turnover),flow=v/(turnover*60),flowPerHour=v/turnover,flowRounded=Math.ceil(flow);
    const filterRequired=Math.ceil(Math.max(flow*1.25,peak??0,working??0));
    const pumpModel=scope&&flow>=70?pumps.find(m=>flow<=m.screen)||null:null;
    const filterGuides={media:filterGuide('media',v,filterRequired,scope),cartridge:filterGuide('cartridge',v,filterRequired,scope)};
    const filterGuideSelected=filterGuides[settings.filterType];
    const filterModel=filterGuideSelected.model;
    const saltTable=settings.climate;
    const saltMin=scope?salt.find(m=>m[saltTable]>=v)||null:null;
    const saltReserve=scope?salt.find(m=>m[saltTable]>=v*1.15)||null:null;
    const saltModel=saltReserve||saltMin;
    const rise=Number(settings.heatRise),hours=Number(settings.heatHours),energy=v*1.163/1000*rise,ideal=energy/hours,screenKW=ideal*1.2;
    const heaterModel=scope?heaters.find(m=>v>=m.minVol&&v<=m.maxVol&&m[settings.heatCondition]>=screenKW)||null:null;
    const heaterFlowCheck=heaterModel?flow>=heaterModel.flowMin&&flow<=heaterModel.flowMax:null;
    const heaterFlowCandidate=scope?heaters.find(m=>v>=m.minVol&&v<=m.maxVol&&m[settings.heatCondition]>=screenKW&&flow>=m.flowMin&&flow<=m.flowMax)||null:null;
    const warnings=[];
    if(!scope)warnings.push('Outside the 5,000–150,000 L residential screening range. A site-specific equipment assessment is required.');
    if(!equipment.pump||!equipment.filter)warnings.push('The pump and filter are not both selected. A circulation system needs to be assessed together.');
    if(!equipment.treatment)warnings.push('No treatment equipment is selected. A suitable ongoing sanitation system must still be confirmed.');
    if(peak!==null&&peak<flow)warnings.push('The entered maximum pump flow is below your turnover target. Review circulation before choosing equipment.');
    if(equipment.pump&&equipment.filter&&pumpModel&&filterModel&&peak===null&&pumpModel.curve10>filterModel.rate)warnings.push('The example pump can exceed the screened filter rating at higher speed. Confirm actual maximum flow, pressure and backwash needs before pairing.');
    if(equipment.treatment==='salt'&&saltMin&&!saltReserve)warnings.push('The published chlorinator range has little volume headroom; request a site-specific sanitation assessment.');
    if(equipment.heater&&heaterModel&&!heaterFlowCheck)warnings.push('The calculated circulation target is outside the example heater’s listed flow range. Confirm hydraulic suitability and the heater’s actual flow with an installer.');
    if(equipment.heater&&settings.cover!=='yes')warnings.push('A cover is not confirmed. Wind, evaporation and cooler weather may significantly increase the required heating output.');
    return {ok:true,scope,volume:v,settings,selected:{pump:equipment.pump==='pump',filter:['filter','cartridge'].includes(equipment.filter),heater:equipment.heater==='heater',treatment:['salt','feeder'].includes(equipment.treatment)?equipment.treatment:null},
      turnover,flow,flowRounded,flowPerHour,peak,pumpModel,filterRequired,filterModel,filterGuides,working,turnoverActual:working===null?null:v/(working*60),saltMin,saltReserve,saltModel,
      rise,hours,heatEnergy:energy,heatIdeal:ideal,heatScreen:screenKW,heaterModel,heaterFlowCheck,heaterFlowCandidate,warnings};
  }
  return Object.freeze({defaults,sources,normalise,calculate});
});
