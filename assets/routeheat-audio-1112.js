/* One foreground-only output for RouteHeat's short confirmation cues.
   A running graph is not proof that a speaker is audible. Never try to take
   ownership of a phone call, music session, mute switch or output device. */
(() => {
  'use strict';
  // Hz, offset, duration, peak. A bright D-major lift, two quiet taps,
  // and a lower, descending D-minor reply. Never an alarm or a loop.
  const lift=[[587.33,0,.195,.18],[739.99,.082,.2,.17],[880,.166,.26,.19],[1174.66,.305,.315,.21]];
  const steady=[[659.25,0,.19,.16],[659.25,.152,.23,.115]];
  const ease=[[880,0,.21,.15],[698.46,.133,.235,.16],[587.33,.285,.31,.17]];
  const recentUpdates=new WeakMap();
  function playUpdate(ctx,tone,volume){
    // Called only through play(): use its interruptible output and clock.
    if(ctx?.state!=='running'||!Number.isFinite(volume)||volume<=0)return false;
    const notes=tone==='positive'||tone==='rare'?lift:
      tone==='negative'||tone==='notice'||tone==='warning'?ease:steady;
    const now=ctx.currentTime,last=recentUpdates.get(ctx);
    if(last?.notes===notes&&now>=last.at&&now-last.at<.12)return false;
    const level=Math.min(100,volume)/100;
    for(const [hz,offset,length,peak] of notes){
      const start=now+.012+offset,end=start+length,amp=peak*level;
      const voice=ctx.createOscillator(),env=ctx.createGain();
      voice.type=notes===lift?'triangle':'sine';
      voice.frequency.setValueAtTime(hz,start);
      env.gain.setValueAtTime(.0001,start);
      env.gain.exponentialRampToValueAtTime(amp,start+(notes===lift?.009:.016));
      env.gain.exponentialRampToValueAtTime(amp*.45,start+.061);
      env.gain.exponentialRampToValueAtTime(.0001,end);
      voice.connect(env);env.connect(ctx.destination);
      voice.onended=()=>{voice.disconnect();env.disconnect();};
      voice.start(start);voice.stop(end+.005);
    }
    recentUpdates.set(ctx,{notes,at:now});
    return true;
  }
  function create(options={}) {
    const win=options.window||window, doc=options.document||win.document;
    const now=options.now||Date.now, later=options.setTimeout||((f,n)=>win.setTimeout(f,n));
    const cancel=options.clearTimeout||(id=>win.clearTimeout(id));
    const enabled=()=>{try{return options.enabled?!!options.enabled():true;}catch{return false;}};
    const Engine=win.AudioContext||win.webkitAudioContext;
    const FRESH=650, RESUME_LIMIT=450, STALLED=2500;
    let ctx=null,bus=null,facade=null,listener=null,attempt=null,pending=null,probe=null;
    let blurred=false,away=false,bound=false,disposing=false,needsProbe=false,frozen=false;
    let triedGesture=false,lastState='',lastStatus='',created=-Infinity,lastGesture=-Infinity,lastInput=null;
    let epoch=0,gestureEpoch=-1,passiveEpoch=-1,wasEnabled=enabled();
    let replaced=-Infinity,retryTimer=null,retryEpoch=-1,lastCue=null,silentStall=null;
    const unbind=[],retired=new Set();
    const visible=()=>!doc.hidden && doc.visibilityState!=='hidden' && !blurred && !away;
    const ready=()=>visible() && enabled() && ctx?.state==='running' && !needsProbe && !frozen;
    function status(){
      if(!enabled())return 'off';
      if(!Engine)return 'unavailable';
      if(ready())return 'ready';
      if(attempt||probe)return 'recovering';
      return ctx||Number.isFinite(created)?'tap':'idle';
    }
    function announce(){
      const s=status();if(s===lastStatus)return;
      lastStatus=s;try{options.onStatus?.(s);}catch{}
    }
    function clearPending(result=false){
      const p=pending;pending=null;
      if(p){cancel(p.timer);p.resolve(result);}
    }
    function clearAttempt(){if(attempt){cancel(attempt.timer);attempt=null;}}
    function clearProbe(){if(probe){cancel(probe.timer);probe=null;}}
    function clearRetry(){if(retryTimer!==null){cancel(retryTimer);retryTimer=null;}}
    function disconnect(){
      // Nodes that were already scheduled cannot chime when the OS eventually
      // resumes its clock. New sounds get a new bus; retired buses stay detached.
      if(bus){try{bus.disconnect();}catch{}}
      bus=null;facade=null;
    }
    function interrupt(notify=true){
      epoch++;passiveEpoch=-1;gestureEpoch=-1;lastInput=null;triedGesture=false;lastCue=null;silentStall=null;
      clearPending();clearAttempt();clearProbe();clearRetry();disconnect();
      needsProbe=!!ctx && ctx.state!=='closed';frozen=false;
      if(notify){try{options.onInterrupt?.();}catch{}}
      announce();
    }
    function output(){
      if(!facade){
        const c=ctx,g=c.createGain();g.connect(c.destination);bus=g;
        facade=Object.freeze({get currentTime(){return c.currentTime;},get state(){return c.state;},
          destination:g,createGain:c.createGain.bind(c),createOscillator:c.createOscillator.bind(c),
          createDynamicsCompressor:c.createDynamicsCompressor.bind(c)});
      }
      return facade;
    }
    function deliver(fn){
      if(!ready())return false;
      try{
        const c=ctx,e=epoch,at=now(),time=c.currentTime;
        const sent=fn(output())!==false;
        if(sent&&c===ctx&&e===epoch&&Number.isFinite(time)&&
            (!lastCue||lastCue.c!==c||lastCue.e!==e||lastCue.time!==time||at<lastCue.at))
          lastCue={c,e,at,time};
        return sent;
      }catch{return false;}
    }
    function drain(){
      if(!pending || !ready())return;
      const p=pending;pending=null;cancel(p.timer);
      const age=now()-p.at;
      p.resolve(p.epoch===epoch && age>=0 && age<=FRESH && deliver(p.fn));
    }
    function checkRunning(){
      if(!ctx||ctx.state!=='running'||!visible()||!enabled())return;
      clearAttempt();clearRetry();
      if(!needsProbe){announce();drain();return;}
      if(probe||frozen)return;
      // WebKit may briefly report "running" while its clock is still stopped.
      // Only sample after an interruption, twice at most; no idle polling.
      const ticket={c:ctx,start:ctx.currentTime,timer:null};probe=ticket;
      function sample(final){
        if(probe!==ticket || ctx!==ticket.c)return;
        if(!visible()||!enabled()||ctx.state!=='running'){clearProbe();announce();return;}
        if(Number.isFinite(ctx.currentTime) && ctx.currentTime>ticket.start){
          clearProbe();needsProbe=false;triedGesture=false;announce();drain();
        }else if(!final){ticket.timer=later(()=>sample(true),230);}
        else {clearProbe();frozen=true;clearPending();announce();}
      }
      ticket.timer=later(()=>sample(false),120);announce();
    }
    function closeNative(slot){
      if(slot.c.state==='closed'){retired.delete(slot);return;}
      if(slot.inFlight || (now()-slot.last>=0 && now()-slot.last<1000))return;
      slot.last=now();slot.inFlight=true;
      function finished(){slot.inFlight=false;if(slot.c.state==='closed')retired.delete(slot);}
      try{Promise.resolve(slot.c.close()).then(finished,finished);}catch{finished();}
    }
    function detach(){
      if(!ctx)return;
      const c=ctx;ctx=null;lastCue=null;silentStall=null;
      if(listener){try{c.removeEventListener('statechange',listener);}catch{}listener=null;}
      clearAttempt();clearProbe();disconnect();
      if(c.state==='closed')return;
      // A rejected/never-settling close is not evidence of a stopped native
      // context. Retain one detached slot; don't spin up a new graph every tap.
      const slot={c,inFlight:false,last:-Infinity};retired.add(slot);closeNative(slot);
    }
    function make(){
      if(!Engine||ctx||disposing||!visible()||!enabled())return false;
      try{ctx=new Engine();}catch{ctx=null;announce();return false;}
      const c=ctx;created=now();lastState=c.state;needsProbe=false;frozen=false;triedGesture=false;
      listener=()=>{
        if(ctx!==c)return;
        const next=c.state,old=lastState;lastState=next;
        if(next===old){if(next==='running')checkRunning();return;}
        if(next==='running'){checkRunning();return;}
        if(old==='running'||next==='interrupted'||next==='closed'){
          interrupt();
          // Don't resume *into* an interruption. Focus, a later gesture or a
          // return to running/suspended is the opportunity to regain output.
        }
        if(next==='suspended' && old!=='closed' && visible() && enabled()){recover(false);if(old==='interrupted')armForegroundRetry();}
      };
      c.addEventListener('statechange',listener);return true;
    }
    function resume(gesture){
      const c=ctx;if(!c)return;
      if(c.state==='running'){checkRunning();return;}
      if(c.state==='closed')return;
      if(attempt){
        if(attempt.gesture||!gesture)return;
        clearAttempt(); // a real tap may unblock a pending passive resume
      }
      if(!gesture){
        if(passiveEpoch===epoch)return;
        passiveEpoch=epoch;
      }
      const ticket={c,gesture,timer:null};attempt=ticket;
      function settled(){
        if(attempt!==ticket||ctx!==c)return;
        clearAttempt();
        if(c.state==='running'){checkRunning();return;}
        if(gesture)triedGesture=true;
        announce();
      }
      ticket.timer=later(settled,RESUME_LIMIT);
      try{Promise.resolve(c.resume()).then(settled,settled);}catch{settled();}
      if(c.state==='running')checkRunning();
      announce();
    }
    function replace(){
      for(const slot of retired)closeNative(slot);
      if(retired.size && ctx?.state!=='closed')return false;
      // touchend, pointerup and click can all represent one real tap.
      if(ctx?.state!=='closed'&&now()-replaced>=0&&now()-replaced<300)return false;
      replaced=now();clearPending();detach();return make();
    }
    function recover(gesture,force=false){
      if(disposing||!visible()||!enabled()||!Engine){announce();return false;}
      if(!ctx){
        if(!gesture || !make()){announce();return false;}
      }else if(ctx.state==='closed'){
        if(!gesture || !replace()){announce();return false;}
      }else if(gesture && (force||frozen||triedGesture)){
        if(!replace()){
          // A retired native graph can be slow to close. Keep using an
          // existing graph if it becomes resumable; never require a reload
          // merely because allocating a second replacement is unsafe.
          if(!ctx){announce();return false;}
          if(frozen){frozen=false;needsProbe=true;}
          triedGesture=false;
        }
      }
      if(ctx.state==='running'){checkRunning();}
      else {resume(gesture);}
      announce();return true;
    }
    function armForegroundRetry(){
      if(!ctx||ctx.state==='running'||ctx.state==='closed'||retryEpoch===epoch||!enabled())return;
      retryEpoch=epoch;
      // Audio focus can return *after* the visibility event. One retry for
      // this interruption, not a polling loop. Never force entry into a call.
      retryTimer=later(()=>{
        retryTimer=null;
        if(!visible()||!enabled()||ctx?.state!=='suspended'||attempt||disposing)return;
        passiveEpoch=-1;recover(false);
      },950);
    }
    // navigator.userActivation.isActive may outlive a phone interruption.
    // A captured trusted event in the *current* uninterrupted epoch carries
    // intent. Do not promote an automatic GPS callback on an unrelated timer.
    const recentInput=()=>gestureEpoch===epoch && now()-lastGesture>=0 && now()-lastGesture<200;
    const dispatching=()=>gestureEpoch===epoch && lastInput?.eventPhase>0;
    function trusted(e){
      if(!e||e.isTrusted!==true||doc.hidden||doc.visibilityState==='hidden')return false;
      if(!['click','pointerup','touchend','keydown','mousedown'].includes(e.type))return false;
      if(e.type==='keydown' && (e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||['Shift','Control','Meta','Alt','Escape'].includes(e.key)))return false;
      return !('button' in e) || e.button===0;
    }
    function gesture(e){
      if(!trusted(e))return false;
      blurred=false;away=false;gestureEpoch=epoch;lastGesture=now();lastInput=e;clearRetry();
      // Starting a native audio graph inside pointerup delays the browser's
      // subsequent click. Don't pay that cost for the first idle menu/tab.
      // Preserve the trusted event: a start/resume or explicit sound preview
      // can still call warm()/play()/repair() in this very same event.
      if(!ctx && options.warmOnGesture && !options.warmOnGesture())return false;
      return recover(true);
    }
    function repair(e){
      if(!trusted(e))return false;
      blurred=false;away=false;gestureEpoch=epoch;lastGesture=now();lastInput=e;
      // A pointerup preceding a click may already have replaced this graph.
      const force=!!ctx && (now()-created>=800 || now()<created);
      if(force){interrupt();gestureEpoch=epoch;lastGesture=now();lastInput=e;}
      return recover(true,force);
    }
    function warm(){return recover(dispatching());}
    function play(fn,{priority=1,userInitiated=false}={}){
      if(typeof fn!=='function'||!visible()||!enabled()||!Engine||disposing)return Promise.resolve(false);
      const trustedNow=dispatching() || (userInitiated===true && recentInput());
      // A notification may stop the audio clock without sending ANY event.
      // Compare only on actual cue requests, not on a timer. A slow frame or
      // coarsened clock is not a stall unless the sample is exactly unchanged
      // for multiple seconds in the same, uninterrupted running context.
      if(ctx?.state==='running' && lastCue?.c===ctx && lastCue.e===epoch &&
         now()-lastCue.at>=STALLED && ctx.currentTime===lastCue.time){
        const c=ctx,time=lastCue.time;
        interrupt();frozen=true;silentStall={c,time};announce();
        if(!trustedNow)return Promise.resolve(false); // no GPS-triggered context replacement
      }else if(frozen && silentStall?.c===ctx && ctx?.state==='running' && ctx.currentTime>silentStall.time){
        // If the device starts its clock on its own, only this new cue is eligible.
        frozen=false;needsProbe=false;silentStall=null;announce();
      }
      if(ready())return Promise.resolve(deliver(fn));
      // Do not remember a GPS/unsolicited cue generated *during* a call.
      if(ctx?.state==='interrupted' && !trustedNow)
        return Promise.resolve(false);
      if(!recover(trustedNow))return Promise.resolve(false);
      if(ready())return Promise.resolve(deliver(fn));
      if(frozen || (!attempt&&!probe))return Promise.resolve(false);
      if(pending && pending.priority>priority)return Promise.resolve(false);
      clearPending();
      return new Promise(resolve=>{
        const p={fn,priority,resolve,at:now(),epoch,timer:null};pending=p;
        p.timer=later(()=>{if(pending===p)clearPending();},FRESH);
      });
    }
    function refresh(){
      const on=enabled();
      if(!on&&wasEnabled)interrupt();
      wasEnabled=on;if(on&&dispatching())recover(true);else announce();
    }
    function bind(){
      if(bound)return;bound=true;disposing=false;
      const on=(el,name,fn)=>{el.addEventListener(name,fn,true);unbind.push(()=>el.removeEventListener(name,fn,true));};
      function leave(page){if(page)away=true;else blurred=true;interrupt();}
      function back(){if(doc.hidden||doc.visibilityState==='hidden')return;away=false;blurred=false;recover(false);armForegroundRetry();}
      on(doc,'visibilitychange',()=>doc.hidden||doc.visibilityState==='hidden'?leave(true):back());
      on(win,'blur',e=>{if(e.target===win)leave(false);});on(win,'focus',e=>{if(e.target===win)back();});
      on(win,'pagehide',()=>leave(true));on(win,'pageshow',back);
      on(win,'routeheat:native-resume',back);
      for(const name of ['pointerup','touchend','click','keydown'])on(doc,name,gesture);
      announce();
    }
    function dispose(){disposing=true;interrupt();unbind.splice(0).forEach(f=>f());bound=false;detach();announce();}
    return Object.freeze({bind,dispose,play,warm,repair,gesture,refresh,status});
  }
  (typeof window==='object'?window:globalThis).RouteHeatAudio=Object.freeze({create,playUpdate});
})();
