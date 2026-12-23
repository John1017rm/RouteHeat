/* Passive, foreground-only route celebrations. No GPS, polling, network or storage. */
((root)=>{
  'use strict';
  const DUR=10500,GAP=28000,stats=new WeakMap(),streakTips=new WeakMap(),totalTips=new WeakMap(),pointers=new Set();
  const markNames={25:'One quarter complete',50:'Halfway there',75:'Three quarters complete',100:'Stop plan complete'};
  // Only use explicit delivery work. Synthetic/recovered/corrected stops never prove a record.
  // Four quick keys end at five; the Full-mode multi-stop stepper allows twenty.
  const verified=s=>!!s&&!s.corrected&&!s.provisional&&!s.pending&&!s.requiresReview&&!['pending','provisional','unconfirmed'].includes(s.status)&&!s.unknownLocationCount&&Number.isInteger(s.locationCount)&&s.locationCount>=1&&s.locationCount<=20&&['manual','auto','suggested'].includes(s.source);
  function multi(s){return verified(s)&&s.locationCount>1;}
  function archive(history,locations,fastest){
    if(stats.has(history))return stats.get(history);
    let priorLocations=0,fastHour=0,bestStreak=0,bestMultiTotal=0,eligibleRoutes=0;
    for(const r of history){
      priorLocations+=locations(r);fastHour=Math.max(fastHour,fastest(r.stops||[]).count);
      if(!r.endedAt||!Array.isArray(r.stops)||!r.stops.length)continue;
      // A reconstructed route with missing deliveries cannot establish a previous personal best.
      if(r.stops.some(s=>!verified(s)))continue;
      eligibleRoutes++;let run=0,prev=null,total=0;
      for(const s of r.stops){if(multi(s))total++;run=multi(s)?(prev&&prev.phaseId===s.phaseId?run+1:1):0;bestStreak=Math.max(bestStreak,run);prev=s;}
      bestMultiTotal=Math.max(bestMultiTotal,total);
    }
    const out={priorLocations,fastHour,bestStreak,bestMultiTotal,eligibleRoutes};stats.set(history,out);return out;
  }
  function stopsEvent(saved,count,plan,achieved,archiveInfo){
    const candidates=[],n=Number(plan);
    if(Number.isSafeInteger(n)&&n>0&&count>0)for(const pct of [25,50,75,100]){
      const key='progress-'+pct;
      if(100*count<n*pct||achieved.has(key))continue;
      achieved.add(key);
      // Announce a real delivery crossing, never four stale milestones on restore/plan revision.
      if(100*(count-1)>=n*pct)continue;
      candidates.push({key,group:'milestone',badge:pct+'%',eyebrow:'ROUTE MILESTONE',title:markNames[pct],detail:count+' of '+n+' planned stops · '+Math.max(0,n-count)+' left',priority:5+pct/100});
    }
    const list=saved.stops||[],last=list[count-1];
    if(archiveInfo.bestMultiTotal>=2&&!achieved.has('multi-total-pb')&&last){
      const prev=list[count-2],tip=totalTips.get(saved),edit=saved.corrections?.at(-1);
      let tally,clean;
      if(tip&&tip.count===count-1&&tip.tail===prev&&tip.edit===edit&&tip.tailLoc===prev?.locationCount){
        tally=tip.tally+Number(multi(last));clean=tip.clean&&verified(last);
      }else{tally=0;clean=true;for(const s of list){if(multi(s))tally++;if(!verified(s))clean=false;}}
      totalTips.set(saved,{count,tail:last,tailLoc:last.locationCount,edit,tally,clean});
      if(clean&&multi(last)&&tally===archiveInfo.bestMultiTotal+1){
        achieved.add('multi-total-pb');candidates.push({key:'multi-total-pb',group:'record',badge:'✦',eyebrow:'PERSONAL MILESTONE',
          title:tally+' multi-stops this shift',detail:'Most on one verified route · previous best '+archiveInfo.bestMultiTotal,priority:6.8});
      }
    }
    if(multi(last)){
      const prev=list[count-2],tip=streakTips.get(saved),edit=saved.corrections?.at(-1);
      let run=1;
      if(prev&&multi(prev)&&prev.phaseId===last.phaseId){
        if(tip&&tip.count===count-1&&tip.last===prev&&tip.phase===prev.phaseId&&tip.edit===edit)run+=tip.run;
        else for(let i=count-2;i>=0&&list[i]?.phaseId===last.phaseId&&multi(list[i]);i--)run++;
      }
      streakTips.set(saved,{count,last,phase:last.phaseId,edit,run});
      const best=archiveInfo.bestStreak;
      const pb=archiveInfo.eligibleRoutes>0&&best>=2&&run===best+1&&!achieved.has('multi-route-pb');
      const key=pb?'multi-route-pb':'multi-run-'+run;
      if(!achieved.has(key)&&(pb||[3,5,10].includes(run))){
        achieved.add(key);
        if(pb&&[3,5,10].includes(run))achieved.add('multi-run-'+run);
        candidates.push({key,group:'streak',badge:run+'×',eyebrow:pb?'PERSONAL MILESTONE':'MULTI-LOCATION STREAK',title:run+' multi-stops in a row',
          detail:pb?'Best on prior verified shifts: '+best+' in a row':'Consecutive deliveries to more than one location',priority:pb?6.5:5});
      }
    }
    const best=candidates.sort((a,b)=>b.priority-a.priority)[0];
    const other=best&&(candidates.find(item=>item!==best&&item.group==='milestone')||candidates.find(item=>item!==best&&item.group!==best.group));if(other)best.extra=other.title;
    return best||null;
  }
  function hourly(m,copy,now){
    if(!m||!copy||now<m.at||now-m.at>90000)return null; // The persistent hourly card still supports later catch-up.
    return {key:m.key,group:'hour',badge:'◷',eyebrow:copy.eyebrow,title:copy.title,detail:copy.detail,
      extra:copy.eta?.split(' · as of')[0]||'',priority:10};
  }
  let node=null,timer=0,routeKey=null,lastAt=0,lastPriority=0;
  let hideAfterPress=false;
  function hide(){clearTimeout(timer);timer=0;hideAfterPress=false;if(!node)return;node.parentElement?.classList.remove('route-moment-host');node.ownerDocument.documentElement.classList.remove('rh-moment-in-flow');delete node.ownerDocument.documentElement.dataset.rhMoment;node.remove();node=null;}
  function present(doc,id,item,now=Date.now()){
    if(!item||!id||doc.hidden||pointers.size||doc.querySelector('.modal.open')||doc.getElementById('autoStopSuggestion')?.hidden===false)return false;
    if(routeKey!==id){hide();routeKey=id;lastAt=0;lastPriority=0;}
    if(lastAt&&now-lastAt<GAP&&item.priority<=lastPriority)return false;
    const host=doc.getElementById(doc.body.classList.contains('drive-bars-minimized')?'driveCompactBar':'routeHeatHeader');
    if(!host)return false;
    hide();lastAt=now;lastPriority=item.priority;
    node=doc.createElement('aside');node.id='routeMomentHud';node.dataset.kind=item.group;node.dataset.tone=item.tone||'celebrate';node.setAttribute('role','status');node.setAttribute('aria-live','polite');node.setAttribute('aria-atomic','true');
    const make=(tag,cls,txt)=>{const el=doc.createElement(tag);el.className=cls;el.textContent=txt||'';return el;};
    const badge=make('span','moment-seal',item.badge),copy=make('div','moment-copy');badge.setAttribute('aria-hidden','true');
    if(item.unit){
      badge.classList.add('measured');
      badge.append(make('small','moment-unit',item.unit));
      if(item.group==='insight')badge.removeAttribute('aria-hidden');
    }
    const caption=make('small','moment-caption',item.eyebrow);copy.append(caption,make('b','moment-title',item.title),make('span','moment-detail',item.detail));
    if(item.extra)copy.append(make('span','moment-forecast',item.extra));node.append(badge,copy);
    if(root.scrollY>8){
      // A sticky overlay could hide the middle of a dial when the page is
      // already scrolled. Instead insert a real row beside a visible reading.
      const candidates=doc.querySelectorAll('#driveView.active :is(.drive-instruments,#driveCards>*,#driveStickyActions,.drive-control-slot,#driveProgress,#driveDockActions),#basicDriveView:not([hidden]) :is(.bx-metrics,.bx-footnote,.bx-state)');
      const anchors=Array.from(candidates).map(el=>({el,y:el.getBoundingClientRect().top,w:el.offsetWidth,h:el.offsetHeight})).filter(a=>a.w&&a.h&&a.y>=72&&a.y<root.innerHeight-205).sort((a,b)=>a.y-b.y);
      if(!anchors.length){node=null;return false;}
      const anchor=anchors[0].el;doc.documentElement.classList.add('rh-moment-in-flow');node.dataset.inFlow='true';node.style.order=anchor.style.order;anchor.before(node);
    }else{host.classList.add('route-moment-host');host.append(node);}
    doc.documentElement.dataset.rhMoment=item.group;
    timer=setTimeout(()=>{if(pointers.size)hideAfterPress=true;else hide();},DUR);return true;
  }
  // Dismiss on hide/settings/navigation, never replay on focus or require a dismiss tap.
  if(root.document){const end=e=>{pointers.delete(e.pointerId);if(!pointers.size&&hideAfterPress){clearTimeout(timer);timer=setTimeout(()=>{if(!pointers.size)hide();},0);}};
    root.document.addEventListener('pointerdown',e=>pointers.add(e.pointerId),{capture:true,passive:true});root.addEventListener('pointerup',end,true);root.addEventListener('pointercancel',end,true);
    const reset=()=>{pointers.clear();hide();};root.document.addEventListener('visibilitychange',()=>{if(root.document.hidden)reset();});root.addEventListener('pagehide',reset);root.addEventListener('blur',reset);
    root.document.addEventListener('click',e=>{if(node&&e.target.closest?.('.nav-item,#driveMenuBtn,#driveMinimizeBtn,#settingsBtn,#driveCompactLayout,#driveCustomizeBtn,#finishBtn,#driveFinishBtn,#pauseBtn,#drivePauseBtn'))hide();},true);}
  root.RouteHeatMoments=Object.freeze({archive,stopsEvent,hourly,present,hide});
})(typeof window==='object'?window:globalThis);
