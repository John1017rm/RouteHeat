(function(global){
  'use strict';
  const REASONS=Object.freeze({overflow:'Overflow',tote:'New tote',customer:'Customer',walk:'Long walk',access:'Access / gate',packages:'Finding packages',multi_packages:'Multi-location · lots of packages',other:'Other'});
  const THRESHOLD_MS=180000,MAX_MS=10800000,FRESH_MS=12000;
  const number=value=>value==null||value===''?null:Number.isFinite(Number(value))?Number(value):null;
  const stamp=value=>{const valueNumber=number(value);return valueNumber!=null&&valueNumber>0&&valueNumber<=8640000000000000?Math.round(valueNumber):null;};
  const bounded=value=>String(value??'').replace(/[\u0000-\u001f\u007f]/g,'').slice(0,192);
  const code=value=>Object.prototype.hasOwnProperty.call(REASONS,String(value))?String(value):null;
  function point(raw){const lat=number(raw?.lat),lng=number(raw?.lng);return lat!=null&&lng!=null&&Math.abs(lat)<=90&&Math.abs(lng)<=180&&!(lat===0&&lng===0)?{lat,lng}:null;}
  function distance(a,b){const radians=Math.PI/180,dLat=(b.lat-a.lat)*radians,dLng=(b.lng-a.lng)*radians,q=Math.sin(dLat/2)**2+Math.cos(a.lat*radians)*Math.cos(b.lat*radians)*Math.sin(dLng/2)**2;return 6371000*2*Math.atan2(Math.sqrt(q),Math.sqrt(Math.max(0,1-q)));}
  // A separate, contiguous window for the stop clock. The long-delay detector
  // can accumulate observed time, but that total is not a delivery duration.
  function clockRun(raw){
    const from=stamp(raw?.from),to=stamp(raw?.to),anchor=point(raw?.anchor);
    return from&&to&&anchor&&to>=from&&to-from<=MAX_MS?{from,to,anchor}:null;
  }
  function nextRun(s,p,at,accuracy,speed){
    if(s?.consumed||accuracy>35||speed==null)return null;
    const prior=s?.clockRun;
    // Keep only the preceding parked window briefly as evidence for a detector
    // departure. Never advance it with moving fixes or bridge a sample gap.
    if(speed>=.65)return prior&&at>=prior.to&&at-prior.to<=15000?prior:null;
    const contiguous=prior&&s.lastAt===prior.to&&at>prior.to&&at-prior.to<=15000&&at-prior.from<=MAX_MS&&distance(prior.anchor,p)<=18;
    return contiguous?{...prior,to:at}:{from:at,to:at,anchor:p};
  }
  function normalizeNote(raw){if(!raw||!code(raw.code))return null;const observed=number(raw.observedStationaryMs);return{version:1,code:code(raw.code),recordedAt:stamp(raw.recordedAt),serviceStartedAt:stamp(raw.serviceStartedAt),observedStationaryMs:observed!=null&&observed>=0?Math.min(MAX_MS,Math.round(observed)):null,hasGpsGap:raw.hasGpsGap===true,source:raw.source==='manual-review'?'manual-review':'stationary-gps'};}
  function normalizeSession(raw){if(!raw||!point(raw.anchor)||!stamp(raw.startedAt))return null;return{version:1,phaseId:bounded(raw.phaseId),amazonStopNumber:Math.max(1,Math.min(99999,Math.round(number(raw.amazonStopNumber)||1))),anchor:point(raw.anchor),clockRun:clockRun(raw.clockRun),startedAt:stamp(raw.startedAt),lastAt:stamp(raw.lastAt),lastPoint:point(raw.lastPoint),lastSpeed:number(raw.lastSpeed),lastAccuracy:number(raw.lastAccuracy),observedStationaryMs:Math.max(0,Math.min(MAX_MS,Math.round(number(raw.observedStationaryMs)||0))),stationary:raw.stationary===true,stationaryHits:Math.max(0,Math.min(3,Math.round(number(raw.stationaryHits)||0))),promptedAt:stamp(raw.promptedAt),skippedAt:stamp(raw.skippedAt),reason:normalizeNote(raw.reason),closedAt:stamp(raw.closedAt),consumed:raw.consumed===true,hasGpsGap:raw.hasGpsGap===true};}
  function binding(route){return{phaseId:bounded((route?.phases||[]).slice().reverse().find(p=>!p.endedAt)?.id||route?.phases?.at(-1)?.id||'phase-main'),amazonStopNumber:Math.max(1,Number(route?.amazon?.nextStopNumber)||1)};}
  function normalizeRoute(route){if(!route)return route;const session=route.endedAt?null:normalizeSession(route.delaySession);if(session)route.delaySession=session;else delete route.delaySession;[...(route.stops||[]),...(route.autoSuggestions||[])].forEach(stop=>{const note=normalizeNote(stop.delayReason);if(note)stop.delayReason=note;else delete stop.delayReason;});return route;}
  function suspend(route,now=Date.now()){const session=route?.delaySession;if(!session)return;delete session.clockRun;session.stationary=false;session.stationaryHits=0;session.lastAt=null;session.lastSpeed=null;session.hasGpsGap=true;if(session.promptedAt&&!session.reason&&!session.skippedAt)session.skippedAt=now;}
  function observe(route,fix,now=Date.now()){
    if(!route||route.endedAt||route.pausedAt){suspend(route,now);return false;}
    let s=normalizeSession(route.delaySession);const p=point(fix),at=stamp(fix?.timestamp),accuracy=number(fix?.accuracy),nativeSpeed=number(fix?.speed),current=binding(route);
    if(!p||!at||accuracy==null||accuracy<0||accuracy>40||at>now+5000||now-at>FRESH_MS){suspend(route,now);return false;}
    if(s&&(at-s.startedAt>6*3600000||(!s.consumed&&(s.phaseId!==current.phaseId||s.amazonStopNumber!==current.amazonStopNumber))))s=null;
    const elapsed=s?.lastAt?at-s.lastAt:null,derived=s?.lastPoint&&elapsed>=500&&elapsed<=15000?distance(s.lastPoint,p)/(elapsed/1000):null,speed=nativeSpeed!=null&&nativeSpeed>=0?nativeSpeed:derived;
    if(s&&elapsed!=null&&elapsed<=0)return false;
    const stationary=speed!=null&&speed<1.15,away=s?distance(s.anchor,p):0,departed=!!s&&(away>=65||speed!=null&&speed>=1.9&&away>=18);
    if(s)s.clockRun=nextRun(s,p,at,accuracy,speed);
    if(s&&!s.closedAt&&departed){s.stationary=false;s.stationaryHits=0;s.closedAt=at;s.lastAt=at;s.lastPoint=p;s.lastSpeed=speed;s.lastAccuracy=accuracy;if(s.promptedAt&&!s.reason&&!s.skippedAt)s.skippedAt=at;route.delaySession=s;return true;}
    if(s?.closedAt){if(!stationary){s.lastAt=at;s.lastPoint=p;s.lastSpeed=speed;s.lastAccuracy=accuracy;route.delaySession=s;return false;}s=null;}
    if(!s){s={version:1,...current,anchor:p,startedAt:at,lastAt:at,lastPoint:p,lastSpeed:speed,lastAccuracy:accuracy,clockRun:nextRun(null,p,at,accuracy,speed),observedStationaryMs:0,stationary,stationaryHits:stationary?1:0,promptedAt:null,skippedAt:null,reason:null,closedAt:null,consumed:false,hasGpsGap:false};route.delaySession=s;return true;}
    if(elapsed==null||elapsed>15000){s.hasGpsGap=true;s.stationaryHits=0;}
    if(stationary&&s.stationary&&elapsed>0&&elapsed<=15000&&away<=35)s.observedStationaryMs=Math.min(MAX_MS,s.observedStationaryMs+elapsed);
    s.stationary=stationary&&away<=35;s.stationaryHits=s.stationary?Math.min(3,s.stationaryHits+1):0;s.lastAt=at;s.lastPoint=p;s.lastSpeed=speed;s.lastAccuracy=accuracy;if(s.promptedAt&&!s.reason&&!s.skippedAt&&!s.stationary)s.skippedAt=at;route.delaySession=s;return true;
  }
  function eligible(route,now=Date.now(),visible=true){const s=route?.delaySession,current=binding(route);return !!(visible&&route&&!route.pausedAt&&!route.endedAt&&s&&s.phaseId===current.phaseId&&s.amazonStopNumber===current.amazonStopNumber&&!s.consumed&&!s.closedAt&&!s.skippedAt&&!s.reason&&s.stationary&&s.stationaryHits>=2&&s.lastAt&&now>=s.lastAt&&now-s.lastAt<=FRESH_MS&&s.observedStationaryMs>=THRESHOLD_MS);}
  function markPrompted(route,now=Date.now()){if(!eligible(route,now))return false;const s=route.delaySession;if(s.promptedAt)return false;s.promptedAt=now;return true;}
  function choose(route,value,now=Date.now()){if(!eligible(route,now))return false;const s=route.delaySession;if(value==='skip'){s.skippedAt=now;return true;}const reason=code(value);if(!reason)return false;s.reason=normalizeNote({code:reason,recordedAt:now,serviceStartedAt:s.startedAt,observedStationaryMs:s.observedStationaryMs,hasGpsGap:s.hasGpsGap});return true;}
  function take(route,{source='manual',position=null,delayReason=null}={},now=Date.now()){
    if(source==='suggested')return normalizeNote(delayReason);
    const s=route?.delaySession,current=binding(route);if(!s||s.consumed||s.phaseId!==current.phaseId||s.amazonStopNumber!==current.amazonStopNumber)return null;
    const p=point(position),missingMap=!p,matches=p?distance(s.anchor,p)<=80:!s.closedAt&&now>=s.startedAt&&now-s.startedAt<=6*3600000&&(!s.lastPoint||distance(s.anchor,s.lastPoint)<=35),expired=s.closedAt&&now-s.closedAt>120000;
    s.consumed=true;s.stationary=false;
    if(!matches||expired||!s.reason)return null;
    return normalizeNote({...s.reason,observedStationaryMs:s.observedStationaryMs,hasGpsGap:s.hasGpsGap||missingMap});
  }
  function edit(stop,value,now=Date.now()){if(!stop||value!==''&&!code(value))return false;if(value===''){delete stop.delayReason;return true;}const prior=normalizeNote(stop.delayReason);stop.delayReason=normalizeNote({...prior,code:value,recordedAt:now,source:'manual-review'});return true;}
  function summary(routes){const rows=new Map(),items=Array.isArray(routes)?routes:[routes];let totalStops=0,taggedStops=0,observedStops=0,observedStationaryMs=0;items.filter(Boolean).forEach(route=>(route.stops||[]).forEach(stop=>{totalStops++;const note=normalizeNote(stop.delayReason);if(!note)return;taggedStops++;const row=rows.get(note.code)||{code:note.code,label:REASONS[note.code],stops:0,observedStops:0,observedStationaryMs:0};row.stops++;if(note.observedStationaryMs!=null){observedStops++;row.observedStops++;observedStationaryMs+=note.observedStationaryMs;row.observedStationaryMs+=note.observedStationaryMs;}rows.set(note.code,row);}));return{totalStops,taggedStops,observedStops,observedStationaryMs,rows:[...rows.values()].sort((a,b)=>b.observedStationaryMs-a.observedStationaryMs||b.stops-a.stops||a.code.localeCompare(b.code))};}
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function reportHtml(route){const data=summary(route);return`<h3>${Array.isArray(route)?'Across all saved routes':'Long-stop context'}</h3><p>${data.taggedStops} of ${data.totalStops} stops tagged${data.observedStops?` · ${(data.observedStationaryMs/60000).toFixed(1)} min observed stationary across ${data.observedStops} tagged stops`:''}.</p>${data.rows.length?`<div class="delay-reason-summary">${data.rows.map(row=>`<div><span>${esc(row.label)}</span><b>${row.stops} stop${row.stops===1?'':'s'}</b><small>${row.observedStops?`${(row.observedStationaryMs/60000).toFixed(1)} min observed · ${(row.observedStationaryMs/row.observedStops/60000).toFixed(1)} min average<br>Timing available for ${row.observedStops} of ${row.stops} tagged stops`:'Stationary time not available'}</small></div>`).join('')}</div>`:'<p>No reasons recorded. You can add or correct them in the stop list.</p>'}<small>Reasons are your notes. Observed stationary time is measured at tagged stops; it is not time proven to be caused by a reason. GPS gaps and unobserved time are excluded. Adding a reason later does not invent a duration.</small>`;}
  global.RouteHeatDelays=Object.freeze({reasons:REASONS,thresholdMs:THRESHOLD_MS,normalizeNote,normalizeSession,normalizeRoute,suspend,observe,eligible,markPrompted,choose,take,edit,summary,reportHtml});
})(typeof window!=='undefined'?window:globalThis);
