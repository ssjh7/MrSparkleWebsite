(function(root, factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.MrSparkleCare=factory();
})(typeof window==='undefined'?this:window,function(){
 'use strict';

 const range=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
 const residential=t=>t.type==='outdoor'||t.type==='indoor';
 const chlorinePool=t=>t.sanitiser==='chlorine'||t.sanitiser==='salt';
 const noSwimming=t=>residential(t)&&(t.condition==='green'||t.condition==='cloudy'||(chlorinePool(t)&&t.readings.fc===0));
 const chlorineMinimum=t=>{
  if(!residential(t)||!chlorinePool(t)||!Number.isFinite(t.readings.cya)||t.readings.cya<0)return null;
  if(t.readings.cya>0)return 2;
  return t.stabiliserUsed==='no'?1:t.stabiliserUsed==='yes'?2:null;
 };
 function saltEstimate(t,{target,bag,confirmed}={}){
  const error=reason=>({status:'error',reason}),review=reason=>({status:'review',reason});
  if(!residential(t)||t.sanitiser!=='salt')return review('This estimate is for residential pools using standard sodium-chloride salt chlorinators only. Do not use it for mineral blends, spas or public pools.');
  if(noSwimming(t))return review('The pool needs a water-quality assessment before a salt top-up. Salt will not fix green water or a zero free-chlorine reading.');
  if(t.condition!=='clear')return error('Select the current water appearance before calculating.');
  if(t.invalid?.length)return error('Correct the invalid water readings first.');
  if(!range(t.volume,5000,200000))return error('Confirm a water volume between 5,000 and 200,000 L.');
  const from=t.readings.salt;
  if(!range(from,1,30000)||!range(target,1,10000))return error('Enter a valid measured salt level and the target specified for your exact chlorinator.');
  if(bag!==null&&bag!==undefined&&!range(bag,.1,100))return error('Enter your bag weight in kg, or leave it blank.');
  if(target<=from)return review('No salt top-up calculated: measured salinity is at or above the target.');
  if(target-from>1000)return review('The difference is greater than 1,000 ppm. Recheck the volume, measurement and exact equipment target before planning a larger correction.');
  if(!confirmed)return error('Confirm the measured salt level, water volume, equipment target and plain pool salt before estimating.');
  const delta=target-from,mass=t.volume*delta/1e6;
  return {status:'estimate',mass,delta,target,from,bag,bags:bag?mass/bag:null,volume:t.volume,example:!!t.example};
 }
 function cartLines(cart){return Object.entries(cart).map(([id,qty])=>({id,qty}));}
 return Object.freeze({chlorineMinimum,noSwimming,saltEstimate,cartLines});
});
