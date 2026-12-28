// Staged secure intake. The private token is never read by the static build.
import { createHash } from 'node:crypto';
const API = 'https://services.leadconnectorhq.com';
export const config = { path: '/api/inquiry', rateLimit: { windowLimit: 8, windowSize: 60, aggregateBy: ['ip'] } };
const labels = {
 company:'Company', website:'Website', industry:'Industry', years:'Years in business',
 employees:'W-2 employees', desk:'Desk-based employees', sources:'Data sources',
 benefits:'Current benefits', peo:'PEO', objective:'Business objective',
 objectives:'Additional objectives', contact:'Contact name', email:'Email', phone:'Phone',
 first:'First name', last:'Last name', location:'Location', role:'Professional background',
 experience:'Years of experience', type:'Applicant type', team:'Team size',
 relationships:'Business relationships', program:'Program interests', model:'Participation model',
 additional:'Additional information', interest:'Interest', message:'Message', solution:'Solution',
 target:'Target customer', benefit:'Potential benefit', implementation:'Implementation process',
 compliance:'Compliance and licensing', leadSource:'Lead source', selectedSolution:'Selected solution'
};
const required = {
 assessment:['company','industry','years','employees','desk','benefits','peo','objective','contact'],
 partner:['first','last','phone','location','role','industry','experience','type','program','model'],
 contact:['contact','company','interest'],
 provider:['company','website','contact','phone','solution','target','benefit','implementation','compliance']
};
const forms = {
 'nuerev-home-assessment':'assessment','nuerev-assessment':'assessment',
 'nuerev-partner':'partner','nuerev-contact':'contact','nuerev-provider':'provider'
};
const attributionKeys=['ref','utm_source','utm_medium','utm_campaign','utm_term','utm_content','solution'];
const integerMax={years:250,employees:100000,desk:100000,sources:10000,experience:80,team:100000};
const cf=(key,fieldValue)=>({key:'contact.'+key,fieldValue});
const clean=(v)=>typeof v==='string'?v.trim():'';
const reply=(status,accepted)=>new Response(JSON.stringify({accepted}),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
function normalizePhone(raw){
 if(!raw)return '';
 if(!/^[+0-9(). -]{7,24}$/.test(raw))return null;
 const digits=raw.replace(/\D/g,'');
 if(raw.startsWith('+')&&digits.length>=8&&digits.length<=15)return '+'+digits;
 if(digits.length===10)return '+1'+digits;
 if(digits.length===11&&digits.startsWith('1'))return '+'+digits;
 return null;
}
export function prepareInquiry(v,now=new Date()){
 if(!v||typeof v!=='object'||Array.isArray(v)||!Object.hasOwn(required,v.kind)||forms[v.formName]!==v.kind||clean(v.website_confirm))throw Error('invalid');
 const p={};
 for(const k of Object.keys(labels)){
  if(v[k]===undefined)continue;
  if(typeof v[k]!=='string'||v[k].length>2000)throw Error('invalid');
  const value=clean(v[k]);if(value)p[k]=value;
 }
 if(!required[v.kind].every(k=>Object.hasOwn(p,k)))throw Error('invalid');
 if(!p.email||p.email.length>200||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email))throw Error('invalid');
 p.email=p.email.toLowerCase();
 for(const [k,max] of Object.entries(integerMax)){
  if(p[k]!==undefined&&(!/^\d+$/.test(p[k])||Number(p[k])>max))throw Error('invalid');
 }
 if(p.desk!==undefined&&p.employees!==undefined&&Number(p.desk)>Number(p.employees))throw Error('invalid');
 if(p.website){let url;try{url=new URL(p.website)}catch{throw Error('invalid')};if(!['https:','http:'].includes(url.protocol)||url.username||url.password)throw Error('invalid')}
 const phone=normalizePhone(p.phone);if(phone===null||(required[v.kind].includes('phone')&&!phone))throw Error('invalid');
 const t=v.sms_transactional_consent===true,m=v.sms_marketing_consent===true;
 if((t||m)&&!phone)throw Error('invalid');
 if(phone)p.phone=phone;
 const attribution={};
 for(const k of attributionKeys){if(typeof v.attribution?.[k]==='string')attribution[k]=v.attribution[k].slice(0,200)}
 const formName=v.formName;
 // Stable for exact retries in a browser session. New intentional attempts use a new UUID.
 if(typeof v.submissionId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v.submissionId))throw Error('invalid');
 const id=createHash('sha256').update(v.submissionId+'\0'+p.email+'\0'+formName).digest('hex');
 const safeNote=(value)=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const details=[
  'NueRev website intake',
  'Form: '+formName,
  'Submission ID: '+id,
  'Recorded (UTC): '+now.toISOString(),
  'Consent wording version: nuerev-sms-v1',
  'Transactional SMS: '+(t?'YES':'NO'),
  'Marketing SMS: '+(m?'YES':'NO'),
  ...Object.entries(p).map(([k,value])=>labels[k]+': '+safeNote(value)),
  ...Object.entries(attribution).map(([k,value])=>'Attribution '+k+': '+safeNote(value))
 ].join('\n');
 const customFields=[
  cf('website_form_name',formName),cf('website_submission_id',id),cf('website_inquiry_details',details),
  cf('sms_transactional_consent',t?'Yes':'No'),cf('sms_marketing_consent',m?'Yes':'No')
 ];
 const mapping={industry:'business_industry',employees:'w2_employee_count',desk:'deskbased_employee_count',years:'years_in_business',sources:'number_of_data_sources',benefits:'current_employee_benefits',peo:'peo_status',role:'strategic_partner_type'};
 for(const [k,key] of Object.entries(mapping)){if(p[k]!==undefined)customFields.push(cf(key,Object.hasOwn(integerMax,k)?Number(p[k]):p[k]));}
 const interest=p.interest||p.program||p.selectedSolution||p.objective;
 if(interest)customFields.push(cf('solution_interest',interest));
 return {
  id,details,
  contact:{email:p.email,...(p.contact?{name:p.contact}:{firstName:p.first,lastName:p.last}),...(phone?{phone}:{}),
   ...(p.company?{companyName:p.company}:{}),...(p.website?{website:p.website}:{}),customFields}
 };
}
export default async function handler(request){
 if(request.method!=='POST')return new Response('',{status:405,headers:{Allow:'POST'}});
 // Explicit opt-in at runtime means a staged build cannot silently switch the live forms.
 const env=process.env;
 if(env.NUEREV_INTAKE_API_READY!=='1'||!env.GHL_CONTACT_TOKEN||!env.GHL_LOCATION_ID)return reply(503,false);
 const origin=request.headers.get('origin');
 if(origin!==env.SITE_ORIGIN||origin!=='https://nuerev.io')return reply(403,false);
 if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return reply(415,false);
 // The request body is bounded before parsing; no raw contact or API response is logged.
 if(Number(request.headers.get('content-length'))>16000)return reply(413,false);
 let raw;try{raw=await request.text()}catch{return reply(400,false)};
 if(Buffer.byteLength(raw)>16000)return reply(413,false);
 let inquiry;try{inquiry=prepareInquiry(JSON.parse(raw))}catch{return reply(400,false)}
 try {
  const result=await fetch(API+'/contacts/upsert',{method:'POST',headers:{
   Authorization:'Bearer '+env.GHL_CONTACT_TOKEN,Version:'v4','Content-Type':'application/json',Accept:'application/json'
  },body:JSON.stringify(inquiry.contact),redirect:'error',signal:AbortSignal.timeout(9000)}); // v4 sub-account tokens reject locationId in request body; verify response below.
  if(!result.ok){console.warn('NueRev CRM intake upstream status '+result.status);return reply(502,false);}
  const json=await result.json();
  if(!json.contact?.id||json.contact.locationId!==env.GHL_LOCATION_ID)return reply(502,false);
  // v4 returns the contact's custom field values. Require the receipt and full details to be present rather than assuming every successful HTTP status persisted the answers.
  const vals=json.contact.customFields?.map(x=>x.fieldValue);
  if(!Array.isArray(vals)||!vals.includes(inquiry.id)||!vals.includes(inquiry.details))return reply(502,false);
  return reply(200,true);
 } catch {return reply(502,false)}
}
