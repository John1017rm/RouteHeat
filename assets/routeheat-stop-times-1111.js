/* On-demand, read-only current shift instrument. No track scan, storage, new GPS
   watcher, or background clock. Work is bounded to the twelve visible stops. */
((root) => {
  'use strict';
  const PAGE=12;
  const finite=v=>typeof v==='number'&&Number.isFinite(v);
  const positive=v=>finite(v)&&v>0;
  const corrected=s=>!s||s.corrected===true||/^(correction|recover)/.test(String(s.source||''));
  const unknown=why=>({ms:null,kind:'missing',label:why});
  function reading(s,prev,metric){
    if(corrected(s))return unknown('Edited or recovered stop');
    if(metric==='interval'){
      if(!prev)return unknown('No preceding stop');
      if(corrected(prev))return unknown('Previous stop edited');
      if((s.phaseId||'main')!==(prev.phaseId||'main'))return unknown('Start of a new phase');
      if(!positive(s.timestamp)||!positive(prev.timestamp)||s.timestamp<=prev.timestamp||!positive(s.segmentMs)||s.segmentMs>s.timestamp-prev.timestamp+1000)return unknown('Interval unavailable');
      return {ms:s.segmentMs,kind:'interval',label:'Active completion interval'};
    }
    const ms=root.RouteHeatDrive1020?.measured(s);
    if(positive(ms))return {ms,kind:'observed',label:s.source==='auto'?'Driver-armed stop · stationary GPS':s.source==='suggested'?'Accepted suggestion · stationary GPS':'Marked delivery · stationary GPS'};
    if(s.source==='auto')return unknown('No driver-confirmed parked sample');
    if(s.serviceEstimateMs||s.delayReason?.observedStationaryMs)return unknown('Unverified estimate excluded');
    return unknown('No verified parked sample');
  }
  function model(route,metric='parked',offset=0){
    const stops=Array.isArray(route?.stops)?route.stops:[],count=stops.length;
    const max=Math.max(0,Math.ceil(count/PAGE)-1),page=Math.max(0,Math.min(max,Math.floor(Number(offset))||0));
    const end=Math.max(0,count-page*PAGE),start=Math.max(0,end-PAGE),rows=[];
    for(let i=start;i<end;i++){const s=stops[i],n=s?.amazonStopNumber;rows.push({number:Number.isSafeInteger(n)&&n>0?n:i+1,...reading(s,i?stops[i-1]:null,metric)});}
    const durations=rows.map(r=>r.ms).filter(positive).sort((a,b)=>a-b),len=durations.length,mid=Math.floor(len/2);
    return {page,max,count,start,end,rows,known:len,median:len?(len%2?durations[mid]:(durations[mid]+durations[mid-1])/2):null,peak:len?durations[len-1]:null};
  }
  const time=ms=>{if(!positive(ms))return '—';const n=Math.round(ms/1000);return n<1?'<1s':n<60?n+'s':Math.floor(n/60)+'m '+String(n%60).padStart(2,'0')+'s';};
  function moving(route,now=Date.now()){
    const s=route?.delaySession;
    return !!(s&&positive(s.lastAt)&&now>=s.lastAt&&now-s.lastAt<=12000&&finite(s.lastSpeed)&&s.lastSpeed>=1.15);
  }
  let trigger,getRoute,sheet,openId,metric='parked',offset=0;
  const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
  const by=id=>sheet.querySelector('#'+id);
  function build(){
    sheet=el('dialog','rh-stop-chart');sheet.id='stopTimeDialog';sheet.setAttribute('aria-labelledby','st-times-title');sheet.setAttribute('aria-describedby','st-times-sub');
    // Literal UI only. Route/stop values are always assigned using textContent.
    sheet.innerHTML='<header class="st-head"><div><p class="st-kicker">DRIVE INSTRUMENTS</p><h2 id="st-times-title">Stop timing</h2></div><button type="button" class="st-close" aria-label="Close stop timing">×</button></header><p id="st-times-sub"></p><div class="st-switch" role="group" aria-label="Measurement"><button type="button" data-st="parked">Parked time</button><button type="button" data-st="interval">Between stops</button></div><div class="st-summary"><div><span>Median shown</span><b id="st-median"></b></div><div><span>Timed stops shown</span><b id="st-coverage"></b></div></div><section class="st-plot" aria-labelledby="st-chart-title"><div class="st-plot-head"><h3 id="st-chart-title"></h3><span id="st-scale"></span></div><div class="st-bars" aria-hidden="true"></div><div class="st-axis" aria-hidden="true"></div><p class="st-empty" hidden></p><p class="st-legend"></p></section><div class="st-page"><button type="button" data-page="1">Earlier</button><span id="st-window" role="status"></span><button type="button" data-page="-1">Newer</button></div><details class="st-details"><summary>Values by stop</summary><table><caption>Times for stops shown, oldest first</caption><thead><tr><th scope="col">Stop</th><th scope="col">Time</th><th scope="col">Source</th></tr></thead><tbody></tbody></table></details><footer>Review only while safely parked.</footer>';
    document.body.append(sheet);
    sheet.querySelector('.st-close').addEventListener('click',()=>sheet.close());
    sheet.addEventListener('cancel',event=>{event.preventDefault();sheet.close();});
    sheet.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();sheet.close();}});
    sheet.addEventListener('click',event=>{
      if(event.target===sheet){const r=sheet.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)sheet.close();return;}
      const b=event.target.closest('button');if(!b||b.disabled||!sheet.open)return;
      if(b.dataset.st){metric=b.dataset.st;paint();}
      if(b.dataset.page){offset+=Number(b.dataset.page);paint();const other=b.disabled&&sheet.querySelector('.st-page button:not(:disabled)');if(other)other.focus({preventScroll:true});}
    });
    sheet.addEventListener('close',()=>{if(sheet.open)return;openId=undefined;trigger?.setAttribute('aria-expanded','false');if(!document.hidden&&trigger?.isConnected&&trigger.getClientRects().length)trigger.focus({preventScroll:true});});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&sheet.open)sheet.close();});
  }
  function paint(){
    const route=getRoute(),m=model(route,metric,offset),parked=metric==='parked';offset=m.page;
    const empty=sheet.querySelector('.st-empty'),bars=sheet.querySelector('.st-bars'),axis=sheet.querySelector('.st-axis'),tbody=sheet.querySelector('tbody');
    by('st-times-sub').textContent=parked?'Only continuous stationary GPS at a stop you marked, armed or accepted. Traffic alone isn’t a delivery. This measures the van, not time at the door.':'Active time from one completed stop to the next. Includes travel and delivery; recorded pauses are excluded.';
    sheet.querySelectorAll('[data-st]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.st===metric)));
    by('st-median').textContent=time(m.median);by('st-coverage').textContent=m.known+' / '+m.rows.length;
    by('st-chart-title').textContent=parked?'Parked at marked deliveries':'Completion intervals';
    // A labeled, zero-based scale avoids implying a timing difference where no sample exists.
    const ceiling=m.peak==null?null:Math.ceil(m.peak/(m.peak>300000?60000:m.peak>30000?30000:5000))*(m.peak>300000?60000:m.peak>30000?30000:5000);
    by('st-scale').textContent=ceiling?'0 – '+time(ceiling):'';
    bars.replaceChildren();axis.replaceChildren();tbody.replaceChildren();
    bars.hidden=axis.hidden=!m.known;empty.hidden=!!m.known;
    if(!m.known)empty.textContent=!m.count?'Complete a stop to start this chart.':parked?'No parked-time samples for these stops. Between stops may still have timing.':'No comparable pair of completed stops on this page.';
    for(const r of m.rows){
      const bar=el('div','st-bar '+r.kind),fill=el('i');if(r.ms&&ceiling)fill.style.height=(100*r.ms/ceiling).toFixed(2)+'%';bar.append(fill);bars.append(bar);
      const label=el('span','',String(r.number));axis.append(label);
      const tr=el('tr'),id=el('th','',String(r.number));id.scope='row';tr.append(id,el('td','st-time',time(r.ms)),el('td','',r.label));tbody.append(tr);
    }
    const legend=sheet.querySelector('.st-legend');legend.replaceChildren();
    const items=parked?[['observed','Stationary samples'],['missing','No verified sample']]:[['interval','Active interval'],['missing','No interval']];
    for(const [k,label] of items){const l=el('span','st-key '+k);l.append(el('i'),document.createTextNode(label));legend.append(l);}
    by('st-window').textContent=m.count?(m.start+1)+'–'+m.end+' of '+m.count:'No completed stops';
    sheet.querySelector('[data-page="1"]').disabled=m.page>=m.max;sheet.querySelector('[data-page="-1"]').disabled=m.page===0;
    sheet.querySelector('.st-details').hidden=!m.count;
  }
  function bind(button,readRoute){
    if(!button||trigger||typeof readRoute!=='function')return;
    trigger=button;getRoute=readRoute;button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-describedby','driveStopClockTime driveStopClockNote');
    button.addEventListener('click',()=>{
      const route=getRoute();if(document.hidden||moving(route))return;
      if(!sheet){build();button.setAttribute('aria-controls',sheet.id);}
      if(sheet.open)return;metric='parked';offset=0;openId=route?.id;
      sheet.querySelector('details').open=false;paint();sheet.showModal();button.setAttribute('aria-expanded','true');sheet.querySelector('.st-close').focus({preventScroll:true});
    });
  }
  function checkMotion(route){
    if(!trigger)return;
    const blocked=moving(route),value=String(blocked);
    if(trigger.getAttribute('aria-disabled')!==value){
      trigger.setAttribute('aria-disabled',value);
      trigger.title=blocked?'Stop timing is available when parked':'View this shift’s stop timing';
    }
    if(sheet?.open&&(blocked||route?.id!==openId))sheet.close();
  }
  root.RouteHeatStopTimes=Object.freeze({bind,checkMotion,model,moving});
})(typeof window==='object'?window:globalThis);
