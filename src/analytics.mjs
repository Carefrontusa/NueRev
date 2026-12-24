// Explicit event allowlist: never include form contents, exact employee counts, URL
// query strings, personal contact details, or external booking URLs in event payloads.
const formKinds=new Set(['assessment','contact','partner','provider']);
const ctas=new Set(['mobile_consultation','hero_consultation','booking_outbound','assessment','contact','partner_application','consultation','solution_provider','calculator_consultation']);
const validPaths=/^\/(?:[a-z0-9-]+\/)*$/;
export const validMeasurementId=id=>/^G-[A-Z0-9]{6,20}$/.test(id||'');
export function eventPayload(name,values={}){
  switch(name){
    case 'cta_click': return ctas.has(values.cta)?{cta:values.cta}:null;
    case 'booking_calendar_open': return {};
    case 'calculator_interaction': return ['preset','slider','manual'].includes(values.method)?{method:values.method}:null;
    case 'form_start': case 'form_submit_attempt': case 'generate_lead':
      return formKinds.has(values.form_kind)?{form_kind:values.form_kind}:null;
    case 'form_step_complete':
      return formKinds.has(values.form_kind)&&Number.isInteger(values.step)&&values.step>=1&&values.step<=4?{form_kind:values.form_kind,step:values.step}:null;
    case 'form_submission_failed':
      return formKinds.has(values.form_kind)&&['not_configured','request_failed'].includes(values.reason)?{form_kind:values.form_kind,reason:values.reason}:null;
    case 'video_engagement': return ['short','long'].includes(values.video)&&['25','50','75','complete'].includes(values.milestone)?{video:values.video,milestone:values.milestone}:null;
    default:return null;
  }
}
const choiceKey='nuerev_analytics_choice_v1';
export function initAnalytics(id){
  const enabled=validMeasurementId(id);
  let choice=null,loaded=false;
  const panel=document.querySelector('[data-analytics-consent]');
  const settings=document.querySelector('[data-analytics-settings-group]');
  function safePageLocation(){
    return location.origin+(validPaths.test(location.pathname)?location.pathname:'/');
  }
  function cleanPageReferrer(){
    try{const u=new URL(document.referrer);return u.origin+(u.origin===location.origin&&validPaths.test(u.pathname)?u.pathname:'/')}catch{return ''}
  }
  function gtag(){window.dataLayer=window.dataLayer||[];window.dataLayer.push(arguments)}
  function activate(){
    if(!enabled||choice!=='accepted'||loaded)return;
    loaded=true;window['ga-disable-'+id]=false;
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js',new Date());
    gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:safePageLocation(),page_referrer:cleanPageReferrer()});
    gtag('event','page_view',{page_location:safePageLocation(),page_referrer:cleanPageReferrer(),page_title:document.title});
    const script=document.createElement('script');
    script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.appendChild(script);
  }
  if(enabled){
    try{choice=localStorage.getItem(choiceKey)}catch{}
    settings.hidden=false;
    document.querySelector('[data-analytics-settings]')?.addEventListener('click',()=>{panel.hidden=false;panel.querySelector('button')?.focus()});
    panel.querySelectorAll('[data-consent]').forEach(b=>b.addEventListener('click',()=>{
      choice=b.dataset.consent;try{localStorage.setItem(choiceKey,choice)}catch{}
      if(choice==='accepted'){
        if(loaded){window['ga-disable-'+id]=false;gtag('consent','update',{analytics_storage:'granted'})}
        else activate();
      }else if(loaded){
        window['ga-disable-'+id]=true;
        gtag('consent','update',{analytics_storage:'denied'});
        // Stop the already-loaded measurement tag on this page. Cookie cleanup is
        // limited to first-party GA cookies; the choice persists across pages.
        for(const cookie of document.cookie.split(';')){
          const name=cookie.split('=')[0].trim();
          if(/^_ga(?:_|$)/.test(name)){
            document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax';
            document.cookie=name+'=; Max-Age=0; Path=/; Domain='+location.hostname+'; SameSite=Lax';
          }
        }
      }
      panel.hidden=true;
    }));
    if(choice==='accepted')activate();else if(choice!=='declined')panel.hidden=false;
  }
  // Local event hook is ephemeral; analytics transmission solely after opt-in
  // and a real measurement ID. It never writes event data into browser storage.
  return (name,values={})=>{
    const payload=eventPayload(name,values);
    if(payload===null)return;
    const detail={event:name,page_path:validPaths.test(location.pathname)?location.pathname:'/',...payload};
    window.dispatchEvent(new CustomEvent('nuerev:analytics',{detail}));
    if(enabled&&choice==='accepted'&&loaded)gtag('event',name,{...payload,page_location:safePageLocation(),page_referrer:cleanPageReferrer()});
  };
}
