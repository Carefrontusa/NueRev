import assert from 'node:assert/strict';
import handler from './api/inquiry.mjs';

// Verify the server-side webhook mapping with a mock receiver. No external API
// request, real lead or CRM record is involved.
const savedFetch=globalThis.fetch;
const envKeys=['LEAD_WEBHOOK_URL','SITE_ORIGIN','LEAD_WEBHOOK_TOKEN'];
const savedEnv=Object.fromEntries(envKeys.map(k=>[k,process.env[k]]));
let received;
try{
  process.env.LEAD_WEBHOOK_URL='https://example.invalid/hook';
  process.env.SITE_ORIGIN='https://nuerev.io';
  delete process.env.LEAD_WEBHOOK_TOKEN;
  globalThis.fetch=async (url,options)=>{received=JSON.parse(options.body);return {ok:true,json:async()=>({accepted:true})};};
  const submit=async (fields)=>{
    let code=0,result;received=undefined;
    const res={setHeader(){},status(n){code=n;return this},json(v){result=v;return this}};
    await handler({method:'POST',headers:{origin:process.env.SITE_ORIGIN},body:{kind:'contact',contact:'Demo User',company:'Demo Co',email:'demo@example.invalid',interest:'General inquiry',...fields}},res);
    assert.equal(code,200);assert.equal(result.accepted,true);assert.ok(received);
    assert.equal(received.sms_consent_version,'nuerev-sms-v1');
    assert.ok(Number.isFinite(Date.parse(received.sms_consent_recorded_at)));
    return received;
  };
  const cases=[
    [{phone:'555 555 0101',sms_transactional_consent:false,sms_marketing_consent:false},false,false],
    [{phone:'555 555 0102',sms_transactional_consent:true,sms_marketing_consent:false},true,false],
    [{phone:'555 555 0103',sms_transactional_consent:false,sms_marketing_consent:true},false,true],
    [{phone:'555 555 0104',sms_transactional_consent:true,sms_marketing_consent:true},true,true],
    [{sms_transactional_consent:true,sms_marketing_consent:true},false,false],
    [{phone:'555 555 0106',sms_transactional_consent:'yes',sms_marketing_consent:'true'},false,false],
    [{phone:'555 555 0107'},false,false],
  ];
  for(const [fields,transactional,marketing] of cases){
    const got=await submit(fields);
    assert.equal(got.sms_transactional_consent,transactional);
    assert.equal(got.sms_marketing_consent,marketing);
  }
}finally{
  globalThis.fetch=savedFetch;
  for(const k of envKeys)if(savedEnv[k]===undefined)delete process.env[k];else process.env[k]=savedEnv[k];
}
console.log('PASS: webhook boolean consent mapping (both, either, neither, absent phone, forged/missing flags), with registration timestamp and version.');
