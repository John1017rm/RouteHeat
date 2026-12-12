/* One volatile evidence window per Basic route, fed by the existing route GPS
   watch. GPS measures a stationary van, never an address or a doorstep visit. */
((root)=>{
  'use strict';
  const sessions=new WeakMap(), MIN=60000, GAP=20000, MAX_AGE=12000;
  const isBasic=r=>r?.driveExperience==='basic';
  function freshSession(floor){return {floor,last:null,run:null,approach:null,armed:false,recordedAt:0,recordedMs:0,state:'waiting'};}
  function reset(r,now=Date.now(),gap=true){if(!isBasic(r))return;const s=freshSession(now);s.state=gap?'gap':'waiting';sessions.set(r,s);}
  const session=r=>{let s=sessions.get(r);if(!s){s=freshSession(r.startedAt);sessions.set(r,s);}return s;};
  const dist=(a,b)=>{const x=((b.lng-a.lng+540)%360-180)*Math.cos((a.lat+b.lat)*Math.PI/360),y=b.lat-a.lat;return Math.hypot(x,y)*111320;};
  function timely(r,t,now=Date.now()){
    if(!isBasic(r)||r.pausedAt||r.endedAt||!Number.isFinite(t)||t<=0||t>now||now-t>MAX_AGE)return false;
    const s=session(r);return t>=Math.max(r.startedAt||0,s.floor||0)&&(s.last==null||t>s.last.t);
  }
  function observe(r,fix,now=Date.now()){
    if(!isBasic(r)||r.pausedAt||r.endedAt||!fix||!timely(r,fix.t,now))return null;
    if(!Number.isFinite(fix.accuracy)||fix.accuracy<=0||fix.accuracy>30||!Number.isFinite(fix.lat)||Math.abs(fix.lat)>90||!Number.isFinite(fix.lng)||Math.abs(fix.lng)>180||(!fix.lng&&!fix.lat)){
      reset(r,fix.t);return null;
    }
    let s=session(r),prev=s.last;const t=fix.t,secs=prev?(t-prev.t)/1000:0,step=prev?dist(prev,fix):0;
    if(prev&&(secs>GAP/1000||secs>.1&&step>Math.max(50,secs*55))){
      reset(r,t);s=session(r);s.last=fix;return null;
    }
    // Near-simultaneous getCurrentPosition/watchPosition callbacks are not independent motion fixes.
    if(prev&&secs<.5)return null;
    const native=Number.isFinite(fix.speed)&&fix.speed>=0,derived=prev?step/secs:null,
      speed=native?fix.speed:derived,still=speed!==null&&speed<=.9,
      moving=speed!==null&&speed>=1.9,displacement=prev?step:0;
    s.last=fix;
    if(!s.armed){
      if(!moving){s.approach=null;return null;}
      s.approach??=prev||fix;
      const travelled=dist(s.approach,fix),travelSeconds=(t-s.approach.t)/1000;
      if(travelSeconds>0&&travelled>=Math.max(8,.55*(s.approach.accuracy+fix.accuracy))&&travelled/travelSeconds>=1.2){
        s.armed=true;s.approach=null;s.state='moving';
      }else if(travelSeconds>=20)s.approach=fix;
      return null;
    }
    const begin=()=>{s.run={from:t,to:t,anchor:fix,priorAway:0,departAt:0,outward:0,qualified:false};s.state='stationary';};
    const run=s.run;if(!run){if(still)begin();else s.state='moving';return null;}
    const away=dist(run.anchor,fix),footprint=Math.max(8,Math.min(14,(run.anchor.accuracy+fix.accuracy)*.5)),
      groundMotion=!native||derived===null||displacement<=Math.max(8,(fix.accuracy+prev.accuracy)*.65)||derived<=1.3;
    if(still&&groundMotion&&away<=footprint){
      if(run.departAt){begin();return null;}
      run.to=t;run.departAt=0;run.outward=0;run.priorAway=0;run.qualified=t-run.from>=MIN;
      s.state=run.qualified?'qualified':'stationary';return null;
    }
    if(!run.qualified){s.run=null;s.state='moving';if(still&&groundMotion&&away>footprint)begin();return null;}
    if(!run.departAt)run.departAt=t;
    if(t-run.to>GAP||away>Math.max(120,(t-run.to)*.035)){s.run=null;s.state='moving';return null;}
    const increasing=away>run.priorAway+1;
    run.outward=moving&&increasing?run.outward+1:0;run.priorAway=away;
    const netThreshold=Math.max(14,Math.min(40,(fix.accuracy+run.anchor.accuracy)*.8));
    const verified=away>=netThreshold&&((native&&fix.speed>=2.5&&derived>=1.3&&increasing)||
      (run.outward>=2&&away>=Math.max(19,netThreshold+3)));
    if(!verified)return null;
    // Consume before handing off to the single normal stop writer, including when that writer declines ownership.
    const event={from:run.from,to:run.to,detectedAt:t,anchor:{lat:run.anchor.lat,lng:run.anchor.lng,accuracy:run.anchor.accuracy,timestamp:run.to}};
    s.run=null;s.state='moving';return event;
  }
  function counted(r,e){if(!isBasic(r)||!e)return;const s=session(r);s.recordedAt=e.detectedAt;s.recordedMs=e.to-e.from;}
  function current(r,now=Date.now()){
    const state=(name,ms,detail)=>({state:name,ms,detail});
    if(!isBasic(r)||r.endedAt)return state('waiting',0,'Waiting for a Basic route');
    if(r.pausedAt)return state('paused',0,'Route paused');
    const s=sessions.get(r);
    if(!s)return state('waiting',0,'Drive first to arm GPS stops');
    if(s.state==='gap'||s.last&&now-s.last.t>GAP)return state('gap',0,'Waiting for fresh GPS');
    if(s.run){const ms=s.run.to-s.run.from;return state(s.run.qualified?'qualified':'stationary',ms,s.run.qualified?'One minute observed · waiting for departure':'Stationary van · qualifying at 1:00');}
    if(s.recordedAt&&now-s.recordedAt<=5000)return state('recorded',s.recordedMs,'GPS stop counted');
    return s.armed?state('moving',0,'Waiting for a stationary stop'):state('waiting',0,'Drive first to arm GPS stops');
  }
  root.RouteHeatBasicDetection=Object.freeze({observe,current,reset,timely,counted});
})(typeof window==='object'?window:globalThis);
