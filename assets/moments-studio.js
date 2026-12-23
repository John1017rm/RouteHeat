/* Local-only Route Moments. All writes go through the owner's route checkpoint. */
((w)=>{
 'use strict';
 const $=s=>document.querySelector(s), api=w.RouteHeatFacts, art=w.RouteHeatArt;
 const fields={progress:'Route progress',packages:'Package counts',records:'Records & awards',places:'Return visits',hourly:'Hourly check-ins',finish:'Shift saved'};
 const choices={mode:{full:'Full screen · Until I close it',compact:'Compact · 10 seconds',history:'History only · Silent',off:'Off'},frequency:{mix:'Surprise me',often:'More often',big:'Big achievements only'},motion:{full:'Full',reduced:'Reduced',off:'Off'},sound:{on:'On',off:'Off'}};
 const titles={mode:'Presentation',frequency:'Frequency',motion:'Motion',sound:'Sound'};
 const store='routeheat.moments.v12';
 const btn=(label,cls,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',fn);return b;};
 const markList=s=>[...new Set(String(s||'').split(/[,;\s]+/).map(Number).filter(n=>Number.isSafeInteger(n)&&n>0&&n<=99999))].sort((a,b)=>a-b).slice(0,32);
 const when=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
 function settings(){
   let raw={};try{raw=JSON.parse((w.RouteHeatPractice?.local??localStorage).getItem(store))||{};}catch{}
   const prefs={stopMarks:markList(raw.stopMarks),packageMarks:markList(raw.packageMarks)};
   for(const cat in fields){
     prefs[cat]={};
     for(const prop in choices){
       const v=raw[cat]?.[prop];prefs[cat][prop]=Object.hasOwn(choices[prop],v)?v:Object.keys(choices[prop])[0];
     }
   }
   return prefs;
 }
 const list=r=>Array.isArray(r?.moments12)?r.moments12.filter(m=>m&&typeof m==='object'&&Object.hasOwn(fields,m.category)&&typeof m.title==='string'&&typeof m.id==='string'):[];
 const asText=v=>['string','number'].includes(typeof v)?String(v).slice(0,320):'';
 const eligible=(prefs,f)=>prefs.frequency==='often'||f.category==='finish'||f.priority>=95||
   (prefs.frequency==='mix'&&(f.category==='hourly'||f.category==='places'||f.priority>=80));
 function create(d){
   const panel=$('#momentPanel'),scene=$('#momentScene'),back=$('#msBack'),again=$('#msUndo'),shelf=$('#msShelf'),bar=$('#msExtras'),root=$('#msContent');
   let prefs=settings(),stage=null,waiting=[],delay=0,follow=0,expiry=0,previous=null,parkedAt=0,unsafe=false,returning=false,lastWarn=0;
   const fingers=new Set();
   const blocked=()=>document.hidden||!document.hasFocus()&&document.visibilityState==='hidden'||d.blocked()||!!$('.modal.open:not(#reportModal),dialog[open]:not(#momentScene):not(#basicRecap),#autoStopSuggestion:not([hidden])');
   const settled=()=>parkedAt&&Date.now()-parkedAt<30000&&!unsafe;
   const setText=(s,v)=>{$(s).textContent=asText(v);};
   function hydrate(){prefs=settings();refresh();}
   function refresh(){
     const current=d.route(),n=list(current).filter(f=>!f.read).length;
     for(const b of document.querySelectorAll('#todayMoments,#openDayMoments')){
       const desired='Today’s Moments'+(n?' · '+n:'');
       if(b.id==='todayMoments'){b.setAttribute('aria-label',desired);b.dataset.unread=String(n>0);}else if(b.textContent!==desired)b.textContent=desired;
     }
     const mute=$('#msMute');mute.disabled=!current;mute.textContent=current?.muteShift12?'Restore shift sound':'Mute this shift';
     setText('#msStatus',!d.enabled()?'Off · previews still available':!d.audible()?'Sound muted · visual alerts available':'Choose a style for each type of highlight.');
   }
   function savePrefs(){
     try{(w.RouteHeatPractice?.local??localStorage).setItem(store,JSON.stringify(prefs));d.setting(store,JSON.stringify(prefs));refresh();}
     catch{hydrate();d.notice('Moment settings could not be saved. Free device space and try again.');}
   }
   function controls(){
     const bucket=$('#msPreferences');bucket.replaceChildren();
     for(const key in fields){
       const details=document.createElement('details'),s=document.createElement('summary'),name=document.createElement('b'),small=document.createElement('small'),grid=document.createElement('div');
       name.textContent=fields[key];s.append(name,small);details.append(s,grid);bucket.append(details);
       const update=()=>{small.textContent=choices.mode[prefs[key].mode];};update();
       for(const prop in choices){
         const label=document.createElement('label'),control=document.createElement('select');label.textContent=titles[prop];control.setAttribute('aria-label',fields[key]+' · '+titles[prop]);control.dataset.category=key;control.dataset.option=prop;
         for(const [v,t] of Object.entries(choices[prop]))control.add(new Option(t,v));
         control.value=prefs[key][prop];label.append(control);grid.append(label);
         control.onchange=()=>{prefs[key][prop]=control.value;update();savePrefs();};
       }
     }
     for(const prop of ['stopMarks','packageMarks']){
       const input=$('#'+prop);input.value=prefs[prop].join(', ');
       input.onchange=()=>{prefs[prop]=markList(input.value);input.value=prefs[prop].join(', ');savePrefs();};
     }
   }
   function openPanel(isToday){
     if(unsafe&&Date.now()-(previous?.at||0)<30000){d.notice('Review Moments after parking.');return;}
     hydrate();controls();setText('#momentPanelTitle',isToday?'Today’s Moments':'Route Moments');
     $('#msOptions').hidden=!isToday;$('#msConfig').hidden=isToday;shelf.hidden=!isToday;
     if(isToday){
       const items=list(d.route()).reverse(),seen=new Set();shelf.replaceChildren();
       for(const f of items){
         const key=f.group||f.id;if(seen.has(key))continue;seen.add(key);
         const group=items.filter(x=>(x.group||x.id)===key).sort((a,b)=>b.priority-a.priority);
         const first=group[0];
         const b=btn('', 'ms-entry',()=>present(group,'replay'));
         const caption=document.createElement('small'),title=document.createElement('strong');
         caption.textContent=when(first.at)+' · '+fields[first.category]+(group.some(m=>!m.read)?' · Unread':'');
         title.textContent=asText(first.title)+(group.length>1?'  +'+(group.length-1):'');b.append(caption,title);shelf.append(b);
       }
       if(!seen.size)shelf.textContent=d.route()?'Your highlights will appear here as you deliver.':'Start a route for today’s highlights. Find previous highlights in each Shift Receipt.';
     }
     if(!panel.open)panel.showModal();
     panel.scrollTop=0;
   }
   const demos=api.gallery();
   for(const f of demos){
     const sample=btn(asText(f.title),'ms-sample',()=>present([f],'demo'));
     sample.dataset.sample=f.kind==='insight'?'insight-'+art.tone(f):f.kind;sample.dataset.tone=art.tone(f);$('#msGallery').append(sample);
   }
   const demo=kind=>present([demos.find(f=>f.kind===kind)||demos[0]],'demo');
   $('#msTry').onclick=()=>demo('half');$('#msFeatured').onclick=()=>demo('half');
   $('#openMomentSettings').onclick=()=>openPanel(false);
   $('#todayMoments')?.addEventListener('click',()=>openPanel(true));
   $('#openDayMoments').onclick=()=>openPanel(true);
   $('#msOptions').onclick=()=>openPanel(false);
   $('#msPanelClose').onclick=()=>panel.close();
   $('#msMute').onclick=()=>{const r=d.route();if(!r||!d.writable())return;r.muteShift12=!r.muteShift12;d.mute();d.persist('moment-mute');refresh();};
   $('#msPreset').onclick=()=>{
     for(const cat in fields){prefs[cat].mode='full';prefs[cat].sound='on';}
     d.enable();savePrefs();controls();setText('#msStatus',d.audible()?'Full screen with sound · stays until closed.':'Full screen enabled. Global mute still applies. Turn on confirmation sound to hear cues.');
   };
   function signal(f,preview=false){
     if(!d.audible()||prefs[f.category]?.sound!=='on'||document.hidden||(!preview&&f.sounded))return;
     if(!preview)f.sounded=true;
     d.cue(f,preview);
   }
   function close(unread=false,viaBack=false){
     const current=stage;if(!current)return;
     stage=null;clearTimeout(follow);clearTimeout(expiry);scene.close();
     if(current.savedState&&history.state?.rhMoment===current.savedState&&!viaBack){
       returning=true;history.back();setTimeout(()=>returning=false,250);
     }
     if(current.type!=='demo'&&current.type!=='receipt'){
       if(!unread&&d.route()&&current.owner===String(d.route().id)){
         for(const f of current.items)f.read=true;
         if(d.writable())d.persist('moment-read');
       }
       refresh();
     }
     if(current.from?.isConnected&&!unread)current.from.focus({preventScroll:true});
     $('#msArt').replaceChildren();$('#msBurst').replaceChildren();
     if(!unread&&waiting.length)queue();
   }
   function tick(){
     if(!stage)return;
     if(stage.type==='live'&&(!settled()||blocked()||String(d.route()?.id)!==stage.owner)){close(true);return;}
     if(stage.type==='finish'&&!settled()){close(true);return;}
     const event=stage.items.find(f=>f.stopId&&d.undoable(f.stopId));
     again.hidden=!event||!['live','replay'].includes(stage.type);
     if(stage.type==='live'||stage.type==='finish'||!again.hidden)follow=setTimeout(tick,650);
   }
   function present(items,type){
     if(stage||!items?.length||document.hidden||fingers.size)return false;
     const f=items[0],cfg=prefs[f.category];if(!cfg)return false;
     if((type==='demo'||type==='receipt'||type==='replay')&&unsafe&&Date.now()-(previous?.at||0)<30000)return false;
     const showMotion=cfg.motion==='off'?'off':matchMedia('(prefers-reduced-motion: reduce)').matches?'reduced':cfg.motion;
     scene.dataset.motion=showMotion;scene.dataset.category=f.category;scene.dataset.kind=String(f.kind||'');
     scene.dataset.tone=art.tone(f);
     const unit=f.unit||(f.kind==='hourly'?'stops':f.kind==='insight'?'stop number':'');
     setText('#msUnit',unit);$('#msUnit').hidden=!unit;
     const stamp=Date.now();stage={type,items,from:document.activeElement,owner:String(d.route()?.id),savedState:null};
     setText('#msEyebrow',type==='demo'?'Parked preview':type==='receipt'||type==='replay'?'Replay · '+fields[f.category]:f.kind==='insight'?'Route insight':fields[f.category]);
     setText('#msTitle',f.title);setText('#msValue',f.value);setText('#msDetail',f.detail);setText('#msContext',f.context);
     const detail=$('#msDetail'),timed=f.kind==='insight'&&Array.isArray(f.timing)&&f.timing.length===2;
     detail.classList.toggle('ms-compare',timed);
     if(timed){
       detail.replaceChildren();
       for(const [i,label] of ['This interval','Recent median'].entries()){
         const cell=document.createElement('span'),value=document.createElement('b');
         value.textContent=asText(f.timing[i]);cell.append(label,value);detail.append(cell);
       }
     }else if(f.kind==='hourly'&&typeof f.detail==='string'&&f.detail.includes(' · ')){
       setText('#msDetail',f.detail.slice(f.detail.indexOf(' · ')+3));
     }
     $('#msValue').dataset.size=String(f.value??'').length>6?'small':String(f.value??'').length>4?'medium':'large';
     $('#msArt').innerHTML=art.art(f);bar.replaceChildren();
     for(const other of items.slice(1,5)){
       const line=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span');
       b.textContent=asText(other.title);s.textContent=asText(other.detail);line.append(b,s);bar.append(line);
     }
     const burst=$('#msBurst');burst.replaceChildren();
     if(showMotion==='full'&&(['finish','complete','stops','award'].includes(f.kind)||art.tone(f)==='positive')){
       for(let i=0;i<22;i++){const particle=document.createElement('i');particle.style.cssText='--rot:'+i*137.5+'deg;--rad:'+(28+(i%5)*8)+'vmin;--wait:'+(i%6)*55+'ms';burst.append(particle);}
       setTimeout(()=>{if(stage?.items===items)burst.replaceChildren();},1850);
     }
     back.textContent=type==='demo'?'Close preview':type==='finish'||type==='receipt'?'Back to receipt':type==='replay'?'Back to Moments':'Back to route';
     again.hidden=true;
     scene.showModal();root.scrollTop=0;back.focus({preventScroll:true});
     try{history.pushState({...history.state,rhMoment:stamp},'');stage.savedState=stamp;}catch{}
     tick();if(!stage)return false;
     if(type==='live'||type==='finish')d.remember(f);
     if(type==='demo'||type==='live'||type==='finish'){
       signal(f,type==='demo');
       if(type==='live'){
         for(const item of items)item.sounded=true;
         if(d.writable())d.persist('moment-presented');
       }
     }
     return true;
   }
   function hide(){waiting=[];clearTimeout(delay);if(stage)close(true);w.RouteHeatMoments.hide();}
   function interrupt(){hide();if(panel.open)panel.close();}
   function flush(){
     const r=d.route();if(!r||!d.enabled()||document.hidden){waiting=[];return;}
     waiting=waiting.filter(e=>e.owner===String(r.id)&&Date.now()-e.added<30000&&!e.fact.read&&(e.fact.kind!=='insight'||e.fact.stopId===r.stops.at(-1)?.id)&&list(r).includes(e.fact));
     if(!waiting.length||stage||!settled())return;
     if(blocked()||fingers.size||returning||!d.saved()){queue(450);return;}
     const entries=waiting.splice(0).sort((a,b)=>b.fact.priority-a.fact.priority),items=entries.map(e=>e.fact);
     const f=items[0];if(!f)return;
     if(prefs[f.category].mode==='compact'){
       const shown=w.RouteHeatMoments.present(document,String(r.id),{title:f.title,badge:f.value,detail:f.detail,group:f.category==='hourly'?'hour':f.kind==='insight'?'insight':'milestone',tone:art.tone(f),unit:f.unit,priority:f.priority,extra:items[1]?.title||f.context,eyebrow:f.kind==='insight'?'Route insight':fields[f.category]});
       if(shown){signal(f);d.remember(f);items.forEach(m=>m.read=true);d.persist('moment-compact');refresh();}
     }else present(items,'live');
   }
   function queue(wait=380){clearTimeout(delay);delay=setTimeout(flush,wait);}
   function record(facts,group,{silent=false}={}){
     const r=d.route();if(!r||!d.enabled()||r.driveExperience==='basic'||!d.writable())return false;
     const fresh=api.record(r,facts.filter(f=>f&&prefs[f.category]&&prefs[f.category].mode!=='off').map(f=>({...f,group:group||f.id})));
     if(!fresh.length)return false;
     for(const f of fresh){
       const cfg=prefs[f.category];
       if(!silent&&!stage&&cfg.mode!=='history'&&eligible(cfg,f)&&!document.hidden&&settled())
         waiting.push({owner:String(r.id),fact:f,added:Date.now()});
     }
     if(waiting.length)queue();refresh();return true;
   }
   function onStop(stop,history,awards=[],packageOnly=false){
     const r=d.route();if(!r||!d.enabled()||!d.writable()||r.driveExperience==='basic'||!r.stops.some(s=>s.id===stop.id))return false;
     const group='delivery:'+stop.id;
     const facts=api.build(r,history,{stopId:stop.id,stopMarks:prefs.stopMarks,packageMarks:prefs.packageMarks,packageOnly});
     for(const a of awards){
       if(!a?.id||facts.some(f=>f.title===a.title))continue;
       facts.push({kind:'award',id:'earned:'+a.id,category:'records',title:a.title,value:a.icon||'★',detail:a.detail,context:'Personal achievement · '+when(stop.timestamp),priority:86,at:stop.timestamp,stopId:stop.id});
     }
     return record(facts,group,{silent:Date.now()-stop.timestamp>120000&&!packageOnly});
   }
   function hourly(model,copy){
     const f=api.hourly(d.route(),model,copy);
     if(f)record([f],model.key,{silent:Date.now()-model.at>90000});
   }
   function insight(item,stop){
     if(!item?.title||!stop)return false;
     return record([{kind:'insight',id:'note:'+item.key,category:'records',title:item.title,tone:item.tone,timing:item.timing,value:item.value||String(stop.number),unit:item.unit||'stop number',detail:item.detail,context:'Stop '+stop.number+' · '+when(stop.timestamp),at:stop.timestamp,priority:81,stopId:stop.id}],'delivery:'+stop.id);
   }
   function savedFinish(r,loc){
     hide();refresh();if(!d.enabled()||r.driveExperience==='basic'||prefs.finish.mode==='off')return;
     const pkgs=r.stops.filter(s=>Number.isInteger(s.packageCount)&&s.packageCount>0),sum=pkgs.reduce((a,s)=>a+s.packageCount,0);
     const f={category:'finish',kind:'finish',title:w.RouteHeatPractice?'Practice complete!':'Shift saved!',value:String(r.stops.length),detail:'Stops complete · '+loc+' locations',context:(pkgs.length?sum+' packages counted':'Packages not counted')+(w.RouteHeatPractice?' · Practice only':' · Saved on this device'),priority:120};
     if(prefs.finish.mode==='full'&&settled()&&!document.hidden){
       present([f],'finish');
     }else if(prefs.finish.mode==='compact'&&settled())signal(f);
   }
   function receipt(el,r){
     if(!el)return;el.querySelector('.ms-highlights')?.remove();
     const facts=list(r).sort((a,b)=>b.priority-a.priority).slice(0,3);if(!facts.length)return;
     const div=document.createElement('section');div.className='ms-highlights';const head=document.createElement('h3');head.textContent='Shift highlights';div.append(head);
     for(const f of facts){const b=btn(asText(f.title),'ms-entry',()=>present([f],'receipt')),s=document.createElement('small');s.textContent=asText(f.detail);b.append(s);div.append(b);}
     el.append(div);
   }
   function fix(pos,trusted){
     const c=pos?.coords,at=Number(pos?.timestamp),prior=previous;
     if(!trusted||!Number.isFinite(c?.accuracy)||c.accuracy>32||!Number.isFinite(at)||Math.abs(Date.now()-at)>20000){
       parkedAt=0;previous=null;unsafe=true;interrupt();return;
     }
     const lat=c.latitude,lng=c.longitude;previous={lat,lng,at};
     const near=prior&&at>prior.at&&at-prior.at<25000&&Math.hypot(lat-prior.lat,(lng-prior.lng)*Math.cos(lat*Math.PI/180))*111200<6;
     const hasSpeed=Number.isFinite(c.speed)&&c.speed>=0;
     const still=hasSpeed?c.speed<=.45&&(!prior||at===prior.at||near||at-prior.at>=25000):near&&at-prior.at>=2000;
     if(!still){parkedAt=0;unsafe=true;interrupt();return;}
     unsafe=false;parkedAt=at;
   }
   function warning(){
     interrupt();if(Date.now()-lastWarn>60000&&d.audible()&&!document.hidden){lastWarn=Date.now();d.cue({kind:'warning'},false);}
   }
   function reconcile(){const r=d.route();if(!r?.moments12)return;api.reconcile(r);refresh();}
   function session(){
     hide();hydrate();
     const r=d.route();if(!r||r.driveExperience==='basic'||!d.enabled())return;
     const idle=()=>{if(d.route()===r&&!document.hidden&&!d.finishing()&&d.enabled())api.warm(d.history());};
     if(w.requestIdleCallback)w.requestIdleCallback(idle,{timeout:4000});else setTimeout(idle,1200);
   }
   $('#msClose').onclick=back.onclick=()=>close();
   again.onclick=()=>{if(!stage?.items.some(f=>d.undoable(f.stopId)))return;close(true);if(panel.open)panel.close();d.undo();};
   scene.addEventListener('cancel',e=>{e.preventDefault();close();});
   w.addEventListener('popstate',()=>{if(returning){returning=false;return;}if(stage)close(false,true);});
   w.addEventListener('keydown',e=>{
     if(!scene.open&&!panel.open)return;
     if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(scene.open)close();else panel.close();}
     if(e.key==='Tab'){
       const focusable=[...(scene.open?scene:panel).querySelectorAll('button,select,input,summary')].filter(b=>!b.disabled&&b.getClientRects().length);
       if(!focusable.length)return;
       const first=focusable[0],last=focusable.at(-1);
       if(e.shiftKey&&document.activeElement===first||!e.shiftKey&&document.activeElement===last){e.preventDefault();(e.shiftKey?last:first).focus();}
     }
   },true);
   document.addEventListener('pointerdown',e=>fingers.add(e.pointerId),true);
   for(const event of ['pointerup','pointercancel'])w.addEventListener(event,e=>fingers.delete(e.pointerId),true);
   document.addEventListener('visibilitychange',()=>{if(document.hidden){fingers.clear();parkedAt=0;previous=null;hide();}});
   w.addEventListener('pagehide',()=>{parkedAt=0;fingers.clear();hide();});
   w.addEventListener('blur',()=>{fingers.clear();if(stage?.type==='live')close(true);});
   w.addEventListener('routeheat:storage-status',e=>{if(e.detail?.state==='error')warning();});
   const priority=new MutationObserver(()=>{if($('#writerConflictModal.open,#recoveryModal.open,#confirmModal.open'))interrupt();});
   for(const el of document.querySelectorAll('#writerConflictModal,#recoveryModal,#confirmModal'))priority.observe(el,{attributes:true,attributeFilter:['class']});
   hydrate();
   return {session,onStop,hourly,insight,record,reconcile,receipt,savedFinish,fix,hide,warning,refresh,hydrate,interrupt};
 }
 w.RouteHeatStudio={create};
})(window);
