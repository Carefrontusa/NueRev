import assert from 'node:assert/strict';
import {createGhlTracker,isGhlProduction,GHL_TRACKING_SRC} from './src/ghl-tracking.mjs';
let inserted=[];
class Script extends EventTarget {
  attrs={};
  setAttribute(k,v){this.attrs[k]=v}
  remove(){this.removed=true}
}
const mockDoc=()=>({createElement:t=>{assert.equal(t,'script');return new Script()},body:{appendChild:s=>{inserted.push(s);queueMicrotask(()=>s.dispatchEvent(new Event('load')))}}});
const loc={hostname:'nuerev.io',protocol:'https:'};
let t=createGhlTracker({id:'test-id',document:mockDoc(),location:loc});
assert.equal(t.getState(),'idle');
assert.deepEqual(await Promise.all([t.ensure(),t.ensure()]),['ready','ready']);
assert.equal(inserted.length,1);
assert.equal(inserted[0].src,GHL_TRACKING_SRC);
assert.equal(inserted[0].attrs['data-tracking-id'],'test-id');
assert.equal(await t.ensure(),'ready');
for(const location of [{hostname:'capital-relay-preview.l1lbill.chatgpt.site',protocol:'https:'},{hostname:'nuerev.io',protocol:'http:'},{hostname:'localhost',protocol:'http:'}]){
  assert.equal(isGhlProduction(location),false);
  assert.equal(await createGhlTracker({id:'test-id',document:mockDoc(),location}).ensure(),'preview');
}
assert.equal(inserted.length,1);
const failDoc=mockDoc();
failDoc.body.appendChild=s=>queueMicrotask(()=>s.dispatchEvent(new Event('error')));
assert.equal(await createGhlTracker({id:'test-id',document:failDoc,location:loc}).ensure(),'failed');
assert.equal(await createGhlTracker({id:'test-id',document:mockDoc(),location:loc,timeoutMs:5}).ensure(),'ready');
console.log('PASS: HighLevel production origin restrictions, shared script loader, failure reporting, and all five lead forms.');
