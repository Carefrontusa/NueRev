import {initDataEstimator} from './data-estimator.mjs';
import {initVideoAutoplay} from './video-autoplay.mjs';
import {assessmentFit} from './assessment-fit.mjs';
import {createGhlTracker} from './ghl-tracking.mjs';
import {initAnalytics} from './analytics.mjs';
import {config,industries,dataTypes,benefits,roles,roleNotes,models} from './config.mjs';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const track=initAnalytics(config.analyticsId);
initDataEstimator($('[data-data-estimator]'));
const menu=$('.menubtn'),navLinks=$('.navlinks'),mobileNav=matchMedia('(max-width:850px)');
const closeMenu=(restoreFocus=false)=>{navLinks?.classList.remove('open');menu?.setAttribute('aria-expanded','false');$('.drop')?.removeAttribute('open');if(restoreFocus)menu?.focus();};
menu?.addEventListener('click',()=>{const v=navLinks.classList.toggle('open');menu.setAttribute('aria-expanded',String(v));if(!v)$('.drop')?.removeAttribute('open');});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navLinks?.classList.contains('open'))closeMenu(true);});
document.addEventListener('click',e=>{if(!e.target.closest('.drop'))$('.drop')?.removeAttribute('open');if(navLinks?.classList.contains('open')&&!e.target.closest('.nav'))closeMenu();});
navLinks?.addEventListener('click',e=>{if(mobileNav.matches&&e.target.closest('a[href]'))closeMenu();});
mobileNav.addEventListener('change',()=>closeMenu());
const toc=$('.insight-toc');if(toc&&matchMedia('(max-width:850px)').matches)toc.open=false;
const mobileConsult=$('[data-mobile-consult]');if(mobileConsult){
  const hero=$('.hero,.pagehero'),mobile=matchMedia('(max-width:850px)');
  const update=()=>{const isVisible=mobile.matches&&hero&&hero.getBoundingClientRect().bottom<80;mobileConsult.hidden=!isVisible;document.body.classList.toggle('mobile-consult-active',Boolean(isVisible));};
  addEventListener('scroll',update,{passive:true});mobile.addEventListener('change',update);update();
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a)return;
  const url=new URL(a.href,location.href);
  const paths={'/assessment/':'assessment','/contact/':'contact','/partner-application/':'partner_application','/consultation/':'consultation','/solution-provider/':'solution_provider'};
  const id=a.dataset.cta||(a.closest('.calc-results')?'calculator_consultation':url.origin===location.origin?paths[url.pathname]:'');
  if(id)track('cta_click',{cta:id});
  if(a.dataset.cta==='booking_outbound')track('booking_calendar_open');
});
const contactPreview=$('[data-contact-preview]');if(contactPreview){contactPreview.addEventListener('submit',e=>e.preventDefault());const p=new URLSearchParams(location.search);for(const key of ['industry','interest']){const field=contactPreview.elements[key];if(field&&p.has(key)&&Array.from(field.options).some(o=>o.value===p.get(key)))field.value=p.get(key);}}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduced&&matchMedia('(pointer:fine)').matches)$$('.tilt').forEach(el=>{el.addEventListener('pointermove',e=>{let q=el.getBoundingClientRect();el.style.transform='perspective(1100px) rotateY('+((e.clientX-q.left-q.width/2)/q.width*11)+'deg) rotateX('+(-(e.clientY-q.top-q.height/2)/q.height*11)+'deg)'});el.addEventListener('pointerleave',()=>el.style.transform='')});
// Track from the stable wrapper, not the transformed chart's moving bounds.
// This keeps the savings card responsive without nested 3D clipping.
const savingsMotion=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
$$('[data-savings-tilt]').forEach(stage=>{
  let frame=0,point=null;
  const reset=()=>{if(frame)cancelAnimationFrame(frame);frame=0;point=null;stage.classList.remove('is-tilting');stage.style.removeProperty('--savings-rx');stage.style.removeProperty('--savings-ry');};
  stage.addEventListener('pointermove',event=>{
    if(!savingsMotion.matches||event.pointerType==='touch')return;
    point={x:event.clientX,y:event.clientY};
    if(frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;if(!point)return;
      const bounds=stage.getBoundingClientRect();
      if(!bounds.width||!bounds.height)return;
      const clamp=n=>Math.max(-1,Math.min(1,n));
      const x=clamp((point.x-bounds.left-bounds.width/2)/(bounds.width/2));
      const y=clamp((point.y-bounds.top-bounds.height/2)/(bounds.height/2));
      stage.style.setProperty('--savings-rx',(-y*8).toFixed(2)+'deg');
      stage.style.setProperty('--savings-ry',(x*10).toFixed(2)+'deg');
      stage.classList.add('is-tilting');
    });
  },{passive:true});
  stage.addEventListener('pointerleave',reset);
  stage.addEventListener('pointercancel',reset);
  savingsMotion.addEventListener?.('change',reset);
});

// The phone moves inside a static pointer target, so it never jumps under
// the cursor or distorts viewport measurements for scroll-triggered playback.
$$('[data-phone-tilt]').forEach(stage=>{
  let frame=0,point=null;
  const reset=()=>{if(frame)cancelAnimationFrame(frame);frame=0;point=null;stage.classList.remove('is-tilting');stage.style.removeProperty('--phone-rx');stage.style.removeProperty('--phone-ry');};
  stage.addEventListener('pointermove',event=>{
    if(!savingsMotion.matches||event.pointerType==='touch')return;
    point={x:event.clientX,y:event.clientY};
    if(frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;if(!point)return;
      const bounds=stage.getBoundingClientRect();
      if(!bounds.width||!bounds.height)return;
      const clamp=n=>Math.max(-1,Math.min(1,n));
      const x=clamp((point.x-bounds.left-bounds.width/2)/(bounds.width/2));
      const y=clamp((point.y-bounds.top-bounds.height/2)/(bounds.height/2));
      stage.style.setProperty('--phone-rx',(-y*10).toFixed(2)+'deg');
      stage.style.setProperty('--phone-ry',(x*12).toFixed(2)+'deg');
      stage.classList.add('is-tilting');
    });
  },{passive:true});
  stage.addEventListener('pointerleave',reset);
  stage.addEventListener('pointercancel',reset);
  savingsMotion.addEventListener?.('change',reset);
});

const hero=$('.hero');if(hero&&!reduced&&matchMedia('(pointer:fine) and (min-width:851px)').matches){const orb=$('.orb-scene',hero);let pending=false;addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{orb.style.translate='0 '+Math.min(scrollY*.08,65)+'px';pending=false})}},{passive:true})}
const autoplayVideos=$$('[data-autoplay]');
autoplayVideos.forEach(v=>{
  const milestones=new Set();const video=v.classList.contains('phone-video')?'short':'long';
  v.addEventListener('timeupdate',()=>{if(!Number.isFinite(v.duration)||v.duration<=0)return;for(const pct of [25,50,75])if(v.currentTime/v.duration>=pct/100&&!milestones.has(pct)){milestones.add(pct);track('video_engagement',{video,milestone:String(pct)})}});
  v.addEventListener('ended',()=>{if(!milestones.has('complete')){milestones.add('complete');track('video_engagement',{video,milestone:'complete'})}});
});
initVideoAutoplay(autoplayVideos);
const activate=(buttons,idx,attr='aria-selected')=>buttons.forEach((b,i)=>{b.classList.toggle('active',i===idx);b.setAttribute(attr,String(i===idx))});
$$('[data-timeline]').forEach(el=>{let data=JSON.parse(decodeURIComponent(el.dataset.items)),buttons=$$('button',el);buttons.forEach((b,i)=>b.addEventListener('click',()=>{activate(buttons,i);$('.timeline-result',el).innerHTML='<h3>'+data[i][0]+'</h3><p>'+data[i][1]+'</p>'}))});
$$('[data-story]').forEach(el=>{let steps=$$('[data-step]',el),layers=$$('[data-layer]',el);let obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){let i=+e.target.dataset.step;steps.forEach((x,k)=>x.classList.toggle('active',i===k));layers.forEach((x,k)=>x.classList.toggle('active',i===k))}}),{rootMargin:'-30% 0px -30% 0px',threshold:0});steps.forEach(x=>obs.observe(x))});
const link=(label,url,secondary=false)=>'<a class="btn '+(secondary?'secondary':'')+'" href="'+url+'">'+label+'</a>';
$$('[data-industry]').forEach(el=>{
  const buttons=$$('.industry-menu [role="tab"]',el),menu=$('.industry-menu',el),panel=$('.industry-content',el);
  function set(i,focus=false){
    activate(buttons,i);buttons.forEach((b,j)=>b.tabIndex=j===i?0:-1);
    let x=industries[i];panel.setAttribute('aria-labelledby',buttons[i].id);
    panel.innerHTML='<span class="industry-symbol">'+x.icon+'</span><h3>'+x.name+'</h3><dl><div><dt>Business challenges</dt><dd>'+x.challenge+'</dd></div><div><dt>Existing resources</dt><dd>'+x.resources+'</dd></div><div><dt>Potential opportunities</dt><dd>'+x.opportunity+'</dd></div><div><dt>Potential solutions</dt><dd>'+(x.fit==='both'?'Data Licensing · Supplemental Benefits':x.fit==='data'?'Data Licensing':'Supplemental Benefits')+'</dd></div></dl><div class="buttons">'+link('Explore industry','/industries/'+x.slug+'/')+link('Assess Your Business','/assessment/?industry='+encodeURIComponent(x.name),true)+'</div>';
    if(focus){buttons[i].focus({preventScroll:true});if(menu.scrollWidth>menu.clientWidth){const offset=buttons[i].getBoundingClientRect().left-menu.getBoundingClientRect().left;menu.scrollTo({left:menu.scrollLeft+offset-menu.clientWidth/2+buttons[i].clientWidth/2,behavior:reduced?'auto':'smooth'});}}
  }
  buttons.forEach((b,i)=>{b.addEventListener('click',()=>set(i));b.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight'||e.key==='ArrowDown')next=(i+1)%buttons.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=(i+buttons.length-1)%buttons.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=buttons.length-1;else return;e.preventDefault();set(next,true);});});
  set(0);
});
$$('[data-data-explorer]').forEach(el=>{let buttons=$$('button',el);function set(i){activate(buttons,i,'aria-pressed');$('[data-data-title]',el).textContent=dataTypes[i][0];$('[data-data-note]',el).textContent=dataTypes[i][1];$$('[data-line]',el).forEach((l,j)=>{l.style.opacity=j===i?'1':'.25';l.style.stroke=j===i?'#a7f5c6':'#5283c3';l.style.strokeWidth=j===i?'4':'1.5'});$$('[data-node]',el).forEach((l,j)=>l.setAttribute('fill',j===i?'#a7f5c6':'#78abc9'))}buttons.forEach((b,i)=>b.addEventListener('click',()=>set(i)));set(0)});
$$('[data-qual]').forEach(el=>{let cs=$$('input',el);cs.forEach(c=>c.addEventListener('change',()=>{let n=cs.filter(c=>c.checked).length;$('.check-result',el).textContent=n===4?'Your answers suggest a preliminary review may be worthwhile. No eligibility or buyer match is guaranteed.':n+' of 4 preliminary considerations selected. Specialized businesses may still merit a discussion.'}))});
let privacyNotes=[['Ownership','Understand underlying rights and contracts before presenting any information. A license typically grants defined use rights rather than ownership.'],['Permitted use','Scope, exclusivity, purposes and restrictions are negotiated and documented in an executed agreement.'],['Legal review','Privacy, confidentiality, privilege, intellectual property and contractual rights require review. Anonymization does not automatically establish lawful licensing.'],['Approved transfer','The seller reviews and approves the offer. Authorized data is transferred directly to the approved buyer under the agreement; no confidential files are requested here.']];
$$('[data-privacy]').forEach(el=>{let b=$$('button',el);b.forEach((x,i)=>x.addEventListener('click',()=>{activate(b,i);$('[data-privacy-note]').innerHTML='<h3>'+privacyNotes[i][0]+'</h3><p>'+privacyNotes[i][1]+'</p>'}))});
const annual=n=>n*config.calculator.eligibility*config.calculator.savings;
$$('[data-calculator]').forEach(el=>{let nr=$('#employees',el),range=$('.range',el),buttons=$$('[data-n]',el),chart=$$('.calc-chart>div',el);function set(n){n=Math.min(2000,Math.max(25,Math.round(n/5)*5));nr.value=n;range.value=n;let a=annual(n);$('.calc-annual',el).value=money(a);$('[data-month]',el).textContent=money(a/12);$('[data-quarter]',el).textContent=money(a/4);buttons.forEach(b=>b.classList.toggle('active',+b.dataset.n===n));chart.forEach((c,i)=>{c.style.height=((i+1)/12*(18+82*Math.sqrt(n/2000)))+'%';c.title='Month '+(i+1)+': '+money(a*(i+1)/12)});$('.calc-results .btn',el).href='/contact/?interest=Supplemental%20Benefits&employees='+n}range.addEventListener('input',()=>set(+range.value));range.addEventListener('change',()=>track('calculator_interaction',{method:'slider'}));nr.addEventListener('input',()=>{let v=+nr.value;if(v>=25&&v<=2000&&v%5===0)set(v)});nr.addEventListener('change',()=>{set(+nr.value||100);track('calculator_interaction',{method:'manual'})});buttons.forEach(b=>b.addEventListener('click',()=>{set(+b.dataset.n);track('calculator_interaction',{method:'preset'})}));set(100)});
$$('[data-phone]').forEach(el=>{
  const buttons=$$('.phone-grid button',el),sections=$$('.benefit-detail',el),compact=matchMedia('(max-width:850px)');
  let selectionLock=0;
  function set(i,scroll=false){
    if(scroll)selectionLock=Date.now()+1800;
    activate(buttons,i,'aria-pressed');sections.forEach((x,j)=>x.classList.toggle('active',i===j));
    $('.phone-note',el).textContent='Selected: '+benefits[i][0];
    if(scroll&&!compact.matches)sections[i].scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});
  }
  buttons.forEach((b,i)=>{b.setAttribute('aria-controls','benefit-detail-'+i);sections[i].id='benefit-detail-'+i;b.addEventListener('click',()=>set(i,true));});
  sections.forEach((x,i)=>$('button',x).addEventListener('click',()=>set(i)));
  let ob=new IntersectionObserver(es=>es.forEach(e=>{if(!compact.matches&&e.isIntersecting&&Date.now()>selectionLock)set(+e.target.dataset.step)}),{rootMargin:'-35% 0px -35% 0px'});
  sections.forEach(s=>ob.observe(s));set(0);
});
for(const type of ['benefit','model']){let filter=$('[data-'+type+'-filter]');if(!filter)continue;let bs=$$('button',filter);let rows=$$('tr[data-fit]',filter.nextElementSibling);bs.forEach((b,i)=>b.addEventListener('click',()=>{activate(bs,i,'aria-pressed');let fit=b.dataset.fit;rows.forEach(r=>r.hidden=!(fit==='all'||fit==='both'||r.dataset.fit===fit))}))}
$$('[data-role]').forEach(el=>{let bs=$$('button',el);bs.forEach((b,i)=>b.addEventListener('click',()=>{activate(bs,i,'aria-pressed');$('.industry-content',el).innerHTML='<span class="industry-symbol">◎</span><h3>'+roles[i]+'</h3><dl><dt>How you could participate</dt><dd>'+roleNotes[i][0]+'</dd><dt>Potential client profile</dt><dd>'+roleNotes[i][1]+'</dd><dt>Solution pathways</dt><dd>Data Licensing · Supplemental Benefits (subject to approval).</dd></dl><div class="buttons">'+link('Apply to Partner','/partner-application/?role='+encodeURIComponent(roles[i]))+'</div>'}))});
$$('[data-dashboard]').forEach(el=>{const views=[['Partner overview','Explore planned program and tracking features.',['Data Licensing','Supplemental Benefits','Opportunity tracking']],['Programs','Review the currently offered programs.',['Data Licensing','Supplemental Benefits']],['Referrals','Conceptual referral intake. No actual referrals submitted.',['Business profile','Program selection','Introducer details']],['Opportunities','Conceptual opportunity pipeline.',['Discovery','Provider review','Decision']],['Training','Planned program-specific onboarding resources.',['Program overview','Qualification training','Compliance guidance']],['Marketing','Planned approved collateral library.',['Program collateral','Outreach resources']],['Team','Potential team-management features subject to approval.',['Team roles','Program approvals']],['Notifications','Conceptual activity updates.',['Opportunity updates','Training reminders']]];let bs=$$('.dash-nav button',el);bs.forEach((b,i)=>b.addEventListener('click',()=>{activate(bs,i,'aria-pressed');$('[data-dash-title]',el).textContent=views[i][0];$('[data-dash-desc]',el).textContent=views[i][1];$('[data-dash-rows]',el).innerHTML=views[i][2].map(x=>'<div class="dash-row">'+x+'<small>Concept</small></div>').join('')}));$('[data-login]',el).addEventListener('click',()=>{if(config.partnerLoginUrl)location.href=config.partnerLoginUrl;else $('[data-login-status]',el).textContent='Partner login has not been configured yet.'})});
let filters=$('[data-article-filter]');if(filters){let bs=$$('button',filters);bs.forEach((b,i)=>b.addEventListener('click',()=>{activate(bs,i,'aria-pressed');$$('article[data-category]').forEach(c=>c.hidden=!(b.dataset.category==='all'||c.dataset.category===b.dataset.category))}))}
const params=new URLSearchParams(location.search);const attribution={};for(let k of ['ref','utm_source','utm_medium','utm_campaign','utm_term','utm_content','solution'])if(params.get(k))attribution[k]=params.get(k).slice(0,200);try{let prev=JSON.parse(sessionStorage.getItem('cr_attribution')||'{}');Object.assign(prev,attribution);sessionStorage.setItem('cr_attribution',JSON.stringify(prev));Object.assign(attribution,prev)}catch{}
const ghlTracker=createGhlTracker({id:config.endpoint?'':config.ghlExternalTrackingId});
// Load HighLevel when an inquiry form is available, before a visitor reaches
// its final step. This gives the external tracker time to discover the actual
// named HTML form while keeping non-inquiry pages and previews untracked.
if($('[data-ghl-form]'))ghlTracker.ensure();
$$('[data-form]').forEach(form=>{let steps=$$('.form-step',form),index=0,back=$('[data-back]',form),next=$('[data-next]',form),submit=$('[data-submit]',form),status=$('[data-status]',form),kind=form.dataset.form;const external=form.hasAttribute('data-ghl-form');let busy=false;let started=false;function markStarted(){if(!started){started=true;track('form_start',{form_kind:kind})}}form.addEventListener('input',markStarted);if(kind==='assessment'&&params.get('solution')==='data-licensing'&&!params.get('objective'))form.elements.objective.value='Generate additional revenue';for(let k of ['industry','objective','role','interest','employees','program']){let f=form.elements[k];if(f&&params.get(k)&&(!f.options||Array.from(f.options).some(o=>o.value===params.get(k))))f.value=params.get(k)}
function contactExtra(){let extra=$('[data-contact-extra]',form);if(!extra)return;let v=form.elements.interest.value;extra.innerHTML=v==='Supplemental Benefits'?'<label class="field">W-2 employees<input name="employees" type="number" min="0" max="100000" value="'+(Number(params.get('employees'))||'')+'"></label>':v==='Data Licensing'?'<label class="field">Desk-based employees<input name="desk" type="number" min="0" max="100000"></label>':v==='Become a Partner'?'<p class="fine">For detailed participation: <a href="/partner-application/">Partner Application</a></p>':v==='Become a Solution Provider'?'<p class="fine">For detailed proposals: <a href="/solution-provider/">Solution Provider Inquiry</a></p>':''}form.elements.interest?.addEventListener('change',contactExtra);contactExtra();
function fit(){
  let result=$('[data-fit-summary]',form);if(!result)return;
  const f=form.elements, values=Object.fromEntries(new FormData(form));
  const results=assessmentFit(values);
  result.replaceChildren();
  const caption=document.createElement('p');caption.className='result-kicker';caption.textContent='Based on your business profile';result.append(caption);
  for(const item of results){
    const card=document.createElement('div');card.className='fit-item';
    const heading=document.createElement('div');heading.className='fit-item-head';
    const title=document.createElement('strong');title.textContent=item.title;
    const state=document.createElement('span');state.className=item.state==='Worth a review'?'fit-state promising':'fit-state';state.textContent=item.state;
    const body=document.createElement('p');body.textContent=item.body;
    heading.append(title,state);card.append(heading,body);result.append(card);
  }
  const note=document.createElement('p');note.className='fine fit-disclaimer';note.textContent='Preliminary indications only. Provider review is required; eligibility, outcomes and savings are not guaranteed.';result.append(note);
}
function show(moveFocus=false){
  const final=index===steps.length-1;
  const review=external&&final&&steps.length>1;
  // Reveal previous answers at the final step: HighLevel can read all live
  // named fields, including the email/phone from earlier steps.
  steps.forEach((s,i)=>s.hidden=i!==index&&!review);
  form.classList.toggle('ghl-final-review',review);
  form.noValidate=!(external&&final);
  syncGhlValidity();
  back.hidden=index===0;next.hidden=final;submit.hidden=!(config.endpoint||external)||!final;
  const booking=$('[data-form-booking]',form);if(booking)booking.hidden=!final;
  if(external){
    submit.disabled=!final||busy||['idle','loading'].includes(ghlTracker.getState());
    if(final)ghlTracker.ensure().then(state=>{
      if(index!==steps.length-1||busy)return;
      submit.disabled=false;
      if(state==='failed')status.textContent='Unable to connect to our inquiry system. Please reload or call +1 904-352-8591.';
    });
  }else if(config.endpoint)submit.disabled=busy||!final;
  $('[data-step-label]',form).textContent='Step '+(index+1)+' of '+steps.length;
  $('.meter span',form).style.width=(index+1)/steps.length*100+'%';
  status.textContent='';fit();
  if(moveFocus){
    const heading=steps[index].querySelector('h2');
    heading.setAttribute('tabindex','-1');
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:'center',behavior:reduced?'auto':'smooth'});
  }
}
const phoneField=form.elements.phone,phoneRequired=Boolean(phoneField?.required);
function syncGhlValidity(){
  if(!external)return;
  const opted=form.elements.sms_transactional_consent?.checked||form.elements.sms_marketing_consent?.checked;
  if(phoneField){phoneField.required=phoneRequired||Boolean(opted);phoneField.setCustomValidity(opted&&phoneField.value.replace(/\D/g,'').length<7?'Enter a valid phone number for SMS consent or uncheck both choices.':'');}
  const desk=form.elements.desk,workers=form.elements.employees;
  if(desk&&workers)desk.setCustomValidity(desk.value!==''&&workers.value!==''&&+desk.value>+workers.value?'Desk-based employees cannot exceed total W-2 employees.':'');
}
form.addEventListener('input',syncGhlValidity);
form.addEventListener('change',syncGhlValidity);
// Suppress implicit Enter submissions on intermediate steps; Continue remains
// the only action until the final review is visible.
form.addEventListener('keydown',event=>{
  if(external&&index<steps.length-1&&event.key==='Enter'&&event.target.matches('input:not([type="radio"]):not([type="checkbox"])')){event.preventDefault();advance();}
});
function valid(){
  let fields=external&&index===steps.length-1?steps.flatMap(s=>$$('input,select,textarea',s)):$$('input,select,textarea',steps[index]);
  for(let f of fields){if(!f.checkValidity()){f.reportValidity();f.focus();return false}}
  if(index===steps.length-1&&(form.elements.sms_transactional_consent?.checked||form.elements.sms_marketing_consent?.checked)){
    const phone=form.elements.phone;
    if(!phone||!(/^[+0-9() .-]{7,24}$/).test(phone.value)||phone.value.replace(/\D/g,'').length<7){
      status.textContent='Enter a valid phone number to receive texts, or leave both text preferences unchecked.';
      phone?.focus();return false;
    }
  }
  if(kind==='assessment'&&steps[index].querySelector('[name="desk"]')&&+form.elements.desk.value>+form.elements.employees.value){
    status.textContent='Desk-based employee count cannot exceed the total W-2 employee count.';
    form.elements.desk.focus();return false;
  }
  return true;
}
function advance(){
  if(index>=steps.length-1||!valid())return;
  markStarted();track('form_step_complete',{form_kind:kind,step:index+1});
  index++;show(true);
}
back.addEventListener('click',()=>{if(index>0){index--;show(true)}});
next.addEventListener('click',advance);
// The same assessment is embedded on Home and hosted at /assessment/.
// Selecting an objective advances the current form; it never changes the URL.
if(kind==='assessment'){
  $$('input[name="objective"]',form).forEach(radio=>{
    radio.addEventListener('click',()=>{if(index===0&&radio.checked)advance()});
  });
}
let inquirySignature='',inquiryId='';
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(index<steps.length-1){e.stopImmediatePropagation();advance();return}
  if(busy||!valid()||form.elements.website_confirm.value){e.stopImmediatePropagation();return;}
  if(external){
    const state=ghlTracker.getState();
    if(state!=='ready'){
      e.stopImmediatePropagation();
      status.textContent=state==='preview'?(kind==='contact'?'Thank you for your interest. To send your inquiry, please visit NueRev.io.':'This is the website preview. Inquiries are sent from the secure live NueRev.io site.'):'Unable to connect. Please reload this page or call +1 904-352-8591.';
      return;
    }
    // Let the genuine, validated submit event bubble to HighLevel. Do not
    // clear the fields, redirect, or claim confirmed delivery; its external
    // tracking snippet does not expose a documented receipt callback.
    busy=true;
    track('form_submit_attempt',{form_kind:kind});
    queueMicrotask(()=>{submit.disabled=true;status.textContent=kind==='contact'?'Thank you for contacting NueRev. We look forward to connecting with you.':'Thank you for reaching out. Your submission has been initiated. If you do not hear back, call +1 904-352-8591.';});
    return;
  }
  if(!config.endpoint)return;track('form_submit_attempt',{form_kind:kind});let values=Object.fromEntries(new FormData(form));delete values.website_confirm;values.formName=form.getAttribute('name');const hasPhone=/^[+0-9() .-]{7,24}$/.test(String(values.phone||''))&&String(values.phone||'').replace(/\D/g,'').length>=7;values.sms_transactional_consent=hasPhone&&form.elements.sms_transactional_consent?.checked===true;values.sms_marketing_consent=hasPhone&&form.elements.sms_marketing_consent?.checked===true;values.attribution=attribution;values.website_confirm='';values.leadSource=attribution.utm_source||'direct';values.selectedSolution=attribution.solution||values.interest||values.program||'';const signature=JSON.stringify(values);if(inquirySignature!==signature){inquirySignature=signature;inquiryId=crypto.randomUUID();}values.submissionId=inquiryId;if(!config.endpoint){track('form_submission_failed',{form_kind:kind,reason:'not_configured'});status.textContent='Online inquiry submission is not available. Please book a consultation instead.';return}busy=true;submit.disabled=true;status.textContent='Submitting securely…';try{let result=await fetch(config.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values)});if(!result.ok)throw Error('Submission rejected');let data=await result.json();if(data.accepted!==true)throw Error('Submission not confirmed');track('generate_lead',{form_kind:kind});status.textContent=kind==='contact'?'Thank you for contacting NueRev. We look forward to connecting with you.':'Inquiry received. Thank you.';submit.hidden=true;}catch{track('form_submission_failed',{form_kind:kind,reason:'request_failed'});status.textContent='We could not confirm receipt. Please try again later.';submit.disabled=false}finally{busy=false}});show()});
