/* The Drive header and Layout sample share one paint path. No clocks, observers,
   network calls, storage, route mutation or location/history lookups. */
((root)=>{
  'use strict';
  const fields=['pace','rate','remaining','locations','packages','percent'];
  const labels={ready:'Ready',learning:'Learning pace',paused:'Paused',veryfast:'Very fast',fast:'Fast pace',steady:'On pace',slow:'Slower pace',nogoal:'No pace goal'};
  const marks={ready:'·',learning:'·',paused:'Ⅱ',veryfast:'↑',fast:'↗',steady:'≈',slow:'↘',nogoal:'·'};
  const nodes=new WeakMap();
  const known=n=>Number.isSafeInteger(n)&&n>=0;
  const positive=n=>Number.isFinite(n)&&n>0;
  function paceModel({active,paused,stops,phaseId,goal}){
    // Eleven completed stops bound ten measured intervals. activeElapsed
    // excludes breaks. Never span a rescue transfer or a synthetic recovery.
    const end=active&&Array.isArray(stops)?stops.length-1:-1;
    let latest=0,earliest=0,intervals=0;
    for(let i=end;i>=0&&i>=end-10;i--){
      const stop=stops[i],time=stop?.activeElapsed;
      if(!Number.isFinite(time)||time<0||stop.corrected||stop.provisional||stop.pending||stop.requiresReview||/^(?:correction|recovered|recovery)(?:-|$)/.test(stop.source||''))break;
      if(i===end){phaseId=phaseId??stop.phaseId;latest=time;}
      if(stop.phaseId!==phaseId||(i<end&&time>=earliest))break;
      earliest=time;intervals=end-i;
    }
    // Use total active time, not an average of rates (which overweights
    // quick stops). An unfinished stop doesn't change the completed sample.
    const recent=intervals>=2?intervals*3600000/(latest-earliest):0;
    const ratio=positive(goal)?recent/goal:0;
    const tone=!active?'ready':paused?'paused':!positive(goal)?'nogoal':!recent?'learning':ratio>=1.25?'veryfast':ratio>=1.03?'fast':ratio>=.93?'steady':'slow';
    return {tone,label:labels[tone],rate:recent?recent.toFixed(1):null,intervals,goal:active&&positive(goal)?goal:null};
  }
  function totalsModel(d){
    const n=known(d.count)?d.count:0,planned=known(d.planned)&&d.planned>0?d.planned:null,
      percent=planned===null?null:Math.min(n>=planned?100:99,Math.round(100*n/planned));
    const remain=planned===null?'Left unknown':n>planned?(n-planned)+' over plan':(planned-n)+' left';
    const loc=known(d.locations)?d.locations+(known(d.locPlan)?' / '+d.locPlan:'')+' loc':'Locations —';
    const pkgPlan=known(d.packagePlan)?String(d.packagePlan)+(d.partialPlan?'+':''):null;
    const pkg=known(d.pkgDone)?d.pkgDone+(d.missing?'+':'')+(pkgPlan!==null?' / '+pkgPlan:'')+' pkg':
      pkgPlan!==null?pkgPlan+' pkg planned':'Packages —';
    return {active:d.active,stops:!d.active?'No active route':n+(planned===null?'':' / '+planned)+' stops',
      remaining:d.active?remain:'Left —',locations:d.active?loc:'Locations —',packages:d.active?pkg:'Packages —',
      percent:d.active&&percent!==null?(n>0&&100*n<planned?'<1%':percent+'%'):'Percent —',fill:d.active&&planned?Math.min(100,100*n/planned):0,
      min:0,max:d.active&&planned!==null?planned:null,value:d.active&&planned!==null?Math.min(n,planned):null};
  }
  function put(e,k,v){if(e.getAttribute(k)!==v)e.setAttribute(k,v);}
  function text(e,v){if(e.textContent!==v)e.textContent=v;}
  function ensure(host){
    if(nodes.has(host))return nodes.get(host);
    const doc=host.ownerDocument,make=(tag,cls)=>{const e=doc.createElement(tag);e.className=cls;return e;};
    const el=make('div','rh-pace-ribbon'),facts=make('div','ribbon-facts'),stops=make('strong','ribbon-stops');
    const track=make('div','ribbon-track'),fill=make('i','ribbon-fill'),ticks=make('i','ribbon-splits'),refs={};
    el.setAttribute('aria-hidden','true');facts.append(stops);
    for(const k of fields){const part=make('span','ribbon-field');part.dataset.ribbonField=k;part.hidden=true;
      if(k==='pace'){const mark=make('i','ribbon-mark'),label=make('b','ribbon-label');part.append(mark,label);refs.mark=mark;refs.label=label;}
      facts.append(part);refs[k]=part;
    }
    track.append(fill,ticks);el.append(facts,track);host.append(el);
    const d={host,el,stops,fill,refs,visible:[],prefsKey:'',reading:null,totals:null,a11y:'',fraction:null};nodes.set(host,d);return d;
  }
  function prefs(d,a){
    const chosen=Array.isArray(a.ribbonFields)?a.ribbonFields:['pace','remaining','percent'];
    const look=['gradient','splits','solid'].includes(a.ribbonLook)?a.ribbonLook:'gradient',
      palette=['pace','aurora','ember'].includes(a.ribbonPalette)?a.ribbonPalette:'pace',glow=a.ribbonGlow!==false;
    const key=[look,palette,glow,...chosen].join('|');if(key===d.prefsKey)return;
    d.prefsKey=key;d.visible=fields.filter(k=>chosen.includes(k));
    put(d.el,'data-ribbon-look',look);put(d.el,'data-ribbon-palette',palette);put(d.el,'data-ribbon-glow',String(glow));
    for(const k of fields)d.refs[k].hidden=!d.visible.includes(k);
  }
  function aria(d){
    if(!d.totals)return;
    const t=d.totals,p=d.reading,words=[t.stops];
    for(const k of d.visible){
      if(k==='pace'){if(p){words.push(p.label);if(p.goal)words.push('Goal '+p.goal+' stops per hour');}}
      else if(k==='rate'){if(p?.rate)words.push(p.rate+' stops per hour');}
      else words.push(t[k].replace(/ loc$/,' locations').replace(/ pkg( planned)?$/,' packages$1').replace('Percent —','Percent unknown').replace('<1%','Less than one percent'));
    }
    if(p?.rate&&(d.visible.includes('pace')||d.visible.includes('rate')))words.push('Recent delivery pace over the last '+p.intervals+' stop intervals, excluding breaks');
    const s=words.join('. ');
    if(d.host.getAttribute('role')==='img')put(d.host,'aria-label','Sample: '+s);
    else put(d.host,'aria-valuetext',s);
  }
  function workload(host,a,raw){
    if(!host||a.progress!=='ribbon'||a.showProgress===false)return;
    const d=ensure(host);prefs(d,a);const t=totalsModel(raw);d.totals=t;
    text(d.stops,t.stops);for(const k of ['remaining','locations','packages','percent'])if(d.visible.includes(k))text(d.refs[k],t[k]);
    if(d.fraction!==t.fill){d.fill.style.width=t.fill+'%';d.fill.hidden=t.fill===0;d.fraction=t.fill;}
    if(host.getAttribute('role')!=='img'){
      put(host,'aria-valuemax',String(t.max??100));
      if(t.value===null){if(host.hasAttribute('aria-valuenow'))host.removeAttribute('aria-valuenow');}
      else put(host,'aria-valuenow',String(t.value));
    }
    aria(d);
  }
  function reading(host,a,value){
    if(!host||a.progress!=='ribbon'||a.showProgress===false)return;
    const d=ensure(host),p=paceModel(value),last=d.reading;
    // A full paint updates preferences first. The timer only writes on a change
    // of state or displayed tenth; labels never announce each second.
    const key=[p.tone,d.visible.includes('rate')?p.rate:'',p.intervals,p.goal,d.prefsKey].join('|');
    if(last&&key===d.readKey)return;d.readKey=key;d.reading=p;
    put(d.el,'data-ribbon-tone',p.tone);
    if(d.visible.includes('pace')){text(d.refs.mark,marks[p.tone]);text(d.refs.label,p.label);}
    if(d.visible.includes('rate'))text(d.refs.rate,p.rate===null?'— /h':p.rate+' /h');
    aria(d);
  }
  function preview(host,appearance){
    if(!host)return;const a={...appearance,progress:'ribbon',showProgress:true};
    put(host,'role','img');
    workload(host,a,{active:true,count:120,planned:180,locations:153,locPlan:null,pkgDone:198,packagePlan:280,missing:0,partialPlan:false});
    reading(host,a,{active:true,paused:false,stops:Array.from({length:11},(_,i)=>({activeElapsed:Math.round(i*3600000/26)})),goal:24});
  }
  root.RouteHeatPaceRibbon=Object.freeze({workload,reading,preview,paceModel,totalsModel});
})(typeof window==='object'?window:globalThis);
