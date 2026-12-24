import {config} from './config.mjs';

const count=value=>String(value??'').trim()===''?null:Number(value);
const usd=value=>value.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});

/** Preliminary, browser-local results only. No data valuation or eligibility promise. */
export function assessmentFit(values){
  const employees=count(values.employees);
  const desk=count(values.desk);
  const years=count(values.years);
  const sources=count(values.sources);
  const wantsData=values.objective!=='Reduce operating costs';
  const wantsBenefits=values.objective!=='Generate additional revenue';
  const results=[];
  if(wantsData){
    const {desk:minDesk,years:minYears,sources:minSources}=config.dataCriteria;
    const historyFit=years>=minYears&&desk>=minDesk;
    const sourceFit=sources!==null&&sources>=minSources;
    if(historyFit&&(sourceFit||sources===null)){
      results.push({title:'Data Licensing',state:'Worth a review',body:sourceFit?'Your operating history, desk-based team and number of systems meet the initial screening guidelines. Buyer demand, data rights and quality still require review.':'Your operating history and desk-based team meet the initial guidelines. A short review of your systems can help determine whether data licensing is worth exploring.'});
    }else{
      const needs=[];
      if(years<minYears)needs.push('operating history');
      if(desk<minDesk)needs.push('desk-based team size');
      if(sources!==null&&sources<minSources)needs.push('number of data sources');
      results.push({title:'Data Licensing',state:'Further screening',body:'Your '+(needs.join(', ')||'profile')+' may need additional review against preliminary guidelines. No commercial data value can be estimated from this assessment.'});
    }
  }
  if(wantsBenefits){
    const workforceFit=employees>=config.benefitCriteria.w2;
    const clearPEO=values.peo==='No';
    const isKnownPEO=values.peo==='Yes';
    if(workforceFit&&clearPEO){
      const {max,eligibility,savings}=config.calculator;
      results.push({title:'Supplemental Benefits',state:'Worth a review',body:'With '+employees.toLocaleString('en-US')+' W-2 employees and no reported PEO, your business meets the initial workforce screening guidelines.'+(employees<=max?' Illustrative annual employer savings at assumed participation: '+usd(employees*eligibility*savings)+'. Actual savings depend on plan eligibility, participation and professional review.':' A provider can evaluate potential savings for your workforce.')});
    }else{
      results.push({title:'Supplemental Benefits',state:'Further screening',body:!workforceFit?'The initial workforce guideline is 25+ W-2 employees. Revisit as your workforce grows.':isKnownPEO?'Your PEO arrangement may restrict eligibility; a provider must confirm compatibility.':'Confirm whether your company uses a PEO before estimating savings.'});
    }
  }
  return results;
}
