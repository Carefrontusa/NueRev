import assert from 'node:assert/strict';
import {initVideoAutoplay,visibleVideoFraction} from './src/video-autoplay.mjs';
const listeners=new Map(),frames=[],eventHub=new EventTarget();
let allowSound=false;
const rect=(top)=>({left:0,top,width:300,height:400,right:300,bottom:top+400});
class Player extends EventTarget {
  muted=false;volume=1;paused=true;ended=false;currentTime=0;duration=67;
  playCount=0;pauseCount=0;audibleAttempts=0;
  constructor(top){super();this.geometry=rect(top);this.button=new EventTarget();this.button.hidden=true;this.parentElement={querySelector:()=>this.button}}
  closest(name){assert.equal(name,'[data-phone-tilt]');return {getBoundingClientRect:()=>this.geometry};}
  play(){
    this.playCount++;
    if(!this.muted){this.audibleAttempts++;if(!allowSound)return Promise.reject(new DOMException('A gesture is required','NotAllowedError'));}
    if(this.ended){this.ended=false;this.currentTime=0;}
    if(this.paused){this.paused=false;this.dispatchEvent(new Event('play'));}
    this.dispatchEvent(new Event('playing'));return Promise.resolve();
  }
  pause(){if(this.paused)return;this.pauseCount++;this.paused=true;this.dispatchEvent(new Event('pause'));}
  complete(){this.ended=true;this.paused=true;this.currentTime=this.duration;this.dispatchEvent(new Event('ended'))}
}
const video=new Player(700),other=new Player(1500);
const viewport={width:390,height:500,offsetLeft:0,offsetTop:15,addEventListener(){}};
const changes={
 window:{visualViewport:viewport},document:{hidden:false,body:{classList:{toggle(){}}},addEventListener:(name,fn)=>listeners.set(name,fn)},
 matchMedia:()=>({matches:false}),innerWidth:390,innerHeight:650,
 addEventListener:(name,fn)=>eventHub.addEventListener(name,fn),
 requestAnimationFrame:fn=>(frames.push(fn),frames.length)
};
const originals=new Map(Object.keys(changes).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
for(const [k,v] of Object.entries(changes))Object.defineProperty(globalThis,k,{configurable:true,writable:true,value:v});
const flush=async()=>{for(let i=0;i<8;i++){while(frames.length)frames.shift()();await Promise.resolve();}};
const scroll=async()=>{eventHub.dispatchEvent(new Event('scroll'));await flush()};
const touch=()=>listeners.get('touchend')({isTrusted:true,target:{closest:()=>null}});
try{
 assert.equal(visibleVideoFraction(rect(100),390,500,0,200),.75);
 initVideoAutoplay([video,other],{matches:false,addEventListener(){}});
 await flush();assert.equal(video.playCount,0);
 video.geometry=rect(330);await scroll();assert.equal(video.playCount,0,'less than 60% does not autoplay');
 video.geometry=rect(265);await scroll();assert.equal(video.audibleAttempts,1,'audible-first at 60%+');
 assert.equal(video.playCount,2,'blocked audible playback falls back to muted');
 assert.equal(video.muted,true);assert.equal(video.paused,false);assert.equal(video.button.hidden,false);
 allowSound=true;touch();assert.equal(video.audibleAttempts,2,'trusted gesture retries audible playback immediately');await flush();
 assert.equal(video.muted,false);assert.equal(video.button.hidden,true);
 video.currentTime=21;video.geometry=rect(-500);await scroll();assert.equal(video.paused,true);assert.equal(video.currentTime,21);
 video.geometry=rect(130);await scroll();assert.equal(video.paused,false);assert.equal(video.currentTime,21);
 video.muted=true;video.dispatchEvent(new Event('volumechange'));video.geometry=rect(-500);await scroll();video.geometry=rect(130);await scroll();
 assert.equal(video.muted,true,'manual mute survives reentry');let before=video.audibleAttempts;touch();await flush();assert.equal(video.audibleAttempts,before);
 video.pause();video.geometry=rect(-500);await scroll();video.geometry=rect(130);await scroll();assert.equal(video.paused,true,'manual pause survives reentry');
 video.muted=false;await video.play();await flush();video.complete();
 video.geometry=rect(-500);await scroll();video.geometry=rect(130);await scroll();assert.equal(video.ended,true,'completion never restarts');
 video.geometry=rect(-500);other.geometry=rect(125);await scroll();assert.equal(other.paused,false);
 video.geometry=rect(130);other.geometry=rect(230);await scroll();assert.equal(video.paused,true,'completed video cannot compete for playback');
 // A manual play request on the visible first video pauses the second one.
 await video.play();await flush();assert.equal(other.paused,true);
}finally{for(const [k,d] of originals)if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];}
console.log('PASS: 60% viewport entry, audible attempt, muted fallback, gesture retry, pause/resume position, manual mute/pause, completion, one active player.');
