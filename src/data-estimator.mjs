// Illustrative calibration, not the provider's proprietary valuation formula.
// Reference: public independent-partner screening calculator observed on
// https://data-supply.ai/ (2026-12-23). Sample results recorded in test.mjs.
// We use representative band values and a bounded, rounded multiplier model,
// rather than claiming these estimates are actual buyer offers or appraisals.
export const deskBands=[
  {id:'under20',label:'Under 20',representative:10},
  {id:'20-34',label:'20–34',representative:27},
  {id:'35-75',label:'35–75',representative:55},
  {id:'76-200',label:'76–200',representative:140},
  {id:'over200',label:'201+',representative:250}
];
export const ageBands=[
  {id:'under3',label:'Under 3',factor:0},
  {id:'3',label:'3 years',factor:.5},
  {id:'4-5',label:'4–5 years',factor:.62},
  {id:'6-10',label:'6–10 years',factor:1},
  {id:'over10',label:'11+ years',factor:1.48}
];
export const systemTypes=[
  ['email','Business email'],
  ['chat','Team messaging'],
  ['files','Document & file storage'],
  ['crm','CRM / sales'],
  ['support','Support & ticketing'],
  ['projects','Project management'],
  ['accounting','Accounting / ERP'],
  ['phone','Phone & call systems'],
  ['other','Other operational software']
];
export const initialProfile={desk:'35-75',age:'6-10',systems:['email','chat','files','crm','accounting'],industry:'general',region:'north-america'};
export const cap=5000000;
function roundRange(value) {
  const unit=value>=1000000?100000:10000;
  return Math.round(value/unit)*unit;
}
export const compactUSD=value=>value>=1000000?'$'+Number((value/1000000).toFixed(1))+'M':'$'+Math.round(value/1000)+'K';
export function estimateDataOpportunity(profile){
  const desk=deskBands.find(b=>b.id===profile.desk);
  const age=ageBands.find(b=>b.id===profile.age);
  const systems=new Set(Array.isArray(profile.systems)?profile.systems.filter(id=>systemTypes.some(([key])=>id===key)):[]).size;
  const industry=profile.industry;
  const specialist=industry==='specialist';
  const regionFit=profile.region==='north-america';
  const reasons=[];
  if(!desk||!age) reasons.push('Select your team size and operating history.');
  if(!regionFit) reasons.push('The current starting profile focuses on teams based in the US or Canada.');
  if(age?.id==='under3') reasons.push('The typical starting point is at least three years in operation.');
  if(systems<4) reasons.push('The reference screening model requires records from at least four distinct system categories.');
  if(desk?.id==='under20'&&!specialist) reasons.push('Most businesses start with at least 20 local desk-based staff on payroll.');
  if(reasons.length)return {state:'screening',systems,low:null,high:null,body:reasons.join(' ')};
  // No support for extrapolating a dollar range for small specialist firms.
  if(desk.id==='under20')return {state:'specialist',systems,low:null,high:null,body:'Smaller legal, accounting, healthcare, energy and engineering businesses may be considered. A specialist review is needed before displaying a financial range.'};
  const multiplier=systems===4 ? .8 : systems===5 ? 1 : systems===6 ? 1.19 : 1.4;
  const raw=desk.representative*4810*age.factor*multiplier;
  const low=Math.min(2500000,Math.max(100000,roundRange(raw)));
  const high=Math.min(cap,Math.max(low,roundRange(raw*4)));
  return {state:systems===4?'additional':'illustrative',systems,low,high,body:systems===4?'The reference model returns a range for four system categories. The usual provider starting guideline is five or more distinct data sources, so additional screening is needed.':'Your selections align with common preliminary size, history and system-count guidelines. Licensing rights, data quality and buyer demand still require review.'};
}
export function initDataEstimator(root){
  if(!root)return;
  const form=root.querySelector('[data-estimator-form]');
  const output=root.querySelector('[data-estimate-value]');
  const status=root.querySelector('[data-estimate-status]');
  const detail=root.querySelector('[data-estimate-detail]');
  const scale=root.querySelector('[data-estimate-scale]');
  const band=root.querySelector('[data-estimate-band]');
  const markerLow=root.querySelector('[data-estimate-low]');
  const markerHigh=root.querySelector('[data-estimate-high]');
  const counter=root.querySelector('[data-system-count]');
  const profileText=root.querySelector('[data-estimate-profile]');
  const read=()=>{
    const data=new FormData(form);
    return {desk:data.get('desk'),age:data.get('age'),industry:data.get('industry'),region:data.get('region'),systems:data.getAll('system')};
  };
  function render(){
    const profile=read(), result=estimateDataOpportunity(profile);
    const desk=deskBands.find(b=>b.id===profile.desk)?.label;
    const age=ageBands.find(b=>b.id===profile.age)?.label;
    counter.textContent=result.systems+' of '+systemTypes.length+' selected';
    profileText.textContent=[desk&&desk+' desk staff',age==='3 years'?age:age&&age.includes('years')?age:age&&age+' years',result.systems+' system'+(result.systems===1?'':'s')].filter(Boolean).join(' · ');
    const available=result.low!==null;
    root.dataset.estimateState=result.state;
    status.textContent={illustrative:'Illustrative opportunity',additional:'Additional screening needed',specialist:'Specialist review',screening:'Further screening needed'}[result.state];
    output.textContent=available?compactUSD(result.low)+' – '+compactUSD(result.high):'Review needed';
    detail.textContent=result.body;
    scale.hidden=!available;
    if(available){
      const low=result.low/cap*100,high=result.high/cap*100;
      band.style.left=low+'%';band.style.width=(high-low)+'%';
      markerLow.style.left=low+'%';markerHigh.style.left=high+'%';
      scale.setAttribute('aria-label','Illustrative range '+compactUSD(result.low)+' to '+compactUSD(result.high)+' on a zero to five million dollar scale');
    }
  }
  form.addEventListener('change',render);
  form.addEventListener('submit',e=>e.preventDefault());
  root.querySelector('[data-estimate-reset]').addEventListener('click',()=>{form.reset();render();});
  render();
}
