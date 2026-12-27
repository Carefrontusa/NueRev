// Audible-first, scroll-aware inline playback. Browser media settings are
// respected; muted playback is the fallback, not an attempt to bypass them.
export function visibleVideoFraction(rect, viewportWidth, viewportHeight, left=0, top=0) {
  const width=Math.max(0,Math.min(rect.right,left+viewportWidth)-Math.max(rect.left,left));
  const height=Math.max(0,Math.min(rect.bottom,top+viewportHeight)-Math.max(rect.top,top));
  const possible=Math.min(rect.width,viewportWidth)*Math.min(rect.height,viewportHeight);
  return possible>0?width*height/possible:0;
}
export function initVideoAutoplay(videos, motion=matchMedia('(prefers-reduced-motion: reduce)')) {
  if(!videos.length)return;
  const players=videos.map(video=>({
    video, visibilityTarget:video.closest?.('[data-phone-tilt]')||video,
    button:video.parentElement.querySelector('[data-video-sound]'),
    fraction:0,active:false,manualPause:false,completed:video.ended,
    fallback:false,manualMute:video.muted,pending:0,generation:0,
    scriptPause:false,gestureTried:false
  }));
  let frame=0;
  const show=(p,visible)=>{if(p.button)p.button.hidden=!visible;};
  function pause(p) {
    ++p.generation;p.pending=0;p.gestureTried=false;show(p,false);
    if(!p.video.paused){p.scriptPause=true;p.video.pause();}
  }
  function stopOtherPlayers(p){
    for(const other of players)if(other!==p&&(other.active||!other.video.paused)){
      other.active=false;pause(other);
    }
  }
  async function start(p,{explicit=false,gesture=false}={}) {
    if(!p.active||document.hidden||(!explicit&&(p.manualPause||p.completed||p.video.ended||motion.matches)))return;
    if(p.pending&&!gesture&&!explicit)return;
    const enableSound=explicit||(gesture&&p.fallback&&!p.manualMute&&!p.gestureTried);
    if(!p.video.paused&&!enableSound)return;
    if(explicit){p.manualPause=false;p.manualMute=false;p.completed=false;}
    const token=++p.generation;p.pending=token;
    stopOtherPlayers(p);
    if(enableSound){p.gestureTried=true;p.video.muted=false;if(p.video.volume===0)p.video.volume=1;}
    // A user-selected mute must survive offscreen pause/resume.
    if(p.manualMute&&!explicit)p.video.muted=true;
    try {
      await p.video.play();
      if(token!==p.generation)return;
      if(!p.active||document.hidden){pause(p);return;}
      if(!p.video.muted)p.fallback=false;
      show(p,p.fallback&&p.video.muted);
    } catch {
      if(token!==p.generation||!p.active||document.hidden)return;
      // Audible autoplay is frequently denied by Safari, Chrome and in-app
      // browsers. Start muted, with an obvious direct sound activation control.
      if(!p.manualMute||explicit){
        p.fallback=true;p.video.muted=true;show(p,true);
      }
      try{
        await p.video.play();
        if(token!==p.generation)return;
        if(!p.active||document.hidden){pause(p);return;}
      }catch{
        if(token!==p.generation||!p.active||document.hidden)return;
        // Some environments also block muted playback. Native controls and
        // the sound button remain available for a direct visitor gesture.
        show(p,true);
      }
    }finally{
      if(p.pending===token)p.pending=0;
    }
  }
  function measure() {
    const viewport=window.visualViewport;
    const width=viewport?.width||innerWidth,height=viewport?.height||innerHeight;
    for(const p of players)p.fraction=visibleVideoFraction(p.visibilityTarget.getBoundingClientRect(),width,height,viewport?.offsetLeft||0,viewport?.offsetTop||0);
    // 60% of the visible-possible area is the entry threshold; hysteresis
    // prevents flicker during small scroll changes and mobile toolbar shifts.
    const eligible=players.filter(p=>p.fraction>=(p.active?.40:.60)).sort((a,b)=>b.fraction-a.fraction);
    document.body.classList.toggle('video-in-view',players.some(p=>p.fraction>.12));
    return document.hidden?null:eligible[0];
  }
  function update({gesture=false}={}) {
    const selected=measure();
    for(const p of players){
      const active=p===selected;
      if(!active&&p.active){p.active=false;pause(p);continue;}
      const entered=active&&!p.active;p.active=active;
      if(!active||p.manualPause||p.completed||p.video.ended)continue;
      if(motion.matches){if(p.video.paused)show(p,true);continue;}
      if(entered||gesture)start(p,{gesture});
    }
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});};
  for(const p of players){
    p.button?.addEventListener('click',()=>{
      stopOtherPlayers(p);p.active=true;
      start(p,{explicit:true,gesture:true});
    });
    p.video.addEventListener('play',()=>{
      // A native play action should be allowed, even after manual pause.
      if(!p.pending){p.manualPause=false;p.completed=false;stopOtherPlayers(p);}
      if(!p.active&&!document.hidden){p.active=true;schedule();}
    });
    p.video.addEventListener('playing',()=>show(p,p.fallback&&p.video.muted));
    p.video.addEventListener('pause',()=>{
      if(p.scriptPause){p.scriptPause=false;return;}
      if(p.active&&!p.pending&&!p.video.ended){p.manualPause=true;show(p,false);}
    });
    p.video.addEventListener('volumechange',()=>{
      if(p.pending)return;
      if(p.fallback&&!p.video.muted&&p.video.volume>0){p.fallback=false;p.manualMute=false;show(p,false);}
      else if(!p.fallback)p.manualMute=p.video.muted||p.video.volume===0;
    });
    p.video.addEventListener('ended',()=>{p.completed=true;show(p,false);});
  }
  // Keep audible retries within a real user-activation event. Do not
  // unmute a video the visitor intentionally muted, paused or completed.
  function retry(event) {
    if(!event.isTrusted||motion.matches||document.hidden||event.target.closest?.('[data-video-sound],video'))return;
    update({gesture:true});
  }
  for(const event of ['pointerup','touchend','click','keydown'])document.addEventListener(event,retry,{capture:true,passive:true});
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('scrollend',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  window.visualViewport?.addEventListener('scroll',schedule,{passive:true});
  window.visualViewport?.addEventListener('resize',schedule,{passive:true});
  addEventListener('pageshow',schedule);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const p of players){p.active=false;pause(p);}}schedule();});
  motion.addEventListener?.('change',()=>{for(const p of players){p.active=false;pause(p);}schedule();});
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(schedule,{threshold:[0,.4,.6,.8,1]});
    players.forEach(p=>observer.observe(p.visibilityTarget));
    const preloadObserver=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        entry.target.preload='auto';preloadObserver.unobserve(entry.target);
      }
    },{rootMargin:'500px 0px'});
    players.forEach(p=>preloadObserver.observe(p.video));
  }
  schedule();
}
