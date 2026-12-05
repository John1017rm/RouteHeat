/* The check-in is a civil-clock comparison, not a race or a GPS lookup. */
((root)=>{
  'use strict';
  const DAY=86400000,HOUR=3600000,positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
  const pad=n=>String(n).padStart(2,'0');
  const ordinal=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY;
  const hourAt=t=>{const d=new Date(t);return t-d.getMinutes()*60000-d.getSeconds()*1000-d.getMilliseconds();};
  function keyAt(t){const d=new Date(t);return 'hour:'+d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+':'+d.getHours();}
  function clock(t){return new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});}
  const pausedAt=(r,t)=>(positive(r.pausedAt)&&r.pausedAt<=t)||(r.pauses||[]).some(p=>positive(p?.startedAt)&&p.startedAt<=t&&(!positive(p.endedAt)||p.endedAt>t));
  function phaseAt(r,t){return (r.phases||[]).reduce((best,p)=>
    positive(p?.startedAt)&&p.startedAt<=t&&(!best||p.startedAt>=best.startedAt)?p:best,null)?.type==='rescue'?'rescue':'main';}
  function eligible(r,t){const h=hourAt(t);return r&&!r.endedAt&&!r.pausedAt&&positive(r.startedAt)&&r.startedAt<h&&!pausedAt(r,h);}
  function countAt(r,h){if(!Array.isArray(r.stops))return null;let n=0;for(const s of r.stops){
    if(!positive(s?.timestamp)||s.corrected===true||s.timestamp<r.startedAt||r.endedAt&&s.timestamp>r.endedAt||/^(?:recovered|recovery|correction)(?:-|$)/i.test(String(s.source||'')))return null;
    if(s.timestamp<=h)n++;
  }return n;}
  function comparables(r,at,history){
    const current=new Date(at),start=new Date(r.startedAt),daysIntoRoute=ordinal(current)-ordinal(start),phase=phaseAt(r,at);
    const priorArea=r.routeFamily?.id||null,rows=[];
    for(const p of history||[]){
      if(!p||p.id===r.id||!positive(p.startedAt)||!positive(p.endedAt)||p.endedAt>r.startedAt)continue;
      const priorStart=new Date(p.startedAt),target=new Date(p.startedAt);
      target.setDate(target.getDate()+daysIntoRoute);target.setHours(current.getHours(),0,0,0);
      const bt=target.getTime(),days=ordinal(current)-ordinal(target);
      if(days<1||days>28||target.getHours()!==current.getHours()||bt<p.startedAt||bt>p.endedAt||pausedAt(p,bt)||phaseAt(p,bt)!==phase)continue;
      const load=Number(r.plannedStops),other=Number(p.plannedStops)||p.stops?.length;
      if(!positive(load)||!positive(other)||Math.abs(load-other)>Math.max(8,.25*load))continue;
      const area=p.routeFamily?.id||null;if(area&&priorArea&&area!==priorArea)continue;
      const startOffset=Math.abs(priorStart.getHours()*60+priorStart.getMinutes()-start.getHours()*60-start.getMinutes());
      if(startOffset>90)continue;
      rows.push({p,bt,days,score:(area&&area===priorArea?0:1)*200+startOffset+Math.abs(load-other)});
    }
    return rows.sort((a,b)=>a.days-b.days||a.score-b.score||b.p.startedAt-a.p.startedAt);
  }
  function compute(r,now,history,eta){
    if(!eligible(r,now))return null;
    const at=hourAt(now),today=countAt(r,at);let comparison=null;
    if(today!=null)for(const c of comparables(r,at,history)){const n=countAt(c.p,c.bt);if(n!==null){comparison={at:c.bt,days:c.days,count:n};break;}}
    const usable=eta&&today!==null&&r.stops.length>=6&&Number(eta.remaining)>0&&['medium','high'].includes(eta.confidence)&&
      positive(eta.lowAt)&&positive(eta.highAt)&&eta.highAt>=eta.lowAt&&eta.lowAt>=now&&eta.highAt-now<DAY;
    return {version:1,key:keyAt(at),at,today,comparison,forecast:usable?{low:eta.lowAt,high:eta.highAt,asOf:now}:null};
  }
  function valid(m){return !!(m&&m.version===1&&positive(m.at)&&keyAt(m.at)===m.key&&
      (m.today===null||(Number.isInteger(m.today)&&m.today>=0)));}
  function copy(m){
    if(!valid(m))return null;
    const c=m.comparison,f=m.forecast,when=clock(m.at);
    const compare=c&&positive(c.at)&&Number.isInteger(c.days)&&c.days>=1&&c.days<=28&&Number.isInteger(c.count)&&c.count>=0&&m.today!==null;
    const previous=compare?(c.days===1?'yesterday':new Date(c.at).toLocaleDateString([],{month:'short',day:'numeric'})):null;
    const delta=compare?m.today-c.count:null,num=n=>n+' stop'+(n===1?'':'s');
    const title=m.today===null?'Hourly count unavailable':num(m.today)+' completed';
    const detail=compare?(c.days===1?'Yesterday':previous)+' at '+clock(c.at)+': '+num(c.count)+' · '+(delta===0?'Even':Math.abs(delta)+(delta>0?' ahead':' behind')):
      m.today===null?'This shift has stops without reliable times.':'No comparable shift at this hour.';
    let eta='';if(f&&positive(f.low)&&positive(f.high)&&f.high>=f.low&&positive(f.asOf)){
      const fmt=t=>ordinal(new Date(t))===ordinal(new Date(f.asOf))?clock(t):new Date(t).toLocaleString([],{weekday:'short',hour:'numeric',minute:'2-digit'});
      eta='Est. finish '+fmt(f.low)+(Math.abs(f.high-f.low)>=60000?'–'+fmt(f.high):'')+' · as of '+clock(f.asOf);
    }
    return {title,detail,eta,when,eyebrow:when+' CHECK-IN',tone:delta===null||delta===0?'steady':delta>0?'positive':'notice',
      evidence:eta?'Forecast as of '+clock(f.asOf)+' · estimates can change':'Completed deliveries, not Amazon stop numbers'};
  }
  let ribbon=null,last=null,wasVisible=false;
  function render(doc,m,show){
    if(!show||!m||(last!==m&&!valid(m))){if(wasVisible&&ribbon)ribbon.hidden=true;wasVisible=false;return;}
    const cards=doc.getElementById('driveCards'),dest=cards&&!cards.hidden?cards:doc.getElementById('driveView');if(!dest)return;
    if(!ribbon){
      ribbon=doc.createElement('section');ribbon.id='driveHourlyCheckin';ribbon.setAttribute('aria-label','Latest hourly check-in');ribbon.setAttribute('aria-live','off');
      for(const [tag,kind] of [['span','label'],['b','count'],['p','comparison'],['small','eta']]){const e=doc.createElement(tag);e.className='hourly-'+kind;ribbon.append(e);}
    }
    if(ribbon.parentNode!==dest){if(dest===cards)dest.prepend(ribbon);else dest.append(ribbon);}
    if(last!==m||!wasVisible){const c=copy(m);ribbon.children[0].textContent=c.eyebrow;ribbon.children[1].textContent=c.title;ribbon.children[2].textContent=c.detail;ribbon.children[3].textContent=c.eta;ribbon.children[3].hidden=!c.eta;ribbon.dataset.tone=c.tone;last=m;}
    if(!wasVisible)ribbon.hidden=false;wasVisible=true;
  }
  root.RouteHeatHourly=Object.freeze({hourAt,keyAt,eligible,compute,copy,valid,render});
})(typeof window==='object'?window:globalThis);
