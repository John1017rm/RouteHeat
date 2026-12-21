/* Read-only view of finished route events. No listeners on Drive, storage writes,
 * GPS watcher, network, or client-specific receipt schema. */
(function(root) {
  'use strict';
  const list=v=>Array.isArray(v)?v:[], int=v=>((typeof v==='number'||typeof v==='string'&&/^\d+$/.test(v))&&Number.isSafeInteger(Number(v))&&Number(v)>=0)?Number(v):null;
  const instant=v=>{const n=int(v);return n>0&&n<=8640000000000000?n:null;};
  const num=v=>v===null?'—':v.toLocaleString(), duration=v=>{const min=Math.max(0,Math.round(v/60000));return min>=60?Math.floor(min/60)+'h '+String(min%60).padStart(2,'0')+'m':min+'m';};
  const kinds=Object.freeze({stop:'Stops',tote:'Totes',pause:'Breaks',rescue:'Rescues',gap:'Trail breaks',sweep:'Handoffs'});
  const civilTime=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'});
  function pauseUnion(route) {
    const start=instant(route.startedAt),end=instant(route.endedAt);if(!start||!end||end<=start)return null;
    const all=[];for(const p of list(route.pauses)){const a=instant(p?.startedAt),b=instant(p?.endedAt);if(!a||!b||b<a)return null;const left=Math.max(start,a),right=Math.min(end,b);if(right>left)all.push([left,right]);}
    all.sort((a,b)=>a[0]-b[0]);let last=start,ms=0;for(const [a,b] of all){ms+=Math.max(0,b-Math.max(last,a));last=Math.max(last,b);}
    return end-start-ms;
  }
  function context(saved){
    return {rescue:list(saved.phases).filter(x=>x?.type==='rescue').length,handoffs:root.RouteHeatDrive1020.sweepSummary(saved).count};
  }
  function comparison(saved,history,locations) {
    const family=saved.routeFamily,start=instant(saved.startedAt),work=pauseUnion(saved),count=list(saved.stops).length;
    if(!family?.id||Number(family.confidence||0)<.65||count<15||!start||work==null||work<900000)return null;
    const c=context(saved),recovered=r=>list(r.corrections).some(x=>/checkpoint|recover/i.test(String(x?.type||'')));
    if(recovered(saved))return null;
    let best=null;
    for(const s of list(history)){
      if(!s||String(s.id)===String(saved.id)||!s.id||!instant(s.endedAt)||Number(s.endedAt)>start||s.routeFamily?.id!==family.id||Number(s.routeFamily?.confidence||0)<.65||recovered(s))continue;
      const marks=list(s.stops),n=marks.length;if(n<15||Math.abs(n-count)>count*.15)continue;
      const loc=marks.reduce((a,x)=>a+Math.max(1,int(x?.locationCount)||1),0);if(Math.abs(loc-locations)>locations*.15)continue;
      const peer=context(s);if(peer.rescue!==c.rescue||peer.handoffs!==c.handoffs)continue;
      const time=pauseUnion(s);if(time==null||time<900000)continue;
      if(!best||s.endedAt>best.endedAt)best={id:s.id,endedAt:Number(s.endedAt),delta:work-time,stops:n,locations:loc};
    }
    return best;
  }
  function model(saved={},history=[],quality=null) {
    const marks=list(saved.stops),totes=list(saved.totes),stops=marks.length,locations=marks.reduce((n,s)=>n+Math.max(1,int(s?.locationCount)||1),0),packages=root.RouteHeatPackages.summary(saved);
    const start=instant(saved.startedAt),end=instant(saved.endedAt),events=[],shifts=list(saved.phases),rescues=shifts.filter(p=>p?.type==='rescue'),original=shifts.filter(p=>p?.type==='original');
    const final=int(saved.plannedStops),sweeps=root.RouteHeatDrive1020.sweepSummary(saved),snapshot=list(saved.forecastSnapshots).find(p=>p?.stage==='start'&&int(p.planned)!=null),phaseLoad=original.length===1?int(original[0].plannedStopsAdded):null;
    // Older normalized records may contain a synthetic main phase inferred from stop count.
    // Prefer the actual setup snapshot. Never invent an opening plan from completed stops.
    const initial=snapshot?int(snapshot.planned):final!=null&&phaseLoad!=null&&(!sweeps.count||rescues.length||phaseLoad!==final)?phaseLoad:null;
    const added=rescues.some(p=>int(p.plannedStopsAdded)==null)?null:rescues.reduce((n,p)=>n+int(p.plannedStopsAdded),0),handed=sweeps.stops;
    const adjustment=initial!=null&&added!=null&&final!=null?final-(initial+added-handed):null;
    const add=(kind,t,to=t)=>{t=instant(t);to=instant(to);if(!start||!end||end<=start||!t||!to||t<start||t>end||to<t)return;events.push({kind,t,end:Math.min(end,to)});};
    marks.forEach(s=>add('stop',s?.timestamp));totes.forEach(s=>add('tote',s?.timestamp));rescues.forEach(p=>add('rescue',p.startedAt));sweeps.events.forEach(s=>add('sweep',s.timestamp));list(saved.pauses).forEach(p=>{if(instant(p?.endedAt))add('pause',p?.startedAt,p.endedAt);});
    // Use already-verified gap boundaries from the report's existing quality pass.
    // An explicitly saved split with no before/after fixes is only a point marker;
    // a device diagnostic count by itself has NO timestamp and is never positioned.
    const breaks=new Set(list(saved.trackBreakTimes).map(instant).filter(Boolean)),placed=new Set();
    for(const g of list(quality?.gapDetails)){const a=instant(g.from?.timestamp),b=instant(g.to?.timestamp);if(a&&b&&a>=start&&b<=end&&b>=a&&!placed.has(b)){add('gap',a,b);placed.add(b);}}
    breaks.forEach(t=>{if(!placed.has(t))add('gap',t);});
    events.sort((a,b)=>a.t-b.t);
    return {stops,locations,packages,start,end,events,plan:{initial,added,handed,final,adjustment},match:comparison(saved,history,locations)};
  }
  function ribbon(m){
    if(!m.start||!m.end||m.end<=m.start||!m.events.length)return '<p class="sr11-note">No timestamped events in the saved shift window. No ribbon was inferred.</p>';
    const x=t=>Math.min(998,Math.max(2,Math.round(2+996*(t-m.start)/(m.end-m.start)))),cells=[{},{},{},{}],seen=new Set(),paths={stop:[],tote:[],pause:[],rescue:[],gap:[],sweep:[]};
    for(const e of m.events){
      const c=cells[Math.min(3,Math.floor(4*(e.t-m.start)/(m.end-m.start)))];c[e.kind]=(c[e.kind]||0)+1;
      const at=x(e.t),finish=x(e.end),key=e.kind+':'+at+':'+finish;if(seen.has(key))continue;seen.add(key);
      // Distinct silhouettes in addition to color: stop ticks, tote diamonds,
      // rescue flags, handoff chevrons, pause spans and dashed breaks.
      const d=e.kind==='stop'?'M'+at+' 22v9':e.kind==='tote'?'M'+at+' 11l5 5 -5 5 -5 -5z':e.kind==='rescue'?'M'+at+' 18V3l8 3 -8 4':e.kind==='sweep'?'M'+(at-4)+' 41l4 -5 4 5':e.kind==='gap'?'M'+at+' 13H'+finish+'v21':'M'+at+' 37H'+Math.max(at+2,finish);
      paths[e.kind].push(d);
    }
    const svg='<svg class="sr11-trail" viewBox="0 0 1000 44" preserveAspectRatio="none" aria-hidden="true"><path class="sr11-base" d="M2 26h996"/>'+Object.entries(paths).filter(([,a])=>a.length).map(([k,a])=>'<path class="sr11-mark sr11-'+k+'" d="'+a.join(' ')+'"/>').join('')+'</svg>';
    const keys=Object.keys(kinds).filter(k=>paths[k].length),legend=keys.map(k=>'<span><i class="sr11-key-'+k+'" aria-hidden="true"></i>'+kinds[k]+'</span>').join('');
    const quarters=cells.map((group,i)=>'<li><strong>'+duration((m.end-m.start)*i/4)+' – '+duration((m.end-m.start)*(i+1)/4)+'</strong><span>'+ (Object.entries(group).map(([k,n])=>kinds[k]+' '+num(n)).join(' · ')||'No timed events')+'</span></li>').join('');
    return '<figure><figcaption>Route ribbon <small>'+duration(m.end-m.start)+' elapsed</small></figcaption>'+svg+'<div class="sr11-range"><span>Start · '+civilTime.format(m.start)+'</span><span>'+civilTime.format(m.end)+' · End</span></div><div class="sr11-legend">'+legend+'</div></figure><details class="sr11-timeline"><summary>Read the timeline</summary><ol>'+quarters+'</ol><p>The start and finish use this device’s time zone. Breaks include time between route phases. Trail breaks are recorded discontinuities, not measured outage durations. Untimed events are excluded from the ribbon.</p></details>';
  }
  function html(m){
    const p=m.plan,pk=m.packages,known=p.final!=null,delta=known?m.stops-p.final:null,planNote=delta==null?'Final stop plan not recorded.':delta===0?'Recorded stops match the final plan.':num(Math.abs(delta))+' '+(delta>0?'above':'below')+' the saved final plan.';
    const rows=[['Original plan',num(p.initial)],['Rescue additions',p.added==null?'—':'+'+num(p.added)],['Handed to another driver','−'+num(p.handed)]];
    if(p.adjustment)rows.push(['Other plan difference',(p.adjustment>0?'+':'−')+num(Math.abs(p.adjustment))]);
    rows.push(['Final stop plan',num(p.final)]);
    const ledger='<dl class="sr11-ledger">'+rows.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl>';
    const pkgText=pk.countedStops===0?'Not recorded':num(pk.delivered)+(pk.complete?'':' + unknown'),coverage=pk.complete&&pk.totalStops===1?'1 stop counted':pk.complete?'All '+num(pk.totalStops)+' stops counted':num(pk.countedStops)+' of '+num(pk.totalStops)+' stops counted';
    const diff=m.match?Math.round(Math.abs(m.match.delta)/60000):null;
    const ref=m.match?'<p class="sr11-comparison"><b>Matched shift</b> '+(diff<1?'Within a minute of':diff+' min '+(m.match.delta>0?'longer':'shorter')+' than')+' your previous comparable shift’s active time ('+num(m.match.stops)+' stops, '+num(m.match.locations)+' locations; same GPS pattern and rescue/handoff counts). Break time excluded.</p>':'';
    const missing=(p.initial==null||p.final==null||p.added==null)?' A dash means the saved record cannot establish that quantity.':'';
    return '<header><div><span class="sr11-kicker">WORKDAY RECORD</span><h3>Shift receipt</h3></div><span class="sr11-stamp" aria-hidden="true">RH / 12</span></header><dl class="sr11-totals"><div><dt>Stops completed</dt><dd>'+num(m.stops)+'</dd></div><div><dt>Locations</dt><dd>'+num(m.locations)+'</dd></div><div><dt>Packages logged</dt><dd>'+pkgText+'</dd><small>'+coverage+'</small></div></dl>'+ledger+'<p class="sr11-note">'+planNote+missing+(p.adjustment?' The recorded phase loads and handoffs do not fully explain the final plan; the difference is not counted as a delivery.':'')+'</p>'+ribbon(m)+ref;
  }
  function render(el,saved,history,quality){if(!el)return;const result=model(saved,history,quality);el.innerHTML=html(result);el.hidden=false;}
  root.RouteHeatReceipt=Object.freeze({model,html,render});
})(typeof window!=='undefined'?window:globalThis);
