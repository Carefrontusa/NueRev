import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';
import {config,industries,articles,solutions} from './src/config.mjs';
import {eventPayload,validMeasurementId} from './src/analytics.mjs';
const expected=[[25,18400],[50,36800],[100,73600],[250,184000],[500,368000],[1000,736000],[2000,1472000]];
for(const [n,v] of expected)assert.equal(n*config.calculator.eligibility*config.calculator.savings,v);
assert.equal(config.calculator.min,25);assert.equal(config.calculator.max,2000);assert.equal(config.calculator.step,5);
function crawl(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?crawl(path.join(d,x.name)):[path.join(d,x.name)])}
const html=crawl('dist').filter(x=>x.endsWith('.html'));assert.equal(html.length,37);
const titles=new Set(),descriptions=new Set();
for(let p of html){
  let s=fs.readFileSync(p,'utf8');
  assert.equal((s.match(/<h1(?:\s|>)/gi)||[]).length,1,p+' h1');
  const title=s.match(/<title>(.*?)<\/title>/)?.[1];
  const desc=s.match(/name="description" content="([^"]+)"/)?.[1];
  assert.ok(title&&desc,p);
  assert.ok(!titles.has(title),title);titles.add(title);
  assert.ok(!descriptions.has(desc),desc);descriptions.add(desc);
  assert.ok(s.includes('rel="canonical"'),p);assert.ok(s.includes('property="og:image"'),p);
  const graph=JSON.parse(s.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph'];
  assert.ok(graph.find(x=>x['@type']==='Organization'),p);
  if(p!=='dist/index.html')assert.ok(graph.find(x=>x['@type']==='BreadcrumbList'),p);
  if(p.startsWith('dist/insights/')&&p!=='dist/insights/index.html')assert.ok(graph.find(x=>x['@type']==='Article'),p);
  if(solutions.some(x=>p===`dist/${x.slug}/index.html`))assert.ok(graph.find(x=>x['@type']==='Service'),p);
  for(let m of s.matchAll(/(?:href|src)="(\/[^"?#]*)(?:[?#][^"]*)?"/g)){let target='dist'+m[1];if(target.endsWith('/'))target+='index.html';assert.ok(fs.existsSync(target),p+' -> '+target)}
}
assert.equal(industries.length,12);assert.equal(articles.length,10);assert.equal(config.endpoint,'');
assert.equal((fs.readFileSync('dist/sitemap.xml','utf8').match(/<loc>/g)||[]).length,37);
assert.ok(fs.readFileSync('dist/consultation/index.html','utf8').includes(config.bookingUrl));
assert.equal(validMeasurementId(''),false);assert.equal(validMeasurementId('G-ABCD1234'),true);assert.equal(validMeasurementId('G-123?bad'),false);
assert.deepEqual(eventPayload('generate_lead',{form_kind:'assessment',email:'test@example.com',phone:'123',company:'private'}),{form_kind:'assessment'});
assert.equal(eventPayload('form_step_complete',{form_kind:'assessment',step:99}),null);
assert.equal(eventPayload('cta_click',{cta:'unknown@email.com'}),null);
assert.equal(eventPayload('random_event',{email:'test@example.com'}),null);
assert.deepEqual(eventPayload('calculator_interaction',{method:'preset',employees:500}),{method:'preset'});
assert.ok(fs.readFileSync('dist/insights/what-is-data-licensing/index.html','utf8').includes('class="insight-toc"'));
console.log('PASS: 37 routes, unique metadata, single H1, schema graph, internal links, booking URL, sitemap, calculator, safe analytics events.');
for (const file of ['dist/index.html','dist/assessment/index.html']) {
  const html=fs.readFileSync(file,'utf8');
  const assessment=html.match(/<form[^>]*data-form="assessment"[\s\S]*?<\/form>/)?.[0];
  assert.ok(assessment,file+' actual assessment form');
  assert.equal((assessment.match(/name="objective" type="radio"/g)||[]).length,4,file+' objective choices');
  assert.equal((assessment.match(/class="form-step" data-step=/g)||[]).length,4,file+' four steps');
  assert.ok(assessment.includes('data-step="0" ><h2>What are you looking to achieve?'),file+' objective first');
  assert.ok(!html.includes('/assessment/?objective='),file+' no navigation from objective choices');
  assert.ok(assessment.includes('data-fit-summary'),file+' preliminary fit summary');
}
for(const file of ['dist/index.html','dist/solutions/index.html']){
  const html=fs.readFileSync(file,'utf8');
  assert.match(html,/<div class="phone-tilt-stage" data-phone-tilt><div class="phone-tilt-surface"><video/);
  assert.match(html,/<video class="phone-video"[^>]*data-autoplay data-autoplay-audio playsinline[^>]*data-autoplay-early[^>]*preload="metadata"/);
  assert.match(html,/<button[^>]*data-video-sound hidden>Play with sound<\/button>/);
}
console.log('PASS: inline and standalone assessment steps, objective choices, both audible video configurations and fallback.');
for(const file of crawl('dist').filter(x=>x.endsWith('.html'))){
 const content=fs.readFileSync(file,'utf8');
 assert.ok(content.includes('class="brand-wordmark">Nue<span>Rev</span>'),file+' NueRev wordmark');
 assert.ok(content.includes('property="og:site_name" content="NueRev"'),file+' NueRev metadata');
 assert.ok(!/Capital Relay|capitalrelay\.io|Capital <span>Relay/.test(content),file+' old branding removed');
 assert.match(content,/rel="canonical" href="https:\/\/nuerev\.io\//);
}
assert.equal(config.canonical,'https://nuerev.io');
assert.ok(fs.readFileSync('dist/sitemap.xml','utf8').includes('https://nuerev.io/'));
console.log('PASS: rebrand and canonical URLs across every page.');

for (const file of ['dist/data-licensing/index.html']) {
 const h=fs.readFileSync(file,'utf8');
 assert.ok(h.includes('$455,259')&&h.includes('$500,000'),file+' accurate figures');
 assert.ok(h.includes('Reported competing figure'),file+' distinct offer status');
 assert.ok(h.includes('Neither is confirmed as a completed transaction or payment.'),file+' transparent claim');
 assert.ok(!h.includes('DataSupply clients'),file+' anonymous partner attribution');
}
assert.ok(!fs.existsSync('dist/insights/ai-data-licensing-offer-comparison/index.html'));
assert.ok(fs.readFileSync('dist/data-licensing/index.html','utf8').includes('Read the full case study'));
for(const file of html.filter(f=>f!=='dist/data-licensing/index.html')){
 const content=fs.readFileSync(file,'utf8');
 assert.ok(!content.includes('case-section')&&!content.includes('$455,259')&&!content.includes('ai-data-licensing-offer-comparison'),file+' case study appears only on data licensing');
}
assert.ok(!fs.readFileSync('dist/sitemap.xml','utf8').includes('ai-data-licensing-offer-comparison'));
assert.match(fs.readFileSync('dist/styles.css','utf8'),/\.nav\{position:relative;/);
assert.ok(!fs.readFileSync('dist/styles.css','utf8').includes('.nav{position:sticky'));
assert.match(fs.readFileSync('dist/styles.css','utf8'),/\.navlinks\{position:static;flex:1 0 100%/);
console.log('PASS: case study consolidated on data licensing only; mobile navigation in normal document flow.');
for(const file of crawl('dist').filter(x=>x.endsWith('.html'))){
 const content=fs.readFileSync(file,'utf8');
 assert.ok(content.includes('class="mark nr-mark"'),file+' new NR mark');
 assert.ok(content.includes('class="nr-primary"')&&content.includes('class="nr-accent"'),file+' two-tone NR');
 assert.ok(content.includes('href="/mark.svg?v=nr2"'),file+' refreshed favicon');
 assert.ok(!content.includes('M5 24 18 5h13L18 24l13 19H18Z'),file+' no old diamond mark');
}
assert.match(fs.readFileSync('dist/mark.svg','utf8'),/nr-primary/);
console.log('PASS: refreshed NR logo and favicon on every page.');
assert.match(fs.readFileSync('dist/styles.css','utf8'),/\.network-center \.nr-mark\{position:static;inset:auto;display:block;place-self:center;/);
assert.ok(!fs.readFileSync('dist/styles.css','utf8').includes('.partner-network svg{position:absolute'));
assert.match(fs.readFileSync('dist/partners/index.html','utf8'),/<div class="network-center"><svg class="mark nr-mark"/);
console.log('PASS: NR monogram centered in the partner network tile.');

import {assessmentFit} from './src/assessment-fit.mjs';
const qualified={employees:'100',desk:'30',years:'5',sources:'7',peo:'No',objective:'Both'};
const both=assessmentFit(qualified);
assert.equal(both.length,2);
assert.equal(both[0].state,'Worth a review');
assert.match(both[1].body,/\$73,600/);
assert.equal(assessmentFit({...qualified,sources:''})[0].state,'Worth a review');
assert.match(assessmentFit({...qualified,sources:''})[0].body,/review of your systems/);
assert.equal(assessmentFit({...qualified,employees:'24',peo:'No'})[1].state,'Further screening');
assert.equal(assessmentFit({...qualified,peo:'Yes'})[1].state,'Further screening');
assert.equal(assessmentFit({...qualified,objective:'Generate additional revenue'}).length,1);
assert.equal(assessmentFit({...qualified,objective:'Reduce operating costs'})[0].title,'Supplemental Benefits');
assert.equal(assessmentFit({...qualified,desk:'10'})[0].state,'Further screening');
assert.doesNotMatch(assessmentFit({...qualified,employees:'2100'})[1].body,/\$/);
for(const file of html){
  const contents=fs.readFileSync(file,'utf8');
  assert.ok(!contents.includes('Submission requires a configured secure endpoint.'));
  assert.ok(!contents.includes('66-second original explainer'));
  assert.ok(!contents.includes('capital-relay-preview.l1lbill.chatgpt.site'));
  assert.match(contents,/property="og:url" content="https:\/\/nuerev\.io\//);
  assert.match(contents,/property="og:image" content="https:\/\/nuerev\.io\/assets\/social-share.png"/);
  assert.match(contents,/Strategic connector, not a lender or direct provider\./);
  const nav=contents.match(/<nav class="navlinks"[\s\S]*?<\/nav>/)[0];
  assert.doesNotMatch(nav,/\/insights\//);
  assert.match(nav,/href="\/contact\/"/);
  assert.match(nav,/Book a Call/);
}
const homepage=fs.readFileSync('dist/index.html','utf8');
assert.match(homepage,/href="#opportunity-assessment">Start Free Assessment/);
assert.ok(homepage.includes('class="btn secondary " href="'+config.bookingUrl+'"'));
assert.ok(homepage.includes("Innovative solutions that strengthen your bottom line and support a healthier workforce."));
assert.ok(config.bookingUrl.startsWith("https://api.leadconnectorhq.com/widget/booking/"));
assert.equal((homepage.match(/class="pillar-card"/g)||[]).length,2);
assert.doesNotMatch(homepage,/Three areas of your business worth a closer look|Systems &amp; Workflows|Systems & WorkflowsAs NueRev expands/);
assert.equal((homepage.match(/class="process-number"/g)||[]).length,3);
assert.match(homepage,/Already serve B2B clients\? Add NueRev to your stack\./);
assert.ok(homepage.indexOf('recruit-section')<homepage.indexOf('dark closing'));
assert.doesNotMatch(homepage,/Industries we serve|Every industry has a different story|id="industry-tab-0"/);
assert.match(fs.readFileSync("dist/industries/index.html","utf8"),/Staffing and recruiting/);
assert.match(homepage,/Number of data sources \(optional\)<input name="sources" type="number"\s+min=/);
assert.match(homepage,/data-submit hidden disabled/);
assert.doesNotMatch(homepage,/data-form-booking/);
assert.ok(fs.existsSync('dist/assessment-fit.mjs'));
for(const slug of ['partner-application','solution-provider']){
  const h=fs.readFileSync('dist/'+slug+'/index.html','utf8');
  assert.doesNotMatch(h,/Form entries are not submitted|data-form-booking/);
  assert.match(h,/data-ghl-form/);
  assert.match(h,/Book a Call/);
}
console.log('PASS: conversion layout, real consultation fallback, optional source count, assessment screening and savings, canonical metadata, clean navigation.');

import {industryGuides} from './src/industry-guides.mjs';
assert.equal(Object.keys(industryGuides).length,12);
for(const [slug,g] of Object.entries(industryGuides)){
  const guide=fs.readFileSync('dist/industries/'+slug+'/index.html','utf8');
  assert.equal((guide.match(/class="guide-pain"/g)||[]).length,4);
  assert.equal((guide.match(/class="guide-path (revenue|savings)"/g)||[]).length,2);
  assert.equal((guide.match(/class="guide-question"/g)||[]).length,3);
  assert.ok(guide.includes('What to know before you start.'));
  assert.ok(guide.includes(g.pains[0][0].replaceAll('&','&amp;')));
  assert.match(guide,/href="\/contact\/\?industry=/);
  assert.match(guide,/href="\/assessment\/\?industry=/);
}
const contact=fs.readFileSync('dist/contact/index.html','utf8');
assert.match(contact,/data-form="contact"/);
assert.doesNotMatch(contact,/Form entries are not submitted|data-form-booking/);
assert.match(contact,/name="contact" type="text" required/);
assert.match(contact,/name="company" type="text" required/);
assert.match(contact,/name="email" type="email" required/);
assert.match(contact,/name="phone" type="tel"\s+autocomplete/);
assert.match(contact,/data-ghl-form/);
assert.doesNotMatch(contact,/Written inquiries will be available soon/);
assert.match(contact,/type="submit" class="btn" data-submit hidden disabled>Send inquiry/);
const benefitsHero=fs.readFileSync('dist/supplemental-benefits/index.html','utf8').match(/<section class="pagehero benefithero"[\s\S]*?<\/section>/)[0];
assert.match(benefitsHero,/class="panel benefit-summary-card"/);
assert.match(benefitsHero,/class="chart-small stable-savings-chart"/);
assert.doesNotMatch(benefitsHero,/class="[^"]*tilt/);
assert.match(benefitsHero,/\$73,600/);
console.log('PASS: expanded 12 guides, Contact navigation and transparent GHL-ready fallback, stable savings chart, two current opportunity pillars.');

// The shared chart has exactly one transformed surface and a static pointer wrapper.
for(const page of ['dist/index.html','dist/solutions/index.html','dist/supplemental-benefits/index.html']){
  const markup=fs.readFileSync(page,'utf8');
  assert.match(markup,/<div class="savings-tilt-stage" data-savings-tilt><div class="chart-small stable-savings-chart">/);
}
const tiltCSS=fs.readFileSync('dist/styles.css','utf8');
assert.match(tiltCSS,/\.savings-tilt-stage\.is-tilting \.stable-savings-chart\s*\{\s*transform:perspective\(1000px\) rotateX\(var\(--savings-rx,0deg\)\) rotateY\(var\(--savings-ry,0deg\)\)/);
assert.doesNotMatch(tiltCSS,/\.stable-savings-chart\{transform:none!important/);
assert.match(fs.readFileSync('dist/client.mjs','utf8'),/const bounds=stage\.getBoundingClientRect\(\)/);
console.log('PASS: one-layer savings hover, stable pointer coordinates and motion preferences.');

const {visibleVideoFraction}=await import('./src/video-autoplay.mjs');
const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
assert.equal(visibleVideoFraction(rect(0,0,390,800),390,500),1);
assert.equal(visibleVideoFraction(rect(0,250,390,800),390,500),.5);
assert.equal(visibleVideoFraction(rect(0,500,390,800),390,500),0);
for(const file of html){
 const markup=fs.readFileSync(file,'utf8');
 assert.match(markup,/href="\/styles\.css\?v=[a-f0-9]{12}"/);
 assert.match(markup,/src="\/client\.mjs\?v=[a-f0-9]{12}"/);
 for(const match of markup.matchAll(/<video\b[^>]*>/g)){
  assert.match(match[0],/\bdata-autoplay-audio\b/);
  assert.match(match[0],/\bplaysinline\b/);
  assert.match(match[0],/\bcontrols\b/);
  assert.match(match[0],match[0].includes('data-autoplay-early')?/preload="metadata"/:/preload="none"/);
  assert.doesNotMatch(match[0],/\bmuted\b/);
 }
}
assert.equal(fs.readFileSync('dist/video-autoplay.mjs','utf8'),fs.readFileSync('src/video-autoplay.mjs','utf8'));
console.log('PASS: audible-first inline videos, viewport-normalized mobile visibility, and cache-versioned assets.');

// Calibrated against displayed outcomes in the public reference screening UI.
// This is an independent, rounded approximation, not a recovered provider formula.
const {deskBands,ageBands,systemTypes,initialProfile,estimateDataOpportunity,compactUSD,cap}=await import('./src/data-estimator.mjs');
const systemCount=n=>systemTypes.slice(0,n).map(s=>s[0]);
const samples=[
 ['35-75','6-10',5,'$260K – $1.1M'],
 ['20-34','6-10',5,'$130K – $520K'],
 ['76-200','6-10',5,'$670K – $2.7M'],
 ['over200','6-10',5,'$1.2M – $4.8M'],
 ['35-75','3',5,'$130K – $530K'],
 ['35-75','4-5',5,'$160K – $660K'],
 ['35-75','over10',5,'$390K – $1.6M'],
 ['35-75','6-10',4,'$210K – $850K'],
 ['35-75','6-10',6,'$310K – $1.3M'],
 ['35-75','6-10',7,'$370K – $1.5M'],
 ['35-75','6-10',8,'$370K – $1.5M'],
 ['35-75','6-10',9,'$370K – $1.5M'],
 ['over200','over10',7,'$2.5M – $5M'],
 ['20-34','3',4,'$100K – $210K'],
];
for(const [desk,age,count,expected] of samples){
 const result=estimateDataOpportunity({...initialProfile,desk,age,systems:systemCount(count)});
 assert.equal(compactUSD(result.low)+' – '+compactUSD(result.high),expected);
}
for(const profile of [
 {...initialProfile,desk:'under20'},
 {...initialProfile,age:'under3'},
 {...initialProfile,systems:systemCount(3)},
 {...initialProfile,region:'other'},
 {...initialProfile,systems:Array(9).fill('email')},
]){
 const result=estimateDataOpportunity(profile);
 assert.equal(result.state,'screening');assert.equal(result.low,null);assert.equal(result.high,null);
}
assert.equal(estimateDataOpportunity({...initialProfile,desk:'under20',industry:'specialist'}).state,'specialist');
assert.equal(estimateDataOpportunity({...initialProfile,systems:systemCount(4)}).state,'additional');
for(const desk of deskBands.slice(1))for(const age of ageBands.slice(1)){
 let prev=null;
 for(let count=4;count<=9;count++){
  let result=estimateDataOpportunity({...initialProfile,desk:desk.id,age:age.id,systems:systemCount(count)});
  assert.ok(result.low>=100000&&result.high>=result.low&&result.high<=cap);
  if(prev)assert.ok(result.low>=prev.low&&result.high>=prev.high);
  prev=result;
 }
}
for(const file of html){
 const markup=fs.readFileSync(file,'utf8');
 assert.equal((markup.match(/data-data-estimator[ >]/g)||[]).length,Number(file==='dist/data-licensing/index.html'));
 if(file==='dist/data-licensing/index.html'){
  assert.match(markup,/id="data-value-calculator"/);
  assert.match(markup,/data-estimate-value aria-live="polite">\$260K – \$1\.1M/);
  assert.equal((markup.match(/name="system"/g)||[]).length,9);
  assert.match(markup,/Actual value may be \$0/);
 }
}
console.log('PASS: 14 observed benchmark ranges, screening rules, bounded and monotonic system multipliers, accessible data estimator on Data Licensing only.');

await import('./test-video-autoplay.mjs');


// Each actual lead form has its own pair of optional, affirmative SMS preferences.
const smsPages=['dist/index.html','dist/assessment/index.html','dist/contact/index.html','dist/partner-application/index.html','dist/solution-provider/index.html'];
for(const p of smsPages){
  const h=fs.readFileSync(p,'utf8');
  const inquiry=h.match(/<form[^>]*data-form="[^"]+"[\s\S]*?<\/form>/)?.[0];
  assert.ok(inquiry,p+' lead form');
  const block=inquiry.match(/<fieldset class="sms-consents">[\s\S]*?<\/fieldset>/)?.[0];
  assert.ok(block,p+' SMS consent fieldset');
  const choices=[...block.matchAll(/<input [^>]*type="checkbox"[^>]*>/g)].map(x=>x[0]);
  assert.equal(choices.length,2,p+' exactly two options');
  for(const field of ['sms_transactional_consent','sms_marketing_consent']){
    assert.equal(choices.filter(x=>x.includes('name="'+field+'"')).length,1);
  }
  for(const choice of choices)assert.doesNotMatch(choice,/\b(?:checked|required|disabled)\b/);
  assert.equal((block.match(/Legacy Builderz LLC/g)||[]).length,2);
  assert.equal((block.match(/Reply HELP for help or STOP to opt out/g)||[]).length,2);
  assert.match(inquiry,/<div class="form-legal-footer"><a href="\/privacy\/">Privacy Policy<\/a>.*<a href="\/terms\/">Terms &amp; Conditions<\/a><\/div><\/form>/);
  assert.match(inquiry,/name="phone"/);
  assert.doesNotMatch(inquiry,/name="consent"|ACI SOLUTIONS GROUP|Rich Reports/);
}
assert.match(fs.readFileSync('dist/privacy/index.html','utf8'),/No mobile information will be shared with third parties\/affiliates for marketing\/promotional purposes/);
for(const p of ['dist/privacy/index.html','dist/terms/index.html']){const h=fs.readFileSync(p,'utf8');assert.match(h,/Legacy Builderz LLC/);assert.match(h,/href="tel:\+19043528591"/);assert.doesNotMatch(h,/Draft for legal review|Verified privacy contact details/);}
assert.match(fs.readFileSync('dist/terms/index.html','utf8'),/Legacy Builderz LLC SMS program/);
assert.doesNotMatch(fs.readFileSync('dist/data-licensing/index.html','utf8'),/sms_marketing_consent/);
console.log('PASS: separate optional SMS checkboxes on all five lead-form locations; policy links and SMS disclosures; calculator remains unaffected.');
await import('./test-sms-consent.mjs');

// All five lead forms are accessible to the external tracker; calculators are not lead forms.
assert.ok(config.ghlExternalTrackingId.startsWith('tk_'));
const formNames=['nuerev-home-assessment','nuerev-assessment','nuerev-contact','nuerev-partner','nuerev-provider'];
for(let i=0;i<smsPages.length;i++){
  const html=fs.readFileSync(smsPages[i],'utf8');
  const f=html.match(/<form[^>]*data-ghl-form[\s\S]*?<\/form>/)?.[0];
  assert.ok(f,smsPages[i]);
  assert.match(f,/name="nuerev-[^"]+"/);
  assert.match(f,/name="email" type="email" required/);
  assert.match(f,/type="submit"/);
  assert.doesNotMatch(f,/data-form-booking|Form entries are not submitted/);
}
assert.doesNotMatch(fs.readFileSync('dist/data-licensing/index.html','utf8'),/data-ghl-form/);
await import('./test-ghl-tracking.mjs');

assert.match(fs.readFileSync('dist/terms/index.html','utf8'),/Age restriction \(18\+\):<\/strong> You must be at least 18 years of age/);
assert.match(fs.readFileSync('dist/client.mjs','utf8'),/Thank you for contacting NueRev\. We look forward to connecting with you\./);
console.log('PASS: Contact-specific confirmation and 18+ eligibility terms.');

const partnerHome=fs.readFileSync('dist/partners/index.html','utf8');
for(const name of ['Data Licensing Partnerships','Supplemental Benefits Partnerships','Independent payroll providers','Explore Both Solutions','Discuss a Strategic Partnership'])assert.ok(partnerHome.includes(name),name);
for(const program of ['Data%20Licensing','Supplemental%20Benefits','Both'])assert.ok(partnerHome.includes('/partner-application/?program='+program));
const partnerApp=fs.readFileSync('dist/partner-application/index.html','utf8');
assert.ok(partnerApp.includes('Independent Payroll Provider'));
assert.match(fs.readFileSync('dist/client.mjs','utf8'),/\['industry','objective','role','interest','employees','program'\]/);
console.log('PASS: two solution-based partner categories, both-program and strategic consultation routes, independent payroll role, preserved application prefill.');
