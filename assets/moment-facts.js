/* RouteHeat 12 · local delivery evidence. No network, GPS watch, timer or write
   here. Only record/reconcile modify the route's optional Moments ledger. */
((root)=>{
  'use strict';
  const HOUR=3600000, DAY=86400000, DEG=Math.PI/180, EARTH=6371000, RADIUS=32;
  const list=v=>Array.isArray(v)?v:[];
  const validTime=t=>Number.isFinite(t)&&t>0&&t<=8640000000000000;
  const integer=n=>Number.isSafeInteger(n)&&n>0;
  const plural=(n,noun)=>n+' '+noun+(n===1?'':'s');
  const eligibleSources=new Set(['manual','suggested','auto']);
  const excludedStates=new Set(['pending','unconfirmed','provisional','removed','rejected','cancelled']);
  // An order in the plan, a recovered placeholder or a tote marker isn't a delivery.
  function delivered(s,r){
    return !!s&&!!s.id&&eligibleSources.has(s.source)&&!s.corrected&&!s.pending&&!s.provisional&&!s.requiresReview
      &&!excludedStates.has(s.status)&&validTime(s.timestamp)&&validTime(r.startedAt)
      &&s.timestamp>=r.startedAt&&(r.endedAt==null||validTime(r.endedAt)&&s.timestamp<=r.endedAt);
  }

  function hourly(r,m,copy){
    if(!r?.id||r.endedAt||!m?.key||!validTime(m.at)||!copy||!validTime(r.startedAt)||r.startedAt>=m.at)return null;
    if(list(r.moments12).some(f=>f?.id===m.key))return null;
    const series=[0,0,0,0,0,0],from=m.at-HOUR,seen=new Set();
    let verified=0,stops=0,count=0,known=0,uncertain=false;
    for(const s of list(r.stops)){
      if(s?.timestamp>m.at)continue;
      if(!delivered(s,r)||seen.has(s.id)){uncertain=true;continue;}
      seen.add(s.id);verified++;
      if(s.timestamp<=from)continue;
      const bucket=Math.max(0,Math.ceil((s.timestamp-from)/600000)-1);
      series[bucket]++;stops++;
      const n=parcels(s);
      if(n!==null){count+=n;known++;}
    }
    const context=[uncertain?'':remaining(verified,plan(r)),m.comparison&&!uncertain?copy.detail:'',copy.eta].filter(Boolean).join(' · ');
    const detail=plural(stops,uncertain?'verified stop':'stop')+' · '+(known?plural(count,'package')+' counted':'No package counts');
    return {id:m.key,category:'hourly',kind:'hourly',value:String(stops),priority:91,
      tone:uncertain||!m.comparison?'steady':copy.tone,unit:uncertain?'verified '+(stops===1?'stop':'stops'):stops===1?'stop':'stops',
      title:r.startedAt>from?'Since you started':'Your last hour',detail,context:context||copy.when||'',
      at:m.at,series};
  }

  // The ledger lives with the route. Only save actual events; rendering a
  // preview, dismissal or replay must never earn a second copy of a fact.
  function record(r,entries){
    if(!r?.id)return [];
    const known=new Set(list(r.moments12).map(f=>f?.id)),added=[];
    for(const f of list(entries)){
      if(!f?.id||!f.kind||f.preview||known.has(f.id))continue;
      known.add(f.id);
      added.push({...f,at:validTime(f.at)?f.at:Date.now(),read:!!f.read,sounded:!!f.sounded});
    }
    if(added.length)r.moments12=[...list(r.moments12),...added];
    return added;
  }
  function reconcile(r){
    if(!list(r?.moments12).length)return false;
    const valid=[],seen=new Set(),byStop=new Map(),total=plan(r),totes=new Set(list(r.totes).map(t=>t?.id));
    const all=list(r.stops);
    stopStats(r,all.length,(s,i,evidence)=>byStop.set(s.id,{seq:i+1,stop:s,...evidence}));
    let changed=false;
    for(const f of r.moments12){
      if(!f?.id||seen.has(f.id)||f.preview)continue;
      const at=byStop.get(f.stopId);
      if(f.stopId!=null&&!at||f.toteId&&!totes.has(f.toteId))continue;
      if(f.kind==='finish'&&!r.endedAt)continue;
      if(f.seq!=null){
        if(!at||f.seq!==at.seq||f.verified!==at.verified||f.at!==at.stop.timestamp)continue;
        if(f.progress&&f.plan!==total)continue;
        if(f.counted!=null&&f.counted!==at.packages||f.locations!=null&&f.locations!==at.locations)continue;
        if(f.category==='places'&&!trustworthy(at.stop))continue;
        if(f.plan!==total&&f.context===remaining(f.verified,f.plan)){
          // A change to the plan cannot invalidate an actual package record.
          f.context='At stop '+f.verified;
          changed=true;
        }
      }
      valid.push(f);seen.add(f.id);
    }
    if(valid.length!==r.moments12.length){r.moments12=valid;changed=true;}
    return changed;
  }
  function gallery(){
    // Isolated, static illustrative data. Never feed examples through record().
    return [
      ['progress','half','Halfway there!','50%','90 stops down. 90 to go.','90 of 180 planned stops',50],
      ['packages','packages','Package 300!','300','4 at this stop took you to 302 counted packages.','90 stops remaining'],
      ['places','sameMinute','Same minute yesterday!','2:17 PM','You logged a delivery near here at 2:17 PM yesterday.','Two shifts · the same clock minute'],
      ['records','streak','Five in a row!','5×','5 consecutive multi-location stops covered 13 locations.','41 stops remaining'],
      ['hourly','hourly','Your last hour','24','24 stops · 39 packages counted','52 stops remaining · Est. finish 5:30–5:50 PM'],
      ['records','insight','Rhythm up','28%','1m 12s between stops · 1m 40s recent median','Stop 87 · 2:17 PM',null,'positive','quicker'],
      ['records','insight','Longer section','45%','2m 25s between stops · 1m 40s recent median','Stop 88 · 2:20 PM',null,'notice','longer'],
      ['finish','finish','Shift saved!','180','180 stops · 216 locations · 322 packages counted','Saved on this device'],
      ['progress','quarter','One quarter down!','25%','45 stops complete. 135 left.','45 of 180 planned stops',25],
      ['progress','threeQuarter','Home stretch!','75%','135 stops complete. 45 left.','135 of 180 planned stops',75],
      ['progress','complete','180 of 180!','100%','You covered the whole plan. The route stays open.','180 of 180 planned stops',100],
      ['progress','stops','200 stops!','200','You’ve reached 200 stops on 3 delivery days this month.','4 stops remaining'],
      ['packages','drop','That was a big one.','14','14 packages at one stop, your largest count this shift so far.','52 stops remaining'],
      ['places','visits','Your most visited area','17','You’ve logged deliveries near here on 17 distinct routes.','Includes this shift · approximate area'],
      ['places','return','Back after months','91','Days since your last recorded stop around here.','Last visited · Sep 12'],
      ['records','tote','Fullest tote so far','28','Packages counted while tote 6 was open. Previous high: 25.','90 stops remaining'],
      ['records','lifetime','Lifetime locations','1,000','Confirmed delivery locations across this shift and saved routes.','74 stops remaining'],
      ['records','rescue','Rescue contribution','10','10 stops on this rescue · 15 packages counted.','7 stops remaining'],
      ['records','hour','New personal best','27','27 delivery stops in a rolling hour. Previous route best: 24.','93 stops remaining']
    ].map(([category,kind,title,value,detail,context,progress,tone,unit])=>({
      id:'preview:'+kind+(tone?':'+tone:''),preview:true,tone,unit,category,kind,title,value,detail,context,priority:100,
      ...(kind==='insight'?{timing:[tone==='positive'?'1m 12s':'2m 25s','1m 40s']}:{}),
      ...(progress?{progress}:{}),...(kind==='hourly'?{series:[4,2,6,5,3,4]}:{})
    }));
  }

  const loc=s=>integer(s.locationCount)&&s.locationCount<=20&&!s.unknownLocationCount?s.locationCount:0;
  const parcels=s=>s.estimatedPackages||s.packageCountEstimated?null:root.RouteHeatPackages.count(s.packageCount);
  function plan(r){
    // Sweeps and rescue additions are already reflected in plannedStops.
    const phase=list(r.phases).at(-1);
    return integer(r.plannedStops)&&!(phase?.type==='rescue'&&phase.plannedStopsAdded===0)?r.plannedStops:null;
  }
  const remaining=(n,total)=>total===null?'':plural(Math.max(0,total-n),'stop')+' remaining';

  const zones=new Map();
  function civil(r,time){
    if(!validTime(time))return null;
    const zone=r.timeZone||r.timezone||r.atmosphere?.timezone;
    let year,month,day,hour,minute;
    if(typeof zone==='string'&&zone.length>0&&zone.length<=80){
      try{
        let f=zones.get(zone);
        if(!f){
          f=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
          if(zones.size>24)zones.clear();
          zones.set(zone,f);
        }
        const p=Object.fromEntries(f.formatToParts(time).map(t=>[t.type,Number(t.value)]));
        ({year,month,day,hour,minute}=p);
      }catch{/* Older saved shifts may only have a numeric offset. */}
    }
    if(!year){
      const offset=r.timeZoneOffsetMinutes;
      if(Number.isInteger(offset)&&Math.abs(offset)<=14*60){
        // getTimezoneOffset() has the opposite sign to an ISO UTC offset.
        const d=new Date(time-offset*60000);
        year=d.getUTCFullYear();month=d.getUTCMonth()+1;day=d.getUTCDate();hour=d.getUTCHours();minute=d.getUTCMinutes();
      }else{
        if(zone||offset!=null)return null;
        const d=new Date(time);
        year=d.getFullYear();month=d.getMonth()+1;day=d.getDate();hour=d.getHours();minute=d.getMinutes();
      }
    }
    const date=Date.UTC(year,month-1,day);
    return {ordinal:date/DAY,monthSerial:year*12+month,day,minute:hour%24*60+minute,date};
  }
  const clock=m=>(Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+(m>=720?' PM':' AM');
  const stamp=c=>new Date(c.date).toLocaleDateString(undefined,{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});

  // Atlas counts one visit per route in a ~32 m area. Moments further require
  // trustworthy positions and delivery times. Neither sequence numbers nor
  // generated event IDs establish the same address across two shifts.
  const trustworthy=s=>s&&!s.estimatedLocation&&!s.manualLocation&&!s.locationReason
    &&(!s.locationSource||s.locationSource==='gps')
    &&Number.isFinite(s.lat)&&Math.abs(s.lat)<=85.051129&&Number.isFinite(s.lng)&&Math.abs(s.lng)<=180
    &&!(s.lat===0&&s.lng===0)&&Number.isFinite(s.accuracy)&&s.accuracy>0&&s.accuracy<=24
    &&(s.gpsAgeMs==null||Number.isFinite(s.gpsAgeMs)&&s.gpsAgeMs>=0&&s.gpsAgeMs<=60000);
  function stablePlace(s){
    const key=s.deliveryLocationId??s.destinationId??s.verifiedPlaceId;
    return typeof key==='string'&&key.trim()&&key.length<=192?key:null;
  }
  // A row's width scales with latitude; the last column wraps at the dateline.
  const rowHeight=64/(EARTH*DEG), rowOf=s=>Math.floor((s.lat+90)/rowHeight);
  function columns(y){return Math.max(1,Math.floor(Math.cos((y+.5)*rowHeight*DEG-Math.PI/2)*2*Math.PI*EARTH/64));}
  const xOf=(p,cols)=>Math.floor((p.lng+180)*cols/360)%cols;
  function meters(a,b){
    const dx=((a.lng-b.lng+540)%360-180)*Math.cos((a.lat+b.lat)*DEG/2);
    return Math.sqrt(dx*dx+(a.lat-b.lat)**2)*DEG*EARTH;
  }
  function nearby(grid,s,locId){
    const row=rowOf(s);
    let best=null,nearest=Infinity,second=Infinity;
    for(let y=row-1;y<=row+1;y++){
      const cols=columns(y),x=xOf(s,cols);
      for(let i=-1;i<=1;i++){
        const candidates=grid.get(y*1000000+(x+i+cols)%cols);
        if(!candidates)continue;
        for(const area of candidates){
          if(area.locId!==locId)continue;
          const d=meters(s,area);
          if(d>RADIUS)continue;
          if(d<nearest){second=nearest;best=area;nearest=d;}
          else if(d<second)second=d;
        }
      }
    }
    return {area:best,ambiguous:second-nearest<Math.min(12,s.accuracy)};
  }
  function addVisit(index,r,s){
    const locId=stablePlace(s);
    let {area}=nearby(index.grid,s,locId);
    if(!area){
      const row=rowOf(s),cell=row*1000000+xOf(s,columns(row));
      let bucket=index.grid.get(cell);
      if(!bucket){bucket=[];index.grid.set(cell,bucket);}
      // Fixed anchors avoid expanding a cluster along an entire street.
      area={lat:s.lat,lng:s.lng,locId,routes:new Set(),days:new Map(),latest:null};
      bucket.push(area);
    }
    const entry={s,r},day=Math.floor(s.timestamp/DAY);
    let entries=area.days.get(day);
    if(!entries){entries=[];area.days.set(day,entries);}
    entries.push(entry);
    if(!area.latest||s.timestamp>area.latest.s.timestamp)area.latest=entry;
    area.routes.add(String(r.id));
    index.maxVisits=Math.max(index.maxVisits,area.routes.size);
  }
  // Same local calendar date difference, not "24 hours ago". Manual taps
  // compare only to taps, detector departures only to detector departures.
  function yesterday(area,s,today){
    if(s.accuracy>12||s.gpsAgeMs>30000)return null;
    const day=Math.floor(s.timestamp/DAY);
    let found=null;
    for(let i=day-3;i<=day;i++){
      const entries=area.days.get(i);
      if(!entries)continue;
      for(const e of entries){
        const p=e.s;
        if(p.timestamp>=s.timestamp||p.accuracy>12||p.gpsAgeMs>30000
           ||(p.source==='manual')!==(s.source==='manual'))continue;
        // A shared street or adjoining house is not enough proof of a clock
        // coincidence. Without a durable place ID, require overlapping fixes.
        if(!area.locId&&meters(s,p)>Math.min(5,s.accuracy+p.accuracy))continue;
        const prior=civil(e.r,p.timestamp);
        if(!prior||today.ordinal-prior.ordinal!==1)continue;
        if(found)return null;
        found=prior;
      }
    }
    return found;
  }
  function longestHour(stops){
    let best=0;
    for(let a=0,b=0;b<stops.length;b++){
      while(stops[b].timestamp-stops[a].timestamp>HOUR)a++;
      best=Math.max(best,b-a+1);
    }
    return best;
  }
  const empty=[], archives=new WeakMap();
  function prepare(history,exclude=''){
    const idx={grid:new Map(),ids:new Set(),maxVisits:0,locations:0,stops:0,
      longest:0,multis:0,topHour:0,topDrop:0,days:[]};
    const routes=root.RouteHeatPackageInsights.dedupeRoutes(history);
    for(const r of routes){
      if(!r.id||String(r.id)===exclude||!validTime(r.endedAt)||!validTime(r.startedAt)||r.endedAt<r.startedAt)continue;
      idx.ids.add(String(r.id));
      const seen=new Set(),stops=list(r.stops);
      let streak=0,total=0,clean=true,prev=null;
      for(const s of stops){
        if(!delivered(s,r)||seen.has(s.id)){
          clean=false;streak=0;continue;
        }
        seen.add(s.id);
        idx.stops++;idx.locations+=loc(s);
        idx.topDrop=Math.max(idx.topDrop,parcels(s)||0);
        if(trustworthy(s))addVisit(idx,r,s);
        if(!loc(s)||prev&&s.timestamp<prev.timestamp)clean=false;
        if(loc(s)>1)total++;
        streak=loc(s)>1?(prev&&prev.phaseId===s.phaseId?streak+1:1):0;
        if(clean)idx.longest=Math.max(idx.longest,streak);
        prev=s;
      }
      if(!clean||!stops.length)continue;
      idx.multis=Math.max(idx.multis,total);
      if(r.endedAt-r.startedAt>=HOUR)idx.topHour=Math.max(idx.topHour,longestHour(stops));
      idx.days.push({route:r,count:stops.length});
    }
    return idx;
  }
  function archive(history,routeId){
    const h=Array.isArray(history)?history:empty;
    // intelligenceHistory() supplies a stable read-only array, replacing it
    // after sync, correction, deletion or restoration. No GPS track is walked.
    let stored=archives.get(h);
    if(!stored||stored.n!==h.length||stored.tail!==h.at(-1)){
      stored={n:h.length,tail:h.at(-1),normal:prepare(h)};
      archives.set(h,stored);
    }
    if(!routeId||!stored.normal.ids.has(String(routeId)))return stored.normal;
    if(stored.exclude!==String(routeId)){
      stored.exclude=String(routeId);
      stored.without=prepare(h,stored.exclude);
    }
    return stored.without;
  }
  function warm(history){archive(history);}

  function placeFacts(r,stops,index,emit){
    const s=stops.at(-1);
    if(!trustworthy(s))return;
    const {area,ambiguous}=nearby(index.grid,s,stablePlace(s));
    if(!area||ambiguous||area.latest.s.timestamp>=s.timestamp)return;
    const today=civil(r,s.timestamp);
    if(!today)return;
    const last=civil(area.latest.r,area.latest.s.timestamp);
    let high=index.maxVisits;
    for(let i=0;i<stops.length-1;i++){
      const candidate=stops[i];
      if(!trustworthy(candidate))continue;
      const earlier=nearby(index.grid,candidate,stablePlace(candidate)).area;
      if(earlier===area)return; // Only the first stop around here on this route earns a visit.
      if(earlier)high=Math.max(high,earlier.routes.size+1);
    }
    const visits=area.routes.size+1,prior=yesterday(area,s,today);
    if(prior){
      const apart=Math.abs(today.minute-prior.minute);
      if(!apart)emit('places','sameMinute','Same minute yesterday!',clock(today.minute),
        'You logged a delivery near here at '+clock(prior.minute)+' yesterday.',96,'sameMinute:'+stops.length,
        'Two shifts · the same clock minute');
      else if(apart<=5)emit('places','nearTime','Almost like yesterday',plural(apart,'min'),
        'Yesterday near here: '+clock(prior.minute)+'. Today: '+clock(today.minute)+'.',77,'nearTime:'+stops.length,
        plural(apart,'minute')+' apart on the clock');
    }
    if(last&&today.monthSerial-last.monthSerial-Number(today.day<last.day)>=2){
      emit('places','return','Back after months',String(today.ordinal-last.ordinal),
        'Days since your last recorded stop around here.',74,'return:'+stops.length,
        'Last visited · '+stamp(last));
    }
    if(visits>=high){
      const tied=visits===high;
      emit('places','visits',tied?'Tied for most visited':'Your most visited area',String(visits),
        'You’ve logged deliveries near here on '+plural(visits,'distinct route')+'.',tied?65:78,
        'visits:'+stops.length,'Includes this shift · approximate area');
    }
  }
  function stopStats(r,limit,visit){
    const seen=new Set(),stops=[],all=list(r.stops);
    let packages=0,counted=0,top=0,locations=0,streak=0,streakLocations=0,multis=0,ordered=true;
    for(let i=0;i<limit;i++){
      const s=all[i];
      if(!delivered(s,r)||seen.has(s.id)){
        ordered=false;streak=streakLocations=0;continue;
      }
      const prev=stops.at(-1),k=loc(s),qty=parcels(s);
      if(prev&&s.timestamp<prev.timestamp)ordered=false;
      if(k>1){
        if(prev?.phaseId!==s.phaseId)streak=streakLocations=0;
        streak++;streakLocations+=k;multis++;
      }else streak=streakLocations=0;
      locations+=k;
      if(qty!==null){packages+=qty;counted++;}
      seen.add(s.id);stops.push(s);
      if(visit)visit(s,i,{packages,counted,locations,verified:stops.length,streak,streakLocations});
      if(i!==limit-1)top=Math.max(top,qty||0);
    }
    return {stops,packages,counted,top,locations,streak,streakLocations,multis,ordered};
  }
  const crosses=(marks,before,after)=>[...new Set(marks.filter(n=>integer(n)&&before<n&&after>=n))].sort((a,b)=>a-b);
  function packageFacts(s,stats,index,opts,emit){
    const n=parcels(s);
    if(n===null)return;
    const delivered=stats.packages,prior=delivered-n,marks=[100,...list(opts.packageMarks)];
    for(let k=Math.max(200,50*(Math.floor(prior/50)+1));k<=delivered;k+=50)marks.push(k);
    const reached=crosses(marks,prior,delivered);
    if(reached.length){
      const mark=reached.at(-1);
      const detail=n+' at this stop took you to '+delivered+' counted '+(delivered===1?'package':'packages')+'.';
      const context=reached.length>1?'Also crossed '+reached.slice(0,-1).join(' · '):undefined;
      emit('packages','packages','Package '+mark+'!',String(mark),detail,97,'packages:'+mark,context,{crossed:reached});
    }
    if(n>stats.top&&(n>=5||n>=3&&index.topDrop>=2&&n>index.topDrop)){
      const personal=index.topDrop>0&&n>index.topDrop;
      emit('packages','drop',personal?'Your biggest counted drop':'That was a big one.',String(n),
        personal?plural(n,'package')+' at one stop. Your previous best was '+Math.max(index.topDrop,stats.top)+'.':
        plural(n,'package')+' at one stop, your largest count this shift so far.',personal?83:65,'drop:'+n);
    }
  }
  function toteFacts(r,limit,emit){
    const totes=list(r.totes).filter(t=>t&&!t.corrected&&t.source==='manual'&&integer(t.number)&&
      Number.isInteger(t.afterStop)&&t.afterStop>=0&&t.afterStop<limit);
    if(totes.length<2)return;
    const current=totes.at(-1);
    let largest=0,thisTote=0;
    for(let i=0;i<totes.length;i++){
      const from=totes[i].afterStop,to=totes[i+1]?.afterStop??limit;
      if(to<from)return;
      let sum=0;
      for(let j=from;j<to;j++){
        const qty=parcels(r.stops[j]);
        if(qty===null)return; // Unknown counts must not manufacture a record.
        sum+=qty;
      }
      if(i===totes.length-1)thisTote=sum;
      else largest=Math.max(largest,sum);
    }
    if(largest&&thisTote>largest&&thisTote-parcels(r.stops[limit-1])<=largest){
      emit('records','tote','Fullest tote so far',String(thisTote),
        'Packages counted while tote '+current.number+' was open. Previous high: '+largest+'.',
        72,'tote:'+current.number,undefined,{toteId:current.id});
    }
  }
  function stopFacts(r,stats,index,opts,emit,total){
    const {stops,locations,streak,streakLocations,multis,ordered}=stats,s=stops.at(-1),n=stops.length;
    if(total!=null){
      const mark=[100,75,50,25].find(m=>(n-1)*100<total*m&&n*100>=total*m);
      if(mark){
        const [kind,title]={
          25:['quarter','One quarter down!'],50:['half','Halfway there!'],
          75:['threeQuarter','Home stretch!'],100:['complete',n+' of '+total+'!']
        }[mark];
        const detail=mark===100?'You covered the whole plan. The route stays open.':
          mark===50?plural(n,'stop')+' down. '+(total-n)+' to go.':
          plural(n,'stop')+' complete. '+(total-n)+' left.';
        emit('progress',kind,title,mark+'%',detail,100+mark/25,'progress:'+total+':'+mark,
          n+' of '+total+' planned stops',{progress:mark});
      }
    }
    const custom=list(opts.stopMarks).includes(n);
    if(custom||n%25===0){
      let detail=plural(n,'verified stop')+' recorded this shift.';
      if(n>=100){
        const today=civil(r,s.timestamp);
        if(today){
          const days=new Set();
          for(const day of index.days){
            if(day.count<n||day.route.endedAt>=r.startedAt)continue;
            const c=day.civil??=civil(day.route,day.route.startedAt);
            if(c&&c.monthSerial===today.monthSerial&&c.ordinal<today.ordinal)days.add(c.ordinal);
          }
          if(days.size)detail='You’ve reached '+n+' stops on '+plural(days.size+1,'delivery day')+' this month.';
        }
      }
      emit('progress','stops',n+' stops!',String(n),detail,custom||n%50===0?88:57,'stops:'+n);
    }
    if(streak>=2){
      const best=index.longest>=2&&streak===index.longest+1;
      if(best||[3,5,10].includes(streak)||streak>10&&streak%5===0){
        emit('records','streak',best?'New multi-stop streak!':streak+' in a row!',streak+'×',
          streak+' consecutive multi-location stops covered '+streakLocations+' locations.',
          best?90:81,'streak:'+streak,best?'Previous best · '+index.longest:undefined);
      }
    }
    if(index.multis>=2&&multis===index.multis+1&&loc(s)>1){
      emit('records','multi','A new multi-stop record',String(multis),
        'Multi-location stops so far, passing your previous high of '+index.multis+'.',82,'multi:best');
    }
    const allLoc=index.locations+locations;
    const crossed=crosses([100,250,500,1000,2500,5000,10000,Math.floor(allLoc/10000)*10000],allLoc-loc(s),allLoc);
    if(crossed.length){
      const k=crossed.at(-1);
      emit('records','lifetime','Lifetime locations',k.toLocaleString(),
        'Confirmed delivery locations across this shift and saved routes.',87,'lifetime:locations:'+k);
    }
    const allStops=index.stops+n;
    if(allStops%1000===0)emit('records','lifetime','A thousand more!',allStops.toLocaleString(),
      'Verified stops across this shift and saved routes.',89,'lifetime:stops:'+allStops);
    const phase=list(r.phases).find(p=>p?.id===s.phaseId&&p.type==='rescue');
    if(phase){
      const portion=stops.filter(v=>v.phaseId===s.phaseId),num=portion.length;
      if(num===1||num%10===0||num===phase.plannedStopsAdded){
        const count=portion.reduce((a,v)=>a+(parcels(v)||0),0);
        emit('records','rescue',num===1?'First rescue stop!':'Rescue contribution',String(num),
          plural(num,'stop')+' on this rescue'+(count?' · '+plural(count,'package')+' counted':'')+'.',
          73,'rescue:'+stops.length);
      }
    }
    if(!ordered)return;
    if(s.timestamp-r.startedAt>=HOUR&&n>=20){
      let left=n-1;
      while(left&&s.timestamp-stops[left-1].timestamp<=HOUR)left--;
      const recent=n-left;
      if(recent>=20&&recent>index.topHour&&recent>longestHour(stops.slice(0,-1))){
        emit('records','hour',index.topHour?'New personal best':'Your busiest hour so far',String(recent),
          plural(recent,'delivery stop')+' in a rolling hour.'+(index.topHour?' Previous route best: '+index.topHour+'.':''),
          76,'hour:best');
      }
    }
    toteFacts(r,n,emit);
    placeFacts(r,stops,index,emit);
  }
  function build(r,history,opts={}){
    if(!r?.id||r.endedAt)return [];
    const all=list(r.stops);
    const limit=opts.stopId==null?all.length:all.findIndex(s=>s?.id===opts.stopId)+1;
    if(!limit)return [];
    const s=all[limit-1];
    if(!delivered(s,r))return [];
    const stats=stopStats(r,limit),n=stats.stops.length;
    if(stats.stops.at(-1)!==s)return [];
    const total=n===limit?plan(r):null,index=archive(history,r.id),out=[];
    const emit=(category,kind,title,value,detail,priority,id,context,extra)=>{
      out.push({id,category,kind,title,value,detail,priority,context:context??remaining(n,total),
        at:s.timestamp,stopId:s.id,seq:limit,verified:n,plan:total,...extra});
    };
    packageFacts(s,stats,index,opts,emit);
    if(!opts.packageOnly)stopFacts(r,stats,index,opts,emit,total);
    for(const f of out){
      if(f.category==='packages'||f.kind==='tote'||f.kind==='rescue')f.counted=stats.packages;
      if(f.kind==='streak'||f.kind==='lifetime'||f.kind==='multi')f.locations=stats.locations;
    }
    const existing=new Set(list(r.moments12).map(f=>f?.id));
    return out.filter(f=>!existing.has(f.id)).sort((a,b)=>b.priority-a.priority);
  }
  root.RouteHeatFacts=Object.freeze({build,record,reconcile,warm,hourly,gallery});
})(typeof window==='object'?window:globalThis);
