// Public HighLevel external form tracking. No private API credentials belong in browser code.
export const GHL_TRACKING_SRC='https://link.msgsndr.com/js/external-tracking.js';
const productionHosts=new Set(['nuerev.io','www.nuerev.io','nuerev.netlify.app']);
export function isGhlProduction(location){
  return location?.protocol==='https:'&&productionHosts.has(location.hostname);
}
export function createGhlTracker({id,document:doc=globalThis.document,location:loc=globalThis.location,timeoutMs=10000}){
  let state=!id?'unconfigured':isGhlProduction(loc)?'idle':'preview';
  let pending;
  const getState=()=>state;
  function ensure(){
    if(state!=='idle')return pending||Promise.resolve(state);
    state='loading';
    pending=new Promise(resolve=>{
      let settled=false;
      const script=doc.createElement('script');
      script.src=GHL_TRACKING_SRC;
      script.async=true;
      script.setAttribute('data-tracking-id',id);
      script.id='nuerev-ghl-tracking';
      let timer;
      const finish=next=>{
        if(settled)return;settled=true;clearTimeout(timer);
        state=next;
        // Do not claim receipt when the script cannot load.
        if(next==='failed')script.remove();
        resolve(state);
      };
      script.addEventListener('load',()=>finish('ready'),{once:true});
      script.addEventListener('error',()=>finish('failed'),{once:true});
      timer=setTimeout(()=>finish('failed'),timeoutMs);
      doc.body.appendChild(script);
    });
    return pending;
  }
  return {getState,ensure};
}
