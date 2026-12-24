// Audible-first, inline playback. Never silently consume an explainer if the
// browser blocks audio; a visible, direct tap starts it from its current time.
export function visibleVideoFraction(rect, viewportWidth, viewportHeight, left=0, top=0) {
  const width=Math.max(0,Math.min(rect.right,left+viewportWidth)-Math.max(rect.left,left));
  const height=Math.max(0,Math.min(rect.bottom,top+viewportHeight)-Math.max(rect.top,top));
  const possible=Math.min(rect.width,viewportWidth)*Math.min(rect.height,viewportHeight);
  return possible>0?width*height/possible:0;
}
export function initVideoAutoplay(videos, motion=matchMedia('(prefers-reduced-motion: reduce)')) {
  if(!videos.length)return;
  const touchScreen=matchMedia('(pointer: coarse), (hover: none), (max-width: 850px)');
  const players=videos.map(video=>({
    video, visibilityTarget:video.closest?.('[data-phone-tilt]')||video, button:video.parentElement.querySelector('[data-video-sound]'),
    early:video.hasAttribute?.('data-autoplay-early')===true, retried:false,
    fraction:0, active:false, waiting:false, manualPause:false, pending:0,
    generation:0, scriptPause:false
  }));
  let frame=0;
  const show=(p,visible)=>{if(p.button)p.button.hidden=!visible;};
  function pause(p) {
    ++p.generation;p.pending=0;p.waiting=false;p.retried=false;show(p,false);
    if(!p.video.paused){p.scriptPause=true;p.video.pause();}
  }
  async function start(p,{explicit=false,gesture=false}={}) {
    if(!p.active||document.hidden||(!explicit&&(p.manualPause||p.video.ended||motion.matches)))return;
    // A trusted gesture must call play() in the same event stack, even if
    // a previous scroll-initiated play() promise has not settled yet.
    if(p.pending&&!gesture&&!explicit)return;
    if(!p.video.paused&&!explicit)return;
    if(explicit)p.manualPause=false;
    if(!p.waiting)show(p,false);
    const token=++p.generation;p.pending=token;
    try {
      // No muted attribute. Browser/user mute controls remain respected.
      await p.video.play();
      if(token!==p.generation)return;
      if(!p.active||document.hidden){pause(p);return;}
      p.waiting=false;show(p,false);
    } catch {
      if(token!==p.generation||!p.active||document.hidden)return;
      p.waiting=true;show(p,true);
    } finally {
      if(p.pending===token)p.pending=0;
    }
  }
  function measure() {
    // The visual viewport tracks Safari's shrinking address bar, keyboard,
    // zoom and in-app browser viewport rather than the larger layout viewport.
    const viewport=window.visualViewport;
    const width=viewport?.width||innerWidth,height=viewport?.height||innerHeight;
    for(const p of players)p.fraction=visibleVideoFraction(p.visibilityTarget.getBoundingClientRect(),width,height,viewport?.offsetLeft||0,viewport?.offsetTop||0);
    // The short overview is a quick introduction. Start its audible request
    // as soon as a meaningful part of the actual video enters the screen.
    const eligible=players.filter(p=>p.fraction>=(p.active?.10:p.early?.18:touchScreen.matches?.28:.45)).sort((a,b)=>b.fraction-a.fraction);
    document.body.classList.toggle('video-in-view',players.some(p=>p.fraction>.12));
    return document.hidden?null:eligible[0];
  }
  function update({gesture=false}={}) {
    const selected=measure();
    for(const p of players){
      const active=p===selected;
      if(!active&&p.active){p.active=false;pause(p);continue;}
      const entered=active&&!p.active;
      p.active=active;
      if(!active||p.manualPause||p.video.ended)continue;
      if(motion.matches){if(p.video.paused){p.waiting=true;show(p,true);}continue;}
      if(entered||gesture)start(p,{gesture});
      else if(p.early&&p.waiting&&!p.pending&&!p.retried&&p.fraction>=.55){
        // Retry once as the short video becomes prominent; this handles
        // a late browser activation or a media preparation race.
        p.retried=true;start(p);
      }
    }
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});};
  for(const p of players){
    // The default is audible, including browsers that preserve a stale
    // muted property across page restoration. Respect changes made later.
    if(p.early){p.video.defaultMuted=false;p.video.muted=false;if(p.video.volume===0)p.video.volume=1;}
    p.button?.addEventListener('click',()=>{
      // A click on the fallback itself is a direct request to hear the video.
      // It should work even after a mobile viewport resize changed visibility.
      for(const other of players)if(other!==p&&other.active){other.active=false;pause(other);}
      p.active=true;
      p.video.muted=false;
      if(p.video.volume===0)p.video.volume=1;
      start(p,{explicit:true,gesture:true});
    });
    // A tap directly on the blocked video (not just the overlay) is also
    // a real gesture. Do not intercept normal native controls during play.
    p.video.addEventListener('click',event=>{
      if(event.isTrusted&&p.waiting&&p.video.paused&&p.active&&!p.manualPause&&!motion.matches)start(p,{gesture:true});
    });
    p.video.addEventListener('play',()=>{
      p.manualPause=false;
      if(!p.active&&!document.hidden){p.active=true;schedule();}
    });
    p.video.addEventListener('playing',()=>{p.waiting=false;show(p,false);});
    p.video.addEventListener('pause',()=>{
      if(p.scriptPause){p.scriptPause=false;return;}
      if(p.active&&!p.pending&&!p.waiting&&!p.video.ended)p.manualPause=true;
    });
    p.video.addEventListener('ended',()=>show(p,false));
  }
  // Re-measure synchronously during a real gesture, instead of relying on the
  // last animation frame. Otherwise a swipe can reveal a video while the
  // previous frame still considers it offscreen, wasting the activation.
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
  document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const p of players){p.active=false;pause(p);} }schedule();});
  motion.addEventListener?.('change',()=>{for(const p of players){p.active=false;pause(p);}schedule();});
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(schedule,{threshold:[0,.10,.18,.28,.45,.55,.6,.8,1]});
    players.forEach(p=>observer.observe(p.visibilityTarget));
    // Warm the media before it enters the smaller mobile viewport. This only
    // sets preload; it never creates audible playback offscreen.
    const preloadObserver=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        entry.target.preload='auto';preloadObserver.unobserve(entry.target);
      }
    },{rootMargin:'500px 0px'});
    players.forEach(p=>preloadObserver.observe(p.video));
  }
  schedule();
}
