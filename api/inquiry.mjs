import {createHash} from 'node:crypto';
/* Optional Vercel serverless integration. No secrets in browser source.
   Set LEAD_WEBHOOK_URL, LEAD_WEBHOOK_TOKEN and SITE_ORIGIN in deployment env.
   Downstream receiver must enforce durable idempotency and rate-limit by trusted network metadata. */
const recent = new Map();
const kinds=new Set(['assessment','partner','contact','provider']);
export default async function handler(req,res){
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({accepted:false});}
  if(!process.env.LEAD_WEBHOOK_URL||!process.env.SITE_ORIGIN)return res.status(503).json({accepted:false});
  if(req.headers.origin!==process.env.SITE_ORIGIN)return res.status(403).json({accepted:false});
  const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body||{});
  if(raw.length>16000)return res.status(413).json({accepted:false});
  let v;try{v=JSON.parse(raw)}catch{return res.status(400).json({accepted:false})}
  if(!kinds.has(v.kind)||v.website_confirm||typeof v.email!=='string'||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)||(!v.contact&&!v.first))return res.status(400).json({accepted:false});
  const allowed=['kind','company','website','industry','years','employees','desk','sources','benefits','peo','objective','objectives','contact','email','phone','first','last','location','role','experience','type','team','relationships','program','model','additional','interest','message','solution','target','benefit','implementation','compliance','leadSource','selectedSolution'];
  const required={assessment:['company','industry','years','employees','desk','benefits','peo','objective','contact'],partner:['first','last','phone','location','role','industry','experience','type','program','model'],contact:['interest','contact','company'],provider:['company','website','contact','phone','solution','target','benefit','implementation','compliance']}[v.kind];
  if(!required.every(k=>typeof v[k]==='string'&&v[k].trim()&&v[k].length<=2000))return res.status(400).json({accepted:false});
  let payload=Object.fromEntries(allowed.filter(k=>typeof v[k]==='string').map(k=>[k,v[k].slice(0,2000)]));
  // False is explicit so that GHL can map the two opt-in choices independently.
  // Missing/forged string flags or a missing phone never establish consent.
  const hasPhone=typeof v.phone==='string'&&/^[+0-9() .-]{7,24}$/.test(v.phone)&&v.phone.replace(/\D/g,'').length>=7;
  payload.sms_transactional_consent=hasPhone&&v.sms_transactional_consent===true;
  payload.sms_marketing_consent=hasPhone&&v.sms_marketing_consent===true;
  payload.sms_consent_version='nuerev-sms-v1';
  if(v.attribution&&typeof v.attribution==='object')payload.attribution=Object.fromEntries(['ref','utm_source','utm_medium','utm_campaign','utm_term','utm_content','solution'].filter(k=>typeof v.attribution[k]==='string').map(k=>[k,v.attribution[k].slice(0,200)]));
  let now=Date.now();for(const [key,t] of recent)if(now-t>60000)recent.delete(key);
  const key=createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  if(recent.has(key)||recent.size>=2500)return res.status(429).json({accepted:false});
  recent.set(key,now);
  payload.sms_consent_recorded_at=new Date(now).toISOString();
  try{const url=new URL(process.env.LEAD_WEBHOOK_URL);if(url.protocol!=='https:')throw Error('HTTPS required');
    const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key,...(process.env.LEAD_WEBHOOK_TOKEN?{Authorization:'Bearer '+process.env.LEAD_WEBHOOK_TOKEN}:{})},body:JSON.stringify(payload),signal:AbortSignal.timeout(10000),redirect:'error'});
    if(!r.ok)throw Error('Recipient error');let result=await r.json();if(result.accepted!==true)throw Error('Unconfirmed receipt');
    return res.status(200).json({accepted:true});
  }catch{recent.delete(key);return res.status(502).json({accepted:false});}
}
