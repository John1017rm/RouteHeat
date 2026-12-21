/* Small, dependency-free Drive models. No extra GPS watcher, network call or timer. */
((root) => {
  'use strict';
  const integer = (v, max = 9999) => (typeof v === 'number' || typeof v === 'string' && /^\d+$/.test(v.trim())) && Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) <= max ? Number(v) : null;
  const fresh=(at,now,max=12000)=>Number.isFinite(at)&&at>0&&Number.isFinite(now)&&now>=at&&now-at<=max;
  const near=(a,b)=>{
    const valid=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180&&(p.lat!==0||p.lng!==0);
    if(!valid(a)||!valid(b))return false;
    const lat=(a.lat-b.lat)*111320,lng=((a.lng-b.lng+540)%360-180)*111320*Math.cos((a.lat+b.lat)*Math.PI/360);
    return lat*lat+lng*lng<=30*30;
  };
  const phaseOf=r=>(r?.phases||[]).findLast?.(p=>!p.endedAt)?.id||r?.phases?.at(-1)?.id||'phase-main';
  const bound=(r,v)=>!!v&&v.phaseId===phaseOf(r)&&v.amazonStopNumber===r.amazon?.nextStopNumber;
  const span=v=>Number.isFinite(v?.from)&&v.from>0&&Number.isFinite(v.to)&&v.to>v.from&&v.to-v.from<=10800000;
  function intentAt(route,s,run,now){
    const armed=route.autoServiceSession,prep=route.preparedStop;
    // Detector updates updateAt automatically. Only a real selection (selectedAt)
    // made at *this* parked window counts, not a selection carried from a light.
    return [bound(route,armed)&&!armed.requiresReview&&armed.source==='drive-arm'&&armed.selectedAt,
      bound(route,prep)&&prep.routeId===route.id&&prep.updatedAt,s.reason?.recordedAt]
      .some(at=>Number.isFinite(at)&&at>=run.from&&at<=Math.min(now,run.to+12000));
  }
  function evidence(route,source,position,now=Date.now(),detectedFrom=null){
    const s=route?.delaySession,r=s?.clockRun,departure=source==='candidate'||source==='auto';
    if(!route||route.endedAt||route.pausedAt||!bound(route,s)||s.consumed||!span(r)||!fresh(r.to,now,departure?15000:12000)||
      r.from<route.startedAt||r.from<(route.stops?.at(-1)?.timestamp||0)||!fresh(position?.timestamp,now)||
      !Number.isFinite(position?.accuracy)||position.accuracy<0||position.accuracy>35||!near(position,r.anchor))return null;
    if(departure){
      if(!Number.isFinite(detectedFrom)||detectedFrom>r.to||detectedFrom<route.startedAt||
        (source==='auto'&&!intentAt(route,s,r,now)))return null;
    }else if(source!=='manual'||s.closedAt||!s.stationary||r.to!==s.lastAt)return null;
    const from=departure?Math.max(r.from,detectedFrom):r.from;
    return r.to>from?{v:1,from,to:r.to,kind:source==='manual'?'marked':source==='auto'?'armed':'candidate',phaseId:s.phaseId,amazonStopNumber:s.amazonStopNumber}:null;
  }
  function acceptedEvidence(route,candidate,at){
    return candidate?.v===1&&candidate.kind==='candidate'&&bound(route,candidate)&&span(candidate)&&fresh(candidate.to,at,15000)?
      {...candidate,kind:'accepted'}:null;
  }
  function measured(stop){
    const t=stop?.deliveryClock;
    if(t?.v!==1||!span(t)||t.kind!==({manual:'marked',auto:'armed',suggested:'accepted'})[stop.source]||
      !fresh(t.to,stop.timestamp,15000)||t.phaseId!==stop.phaseId||t.amazonStopNumber!==stop.amazonStopNumber)return null;
    return t.to-t.from;
  }
  function stopClock(route, now = Date.now()) {
    const base={ms:0,showTime:false,label:'STOP CLOCK',detail:'Waiting for a delivery',state:'waiting',progress:0};
    const timed=(ms,state,detail)=>({...base,ms,showTime:true,state,detail,progress:Math.min(1,ms/180000)});
    if (!route||route.endedAt)return base;
    if(route.pausedAt)return {...base,state:'paused',detail:'Route paused'};
    const s=route.delaySession;
    if(!s)return base;
    if(s.consumed){
      const stop=route.stops?.at(-1),ms=measured(stop);
      return ms&&fresh(stop.timestamp,now,15000)&&!s.closedAt?timed(ms,'done','Recorded · parked time'):{...base,state:'done',detail:'Ready for the next delivery'};
    }
    if(!fresh(s.lastAt,now))return {...base,state:'gap',detail:'Waiting for fresh GPS'};
    const r=s.clockRun;
    if(!bound(route,s)||s.closedAt||!s.stationary||!span(r)||r.to!==s.lastAt)return base;
    if(!intentAt(route,s,r,now))return r.to-r.from>=60000?{...base,state:'candidate',detail:'Stationary · delivery unconfirmed'}:base;
    return timed(r.to-r.from,'parked','Armed stop · parked time');
  }
  function normalizeSweeps(items) {
    const seen = new Set();
    return (Array.isArray(items) ? items : []).filter(item => item && typeof item === 'object').map(item => ({
      version: 1, id: String(item.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0,160),
      timestamp: integer(item.timestamp, 8640000000000000),
      sourceRouteId: String(item.sourceRouteId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0,160),
      stops: integer(item.stops), packages: integer(item.packages),
      afterCompletedStop: integer(item.afterCompletedStop),
      beforePlannedStops: integer(item.beforePlannedStops), afterPlannedStops: integer(item.afterPlannedStops),
      beforeTotalPackages: integer(item.beforeTotalPackages), afterTotalPackages: integer(item.afterTotalPackages)
    })).filter(item => item.id && item.timestamp && item.stops > 0 && item.beforePlannedStops != null && item.afterPlannedStops != null && item.beforePlannedStops - item.afterPlannedStops === item.stops && !seen.has(item.id) && seen.add(item.id)).slice(-200);
  }
  function applySweep(route, input, now = Date.now(), id = '') {
    if (!route || route.endedAt) throw new Error('Start or resume a route first.');
    if (!integer(now, 8640000000000000)) throw new Error('The handoff time is invalid.');
    const sweeps = normalizeSweeps(route.sweeps);
    if (sweeps.some(item => item.id === id)) return false;
    if (sweeps.length >= 200) throw new Error('This route has reached the handoff limit.');
    const completed = route.stops?.length || 0, planned = integer(route.plannedStops), stops = integer(input.stops), packages = integer(input.packages);
    if (planned == null || !stops || stops > Math.max(0, planned - completed)) throw new Error('Enter the number of remaining stops handed to the other driver.');
    if (input.packages !== '' && input.packages != null && packages == null) throw new Error('Packages must be a whole number, or leave it blank if unknown.');
    const total = integer(route.totalPackages), delivered = (route.stops || []).reduce((sum, stop) => sum + (integer(stop.packageCount) || 0), 0);
    if (total != null && packages != null && packages > Math.max(0, total - delivered)) throw new Error('Transferred packages cannot exceed the uncounted packages in your plan.');
    if (!/^[a-zA-Z0-9_-]{1,160}$/.test(id)) throw new Error('A handoff ID is required.');
    const event = {version: 1, id, sourceRouteId: String(route.id || ''), timestamp: now, stops, packages, afterCompletedStop: completed, beforePlannedStops: planned, afterPlannedStops: planned - stops, beforeTotalPackages: total, afterTotalPackages: total != null && packages != null ? total - packages : null};
    route.sweeps = [...sweeps, event];
    route.plannedStops = event.afterPlannedStops;
    route.totalPackages = event.afterTotalPackages;
    if (event.afterTotalPackages == null) { route.packageCountComplete = false; route.packagePlanUnknownAfterSweep = true; }
    // Original/rescue phase loads remain an audit trail, not delivered counts.
    return event;
  }
  function sweepSummary(route) {
    const events = normalizeSweeps(route?.sweeps);
    return {events, count: events.length, stops: events.reduce((sum, item) => sum + item.stops, 0), packages: events.length && events.every(item => item.packages != null) ? events.reduce((sum, item) => sum + item.packages, 0) : null};
  }
  function sweepHtml(route) {
    const s = sweepSummary(route);
    return s.count ? `<div class="report-highlight sweep-report"><span>Help received · got swept</span><b>${s.stops} stops handed off${s.packages == null ? ' · package count unknown' : ` · ${s.packages} packages`}</b><p>Across ${s.count} handoff${s.count === 1 ? '' : 's'}. Not counted as your completed deliveries. Your remaining plan was reduced.</p></div>` : '';
  }
  // Read-only projection of the same estimate used by Live and Drive. Never
  // mutate a pause, snapshot or stop when trying a different break duration.
  function outlook(route,eta,minutes=0) {
    if (!route) return {reason:'Start a route for a finish estimate.'};
    if (route.driveExperience==='basic') return {reason:'Hands-free mode counts GPS stops without a planned finish.'};
    if (!(route.plannedStops>0)) return {reason:'A stop target is needed to estimate the finish.'};
    if (route.stops.length>=route.plannedStops) return {reason:'Plan reached. The route is still recording until you finish it.',done:true};
    if (!eta||![eta.lowAt,eta.highAt].every(Number.isFinite)||(!eta.historyCount&&route.stops.length<2))
      return {reason:'Waiting for two stops or a similar route in History.'};
    const extra=[0,10,15,30].includes(minutes)?60000*minutes:0;
    return {low:eta.lowAt+extra, high:eta.highAt+extra, reason:
      (route.pausedAt?'Assumes you resume now. ':'')+eta.confidence[0].toUpperCase()+eta.confidence.slice(1)+' confidence · '+
      (eta.historyCount?eta.historyCount+' comparable shift'+(eta.historyCount===1?'':'s'):'this shift only')+'.'};
  }
  function createGlance(api){
    const id=name=>document.getElementById(name),dialog=id('shiftGlance');
    const set=(name,value)=>{const el=id(name);if(el&&el.textContent!==value)el.textContent=value;};
    let activeId=null,eta=null,pressure=false,quotaChecked=0,anchor=null,delta=0,reportedAt=0;
    const forecastText=f=>f.low?api.formatRange(f.low,f.high):f.done?'Plan reached':'—';
    const estimate=()=>{
      if(!dialog.open)return;
      const route=api.route(),mins=Number(dialog.querySelector('input:checked')?.value)||0;
      const baseline=outlook(route,eta),candidate=outlook(route,eta,mins);
      set('breakPlanTitle',candidate.low&&mins?'With '+mins+' extra minutes':'Estimated finish');
      set('breakPlanWindow',forecastText(candidate));
      set('breakPlanEvidence',(candidate.low&&mins?'Current: '+forecastText(baseline)+'. ':'')+candidate.reason);
      id('breakPlanChoices').hidden=!candidate.low;
    };
    function checkQuota(){
      if(!navigator.storage?.estimate||Date.now()-quotaChecked<300000)return;
      quotaChecked=Date.now();
      try{navigator.storage.estimate().then(s=>{
        const low=s.quota>0&&Number.isFinite(s.usage)&&s.usage/s.quota>=.85;
        if(low!==pressure){pressure=low;status();}
      }).catch(()=>{});}catch{}
    }
    function status(){
      if(document.hidden)return;
      const route=api.route(),basic=route?.driveExperience==='basic',dialogOpen=dialog.open;
      if(!dialogOpen&&!document.querySelector('#driveView.active,#liveView.active'))return;
      const {device,action,blocked,unresolved,gps,verified}=api.status();
      const gpsText=id('gpsStatus')?.textContent||'',cloud=id('cloudText')?.textContent||'Cloud off';
      const gpsBad=gps.gpsKind==='error'||/blocked|unavailable|weak|outlier|poor|stale/i.test(gpsText)||gps.gpsLabel.startsWith('Weak');
      const failed=device==='error'||action==='error',saving=action==='pending'||device==='saving'&&!verified;
      const saved=!route?'No active route':blocked?'Check window':failed?'Check save':saving?'Saving…':globalThis.RouteHeatPractice?'Practice only':verified?'Saved on device':'Verifying…';
      let signal='';
      if(route)signal=blocked||failed?saved:pressure?'Low storage':device==='degraded'?'Limited backup':
        unresolved?'Check stop':cloud==='Sync error'?'Sync error':delta?'ETA '+(delta>0?'+':'')+delta+' min':'';
      const brief=id('driveBrief');
      set('driveBriefSave',!route?'Shift overview':signal||saved);
      if(brief.dataset.alert!==String(!!signal))brief.dataset.alert=String(!!signal);
      set('routeSaveStatus',!route?'No active route':saved);
      if(basic){
        id('basicBrief').hidden=false;
        set('basicBrief',(signal||saved)+' · Overview');
      }else if(!id('basicBrief').hidden)id('basicBrief').hidden=true;
      if(!dialogOpen)return;
      set('shiftSaved',saved);
      set('shiftGps',/blocked|unavailable|outlier/i.test(gpsText)?gpsText:gps.gpsLabel);
      set('shiftCloud',cloud);
      const alerts=[];
      if(blocked)alerts.push('Another window may be recording. Check that window before resuming here.');
      else if(failed)alerts.push('A save failed. Keep RouteHeat open and retry while parked.');
      else if(device==='degraded')alerts.push('Limited device protection. Keep this window open and make a portable backup.');
      if(pressure)alerts.push('Device storage is running low. Back up first, then free space outside RouteHeat. Never clear site data.');
      if(gpsBad)alerts.push('GPS fixes may be missing. While parked, allow location and wait for a reliable signal.'+(basic?' Automatic counting needs GPS.':' Confirm logged stops before adding any manually.'));
      if(unresolved)alerts.push('There is an unresolved stop. Check recent activity and the pending suggestion before entering a stop.');
      if(cloud==='Sync error')alerts.push('Cloud sync needs attention. Check your account and network before retrying. Device saves are separate.');
      else if(cloud==='Offline')alerts.push('Cloud updates wait for a connection. Check your device save before closing.');
      if(delta)alerts.push('Estimated finish shifted '+Math.abs(delta)+' minutes '+(delta>0?'later':'earlier')+'. Allow time for breaks.');
      set('shiftAlerts',alerts.join(' '));id('shiftAlerts').hidden=!alerts.length;
      id('shiftRetry').hidden=blocked||!route||!(failed||device==='degraded');
      id('shiftSync').hidden=cloud!=='Sync error';
      id('shiftLocate').hidden=!gpsBad;
    }
    function totals(){
      if(!dialog.open)return;
      const route=api.route(),rows=id('shiftBreakdown');
      rows.parentElement.hidden=!route;
      if(!route)return;
      const data=api.breakdown(route),signature=JSON.stringify(data);
      if(signature===rows.dataset.readings)return;
      rows.dataset.readings=signature;
      rows.replaceChildren(...data.map(([label,value])=>{
        const row=document.createElement('div'),k=document.createElement('dt'),v=document.createElement('dd');
        k.textContent=label;v.textContent=value;row.append(k,v);return row;
      }));
    }
    function render(route,estimateNow){
      if(document.hidden)return;
      if(activeId!==route?.id){
        activeId=route?.id;anchor=null;delta=0;reportedAt=0;
        if(route)checkQuota();
      }
      eta=estimateNow;
      const f=outlook(route,eta);
      if(f.low){
        const token=[route.plannedStops,route.pausedAt||0,route.pauses?.length||0].join(':');
        if(!anchor||anchor.token!==token){anchor={token,at:eta.centerAt};delta=0;}
        if(route.stops.length>=6&&Math.abs(eta.centerAt-anchor.at)>=900000){
          delta=Math.round((eta.centerAt-anchor.at)/60000);reportedAt=Date.now();anchor.at=eta.centerAt;
        }else if(Date.now()-reportedAt>=120000)delta=0;
      }else{anchor=null;delta=0;}
      if(route?.driveExperience!=='basic'){
        set('driveBriefLabel',!route?'':route.pausedAt?'Paused':f.low?'Est.':'');
        set('driveBriefEta',!route?'Ready to start':f.low?forecastText(f):f.done?'Plan reached':route.plannedStops>0?'Learning pace':'No target');
        if(id('liveView').classList.contains('active')){
          set('finishProjection',forecastText(f));
          if(!f.low)set('etaConfidence',f.reason);
        }
        set('driveFinish',forecastText(f));
        if(!f.low)set('driveEtaConfidence',f.reason);
      }
      status();estimate();totals();
    }
    dialog.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
    dialog.addEventListener('change',estimate);
    id('dismissShift').addEventListener('click',()=>dialog.close());
    id('shiftRetry').addEventListener('click',()=>{api.retry();status();});
    id('shiftSync').addEventListener('click',()=>{dialog.close();id('cloudBtn').click();});
    id('shiftLocate').addEventListener('click',()=>{dialog.close();id('locateBtn').click();});
    document.querySelectorAll('[data-shift-glance]').forEach(el=>el.addEventListener('click',()=>{
      if(dialog.open)return;
      dialog.querySelector('input[value="0"]').checked=true;
      dialog.showModal();dialog.scrollTop=0;
      const route=api.route();render(route,route&&route.driveExperience!=='basic'?api.estimate(route):null);checkQuota();
    }));
    dialog.addEventListener('close',()=>{id('shiftBreakdown').replaceChildren();delete id('shiftBreakdown').dataset.readings;});
    return {render,status};
  }
  root.RouteHeatDrive1020 = Object.freeze({stopClock, evidence, acceptedEvidence, measured, normalizeSweeps, applySweep, sweepSummary, sweepHtml,outlook,createGlance});
})(typeof window !== 'undefined' ? window : globalThis);
