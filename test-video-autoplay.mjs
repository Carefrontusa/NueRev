import assert from 'node:assert/strict';
import {initVideoAutoplay,visibleVideoFraction} from './src/video-autoplay.mjs';

// Controlled mobile media-policy simulation. A trusted touch may reveal the
// video before RAF updates geometry. A real tap may also occur while play()
// is pending. Both must invoke audible play in the activating event stack.
const listeners=new Map(),frames=[];
let geometry={left:0,top:700,right:300,bottom:1100,width:300,height:400};
let allowSound=false,playCount=0,pauseCount=0;
const eventHub=new EventTarget(),button=new EventTarget();button.hidden=true;
class Player extends EventTarget {
  muted=true; volume=0; paused=true; ended=false;
  hasAttribute(name){return name==='data-autoplay-early';}
  parentElement={querySelector:()=>button};
  closest(name){assert.equal(name,'[data-phone-tilt]');return {getBoundingClientRect:()=>geometry};}
  getBoundingClientRect(){throw new Error('The moving video must not be used to measure viewport visibility');}
  play(){
    playCount++;
    assert.equal(this.muted,false,'scroll request must start with sound');
    if(!allowSound)return Promise.reject(new DOMException('A gesture is required','NotAllowedError'));
    this.paused=false;
    this.dispatchEvent(new Event('play'));
    this.dispatchEvent(new Event('playing'));
    return Promise.resolve();
  }
  pause(){pauseCount++;this.paused=true;this.dispatchEvent(new Event('pause'));}
}
const video=new Player();
const viewport={width:390,height:500,offsetLeft:0,offsetTop:15,addEventListener(){}};
const changes={
 window:{visualViewport:viewport},
 document:{hidden:false,body:{classList:{toggle(){}}},addEventListener:(name,fn)=>listeners.set(name,fn)},
 matchMedia:()=>({matches:true}),
 innerWidth:390,innerHeight:650,
 addEventListener:(name,fn)=>eventHub.addEventListener(name,fn),
 requestAnimationFrame:fn=>(frames.push(fn),frames.length)
};
const originals=new Map(Object.keys(changes).map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
for(const [key,value] of Object.entries(changes))Object.defineProperty(globalThis,key,{configurable:true,writable:true,value});
const flush=async()=>{while(frames.length)frames.shift()();await Promise.resolve();await Promise.resolve();};
try {
 assert.equal(visibleVideoFraction({left:0,top:100,width:300,height:400,right:300,bottom:500},390,500,0,200),.75);
 initVideoAutoplay([video],{matches:false,addEventListener(){}});
 await flush();assert.equal(playCount,0,'offscreen video must not play');
 geometry={left:0,top:430,right:300,bottom:830,width:300,height:400};
 eventHub.dispatchEvent(new Event('scroll'));await flush();
 assert.equal(playCount,1,'short video starts at 21% visibility, before normal threshold');
 assert.equal(video.volume,1,'initial volume is restored');
 assert.equal(button.hidden,false,'blocked autoplay displays a sound button');
 // Prominent blocked players retry just once before asking for a gesture.
 geometry={left:0,top:250,right:300,bottom:650,width:300,height:400};
 eventHub.dispatchEvent(new Event('scroll'));await flush();
 assert.equal(playCount,2);assert.equal(button.hidden,false);
 eventHub.dispatchEvent(new Event('scroll'));await flush();assert.equal(playCount,2);
 // User activation is delivered synchronously; no RAF or timer is needed.
 allowSound=true;
 listeners.get('touchend')({isTrusted:true,target:{closest:()=>null}});
 assert.equal(playCount,3,'touchend must retry immediately');await flush();
 assert.equal(video.paused,false);assert.equal(button.hidden,true);
 geometry={left:0,top:-500,right:300,bottom:-100,width:300,height:400};
 eventHub.dispatchEvent(new Event('scroll'));await flush();
 assert.equal(pauseCount,1);
 // A swipe enters viewport before the scroll animation frame; touchend must
 // measure current rect, not the stale active flag.
 geometry={left:0,top:250,right:300,bottom:650,width:300,height:400};
 listeners.get('touchend')({isTrusted:true,target:{closest:()=>null}});
 assert.equal(playCount,4);await flush();assert.equal(video.paused,false);
 // Preserve intentional user pauses until a direct play request.
 video.pause();
 listeners.get('click')({isTrusted:true,target:{closest:()=>null}});
 assert.equal(playCount,4);
} finally{
 for(const [key,descriptor] of originals)if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];
}
console.log('PASS: visual viewport, mobile scroll audible-first, blocked-policy fallback, gesture-stack retry, offscreen pause, and intentional pause.');
